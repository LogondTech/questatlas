import type { AccountDatabase, User } from "./model.ts";

export const sessionSeconds = 7 * 24 * 60 * 60;
export const now = () => Math.floor(Date.now() / 1000);

export function randomToken() {
  return encode(crypto.getRandomValues(new Uint8Array(32)));
}

function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

export async function digest(value: string) {
  return encode(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
  );
}

export function cookieName(url: URL, key: string) {
  return (url.protocol === "https:" ? "__Host-" : "") + "qa_" + key;
}

export function readCookie(request: Request, name: string) {
  return request.headers
    .get("Cookie")
    ?.split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(name + "="))
    ?.slice(name.length + 1);
}

export function setCookie(
  response: Response,
  url: URL,
  key: string,
  value: string,
  seconds: number,
) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  response.headers.append(
    "Set-Cookie",
    `${cookieName(url, key)}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; SameSite=Lax${secure}`,
  );
}

export async function currentUser(db: AccountDatabase, token?: string) {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  return db
    .prepare(
      `SELECT u.id, u.login, u.name, u.role, u.active
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ? AND u.active = 1 AND s.version = u.session_version`,
    )
    .bind(await digest(token), now())
    .first<User>();
}
