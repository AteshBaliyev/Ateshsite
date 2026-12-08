import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getAllPosts, getAllProjects } from '@/lib/db';
import { SITE_CONFIG } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const filePath = path.join(process.cwd(), 'public', 'llms.txt');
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

  try {
    const [posts, projects] = await Promise.all([getAllPosts(), getAllProjects()]);
    const publishedPosts = posts.filter((p) => p.published !== false);

    if (publishedPosts.length > 0) {
      content += `\n\n---\n\n## 7. Latest Published Articles & News Portal (${SITE_CONFIG.url}/bloq)\n`;
      for (const post of publishedPosts) {
        content += `\n### ${post.title}\n`;
        content += `- URL: ${SITE_CONFIG.url}/bloq/${post.slug}\n`;
        content += `- Category: ${post.category}\n`;
        content += `- Tags: ${(post.tags || []).join(', ')}\n`;
        content += `- Summary: ${post.excerpt}\n`;
        content += `- Cover Image: ${post.coverImage}\n`;
        content += `- Published: ${post.createdAt}\n`;
      }
    }

    if (projects.length > 0) {
      content += `\n\n## 8. Portfolio Projects (${SITE_CONFIG.url}/layiheler)\n`;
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
