# The public personal website

The new film and Atlas website is the primary site at the root of this repository. This branch generates static pages with Astro 7. Verify the active host independently. The former React homepage, navigation and offer pages have been removed. Git history retains them for recovery. Supabase functions are retained as backend source, but the public site does not call the former booking, diagnostic or download interfaces.

The homepage is `src/pages/index.astro`. Other routes live under src/pages. CSS, browser scripts, legacy redirects and assets live in public. All internal links use root URLs. Old `/director/` pages redirect to their corresponding new URLs. The old offer routes redirect to consulting, contact, work or the blog.

Run `npm run dev` or `npm run build`. The build generates the blog pages from published Markdown in `content/blog/`, then RSS and the static dist output. See [the publishing guide](BLOG.md). Blog pages use the same shell as the homepage. They have captions, lazy loaded stills, related articles, FAQs and article metadata. The sitemap is generated with the pages.

The Technology page begins with the 276-reference public Atlas catalogue. The browser filters the catalogue and loads permitted Vimeo players. Hover previews are disabled for reduced motion, touch and data saving. Publisher pages remain available for source-only references and playback failures. No generation service or paid analysis is called.

The Rehearsal Room uses silent, existing studio excerpts from Hush, Seen Eyewear and Good Pocket. Its performance notes distinguish human performances from the stylized animal character. The controls select a study, replay, halve playback speed and pause at a frame cue. A study illustrates directing decisions. It does not establish a tested model recommendation or grant rights to third-party films.

The personal contact form starts on General inquiry. Existing topic links preselect an editable choice. On Lovable the visitor opens a draft and sends it in their own email app. Direct submission uses a separately configured Cloudflare Pages Function, Turnstile, D1 and Resend. See DEPLOYMENT.md. There is no redirect to the Unbound contact form.

The prior `rovonnpersonalbrand` prototype is a separate repository. This Lovable-connected repository is the public source of truth.

The public release removes the former noindex flags from the approved website pages. The publisher reference gallery remains distinct from studio portfolio credits.
