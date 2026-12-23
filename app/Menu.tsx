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
