import type { Metadata } from 'next';
import PrivateStoryGate from '@/components/PrivateStoryGate';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    absolute: 'Private Page',
  },
  description: 'Yalnız bir nəfər üçün hazırlanıb.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    googleBot: {
      index: false,
      follow: false,
      noarchive: true,
      nosnippet: true,
      noimageindex: true,
    },
  },
  openGraph: {
    title: 'Özəl Giriş',
    description: 'Yalnız bir nəfər üçün hazırlanıb.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Özəl Giriş',
    description: 'Yalnız bir nəfər üçün hazırlanıb.',
  },
};

export default function PrivateStoryPage() {
  return <PrivateStoryGate />;
}
