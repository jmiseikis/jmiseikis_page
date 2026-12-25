import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SpeakingPage from "../SpeakingPage";
import { supabase } from "@/integrations/supabase/client";
import { PERSONAL_SNAPSHOT, TECHDRIVE_EPISODES } from "@/content/media";
import { SIGNATURE_TOPICS } from "@/content/services";

vi.mock("@marsidev/react-turnstile", () => ({ Turnstile: () => <div data-testid="turnstile" /> }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: vi.fn() } } }));
const invoke = supabase.functions.invoke as unknown as ReturnType<typeof vi.fn>;

const item = (id: string, title: string, publishedAt: string, isShort = false) => ({
  id,
  title,
  description: "",
  url: isShort ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
  thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  publishedAt,
  isShort,
  views: 0,
});

const renderPage = () =>
  render(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={["/speaking"]}>
          <SpeakingPage />
        </MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );

beforeEach(() => {
  invoke.mockReset();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

describe("Speaking page", () => {
  it("shows the recordings and every TechDrive episode before the live feed answers", () => {
    invoke.mockReturnValue(new Promise(() => {}));
    renderPage();
    // Plain DOM queries: looking up some thirty cards by accessible name takes seconds in jsdom.
    const cardsIn = (region: string) =>
      Array.from(screen.getByRole("region", { name: region }).querySelectorAll("article")).map((card) => ({
        title: card.querySelector("h3")?.textContent,
        url: card.querySelector("a")?.getAttribute("href"),
      }));
    const summary = ({ title, url }: { title: string; url: string }) => ({ title, url });
    expect(cardsIn("Talks and short videos.")).toEqual(expect.arrayContaining(PERSONAL_SNAPSHOT.map(summary)));
    expect(cardsIn("TechDrive Zürich")).toEqual(expect.arrayContaining(TECHDRIVE_EPISODES.map(summary)));
    expect(screen.queryByText(/live video feed is unavailable/)).not.toBeInTheDocument();
  });

  it("gives each signature topic an anchor and links to talks or interviews about it", () => {
    invoke.mockReturnValue(new Promise(() => {}));
    renderPage();
    for (const topic of SIGNATURE_TOPICS) {
      const row = document.getElementById(topic.id)!;
      expect(within(row).getByRole("heading", { name: topic.title })).toBeInTheDocument();
      expect(within(row).getAllByRole("link")).toHaveLength(3);
    }
  });

  it("ends with the contact form, set to speaking, and leads there from the top, the formats and the speaker kit", () => {
    invoke.mockReturnValue(new Promise(() => {}));
    renderPage();
    const contact = document.getElementById("contact")!;
    expect(within(contact).getByRole("heading", { name: "Tell me about your event." })).toBeInTheDocument();
    const form = within(contact).getByRole("form", { name: "Contact form" });
    expect(within(form).getByLabelText("Enquiry type")).toHaveValue("speaking");
    expect(within(form).getByTestId("turnstile")).toBeInTheDocument();

    const invitations = screen.getAllByRole("link", { name: /Invite me to speak|Enquire with date/ });
    expect(invitations).toHaveLength(3);
    for (const link of invitations) expect(link).toHaveAttribute("href", "#contact");
  });

  it("shows the live feed, fixes the truncated title and keeps the TechDrive back catalogue", async () => {
    invoke.mockResolvedValue({
      data: {
        videos: [
          item("live-talk-01", "A brand new talk", "2026-10-20"),
          item("c1O3IAmZ83I", "he Secret to Corporate-Startup Collaborations", "2026-04-02", true),
        ],
        techdrive: { episodes: [item("newepisode1", "Newest TechDrive episode", "2026-10-21")] },
      },
      error: null,
    });
    renderPage();
    const talks = await screen.findByRole("region", { name: "Talks and short videos." });
    expect(await within(talks).findByText("A brand new talk")).toBeInTheDocument();
    expect(within(talks).getByText("The Secret to Corporate-Startup Collaborations")).toBeInTheDocument();
    expect(within(talks).queryByText(/live video feed is unavailable/)).not.toBeInTheDocument();

    const techdrive = screen.getByRole("region", { name: "TechDrive Zürich" });
    expect(within(techdrive).getByText("Newest TechDrive episode")).toBeInTheDocument();
    // Older episodes from the curated list stay reachable even though the feed only returns recent ones.
    const oldest = TECHDRIVE_EPISODES[TECHDRIVE_EPISODES.length - 1];
    expect(within(techdrive).getByText(oldest.title)).toBeInTheDocument();
  });

  it("falls back to the dated snapshot, and says so, when the feed fails", async () => {
    invoke.mockResolvedValue({ data: null, error: new Error("feed down") });
    renderPage();
    // The page retries once before falling back.
    expect(await screen.findByText(/live video feed is unavailable/, {}, { timeout: 5000 })).toBeInTheDocument();
    expect(invoke).toHaveBeenCalledTimes(2);
    const talks = screen.getByRole("region", { name: "Talks and short videos." });
    const firstTalk = PERSONAL_SNAPSHOT.find((v) => !v.isShort)!;
    expect(within(talks).getByText(firstTalk.title)).toBeInTheDocument();
  });

  it("keeps the speaking catalogue, past engagements and booking routes", async () => {
    invoke.mockResolvedValue({ data: { videos: [] }, error: null });
    const { container } = renderPage();
    for (const topic of [
      "Physical AI: from demonstration to deployment",
      "Corporate-startup collaboration that moves forward",
      "Evaluating AI and robotics beyond the pitch",
      "AI commercialisation & ethics",
      "The future of human-robot interaction",
    ]) {
      expect(screen.getByText(topic)).toBeInTheDocument();
    }
    expect(screen.getByText("Wisdom House @ Davos 2026 - independently organised during WEF week")).toBeInTheDocument();
    expect(screen.getByText("CAIRO Forum, Zürich")).toBeInTheDocument();
    expect(screen.getByText("GITEX AI Europe Berlin")).toBeInTheDocument();
    const agencyLinks = screen.getAllByRole("link", { name: /Book via Premium Speakers/ });
    expect(agencyLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of agencyLinks) {
      expect(link).toHaveAttribute("href", "https://premium-speakers.com/en/speaker-presenter/justinas-miseikis/");
    }
    expect(screen.getByText("One-line biography")).toBeInTheDocument();
    expect(screen.getByText("Short biography")).toBeInTheDocument();
    expect(screen.getByText("Long biography")).toBeInTheDocument();
    expect(screen.getByText("Kurzbiografie (Deutsch)")).toBeInTheDocument();
    expect(container.textContent).toContain("As Founder and Host of TechDrive Zürich");
    expect(container.textContent).not.toMatch(/\u2014/);
    expect(container.innerHTML).not.toMatch(/mailto:|[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
  });
});
