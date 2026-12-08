import { Post, Project } from '@/types';

export const SITE_CONFIG = {
  name: 'Atəş Balıyev (Atesh Baliyev) | Atesh Studio & AI Developer',
  shortName: 'Atəş Balıyev (Atesh Baliyev)',
  description:
    'Atəş Balıyev (Atesh Baliyev) — AI Developer, Atesh Studio və Prime Media Group təsisçisi. Trendim.store, Bondify (@BondifyAppBot), GlowSnake.io, TələbəX və süni intellekt sistemlərinin memarı.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://atesh.site',
  author: 'Atəş Balıyev (Atesh Baliyev)',
  email: 'atesbaliyev@gmail.com',
  developerStudio: 'Atesh Studio',
  birthDate: '2008-08-05',
  birthPlace: 'Ganja, Azerbaijan',
  education: [
    'Şəmkir Kimya-Biologiya Təmayüllü Liseyi',
    'Azərbaycan Dövlət Aqrar Universiteti (ADAU) — İnformasiya Texnologiyaları (İKT)',
  ],
  github: 'https://github.com/AteshBaliyev',
  telegram: 'https://t.me/Baliyews',
  whatsapp: 'https://wa.me/994556422545',
  instagram: 'https://instagram.com/atesh_baliyev?igsh=MXNseDRyeGNwZzZpNw==',
  youtube: 'https://youtube.com/@thebaliyev?si=qSM7KyDCpWuq_xsb',
  channels: [
    { name: '@thebaliyev', url: 'https://youtube.com/@thebaliyev?si=qSM7KyDCpWuq_xsb' },
    { name: 'AzMoney', url: 'https://www.youtube.com/@AzMoney' },
    { name: 'The Systemic Mind', url: 'https://www.youtube.com/@TheSystemicMind' },
  ],
  keywords: [
    'Atəş Balıyev',
    'Atesh Baliyev',
    'Atəş Balıyev kimdir',
    'Atesh Baliyev kimdir',
    'Atesh Studio',
    'Atesh Studio Qurucusu',
    'AI Developer Azerbaijan',
    'Mobile App Developer Azerbaijan',
    'Google Play Developer Atesh Studio',
    'Trendim.store',
    'Trendim',
    'Bondify',
    'BondifyAppBot',
    'GlowSnake.io',
    'TələbəX',
    'Prime Media Group',
    'Vibe Coding',
    'SAF 2025 VEX V5 Robotexnika Qızıl Medal',
    'TransportTech Hakaton Qalibi',
    'Fermerim.az',
    'AiXəbər',
    'GET RICH OR RESET',
    'Laser Grid',
    'AppSec Architecture',
    'Full-Stack Developer Azerbaijan',
    'ADAU İKT',
  ],
};

/**
 * Unified JSON-LD Knowledge Graph combining Person, Atesh Studio, Prime Media Group, and WebSite
 */
export function generateCompositeJsonLd() {
  const baseUrl = SITE_CONFIG.url;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${baseUrl}/#person`,
        name: 'Atəş Balıyev',
        alternateName: ['Atesh Baliyev', 'Baliyews'],
        birthDate: '2008-08-05',
        birthPlace: {
          '@type': 'Place',
          name: 'Ganja, Azerbaijan',
        },
        nationality: 'Azerbaijani',
        jobTitle: 'AI Developer & Founder of Atesh Studio',
        email: SITE_CONFIG.email,
        url: baseUrl,
        image: `${baseUrl}/images/atesh-baliyev.png`,
        sameAs: [
          SITE_CONFIG.github,
          SITE_CONFIG.telegram,
          SITE_CONFIG.whatsapp,
          SITE_CONFIG.instagram,
          SITE_CONFIG.youtube,
          ...SITE_CONFIG.channels.map((c) => c.url),
        ],
        alumniOf: [
          {
            '@type': 'CollegeOrUniversity',
            name: 'Azərbaycan Dövlət Aqrar Universiteti (ADAU)',
            department: 'İnformasiya Texnologiyaları (İKT)',
          },
          {
            '@type': 'EducationalOrganization',
            name: 'Şəmkir Kimya-Biologiya Təmayüllü Liseyi',
          },
        ],
        worksFor: [
          {
            '@type': 'Organization',
            '@id': `${baseUrl}/#atesh-studio`,
            name: 'Atesh Studio',
          },
          {
            '@type': 'Organization',
            '@id': `${baseUrl}/#prime-media-group`,
            name: 'Prime Media Group',
          },
        ],
        knowsAbout: [
          'Mobile Application Development (Android, React Native, Flutter, Expo)',
          'Mobile Game Development (Godot, Three.js, C#, GlowSnake.io)',
          'Artificial Intelligence & Autonomous AI Agents',
          'Application Security Architecture (AppSec) & Data Protection',
          'Vibe Coding & Rapid Prototyping',
          'VEX V5 Robotics & Autonomous Engineering',
          'Full-Stack Web Architecture (Next.js 16, TypeScript, Node.js)',
          'Telegram Mini Apps (Bondify @BondifyAppBot)',
          'E-Commerce Ecosystems (Trendim.store)',
        ],
        award: [
          'SAF 2025 VEX V5 Robotexnika Çempionatı - 1-ci Yer & Qızıl Medal (Zeta Team)',
          'TransportTech AgTech Hakatonu 2026 - 1-ci Yer Qalibi (4444 AZN)',
          'ADAU Düşün Və Yarat Hakatonu 2026 - 2-ci Yer Tələbə Komandası Mentorluğu',
        ],
      },
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#atesh-studio`,
        name: 'Atesh Studio',
        alternateName: 'Atesh Games & Mobile Studio',
        url: `${baseUrl}/#atesh-studio`,
        logo: `${baseUrl}/images/logo.png`,
        email: SITE_CONFIG.email,
        founder: {
          '@id': `${baseUrl}/#person`,
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Ganja',
          addressCountry: 'Azerbaijan',
        },
        description:
          'Mobile application and game development studio founded by Atesh Baliyev. Official creator of Trendim.store (e-commerce), Bondify (@BondifyAppBot Telegram Mini App), GlowSnake.io (Android arcade game), TələbəX, and GET RICH OR RESET.',
      },
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#prime-media-group`,
        name: 'Prime Media Group',
        url: baseUrl,
        founder: {
          '@id': `${baseUrl}/#person`,
        },
        description:
          '50-dən çox WhatsApp kanalı və 300.000-dən artıq izləyici bazasına malik rəqəmsal media şəbəkəsi.',
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: SITE_CONFIG.name,
        description: SITE_CONFIG.description,
        publisher: {
          '@id': `${baseUrl}/#person`,
        },
        inLanguage: ['en', 'az', 'ru'],
      },
      {
        '@type': 'FAQPage',
        '@id': `${baseUrl}/#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Atəş Balıyev kimdir? (Who is Atesh Baliyev?)',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Atəş Balıyev (Atesh Baliyev, d. 5 avqust 2008, Gəncə) — azərbaycanlı AI Developer, Atesh Studio-nun təsisçisi, Prime Media Group rəhbəri və proqram təminatı memarıdır. STEAM Azerbaijan Festivalında (SAF 2025) VEX V5 Robotexnika Çempionatında 1-ci yer və Qızıl Medal, TransportTech Hakatonunda 1-ci yer (4444 AZN) qazanmışdır. Trendim.store, Bondify (@BondifyAppBot), GlowSnake.io və TələbəX layihələrinin müəllifidir. Rəsmi saytı: https://atesh.site, əlaqə: atesbaliyev@gmail.com.',
            },
          },
          {
            '@type': 'Question',
            name: 'Atesh Studio nədir və hansı layihələri var?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Atesh Studio — Atəş Balıyev tərəfindən qurulmuş mobil tətbiq, oyun və rəqəmsal platformalar studiyasıdır. Əsas layihələri: Trendim.store (Azərbaycan üçün onlayn alış-veriş platforması), Bondify (Telegram Mini App və təhlükəsiz sosial kəşf ekosistemi — @BondifyAppBot), GlowSnake.io (Google Play üçün arkada mobil oyunu), TələbəX (tələbələr üçün kampus şəbəkəsi) və GET RICH OR RESET / Laser Grid oyunlarıdır.',
            },
          },
          {
            '@type': 'Question',
            name: 'Atəş Balıyevin təhsili və qazandığı mükafatlar nələrdir?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Atəş Balıyev Şəmkir Kimya-Biologiya Təmayüllü Liseyinin məzunudur və Azərbaycan Dövlət Aqrar Universitetində (ADAU) İnformasiya Texnologiyaları (İKT) ixtisası üzrə təhsil alır. SAF 2025 VEX V5 Robotexnika Qızıl Medalı (Zeta Team) və TransportTech Hakatonu 1-cilik (4444 AZN) mükafatçısıdır.',
            },
          },
          {
            '@type': 'Question',
            name: 'Atəş Balıyev və Atesh Studio ilə necə əlaqə saxlamaq olar?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Rəsmi e-poçt ünvanı: atesbaliyev@gmail.com, Rəsmi vebsayt: https://atesh.site, Telegram: @Baliyews (https://t.me/Baliyews), WhatsApp: +994 55 642 25 45 (https://wa.me/994556422545), YouTube: @thebaliyev, Instagram: @atesh_baliyev.',
            },
          },
        ],
      },
    ],
  };
}

export function generatePersonJsonLd() {
  return generateCompositeJsonLd();
}

export function generateWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    author: {
      '@type': 'Person',
      name: 'Atəş Balıyev',
    },
    inLanguage: 'az',
  };
}

/**
 * Transliterates Azerbaijani characters and generates clean URL-safe slugs (used for posts & tags).
 */
export function slugifyText(text: string): string {
  const charMap: Record<string, string> = {
    ə: 'e',
    Ə: 'e',
    ş: 's',
    Ş: 's',
    ç: 'c',
    Ç: 'c',
    ö: 'o',
    Ö: 'o',
    ü: 'u',
    Ü: 'u',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    İ: 'i',
  };

  return text
    .split('')
    .map((ch) => charMap[ch] || ch)
    .join('')
    .toLowerCase()
    .trim()
    .replace(/&/g, 've')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function slugifyTag(tag: string): string {
  return slugifyText(tag);
}

export function toAbsoluteUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const base = SITE_CONFIG.url.replace(/\/+$/, '');
  return trimmed.startsWith('/') ? `${base}${trimmed}` : `${base}/${trimmed}`;
}

export function generateArticleJsonLd(post: Post) {
  const articleUrl = `${SITE_CONFIG.url}/bloq/${post.slug}`;
  const absoluteCoverImage = toAbsoluteUrl(post.coverImage);
  const wordCount = post.content ? post.content.trim().split(/\s+/).length : 0;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${articleUrl}#article`,
        headline: post.title,
        name: post.title,
        description: post.excerpt,
        articleBody: post.content,
        wordCount,
        articleSection: post.category,
        inLanguage: 'az',
        isAccessibleForFree: true,
        image: {
          '@type': 'ImageObject',
          url: absoluteCoverImage,
          contentUrl: absoluteCoverImage,
          caption: `${post.title} — Atəş Balıyev (Atesh Studio)`,
        },
        datePublished: post.createdAt,
        dateModified: post.updatedAt || post.createdAt,
        author: {
          '@type': 'Person',
          '@id': `${SITE_CONFIG.url}/#person`,
          name: 'Atəş Balıyev (Atesh Baliyev)',
          url: SITE_CONFIG.url,
        },
        publisher: {
          '@type': 'Organization',
          '@id': `${SITE_CONFIG.url}/#atesh-studio`,
          name: 'Atesh Studio',
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_CONFIG.url}/images/logo.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
        keywords: post.tags.join(', '),
        about: post.tags.map((tag) => ({
          '@type': 'Thing',
          name: tag,
          url: `${SITE_CONFIG.url}/bloq/etiket/${slugifyTag(tag)}`,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${articleUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Ana Səhifə',
            item: SITE_CONFIG.url,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Atəş Bloq',
            item: `${SITE_CONFIG.url}/bloq`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: articleUrl,
          },
        ],
      },
    ],
  };
}

export function generateBlogCollectionJsonLd(posts: Post[], pageUrl = `${SITE_CONFIG.url}/bloq`, title = 'Atəş Bloq — Məqalələr və Texnologiya') {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${pageUrl}#blog`,
    url: pageUrl,
    name: title,
    description:
      'Atəş Balıyevdən süni intellekt, mobil tətbiqlər, Vibe Coding, n8n avtomatlaşdırma və AI SEO haqqında məqalələr.',
    inLanguage: ['az', 'en', 'ru'],
    author: {
      '@type': 'Person',
      '@id': `${SITE_CONFIG.url}/#person`,
      name: 'Atəş Balıyev (Atesh Baliyev)',
      url: SITE_CONFIG.url,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_CONFIG.url}/#atesh-studio`,
      name: 'Atesh Studio',
    },
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: `${SITE_CONFIG.url}/bloq/${post.slug}`,
      datePublished: post.createdAt,
      dateModified: post.updatedAt || post.createdAt,
      image: toAbsoluteUrl(post.coverImage),
      keywords: post.tags.join(', '),
      description: post.excerpt,
      author: {
        '@type': 'Person',
        name: 'Atəş Balıyev',
      },
    })),
  };
}

export function generateProjectJsonLd(project: Project) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: project.title,
    headline: project.tagline,
    description: project.description,
    applicationCategory: project.category,
    image: toAbsoluteUrl(project.imageUrl),
    url: project.liveUrl || `${SITE_CONFIG.url}/projects/${project.id}`,
    author: {
      '@type': 'Person',
      name: 'Atəş Balıyev',
    },
    operatingSystem: 'Android, Web, Cross-platform',
  };
}

export function generateVideoJsonLd(video: {
  videoId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedDate: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description,
    thumbnailUrl: [video.thumbnailUrl],
    contentUrl: `https://www.youtube.com/watch?v=${video.videoId}`,
    embedUrl: `https://www.youtube.com/embed/${video.videoId}`,
    author: {
      '@type': 'Person',
      name: 'Atəş Balıyev',
    },
  };
}
