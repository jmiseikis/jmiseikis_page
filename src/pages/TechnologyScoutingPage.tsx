import EpisodeList from "@/components/site/EpisodeList";
import FaqSection from "@/components/site/FaqSection";
import PageMeta from "@/components/site/PageMeta";
import { StepList } from "@/components/site/guide";
import {
  Actions,
  ButtonLink,
  CompareTable,
  ContactCta,
  Eyebrow,
  PageHero,
  RuleBlock,
  SectionHead,
  TextLink,
} from "@/components/site/primitives";
import { worksheetPath } from "@/content/worksheets";
import { movedUrl } from "@/lib/moved";
import { contactPath } from "@/lib/site";

// Built from what the site already describes: the scouting service, the scouting brief worksheet, the ecosystem guide
// and the corporate-startup talk.
const STEPS = [
  {
    title: "Write the search brief",
    text: "The problem to solve or the investment thesis, the capability you need, stage, geography, exclusions and what would count as evidence.",
  },
  {
    title: "Search the right places",
    text: "University research groups and spin-offs, startup programmes, applied R&D sites, directories and events, starting in Switzerland.",
  },
  {
    title: "Screen against the evidence",
    text: "Each candidate is checked for technical fit, commercial fit, stage and the largest open question. A listing or a funding announcement is a lead, not proof.",
  },
  {
    title: "Prepare the approach",
    text: "A reason to speak, the questions to ask and the next step for each candidate. Introductions are made only when both sides agree.",
  },
];

const COMPARISON = [
  {
    question: "What it answers",
    scouting: "Which companies or research teams could solve this problem or fit this thesis?",
    diligence: "Does this company's technology hold up, and what could stop it?",
  },
  { question: "Where it starts", scouting: "A problem, a capability or an investment thesis.", diligence: "One named company." },
  {
    question: "What it looks at",
    scouting: "Public sources, the ecosystem and first conversations.",
    diligence: "Demonstrations, data, systems, deployments and the team, within the access agreed.",
  },
  { question: "What you receive", scouting: "An assessed shortlist with a reason to approach each candidate.", diligence: "A decision brief with evidence, risks and open questions." },
  { question: "What comes next", scouting: "First meetings, a pilot or due diligence.", diligence: "Invest, partner, ask for more evidence or stop." },
];

const TechnologyScoutingPage = () => (
  <>
    <PageMeta path="/technology-scouting" />
    <PageHero
      breadcrumb={{ to: "/advisory", label: "Advisory" }}
      eyebrow="Advisory | Corporate teams, technology companies & investors"
      title="Technology and startup scouting in Switzerland."
      lead="Technology and startup scouting by Dr. Justinas Mišeikis, for corporate innovation teams, technology companies and investors looking for Swiss AI, robotics and deep tech. It turns a problem or an investment thesis into an assessed shortlist, with the evidence, the open questions and a reason to approach each candidate."
    >
      <Actions>
        <ButtonLink href={contactPath("scouting")}>Discuss a scouting brief</ButtonLink>
        <ButtonLink href={worksheetPath("technology-scouting-brief")} variant="secondary">
          Start with the free brief
        </ButtonLink>
      </Actions>
    </PageHero>

    <section className="site-wrap section-y" aria-labelledby="scouting-outputs-title">
      <SectionHead id="scouting-outputs-title" eyebrow="Typical outputs" title="What does a scouting project produce?" />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
        <RuleBlock title="A search brief">
          <p>The problem or thesis, the must-haves, the exclusions and the evidence that would qualify a candidate.</p>
        </RuleBlock>
        <RuleBlock title="An assessed shortlist">
          <p>Startups, research groups or partners with sources, technical and commercial fit, and the main uncertainty.</p>
        </RuleBlock>
        <RuleBlock title="A next step">
          <p>Whom to approach first, what to ask, and whether a pilot, a partnership or due diligence comes next.</p>
        </RuleBlock>
      </div>
    </section>

    <section className="section-y bg-muted" aria-labelledby="scouting-steps-title">
      <div className="site-wrap grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-20">
        <div>
          <Eyebrow>How it works</Eyebrow>
          <h2 id="scouting-steps-title" className="h2">
            How does the search work?
          </h2>
          <p className="mt-4 max-w-[50ch] text-muted-foreground">
            I did technology scouting and analysis at Sony from 2021 to 2024, and I interview founders, researchers and
            investors as Founder and Host of TechDrive Zürich.
          </p>
          <div className="mt-5">
            <TextLink href="/about">More about my background</TextLink>
          </div>
        </div>
        <StepList steps={STEPS} />
      </div>
    </section>

    <section className="site-wrap section-y" aria-labelledby="scouting-compare-title">
      <SectionHead
        id="scouting-compare-title"
        eyebrow="Choose the right service"
        title="Technology scouting or due diligence?"
        intro="Scouting finds and compares candidates. Due diligence tests one of them in depth."
      />
      <CompareTable
        caption="Technology scouting and technical due diligence compared"
        columns={["Question", "Technology scouting", "Technical due diligence"]}
        rows={COMPARISON.map((row) => ({ key: row.question, cells: [row.question, row.scouting, row.diligence] }))}
      />
      <Actions>
        <TextLink href="/due-diligence">Technical due diligence</TextLink>
      </Actions>
    </section>

    <section className="section-y bg-muted" aria-labelledby="scouting-collaboration-title">
      <div className="site-wrap grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-20">
        <div>
          <Eyebrow>From shortlist to collaboration</Eyebrow>
          <h2 id="scouting-collaboration-title" className="h2">
            What makes corporate-startup collaboration work?
          </h2>
          <p className="mt-4 max-w-[50ch] text-muted-foreground">
            Agree three things before the pilot: what it should prove, who decides and by when, and what happens if it
            works. Mismatched incentives and expectations are easier to settle at the start.
          </p>
          <Actions>
            <TextLink href="/speaking#corporate-startup-collaboration">My talk on this topic</TextLink>
          </Actions>
        </div>
        <EpisodeList numbers={[16, 11, 3]} className="self-start" />
      </div>
    </section>

    <section className="site-wrap section-y" aria-labelledby="scouting-self-title">
      <SectionHead id="scouting-self-title" eyebrow="Do it yourself" title="Where can you start on your own?" />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
        <RuleBlock title="Read the ecosystem guide">
          <p>Which Swiss organisation helps with which question, from research to innovation support.</p>
          <div className="mt-4">
            <TextLink href="/swiss-ai-robotics-ecosystem">Swiss AI & robotics ecosystem guide</TextLink>
          </div>
        </RuleBlock>
        <RuleBlock title="Search the directories">
          <p>Robotics organisations, investors and events, published on TechDrive.</p>
          <div className="mt-4 flex flex-col items-start gap-2.5">
            <TextLink href={movedUrl("/gza-robotics")}>Robotics in the Greater Zurich Area</TextLink>
            <TextLink href={movedUrl("/swiss-vcs")}>Swiss VCs and funds</TextLink>
            <TextLink href={movedUrl("/tech-events")}>Swiss technology events</TextLink>
          </div>
        </RuleBlock>
        <RuleBlock title="Fill in the brief">
          <p>Set the thesis, scope and evidence threshold before collecting names. Free, online or as a PDF.</p>
          <div className="mt-4">
            <TextLink href={worksheetPath("technology-scouting-brief")}>Technology scouting brief</TextLink>
          </div>
        </RuleBlock>
      </div>
    </section>

    <FaqSection path="/technology-scouting" title="Scouting in short." />

    <ContactCta
      eyebrow="Technology scouting"
      title="What are you looking for?"
      lead="Tell me the technology or partner you need, why, and when you have to decide. I reply by email to say whether and how I can help."
      intent="scouting"
      label="Discuss a scouting brief"
    />
  </>
);

export default TechnologyScoutingPage;
