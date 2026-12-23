"use client";
import { Check, ChevronDown, Globe2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { langs, url, words, type Lang } from "../src/languages";

export function Menu({ lang, route }: { lang: Lang; route: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = menu.current!;
    const header = el.closest("header")!;
    const measure = () =>
      document.documentElement.style.setProperty(
        "--header",
        header.offsetHeight + "px",
      );
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    measure();
    const outside = (event: Event) => {
      if (!el.contains(event.target as Node)) el.open = false;
    };
    const key = (event: KeyboardEvent) => {
      if (el.open && event.key === "Escape") {
        el.open = false;
        el.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", key);
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <details ref={menu} className="languages">
      <summary aria-label={words[lang].language + " · " + words[lang].name}>
        <Globe2 size={17} />
        {words[lang].name}
        <ChevronDown size={14} />
      </summary>
      <div>
        {langs.map((l) => (
          <a
            aria-current={lang === l ? "page" : undefined}
            key={l}
            href={url(l, route)}
            hrefLang={l}
            onClick={() => {
              try {
                localStorage.setItem("questatlas-language", l);
              } catch {}
            }}
          >
            <bdi lang={l}>{words[l].name}</bdi>
            {lang === l ? (
              <Check size={17} />
            ) : (
              <small>{l.toUpperCase()}</small>
            )}
          </a>
        ))}
      </div>
    </details>
  );
}
export function Skip({ label }: { label: string }) {
  return (
    <button
      className="skip-link"
      onClick={() => {
        const main = document.querySelector("main");
        if (main) {
          main.tabIndex = -1;
          main.focus();
        }
      }}
    >
      {label}
    </button>
  );
}

import { Sun, Moon } from "lucide-react";
export function Theme({ lang }: { lang: Lang }) {
  const [light, dark] = {
    tr: ["Açık tema", "Koyu tema"],
    en: ["Light theme", "Dark theme"],
    fr: ["Thème clair", "Thème sombre"],
    de: ["Helles Design", "Dunkles Design"],
    es: ["Tema claro", "Tema oscuro"],
    it: ["Tema chiaro", "Tema scuro"],
    ar: ["المظهر الفاتح", "المظهر الداكن"],
  }[lang];
  return (
    <button
      className="theme"
      onClick={() => {
        const root = document.documentElement;
        root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
        try {
          localStorage.setItem("questatlas-theme", root.dataset.theme);
        } catch {}
      }}
    >
      <span title={light}>
        <Sun size={19} />
        <span className="sr">{light}</span>
      </span>
      <span title={dark}>
        <Moon size={19} />
        <span className="sr">{dark}</span>
      </span>
    </button>
  );
}

import { useRouter, usePathname } from "next/navigation";
import { Search } from "lucide-react";
export function TopSearch({ lang }: { lang: Lang }) {
  const router = useRouter();
  const pathname = usePathname();
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (field.current)
      field.current.value = new URLSearchParams(location.search).get("q") || "";
  }, [pathname]);
  return (
    <form
      role="search"
      className="top-search"
      action={url(lang, "search")}
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        const q = field.current?.value.trim() || "";
        const target =
          url(lang, "search") + (q ? "?" + new URLSearchParams({ q }) : "");
        router.push(target);
      }}
    >
      <input
        name="q"
        type="search"
        aria-label={words[lang].search}
        placeholder={words[lang].search}
        ref={field}
        maxLength={160}
      />
      <button aria-label={words[lang].search} type="submit">
        <Search size={19} />
      </button>
    </form>
  );
}
