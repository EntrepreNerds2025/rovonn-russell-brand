import type { APIRoute } from 'astro'
import { categories, categoryPath, postPath, published } from '../lib/blog'

// Only public editorial routes. Legacy redirects, review pages and drafts stay out.
const pages = ['/', '/about/', '/connect/', '/contact/', '/speaking/', '/technology/',
  '/work/', '/work/good-pocket/', '/work/hush/', '/work/seen-eyewear/', '/blog/']
export const GET: APIRoute = async ({site}) => {
  const posts = await published()
  const entry = (path: string, date?: string) =>
    '<url><loc>' + new URL(path,site).href + '</loc>' + (date ? '<lastmod>'+date+'</lastmod>' : '') + '</url>'
  const urls = [
    ...pages.map(path => entry(path)),
    ...categories(posts).map(c => entry(categoryPath(c))),
    ...posts.map(p => entry(postPath(p),p.data.updated ?? p.data.date))
  ]
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>', {headers:{'Content-Type':'application/xml'}})
}
