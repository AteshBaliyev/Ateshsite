'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Post,
  Project,
  YouTubeVideo,
  ContactMessage,
  FirebaseHealthStatus,
  StorageHealthStatus,
  UploadedImageItem,
  StorageFolder,
  CountryAnalyticsItem,
  AnalyticsPeriod,
  DetailedAnalyticsResponse,
} from '@/types';
import {
  FileText,
  FolderGit2,
  MessageSquare,
  LogOut,
  Plus,
  Trash2,
  Edit,
  ExternalLink,
  Shield,
  Bot,
  CheckCircle,
  Code,
  Flame,
  Image as ImageIcon,
  Upload,
  RefreshCw,
  Copy,
  Check,
  AlertTriangle,
  Database,
  Loader2,
  Eye,
  Heart,
  Link2,
  Calendar,
  Globe,
  BarChart3,
  Smartphone,
  Monitor,
  Tablet,
  Lightbulb,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { YouTubeIcon } from '@/components/Icons';
import AdminImageField from '@/components/AdminImageField';
import RichContent from '@/components/RichContent';
import { slugifyText } from '@/lib/seo';
import { getCountryMeta } from '@/lib/country-meta';
import { bakuDatetimeLocalToIso, formatBlogDate, toBakuDatetimeLocal } from '@/lib/date';

interface AdminDashboardProps {
  initialPosts: Post[];
  initialProjects: Project[];
  initialVideos: YouTubeVideo[];
  initialMessages: ContactMessage[];
  initialFirebaseHealth: FirebaseHealthStatus;
  initialImages: UploadedImageItem[];
  initialStorageHealth: StorageHealthStatus;
  initialCountries?: CountryAnalyticsItem[];
  initialAnalytics?: DetailedAnalyticsResponse;
}

function getTodayBakuClient(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Baku',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminDashboard({
  initialPosts,
  initialProjects,
  initialVideos,
  initialMessages,
  initialFirebaseHealth,
  initialImages,
  initialStorageHealth,
  initialCountries = [],
  initialAnalytics,
}: AdminDashboardProps) {
  const router = useRouter();
  const mediaUploadRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<
    'posts' | 'projects' | 'media' | 'videos' | 'messages' | 'analytics' | 'automation'
  >('posts');

  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [videos, setVideos] = useState<YouTubeVideo[]>(initialVideos);
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [images, setImages] = useState<UploadedImageItem[]>(initialImages);
  const [countries, setCountries] = useState<CountryAnalyticsItem[]>(initialCountries);
  const [analytics, setAnalytics] = useState<DetailedAnalyticsResponse | null>(
    initialAnalytics || null
  );
  const [analyticsPeriod, setAnalyticsPeriod] = useState<AnalyticsPeriod>('week');
  const [analyticsDay, setAnalyticsDay] = useState<string>(getTodayBakuClient);
  const [analyticsRangeFrom, setAnalyticsRangeFrom] = useState<string>(
    initialAnalytics?.fromDate || getTodayBakuClient()
  );
  const [analyticsRangeTo, setAnalyticsRangeTo] = useState<string>(
    initialAnalytics?.toDate || getTodayBakuClient()
  );
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const knownMessageIdsRef = useRef<Set<string>>(new Set(initialMessages.map((m) => m.id)));

  const [firebaseHealth, setFirebaseHealth] = useState<FirebaseHealthStatus>(initialFirebaseHealth);
  const [storageHealth, setStorageHealth] = useState<StorageHealthStatus>(initialStorageHealth);

  // Modal states
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [showOptionalPostFields, setShowOptionalPostFields] = useState(false);
  const [editingPost, setEditingPost] = useState<
    | (Partial<Omit<Post, 'tags'>> & {
        tags?: string[] | string;
        dateLocal?: string;
        autoTranslate?: boolean;
      })
    | null
  >(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [postPreviewMode, setPostPreviewMode] = useState(false);
  const postContentRef = useRef<HTMLTextAreaElement>(null);

  const applyPostFormat = (prefix: string, suffix = '', placeholder = 'mətn') => {
    const textarea = postContentRef.current;
    const current = editingPost?.content || '';
    if (!textarea) {
      setEditingPost((prev) =>
        prev ? { ...prev, content: `${current}${prefix}${placeholder}${suffix}` } : prev
      );
      return;
    }

    const start = textarea.selectionStart ?? current.length;
    const end = textarea.selectionEnd ?? current.length;
    const selected = current.slice(start, end) || placeholder;
    const next = `${current.slice(0, start)}${prefix}${selected}${suffix}${current.slice(end)}`;
    setEditingPost((prev) => (prev ? { ...prev, content: next } : prev));

    requestAnimationFrame(() => {
      textarea.focus();
      const cursorStart = start + prefix.length;
      const cursorEnd = cursorStart + selected.length;
      textarea.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<
    (Partial<Omit<Project, 'techStack'>> & { techStack?: string[] | string }) | null
  >(null);

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Partial<YouTubeVideo> | null>(null);

  const [mediaFolder, setMediaFolder] = useState<StorageFolder>('gallery');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 5000);
  }, []);

  const buildAnalyticsUrl = useCallback(
    (
      period: AnalyticsPeriod = analyticsPeriod,
      day: string = analyticsDay,
      from: string = analyticsRangeFrom,
      to: string = analyticsRangeTo
    ) => {
      const qs = new URLSearchParams({ period });
      if (period === 'day' && day) qs.set('date', day);
      if (period === 'range') {
        if (from) qs.set('from', from);
        if (to) qs.set('to', to);
      }
      return `/api/admin/analytics?${qs.toString()}`;
    },
    [analyticsPeriod, analyticsDay, analyticsRangeFrom, analyticsRangeTo]
  );

  const fetchAnalyticsReport = useCallback(
    async (
      period: AnalyticsPeriod = analyticsPeriod,
      day: string = analyticsDay,
      from: string = analyticsRangeFrom,
      to: string = analyticsRangeTo
    ) => {
      setAnalyticsLoading(true);
      try {
        const res = await fetch(buildAnalyticsUrl(period, day, from, to), {
          cache: 'no-store',
        });
        if (res.ok) {
          const data = (await res.json()) as DetailedAnalyticsResponse;
          setAnalytics(data);
          if (Array.isArray(data?.countries)) {
            setCountries(data.countries);
          }
        }
      } catch {
        // Ignore network error
      } finally {
        setAnalyticsLoading(false);
      }
    },
    [buildAnalyticsUrl, analyticsPeriod, analyticsDay, analyticsRangeFrom, analyticsRangeTo]
  );

  const syncLiveFeeds = useCallback(async () => {
    try {
      const [msgRes, analyticsRes] = await Promise.all([
        fetch('/api/admin/messages', { cache: 'no-store' }),
        fetch(buildAnalyticsUrl(), { cache: 'no-store' }),
      ]);

      if (msgRes.ok) {
        const freshMessages = (await msgRes.json()) as ContactMessage[];
        if (Array.isArray(freshMessages)) {
          let newCount = 0;
          for (const m of freshMessages) {
            if (!knownMessageIdsRef.current.has(m.id)) {
              knownMessageIdsRef.current.add(m.id);
              newCount += 1;
            }
          }
          setMessages(freshMessages);
          if (newCount > 0) {
            setUnreadMessagesCount((prev) => prev + newCount);
            showNotice(`${newCount} yeni əlaqə müraciəti daxil oldu!`);
          }
        }
      }

      if (analyticsRes.ok) {
        const data = (await analyticsRes.json()) as DetailedAnalyticsResponse;
        setAnalytics(data);
        if (Array.isArray(data?.countries)) {
          setCountries(data.countries);
        }
      }
    } catch {
      // Silent background poll ignore
    }
  }, [showNotice, buildAnalyticsUrl]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        syncLiveFeeds();
      }
    }, 6000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncLiveFeeds();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncLiveFeeds]);

  // REFRESH FIREBASE STATUS & CONTENT
  const refreshFirebaseData = async () => {
    setSyncLoading(true);
    try {
      const [statusRes, uploadRes, postsRes, projectsRes, videosRes, msgRes, analyticsRes] =
        await Promise.all([
          fetch('/api/admin/firebase', { cache: 'no-store' }),
          fetch('/api/admin/upload', { cache: 'no-store' }),
          fetch('/api/admin/posts', { cache: 'no-store' }),
          fetch('/api/admin/projects', { cache: 'no-store' }),
          fetch('/api/admin/videos', { cache: 'no-store' }),
          fetch('/api/admin/messages', { cache: 'no-store' }),
          fetch(buildAnalyticsUrl(), { cache: 'no-store' }),
        ]);

      if (statusRes.ok) {
        const statusData = await statusRes.json();
        setFirebaseHealth(statusData.firestore);
        setStorageHealth(statusData.storage);
      }
      if (uploadRes.ok) {
        const uploadData = await uploadRes.json();
        setImages(uploadData.images || []);
        if (uploadData.health) setStorageHealth(uploadData.health);
      }
      if (postsRes.ok) setPosts(await postsRes.json());
      if (projectsRes.ok) setProjects(await projectsRes.json());
      if (videosRes.ok) setVideos(await videosRes.json());
      if (msgRes.ok) {
        const latestMsgs = (await msgRes.json()) as ContactMessage[];
        knownMessageIdsRef.current = new Set(latestMsgs.map((m) => m.id));
        setMessages(latestMsgs);
      }
      if (analyticsRes.ok) {
        const aData = (await analyticsRes.json()) as DetailedAnalyticsResponse;
        setAnalytics(aData);
        setCountries(aData.countries || []);
      }

      showNotice('Firebase statusu və məlumatlar yeniləndi!');
    } catch {
      alert('Firebase məlumatlarını yeniləmək mümkün olmadı');
    } finally {
      setSyncLoading(false);
    }
  };

  // SEED DATA, MIGRATE IMAGES OR TRANSLATE POSTS TO 10 LANGUAGES
  const handleFirebaseAction = async (action: 'seed' | 'migrate-images' | 'translate-posts') => {
    setSyncLoading(true);
    try {
      const res = await fetch('/api/admin/firebase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, force: action !== 'translate-posts' }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Firebase əməliyyatı alınmadı');

      await refreshFirebaseData();
      if (action === 'seed') {
        showNotice(
          `Yazılar və layihələr Firebase Firestore-a köçürüldü! (${data.counts.posts} yazı, ${data.counts.projects} layihə, ${data.counts.videos} video)`
        );
      } else if (action === 'translate-posts') {
        showNotice(
          `Məqalələrin 10 dildə tərcüməsi tamamlandı! Yenilənən məqalə sayı: ${data.updatedCount}`
        );
      } else {
        showNotice(
          `Şəkillərin Firebase Firestore köçürülməsi tamamlandı! Köçürülən: ${data.migratedCount}, Ötürülən: ${data.skippedCount}`
        );
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Xəta baş verdi');
    } finally {
      setSyncLoading(false);
    }
  };

  // UPLOAD IMAGE FROM MEDIA TAB
  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingMedia(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', mediaFolder);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Şəkil yüklənmədi');

      setImages((prev) => [data.image, ...prev]);
      showNotice('Şəkil Cloud Firestore-a uğurla yükləndi!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Şəkil yüklənərkən xəta baş verdi');
    } finally {
      setUploadingMedia(false);
      if (mediaUploadRef.current) {
        mediaUploadRef.current.value = '';
      }
    }
  };

  const handleDeleteImage = async (fullPath: string) => {
    if (!confirm('Bu şəkli Cloud Firestore-dan silmək istədiyinizdən əminsiniz?')) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/upload?path=${encodeURIComponent(fullPath)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setImages((prev) => prev.filter((img) => img.fullPath !== fullPath));
      showNotice('Şəkil Cloud Firestore-dan silindi!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Silinmə zamanı xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUrl = async (item: UploadedImageItem) => {
    try {
      const absoluteOrRelative =
        item.url.startsWith('/') && typeof window !== 'undefined'
          ? `${window.location.origin}${item.url}`
          : item.url;
      await navigator.clipboard.writeText(absoluteOrRelative);
      setCopiedPath(item.fullPath);
      showNotice('Firestore şəkil linki panoya kopyalandı!');
      setTimeout(() => setCopiedPath(null), 2500);
    } catch {
      alert('Link kopyalana bilmədi');
    }
  };

  // LOGOUT
  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const handleCopyPostLink = async (slug: string) => {
    const url = `https://www.atesh.site/bloq/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedPath(`post-${slug}`);
      showNotice(`Bloq linki kopyalandı: ${url}`);
      setTimeout(() => setCopiedPath(null), 2500);
    } catch {
      alert('Link kopyalana bilmədi');
    }
  };

  // POST CRUD
  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost?.title) return;
    setLoading(true);

    const normalizedSlug = slugifyText(editingPost.slug || editingPost.title);
    const isoDate = editingPost.dateLocal ? bakuDatetimeLocalToIso(editingPost.dateLocal) : undefined;

    try {
      const res = await fetch('/api/admin/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editingPost,
          slug: normalizedSlug,
          createdAt: isoDate || editingPost.createdAt,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (editingPost.id) {
        setPosts(posts.map((p) => (p.id === data.post.id ? data.post : p)));
        showNotice('Yazı Firebase Firestore-da yeniləndi!');
      } else {
        setPosts([data.post, ...posts]);
        showNotice('Yeni yazı Firebase Firestore-a əlavə edildi!');
      }

      setPostModalOpen(false);
      setEditingPost(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm('Bu postu silmək istədiyinizdən əminsiniz?')) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/posts?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPosts(posts.filter((p) => p.id !== id));
      showNotice('Yazı Firebase Firestore-dan silindi!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Silinmə zamanı xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  // PROJECT CRUD
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject?.title || !editingProject?.slug) return;
    setLoading(true);

    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProject),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (editingProject.id) {
        setProjects(projects.map((p) => (p.id === data.project.id ? data.project : p)));
        showNotice('Layihə Firebase Firestore-da yeniləndi!');
      } else {
        setProjects([data.project, ...projects]);
        showNotice('Yeni layihə Firebase Firestore-a əlavə edildi!');
      }

      setProjectModalOpen(false);
      setEditingProject(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Bu layihəni silmək istədiyinizdən əminsiniz?')) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/projects?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProjects(projects.filter((p) => p.id !== id));
      showNotice('Layihə Firebase Firestore-dan silindi!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Silinmə zamanı xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  // VIDEO CRUD
  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo?.videoId || !editingVideo?.title) return;
    setLoading(true);

    try {
      const res = await fetch('/api/admin/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingVideo),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (editingVideo.id) {
        setVideos(videos.map((v) => (v.id === data.video.id ? data.video : v)));
        showNotice('Video Firebase Firestore-da yeniləndi!');
      } else {
        setVideos([data.video, ...videos]);
        showNotice('Yeni video Firebase Firestore-a əlavə edildi!');
      }

      setVideoModalOpen(false);
      setEditingVideo(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm('Bu videonu silmək istədiyinizdən əminsiniz?')) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/videos?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setVideos(videos.filter((v) => v.id !== id));
      showNotice('Video Firebase Firestore-dan silindi!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Silinmə zamanı xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  // MESSAGE DELETE
  const handleDeleteMessage = async (id: string) => {
    if (!confirm('Bu müraciəti silmək istədiyinizdən əminsiniz?')) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/messages?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages(messages.filter((m) => m.id !== id));
      showNotice('Müraciət silindi!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Silinmə zamanı xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-200 overflow-x-hidden">
      {/* Top Admin Bar */}
      <header className="border-b border-amber-500/20 bg-[#0c0e18]/90 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-2">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-amber-500/40 p-0.5 bg-black/60 shrink-0">
                <Image
                  src="/images/logo.png"
                  alt="Atesh Site Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-sm sm:text-base font-bold text-white flex items-center gap-1.5 truncate">
                  <span className="truncate">Atəş Balıyev Admin</span>
                  <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                </h1>
                <p className="text-[10px] sm:text-[11px] text-amber-400/80 truncate">
                  Cloud Firestore (Yazılar, Şəkillər & Real-Time)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/"
                target="_blank"
                className="flex items-center gap-1 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 transition"
              >
                <span className="hidden sm:inline">Sayta Bax</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg bg-red-950/40 text-red-400 border border-red-500/30 hover:bg-red-900/50 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Çıxış</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Admin Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
        {notice && (
          <div className="mb-5 p-3.5 sm:p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs sm:text-sm flex items-center gap-2 animate-fadeIn">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Firebase Integration Status Card */}
        <div className="mb-6 sm:mb-8 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#0d111e] via-[#111526] to-[#0c0e18] border border-amber-500/25 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400 shrink-0" />
                <span className="text-sm font-bold text-white">
                  Firebase ({firebaseHealth.projectId})
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    firebaseHealth.firestoreConnected
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  Firestore: {firebaseHealth.firestoreConnected ? 'Bağlıdır' : 'Gözləyir'}
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    storageHealth.storageConnected
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  Şəkillər: {storageHealth.storageConnected ? 'Firestore Bağlıdır' : 'Gözləyir'}
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    firebaseHealth.adminSdkActive
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  Admin SDK: {firebaseHealth.adminSdkActive ? 'Aktiv (Tam Qorunan)' : 'Service Account Gözləyir'}
                </span>
              </div>

              {(!firebaseHealth.firestoreConnected ||
                !storageHealth.storageConnected ||
                !firebaseHealth.adminSdkActive) && (
                <div className="text-xs text-amber-200/90 flex items-start gap-2 pt-1">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1 min-w-0 break-words">
                    {!firebaseHealth.adminSdkActive && (
                      <p>
                        <strong>Təhlükəsizlik (Admin SDK):</strong> Cloud Firestore Rules bağlı olduğu üçün saytın
                        yazıları və şəkilləri oxuyub-yazması üçün{' '}
                        <code className="text-amber-200 bg-black/40 px-1 py-0.5 rounded break-all">
                          FIREBASE_SERVICE_ACCOUNT_KEY
                        </code>{' '}
                        açarını əlavə edin.{' '}
                        <a
                          href={`https://console.firebase.google.com/project/${firebaseHealth.projectId}/settings/serviceaccounts/adminsdk`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline text-amber-300 font-semibold"
                        >
                          Service Account Yarat ↗
                        </a>
                      </p>
                    )}
                    {!firebaseHealth.firestoreConnected && (
                      <p>
                        <strong>Firestore:</strong> {firebaseHealth.firestoreError}{' '}
                        <a
                          href={`https://console.firebase.google.com/project/${firebaseHealth.projectId}/firestore`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline text-amber-300 font-semibold"
                        >
                          Console-da Aç ↗
                        </a>
                      </p>
                    )}
                    {!storageHealth.storageConnected && firebaseHealth.firestoreConnected && (
                      <p>
                        <strong>Şəkil Kolleksiyası:</strong> {storageHealth.storageError}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={syncLoading}
                onClick={() => handleFirebaseAction('seed')}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition disabled:opacity-50"
              >
                <Database className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Yazıları Köçür</span>
              </button>

              <button
                type="button"
                disabled={syncLoading}
                onClick={() => handleFirebaseAction('migrate-images')}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30 hover:bg-sky-500/25 transition disabled:opacity-50"
              >
                <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Şəkilləri Köçür</span>
              </button>

              <button
                type="button"
                disabled={syncLoading}
                onClick={() => handleFirebaseAction('translate-posts')}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30 hover:bg-purple-500/25 transition disabled:opacity-50"
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">10 Dilə Tərcümə Et</span>
              </button>

              <button
                type="button"
                disabled={syncLoading}
                onClick={refreshFirebaseData}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${syncLoading ? 'animate-spin' : ''}`} />
                <span>Yoxla</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="card-luxury p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Məqalələr</span>
              <FileText className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white">{posts.length}</div>
          </div>

          <div className="card-luxury p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Layihələr</span>
              <FolderGit2 className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white">{projects.length}</div>
          </div>

          <div className="card-luxury p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Firestore Şəkillər</span>
              <ImageIcon className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white">{images.length}</div>
          </div>

          <div className="card-luxury p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>YouTube</span>
              <YouTubeIcon className="w-4 h-4 text-red-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white">{videos.length}</div>
          </div>

          <div className="card-luxury p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Müraciətlər</span>
              <MessageSquare className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <span>{messages.length}</span>
              {unreadMessagesCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500 text-black font-extrabold">
                  +{unreadMessagesCount}
                </span>
              )}
            </div>
          </div>

          <div className="card-luxury p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span>Ölkələr</span>
              <Globe className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white">{countries.length}</div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-6 overflow-x-auto -mx-1 px-1">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
              activeTab === 'posts'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Bloq ({posts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
              activeTab === 'projects'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <FolderGit2 className="w-4 h-4" />
            <span>Layihələr ({projects.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('media')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
              activeTab === 'media'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Şəkillər ({images.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
              activeTab === 'videos'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <YouTubeIcon className="w-4 h-4" />
            <span>YouTube ({videos.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('messages');
              setUnreadMessagesCount(0);
            }}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
              activeTab === 'messages'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Müraciətlər ({messages.length})</span>
            {unreadMessagesCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-black text-[10px] font-extrabold animate-pulse">
                {unreadMessagesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
              activeTab === 'analytics'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Statistika ({countries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('automation')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
              activeTab === 'automation'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>n8n</span>
          </button>
        </div>

        {/* TAB 1: POSTS */}
        {activeTab === 'posts' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">Atəş Bloq Yazıları (Firestore)</h2>
                <p className="text-[11px] text-slate-400">
                  Admin paneldə yalnız kliklənib açılan həqiqi ziyarətçi izlənmələri və real bəyənmələr göstərilir.
                </p>
              </div>
              <button
                onClick={() => {
                  setSlugManuallyEdited(false);
                  setPostPreviewMode(false);
                  setShowOptionalPostFields(false);
                  setEditingPost({
                    title: '',
                    slug: '',
                    excerpt: '',
                    content: '',
                    coverImage: '',
                    secondaryImage: '',
                    secondaryImageCaption: '',
                    secondaryImagePlacement: 'middle',
                    calloutTitle: '',
                    calloutBody: '',
                    sourceUrl: '',
                    category: 'Süni İntellekt',
                    tags: ['AI', 'Automation'],
                    readTime: '5 dəqiqə',
                    published: true,
                    youtubeUrl: '',
                    youtubePlacement: 'end',
                    autoTranslate: true,
                    dateLocal: toBakuDatetimeLocal(),
                  });
                  setPostModalOpen(true);
                }}
                className="gold-button px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 w-full sm:w-auto justify-center"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Məqalə Əlavə Et</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {posts.map((post) => {
                const postUrl = `https://www.atesh.site/bloq/${post.slug}`;
                const isCopied = copiedPath === `post-${post.slug}`;
                const langCount = Math.max(1, Object.keys(post.translations || {}).length);
                return (
                  <div
                    key={post.id}
                    className="card-luxury p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4"
                  >
                    <div className="flex items-start gap-3 sm:gap-4 min-w-0 w-full flex-1">
                      {post.coverImage && (
                        <div className="w-20 h-14 rounded-lg overflow-hidden border border-slate-800 shrink-0 bg-slate-900 hidden sm:block">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="space-y-1.5 min-w-0 w-full flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span className="badge-gold text-[10px] px-2 py-0.5 rounded-full font-bold">
                            {post.category}
                          </span>
                          <span className="text-[11px] text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-amber-400/80" />
                            {formatBlogDate(post.createdAt, 'az', 'short')}
                          </span>
                          <span className="text-[11px] text-slate-400">• {post.readTime}</span>
                          <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] px-2 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/25 text-sky-300 font-semibold">
                            <Eye className="w-3 h-3" />
                            Real Baxış: {post.realViews ?? 0}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/25 text-rose-300 font-semibold">
                            <Heart className="w-3 h-3" />
                            Real Bəyənmə: {post.realLikes ?? 0}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/25 text-purple-300 font-semibold">
                            <Globe className="w-3 h-3" />
                            {langCount} dil
                          </span>
                          {post.secondaryImage && (
                            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-semibold">
                              <ImageIcon className="w-3 h-3" />
                              2-ci Şəkil
                            </span>
                          )}
                          {post.youtubeUrl && (
                            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] px-2 py-0.5 rounded-md bg-red-500/10 border border-red-500/25 text-red-300 font-semibold">
                              <YouTubeIcon className="w-3 h-3" />
                              AZ Video
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-white text-sm sm:text-base break-words">{post.title}</h3>
                        <p className="text-xs text-slate-400 line-clamp-1">{post.excerpt}</p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5 min-w-0">
                          <a
                            href={`/bloq/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-amber-400/90 hover:text-amber-300 font-mono break-all sm:truncate max-w-full underline underline-offset-2"
                          >
                            {postUrl}
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyPostLink(post.slug)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 transition shrink-0"
                            title="Paylaşım linkini kopyala"
                          >
                            {isCopied ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Link2 className="w-3 h-3 text-amber-400" />
                            )}
                            <span>{isCopied ? 'Kopyalandı' : 'Linki Kopyala'}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
                      <a
                        href={`/bloq/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-slate-800 text-slate-200 hover:text-amber-400 hover:bg-slate-700 transition"
                        title="Bloq səhifəsini aç"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => {
                          setSlugManuallyEdited(true);
                          setPostPreviewMode(false);
                          setShowOptionalPostFields(
                            Boolean(
                              post.secondaryImage ||
                                post.calloutBody ||
                                post.calloutTitle ||
                                post.sourceUrl ||
                                post.youtubeUrl
                            )
                          );
                          setEditingPost({
                            ...post,
                            autoTranslate: true,
                            secondaryImagePlacement: post.secondaryImagePlacement || 'middle',
                            youtubePlacement: post.youtubePlacement || 'end',
                            dateLocal: toBakuDatetimeLocal(post.createdAt),
                          });
                          setPostModalOpen(true);
                        }}
                        className="p-2 rounded-lg bg-slate-800 text-slate-200 hover:text-amber-400 hover:bg-slate-700 transition"
                        title="Redaktə et"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="p-2 rounded-lg bg-red-950/40 text-red-400 border border-red-500/30 hover:bg-red-900/50 transition"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Layihələr & Hakatonlar (Firestore)</h2>
              <button
                onClick={() => {
                  setEditingProject({
                    title: '',
                    slug: '',
                    tagline: '',
                    category: 'Süni İntellekt & Sistem',
                    description: '',
                    fullDetails: '',
                    imageUrl: '',
                    liveUrl: '',
                    githubUrl: '',
                    achievements: '',
                    techStack: ['Next.js', 'Python', 'AI'],
                    featured: true,
                  });
                  setProjectModalOpen(true);
                }}
                className="gold-button px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Layihə Əlavə Et</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="card-luxury p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    {proj.imageUrl && (
                      <div className="w-20 h-14 rounded-lg overflow-hidden border border-slate-800 shrink-0 bg-slate-900 hidden sm:block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={proj.imageUrl}
                          alt={proj.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="badge-gold text-[10px] px-2 py-0.5 rounded-full font-bold">
                          {proj.category}
                        </span>
                        {proj.achievements && (
                          <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                            ★ {proj.achievements}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-white text-base">{proj.title}</h3>
                      <p className="text-xs text-amber-400/90 font-medium">{proj.tagline}</p>
                      <p className="text-xs text-slate-400 line-clamp-1">{proj.description}</p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {proj.techStack.map((t, idx) => (
                          <span key={idx} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setEditingProject(proj);
                        setProjectModalOpen(true);
                      }}
                      className="p-2 rounded-lg bg-slate-800 text-slate-200 hover:text-amber-400 hover:bg-slate-700 transition"
                      title="Redaktə et"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProject(proj.id)}
                      className="p-2 rounded-lg bg-red-950/40 text-red-400 border border-red-500/30 hover:bg-red-900/50 transition"
                      title="Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: FIRESTORE MEDIA STORAGE */}
        {activeTab === 'media' && (
          <div className="space-y-6">
            <div className="card-luxury p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-amber-400" />
                  <span>Cloud Firestore — Şəkil Qalereyası</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Yüklənən bütün şəkillər birbaşa <code>{storageHealth.bucket}</code> kolleksiyasında saxlanılır (maks. 4 MB, Storage tələb etmir).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={mediaFolder}
                  onChange={(e) => setMediaFolder(e.target.value as StorageFolder)}
                  className="px-3 py-2 rounded-xl bg-[#090b14] border border-slate-700 text-xs text-white"
                >
                  <option value="gallery">Qovluq: gallery</option>
                  <option value="posts">Qovluq: posts</option>
                  <option value="projects">Qovluq: projects</option>
                </select>

                <input
                  ref={mediaUploadRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleMediaUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={uploadingMedia}
                  onClick={() => mediaUploadRef.current?.click()}
                  className="gold-button px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 disabled:opacity-50"
                >
                  {uploadingMedia ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>{uploadingMedia ? 'Yüklənir...' : 'Yeni Şəkil Yüklə'}</span>
                </button>
              </div>
            </div>

            {images.length === 0 ? (
              <div className="card-luxury p-10 text-center space-y-2 text-slate-400 text-sm">
                <ImageIcon className="w-10 h-10 text-slate-600 mx-auto" />
                <p>Cloud Firestore-da hələ şəkil yoxdur.</p>
                <p className="text-xs text-slate-500">
                  Yuxarıdakı &quot;Yeni Şəkil Yüklə&quot; və ya &quot;Şəkilləri Firestore-a Köçür&quot; düyməsindən istifadə edin.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {images.map((img) => (
                  <div key={img.fullPath} className="card-luxury overflow-hidden flex flex-col">
                    <div className="relative h-44 bg-slate-950 border-b border-slate-800/80">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/75 text-amber-300 border border-amber-500/30">
                        {img.folder}
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-white truncate" title={img.name}>
                          {img.name}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {formatBytes(img.size)} • {img.contentType}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(img)}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition"
                        >
                          {copiedPath === img.fullPath ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-amber-400" />
                          )}
                          <span>{copiedPath === img.fullPath ? 'Kopyalandı' : 'URL Kopyala'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteImage(img.fullPath)}
                          className="p-1.5 rounded-lg bg-red-950/40 text-red-400 border border-red-500/30 hover:bg-red-900/50 transition"
                          title="Firestore-dan sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: VIDEOS */}
        {activeTab === 'videos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">YouTube Qalereyası (Firestore)</h2>
              <button
                onClick={() => {
                  setEditingVideo({
                    videoId: '',
                    title: '',
                    channelName: '@thebaliyev',
                    description: '',
                    viewsDisplay: '1K baxış',
                    publishedDate: '2026',
                  });
                  setVideoModalOpen(true);
                }}
                className="gold-button px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Yeni Video Əlavə Et</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {videos.map((vid) => (
                <div key={vid.id} className="card-luxury p-4 flex flex-col justify-between">
                  <div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded shadow ${
                        vid.channelName === 'AzMoney'
                          ? 'bg-amber-500 text-black'
                          : 'bg-cyan-600 text-white'
                      }`}
                    >
                      {vid.channelName}
                    </span>
                    <h3 className="font-bold text-white text-sm mt-2 line-clamp-2">{vid.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{vid.description}</p>
                    <p className="text-[11px] text-amber-400/80 mt-2">
                      ID: {vid.videoId} • {vid.viewsDisplay}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <a
                      href={`https://www.youtube.com/watch?v=${vid.videoId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      <span>İzlə</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingVideo(vid);
                          setVideoModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:text-amber-400"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteVideo(vid.id)}
                        className="p-1.5 rounded-lg bg-red-950/40 text-red-400 border border-red-500/30 hover:bg-red-900/50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: MESSAGES */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <span>Saytdan Daxil Olan Müraciətlər</span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Canlı (Real-Time)
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Hər 6 saniyədən bir avtomatik yoxlanılır və yeni mesajlar anında burada görünür.
                </p>
              </div>
              <button
                type="button"
                onClick={syncLiveFeeds}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Yenilə</span>
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="card-luxury p-8 text-center text-slate-400 text-sm">
                Hələ heç bir əlaqə müraciəti qeydə alınmayıb.
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((m) => (
                  <div key={m.id} className="card-luxury p-4 sm:p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-white text-sm sm:text-base break-words">{m.name}</h3>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-[11px] text-slate-400">
                          {new Date(m.createdAt).toLocaleString('az-AZ')}
                        </span>
                        <button
                          onClick={() => handleDeleteMessage(m.id)}
                          className="p-1.5 rounded-lg bg-red-950/40 text-red-400 border border-red-500/30 hover:bg-red-900/50 transition"
                          title="Müraciəti sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-xs text-amber-400 font-semibold break-words">
                      Əlaqə: {m.contactInfo} {m.subject && `• Mövzu: ${m.subject}`}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 bg-[#070910] p-3 rounded-lg border border-slate-800 whitespace-pre-line break-words">
                      {m.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: REAL DAILY / WEEKLY / ANY-DAY ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-amber-400" />
                  <span>Real Ziyarətçi və Bloq Statistikası</span>
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Günlük, həftəlik, istənilən seçilmiş gün və tarix aralığı üzrə tam real (Bakı vaxtı) statistika.
                </p>
              </div>
              <button
                type="button"
                onClick={() => fetchAnalyticsReport()}
                disabled={analyticsLoading}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition w-full sm:w-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${analyticsLoading ? 'animate-spin' : ''}`} />
                <span>{analyticsLoading ? 'Yüklənir...' : 'Yenilə'}</span>
              </button>
            </div>

            {/* Period & Any-Day Filter Controls */}
            <div className="card-luxury p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {(
                  [
                    { id: 'today', label: 'Bu gün' },
                    { id: 'yesterday', label: 'Dünən' },
                    { id: 'week', label: 'Həftəlik (7 gün)' },
                    { id: 'month', label: 'Aylıq (30 gün)' },
                    { id: 'all', label: 'Bütün Günlər' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setAnalyticsPeriod(item.id);
                      fetchAnalyticsReport(item.id, analyticsDay, analyticsRangeFrom, analyticsRangeTo);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      analyticsPeriod === item.id
                        ? 'bg-amber-500 text-black font-bold shadow'
                        : 'bg-[#070910] border border-slate-800 text-slate-300 hover:border-amber-500/40'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-300">İstənilən günü seç:</span>
                  <input
                    type="date"
                    value={analyticsDay}
                    onChange={(e) => {
                      const picked = e.target.value;
                      setAnalyticsDay(picked);
                      if (picked) {
                        setAnalyticsPeriod('day');
                        fetchAnalyticsReport('day', picked, analyticsRangeFrom, analyticsRangeTo);
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#090b14] border border-slate-700 text-white text-xs font-mono"
                  />
                  {analyticsPeriod === 'day' && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono">
                      Seçili gün: {analyticsDay}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-300">Tarix aralığı:</span>
                  <input
                    type="date"
                    value={analyticsRangeFrom}
                    onChange={(e) => setAnalyticsRangeFrom(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-[#090b14] border border-slate-700 text-white text-xs font-mono"
                  />
                  <span className="text-xs text-slate-500">—</span>
                  <input
                    type="date"
                    value={analyticsRangeTo}
                    onChange={(e) => setAnalyticsRangeTo(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-[#090b14] border border-slate-700 text-white text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setAnalyticsPeriod('range');
                      fetchAnalyticsReport('range', analyticsDay, analyticsRangeFrom, analyticsRangeTo);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      analyticsPeriod === 'range'
                        ? 'bg-amber-500 text-black'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    Göstər
                  </button>
                </div>
              </div>
            </div>

            {analytics && !analytics.adminSdkActive && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Qeyd: Cloud Firestore Admin açarı (`FIREBASE_SERVICE_ACCOUNT_KEY`) aktiv olmadığı üçün canlı serverless mühitdə günlük statistika yalnız mövcud konteyner yaddaşında saxlanılır. Tam qalıcı tarixçə üçün Admin SDK açarını Vercel ENV-ə əlavə edin.
                </span>
              </div>
            )}

            {(() => {
              const summary = analytics?.summary || {
                visitors: countries.reduce((acc, c) => acc + c.visitors, 0),
                articleReads: countries.reduce((acc, c) => acc + c.articleReads, 0),
                totalEvents: 0,
                activeCountries: countries.length,
                avgDailyVisitors: 0,
              };
              const series = analytics?.dailySeries || [];
              const maxDayVal = Math.max(
                1,
                ...series.map((d) => Math.max(d.visitors, d.articleReads, d.visitors + d.articleReads))
              );
              const activeCountriesList = analytics?.countries || countries;
              const topPosts = analytics?.topPosts || [];
              const devices = analytics?.devices || { mobile: 0, desktop: 0, tablet: 0 };
              const sources = analytics?.sources || {
                direct: 0,
                search: 0,
                ai: 0,
                social: 0,
                referral: 0,
              };
              const localesEntries = Object.entries(analytics?.locales || {}).sort(
                (a, b) => b[1] - a[1]
              );
              const totalCountryEvents = Math.max(
                1,
                activeCountriesList.reduce((acc, c) => acc + c.visitors + c.articleReads, 0)
              );

              return (
                <>
                  {/* Real KPI Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="card-luxury p-4">
                      <span className="text-[11px] text-slate-400">
                        Sayt Ziyarətçiləri ({analytics?.fromDate || '—'} → {analytics?.toDate || '—'})
                      </span>
                      <div className="text-2xl font-black text-white mt-1">
                        {summary.visitors.toLocaleString()}
                      </div>
                    </div>
                    <div className="card-luxury p-4">
                      <span className="text-[11px] text-slate-400">Bloq Məqalə Oxunuşu</span>
                      <div className="text-2xl font-black text-amber-400 mt-1">
                        {summary.articleReads.toLocaleString()}
                      </div>
                    </div>
                    <div className="card-luxury p-4">
                      <span className="text-[11px] text-slate-400">Aktiv Ölkələr</span>
                      <div className="text-2xl font-black text-purple-300 mt-1">
                        {summary.activeCountries}
                      </div>
                    </div>
                    <div className="card-luxury p-4">
                      <span className="text-[11px] text-slate-400">Günlük Orta Ziyarət</span>
                      <div className="text-2xl font-black text-emerald-400 mt-1">
                        {summary.avgDailyVisitors}
                      </div>
                    </div>
                  </div>

                  {/* Daily Visual Timeline Bar Chart */}
                  {series.length > 0 && (
                    <div className="card-luxury p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-white">
                          Günlük Dinamika ({series.length} gün)
                        </h3>
                        <div className="flex items-center gap-4 text-[11px] text-slate-300">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" />
                            Sayta giriş
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />
                            Bloq oxunuşu
                          </span>
                        </div>
                      </div>

                      <div className="overflow-x-auto pb-2">
                        <div className="flex items-end gap-2 min-w-max h-44 px-1 pt-6 border-b border-slate-800">
                          {series.map((point) => {
                            const visitPct = Math.round((point.visitors / maxDayVal) * 100);
                            const readPct = Math.round((point.articleReads / maxDayVal) * 100);
                            const totalPt = point.visitors + point.articleReads;
                            return (
                              <div
                                key={point.date}
                                className="flex flex-col items-center gap-1.5 min-w-[44px] group"
                                title={`${point.date}: ${point.visitors} ziyarət, ${point.articleReads} oxunuş`}
                              >
                                <span className="text-[10px] font-mono text-slate-400 group-hover:text-white">
                                  {totalPt}
                                </span>
                                <div className="flex items-end gap-1 h-28 w-8 justify-center">
                                  <div
                                    className="w-3 rounded-t bg-sky-400/90 transition-all"
                                    style={{ height: `${point.visitors > 0 ? Math.max(8, visitPct) : 2}%` }}
                                  />
                                  <div
                                    className="w-3 rounded-t bg-amber-400/95 transition-all"
                                    style={{ height: `${point.articleReads > 0 ? Math.max(8, readPct) : 2}%` }}
                                  />
                                </div>
                                <span className="text-[10px] font-mono text-slate-500">
                                  {point.date.slice(5)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Grid: Top Articles + Devices + Sources + Locales */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Top Read Articles for Selected Period */}
                    <div className="card-luxury p-4 sm:p-5 space-y-3">
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <FileText className="w-4 h-4 text-amber-400" />
                        <span>Seçili Dövr üzrə Ən Çox Oxunan Yazılar</span>
                      </h3>
                      {topPosts.length === 0 ? (
                        <p className="text-xs text-slate-400 py-4">
                          Bu tarix aralığında hələ bloq oxunuşu qeydə alınmayıb.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {topPosts.map((tp, idx) => (
                            <div
                              key={tp.postId}
                              className="p-2.5 rounded-lg bg-[#070910] border border-slate-800/80 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0 flex items-center gap-2">
                                <span className="text-xs font-mono text-amber-400 font-bold w-5 shrink-0">
                                  #{idx + 1}
                                </span>
                                <span className="text-xs text-slate-200 truncate font-medium">
                                  {tp.title}
                                </span>
                              </div>
                              <span className="text-xs font-bold text-amber-300 shrink-0 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                                {tp.reads} oxuma
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Devices, Sources & Languages */}
                    <div className="card-luxury p-4 sm:p-5 space-y-4">
                      <div>
                        <h3 className="text-sm font-bold text-white mb-2.5">Cihaz Bölgüsü</h3>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="p-2.5 rounded-lg bg-[#070910] border border-slate-800 text-center">
                            <Smartphone className="w-4 h-4 text-sky-400 mx-auto mb-1" />
                            <div className="font-bold text-white">{devices.mobile}</div>
                            <div className="text-[10px] text-slate-400">Mobil</div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-[#070910] border border-slate-800 text-center">
                            <Monitor className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                            <div className="font-bold text-white">{devices.desktop}</div>
                            <div className="text-[10px] text-slate-400">Kompüter</div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-[#070910] border border-slate-800 text-center">
                            <Tablet className="w-4 h-4 text-purple-400 mx-auto mb-1" />
                            <div className="font-bold text-white">{devices.tablet}</div>
                            <div className="text-[10px] text-slate-400">Planşet</div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800/80">
                        <h3 className="text-sm font-bold text-white mb-2">Trafik Mənbələri</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                          {[
                            { label: 'Birbaşa', val: sources.direct },
                            { label: 'Google/Axtarış', val: sources.search },
                            { label: 'AI (ChatGPT/Perplexity)', val: sources.ai },
                            { label: 'Sosial (WA/TG/IG)', val: sources.social },
                            { label: 'Digər', val: sources.referral },
                          ].map((s) => (
                            <div
                              key={s.label}
                              className="p-2 rounded-lg bg-[#070910] border border-slate-800 text-center"
                            >
                              <div className="font-bold text-white text-sm">{s.val}</div>
                              <div className="text-[10px] text-slate-400 truncate">{s.label}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {localesEntries.length > 0 && (
                        <div className="pt-2 border-t border-slate-800/80">
                          <h3 className="text-xs font-bold text-slate-300 mb-2">Oxunma Dilləri</h3>
                          <div className="flex flex-wrap gap-1.5">
                            {localesEntries.map(([locCode, cnt]) => (
                              <span
                                key={locCode}
                                className="text-[11px] px-2.5 py-1 rounded-lg bg-[#070910] border border-slate-800 text-slate-200 font-mono"
                              >
                                {locCode.toUpperCase()}: <strong className="text-amber-400">{cnt}</strong>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Country Breakdown */}
                  <div className="card-luxury p-4 sm:p-5 space-y-3">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Globe className="w-4 h-4 text-purple-400" />
                      <span>Ölkələr üzrə Sıralama (Seçili Dövr)</span>
                    </h3>
                    {activeCountriesList.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4">
                        Seçili tarix aralığında hələ ölkə statistikası qeydə alınmayıb.
                      </p>
                    ) : (
                      activeCountriesList.map((item) => {
                        const meta = getCountryMeta(item.code);
                        const sum = item.visitors + item.articleReads;
                        const pct = Math.min(100, Math.round((sum / totalCountryEvents) * 100));
                        return (
                          <div
                            key={item.code}
                            className="p-3 rounded-xl bg-[#070910] border border-slate-800/80 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <span className="text-lg leading-none" aria-hidden="true">
                                  {meta.flag}
                                </span>
                                <span className="font-bold text-white text-sm">{meta.name}</span>
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                                  {item.code}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-xs">
                                <span className="text-slate-300">
                                  Sayta giriş: <strong className="text-white">{item.visitors}</strong>
                                </span>
                                <span className="text-amber-300">
                                  Bloq oxunuşu: <strong>{item.articleReads}</strong>
                                </span>
                                <span className="text-[11px] text-slate-400 font-mono">{pct}%</span>
                              </div>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full transition-all"
                                style={{ width: `${Math.max(4, pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Cumulative Legacy Totals (if any recorded prior to daily bucketing) */}
                  {analytics?.legacyCountries && analytics.legacyCountries.length > 0 && (
                    <div className="card-luxury p-4 space-y-2">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Ümumi Tarixi Cəm (Bütün Dövr — Ölkələr üzrə)
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {analytics.legacyCountries.map((lc) => {
                          const meta = getCountryMeta(lc.code);
                          return (
                            <span
                              key={`legacy-${lc.code}`}
                              className="text-xs px-2.5 py-1 rounded-lg bg-[#070910] border border-slate-800 text-slate-300"
                            >
                              {meta.flag} {meta.name}: <strong>{lc.visitors}</strong> giriş •{' '}
                              <span className="text-amber-400">{lc.articleReads}</span> oxuma
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}

        {/* TAB 7: AUTOMATION & N8N */}
        {activeTab === 'automation' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-amber-400" />
                n8n Webhook və Avtomatlaşdırma İnterfeysi
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Saytınız n8n, Zapier və ya xüsusi süni intellekt botları ilə tam inteqrasiyaya hazırdır (avtomatik Cloud Firestore-a yazır və 10 dilə tərcümə edir).
              </p>
            </div>

            <div className="card-luxury p-4 sm:p-6 space-y-4">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Code className="w-4 h-4 text-amber-400" />
                Aktiv Webhook Endpoint
              </h3>
              <div className="p-3 rounded-xl bg-black/60 border border-slate-800 text-xs font-mono text-amber-300 overflow-x-auto">
                POST /api/webhook/n8n
              </div>

              <div className="text-xs text-slate-300 space-y-2">
                <p>
                  <strong>Tələb olunan Təhlükəsizlik Header-i:</strong>
                </p>
                <code className="block p-2 rounded bg-slate-900 text-slate-300 font-mono text-[11px] overflow-x-auto">
                  x-n8n-api-key: [process.env.N8N_API_KEY]
                </code>
              </div>

              <div className="text-xs text-slate-300 space-y-2">
                <p>
                  <strong>Nümunə Avtomatik Post Göndərmə Gövdəsi (JSON):</strong>
                </p>
                <pre className="p-3 rounded-xl bg-slate-950 text-slate-300 font-mono text-[11px] overflow-x-auto border border-slate-800">
{`{
  "type": "post",
  "data": {
    "title": "Avtomatik AI Bloq Yazısı",
    "slug": "avtomatik-ai-bloq-yazisi",
    "excerpt": "n8n tərəfindən avtomatik generasiya edilmiş məqalə.",
    "content": "Buraya məqalə mətni daxil edilir...",
    "coverImage": "/api/media/...",
    "youtubeUrl": "https://www.youtube.com/watch?v=...",
    "youtubePlacement": "end",
    "category": "Süni İntellekt",
    "tags": ["AI", "Automation"],
    "readTime": "4 dəqiqə"
  }
}`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* POST MODAL */}
      {postModalOpen && editingPost && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#0c0e18] border border-amber-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl my-2 sm:my-8 max-h-[92dvh] overflow-y-auto">
            <h3 className="text-base sm:text-lg font-bold text-white mb-4">
              {editingPost.id ? 'Məqaləni Redaktə Et' : 'Yeni Məqalə Əlavə Et'}
            </h3>

            <form onSubmit={handleSavePost} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Başlıq *</label>
                <input
                  type="text"
                  required
                  value={editingPost.title || ''}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditingPost((prev) =>
                      prev
                        ? {
                            ...prev,
                            title: nextTitle,
                            slug: slugManuallyEdited ? prev.slug : slugifyText(nextTitle),
                          }
                        : prev
                    );
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    URL Slug (Avtomatik) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPost.slug || ''}
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      setEditingPost({ ...editingPost, slug: e.target.value });
                    }}
                    placeholder="nextjs-app-router-ve-ai-seo"
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Dərc Tarixi (Bakı vaxtı)
                  </label>
                  <input
                    type="datetime-local"
                    value={editingPost.dateLocal || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, dateLocal: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm font-mono"
                  />
                </div>
              </div>

              {/* Live URL Preview Strip */}
              <div className="px-3 py-2 rounded-xl bg-[#070910] border border-amber-500/20 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-400 shrink-0">Sayt Linki:</span>
                <span className="text-amber-300 font-mono truncate flex-1">
                  https://www.atesh.site/bloq/{slugifyText(editingPost.slug || editingPost.title || '') || 'yazinin-linki'}
                </span>
                {(editingPost.slug || editingPost.title) && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyPostLink(slugifyText(editingPost.slug || editingPost.title || ''))
                    }
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-slate-200 hover:text-amber-300 shrink-0"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Kopyala</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Kateqoriya</label>
                  <input
                    type="text"
                    value={editingPost.category || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Oxunma Müddəti</label>
                  <input
                    type="text"
                    value={editingPost.readTime || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, readTime: e.target.value })}
                    placeholder="5 dəqiqə"
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                  />
                </div>
              </div>

              <AdminImageField
                label="Qapaq Şəkli (Cloud Firestore və ya URL)"
                value={editingPost.coverImage || ''}
                folder="posts"
                existingImages={images}
                onChange={(url) => setEditingPost({ ...editingPost, coverImage: url })}
                onUploaded={(item) => setImages((prev) => [item, ...prev])}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Teqlər (vergüllə ayırın)
                </label>
                <input
                  type="text"
                  value={
                    Array.isArray(editingPost.tags)
                      ? editingPost.tags.join(', ')
                      : editingPost.tags || ''
                  }
                  onChange={(e) => setEditingPost({ ...editingPost, tags: e.target.value })}
                  placeholder="AI, Next.js, Automation"
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Qısa Xülasə</label>
                <textarea
                  rows={2}
                  value={editingPost.excerpt || ''}
                  onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Məzmun (WhatsApp * / Markdown **) *
                  </label>
                  <div className="flex items-center gap-1 rounded-lg bg-[#090b14] border border-slate-800 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPostPreviewMode(false)}
                      className={`px-2.5 py-1 rounded-md font-semibold transition ${
                        !postPreviewMode
                          ? 'bg-amber-500 text-black'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Yazı
                    </button>
                    <button
                      type="button"
                      onClick={() => setPostPreviewMode(true)}
                      className={`px-2.5 py-1 rounded-md font-semibold transition ${
                        postPreviewMode
                          ? 'bg-amber-500 text-black'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Önizləmə
                    </button>
                  </div>
                </div>

                {!postPreviewMode && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <button
                      type="button"
                      onClick={() => applyPostFormat('**', '**', 'Qalın mətn')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-white border border-slate-700"
                    >
                      **Qalın**
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPostFormat('*', '*', 'Qalın')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-amber-300 border border-slate-700"
                    >
                      *WhatsApp Qalın*
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPostFormat('_', '_', 'Kursiv')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] italic text-slate-200 border border-slate-700"
                    >
                      _Kursiv_
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPostFormat('## ', '', 'Bölmə Başlığı')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-amber-300 border border-slate-700"
                    >
                      ## Başlıq
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPostFormat('- **', '**: ', 'Maddə')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 border border-slate-700"
                    >
                      - Siyahı
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPostFormat('> ', '', 'Sitat mətni')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 border border-slate-700"
                    >
                      &gt; Sitat
                    </button>
                  </div>
                )}

                {postPreviewMode ? (
                  <div className="min-h-[160px] max-h-72 overflow-y-auto px-4 py-3 rounded-lg bg-[#090b14] border border-amber-500/25 text-sm">
                    {editingPost.content?.trim() ? (
                      <RichContent content={editingPost.content} />
                    ) : (
                      <p className="text-slate-500 text-xs">Önizləmə üçün məzmun yazın...</p>
                    )}
                  </div>
                ) : (
                  <textarea
                    ref={postContentRef}
                    rows={7}
                    required
                    value={editingPost.content || ''}
                    onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                    placeholder="## Başlıq&#10;- **Hal Finney**: Mətn buraya..."
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm font-mono"
                  />
                )}
              </div>

              <div className="rounded-xl bg-[#070910] border border-amber-500/25 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowOptionalPostFields((prev) => !prev)}
                  className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-900/40 transition"
                >
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-400" />
                    <div>
                      <span className="text-xs font-bold text-white block">
                        İstəyə Bağlı Əlavə Funksiyalar (Məcburi Deyil)
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Yazının ortasına 2-ci şəkil, xüsusi qeyd qutusu, mənbə linki və AZ-only YouTube videosu
                      </span>
                    </div>
                  </div>
                  {showOptionalPostFields ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {showOptionalPostFields && (
                  <div className="p-3.5 pt-2 border-t border-slate-800/80 space-y-4">
                    {/* Optional 2nd Image */}
                    <div className="space-y-3 p-3 rounded-xl bg-[#0a0d17] border border-emerald-500/20">
                      <AdminImageField
                        label="2-ci Şəkil (Yazının ortası üçün — İstəyə bağlı)"
                        value={editingPost.secondaryImage || ''}
                        folder="posts"
                        existingImages={images}
                        onChange={(url) =>
                          setEditingPost({ ...editingPost, secondaryImage: url })
                        }
                        onUploaded={(item) => setImages((prev) => [item, ...prev])}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            2-ci Şəkil Açıqlaması (Caption — istəyə bağlı)
                          </label>
                          <input
                            type="text"
                            value={editingPost.secondaryImageCaption || ''}
                            onChange={(e) =>
                              setEditingPost({
                                ...editingPost,
                                secondaryImageCaption: e.target.value,
                              })
                            }
                            placeholder="Məs: Sistem arxitekturası sxemi"
                            className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            2-ci Şəklin Məqalədəki Yeri
                          </label>
                          <select
                            value={editingPost.secondaryImagePlacement || 'middle'}
                            onChange={(e) =>
                              setEditingPost({
                                ...editingPost,
                                secondaryImagePlacement:
                                  e.target.value === 'end' ? 'end' : 'middle',
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                          >
                            <option value="middle">Yazının ortasında göstər</option>
                            <option value="end">Yazının sonunda göstər</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Optional Callout / Key Takeaway Note */}
                    <div className="p-3 rounded-xl bg-[#0a0d17] border border-amber-500/20 space-y-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Vurğulanan Qeyd / Əsas Nəticə Başlığı (İstəyə bağlı)
                        </label>
                        <input
                          type="text"
                          value={editingPost.calloutTitle || ''}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, calloutTitle: e.target.value })
                          }
                          placeholder="Məs: Müəllif Qeydi / Əsas Nəticə"
                          className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Vurğulanan Qeyd Mətni (İstəyə bağlı)
                        </label>
                        <textarea
                          rows={2}
                          value={editingPost.calloutBody || ''}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, calloutBody: e.target.value })
                          }
                          placeholder="Oxucular üçün xüsusi xülasə və ya vacib ipucu..."
                          className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                        />
                      </div>
                    </div>

                    {/* Optional Source URL */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Mənbə / Xarici İstinad Linki (İstəyə bağlı)
                      </label>
                      <input
                        type="text"
                        value={editingPost.sourceUrl || ''}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, sourceUrl: e.target.value })
                        }
                        placeholder="https://..."
                        className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm font-mono"
                      />
                    </div>

                    {/* Optional AZ-only YouTube Video */}
                    <div className="p-3 rounded-xl bg-[#0a0d17] border border-red-500/20 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          YouTube Video Linki (Yalnız Azərbaycanda görünəcək — istəyə bağlı)
                        </label>
                        <input
                          type="text"
                          value={editingPost.youtubeUrl || ''}
                          onChange={(e) =>
                            setEditingPost({ ...editingPost, youtubeUrl: e.target.value })
                          }
                          placeholder="https://youtube.com/watch?v=... və ya youtu.be/..."
                          className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Videonun Məqalədəki Yeri
                        </label>
                        <select
                          value={editingPost.youtubePlacement || 'end'}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              youtubePlacement: e.target.value === 'middle' ? 'middle' : 'end',
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                        >
                          <option value="end">Yazının sonunda tövsiyə et</option>
                          <option value="middle">Yazının ortasında göstər</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="px-3.5 py-2.5 border-t border-slate-800/80 bg-[#080a12]">
                  <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editingPost.autoTranslate !== false}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, autoTranslate: e.target.checked })
                      }
                      className="mt-0.5 rounded border-slate-600 bg-[#090b14] text-amber-500 focus:ring-amber-500"
                    />
                    <span>
                      Yadda saxlayanda məqaləni avtomatik 10 dilə tərcümə et (hər dilə uyğun URL slug və SEO ilə birlikdə)
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setPostPreviewMode(false);
                    setPostModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="gold-button px-5 py-2.5 rounded-xl text-xs font-bold"
                >
                  {loading ? 'Saxlanılır...' : 'Firebase-də Saxla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROJECT MODAL */}
      {projectModalOpen && editingProject && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#0c0e18] border border-amber-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl my-2 sm:my-8 max-h-[92dvh] overflow-y-auto">
            <h3 className="text-lg font-bold text-white mb-4">
              {editingProject.id ? 'Layihəni Redaktə Et' : 'Yeni Layihə Əlavə Et'}
            </h3>

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Layihə Adı *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.title || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Slug *</label>
                  <input
                    type="text"
                    required
                    value={editingProject.slug || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tagline (Qısa Şüar)
                </label>
                <input
                  type="text"
                  value={editingProject.tagline || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Kateqoriya</label>
                  <input
                    type="text"
                    value={editingProject.category || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Nailiyyət / Hakaton Statusu
                  </label>
                  <input
                    type="text"
                    value={editingProject.achievements || ''}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, achievements: e.target.value })
                    }
                    placeholder="Məs: 1-ci Yer Qalibi"
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                  />
                </div>
              </div>

              <AdminImageField
                label="Layihə Şəkli (Cloud Firestore və ya URL)"
                value={editingProject.imageUrl || ''}
                folder="projects"
                existingImages={images}
                onChange={(url) => setEditingProject({ ...editingProject, imageUrl: url })}
                onUploaded={(item) => setImages((prev) => [item, ...prev])}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Canlı Link</label>
                  <input
                    type="text"
                    value={editingProject.liveUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">GitHub Linki</label>
                  <input
                    type="text"
                    value={editingProject.githubUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, githubUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Texnologiyalar (vergüllə ayırın)
                </label>
                <input
                  type="text"
                  value={
                    Array.isArray(editingProject.techStack)
                      ? editingProject.techStack.join(', ')
                      : editingProject.techStack || ''
                  }
                  onChange={(e) => setEditingProject({ ...editingProject, techStack: e.target.value })}
                  placeholder="Next.js, Firebase, TypeScript"
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Təsvir</label>
                <textarea
                  rows={2}
                  value={editingProject.description || ''}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Geniş Məlumat</label>
                <textarea
                  rows={4}
                  value={editingProject.fullDetails || ''}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, fullDetails: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="gold-button px-5 py-2.5 rounded-xl text-xs font-bold"
                >
                  {loading ? 'Saxlanılır...' : 'Firebase-də Saxla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIDEO MODAL */}
      {videoModalOpen && editingVideo && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg bg-[#0c0e18] border border-amber-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl my-2 sm:my-8 max-h-[92dvh] overflow-y-auto">
            <h3 className="text-lg font-bold text-white mb-4">
              {editingVideo.id ? 'Videonu Redaktə Et' : 'Yeni YouTube Video Əlavə Et'}
            </h3>

            <form onSubmit={handleSaveVideo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Kanal *</label>
                <select
                  value={editingVideo.channelName || '@thebaliyev'}
                  onChange={(e) =>
                    setEditingVideo({
                      ...editingVideo,
                      channelName: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                >
                  <option value="@thebaliyev">@thebaliyev (Rəsmi)</option>
                  <option value="AzMoney">AzMoney</option>
                  <option value="The Systemic Mind">The Systemic Mind</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  YouTube Video ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Məs: dQw4w9WgXcQ"
                  value={editingVideo.videoId || ''}
                  onChange={(e) => setEditingVideo({ ...editingVideo, videoId: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Video Başlığı *
                </label>
                <input
                  type="text"
                  required
                  value={editingVideo.title || ''}
                  onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Baxış Göstəricisi
                </label>
                <input
                  type="text"
                  placeholder="Məs: 15.4K baxış"
                  value={editingVideo.viewsDisplay || ''}
                  onChange={(e) =>
                    setEditingVideo({ ...editingVideo, viewsDisplay: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Təsvir</label>
                <textarea
                  rows={2}
                  value={editingVideo.description || ''}
                  onChange={(e) =>
                    setEditingVideo({ ...editingVideo, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#090b14] border border-slate-700 text-white text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="gold-button px-5 py-2.5 rounded-xl text-xs font-bold"
                >
                  {loading ? 'Saxlanılır...' : 'Firebase-də Saxla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
