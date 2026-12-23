import Image from "next/image";
import type { Story } from "../src/story";
import { markdown } from "../src/format";

export default function StoryCard({ story: s }: { story: Story }) {
  const art = ["yanki", "bahce", "fener"].includes(s.id) ? s.id : "default";
  return (
    <article>
      <Image
        alt=""
        src={"/art/" + art + ".svg"}
        width={400}
        height={200}
        unoptimized
      />
      <section>
        <small>
          {s.genre} · {s.minutes} dk · {s.choices.length} final
        </small>
        <h2>{s.title}</h2>
        <p>{s.summary}</p>
        <details>
          <summary>Senaryoyu oku</summary>
          <strong>Karakterler</strong>
          <p>{s.cast}</p>
          <strong>Oynanış</strong>
          <p>{s.mechanic}</p>
          <strong>Görevler</strong>
          <ol>
            {s.tasks.map((task, i) => (
              <li key={i}>{task}</li>
            ))}
          </ol>
          <strong>Diyalog</strong>
          <p>{s.dialogue}</p>
          {s.choices.map((c, i) => (
            <div key={i}>
              <strong>{c.action}</strong>
              <p>{c.ending}</p>
            </div>
          ))}
          <p>{s.license}</p>
        </details>
        <footer>
          {(["md", "json"] as const).map((ext) => {
            const name = s.id + "." + ext;
            return (
              <a
                key={ext}
                href={"/api/scenarios/" + name}
                download={name}
                onClick={(event) => {
                  const blob = new Blob(
                    [ext === "md" ? markdown(s) : JSON.stringify(s, null, 2)],
                    {
                      type: ext === "md" ? "text/markdown" : "application/json",
                    },
                  );
                  const url = URL.createObjectURL(blob);
                  event.currentTarget.href = url;
                  setTimeout(() => URL.revokeObjectURL(url), 30000);
                }}
              >
                ↓ {ext === "md" ? "Markdown" : "JSON"}
              </a>
            );
          })}
        </footer>
      </section>
    </article>
  );
}
