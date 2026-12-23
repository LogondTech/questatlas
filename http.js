import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { stories } from "./catalog.js";
import { api } from "./src/api.js";

const assets = new Map(
  Object.entries({
    "/index.html": "text/html",
    "/app.js": "text/javascript",
    "/site.css": "text/css",
    "/format.js": "text/javascript",
    "/catalog.json": "application/json",
  }),
);
export const server = createServer(async (req, res) => {
  try {
    const url = new URL("http://localhost" + req.url);
    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    if (assets.has(path) && ["GET", "HEAD"].includes(req.method)) {
      const body = readFileSync(new URL("./public" + path, import.meta.url));
      res.writeHead(200, {
        "Content-Type": assets.get(path) + "; charset=utf-8",
      });
      return res.end(body);
    }
    const response = api(req.method, url, stories);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
  } catch {
    res.writeHead(400).end();
  }
});
