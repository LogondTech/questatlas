"use client";
import { useRef, useState } from "react";
import type { Story } from "../src/story";
import { search } from "../src/format";
import StoryCard from "./StoryCard";

export default function Library({ stories }: { stories: Story[] }) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const guide = useRef<HTMLDialogElement>(null);
  const [origin, setOrigin] = useState("");
  const matches = search(stories, query).filter(
    (s) => !genre || s.genre === genre,
  );
  return (
    <>
      <header>
        <b>
          <span>✥</span> QuestAtlas
        </b>
        <button
          onClick={() => {
            setOrigin(location.origin);
            guide.current?.showModal();
          }}
        >
          &lt;/&gt; AI bağlantısı
        </button>
      </header>
      <h1>Oyun senaryoları</h1>
      <p>Hikâyeyi keşfet, finalleri karşılaştır ve prototipin için indir.</p>
      <nav aria-label="Katalog filtreleri">
        <input
          type="search"
          aria-label="Senaryo ara"
          placeholder="Başlık, konu veya karakter ara…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={160}
        />
        <select
          aria-label="Tür"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        >
          <option value="">Tüm türler</option>
          {[...new Set(stories.map((s) => s.genre))].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <small aria-live="polite">{matches.length} senaryo</small>
      </nav>
      <main>
        {matches.map((s) => (
          <StoryCard key={s.id} story={s} />
        ))}
        {!matches.length && (
          <p>Sonuç bulunamadı. Türü veya aramayı değiştir.</p>
        )}
      </main>
      <dialog ref={guide} aria-labelledby="guide-title">
        <button onClick={() => guide.current?.close()}>Kapat</button>
        <h2 id="guide-title">AI bağlantısı</h2>
        <p>Pages ortamında REST API ile ara ve tam senaryoyu al.</p>
        <code>
          {origin}/api/scenarios?q=ay
          <br />
          {origin}/api/scenarios/yanki
        </code>
        <p>
          Yerel MCP için projede npm ci çalıştır. İstemciye komut olarak node,
          argüman olarak mcp.js dosyasının tam yolunu gir.
        </p>
        <code>search_scenarios → get_scenario</code>
      </dialog>
    </>
  );
}
