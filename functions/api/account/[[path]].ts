import type { AccountDatabase, User } from "../../../src/account/model.ts";
import { beginOAuth, finishOAuth } from "../../../src/account/oauth.ts";
import {
  cookieName,
  currentUser,
  digest,
  readCookie,
  setCookie,
} from "../../../src/account/session.ts";

interface Context {
  request: Request;
  env: {
    DB?: AccountDatabase;
    GITHUB_CLIENT_ID?: string;
    GITHUB_CLIENT_SECRET?: string;
  };
}

function json(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

async function handle({ request, env }: Context) {
  const url = new URL(request.url);
  const action = url.pathname
    .replace(/^\/api\/account\//, "")
    .replace(/\/$/, "");
  const db = env.DB;
  const config =
    env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
      ? {
          clientId: env.GITHUB_CLIENT_ID,
          clientSecret: env.GITHUB_CLIENT_SECRET,
        }
      : null;
  if (
    url.protocol !== "https:" &&
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
  ) {
    return json({ error: "Hesap işlemleri HTTPS gerektirir." }, 403);
  }
  if (!db || !config) {
    if (action === "session" && request.method === "GET")
      return json({ configured: false, user: null });
    return json({ error: "GitHub girişi henüz yapılandırılmadı." }, 503);
  }
  if (action === "login" && request.method === "GET")
    return beginOAuth(url, config);
  if (action === "callback" && request.method === "GET")
    return finishOAuth(request, url, db, config);

  const token = readCookie(request, cookieName(url, "session"));
  if (
    request.method === "POST" &&
    request.headers.get("Origin") !== url.origin
  ) {
    return json({ error: "İstek bu siteden gelmelidir." }, 403);
  }
  if (action === "logout" && request.method === "POST") {
    if (token)
      await db
        .prepare("DELETE FROM sessions WHERE token_hash=?")
        .bind(await digest(token))
        .run();
    const response = json({ ok: true });
    setCookie(response, url, "session", "", 0);
    return response;
  }
  const user = await currentUser(db, token);
  if (action === "session" && request.method === "GET")
    return json({ configured: true, user });
  if (!user) return json({ error: "Oturum açman gerekiyor." }, 401);

  if (action === "profile" && request.method === "POST") {
    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
    } | null;
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (name.length < 2 || name.length > 80)
      return json({ error: "Ad 2 ile 80 karakter arasında olmalı." }, 400);
    await db
      .prepare("UPDATE users SET name=? WHERE id=? AND active=1")
      .bind(name, user.id)
      .run();
    return json({ user: { ...user, name } });
  }

  if (action !== "users") return json({ error: "İşlem bulunamadı." }, 404);
  if (user.role !== "admin")
    return json({ error: "Yönetici yetkisi gerekiyor." }, 403);
  if (request.method === "GET") {
    const after = Number(url.searchParams.get("after") ?? 0);
    if (!Number.isSafeInteger(after) || after < 0)
      return json({ error: "Sayfa geçersiz." }, 400);
    const { results } = await db
      .prepare(
        "SELECT id,login,name,role,active FROM users WHERE id>? ORDER BY id LIMIT 26",
      )
      .bind(after)
      .all<User>();
    return json({
      users: results.slice(0, 25),
      next: results.length > 25 ? results[24].id : null,
    });
  }
  if (request.method === "POST") {
    const payload = await request.json().catch(() => null);
    const id = payload?.id;
    const change = payload?.change;
    if (!Number.isSafeInteger(id) || id <= 0 || id === user.id) {
      return json({ error: "Başka bir kullanıcı seç." }, 400);
    }

    const target =
      change === "admin" || change === "member"
        ? { set: "role=?", value: change }
        : change === "enable" || change === "disable"
          ? {
              set: "session_version=session_version+(active<>?), active=?",
              value: change === "enable" ? 1 : 0,
            }
          : null;
    if (!target) return json({ error: "İşlem geçersiz." }, 400);
    const values =
      typeof target.value === "number"
        ? [target.value, target.value]
        : [target.value];
    const result = await db
      .prepare(
        `UPDATE users SET ${target.set} WHERE id=?
      AND EXISTS (SELECT 1 FROM users WHERE id=? AND role='admin' AND active=1)`,
      )
      .bind(...values, id, user.id)
      .run();
    if (!result.meta.changes)
      return json({ error: "Kullanıcı güncellenemedi." }, 404);
    return json({ ok: true });
  }
  return json({ error: "Yöntem desteklenmiyor." }, 405);
}

export async function onRequest(context: Context) {
  try {
    return await handle(context);
  } catch {
    return json({ error: "Hesap hizmeti geçici olarak kullanılamıyor." }, 503);
  }
}
