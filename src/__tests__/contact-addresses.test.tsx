import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, useLocation } from "react-router-dom";
import { SiteApplication } from "@/App";
import { CONTACT_ALIASES } from "@/lib/site";
import seo from "@/content/seo.json";

const Address = () => {
  const { pathname, search, hash } = useLocation();
  return <output data-testid="address">{pathname + search + hash}</output>;
};

// jsdom has no scrollIntoView.
const scrollIntoView = vi.fn();
beforeEach(() => {
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

// The static pages for the same addresses are checked by scripts/verify-static.mjs.
describe("Addresses people guess for the contact form", () => {
  it.each(["/contact", "/contact/", "/contact-us", "/contact-us/"])("%s opens the form on the home page", (path) => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={[path]}>
          <SiteApplication />
          <Address />
        </MemoryRouter>
      </HelmetProvider>,
    );
    expect(screen.getByTestId("address")).toHaveTextContent(/^\/#contact$/);
    const contact = document.getElementById("contact");
    expect(contact).toContainElement(screen.getByRole("button", { name: /Send enquiry/ }));
    expect(scrollIntoView.mock.contexts).toEqual([contact]);
  });

  it("are not pages of their own", () => {
    for (const path of CONTACT_ALIASES) expect(seo.routes).not.toHaveProperty([path]);
  });
});
