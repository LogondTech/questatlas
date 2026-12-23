import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { editions } from "../src/editions.ts";
import { langs, slug, download, pages, url } from "../src/languages.ts";
const read = (file: string) => readFileSync("out" + file, "utf8");
const map = read("/sitemap.xml");
const base = "https://questatlas.pages.dev";
for (const lang of langs) {
  for (const name of [
    ...pages(editions[lang].length),
    ...editions[lang].map((s) => "stories/" + slug(s.id)),
  ]) {
    const route = url(lang, name);
    const html = read(route + "index.html");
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
    for (const t of [...s.scenes, ...s.choices.map((c) => c.ending), s.license])
      assert.ok(md.includes(t), file);
  }
}
console.log(
  "Verified multilingual pages, alternate links, sitemap and downloads",
);
