import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { lazyRoute } from "@/components/LazyRoute";
import SiteShell from "@/components/site/SiteShell";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import MovedPage from "@/components/site/MovedPage";
import { MOVED_PAGES } from "@/lib/moved";
import { PAGES } from "@/lib/pages";
import { CONTACT_ALIASES, CONTACT_PATH } from "@/lib/site";

/** The shell and routes, shared by the browser app and the build-time renderer (src/entry-server.tsx). */
export const SiteApplication = () => (
  <SiteShell>
    <Toaster />
    <Sonner />
    <Routes>
      <Route path="/" element={<Index />} />
      {/* Pages whose code loads on demand (src/lib/pages.ts). */}
      {Object.entries(PAGES).map(([path, { Page }]) => (
        <Route key={path} path={path} element={lazyRoute(path, <Page />)} />
      ))}
      <Route path="/speaking-examples" element={<Navigate to="/speaking" replace />} />
      {CONTACT_ALIASES.map((path) => (
        <Route key={path} path={path} element={<Navigate to={CONTACT_PATH} replace />} />
      ))}
      {/* Pages that moved to techdrive.tv (src/content/moved.json) forward to their new address. */}
      {MOVED_PAGES.map((page) => (
        <Route key={page.from} path={page.from} element={<MovedPage page={page} />} />
      ))}
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  </SiteShell>
);

export const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <SiteApplication />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
