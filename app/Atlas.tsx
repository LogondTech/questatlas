import { Fragment } from "react";
import Link from "next/link";
import Puzzle from "./Puzzle";
import {
  ArrowLeft,
  ArrowUpRight,
  LayoutGrid,
  Ghost,
  Mountain,
  Rocket,
  Dices,
  Brain,
  Search,
  Activity,
  Compass,
  ChessKnight,
  Feather,
  Orbit,
  LifeBuoy,
  Amphora,
  Landmark,
  Trophy,
} from "lucide-react";
import { belongs, ordered } from "../src/browse";
import Policy from "./Policy";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download, Braces, Clock3, Code2 } from "lucide-react";
import { editions } from "../src/editions";
import {
  words,
  langs,
  slug,
  url,
  path,
  licence,
  origin,
  categories,
  github,
  download,
  type Lang,
  type Category,
} from "../src/languages";
import { photo, storyCover } from "./images";

import Library from "./Library";
import EndingPreview from "./EndingPreview";
function heading(lang: Lang, route: string) {
  const t = words[lang];
  if (route.startsWith("catalog/page/"))
    return t.library + " · " + t.page + " " + route.split("/").at(-1);
  const sections: Record<string, string> = {
    privacy: t.privacy,
    cookies: t.cookies,
    catalog: t.library,
    search: t.results,
    developers: t.tools,
    sitemap: t.map,
    categories: t.topics,
  };
  return (
    sections[route] ?? t.categories[route.split("/")[1] as Category] ?? t.tag
  );
}
export function seo(lang: Lang, route = ""): Metadata {
  const t = words[lang],
    s = editions[lang].find((s) => route === "stories/" + slug(s.id));
  const cat = route.startsWith("categories/") ? route.split("/")[1] : null;
  const canonical = origin + url(lang, route);
  const title =
    (s ? s.title + " · " + s.genre : heading(lang, route)) + " | QuestAtlas";
  const description =
    s?.summary ??
    (cat
      ? editions[lang]
          .filter((s) => belongs(s, cat))
          .slice(0, 4)
          .map((s) => s.title)
          .join(" · ")
      : route
        ? heading(lang, route) + " — " + t.intro
        : t.intro);
  const languages = Object.fromEntries([
    ...langs.map((l) => [l, origin + url(l, route)]),
    ["x-default", origin + url("en", route)],
  ]);
  const images = [
    origin +
      storyCover(
        s?.id ??
          ordered(editions[lang]).find((s) => belongs(s, cat))?.id ??
          "apollo-11",
      ),
  ];
  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      title,
      description,
      url: canonical,
      images,
      type: s ? "article" : "website",
      siteName: "QuestAtlas",
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
const genreIcons = {
  horror: Ghost,
  adventure: Mountain,
  "science-fiction": Rocket,
  rpg: Dices,
  puzzles: Brain,
  mystery: Search,
  thriller: Activity,
  exploration: Compass,
  strategy: ChessKnight,
  fiction: Feather,
  space: Orbit,
  survival: LifeBuoy,
  archaeology: Amphora,
  history: Landmark,
  sports: Trophy,
};
function GenreIcon({ category }: { category: Category }) {
  const Icon = genreIcons[category];
  return <Icon size={17} strokeWidth={1.7} />;
}
function Topics({ lang, current }: { lang: Lang; current?: string }) {
  const t = words[lang];
  return (
    <nav className="rail" aria-label={t.topics}>
      <Link
        prefetch={false}
        href={url(lang, "catalog")}
        aria-current={!current ? "page" : undefined}
      >
        <LayoutGrid size={17} />
        {t.all}
        <small>{editions[lang].length}</small>
      </Link>
      {categories.map((c) => (
        <div key={c}>
          {(c === "horror" || c === "space") && (
            <strong>{c === "space" ? t.subjects : t.modes}</strong>
          )}
          <Link
            prefetch={false}
            href={url(lang, "categories/" + c)}
            aria-current={current === c ? "page" : undefined}
          >
            <GenreIcon category={c} />
            {t.categories[c]}
            <small>
              {editions[lang]
                .filter((s) => belongs(s, c))
                .length.toLocaleString(lang)}
            </small>
          </Link>
        </div>
      ))}
    </nav>
  );
}
export function Home({ lang }: { lang: Lang }) {
  return <Directory lang={lang} route="" />;
}
export function Directory({ lang, route }: { lang: Lang; route: string }) {
  const t = words[lang],
    cat = route.startsWith("categories/") ? route.split("/")[1] : undefined;
  const stories = ordered(editions[lang].filter((s) => belongs(s, cat)));
  if (
    !route ||
    route === "catalog" ||
    route === "search" ||
    route.startsWith("catalog/page/") ||
    cat
  ) {
    const page = Number(route.split("/")[2] || 1);
    return (
      <>
        <main id="main" className="container browse">
          <Topics lang={lang} current={cat} />
          <section className="shelf">
            <Library
              lang={lang}
              stories={stories}
              route={route}
              initialPage={page}
              heading={
                route === "search"
                  ? t.results
                  : !route
                    ? t.newest
                    : cat
                      ? t.categories[cat as Category]
                      : t.library
              }
            />
          </section>
        </main>
      </>
    );
  }
  if (route === "categories")
    return (
      <>
        <main id="main" className="container directory">
          <header className="directory-head">
            <h1>{t.topics}</h1>
            <Link prefetch={false} href={url(lang, "catalog")}>
              {t.catalog} <ArrowUpRight size={17} />
            </Link>
          </header>
          {[categories.slice(0, 10), categories.slice(10)].map((group, i) => (
            <section key={i}>
              <h2>{i ? t.subjects : t.modes}</h2>
              <div className="tiles">
                {group.map((c) => (
                  <Link
                    prefetch={false}
                    key={c}
                    href={url(lang, "categories/" + c)}
                  >
                    <img
                      src={"/genres/" + c + ".svg"}
                      width="480"
                      height="300"
                      alt=""
                    />
                    <div>
                      <h3>{t.categories[c]}</h3>
                      <small>
                        {stories
                          .filter((s) => belongs(s, c))
                          .length.toLocaleString(lang)}{" "}
                        {t.total}
                      </small>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </main>
      </>
    );
  return (
    <>
      <main id="main" className="container page-content">
        <h1>{heading(lang, route)}</h1>
        {route === "privacy" || route === "cookies" ? (
          <Policy lang={lang} cookies={route === "cookies"} />
        ) : route === "developers" ? (
          <section className="integration">
            <div>
              <h2>REST · MCP</h2>
              <p>
                {t.instructions} <code>search_scenarios</code> ·{" "}
                <code>get_scenario</code> <code>lang: {lang}</code>
              </p>
              <div className="integration-links">
                <a className="text-link" href={github}>
                  <Code2 size={17} />
                  {t.code} · GitHub
                </a>
                <a
                  className="text-link"
                  href={github + "/archive/refs/heads/main.zip"}
                >
                  {t.code} · ZIP
                </a>
                <a className="text-link" href={"/api/scenarios?lang=" + lang}>
                  REST API ({lang.toUpperCase()})
                </a>
                <a
                  className="text-link"
                  download
                  href={
                    lang === "tr" ? "/catalog.json" : "/i18n/" + lang + ".json"
                  }
                >
                  <Download size={16} />
                  {t.library} · JSON
                </a>
              </div>
            </div>
            <div className="code-card">
              <a href={licence}>CC BY 4.0 ↗</a>
              <p>{t.terms}</p>
            </div>
          </section>
        ) : (
          <>
            <p className="page-intro">{t.intro}</p>

            {route === "sitemap" ? (
              <>
                {route === "sitemap" && (
                  <nav className="map-nav">
                    <Link prefetch={false} href={path(lang)}>
                      QuestAtlas
                    </Link>
                    <Link prefetch={false} href={url(lang, "catalog")}>
                      {t.catalog}
                    </Link>
                    <Link prefetch={false} href={url(lang, "categories")}>
                      {t.topics}
                    </Link>
                    <Link prefetch={false} href={url(lang, "developers")}>
                      {t.tools}
                    </Link>
                    <Link prefetch={false} href={url(lang, "account")}>
                      {t.account}
                    </Link>
                    <a href="/sitemap.xml">XML</a>
                    <Link prefetch={false} href={url(lang, "privacy")}>
                      {t.privacy}
                    </Link>
                    <Link prefetch={false} href={url(lang, "cookies")}>
                      {t.cookies}
                    </Link>
                  </nav>
                )}
                <div className="index-grid">
                  {categories.map((c) => (
                    <section key={c}>
                      <Link
                        prefetch={false}
                        href={url(lang, "categories/" + c)}
                      >
                        <h2>{t.categories[c]} ↗</h2>
                      </Link>
                      {stories
                        .filter((s) => belongs(s, c))
                        .map((s) => (
                          <Link
                            prefetch={false}
                            className="index-link"
                            key={s.id}
                            href={path(lang, s.id)}
                          >
                            <small>
                              {s.year ?? (s.source ? 1970 : t.fiction)}
                            </small>
                            {s.title}
                          </Link>
                        ))}
                    </section>
                  ))}
                </div>
              </>
            ) : null}
          </>
        )}
      </main>
    </>
  );
}
export function Reader({ lang, id }: { lang: Lang; id: string }) {
  const t = words[lang],
    s = editions[lang].find((s) => slug(s.id) === id);
  if (!s) notFound();
  const category = s.category as Category;
  const file = download(lang, s.id),
    image = photo(s.id);
  const group = ordered(editions[lang].filter((r) => belongs(r, category)));
  const next = group[(group.indexOf(s) + 1) % group.length];
  return (
    <>
      <main id="main" className="container page-content reader">
        <Link
          prefetch={false}
          className="text-link back-link"
          href={url(lang, "categories/" + category)}
        >
          <ArrowLeft size={17} />
          {t.categories[category]}
        </Link>
        <article itemScope itemType="https://schema.org/Article">
          <meta itemProp="inLanguage" content={lang} />
          <meta itemProp="author" content="QuestAtlas" />
          <link itemProp="mainEntityOfPage" href={origin + path(lang, s.id)} />
          <aside className="detail-hero">
            <figure>
              <img
                itemProp="image"
                src={storyCover(s.id)}
                alt=""
                width="680"
                height="400"
              />
              {image && (
                <figcaption>
                  {t.photo} · <a href={image.url}>{image.author}</a> ·{" "}
                  {image.license ? (
                    <a href={image.license}>{image.rights}</a>
                  ) : (
                    image.rights
                  )}
                </figcaption>
              )}
            </figure>
            <div>
              <span className="eyebrow" itemProp="genre">
                {s.source ? t.real : t.fiction} ·{" "}
                {s.year ?? (s.source ? 1970 : s.genre)}
              </span>
              <h1 itemProp="headline">{s.title}</h1>
              <p className="page-intro" itemProp="description">
                {s.summary}
              </p>
              <div className="story-meta">
                <span>
                  <Clock3 size={17} />
                  {t.playTime} · {s.minutes.toLocaleString(lang)} {t.minutes}
                </span>
                <span>
                  {t.readingTime} ·{" "}
                  {Math.ceil(
                    [
                      s.summary,
                      ...s.scenes,
                      s.sideQuest?.investigation?.clue ?? "",
                      s.dialogue,
                      ...s.choices.map((c) => c.ending),
                    ]
                      .join(" ")
                      .split(/\s+/).length / 180,
                  ).toLocaleString(lang)}{" "}
                  {t.minutes}
                </span>
                {s.source ? t.views : t.paths}
                <time dateTime={s.addedAt}>
                  {t.added} ·{" "}
                  {new Date(s.addedAt).toLocaleDateString(lang, {
                    timeZone: "Europe/Istanbul",
                  })}
                </time>
              </div>
            </div>
            <details className="reader-download">
              <summary>
                <Download size={16} />
                {t.download}
              </summary>
              <a className="button button-primary" href={file + ".md"} download>
                <Download size={17} /> Markdown
              </a>
              <a
                className="button button-outline"
                href={file + ".json"}
                download
              >
                <Braces size={17} /> JSON
              </a>
              <h3>{t.rights}</h3>
              <a itemProp="license" className="text-link" href={licence}>
                CC BY 4.0 ↗
              </a>
              <p>{t.terms}</p>
            </details>
          </aside>
          <div className="detail-grid">
            <div className="detail-copy">
              <section className="quest main-goal">
                <h2>{t.mainQuest}</h2>
                {s.tasks.map((task) => (
                  <p key={task}>{task}</p>
                ))}
              </section>
              <section className="prose" itemProp="articleBody">
                {s.scenes.map((scene, i) => (
                  <Fragment key={i}>
                    <p>{scene}</p>
                    {i === s.scenes.length - 2 && s.sideQuest?.investigation && (
                      <p className="story-clue">
                        {s.sideQuest.investigation.clue}
                      </p>
                    )}
                  </Fragment>
                ))}
                {!s.tasks.includes(s.dialogue) && (
                  <blockquote>{s.dialogue}</blockquote>
                )}
                {s.source && (
                  <a className="text-link" itemProp="citation" href={s.source}>
                    {t.source} ·{" "}
                    {s.id === "apollo-13" ? "NASA" : "Wikipedia (EN)"} ↗
                  </a>
                )}
              </section>
              {s.puzzle && <Puzzle lang={lang} puzzle={s.puzzle} />}
              <EndingPreview
                lang={lang}
                id={s.id}
                scenes={s.scenes}
                sideQuest={s.sideQuest}
                choices={s.choices}
                heading={s.source ? t.history : t.choose}
              />
              <details className="rules">
                <summary>{t.rules}</summary>
                <p>
                  <strong>{t.cast} · </strong>
                  <bdi>{s.cast}</bdi>
                </p>
                <p>{s.mechanic}</p>
              </details>
              <Link
                prefetch={false}
                className="next-story"
                href={path(lang, next.id)}
              >
                <small>{t.next}</small>
                <h2>{next.title} →</h2>
              </Link>
            </div>
          </div>
        </article>
      </main>
    </>
  );
}
