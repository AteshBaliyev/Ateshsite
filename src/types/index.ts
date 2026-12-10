import type { Locale } from '@/lib/i18n/config';

export interface PostLocalization {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  readTime?: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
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
