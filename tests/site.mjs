import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {parse} from 'yaml'

const read = path => readFileSync(path,'utf8')
const origin = process.env.SITE_URL || 'https://rovonnrussell.com'
const preview = process.env.CF_PAGES === '1' && (process.env.CF_PAGES_BRANCH !== 'main' || process.env.ENABLE_INDEXING !== 'true')
const sitemap = read('dist/sitemap.xml')
const rss = read('dist/rss.xml')
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const feed = [...rss.matchAll(/<guid isPermaLink="true">([^<]+)<\/guid>/g)].map(m=>m[1])
const file = path => 'dist'+path+(path.endsWith('/')?'index.html':'')
const today = new Date().toISOString().slice(0,10)
const current = []
for (const name of readdirSync('content/blog').filter(n=>n.endsWith('.md'))) {
  if (name.endsWith('.distribution.md')) {
    assert(!existsSync('dist/blog/'+name.replace(/\.md$/,'')+'/index.html'))
    continue
  }
  const raw = read('content/blog/'+name)
  const post = parse(raw.match(/^---\r?\n([\s\S]+?)\r?\n---/)[1])
  const path = '/blog/'+post.slug+'/'
  if (!post.published || post.date > today) {
    assert(!existsSync(file(path)), 'Unexpected draft or scheduled article '+name)
    assert(!sitemap.includes(path) && !rss.includes(path))
    continue
  }
  current.push(origin+path)
  const html = read(file(path))
  assert(html.includes('rel="author"') && html.includes('<time datetime="'+post.date+'"'))
  assert(html.includes('fetchpriority="high"'))
  const figures = [...raw.matchAll(/^!\[.*?\]\(\/.*?"(.+)"\)$/gm)]
  assert.equal((html.match(/<figcaption>/g)||[]).length,figures.length,'Check image captions in '+name)
  assert.equal((html.match(/<summary>/g)||[]).length,(post.faq?.length||0)+Number(html.includes('class="article-guide"')))
}
assert.deepEqual([...feed].sort(),current.sort())
assert.equal(new Set(urls).size,urls.length)
assert(read('dist/robots.txt').includes('Sitemap: '+origin+'/sitemap.xml'))
for (const path of ['/','/work/','/work/good-pocket/','/work/hush/','/work/seen-eyewear/','/blog/','/about/','/technology/','/connect/','/contact/','/speaking/']) {
  assert(urls.includes(origin+path),'Missing '+path)
}
for (const link of current) assert(urls.includes(link))
const titles = new Set()
for (const url of urls) {
  const u = new URL(url)
  assert(u.origin === origin && !/^\/(deel|director|404)/.test(u.pathname))
  const html = read(file(u.pathname))
  assert.equal((html.match(/<h1\b/g)||[]).length,1,url)
  const title = html.match(/<title>([^<]+)<\/title>/)[1]
  assert(!titles.has(title),'Duplicate title '+title)
  titles.add(title)
  assert.equal(html.includes('name="robots" content="noindex"'),preview,url)
  assert(html.includes('rel="canonical" href="'+url+'"'),url)
  assert(html.includes('property="og:url" content="'+url+'"'),url)
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
  assert(graph.some(g=>g['@type']==='Person' && g.name==='Rovonn Russell'))
  if (feed.includes(url)) {
    assert(graph.some(g=>g['@type']==='BlogPosting' && g.mainEntityOfPage===url && g.datePublished))
    assert(graph.some(g=>g['@type']==='BreadcrumbList'))
    for(const tag of html.match(/<img [^>]+>/g) ?? []) {
      if (!tag.includes('/assets/mark.svg')) assert(/alt="[^"]+"/.test(tag),tag)
    }
  }
  for (const [,target] of html.matchAll(/\s(?:src|href|poster)="([/#][^"]*)"/g)) {
    const next = new URL(target,url)
    if (next.origin!==origin) continue
    const dest = file(next.pathname)
    assert(existsSync(dest),url+' links to missing '+target)
    if (next.hash && dest.endsWith('.html')) {
      assert(read(dest).includes('id="'+decodeURIComponent(next.hash.slice(1))+'"'),url+' missing anchor '+target)
    }
  }
}
assert(read('dist/404.html').includes('noindex'))
assert(read('dist/deel/index.html').includes('noindex,nofollow,noarchive'))
assert(read('dist/_redirects').includes('/director/*'))
assert.equal((read('dist/index.html').match(/class="journal-card"/g)||[]).length,Math.min(current.length,2))
console.log('PASS',urls.length,'sitemap pages,',feed.length,'published articles, metadata, links, assets and draft exclusions')
