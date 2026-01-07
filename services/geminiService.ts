
import { GoogleGenAI, Type } from "@google/genai";
import { AssetType, GenerationStyle, GeminiResponse } from "../types";

const API_KEY = process.env.API_KEY || "";

export const generateXHSContent = async (assetType: AssetType, style: GenerationStyle): Promise<GeminiResponse> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });

  // 增加随机性元素
  const randomSeed = Math.random().toString(36).substring(7);

  const stylePrompts = {
    [GenerationStyle.EMOTIONAL]: "用第一人称讲故事，描述一个不得不暂时告别心爱物品但又充满希望的时刻，强调'保管'的温度。",
    [GenerationStyle.BENEFIT]: "简单粗暴，列出3-5个无法拒绝的理由（价格高、放款快、流程简），突出'效率'。",
    [GenerationStyle.URGENT]: "制造紧迫感，针对急需周转的场景，用'救急'、'回血'、'在线等'等关键词。",
    [GenerationStyle.PROFESSIONAL]: "科普风格，讲解抵押/保管的专业流程，强调安全可靠，适合建立长期信任。",
    [GenerationStyle.TRENDY]: "使用大量的网络热梗（如：尊嘟假嘟、绝绝子、泰裤辣），语气活泼，面向Z世代。"
  };

  const textPrompt = `你是一个深耕小红书5年的爆款笔记专家。
当前任务：为“${assetType}抵押/保管”业务撰写一篇笔记。
风格要求：${stylePrompts[style]}
随机因子：${randomSeed} (请确保内容与之前的模板完全不同，拒绝陈词滥调)

要求细节：
1. 标题：包含[数字]、[爆款词]、[情绪符号]。拒绝平铺直叙。
2. 正文：
   - 开篇第一句就要抓住眼球（Hook）。
   - 中间分段清晰，使用大量小红书热门Emoji。
   - 结尾要有互动引导（CTA）。
3. 标签：至少6个，包含行业词和流量词。
4. 图片提示词：请生成一段详细的英文Stable Diffusion提示词，描述一张${assetType}在温馨或专业场景下的质感照片，要有光影感。

返回格式：JSON
{
  "title": "标题",
  "content": "正文内容",
  "imagePrompt": "英文图片描述"
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: textPrompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.STRING },
          imagePrompt: { type: Type.STRING }
        },
        required: ["title", "content", "imagePrompt"]
      }
    },
  });

  return JSON.parse(response.text.trim());
};

export const generateXHSImage = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `${prompt}, cinematic lighting, high end commercial photography, depth of field, 8k, xiaohongshu style.` }]
    },
    config: {
      imageConfig: {
        aspectRatio: "3:4",
      }
    }
  });

  let imageUrl = '';
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      break;
    }
  }

  if (!imageUrl) throw new Error("Image generation failed");
  return imageUrl;
};
