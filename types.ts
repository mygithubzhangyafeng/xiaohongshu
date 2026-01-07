
export enum AssetType {
  LAPTOP = '电脑',
  CAMERA = '相机',
  PHONE = '手机',
  WATCH = '名表',
  BAG = '名包',
  OTHER = '其他物资'
}

export enum GenerationStyle {
  EMOTIONAL = '走心叙事',
  BENEFIT = '利益直给',
  URGENT = '深夜急救',
  PROFESSIONAL = '专业信任',
  TRENDY = '网络热梗'
}

export interface GeneratedContent {
  id: string;
  title: string;
  body: string;
  imageUrl: string;
  timestamp: number;
  assetType: AssetType;
  style: GenerationStyle;
}

export interface GeminiResponse {
  title: string;
  content: string;
  imagePrompt: string;
}
