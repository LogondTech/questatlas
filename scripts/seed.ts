import { mkdirSync, writeFileSync } from "node:fs";
import { stories } from "../src/catalog.ts";

const quote = (s: string) => "'" + s.replaceAll("'", "''") + "'";
const sql = stories.map(
  (story, i) =>
    `INSERT INTO scenarios(id,position,payload,published) VALUES (${quote(story.id)},${i},${quote(JSON.stringify(story))},1)
ON CONFLICT(id) DO UPDATE SET position=excluded.position,payload=excluded.payload,published=1;`,
);
mkdirSync("dist", { recursive: true });
writeFileSync("dist/seed.sql", sql.join("\n"));
