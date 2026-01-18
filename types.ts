
export interface PhotoMetadata {
  id: string;
  name: string;
  lastModified: number;
  size: number;
  type: string;
  analysis?: {
    faces: Array<{
      id: string;
      name?: string;
      label?: string;
      boundingBox?: number[];
      confidence?: number;
      ageEstimate?: string;
    }>;
    tags: string[];
    description: string;
    dominantColors?: string[];
    timestamp?: string;
  };
  thumbnail?: string;
}

export type AIProvider = 'gemini' | 'local';

export interface AISettings {
  provider: AIProvider;
  localEndpoint: string;
  localModel: string;
}

export type ViewType = 'gallery' | 'people' | 'search' | 'album' | 'indexing' | 'settings';
