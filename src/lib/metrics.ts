import { CampaignData, MetricResults, BusinessType } from '../types';

// USD Benchmarks
const GOOGLE_AD_CPC: Record<string, { min: number; max: number }> = {
  'E-commerce / Online Store': { min: 0.5, max: 1.5 },
  'Real Estate': { min: 1.5, max: 4.0 },
  'Education / Coaching': { min: 1.0, max: 3.0 },
  'Local Business': { min: 2.0, max: 6.0 },
  'Healthcare/Clinic': { min: 2.0, max: 5.0 },
  'Service Provider': { min: 2.0, max: 5.0 }, // Estimate
  'Other': { min: 1.0, max: 3.0 },
};

const META_AD_CPM: Record<string, { min: number; max: number }> = {
  'E-commerce / Online Store': { min: 7, max: 15 },
  'Real Estate': { min: 5, max: 12 },
  'Education / Coaching': { min: 4, max: 10 },
  'Local Business': { min: 3, max: 8 },
  'Service Provider': { min: 5, max: 10 }, // Estimate
  'Other': { min: 5, max: 10 },
};

const CONVERSION_RATES: Record<string, { min: number; max: number }> = {
  'E-commerce / Online Store': { min: 0.015, max: 0.03 },
  'Lead Generation': { min: 0.03, max: 0.08 },
  'Sales / Conversions': { min: 0.02, max: 0.05 },
  'Real Estate': { min: 0.01, max: 0.02 },
};

const CURRENCY_CONVERSION: Record<string, number> = {
  'USD': 1,
  'PKR': 278,
  'AED': 3.67,
  'GBP': 0.81,
  'EUR': 0.94,
};

export function calculateMetrics(data: CampaignData): MetricResults {
  const currencyRate = CURRENCY_CONVERSION[data.currency] || 1;
  const monthlyBudget = data.budgetType === 'Monthly' ? data.budget : data.budget * 30;
  const monthlyBudgetUSD = monthlyBudget / currencyRate;

  const bizType = data.businessType as string;
  const googleCPC = GOOGLE_AD_CPC[bizType] || GOOGLE_AD_CPC['Other'];
  const metaCPM = META_AD_CPM[bizType] || META_AD_CPM['Other'];

  const avgGoogleCPC = (googleCPC.min + googleCPC.max) / 2;
  const avgMetaCPM = (metaCPM.min + metaCPM.max) / 2;

  // Defaults for CTR
  const ctr = { min: 0.01, max: 0.03, avg: 0.02 };

  if (data.platform === 'Google Ads' || data.platform === 'Both Google + Meta' || data.platform === 'All Platforms') {
    const budgetForGoogle = data.platform === 'Google Ads' ? monthlyBudgetUSD : monthlyBudgetUSD / 2;
    const clicks = budgetForGoogle / avgGoogleCPC;
    const impressions = clicks / ctr.avg;
    
    // Conv rate based on objective
    const convRange = CONVERSION_RATES[data.objective] || { min: 0.02, max: 0.05 };
    const conversions = clicks * ((convRange.min + convRange.max) / 2);
    const cpl = conversions > 0 ? (budgetForGoogle * currencyRate) / conversions : 0;

    // ROI/ROAS estimates
    const revenueFactor = 3.5; // Average target factor
    const revenue = budgetForGoogle * revenueFactor;
    const roas = revenue / budgetForGoogle;
    const roi = ((revenue - budgetForGoogle) / budgetForGoogle) * 100;

    return {
      cpc: {
        min: googleCPC.min * currencyRate,
        max: googleCPC.max * currencyRate,
        avg: avgGoogleCPC * currencyRate
      },
      clicks: Math.round(clicks),
      ctr: { min: ctr.min * 100, max: ctr.max * 100, avg: ctr.avg * 100 },
      impressions: Math.round(impressions),
      conversions: Math.round(conversions),
      cpl: cpl,
      roas: roas,
      roi: roi,
    };
  } else {
    // Meta Ads / TikTok
    const clicks = monthlyBudgetUSD / (avgMetaCPM / 1000 * 10); // Rough estimate CPC based on CPM
    const impressions = (monthlyBudgetUSD / avgMetaCPM) * 1000;
    const reach = impressions * 0.7; // Reach is usually lower than impressions

    const convRange = CONVERSION_RATES[data.objective] || { min: 0.02, max: 0.05 };
    const conversions = clicks * ((convRange.min + convRange.max) / 2);
    const cpl = conversions > 0 ? (monthlyBudgetUSD * currencyRate) / conversions : 0;

    const revenueFactor = 4.0; 
    const revenue = monthlyBudgetUSD * revenueFactor;
    const roas = revenue / monthlyBudgetUSD;
    const roi = ((revenue - monthlyBudgetUSD) / monthlyBudgetUSD) * 100;

    return {
      cpc: {
         min: (avgMetaCPM / 1000) * currencyRate, // Placeholder min
         max: (avgMetaCPM / 500) * currencyRate, // Placeholder max
         avg: (avgMetaCPM / 750) * currencyRate // Placeholder avg
      },
      cpm: {
        min: metaCPM.min * currencyRate,
        max: metaCPM.max * currencyRate,
        avg: avgMetaCPM * currencyRate,
      },
      clicks: Math.round(clicks),
      ctr: { min: ctr.min * 100, max: ctr.max * 100, avg: ctr.avg * 100 },
      impressions: Math.round(impressions),
      reach: Math.round(reach),
      conversions: Math.round(conversions),
      cpl: cpl,
      roas: roas,
      roi: roi,
    };
  }
}
