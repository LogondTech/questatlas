import { langs, type Lang } from "../languages.ts";
import {
  cookieName,
  digest,
  now,
  randomToken,
  readCookie,
  sessionSeconds,
  setCookie,
} from "./session.ts";
import type { AccountDatabase } from "./model.ts";

export interface OAuthConfig {
  clientId: string;
  clientSecret: string;
}

function redirect(location: string) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: location,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export async function beginOAuth(url: URL, config: OAuthConfig) {
  const state = randomToken();
  const verifier = randomToken();
  const destination = new URL("https://github.com/login/oauth/authorize");
  destination.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: url.origin + "/api/account/callback",
    state,
    code_challenge: await digest(verifier),
    code_challenge_method: "S256",
  }).toString();
  const response = redirect(destination.href);
  setCookie(
    response,
    url,
    "oauth",
    state +
      "." +
      verifier +
      "." +
      (url.searchParams.get("lang") ?? "tr").slice(0, 2).replace(/[^a-z]/g, ""),
    600,
  );
  return response;
}

export async function finishOAuth(
  request: Request,
  url: URL,
  db: AccountDatabase,
  config: OAuthConfig,
) {
  const [state, verifier, language] =
    readCookie(request, cookieName(url, "oauth"))?.split(".") ?? [];
  const account =
    "/" + (langs.includes(language as Lang) ? language : "tr") + "/account/";
  const code = url.searchParams.get("code");
  function complete(location: string) {
    const response = redirect(location);
    setCookie(response, url, "oauth", "", 0);
    return response;
  }
  if (
    !code ||
    code.length > 512 ||
    !state ||
    state !== url.searchParams.get("state") ||
    !verifier
  ) {
    return complete(account + "?login=error");
  }

  const tokenResponse = await fetch(
    "https://github.com/login/oauth/access_token",
    {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        code_verifier: verifier,
        redirect_uri: url.origin + "/api/account/callback",
      }),
      redirect: "error",
    },
  );
  if (!tokenResponse.ok) return complete(account + "?login=error");
  const { access_token } = (await tokenResponse.json()) as {
    access_token?: unknown;
  };
  if (typeof access_token !== "string")
    return complete(account + "?login=error");
  const github = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: "Bearer " + access_token,
      Accept: "application/vnd.github+json",
      "User-Agent": "QuestAtlas",
    },
    redirect: "error",
  });
  if (!github.ok) return complete(account + "?login=error");
  const identity = (await github.json()) as {
    id: number;
    login?: unknown;
    name?: unknown;
  };
  if (
    !Number.isSafeInteger(identity.id) ||
    identity.id <= 0 ||
    typeof identity.login !== "string"
  ) {
    return complete(account + "?login=error");
  }

  const name = (
    (typeof identity.name === "string" && identity.name.trim()) ||
    identity.login
  ).slice(0, 80);
  const user = await db
    .prepare(
      `INSERT INTO users(github_id, login, name) VALUES (?, ?, ?)
    ON CONFLICT(github_id) DO UPDATE SET login=excluded.login
    RETURNING id`,
    )
    .bind(identity.id, identity.login, name)
    .first<{ id: number }>();
  if (!user) return complete(account + "?login=error");

  await db
    .prepare("DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?")
    .bind(user.id, now())
    .run();
  const session = randomToken();
  const result = await db
    .prepare(
      `INSERT INTO sessions(token_hash,user_id,version,expires_at)
    SELECT ?,id,session_version,? FROM users WHERE id=? AND active=1
    LIMIT 1`,
    )
    .bind(await digest(session), now() + sessionSeconds, user.id)
    .run();
  if (!result.meta.changes) return complete(account + "?login=suspended");

  const old = readCookie(request, cookieName(url, "session"));
  if (old)
    await db
      .prepare("DELETE FROM sessions WHERE token_hash=?")
      .bind(await digest(old))
      .run();
  const response = complete(account);
  setCookie(response, url, "session", session, sessionSeconds);
  return response;
}
