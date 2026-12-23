"use client";
import { useState } from "react";
import { Search } from "lucide-react";
import type { Story } from "../../src/story";
import { search } from "../../src/format";
import StoryCard from "../StoryCard";

export default function Library({ stories }: { stories: Story[] }) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [duration, setDuration] = useState("");
  const [sort, setSort] = useState("");
  const results = search(stories, query).filter(
    (story) =>
      (!genre || story.genre === genre) &&
      (!duration ||
        (duration === "short" ? story.minutes <= 30 : story.minutes > 30)),
  );
  if (sort === "duration") results.sort((a, b) => a.minutes - b.minutes);
  if (sort === "title")
    results.sort((a, b) => a.title.localeCompare(b.title, "tr"));
  if (sort === "endings")
    results.sort((a, b) => b.choices.length - a.choices.length);
  function reset() {
    setQuery("");
    setGenre("");
    setDuration("");
    setSort("");
  }

  return (
    <>
      <div
        className="filter-panel"
        role="search"
        aria-label="Senaryo filtreleri"
      >
        <label>
          Arama
          <span className="search-field">
            <Search size={19} />
            <input
              type="search"
              placeholder="Başlık, karakter veya konu"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              maxLength={160}
            />
          </span>
        </label>
        <label>
          Tür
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
        </label>
        <label>
          Süre
          <select
            aria-label="Süre"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          >
            <option value="">Tüm süreler</option>
            <option value="short">30 dk ve altı</option>
            <option value="long">30 dk üzeri</option>
          </select>
        </label>
        <label>
          Sırala
          <select
            aria-label="Sırala"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Katalog sırası</option>
            <option value="duration">En kısa</option>
            <option value="title">Başlığa göre</option>
            <option value="endings">En çok final</option>
          </select>
        </label>
      </div>
      <div className="results-heading">
        <span aria-live="polite">{results.length} senaryo</span>
        {(query || genre || duration || sort) && (
          <button className="button button-outline" onClick={reset}>
            Filtreleri temizle
          </button>
        )}
      </div>
      {results.length > 0 ? (
        <div className="story-grid">
          {results.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={24} />
          <h2>Senaryo bulunamadı</h2>
          <p>Aramanı veya filtrelerini değiştir.</p>
        </div>
      )}
    </>
  );
}
