import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter } from "react-router-dom";
import ScrollManager from "@/components/site/ScrollManager";

/** Opens the site at an address: the first page of a visit. */
const renderAt = (path: string, target?: HTMLElement) => {
  if (target) document.body.appendChild(target);
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ScrollManager />
    </MemoryRouter>,
  );
};

/** Opens /advisory and follows a link from there. */
const followLink = (to: string) => {
  render(
    <MemoryRouter initialEntries={["/advisory"]}>
      <ScrollManager />
      <Link to={to}>Follow</Link>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByText("Follow"));
};

const section = (id: string, top: () => number) => {
  const el = document.createElement("section");
  el.id = id;
  el.scrollIntoView = vi.fn();
  el.getBoundingClientRect = () => ({ top: top() }) as DOMRect;
  return el;
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  delete document.documentElement.dataset.started;
});

describe("ScrollManager on the first page of a visit", () => {
  it("leaves the page where the browser has put it, for example after a reload", () => {
    renderAt("/about");
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("goes to the exact place of the hash target", () => {
    vi.spyOn(window, "scrollY", "get").mockReturnValue(5000);
    const el = section("contact", () => 60);
    renderAt("/#contact", el);
    expect(el.scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ behavior: "instant" }));
    expect(el).toHaveFocus();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it("does not move a visitor who is already reading elsewhere", () => {
    vi.spyOn(window, "scrollY", "get").mockReturnValue(1500);
    const el = section("contact", () => 3500);
    renderAt("/#contact", el);
    act(() => vi.advanceTimersByTime(5000));
    expect(el.scrollIntoView).not.toHaveBeenCalled();
    expect(el).not.toHaveFocus();
  });

  it("does not take a visitor out of the field they are typing in", () => {
    const el = section("contact", () => 60);
    const field = el.appendChild(document.createElement("input"));
    document.body.appendChild(el);
    field.focus();
    renderAt("/#contact");
    expect(el.scrollIntoView).not.toHaveBeenCalled();
    expect(field).toHaveFocus();
  });

  it("allows smooth scrolling only from now on, so the browser's own jump is over by then", () => {
    expect(document.documentElement).not.toHaveAttribute("data-started");
    renderAt("/about");
    expect(document.documentElement).toHaveAttribute("data-started");
    const styles = readFileSync("src/index.css", "utf8");
    const rules = [...styles.matchAll(/([^{};]*)\{[^{}]*scroll-behavior:/g)].map(([, selector]) => selector.trim());
    expect(rules).toEqual(["html[data-started]"]);
  });
});

describe("ScrollManager", () => {
  it("starts another page at the top", () => {
    followLink("/about");
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
  });

  it("scrolls to a hash target that renders after navigation", () => {
    const el = section("contact", () => 500);
    renderAt("/#contact");
    expect(el.scrollIntoView).not.toHaveBeenCalled();
    document.body.appendChild(el);
    act(() => vi.advanceTimersByTime(100));
    expect(el.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it("starts another page at the top even when its hash target never appears", () => {
    followLink("/about#does-not-exist");
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    act(() => vi.advanceTimersByTime(4000));
  });

  it("moves keyboard focus to the target so the next Tab continues from there", () => {
    const el = section("contact", () => 500);
    renderAt("/#contact", el);
    expect(el).toHaveFocus();
    expect(el).toHaveAttribute("tabindex", "-1");
    act(() => el.blur());
    expect(el).not.toHaveAttribute("tabindex");
  });

  it("scrolls again when content above the target changes height", () => {
    let top = 2000;
    const el = section("company-list", () => top);
    renderAt("/advisory#company-list", el);
    expect(el.scrollIntoView).toHaveBeenCalledTimes(1);

    top = 1870;
    act(() => vi.advanceTimersByTime(200));
    expect(el.scrollIntoView).toHaveBeenCalledTimes(2);

    act(() => vi.advanceTimersByTime(2000));
    expect(el.scrollIntoView).toHaveBeenCalledTimes(2);

    // A live list that needs a few seconds to load.
    top = 2260;
    act(() => vi.advanceTimersByTime(2000));
    expect(el.scrollIntoView).toHaveBeenCalledTimes(3);
  });

  it("jumps when arriving from another page and scrolls smoothly within the page", () => {
    const el = section("contact", () => 500);
    document.body.appendChild(el);
    render(
      <MemoryRouter initialEntries={["/advisory"]}>
        <ScrollManager />
        <Link to="/#contact">Home contact</Link>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText("Home contact"));
    expect(el.scrollIntoView).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: "instant" }));

    fireEvent.click(screen.getByText("Home contact"));
    expect(el.scrollIntoView).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: "smooth" }));
  });

  it("corrects a scroll within the page once it has finished, not while it is running", () => {
    let position = 0;
    let sectionTop = 7000;
    const original = Object.getOwnPropertyDescriptor(window, "scrollY")!;
    Object.defineProperty(window, "scrollY", { configurable: true, get: () => position });
    const el = section("contact", () => sectionTop - position);
    document.body.appendChild(el);
    render(
      <MemoryRouter initialEntries={["/speaking"]}>
        <ScrollManager />
        <Link to="/speaking#contact">Invite me to speak</Link>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByText("Invite me to speak"));
    expect(el.scrollIntoView).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: "smooth" }));

    // The live video list above the form grows while the page is still scrolling.
    sectionTop = 7390;
    position = 2500;
    act(() => vi.advanceTimersByTime(200));
    position = 6900;
    act(() => vi.advanceTimersByTime(200));
    expect(el.scrollIntoView).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(200));
    expect(el.scrollIntoView).toHaveBeenCalledTimes(2);
    expect(el.scrollIntoView).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: "instant" }));

    act(() => vi.advanceTimersByTime(5000));
    expect(el.scrollIntoView).toHaveBeenCalledTimes(2);
    Object.defineProperty(window, "scrollY", original);
  });

  it("stops following once the visitor scrolls", () => {
    let top = 2000;
    const el = section("company-list", () => top);
    renderAt("/advisory#company-list", el);
    window.dispatchEvent(new Event("wheel"));
    top = 1870;
    act(() => vi.advanceTimersByTime(400));
    expect(el.scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
