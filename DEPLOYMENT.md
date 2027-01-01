# Rovonn Russell website

## Hosting

The personal site builds from EntrepreNerds2025/rovonn-russell-brand, branch main. Run npm ci and npm run build in the repository root with Node 22.13 or later. Output is dist. The build creates the blog, RSS, sitemap and top-level 404.html. Keep Lovable serving the previous address during Cloudflare setup. Lovable serves the static pages only. The contact form there opens an email draft for the visitor to send, with a copy option. The site makes no CRM, Supabase or paid generation requests from that form.

## Cloudflare Pages

1. In Workers & Pages choose Pages, connect GitHub, grant access only to the personal repo and choose main. Use root, npm run build, dist and NODE_VERSION=22. Use the existing Vite setup. The project-level functions directory is deployed automatically with Git integration. Avoid a drag-and-drop static upload.
2. Check the Pages address before changing DNS. Confirm home, Work, Blog, /technology/, /contact/, a missing URL and a video. Preserve noindex directives on review pages. Keep preview branches isolated from production secrets and data.
3. At SiteGround export the complete zone. Include any subdomains, MX, SPF, DKIM, DMARC, verification records, CAA and service records. Compare every record with Cloudflare’s import. Keep mail hosts DNS-only. Check DNSSEC at the registrar before changing nameservers and follow the provider migration instructions for any active DS record.
4. Add rovonnrussell.com to Cloudflare DNS. Change nameservers at the registrar only after the zone is reconciled. Use the pair assigned to this domain. The registrar can stay where it is. Once the zone is active, attach the apex and www in the Pages project's Custom domains screen. Verify HTTPS for both before redirecting www to the apex, preserving path and query. Re-enable DNSSEC if needed. Verify email and keep the old host available for rollback.
5. Use a working recipient for the form. Changing DNS providers does not create a mailbox. Verify inbound delivery before using a new mailbox. Review any tracked environment files privately and rotate exposed secrets, if present. Never put server secrets in Git, VITE_ variables or the browser.

## Personal form activation

Create a dedicated D1 database and execute contact-schema.sql once. Bind it as INQUIRIES in Pages production. Create a Turnstile widget for the exact production hostname. Add these production environment variables and secrets, then redeploy.

| Setting | Purpose |
| --- | --- |
| CONTACT_ORIGIN | Exact HTTPS origin without trailing slash. For example, https://rovonnrussell.com |
| CONTACT_FROM | Bare sender address on a domain verified with Resend |
| CONTACT_TO | Bare address of a verified working inbox for Rovonn |
| TURNSTILE_SITE_KEY | Public widget key |
| TURNSTILE_SECRET | Encrypted secret for the widget |
| RESEND_API_KEY | Encrypted sending-only key scoped to the verified domain |
| CONTACT_ENABLED | Set to true only after all settings and the database are ready |

The form uses email drafts when the service is disabled or unavailable. GET /api/contact returns 503 when off, or only the public site key when enabled. POST requires the exact origin and Turnstile action inquiry. Submissions use separate storage from Unbound. A 202 response confirms a save. No visitor receipt or newsletter signup is triggered. A daily cap of four saved messages per address and forty overall limits exposure, without guaranteeing costs. Delivery to the owner is attempted after the write. A pending notification needs manual review in D1. There is no automatic retry. Check pending rows daily and reconcile with Resend before resending. Accepted means accepted by the provider. Verify inbox delivery separately. Delete records on request and when no longer needed.

## Verification and rollback

Run node tests/contact.mjs locally. It uses in-memory SQLite and mocked email and spam services. Verify the default General inquiry and all preselected topics. For an approved controlled test, confirm one D1 row, one notification to the owner, the correct Reply-To and no CRM or mailing list actions. Do not submit real visitor details for testing. Turn CONTACT_ENABLED off and redeploy to fall back to drafts. Use Pages deployment rollback if necessary. Keep existing inquiries and previous DNS records during recovery.
