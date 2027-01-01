import { getCollection, type CollectionEntry } from 'astro:content'

type Entry = CollectionEntry<'blog'>
export type Post = Entry & { data: Extract<Entry['data'], {published: true}> }
export const postPath = (post: Post) => '/blog/' + post.data.slug + '/'
export const categoryPath = (name: string) => {
  const slug = name.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
  if (!slug) throw new Error('Invalid category ' + name)
  return '/blog/category/' + slug + '/'
}
export const formatted = (day: string) => new Date(day).toLocaleDateString('en-CA', {
  year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
})
export const minutes = (post: Post) => Math.max(1,
  Math.ceil((post.body ?? '').replace(/!\[[^\]]*\]\([^)]*\)/g,'').trim().split(/\s+/).length / 200))

export async function published() {
  const today = new Date().toISOString().slice(0,10)
  const posts = (await getCollection('blog')).filter((p): p is Post => p.data.published)
  const seen = new Set<string>()
  for (const p of posts) {
    const {slug,date,updated} = p.data
    if (seen.has(slug)) throw new Error('Duplicate blog slug ' + slug)
    if (updated && (updated < date || updated > today)) throw new Error('Check updated date for ' + slug)
    if (!p.body?.trim()) throw new Error('Empty article ' + slug)
    seen.add(slug)
  }
  return posts.filter(p => p.data.date <= today).sort((a,b) =>
    b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id))
}

export function categories(posts: Post[]) {
  const names = [...new Set(posts.map(p => p.data.category))]
  if (new Set(names.map(categoryPath)).size !== names.length) throw new Error('Conflicting blog categories')
  return names
}
