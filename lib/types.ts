export type TrendSource = "google_trends" | "reddit" | "youtube_trending";

export interface TrendItem {
  id: string;
  source: TrendSource;
  title: string;
  url?: string;
  popularityScore?: number;
  fetchedAt: string; // ISO date
  language?: string;
  region?: string;
  category?: string;
  approved?: boolean;
}

export type ToneOption = "funny" | "professional" | "informative" | "casual";

export interface GeneratedContent {
  id: string;
  trendId: string;
  platform: PlatformKey;
  tone: ToneOption;
  language: string;
  text: string;
  imageUrl?: string;
  createdAt: string; // ISO date
}

export type PlatformKey =
  | "bluesky"
  | "mastodon"
  | "facebook"
  | "instagram"
  | "x"
  | "youtube"
  | "pinterest"
  | "threads";

export interface ScheduledPost {
  id: string;
  platform: PlatformKey;
  contentId: string; // references GeneratedContent.id
  scheduledFor: string; // ISO date
  status: "scheduled" | "posted" | "failed" | "skipped";
  lastError?: string;
  postedAt?: string; // ISO date
}

export interface PlatformSettings {
  bluesky?: { identifier: string; password: string };
  mastodon?: { instanceUrl: string; accessToken: string };
  facebook?: { accessToken: string };
  instagram?: { accessToken: string };
  x?: { apiKey: string; apiSecret: string; accessToken: string; accessSecret: string };
  youtube?: { apiKey: string; refreshToken?: string; clientId?: string; clientSecret?: string };
  pinterest?: { accessToken: string };
  threads?: { accessToken: string };
}

export interface AppConfig {
  defaultLanguage: string;
  defaultRegion: string;
  defaultTone: ToneOption;
}

export interface LogEntry {
  id: string;
  level: "info" | "warn" | "error";
  message: string;
  meta?: Record<string, unknown>;
  createdAt: string; // ISO date
}

export interface DatabaseShape {
  trends: TrendItem[];
  contents: GeneratedContent[];
  scheduled: ScheduledPost[];
  logs: LogEntry[];
  settings: PlatformSettings;
  config: AppConfig;
}
