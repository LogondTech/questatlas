import { path, words, type Lang } from "../src/languages";
import type { Story } from "../src/story";
import { storyCover } from "./images";
import { ArrowUpRight } from "lucide-react";
export default function StoryCard({
  story: s,
  lang,
}: {
  story: Story;
  lang: Lang;
}) {
  const t = words[lang];
  return (
    <article className="entry">
      <a href={path(lang, s.id)}>
        <div className="poster">
          <img
            loading="lazy"
            width="640"
            height="400"
            src={storyCover(s.id)}
            alt=""
          />
          <span>{s.year ?? (s.source ? 1970 : t.fiction)}</span>
        </div>
        <div className="byline">
          {s.genre} <i /> {s.minutes.toLocaleString(lang)} {t.minutes}
        </div>
        <h3>
          {s.title}
          <ArrowUpRight size={18} />
        </h3>
        <p>{s.summary}</p>
      </a>
    </article>
  );
}
