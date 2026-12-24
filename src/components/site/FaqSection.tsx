import faqs from "@/content/faqs.json";
import { SectionHead, TextLink } from "@/components/site/primitives";

export type FaqRoute = keyof typeof faqs;
/** The optional link is the next step for someone who asked this question. */
type FaqItem = { question: string; answer: string; link?: { label: string; href: string } };

interface FaqSectionProps {
  path: FaqRoute;
  eyebrow?: string;
  title?: string;
  muted?: boolean;
}

/** Visible FAQ block paired with the page's FAQPage JSON-LD from src/content/faqs.json. */
const FaqSection = ({
  path,
  eyebrow = "Frequently asked questions",
  title = "Common questions.",
  muted = false,
}: FaqSectionProps) => {
  const items: FaqItem[] = faqs[path];
  if (!items?.length) return null;

  const headingId = `faq-${path.replace(/[^a-z0-9]/gi, "") || "home"}-title`;

  return (
    <section className={muted ? "section-y bg-muted" : "section-y border-t border-border"} aria-labelledby={headingId}>
      <div className="site-wrap">
        <SectionHead id={headingId} eyebrow={eyebrow} title={title} />
        <div className="divide-y divide-border border-t border-border">
          {items.map((item) => (
            <div key={item.question} className="grid grid-cols-1 gap-3 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
              <h3 className="text-[17px] font-semibold leading-snug tracking-normal text-foreground">{item.question}</h3>
              <div>
                <p className="text-[15px] leading-relaxed text-muted-foreground">{item.answer}</p>
                {item.link && (
                  <div className="mt-3">
                    <TextLink href={item.link.href}>{item.link.label}</TextLink>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FaqSection;