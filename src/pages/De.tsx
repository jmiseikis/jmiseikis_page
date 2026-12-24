import EpisodeList from "@/components/site/EpisodeList";
import PageMeta from "@/components/site/PageMeta";
import {
  Actions,
  ButtonLink,
  ContactCta,
  Eyebrow,
  Note,
  PageHero,
  RuleBlock,
  SectionHead,
  SmartLink,
  TextLink,
} from "@/components/site/primitives";
import identity from "@/content/identity.json";
import { GERMAN_SERVICES } from "@/content/services.de";
import { PATENTS_URL, SCHOLAR_URL, TECHDRIVE_URL, contactPath } from "@/lib/site";

// German entry page for the same offers as /advisory and /speaking. Delivery is in English, as stated on the page.
const ENGLISH_PAGES = [
  { label: "Alle Beratungsleistungen", href: "/advisory" },
  { label: "Leitfaden zum Schweizer KI- und Robotik-Ökosystem", href: "/swiss-ai-robotics-ecosystem" },
  { label: "Leitfaden zum Markteintritt in der Schweiz und im Baltikum", href: "/swiss-baltic-market-entry" },
  { label: "Vorlagen und Verzeichnisse", href: "/resources" },
  { label: "Publikationen und Patente", href: "/publications" },
];

const inlineLink = "font-semibold text-foreground underline underline-offset-4 hover:text-primary";

const De = () => (
  <>
    <PageMeta path="/de" />

    <PageHero
      eyebrow="Dr. Justinas Mišeikis | Zürich, Schweiz"
      title="KI- und Robotikberatung aus Zürich."
      lead="Ich bin Dr. Justinas Mišeikis, Berater für KI und Robotik, Technologie-Scout und Keynote Speaker mit Sitz in Zürich. Ich unterstütze Technologieunternehmen und Investoren im DACH-Raum und international bei der Bewertung neuer Technologien, der Suche nach Partnern in der Schweiz und der Kommerzialisierung von Forschung."
    >
      <Actions>
        <ButtonLink href={contactPath("advisory")}>Kontakt aufnehmen</ButtonLink>
        <ButtonLink href={contactPath("speaking")} variant="secondary">
          Als Speaker anfragen
        </ButtonLink>
        <TextLink href="/" hrefLang="en">
          <span lang="en">English website</span>
        </TextLink>
      </Actions>
      <p className="mt-6 text-xs text-muted-foreground">
        Sitz in der Schweiz. Beratung, Workshops und Vorträge ausschliesslich auf Englisch.
      </p>
    </PageHero>

    <section className="site-wrap pb-12 pt-10 md:pb-20" aria-labelledby="de-services-title">
      <SectionHead
        id="de-services-title"
        eyebrow="Zusammenarbeit"
        title="Womit kann ich Sie unterstützen?"
        intro="Die verlinkten Seiten sind auf Englisch."
      />
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10">
        {GERMAN_SERVICES.map((service) => (
          <RuleBlock key={service.id} id={service.id} title={service.title}>
            <p>{service.text}</p>
            <div className="mt-4">
              <TextLink href={service.link.href} hrefLang="en">
                {service.link.label}
              </TextLink>
            </div>
          </RuleBlock>
        ))}
      </div>
      <Note>
        <p>
          Beratung, Due Diligence, Workshops und Vorträge erfolgen ausschliesslich auf Englisch. Umfang, Ergebnisse und
          Honorar werden vor Beginn vereinbart.
        </p>
      </Note>
    </section>

    <section className="section-y bg-muted" aria-labelledby="de-background-title">
      <div className="site-wrap grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-20">
        <div>
          <Eyebrow>Hintergrund</Eyebrow>
          <h2 id="de-background-title" className="h2">
            Wer ist Dr. Justinas Mišeikis?
          </h2>
        </div>
        <div className="space-y-4 text-muted-foreground">
          <p>
            Ich bin {identity.role} bei {identity.company}. Mein Hintergrund umfasst Technologie-Scouting bei {identity.parentCompany},
            Strategie und Partnerschaften bei {identity.company} sowie die Leitung von KI-Aktivitäten bei F&P Robotics. Ausserdem bin
            ich Gründer und Host von{" "}
            <SmartLink href={TECHDRIVE_URL} className={inlineLink}>
              {identity.podcastName}
            </SmartLink>
            , einer Interview- und Podcastreihe über das Schweizer KI-, Robotik- und Deep-Tech-Ökosystem.
          </p>
          <p>
            PhD in Robotik und Computer Vision, Universität Oslo. Executive MBA, Quantic School of Business and Technology.
          </p>
          <p>
            {identity.papers} begutachtete Publikationen, {identity.citations} Zitierungen und {identity.patents} Patente im Bereich KI und Robotik. Nachweise:{" "}
            <SmartLink href={SCHOLAR_URL} className={inlineLink}>
              Google Scholar
            </SmartLink>{" "}
            und{" "}
            <SmartLink href={PATENTS_URL} className={inlineLink}>
              Google Patents
            </SmartLink>
            .
          </p>
          <div className="pt-1">
            <TextLink href="/about" hrefLang="en">
              Mehr über meinen Hintergrund (Englisch)
            </TextLink>
          </div>
        </div>
      </div>
    </section>

    <section className="site-wrap section-y grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-20" aria-labelledby="de-more-title">
      <div>
        <SectionHead id="de-more-title" eyebrow="Weitere Seiten auf Englisch" title="Leitfäden, Vorlagen und Verzeichnisse." className="md:mb-6" />
        <ul className="list-none space-y-1 p-0">
          {ENGLISH_PAGES.map((page) => (
            <li key={page.href} className="py-1.5">
              <TextLink href={page.href} hrefLang="en">
                {page.label}
              </TextLink>
            </li>
          ))}
        </ul>
      </div>
      <EpisodeList numbers={[13, 11, 9]} lang="de" className="self-start" />
    </section>

    <ContactCta
      eyebrow="Kontakt"
      title="Worum geht es bei Ihnen?"
      lead="Beschreiben Sie kurz Ihre Entscheidung, Ihr Projekt oder Ihre Veranstaltung und den Zeitplan. Das Kontaktformular ist auf Englisch."
      intent="advisory"
      label="Kontakt aufnehmen"
    />
  </>
);

export default De;
