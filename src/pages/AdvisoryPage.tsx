import PageMeta from "@/components/site/PageMeta";
import WorkExamples from "@/components/site/WorkExamples";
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
import { ENGAGEMENT_FORMATS, SERVICES } from "@/content/services";
import { TECHDRIVE_URL, contactPath } from "@/lib/site";

const PROCESS = [
  { title: "Define the decision", text: "Clarify your objectives, context and the decisions you need to make." },
  { title: "Agree the scope", text: "Set the outputs, timing, working arrangements and fee before work starts." },
  { title: "Deliver and follow through", text: "Share findings, address questions and agree practical next steps." },
];

const PRACTICE = [
  {
    title: "Commercialisation & roadmaps",
    text: "Assess market needs, product direction and the technical work required to move research towards commercial use.",
  },
  {
    title: "Corporate innovation",
    text: "Structure AI adoption, corporate-startup collaboration and pilots around clear business questions.",
  },
  {
    title: "Startup advisory",
    text: "Focused support for deep tech founders on product direction, partnership readiness and research-to-market decisions.",
  },
];

const ADDITIONAL_CAPABILITIES = [
  "Product strategy and technical roadmap development",
  "Technology stack assessment and optimisation",
  "Go-to-market planning for deep tech products",
  "Corporate-startup partnership development",
  "Board advisory and stakeholder management",
  "Research-to-market transformation and enterprise AI adoption",
];

const AdvisoryPage = () => (
  <>
    <PageMeta path="/advisory" />
    <PageHero
      eyebrow="Advisory | Swiss ecosystem | International clients"
      title="AI and robotics advisory for companies and investors."
      lead="AI and robotics advisory by Dr. Justinas Mišeikis, for technology companies, investors and corporate teams in Switzerland and internationally. It covers market entry and Swiss partnerships, technology scouting, technical due diligence and AI for internal workflows. Every engagement starts with one decision and ends with agreed outputs."
    >
      <Actions>
        <ButtonLink href={contactPath("advisory")}>Discuss an engagement</ButtonLink>
        <ButtonLink href="#formats-title" variant="secondary">
          Compare formats
        </ButtonLink>
      </Actions>
    </PageHero>

    <section className="site-wrap pb-10 pt-10 md:pb-16" aria-labelledby="advisory-services-title">
      <SectionHead id="advisory-services-title" title="What does the advisory cover?" />
      {SERVICES.map((service) => (
        <ServiceRow key={service.id} id={service.id} number={service.number} title={service.title} fine={service.audience}>
          <p>{service.description}</p>
          <ul>
            {service.outputs.map((output) => (
              <li key={output}>{output}</li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            <TextLink href={contactPath(service.cta.intent)}>{service.cta.label}</TextLink>
            {service.pages.map((page) => (
              <TextLink key={page.href} href={page.href}>
                {page.label}
              </TextLink>
            ))}
          </div>
        </ServiceRow>
      ))}

      <Note title="Research and preparation, with relevant connections.">
        <p>
          As Founder and Host of{" "}
          <SmartLink href={TECHDRIVE_URL} className="underline underline-offset-4 hover:text-primary">
            TechDrive Zürich
          </SmartLink>
          , I speak with founders, researchers, investors and operators in Swiss AI and robotics. I also have
          relationships with selected Swiss and international VCs. Where there is a relevant fit, I can explore
          introductions alongside scouting, assessment and preparation. Introductions, partnership interest and investment
          decisions depend on the parties involved.
        </p>
      </Note>
    </section>

    <WorkExamples />

    <section className="section-y bg-muted" aria-labelledby="formats-title">
      <div className="site-wrap">
        <SectionHead id="formats-title" eyebrow="Engagement formats" title="Which format fits your question?" />
        <CompareTable
          caption="Engagement formats compared"
          columns={["Format", "Choose it when", "What we agree first"]}
          rows={ENGAGEMENT_FORMATS.map((format) => ({
            key: format.title,
            cells: [
              format.href ? (
                <SmartLink href={format.href} className="underline underline-offset-4 hover:text-primary">
                  {format.title}
                </SmartLink>
              ) : (
                format.title
              ),
              format.fits,
              format.agreed,
            ],
          }))}
        />
        <p className="fine mt-6 max-w-[80ch]">
          For event representation, sponsorship, tickets, travel and production costs are agreed separately. Speaking
          opportunities and introductions depend on the relevant participants or organisers.
        </p>
      </div>
    </section>

    <section className="site-wrap section-y" aria-labelledby="process-title">
      <SectionHead id="process-title" eyebrow="How we work" title="How does an engagement start?" />
      <ol className="grid list-none grid-cols-1 gap-8 p-0 md:grid-cols-3 md:gap-10">
        {PROCESS.map((step, index) => (
          <li key={step.title} className="min-w-0">
            <p className="mb-3 text-xs font-semibold text-primary" aria-hidden="true">
              0{index + 1}
            </p>
            <h3 className="text-[21px] leading-tight">{step.title}</h3>
            <p className="mt-3 text-[15px] text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 max-w-[70ch] text-muted-foreground">
        To start, use the contact form: describe the decision, your timing and the main uncertainty. I reply by email
        to say whether and how the work could be scoped. There is also a short{" "}
        <SmartLink href="/de" hrefLang="de" className="underline underline-offset-4 hover:text-primary">
          German overview
        </SmartLink>{" "}
        of these services.
      </p>
    </section>

    <section className="site-wrap section-y border-t border-border" aria-labelledby="practice-title">
      <SectionHead id="practice-title" eyebrow="Strategy in practice" title="Where else can I support your team?" />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
        {PRACTICE.map((item) => (
          <RuleBlock key={item.title} title={item.title}>
            <p>{item.text}</p>
          </RuleBlock>
        ))}
      </div>
      <details className="mt-10 border-y border-border">
        <summary className="py-5 text-[15px] font-semibold text-foreground">Additional strategy capabilities</summary>
        <ul className="list-disc space-y-1.5 pb-7 pl-5 text-muted-foreground">
          {ADDITIONAL_CAPABILITIES.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
    </section>

    <ContactCta
      title="What would a useful engagement resolve?"
      lead="Share your priorities, timeframe and the decision you need to make. We then agree the scope, outputs and timing."
      intent="advisory"
      label="Discuss a project"
    />
  </>
);

export default AdvisoryPage;
