import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCourseBySlug } from '@/data/courses';
import { SITE_CONFIG, generateVideoJsonLd, toAbsoluteUrl } from '@/lib/seo';
import { extractYouTubeVideoId } from '@/lib/youtube';
import JsonLd from '@/components/JsonLd';
import CourseDetailClient from '@/components/CourseDetailClient';

interface CourseDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CourseDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseBySlug(slug);

  if (!course) {
    return {
      title: 'Kurs Tapılmadı',
    };
  }

  const canonicalUrl = `${SITE_CONFIG.url}/kurslar/${course.slug}`;
  const ogImage = toAbsoluteUrl(course.images[0]?.src);

  return {
    title: {
      absolute: course.seoTitle,
    },
    description: course.seoDescription,
    keywords: course.seoKeywords,
    authors: [{ name: 'Atəş Balıyev (Atesh Baliyev)', url: SITE_CONFIG.url }],
    alternates: {
      canonical: canonicalUrl,
      languages: {
        az: canonicalUrl,
        'x-default': canonicalUrl,
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: course.seoTitle,
      description: course.seoDescription,
      url: canonicalUrl,
      type: 'website',
      locale: 'az_AZ',
      siteName: 'Atəş Balıyev — Atesh Studio',
      images: [
        {
          url: ogImage,
          width: 1080,
          height: 1080,
          alt: course.images[0]?.alt || course.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: course.seoTitle,
      description: course.seoDescription,
      images: [ogImage],
      creator: '@Baliyews',
    },
  };
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  const canonicalUrl = `${SITE_CONFIG.url}/kurslar/${course.slug}`;
  const primaryImage = toAbsoluteUrl(course.images[0]?.src);
  const demoVideoId = extractYouTubeVideoId(course.demoVideoUrl);

  const structuredData: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: course.title,
      description: course.seoDescription,
      url: canonicalUrl,
      inLanguage: 'az',
      educationalLevel: 'Beginner',
      isAccessibleForFree: false,
      image: primaryImage,
      keywords: [
        'vibe coding',
        'vibe coding kursu',
        'vibe proqramlaşdırma',
        'süni intellekt kursu',
        'süni intellekt proqramlaşdırma',
        'AI öyrənmək kursu',
        'AI ilə sayt yaratmaq',
        'kodsuz sayt yaratmaq',
        'no-code Azərbaycan',
        'prompt mühəndisliyi',
        'yapay zəka kursu',
      ].join(', '),
      about: [
        { '@type': 'Thing', name: 'Vibe Coding' },
        { '@type': 'Thing', name: 'Süni İntellekt Proqramlaşdırma' },
        { '@type': 'Thing', name: 'Prompt Mühəndisliyi' },
        { '@type': 'Thing', name: 'Kodsuz Sayt Yaratmaq (No-Code)' },
      ],
      teaches: [
        'vibe coding',
        'vibe coding kursu',
        'vibe proqramlaşdırma',
        'süni intellekt kursu',
        'süni intellekt proqramlaşdırma',
        'AI öyrənmək kursu',
        'AI ilə sayt yaratmaq',
        'kodsuz sayt yaratmaq',
        'no-code Azərbaycan',
        'prompt mühəndisliyi',
        'yapay zəka kursu',
      ],
      provider: {
        '@type': 'Organization',
        name: 'Atesh Studio (Atəş Balıyev)',
        sameAs: SITE_CONFIG.url,
      },
      instructor: {
        '@type': 'Person',
        name: 'Atəş Balıyev (Atesh Baliyev)',
        url: SITE_CONFIG.url,
      },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'online',
        courseWorkload: 'PT3H',
        inLanguage: 'az',
      },
      offers: {
        '@type': 'Offer',
        price: String(course.priceAzn),
        priceCurrency: 'AZN',
        availability: 'https://schema.org/InStock',
        url: canonicalUrl,
        category: 'Online Course',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: course.title,
      description: course.seoDescription,
      image: primaryImage,
      url: canonicalUrl,
      brand: {
        '@type': 'Brand',
        name: 'Atesh Studio',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: String(course.rating),
        reviewCount: String(course.reviewCount),
        bestRating: '5',
        worstRating: '1',
      },
      offers: {
        '@type': 'Offer',
        price: String(course.priceAzn),
        priceCurrency: 'AZN',
        availability: 'https://schema.org/InStock',
        url: canonicalUrl,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: course.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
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
          name: 'Kurslar',
          item: `${SITE_CONFIG.url}/kurslar`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Süni İntellekt və Vibe Coding Kursu',
          item: canonicalUrl,
        },
      ],
    },
  ];

  if (demoVideoId) {
    structuredData.push(
      generateVideoJsonLd({
        videoId: demoVideoId,
        title: `${course.title} — Demo Video`,
        description: course.seoDescription,
        thumbnailUrl: `https://i.ytimg.com/vi/${demoVideoId}/hqdefault.jpg`,
        publishedDate: '2026-12-30T00:00:00+04:00',
      })
    );
  }

  return (
    <>
      <JsonLd data={structuredData} />
      <CourseDetailClient course={course} />
    </>
  );
}
