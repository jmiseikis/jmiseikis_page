import { defineTool } from "@lovable.dev/mcp-js";
import { SERVICES, SERVICE_PAGES, SIGNATURE_TOPICS, SPEAKING_FORMATS } from "../../../content/services";

const SITE = "https://jmiseikis.com";
const enquiryUrl = (intent: string) => `${SITE}/?enquiry=${intent}#contact`;

const services = [
  ...SERVICES.map((service) => ({
    name: service.title,
    audience: service.audience.replace(/^For /, ""),
    summary: service.description,
    typicalOutput: service.typicalOutput,
    url: `${SITE}/advisory#${service.id}`,
    relatedPages: service.pages.map((page) => `${SITE}${page.href}`),
    enquiryUrl: enquiryUrl(service.cta.intent),
  })),
  {
    name: SERVICE_PAGES["/speaking"].name,
    audience: SERVICE_PAGES["/speaking"].audience,
    summary: `Signature talks: ${SIGNATURE_TOPICS.map((topic) => topic.title).join("; ")}. Delivered in English.`,
    formats: SPEAKING_FORMATS.map((format) => format.title),
    url: `${SITE}/speaking`,
    relatedPages: [`${SITE}/speaking#organisers`],
    enquiryUrl: enquiryUrl("speaking"),
  },
];

export default defineTool({
  name: "list_services",
  title: "List services",
  description:
    "List what Dr. Justinas Mišeikis offers companies, investors and event organisers (Swiss market entry, technology scouting, technical due diligence, internal AI workflows, keynotes and workshops), with audience, typical output, page and enquiry link.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => ({ content: [{ type: "text", text: JSON.stringify(services, null, 2) }] }),
});
