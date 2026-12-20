import type { APIRoute } from 'astro';
import { articles } from '../writing';

const xml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const GET: APIRoute = ({ site }) => {
  const items = articles.map(({ href, title, description, published }) => {
    const link = xml(new URL(href, site).href);
    return `    <item>
      <title>${xml(title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${xml(description)}</description>
      <pubDate>${new Date(published).toUTCString()}</pubDate>
    </item>`;
  });
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Virtual Plain · Writing</title>
    <link>${new URL('/writing/', site)}</link>
    <atom:link href="${new URL('/feed.xml', site)}" rel="self" type="application/rss+xml" />
    <description>Articles and experiments from Virtual Plain.</description>
    <language>en-GB</language>
${items.join('\n')}
  </channel>
</rss>`;
  return new Response(feed, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
