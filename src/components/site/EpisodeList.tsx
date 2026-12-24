import { TextLink } from "@/components/site/primitives";
import { techdriveEpisode } from "@/content/media";
import { cn } from "@/lib/utils";

/** TechDrive Zürich conversations as text links, by episode number. No thumbnails, so nothing loads from YouTube. */
const EpisodeList = ({ numbers, className, lang = "en" }: { numbers: number[]; className?: string; lang?: "en" | "de" }) => (
  <ul className={cn("list-none border-t border-border p-0", className)}>
    {numbers.map(techdriveEpisode).map((episode) => (
      <li key={episode.id} className="border-b border-border py-4">
        <TextLink href={episode.url} hrefLang="en" className="text-[15px]">
          <span lang="en">{episode.title}</span>
        </TextLink>
        <p className="fine mt-1">
          TechDrive Zürich {lang === "de" ? "mit" : "with"} {episode.guest}
        </p>
      </li>
    ))}
  </ul>
);

export default EpisodeList;
