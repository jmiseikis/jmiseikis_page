// The JSON-LD of each public page: one @graph per page, linked through stable @id values, so search and AI engines
// read the person, the practice, the site, TechDrive Zürich and the page itself as one connected set of facts.
// Confirmed facts only: no email address, no fees or prices, no partner or affiliation claims. Every @id a page
// refers to is described on that same page (the tests and `npm run audit:seo` check it).
import faqs from "@/content/faqs.json";
import identity from "@/content/identity.json";
import { FEATURED_TALK } from "@/content/media";
import { PAPERS, type Paper } from "@/content/papers";
import { SERVICES, SERVICE_PAGES, SIGNATURE_TOPICS } from "@/content/services";
import { GERMAN_SERVICES } from "@/content/services.de";
import { MOVED_PAGES } from "@/lib/moved";
import {
  LINKEDIN_URL,
  PATENTS_URL,
  PLAYBOOKS_URL,
  PREMIUM_SPEAKERS_URL,
  SCHOLAR_URL,
  SONY_AI_PROFILE_URL,
  SPEAKING_CONTACT_PATH,
  TECHDRIVE_CHANNEL_URL,
  TECHDRIVE_URL,
  YOUTUBE_CHANNEL_URL,
  contactPath,
  type EnquiryIntent,
} from "@/lib/site";
import { ROUTE_PATHS, SITE, SITE_NAME, pageLanguage, pageUrl, routeMeta, type RoutePath } from "./routes";

type Value = string | number | boolean | Value[] | { [key: string]: Value | undefined };
export type GraphNode = { "@type": string; "@id"?: string } & { [key: string]: Value | undefined };
type Ref = { "@id": string };

/** Identifiers shared by every page. TechDrive's own pages use the same two for the show and its organisation. */
export const IDS = {
  website: `${SITE}/#website`,
  person: `${SITE}/#person`,
  service: `${SITE}/#service`,
  techdrive: "https://zurich.techdrive.tv/#organization",
  podcast: "https://zurich.techdrive.tv/#podcast",
} as const;

export const PORTRAIT = { path: "/dr-justinas-miseikis.jpg", width: 1200, height: 1200 } as const;

const ref = (id: string): Ref => ({ "@id": id });
const english = () => ({ "@type": "Language", name: "English", alternateName: "en" });
const zurich = () => ({ "@type": "PostalAddress", addressLocality: "Zurich", addressRegion: "Zurich", addressCountry: "CH" });
const areaServed = (): Value => [{ "@type": "Country", name: "Switzerland" }, "DACH region", "International"];

const website = (): GraphNode => ({
  "@type": "WebSite",
  "@id": IDS.website,
  url: `${SITE}/`,
  name: SITE_NAME,
  alternateName: "jmiseikis.com",
  description: `Website of ${identity.name}, ${identity.summary}.`,
  inLanguage: ["en", "de"],
  about: ref(IDS.person),
  publisher: ref(IDS.person),
});

const person = (): GraphNode => ({
  "@type": "Person",
  "@id": IDS.person,
  name: identity.name,
  honorificPrefix: "Dr.",
  givenName: "Justinas",
  familyName: "Mišeikis",
  alternateName: identity.alternateNames,
  url: `${SITE}/`,
  mainEntityOfPage: pageUrl("/about"),
  description: `${identity.summary}. ${identity.fullRole} and ${identity.podcastRole}.`,
  image: { "@type": "ImageObject", url: `${SITE}${PORTRAIT.path}`, caption: identity.name },
  jobTitle: [identity.fullRole, identity.podcastRole],
  hasOccupation: ["AI and robotics advisor", "Technology scout", "Keynote speaker"].map((name) => ({
    "@type": "Occupation",
    name,
    occupationLocation: { "@type": "City", name: identity.city },
  })),
  worksFor: {
    "@type": "Organization",
    name: identity.company,
    url: identity.companyUrl,
    parentOrganization: { "@type": "Organization", name: identity.parentCompany, url: identity.parentCompanyUrl },
  },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "University of Oslo", url: "https://www.uio.no" },
    { "@type": "CollegeOrUniversity", name: "Quantic School of Business and Technology" },
  ],
  hasCredential: ["PhD in Robotics and Computer Vision", "Executive MBA"].map((name) => ({
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "degree",
    name,
  })),
  knowsAbout: [
    "Physical AI",
    "Robotics",
    "Artificial intelligence",
    "Computer vision",
    "Human-robot interaction",
    "Technology scouting",
    "Technical due diligence",
    "Corporate-startup collaboration",
    "Corporate innovation",
    "Swiss market entry",
    "Swiss AI and robotics ecosystem",
    "Swiss deep tech",
    "Enterprise AI workflows",
    "Robotics-as-a-service (RaaS) economics",
    "Research commercialisation",
    "AI ethics",
  ],
  address: zurich(),
  nationality: { "@type": "Country", name: "Lithuania" },
  sameAs: [LINKEDIN_URL, SCHOLAR_URL, PATENTS_URL, YOUTUBE_CHANNEL_URL, PREMIUM_SPEAKERS_URL, SONY_AI_PROFILE_URL],
});

/** The advisory and speaking practice that provides every service on the site. */
const practice = (): GraphNode => ({
  "@type": "Organization",
  "@id": IDS.service,
  name: "Dr. Justinas Mišeikis, AI & robotics advisory and speaking",
  url: pageUrl("/advisory"),
  description:
    "Advisory, technology scouting, technical due diligence, internal AI workflow strategy and keynote speaking in AI and robotics, delivered in English from Zurich.",
  founder: ref(IDS.person),
  logo: `${SITE}/icon-512.png`,
  address: zurich(),
  areaServed: areaServed(),
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "Advisory and speaking enquiries",
    url: `${SITE}/#contact`,
    availableLanguage: english(),
  },
});

/** TechDrive Zürich, on the pages that present it. The ids and addresses are the ones TechDrive publishes itself. */
const techdrive = (): GraphNode[] => [
  {
    "@type": "Organization",
    "@id": IDS.techdrive,
    name: identity.podcastName,
    alternateName: "TechDrive Zurich",
    url: "https://zurich.techdrive.tv/",
    founder: ref(IDS.person),
    sameAs: [TECHDRIVE_URL, TECHDRIVE_CHANNEL_URL],
  },
  {
    "@type": "PodcastSeries",
    "@id": IDS.podcast,
    name: identity.podcastName,
    alternateName: "TechDrive Zurich",
    url: "https://zurich.techdrive.tv/",
    description:
      "Interview and podcast series founded and hosted by Dr. Justinas Mišeikis, with founders, researchers, investors and operators in Swiss AI, robotics and deep tech.",
    inLanguage: "en",
    author: ref(IDS.person),
    publisher: ref(IDS.techdrive),
    about: ["Physical AI", "Robotics", "Artificial intelligence", "Swiss deep tech", "Swiss startups"],
  },
];

/** The Swiss Founder Playbooks. TechDrive describes them under the same id and name. */
const playbooks = (): GraphNode => ({
  "@type": "BookSeries",
  "@id": `${PLAYBOOKS_URL}#series`,
  name: "Founder Playbooks Switzerland",
  alternateName: "Swiss Founder Playbooks",
  url: PLAYBOOKS_URL,
  description: "Eight practical guides to starting, funding, hiring and growing a company in Switzerland.",
  inLanguage: "en",
  isAccessibleForFree: true,
  author: ref(IDS.person),
  publisher: { "@type": "Organization", name: "TechDrive", url: "https://techdrive.tv/" },
});

interface Offer {
  id: string;
  name: string;
  serviceType: string;
  description: string;
  audience?: string;
  intent: EnquiryIntent;
}

const service = (path: RoutePath, offer: Offer, extra: Partial<GraphNode> = {}): GraphNode => ({
  "@type": "Service",
  "@id": `${pageUrl(path)}#${offer.id}`,
  url: `${pageUrl(path)}#${offer.id}`,
  name: offer.name,
  serviceType: offer.serviceType,
  description: offer.description,
  provider: ref(IDS.service),
  areaServed: areaServed(),
  ...(offer.audience && { audience: { "@type": "BusinessAudience", audienceType: offer.audience } }),
  availableChannel: {
    "@type": "ServiceChannel",
    serviceUrl: `${SITE}${path === "/speaking" ? SPEAKING_CONTACT_PATH : contactPath(offer.intent)}`,
    availableLanguage: english(),
  },
  ...extra,
});

/** The one service a dedicated page describes. */
const pageService = (path: RoutePath, intent: EnquiryIntent, extra: Partial<GraphNode> = {}) =>
  service(
    path,
    { id: "service", ...SERVICE_PAGES[path], description: routeMeta(path).description, intent },
    { url: pageUrl(path), ...extra },
  );

const itemList = (path: RoutePath, name: string, items: Value[]): GraphNode => ({
  "@type": "ItemList",
  "@id": `${pageUrl(path)}#list`,
  name,
  numberOfItems: items.length,
  itemListElement: items,
});

const paper = ({ title, year, type, venue, summary, url }: Paper): GraphNode => {
  const arxiv = venue.match(/^arXiv:(\S+)$/)?.[1];
  return {
    "@type": "ScholarlyArticle",
    name: title,
    headline: title,
    datePublished: year,
    author: ref(IDS.person),
    abstract: summary,
    url,
    ...(arxiv
      ? { identifier: { "@type": "PropertyValue", propertyID: "arXiv", value: arxiv } }
      : { isPartOf: { "@type": type === "Journal article" ? "Periodical" : "CreativeWork", name: venue } }),
  };
};

/** The stage recording at the top of /speaking. */
const featuredTalk = (): GraphNode => ({
  "@type": "VideoObject",
  "@id": `${pageUrl("/speaking")}#featured-talk`,
  name: FEATURED_TALK.title,
  description: `Recorded talk by ${identity.name} about physical AI in companies.`,
  url: FEATURED_TALK.url,
  embedUrl: `https://www.youtube.com/embed/${FEATURED_TALK.id}`,
  thumbnailUrl: FEATURED_TALK.thumbnail,
  uploadDate: FEATURED_TALK.publishedAt,
  inLanguage: "en",
  creator: ref(IDS.person),
});

const worksheetApp = (path: RoutePath): GraphNode => {
  const { label, description } = routeMeta(path);
  return {
    "@type": "WebApplication",
    "@id": `${pageUrl(path)}#app`,
    name: label,
    url: pageUrl(path),
    description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    browserRequirements: "Needs JavaScript to fill in. Answers are saved in this browser only; nothing is sent to the website.",
    isAccessibleForFree: true,
    inLanguage: "en",
    creator: ref(IDS.person),
    encoding: {
      "@type": "MediaObject",
      name: `${label}, blank PDF`,
      contentUrl: `${SITE}/downloads/${path.split("/").pop()}.pdf`,
      encodingFormat: "application/pdf",
    },
  };
};

const resourceList = (path: RoutePath) =>
  itemList(
    path,
    "Swiss AI and robotics guides, templates and directories",
    [
      { name: "Swiss Founder Playbooks", url: PLAYBOOKS_URL },
      ...ROUTE_PATHS.filter((p) => routeMeta(p).article || p.startsWith("/worksheets/")).map((p) => ({
        name: routeMeta(p).label,
        url: pageUrl(p),
      })),
      ...MOVED_PAGES.map((page) => ({ name: page.title, url: page.to })),
    ].map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
  );

/** What a page is mainly about, and the nodes that only belong on that page. The first node is its main entity. */
const mainNodes = (path: RoutePath): GraphNode[] => {
  if (path.startsWith("/worksheets/")) return [worksheetApp(path)];
  switch (path) {
    case "/advisory":
      return SERVICES.map((offer) =>
        service(path, { ...offer, name: offer.title, audience: offer.audience.replace(/^For /, ""), intent: offer.cta.intent }),
      );
    case "/de":
      return GERMAN_SERVICES.map((offer) =>
        service(path, { ...offer, name: offer.title, description: offer.text, intent: "advisory" }),
      );
    case "/technology-scouting":
      return [pageService(path, "scouting")];
    case "/due-diligence":
      return [pageService(path, "diligence")];
    case "/ai-agents-strategy":
      return [pageService(path, "advisory")];
    case "/speaking":
      return [
        pageService(path, "speaking", {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Signature talks",
            itemListElement: SIGNATURE_TOPICS.map((topic) => ({
              "@type": "Service",
              name: topic.title,
              description: topic.description,
              url: `${pageUrl(path)}#${topic.id}`,
            })),
          },
        }),
        featuredTalk(),
      ];
    case "/publications":
      return [itemList(path, "Selected papers", PAPERS.map((item, index) => ({ "@type": "ListItem", position: index + 1, item: paper(item) })))];
    case "/resources":
      return [resourceList(path)];
    default:
      return [];
  }
};

const article = (path: RoutePath): GraphNode[] => {
  const { article: guide, ogTitle, description } = routeMeta(path);
  if (!guide) return [];
  return [
    {
      "@type": "Article",
      "@id": `${pageUrl(path)}#article`,
      headline: ogTitle,
      description,
      url: pageUrl(path),
      image: `${SITE}/og-image.png`,
      inLanguage: pageLanguage(path),
      datePublished: guide.published,
      dateModified: guide.updated,
      about: guide.about,
      author: ref(IDS.person),
      publisher: ref(IDS.person),
      mainEntityOfPage: ref(`${pageUrl(path)}#webpage`),
    },
  ];
};

/** Where each page sits, for its breadcrumb trail. Pages not listed sit directly under the home page. */
const parentOf = (path: string): string => {
  if (path === "/technology-scouting" || path === "/due-diligence") return "/advisory";
  if (path.startsWith("/worksheets/") || routeMeta(path as RoutePath).article) return "/resources";
  return "/";
};

const breadcrumbs = (path: RoutePath): GraphNode => {
  const trail: string[] = [];
  for (let current: string = path; current !== "/"; current = parentOf(current)) trail.unshift(current);
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl(path)}#breadcrumb`,
    itemListElement: ["/", ...trail].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: routeMeta(item as RoutePath).label,
      item: pageUrl(item),
    })),
  };
};

/** Only for questions and answers that are visible on the page (src/content/faqs.json). */
const faqPage = (path: RoutePath): GraphNode[] => {
  const items = (faqs as Record<string, { question: string; answer: string }[] | undefined>)[path];
  if (!items?.length) return [];
  return [
    {
      "@type": "FAQPage",
      "@id": `${pageUrl(path)}#faq`,
      isPartOf: ref(`${pageUrl(path)}#webpage`),
      mainEntity: items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ];
};

const ABOUT_PERSON: string[] = ["/", "/de", "/about"];
const SHOWS_TECHDRIVE: string[] = [
  "/",
  "/de",
  "/about",
  "/advisory",
  "/technology-scouting",
  "/due-diligence",
  "/speaking",
  "/resources",
  "/ai-agents-strategy",
  "/swiss-ai-robotics-ecosystem",
  "/swiss-baltic-market-entry",
];

/** The JSON-LD object for one page. */
export function structuredData(path: RoutePath): { "@context": string; "@graph": GraphNode[] } {
  const route = routeMeta(path);
  const url = pageUrl(path);
  const main = mainNodes(path);
  const guide = article(path);
  const mainId = ABOUT_PERSON.includes(path) ? IDS.person : (guide[0] ?? main[0])?.["@id"];
  const page: GraphNode = {
    "@type": route.type,
    "@id": `${url}#webpage`,
    url,
    name: route.title,
    description: route.description,
    inLanguage: pageLanguage(path),
    isPartOf: ref(IDS.website),
    author: ref(IDS.person),
    ...(mainId && { mainEntity: ref(mainId) }),
    ...(path !== "/" && { breadcrumb: ref(`${url}#breadcrumb`) }),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      website(),
      person(),
      practice(),
      page,
      ...(path === "/" ? [] : [breadcrumbs(path)]),
      ...guide,
      ...main,
      ...faqPage(path),
      ...(SHOWS_TECHDRIVE.includes(path) ? techdrive() : []),
      ...(["/about", "/resources"].includes(path) ? [playbooks()] : []),
    ],
  };
}
