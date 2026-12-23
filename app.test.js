import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { server } from "./http.js";
import { stories } from "./catalog.js";
test("HTTP search and downloads", async (t) => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const request = (path) =>
    fetch(
      "http://127.0.0.1:" + server.address().port + "/api/scenarios" + path,
    );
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
  const [hit] = await call("search_scenarios", { q: "korku" });
  assert.deepEqual(await call("get_scenario", { id: hit.id }), stories[1]);
});

test("CLI prints a working address", { timeout: 10000 }, async (t) => {
  const { spawn } = await import("node:child_process");
  const child = spawn(process.execPath, ["server.js"], {
    env: { ...process.env, PORT: "0" },
  });
  t.after(() => child.kill());
  let output = "";
  for await (const chunk of child.stdout) {
    output += chunk;
    const url = output.match(/http:\/\/127\.0\.0\.1:\d+(?=\s)/);
    if (url) {
      assert.equal((await fetch(url[0])).status, 200);
      return;
    }
  }
  assert.fail(output);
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
