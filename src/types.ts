export type BusinessType = 
  | 'E-commerce / Online Store'
  | 'Local Business'
  | 'Service Provider'
  | 'Real Estate'
  | 'Education / Coaching'
  | 'Other';

export type AdPlatform = 
  | 'Google Ads'
  | 'Meta Ads'
  | 'TikTok Ads'
  | 'Both Google + Meta'
  | 'All Platforms';

export type CampaignObjective = 
  | 'Website Traffic'
  | 'Lead Generation'
  | 'Sales / Conversions'
  | 'Brand Awareness'
  | 'App Downloads';

export type Currency = 'PKR' | 'USD' | 'AED' | 'GBP' | 'EUR';

export interface CampaignData {
  businessType: BusinessType;
  businessTypeOther?: string;
  productName: string;
  platform: AdPlatform;
  objective: CampaignObjective;
  budget: number;
  budgetType: 'Daily' | 'Monthly';
  currency: Currency;
  targetCountry: string;
  targetAge: string;
  targetGender: string;
}

export interface MetricResults {
  cpc: { min: number; max: number; avg: number };
  clicks: number;
  ctr: { min: number; max: number; avg: number };
  impressions: number;
  conversions: number;
  cpl: number;
  roas?: number;
  roi: number;
  cpm?: { min: number; max: number; avg: number };
  reach?: number;
}

export interface GogiRecommendation {
  bestAdFormat: string;
  bestTime: string;
  targetingTips: string[];
  budgetTips: string;
  expectedResults30Days: string;
}
