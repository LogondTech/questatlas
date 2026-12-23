import { words, path, type Lang } from "../src/languages";
import Image from "next/image";
import { ArrowUpRight, Clock3, GitFork } from "lucide-react";
import type { Story } from "../src/story";

export const storyCover = (id: string) =>
  id === "apollo-13"
    ? "/art/apollo.svg"
    : "/art/" +
      (["bahce", "fener", "yanki"].includes(id) ? id : "hero") +
      ".webp";

export default function StoryCard({
  story,
  lang,
}: {
  story: Story;
  lang: Lang;
}) {
  return (
    <article className="story-card">
      <a
        className="cover-link"
        href={path(lang, story.id)}
        aria-label={story.title}
      >
        <Image src={storyCover(story.id)} alt="" width={680} height={400} />
        <span className="genre">{story.genre}</span>
      </a>
      <div className="story-card-body">
        <h3>
          <a href={path(lang, story.id)}>
            {story.title}
            <ArrowUpRight size={18} />
          </a>
        </h3>
        <p>{story.summary}</p>
        <div className="story-meta">
          <span>
            <Clock3 size={15} />
            {story.minutes.toLocaleString(lang)} {words[lang].minutes}
          </span>
          <span>
            <GitFork size={15} />
            {story.source ? words[lang].views : words[lang].paths}
          </span>
        </div>
      </div>
    </article>
  );
}
