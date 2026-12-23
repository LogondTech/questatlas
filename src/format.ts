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
export function search(stories: Story[], q = "") {
  const words = fold(q).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return stories;
  return stories.filter((s) => {
    const text = fold(
      [
        s.id,
        s.title,
        s.genre,
        s.summary,
        s.cast,
        s.mechanic,
        s.dialogue,
        ...(s.scenes ?? []),
        ...s.tasks,
        ...s.choices.flatMap((c) => [c.action, c.ending]),
      ].join(" "),
    );
    return words.every((word) => text.includes(word));
  });
}
export function markdown(s: Story, lang: Lang = "tr") {
  const t = words[lang];
  return (
    [
      "# " + s.title,
      s.genre + " · " + s.minutes + " " + t.minutes,
      s.summary,
      ...(s.scenes ?? []),
      "## " + t.cast,
      s.cast,
      "## " + t.rules,
      s.mechanic,
      "## " + t.tasks,
      ...s.tasks.map((task, i) => i + 1 + ". " + task),
      s.dialogue,
      "## " + (s.source ? t.history : t.choose),
      ...s.choices.map((c) => "### " + c.action + "\n\n" + c.ending),
      s.source,
      s.license,
      origin + path(lang, s.id),
    ]
      .filter(Boolean)
      .join("\n\n") + "\n"
  );
}
