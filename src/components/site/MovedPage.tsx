import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { forwardTo, type MovedPage as MovedPageEntry } from "@/lib/moved";

/**
 * Forwards an old address to its new home on another site. The static page written by scripts/prerender-meta.mjs
 * does the same without JavaScript; this covers navigation inside the app, such as /#/tech-events, which
 * index.html turns into /tech-events without loading a new page.
 */
const MovedPage = ({ page }: { page: MovedPageEntry }) => {
  useEffect(() => {
    forwardTo(page.to);
  }, [page.to]);

  return (
    <>
      <Helmet>
        <title>{`${page.title} | Now on TechDrive`}</title>
        <link rel="canonical" href={page.to} />
      </Helmet>
      <section className="site-wrap section-y">
        <h1 className="h2">This page has moved to TechDrive.</h1>
        <p className="mt-4 text-muted-foreground">
          Opening{" "}
          <a href={page.to} className="text-link">
            {page.title}
          </a>{" "}
          on techdrive.tv.
        </p>
      </section>
    </>
  );
};

export default MovedPage;
