import { GoogleGenAI, Type } from "@google/genai";

export interface AIAnalysisResult {
  text: string;
  sources: { title: string; uri: string }[];
}

export interface DashboardInsight {
  title: string;
  description: string;
  type: 'positive' | 'negative' | 'neutral';
  impact: 'High' | 'Medium' | 'Low';
}

export interface ActionPlanItem {
  task: string;
  priority: 'High' | 'Medium' | 'Low';
  assignedTo: string;
  deadlineSuggestion: string;
}

export interface AIReport {
  summary: string;
  insights: DashboardInsight[];
  actionPlan: ActionPlanItem[];
}

export const GeminiService = {
  analyzeLocation: async (address: string, lat?: string, lng?: string): Promise<AIAnalysisResult> => {
    try {
      // Initialize AI with API Key from environment
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `Using Google Maps data, provide an up-to-date and accurate analysis of the location: "${address}". 
      Identify significant landmarks, public facilities (schools, hospitals, government buildings), markets, or key infrastructure nearby.
      Please provide a concise summary of the neighborhood context suitable for verifing a construction permit application.
      If coordinates are provided, prioritize the specific location they point to.`;

      const config: any = {
        tools: [{ googleMaps: {} }],
      };

      // Add location bias if coordinates exist
      if (lat && lng) {
        config.toolConfig = {
          retrievalConfig: {
            latLng: {
              latitude: parseFloat(lat),
              longitude: parseFloat(lng)
            }
          }
        };
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: config
      });

      const text = response.text || "ไม่พบข้อมูลเพิ่มเติมจาก AI";
      
      const sources: { title: string; uri: string }[] = [];
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      
      if (groundingChunks) {
        groundingChunks.forEach((chunk: any) => {
          if (chunk.web) {
            sources.push({ title: chunk.web.title, uri: chunk.web.uri });
          } else if (chunk.maps) {
             const title = chunk.maps.title || "แผนที่ Google Maps";
             const uri = chunk.maps.uri; 
             if (uri) {
                sources.push({ title, uri });
             }
          }
        });
      }

      return { text, sources };
    } catch (error) {
      console.error("Gemini API Error:", error);
      return { 
        text: "ไม่สามารถเชื่อมต่อกับบริการ AI ได้ในขณะนี้ (ตรวจสอบ API Key หรือการเชื่อมต่อ)",
        sources: []
      };
    }
  },

  editImage: async (base64Image: string, mimeType: string, prompt: string): Promise<string | null> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Image,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData && part.inlineData.data) {
          return part.inlineData.data;
        }
      }
      return null;
    } catch (error) {
      console.error("Gemini Image Edit Error:", error);
      throw error;
    }
  },

  generateDashboardInsights: async (stats: any, statusDistribution: any): Promise<AIReport | null> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `Analyze the following construction permit dashboard data for an Officer.
      
      Data:
      - Total Requests: ${stats.total}
      - Pending/In-Progress: ${stats.pending}
      - Approved: ${stats.approved}
      - Issued: ${stats.issued}
      - Status Distribution: ${JSON.stringify(statusDistribution)}

      Provide a strategic analysis comprising:
      1. A short executive summary.
      2. 3-4 Key insights (Identify bottlenecks, efficiency rates, or trends).
      3. An actionable plan with 3-5 tasks to improve the workflow, assigning specific roles (e.g., Senior Officer, Field Inspector, Admin).
      
      Respond in Thai language.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING, description: "Short executive summary in Thai" },
              insights: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ['positive', 'negative', 'neutral'] },
                    impact: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }
                  }
                }
              },
              actionPlan: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    task: { type: Type.STRING },
                    priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                    assignedTo: { type: Type.STRING },
                    deadlineSuggestion: { type: Type.STRING }
                  }
                }
              }
            },
            required: ["summary", "insights", "actionPlan"]
          }
        }
      });

      if (response.text) {
        return JSON.parse(response.text) as AIReport;
      }
      return null;

    } catch (error) {
      console.error("Gemini Dashboard Insight Error:", error);
      return null;
    }
  }
};