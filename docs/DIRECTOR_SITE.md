# Director site within the Lovable project

`public/director/` contains the film-led Rovonn Russell site and LinkedIn introduction. It came from the separate private prototype and now lives in this repository. The main Lovable app keeps its bookings, blog, existing offers and other routes. Its homepage and navigation link into the director section.

The director pages currently have `noindex` metadata while their copy, portrait and film publicity rights are reviewed. The video introduction is at `/director/connect/`. Once approved for public promotion, remove the noindex metadata, verify the canonical domain and link that page from LinkedIn.

The director pages use static HTML, CSS and JavaScript in `public/director/`. The small local film excerpts are muted and loop only when playback is available. No external generation call is made by those pages. The consulting contact page opens an email draft. It does not submit a form or create a booking.

The separate `rovonnpersonalbrand` repository holds the original prototype source. Changes to this Lovable repository do not sync back to that prototype.

Three new film and Atlas essays are in `content/blog/` and use the existing React blog, category navigation and RSS feed. The blog currently has one earlier published ADAPT article, so four posts appear in total. The React content system is sufficient for this stage. A framework migration is unnecessary for publishing these articles and would require a separate plan for the existing bookings and Supabase flows.
