# Publishing an illustrated article

Run `npm run new:post -- "How I plan a product reveal"` on a working branch. The command creates one Markdown file in content/blog with today's UTC date and published set to false. It refuses to overwrite existing work.

1. Keep the slug stable once published. It determines /blog/your-slug/. If an existing URL must change, add a permanent redirect in public/_redirects.
2. Write an excerpt that answers the reader's question, then use headings starting at ##. Three or more second-level headings produce a linked contents list. Link to a relevant film, service or process page where the work supports the claim.
3. Use an existing category where possible. Enter short tags for related articles. Optional seoTitle and metaDescription override title and excerpt in search metadata. Use a quoted YYYY-MM-DD date. Use updated only for meaningful revisions.
4. Set heroImage to an approved local path such as /blog/your-slug/hero.webp. Add descriptive heroImageAlt. Use assets you can publish. Keep all private material outside this repository. Everything under public can be requested, including files for unpublished posts.
5. Add captions using Markdown image titles. Two images on consecutive lines without a blank line form a comparison. Do not repeat the hero in the article.

```md
![Wide view of the chair](/blog/stills/chair.webp "The empty frame establishes the destination.")
![Greyhound approaching the chair](/assets/pocket.webp "The walk shows the fit of the sweater.")
```

Optional faq is a list of question and answer pairs. Each pair appears as an expandable section. See content/blog/why-good-pocket-holds-on-the-dog.md for a working article.

## Preview and release

Set published to true locally and use a date no later than today to preview the actual page with `npm run dev`. Keep the change local or reset it to false until approved. Draft status controls the built site only. Anyone who can read the repo can read committed drafts. Distribution notes ending in .distribution.md stay outside the collection.

Run `npm test` and `npm run preview`. Check the page at mobile width, author link, captions, headings, links and contact action. Review changes in a pull request. Publishing requires a production deployment. A future date needs a fresh build on or after that UTC date. No scheduler runs automatically.

The latest two articles appear on the homepage. The blog, category pages, related articles, /rss.xml and /sitemap.xml update on every build. Check the production canonical and indexability after deployment. Submit the sitemap once in Search Console and follow indexing, search queries and inquiries over time.
