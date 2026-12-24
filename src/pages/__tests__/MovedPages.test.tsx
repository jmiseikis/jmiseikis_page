import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { SiteApplication } from "@/App";
import { MOVED_PAGES } from "@/lib/moved";
import { NAV_LINKS } from "@/lib/site";
import seo from "@/content/seo.json";
import faqs from "@/content/faqs.json";

const forwardTo = vi.hoisted(() => vi.fn());
vi.mock("@/lib/moved", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/moved")>()),
  forwardTo,
}));

const ROOT = process.cwd();
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");
const OLD_PATHS = MOVED_PAGES.map((page) => page.from);

const renderAt = (path: string) =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <SiteApplication />
      </MemoryRouter>
    </HelmetProvider>,
  );

const linksOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href") ?? "");

beforeEach(() => {
  forwardTo.mockClear();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

describe("Pages moved to TechDrive", () => {
  it("lists five moves to techdrive.tv", () => {
    expect(OLD_PATHS).toEqual(["/tech-events", "/swiss-vcs", "/gza-robotics", "/raas-calculator", "/davos-2027"]);
    for (const page of MOVED_PAGES) expect(page.to).toMatch(/^https:\/\/techdrive\.tv\/switzerland\/[a-z-]+$/);
  });

  it("are no longer pages of this site", () => {
    const sitemap = read("public/sitemap.xml");
    const sections = NAV_LINKS.flatMap((link) => link.section);
    for (const path of OLD_PATHS) {
      expect(seo.routes).not.toHaveProperty([path]);
      expect(faqs).not.toHaveProperty([path]);
      expect(sitemap).not.toContain(`https://jmiseikis.com${path}<`);
      expect(sections).not.toContain(path);
      expect(read("scripts/prerender-meta.mjs")).not.toContain(`"${path}"`);
      expect(read("scripts/structured-data.mjs")).not.toContain(`"${path}"`);
    }
  });

  it.each(MOVED_PAGES.flatMap((page) => [[page.from, page.to], [`${page.from}/`, page.to]]))(
    "forwards %s in the app and shows the new address",
    async (path, to) => {
      const { container } = renderAt(path);
      await waitFor(() => expect(forwardTo).toHaveBeenCalledWith(to));
      expect(within(container).getByRole("heading", { level: 1 })).toHaveTextContent("has moved");
      expect(linksOf(container)).toContain(to);
    },
  );

  it.each(["/", "/resources", "/swiss-ai-robotics-ecosystem"])("%s links to TechDrive, not the old addresses", async (path) => {
    const { container } = renderAt(path);
    await screen.findAllByRole("heading", { level: 1 });
    const links = linksOf(container);
    for (const old of OLD_PATHS) expect(links.some((href) => href === old || href.startsWith(`${old}#`))).toBe(false);
    expect(links.some((href) => href.includes("swissroboticsstartups"))).toBe(false);
    expect(forwardTo).not.toHaveBeenCalled();
  });

  it("lists every moved resource on the Resources page with its TechDrive line", async () => {
    const { container } = renderAt("/resources");
    await screen.findByRole("heading", { level: 1 });
    const links = linksOf(container);
    for (const page of MOVED_PAGES) expect(links).toContain(page.to);
    const text = container.textContent ?? "";
    expect(text).toContain("Live directory on TechDrive | Data curated by Greater Zurich Area");
    expect(text).toContain("2027 calendar on TechDrive | Original event links");
    expect(text).toContain("Interactive tool on TechDrive | Illustrative scenarios");
    expect(text).toContain("Davos during WEF 2027");
    expect(text).toContain("Live directory on TechDrive | Official event links");
    expect(text).not.toContain("Swiss Robotics Startups");
  });

  it("points llms.txt at the new addresses only", () => {
    const llms = read("public/llms.txt");
    for (const page of MOVED_PAGES) {
      expect(llms).toContain(page.to);
      expect(llms).not.toMatch(new RegExp(`(jmiseikis\\.com|\\])\\(?${page.from}\\b`));
    }
    expect(llms).not.toContain("swissroboticsstartups");
  });
});
