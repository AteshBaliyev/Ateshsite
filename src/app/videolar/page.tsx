import { Metadata } from 'next';
import { getAllVideos } from '@/lib/db';
import YouTubeSection from '@/components/YouTubeSection';
import { SITE_CONFIG } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'YouTube Videolar (@thebaliyev) | Atəş Balıyev',
  description:
    'Atəş Balıyev (@thebaliyev), The Systemic Mind və AzMoney kanallarının seçilmiş videoları — yalnız Azərbaycan auditoriyası üçün.',
  openGraph: {
    title: 'YouTube Videolar | Atəş Balıyev',
    url: `${SITE_CONFIG.url}/videolar`,
  },
};

export default async function VideosPage() {
  const videos = await getAllVideos();
  return <YouTubeSection videos={videos} isStandalonePage={true} />;
}
