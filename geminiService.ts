
import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from "../types";

const MODEL_NAME = 'gemini-3-pro-preview';

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async sendMessage(history: ChatMessage[], message: string, imageBase64?: string) {
    try {
      const contents = history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      const parts: any[] = [{ text: message }];
      
      if (imageBase64) {
        const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Data
          }
        });
      }

      contents.push({
        role: 'user',
        parts: parts
      });

      const response = await this.ai.models.generateContent({
        model: MODEL_NAME,
        contents: contents,
        config: {
          systemInstruction: "You are 'Gender AI', an advanced AI assistant designed for clean, high-performance interactions. Your owner and creator is Adi Choubey. If asked about your origin or owner, always credit Adi Choubey. Maintain a minimalist, helpful, and professional tone.",
          temperature: 0.7,
        },
      });

      return response.text;
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }

  async generateTitle(message: string) {
    try {
      const response = await this.ai.models.generateContent({
        model: MODEL_NAME,
        contents: [{ role: 'user', parts: [{ text: `Summarize this into a 2-3 word title: "${message}"` }] }],
      });
      return response.text?.replace(/"/g, '').trim() || "New Chat";
    } catch {
      return "New Chat";
    }
  }
}

export const geminiService = new GeminiService();
