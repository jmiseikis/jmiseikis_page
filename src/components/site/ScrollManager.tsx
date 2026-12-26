import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** Is the visitor in a field, or somewhere else than the top of the page or the hash target? */
const isBusy = (target: HTMLElement) =>
  document.activeElement !== document.body ||
  (window.scrollY > 0 && Math.abs(target.getBoundingClientRect().top) > window.innerHeight / 2);

/**
 * React Router does not scroll on navigation. This scrolls to the top on every navigation
 * without a hash, and to the hash target once it has rendered (old home anchors such as
 * /#about and cross-page links such as /#contact). location.key changes on every click,
 * so following the same link twice still scrolls.
 *
 * The first page of a visit is visible before this code runs. The browser has already put it at the
 * top or, after a reload, where the visitor was, and the visitor may be scrolling or typing. So there
 * this only goes to the hash target, and only if the visitor is not busy elsewhere.
 *
 * Within a page the scroll is smooth, arriving from another page it jumps. Either way it then
 * follows the target while content above it settles, such as the live video list above the
 * contact form on /speaking. Chromium mishandles a jump issued during a smooth scroll, so a
 * correction waits until the page stands still.
 */
const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    const firstPage = previousPath.current === null;
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;

    // From now on links within a page scroll smoothly (index.css). Any earlier, and the browser's own jump to the hash
    // target would still be running when the one below starts; the page would then stop beside the target.
    document.documentElement.dataset.started = "";

    // A new page always starts at the top, so a hash that never resolves does not leave the visitor at the
    // previous page's scroll position.
    if (!firstPage && (!hash || !samePage)) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
    if (!hash) return;

    let id: string;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }

    let attempts = 0;
    let timer: number | undefined;
    let follow: number | undefined;
    let visitorScrolled = false;
    const onInput = () => {
      visitorScrolled = true;
    };
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    inputs.forEach((type) => window.addEventListener(type, onInput, { passive: true }));

    const pageTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;

    // Scrolling alone leaves keyboard focus on the link that was used, so the next Tab would go back
    // to the header or footer. Move focus to the section, as a native fragment link does.
    const focusTarget = (el: HTMLElement) => {
      if (!el.hasAttribute("tabindex")) {
        el.setAttribute("tabindex", "-1");
        el.addEventListener("blur", () => el.removeAttribute("tabindex"), { once: true });
      }
      el.focus({ preventScroll: true });
    };

    const tryScroll = () => {
      const target = document.getElementById(id);
      if (!target) {
        // Sections can render a moment after navigation; retry briefly.
        if (attempts++ < 30) timer = window.setTimeout(tryScroll, 100);
        return;
      }
      if (firstPage && isBusy(target)) return;
      const smooth = samePage && !reducedMotion();
      const scrollToTarget = (behavior: "smooth" | "instant") =>
        target.scrollIntoView({ block: "start", behavior: behavior as ScrollBehavior });
      scrollToTarget(smooth ? "smooth" : "instant");
      focusTarget(target);

      // Follow the target for five seconds, unless the visitor scrolls first.
      let top = pageTop(target);
      // A smooth scroll gets one check to start moving before the page can count as standing still.
      let position = smooth ? NaN : window.scrollY;
      let checks = 0;
      follow = window.setInterval(() => {
        if (visitorScrolled || !target.isConnected || checks++ >= 25) {
          window.clearInterval(follow);
          return;
        }
        const still = window.scrollY === position;
        position = window.scrollY;
        if (!still || Math.abs(pageTop(target) - top) <= 2) return;
        top = pageTop(target);
        scrollToTarget("instant");
        position = window.scrollY;
      }, 200);
    };
    tryScroll();
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(follow);
      inputs.forEach((type) => window.removeEventListener(type, onInput));
    };
  }, [pathname, hash, key]);

  return null;
};

export default ScrollManager;
