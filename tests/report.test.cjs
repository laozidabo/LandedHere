"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { targets, analyze } = require("../src/metrics.js");
const { cases, compare } = require("../src/text.js");
const { build, markdown } = require("../src/report.js");

function run(mode = "manual", n = 5, dx = 3, dy = -4) {
  const width = 800, height = 400, radius = 5;
  const rows = targets(n).map(([u, v]) => {
    const tx = width * u, ty = height * v;
    return { tx, ty, x: tx + dx, y: ty + dy };
  });
  return { mode, width, height, radius, dpr: 1.5, rows, stats: analyze(rows, radius) };
}

test("results use the complete grid, signed CSS pixels, and unrounded values in JSON", () => {
  const input = { run: run("agent", 9, 3.125, -4.75) };
  const result = build(input);
  assert.equal(result.schema, "landedhere/v1");
  assert.equal(result.version, "0.1.0");
  assert.deepEqual(result, JSON.parse(JSON.stringify(result)));
  assert.equal(result.run.rows[0].error, Math.hypot(3.125, -4.75));
  assert.equal(result.run.rows[0].dy, -4.75);
  assert.equal(result.run.simulated, false);
  const md = markdown(input);
  assert.ok(md.includes("| 1 | 160, 80 | 163.125, 75.25 | +3.125 | -4.75 |"));
  assert.equal(md.match(/^\| \d+ \|/gm).length, 9);
  assert.equal(build({ run: run() }).run.stats.hits, 5);
});

test("same-geometry comparisons use run minus baseline, including each row", () => {
  const input = { run: run("remote"), baseline: run("manual", 5, 6, -8) };
  const result = build(input);
  assert.deepEqual(result.comparison, {
    meanDelta: -5, hitsDelta: 5, errorDeltas: [-5, -5, -5, -5, -5]
  });
  const md = markdown(input);
  assert.match(md, /mean error -5 px · hits \+5/);
  assert.equal(md.match(/^\| \d+ \|/gm).length, 10);
  assert.ok(md.includes("| 1 | 160, 80 | 163, 76 | +3 | -4 | 5 | -5 |"));
  assert.ok(md.includes("| 1 | 160, 80 | 166, 72 | +6 | -8 | 10 |"));
});

test("no comparisons between different pads, layouts, target orders or radii", () => {
  const swapped = run();
  swapped.rows.reverse();
  for (const baseline of [run("manual", 9), swapped, { ...run(), width: 801 },
    { ...run(), height: 401 }, { ...run(), zoom: 1.5 }, { ...run(), dpr: 2 }, { ...run(), radius: 6 }]) {
    const input = { run: run("agent"), baseline };
    assert.equal(build(input).comparison, null);
    assert.ok(build(input).baseline);
    assert.match(markdown(input), /Comparison skipped/);
  }
});

test("simulation is explicit and excluded from baseline comparisons in either direction", () => {
  for (const mode of ["demo-scale", "demo-offset"]) {
    for (const key of ["run", "baseline"]) {
      const input = { run: run("manual"), baseline: run("manual"), [key]: run(mode) };
      assert.equal(build(input)[key].simulated, true);
      assert.equal(build(input).comparison, null);
      assert.match(markdown(input), /SIMULATED/);
    }
  }
});

test("all fixed text samples work without a pointer run and without sharing input", () => {
  for (const { id, value } of cases) {
    const input = { typing: { id, stats: compare(value, value.slice(1)) } };
    const result = build(input);
    assert.equal(result.typing.id, id);
    assert.equal(result.typing.stats.first, 1);
    assert.equal(result.run, null);
    assert.equal(result.comparison, null);
    assert.match(markdown(input), /first difference \(1-based\) 1/);
    assert.ok(!markdown(input).includes(value));
  }
  const same = { typing: { id: "path", stats: compare("a", "a") } };
  assert.equal(build(same).typing.stats.first, null);
  assert.match(markdown(same), /first difference \(1-based\) none/);
});

test("reports use an allowlist at each nesting level and retain no input references", () => {
  const secret = "PRIVATE_MARKER";
  const extra = { note: secret, url: "https://example.invalid/" + secret, toJSON: () => secret };
  const typing = { id: "mixed", stats: { ...compare("a", secret), ...extra }, ...extra };
  const input = { ...extra, run: run(), baseline: run("agent"), typing };
  for (const value of [input.run, input.baseline]) {
    Object.assign(value, extra);
    Object.assign(value.rows[0], extra);
    Object.assign(value.stats, extra, { pattern: secret });
  }
  const result = build(input);
  assert.equal(result.run.stats.pattern, "unclear");
  assert.equal(result.typing.id, "mixed");
  assert.ok(!JSON.stringify(result).includes(secret));
  assert.ok(!markdown(input).includes(secret));
  input.run.rows[0].x = 0;
  input.typing.stats.equal = true;
  assert.equal(result.run.rows[0].x, 163);
  assert.equal(result.typing.stats.equal, false);
});

test("malformed measurements do not become report text or invalid JSON numbers", () => {
  for (const bad of [{ mode: "private" }, { dpr: NaN }, { zoom: 0 }, { height: Infinity },
    { width: "unknown" }, { radius: -1 }, { rows: run().rows.slice(1) },
    { stats: { ...run().stats, dx: "private" } }, { stats: { ...run().stats, sy: Infinity } }]) {
    assert.equal(build({ run: { ...run(), ...bad } }).run, null);
  }
  const invalid = run();
  invalid.rows[0].x = "private";
  assert.equal(build({ run: invalid }).run, null);
  const stats = compare("a", "b");
  assert.equal(build({ typing: { id: "private", stats } }).typing, null);
  assert.equal(build({ typing: { id: "path", stats: { ...stats, first: "private" } } }).typing, null);
  assert.match(markdown(), /No complete measurements/);
});

test("unavailable fits stay null and are omitted in Markdown", () => {
  const input = { run: run() };
  Object.assign(input.run.stats, { sx: null, sy: null, residual: null, pattern: "unclear" });
  assert.equal(build(input).run.stats.sx, null);
  assert.doesNotMatch(markdown(input), /Fitted|NaN|undefined|null/);
});
