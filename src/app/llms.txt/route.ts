import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getAllPosts, getAllProjects } from '@/lib/db';
import { SITE_CONFIG, toAbsoluteUrl } from '@/lib/seo';
import { LOCALE_OPTIONS } from '@/lib/i18n/config';
import { STUDIO_APPS } from '@/data/studioApps';

export const dynamic = 'force-dynamic';

export async function GET() {
  const filePath = path.join(process.cwd(), 'src', 'data', 'llms-base.md');
  let content = '';

  try {
    content = fs.readFileSync(filePath, 'utf-8');
  } catch {
    content = `# Atəş Balıyev (Atesh Baliyev) & Atesh Studio
> Official Canonical Developer Profile: https://atesh.site
Official Support Email: atesbaliyev@gmail.com
Studio: Atesh Studio (Trendim.store, Bondify, GlowSnake.io, TələbəX, GET RICH OR RESET, Laser Grid)
Founder: Atəş Balıyev (Atesh Baliyev)
Awards: SAF 2025 VEX V5 Robotics Gold Medal, TransportTech AgTech 1st Place (4444 AZN).`;
  }

  content += `\n\n---\n\n## 7. Supported Global Languages & Dedicated Section Portals\n`;
  content += LOCALE_OPTIONS.map(
    (opt) =>
      `- **${opt.nativeName} (${opt.shortLabel})**: ${SITE_CONFIG.url}/${opt.id} | Studio: ${SITE_CONFIG.url}/${opt.id}/atesh-studio | About: ${SITE_CONFIG.url}/${opt.id}/haqqimda | Blog: ${SITE_CONFIG.url}/${opt.id}/bloq`
  ).join('\n');

  content += `\n\n### Atesh Studio Dedicated Product Slugs (${SITE_CONFIG.url}/atesh-studio)\n`;
  content += STUDIO_APPS.map(
    (app) => `- **${app.name}**: ${SITE_CONFIG.url}/atesh-studio/${app.id} — ${app.tagline.en}`
  ).join('\n');

  try {
    const [posts, projects] = await Promise.all([getAllPosts(), getAllProjects()]);
    const publishedPosts = posts.filter((p) => p.published !== false);

    if (publishedPosts.length > 0) {
      content += `\n\n---\n\n## 8. Atəş Bloq — Published Multilingual Articles (${SITE_CONFIG.url}/bloq)\n`;
      for (const post of publishedPosts) {
        const en = post.translations?.en;
        content += `\n### ${post.title}${en?.title ? ` / ${en.title}` : ''}\n`;
        content += `- Canonical URL (AZ): ${SITE_CONFIG.url}/bloq/${post.slug}\n`;
        if (en?.slug) {
          content += `- English URL: ${SITE_CONFIG.url}/en/bloq/${en.slug}\n`;
        }
        const otherLocaleLinks = LOCALE_OPTIONS.filter(
          (l) => l.id !== 'az' && l.id !== 'en' && post.translations?.[l.id]?.slug
        ).map((l) => `${l.shortLabel}: ${SITE_CONFIG.url}/${l.id}/bloq/${post.translations![l.id]!.slug}`);
        if (otherLocaleLinks.length > 0) {
          content += `- Localized Editions: ${otherLocaleLinks.join(' | ')}\n`;
        }
        content += `- Category: ${post.category}${en?.category ? ` (${en.category})` : ''}\n`;
        content += `- Tags: ${(post.tags || []).join(', ')}\n`;
        content += `- Summary: ${en?.excerpt || post.excerpt}\n`;
        content += `- Cover Image: ${toAbsoluteUrl(post.coverImage)}\n`;
        content += `- Published: ${post.createdAt}\n`;
      }
    }

    if (projects.length > 0) {
      content += `\n\n## 9. Portfolio Projects (${SITE_CONFIG.url}/layiheler)\n`;
      for (const proj of projects) {
        content += `- **${proj.title}** (${proj.category}): ${proj.description} -> ${SITE_CONFIG.url}/projects/${proj.id}\n`;
      }
    }
  } catch {
    // Serve static llms.txt cleanly if database read fails
  }

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=600, s-maxage=600',
    },
  });
}
