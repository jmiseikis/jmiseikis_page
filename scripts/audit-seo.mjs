// Audits the built site in dist/ the way search engines and AI crawlers read it: raw HTML, no JavaScript.
// `npm run audit:seo` runs scripts/verify-static.mjs first (every page is there, with one of each tag). This script
// then checks what the pages say about themselves and how they fit together: titles and descriptions, language
// alternates, structured data, headings and openings, links and anchors, ways to get in touch, content dates, and the
// sitemap, robots.txt, llms files and PDFs. It only reads files; nothing is sent anywhere.
// Usage: npm run build && npm run audit:seo
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import { JSDOM } from "jsdom";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const read = (...parts) => readFileSync(join(...parts), "utf8");
const content = (file) => JSON.parse(read(root, "src", "content", file));
const seo = content("seo.json");
const moved = content("moved.json").map((page) => page.from);
const lastmod = content("lastmod.json");
const identity = content("identity.json");

const SITE = seo.site;
const LEGAL = ["/privacy", "/terms"];
const ENQUIRIES = [...read(root, "src", "lib", "site.ts").matchAll(/\{ value: "(\w+)", label:/g)].map((match) => match[1]);
const CRAWLERS = [
  "Googlebot", "Bingbot", "Applebot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "Claude-User",
  "ClaudeBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended",
];

const problems = [];
const notes = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);
const note = (message) => notes.push(message);
const words = (text) => text.split(/\s+/).filter(Boolean).length;
const squash = (text) => text.replace(/\s+/g, " ").trim();

const pages = new Map(
  Object.entries(seo.routes).map(([path, route]) => {
    const html = read(dist, path, "index.html");
    const doc = new JSDOM(html).window.document;
    const main = doc.querySelector("main");
    const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)["@graph"];
    return [path, { path, route, html, doc, main, graph, inbound: new Set() }];
  }),
);
const indexed = [...pages.values()].filter(({ route }) => !/noindex/.test(route.robots ?? seo.robots)).map(({ path }) => path);

/** Why an address on this site does not work, or null when it does. */
const brokenAddress = (href, from = "/") => {
  const url = new URL(href, `${SITE}${from}`);
  if (url.origin !== SITE) return null;
  const path = decodeURIComponent(url.pathname);
  const page = pages.get(path);
  if (!page) {
    if (moved.includes(path.replace(/\/$/, ""))) return "goes to a page that moved to TechDrive";
    return /\.\w+$/.test(path) && existsSync(join(dist, path)) ? null : "goes to a page or file that does not exist";
  }
  const enquiry = url.searchParams.get("enquiry");
  if (enquiry && !ENQUIRIES.includes(enquiry)) return `has the unknown enquiry type "${enquiry}"`;
  const anchor = decodeURIComponent(url.hash.slice(1));
  return anchor && !page.doc.getElementById(anchor) ? `has no target for #${anchor}` : null;
};

// ---- Titles, descriptions and language alternates
const seen = { title: new Map(), description: new Map() };
const inRange = (where, name, text, min, max) => {
  if (text.length < min || text.length > max) fail(where, `${name} has ${text.length} characters, expected ${min} to ${max}`);
  if (seen[name].has(text)) fail(where, `same ${name} as ${seen[name].get(text)}`);
  seen[name].set(text, where);
};
for (const { path, doc } of pages.values()) {
  const legal = LEGAL.includes(path);
  const meta = (selector) => doc.head.querySelector(selector)?.getAttribute("content") ?? "";
  inRange(path, "title", doc.title, legal ? 1 : 50, 60);
  inRange(path, "description", meta('meta[name="description"]'), legal ? 1 : 140, legal ? 160 : 155);
  if (meta('meta[property="og:url"]') !== `${SITE}${path}`) fail(path, "og:url is not the canonical address");
  for (const tag of ["og:title", "og:description", "og:image", "og:image:alt", "og:type", "og:locale", "og:site_name"]) {
    if (!meta(`meta[property="${tag}"]`)) fail(path, `no ${tag}`);
  }
  for (const tag of ["twitter:card", "twitter:title", "twitter:description", "twitter:image"]) {
    if (!meta(`meta[name="${tag}"]`)) fail(path, `no ${tag}`);
  }

  const alternates = [...doc.head.querySelectorAll('link[rel="alternate"][hreflang]')];
  for (const link of alternates) {
    const target = pages.get(new URL(link.href).pathname);
    const back = target && [...target.doc.head.querySelectorAll('link[rel="alternate"][hreflang]')].some((other) => other.href === `${SITE}${path}`);
    if (!back) fail(path, `hreflang ${link.hreflang} points at ${link.href}, which does not point back`);
    if (target && link.hreflang !== "x-default" && !link.hreflang.startsWith(target.doc.documentElement.lang)) {
      fail(path, `hreflang ${link.hreflang} points at a page in "${target.doc.documentElement.lang}"`);
    }
  }
  if (alternates.length && !alternates.some((link) => link.href === `${SITE}${path}`)) fail(path, "hreflang set does not include the page itself");
}

// ---- Structured data
const described = new Map();
const LINK_KEYS = ["url", "item", "serviceUrl", "contentUrl", "mainEntityOfPage", "image", "logo"];
for (const { path, doc, graph, route } of pages.values()) {
  const ids = new Set(graph.map((entry) => entry["@id"]));
  const walk = (value, key) => {
    if (Array.isArray(value)) return value.forEach((entry) => walk(entry, key));
    if (typeof value === "string") {
      const reason = LINK_KEYS.includes(key) && value.startsWith(SITE) && brokenAddress(value);
      if (reason) fail(path, `structured data: ${key} ${value} ${reason}`);
      return;
    }
    if (!value || typeof value !== "object") return;
    const keys = Object.keys(value);
    if (keys.length === 1 && keys[0] === "@id") {
      if (!ids.has(value["@id"])) fail(path, `structured data: nothing on the page describes ${value["@id"]}`);
      return;
    }
    if (!value["@type"]) fail(path, `structured data: a node under "${key}" has no @type`);
    keys.forEach((name) => walk(value[name], name));
  };
  graph.forEach((entry) => {
    walk(entry, "@graph");
    // The same thing must be the same type with the same name on every page.
    const facts = `${entry["@type"]} ${entry.name ?? ""}`;
    const id = entry["@id"];
    if (id && described.has(id) && described.get(id) !== facts) fail(path, `structured data: ${id} differs from another page`);
    if (id) described.set(id, facts);
  });

  const text = squash(doc.querySelector("main").textContent);
  for (const faq of graph.filter((entry) => entry["@type"] === "FAQPage")) {
    for (const { name, acceptedAnswer } of faq.mainEntity) {
      if (!text.includes(name) || !text.includes(squash(acceptedAnswer.text))) fail(path, `structured data: FAQ "${name}" is not visible on the page`);
    }
  }
  // TechDrive Zürich is described on the pages whose text mentions it, and only there.
  const show = graph.some((entry) => entry["@type"] === "PodcastSeries");
  if (!LEGAL.includes(path) && show !== text.includes(identity.podcastName)) {
    fail(path, show ? "structured data: TechDrive Zürich is not mentioned in the text" : "mentions TechDrive Zürich without describing it in the structured data");
  }
  const trail = graph.find((entry) => entry["@type"] === "BreadcrumbList")?.itemListElement ?? [];
  if (path !== "/" && trail.at(-1)?.item !== `${SITE}${path}`) fail(path, "structured data: breadcrumb does not end at this page");

  if (route.article) {
    const article = graph.find((entry) => entry["@type"] === "Article");
    const shown = doc.querySelector("main time")?.getAttribute("datetime");
    if (!article?.datePublished || !article.author) fail(path, "structured data: guide has no Article with a date and author");
    const heading = squash(doc.querySelector("h1").textContent).replace(/\.$/, "");
    if (article?.headline !== heading) fail(path, `headline "${article?.headline}" differs from the page heading "${heading}"`);
    if (shown !== article?.dateModified) fail(path, `shows the date ${shown}, but its structured data says ${article?.dateModified}`);
    // The guide says when it was last updated; its content must not have changed after that.
    if (lastmod[path].date > route.article.updated) {
      fail(path, `content changed on ${lastmod[path].date}; set "updated" in src/content/seo.json (now ${route.article.updated})`);
    }
  }
}

// ---- What the page says without JavaScript
for (const page of pages.values()) {
  const { path, html, doc, main } = page;
  if (/[\0\uFFFD]/.test(html)) fail(path, "contains a broken character");
  const styles = [...doc.querySelectorAll('link[rel="stylesheet"]')].map((link) => link.getAttribute("href"));
  if (new Set(styles).size !== styles.length) fail(path, "loads the same stylesheet twice");
  const headings = [...main.querySelectorAll("h1, h2, h3, h4, h5, h6")];
  headings.reduce((previous, heading) => {
    const level = Number(heading.tagName[1]);
    if (level > previous + 1) fail(path, `heading "${squash(heading.textContent)}" skips a level`);
    if (!squash(heading.textContent)) fail(path, "has an empty heading");
    return level;
  }, 0);
  if (headings.filter((heading) => heading.tagName === "H1").length !== 1) fail(path, "does not have exactly one H1");
  page.words = words(main.textContent);
  page.questions = headings.filter((heading) => heading.textContent.trim().endsWith("?")).length;
  page.headings = headings.length;
  page.tables = main.querySelectorAll("table").length;
  if (page.words < 250) fail(path, `only ${page.words} words of static content`);
  if (/\u2014/.test(main.textContent)) fail(path, "contains an em dash");
  for (const image of main.querySelectorAll("img")) if (!image.hasAttribute("alt")) fail(path, `image without alt text: ${image.src}`);

  if (LEGAL.includes(path)) continue;
  for (const table of main.querySelectorAll("table")) if (!table.querySelector("caption")) fail(path, "table without a caption");
  // The opening has to make sense on its own when an answer engine quotes it: who, for whom, what.
  const opening = squash(main.querySelector(".lead")?.textContent ?? "");
  const sentences = opening.replace(/Dr\. /g, "Dr ").split(/[.?!](?:\s|$)/).filter(Boolean).length;
  if (!opening.includes(identity.name)) fail(path, `the opening does not name ${identity.name}`);
  if (sentences < 2 || sentences > 4) fail(path, `the opening has ${sentences} sentence(s), expected 2 to 4`);
}

// ---- Links, anchors and ways to get in touch
for (const { path, doc, main } of pages.values()) {
  for (const link of doc.querySelectorAll("body a[href]")) {
    const href = link.getAttribute("href");
    const label = squash(link.textContent) || link.getAttribute("aria-label") || "";
    if (!label) fail(path, `link to ${href} has no text`);
    if (/^(mailto|tel|javascript|http):/i.test(href)) fail(path, `link to ${href} is not allowed here`);
    const reason = brokenAddress(href, path);
    if (reason) fail(path, `link "${label}" (${href}) ${reason}`);
    const url = new URL(href, `${SITE}${path}`);
    if (url.origin === SITE && main.contains(link) && url.pathname !== path) pages.get(url.pathname)?.inbound.add(path);
  }
  // The home page and the Speaking page show the form themselves, the others link to the one on the home page.
  const target = main.querySelector("#contact form") ? /#contact$/ : /^\/(\?enquiry=\w+)?#contact$/;
  const contact = [...main.querySelectorAll("a[href]")].filter((link) => target.test(link.getAttribute("href")));
  if (!LEGAL.includes(path) && !contact.length) fail(path, "no link to the contact form in the page itself");
}
for (const path of indexed.filter((path) => path !== "/" && !LEGAL.includes(path))) {
  const count = pages.get(path).inbound.size;
  if (count < 2) fail(path, `only ${count} other page(s) link to it in their content`);
}
for (const path of ["/", "/de", "/about", "/advisory", "/speaking", "/resources"]) {
  if (!pages.get(path).main.querySelector(`a[href="${identity.podcastUrl}"]`)) fail(path, "no link to TechDrive Zürich");
}

// ---- Sitemap and content dates
const sitemap = new JSDOM(read(dist, "sitemap.xml"), { contentType: "text/xml" }).window.document;
const today = new Date().toISOString().slice(0, 10);
const entries = [...sitemap.querySelectorAll("url")];
if (entries.length !== indexed.length) fail("sitemap.xml", `lists ${entries.length} pages, expected ${indexed.length}`);
for (const entry of entries) {
  const address = entry.querySelector("loc").textContent;
  const path = new URL(address).pathname;
  const date = entry.querySelector("lastmod")?.textContent;
  if (!indexed.includes(path) || /\.pdf$/.test(path)) fail("sitemap.xml", `${address} should not be listed`);
  if (date !== lastmod[path]?.date) fail("sitemap.xml", `${path} has the date ${date}, the content record says ${lastmod[path]?.date}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today) fail("sitemap.xml", `${path} has the unusable date ${date}`);
  const alternates = [...entry.getElementsByTagName("xhtml:link")].map((link) => `${link.getAttribute("hreflang")} ${link.getAttribute("href")}`);
  const inPage = [...pages.get(path).doc.head.querySelectorAll('link[rel="alternate"][hreflang]')].map((link) => `${link.hreflang} ${link.href}`);
  if (alternates.join() !== inPage.join()) fail("sitemap.xml", `${path} has other language alternates than the page`);
}

// ---- robots.txt
const robots = read(dist, "robots.txt");
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail("robots.txt", "does not name the sitemap");
if (/^Disallow:\s*\S/m.test(robots)) fail("robots.txt", "blocks part of the site");
for (const agent of CRAWLERS) if (!robots.includes(`User-agent: ${agent}\nAllow: /`)) fail("robots.txt", `does not allow ${agent} by name`);

// ---- llms.txt and llms-full.txt
for (const file of ["llms.txt", "llms-full.txt"]) {
  const text = read(dist, file);
  if (!text.startsWith(`# ${identity.name}\n\n> `)) fail(file, "does not start with the name and a summary");
  for (const [, label, href] of text.matchAll(/\[([^\]]+)\]\((https?:[^)]+)\)/g)) {
    const reason = brokenAddress(href);
    if (reason) fail(file, `link "${label}" (${href}) ${reason}`);
  }
  const listed = file === "llms.txt" ? (path) => text.includes(`](${SITE}${path})`) : (path) => text.includes(`\nSource: ${SITE}${path}\n`);
  const expected = indexed.filter((path) => (file === "llms.txt" ? path !== "/" : path !== "/de" && !LEGAL.includes(path)));
  for (const path of expected) if (!listed(path)) fail(file, `does not cover ${path}`);
  if (/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(text)) fail(file, "contains an email address");
  if (read(root, "public", file) !== text) fail(file, "differs from the copy in public/");
}

// ---- Worksheet PDFs
const pdfText = (file) => {
  const data = readFileSync(file);
  const raw = data.toString("latin1");
  const parts = [raw];
  for (const match of raw.matchAll(/stream\r?\n/g)) {
    const start = match.index + match[0].length;
    try {
      parts.push(inflateSync(data.subarray(start, raw.indexOf("endstream", start))).toString("latin1"));
    } catch {
      // Not a compressed stream.
    }
  }
  return parts.join("\n");
};
for (const file of readdirSync(join(dist, "downloads")).filter((name) => name.endsWith(".pdf"))) {
  const path = `/worksheets/${file.replace(/\.pdf$/, "")}`;
  const text = pdfText(join(dist, "downloads", file));
  if (!pages.has(path)) fail(`/downloads/${file}`, `has no page at ${path}`);
  if (/localhost|127\.0\.0\.1/.test(text)) fail(`/downloads/${file}`, "links to a local preview; run scripts/build-worksheet-pdfs.mjs again");
  if (!text.includes(`${SITE}${path}`)) fail(`/downloads/${file}`, `does not link to ${SITE}${path}`);
}
note("The host cannot send a canonical header for /downloads/*.pdf (docs/DELIVERY.md). The PDFs link to their pages instead.");

// ---- Report
const table = [...pages.values()].map(({ path, route, words: count, questions, headings, tables, inbound, graph }) => ({
  page: path,
  title: route.title.length,
  description: route.description.length,
  words: count,
  "question headings": `${questions}/${headings}`,
  tables,
  "linked from": inbound.size,
  changed: lastmod[path].date,
  "structured data": [...new Set(graph.map((entry) => entry["@type"]))].filter((type) => !["WebSite", "Person", "BreadcrumbList"].includes(type)).join(", "),
}));
console.table(Object.fromEntries(table.map(({ page, ...row }) => [page, row])));
notes.forEach((message) => console.log(`[audit:seo] note: ${message}`));
if (problems.length) {
  console.error(`[audit:seo] ${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`[audit:seo] ${pages.size} pages, sitemap, robots.txt, llms files and PDFs OK`);
