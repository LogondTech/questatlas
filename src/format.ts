import { fragment, sequence } from "./sequence.ts";
import { words, path, origin, type Lang } from "./languages.ts";
import type { Story } from "./story.ts";
const fold = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i")
    .replaceAll("ß", "ss")
    .replaceAll("’", "'");
export function search(stories: Story[], q = "", lang: Lang = "tr") {
  const tokens = fold(q).trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return stories;
  return stories.filter((s) => {
    const text = fold(
      [
        s.id,
        s.title,
        s.genre,
        ...(s.genres ?? []).map(
          (k) => words[lang].categories[k as keyof typeof words.tr.categories],
        ),
        s.summary,
        s.cast,
        s.mechanic,
        s.dialogue,
        s.puzzle?.question,
        ...(s.scenes ?? []),
        ...s.tasks,
        s.sideQuest?.goal,
        s.sideQuest?.investigation?.clue,
        ...(s.sideQuest?.investigation?.options ?? []),
        s.sideQuest?.action,
        s.sideQuest?.discovery,
        ...(s.sideQuest?.consequences ?? []),
        ...s.choices.flatMap((c) => [c.action, c.ending]),
      ].join(" "),
    );
    return tokens.every((word) => text.includes(word));
  });
}
export function markdown(s: Story, lang: Lang = "tr") {
  const t = words[lang];
  return (
    [
      "# " + s.title,
      s.genre + " · " + s.minutes + " " + t.minutes,
      s.summary,
      ...(s.scenes ?? []).flatMap((scene, i) =>
        i === s.scenes.length - 2 && s.sideQuest?.investigation
          ? [scene, s.sideQuest.investigation.clue]
          : [scene],
      ),
      "## " + t.cast,
      s.cast,
      "## " + t.rules,
      s.mechanic,
      "## " + t.mainQuest,
      ...s.tasks.map((task, i) => i + 1 + ". " + task),
      s.tasks.includes(s.dialogue) ? null : s.dialogue,
      "## " + (s.sideQuest ? t.sideQuest : t.sequence),
      ...(s.sideQuest
        ? [
            s.sideQuest.goal,
            s.sideQuest.action,
            ...(s.sideQuest.investigation
              ? [
                  ...s.sideQuest.investigation.options.map(
                    (option, i) => i + 1 + ". " + option,
                  ),
                  t.solution +
                    " · " +
                    s.sideQuest.investigation.options[
                      s.sideQuest.investigation.answer
                    ],
                ]
              : []),
            ...(s.sideQuest.challenge
              ? [
                  t.solution +
                    " · " +
                    s.sideQuest.challenge.solution +
                    " (" +
                    s.sideQuest.challenge.answer +
                    ")",
                ]
              : []),
            s.sideQuest.discovery,
          ]
        : [
            t.instructions,
            ...sequence(s.id, s.scenes.length).map((i) => fragment(s.scenes[i])),
          ]),
      ...(s.puzzle
        ? [
            t.categories.puzzles,
            s.puzzle.question,
            t.solution +
              " · " +
              s.puzzle.solution +
              " (" +
              s.puzzle.answer +
              ")",
          ]
        : []),
      "## " + (s.source ? t.history : t.choose),
      ...s.choices.map(
        (c, i) =>
          "### " +
          c.action +
          "\n\n" +
          c.ending +
          (s.sideQuest
            ? "\n\n" + t.sideQuest + " · " + s.sideQuest.consequences[i]
            : ""),
      ),
      s.source,
      s.license,
      origin + path(lang, s.id),
    ]
      .filter(Boolean)
      .join("\n\n") + "\n"
  );
}
