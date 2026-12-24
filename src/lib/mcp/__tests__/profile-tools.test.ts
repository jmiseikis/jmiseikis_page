import { describe, expect, it } from "vitest";
import { ENQUIRY_INTENTS } from "@/lib/site";
import { ROUTE_PATHS, SITE } from "@/lib/seo/routes";
import getBio from "../tools/get-bio";
import listServices from "../tools/list-services";

const ctx = {} as Parameters<typeof getBio.handler>[1];
const textOf = async (tool: typeof getBio | typeof listServices) => {
  const { content } = await tool.handler({}, ctx);
  return (content as { text: string }[])[0].text;
};

/** Every address on this site has to be a real page, and every enquiry link a known purpose. */
const checkLinks = (text: string) => {
  for (const [address] of text.matchAll(/https:\/\/jmiseikis\.com[^\s",)]*/g)) {
    const url = new URL(address.replace(/\.$/, ""));
    expect(ROUTE_PATHS, address).toContain(url.pathname);
    const enquiry = url.searchParams.get("enquiry");
    if (enquiry) expect(ENQUIRY_INTENTS).toContain(enquiry);
  }
};

describe("Profile tools for AI assistants", () => {
  it("get_bio gives the confirmed roles, topics and links, without an email address", async () => {
    const text = await textOf(getBio);
    expect(text).toContain("AI and robotics advisor, technology scout and keynote speaker based in Zurich, Switzerland");
    expect(text).toContain("Founder and Host of TechDrive Zürich");
    expect(text).toContain("corporate-startup collaboration");
    expect(text).not.toMatch(/@|\u2014/);
    checkLinks(text);
  });

  it("list_services returns the offers shown on the website, each with an enquiry link", async () => {
    const services = JSON.parse(await textOf(listServices)) as { name: string; url: string; enquiryUrl: string }[];
    expect(services.map((service) => service.url)).toEqual([
      `${SITE}/advisory#market-entry`,
      `${SITE}/advisory#scouting-diligence`,
      `${SITE}/advisory#swiss-presence`,
      `${SITE}/advisory#internal-ai`,
      `${SITE}/speaking`,
    ]);
    for (const service of services) expect(service.enquiryUrl).toMatch(/\?enquiry=\w+#contact$/);
    checkLinks(JSON.stringify(services));
  });
});
