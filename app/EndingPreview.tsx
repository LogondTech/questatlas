"use client";
import Puzzle from "./Puzzle";
import { fragment, sequence } from "../src/sequence";
import { useState } from "react";
import type { Story } from "../src/story";
import { words, type Lang } from "../src/languages";

type Props = Pick<Story, "choices" | "sideQuest" | "scenes" | "id"> & {
  heading: string;
  lang: Lang;
};

export default function EndingPreview({
  id,
  choices,
  heading,
  lang,
  sideQuest,
  scenes,
}: Props) {
  const t = words[lang];
  const [mistake, setMistake] = useState<number | null>(null);
  const [picks, setPicks] = useState<number[]>([]);
  const [investigated, setInvestigated] = useState(false);
  const complete = sideQuest ? investigated : picks.length === scenes.length;
  const failed =
    mistake !== null || picks.some((value, index) => value !== index);
  const order = sequence(id, scenes.length);
  return (
    <>
      <details className="quest side">
        <summary>
          {sideQuest ? t.sideQuest + " · " + sideQuest.goal : t.sequence}{" "}
          {complete && !failed && "✓"}
        </summary>
        {sideQuest ? (
          investigated ? (
            <p role="status">{sideQuest.discovery}</p>
          ) : sideQuest.investigation ? (
            <>
              <p>{sideQuest.action}</p>
              {sideQuest.investigation.options.map((option, index) => (
                <button
                  type="button"
                  key={index}
                  className="evidence"
                  disabled={mistake === index}
                  onClick={() => {
                    if (sideQuest.investigation?.answer === index) {
                      setMistake(null);
                      setInvestigated(true);
                    } else setMistake(index);
                  }}
                >
                  <b>{(index + 1).toLocaleString(lang)}</b>
                  {option}
                </button>
              ))}
            </>
          ) : sideQuest.challenge ? (
            <Puzzle
              lang={lang}
              puzzle={{ ...sideQuest.challenge, question: sideQuest.action }}
              onSolved={() => setInvestigated(true)}
            />
          ) : (
            <button onClick={() => setInvestigated(true)}>
              {sideQuest.action}
            </button>
          )
        ) : (
          <>
            <p>{t.instructions}</p>
            {order.map((index) => (
              <button
                key={index}
                disabled={failed || picks.includes(index)}
                onClick={() => setPicks([...picks, index])}
              >
                <b>
                  {picks.includes(index)
                    ? (picks.indexOf(index) + 1).toLocaleString(lang)
                    : "·"}
                </b>
                {fragment(scenes[index])}
              </button>
            ))}
          </>
        )}
        <output aria-live="polite">
          {failed ? t.retry : complete ? t.done : ""}
        </output>
        {(investigated || failed || picks.length > 0) && (
          <button
            className="restart"
            onClick={() => {
              setMistake(null);
              setPicks([]);
              setInvestigated(false);
            }}
          >
            {t.restart}
          </button>
        )}
      </details>
      <section className="outcomes">
        <h2>{heading}</h2>
        {choices.map((choice, i) => (
          <details key={choice.action} name="ending">
            <summary>{choice.action}</summary>
            <blockquote>{choice.ending}</blockquote>
            {investigated && sideQuest && (
              <blockquote>{sideQuest.consequences[i]}</blockquote>
            )}
          </details>
        ))}
      </section>
    </>
  );
}
