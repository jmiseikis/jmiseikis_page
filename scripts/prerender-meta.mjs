// Post-build: write each public route's static HTML with
// - its own title, description, robots, canonical, social tags, hreflang (home and /de only) and JSON-LD, and
// - the page itself, rendered from the same React components, so the first response contains the heading, text and
//   links people see. The browser hydrates it (src/main.tsx).
// Both come from src/entry-server.tsx, built to .ssr/ by the step before this one. It then generates sitemap.xml,
// llms.txt and llms-full.txt from the rendered pages (scripts/site-text.mjs).
// A page that fails to render keeps its head-only HTML and the build reports it, so a rendering problem never blocks
// a deploy; scripts/verify-static.mjs, scripts/audit-seo.mjs and the tests catch it before release.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");
const site = await import(join(root, ".ssr", "entry-server.js"));
// Dynamic OG image edge function. Without a project id the pages fall back to the static /og-image.png.
const projectId = process.env.VITE_SUPABASE_PROJECT_ID || "uwdastthzqjbiyrxucci";
const baseHtml = readFileSync(join(distDir, "index.html"), "utf8");

// Page modules, so each route's HTML can link its own stylesheet and code. The browser then fetches the code together
// with the main script instead of after it.
const PAGE_MODULES = {
  "/de": "De",
  "/advisory": "AdvisoryPage",
  "/technology-scouting": "TechnologyScoutingPage",
  "/speaking": "SpeakingPage",
  "/due-diligence": "DueDiligencePage",
  "/ai-agents-strategy": "AiAgentsStrategy",
  "/about": "AboutPage",
  "/publications": "PublicationsPage",
  "/resources": "ResourcesPage",
  "/swiss-ai-robotics-ecosystem": "SwissEcosystemGuide",
  "/swiss-baltic-market-entry": "MarketEntryGuide",
  "/privacy": "PrivacyPolicy",
  "/terms": "TermsOfUse",
};
const manifestPath = join(distDir, ".vite", "manifest.json");
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const filesFor = (key, seen = new Set()) => {
  const entry = manifest[key];
  if (!entry || seen.has(key)) return [];
  seen.add(key);
  return [...(entry.css ?? []), entry.file, ...(entry.imports ?? []).flatMap((child) => filesFor(child, seen))];
};
const linkTo = (file) =>
  file.endsWith(".css") ? `<link rel="stylesheet" href="/${file}">` : `<link rel="modulepreload" crossorigin href="/${file}">`;
const pageModule = (path) =>
  path.startsWith("/worksheets/") ? "WorksheetPage" : PAGE_MODULES[path];

/** The rendered page, or null when it could not be rendered. */
async function renderBody(path) {
  try {
    const body = await site.render(path);
    if (!body.includes("<h1")) throw new Error("no <h1> in the rendered page");
    return body;
  } catch (error) {
    console.warn(`[prerender] ${path}: page body not rendered (${error.message}); head only`);
    return null;
  }
}

/** Put the rendered page into #root and record which route it belongs to. */
function withBody(html, path, body) {
  if (!html.includes('<div id="root"></div>')) throw new Error('index.html is missing <div id="root"></div>');
  return body ? html.replace('<div id="root"></div>', () => `<div id="root" data-route="${path}">${body}</div>`) : html;
}

const bodies = new Map();
for (const path of site.ROUTE_PATHS) {
  let html = site.renderRoute(baseHtml, path, { projectId });
  const module = pageModule(path);
  const files = (module ? filesFor(`src/pages/${module}.tsx`) : []).filter((file) => !html.includes(`="/${file}"`));
  if (files.length) html = html.replace("</head>", `${files.map((file) => `    ${linkTo(file)}`).join("\n")}\n  </head>`);
  const body = await renderBody(path);
  if (body) bodies.set(path, body);
  // "/" rewrites dist/index.html itself, which the host also serves for unknown URLs; main.tsx only hydrates
  // when the URL matches data-route, and otherwise renders the requested page from scratch.
  const outDir = path === "/" ? distDir : join(distDir, path.slice(1));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), withBody(html, path, body));
}

// For hosts that serve 404.html with a real 404 status. Not proof that the current host does.
const notFoundHead = baseHtml
  .replace(
    /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/,
    `<!-- seo:start -->
    <title>Page not found | Dr. Justinas Mišeikis</title>
    <meta name="description" content="Find the right page on the website of Dr. Justinas Mišeikis." data-rh="true" />
    <meta name="robots" content="noindex, nofollow" data-rh="true" />
    <!-- seo:end -->`,
  );
writeFileSync(join(distDir, "404.html"), withBody(notFoundHead, "/404", await renderBody("/404")));

// Portable fallback for the retired alias, pointing at its replacement. The app also redirects it in the browser;
// a host-level 301/308 is the proper fix (see docs/DELIVERY.md).
mkdirSync(join(distDir, "speaking-examples"), { recursive: true });
writeFileSync(
  join(distDir, "speaking-examples", "index.html"),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Speaking | Dr. Justinas Mišeikis</title><meta name="robots" content="noindex, follow"><link rel="canonical" href="${site.SITE}/speaking"><meta http-equiv="refresh" content="0;url=/speaking"></head><body><p>This page has moved to <a href="/speaking">Speaking</a>.</p></body></html>`,
);

// Addresses that forward: the pages that moved to techdrive.tv (src/content/moved.json) and the ones people guess for
// the contact form. The host has no per-page redirect rules, so each gets a static page with a canonical to the new
// address, an instant meta refresh and a visible link. No noindex: search engines treat an instant meta refresh as a
// permanent move, and noindex would only block it. The app forwards the same addresses in the browser (src/App.tsx).
const escapeHtml = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const { CONTACT_ALIASES, CONTACT_PATH, SPEAKING_CONTACT_PATH } = site.links;
const forwards = [
  ...site.MOVED_PAGES.map((page) => {
    const to = escapeHtml(page.to);
    const title = escapeHtml(page.title);
    return {
      from: page.from,
      to,
      canonical: to,
      title: `${title} | Now on TechDrive`,
      text: `This page has moved to TechDrive: <a href="${to}">${title}</a>`,
    };
  }),
  ...CONTACT_ALIASES.map((from) => ({
    from,
    to: CONTACT_PATH,
    canonical: `${site.SITE}/`,
    title: "Contact | Dr. Justinas Mišeikis",
    text: `You can contact Dr. Justinas Mišeikis with <a href="${CONTACT_PATH}">the form on the home page</a>. For events, use <a href="${SPEAKING_CONTACT_PATH}">the form on the Speaking page</a>.`,
  })),
];
for (const { from, to, canonical, title, text } of forwards) {
  mkdirSync(join(distDir, from.slice(1)), { recursive: true });
  writeFileSync(
    join(distDir, from.slice(1), "index.html"),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><link rel="canonical" href="${canonical}"><meta http-equiv="refresh" content="0;url=${to}"></head><body><p>${text}</p></body></html>`,
  );
}

// Files generated from the pages. They are also kept in the repository, so a change shows up in review and `vite dev`
// serves them. If generating fails, the build keeps the copies from public/ and reports it.
const publish = (file, content) => {
  writeFileSync(join(distDir, file), content);
  writeFileSync(join(root, "public", file), content);
};
try {
  const { buildLlms, buildLlmsFull, buildSitemap, contentHash, parseMain } = await import("./site-text.mjs");
  const mains = new Map([...bodies].map(([path, body]) => [path, parseMain(body)]));

  // A page keeps its date until its text or links change; a rebuild alone is not a change.
  const recordPath = join(root, "src", "content", "lastmod.json");
  const record = existsSync(recordPath) ? JSON.parse(readFileSync(recordPath, "utf8")) : {};
  const today = new Date().toISOString().slice(0, 10);
  const dates = Object.fromEntries(
    site.ROUTE_PATHS.map((path) => {
      const hash = mains.has(path) ? contentHash(mains.get(path)) : record[path]?.hash;
      return [path, record[path]?.hash === hash && record[path] ? record[path] : { hash, date: today }];
    }),
  );
  writeFileSync(recordPath, `${JSON.stringify(dates, null, 2)}\n`);
  publish("sitemap.xml", buildSitemap(site, dates));
  publish("llms.txt", buildLlms(site));
  publish("llms-full.txt", buildLlmsFull(site, mains));
} catch (error) {
  console.warn(`[prerender] sitemap.xml and llms files not regenerated (${error.message}); keeping the copies in public/`);
}

// index.html carries the home page's tags too, for `vite dev` and as a fallback. Keep them in step.
const indexSource = join(root, "index.html");
writeFileSync(indexSource, site.renderRoute(readFileSync(indexSource, "utf8"), "/", { projectId, jsonLd: false }));

// The build manifest was only needed to link route stylesheets; do not publish it.
rmSync(join(distDir, ".vite"), { recursive: true, force: true });
console.log(`[prerender] wrote ${site.ROUTE_PATHS.length} per-route HTML files, ${bodies.size} with page content`);
