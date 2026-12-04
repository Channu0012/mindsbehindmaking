export type LivePlatform = "X" | "Substack" | "Note";

export interface ChannelSettings {
  channelName: string;
  hostName: string;
  youtubeHandle: string;
  youtubeUrl: string;
  subscribeUrl: string;
  xHandle: string;
  xUrl: string;
  substackName: string;
  substackUrl: string;
  email: string;
  location: string;
  heroHeadline: string;
  heroSubline: string;
}

export interface Episode {
  id: string;
  slug: string;
  number: string;
  season: string;
  title: string;
  summary: string;
  description: string;
  takeaways: string[];
  youtubeUrl: string;
  videoId: string;
  thumbnailUrl: string;
  duration: string;
  publishedAt: string;
  tags: string[];
  featured: boolean;
}

export interface PromptStep {
  id: string;
  stepNumber: number;
  title: string;
  prompt: string;
  toolName: string;
  toolUrl: string;
  note?: string;
}

export interface PromptPlaybook {
  id: string;
  slug: string;
  episodeSlug?: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  stack: string[];
  publishedAt: string;
  steps: PromptStep[];
}

export interface LivePost {
  id: string;
  platform: LivePlatform;
  title?: string;
  content: string;
  url?: string;
  publishedAt: string;
  pinned: boolean;
}

export interface Partner {
  id: string;
  name: string;
  category: string;
  description: string;
  websiteUrl: string;
  logoUrl?: string;
  monogram: string;
  featured: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  inquiryType: string;
  company?: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface CmsData {
  updatedAt: string;
  channel: ChannelSettings;
  episodes: Episode[];
  prompts: PromptPlaybook[];
  livePosts: LivePost[];
  partners: Partner[];
  messages: ContactMessage[];
}

export interface StorageStatus {
  mode: "upstash-redis" | "local-json" | "read-only-fallback";
  writable: boolean;
  note: string;
}
