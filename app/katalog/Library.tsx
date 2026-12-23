"use client";
import { words, type Lang } from "../../src/languages";
import { useState } from "react";
import { Search } from "lucide-react";
import type { Story } from "../../src/story";
import { search } from "../../src/format";
import StoryCard from "../StoryCard";

export default function Library({
  stories,
  lang,
}: {
  stories: Story[];
  lang: Lang;
}) {
  const t = words[lang];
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
    results.sort((a, b) => a.title.localeCompare(b.title, lang));
  if (sort === "endings")
    results.sort(
      (a, b) =>
        (b.source ? 1 : b.choices.length) - (a.source ? 1 : a.choices.length),
    );
  function reset() {
    setQuery("");
    setGenre("");
    setDuration("");
    setSort("");
  }

  return (
    <>
      <div className="genres" role="group" aria-label={t.category}>
        {["", ...new Set(stories.map((s) => s.genre))].map((g) => (
          <button
            key={g}
            className="button button-outline"
            aria-pressed={genre === g}
            onClick={() => setGenre(g)}
          >
            {g || t.all}
          </button>
        ))}
      </div>
      <div className="filter-panel" role="search" aria-label={t.library}>
        <label className="search-field">
          <Search size={18} />
          <input
            type="search"
            aria-label={t.search}
            placeholder={t.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={160}
          />
        </label>
        <select
          aria-label={t.duration}
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        >
          <option value="">{t.duration}</option>
          <option value="short">{t.short}</option>
          <option value="long">{t.long}</option>
        </select>
        <select
          aria-label={t.sort}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="">{t.sort}</option>
          <option value="duration">{t.duration}</option>
          <option value="title">{t.title}</option>
          <option value="endings">{t.endings}</option>
        </select>
      </div>
      <div className="results-heading">
        <span aria-live="polite">
          {t.library} · {results.length.toLocaleString(lang)} /{" "}
          {stories.length.toLocaleString(lang)}
        </span>
        {(query || genre || duration || sort) && (
          <button className="button button-outline" onClick={reset}>
            {t.reset}
          </button>
        )}
      </div>
      {results.length ? (
        <div className="story-grid">
          {results.map((story) => (
            <StoryCard key={story.id} story={story} lang={lang} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search />
          <h2>{t.empty}</h2>
        </div>
      )}
    </>
  );
}
