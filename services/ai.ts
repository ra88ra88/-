
import { GoogleGenAI, Type } from "@google/genai";
import { AISettings } from "../types";

// Default settings
let settings: AISettings = {
  provider: 'gemini',
  localEndpoint: 'http://localhost:11434',
  localModel: 'llama3-vision'
};

export function updateAISettings(newSettings: AISettings) {
  settings = newSettings;
}

export async function analyzeImage(base64Data: string, fileName: string) {
  if (settings.provider === 'gemini') {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
          { text: `分析名为 "${fileName}" 的照片。提取: 1.人脸ID 2.详细中文描述 3.标签。以JSON返回。` }
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            faces: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  ageEstimate: { type: Type.STRING }
                }
              }
            },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["description", "faces", "tags"]
        }
      }
    });
    return JSON.parse(response.text);
  } else {
    // Local Ollama Implementation
    try {
      const response = await fetch(`${settings.localEndpoint}/api/generate`, {
        method: 'POST',
        body: JSON.stringify({
          model: settings.localModel,
          prompt: `分析这张名为 "${fileName}" 的照片，识别其中的人脸、详细场景和标签。请务必以JSON格式返回包含 description, faces (id, ageEstimate 数组), tags 的数据。`,
          images: [base64Data],
          stream: false,
          format: "json"
        })
      });
      const data = await response.json();
      return JSON.parse(data.response);
    } catch (e) {
      throw new Error("本地模型连接失败，请确保 Ollama 正在运行");
    }
  }
}

export async function generateGrowthStory(personName: string, photoDescriptions: string[]) {
  const prompt = `为 "${personName}" 创作一段动人的中文成长故事：\n${photoDescriptions.join("\n- ")}`;
  
  if (settings.provider === 'gemini') {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });
    return response.text;
  } else {
    const response = await fetch(`${settings.localEndpoint}/api/generate`, {
      method: 'POST',
      body: JSON.stringify({
        model: settings.localModel,
        prompt: prompt,
        stream: false
      })
    });
    const data = await response.json();
    return data.response;
  }
}
