import assert from "node:assert/strict";
import { stories } from "../src/catalog.ts";
const url = "http://127.0.0.1:8789/api/scenarios";
const response = await fetch(url);
assert.equal(response.status, 200);
assert.deepEqual(await response.json(), stories);
const hit = await fetch(url);
assert.equal(hit.headers.get("X-QuestAtlas-Cache"), "HIT");
const search = await fetch(url + "?q=sis");
assert.equal(search.headers.get("X-QuestAtlas-Cache"), "BYPASS");
assert.ok((await search.json()).some((s) => s.id === "fener"));
for (const s of stories) {
  const md = await fetch(url + "/" + s.id + ".md");
  assert.ok((await md.text()).includes(s.title));
}
console.log("Pages API, catalog, cache and downloads OK");
