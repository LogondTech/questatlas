import { readFileSync } from "node:fs";
import { search as filter } from "./public/format.js";
export const stories = JSON.parse(
  readFileSync(new URL("./public/catalog.json", import.meta.url)),
);
export const search = (q) => filter(stories, q);
export const get = (id) => stories.find((s) => s.id === id);
