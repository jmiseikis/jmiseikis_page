# SEO and GEO optimisation plan

Goal: make jmiseikis.com easier to find on Google and easier for AI assistants (ChatGPT, Perplexity, Claude, Gemini) to quote correctly, for event organisers, founders, VCs and the Swiss tech scene.

## 1. Make the Tech Events and Swiss VCs lists readable (biggest win)
Pages are already pre-built for search engines, but the event and VC listings are still loaded from Google Sheets in the browser, so Google sees "Showing 0 of 0 ... Failed to load".
- At build time, download both sheets and bake the listings into the pages (events with date, city, link; VCs with sector, stage, website).
- Keep the live refresh in the browser so new rows still appear between deploys.
- If a sheet cannot be reached during a build, use the last saved copy instead of an empty list.
- Add structured data: `Event` for each upcoming event, `ItemList` for the VC directory (keeps the existing `Dataset`).
- Short intro text and FAQ on each page ("AI events in Zurich this month", "How to find Swiss seed VCs").

## 2. Fix duplicates and inconsistent facts
- Ask search engines to drop the old jmiseikis.lovable.app copy: canonical tags already point to jmiseikis.com; add a noindex signal on the old host and request removal in Search Console.
- One source of truth for role, citations, patents and team size, reused on every page, in `llms.txt` and in structured data. I will list the differences found on LinkedIn and Premium Speakers for you to update there.

## 3. Speaker kit page for organisers (/speaking-kit or inside /speaking)
- Bios in three lengths, German option, showreel, recent stages (add GITEX, Cairo), topics, "fee on request", booking buttons (contact form and Premium Speakers).
- `Person` + `Event` (past talks) structured data, linked from the homepage and /speaking.

## 4. GEO (AI assistant visibility)
- Refresh `llms.txt` and add `llms-full.txt` with bio, topics, services, resources, and summaries of the event and VC lists.
- Add clear "Who is Dr. Justinas Miseikis" and "What is TechDrive Zurich" answer blocks with FAQ structured data on the matching pages.
- Strengthen `sameAs` links (LinkedIn, Google Scholar, YouTube, TechDrive, Premium Speakers, Sony AI).

## 5. Sitemap and Search Console
- Regenerate the sitemap with real last-updated dates for every route, including /tech-events and /swiss-vcs daily.
- Resubmit in Search Console and check indexing of the key pages after deploy.

## 6. Checks
- Automated check that the built Tech Events and Swiss VCs pages contain real listings (not "0 of 0").
- Validate all structured data and confirm no em dashes or old domains in the built pages.

## Out of scope
Outreach (newsletters, meetups, SpeakerMatching) and paid ads stay in the marketing plan; no design changes beyond the new speaker kit section.

## Technical notes
- Extend `scripts/prerender-meta.mjs` / `src/entry-server.tsx` to fetch sheets (gviz JSON) at build and pass them as initial React Query data; snapshot to `src/content/*.snapshot.json` as fallback.
- Event/ItemList JSON-LD generated from the same data in `seo-head.mjs`.
- Extend `scripts/verify-static.mjs` with listing-count assertions.
