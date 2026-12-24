"use client";
import { useState } from "react";
import { words, type Lang } from "../src/languages";
import type { Story } from "../src/story";

export default function Puzzle({
  puzzle,
  onSolved,
  lang,
}: {
  onSolved?: () => void;
  puzzle: NonNullable<Story["puzzle"]>;
  lang: Lang;
}) {
  const t = words[lang];
  const [result, setResult] = useState<boolean | null>(null);
  return (
    <section className="puzzle">
      {!onSolved && <h2>{t.categories.puzzles}</h2>}
      <p>{puzzle.question}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const value = String(new FormData(event.currentTarget).get("answer"))
            .trim()
            .replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) & 15));
          const solved = /^\d+$/.test(value) && Number(value) === puzzle.answer;
          setResult(solved);
          if (solved) onSolved?.();
        }}
      >
        <input
          name="answer"
          inputMode="numeric"
          maxLength={8}
          required
          aria-label={t.answer}
          placeholder={t.answer}
          onChange={() => setResult(null)}
        />
        <button className="button button-primary">{t.check}</button>
        <output aria-live="polite">
          {result === null ? null : result ? t.correct : t.retry}
        </output>
      </form>
      <details>
        <summary>{t.solution}</summary>
        <bdi dir="ltr">{puzzle.solution}</bdi> ·{" "}
        {puzzle.answer.toLocaleString(lang)}
      </details>
    </section>
  );
}
