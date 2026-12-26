// LandedHere uses pad-local CSS pixels throughout. No DOM or device state.
(function () {
  "use strict";

  function targets(n) {
    if (n !== 5 && n !== 9) throw new RangeError("Expected 5 or 9 targets");
    const axis = [0.2, 0.5, 0.8];
    const grid = axis.flatMap(y => axis.map(x => [x, y]));
    return n === 5 ? grid.filter((_, i) => i % 2 === 0) : grid;
  }

  const sum = values => values.reduce((a, b) => a + b, 0);
  const average = values => sum(values) / values.length;
  const square = n => n * n;

  function errors(rows, sx, sy, bx, by) {
    const lengths = rows.map(p => Math.hypot(p.x - sx * p.tx - bx, p.y - sy * p.ty - by));
    return { lengths, rms: Math.sqrt(average(lengths.map(square))), max: Math.max(...lengths) };
  }

  // Compare the aim point, a fixed shift, a common scale through the pad
  // origin, and separate axis scales with translations. Prefer simple fits.
  function classify(rows, raw, dx, dy, sx, sy, fit) {
    const close = e => e.rms <= 3 && e.max <= 6;
    const span = values => Math.max(...values) - Math.min(...values);
    // A nearly stationary cursor can produce positive slopes from rounding.
    if (sx * span(rows.map(p => p.tx)) <= 6 ||
        sy * span(rows.map(p => p.ty)) <= 6 || !close(fit)) return "unclear";
    if (close(raw)) return "aligned";

    const shift = errors(rows, 1, 1, dx, dy);
    const k = sum(rows.map(p => p.x * p.tx + p.y * p.ty)) /
              sum(rows.map(p => square(p.tx) + square(p.ty)));
    const scale = errors(rows, k, k, 0, 0);
    const shifted = close(shift) && 2 * shift.rms <= raw.rms;
    const scaled = k > 0 && close(scale) && 2 * scale.rms <= raw.rms;
    if (shifted && (!scaled || shift.rms <= scale.rms)) return "offset";
    if (scaled) return "scale";
    // Extra parameters must materially improve on all three simpler models.
    return 2 * fit.rms <= Math.min(raw.rms, shift.rms, scale.rms) ? "mixed" : "unclear";
  }

  function analyze(rows, radius) {
    if (!Array.isArray(rows)) throw new TypeError("Expected an array of measurements");
    if (!Number.isFinite(radius) || radius < 0) throw new RangeError("Invalid hit radius");
    for (const p of rows) {
      if (!p || ![p.tx, p.ty, p.x, p.y].every(Number.isFinite)) {
        throw new TypeError("Expected finite tx, ty, x and y");
      }
    }
    const count = rows.length;
    const result = {
      mean: null, rms: null, max: null, median: null, dx: null, dy: null,
      hits: 0, count, pattern: "unclear", sx: null, sy: null, residual: null
    };
    if (!count) return result;

    const raw = errors(rows, 1, 1, 0, 0);
    const sorted = raw.lengths.slice().sort((a, b) => a - b);
    const middle = Math.floor(count / 2);
    const dx = average(rows.map(p => p.x - p.tx));
    const dy = average(rows.map(p => p.y - p.ty));
    Object.assign(result, {
      mean: average(raw.lengths), rms: raw.rms, max: raw.max, dx, dy,
      median: count % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2,
      hits: raw.lengths.filter(d => d <= radius).length
    });

    if (count < 5) return result;
    const tx = average(rows.map(p => p.tx));
    const ty = average(rows.map(p => p.ty));
    const xx = sum(rows.map(p => square(p.tx - tx)));
    const yy = sum(rows.map(p => square(p.ty - ty)));
    const xy = sum(rows.map(p => (p.tx - tx) * (p.ty - ty)));
    // A line of targets cannot distinguish cross-axis drift.
    if (xx * yy === 0 || xy * xy >= (1 - 1e-10) * xx * yy) return result;

    const sx = sum(rows.map(p => (p.tx - tx) * (p.x - tx - dx))) / xx;
    const sy = sum(rows.map(p => (p.ty - ty) * (p.y - ty - dy))) / yy;
    const fit = errors(rows, sx, sy, dx + (1 - sx) * tx, dy + (1 - sy) * ty);
    return Object.assign(result, {
      sx, sy, residual: fit.rms, pattern: classify(rows, raw, dx, dy, sx, sy, fit)
    });
  }

  const metrics = Object.freeze({ targets, analyze });
  globalThis.LHMetrics = metrics;
  if (typeof module !== "undefined" && module.exports) module.exports = metrics;
})();
