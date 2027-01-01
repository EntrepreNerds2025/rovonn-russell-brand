import type { APIRoute } from 'astro'
import { postPath, published } from '../lib/blog'
const xml = (s:string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export const GET: APIRoute = async ({site}) => {
  const posts = await published()
  const items = posts.map(p => {
    const link = new URL(postPath(p),site).href
    return `<item>
      <title>${xml(p.data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(p.data.date).toUTCString()}</pubDate>
      <description>${xml(p.data.excerpt)}</description>
      <category>${xml(p.data.category)}</category>
    </item>`
  })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Rovonn Russell - Blog</title>
    <link>${new URL('/blog/',site).href}</link>
    <atom:link href="${new URL('/rss.xml',site).href}" rel="self" type="application/rss+xml" />
    <description>Commercial direction, Atlas, AI video production and creative systems.</description>
    <language>en-CA</language>
    ${items.join('\n')}
  </channel>
</rss>`, {headers:{'Content-Type':'application/rss+xml'}})
}
