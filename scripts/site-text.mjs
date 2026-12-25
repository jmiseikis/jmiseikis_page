// Text versions of the site for the build: Markdown of the rendered pages, llms.txt, llms-full.txt and sitemap.xml.
// Everything comes from the pages and content files themselves, so these files cannot say anything the site does not.
import { createHash } from "node:crypto";
import { JSDOM } from "jsdom";

/** The <main> element of a rendered page, without the notes that only visitors without JavaScript see. */
export const parseMain = (html) => {
  const main = new JSDOM(html).window.document.querySelector("main");
  main?.querySelectorAll("noscript").forEach((note) => note.remove());
  return main;
};

// Navigation, controls, pictures, invented examples and closing calls to action say nothing about a page's subject.
const SKIP =
  "nav, form, label, select, button, script, style, svg, picture, img, figure, [hidden], [aria-hidden='true'], [role='status'], [data-cta], [data-example]";
const NEW_TAB_NOTE = /\s*\(opens in a new tab\)\s*/g;
const clean = (text) => text.replace(/\s+/g, " ");
const isElement = (node) => node.nodeType === 1;

/** Links that only make sense on the page itself: the contact form, jumps within the page and video stills. */
const isPageControl = (link) => /^(#|\/\?enquiry=)/.test(link.getAttribute("href")) || link.querySelector("img");

/** The separate texts inside a link, such as the title, description and note of a directory row. */
const linkParts = (node, site) => {
  const children = [...node.children].filter((child) => !child.matches(SKIP) && child.textContent.replace(NEW_TAB_NOTE, "").trim());
  const hasOwnText = [...node.childNodes].some((child) => child.nodeType === 3 && child.data.trim());
  if (hasOwnText || !children.length) return [clean(inlineChildren(node, site).replace(NEW_TAB_NOTE, "")).trim()];
  if (children.length === 1) return linkParts(children[0], site);
  return children.map((child) => textOf(child, site));
};

const inline = (node, site) => {
  if (node.nodeType === 3) return clean(node.data);
  if (!isElement(node) || node.matches(SKIP)) return "";
  if (node.matches("br")) return " ";
  if (node.matches("a[href]")) {
    const [label, ...details] = linkParts(node, site);
    if (!label) return "";
    if (isPageControl(node)) return node.closest("p") ? label : "";
    const target = `[${label}](${new URL(node.getAttribute("href"), site).href})`;
    return details.length ? `${target}: ${details.join(" ")}` : target;
  }
  const text = inlineChildren(node, site);
  return node.matches("strong, b") && text.trim() ? `**${text.trim()}**${/\s$/.test(text) ? " " : ""}` : text;
};

const inlineChildren = (node, site) => {
  let text = "";
  let previous;
  for (const child of node.childNodes) {
    const part = inline(child, site);
    if (!part) continue;
    // Neighbouring elements are laid out apart on the page even when no space stands between them.
    if (previous && isElement(previous) && isElement(child) && !/\s$/.test(text)) text += text.endsWith("**") ? ": " : " ";
    text += part;
    previous = child;
  }
  return text;
};

const textOf = (node, site) => clean(inline(node, site)).trim();

const table = (node, site) => {
  const rows = [...node.querySelectorAll("tr")].map((row) =>
    [...row.querySelectorAll("th, td")].map((cell) => textOf(cell, site).replace(/\|/g, "\\|")),
  );
  const line = (cells) => `| ${cells.join(" | ")} |`;
  return [line(rows[0]), line(rows[0].map(() => "---")), ...rows.slice(1).map(line)].join("\n");
};

const definitions = (node, site) => {
  const lines = [];
  for (const entry of node.querySelectorAll("dt, dd")) {
    const text = textOf(entry, site);
    if (!text) continue;
    if (entry.matches("dt")) lines.push(`- **${text.replace(/:$/, "")}:**`);
    else lines[lines.length - 1] += ` ${text}`;
  }
  return lines.join("\n");
};

// A video card is one line: linked title, then episode, date and guest.
const isVideoCard = (node) => node.matches("article") && node.querySelector("a img") && node.querySelector("h3");
const videoLine = (card, site) => {
  const details = [...card.querySelectorAll("p")].map((entry) => textOf(entry, site)).filter(Boolean);
  const link = new URL(card.querySelector("a").getAttribute("href"), site).href;
  return `- [${textOf(card.querySelector("h3"), site)}](${link})${details.length ? `: ${details.join(", ")}` : ""}`;
};

const isHeading = (block) => block.startsWith("#");

/** Markdown blocks of a rendered element. Headings move one level down, below the page name. */
const blocks = (node, site) => {
  if (node.matches(SKIP) || node.matches(".sr-only")) return [];
  const heading = node.tagName.match(/^H([1-6])$/);
  if (heading) return [`${"#".repeat(Math.min(6, Number(heading[1]) + 1))} ${textOf(node, site)}`];
  if (isVideoCard(node)) return [videoLine(node, site)];
  if (node.matches("table")) return [table(node, site)];
  if (node.matches("dl")) return [definitions(node, site)];
  if (node.matches("summary")) {
    const title = node.querySelector("strong");
    return title ? [`#### ${textOf(title, site).replace(/\*\*/g, "")}`, textOf(node.querySelector("small"), site)] : [`**${textOf(node, site)}**`];
  }
  if (node.matches("ul, ol")) {
    const items = [...node.children].map((item) => blocks(item, site).filter(Boolean)).filter((item) => item.length);
    // Items with their own headings are written out as blocks; everything else stays a list.
    if (items.some((item) => item.some(isHeading))) return items.flat();
    const lines = items.map((item, index) => `${node.matches("ol") ? `${index + 1}.` : "-"} ${item.join(", ")}`);
    return [lines.join("\n")];
  }
  const children = [...node.children];
  if (children.length && children.every(isVideoCard)) return [children.map((card) => videoLine(card, site)).join("\n")];
  // The small line above a main heading only repeats the section; elsewhere it carries dates or names.
  if (node.matches(".eyebrow") && /^H[12]$/.test(node.nextElementSibling?.tagName ?? "")) return [];
  if (node.matches("p") || !node.querySelector("p, h1, h2, h3, h4, ul, ol, dl, table, div, section, article, summary")) {
    const links = children.filter((child) => child.matches("a[href]") && !isPageControl(child));
    if (links.length > 1 && !node.matches("p")) return [links.map((link) => `- ${textOf(link, site)}`).join("\n")];
    return [textOf(node, site)].filter(Boolean);
  }
  const content = children.flatMap((child) => blocks(child, site));
  // A date or label printed above the heading of an article or step belongs to it, not to the text before.
  const first = content.findIndex(isHeading);
  if (first > 0 && node.matches("article, li")) return [content[first], ...content.slice(0, first), ...content.slice(first + 1)];
  return content;
};

export const toMarkdown = (main, site) => blocks(main, site).filter(Boolean).join("\n\n");

/** A worksheet from its definition: the page itself is a form, so its Markdown would lose the questions. */
const worksheetMarkdown = (sheet, site) => {
  const field = (item) => {
    const details = {
      choice: () => item.options.map((option) => `- ${option}`),
      checklist: () => item.items.map((entry) => `- ${entry}`),
      rows: () => item.columns.map((column) => `- ${column.label}${column.options ? ` (${column.options.join(" / ")})` : ""}`),
    }[item.type]?.();
    return [`### ${item.label}`, item.prompt, details?.join("\n")].filter(Boolean).join("\n\n");
  };
  return [
    `## ${sheet.title}`,
    sheet.summary,
    `Blank PDF: ${site.SITE}${site.worksheetPdf(sheet.slug)}`,
    ...sheet.fields.map(field),
    sheet.note,
  ].join("\n\n");
};

const facts = ({ identity, links, SITE }) => [
  "- Works with: technology companies, corporate teams and investors in Switzerland, the DACH region and internationally.",
  "- Services: market entry and Swiss partnerships, technology and startup scouting, technical due diligence, AI for internal data and workflows, and Swiss presence and event representation.",
  "- Speaks about: physical AI, robotics, corporate-startup collaboration and how to evaluate AI and robotics, in keynotes, panels and executive workshops.",
  `- Current roles: ${identity.fullRole}; ${identity.podcastRole}.`,
  `- Credentials: PhD in robotics and computer vision (University of Oslo), Executive MBA (Quantic School of Business and Technology), ${identity.papers} peer-reviewed papers, ${identity.citations} citations and ${identity.patents} patents.`,
  "- Language: all advisory work, workshops and talks are delivered in English.",
  `- Profiles: [LinkedIn](${links.LINKEDIN_URL}), [Google Scholar](${links.SCHOLAR_URL}), [Google Patents](${links.PATENTS_URL}), [Sony AI](${links.SONY_AI_PROFILE_URL}), [YouTube](${links.YOUTUBE_CHANNEL_URL}), [Premium Speakers](${links.PREMIUM_SPEAKERS_URL}).`,
  `- Contact: [project enquiry](${SITE}${links.contactPath("advisory")}) or [speaking enquiry](${SITE}${links.SPEAKING_CONTACT_PATH}).`,
];

const intro = (site) => [
  `# ${site.identity.name}`,
  "",
  `> ${site.identity.summary}. ${site.identity.fullRole} and ${site.identity.podcastRole}.`,
  "",
  ...facts(site),
];

/** llms.txt: who this is and what to read, with one sentence per page. */
export function buildLlms(site) {
  const page = (path) => {
    const { label, description } = site.routeMeta(path);
    return `- [${label}](${site.pageUrl(path)}): ${description}`;
  };
  const guides = site.ROUTE_PATHS.filter((path) => site.routeMeta(path).article);
  const section = (title, lines) => ["", `## ${title}`, "", ...lines];
  return [
    ...intro(site),
    ...section("Services", ["/advisory", "/technology-scouting", "/due-diligence"].map(page)),
    ...section("Speaking and media", [
      page("/speaking"),
      `- [TechDrive Zürich](${site.links.TECHDRIVE_URL}): Interview and podcast series founded and hosted by ${site.identity.name}, with founders, researchers, investors and operators in Swiss AI, robotics and deep tech.`,
      `- [TechDrive Zürich episodes](${site.links.TECHDRIVE_EPISODES_URL}): All interviews, each with its own page.`,
    ]),
    ...section("Guides", guides.map(page)),
    ...section("Worksheets", site.WORKSHEET_LIST.map((sheet) => page(site.worksheetPath(sheet.slug)))),
    ...section("Directories and tools on TechDrive", site.MOVED_PAGES.map((entry) => `- [${entry.title}](${entry.to}): ${entry.description}`)),
    ...section("About and research", ["/about", "/publications", "/resources"].map(page)),
    ...section("Optional", [
      `- [Full text of the site](${site.SITE}/llms-full.txt): The pages above as one Markdown file.`,
      page("/de"),
      page("/privacy"),
      page("/terms"),
      "",
    ]),
  ].join("\n");
}

/** llms-full.txt: the pages as Markdown, taken from the rendered HTML. */
export function buildLlmsFull(site, mains) {
  const paths = site.ROUTE_PATHS.filter((path) => site.isIndexed(path) && !["/de", "/privacy", "/terms"].includes(path));
  const sheets = new Map(site.WORKSHEET_LIST.map((sheet) => [site.worksheetPath(sheet.slug), sheet]));
  const pages = paths.map((path) => {
    const body = sheets.has(path) ? worksheetMarkdown(sheets.get(path), site) : toMarkdown(mains.get(path), site.SITE);
    // The page address goes right below its heading, so a quoted section keeps its source.
    const [title, ...rest] = body.split("\n\n");
    if (!isHeading(title)) throw new Error(`${path} does not start with its heading`);
    return [title, `Source: ${site.pageUrl(path)}`, ...rest].join("\n\n");
  });
  const directories = site.MOVED_PAGES.map((entry) => `- [${entry.title}](${entry.to}): ${entry.description}`);
  return `${[intro(site).join("\n"), ...pages, `## Directories and tools on TechDrive\n\n${directories.join("\n")}`].join("\n\n")}\n`;
}

/** Fingerprint of what a page says and links to, ignoring markup and styling. */
export const contentHash = (main) => {
  const links = [...main.querySelectorAll("a[href]")].map((link) => link.getAttribute("href"));
  return createHash("sha256").update([clean(main.textContent).trim(), ...links].join("\n")).digest("hex").slice(0, 16);
};

const escapeXml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** sitemap.xml with the date each page's content last changed. */
export function buildSitemap(site, dates) {
  const url = (path) => {
    const alternates = site.hasAlternates(path)
      ? Object.entries(site.ALTERNATES).map(
          ([language, href]) => `    <xhtml:link rel="alternate" hreflang="${language}" href="${escapeXml(site.pageUrl(href))}" />\n`,
        )
      : [];
    return `  <url>\n    <loc>${escapeXml(site.pageUrl(path))}</loc>\n${alternates.join("")}    <lastmod>${dates[path].date}</lastmod>\n  </url>\n`;
  };
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${site.ROUTE_PATHS.filter(site.isIndexed).map(url).join("")}</urlset>
`;
}
