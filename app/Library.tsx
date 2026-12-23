"use client";
import { ordered, pageSize } from "../src/browse";
import { categories, url, words, type Lang } from "../src/languages";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { Story } from "../src/story";
import { search } from "../src/format";
import StoryCard from "./StoryCard";

function QueryListener({ update }: { update: (q: string) => void }) {
  const params = useSearchParams();
  const query = params.get("q") || "";
  useEffect(() => {
    update(query);
  }, [query, update]);
  return null;
}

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
  const searching = route === "search";
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");

  const [duration, setDuration] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(initialPage);
  const applyQuery = useCallback((q: string) => {
    setQuery(q);
    const params = new URLSearchParams(location.search);
    setDuration(params.get("duration") || "");
    setSort(params.get("sort") || "");
    setCategory(params.get("category") || "");
  }, []);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const params = new URLSearchParams(location.search);
    setCategory(params.get("category") || "");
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
      (!category || story.category === category) &&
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
  const region = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const limit = page * pageSize;
  const hasMore = results.length > limit;
  const active = Boolean(category || query || duration || sort);
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (duration) params.set("duration", duration);
  if (sort) params.set("sort", sort);
  if (category) params.set("category", category);
  const activeURL = url(lang, route) + (params.size ? "?" + params : "");
  const restore = useRef<number | null>(null);
  useEffect(() => {
    const saved = history.state?.atlasFeed;
    if (saved?.url === location.pathname + location.search) {
      setPage(saved.page);
      restore.current = saved.top;
    } else if (initialPage > 1) restore.current = -1;
  }, [initialPage]);
  useEffect(() => {
    if (!ready || !region.current) return;
    const root = region.current;
    if (restore.current === -1) {
      const entry =
        root.querySelectorAll<HTMLElement>(".entry")[
          (initialPage - 1) * pageSize
        ];
      if (entry)
        root.scrollTop +=
          entry.getBoundingClientRect().top - root.getBoundingClientRect().top;
    } else root.scrollTop = restore.current ?? 0;
    restore.current = null;
    if (
      location.pathname === url(lang, route) &&
      location.pathname + location.search !== activeURL
    )
      history.replaceState(
        { ...history.state, atlasFeed: null },
        "",
        activeURL,
      );
  }, [ready, activeURL, initialPage]);
  useEffect(() => {
    const target = sentinel.current;
    if (!target || !ready || !hasMore) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setPage((p) => p + 1);
      },
      { root: region.current, rootMargin: "0px 0px 380px" },
    );
    obs.observe(target);
    return () => obs.disconnect();
  }, [page, ready, hasMore, activeURL]);
  useEffect(() => {
    const remember = () =>
      history.replaceState(
        {
          ...history.state,
          atlasFeed: { url: activeURL, top: region.current?.scrollTop, page },
        },
        "",
      );
    window.addEventListener("pagehide", remember);
    const regionNode = region.current;
    regionNode?.addEventListener("click", remember, true);
    return () => {
      window.removeEventListener("pagehide", remember);
      regionNode?.removeEventListener("click", remember, true);
    };
  }, [page, activeURL]);
  function reset() {
    setPage(1);
    setCategory("");
    if (!searching) setQuery("");

    setDuration("");
    setSort("");
  }

  return (
    <>
      {searching && (
        <Suspense fallback={null}>
          <QueryListener update={applyQuery} />
        </Suspense>
      )}
      <div className="shelf-title">
        <h1>{heading}</h1>
        <span aria-live="polite">
          {results.length.toLocaleString(lang)} {t.total}
        </span>
        {(duration || category || sort || (!searching && active)) && (
          <button onClick={reset}>{t.reset}</button>
        )}
      </div>
      {searching && (
        <div className="filter-panel">
          <select
            aria-label={t.category}
            value={category}
            onChange={(e) => {
              setPage(1);
              setCategory(e.target.value);
            }}
          >
            <option value="">{t.topics}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {t.categories[c]}
              </option>
            ))}
          </select>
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
      )}
      <div ref={region} className="results-scroll" tabIndex={0}>
        {results.length ? (
          <div className={searching ? "story-grid matches" : "story-grid"}>
            {results.slice(0, limit).map((story) => (
              <StoryCard
                key={story.id}
                story={story}
                lang={lang}
                excerpt={searching}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search />
            <h2>{t.empty}</h2>
          </div>
        )}
        <div ref={sentinel} className="feed-end">
          {hasMore ? (
            <button className="button" onClick={() => setPage((p) => p + 1)}>
              {t.loadMore}
            </button>
          ) : (
            results.length > 0 && (
              <small>
                {results.length.toLocaleString(lang)} /{" "}
                {results.length.toLocaleString(lang)}
              </small>
            )
          )}
        </div>
      </div>
    </>
  );
}
