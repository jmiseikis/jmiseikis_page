import { defineTool } from "@lovable.dev/mcp-js";
import identity from "../../../content/identity.json";

export default defineTool({
  name: "get_bio",
  title: "Get bio",
  description: "Return a concise bio and contact links for Dr. Justinas Mišeikis.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => ({
    content: [
      {
        type: "text",
        text: [
          `${identity.name} - AI strategy advisor, keynote speaker and researcher (PhD in Robotics and Computer Vision, Executive MBA).`,
          `${identity.fullRole}, and ${identity.podcastRole} (${identity.podcastUrl}). Based in ${identity.city}, ${identity.country}.`,
          `Research record: ${identity.papers} peer-reviewed papers, ${identity.citations} citations and ${identity.patents} patents.`,
          "Services: Advisory, Speaking, Technical Due Diligence. Fees on request.",
          "Website: https://jmiseikis.com",
          "Speaker kit: https://jmiseikis.com/speaking#organisers",
          "LinkedIn: https://www.linkedin.com/in/justinasmiseikis",
          "Contact via the website contact form.",
        ].join("\n"),
      },
    ],
  }),
});