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
      assert.ok(s.scenes.length >= 5, lang + s.id);
      assert.equal(s.scenes.length, tr.scenes.length, lang + s.id);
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
        if (lang !== "tr" && text !== s.cast)
          assert.ok(!JSON.stringify(tr).includes(text), lang + " " + text);
      }
      const url = path(lang, s.id);
      assert.ok(!urls.has(url));
      urls.add(url);
    }
  }
});
test("Every historical subject has ten independent documented events in each edition", () => {
  for (const list of Object.values(editions)) {
    const cats = new Set(list.filter((s) => s.source).map((s) => s.category));
    assert.ok(cats.size >= 5);
    for (const c of cats) {
      const real = list.filter((s) => s.category === c && s.source);
      assert.ok(new Set(real.map((s) => s.source)).size >= 10, c);
      for (const s of real) {
        assert.equal(new URL(s.source).protocol, "https:");
        assert.ok(s.scenes.join(" ").length > 340, s.id);
        assert.equal(new Set(s.scenes).size, s.scenes.length);
      }
    }
  }
});
import { belongs, ordered, pageNumbers, pageSize } from "./src/browse.ts";
import { categories } from "./src/languages.ts";
test("Every genre has ten different stories and pagination preserves publication order", () => {
  for (const list of Object.values(editions)) {
    assert.equal(
      categories.reduce(
        (n, c) => n + list.filter((s) => belongs(s, c)).length,
        0,
      ),
      list.length,
    );
    for (const c of categories)
      assert.ok(
        new Set(list.filter((s) => belongs(s, c)).map((s) => s.id)).size >= 10,
        c,
      );
    const sorted = ordered(list);
    assert.ok(
      sorted.every(
        (s, i) =>
          Number.isFinite(Date.parse(s.addedAt)) &&
          (!i || Date.parse(sorted[i - 1].addedAt) >= Date.parse(s.addedAt)),
      ),
    );
    assert.deepEqual(
      pageNumbers(list.length).flatMap((n) =>
        sorted.slice((n - 1) * pageSize, n * pageSize),
      ),
      sorted,
    );
    assert.deepEqual(
      list.map((s) => s.addedAt),
      editions.tr.map((s) => s.addedAt),
    );
  }
});
test("Logic games have localized questions and matching solutions", () => {
  for (const list of Object.values(editions)) {
    const games = list.filter((s) => belongs(s, "puzzles"));
    assert.equal(
      new Set(games.map((s) => s.puzzle?.question)).size,
      games.length,
    );
    for (const s of games) {
      assert.ok(s.puzzle?.question.trim() && s.puzzle.solution.trim(), s.id);
      assert.ok(Number.isInteger(s.puzzle.answer));
      assert.equal(
        s.puzzle.answer,
        editions.tr.find((x) => x.id === s.id).puzzle.answer,
      );
    }
  }
});

test("Individual covers and distinct story outcomes", async () => {
  const { readFile } = await import("node:fs/promises");
  const ids = JSON.parse(await readFile("src/plates.json", "utf8"));
  const covers = new Set();
  for (const id of ids) {
    covers.add(await readFile(`public/plates/${id}.svg`, "utf8"));
    for (const lang of langs) {
      const story = editions[lang].find((s) => s.id === id);
      assert.equal(new Set(story.scenes).size, story.scenes.length, lang + id);
      assert.notEqual(
        story.choices[0].ending,
        story.choices[1].ending,
        lang + id,
      );
    }
  }
  assert.equal(covers.size, ids.length);
});

test("Every category has a localized branching side quest and every story has a goal", () => {
  const branches = editions.tr.filter((s) => s.sideQuest);
  assert.equal(branches.length, editions.tr.length);
  const originals = JSON.stringify(branches);
  assert.deepEqual(
    new Set(branches.map((s) => s.category)),
    new Set(Object.keys(words.tr.categories)),
  );
  for (const lang of langs) {
    assert.deepEqual(
      editions[lang].filter((s) => s.sideQuest).map((s) => s.id),
      branches.map((s) => s.id),
    );
    for (const s of editions[lang]) {
      assert.ok(s.tasks.length && s.tasks.every((task) => task.trim()));
      const side = s.sideQuest;
      assert.ok(side, lang + s.id);
      assert.equal(side.consequences.length, s.choices.length);
      assert.equal(new Set(side.consequences).size, s.choices.length);
      for (const text of [
        side.goal,
        side.action,
        side.discovery,
        ...side.consequences,
      ]) {
        assert.ok(text.trim() && !s.scenes.includes(text));
        if (lang !== "tr") assert.ok(!originals.includes(text), lang + s.id);
      }
    }
  }
});

test("Timeline fragments preserve German dates and distinguish all scenes", async () => {
  const { fragment, sequence } = await import("./src/sequence.ts");
  assert.equal(
    fragment("Am 12. April begann die Reise. Danach schlief er."),
    "Am 12. April begann die Reise.",
  );
  for (const lang of langs) {
    for (const s of editions[lang]) {
      assert.equal(new Set(s.scenes.map(fragment)).size, s.scenes.length, lang + s.id);
      const order = sequence(s.id, s.scenes.length);
      const indices = s.scenes.map((_, i) => i);
      assert.notDeepEqual(order, indices);
      assert.deepEqual(order.slice().sort((a, b) => a - b), indices);
    }
  }
});

test("Optional puzzle branches have complete, independent solutions in every edition", () => {
  const expected = {
    bahce: 4,
    "paired-lamps": 6,
    "spice-scale": 8,
    "greenhouse-keys": 3,
    "ink-calendar": 19,
    "coal-cart": 12,
    "tile-courtyard": 4,
    "museum-code": 41,
    "lock-tender": 24,
    "empty-shelves": 18,
  };
  for (const [lang, list] of Object.entries(editions)) {
    for (const [id, answer] of Object.entries(expected)) {
      const story = list.find((s) => s.id === id);
      const side = story.sideQuest;
      assert.equal(side.challenge.answer, answer, lang + id);
      assert.notEqual(story.puzzle.question, side.action);
      assert.notEqual(story.puzzle.question, story.dialogue);
      assert.ok(side.challenge.solution && side.discovery);
    }
  }
});

test("Evidence changes both endings in every edition and survives export", async () => {
  const { markdown } = await import("./src/format.ts");
  for (const lang of langs) {
    const seen = new Set();
    const lines = new Set();
    const investigations = editions[lang].filter(
      (s) => s.sideQuest.investigation,
    );
    assert.ok(investigations.length >= 127);
    for (const story of investigations) {
      const side = story.sideQuest;
      const { clue, options, answer } = side.investigation;
      const source = editions.tr.find((s) => s.id === story.id).sideQuest;
      assert.equal(answer, source.investigation.answer);
      assert.ok([0, 1].includes(answer));
      assert.equal(options.length, 2);
      assert.notEqual(options[0], options[1]);
      const md = markdown(story, lang);
      for (const text of [
        clue,
        side.goal,
        side.action,
        side.discovery,
        ...options,
        ...side.consequences,
      ]) {
        assert.ok(text.trim() && md.includes(text), lang + story.id);
      }
      assert.ok(md.includes(words[lang].solution + " · " + options[answer]));
      for (const text of [
        clue,
        side.action,
        side.discovery,
        ...side.consequences,
      ]) {
        assert.ok(!lines.has(text), lang + story.id);
        lines.add(text);
      }
      seen.add(answer);
    }
    assert.equal(seen.size, 2);
  }
});

test("All distinct scenes survive in reading order with the clue before the decision", async () => {
  const { markdown } = await import("./src/format.ts");
  for (const lang of langs) {
    const passages = new Set();
    for (const s of editions[lang]) {
      const story = markdown(s, lang);
      const sequence = [...s.scenes];
      const clue = s.sideQuest?.investigation?.clue;
      if (clue) sequence.splice(-1, 0, clue);
      let pos = 0;
      for (const passage of sequence) {
        const key = passage.normalize("NFC").trim();
        assert.ok(!passages.has(key), lang + s.id + " reused passage");
        assert.doesNotMatch(key, /[\uFFFD\u0000-\u001F]/u);
        passages.add(key);
        const next = story.indexOf(passage, pos);
        assert.ok(next >= pos, lang + s.id);
        pos = next + passage.length;
      }
    }
  }
});

test("The first lifeboat signal and the two puzzle rules agree across editions", () => {
  const firstLifeboatSignals = {
    tr: "Joseph Boxall’ın 2 numaralı filikadan verdiği yeşil ışık",
    en: "The green light Joseph Boxall sent up from boat 2",
    de: "Joseph Boxalls grünes Leuchtzeichen aus Boot 2",
    fr: "Le feu vert allumé par Joseph Boxall depuis le canot no 2",
    it: "La luce verde accesa da Joseph Boxall sulla scialuppa 2",
    es: "La luz verde que encendió Joseph Boxall desde el bote 2",
    ar: "الضوء الأخضر الذي أطلقه جوزيف بوكسال من القارب رقم 2",
  };
  for (const lang of langs) {
    const story = id => editions[lang].find(s => s.id === id);
    const rescue = story("titanic-rescue").sideQuest.investigation;
    assert.equal(rescue.options[rescue.answer], firstLifeboatSignals[lang]);
    const packets = [2, 5, 11, 23, story("museum-code").puzzle.answer];
    for (let i = 1; i < packets.length; i++) {
      assert.equal(packets[i], packets[i - 1] * 2 + 1);
    }
    const lights = story("paired-lamps");
    const seconds = Array.from({length: 30}, (_, i) => i + 1)
      .find(n => n % 6 === 0 && n % 8 === 0);
    assert.equal(lights.puzzle.answer, seconds);
    assert.equal(lights.sideQuest.challenge.answer, 30 - seconds);
  }
});
