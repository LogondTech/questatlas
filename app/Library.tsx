"use client";
import { ordered, pageNumbers, catalogRoute, pageSize } from "../src/browse";
import { url, words, type Lang } from "../src/languages";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import type { Story } from "../src/story";
import { search } from "../src/format";
import StoryCard from "./StoryCard";

export default function Library({
  stories,
  route,
  initialPage,
  heading,
  lang,
}: {
  stories: Story[];
  route: string;
  initialPage: number;
  heading: string;
  lang: Lang;
}) {
  const t = words[lang];
  const [query, setQuery] = useState("");

  const [duration, setDuration] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(initialPage);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const params = new URLSearchParams(location.search);
    setQuery(params.get("q") || "");
    setSort(params.get("sort") || "");
    setDuration(params.get("duration") || "");
    if (params.has("page")) setPage(Number(params.get("page")) || 1);
  }, []);
  const results = search(
    ordered(stories, sort === "oldest"),
    query,
    lang,
  ).filter(
    (story) =>
      !duration ||
      (duration === "short" ? story.minutes <= 30 : story.minutes > 30),
  );
  if (sort === "duration") results.sort((a, b) => a.minutes - b.minutes);
  if (sort === "title")
    results.sort((a, b) => a.title.localeCompare(b.title, lang));
  if (sort === "endings")
    results.sort(
      (a, b) =>
        (b.source ? 1 : b.choices.length) - (a.source ? 1 : a.choices.length),
    );
  const pages = pageNumbers(results.length);
  const current = pages.includes(page) ? page : 1;
  const active = Boolean(query || duration || sort);
  function link(n: number) {
    if (!active && route.startsWith("categories/") && n === 1)
      return url(lang, route);
    if (!active && !route.startsWith("categories/"))
      return url(lang, catalogRoute(n));
    const params = new URLSearchParams({ page: String(n) });
    if (query) params.set("q", query);
    if (duration) params.set("duration", duration);
    if (sort) params.set("sort", sort);
    return (
      url(lang, route.startsWith("catalog") ? "catalog" : route) + "?" + params
    );
  }
  const activeURL =
    !active && !route && current === 1 ? url(lang) : link(current);
  useEffect(() => {
    if (ready && location.pathname + location.search !== activeURL)
      history.replaceState(history.state, "", activeURL);
  }, [ready, activeURL]);
  function reset() {
    setPage(1);
    setQuery("");

    setDuration("");
    setSort("");
  }

  return (
    <>
      <div className="shelf-title">
        <h1>{heading}</h1>
        <span aria-live="polite">
          {results.length.toLocaleString(lang)} {t.total}
        </span>
        {active && <button onClick={reset}>{t.reset}</button>}
      </div>
      <div className="filter-panel" role="search" aria-label={t.library}>
        <label className="search-field">
          <Search size={18} />
          <input
            type="search"
            aria-label={t.search}
            placeholder={t.search}
            value={query}
            onChange={(e) => {
              setPage(1);
              setQuery(e.target.value);
            }}
            maxLength={160}
          />
        </label>
        <select
          aria-label={t.duration}
          value={duration}
          onChange={(e) => {
            setPage(1);
            setDuration(e.target.value);
          }}
        >
          <option value="">{t.duration}</option>
          <option value="short">{t.short}</option>
          <option value="long">{t.long}</option>
        </select>
        <select
          aria-label={t.sort}
          value={sort}
          onChange={(e) => {
            setPage(1);
            setSort(e.target.value);
          }}
        >
          <option value="">{t.newest}</option>
          <option value="oldest">{t.oldest}</option>
          <option value="duration">{t.duration}</option>
          <option value="title">{t.title}</option>
          <option value="endings">{t.endings}</option>
        </select>
      </div>
      {results.length ? (
        <div className="story-grid">
          {results
            .slice((current - 1) * pageSize, current * pageSize)
            .map((story) => (
              <StoryCard key={story.id} story={story} lang={lang} />
            ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search />
          <h2>{t.empty}</h2>
        </div>
      )}
      {pages.length > 1 && (
        <nav className="pager" aria-label={t.page}>
          {current > 1 && (
            <a rel="prev" href={link(current - 1)}>
              ‹
            </a>
          )}
          {pages.map((n) => (
            <a
              key={n}
              href={link(n)}
              aria-label={t.page + " " + n}
              aria-current={current === n ? "page" : undefined}
            >
              {n.toLocaleString(lang)}
            </a>
          ))}
          {current < pages.length && (
            <a rel="next" href={link(current + 1)}>
              ›
            </a>
          )}
        </nav>
      )}
    </>
  );
}
