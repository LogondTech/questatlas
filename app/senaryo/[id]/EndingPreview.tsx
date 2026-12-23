"use client";
import { useState } from "react";
import type { Story } from "../../../src/story";

export default function EndingPreview({
  choices,
}: {
  choices: Story["choices"];
}) {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <section>
      <h2>Seçimler ve finaller</h2>
      <p>Sonucunu görmek için bir seçim yap.</p>
      <div className="actions">
        {choices.map((choice, index) => (
          <button
            key={index}
            aria-pressed={selected === index}
            className="button button-outline"
            onClick={() => setSelected(index)}
          >
            {choice.action}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {selected !== null && (
          <blockquote>{choices[selected].ending}</blockquote>
        )}
      </div>
    </section>
  );
}
