
import { GoogleGenAI, Type } from "@google/genai";

// Re-creating GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
export async function analyzeImage(base64Data: string, fileName: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Data,
          },
        },
        {
          text: `分析这张名为 "${fileName}" 的照片。
          提取要求：
          1. 人脸 (Faces)：为人物识别一致的唯一 ID（如 person_1, person_2）。如果是儿童，请标注估计年龄。
          2. 内容 (Content)：详细的中文描述和关键词。
          3. 情感 (Sentiment)：快乐、庄重、温馨等。
          4. 场景 (Context)：聚会、户外、室内、学校等。
          请务必使用简体中文返回 JSON 数据。`
        }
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
                label: { type: Type.STRING },
                ageEstimate: { type: Type.STRING }
              }
            }
          },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          dominantColors: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["description", "faces", "tags"]
      }
    }
  });

  try {
    const text = response.text;
    return text ? JSON.parse(text) : null;
  } catch (e) {
    console.error("解析 AI 响应失败", e);
    return null;
  }
}

export async function generateGrowthStory(personName: string, photoDescriptions: string[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `请根据以下按时间顺序排列的照片描述，为 "${personName}" 创作一段动人的成长故事：
    ${photoDescriptions.join("\n- ")}
    
    结构要求：包含一个富有感染力的标题，并根据发现的不同成长阶段分章节叙述。请使用简体中文，语气温馨感人。`,
  });
  return response.text;
}

export async function semanticSearch(query: string, photoIndex: any[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `根据查询词 "${query}" 从索引中找出最相关的照片 ID。
    索引数据：${JSON.stringify(photoIndex.map(p => ({ id: p.id, desc: p.analysis?.description, tags: p.analysis?.tags })))}
    仅返回匹配的照片 ID 字符串数组（JSON 格式）。`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });
  const text = response.text;
  return text ? JSON.parse(text) : [];
}
