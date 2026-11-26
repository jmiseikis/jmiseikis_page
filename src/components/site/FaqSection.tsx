import faqs from "@/content/faqs.json";
import { SectionHead } from "@/components/site/primitives";

export type FaqRoute = keyof typeof faqs;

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
  const items = faqs[path];
  if (!items?.length) return null;

  const headingId = `faq-${path.replace(/[^a-z0-9]/gi, "") || "home"}-title`;

  return (
    <section className={muted ? "section-y bg-muted" : "section-y border-t border-border"} aria-labelledby={headingId}>
      <div className="site-wrap">
        <SectionHead id={headingId} eyebrow={eyebrow} title={title} />
        <dl className="divide-y divide-border border-t border-border">
          {items.map((item) => (
            <div key={item.question} className="grid grid-cols-1 gap-3 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
              <dt className="text-[17px] font-semibold leading-snug text-foreground">{item.question}</dt>
              <dd className="text-[15px] leading-relaxed text-muted-foreground">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default FaqSection;