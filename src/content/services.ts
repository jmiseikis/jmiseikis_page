import type { EnquiryIntent } from "@/lib/site";

// The offers, formats and speaking topics. The pages, the structured data (src/lib/seo/graph.ts), llms.txt and the
// MCP tool all read these lists, so a change here changes them everywhere.

export interface Service {
  id: string;
  number: string;
  title: string;
  /** The plain name people search for, used in the structured data. */
  serviceType: string;
  audience: string;
  description: string;
  typicalOutput: string;
  outputs: string[];
  cta: { label: string; intent: EnquiryIntent };
  /** Pages that explain the service in more depth. */
  pages: { label: string; href: string }[];
}

/** Advisory offers. The first three appear on the homepage; all four on /advisory. */
export const SERVICES: Service[] = [
  {
    id: "market-entry",
    number: "01",
    title: "Market entry & Swiss partnerships",
    serviceType: "Market entry advisory",
    audience: "For technology companies and selected startups",
    description:
      "Assess target markets, sharpen your positioning and identify relevant Swiss partners. Support Swiss startups in shaping their next international market test.",
    typicalOutput: "A market-entry brief and prioritised partner shortlist.",
    outputs: [
      "Target-market assessment, positioning and partner shortlist",
      "Customer discovery questions and go-to-market assumptions",
      "A pilot, partnership or market-validation action plan",
    ],
    cta: { label: "Discuss market entry", intent: "scouting" },
    pages: [{ label: "Market-entry guide", href: "/swiss-baltic-market-entry" }],
  },
  {
    id: "scouting-diligence",
    number: "02",
    title: "Startup scouting & technical diligence",
    serviceType: "Technology scouting and technical due diligence",
    audience: "For investors, acquirers and corporate strategy teams",
    description:
      "Help VCs and corporate investors find Swiss AI and robotics opportunities, assess technical substance and test the evidence from early stage through scale-up.",
    typicalOutput: "An assessed shortlist or technical diligence brief.",
    outputs: [
      "Thesis-led scouting of Swiss early-stage and scale-up companies",
      "Technical evidence review, management questions and validation priorities",
      "A concise decision brief with recommended next steps",
    ],
    cta: { label: "Discuss a scouting brief", intent: "scouting" },
    pages: [
      { label: "Technology scouting", href: "/technology-scouting" },
      { label: "Due diligence", href: "/due-diligence" },
    ],
  },
  {
    id: "swiss-presence",
    number: "03",
    title: "Swiss presence & strategic support",
    serviceType: "Company representation and strategic support in Switzerland",
    audience: "For international scaleups and established companies",
    description:
      "Add a local technical and commercial perspective to your Swiss activities, from partnership development to conference representation.",
    typicalOutput: "A scoped programme of research, meetings or event activity.",
    outputs: [
      "A scoped programme of research, meetings or event activity",
      "Agreed company representation and technical messaging",
      "A structured activity summary and follow-up plan",
    ],
    cta: { label: "Discuss your Swiss priorities", intent: "representation" },
    pages: [{ label: "Swiss ecosystem guide", href: "/swiss-ai-robotics-ecosystem" }],
  },
  {
    id: "internal-ai",
    number: "04",
    title: "AI for internal data & workflows",
    serviceType: "Enterprise AI workflow advisory",
    audience: "For operations, product and technology leaders",
    description:
      "Identify useful internal AI applications, map the company data and processes they rely on, and define a pilot with measurable criteria.",
    typicalOutput: "A workflow and data readiness assessment with a pilot brief.",
    outputs: [
      "Workflow and data readiness assessment",
      "System access, ownership and human approval design",
      "A pilot brief for your team or implementation partner",
    ],
    cta: { label: "Discuss your workflow", intent: "advisory" },
    pages: [{ label: "Explore concrete workflows", href: "/ai-agents-strategy" }],
  },
];

/** Services with a page of their own, described in that page's structured data. */
export const SERVICE_PAGES: Record<string, { name: string; serviceType: string; audience: string }> = {
  "/technology-scouting": {
    name: "AI & robotics technology scouting",
    serviceType: "Technology scouting",
    audience: "Corporate innovation teams, technology companies and investors",
  },
  "/due-diligence": {
    name: "AI & robotics technical due diligence",
    serviceType: "Technical due diligence",
    audience: "Venture investors, acquirers and corporate strategy teams",
  },
  "/ai-agents-strategy": {
    name: "AI for internal data & workflows",
    serviceType: "Enterprise AI workflow advisory",
    audience: "Operations, product and technology leaders",
  },
  "/speaking": {
    name: "Keynotes, panels and executive workshops on physical AI and robotics",
    serviceType: "Keynote speaking",
    audience: "Conference organisers, corporate event teams and leadership teams",
  },
};

/** Engagement formats compared on /advisory. */
export const ENGAGEMENT_FORMATS = [
  {
    title: "Focused project",
    fits: "You have one decision to make: a technology to assess, a market to test or a shortlist to build.",
    agreed: "Outputs, timing and a fixed scope.",
  },
  {
    title: "Recurring strategic support",
    fits: "Scouting, partnership or advisory work continues over several months.",
    agreed: "A monthly allocation and priorities.",
  },
  {
    title: "Event representation",
    fits: "Your company needs a technical and commercial presence at a Swiss event.",
    agreed: "Preparation, attendance or representation, technical messaging and structured follow-up.",
  },
  {
    title: "Keynote or executive workshop",
    fits: "An audience or leadership team needs a grounded view of physical AI, robotics or innovation.",
    agreed: "Topic, format, date and preparation.",
    href: "/speaking",
  },
];

/** Three signature themes that group the original speaking catalogue. The ids are anchors on /speaking. */
export const SIGNATURE_TOPICS = [
  {
    id: "physical-ai",
    title: "Physical AI: from demonstration to deployment",
    audience: "Technology leaders, industrial teams and investors",
    description:
      "Physical AI is AI that senses and acts in the real world, through robots, vehicles and machines. In this talk, Dr. Justinas Mišeikis explains what has to happen between an impressive demonstration and a system that runs every day.",
    points: [
      "Distinguish technical demonstrations from deployment readiness",
      "Identify integration, reliability and operational questions",
      "Evaluate a realistic path from pilot to use",
    ],
  },
  {
    id: "corporate-startup-collaboration",
    title: "Corporate-startup collaboration that moves forward",
    audience: "Innovation teams, founders and partnership leaders",
    description:
      "A pilot can stall when the company and the startup expect different things. In this talk, Dr. Justinas Mišeikis shows how to align technical ambition, business priorities and the practical work of a partnership.",
    points: [
      "Define a useful pilot and a shared decision process",
      "Recognise mismatched incentives and expectations",
      "Plan the transition from exploration to implementation",
    ],
  },
  {
    id: "evaluating-technology",
    title: "Evaluating AI and robotics beyond the pitch",
    audience: "Investors, executives and corporate strategy teams",
    description:
      "A good pitch does not show whether a system will work at your site. In this talk, Dr. Justinas Mišeikis sets out the technical and commercial questions that make an AI or robotics opportunity easier to assess.",
    points: [
      "Separate capability claims from supporting evidence",
      "Connect technical risks with commercial assumptions",
      "Ask better questions before committing resources",
    ],
  },
];

/** The wider catalogue: the remaining five of the eight original topic areas. */
export const WIDER_TOPICS = [
  { title: "AI commercialisation & ethics", description: "From research to market, including the ethical considerations that shape adoption." },
  { title: "Scaling AI from pilots to business impact", description: "Moving beyond proofs of concept into practical use across an organisation." },
  { title: "Strategic AI for sustainable value creation", description: "Connecting business goals, governance and long-term value." },
  { title: "Bringing research to commercialisation", description: "Connecting research ambition with product direction and commercial realities." },
  { title: "The future of human-robot interaction", description: "Robots as collaborative partners in healthcare, manufacturing and other environments." },
];

/** Speaking formats compared on /speaking. */
export const SPEAKING_FORMATS = [
  {
    title: "Keynote",
    fits: "Conferences and corporate events that need one clear perspective.",
    gives: "A focused talk shaped around your audience and event brief.",
  },
  {
    title: "Panel or moderation",
    fits: "Discussions that cross research, business and investment.",
    gives: "Technical fluency and a clear discussion between the participants.",
  },
  {
    title: "Executive workshop",
    fits: "Leadership and innovation teams working on a real decision.",
    gives: "An interactive session built around your organisation's questions.",
  },
];

/** Owner-confirmed past engagements. Davos is kept distinct from an official WEF speaking role. */
export const PAST_ENGAGEMENTS = [
  "Wisdom House @ Davos 2026 - independently organised during WEF week",
  "CAIRO Forum, Zürich",
  "GITEX AI Europe Berlin",
  "GenAI Zürich",
  "LOGIN Conference, Lithuania",
  "Innovation Roundtable",
  "ETH Zürich & ETH Entrepreneurship Club",
  "Sony AI Conference",
  "VentureLab Engineering Ecosystem Event",
];
