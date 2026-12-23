import { api } from "../../src/api.ts";
import type { Database } from "../../src/repository.ts";

interface Context {
  request: Request;
  env: { DB?: Database; CF_PAGES_COMMIT_SHA?: string };
  waitUntil(promise: Promise<unknown>): void;
}

export async function onRequest({ request, env, waitUntil }: Context) {
  const cache = (caches as CacheStorage & { default: Cache }).default;
  return serve(request, env, cache, waitUntil);
}

export async function serve(
  request: Request,
  env: Context["env"],
  cache: Cache,
  waitUntil: Context["waitUntil"],
) {
  const url = new URL(request.url);
  const eligible =
    request.method === "GET" &&
    !url.search &&
    !request.headers.has("Authorization") &&
    !request.headers.has("Cookie");
  const key = new URL(url);
  key.searchParams.set("release", env.CF_PAGES_COMMIT_SHA || "local");
  key.searchParams.set("source", env.DB ? "db" : "static");
  if (eligible) {
    const hit = await cache.match(key.href).catch(() => undefined);
    if (hit) {
      const copy = new Response(hit.body, hit);
      copy.headers.set("X-QuestAtlas-Cache", "HIT");
      return copy;
    }
  }
  const response = await api(request.method, url, env.DB).catch(() =>
    Response.json(
      { error: "Katalog geçici olarak kullanılamıyor." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    ),
  );
  if (eligible && response.ok) {
    response.headers.set("Cache-Control", "public, max-age=0, s-maxage=300");
    response.headers.set("X-QuestAtlas-Cache", "MISS");
    waitUntil(cache.put(key.href, response.clone()).catch(() => {}));
  } else response.headers.set("X-QuestAtlas-Cache", "BYPASS");
  return response;
}
