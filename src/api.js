import { search, markdown } from "../public/format.js";

export function api(method, url, stories) {
  const headers = { "X-Content-Type-Options": "nosniff" };
  const json = (value, status = 200) =>
    Response.json(value, { status, headers });
  if (method !== "GET") {
    headers.Allow = "GET";
    return json({ error: "GET only" }, 405);
  }
  if (url.pathname === "/api/scenarios") {
    const q = url.searchParams.get("q") || "";
    if (q.length > 160)
      return json({ error: "Arama en fazla 160 karakter olabilir." }, 400);
    return json(search(stories, q));
  }
  const match = url.pathname.match(
    /^\/api\/scenarios\/([a-z0-9-]+)(?:\.(md|json))?$/,
  );
  const story = match && stories.find((s) => s.id === match[1]);
  if (!story) return json({ error: "Bulunamadı" }, 404);
  if (match[2])
    headers["Content-Disposition"] =
      'attachment; filename="' + story.id + "." + match[2] + '"';
  if (match[2] === "md")
    return new Response(markdown(story), {
      headers: { ...headers, "Content-Type": "text/markdown; charset=utf-8" },
    });
  return json(story);
}
