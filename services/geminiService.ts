
import { GoogleGenAI, Type } from "@google/genai";

// Fix: Always use named parameter for apiKey and directly access process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFeedback = async (message: string): Promise<{ sentiment: 'positive' | 'neutral' | 'negative', summary: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following message related to a Valentine's Day card order. Provide a short 1-sentence summary of the user's intent or message, and classify the sentiment (positive, neutral, or negative). Message: "${message}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: {
              type: Type.STRING,
              description: "The sentiment of the order note: positive, neutral, or negative."
            },
            summary: {
              type: Type.STRING,
              description: "A very brief summary of the order intent or card message."
            }
          },
          required: ["sentiment", "summary"]
        }
      }
    });

    // Fix: Access response.text directly (it is a getter, not a method)
    const result = JSON.parse(response.text || '{}');
    return {
      sentiment: (result.sentiment || 'neutral').toLowerCase() as any,
      summary: result.summary || 'Analysis unavailable'
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { sentiment: 'neutral', summary: 'Analysis unavailable' };
  }
};
