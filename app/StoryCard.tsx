import Link from "next/link";
import { path, words, type Lang } from "../src/languages";
import type { Story } from "../src/story";
import { storyCover } from "./images";

export default function StoryCard({
  story: s,
  excerpt,
  lang,
}: {
  story: Story;
  excerpt?: boolean;
  lang: Lang;
}) {
  const t = words[lang];
  return (
    <article className="entry">
      <Link prefetch={false} href={path(lang, s.id)} title={s.summary}>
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
          {s.genre} <i /> {t.mainQuest}
          {s.sideQuest && <> + {t.sideQuest}</>}
        </div>
        <h3>{s.title}</h3>
        {excerpt && <p>{s.summary}</p>}
      </Link>
    </article>
  );
}
