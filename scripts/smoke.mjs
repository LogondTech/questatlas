import assert from "node:assert/strict";
import { stories } from "../src/catalog.ts";

const origin = process.argv.includes("--production")
  ? "https://questatlas.pages.dev"
  : process.env.QUESTATLAS_BASE_URL ?? "http://127.0.0.1:8789";
const request = (path) => fetch(new URL(path, origin));
const catalog = "/api/scenarios";

const home = await request("/");
assert.equal(home.status, 200);
assert.match(await home.text(), /QuestAtlas/);

const account = await request("/api/account/session");
assert.equal(account.status, 200);
assert.equal(account.headers.get("cache-control"), "no-store");
assert.equal(typeof (await account.json()).configured, "boolean");

const response = await request(catalog);
assert.equal(response.status, 200);
assert.deepEqual(await response.json(), stories);
// Pages stores the response asynchronously. Public requests can hit different edges.
const hit = await request(catalog);
assert.equal(hit.status, 200);
const cache = hit.headers.get("X-QuestAtlas-Cache");
if (new URL(origin).protocol === "https:") {
  assert.ok(cache === "HIT" || cache === "MISS");
} else {
  assert.equal(cache, "HIT");
}
const search = await request(catalog + "?q=sis");
assert.equal(search.headers.get("X-QuestAtlas-Cache"), "BYPASS");
assert.ok((await search.json()).some((s) => s.id === "fener"));

for (const story of stories) {
  const detail = await request("/senaryo/" + story.id + "/");
  assert.equal(detail.status, 200);
  assert.ok((await detail.text()).includes(story.title));

  const markdown = await request(catalog + "/" + story.id + ".md");
  assert.ok((await markdown.text()).includes(story.title));

  const download = await request("/indirme/" + story.id + ".json");
  assert.deepEqual(await download.json(), story);
}
console.log("Pages routes, account API, catalog, cache and downloads OK");
