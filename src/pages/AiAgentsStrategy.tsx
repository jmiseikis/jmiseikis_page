import PageMeta from "@/components/site/PageMeta";
import { EditorialMeta, GuideContents, StepList, Worksheet } from "@/components/site/guide";
import {
  Actions,
  ButtonLink,
  CompareTable,
  ContactCta,
  Eyebrow,
  Note,
  PageHero,
  RuleBlock,
  SectionHead,
  SmartLink,
  TextLink,
} from "@/components/site/primitives";
import { techdriveEpisode } from "@/content/media";
import { contactPath } from "@/lib/site";

// From the simplest approach to the most autonomous.
const APPROACHES = [
  {
    name: "Search",
    when: "People need to find a document or record that already exists.",
    example: "Locate the current version of a policy.",
    control: "Results follow each person's access rights.",
  },
  {
    name: "Rules-based automation",
    when: "Inputs are structured, and the same input must always give the same result.",
    example: "Match an invoice to its purchase order.",
    control: "Tested rules; exceptions go to a named owner.",
  },
  {
    name: "AI-assisted workflow",
    when: "The steps are known, but someone has to read or write text.",
    example: "Draft a support reply from the ticket history and the product manual.",
    control: "A person checks and approves before anything is sent.",
  },
  {
    name: "AI agent",
    when: "The steps differ from case to case, and the result can be checked.",
    example: "Investigate an order exception across several systems.",
    control: "Limited tools and permissions, logging, stop conditions and approval for every change.",
  },
];

// Illustrative workflow designs, not claims of previous client deployments.
const WORKFLOWS = [
  {
    title: "Internal knowledge & onboarding",
    question: "“Which policy applies, and where is the current procedure?”",
    facts: [
      ["Internal data", "Approved policies, procedures, product documentation and onboarding material in SharePoint, Confluence or Google Drive."],
      ["Work to support", "Find the current source, assemble a short answer and link to the exact material. Flag missing or conflicting information."],
      ["Human decision", "The document owner resolves conflicting policies. Access is checked for the employee asking, including restricted documents."],
      ["Pilot evidence", "Time to a verified answer, source accuracy and unanswered questions. Include outdated documents and access-denied cases in testing."],
    ],
  },
  {
    title: "Customer support & service",
    question: "“What happened before, and what should we do next?”",
    facts: [
      ["Internal data", "Ticket history, product manuals, known issues, service procedures and the relevant customer record in the CRM."],
      ["Work to support", "Classify the request, retrieve relevant troubleshooting steps, summarise prior context and draft a response with supporting evidence."],
      ["Human decision", "A service agent approves the reply and any warranty, refund or account change. Customer records remain scoped to the authorised account."],
      ["Pilot evidence", "Handling time including review, accepted drafts, repeat contacts and factual errors. Compare similar ticket types against the existing process."],
    ],
  },
  {
    title: "Sales proposals & RFPs",
    question: "“Can we answer this accurately without starting from scratch?”",
    facts: [
      ["Internal data", "Approved proposal answers, product specifications, security documentation, price rules and CRM opportunity context."],
      ["Work to support", "Match questions to approved answers, draft a response and highlight missing evidence or commitments that need an owner."],
      ["Human decision", "Sales and subject experts approve scope, pricing and claims before anything is sent. Confidential past customer material is excluded unless permitted."],
      ["Pilot evidence", "Preparation and review time, factual corrections, missed requirements and approval cycles. A faster draft alone is not the success measure."],
    ],
  },
  {
    title: "Procurement & operations",
    question: "“Why does this order or invoice need attention?”",
    facts: [
      ["Internal data", "Purchase orders, invoice records, supplier terms, ERP status, approval limits and the company's exception-handling policy."],
      ["Work to support", "Assemble the records, identify the mismatch, explain what evidence is missing and prepare the next action for the owner."],
      ["Human decision", "An authorised employee approves exceptions, payments and supplier changes. Existing rules handle deterministic checks where appropriate."],
      ["Pilot evidence", "Time to resolve exceptions, incorrect escalations, rework and audit completeness. Include missing records and conflicting values."],
    ],
  },
];

const PROCESS = [
  ["Trigger", "What starts the work? Who owns the result?"],
  ["Sources", "Which records and documents are needed?"],
  ["Work", "What is retrieved, compared or drafted?"],
  ["Approval", "Who checks exceptions and approves actions?"],
  ["Outcome", "Where is the result recorded and measured?"],
];

const PILOT_STEPS = [
  { title: "Agree the baseline", text: "Record current handling time, volume, error types, escalation rate and cost per completed case." },
  {
    title: "Define pass and stop criteria",
    text: "Set task-specific quality thresholds, access tests and acceptable review effort before evaluating the pilot. Include cases where the right response is to ask for help.",
  },
  {
    title: "Test realistic failures",
    text: "Use missing and outdated sources, conflicting records, unauthorised requests, misleading instructions inside documents and unavailable connected systems.",
  },
  {
    title: "Decide what earns a rollout",
    text: "Compare quality, adoption and full operating cost. Expand only after the agreed criteria are met and someone owns monitoring and exceptions.",
  },
];

const RUSHING_INTO_AI = techdriveEpisode(15);

const AiAgentsStrategy = () => (
  <>
    <PageMeta path="/ai-agents-strategy" />
    <PageHero
      breadcrumb={{ to: "/resources", label: "Resources" }}
      eyebrow="Practical guide | Enterprise AI"
      title="AI agents, AI workflows or simple rules?"
      lead="A practical guide by Dr. Justinas Mišeikis for operations, product and technology leaders who want to use AI on internal company data. It compares search, rules, AI-assisted workflows and AI agents, sets out four example workflows and ends with a blank brief for a measurable pilot."
    >
      <Actions>
        <ButtonLink href={contactPath("advisory")}>Discuss your workflow</ButtonLink>
        <ButtonLink href="#pilot-brief" variant="secondary">
          Get the pilot brief
        </ButtonLink>
      </Actions>
    </PageHero>
    <EditorialMeta path="/ai-agents-strategy" topic="Internal data & process design" />
    <GuideContents
      sections={[
        { id: "bottleneck-title", label: "Where work gets stuck" },
        { id: "approach-title", label: "Rules, workflow or agent" },
        { id: "workflows-title", label: "Example workflows" },
        { id: "data-title", label: "Process and data" },
        { id: "pilot-title", label: "Running a pilot" },
        { id: "deliverables-title", label: "What you get" },
        { id: "pilot-brief", label: "Pilot brief worksheet" },
      ]}
    />

    <section className="site-wrap section-y" aria-labelledby="bottleneck-title">
      <SectionHead
        id="bottleneck-title"
        eyebrow="Start with a real bottleneck"
        title="Where does work get stuck?"
        intro="Employees searching for the right document. Support teams rebuilding an answer. Sales copying last year's proposal. Operations chasing an exception. Each is a specific process to assess before choosing an AI tool."
      />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
        <RuleBlock title="Find the right information">
          <p>Give employees answers grounded in approved internal sources, with links they can check.</p>
        </RuleBlock>
        <RuleBlock title="Prepare the next step">
          <p>Turn scattered records into a draft, comparison or recommendation for the person doing the work.</p>
        </RuleBlock>
        <RuleBlock title="Act within agreed limits">
          <p>Define which updates can be automated and which need a named person's approval.</p>
        </RuleBlock>
      </div>
    </section>

    <section id="approach" className="site-wrap section-y border-t border-border" aria-labelledby="approach-title">
      <SectionHead
        id="approach-title"
        eyebrow="Choose the simplest approach"
        title="When should a workflow use rules instead of AI agents?"
        intro="Use rules when the inputs are structured and the result must be the same every time. Use an AI-assisted workflow when the steps are known but someone has to read or write text. Use an agent only when the steps differ from case to case and you can check the result. If search answers the question, stop there."
      />
      <CompareTable
        caption="Search, rules, AI-assisted workflows and AI agents compared"
        columns={["Approach", "Use it when", "Example", "What keeps it under control"]}
        rows={APPROACHES.map((item) => ({ key: item.name, cells: [item.name, item.when, item.example, item.control] }))}
      />
      <p className="fine mt-6 max-w-[80ch]">
        See also{" "}
        <SmartLink href="https://www.anthropic.com/engineering/building-effective-agents" className="underline underline-offset-4">
          Anthropic's guidance
        </SmartLink>{" "}
        on the trade-off between predictable workflows and more autonomous agents.
      </p>
    </section>

    <section id="workflows" className="section-y bg-muted" aria-labelledby="workflows-title">
      <div className="site-wrap">
        <SectionHead
          id="workflows-title"
          eyebrow="Four starting points"
          title="Which internal workflows suit AI?"
          intro="Illustrative workflow designs, not claims of previous client deployments. Select a process to see what an assessment would cover."
        />
        <div className="border-t border-border">
          {WORKFLOWS.map((workflow, index) => (
            <details key={workflow.title} className="group border-b border-border" open={index === 0}>
              <summary className="grid list-none grid-cols-[24px_minmax(0,1fr)_20px] items-start gap-3 py-6 md:grid-cols-[30px_minmax(0,1fr)_24px] md:gap-5 [&::-webkit-details-marker]:hidden">
                <span className="pt-1.5 text-xs font-semibold text-primary" aria-hidden="true">
                  0{index + 1}
                </span>
                <span className="min-w-0">
                  <strong className="block text-[21px] leading-tight tracking-[-0.025em] text-foreground md:text-[23px]">
                    {workflow.title}
                  </strong>
                  <small className="mt-2 block text-sm text-muted-foreground">{workflow.question}</small>
                </span>
                <span aria-hidden="true" className="text-2xl leading-none text-primary transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <dl className="mb-7 ml-9 grid grid-cols-1 gap-5 md:ml-12 md:mr-10 md:grid-cols-2 md:gap-x-10 md:gap-y-6">
                {workflow.facts.map(([term, detail]) => (
                  <div key={term} className="min-w-0">
                    <dt className="mb-1.5 text-xs font-bold text-primary">{term}</dt>
                    <dd className="text-[15px] leading-relaxed text-muted-foreground">{detail}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      </div>
    </section>

    <section id="data" className="site-wrap section-y" aria-labelledby="data-title">
      <SectionHead
        id="data-title"
        eyebrow="Before selecting a platform"
        title="Which process and data does it depend on?"
        intro="For one workflow, follow a real case from its trigger to its final outcome. Include the time spent waiting, checking and correcting."
      />
      <ol className="my-8 grid list-none grid-cols-1 p-0 md:grid-cols-3 md:gap-6 md:border-t-2 md:border-primary lg:grid-cols-5">
        {PROCESS.map(([title, text], index) => (
          <li
            key={title}
            className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-3 border-t border-border py-4 md:block md:border-t-0 md:pt-5"
          >
            <span className="text-xs font-semibold text-primary" aria-hidden="true">
              0{index + 1}
            </span>
            <h3 className="text-[19px] leading-tight md:mt-3">{title}</h3>
            <p className="col-start-2 mt-1 text-sm text-muted-foreground md:mt-2">{text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
        <article className="border-t border-border pt-6">
          <h3 className="text-[21px] leading-tight">What is the source of truth?</h3>
          <p className="mt-3 text-[15px] text-muted-foreground">
            Name the data owner, authoritative version, refresh cycle and missing fields. Read changing order or account status
            from its system of record; use documents for explanatory context.
          </p>
        </article>
        <article className="border-t border-border pt-6">
          <h3 className="text-[21px] leading-tight">Who may see and change what?</h3>
          <p className="mt-3 text-[15px] text-muted-foreground">
            Map existing user permissions to search results and actions. Define retention, hosting and logging requirements
            with the client's IT and data owners before selecting a deployment approach.
          </p>
        </article>
      </div>
      <p className="fine mt-6 max-w-[80ch]">
        Document-level access checks are an implementation requirement, not something a prompt can replace. See{" "}
        <SmartLink
          href="https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview"
          className="underline underline-offset-4"
        >
          Microsoft's access-control guidance
        </SmartLink>{" "}
        for one concrete example; feature maturity and connector coverage must be checked for the chosen platform.
      </p>
    </section>

    <section id="pilot" className="section-y bg-muted" aria-labelledby="pilot-title">
      <div className="site-wrap grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-20">
        <div>
          <Eyebrow>A bounded first pilot</Eyebrow>
          <h2 id="pilot-title" className="h2">
            How do you run a first AI pilot?
          </h2>
          <p className="mt-4 max-w-[50ch] text-muted-foreground">
            Take one team and one process. Start with a representative set of completed cases that the client is authorised
            to use, and compare the proposed workflow with the current process, including review and correction time.
          </p>
          <div className="mt-5">
            <TextLink href={RUSHING_INTO_AI.url}>Interview: {RUSHING_INTO_AI.title}</TextLink>
          </div>
        </div>
        <StepList steps={PILOT_STEPS} />
      </div>
    </section>

    <section id="deliverables" className="site-wrap section-y" aria-labelledby="deliverables-title">
      <SectionHead id="deliverables-title" eyebrow="What I help you produce" title="What does an assessment deliver?" />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
        <RuleBlock title="Opportunity & process map">
          <p>A prioritised shortlist of workflows, the current steps and handoffs, and a recommendation on where to start.</p>
        </RuleBlock>
        <RuleBlock title="Data & readiness assessment">
          <p>A source and system map, ownership and permissions, integration dependencies, and gaps that need fixing.</p>
        </RuleBlock>
        <RuleBlock title="Pilot & decision brief">
          <p>
            A scoped workflow, evaluation cases, cost assumptions, acceptance criteria and a handoff for your internal team or
            implementation partner.
          </p>
        </RuleBlock>
      </div>
      <Note title="Make the economics explicit.">
        <p>
          Time released = case volume × reduction in average handling time, including review and rework. Cash savings require
          an actual reduction in spend. Account for integration, licences, model usage, support and ongoing evaluation
          separately.
        </p>
      </Note>
      <Actions>
        <TextLink href="/advisory#internal-ai">How this fits into the advisory</TextLink>
      </Actions>
    </section>

    <Worksheet
      id="pilot-brief"
      title="Describe your first workflow."
      intro="Use the blank brief with your operations, IT and data owners. Start with the process and system names; sensitive company data is not needed for an initial conversation."
      items={[
        "What task repeats, and who owns it?",
        "Which systems and documents does it use?",
        "Where is time lost or quality inconsistent?",
        "What may AI draft, recommend or change?",
        "What would make a pilot worth continuing?",
      ]}
      slug="ai-workflow-pilot-brief"
    />

    <ContactCta
      title="Bring one process worth improving."
      lead="I can help assess the opportunity, map the data and define a pilot with useful decision criteria. Implementation responsibilities are agreed with your team or chosen delivery partner."
      intent="advisory"
      label="Discuss your workflow"
    />
  </>
);

export default AiAgentsStrategy;
