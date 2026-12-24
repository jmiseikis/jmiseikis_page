import { defineTool } from "@lovable.dev/mcp-js";
import identity from "../../../content/identity.json";

export default defineTool({
  name: "get_bio",
  title: "Get bio",
  description: "Return a concise bio, speaking topics and contact links for Dr. Justinas Mišeikis.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => ({
    content: [
      {
        type: "text",
        text: [
          `${identity.name}: ${identity.summary}.`,
          `${identity.fullRole}, and ${identity.podcastRole} (${identity.podcastUrl}), an interview and podcast series on Swiss AI, robotics and deep tech.`,
          `PhD in robotics and computer vision (University of Oslo) and Executive MBA. ${identity.papers} peer-reviewed papers, ${identity.citations} citations and ${identity.patents} patents.`,
          "Advises companies and investors on technology and startup scouting, technical due diligence, Swiss market entry and partnerships, and AI for internal data and workflows.",
          "Speaks on physical AI and robotics, corporate-startup collaboration, and evaluating AI and robotics: keynotes, panels, moderation and executive workshops, delivered in English.",
          "Advisory: https://jmiseikis.com/advisory",
          "Technology scouting: https://jmiseikis.com/technology-scouting",
          "Speaking topics, recordings and speaker kit: https://jmiseikis.com/speaking",
          "LinkedIn: https://www.linkedin.com/in/justinasmiseikis/",
          "Contact form: https://jmiseikis.com/#contact. Fees on request.",
        ].join("\n"),
      },
    ],
  }),
});
