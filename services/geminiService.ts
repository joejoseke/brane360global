import { GoogleGenAI, Type } from "@google/genai";
import { CountryDashboardData } from "../types";

// Initialize Gemini Client
// We assume process.env.API_KEY is available as per instructions.
const apiKey = process.env.API_KEY || ''; 

// We create a new instance inside the function to ensure it picks up the key if it changes (though usually static in this env)
const getClient = () => new GoogleGenAI({ apiKey });

// Helper to create sector schema to reduce duplication
const sectorSchema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER },
    globalAverageScore: { type: Type.NUMBER },
    highlight: { type: Type.STRING },
    aiSummary: { type: Type.STRING },
    trendAnalysis: { type: Type.STRING },
    trendData: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          year: { type: Type.STRING },
          value: { type: Type.NUMBER },
        }
      }
    },
    keyStats: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          value: { type: Type.STRING },
        }
      }
    }
  }
};

export const fetchCountryData = async (countryName: string): Promise<CountryDashboardData> => {
  const ai = getClient();
  
  const prompt = `
    Generate a realistic, comprehensive data dashboard summary for ${countryName}. 
    Focus on six key global development sectors:
    1. Economy
    2. Education
    3. Technology
    4. Security & Stability (Rule of law, safety, geopolitical stability)
    5. Health & Wellness (Healthcare quality, life expectancy)
    6. Environment & Sustainability (Climate action, resources)
    
    Data Requirements:
    - 'score': A number 0-100 representing the country's performance in that sector.
    - 'globalAverageScore': A number 0-100 representing the global average for comparison.
    - 'highlight': A short, punchy sentence about a recent major achievement or status (News-style headline).
    - 'aiSummary': A 2-sentence strategic insight analyzing the sector's current trajectory, potential risks, or future opportunities (Analytic style).
    - 'trendAnalysis': A 1-sentence explanation of the specific 5-year trend data shown (e.g., "Steady rise attributed to post-pandemic recovery policies" or "Volatility due to market instability").
    - 'trendData': An array of 5 objects representing the last 5 years (e.g., 2020-2024) of a primary metric for that sector.
    - 'keyStats': 3 key-value pairs of specific real-world metrics (e.g., "GDP": "$23T", "Life Expectancy": "78 yrs").
    - 'overview': A 2-sentence executive summary of the country's overall status.
    - 'globalRank': An estimated global ranking integer (e.g., 1 for USA in Economy).
    - 'newsHeadlines': Generate 4 distinct, plausible news headlines relevant to the country's Economy, Education, or Technology sectors. Include a 'headline', 'category' (one of 'Economy', 'Education', 'Technology', 'General'), and a short 'snippet'.

    Ensure the data seems plausible based on World Bank and World Economic Forum standards.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            countryName: { type: Type.STRING },
            globalRank: { type: Type.INTEGER },
            overview: { type: Type.STRING },
            lastUpdated: { type: Type.STRING },
            newsHeadlines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  headline: { type: Type.STRING },
                  category: { type: Type.STRING },
                  snippet: { type: Type.STRING },
                }
              }
            },
            sectors: {
              type: Type.OBJECT,
              properties: {
                economy: sectorSchema,
                education: sectorSchema,
                technology: sectorSchema,
                security: sectorSchema,
                health: sectorSchema,
                environment: sectorSchema,
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as CountryDashboardData;
    }
    throw new Error("Empty response from AI");
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Return a fallback structure in case of error to prevent app crash
    const fallbackSector = { 
      score: 0, 
      globalAverageScore: 50, 
      highlight: "Data unavailable", 
      aiSummary: "Insight unavailable",
      trendAnalysis: "Trend analysis unavailable",
      trendData: [], 
      keyStats: [] 
    };
    return {
      countryName: countryName,
      globalRank: 0,
      overview: "Unable to load data at this time. Please check your API key or try again later.",
      lastUpdated: new Date().toISOString().split('T')[0],
      newsHeadlines: [],
      sectors: {
        economy: fallbackSector,
        education: fallbackSector,
        technology: fallbackSector,
        security: fallbackSector,
        health: fallbackSector,
        environment: fallbackSector,
      }
    };
  }
};