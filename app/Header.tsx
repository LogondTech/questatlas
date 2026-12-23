"use client";
import Link from "next/link";
import { Compass, CircleUserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { Menu, TopSearch, Theme } from "./Menu";
import { words, url, type Lang } from "../src/languages";

export function Brand({ lang }: { lang: Lang }) {
  return (
    <Link prefetch={false} href={url(lang)} dir="ltr" className="brand">
      <Compass size={29} />
      <span>
        Quest<b>Atlas</b>
      </span>
    </Link>
  );
}
export default function Header({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  const route = pathname.split("/").slice(2).join("/").replace(/\/$/, "");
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
            <Link
              prefetch={false}
              key={key}
              href={url(lang, key)}
              aria-current={route.split("/")[0] === key ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="actions">
          <Theme lang={lang} />
          <Menu lang={lang} route={route} />
          <Link
            prefetch={false}
            className="user"
            href={url(lang, "account")}
            aria-label={t.account}
          >
            <CircleUserRound size={22} />
          </Link>
        </div>
      </div>
    </header>
  );
}
