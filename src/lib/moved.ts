// Pages that now live on techdrive.tv. src/content/moved.json is the single list: links, the in-app forwarding
// (src/App.tsx), the static forwarding pages (scripts/prerender-meta.mjs), verify:static and the tests all read it.
import moved from "@/content/moved.json";

export interface MovedPage {
  /** Old path on jmiseikis.com. */
  from: string;
  /** New absolute address on techdrive.tv. */
  to: string;
  title: string;
  /** One sentence for llms.txt. */
  description: string;
}

export const MOVED_PAGES: readonly MovedPage[] = moved;

/** The new address of a moved page. Throws for a path that has not moved, so a typo fails the build and tests. */
export const movedUrl = (from: string): string => {
  const page = MOVED_PAGES.find((entry) => entry.from === from);
  if (!page) throw new Error(`No moved page for ${from}`);
  return page.to;
};

/** Leaves the site for the new address without adding the old one to the browser history. */
export const forwardTo = (url: string) => window.location.replace(url);
