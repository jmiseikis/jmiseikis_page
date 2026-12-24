// The <head> tags of each public page, from src/content/seo.json. PageMeta renders them in the browser and
// scripts/prerender-meta.mjs writes the same list into each route's static HTML (through src/entry-server.tsx).
// The static tags carry data-rh="true" so react-helmet-async adopts them on load instead of adding a second copy.
import { structuredData } from "./graph";
import {
  ALTERNATES,
  DEFAULT_ROBOTS,
  LOCALES,
  SITE,
  SITE_NAME,
  hasAlternates,
  pageLanguage,
  pageUrl,
  routeMeta,
  type RoutePath,
} from "./routes";

export const SEO_START = "<!-- seo:start -->";
export const SEO_END = "<!-- seo:end -->";

export type HeadTag = ["meta" | "link", Record<string, string>];

const escapeHtml = (value: string) =>
  value.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] as string);
const escapeAttr = (value: string) => escapeHtml(value).replace(/"/g, "&quot;");
/** JSON inside <script>: stop "</script>" or "<!--" in a string from ending the element early. */
export const scriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/** The social preview image: the og-image edge function, or the static image without a project id. */
export function ogImageUrl(path: RoutePath, projectId?: string): string {
  const { ogTitle, ogSubtitle, ogImage } = routeMeta(path);
  if (!projectId) return `${SITE}/og-image.png`;
  const params = new URLSearchParams({ title: ogTitle, subtitle: ogSubtitle });
  if (ogImage) params.set("image", new URL(ogImage, SITE).href);
  return `https://${projectId}.supabase.co/functions/v1/og-image?${params.toString()}`;
}

/** The tags for one route in a fixed order. The title and the JSON-LD are separate. */
export function routeTags(path: RoutePath, projectId?: string): HeadTag[] {
  const route = routeMeta(path);
  const url = pageUrl(path);
  const language = pageLanguage(path);
  const image = ogImageUrl(path, projectId);
  const imageAlt = `${route.ogTitle} | ${SITE_NAME}`;
  const property = (name: string, content: string): HeadTag => ["meta", { property: name, content }];
  const named = (name: string, content: string): HeadTag => ["meta", { name, content }];

  const type: HeadTag[] = route.article
    ? [
        property("og:type", "article"),
        property("article:published_time", route.article.published),
        property("article:modified_time", route.article.updated),
        property("article:author", pageUrl("/about")),
      ]
    : route.type === "ProfilePage"
      ? [
          property("og:type", "profile"),
          property("profile:first_name", "Justinas"),
          property("profile:last_name", "Mišeikis"),
        ]
      : [property("og:type", "website")];

  return [
    named("description", route.description),
    named("robots", route.robots ?? DEFAULT_ROBOTS),
    ["link", { rel: "canonical", href: url }],
    ...(hasAlternates(path)
      ? Object.entries(ALTERNATES).map(([hreflang, href]): HeadTag => ["link", { rel: "alternate", hreflang, href: pageUrl(href) }])
      : []),
    property("og:site_name", SITE_NAME),
    ...type,
    property("og:locale", LOCALES[language]),
    ...(hasAlternates(path)
      ? Object.entries(LOCALES)
          .filter(([other]) => other !== language)
          .map(([, locale]) => property("og:locale:alternate", locale))
      : []),
    property("og:title", route.title),
    property("og:description", route.description),
    property("og:url", url),
    property("og:image", image),
    property("og:image:width", "1200"),
    property("og:image:height", "630"),
    property("og:image:alt", imageAlt),
    named("twitter:card", "summary_large_image"),
    named("twitter:title", route.title),
    named("twitter:description", route.description),
    named("twitter:image", image),
    named("twitter:image:alt", imageAlt),
  ];
}

interface HeadOptions {
  projectId?: string;
  jsonLd?: boolean;
}

/** The managed block between the seo markers in index.html, for one route. */
export function routeHead(path: RoutePath, { projectId, jsonLd = true }: HeadOptions = {}): string {
  const tags = routeTags(path, projectId).map(([name, attributes]) => {
    const list = Object.entries(attributes).map(([key, value]) => `${key}="${escapeAttr(value)}"`);
    return `<${name} ${list.join(" ")} data-rh="true" />`;
  });
  const lines = [`<title>${escapeHtml(routeMeta(path).title)}</title>`, ...tags];
  if (jsonLd) lines.push(`<script type="application/ld+json" data-rh="true">${scriptJson(structuredData(path))}</script>`);
  return [SEO_START, ...lines, SEO_END].map((line) => `    ${line}`).join("\n");
}

/** Replace the managed block and the page language in index.html for one route. */
export function renderRoute(baseHtml: string, path: RoutePath, options: HeadOptions = {}): string {
  const start = baseHtml.indexOf(SEO_START);
  const end = baseHtml.indexOf(SEO_END);
  if (start === -1 || end < start) throw new Error("index.html is missing the seo:start / seo:end markers");
  const lineStart = baseHtml.lastIndexOf("\n", start) + 1;
  const html = baseHtml.slice(0, lineStart) + routeHead(path, options) + baseHtml.slice(end + SEO_END.length);
  return html.replace(/<html lang="[^"]*">/, `<html lang="${pageLanguage(path)}">`);
}
