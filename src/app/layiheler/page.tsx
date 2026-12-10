import { Metadata } from 'next';
import { getAllProjects } from '@/lib/db';
import ProjectsSection from '@/components/ProjectsSection';
import { buildHreflangMap } from '@/lib/i18n/config';
import { SITE_CONFIG } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Layihələr & Hakaton Qalibiyyətləri',
  description: 'Atəş Balıyev tərəfindən hazırlanmış rəqəmsal layihələr: Bondify, Fermerim.az, AiXəbər, Baliyews Studio mobil oyunları, TransportTech və SAF 2025 hakaton qələbələri.',
  alternates: {
    canonical: `${SITE_CONFIG.url}/layiheler`,
    languages: buildHreflangMap(
      (l) => (l === 'az' ? '/layiheler' : `/${l}/layiheler`),
      SITE_CONFIG.url,
      '/layiheler'
    ),
  },
  openGraph: {
    title: 'Layihələr & Hakaton Qalibiyyətləri | Atəş Balıyev',
    description: 'Bondify, Fermerim.az, AiXəbər, Baliyews Studio mobil oyunları və qələbələr.',
    url: `${SITE_CONFIG.url}/layiheler`,
  },
};

export default async function ProjectsPage() {
  const projects = await getAllProjects();

  return (
    <div className="pt-6">
      <ProjectsSection projects={projects} isStandalonePage={true} />
    </div>
  );
}
