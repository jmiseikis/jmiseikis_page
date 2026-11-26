import { createRoot, hydrateRoot } from "react-dom/client";
import App, { queryClient } from "./App.tsx";
import "./index.css";

// Seed React Query with prerendered directory data (updatedAt: 0 so the browser still refreshes live).
const initialDataEl = document.getElementById("__INITIAL_DATA__");
if (initialDataEl?.textContent) {
  try {
    const initialData = JSON.parse(initialDataEl.textContent) as { events?: unknown; vcs?: unknown };
    if (initialData.events) queryClient.setQueryData(["sheet", "events"], initialData.events, { updatedAt: 0 });
    if (initialData.vcs) queryClient.setQueryData(["sheet", "vcs"], initialData.vcs, { updatedAt: 0 });
  } catch {
    // Ignore malformed payload; React Query will fetch live.
  }
}

// Built pages arrive with their content already rendered (scripts/prerender-meta.mjs); hydrate it in place rather
// than replacing it. The host serves the home page's file for unknown URLs, so only hydrate when the rendered route
// is the one requested; otherwise start from an empty root, as the dev server does.
const root = document.getElementById("root")!;
const normalise = (path: string) => path.replace(/\/+$/, "").toLowerCase() || "/";
if (root.dataset.route && normalise(root.dataset.route) === normalise(window.location.pathname)) {
  hydrateRoot(root, <App />);
} else {
  root.replaceChildren();
  createRoot(root).render(<App />);
}
