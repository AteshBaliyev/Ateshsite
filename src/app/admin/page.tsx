import { redirect } from 'next/navigation';
import { verifyAdminSession } from '@/lib/auth';
import {
  getAllPosts,
  getAllProjects,
  getAllVideos,
  getContactMessages,
  getFirebaseHealthStatus,
} from '@/lib/db';
import { listImagesFromFirebase } from '@/lib/storage';
import { getDetailedAnalytics } from '@/lib/analytics';
import AdminDashboard from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin İdarəetmə Paneli | Atəş Balıyev',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const isAuth = await verifyAdminSession();

  if (!isAuth) {
    redirect('/admin/login');
  }

  const [posts, projects, videos, messages, firebaseHealth, mediaResult] =
    await Promise.all([
      getAllPosts(),
      getAllProjects(),
      getAllVideos(),
      getContactMessages(),
      getFirebaseHealthStatus(),
      listImagesFromFirebase(),
    ]);

  const initialAnalytics = await getDetailedAnalytics({
    period: 'week',
    posts,
  });

  return (
    <AdminDashboard
      initialPosts={posts}
      initialProjects={projects}
      initialVideos={videos}
      initialMessages={messages}
      initialFirebaseHealth={firebaseHealth}
      initialImages={mediaResult.images}
      initialStorageHealth={mediaResult.health}
      initialCountries={initialAnalytics.countries}
      initialAnalytics={initialAnalytics}
    />
  );
}
