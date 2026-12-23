import { readFileSync } from "node:fs";
export const stories = JSON.parse(
  readFileSync(new URL("./stories.json", import.meta.url)),
);
const fold = (s) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i");
export function search(q = "") {
  return stories.filter((s) =>
    fold(q)
      .trim()
      .split(/\s+/)
      .every((w) => fold(Object.values(s).join(" ")).includes(w)),
  );
}
export const get = (id) => stories.find((s) => s.id === id);
export function markdown(s) {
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
