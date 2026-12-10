import { MetadataRoute } from 'next';
import { getAllPosts, getAllProjects } from '@/lib/db';
import { SITE_CONFIG, slugifyTag } from '@/lib/seo';
import { buildHreflangMap, SUPPORTED_LOCALES } from '@/lib/i18n/config';
import { getAllPostSlugsMap } from '@/lib/blog-translator';

export const dynamic = 'force-dynamic';

function escapeXmlUrl(url: string): string {
  const absoluteUrl = url.startsWith('http')
    ? url.trim()
    : `${SITE_CONFIG.url}${url.startsWith('/') ? '' : '/'}${url.trim()}`;
  return absoluteUrl.replace(/&(?!(amp|lt|gt|quot|apos);)/g, '&amp;');
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects] = await Promise.all([getAllPosts(), getAllProjects()]);

  const baseUrl = SITE_CONFIG.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
      images: [`${baseUrl}/images/atesh-baliyev.png`, `${baseUrl}/images/logo.png`],
      alternates: {
        languages: buildHreflangMap((l) => `/${l}`, baseUrl, '/'),
      },
    },
    {
      url: `${baseUrl}/bloq`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.95,
      alternates: {
        languages: buildHreflangMap(
          (l) => (l === 'az' ? '/bloq' : `/${l}/bloq`),
          baseUrl,
          '/bloq'
        ),
      },
    },
    {
      url: `${baseUrl}/layiheler`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${baseUrl}/data-deletion`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];

  // Multilingual homepages and blog portals for all 10 languages
  const localeHomeRoutes: MetadataRoute.Sitemap = SUPPORTED_LOCALES.map((loc) => ({
    url: `${baseUrl}/${loc}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.9,
    alternates: {
      languages: buildHreflangMap((l) => `/${l}`, baseUrl, '/'),
    },
  }));

  const localeBlogRoutes: MetadataRoute.Sitemap = SUPPORTED_LOCALES.map((loc) => ({
    url: `${baseUrl}/${loc}/bloq`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.92,
    alternates: {
      languages: buildHreflangMap(
        (l) => (l === 'az' ? '/bloq' : `/${l}/bloq`),
        baseUrl,
        '/bloq'
      ),
    },
  }));

  const publishedPosts = posts.filter((post) => post.published !== false);

  const postRoutes: MetadataRoute.Sitemap = publishedPosts.flatMap((post) => {
    const slugsMap = getAllPostSlugsMap(post);
    const languages = buildHreflangMap(
      (l) => (l === 'az' ? `/bloq/${post.slug}` : `/${l}/bloq/${slugsMap[l]}`),
      baseUrl,
      `/bloq/${post.slug}`
    );
    const images = post.coverImage ? [escapeXmlUrl(post.coverImage)] : undefined;
    const lastModified = new Date(post.updatedAt || post.createdAt);

    const canonicalEntry: MetadataRoute.Sitemap[number] = {
      url: `${baseUrl}/bloq/${post.slug}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
      images,
      alternates: { languages },
    };

    const localizedEntries: MetadataRoute.Sitemap = SUPPORTED_LOCALES.map((loc) => ({
      url: `${baseUrl}/${loc}/bloq/${slugsMap[loc]}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.88,
      images,
      alternates: { languages },
    }));

    return [canonicalEntry, ...localizedEntries];
  });

  const uniqueTagSlugs = Array.from(
    new Set(
      publishedPosts
        .flatMap((post) => [
          ...(post.tags || []),
          ...Object.values(post.translations || {}).flatMap((tr) => tr?.tags || []),
        ])
        .map((tag) => slugifyTag(tag))
        .filter(Boolean)
    )
  );

  const tagRoutes: MetadataRoute.Sitemap = uniqueTagSlugs.map((tagSlug) => ({
    url: `${baseUrl}/bloq/etiket/${tagSlug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.75,
  }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.id}`,
    lastModified: new Date(project.updatedAt || project.createdAt),
    changeFrequency: 'monthly',
    priority: 0.85,
    images: project.imageUrl ? [escapeXmlUrl(project.imageUrl)] : undefined,
  }));

  return [
    ...staticRoutes,
    ...localeHomeRoutes,
    ...localeBlogRoutes,
    ...postRoutes,
    ...tagRoutes,
    ...projectRoutes,
  ];
}
