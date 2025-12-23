import { GoogleGenAI, Type } from "@google/genai";
import { Block } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateSEOMetadata = async (blocks: Block[], currentTitle: string) => {
  if (!apiKey) {
    console.warn("No API Key available for Gemini.");
    return null;
  }

  // Extract text content from blocks to give context to Gemini
  const contentText = blocks
    .map(b => b.data.text || b.data.caption || b.data.title || '')
    .join('\n')
    .substring(0, 5000); // Limit context

  const prompt = `
    Based on the following article content and title, generate SEO metadata in Persian (Farsi).
    
    Article Title: ${currentTitle}
    
    Content Preview:
    ${contentText}
    
    Return a JSON object with:
    - metaTitle (max 60 chars)
    - metaDescription (max 160 chars)
    - keywords (comma separated, max 10 keywords)
    - excerpt (a short summary for the homepage, max 30 words)
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            metaTitle: { type: Type.STRING },
            metaDescription: { type: Type.STRING },
            keywords: { type: Type.STRING },
            excerpt: { type: Type.STRING },
          },
          required: ["metaTitle", "metaDescription", "keywords", "excerpt"]
        }
      }
    });

    const jsonStr = response.text;
    if (!jsonStr) return null;
    return JSON.parse(jsonStr);

  } catch (error) {
    console.error("Error generating SEO with Gemini:", error);
    return null;
  }
};