# Deployment

Lovable builds this repository’s main branch with npm run build and serves dist. The primary site is the new film and Atlas homepage at /.

The build creates the static blog, RSS feed and sitemap. No frontend API key is required. The consulting enquiry interface prepares an email for the visitor to send. Film commissions continue through Unbound Studios.

The existing Supabase functions and database source are retained for independent integrations and recovery. This site release does not run migrations, enable submissions or deploy those functions. Older backend setup instructions are available in Git history.

See [the site guide](docs/DIRECTOR_SITE.md) for routes and editing.
