// The pages whose code loads on demand: every page except the home page and the 404. A visitor downloads the code for
// the page they open rather than the whole site, and the privacy contact address ships only with the legal pages.
import { lazyPage, type LazyPage } from "@/components/LazyRoute";
import type { WorksheetSlug } from "@/content/worksheets";
import type { RoutePath } from "@/lib/seo/routes";

const worksheet = (slug: WorksheetSlug) => lazyPage(() => import("@/pages/WorksheetPage"), { slug });

export const PAGES: Record<Exclude<RoutePath, "/">, LazyPage> = {
  "/de": lazyPage(() => import("@/pages/De")),
  "/advisory": lazyPage(() => import("@/pages/AdvisoryPage")),
  "/technology-scouting": lazyPage(() => import("@/pages/TechnologyScoutingPage")),
  "/due-diligence": lazyPage(() => import("@/pages/DueDiligencePage")),
  "/speaking": lazyPage(() => import("@/pages/SpeakingPage")),
  "/ai-agents-strategy": lazyPage(() => import("@/pages/AiAgentsStrategy")),
  "/about": lazyPage(() => import("@/pages/AboutPage")),
  "/publications": lazyPage(() => import("@/pages/PublicationsPage")),
  "/resources": lazyPage(() => import("@/pages/ResourcesPage")),
  "/swiss-ai-robotics-ecosystem": lazyPage(() => import("@/pages/SwissEcosystemGuide")),
  "/swiss-baltic-market-entry": lazyPage(() => import("@/pages/MarketEntryGuide")),
  "/worksheets/technology-scouting-brief": worksheet("technology-scouting-brief"),
  "/worksheets/market-entry-brief": worksheet("market-entry-brief"),
  "/worksheets/ai-workflow-pilot-brief": worksheet("ai-workflow-pilot-brief"),
  "/worksheets/technical-diligence-checklist": worksheet("technical-diligence-checklist"),
  "/privacy": lazyPage(() => import("@/pages/PrivacyPolicy")),
  "/terms": lazyPage(() => import("@/pages/TermsOfUse")),
};

/** Fetches the code of the page at this path, if it is one of the pages above. */
export const preloadPage = async (path: string) => {
  await (PAGES as Record<string, LazyPage | undefined>)[path]?.preload();
};
