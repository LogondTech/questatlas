import { Compass, CircleUserRound, Code2, Map as MapIcon } from "lucide-react";
import { words, url, licence, github, type Lang } from "../src/languages";
import { Menu, Skip, Theme, TopSearch } from "./Menu";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./site.css";

function Brand({ lang }: { lang: Lang }) {
  return (
    <a href={url(lang)} dir="ltr" className="brand">
      <Compass size={29} />
      <span>
        Quest<b>Atlas</b>
      </span>
    </a>
  );
}
export function Frame({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  const t = words[lang];
  return (
    <html
      suppressHydrationWarning
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <head>
        <script src="/theme.js" />
      </head>
      <body>
        <Skip label={t.skip} />
        {children}
        <footer className="site-footer">
          <div className="container footer-inner">
            <Brand lang={lang} />
            <a href={url(lang, "sitemap")}>
              <MapIcon size={17} />
              {t.map}
            </a>
            <a href="/sitemap.xml">XML</a>
            <a href={url(lang, "privacy")}>{t.privacy}</a>
            <a href={url(lang, "cookies")}>{t.cookies}</a>
            <a href="/LICENSE.txt">MIT</a>
            <a href={licence}>CC BY 4.0</a>
            <a href="/credits.txt">
              {
                {
                  tr: "Görseller",
                  en: "Image credits",
                  de: "Bildnachweise",
                  fr: "Crédits photos",
                  es: "Créditos de imágenes",
                  it: "Crediti fotografici",
                  ar: "مصادر الصور",
                }[lang]
              }
            </a>
            <a href={github}>
              <Code2 size={17} />
              GitHub
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
export function Header({ lang, route = "" }: { lang: Lang; route?: string }) {
  const t = words[lang];
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand lang={lang} />
        <TopSearch lang={lang} />
        <nav className="main-nav">
          {[
            ["catalog", t.catalog],
            ["categories", t.topics],
            ["developers", t.tools],
          ].map(([key, label]) => (
            <a
              key={key}
              href={url(lang, key)}
              aria-current={route.split("/")[0] === key ? "page" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="actions">
          <Theme lang={lang} />
          <Menu lang={lang} route={route} />
          <a
            className="user"
            href={url(lang, "account")}
            aria-label={t.account}
          >
            <CircleUserRound size={22} />
          </a>
        </div>
      </div>
    </header>
  );
}
