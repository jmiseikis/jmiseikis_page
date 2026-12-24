import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { contactPath, type EnquiryIntent } from "@/lib/site";

const isExternal = (href: string) => /^https?:\/\//i.test(href);
// Static files such as /gza-robotics-map.pdf must bypass the client router.
const isStaticFile = (href: string) => /\.(pdf|txt|png|jpe?g|webp|svg|xml)$/i.test(href.split(/[?#]/)[0]);

type LinkTarget = {
  /** Internal route ("/advisory", "/?enquiry=speaking#contact"), in-page hash ("#brief") or absolute URL. */
  href: string;
  children: ReactNode;
  className?: string;
  /** For same-origin files such as worksheets: renders a plain <a download>. */
  download?: boolean;
  /** Language of the linked page when it differs from this one. */
  hrefLang?: string;
  "aria-label"?: string;
};

/** Renders a router link, an in-page anchor, a download or a new-tab external link as appropriate. */
export const SmartLink = ({ href, children, className, download, ...rest }: LinkTarget) => {
  if (download) {
    return (
      <a href={href} download className={className} {...rest}>
        {children}
      </a>
    );
  }
  if (isExternal(href) || isStaticFile(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
        {children}
        <span className="sr-only" lang="en">
          {" "}
          (opens in a new tab)
        </span>
      </a>
    );
  }
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className} {...rest}>
      {children}
    </Link>
  );
};

const Arrow = ({ download }: { download?: boolean }) => (
  <span aria-hidden="true" className="shrink-0 text-[19px] leading-none">
    {download ? "↓" : "↗"}
  </span>
);

export const ButtonLink = ({
  variant = "primary",
  className,
  children,
  ...props
}: LinkTarget & { variant?: "primary" | "secondary" }) => (
  <SmartLink
    {...props}
    className={cn(
      "inline-flex min-h-12 max-w-full items-center justify-between gap-4 border px-4 py-3 text-[13px] font-semibold leading-snug no-underline transition-colors max-[374px]:w-full md:gap-5 md:px-5 md:text-sm",
      variant === "primary"
        ? "border-primary bg-primary text-primary-foreground hover:border-foreground hover:bg-foreground hover:text-background"
        : "border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background",
      className,
    )}
  >
    <span>{children}</span>
    <Arrow download={props.download} />
  </SmartLink>
);

export const TextLink = ({ className, children, arrow = true, ...props }: LinkTarget & { arrow?: boolean }) => (
  <SmartLink {...props} className={cn("text-link", className)}>
    <span>{children}</span>
    {arrow && (
      <span aria-hidden="true" className="text-[12px]">
        {props.download ? "↓" : "↗"}
      </span>
    )}
  </SmartLink>
);

export const Actions = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("mt-7 flex flex-wrap items-center gap-x-4 gap-y-3", className)}>{children}</div>
);

export const Eyebrow = ({
  children,
  className,
  as: Tag = "p",
}: {
  children: ReactNode;
  className?: string;
  as?: "p" | "span";
}) => <Tag className={cn("eyebrow mb-4 block", className)}>{children}</Tag>;

export const PageHero = ({
  eyebrow,
  title,
  lead,
  breadcrumb,
  children,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  breadcrumb?: { to: string; label: string };
  children?: ReactNode;
}) => (
  <section className="site-wrap border-b border-border pb-9 pt-10 md:pb-14 md:pt-[70px]">
    {breadcrumb && (
      <nav aria-label="Breadcrumb" className="mb-7">
        <Link
          to={breadcrumb.to}
          className="inline-flex min-h-6 items-center text-xs text-muted-foreground no-underline hover:text-primary"
        >
          <span aria-hidden="true">←&nbsp;</span>
          {breadcrumb.label}
        </Link>
      </nav>
    )}
    <Eyebrow>{eyebrow}</Eyebrow>
    <h1 className="max-w-[20ch] text-[34px] leading-[1.08] tracking-[-0.035em] [overflow-wrap:break-word] xs:text-[38px] md:text-[clamp(2.6rem,4.6vw,4rem)]">
      {title}
    </h1>
    {lead && <p className="lead mt-5 md:max-w-[67ch]">{lead}</p>}
    {children}
  </section>
);

export const SectionHead = ({
  eyebrow,
  title,
  intro,
  id,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
  className?: string;
}) => (
  <div className={cn("mb-6 md:mb-10", className)}>
    {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
    <h2 id={id} className="h2">
      {title}
    </h2>
    {intro && <p className="mt-4 max-w-[62ch] text-muted-foreground">{intro}</p>}
  </div>
);

/**
 * Ruled service row: number, heading block, detail. On phones the number column stays narrow and the third
 * child (whatever element it is) spans the text column below the heading.
 */
export const ServiceRow = ({
  number,
  title,
  fine,
  children,
  id,
  headingLevel = "h3",
}: {
  number: string;
  title: ReactNode;
  fine?: ReactNode;
  children: ReactNode;
  id?: string;
  headingLevel?: "h2" | "h3";
}) => {
  const Heading = headingLevel;
  return (
    <article
      id={id}
      className="grid grid-cols-[25px_minmax(0,1fr)] items-start gap-x-3 gap-y-3 border-t border-border py-6 md:grid-cols-[30px_minmax(0,1fr)_minmax(0,1.4fr)] md:gap-x-5 md:py-8 lg:grid-cols-[44px_minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-x-6 [&>*:nth-child(3)]:col-start-2 md:[&>*:nth-child(3)]:col-start-auto"
    >
      <span className="pt-1 text-xs font-semibold tracking-[0.04em] text-primary" aria-hidden="true">
        {number}
      </span>
      <div className="min-w-0">
        <Heading className="text-[21px] leading-tight md:text-[22px]">{title}</Heading>
        {fine && <p className="fine mt-2 md:mt-3">{fine}</p>}
      </div>
      <div className="min-w-0 text-[15px] text-muted-foreground md:text-base [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ul]:text-[14px] md:[&_ul]:text-[15px]">
        {children}
      </div>
    </article>
  );
};

/** Column with a red top rule, used for formats, outputs and compact explainer blocks. */
export const RuleBlock = ({
  id,
  title,
  children,
  eyebrow,
}: {
  id?: string;
  title: ReactNode;
  children: ReactNode;
  eyebrow?: ReactNode;
}) => (
  <article id={id} className="min-w-0 border-t-2 border-primary pt-5">
    {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
    <h3 className="text-[21px] leading-tight">{title}</h3>
    <div className="mt-3 text-[15px] text-muted-foreground [&>p+p]:mt-3">{children}</div>
  </article>
);

/**
 * Comparison table. The first cell of each row is its heading. On phones each row becomes a stacked block with the
 * column names as labels; the explicit roles keep it a table for screen readers when the layout changes.
 */
export const CompareTable = ({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: { key: string; cells: ReactNode[] }[];
}) => (
  <table role="table" className="w-full table-fixed border-collapse text-left text-[15px] max-md:block">
    <caption className="sr-only">{caption}</caption>
    <thead role="rowgroup" className="max-md:sr-only">
      <tr role="row" className="border-b-2 border-primary">
        {columns.map((column) => (
          <th key={column} role="columnheader" scope="col" className="eyebrow py-3 pr-6 align-bottom">
            {column}
          </th>
        ))}
      </tr>
    </thead>
    <tbody role="rowgroup" className="max-md:block max-md:border-t-2 max-md:border-primary">
      {rows.map(({ key, cells: [head, ...cells] }) => (
        <tr key={key} role="row" className="border-b border-border align-top max-md:block max-md:py-5">
          <th
            role="rowheader"
            scope="row"
            className="font-semibold leading-snug text-foreground max-md:block max-md:text-[19px] md:py-5 md:pr-6"
          >
            {head}
          </th>
          {cells.map((cell, index) => (
            <td
              key={columns[index + 1]}
              role="cell"
              data-label={columns[index + 1]}
              className="text-muted-foreground max-md:block max-md:pt-3 max-md:before:mb-0.5 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-foreground max-md:before:content-[attr(data-label)] md:py-5 md:pr-6"
            >
              {cell}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

/** Highlighted aside with a red side rule, for qualifications and important context. */
export const Note = ({ title, children, className }: { title?: ReactNode; children: ReactNode; className?: string }) => (
  <div className={cn("mt-8 border-l-[3px] border-primary bg-muted px-5 py-5 md:px-7 md:py-6", className)}>
    {title && <h3 className="text-lg leading-tight">{title}</h3>}
    <div className={cn("text-sm text-muted-foreground [&>p+p]:mt-3", title && "mt-3")}>{children}</div>
  </div>
);

/** Closing call to action used at the end of most pages. Links to the protected form on the home page. */
export const ContactCta = ({
  title,
  lead,
  intent,
  label,
  eyebrow = "Next step",
}: {
  title: ReactNode;
  lead: ReactNode;
  intent: EnquiryIntent;
  label: string;
  eyebrow?: ReactNode;
}) => (
  <section className="section-y border-t-[3px] border-primary bg-muted" data-cta="">
    <div className="site-wrap grid gap-8 md:grid-cols-2 md:gap-20">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="h2">{title}</h2>
      </div>
      <div>
        <p className="lead">{lead}</p>
        <Actions>
          <ButtonLink href={contactPath(intent)}>{label}</ButtonLink>
        </Actions>
      </div>
    </div>
  </section>
);
