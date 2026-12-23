import { mkdirSync, writeFileSync } from "node:fs";
import { stories } from "../src/catalog.ts";
import { markdown } from "../src/format.ts";

mkdirSync("out/indirme", { recursive: true });
for (const story of stories) {
  if (!/^[a-z0-9-]+$/.test(story.id))
    throw new Error("Geçersiz senaryo kimliği: " + story.id);
  writeFileSync("out/indirme/" + story.id + ".md", markdown(story));
  writeFileSync(
    "out/indirme/" + story.id + ".json",
    JSON.stringify(story, null, 2),
  );
}
