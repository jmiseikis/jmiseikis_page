# Measurement

Last updated 26 December 2026.

## What runs today

- The repository adds **no analytics, tracking or event code**. `index.html` has only the theme pre-paint script,
  the single-page-app redirect helper and the app bundle.
- The hosting provider (Lovable) injects its own scripts on the live site and compiles aggregate visitor
  statistics. The Privacy Policy describes this ("Lovable and its cloud backend"; "visitor statistics").
- The worksheets keep answers in the browser. Nothing in this code sends worksheet answers or contact-form text
  anywhere except the contact form's own submission.

## What the hosting sends and stores

Checked on the live site on 25 December 2026, in a browser that recorded and stopped every report. Each page loads
Lovable's script `/__l5e/events.<hash>.js`, which reports to `/__l5e/trackevents` on the same domain:

- **Visits:** the page address, loading speed and files that failed to load, with a random number for the visit. The
  script stores nothing in the browser.
- **Clicks**, while **Click tracking** is on: the kind of element and its position on the page. Text typed into the
  contact form or a worksheet was in none of the reports, but the position shows which box or option was selected in a
  worksheet. The worksheets say that nothing is sent, so keep **Click tracking** off (Lovable: Project settings,
  General, Publishing, Visitor analytics). Without the script's `data-autocapture="1"` it reported no clicks.
- **Session recording:** the script can do it, but only with a `data-replay` attribute, which the pages do not have.

The hosting sets two cookies, both named in the Privacy Policy: `__cf_bm` (Cloudflare, tells people and bots apart, 30
minutes) and `__dpl` (the published version, 7 days).

Repeat this check when the script changes and before adding any analytics.

## Proposed event model (not implemented)

If an analytics tool is added later, keep it to coarse page/action events:

| Event | Properties |
| --- | --- |
| `service_choice` | service id (e.g. `scouting-diligence`) |
| `worksheet_opened` / `worksheet_print_requested` | worksheet slug |
| `enquiry_started` | enquiry type (`advisory`, `scouting`, `diligence`, `representation`, `speaking`, `other`) and source page |
| `enquiry_submitted` | enquiry type; only after the server confirms the submission |

Never include financial amounts, worksheet text, names, email addresses, organisations or message text. Update the Privacy Policy in the same change.

## What to look at

- Lovable project analytics: visitors, page views, pages and sources, including AI assistants that send visitors.
- Google Search Console: indexing (URL Inspection), search performance, and its AI-feature reporting if available.
- Bing Webmaster Tools: AI performance reporting if available.

Measure completed tasks (worksheets used, qualified enquiries by type), not time on page. With low
traffic, observed sessions are more useful than A/B tests. Do not claim ranking, AI-citation or conversion gains
without before/after data.
