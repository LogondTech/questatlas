import test from "node:test";
import assert from "node:assert/strict";
import { editions } from "./src/editions.ts";
import { langs, words, path, licence } from "./src/languages.ts";
import { search } from "./src/format.ts";
test("All seven editions have complete, separately addressable stories", () => {
  assert.equal(langs.length, 7);
  const urls = new Set();
  for (const lang of langs) {
    const list = editions[lang];
    assert.deepEqual(
      list.map((s) => s.id),
      editions.tr.map((s) => s.id),
    );
    assert.deepEqual(Object.keys(words[lang]), Object.keys(words.tr));
    for (const [i, s] of list.entries()) {
      const tr = editions.tr[i];
      assert.equal(s.scenes.length, 3);
      assert.equal(s.choices.length, 2);
      assert.equal(s.source, tr.source);
      assert.equal(s.minutes, tr.minutes);
      assert.ok(s.license.includes(licence));
      assert.ok(search(list, s.title).includes(s));
      for (const text of [
        s.title,
        s.summary,
        s.mechanic,
        s.dialogue,
        s.cast,
        ...s.tasks,
        ...s.scenes,
        ...s.choices.flatMap((c) => [c.action, c.ending]),
      ]) {
        assert.ok(text.trim());
        if (lang !== "tr")
          assert.ok(!JSON.stringify(tr).includes(text), lang + " " + text);
      }
      const url = path(lang, s.id);
      assert.ok(!urls.has(url));
      urls.add(url);
    }
  }
});
