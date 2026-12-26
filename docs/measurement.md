# How LandedHere measures a click

The page compares each numbered target with the location delivered to the test pad. Run the same layout once locally and once through the tool under test. Keep the browser zoom, window position, pad size and monitor arrangement fixed. Repeat unexpected results before reporting them.

## Coordinates

The pad's top left is the origin. X increases to the right and Y increases downwards. All distances use CSS pixels. The five-point layout visits the top left, top right, center, bottom left and bottom right. The nine-point layout visits each row left to right, starting at the top. The positions on each axis are 20%, 50% and 80% of its length.

For a target at `(tx, ty)` and a click at `(x, y)`, the signed error is `(x − tx, y − ty)`. The miss distance is its Euclidean length. A target at (100, 100) clicked at (103, 96) has a signed error of (+3, −4) and a distance of 5. With a radius of 5 it counts as a hit. All tests use unrounded values.

| Field | Meaning |
| --- | --- |
| `count`, `hits` | Clicks recorded and clicks within or on the target circle |
| `mean`, `median`, `max` | Average, middle and largest miss distances across all clicks, including hits |
| `rms` | Square root of the mean squared miss distance, sensitive to large misses |
| `dx`, `dy` | Mean signed errors. Opposite misses can cancel here even with a large mean distance |
| `sx`, `sy` | Separate least-squares slopes of actual versus target coordinates |
| `residual` | RMS distance from the fitted locations, in CSS pixels |

An empty run has zero counts and null measurements. Fewer than five observations, or collinear target positions, leave the slopes and residual null. Use a complete five- or nine-point layout for comparisons.

## Interpreting a pattern

The fitted location is `(sx × tx + bx, sy × ty + by)`. Each line goes through the means for that axis. For example, the X intercept is `dx + (1 − sx) × mean(tx)`. Slopes near 0.5 can describe an apparent halving of movement. A low residual means the fitted positions predict the observed clicks well. Even a perfect fit can miss every target.

The labels are heuristics for spotting repeatable geometry. The hit radius affects the hit count only. A model fits closely when its RMS error is at most 3 CSS pixels and its worst error is at most 6 CSS pixels. These thresholds are practical defaults for a small test grid. They have no statistical confidence level.

1. **unclear** applies when the fit is unavailable, fails the closeness check, or predicts at most 6 pixels of forward travel across either axis. This catches stationary and reversed cursors.
2. **aligned** applies when the original target positions themselves fit closely.
3. **offset** tests a fixed shift by the signed means. **scale** tests one positive least-squares multiplier about the pad origin, shared by both axes. A candidate must fit closely and at least halve the original RMS error. The lower-RMS candidate wins, with ties going to the shift.
4. **mixed** applies when the separate axis fits with intercepts at least halve the RMS error of each simpler model. Examples include different X and Y multipliers, or scaling around a point away from the pad origin.
5. Remaining runs are **unclear**. All captured observations stay in the statistics, including isolated large misses.

## Limits of a browser test

The pad sees events delivered inside its bounds. Clicks outside it or intercepted by another application can be missing. Repeat a run if the sequence is interrupted. The page cannot observe the coordinates an agent intended to send, identify which system layer introduced an error, or establish a display's physical DPI. A browser automation tool that activates elements directly can bypass real pointer mapping. Use the same screenshot and pointer path as the failing task.

## Reproduce the calculations

Run `node --test tests/metrics.test.cjs` from the repository root. The pure JavaScript implementation in [metrics.js](../src/metrics.js) also exposes `LHMetrics` in the browser.

```js
const { targets, analyze } = require("./src/metrics.js");
const rows = targets(5).map(([u, v]) => ({
  tx: u * 600, ty: v * 400, x: u * 300, y: v * 200
}));
console.log(analyze(rows, 16)); // scale, zero hits, slopes 0.5
```
