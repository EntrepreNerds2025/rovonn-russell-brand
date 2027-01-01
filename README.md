# Rovonn Russell

Astro 7 static site for films, consulting, speaking, Atlas and the illustrated blog. Source changes on this branch do not establish which version is live.

Use Node 24 as pinned in .node-version. Run these commands at the repository root.

```sh
npm ci
npm run dev
npm test
npm run preview
```

The shared page layout is in src/layouts. Public pages are in src/pages and the approved media, CSS and browser scripts are in public. Build output goes to dist. The Pages contact handler and schema remain separate from the static build. The legacy Supabase source is retained for independent integrations.

- [Write and publish an article](docs/BLOG.md)
- [Site and Atlas guide](docs/DIRECTOR_SITE.md)
- [Cloudflare and contact setup](DEPLOYMENT.md)

Use a fresh checkout for the first Astro build. Older local builds may have left generated pages under public. The new build never writes there. Keep the media in public/blog/stills.
