import { startTransition } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import { preloadPage } from "@/lib/pages";
import "./index.css";

const root = document.getElementById("root")!;
const normalise = (path: string) => path.replace(/\/+$/, "").toLowerCase() || "/";

// As a transition, React hydrates in small steps, so scrolling and typing are not held up meanwhile.
const hydrate = () =>
  startTransition(() => {
    hydrateRoot(root, <App />);
  });
const startEmpty = () => {
  root.replaceChildren();
  createRoot(root).render(<App />);
};

// Built pages arrive with their content already rendered (scripts/prerender-meta.mjs); hydrate it in place rather
// than replacing it. The host serves the home page's file for unknown URLs, so only hydrate when the rendered route
// is the one requested; otherwise start from an empty root, as the dev server does.
// The page's own code has to be there first. Without it, React would drop the visible content and show an empty page
// until the code arrives. If the code cannot be loaded, the app shows its message with a reload button.
const built = root.dataset.route;
if (built && normalise(built) === normalise(window.location.pathname)) {
  preloadPage(built).then(hydrate, startEmpty);
} else {
  startEmpty();
}
