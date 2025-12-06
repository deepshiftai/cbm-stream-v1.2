
import { GoogleGenAI, Type } from "@google/genai";
import { Track } from '../types';

// Initialize Gemini
// Note: In a real production app, ensure this is handled securely.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateTrackMetadata = async (rawInput: string): Promise<{ title: string; description: string; tags: string[]; category: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate professional metadata for an audio track based on these raw notes: "${rawInput}". Return JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A catchy, short title" },
            description: { type: Type.STRING, description: "A compelling 2-sentence description" },
            tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "5 relevant tags" },
            category: { type: Type.STRING, description: "One of: Music, Podcast, Education, Radio, Ugandan Music, Audiobooks" }
          },
          required: ["title", "description", "tags", "category"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Metadata Error:", error);
    // Fallback if API fails or key is missing
    return {
      title: "Untitled Track",
      description: "Could not generate description.",
      tags: ["audio"],
      category: "Music"
    };
  }
};

export const getAIRecommendations = async (history: string[]): Promise<{ suggestion: string; reasoning: string }[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Based on this listening history: ${history.join(', ')}. Suggest 3 new fictional audio content ideas (Title + Artist) that fit the user's taste.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              suggestion: { type: Type.STRING, description: "Title by Artist" },
              reasoning: { type: Type.STRING, description: "Why this was suggested" }
            }
          }
        }
      }
    });
    
    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Recs Error:", error);
    return [];
  }
};
