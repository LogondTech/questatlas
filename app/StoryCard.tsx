import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Clock3, GitFork } from "lucide-react";
import type { Story } from "../src/story";

export const storyCover = (id: string) =>
  "/art/" + (["bahce", "fener", "yanki"].includes(id) ? id : "hero") + ".webp";

export default function StoryCard({ story }: { story: Story }) {
  return (
    <article className="story-card">
      <Link
        className="cover-link"
        href={"/senaryo/" + story.id + "/"}
        aria-label={story.title}
      >
        <Image src={storyCover(story.id)} alt="" width={680} height={400} />
        <span className="genre">{story.genre}</span>
      </Link>
      <div className="story-card-body">
        <h3>
          <Link href={"/senaryo/" + story.id + "/"}>
            {story.title}
            <ArrowUpRight size={18} />
          </Link>
        </h3>
        <p>{story.summary}</p>
        <div className="story-meta">
          <span>
            <Clock3 size={15} />
            {story.minutes} dk
          </span>
          <span>
            <GitFork size={15} />
            {story.choices.length} final
          </span>
        </div>
      </div>
    </article>
  );
}
