import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { onRequest } from "./functions/api/account/[[path]].ts";
import { digest } from "./src/account/session.ts";

test("GitHub sign-in, profile, role changes and account suspension", async (t) => {
  const sqlite = new DatabaseSync(":memory:");
  t.after(() => sqlite.close());
  sqlite.exec(
    readFileSync(
      new URL("./migrations/0002_accounts.sql", import.meta.url),
      "utf8",
    ),
  );
  const DB = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      function withArgs(args) {
        return {
          bind: (...values) => withArgs(values),
          first: async () => statement.get(...args) ?? null,
          all: async () => ({ results: statement.all(...args) }),
          run: async () => ({ meta: statement.run(...args) }),
        };
      }
      return withArgs([]);
    },
  };
  const env = {
    DB,
    GITHUB_CLIENT_ID: "test-client",
    GITHUB_CLIENT_SECRET: "unused-test-secret",
  };
  const origin = "https://questatlas.example";
  function call(
    path,
    { cookie, body, requestOrigin = origin, bindings = env } = {},
  ) {
    const headers = {};
    if (cookie) headers.Cookie = cookie;
    if (body) {
      headers.Origin = requestOrigin;
      headers["Content-Type"] = "application/json";
    }
    return onRequest({
      request: new Request(origin + "/api/account/" + path, {
        method: body ? "POST" : "GET",
        headers,
        body: body ? JSON.stringify(body) : undefined,
      }),
      env: bindings,
    });
  }
  let githubId = 1;
  let challenge;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url === "https://github.com/login/oauth/access_token") {
      assert.equal(await digest(options.body.get("code_verifier")), challenge);
      return Response.json({ access_token: "test-token" });
    }
    assert.equal(url, "https://api.github.com/user");
    return Response.json({
      id: githubId,
      login: "user" + githubId,
      name: "Oyuncu " + githubId,
    });
  });

  async function login() {
    const grant = await call("login");
    assert.equal(grant.status, 303);
    const cookie = grant.headers.getSetCookie()[0].split(";")[0];
    const url = new URL(grant.headers.get("location"));
    challenge = url.searchParams.get("code_challenge");
    assert.equal(url.searchParams.get("code_challenge_method"), "S256");
    const invalid = await call("callback?code=demo&state=wrong", { cookie });
    assert.equal(invalid.headers.get("location"), "/tr/account/?login=error");
    const exchange = await call(
      "callback?code=demo&state=" + url.searchParams.get("state"),
      { cookie },
    );
    const session = exchange.headers
      .getSetCookie()
      .find((value) => value.startsWith("__Host-qa_session="));
    assert.equal(exchange.headers.get("location"), "/tr/account/");
    assert.match(session, /HttpOnly; SameSite=Lax; Secure/);
    return session.split(";")[0];
  }

  assert.equal(
    (await (await call("session", { bindings: {} })).json()).configured,
    false,
  );
  const member = await login();
  const initial = await call("session", { cookie: member });
  assert.equal(initial.headers.get("cache-control"), "no-store");
  const { user } = await initial.json();
  assert.equal(user.role, "member");
  assert.equal((await call("users", { cookie: member })).status, 403);
  assert.equal(
    (
      await call("profile", {
        cookie: member,
        body: { name: "Yeni Ad" },
        requestOrigin: "https://other.example",
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await (
        await call("profile", { cookie: member, body: { name: " Yeni Ad " } })
      ).json()
    ).user.name,
    "Yeni Ad",
  );

  githubId = 2;
  const admin = await login();
  sqlite.prepare("UPDATE users SET role='admin' WHERE github_id=2").run();
  assert.equal(
    (await (await call("users", { cookie: admin })).json()).users.length,
    2,
  );
  assert.equal(
    (
      await call("users", {
        cookie: admin,
        body: { id: user.id, change: "admin" },
      })
    ).status,
    200,
  );
  assert.equal((await call("users", { cookie: member })).status, 200);
  assert.equal(
    (
      await call("users", {
        cookie: admin,
        body: { id: user.id, change: "disable" },
      })
    ).status,
    200,
  );
  assert.equal((await call("users", { cookie: member })).status, 401);
  assert.equal(
    (
      await call("users", {
        cookie: admin,
        body: { id: user.id, change: "enable" },
      })
    ).status,
    200,
  );
  assert.equal((await call("users", { cookie: member })).status, 401);

  const logout = await call("logout", { cookie: admin, body: {} });
  assert.match(logout.headers.getSetCookie()[0], /Max-Age=0/);
  assert.equal((await call("users", { cookie: admin })).status, 401);
});
