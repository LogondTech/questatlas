import Policy from "./Policy";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  Download,
  Braces,
  Clock3,
  Orbit,
  LifeBuoy,
  Landmark,
  Trophy,
  Amphora,
  Code2,
} from "lucide-react";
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
import { Header } from "./SiteHeader";
import { photo, storyCover } from "./images";
import StoryCard from "./StoryCard";
import Library from "./Library";
import EndingPreview from "./EndingPreview";
const picks = [
  "apollo-11",
  "hudson-landing",
  "tutankhamun",
  "montgomery-boycott",
  "istanbul-final",
  "cassini-finale",
  "wilma-rudolph",
  "pompeii-casts",
];
function selection(lang: Lang) {
  return picks.map((id) => editions[lang].find((s) => s.id === id)!);
}
function heading(lang: Lang, route: string) {
  const t = words[lang];
  const sections: Record<string, string> = {
    privacy: t.privacy,
    cookies: t.cookies,
    catalog: t.library,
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
          .filter((s) => s.category === cat && s.source)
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
        s?.id ?? selection(lang).find((s) => !cat || s.category === cat)!.id,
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
function Topics({ lang, current }: { lang: Lang; current?: string }) {
  const t = words[lang];
  return (
    <nav className="topics" aria-label={t.topics}>
      {categories.map((c, i) => {
        const Icon = [Orbit, LifeBuoy, Amphora, Landmark, Trophy][i];
        return (
          <a
            key={c}
            aria-current={current === c ? "page" : undefined}
            href={url(lang, "categories/" + c)}
          >
            <Icon size={19} />
            {t.categories[c]}
            <small>
              {editions[lang]
                .filter((s) => s.category === c)
                .length.toLocaleString(lang)}
            </small>
          </a>
        );
      })}
    </nav>
  );
}
export function Home({ lang }: { lang: Lang }) {
  const t = words[lang],
    [s, ...others] = selection(lang);
  return (
    <>
      <Header lang={lang} />
      <main className="container" id="main">
        <section className="lead">
          <img fetchPriority="high" src={storyCover(s.id)} alt="" />
          <div className="lead-text">
            <p className="kicker">
              <span />
              {t.feature} · {s.year}
            </p>
            <h1>
              {s.title.split(" · ")[0]}
              <br />
              {s.title.split(" · ")[1]}
            </h1>
            <p>{s.summary}</p>
            <a className="button button-primary" href={path(lang, s.id)}>
              {t.open}
              <ArrowRight size={18} />
            </a>
          </div>
        </section>
        <Topics lang={lang} />
        <section className="shelf">
          <div className="shelf-head">
            <h2>{t.collection}</h2>
            <a className="text-link" href={url(lang, "catalog")}>
              {t.catalog} · {editions[lang].length.toLocaleString(lang)}{" "}
              <ArrowRight size={17} />
            </a>
          </div>
          <div className="story-grid">
            {[
              ...others,
              editions[lang].find((s) => s.id === "hubble-repair")!,
            ].map((s) => (
              <StoryCard key={s.id} lang={lang} story={s} />
            ))}
          </div>
        </section>
        <section className="shelf">
          <div className="shelf-head">
            <h2>{t.fiction}</h2>
          </div>
          <div className="story-grid trio">
            {editions[lang]
              .filter((s) => !s.source)
              .map((s) => (
                <StoryCard key={s.id} lang={lang} story={s} />
              ))}
          </div>
        </section>
      </main>
    </>
  );
}
export function Directory({ lang, route }: { lang: Lang; route: string }) {
  const t = words[lang],
    cat = route.startsWith("categories/") ? route.split("/")[1] : undefined;
  const stories = editions[lang].filter((s) => !cat || s.category === cat);
  const sections = route === "sitemap" || route === "categories";
  return (
    <>
      <Header lang={lang} route={route} />
      <main id="main" className="container page-content">
        <div className="eyebrow">
          <span />
          QuestAtlas · {stories.length.toLocaleString(lang)} {t.total}
        </div>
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
            <Topics lang={lang} current={cat} />
            {sections ? (
              <>
                {route === "sitemap" && (
                  <nav className="map-nav">
                    <a href={path(lang)}>QuestAtlas</a>
                    <a href={url(lang, "catalog")}>{t.catalog}</a>
                    <a href={url(lang, "categories")}>{t.topics}</a>
                    <a href={url(lang, "developers")}>{t.tools}</a>
                    <a href={url(lang, "account")}>{t.account}</a>
                    <a href="/sitemap.xml">XML</a>
                    <a href={url(lang, "privacy")}>{t.privacy}</a>
                    <a href={url(lang, "cookies")}>{t.cookies}</a>
                  </nav>
                )}
                <div className="index-grid">
                  {categories.map((c, i) => (
                    <section key={c}>
                      <a href={url(lang, "categories/" + c)}>
                        <img
                          src={storyCover(picks[i])}
                          width="480"
                          height="220"
                          alt=""
                        />
                        <h2>{t.categories[c]} ↗</h2>
                      </a>
                      {stories
                        .filter((s) => s.category === c)
                        .map((s) => (
                          <a
                            className="index-link"
                            key={s.id}
                            href={path(lang, s.id)}
                          >
                            <small>
                              {s.year ?? (s.source ? 1970 : t.fiction)}
                            </small>
                            {s.title}
                          </a>
                        ))}
                    </section>
                  ))}
                </div>
              </>
            ) : (
              <Library stories={stories} lang={lang} />
            )}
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
  const group = editions[lang].filter((r) => r.category === category);
  const next = group[(group.indexOf(s) + 1) % group.length];
  return (
    <>
      <Header lang={lang} route={"stories/" + id} />
      <main id="main" className="container page-content">
        <a
          className="text-link back-link"
          href={url(lang, "categories/" + category)}
        >
          <ArrowLeft size={17} />
          {t.categories[category]}
        </a>
        <article itemScope itemType="https://schema.org/Article">
          <meta itemProp="inLanguage" content={lang} />
          <meta itemProp="author" content="QuestAtlas" />
          <link itemProp="mainEntityOfPage" href={origin + path(lang, s.id)} />
          <div className="detail-hero">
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
                  {s.minutes.toLocaleString(lang)} {t.minutes}
                </span>
                {s.source ? t.views : t.paths}
              </div>
            </div>
          </div>
          <div className="detail-grid">
            <div className="detail-copy">
              <section className="prose" itemProp="articleBody">
                {s.scenes.map((scene, i) => (
                  <p key={i}>{scene}</p>
                ))}
                <blockquote>{s.dialogue}</blockquote>
                {s.source && (
                  <a className="text-link" itemProp="citation" href={s.source}>
                    {t.source} ·{" "}
                    {s.id === "apollo-13" ? "NASA" : "Wikipedia (EN)"} ↗
                  </a>
                )}
              </section>
              <EndingPreview
                choices={s.choices}
                heading={s.source ? t.history : t.choose}
              />
              <section>
                <h2>{t.rules}</h2>
                <p>
                  <strong>{t.cast} · </strong>
                  <bdi>{s.cast}</bdi>
                </p>
                <p>{s.mechanic}</p>
                <ol>
                  {s.tasks.map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ol>
              </section>
              <a className="next-story" href={path(lang, next.id)}>
                <small>{t.next}</small>
                <h2>{next.title} →</h2>
              </a>
            </div>
            <aside className="download-panel">
              <h2>{t.download}</h2>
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
            </aside>
          </div>
        </article>
      </main>
    </>
  );
}
