import {writeFileSync} from 'node:fs'
const title = process.argv.slice(2).join(' ').trim()
const slug = title.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'')
  .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
if (!slug || slug === 'category' || slug.length > 110) throw new Error('Provide a short article title')
const path = 'content/blog/' + slug + '.md'
const lines = [
  '---', 'title: '+JSON.stringify(title), 'slug: '+JSON.stringify(slug),
  'date: "'+new Date().toISOString().slice(0,10)+'"', 'author: "rovonn-russell"',
  'category: "Film & Production"', 'tags: []', 'excerpt: ""',
  'heroImage: "/blog/'+slug+'/hero.webp"', 'heroImageAlt: ""', 'published: false', '---', ''
]
writeFileSync(path,lines.join('\n')+'\n',{flag:'wx'})
console.log('Created draft',path,'See docs/BLOG.md before publishing.')
