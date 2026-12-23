import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { search, get, markdown } from "./catalog.js";
const html = readFileSync(new URL("./index.html", import.meta.url));
export const server = createServer((req, res) => {
  const send = (status, type, data) => {
    res.writeHead(status, {
      "Content-Type": type + "; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(data);
  };
  const json = (value, status = 200) =>
    send(status, "application/json", JSON.stringify(value, null, 2));
  if (req.method !== "GET") return json({ error: "GET only" }, 405);
  const { pathname, searchParams } = new URL("http://localhost" + req.url);
  if (pathname === "/") return send(200, "text/html", html);
  if (pathname === "/api/scenarios")
    return json(search(searchParams.get("q") || ""));
  const match = pathname.match(
    /^\/api\/scenarios\/([a-z0-9-]+)(?:\.(md|json))?$/,
  );
  const story = match && get(match[1]);
  if (!story) return json({ error: "Bulunamadı" }, 404);
  if (match[2])
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="' + story.id + "." + match[2] + '"',
    );
  if (match[2] === "md") return send(200, "text/markdown", markdown(story));
  json(story);
});
if (import.meta.main)
  server.listen(Number(process.env.PORT || 3000), "127.0.0.1");
