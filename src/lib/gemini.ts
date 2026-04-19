import { GoogleGenAI } from "@google/genai";
import { CampaignData, MetricResults, GogiRecommendation } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function getGogiRecommendations(
  data: CampaignData,
  results: MetricResults
): Promise<GogiRecommendation> {
  const prompt = `
    You are Gorun, an expert AI advertising assistant. 
    Based on the following campaign data and estimated metrics, provide expert recommendations.
    
    CAMPAIGN DATA:
    - Business Type: ${data.businessType} ${data.businessTypeOther ? `(${data.businessTypeOther})` : ''}
    - Product: ${data.productName}
    - Platform: ${data.platform}
    - Objective: ${data.objective}
    - Budget: ${data.budget} ${data.currency} (${data.budgetType})
    - Target: ${data.targetCountry}, Age ${data.targetAge}, Gender: ${data.targetGender}
    
    ESTIMATED METRICS:
    - Impressions: ${results.impressions}
    - Clicks: ${results.clicks}
    - Conversions: ${results.conversions}
    - ROI: ${results.roi.toFixed(2)}%
    
    Please return a JSON object with the following structure:
    {
      "bestAdFormat": "string",
      "bestTime": "string",
      "targetingTips": ["string", "string"],
      "budgetTips": "string",
      "expectedResults30Days": "string"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      bestAdFormat: "Responsive Ads",
      bestTime: "Peak hours (9 AM - 9 PM)",
      targetingTips: ["Target relevant keywords", "Use lookalike audiences"],
      budgetTips: "Monitor performance and scale slowly.",
      expectedResults30Days: "Steady growth in traffic and conversions."
    };
  }
}

export async function interpretQuickCalculate(userInput: string): Promise<any> {
  const prompt = `
    A user said: "${userInput}"
    They want to calculate something related to advertising metrics (CPC, ROI, ROAS, Leads).
    Identify what they want to calculate and what minimum missing numbers we need from them.
    Return a JSON:
    {
      "calculationType": "cpc" | "roi" | "roas" | "leads" | "unknown",
      "missingFields": ["string"],
      "response": "friendly greeting as Gorun asking for the missing fields"
    }
  `;

  try {
     const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return { calculationType: "unknown" };
  }
}

export async function performKeywordResearch(topic: string, location: string = 'Global'): Promise<any> {
  const prompt = `
    You are Gorun, an expert keyword researcher.
    Analyze keywords for: "${topic}" in location: "${location}".
    Provide a list of 10 relevant keywords with estimated search volume, competition (Low/Medium/High), and estimated CPC.
    Return a JSON object:
    {
      "keywords": [
        { "keyword": "string", "volume": "string", "competition": "string", "cpc": "string" }
      ],
      "advice": "General advice for these keywords"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return { keywords: [], advice: "Calculation failed." };
  }
}

export async function analyzeUrlPerformance(url: string): Promise<any> {
  const prompt = `
    You are Gorun, an expert Ads Auditor.
    The user provided a link to their ad or landing page: "${url}".
    Simulate an analysis (since you can't browse live dynamically but can use your general knowledge of what makes a good ad).
    Evaluate performance (Good/Average/Needs Improvement).
    Provide 3 major improvement points.
    Return a JSON object:
    {
      "performance": "string",
      "summary": "Quick summary of analysis",
      "improvements": ["string", "string", "string"],
      "score": number (out of 10)
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return { performance: "Unknown", improvements: [], score: 0 };
  }
}
