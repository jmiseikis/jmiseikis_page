// Typed access to src/content/seo.json, the list of public pages with their titles, descriptions and social text.
import seo from "@/content/seo.json";

export type RoutePath = keyof typeof seo.routes;
export type Language = keyof typeof seo.locales;

export interface RouteMeta {
  /** Short page name, used in breadcrumbs and llms.txt. */
  label: string;
  title: string;
  description: string;
  /** Text on the social preview image. */
  ogTitle: string;
  ogSubtitle: string;
  ogImage?: string;
  type: "WebPage" | "ProfilePage" | "CollectionPage";
  language?: Language;
  /** Overrides the site-wide robots value, e.g. for a page kept out of search until release. */
  robots?: string;
  /** Guides only. `updated` is the date shown on the page; change it when the content changes. */
  article?: { published: string; updated: string; about: string[] };
}

export const SITE = seo.site;
export const SITE_NAME = seo.siteName;
export const DEFAULT_ROBOTS = seo.robots;
export const LOCALES: Record<Language, string> = seo.locales;
export const ROUTE_PATHS = Object.keys(seo.routes) as RoutePath[];

/** hreflang alternates exist only for the English home page and the German page. */
export const ALTERNATES: Record<string, string> = seo.alternates;
export const hasAlternates = (path: string) => Object.values(ALTERNATES).includes(path);

export const routeMeta = (path: RoutePath): RouteMeta => {
  const route = (seo.routes as Record<string, RouteMeta | undefined>)[path];
  if (!route) throw new Error(`No SEO entry for ${path}`);
  return route;
};
export const pageUrl = (path: string) => `${SITE}${path}`;
export const pageLanguage = (path: RoutePath): Language => routeMeta(path).language ?? "en";
export const isIndexed = (path: RoutePath) => !/noindex/.test(routeMeta(path).robots ?? DEFAULT_ROBOTS);
