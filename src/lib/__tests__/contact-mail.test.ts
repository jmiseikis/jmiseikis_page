import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { composeMessage } from "@/lib/contact";
import { ENQUIRY_OPTIONS, type EnquiryIntent } from "@/lib/site";

// The whole send-contact-email function, from the request to the mail it hands to Resend. It runs on Deno: its two
// imports from the web are replaced here, and nothing is sent.
type Handler = (request: Request) => Promise<Response>;
const server = vi.hoisted(() => ({ handler: null as unknown }));
vi.mock("https://deno.land/std@0.190.0/http/server.ts", () => ({
  serve: (handler: unknown) => {
    server.handler = handler;
  },
}));
vi.mock("https://deno.land/x/zod@v3.22.4/mod.ts", () => import("zod"));

// Kept out of the site's type check, which knows neither Deno nor imports from the web.
const FUNCTION = "../../../supabase/functions/send-contact-email/index.ts";

interface Mail {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  html: string;
}
let mails: Mail[] = [];
let human = true;

beforeAll(async () => {
  vi.stubGlobal("Deno", { env: { get: (name: string) => `test ${name}` } });
  await import(/* @vite-ignore */ FUNCTION);
});

beforeEach(() => {
  mails = [];
  human = true;
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.startsWith("https://challenges.cloudflare.com/")) return Response.json({ success: human });
    expect(url).toBe("https://api.resend.com/emails");
    mails.push(JSON.parse(String(init.body)));
    return Response.json({ id: "test" });
  });
});

let visitor = 0;
/** Sends an enquiry as the contact form does. Every one comes from another address, because five an hour are the limit. */
const send = async (intent: EnquiryIntent, entries: Record<string, unknown> = {}) => {
  const response = await (server.handler as Handler)(
    new Request("https://example.org/send-contact-email", {
      method: "POST",
      headers: { "x-forwarded-for": `192.0.2.${++visitor}` },
      body: JSON.stringify({
        name: "Test Person",
        email: "person@example.org",
        organization: "Example Ltd",
        message: composeMessage(intent, "This is a test enquiry."),
        captchaToken: "token",
        ...entries,
      }),
    }),
  );
  return response.status;
};

describe("The mail of the contact form", () => {
  const subjects: Record<EnquiryIntent, string> = {
    advisory: "Advisory enquiry: Test Person, Example Ltd",
    scouting: "Scouting enquiry: Test Person, Example Ltd",
    diligence: "Assessment enquiry: Test Person, Example Ltd",
    representation: "Representation enquiry: Test Person, Example Ltd",
    speaking: "Speaking enquiry: Test Person, Example Ltd",
    other: "Other enquiry: Test Person, Example Ltd",
  };

  it.each(ENQUIRY_OPTIONS.map(({ value }) => value))("names the type %s and the sender in the subject", async (intent) => {
    expect(await send(intent)).toBe(200);
    expect(mails.map((mail) => mail.subject)).toEqual([subjects[intent]]);
  });

  it.each([
    ["no organisation", { organization: undefined }, "Speaking enquiry: Test Person"],
    ["an organisation of spaces", { organization: "  " }, "Speaking enquiry: Test Person"],
    ["a line break in the name", { name: "Test\r\nPerson" }, "Speaking enquiry: Test Person, Example Ltd"],
    ["a new type", { message: "Enquiry type: Podcast guest\n\nThis is a test." }, "Podcast guest: Test Person, Example Ltd"],
    ["no type", { message: "This is a test enquiry." }, "Website enquiry: Test Person, Example Ltd"],
  ])("also has a clear subject with %s", async (_, entries, subject) => {
    expect(await send("speaking", entries)).toBe(200);
    expect(mails.map((mail) => mail.subject)).toEqual([subject]);
  });

  it("goes to one recipient, and a reply goes to the visitor", async () => {
    await send("speaking");
    expect(mails).toHaveLength(1);
    expect(mails[0].to).toHaveLength(1);
    expect(mails[0].to).not.toContain("person@example.org");
    expect(mails[0].reply_to).toBe("person@example.org");
    expect(mails[0].html).toContain("Enquiry type: Speaking or workshop<br><br>This is a test enquiry.");
  });

  it("is not sent without a passed spam check", async () => {
    human = false;
    expect(await send("speaking")).toBe(400);
    expect(mails).toEqual([]);
  });
});
