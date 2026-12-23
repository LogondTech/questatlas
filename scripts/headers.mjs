import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
// Hash Next's inline hydration scripts after every static build.
const hashes = new Set();
for (const file of ["index.html", "404.html"]) {
  const html = readFileSync("out/" + file, "utf8");
  for (const [, body] of html.matchAll(
    /<script\b[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    if (body)
      hashes.add(
        "'sha256-" + createHash("sha256").update(body).digest("base64") + "'",
      );
  }
}
const headers = readFileSync("scripts/headers.template", "utf8").replace(
  "object-src",
  "script-src 'self' " +
    [...hashes].join(" ") +
    "; style-src 'self' 'unsafe-inline'; object-src",
);
if (headers.split("\n").some((line) => line.length > 2000))
  throw Error("Split CSP by route before publishing");
writeFileSync("out/_headers", headers);
