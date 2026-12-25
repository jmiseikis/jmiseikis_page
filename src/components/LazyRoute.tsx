import { lazy, Suspense, useState, type ComponentType, type ElementType, type ReactNode } from "react";
import RouteErrorBoundary from "@/components/RouteErrorBoundary";

export interface LazyPage {
  Page: ComponentType;
  /** Fetches the page's code. */
  preload: () => Promise<void>;
}

/**
 * A page whose code loads on demand, with the props it is always shown with. It is empty while the code loads.
 * Once the code has been fetched, the page renders without that loading boundary, so React takes over a built page in
 * one piece. A boundary would come later, and be rebuilt from scratch if an update, such as the theme, came first.
 */
export const lazyPage = <Props extends object>(
  load: () => Promise<{ default: ComponentType<Props> }>,
  props = {} as Props,
): LazyPage => {
  const Waiting: ElementType = lazy(load);
  let Loaded: ElementType | undefined;
  const Page = () => {
    // Decided once, so a page that is already open is never replaced.
    const [Ready] = useState(() => Loaded);
    if (Ready) return <Ready {...props} />;
    return (
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <Waiting {...props} />
      </Suspense>
    );
  };
  const preload = async () => {
    Loaded = (await load()).default;
  };
  return { Page, preload };
};

/**
 * Wraps a lazy-loaded page in its own error boundary. The key gives every route its own: React Router reuses the
 * element position between routes, so an unkeyed boundary that caught one failed chunk would keep showing the error
 * on the next lazy page as well.
 */
export const lazyRoute = (key: string, page: ReactNode) => <RouteErrorBoundary key={key}>{page}</RouteErrorBoundary>;
