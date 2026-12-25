import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, fireEvent, screen, waitFor } from "@testing-library/react";
import { render } from "@/entry-server";
import { ROUTE_PATHS } from "@/lib/seo/routes";

// src/main.tsx with the pages as the build writes them: the content is there first, the code arrives later.

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke: vi.fn().mockResolvedValue({ data: { videos: [] }, error: null }) } },
}));
vi.mock("@marsidev/react-turnstile", async () => {
  const { forwardRef } = await import("react");
  return { Turnstile: forwardRef(() => <div />) };
});

// Every test starts the whole app, which takes a while on a busy machine.
configure({ asyncUtilTimeout: 10_000 });
vi.setConfig({ testTimeout: 20_000 });

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const isRunning = (node: Element) => Object.keys(node).some((key) => key.startsWith("__reactFiber$"));
const heading = () => document.querySelector("main h1");

/** What React complained about. The one exception: this test renders for the server and the browser in one process. */
const complaints = () =>
  vi
    .mocked(console.error)
    .mock.calls.map(([message]) => String(message))
    .filter((message) => !message.includes("multiple renderers"));

const built = new Map<string, string>();
beforeAll(async () => {
  for (const path of ROUTE_PATHS) built.set(path, await render(path));
});

/** Puts a built page into the document, as the host sends it. None of the app's code is loaded yet. */
const open = (path: string) => {
  document.body.innerHTML = `<div id="root" data-route="${path}">${built.get(path)}</div>`;
  window.history.replaceState({}, "", path);
  vi.resetModules();
};
const start = () => import("@/main");

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  // The app starts by itself here, as in the browser, not inside the act() of a test.
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);
});

afterEach(() => {
  vi.doUnmock("@/pages/PrivacyPolicy");
  vi.useRealTimers();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  window.history.replaceState({}, "", "/");
});

describe("Starting a built page in the browser", () => {
  it("keeps the content in place while the page's code is still loading", async () => {
    open("/privacy");
    let arrive = () => {};
    const onItsWay = new Promise<void>((resolve) => (arrive = resolve));
    vi.doMock("@/pages/PrivacyPolicy", async (importOriginal) => {
      await onItsWay;
      return importOriginal();
    });
    const shown = heading()!;

    await start();
    await pause(200);
    expect(heading()).toBe(shown);

    arrive();
    await waitFor(() => expect(isRunning(shown)).toBe(true));
    expect(heading()).toBe(shown);
    expect(complaints()).toEqual([]);
  });

  it("offers to reload when the page's code cannot be loaded", async () => {
    open("/privacy");
    vi.doMock("@/pages/PrivacyPolicy", () => {
      throw new Error("offline");
    });
    await start();
    expect(await screen.findByRole("button", { name: "Reload the page" })).toBeInTheDocument();
  });

  it.each(ROUTE_PATHS)("takes over %s exactly as it was built", async (path) => {
    // In one piece: React would take over a loading boundary later, and rebuild it if an update arrived first.
    expect(built.get(path)).not.toContain("<!--$");
    open(path);
    const shown = heading()!;
    await start();
    await waitFor(() => expect(isRunning(shown)).toBe(true));
    expect(heading()).toBe(shown);
    expect(complaints()).toEqual([]);
  });

  it.each(["/", "/speaking"])("only updates the year on %s when the page was built last year", async (path) => {
    open(path);
    const shown = heading()!;
    const nextYear = new Date().getFullYear() + 1;
    vi.setSystemTime(new Date(nextYear, 5, 15));
    await start();
    await waitFor(() => expect(document.querySelector("footer")).toHaveTextContent(`© ${nextYear} Dr. Justinas Mišeikis`));
    expect(heading()).toBe(shown);
    expect(complaints()).toEqual([]);
  });

  it("fills in the saved answers of a worksheet and keeps them saved", async () => {
    const key = "jm-worksheet:technical-diligence-checklist:v1";
    const answers = { risks: "Single customer", "early.0": true };
    localStorage.setItem(key, JSON.stringify(answers));
    const emptied = vi.spyOn(Storage.prototype, "removeItem");
    open("/worksheets/technical-diligence-checklist");
    const shown = heading()!;
    await start();
    expect(await screen.findByDisplayValue("Single customer")).toBeInTheDocument();
    expect(heading()).toBe(shown);
    expect(complaints()).toEqual([]);
    await pause(50);
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual(answers);
    expect(emptied).not.toHaveBeenCalledWith(key);
  });

  it.each(["/", "/speaking"])("keeps the form on %s off until it works, and what was typed before that", async (path) => {
    open(path);
    const button = screen.getByRole("button", { name: /^Send enquiry/ });
    const name = screen.getByLabelText(/^Name/) as HTMLInputElement;
    expect(button).toBeDisabled();
    name.value = "Test Person";

    await start();
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.change(screen.getByLabelText(/^Message/), { target: { value: "We are planning a summit in March." } });
    await waitFor(() => expect((screen.getByLabelText(/^Message/) as HTMLTextAreaElement).value).toMatch(/summit/));
    expect(name.value).toBe("Test Person");

    fireEvent.click(button);
    expect(await screen.findByText("Please enter a valid email address.")).toBeInTheDocument();
    expect(screen.queryByText("Please enter your name.")).not.toBeInTheDocument();
  });
});
