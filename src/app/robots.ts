import { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.url;

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/privacy',
          '/terms',
          '/data-deletion',
          '/llms.txt',
          '/rss.xml',
          '/app-ads.txt',
          '/bloq',
          '/bloq/etiket',
          '/kurslar',
          '/projects',
          '/layiheler',
          '/api/ai-profile',
          '/glowsnake-io/privacy-policy.html',
          '/memecraft/privacy-policy.html',
        ],
        disallow: ['/admin', '/api/admin', '/api/webhook', '/0112', '/assets-v'],
      },
      {
        userAgent: [
          'Google-adstxt',
          'Mediapartners-Google',
          'Googlebot',
          'Googlebot-Image',
          'Bingbot',
          'msnbot',
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'PerplexityBot',
          'ClaudeBot',
          'anthropic-ai',
          'Google-Extended',
          'Applebot-Extended',
          'cohere-ai',
          'Omgilibot',
          'FacebookBot',
          'Bytespider',
          'CCBot',
          'Diffbot',
        ],
        allow: [
          '/',
          '/privacy',
          '/terms',
          '/data-deletion',
          '/llms.txt',
          '/rss.xml',
          '/app-ads.txt',
          '/bloq',
          '/bloq/etiket',
          '/kurslar',
          '/projects',
          '/layiheler',
          '/api/ai-profile',
          '/glowsnake-io/privacy-policy.html',
          '/memecraft/privacy-policy.html',
        ],
        disallow: ['/admin', '/api/admin', '/0112', '/assets-v'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
