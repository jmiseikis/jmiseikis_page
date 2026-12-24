import PageMeta from "@/components/site/PageMeta";
import {
  Actions,
  ButtonLink,
  CompareTable,
  ContactCta,
  Note,
  PageHero,
  RuleBlock,
  SectionHead,
  ServiceRow,
  SmartLink,
  TextLink,
} from "@/components/site/primitives";
import { techdriveEpisode } from "@/content/media";
import { contactPath } from "@/lib/site";
import { worksheetPath, worksheetPdf } from "@/content/worksheets";

/** What an investor looks for beyond the technology. */
const VC_INTERVIEW = techdriveEpisode(11);

const AREAS = [
  {
    title: "Technology",
    text: "AI and ML models, robotics systems, computer vision pipelines, data infrastructure, scalability and defensibility.",
  },
  {
    title: "Commercial context",
    text: "Product-market assumptions, competitive positioning, go-to-market plans and the route from research to revenue.",
  },
  {
    title: "Team & research",
    text: "Technical capabilities, execution dependencies, research quality and the evidence behind claims. Review patent portfolios for technical context.",
  },
  {
    title: "Decision brief",
    text: "A concise assessment of evidence, material risks, open questions and recommended validation steps relevant to your decision.",
  },
];

const COVERAGE = [
  "AI & machine learning",
  "Robotics & automation",
  "Computer vision & perception",
  "Healthcare technology",
  "Industrial automation",
  "Autonomous systems",
  "Human-robot interaction",
  "Deep tech hardware & software",
];

// The same checks as the diligence checklist worksheet (src/content/worksheets.ts), side by side.
const STAGES = [
  {
    test: "The main question",
    early: "Does the technology work beyond a controlled demo?",
    scale: "Does performance repeat across customer sites?",
  },
  {
    test: "Technology",
    early: "Demo conditions, evaluation method, and what is proprietary versus third-party.",
    scale: "Performance across sites, users and edge cases, including failures and how they are handled.",
  },
  {
    test: "Data and IP",
    early: "Where the data comes from, access rights, quality and dependencies.",
    scale: "Security controls, monitoring and how updates and changes are managed.",
  },
  {
    test: "Team",
    early: "Who holds the critical knowledge, and which hires are missing.",
    scale: "Whether the engineering organisation can sustain delivery and growth.",
  },
  {
    test: "Delivery",
    early: "The next milestone, the experiment behind it and what would count as failure.",
    scale: "Integration effort per site, customer-specific engineering, supply and service capacity.",
  },
  {
    test: "Economics",
    early: "Customer validation and the assumptions behind the route to revenue.",
    scale: "Support, infrastructure and hardware costs, and how much revenue depends on a few customers.",
  },
];

const DueDiligencePage = () => (
  <>
    <PageMeta path="/due-diligence" />
    <PageHero
      breadcrumb={{ to: "/advisory", label: "Advisory" }}
      eyebrow="Advisory | Investors, acquirers & strategy teams"
      title="AI & robotics due diligence."
      lead="Technical due diligence on AI and robotics companies by Dr. Justinas Mišeikis, for VCs, corporate investors and acquirers in Switzerland and internationally. It tests the technical substance, deployment readiness and commercial assumptions behind an opportunity, from early stage to scale-up, and ends in a decision brief."
    >
      <Actions>
        <ButtonLink href={contactPath("diligence")}>Discuss an assessment</ButtonLink>
        <ButtonLink href="#stage" variant="secondary">
          Early stage or scale-up?
        </ButtonLink>
      </Actions>
    </PageHero>

    <section className="site-wrap pb-12 pt-10 md:pb-20" aria-labelledby="areas-title">
      <SectionHead id="areas-title" eyebrow="Assessment areas" title="What does technical due diligence cover?" />
      {AREAS.map((area, index) => (
        <ServiceRow key={area.title} number={`0${index + 1}`} title={area.title}>
          <p>{area.text}</p>
        </ServiceRow>
      ))}
    </section>

    <section className="section-y bg-muted" aria-labelledby="outputs-title">
      <div className="site-wrap">
        <SectionHead id="outputs-title" eyebrow="Typical outputs" title="What do you receive?" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          <RuleBlock title="Technical assessment">
            <p>Capabilities, deployment constraints, evidence gaps and technical risks.</p>
          </RuleBlock>
          <RuleBlock title="Management questions">
            <p>A focused set of questions and validation activities for the company and its technical team.</p>
          </RuleBlock>
          <RuleBlock title="Decision brief">
            <p>Findings connected to commercial assumptions and the next steps in your assessment.</p>
          </RuleBlock>
        </div>
      </div>
    </section>

    <section className="site-wrap section-y" aria-labelledby="coverage-title">
      <SectionHead id="coverage-title" eyebrow="Technical coverage" title="Which technologies can be assessed?" />
      <ul className="grid list-none grid-cols-1 border-t border-border p-0 xs:grid-cols-2 md:grid-cols-3">
        {COVERAGE.map((item) => (
          <li key={item} className="min-w-0 border-b border-border py-4 pr-4 text-[13px] text-foreground md:text-sm">
            {item}
          </li>
        ))}
      </ul>
      <Note title="Scope the assessment around your decision.">
        <p>
          Agree the depth, access to evidence, timetable and deliverables before work begins. Technical review of IP does not
          replace a legal opinion; specialist reviews can be defined as part of the broader process.
        </p>
      </Note>
    </section>

    <section id="stage" className="section-y bg-muted" aria-labelledby="stage-title">
      <div className="site-wrap">
        <SectionHead
          id="stage-title"
          eyebrow="For venture investors"
          title={
            <>
              How does due diligence differ between early stage and <span className="whitespace-nowrap">scale-up?</span>
            </>
          }
          intro="At an early stage, test the technical thesis and the next milestone. At scale-up, test whether delivery repeats across customers at a sustainable cost."
        />
        <CompareTable
          caption="Technical due diligence at early stage and at scale-up"
          columns={["What to test", "Early stage", "Scale-up"]}
          rows={STAGES.map((row) => ({ key: row.test, cells: [row.test, row.early, row.scale] }))}
        />
        <Actions>
          <ButtonLink href={worksheetPath("technical-diligence-checklist")}>Fill in the diligence checklist</ButtonLink>
          <ButtonLink href={worksheetPdf("technical-diligence-checklist")} download variant="secondary">
            Download checklist (PDF)
          </ButtonLink>
          <TextLink href="/technology-scouting">Find candidates first: technology scouting</TextLink>
        </Actions>
        <p className="fine mt-5 max-w-[70ch]">
          Use the checklist to define scope and evidence requests. Online answers stay in your browser. A public
          checklist is not an assessment of a specific company.
        </p>
        <p className="mt-6 text-[15px] text-muted-foreground">
          Related interview on TechDrive Zürich:{" "}
          <SmartLink href={VC_INTERVIEW.url} className="text-foreground underline underline-offset-4 hover:text-primary">
            {VC_INTERVIEW.title}
          </SmartLink>
          , with {VC_INTERVIEW.guest}.
        </p>
      </div>
    </section>

    <ContactCta
      title="What do you need to understand before committing?"
      lead="Tell me the kind of opportunity, your decision timeline and the technical questions you want to resolve."
      intent="diligence"
      label="Discuss an assessment"
    />
  </>
);

export default DueDiligencePage;
