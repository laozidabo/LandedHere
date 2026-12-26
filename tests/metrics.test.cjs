"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { targets, analyze } = require("../src/metrics.js");

function grid(n, sx = 1, sy = 1, bx = 0, by = 0) {
  return targets(n).map(([fx, fy]) => {
    const tx = fx * 621.5, ty = fy * 384.75;
    return { tx, ty, x: tx * sx + bx, y: ty * sy + by };
  });
}

function jitter(rows) {
  const noise = [[1, -1], [0.5, 0.3], [-0.5, 1], [0.75, -0.5], [-1, -0.75]];
  return rows.map((p, i) => {
    const [dx, dy] = noise[i % noise.length];
    return { ...p, x: p.x + dx, y: p.y + dy };
  });
}

function near(value, expected, tolerance = 1e-9) {
  assert.ok(Number.isFinite(value) && Math.abs(value - expected) <= tolerance,
    `got ${value}, expected ${expected} ± ${tolerance}`);
}

test("both target orders have the same center and corners", () => {
  const nine = [
    [.2, .2], [.5, .2], [.8, .2],
    [.2, .5], [.5, .5], [.8, .5],
    [.2, .8], [.5, .8], [.8, .8]
  ];
  assert.deepEqual(targets(9), nine);
  assert.deepEqual(targets(5), [nine[0], nine[2], nine[4], nine[6], nine[8]]);
  assert.throws(() => targets(6), RangeError);
  targets(5)[0][0] = 0;
  assert.equal(targets(5)[0][0], .2);
});

test("empty, incomplete or collinear rows cannot establish a pattern", () => {
  const empty = analyze([], 10);
  assert.equal(empty.count, 0);
  assert.equal(empty.hits, 0);
  assert.equal(empty.mean, null);
  for (const rows of [
    [], grid(5).slice(0, 4),
    grid(9).map(p => ({ ...p, tx: 20 })),
    grid(9).map(p => ({ ...p, ty: 3 * p.tx + 0.1 }))
  ]) {
    const result = analyze(rows, 10);
    assert.equal(result.pattern, "unclear");
    assert.equal(result.sx, null);
    assert.equal(result.sy, null);
    assert.equal(result.residual, null);
  }
});

test("signed means, Euclidean distances and an inclusive hit radius", () => {
  const rows = [[3, -4], [-12, 0], [0, 0], [0, 2]].map(([x, y]) => ({ tx: 0, ty: 0, x, y }));
  const s = analyze(rows, 5);
  assert.equal(s.count, 4);
  assert.equal(s.hits, 3);
  assert.equal(s.mean, 4.75);
  assert.equal(s.median, 3.5);
  assert.equal(s.dx, -2.25);
  assert.equal(s.dy, -0.5);
  assert.equal(s.max, 12);
  near(s.rms, Math.sqrt(173 / 4));
  assert.equal(analyze(rows.slice(0, 3), 0).median, 5);
});

test("bad coordinates and invalid hit radii fail explicitly", () => {
  for (const radius of [-1, NaN, Infinity, undefined]) {
    assert.throws(() => analyze([], radius), RangeError);
  }
  for (const x of [null, NaN, "5", Infinity, undefined]) {
    assert.throws(() => analyze([{ tx: 0, ty: 0, x, y: 3 }], 10), TypeError);
  }
});

for (const n of [5, 9]) {
  test(`${n} points: exact hits and fractional rounding noise`, () => {
    const exact = analyze(grid(n), 0);
    assert.equal(exact.pattern, "aligned");
    assert.equal(exact.hits, n);
    near(exact.rms, 0);
    const s = analyze(jitter(grid(n)), 3);
    assert.equal(s.pattern, "aligned");
    assert.equal(s.hits, n);
    assert.ok(s.max < 2);
  });

  test(`${n} points: a coherent offset is visible even with a large hit radius`, () => {
    const s = analyze(jitter(grid(n, 1, 1, 18, -12)), 25);
    assert.equal(s.hits, n);
    assert.equal(s.pattern, "offset");
    near(s.dx, 18, 0.5);
    near(s.dy, -12, 0.5);
    near(s.sx, 1, 0.01);
    near(s.sy, 1, 0.01);
  });

  test(`${n} points: 200% scaling symptom with noisy half-coordinate landings`, () => {
    const s = analyze(jitter(grid(n, .5, .5)), 15);
    assert.equal(s.pattern, "scale");
    assert.equal(s.hits, 0);
    near(s.sx, .5, .01);
    near(s.sy, .5, .01);
    assert.ok(s.residual < 2);
    assert.ok(s.rms > 150);
  });

  test(`${n} points: different axis slopes and scale with translation`, () => {
    for (const [sx, sy, bx, by] of [[.5, 1, 0, 0], [.75, .75, 55, 31]]) {
      const s = analyze(grid(n, sx, sy, bx, by), 10);
      assert.equal(s.pattern, "mixed");
      near(s.sx, sx);
      near(s.sy, sy);
      near(s.residual, 0);
      assert.equal(analyze(jitter(grid(n, sx, sy, bx, by)), 10).pattern, "mixed");
    }
  });

  test(`${n} points: a large isolated miss stays in the statistics`, () => {
    const rows = grid(n);
    rows[0].x += 90;
    const s = analyze(rows, 14);
    assert.equal(s.pattern, "unclear");
    assert.equal(s.hits, n - 1);
    near(s.max, 90);
    near(s.mean, 90 / n);
    near(s.median, 0);
    near(s.rms, 90 / Math.sqrt(n));
  });

  test(`${n} points: a stuck or reversed cursor is not a scale diagnosis`, () => {
    assert.equal(analyze(grid(n, 0, 0, 18, 50), 5).pattern, "unclear");
    assert.equal(analyze(jitter(grid(n, .001, .001, 37.6, 150.345)), 5).pattern, "unclear");
    assert.equal(analyze(grid(n, -1, 1, 620, 0), 5).pattern, "unclear");
  });
}
