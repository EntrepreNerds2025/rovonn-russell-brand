# Deployment

Lovable builds this repository’s main branch with npm run build and serves dist. The primary site is the new film and Atlas homepage at /.

The build creates the static blog, RSS feed and sitemap. No frontend API key is required. Enquiries use the Unbound Studios contact service. The public form sends only a fixed topic via GET. Visitors enter their details, give consent and submit on the studio domain. Booking stays separate. The studio inbox is also the fallback until the personal domain can receive email.

The existing Supabase functions and database source are retained for independent integrations and recovery. This site release does not run migrations, enable submissions or deploy those functions. Older backend setup instructions are available in Git history.

See [the site guide](docs/DIRECTOR_SITE.md) for routes and editing.

## Cloudflare Pages release

Select only EntrepreNerds2025/rovonn-russell-brand, branch main. Use the repository root, Node 22, npm run build and dist. No credentials or functions are required. Keep Lovable published until the Pages URL passes the checks below. Preserve the noindex directives on portfolio review pages.

Check the homepage, blog, technology, contact and a deep film URL with and without a trailing slash. Pick each contact topic and verify /contact/?rovonn=...#message on the studio host. Do not submit real leads for testing. Verify a labelled test, saved status, studio email and separate receipt before claiming delivery. The site does not depend on the CRM. Check public redirects, the 404 response, feed, sitemap, TLS and mobile navigation.

Before DNS cutover, export and reconcile all existing zone records including any mail and verification entries. Attach the apex and www only to the verified project and check their certificates. Keep canonical links on the apex. Keep the previous host and DNS export available for rollback. Do not advertise the personal inbox until inbound mail is verified.
