import { useQuery } from "@tanstack/react-query";
import PageMeta from "@/components/site/PageMeta";
import OrganiserKit from "@/components/site/OrganiserKit";
import FaqSection from "@/components/site/FaqSection";
import { StepList } from "@/components/site/guide";
import {
  Actions,
  ButtonLink,
  CompareTable,
  ContactCta,
  Eyebrow,
  Note,
  PageHero,
  SectionHead,
  ServiceRow,
  SmartLink,
  TextLink,
} from "@/components/site/primitives";
import { supabase } from "@/integrations/supabase/client";
import {
  COLLABORATIONS,
  FEATURED_TALK,
  PERSONAL_SNAPSHOT,
  TECHDRIVE_EPISODES,
  mergeVideos,
  normaliseVideo,
  techdriveEpisode,
  type VideoItem,
} from "@/content/media";
import { PAST_ENGAGEMENTS, SIGNATURE_TOPICS, SPEAKING_FORMATS, WIDER_TOPICS } from "@/content/services";
import {
  PREMIUM_SPEAKERS_URL,
  TECHDRIVE_CHANNEL_URL,
  TECHDRIVE_URL,
  YOUTUBE_CHANNEL_URL,
  contactPath,
} from "@/lib/site";

interface YoutubeFeed {
  videos?: VideoItem[];
  techdrive?: { episodes?: VideoItem[] };
}

const interview = (number: number) => {
  const { title, url } = techdriveEpisode(number);
  return { label: `Interview: ${title}`, href: url };
};

// Where an organiser can hear or read more on each signature topic.
const TOPIC_LINKS: Record<string, { label: string; href: string }[]> = {
  "physical-ai": [{ label: "Stage recording: Physical AI goes corporate", href: FEATURED_TALK.url }, interview(10), interview(13)],
  "corporate-startup-collaboration": [
    { label: "Short video: The secret to corporate-startup collaborations", href: "https://www.youtube.com/shorts/c1O3IAmZ83I" },
    interview(16),
    { label: "How technology scouting works", href: "/technology-scouting" },
  ],
  "evaluating-technology": [interview(11), interview(7), { label: "AI & robotics due diligence", href: "/due-diligence" }],
};

const BOOKING_STEPS = [
  {
    title: "Send the event details",
    text: "Use the contact form for the date, location, audience, format and the topic you have in mind.",
  },
  { title: "Agree the brief", text: "We agree the topic, format, preparation and terms." },
  {
    title: "Shape it around your audience",
    text: "The talk or workshop follows your event brief and the questions your audience brings.",
  },
];

const formatDate = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Zurich" });
};

const Still = ({ item, eager = false }: { item: VideoItem; eager?: boolean }) => (
  <SmartLink href={item.url} className="group relative block overflow-hidden bg-muted no-underline">
    <img
      src={item.thumbnail}
      alt=""
      width={480}
      height={360}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="aspect-video h-auto w-full object-cover grayscale-[15%] transition-[filter] group-hover:grayscale-0"
    />
    <span aria-hidden="true" className="absolute bottom-4 left-4 bg-primary px-4 py-2 text-sm text-primary-foreground">
      ▶
    </span>
    <span className="sr-only">Watch {item.title}</span>
  </SmartLink>
);

const MediaText = ({ item, eyebrow }: { item: VideoItem; eyebrow: string }) => (
  <>
    <p className="eyebrow mb-2 text-[9px] md:text-[10px]">{eyebrow}</p>
    <h3 className="max-w-[38ch] text-[17px] leading-snug tracking-[-0.02em] md:text-lg">{item.title}</h3>
    {item.guest && <p className="fine mt-1.5">With {item.guest}</p>}
    <div className="mt-4">
      <TextLink href={item.url} className="text-xs">
        {item.number ? "Watch on TechDrive" : "Watch on YouTube"}
      </TextLink>
    </div>
  </>
);

const MediaCard = ({ item }: { item: VideoItem }) => (
  <article className="min-w-0">
    <Still item={item} />
    <div className="mt-4">
      <MediaText item={item} eyebrow={[item.number && `Episode ${item.number}`, formatDate(item.publishedAt)].filter(Boolean).join(" | ")} />
    </div>
  </article>
);

const MediaGrid = ({ items }: { items: VideoItem[] }) => (
  <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-8 min-[451px]:grid-cols-2 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-9">
    {items.map((item) => (
      <MediaCard key={item.id} item={item} />
    ))}
  </div>
);

// One retry only, so a feed that is down is reported within a couple of seconds instead of after React Query's
// default three retries with backoff.
const useYoutubeFeed = () =>
  useQuery({
    queryKey: ["youtube-videos"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("youtube-videos");
      if (error) throw error;
      return (data ?? {}) as YoutubeFeed;
    },
    retry: 1,
    staleTime: 10 * 60 * 1000,
  });

const SpeakingPage = () => {
  const { data, isLoading, isError } = useYoutubeFeed();

  // The recordings are part of the static page; the live feed replaces them once it has loaded.
  const liveVideos = (data?.videos ?? []).map(normaliseVideo);
  const feedUnavailable = !isLoading && (isError || liveVideos.length === 0);
  const personal = liveVideos.length > 0 ? liveVideos : PERSONAL_SNAPSHOT;
  const talks = personal.filter((v) => !v.isShort);
  const shorts = personal.filter((v) => v.isShort);
  const techdrive = mergeVideos(TECHDRIVE_EPISODES, data?.techdrive?.episodes ?? []);
  const latestEpisodes = techdrive.slice(0, 3);
  const olderEpisodes = techdrive.slice(3);

  return (
    <>
      <PageMeta path="/speaking" />
      <PageHero
        eyebrow="Keynotes | Panels | Workshops"
        title="Keynote speaker on physical AI and robotics."
        lead="Dr. Justinas Mišeikis is a keynote speaker, panellist and moderator on physical AI, corporate-startup collaboration and how to evaluate AI and robotics. Based in Zurich, he speaks in English at conferences, corporate events and executive workshops in Switzerland and internationally. He is Strategy and Partnerships Manager at Sony AI and Founder and Host of TechDrive Zürich."
      >
        <Actions>
          <ButtonLink href={contactPath("speaking")}>Invite me to speak</ButtonLink>
          <ButtonLink href="#recordings" variant="secondary">
            Watch a talk
          </ButtonLink>
          <ButtonLink href="#organisers" variant="secondary">
            Speaker kit
          </ButtonLink>
        </Actions>
      </PageHero>

      <section
        id="recordings"
        className="site-wrap grid grid-cols-1 items-center gap-7 pb-7 pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-12"
        aria-labelledby="featured-talk-title"
      >
        <Still item={FEATURED_TALK} eager />
        <div>
          <Eyebrow>Featured stage recording | CAIRO Forum, Zürich</Eyebrow>
          <h2 id="featured-talk-title" className="h2">
            Physical AI goes corporate.
          </h2>
          <p className="mt-4 max-w-[50ch] text-muted-foreground">
            A recorded talk about physical AI in companies. Watch it for the ideas, the depth and the delivery.
          </p>
          <Actions>
            <ButtonLink href={FEATURED_TALK.url} variant="secondary">
              Watch the talk
            </ButtonLink>
          </Actions>
        </div>
      </section>

      <section className="site-wrap section-y" aria-labelledby="topics-title">
        <SectionHead id="topics-title" eyebrow="Signature topics" title="Which topics fit your event?" />
        <div>
          {SIGNATURE_TOPICS.map((topic, index) => (
            <ServiceRow key={topic.id} id={topic.id} number={`0${index + 1}`} title={topic.title} fine={topic.audience}>
              <p>{topic.description}</p>
              <ul>
                {topic.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <div className="mt-5 flex flex-col items-start gap-2.5">
                {TOPIC_LINKS[topic.id].map((link) => (
                  <TextLink key={link.href} href={link.href}>
                    {link.label}
                  </TextLink>
                ))}
              </div>
            </ServiceRow>
          ))}
        </div>
        <details className="mt-9 border-y border-border">
          <summary className="py-5 text-[15px] font-semibold text-foreground">Explore the wider topic catalogue</summary>
          <div className="grid grid-cols-1 gap-7 pb-8 pt-2 sm:grid-cols-2 sm:gap-8">
            {WIDER_TOPICS.map((topic) => (
              <article key={topic.title} className="min-w-0">
                <h3 className="text-lg leading-tight">{topic.title}</h3>
                <p className="mt-2 text-[15px] text-muted-foreground">{topic.description}</p>
              </article>
            ))}
          </div>
        </details>
      </section>

      <section className="section-y bg-muted" aria-labelledby="engagements-title">
        <div className="site-wrap">
          <SectionHead id="engagements-title" eyebrow="Selected past engagements" title="Where have I spoken?" />
          <ul className="grid list-none grid-cols-1 gap-x-10 p-0 md:grid-cols-2">
            {PAST_ENGAGEMENTS.map((event) => (
              <li key={event} className="border-b border-border py-4 text-sm text-foreground">
                {event}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="booking" className="site-wrap section-y" aria-labelledby="formats-title">
        <SectionHead
          id="formats-title"
          eyebrow="Formats & booking"
          title="Keynote, panel or workshop?"
          intro="Delivered in English. Based in Switzerland; format and location are agreed for each engagement."
        />
        <CompareTable
          caption="Speaking formats compared"
          columns={["Format", "Best for", "What your audience gets"]}
          rows={SPEAKING_FORMATS.map((format) => ({ key: format.title, cells: [format.title, format.fits, format.gives] }))}
        />
        <h3 className="mt-10 text-[23px] leading-tight md:text-2xl">How do you book a talk?</h3>
        <StepList steps={BOOKING_STEPS} className="mt-5 max-w-[840px]" headingLevel="h4" />
        <Actions>
          <ButtonLink href={contactPath("speaking")}>Invite me to speak</ButtonLink>
          <TextLink href={PREMIUM_SPEAKERS_URL}>Book via Premium Speakers</TextLink>
        </Actions>
        <Note title="Company representation at Swiss events">
          <p>
            Looking for local presence on behalf of your company? A separate advisory brief can cover event preparation,
            agreed representation, technical messaging and follow-up. Event access, sponsorship and speaking slots are agreed
            with organisers.
          </p>
          <div className="mt-4">
            <TextLink href="/advisory#swiss-presence">Explore Swiss representation</TextLink>
          </div>
        </Note>
      </section>

      <section id="techdrive" className="section-y bg-muted" aria-labelledby="techdrive-title">
        <div className="site-wrap">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-20">
            <div>
              <Eyebrow>Interviews & media</Eyebrow>
              <h2 id="techdrive-title" className="h2">
                TechDrive Zürich
              </h2>
            </div>
            <div>
              <p className="max-w-[50ch] text-muted-foreground">
                As Founder and Host of TechDrive Zürich, I speak with founders, researchers, investors and operators across
                the Swiss AI and robotics ecosystem. The interviews cover the same questions as my talks: deploying robots,
                selling deep tech and assessing startups.
              </p>
              <Actions>
                <TextLink href={TECHDRIVE_URL}>Visit TechDrive Zürich</TextLink>
                <TextLink href={TECHDRIVE_CHANNEL_URL}>YouTube channel</TextLink>
              </Actions>
            </div>
          </div>
          <MediaGrid items={latestEpisodes} />
          {olderEpisodes.length > 0 && (
            <details className="mt-10 border-y border-border">
              <summary className="py-5 text-[15px] font-semibold text-foreground">
                More episodes ({olderEpisodes.length})
              </summary>
              <div className="pb-8">
                <MediaGrid items={olderEpisodes} />
              </div>
            </details>
          )}
        </div>
      </section>

      <section className="site-wrap section-y" aria-labelledby="talks-title">
        <SectionHead id="talks-title" eyebrow="Talks & interviews" title="Talks and short videos." />
        {feedUnavailable && (
          <p className="fine" role="status">
            The live video feed is unavailable right now, so recordings captured on 24 December 2026 are shown. Browse the{" "}
            <SmartLink href={YOUTUBE_CHANNEL_URL} className="underline underline-offset-4">
              YouTube channel
            </SmartLink>{" "}
            for the latest uploads.
          </p>
        )}
        {talks.length > 0 ? (
          <MediaGrid items={talks} />
        ) : (
          <p className="text-muted-foreground">No talks are available right now. The channel has the latest uploads.</p>
        )}
        {shorts.length > 0 && (
          <details className="mt-10 border-y border-border">
            <summary className="py-5 text-[15px] font-semibold text-foreground">
              Shorts & quick insights ({shorts.length})
            </summary>
            <div className="pb-8">
              <MediaGrid items={shorts} />
            </div>
          </details>
        )}

        {COLLABORATIONS.map((item) => (
          <article
            key={item.id}
            className="mt-10 grid max-w-[640px] grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-5 md:gap-7"
          >
            <Still item={item} />
            <div className="min-w-0">
              <MediaText item={item} eyebrow={`Featured collaboration | ${item.channel}`} />
            </div>
          </article>
        ))}
        <Actions>
          <TextLink href={YOUTUBE_CHANNEL_URL}>Personal YouTube channel</TextLink>
        </Actions>
      </section>

      <OrganiserKit />

      <FaqSection path="/speaking" title="Physical AI, topics and booking." muted />

      <ContactCta
        eyebrow="Speaking"
        title="What should your audience take away?"
        lead="Tell me about your event, the date, the audience and the ideas you want to explore."
        intent="speaking"
        label="Invite me to speak"
      />
    </>
  );
};

export default SpeakingPage;
