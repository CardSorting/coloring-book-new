
import { GoogleGenAI, Type } from "@google/genai";
import { Page } from "../types";

const apiKey = process.env.API_KEY || "";

// Initialize generic client for text
const getClient = () => {
  if (!apiKey) throw new Error("API Key is missing. Please set process.env.API_KEY.");
  return new GoogleGenAI({ apiKey });
};

export const generateBookIdeas = async (theme: string, count: number = 5): Promise<Partial<Page>[]> => {
  const ai = getClient();
  
  const prompt = `
    Generate ${count} creative coloring book page concepts based on the theme: "${theme}".
    For each concept, provide a title, a short caption (description for the user), and a detailed image generation prompt.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              caption: { type: Type.STRING },
              artPrompt: { type: Type.STRING }
            },
            required: ["title", "caption", "artPrompt"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    
    // Map to our Page structure partially
    return data.map((item: any, index: number) => ({
      kind: 'coloring_page',
      title: item.title,
      caption: item.caption,
      art: {
        source: 'generated',
        prompt: item.artPrompt,
        model: 'gemini-2.5-flash-image', // Default suggestion
        line_art: {
            method: 'model_lineart',
            remove_background: true
        }
      }
    }));
  } catch (error) {
    console.error("Gemini Idea Gen Error:", error);
    throw error;
  }
};

export const enhanceMetadata = async (currentTitle: string): Promise<any> => {
    const ai = getClient();
    const prompt = `Given the coloring book title "${currentTitle}", suggest a catchy subtitle, 5 relevant keywords, and the best target audience category (kids, teens, adults, or all-ages).`;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        subtitle: { type: Type.STRING },
                        keywords: { 
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        },
                        audience: { 
                            type: Type.STRING,
                            enum: ["kids", "teens", "adults", "all-ages"]
                        }
                    },
                    required: ["subtitle", "keywords", "audience"]
                }
            }
        });
        
        const text = response.text;
        if (!text) throw new Error("No response text from Gemini");
        return JSON.parse(text);
    } catch (e) {
        console.error("Gemini Metadata Error", e);
        throw e;
    }
}

export const generatePageImage = async (userPrompt: string): Promise<string> => {
  const ai = getClient();
  
  // Construct a prompt specifically for coloring book pages
  const coloringBookPrompt = `
    Create a professional black and white coloring book page. 
    Subject: ${userPrompt}.
    Style Requirements:
    - Pure black lines on white background.
    - No grayscale, no shading, no colors.
    - Clear, continuous lines suitable for coloring.
    - High contrast line art.
    - Aspect Ratio: 3:4 (Vertical).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [{ text: coloringBookPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4"
        }
      }
    });

    // Iterate through parts to find the image data
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Gemini Image Gen Error:", error);
    throw error;
  }
};
