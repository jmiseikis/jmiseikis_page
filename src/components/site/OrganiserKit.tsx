import { useState } from "react";
import headshot from "@/assets/profile.jpg";
import { Actions, ButtonLink, SectionHead, TextLink } from "@/components/site/primitives";
import { FEATURED_TALK } from "@/content/media";
import identity from "@/content/identity.json";
import { PREMIUM_SPEAKERS_URL, contactPath } from "@/lib/site";

// Biographies for event organisers, built only from facts already published on /about and /publications.
export const ONE_LINE_BIO = `${identity.name} is ${identity.fullRole} and ${identity.podcastRole}, speaking on physical AI, robotics and research commercialisation.`;

export const SHORT_BIO =
  `${identity.name} is ${identity.fullRole} and ${identity.podcastRole}. With a PhD in robotics and computer vision, he speaks about physical AI, research commercialisation and technology partnerships. He is based in ${identity.city} and speaks in English.`;

export const LONG_BIO =
  `${identity.name} works where AI and robotics research meets product direction and partnerships. As ${identity.fullRole}, he leads research commercialisation strategy, project direction and external partnerships across ${identity.teamsWord} R&D teams, after earlier technology scouting work for ${identity.parentCompany}. Before that, he led AI work at F&P Robotics on human-robot interaction, perception and manipulation. He is the ${identity.podcastRole}, an interview and podcast series on Switzerland's AI, robotics and deep tech ecosystem. He holds a PhD in robotics and computer vision from the University of Oslo and an Executive MBA, and has ${identity.papers} peer-reviewed papers, ${identity.citations} citations and ${identity.patents} patents. He is based in ${identity.city} and speaks in English.`;

export const GERMAN_BIO =
  `${identity.name} ist ${identity.role} bei ${identity.company} sowie Gründer und Host von ${identity.podcastName}. Mit einem Doktorat in Robotik und Computer Vision sowie einem Executive MBA spricht er über Physical AI, KI-Kommerzialisierung und Technologiepartnerschaften. Standort Zürich; Vorträge und Workshops werden auf Englisch gehalten.`;

const BIOS = [
  { id: "one-line", title: "One-line biography", text: ONE_LINE_BIO },
  { id: "short", title: "Short biography", text: SHORT_BIO },
  { id: "long", title: "Long biography", text: LONG_BIO },
  { id: "de", title: "Kurzbiografie (Deutsch)", text: GERMAN_BIO },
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
        {BIOS.map((bio) => (
          <article key={bio.id} className="min-w-0 border-t-2 border-primary pt-5" aria-labelledby={`bio-${bio.id}`}>
            <h3 id={`bio-${bio.id}`} className="text-[21px] leading-tight">
              {bio.title}
            </h3>
            <p className="mt-3 max-w-[70ch] text-[15px] text-muted-foreground">{bio.text}</p>
            <div className="mt-3">
              <CopyButton text={bio.text} label={bio.title.toLowerCase()} />
            </div>
          </article>
        ))}
      </div>
      <aside className="min-w-0 space-y-6 border-t-2 border-primary pt-5">
        <div>
          <h3 className="text-[21px] leading-tight">Headshot</h3>
          <p className="mt-3 text-[15px] text-muted-foreground">Colour photograph, JPEG, 1.8 MB.</p>
          <a
            href={headshot}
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
            <li>All talks are delivered in English (German overview available on <TextLink href="/de" className="text-[15px]">/de</TextLink>). Based in Zurich.</li>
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
