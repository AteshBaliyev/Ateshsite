import { NextResponse } from 'next/server';
import { getAllPosts } from '@/lib/db';
import { SITE_CONFIG, toAbsoluteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const posts = (await getAllPosts()).filter((p) => p.published !== false);
  const siteUrl = SITE_CONFIG.url;

  const itemsXml = posts
    .map((post) => {
      const postUrl = `${siteUrl}/bloq/${post.slug}`;
      const pubDate = new Date(post.createdAt || Date.now()).toUTCString();
      const categoriesXml = [post.category, ...(post.tags || [])]
        .filter(Boolean)
        .map((c) => `<category>${escapeXml(c)}</category>`)
        .join('');
      const mediaUrl = post.coverImage ? toAbsoluteUrl(post.coverImage) : '';
      const mediaXml = mediaUrl
        ? `<media:content url="${escapeXml(mediaUrl)}" medium="image" />`
        : '';

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>
      <description>${escapeXml(post.excerpt || '')}</description>
      <pubDate>${pubDate}</pubDate>
      <author>atesbaliyev@gmail.com (Atəş Balıyev)</author>
      ${categoriesXml}
      ${mediaXml}
    </item>`;
    })
    .join('');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Atəş Bloq — Atəş Balıyev</title>
    <link>${escapeXml(siteUrl)}/bloq</link>
    <atom:link href="${escapeXml(siteUrl)}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Atəş Balıyevdən süni intellekt, mobil tətbiqlər, Vibe Coding, n8n avtomatlaşdırması və AI SEO məqalələri.</description>
    <language>az</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(rssXml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600, s-maxage=600',
    },
  });
}
