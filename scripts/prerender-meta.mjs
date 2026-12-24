// Post-build: write each public route's static HTML with
// - route-specific <title>, description, robots, canonical, og:*, twitter:*, hreflang (home and /de only) and
//   JSON-LD, from src/content/seo.json (the same file PageMeta reads), and
// - the page itself, rendered from the same React components by src/entry-server.tsx, so the first response
//   contains the heading, text and links people see. The browser hydrates it (src/main.tsx).
// A route that fails to render keeps its head-only HTML and the build reports it, so a rendering problem never
// blocks a deploy; scripts/verify-static.mjs and the tests catch it before release.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderRoute } from "./seo-head.mjs";
import { ADVISORY_SERVICES } from "./structured-data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");
const indexPath = join(distDir, "index.html");
if (!existsSync(indexPath)) {
  console.error("[prerender] dist/index.html not found - skipping");
  process.exit(0);
}
const seo = JSON.parse(readFileSync(join(root, "src", "content", "seo.json"), "utf8"));
const identity = JSON.parse(readFileSync(join(root, "src", "content", "identity.json"), "utf8"));
const faqs = JSON.parse(readFileSync(join(root, "src", "content", "faqs.json"), "utf8"));
const moved = JSON.parse(readFileSync(join(root, "src", "content", "moved.json"), "utf8"));
// Dynamic OG image edge function. Without a project id the pages fall back to the static /og-image.png.
const projectId = process.env.VITE_SUPABASE_PROJECT_ID || "uwdastthzqjbiyrxucci";
const baseHtml = readFileSync(indexPath, "utf8");

// Page modules, so each route's own stylesheet can be linked before its code loads.
const PAGE_MODULES = {
  "/de": "De",
  "/advisory": "AdvisoryPage",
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
const cssFor = (key, seen = new Set()) => {
  const entry = manifest[key];
  if (!entry || seen.has(key)) return [];
  seen.add(key);
  return [...(entry.css ?? []), ...(entry.imports ?? []).flatMap((child) => cssFor(child, seen))];
};
const pageModule = (path) =>
  path.startsWith("/worksheets/") ? "WorksheetPage" : PAGE_MODULES[path];

let render = null;
const ssrEntry = join(root, ".ssr", "entry-server.js");
if (existsSync(ssrEntry)) ({ render } = await import(ssrEntry));
else console.warn("[prerender] .ssr/entry-server.js missing: writing head-only HTML");

/** Put the rendered page into #root and record which route it belongs to. */
async function withBody(html, path) {
  if (!render) return html;
  if (!html.includes('<div id="root"></div>')) throw new Error("index.html is missing <div id=\"root\"></div>");
  try {
    const body = await render(path);
    if (!body.includes("<h1")) throw new Error("no <h1> in the rendered page");
    return html.replace('<div id="root"></div>', `<div id="root" data-route="${path}">${body}</div>`);
  } catch (error) {
    console.warn(`[prerender] ${path}: page body not rendered (${error.message}); head only`);
    failures.push(path);
    return html;
  }
}

const failures = [];
let count = 0;
for (const path of Object.keys(seo.routes)) {
  let html = renderRoute(baseHtml, seo, path, { projectId });
  const module = pageModule(path);
  const css = module ? cssFor(`src/pages/${module}.tsx`) : [];
  if (css.length) html = html.replace("</head>", `${css.map((file) => `    <link rel="stylesheet" href="/${file}">`).join("\n")}\n  </head>`);
  html = await withBody(html, path);
  // "/" rewrites dist/index.html itself, which the host also serves for unknown URLs; main.tsx only hydrates
  // when the URL matches data-route, and otherwise renders the requested page from scratch.
  const outDir = path === "/" ? distDir : join(distDir, path.replace(/^\//, ""));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html);
  count++;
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
writeFileSync(join(distDir, "404.html"), await withBody(notFoundHead, "/404"));

// Portable fallback for the retired alias, pointing at its replacement. The app also redirects it in the browser;
// a host-level 301/308 is the proper fix (see docs/DELIVERY.md).
mkdirSync(join(distDir, "speaking-examples"), { recursive: true });
writeFileSync(
  join(distDir, "speaking-examples", "index.html"),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Speaking | Dr. Justinas Mišeikis</title><meta name="robots" content="noindex, follow"><link rel="canonical" href="${seo.site}/speaking"><meta http-equiv="refresh" content="0;url=/speaking"></head><body><p>This page has moved to <a href="/speaking">Speaking</a>.</p></body></html>`,
);

// Pages that moved to techdrive.tv (src/content/moved.json). The host has no per-page redirect rules, so each old
// address gets a static page with a canonical to the new address, an instant meta refresh and a visible link.
// No noindex: search engines treat an instant meta refresh as a permanent move, and noindex would only block it.
// The app forwards the same addresses in the browser (src/App.tsx).
const escapeHtml = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
for (const page of moved) {
  const to = escapeHtml(page.to);
  const title = escapeHtml(page.title);
  mkdirSync(join(distDir, page.from.slice(1)), { recursive: true });
  writeFileSync(
    join(distDir, page.from.slice(1), "index.html"),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Now on TechDrive</title><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0;url=${to}"></head><body><p>This page has moved to TechDrive: <a href="${to}">${title}</a></p></body></html>`,
  );
}

// Generate llms-full.txt with current bio, services, FAQs and links to the directories on TechDrive.
function buildLlmsFull() {
  const lines = [
    `# ${identity.name} - Full Site Reference`,
    "",
    `> ${identity.fullRole} and ${identity.podcastRole} (${identity.podcastUrl}). Based in ${identity.city}, ${identity.country}.`,
    "",
    "## Identity & Credentials",
    "",
    `- Name: ${identity.name} (also written ${identity.asciiName})`,
    `- Current roles: ${identity.fullRole} (leading research commercialisation strategy across ${identity.teamsWord} R&D teams); ${identity.podcastRole}`,
    `- Previous roles: Principal Technology Analyst at Sony (2021-2024); Head of Artificial Intelligence at F&P Robotics AG (2020-2021)`,
    `- Education: PhD in Robotics and Computer Vision (University of Oslo); Executive MBA (Quantic School of Business and Technology)`,
    `- Research record: ${identity.papers} peer-reviewed papers, ${identity.citations} citations, ${identity.patents} patents`,
    `- Languages: All advisory work, workshops and talks are delivered in English.`,
    `- Profiles: LinkedIn (https://www.linkedin.com/in/justinasmiseikis/), Google Scholar (https://scholar.google.com/citations?user=KeZ1-AwAAAAJ), Google Patents (https://patents.google.com/?inventor=justinas+miseikis), YouTube (https://www.youtube.com/@JustinasMiseikis), Sony AI (${identity.sonyAiProfileUrl}), Premium Speakers (https://premium-speakers.com/en/speaker-presenter/justinas-miseikis/)`,
    "",
    "## Advisory Services",
    "",
    ...ADVISORY_SERVICES.map((s) => `- **${s.name}** (${seo.site}/advisory#${s.id}): ${s.description}`),
    "",
    "## Speaking & Speaker Kit",
    "",
    `- Page & organiser kit: ${seo.site}/speaking#organisers`,
    "- Formats: Keynotes, panels and moderation, executive workshops (delivered in English; fees on request).",
    "- Selected stages: Wisdom House @ Davos 2026 (independently organised during WEF week), CAIRO Forum (Zurich), GITEX AI Europe Berlin, GenAI Zürich, LOGIN Conference (Lithuania), Innovation Roundtable, ETH Zürich & ETH Entrepreneurship Club, Sony AI Conference, VentureLab Engineering Ecosystem Event.",
    "",
    "## Directories and tools on TechDrive",
    "",
    "These directories and tools are now published on TechDrive (https://techdrive.tv/). The old jmiseikis.com addresses forward there.",
    "",
    ...moved.map((page) => `- ${page.title}: ${page.to}`),
    "",
    "## Frequently Asked Questions",
    "",
    ...Object.entries(faqs).flatMap(([route, items]) => [
      `### ${route === "/" ? "General" : route}`,
      ...items.flatMap((item) => [`Q: ${item.question}`, `A: ${item.answer}`, ""]),
    ]),
  ];
  return `${lines.join("\n").replace(/\u2014/g, "-")}\n`;
}

const llmsFull = buildLlmsFull();
writeFileSync(join(distDir, "llms-full.txt"), llmsFull);
writeFileSync(join(root, "public", "llms-full.txt"), llmsFull);

// The build manifest was only needed to link route stylesheets; do not publish it.
rmSync(join(distDir, ".vite"), { recursive: true, force: true });
console.log(`[prerender] wrote ${count} per-route HTML files${render ? `, ${count - failures.length} with page content` : ""}`);
if (failures.length) console.warn(`[prerender] head only: ${failures.join(", ")}`);
