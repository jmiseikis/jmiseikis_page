import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter } from "react-router-dom";
import ScrollManager from "@/components/site/ScrollManager";

const renderAt = (path: string, target?: HTMLElement) => {
  if (target) document.body.appendChild(target);
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ScrollManager />
    </MemoryRouter>,
  );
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
  document.body.innerHTML = "";
});

describe("ScrollManager", () => {
  it("scrolls to the top when the URL has no hash", () => {
    renderAt("/advisory");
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

  it("starts a new page at the top even when its hash target never appears", () => {
    renderAt("/advisory#does-not-exist");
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
