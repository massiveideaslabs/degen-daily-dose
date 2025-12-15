
export interface SourceLink {
  title: string;
  url: string;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string; // Display date string e.g. "October 26, 2023"
  timestamp: number; // Unix timestamp for sorting
  summary: string;
  companies: string[];
  citationIndices: number[]; // e.g., [0, 2] corresponding to grounding chunks
  sourceLinks: SourceLink[];
}

export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}

export interface NewsResponse {
  items: NewsItem[];
  groundingChunks: GroundingChunk[];
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
