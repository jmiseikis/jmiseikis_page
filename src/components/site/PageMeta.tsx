import { createElement } from "react";
import { Helmet } from "react-helmet-async";
import { structuredData } from "@/lib/seo/graph";
import { routeTags, scriptJson } from "@/lib/seo/head";
import { pageLanguage, routeMeta, type RoutePath } from "@/lib/seo/routes";

export type { RoutePath };

const CANONICAL_HOSTS = new Set(["jmiseikis.com", "www.jmiseikis.com", "localhost", "127.0.0.1"]);

/**
 * Title, description, robots, canonical, Open Graph, Twitter, language tags and JSON-LD for a public page. The build
 * writes the same tags into each route's static HTML; react-helmet-async adopts those on load and replaces them on
 * navigation, so every tag appears once.
 */
const PageMeta = ({ path }: { path: RoutePath }) => {
  // Preview copies on other hosts stay out of search.
  const isPreview = typeof window !== "undefined" && !CANONICAL_HOSTS.has(window.location.hostname);
  return (
    <Helmet>
      <html lang={pageLanguage(path)} />
      <title>{routeMeta(path).title}</title>
      {routeTags(path, import.meta.env.VITE_SUPABASE_PROJECT_ID).map(([tag, { hreflang, ...attributes }], index) =>
        createElement(tag, {
          key: index,
          ...attributes,
          ...(hreflang && { hrefLang: hreflang }),
          ...(isPreview && attributes.name === "robots" && { content: "noindex, nofollow" }),
        }),
      )}
      {/* The same graph the prerendered HTML carries, so client navigation never keeps the previous page's. */}
      <script type="application/ld+json">{scriptJson(structuredData(path))}</script>
    </Helmet>
  );
};

export default PageMeta;
