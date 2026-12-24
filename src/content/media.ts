export interface VideoItem {
  id: string;
  title: string;
  description?: string;
  url: string;
  thumbnail: string;
  publishedAt: string;
  isShort: boolean;
  views?: number;
  /** TechDrive Zürich only: episode number and guest. */
  number?: number;
  guest?: string;
}

const video = (id: string, title: string, publishedAt: string, isShort = false): VideoItem => ({
  id,
  title,
  url: isShort ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
  thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  publishedAt,
  isShort,
});

/** Stage recording featured at the top of /speaking. It is a talk recording, not an edited showreel. */
export const FEATURED_TALK = video("wMKuVE_tJGc", "Physical AI Goes Corporate - CAIRO Forum, Zürich, Switzerland", "2026-06-26");

/**
 * Snapshot of the personal channel, last compared with the live feed on 24 December 2026. It is part of the static
 * HTML and stays on the page when the live youtube-videos feed is unavailable.
 */
export const PERSONAL_SNAPSHOT: VideoItem[] = [
  video("cunBjaAA2dM", "Would you trust an AI-powered robot to operate on you or care for someone you love?", "2026-10-06"),
  FEATURED_TALK,
  video("q1pB_tPR_7o", "Gran Turismo Sophy: From Research Breakthrough to Video Game Innovation - GenAI Zurich 2026", "2026-04-27"),
  video("zk5mQzNsijo", "What if Physical AI becomes winner-takes-all?", "2026-05-12", true),
  video("4F_Gi3xbA6I", "Bias in AI - It starts at annotation! | Wisdom House Davos 2026", "2026-04-21", true),
  video("haXx3LzRWxE", "The silent killer of startup scaling", "2026-04-14", true),
  video("c1O3IAmZ83I", "The Secret to Corporate-Startup Collaborations", "2026-04-02", true),
  video("vSni0uICi2o", "3 Things You're Getting Wrong With Japanese Business Culture", "2026-03-30", true),
];

const episode = (
  number: number,
  id: string,
  title: string,
  guest: string,
  slug: string,
  publishedAt: string,
): VideoItem => ({ ...video(id, title, publishedAt), url: `https://zurich.techdrive.tv/episodes/${slug}`, number, guest });

/**
 * Every TechDrive Zürich episode, newest first, with its page on zurich.techdrive.tv (titles, guests, addresses and
 * dates checked there on 24 December 2026). The YouTube feed only returns the last 15 uploads, mostly Shorts, so
 * this list is what keeps the catalogue complete; the live feed adds episodes published since. Add new ones on top.
 */
export const TECHDRIVE_EPISODES: VideoItem[] = [
  episode(16, "Km2jGgwfitI", "Why Swiss Startups Struggle to Sell Great Tech", "Steffen Ehrhardt", "why-swiss-startups-struggle-to-sell-great-tech-steffen-ehrhardt-Km2jGgwfitI", "2026-12-02"),
  episode(15, "JUKeaTJyVz0", "What Goes Wrong When You Rush Into AI?", "Siegfried “Sigi” Isele", "what-goes-wrong-when-you-rush-into-ai-JUKeaTJyVz0", "2026-11-25"),
  episode(14, "cHYxp0clC4o", "More Robot Data Doesn't Mean Better Robots", "Raphael Levy, Foxglove", "more-robot-data-doesn-t-mean-better-robots-cHYxp0clC4o", "2026-11-11"),
  episode(13, "Io8a8pQJez8", "Why Your First Robot Project Should Start Small", "Andie Zhang, ABB Robotics", "why-your-first-robot-project-should-start-small-andie-zhang-abb-robotics-Io8a8pQJez8", "2026-11-04"),
  episode(12, "1NokqBJUzc4", "AI Data Centres in Space: A Physicist's Reality Check", "Bilge Demirköz, METU", "ai-data-centres-in-space-a-physicist-s-reality-check-bilge-demirkoz-1NokqBJUzc4", "2026-10-21"),
  episode(11, "bzJg-FN64YI", "Why Great Tech Isn't Enough: Robotics, Startups & VC", "Max Vogt, Swisscom Ventures", "max-vogt-swisscom-ventures-robotics-startups-vc", "2026-10-14"),
  episode(10, "1ZWaSGfw--M", "Why Robots Can Backflip but Struggle With Real Work", "Enzo Wälchli, Operator Circle", "enzo-walchli-operator-circle-robots-backflip-real-work", "2026-10-07"),
  episode(9, "Z0mAv7VOuBk", "We throw computing at our ignorance. And it works.", "Daniel Dobos, Swisscom", "we-throw-computing-at-our-ignorance-and-it-works-Z0mAv7VOuBk", "2026-09-23"),
  episode(8, "cXQVnuLatrA", "Nobody Has Left a Robot Working Overnight", "Yulia Sandamirskaya, ZHAW", "yulia-sandamirskaya-neuromorphic-ai-care-robots-zhaw", "2026-09-16"),
  episode(7, "uvoba2PyXEQ", "Physical AI Is Ready. Your Building Isn't.", "Kateryna Portmann, ANYbotics", "kateryna-portmann-physical-ai-anybotics", "2026-09-02"),
  episode(6, "mS4hiMQVwpk", "Switzerland's AI Movement Is About to Start", "Katka Letzing and Anna Hakobyan, Swiss {ai} Weeks", "swiss-ai-weeks-katka-anna", "2026-08-26"),
  episode(5, "pxH66TFgfu8", "Five Years to Teach a Robot Table Tennis", "Mireille El Gheche, Sony AI", "mireille-el-geche-sony-ai-robot-table-tennis", "2026-08-19"),
  episode(4, "6S3xZYJgf84", "DARE Campus: Where Robots Get to Run Wild", "Stefan Zimmer, DARE Campus", "stefan-zimmer-dare-campus-robotics-maker-space", "2026-08-05"),
  episode(3, "X6pt5X9Z0-M", "Building World Class Startups at VentureLab", "Raffael Kellner, VentureLab", "raffael-kellner-venturelab-swiss-startups", "2026-07-22"),
  episode(2, "6Dw6llpUxqs", "Scaling Robots with Purpose", "Robert MacKenzie, Ellipsis Venture", "robert-mackenzie-ellipsus-scaling-robots-with-purpose", "2026-07-08"),
  episode(1, "Gf-1H1u6iNo", "Keeping Founders in Zurich", "Nikos Kaliorakis and J Floor", "nikos-kaliorakis-j-floor-zurich-founder-community", "2026-06-24"),
];

/** One episode by number, for links from a topic or guide. Throws for an unknown number, so a typo fails the build. */
export const techdriveEpisode = (number: number): VideoItem => {
  const item = TECHDRIVE_EPISODES.find((entry) => entry.number === number);
  if (!item) throw new Error(`No TechDrive Zürich episode ${number}`);
  return item;
};

/** Appearances on other channels. The RSS feed only covers uploads to the owner's channels. */
export const COLLABORATIONS = [
  {
    ...video("8Vnh4vA--d0", "Keeping AIs debiased: a conversation with Dr. Justinas Mišeikis", "2026-01-22"),
    channel: "Deep Tech Experts",
  },
];

/**
 * Display corrections for titles that arrive truncated from the source feed. The YouTube
 * record itself should also be fixed at source; this keeps the site correct meanwhile.
 */
const TITLE_CORRECTIONS: Record<string, string> = {
  c1O3IAmZ83I: "The Secret to Corporate-Startup Collaborations",
};

const cleanTitle = (title: string) => title.replace(/\s+/g, " ").replace(/\s*\u2014\s*/g, " - ").trim();

export function normaliseVideo(item: VideoItem): VideoItem {
  return { ...item, title: TITLE_CORRECTIONS[item.id] ?? cleanTitle(item.title) };
}

/** Merge two lists, newest first. For an item in both, the first list wins. */
export function mergeVideos(first: VideoItem[], second: VideoItem[]): VideoItem[] {
  const merged = new Map<string, VideoItem>();
  for (const item of [...first, ...second]) {
    if (item?.id && !merged.has(item.id)) merged.set(item.id, normaliseVideo(item));
  }
  return [...merged.values()].sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
}
