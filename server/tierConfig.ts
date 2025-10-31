// Tier configuration for API access control

export type ApiTier = 'free' | 'pro' | 'unlimited';

export interface TierConfig {
  monthlyQuota: number;
  requestsPerMinute: number;
  pricePerMonth: number; // USD
}

// Tier limits configuration
export const TIER_LIMITS: Record<ApiTier, TierConfig> = {
  free: {
    monthlyQuota: 50,
    requestsPerMinute: 5, // 300 per hour max
    pricePerMonth: 0,
  },
  pro: {
    monthlyQuota: 1000,
    requestsPerMinute: 20, // 1200 per hour max
    pricePerMonth: 15,
  },
  unlimited: {
    monthlyQuota: 10000,
    requestsPerMinute: 100, // 6000 per hour max
    pricePerMonth: 30,
  },
};

// Hardcoded demo API keys with tier mappings for testing
export const DEMO_API_KEYS: Record<string, ApiTier> = {
  'demo-free': 'free',
  'demo-pro': 'pro',
  'demo-unlimited': 'unlimited',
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
