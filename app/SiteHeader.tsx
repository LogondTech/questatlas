import Link from "next/link";
import { Code2, Map as MapIcon } from "lucide-react";
import { words, url, licence, github, type Lang } from "../src/languages";
import { Skip } from "./Menu";
import Header, { Brand } from "./Header";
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
        <Header lang={lang} />
        {children}
        <footer className="site-footer">
          <div className="container footer-inner">
            <Brand lang={lang} />
            <Link prefetch={false} href={url(lang, "sitemap")}>
              <MapIcon size={17} />
              {t.map}
            </Link>
            <a href="/sitemap.xml">XML</a>
            <Link prefetch={false} href={url(lang, "privacy")}>
              {t.privacy}
            </Link>
            <Link prefetch={false} href={url(lang, "cookies")}>
              {t.cookies}
            </Link>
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
