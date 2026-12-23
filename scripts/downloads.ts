import { mkdirSync, writeFileSync } from "node:fs";
import { editions } from "../src/editions.ts";
import { langs, slug } from "../src/languages.ts";
import { markdown } from "../src/format.ts";
for (const lang of langs) {
  const dir = "out/downloads/" + lang + "/";
  mkdirSync(dir, { recursive: true });

  for (const s of editions[lang]) {
    if (!/^[a-z0-9-]+$/.test(s.id)) throw Error(s.id);
    writeFileSync(dir + slug(s.id) + ".md", markdown(s, lang));
    writeFileSync(dir + slug(s.id) + ".json", JSON.stringify(s, null, 2));
  }
}
