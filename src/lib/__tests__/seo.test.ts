import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import seo from "@/content/seo.json";
import lastmod from "@/content/lastmod.json";
import { PAPERS } from "@/content/papers";
import { SERVICES, SIGNATURE_TOPICS } from "@/content/services";
import faqs from "@/content/faqs.json";
import identity from "@/content/identity.json";
import { PAGES } from "@/lib/pages";
import { LINKEDIN_URL, PATENTS_URL, SCHOLAR_URL, TECHDRIVE_URL } from "@/lib/site";
import { structuredData } from "@/lib/seo/graph";
import { renderRoute, routeHead } from "@/lib/seo/head";
import { ROUTE_PATHS, isIndexed, routeMeta, type RoutePath } from "@/lib/seo/routes";

const ROOT = process.cwd();
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");
const indexHtml = read("index.html");
const PATHS = ROUTE_PATHS;
const robotsFor = (path: RoutePath) => routeMeta(path).robots ?? seo.robots;
// Pages kept out of search until release: noindex, and left out of the sitemap.
const INDEXED = PATHS.filter(isIndexed);
const GUIDES = PATHS.filter((p) => routeMeta(p).article);
const PROJECT_ID = "uwdastthzqjbiyrxucci";
const ALTERNATES = ["/", "/de"];
const FAQ_ROUTES = Object.keys(faqs);

type Node = Record<string, unknown> & { "@type"?: string; "@id"?: string };
const graphOf = (path: RoutePath) => structuredData(path)["@graph"] as Node[];
const byType = (graph: Node[], type: string) => graph.filter((n) => n["@type"] === type);

const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
const count = (doc: Document, selector: string) => doc.head.querySelectorAll(selector).length;
const content = (doc: Document, selector: string) => doc.head.querySelector(selector)?.getAttribute("content");

describe("Route list", () => {
  it("covers every routed public page, and only those", () => {
    const routed = [...[...read("src/App.tsx").matchAll(/path="([^"*:]+)"/g)].map((m) => m[1]), ...Object.keys(PAGES)];
    // The redirect alias is not canonicalised on its own.
    expect(routed.filter((p) => p !== "/speaking-examples").sort()).toEqual([...PATHS].sort());
  });

  it("gives every page a unique title and description, with no em dash or email address", () => {
    const titles = PATHS.map((p) => seo.routes[p].title);
    const descriptions = PATHS.map((p) => seo.routes[p].description);
    expect(new Set(titles).size).toBe(PATHS.length);
    expect(new Set(descriptions).size).toBe(PATHS.length);
    for (const text of [...titles, ...descriptions]) {
      expect(text).not.toMatch(/—|@|mailto:/);
    }
    for (const description of descriptions) expect(description.length).toBeLessThanOrEqual(160);
  });

  it("keeps titles and descriptions short enough to show in full, apart from the legal pages", () => {
    for (const path of PATHS.filter((p) => p !== "/privacy" && p !== "/terms")) {
      const { title, description } = routeMeta(path);
      expect(title.length, `${path} title`).toBeGreaterThanOrEqual(50);
      expect(title.length, `${path} title`).toBeLessThanOrEqual(60);
      expect(description.length, `${path} description`).toBeGreaterThanOrEqual(140);
      expect(description.length, `${path} description`).toBeLessThanOrEqual(155);
    }
  });

  it("matches the home block in index.html, so the template and the build agree", () => {
    expect(renderRoute(indexHtml, "/", { projectId: PROJECT_ID, jsonLd: false })).toBe(indexHtml);
    expect(indexHtml).toContain(routeHead("/", { projectId: PROJECT_ID, jsonLd: false }));
  });
});

describe.each(PATHS)("Prerendered head for %s", (path) => {
  const route = routeMeta(path);
  const url = `${seo.site}${path}`;
  const doc = parse(renderRoute(indexHtml, path, { projectId: PROJECT_ID }));

  it("has exactly one of each tag, all describing this page", () => {
    expect(doc.querySelectorAll("title")).toHaveLength(1);
    expect(doc.title).toBe(route.title);
    expect(doc.documentElement.lang).toBe(route.language ?? "en");
    for (const selector of [
      'meta[name="description"]',
      'meta[name="robots"]',
      'link[rel="canonical"]',
      'meta[property="og:title"]',
      'meta[property="og:description"]',
      'meta[property="og:url"]',
      'meta[property="og:image"]',
      'meta[property="og:image:alt"]',
      'meta[property="og:site_name"]',
      'meta[property="og:type"]',
      'meta[property="og:locale"]',
      'meta[name="twitter:card"]',
      'meta[name="twitter:title"]',
      'meta[name="twitter:description"]',
      'meta[name="twitter:image"]',
    ]) {
      expect(count(doc, selector), selector).toBe(1);
    }
    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(url);
    expect(content(doc, 'meta[property="og:url"]')).toBe(url);
    expect(content(doc, 'meta[name="robots"]')).toBe(robotsFor(path));
    if (INDEXED.includes(path)) expect(content(doc, 'meta[name="robots"]')).toMatch(/^index, follow/);
    expect(content(doc, 'meta[name="description"]')).toBe(route.description);
    expect(content(doc, 'meta[property="og:title"]')).toBe(route.title);
    expect(content(doc, 'meta[name="twitter:title"]')).toBe(route.title);
    expect(content(doc, 'meta[property="og:description"]')).toBe(route.description);
    expect(content(doc, 'meta[name="twitter:image"]')).toBe(content(doc, 'meta[property="og:image"]'));
    expect(content(doc, 'meta[property="og:locale"]')).toBe(route.language === "de" ? "de_CH" : "en_GB");
    expect(content(doc, 'meta[property="og:type"]')).toBe(route.article ? "article" : path === "/about" ? "profile" : "website");
    expect(content(doc, 'meta[property="article:modified_time"]')).toBe(route.article?.updated);
  });

  it("has hreflang alternates only on the home page and /de", () => {
    const links = [...doc.head.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [
      l.getAttribute("hreflang"),
      l.getAttribute("href"),
    ]);
    if (ALTERNATES.includes(path)) {
      expect(links).toEqual([
        ["en", "https://jmiseikis.com/"],
        ["de", "https://jmiseikis.com/de"],
        ["de-CH", "https://jmiseikis.com/de"],
        ["x-default", "https://jmiseikis.com/"],
      ]);
    } else {
      expect(links).toEqual([]);
      expect(count(doc, 'meta[property="og:locale:alternate"]')).toBe(0);
    }
  });

  it("has one JSON-LD graph with the shared site, person and practice and this page", () => {
    const scripts = doc.head.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts).toHaveLength(1);
    const data = JSON.parse(scripts[0].textContent ?? "");
    expect(data).toEqual(JSON.parse(JSON.stringify(structuredData(path))));
    const graph = data["@graph"] as Node[];
    expect(byType(graph, "WebSite")).toHaveLength(1);
    expect(byType(graph, "Person")).toHaveLength(1);
    expect(graph.find((n) => n["@id"] === `${seo.site}/#service`)).toMatchObject({
      "@type": "Organization",
      founder: { "@id": `${seo.site}/#person` },
    });
    expect(graph.find((n) => n["@id"] === `${url}#webpage`)).toMatchObject({ "@type": route.type, url, name: route.title });
    expect(byType(graph, "FAQPage")).toHaveLength(FAQ_ROUTES.includes(path) ? 1 : 0);
  });

  it("describes every node it refers to, once", () => {
    const graph = graphOf(path);
    const ids = graph.map((n) => n["@id"]).filter(Boolean);
    expect(new Set(ids).size).toBe(ids.length);
    const references = [...JSON.stringify(graph).matchAll(/\{"@id":"([^"]+)"\}/g)].map((m) => m[1]);
    for (const reference of new Set(references)) expect(ids, reference).toContain(reference);
  });

  it("keeps the structured data to confirmed facts: no email, prices, partners or affiliations", () => {
    const json = doc.head.querySelector('script[type="application/ld+json"]')?.textContent ?? "";
    expect(json).not.toMatch(/@[\w-]+\.[a-z]{2,}|mailto:|"price|priceRange|partner of|"affiliation"|—/i);
    expect(doc.head.innerHTML).not.toMatch(/mailto:|lovable\.app/);
  });
});

describe("Structured data", () => {
  const person = byType(graphOf("/"), "Person")[0];

  it("describes the owner with the confirmed roles and records", () => {
    expect(person).toMatchObject({
      name: "Dr. Justinas Mišeikis",
      jobTitle: ["Strategy and Partnerships Manager at Sony AI", "Founder and Host of TechDrive Zürich"],
      worksFor: { name: "Sony AI", parentOrganization: { name: "Sony" } },
    });
    expect(person.sameAs).toEqual(expect.arrayContaining([LINKEDIN_URL, SCHOLAR_URL, PATENTS_URL, identity.sonyAiProfileUrl]));
    // TechDrive Zürich is a show he hosts, not another profile of the same person.
    expect(person.sameAs).not.toContain(TECHDRIVE_URL);
  });

  it("connects TechDrive Zürich to its founder with the ids TechDrive uses itself, where a page mentions it", () => {
    for (const path of ["/", "/de", "/about", "/advisory", "/speaking", "/ai-agents-strategy"] as RoutePath[]) {
      expect(graphOf(path).find((n) => n["@id"] === "https://zurich.techdrive.tv/#organization"), path).toMatchObject({
        name: "TechDrive Zürich",
        founder: { "@id": person["@id"] },
        sameAs: expect.arrayContaining([TECHDRIVE_URL, "https://www.youtube.com/@TechDrive-Zurich"]),
      });
      expect(byType(graphOf(path), "PodcastSeries")[0], path).toMatchObject({
        "@id": "https://zurich.techdrive.tv/#podcast",
        author: { "@id": person["@id"] },
      });
    }
    expect(byType(graphOf("/publications"), "PodcastSeries")).toHaveLength(0);
  });

  it("lists the four advisory offers as they appear on /advisory, without prices", () => {
    const services = byType(graphOf("/advisory"), "Service");
    expect(services.map((s) => [s.url, s.name, s.description])).toEqual(
      SERVICES.map((s) => [`https://jmiseikis.com/advisory#${s.id}`, s.title, s.description]),
    );
  });

  it("describes each service page as one service with its audience, area and language", () => {
    for (const path of ["/technology-scouting", "/due-diligence", "/ai-agents-strategy", "/speaking"] as RoutePath[]) {
      expect(byType(graphOf(path), "Service"), path).toEqual([
        expect.objectContaining({
          url: `${seo.site}${path}`,
          provider: { "@id": `${seo.site}/#service` },
          serviceType: expect.any(String),
          audience: expect.objectContaining({ audienceType: expect.any(String) }),
          areaServed: expect.arrayContaining([{ "@type": "Country", name: "Switzerland" }]),
          availableChannel: expect.objectContaining({ availableLanguage: expect.objectContaining({ name: "English" }) }),
        }),
      ]);
    }
  });

  it("gives nested pages a breadcrumb trail and guides the review date they show", () => {
    expect(byType(graphOf("/"), "BreadcrumbList")).toHaveLength(0);
    const trail = (path: RoutePath) =>
      (byType(graphOf(path), "BreadcrumbList")[0].itemListElement as { name: string; item: string }[]).map((i) => i.item);
    expect(trail("/due-diligence")).toEqual(["https://jmiseikis.com/", "https://jmiseikis.com/advisory", "https://jmiseikis.com/due-diligence"]);
    expect(trail("/worksheets/market-entry-brief")).toEqual([
      "https://jmiseikis.com/",
      "https://jmiseikis.com/resources",
      "https://jmiseikis.com/worksheets/market-entry-brief",
    ]);
    expect(GUIDES).toEqual(["/ai-agents-strategy", "/swiss-ai-robotics-ecosystem", "/swiss-baltic-market-entry"]);
    for (const path of GUIDES) {
      const { article } = routeMeta(path);
      expect(byType(graphOf(path), "Article")[0]).toMatchObject({
        datePublished: article!.published,
        dateModified: article!.updated,
        author: { "@id": person["@id"] },
      });
      expect(article!.updated >= article!.published, path).toBe(true);
    }
  });

  it("adds page-specific nodes only where they belong", () => {
    expect(byType(graphOf("/swiss-ai-robotics-ecosystem"), "Article")).toHaveLength(1);
    expect(byType(graphOf("/advisory"), "Article")).toHaveLength(0);
    // Past events have no confirmed dates, and Event markup needs them.
    for (const path of PATHS) expect(JSON.stringify(graphOf(path)), path).not.toMatch(/"Event"|performerIn/);

    const talks = byType(graphOf("/speaking"), "Service")[0].hasOfferCatalog as { itemListElement: Node[] };
    expect(talks.itemListElement.map((t) => t.name)).toEqual(SIGNATURE_TOPICS.map((t) => t.title));
    expect(byType(graphOf("/speaking"), "VideoObject")[0]).toMatchObject({ uploadDate: "2026-06-26" });

    const papers = byType(graphOf("/publications"), "ItemList")[0].itemListElement as { item: Node }[];
    expect(papers.map((p) => [p.item["@type"], p.item.name, p.item.url])).toEqual(
      PAPERS.map((p) => ["ScholarlyArticle", p.title, p.url]),
    );
    expect(byType(graphOf("/worksheets/market-entry-brief"), "WebApplication")[0]).toMatchObject({
      applicationCategory: "BusinessApplication",
      isAccessibleForFree: true,
    });
  });
});

describe("Files for crawlers", () => {
  const sitemap = read("public/sitemap.xml");

  it("lists exactly the public pages, with language alternates only for / and /de", () => {
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(INDEXED.map((p) => `${seo.site}${p}`));
    for (const block of sitemap.split("<url>").slice(1)) {
      const loc = block.match(/<loc>([^<]+)<\/loc>/)![1];
      const alternates = (block.match(/xhtml:link/g) ?? []).length;
      expect(alternates, loc).toBe(ALTERNATES.map((p) => `${seo.site}${p}`).includes(loc) ? 4 : 0);
      // The date the page's content last changed, from the record the build keeps.
      const { date } = lastmod[loc.replace(seo.site, "") as RoutePath];
      expect(block, loc).toContain(`<lastmod>${date}</lastmod>`);
    }
  });

  it("welcomes search and AI crawlers and points them at the sitemap", () => {
    const robots = read("public/robots.txt");
    expect(robots).toContain("Sitemap: https://jmiseikis.com/sitemap.xml");
    for (const agent of ["Googlebot", "Bingbot", "OAI-SearchBot", "GPTBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended"]) {
      expect(robots).toContain(`User-agent: ${agent}\nAllow: /`);
    }
    expect(robots).not.toMatch(/^Disallow: ./m);
  });

  it("describes every page once in llms.txt", () => {
    const llms = read("public/llms.txt");
    expect(llms).toMatch(/^# Dr\. Justinas Mišeikis\n\n> /);
    for (const path of PATHS.filter((p) => p !== "/")) {
      expect(llms.split(`](${seo.site}${path}): ${routeMeta(path).description}`), path).toHaveLength(2);
    }
  });
});
