"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { cases, compare } = require("../src/text.js");

test("the same script works as a browser global without a module loader", () => {
  const context = {};
  vm.runInNewContext(fs.readFileSync(require.resolve("../src/text.js"), "utf8"), context);
  assert.equal(context.LHText.compare("hello", "hello").equal, true);
  assert.equal(context.LHText.cases.length, cases.length);
});

test("fixed samples have unique IDs, labels and exact round trips", () => {
  assert.equal(new Set(cases.map(c => c.id)).size, cases.length);
  for (const c of cases) {
    assert.ok(c.id && c.en && c.zh && c.value);
    assert.deepEqual(compare(c.value, c.value), {
      equal: true, normalizedEqual: true, first: null,
      expectedLength: Array.from(c.value).length, actualLength: Array.from(c.value).length,
      insertions: 0, deletions: 0, substitutions: 0
    });
  }
  assert.equal(cases.find(c => c.id === "path").value, "C:\\temp\\notes.txt");
  assert.equal(cases.find(c => c.id === "lines").value.split("\n").length, 3);
});

test("CRLF and CR compare as LF, while whitespace and case are preserved", () => {
  assert.equal(compare("a\r\nb\rc", "a\nb\nc").equal, true);
  assert.equal(compare("a\r\nb", "a\nB").first, 3);
  assert.equal(compare(" ab ", "ab").deletions, 2);
  assert.equal(compare("a b", "a\tb").substitutions, 1);
  assert.equal(compare("Ａ", "A").normalizedEqual, false);
});

test("first difference and lengths count code points across scripts", () => {
  assert.deepEqual(compare("a🌱你한", "a🌱你你한"), {
    equal: false, normalizedEqual: false, first: 4,
    expectedLength: 4, actualLength: 5,
    insertions: 1, deletions: 0, substitutions: 0
  });
  assert.equal(compare("🌱你한", "🌱你").first, 3);
  assert.equal(compare("🌱你한", "🌱你").deletions, 1);
  assert.equal(compare("👩‍💻", "").deletions, 3);
  assert.equal(compare("", "").first, null);
  assert.equal(compare("", "🙂").first, 1);
});

test("NFC equivalence is a separate signal from exact text", () => {
  const sample = cases.find(c => c.id === "combining").value;
  const result = compare(sample, sample.normalize("NFC"));
  assert.equal(result.equal, false);
  assert.equal(result.normalizedEqual, true);
  assert.equal(result.first, 4);
  assert.equal(result.deletions, 2);
  assert.equal(result.substitutions, 2);
});

test("deterministic ties prefer substitutions over delete/insert pairs", () => {
  const r = compare("ab", "ba");
  assert.deepEqual([r.deletions, r.insertions, r.substitutions], [0, 0, 2]);
});

test("small exhaustive pairs preserve length and minimize unit edit cost", () => {
  // Independent, intentionally slow prefix recursion over two symbols.
  function cost(a, b) {
    if (!a.length || !b.length) return a.length + b.length;
    if (a[0] === b[0]) return cost(a.slice(1), b.slice(1));
    return 1 + Math.min(cost(a.slice(1), b), cost(a, b.slice(1)), cost(a.slice(1), b.slice(1)));
  }
  const strings = [""];
  for (let i = 0; i < 15; i++) strings.push(strings[i] + "a", strings[i] + "b");
  for (const a of strings) {
    for (const b of strings) {
      const r = compare(a, b);
      assert.equal(r.insertions + r.deletions + r.substitutions, cost(a, b));
      assert.equal(a.length + r.insertions - r.deletions, b.length);
    }
  }
});

test("bounds apply after line ending normalization to both arguments", () => {
  assert.equal(compare("🌱".repeat(512), "\r\n".repeat(512)).substitutions, 512);
  assert.throws(() => compare("a".repeat(513), ""), RangeError);
  assert.throws(() => compare("", "🌱".repeat(513)), RangeError);
  assert.throws(() => compare(null, ""), TypeError);
  assert.throws(() => compare("", 42), TypeError);
});

test("results expose only counts, flags and the first difference", () => {
  const r = compare("expected sample", "received sample");
  assert.deepEqual(Object.keys(r).sort(), [
    "actualLength", "deletions", "equal", "expectedLength", "first",
    "insertions", "normalizedEqual", "substitutions"
  ]);
  assert.ok(Object.values(r).every(v => typeof v === "boolean" || Number.isInteger(v)));
});
