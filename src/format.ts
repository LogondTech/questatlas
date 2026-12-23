import type { Story } from "./story.ts";
const fold = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i");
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
        ...s.tasks,
        ...s.choices.flatMap((c) => [c.action, c.ending]),
      ].join(" "),
    );
    return words.every((word) => text.includes(word));
  });
}
export function markdown(s: Story) {
  return [
    "# " + s.title,
    s.genre + " · " + s.minutes + " dk",
    s.summary,
    "## Karakterler",
    s.cast,
    "## Oynanış",
    s.mechanic,
    "## Görevler",
    ...s.tasks.map((t, i) => i + 1 + ". " + t),
    "## Diyalog",
    s.dialogue,
    "## Seçimler ve finaller",
    ...s.choices.map((c) => "### " + c.action + "\n\n" + c.ending),
    s.license,
  ].join("\n\n");
}
