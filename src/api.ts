import { markdown } from "./format.ts";
import { repository, type Database } from "./repository.ts";

export async function api(method: string, url: URL, db?: Database) {
  const catalog = repository(db);
  const headers: Record<string, string> = {
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  };
  const json = (value: unknown, status = 200) =>
    Response.json(value, { status, headers });
  if (method !== "GET") {
    headers.Allow = "GET";
    return json({ error: "GET only" }, 405);
  }
  if (url.pathname === "/api/scenarios") {
    const q = url.searchParams.get("q") || "";
    if (q.length > 160)
      return json({ error: "Arama en fazla 160 karakter olabilir." }, 400);
    return json(await catalog.list(q));
  }
  const match = url.pathname.match(
    /^\/api\/scenarios\/([a-z0-9-]+)(?:\.(md|json))?$/,
  );
  const story = match && (await catalog.find(match[1]));
  if (!match || !story) return json({ error: "Bulunamadı" }, 404);
  if (match[2])
    headers["Content-Disposition"] =
      'attachment; filename="' + story.id + "." + match[2] + '"';
  if (match[2] === "md")
    return new Response(markdown(story), {
      headers: { ...headers, "Content-Type": "text/markdown; charset=utf-8" },
    });
  return json(story);
}
