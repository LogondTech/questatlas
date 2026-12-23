import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { api } from "./src/api.ts";
import { serve } from "./functions/api/[[path]].ts";
import { stories } from "./src/catalog.ts";
import { editions } from "./src/editions.ts";
test("Localized API catalogs and English routes", async () => {
  for (const [lang, list] of Object.entries(editions)) {
    const get = async (path) =>
      api(
        "GET",
        new URL("https://example.org/api/scenarios" + path + "?lang=" + lang),
      );
    const response = await get("");
    assert.equal(response.headers.get("content-language"), lang);
    assert.deepEqual(await response.json(), list);
    assert.deepEqual(await (await get("/echo-station")).json(), list[0]);
  }
});
test("HTTP search and downloads", async () => {
  const request = (path) =>
    api("GET", new URL("https://example.org/api/scenarios" + path));
  assert.equal((await request("?q=" + "a".repeat(161))).status, 400);
  assert.equal(
    (await (await request("?q=bilim%20kurgu")).json())[0].id,
    "yanki",
  );
  assert.equal((await request("/unknown")).status, 404);
  for (const s of stories) {
    assert.deepEqual(await (await request("/" + s.id + ".json")).json(), s);
    const md = await request("/" + s.id + ".md");
    assert.match(md.headers.get("content-disposition"), /attachment/);
    assert.ok((await md.text()).includes(s.choices[1].ending));
  }
});
test("MCP search and get", async (t) => {
  const client = new Client({ name: "test", version: "1" });
  await client.connect(
    new StdioClientTransport({ command: process.execPath, args: ["mcp.js"] }),
  );
  t.after(() => client.close());
  const call = async (name, args) =>
    JSON.parse(
      (await client.callTool({ name, arguments: args })).content[0].text,
    );
  for (const [lang, list] of Object.entries(editions))
    assert.deepEqual(
      await call("get_scenario", { id: "echo-station", lang }),
      list[0],
    );
  const hits = await call("search_scenarios", { q: "korku" });
  assert.ok(hits.length >= 10);
  const hit = hits.find((s) => s.id === "fener");
  assert.ok(hit);
  assert.deepEqual(await call("get_scenario", { id: hit.id }), stories[1]);
});

test("edge cache excludes searches, errors and authenticated requests", async () => {
  const entries = new Map();
  const cache = {
    match: async (key) => entries.get(key)?.clone(),
    put: async (key, res) => entries.set(key, res),
  };
  const call = (path, headers = {}, env = {}) =>
    serve(
      new Request("https://example.org/api/scenarios" + path, { headers }),
      env,
      cache,
      () => {},
    );
  for (const [path, expected] of [
    ["", "MISS"],
    ["", "HIT"],
    ["?q=ay", "BYPASS"],
    ["/unknown", "BYPASS"],
  ]) {
    assert.equal(
      (await call(path)).headers.get("X-QuestAtlas-Cache"),
      expected,
    );
  }
  assert.equal(
    (await call("", { Cookie: "x=y" })).headers.get("X-QuestAtlas-Cache"),
    "BYPASS",
  );
  assert.equal(
    (
      await call(
        "",
        {},
        {
          DB: {
            prepare() {
              throw Error();
            },
          },
        },
      )
    ).status,
    503,
  );
  assert.equal(entries.size, 1);
});

test("catalog contract", () => {
  assert.ok(stories.length);
  assert.equal(new Set(stories.map((s) => s.id)).size, stories.length);
  const required = (value) =>
    assert.ok(typeof value === "string" && value.trim());
  for (const s of stories) {
    assert.match(s.id, /^[a-z0-9-]+$/);
    for (const key of [
      "title",
      "summary",
      "genre",
      "license",
      "mechanic",
      "cast",
      "dialogue",
    ])
      required(s[key]);
    assert.ok(Number.isInteger(s.minutes) && s.minutes > 0);
    assert.ok(s.tasks.length && s.choices.length >= 2);
    s.tasks.forEach(required);
    for (const c of s.choices) {
      required(c.action);
      required(c.ending);
    }
  }
});
