import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowDownToLine,
  Braces,
  Clock3,
  GitFork,
} from "lucide-react";
import { stories, get } from "../../../src/catalog";
import { storyCover } from "../../StoryCard";
import EndingPreview from "./EndingPreview";

export function generateStaticParams() {
  return stories.map(({ id }) => ({ id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const story = get((await params).id);
  return {
    title: story?.title ?? "Senaryo bulunamadı",
    description: story?.summary,
  };
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const story = get((await params).id);
  if (!story) notFound();
  const download = "/indirme/" + story.id;
  return (
    <div className="container page-content">
      <Link href="/katalog/" className="text-link back-link">
        <ArrowLeft size={17} /> Kataloğa dön
      </Link>
      <div className="detail-hero">
        <Image src={storyCover(story.id)} alt="" width={680} height={400} />
        <div>
          <span className="genre">{story.genre}</span>
          <h1>{story.title}</h1>
          <p className="page-intro">{story.summary}</p>
          <div className="story-meta">
            <span>
              <Clock3 size={17} />
              {story.minutes} dk
            </span>
            <span>
              <GitFork size={17} />
              {story.choices.length} final
            </span>
          </div>
        </div>
      </div>
      <div className="detail-grid">
        <div className="detail-copy">
          <section>
            <h2>Karakterler</h2>
            <p>{story.cast}</p>
          </section>
          <section>
            <h2>Oynanış</h2>
            <p>{story.mechanic}</p>
          </section>
          <section>
            <h2>Görevler</h2>
            <ol>
              {story.tasks.map((task, index) => (
                <li key={index}>{task}</li>
              ))}
            </ol>
          </section>
          <section>
            <h2>Diyalog</h2>
            <blockquote>{story.dialogue}</blockquote>
          </section>
          <EndingPreview choices={story.choices} />
        </div>
        <aside className="download-panel">
          <h2>Senaryoyu indir</h2>
          <a className="button button-primary" href={download + ".md"} download>
            <ArrowDownToLine size={18} /> Markdown
          </a>
          <a
            className="button button-outline"
            href={download + ".json"}
            download
          >
            <Braces size={18} /> JSON
          </a>
          <h3>Kullanım koşulları</h3>
          <p>{story.license}</p>
        </aside>
      </div>
    </div>
  );
}
