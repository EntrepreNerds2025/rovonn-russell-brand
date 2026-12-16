import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import yaml from "js-yaml";

const origin = "https://rovonnrussell.com";
const escape = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const h = React.createElement;
const write = (p,s) => { mkdirSync(dirname(p), { recursive:true });writeFileSync(p,s); };
const base = readFileSync("index.html","utf8");
const parts = base.split("<main id=\"main\">");
if(parts.length !== 2) throw new Error("Missing shared page shell");
const head = parts[0].replace('class="home"','class="journal"')
 .replace('href="/" aria-current="page"','href="/"')
 .replace('href="/blog">Blog','href="/blog/" aria-current="page">Blog');
const tail = parts[1].slice(parts[1].indexOf("</main>"));
const docs = readdirSync("content/blog").filter(f => f.endsWith(".md")).flatMap(f => {
 const m = readFileSync("content/blog/"+f,"utf8").replace(/^\uFEFF/,"").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
 if (!m) return [];
 const meta=yaml.load(m[1]);
 return meta.published && meta.title && /^[a-z0-9-]+$/.test(meta.slug) ? [{...meta,body:m[2]}] : [];
}).sort((a,b)=> b.date.localeCompare(a.date));
const slug = s => s.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const url = post => "/blog/"+post.slug+"/";
const date = d => new Date(d).toLocaleDateString("en-CA",{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"});
const minutes = p => Math.max(1,Math.ceil(p.body.replace(/!\[[^\]]*\]\([^)]*\)/g,"").split(/\s+/).length/200));
const img = p => '<img src="'+escape(p.heroImage)+'" alt="'+escape(p.heroImageAlt||p.title)+'" width="1600" height="900" loading="lazy" decoding="async">';
function document(title,desc,path,body,image="/assets/share-good-pocket.jpg",type="website",schema) {
 let start=head.replace(/<title>[\s\S]*?<\/title>/,"<title>"+escape(title.replace(/ \| Rovonn Russell$/,""))+" | Rovonn Russell</title>")
 .replace(/(<meta name="description" content=")[^"]*/,"$1"+escape(desc))
 .replace(/(<link rel="canonical" href=")[^"]*/,"$1"+origin+path)
 .replace(/(<meta property="og:url" content=")[^"]*/,"$1"+origin+path)
 .replace(/(<meta property="og:title" content=")[^"]*/,"$1"+escape(title))
 .replace(/(<meta property="og:description" content=")[^"]*/,"$1"+escape(desc))
 .replace(/(<meta property="og:image" content=")[^"]*/,"$1"+origin+image)
 .replace('property="og:type" content="website"','property="og:type" content="'+type+'"')
 .replace('</head>','<link rel="stylesheet" href="/journal.css">'+(schema?'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,"\\u003c")+'</script>':'')+'</head>');
 return start+'<main id="main">'+body+tail;
}
const card = p => '<article class="journal-card"><a href="'+url(p)+'">'+img(p)+'<div><p class="tag">'+escape(p.category)+' / '+minutes(p)+' min read</p><h2>'+escape(p.title)+'</h2><p>'+escape(p.excerpt)+'</p><span class="textlink">Read the article ↗</span></div></a></article>';
const categories=[...new Set(docs.map(p=>p.category))];
const filters = selected => '<nav class="journal-filters" aria-label="Blog categories"><a href="/blog/"'+(!selected?' aria-current="page"':'')+'>All articles</a>'+categories.map(c=>'<a href="/blog/category/'+slug(c)+'/"'+(selected===c?' aria-current="page"':'')+'>'+escape(c)+'</a>').join('')+'</nav>';
function listing(posts,category) {
 return '<section class="wrap journal-head"><p class="tag">The blog / Rovonn Russell</p><h1>Notes from<br><span>the studio.</span></h1><p class="lead">Commercial direction, AI video production and the decisions behind the work.</p>'+filters(category)+'</section><section class="wrap journal-grid" aria-label="Articles">'+posts.map(card).join('')+'</section>';
}
write("public/blog/index.html",document("Notes from the studio","Writing on commercial direction, Atlas, AI video production and creative systems.","/blog/",listing(docs)));
for(const cat of categories) write("public/blog/category/"+slug(cat)+"/index.html",document(cat+" articles","Articles on "+cat+" by Rovonn Russell.","/blog/category/"+slug(cat)+"/",listing(docs.filter(p=>p.category===cat),cat)));
function paragraph({children}) {
 const parts=React.Children.toArray(children).filter(p=>typeof p!=="string"||p.trim());
 if(!parts.length || !parts.every(p=>React.isValidElement(p)&&p.type==="img"))return h("p",null,children);
 return h("div",{className:"article-figures"+(parts.length>1?" paired":"")},...parts.map((p,i)=>h("figure",{key:i},
  h("img",{src:p.props.src,alt:p.props.alt||"",loading:"lazy",decoding:"async",style:{aspectRatio:"auto 16/9"}}),
  p.props.title ? h("figcaption",null,p.props.title):null)));
}
for(const post of docs) {
 const body=renderToStaticMarkup(h(Markdown,{remarkPlugins:[gfm],components:{p:paragraph}},post.body));
 const faq=(post.faq||[]).map(f=>'<details><summary>'+escape(f.question)+'</summary><p>'+escape(f.answer)+'</p></details>').join('');
 const page='<article class="journal-article wrap"><header><a class="textlink" href="/blog/">← All articles</a><p class="tag">'+escape(post.category)+'</p><h1>'+escape(post.title)+'</h1><p class="article-meta">By Rovonn Russell · '+date(post.date)+' · '+minutes(post)+' min read</p></header><figure class="article-hero">'+img(post)+'</figure><div class="article-body">'+body+'</div>'+(faq?'<section class="article-faq"><h2>Questions from the brief.</h2>'+faq+'</section>':'')+'<section class="article-next"><p class="tag">Take it further</p><h2>From idea<br>to <span>picture.</span></h2><div class="actions"><a class="btn primary" href="/technology/">Explore Atlas</a><a class="btn outline" href="/contact/?type=consulting">Discuss your project</a></div></section><section class="journal-grid related" aria-label="More articles">'+docs.filter(p=>p!==post).slice(0,2).map(card).join('')+'</section></article>';
 write("public"+url(post)+"index.html",document(post.seoTitle||post.title,post.metaDescription||post.excerpt,url(post),page,post.heroImage,"article",{
  "@context":"https://schema.org","@type":"BlogPosting",headline:post.title,author:{"@type":"Person",name:"Rovonn Russell",url:origin+"/about/"},
  datePublished:post.date,image:origin+post.heroImage,mainEntityOfPage:origin+url(post),description:post.metaDescription||post.excerpt
 }));
}
write("public/404.html",document("Page not found","Find the films, Atlas and creative consulting from Rovonn Russell.","/404.html",'<section class="wrap block pagehead"><p class="tag">404</p><h1>Another<br><span>direction.</span></h1><p class="lead">That page has moved. Explore the films or get in touch.</p><div class="actions"><a class="btn primary" href="/">Home</a><a class="btn outline" href="/contact/">Get in touch</a></div></section>').replace('<meta name="theme-color"','<meta name="robots" content="noindex"><meta name="theme-color"'));
const routes=["/","/work/","/work/good-pocket/","/work/hush/","/work/seen-eyewear/","/about/","/contact/","/speaking/","/technology/","/connect/","/blog/",...docs.map(url),...categories.map(c=>"/blog/category/"+slug(c)+"/")];
write("public/sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(p=>'<url><loc>'+origin+p+'</loc></url>').join('')+'</urlset>');
console.log("Generated",docs.length,"illustrated articles and",routes.length,"sitemap URLs");
