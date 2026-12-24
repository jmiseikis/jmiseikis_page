import { useState } from "react";
import { Actions, ButtonLink, SectionHead, SmartLink, TextLink } from "@/components/site/primitives";
import { FEATURED_TALK } from "@/content/media";
import identity from "@/content/identity.json";
import { PORTRAIT } from "@/lib/seo/graph";
import { PREMIUM_SPEAKERS_URL, contactPath } from "@/lib/site";

// Biographies for event organisers, built only from facts already published on /about and /publications.
export const ONE_LINE_BIO = `${identity.name} is ${identity.fullRole} and ${identity.podcastRole}, speaking on physical AI, robotics and corporate-startup collaboration.`;

export const SHORT_BIO =
  `${identity.name} is ${identity.fullRole} and ${identity.podcastRole}. With a PhD in robotics and computer vision, he advises companies and investors and speaks about physical AI, corporate-startup collaboration and how to evaluate AI and robotics. He is based in ${identity.city} and speaks in English.`;

export const LONG_BIO =
  `${identity.name} works where AI and robotics research meets product direction and partnerships. As ${identity.fullRole}, he leads research commercialisation strategy, project direction and external partnerships across ${identity.teamsWord} R&D teams, after earlier technology scouting work for ${identity.parentCompany}. Before that, he led AI work at F&P Robotics on human-robot interaction, perception and manipulation. He is the ${identity.podcastRole}, an interview and podcast series on Switzerland's AI, robotics and deep tech ecosystem, and advises companies and investors on technology scouting, technical due diligence and Swiss market entry. He holds a PhD in robotics and computer vision from the University of Oslo and an Executive MBA, and has ${identity.papers} peer-reviewed papers, ${identity.citations} citations and ${identity.patents} patents. He is based in ${identity.city} and speaks in English.`;

export const GERMAN_BIO =
  `${identity.name} ist ${identity.role} bei ${identity.company} sowie Gründer und Host von ${identity.podcastName}. Mit einem Doktorat in Robotik und Computer Vision sowie einem Executive MBA berät er Unternehmen und Investoren und spricht über physische KI, die Zusammenarbeit zwischen Unternehmen und Startups und die Bewertung von KI und Robotik. Standort Zürich; Vorträge und Workshops werden auf Englisch gehalten.`;

const BIOS: { id: string; title: string; text: string; lang?: string }[] = [
  { id: "one-line", title: "One-line biography", text: ONE_LINE_BIO },
  { id: "short", title: "Short biography", text: SHORT_BIO },
  { id: "long", title: "Long biography", text: LONG_BIO },
  { id: "de", title: "Kurzbiografie (Deutsch)", text: GERMAN_BIO, lang: "de" },
];

const CopyButton = ({ text, label }: { text: string; label: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="min-h-11 border-b border-primary text-sm text-foreground hover:text-primary"
    >
      {copied ? "Copied" : `Copy ${label}`}
      <span className="sr-only" role="status">
        {copied ? `${label} copied` : ""}
      </span>
    </button>
  );
};

const Biography = ({ id, title, text, lang }: (typeof BIOS)[number]) => (
  <article className="min-w-0 border-t-2 border-primary pt-5" aria-labelledby={`bio-${id}`}>
    <h3 id={`bio-${id}`} lang={lang} className="text-[21px] leading-tight">
      {title}
    </h3>
    <p lang={lang} className="mt-3 max-w-[70ch] text-[15px] text-muted-foreground">
      {text}
    </p>
    <div className="mt-3">
      <CopyButton text={text} label={title.toLowerCase()} />
    </div>
  </article>
);

/** Material an event organiser can reuse accurately: biographies, headshot and practical details. */
const OrganiserKit = () => (
  <section id="organisers" className="site-wrap section-y" aria-labelledby="organisers-title">
    <SectionHead
      id="organisers-title"
      eyebrow="For event organisers"
      title="Speaker kit."
      intro="Biographies and a headshot to use in programmes and announcements. Please keep the role titles as written."
    />
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:gap-12">
      <div className="space-y-8">
        {BIOS.slice(0, 2).map((bio) => (
          <Biography key={bio.id} {...bio} />
        ))}
        <details className="border-y border-border">
          <summary className="py-5 text-[15px] font-semibold text-foreground">Long and German biographies</summary>
          <div className="space-y-8 pb-8 pt-2">
            {BIOS.slice(2).map((bio) => (
              <Biography key={bio.id} {...bio} />
            ))}
          </div>
        </details>
      </div>
      <aside className="min-w-0 space-y-6 border-t-2 border-primary pt-5">
        <div>
          <h3 className="text-[21px] leading-tight">Headshot</h3>
          <p className="mt-3 text-[15px] text-muted-foreground">Colour photograph, JPEG, {PORTRAIT.width} × {PORTRAIT.height} pixels.</p>
          <a
            href={PORTRAIT.path}
            download="Justinas-Miseikis-headshot.jpg"
            className="mt-3 inline-flex min-h-11 items-center border-b border-primary text-sm text-foreground hover:text-primary"
          >
            Download headshot
          </a>
        </div>
        <div>
          <h3 className="text-[21px] leading-tight">Practical details</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-muted-foreground">
            <li>Keynotes, panels and moderation, or executive workshops; format and location agreed for each event.</li>
            <li>Speaking fee: on request, depending on format, location and preparation.</li>
            <li>
              Based in Zurich. All talks are delivered in English. A short{" "}
              <SmartLink href="/de" hrefLang="de" className="underline underline-offset-4 hover:text-primary">
                German overview
              </SmartLink>{" "}
              of my work is available.
            </li>
            <li>
              Please do not describe a talk as given on behalf of, or endorsed by, Sony or Sony AI unless that has been
              agreed for your event.
            </li>
          </ul>
        </div>
        <div className="space-y-2 border-t border-border pt-5">
          <h3 className="text-[17px] leading-tight">Quick links for organisers</h3>
          <div className="flex flex-col items-start gap-2 pt-1">
            <TextLink href={FEATURED_TALK.url} className="text-xs">
              Watch stage recording (CAIRO Forum, Zürich)
            </TextLink>
            <TextLink href="#topics-title" className="text-xs">
              Review keynote topics
            </TextLink>
            <TextLink href="#engagements-title" className="text-xs">
              View recent stages
            </TextLink>
          </div>
        </div>
        <Actions>
          <ButtonLink href={contactPath("speaking")}>Enquire with date, audience and format</ButtonLink>
          <ButtonLink href={PREMIUM_SPEAKERS_URL} variant="secondary">
            Book via Premium Speakers
          </ButtonLink>
        </Actions>
      </aside>
    </div>
  </section>
);

export default OrganiserKit;
