import { Compass, Globe, CircleUserRound } from "lucide-react";
import { langs, path, words, licence, type Lang } from "../src/languages";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./site.css";
export function Frame({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <body>
        <a href="#icerik" className="skip-link">
          {words[lang].skip}
        </a>
        {children}
        <footer className="site-footer">
          <div className="container footer-inner">
            <a href={path(lang)} className="brand">
              <Compass /> QuestAtlas
            </a>
            <a href={licence}>CC BY 4.0</a>
            <a
              href={lang === "tr" ? "/catalog.json" : "/i18n/" + lang + ".json"}
              download
            >
              {words[lang].library} · JSON
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
export function Header({
  lang,
  id = "",
  catalog = false,
  account = false,
}: {
  lang: Lang;
  id?: string;
  catalog?: boolean;
  account?: boolean;
}) {
  const t = words[lang];
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href={path(lang)}>
          <span className="brand-icon">
            <Compass size={21} />
          </span>
          QuestAtlas
        </a>
        <nav className="main-nav">
          <a href={lang === "tr" ? "/katalog/" : path(lang) + "#library"}>
            {t.library}
          </a>
          <a href={path(lang) + "#entegrasyon"}>API & MCP</a>
        </nav>
        <div className="actions">
          <details className="languages">
            <summary aria-label={t.language}>
              <Globe size={17} />
              {t.name}
            </summary>
            <div>
              {langs.map((l) => (
                <a
                  lang={l}
                  dir="auto"
                  key={l}
                  aria-current={lang === l ? "page" : undefined}
                  href={
                    account
                      ? accountUrl(l)
                      : path(l, id) + (catalog ? "#library" : "")
                  }
                >
                  {words[l].name}
                </a>
              ))}
            </div>
          </details>
          <a
            className="user"
            href={accountUrl(lang)}
            title={t.account}
            aria-label={t.account}
          >
            <CircleUserRound />
          </a>
        </div>
      </div>
    </header>
  );
}

function accountUrl(l: Lang) {
  return l === "tr" ? "/hesap/" : path(l) + "account/";
}
