// Tier configuration for API access control
// Demo keys for testing - will be replaced with Stripe-based tiers later

export type ApiTier = 'free' | 'pro' | 'team';

export interface TierConfig {
  monthlyQuota: number;
  requestsPerMinute: number;
}

// Tier limits configuration
export const TIER_LIMITS: Record<ApiTier, TierConfig> = {
  free: {
    monthlyQuota: 50,
    requestsPerMinute: 5, // 300 per hour max
  },
  pro: {
    monthlyQuota: 1000,
    requestsPerMinute: 20, // 1200 per hour max
  },
  team: {
    monthlyQuota: 10000,
    requestsPerMinute: 100, // 6000 per hour max
  },
};

// Hardcoded demo API keys with tier mappings
// In production, tier will come from Stripe subscription data
export const DEMO_API_KEYS: Record<string, ApiTier> = {
  'demo-free': 'free',
  'demo-pro': 'pro',
  'demo-team': 'team',
};

// Helper: Get tier for an API key
export function getApiKeyTier(apiKey: string): ApiTier | null {
  return DEMO_API_KEYS[apiKey] || null;
}

// Helper: Get tier limits
export function getTierLimits(tier: ApiTier): TierConfig {
  return TIER_LIMITS[tier];
}

// Helper: Get current year-month string for usage tracking
export function getCurrentYearMonth(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}
