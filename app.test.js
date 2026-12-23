import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { server } from "./server.js";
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
