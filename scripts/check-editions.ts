import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { editions } from "../src/editions.ts";
import { langs, slug, download, pages, url } from "../src/languages.ts";
const read = (file: string) => readFileSync("out" + file, "utf8");
const map = read("/sitemap.xml");
const base = "https://questatlas.pages.dev";
// Inspect the actual article. The hydration payload also contains the story
// and would mask a missing paragraph if we searched the entire HTML file.
const unescapeText = (s: string) =>
  s.replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
for (const lang of langs) {
  const stories = new Map(
    editions[lang].map((s) => ["stories/" + slug(s.id), s] as const),
  );
  for (const name of [...pages(editions[lang].length), ...stories.keys()]) {
    const route = url(lang, name);
    const html = read(route + "index.html");
    const story = stories.get(name);
    if (story) {
      const body = html.match(/<section\b[^>]*itemprop="articleBody"[^>]*>(.*?)<\/section>/is);
      assert.ok(body, route + " missing story body");
      const paragraphs = Array.from(
        body[1].matchAll(/<p\b[^>]*>(.*?)<\/p>/gs),
        ([, text]) => unescapeText(text.replace(/<[^>]+>/g, "")),
      );
      const expected = [...story.scenes];
      const clue = story.sideQuest?.investigation?.clue;
      if (clue) expected.splice(-1, 0, clue);
      assert.deepEqual(paragraphs, expected, route + " scene order");
    }
    assert.doesNotMatch(html, /href="(#|\/senaryo\/)/, route);
    assert.ok(
      html.includes(
        '<html lang="' +
          lang +
          '" dir="' +
          (lang === "ar" ? "rtl" : "ltr") +
          '"',
      ),
      route,
    );
    assert.ok(map.includes("<loc>" + base + route + "</loc>"), route);
    assert.ok(
      html.includes('rel="canonical" href="' + base + route + '"'),
      route,
    );
    for (const l of langs)
      assert.ok(
        html.includes(
          'hrefLang="' + l + '" href="' + base + url(l, name) + '"',
        ),
        route,
      );
  }
  for (const s of editions[lang]) {
    const file = download(lang, s.id);
    assert.deepEqual(JSON.parse(read(file + ".json")), s);
    const md = read(file + ".md");
    for (const t of [
      ...s.scenes,
      ...s.tasks,
      ...s.choices.flatMap((c) => [c.action, c.ending]),
      ...(s.sideQuest?.consequences ?? []),
      s.license,
    ])
      assert.ok(md.includes(t), file);
  }
}
console.log(
  "Verified multilingual pages, alternate links, sitemap and downloads",
);
