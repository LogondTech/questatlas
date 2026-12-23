import { mkdirSync, writeFileSync } from "node:fs";
import { editions } from "../src/editions.ts";
import { words, langs, path } from "../src/languages.ts";
import { markdown } from "../src/format.ts";
for (const lang of langs) {
  const dir = "out/indirme/" + (lang === "tr" ? "" : lang + "/");
  mkdirSync(dir, { recursive: true });
  const t = words[lang];
  for (const s of editions[lang]) {
    if (!/^[a-z0-9-]+$/.test(s.id)) throw Error(s.id);
    const md =
      lang === "tr"
        ? markdown(s)
        : [
            "# " + s.title,
            s.genre + " · " + s.minutes + " " + t.minutes,
            s.summary,
            ...s.scenes,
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
          ]
            .filter(Boolean)
            .join("\n\n");
    writeFileSync(
      dir + s.id + ".md",
      md + "\n\nhttps://questatlas.pages.dev" + path(lang, s.id) + "\n",
    );
    writeFileSync(dir + s.id + ".json", JSON.stringify(s, null, 2));
  }
}
