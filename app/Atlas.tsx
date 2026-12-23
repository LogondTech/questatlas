import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  Download,
  Braces,
  Clock3,
  GitFork,
} from "lucide-react";
import { editions } from "../src/editions";
import { words, langs, path, licence, type Lang } from "../src/languages";
import { Header } from "./SiteHeader";
import { storyCover } from "./StoryCard";
import Library from "./katalog/Library";
import EndingPreview from "./senaryo/[id]/EndingPreview";
const origin = "https://questatlas.pages.dev";
export function seo(lang: Lang, id = "", catalog = false): Metadata {
  const t = words[lang],
    s = editions[lang].find((s) => s.id === id);
  const canonical = origin + (catalog ? "/katalog/" : path(lang, id));
  const title =
    (s ? s.title + " · " + s.genre : catalog ? t.library : t.tag) +
    " | QuestAtlas";
  const description =
    s?.summary ?? (catalog ? t.search + ". " + t.intro : t.intro);
  const languages = catalog
    ? undefined
    : Object.fromEntries([
        ...langs.map((l) => [l, origin + path(l, id)]),
        ["x-default", origin + path("en", id)],
      ]);
  const images = [origin + (s ? storyCover(s.id) : "/art/hero.webp")];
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
export function Home({
  lang,
  catalog = false,
}: {
  lang: Lang;
  catalog?: boolean;
}) {
  const t = words[lang],
    stories = editions[lang];
  return (
    <>
      <Header lang={lang} catalog={catalog} />
      <main id="icerik" className="container">
        {!catalog && (
          <section className="hero">
            <div className="hero-content">
              <p className="eyebrow">
                <span />
                {t.tag.toLocaleUpperCase(lang)}
              </p>
              <h1>
                {t.headline}
                <span>.</span>
              </h1>
              <p className="hero-summary">{t.intro}</p>
              <div className="actions">
                <a className="button button-primary" href="#library">
                  {t.library}
                  <ArrowRight size={18} />
                </a>
                <a className="button button-outline" href={path(lang, "yanki")}>
                  {t.read}
                </a>
              </div>
            </div>
          </section>
        )}
        <section className="featured" id="library">
          {catalog ? <h1>{t.library}</h1> : <h2>{t.library}</h2>}
          <Library stories={stories} lang={lang} />
        </section>
        <section className="integration" id="entegrasyon">
          <div>
            <h2>{t.tools}</h2>
            <p>
              {t.instructions} <code>search_scenarios</code> ·{" "}
              <code>get_scenario</code> (TR)
            </p>
            <div className="integration-links">
              <a className="text-link" href="/api/scenarios">
                REST API (TR)
              </a>
              <a
                className="text-link"
                href={
                  lang === "tr" ? "/catalog.json" : "/i18n/" + lang + ".json"
                }
                download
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
      </main>
    </>
  );
}
export function Reader({ lang, id }: { lang: Lang; id: string }) {
  const t = words[lang],
    s = editions[lang].find((s) => s.id === id);
  if (!s) notFound();
  const file = "/indirme/" + (lang === "tr" ? "" : lang + "/") + id;
  return (
    <>
      <Header lang={lang} id={id} />
      <main id="icerik" className="container page-content">
        <a className="text-link back-link" href={path(lang) + "#library"}>
          <ArrowLeft size={16} />
          {t.library}
        </a>
        <article itemScope itemType="https://schema.org/CreativeWork">
          <meta itemProp="inLanguage" content={lang} />
          <meta itemProp="author" content="QuestAtlas" />
          <div className="detail-hero">
            <img
              itemProp="image"
              src={storyCover(id)}
              alt=""
              width="680"
              height="400"
            />
            <div>
              <span className="genre" itemProp="genre">
                {s.genre}
              </span>
              <h1 itemProp="name">{s.title}</h1>
              <p itemProp="description" className="page-intro">
                {s.summary}
              </p>
              <div className="story-meta">
                <span>
                  <Clock3 size={17} />
                  {s.minutes.toLocaleString(lang)} {t.minutes}
                </span>
                <span>
                  <GitFork size={17} />
                  {s.source ? t.views : t.paths}
                </span>
              </div>
            </div>
          </div>
          <div className="detail-grid">
            <div className="detail-copy">
              <section className="prose" itemProp="text">
                {s.scenes.map((scene, i) => (
                  <p key={i}>{scene}</p>
                ))}
                <blockquote>{s.dialogue}</blockquote>
                {s.source && (
                  <a className="text-link" itemProp="citation" href={s.source}>
                    NASA · Apollo 13 ↗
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
                  {s.cast}
                </p>
                <p>{s.mechanic}</p>
                <ol>
                  {s.tasks.map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ol>
              </section>
            </div>
            <aside className="download-panel">
              <h2>{t.download}</h2>
              <a className="button button-primary" download href={file + ".md"}>
                <Download size={17} /> Markdown
              </a>
              <a
                className="button button-outline"
                download
                href={file + ".json"}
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
