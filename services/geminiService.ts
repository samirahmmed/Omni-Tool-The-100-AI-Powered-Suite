
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { GroundingSource } from '../types';

export const handleGeminiApiError = (error: any): string => {
    console.error("Gemini API Error:", error);

    const message = error.message || error.toString();
    
    // Invalid API Key
    if (message.includes('API key not valid') || message.includes('API_KEY_INVALID')) {
        return "Invalid Gemini API Key. Please check the key in Settings and try again.";
    }
    
    // Quota Exceeded
    if (message.includes('429') && (message.includes('quota') || message.includes('RESOURCE_EXHAUSTED'))) {
        return "You have exceeded your Gemini API quota. Please check your plan and billing details.";
    }

    // Prompt blocked for safety
    if (message.includes('SAFETY')) {
        return "The prompt was blocked due to safety settings. Please modify your request.";
    }

    // Generic network or server error
    if (message.includes('FETCH_ERROR') || message.includes('500') || message.includes('503')) {
        return "The AI service is currently unavailable due to a network or server issue. Please try again later.";
    }

    return "An unknown error occurred with the AI service. Please check your API key and try again.";
};


class GeminiService {
    
    public async generateContent(apiKey: string, prompt: string): Promise<string> {
        if (!apiKey) throw new Error("Gemini API key is not configured.");
        try {
            const ai = new GoogleGenAI({ apiKey });
            const response: GenerateContentResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            return response.text;
        } catch (error) {
            throw new Error(handleGeminiApiError(error));
        }
    }
    
    public async generateContentWithImage(apiKey: string, prompt: string, imageBase64: string, mimeType: string): Promise<string> {
        if (!apiKey) throw new Error("Gemini API key is not configured.");
        try {
            const ai = new GoogleGenAI({ apiKey });
            const imagePart = {
                inlineData: {
                    data: imageBase64,
                    mimeType: mimeType,
                },
            };
            const textPart = { text: prompt };

            const response: GenerateContentResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts: [textPart, imagePart] },
            });
            return response.text;
        } catch (error) {
            throw new Error(handleGeminiApiError(error));
        }
    }

    public async generateContentWithGoogleSearch(apiKey: string, prompt: string): Promise<{ text: string; sources: GroundingSource[] }> {
        if (!apiKey) throw new Error("Gemini API key is not configured.");
        try {
            const ai = new GoogleGenAI({ apiKey });
            const response: GenerateContentResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    tools: [{ googleSearch: {} }],
                },
            });
            const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
            return { text: response.text, sources: sources as GroundingSource[] };
        } catch (error) {
            throw new Error(handleGeminiApiError(error));
        }
    }

    public async generateImage(apiKey: string, prompt: string): Promise<string> {
        if (!apiKey) throw new Error("Gemini API key is not configured.");
        try {
            const ai = new GoogleGenAI({ apiKey });
            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: prompt,
                config: {
                  numberOfImages: 1,
                  outputMimeType: 'image/jpeg',
                },
            });
    
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } catch (error) {
            throw new Error(handleGeminiApiError(error));
        }
    }

    public createChat(apiKey: string, systemInstruction?: string): Chat {
        if (!apiKey) throw new Error("Gemini API key is not configured.");
        const ai = new GoogleGenAI({ apiKey });
        return ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: systemInstruction || 'You are a helpful AI assistant integrated into a multi-tool application.',
            }
        });
    }
    
    public async findTool(apiKey: string, task: string, toolNames: string[]): Promise<string> {
        const prompt = `From the following list of tools, which one is best for the task: "${task}"? Respond with only the name of the best tool from the list. If no tool is suitable, respond with "None".\n\nTools: [${toolNames.join(', ')}]`;
        return this.generateContent(apiKey, prompt);
    }

    public async verifyApiKey(apiKey: string): Promise<{ isValid: boolean; message: string }> {
        if (!apiKey) return { isValid: false, message: "API Key cannot be empty." };
        try {
            const ai = new GoogleGenAI({ apiKey });
            await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: 'h', // minimal prompt
                config: { thinkingConfig: { thinkingBudget: 0 } } // make it fast and cheap
            });
            return { isValid: true, message: "API Key is valid." };
        } catch (error) {
            return { isValid: false, message: handleGeminiApiError(error) };
        }
    }
}

export const geminiService = new GeminiService();
