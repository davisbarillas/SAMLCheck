import {
  users,
  apiKeys,
  apiKeyUsage,
  subscriptions,
  type User,
  type UpsertUser,
  type ApiKey,
  type InsertApiKey,
  type ApiKeyUsage,
  type InsertApiKeyUsage,
  type Subscription,
  type InsertSubscription,
} from "@shared/schema";
import { db, isDbConfigured } from "./db.js";
import { eq, and, isNull, sql } from "drizzle-orm";
import crypto from "crypto";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // API Key operations
  createApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
  getApiKeyByKey(key: string): Promise<ApiKey | undefined>;
  getApiKeysByUserId(userId: string): Promise<ApiKey[]>;
  deleteApiKey(id: string, userId: string): Promise<boolean>;
  updateApiKeyUsage(id: string): Promise<void>;
  
  // Monthly usage tracking operations
  getMonthlyUsage(apiKey: string, yearMonth: string): Promise<number>;
  getMonthlyUsageByHash(hashedKey: string, yearMonth: string): Promise<number>;
  incrementMonthlyUsage(apiKey: string, yearMonth: string): Promise<number>;
  
  // Subscription operations
  getSubscriptionByUserId(userId: string): Promise<Subscription | undefined>;
  upsertSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(userId: string, updates: Partial<InsertSubscription>): Promise<Subscription | undefined>;
}

export class DatabaseStorage implements IStorage {
  // ============ USER OPERATIONS (mandatory for Replit Auth) ============

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // ============ API KEY OPERATIONS ============

  async createApiKey(apiKeyData: InsertApiKey): Promise<ApiKey> {
    const [apiKey] = await db
      .insert(apiKeys)
      .values(apiKeyData)
      .returning();
    return apiKey;
  }

  async getApiKeyByKey(key: string): Promise<ApiKey | undefined> {
    // No database configured: real API keys can't exist (demo keys are handled
    // separately in tierConfig), so treat any real key as not found.
    if (!isDbConfigured) return undefined;
    // Only return active (non-revoked) keys
    const [apiKey] = await db
      .select()
      .from(apiKeys)
      .where(and(
        eq(apiKeys.key, key),
        isNull(apiKeys.revokedAt)
      ));
    return apiKey;
  }

  async getApiKeysByUserId(userId: string): Promise<ApiKey[]> {
    // Only return active (non-revoked) keys
    const keys = await db
      .select()
      .from(apiKeys)
      .where(and(
        eq(apiKeys.userId, userId),
        isNull(apiKeys.revokedAt)
      ))
      .orderBy(apiKeys.createdAt);
    return keys;
  }

  async deleteApiKey(id: string, userId: string): Promise<boolean> {
    // Soft delete by setting revokedAt timestamp
    const revokedAt = new Date();
    console.log(`[Storage] Revoking API key ${id} for user ${userId} at ${revokedAt.toISOString()}`);
    const result = await db
      .update(apiKeys)
      .set({ revokedAt })
      .where(and(
        eq(apiKeys.id, id),
        eq(apiKeys.userId, userId)
      ))
      .returning();
    console.log(`[Storage] Revoke result: ${result.length > 0 ? 'Success' : 'Not found'}`);
    if (result.length > 0) {
      console.log(`[Storage] Revoked key hash (first 16 chars): ${result[0].key.substring(0, 16)}...`);
    }
    return result.length > 0;
  }

  async updateApiKeyUsage(id: string): Promise<void> {
    await db
      .update(apiKeys)
      .set({
        lastUsedAt: new Date(),
        requestCount: sql`${apiKeys.requestCount} + 1`,
      })
      .where(eq(apiKeys.id, id));
  }

  // ============ MONTHLY USAGE TRACKING OPERATIONS ============

  async getMonthlyUsage(apiKey: string, yearMonth: string): Promise<number> {
    // SECURITY: Hash the API key before lookup
    const keyHash = hashApiKey(apiKey);
    return this.getMonthlyUsageByHash(keyHash, yearMonth);
  }

  async getMonthlyUsageByHash(hashedKey: string, yearMonth: string): Promise<number> {
    // Without a database we don't meter usage; report zero so the public API
    // and demo keys remain usable on storage-free deployments.
    if (!isDbConfigured) return 0;
    const [record] = await db
      .select()
      .from(apiKeyUsage)
      .where(and(
        eq(apiKeyUsage.apiKeyHash, hashedKey),
        eq(apiKeyUsage.yearMonth, yearMonth)
      ));
    
    return record?.usageCount ?? 0;
  }

  async incrementMonthlyUsage(apiKey: string, yearMonth: string): Promise<number> {
    // Without a database, usage metering is a no-op.
    if (!isDbConfigured) return 1;
    // SECURITY: Hash the API key before storage
    const keyHash = hashApiKey(apiKey);

    // Try to increment existing record
    const [existing] = await db
      .select()
      .from(apiKeyUsage)
      .where(and(
        eq(apiKeyUsage.apiKeyHash, keyHash),
        eq(apiKeyUsage.yearMonth, yearMonth)
      ));

    if (existing) {
      // Increment existing usage
      const [updated] = await db
        .update(apiKeyUsage)
        .set({
          usageCount: sql`${apiKeyUsage.usageCount} + 1`,
          updatedAt: new Date(),
        })
        .where(and(
          eq(apiKeyUsage.apiKeyHash, keyHash),
          eq(apiKeyUsage.yearMonth, yearMonth)
        ))
        .returning();
      
      return updated.usageCount;
    } else {
      // Create new record with count = 1
      const [newRecord] = await db
        .insert(apiKeyUsage)
        .values({
          apiKeyHash: keyHash,
          yearMonth,
          usageCount: 1,
        })
        .returning();
      
      return newRecord.usageCount;
    }
  }

  // ============ SUBSCRIPTION OPERATIONS ============

  async getSubscriptionByUserId(userId: string): Promise<Subscription | undefined> {
    if (!isDbConfigured) return undefined;
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));
    return subscription;
  }

  async upsertSubscription(subscriptionData: InsertSubscription): Promise<Subscription> {
    const [subscription] = await db
      .insert(subscriptions)
      .values(subscriptionData)
      .onConflictDoUpdate({
        target: subscriptions.userId,
        set: {
          ...subscriptionData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return subscription;
  }

  async updateSubscription(userId: string, updates: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    const [subscription] = await db
      .update(subscriptions)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.userId, userId))
      .returning();
    return subscription;
  }
}

export const storage = new DatabaseStorage();

// ============ HELPER FUNCTIONS ============

/**
 * Generate a cryptographically secure API key
 * Format: "sk_live_" + 32 random hex characters
 */
export function generateApiKey(): string {
  const randomBytes = crypto.randomBytes(32);
  return `sk_live_${randomBytes.toString('hex')}`;
}

/**
 * Hash an API key for secure storage
 */
export function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

// SECURITY: Constant-time comparison to prevent timing attacks
export function compareApiKeyHash(providedHash: string, storedHash: string): boolean {
  if (providedHash.length !== storedHash.length) {
    return false;
  }
  
  try {
    const providedBuffer = Buffer.from(providedHash, 'hex');
    const storedBuffer = Buffer.from(storedHash, 'hex');
    
    // crypto.timingSafeEqual throws if lengths differ (already checked above)
    return crypto.timingSafeEqual(providedBuffer, storedBuffer);
  } catch {
    return false;
  }
}
