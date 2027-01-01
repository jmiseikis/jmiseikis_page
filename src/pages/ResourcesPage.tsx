import PageMeta from "@/components/site/PageMeta";
import { WORKSHEET_LIST, worksheetPath, worksheetPdf } from "@/content/worksheets";
import { ContactCta, Eyebrow, PageHero, SectionHead, SmartLink, TextLink } from "@/components/site/primitives";
import { movedUrl } from "@/lib/moved";
import { PLAYBOOKS_URL, SWISS_HACK_EVENTS_URL, TECHDRIVE_URL } from "@/lib/site";

const GUIDES = [
  {
    eyebrow: "01 / Swiss technology",
    title: "Swiss AI & robotics ecosystem guide",
    text: "Where to find research, startups and partners, with questions for investors and corporate teams.",
    href: "/swiss-ai-robotics-ecosystem",
  },
  {
    eyebrow: "02 / Market entry",
    title: "Swiss & Baltic market-entry guide",
    text: "Customer discovery, partner selection and a 90-day plan for entering Switzerland or the Baltics.",
    href: "/swiss-baltic-market-entry",
  },
  {
    eyebrow: "03 / Internal AI",
    title: "AI agents, workflows or rules?",
    text: "How to choose, four concrete internal use cases and a blank pilot brief for your team.",
    href: "/ai-agents-strategy",
  },
];

// The directories load live data, so no record counts are quoted here. All but the last entry are on TechDrive.
const TOOLS = [
  {
    title: "Swiss Founder Playbooks",
    text: "Eight practical guides to starting, funding, hiring and growing a company in Switzerland.",
    meta: "2027 edition on TechDrive | Written and edited by Dr. Justinas Mišeikis",
    href: PLAYBOOKS_URL,
  },
  {
    title: "Robotics in the Greater Zurich Area",
    text: "Find robotics companies, research labs and autonomous systems organisations.",
    meta: "Live directory on TechDrive | Data curated by Greater Zurich Area",
    href: movedUrl("/gza-robotics"),
  },
  {
    title: "Swiss VCs & funds",
    text: "Research investors by sector, stage, geography and audience.",
    meta: "Live directory on TechDrive | Links to original investor information",
    href: movedUrl("/swiss-vcs"),
  },
  {
    title: "Swiss technology events",
    text: "Plan conferences, ecosystem visits and potential conversations.",
    meta: "2027 calendar on TechDrive | Original event links",
    href: movedUrl("/tech-events"),
  },
  {
    title: "Davos during WEF 2027",
    text: "Side events in Davos during the World Economic Forum: who can attend, what is known about cost and badges, and where to apply.",
    meta: "Live directory on TechDrive | Official event links",
    href: movedUrl("/davos-2027"),
  },
  {
    title: "RaaS ROI calculator",
    text: "Explore the economics of robots offered as a subscription service.",
    meta: "Interactive tool on TechDrive | Illustrative scenarios",
    href: movedUrl("/raas-calculator"),
  },
  {
    title: "AI & robotics diligence checklist",
    text: "Define the evidence to request at early stage and at scale-up stage.",
    meta: "Assessment guide | Fillable checklist and PDF",
    href: "/due-diligence#stage",
  },
];

const ELSEWHERE = [
  { title: "Swiss Hack Events", text: "Swiss technology events curated by Rockstar Recruiting.", href: SWISS_HACK_EVENTS_URL },
  {
    title: "TechDrive Zürich",
    text: "My interview and podcast series with founders, researchers, investors and operators in Swiss AI, robotics and deep tech.",
    href: TECHDRIVE_URL,
  },
];

const ResourcesPage = () => (
  <>
    <PageMeta path="/resources" />

    <PageHero
      eyebrow="Resources | Guides, directories & templates"
      title="Swiss AI and robotics resources."
      lead="Free guides, directories and working templates collected by Dr. Justinas Mišeikis for investors, corporate teams and technology companies working with Swiss AI and robotics. Use them to find companies, investors and events, plan market entry, assess a startup or scope an internal AI pilot."
    />

    <section className="site-wrap pb-10 pt-10 md:pb-16" aria-label="Decision guides">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-7 lg:gap-8">
        {GUIDES.map((guide) => (
          <article key={guide.href} className="flex min-w-0 flex-col items-start border-t-[3px] border-primary pt-6">
            <Eyebrow className="text-[10px]">{guide.eyebrow}</Eyebrow>
            <h2 className="text-[26px] leading-tight tracking-[-0.03em] md:text-[24px] lg:text-[29px]">{guide.title}</h2>
            <p className="mb-5 mt-3 text-[15px] text-muted-foreground">{guide.text}</p>
            <div className="mt-auto">
              <TextLink href={guide.href}>
                Open the guide<span className="sr-only">: {guide.title}</span>
              </TextLink>
            </div>
          </article>
        ))}
      </div>
    </section>

    <section className="site-wrap pb-12 md:pb-20" aria-labelledby="tools-title">
      <SectionHead id="tools-title" eyebrow="Go deeper" title="Playbooks, directories & decision tools." />
      <ul className="list-none border-t border-border p-0">
        {TOOLS.map((tool, index) => (
          <li key={tool.href}>
            <SmartLink
              href={tool.href}
              className="group grid grid-cols-[20px_minmax(0,1fr)_18px] gap-2.5 border-b border-border py-6 no-underline xs:grid-cols-[24px_minmax(0,1fr)_22px] xs:gap-3 md:grid-cols-[48px_minmax(0,1fr)_40px] md:gap-6 md:py-8"
            >
              <span className="pt-1.5 text-xs font-semibold text-primary" aria-hidden="true">
                0{index + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-[22px] font-bold leading-tight tracking-[-0.03em] text-foreground group-hover:text-primary md:text-[27px]">
                  {tool.title}
                </span>
                <span className="mt-2.5 block max-w-[72ch] text-sm text-muted-foreground md:text-[15px]">{tool.text}</span>
                <span className="fine mt-2.5 block">{tool.meta}</span>
              </span>
              <span className="text-[23px] leading-none text-primary md:text-[30px]" aria-hidden="true">
                ↗
              </span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </section>

    <section id="templates" className="section-y bg-muted" aria-labelledby="templates-title">
      <div className="site-wrap">
        <SectionHead
          id="templates-title"
          eyebrow="Working templates"
          title="Blank briefs to use with your team."
          intro="Fill them in online, where answers stay in your browser, or download a blank PDF to use with your team."
        />
        <ul className="grid list-none grid-cols-1 gap-8 p-0 md:grid-cols-2 md:gap-x-16 md:gap-y-10">
          {WORKSHEET_LIST.map((sheet) => (
            <li key={sheet.slug} className="min-w-0 border-t-2 border-primary pt-5">
              <h3 className="text-[21px] leading-tight">{sheet.title}</h3>
              <p className="mb-4 mt-3 text-[15px] text-muted-foreground">{sheet.lead}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <TextLink href={worksheetPath(sheet.slug)}>
                  Fill in online<span className="sr-only">: {sheet.title}</span>
                </TextLink>
                <TextLink href={worksheetPdf(sheet.slug)} download>
                  Download PDF<span className="sr-only">: {sheet.title}</span>
                </TextLink>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section className="site-wrap section-y" aria-labelledby="elsewhere-title">
      <SectionHead id="elsewhere-title" eyebrow="Elsewhere in the ecosystem" title="Events and interviews." />
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-10">
        {ELSEWHERE.map((item) => (
          <article key={item.href} className="min-w-0">
            <h3 className="text-[21px] leading-tight">{item.title}</h3>
            <p className="mb-4 mt-3 text-[15px] text-muted-foreground">{item.text}</p>
            <TextLink href={item.href}>
              Explore resource<span className="sr-only">: {item.title}</span>
            </TextLink>
          </article>
        ))}
      </div>
    </section>

    <section
      className="site-wrap section-y grid grid-cols-1 gap-6 border-t border-border md:grid-cols-2 md:gap-20"
      aria-labelledby="research-title"
    >
      <div>
        <Eyebrow>Research & innovation</Eyebrow>
        <h2 id="research-title" className="h2">
          Research in robotics and computer vision.
        </h2>
      </div>
      <div>
        <p className="max-w-[50ch] text-muted-foreground">
          Explore selected papers in robotics, computer vision and human-robot interaction, along with the full publication
          and patent records.
        </p>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
          <TextLink href="/publications">Publications & patents</TextLink>
          <TextLink href="/speaking">Talks on physical AI and robotics</TextLink>
        </div>
      </div>
    </section>

    <ContactCta
      title="Need more than a public guide?"
      lead="A focused brief turns these resources into an assessed shortlist, a market-entry plan or a technical decision for your company."
      intent="scouting"
      label="Discuss your priorities"
    />
  </>
);

export default ResourcesPage;
