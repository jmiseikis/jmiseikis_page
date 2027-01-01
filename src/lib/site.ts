// Shared site configuration: external records, navigation, footer and contact links.
// Keep external URLs here so every page links to the same records.

import identity from "@/content/identity.json";
import { movedUrl } from "@/lib/moved";

export const LINKEDIN_URL = "https://www.linkedin.com/in/justinasmiseikis/";
export const SCHOLAR_URL = "https://scholar.google.com/citations?user=KeZ1-AwAAAAJ";
export const PATENTS_URL = "https://patents.google.com/?inventor=justinas+miseikis,justinas+mi%C5%A1eikis";
export const SONY_AI_PROFILE_URL = identity.sonyAiProfileUrl;
export const TECHDRIVE_URL = identity.podcastUrl;
export const TECHDRIVE_EPISODES_URL = "https://zurich.techdrive.tv/episodes";
/** Written and edited by the site owner. TechDrive opened them on 1 January 2027. */
export const PLAYBOOKS_URL = "https://techdrive.tv/switzerland/playbooks";
export const TECHDRIVE_CHANNEL_URL = "https://www.youtube.com/@TechDrive-Zurich";
export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@JustinasMiseikis";
export const PREMIUM_SPEAKERS_URL = "https://premium-speakers.com/en/speaker-presenter/justinas-miseikis/";
export const SWISS_HACK_EVENTS_URL = "https://www.hackevents.net/ch";

export const CONTACT_PATH = "/#contact";
/** Addresses people and AI assistants guess for the contact form. They forward to it. */
export const CONTACT_ALIASES = ["/contact", "/contact-us"];

/** Enquiry purposes a link can preselect on the contact form. No personal data goes in the URL. */
export const ENQUIRY_OPTIONS = [
  { value: "advisory", label: "Advisory or strategy" },
  { value: "scouting", label: "Technology scouting, market entry or Swiss partnerships" },
  { value: "diligence", label: "Technical-commercial assessment" },
  { value: "representation", label: "Swiss presence or event representation" },
  { value: "speaking", label: "Speaking or workshop" },
  { value: "other", label: "Other enquiry" },
] as const;
export type EnquiryIntent = (typeof ENQUIRY_OPTIONS)[number]["value"];
export const ENQUIRY_INTENTS: readonly EnquiryIntent[] = ENQUIRY_OPTIONS.map((option) => option.value);
export const isEnquiryIntent = (value: string | null | undefined): value is EnquiryIntent =>
  ENQUIRY_INTENTS.includes(value as EnquiryIntent);

/** Link to the protected contact form on the home page with a suggested purpose. */
export const contactPath = (intent: EnquiryIntent = "advisory") => `/?enquiry=${intent}#contact`;

/** The Speaking page has the form itself, with the speaking purpose selected. */
export const SPEAKING_CONTACT_PATH = "/speaking#contact";

// The header button opens the form with the purpose of the page it was used on.
const HEADER_CTA: Record<string, { label?: string; to: string }> = {
  "/advisory": { to: contactPath("advisory") },
  "/technology-scouting": { to: contactPath("scouting") },
  "/due-diligence": { to: contactPath("diligence") },
  "/ai-agents-strategy": { to: contactPath("advisory") },
  "/swiss-ai-robotics-ecosystem": { to: contactPath("scouting") },
  "/swiss-baltic-market-entry": { to: contactPath("scouting") },
  "/speaking": { label: "Invite me to speak", to: SPEAKING_CONTACT_PATH },
};
export const headerCta = (pathname: string): { label: string; to: string } => {
  const page = HEADER_CTA[pathname.replace(/\/+$/, "")];
  return { label: page?.label ?? "Discuss a project", to: page?.to ?? CONTACT_PATH };
};

export interface NavLinkConfig {
  label: string;
  to: string;
  /** Routes that belong to this section, so child pages highlight their parent. */
  section: string[];
}

export const NAV_LINKS: NavLinkConfig[] = [
  { label: "Advisory", to: "/advisory", section: ["/advisory", "/technology-scouting", "/due-diligence"] },
  { label: "Speaking", to: "/speaking", section: ["/speaking"] },
  {
    label: "Resources",
    to: "/resources",
    section: [
      "/resources",
      "/swiss-ai-robotics-ecosystem",
      "/swiss-baltic-market-entry",
      "/ai-agents-strategy",
      "/worksheets/technology-scouting-brief",
      "/worksheets/market-entry-brief",
      "/worksheets/ai-workflow-pilot-brief",
      "/worksheets/technical-diligence-checklist",
    ],
  },
  { label: "Publications", to: "/publications", section: ["/publications"] },
  { label: "About", to: "/about", section: ["/about"] },
];

export interface FooterLink {
  label: string;
  to: string;
  external?: boolean;
}

export const FOOTER_COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Work together",
    links: [
      { label: "Advisory", to: "/advisory" },
      { label: "Technology scouting", to: "/technology-scouting" },
      { label: "Due diligence", to: "/due-diligence" },
      { label: "Speaking", to: "/speaking" },
      { label: "About", to: "/about" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Resource hub", to: "/resources" },
      { label: "Publications & patents", to: "/publications" },
      { label: "Swiss ecosystem guide", to: "/swiss-ai-robotics-ecosystem" },
      { label: "Market-entry guide", to: "/swiss-baltic-market-entry" },
      { label: "Internal AI & workflows", to: "/ai-agents-strategy" },
    ],
  },
  {
    title: "On TechDrive",
    links: [
      { label: "TechDrive Zürich", to: TECHDRIVE_URL, external: true },
      { label: "Swiss tech events", to: movedUrl("/tech-events"), external: true },
      { label: "Swiss VCs & funds", to: movedUrl("/swiss-vcs"), external: true },
      { label: "GZA robotics", to: movedUrl("/gza-robotics"), external: true },
      { label: "RaaS calculator", to: movedUrl("/raas-calculator"), external: true },
    ],
  },
];
