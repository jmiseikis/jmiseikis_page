// Build-time renderer: scripts/prerender-meta.mjs calls render() for each public route and writes the result into
// that route's static HTML, so the first response already contains the page people see. The browser then hydrates
// it (src/main.tsx). Same components and content as the live app; no crawler-only version.
// The build scripts also take the head tags, the route list and the site content from here, so there is one source.
/* eslint-disable react-refresh/only-export-components -- used by the build only, never hot-reloaded */
import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { StaticRouter } from "react-router-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SiteApplication } from "./App";
import { preloadPage } from "@/lib/pages";

export { renderRoute, routeHead } from "@/lib/seo/head";
export { ALTERNATES, ROUTE_PATHS, SITE, hasAlternates, isIndexed, pageUrl, routeMeta } from "@/lib/seo/routes";
export { WORKSHEET_LIST, worksheetPath, worksheetPdf } from "@/content/worksheets";
export { MOVED_PAGES } from "@/lib/moved";
export { default as identity } from "@/content/identity.json";
export * as links from "@/lib/site";

/** Render one route to HTML. Its code is loaded first, as in the browser. */
export async function render(path: string): Promise<string> {
  await preloadPage(path);
  return new Promise((resolve, reject) => {
    const queryClient = new QueryClient();

    const stream = new PassThrough();
    const chunks: Buffer[] = [];
    stream.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    stream.on("end", () => {
      clearTimeout(timer);
      // React 18 pads its output with a zero byte where a character such as "↗" does not fit the end of its buffer.
      resolve(Buffer.concat(chunks).toString("utf8").replaceAll("\0", ""));
    });
    stream.on("error", reject);
    const output = renderToPipeableStream(
      <HelmetProvider context={{}}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <StaticRouter location={path}>
              <SiteApplication />
            </StaticRouter>
          </TooltipProvider>
        </QueryClientProvider>
      </HelmetProvider>,
      {
        onAllReady() {
          output.pipe(stream);
        },
        onShellError(error) {
          clearTimeout(timer);
          reject(error);
        },
        onError(error) {
          clearTimeout(timer);
          reject(error);
        },
      },
    );
    const timer = setTimeout(() => {
      output.abort();
      reject(new Error(`Static render timed out for ${path}`));
    }, 20000);
  });
}
