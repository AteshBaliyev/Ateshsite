import type { Locale } from '@/lib/i18n/config';

export interface PostLocalization {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  readTime?: string;
  secondaryImageCaption?: string;
  calloutTitle?: string;
  calloutBody?: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  secondaryImage?: string;
  secondaryImageCaption?: string;
  secondaryImagePlacement?: 'middle' | 'end';
  calloutTitle?: string;
  calloutBody?: string;
  sourceUrl?: string;
  category: string;
  tags: string[];
  readTime: string;
  published: boolean;
  views: number;
  likes?: number;
  realViews?: number;
  realLikes?: number;
  youtubeUrl?: string;
  youtubePlacement?: 'middle' | 'end';
  translations?: Partial<Record<Locale, PostLocalization>>;
  createdAt: string;
  updatedAt: string;
}

export interface CountryAnalyticsItem {
  code: string;
  visitors: number;
  articleReads: number;
  lastVisitAt: string;
}

export type AnalyticsPeriod = 'today' | 'yesterday' | 'week' | 'month' | 'day' | 'range' | 'all';

export interface DailyAnalyticsPoint {
  date: string;
  visitors: number;
  articleReads: number;
}

export interface TopPostAnalyticsItem {
  postId: string;
  title: string;
  slug: string;
  reads: number;
}

export interface AnalyticsBreakdownCounts {
  devices: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
  sources: {
    direct: number;
    search: number;
    ai: number;
    social: number;
    referral: number;
  };
  locales: Record<string, number>;
}

export interface DetailedAnalyticsResponse {
  period: AnalyticsPeriod;
  fromDate: string;
  toDate: string;
  adminSdkActive: boolean;
  summary: {
    visitors: number;
    articleReads: number;
    totalEvents: number;
    activeCountries: number;
    avgDailyVisitors: number;
  };
  dailySeries: DailyAnalyticsPoint[];
  countries: CountryAnalyticsItem[];
  topPosts: TopPostAnalyticsItem[];
  devices: AnalyticsBreakdownCounts['devices'];
  sources: AnalyticsBreakdownCounts['sources'];
  locales: Record<string, number>;
  legacyCountries: CountryAnalyticsItem[];
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  fullDetails: string;
  category: string;
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  achievements?: string;
  metrics?: {
    label: string;
    value: string;
  }[];
  techStack: string[];
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface YouTubeVideo {
  id: string;
  videoId: string;
  title: string;
  channelName: string;
  channelUrl: string;
  thumbnailUrl: string;
  description: string;
  viewsDisplay: string;
  publishedDate: string;
  orderIndex: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  contactInfo: string;
  subject?: string;
  message: string;
  createdAt: string;
}

export interface DatabaseData {
  posts: Post[];
  projects: Project[];
  videos: YouTubeVideo[];
  messages: ContactMessage[];
}

export type StorageFolder = 'posts' | 'projects' | 'gallery';

export interface UploadedImageItem {
  name: string;
  fullPath: string;
  url: string;
  size: number;
  contentType: string;
  folder: StorageFolder;
  timeCreated: string;
}

export interface StorageHealthStatus {
  bucket: string;
  storageConnected: boolean;
  storageError?: string;
}

export interface FirebaseHealthStatus {
  projectId: string;
  storageBucket: string;
  firestoreConnected: boolean;
  adminSdkActive?: boolean;
  firestoreError?: string;
  seeded: boolean;
  counts: {
    posts: number;
    projects: number;
    videos: number;
    messages: number;
  };
}
