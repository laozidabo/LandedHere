// A shared allowlist for the JSON download and the Markdown clipboard copy.
(() => {
  "use strict";

  const modes = ["manual", "remote", "agent", "demo-scale", "demo-offset"];
  const patterns = ["aligned", "offset", "scale", "mixed", "unclear"];
  const cases = ["mixed", "path", "lines", "korean", "punctuation", "combining"];
  const count = n => Number.isSafeInteger(n) && n >= 0;
  const positive = n => Number.isFinite(n) && n > 0;

  function measure({ tx, ty, x, y } = {}) {
    if (![tx, ty, x, y].every(Number.isFinite)) return null;
    const dx = x - tx;
    const dy = y - ty;
    const error = Math.hypot(dx, dy);
    if (!Number.isFinite(error)) return null;
    return { tx, ty, x, y, dx, dy, error };
  }

  // Construct fresh objects. In particular, never copy arbitrary properties
  // from events, form elements, labels, or the original application state.
  function projectRun(input) {
    if (!input?.stats || !Array.isArray(input.rows)) return null;
    const { mode, width, height, dpr, radius, zoom = 1 } = input;
    if (!modes.includes(mode) || ![width, height, dpr, zoom].every(positive)) return null;
    if (!Number.isFinite(radius) || radius < 0) return null;
    const { mean, rms, max, median, dx, dy, hits, count: n, pattern,
      sx = null, sy = null, residual = null } = input.stats;
    if (![5, 9].includes(n) || n !== input.rows.length || !count(hits) || hits > n) return null;
    if (![mean, rms, max, median].every(v => Number.isFinite(v) && v >= 0)) return null;
    if (![dx, dy].every(Number.isFinite)) return null;
    if (![sx, sy, residual].every(v => v === null || Number.isFinite(v))) return null;
    const rows = Array.from(input.rows, row => measure(row ?? {}));
    if (rows.includes(null)) return null;
    return {
      mode, simulated: mode.startsWith("demo-"), width, height, dpr, zoom, radius, rows,
      stats: { mean, rms, max, median, dx, dy, hits, count: n,
        pattern: patterns.includes(pattern) ? pattern : "unclear", sx, sy, residual }
    };
  }

  function projectTyping(input) {
    if (!input?.stats) return null;
    const { id } = input;
    if (!cases.includes(id)) return null;
    const { equal, expectedLength, actualLength, first, insertions, deletions,
      substitutions, normalizedEqual } = input.stats;
    if (typeof equal !== "boolean" || typeof normalizedEqual !== "boolean") return null;
    if (![expectedLength, actualLength, insertions, deletions, substitutions].every(count)) return null;
    if (first !== null && !(Number.isSafeInteger(first) && first > 0)) return null;
    return { id, stats: { equal, expectedLength, actualLength, first,
      insertions, deletions, substitutions, normalizedEqual } };
  }

  function compare(run, baseline) {
    if (!run || !baseline || run.simulated || baseline.simulated) return null;
    if (["width", "height", "dpr", "zoom", "radius"].some(k => run[k] !== baseline[k])) return null;
    if (run.rows.length !== baseline.rows.length ||
        run.rows.some(({ tx, ty }, i) => tx !== baseline.rows[i].tx || ty !== baseline.rows[i].ty)) {
      return null;
    }
    return {
      meanDelta: run.stats.mean - baseline.stats.mean,
      hitsDelta: run.stats.hits - baseline.stats.hits,
      errorDeltas: run.rows.map(({ error }, i) => error - baseline.rows[i].error)
    };
  }

  function build(input = {}) {
    const run = projectRun(input.run);
    const baseline = projectRun(input.baseline);
    return {
      schema: "landedhere/v1", version: "0.1.0",
      run, baseline, comparison: compare(run, baseline), typing: projectTyping(input.typing)
    };
  }

  const decimal = value => Number(value.toFixed(3));
  const signed = value => (decimal(value) > 0 ? "+" : "") + decimal(value);

  function renderRun(title, run, comparison) {
    const { mode, simulated, width, height, dpr, zoom, radius, rows, stats: s } = run;
    const lines = [
      "### " + title + " · " + mode + (simulated ? " · SIMULATED" : ""),
      "",
      `Pad ${decimal(width)} × ${decimal(height)} CSS px · DPR ${decimal(dpr)} · viewport scale ${decimal(zoom)} · radius ${decimal(radius)} px`,
      "",
      `**${s.hits}/${s.count} hits** · mean ${decimal(s.mean)} px · median ${decimal(s.median)} px · RMS ${decimal(s.rms)} px · max ${decimal(s.max)} px`,
      "",
      `Mean Δx ${signed(s.dx)} px · mean Δy ${signed(s.dy)} px · pattern ${s.pattern}`
    ];
    if ([s.sx, s.sy, s.residual].every(Number.isFinite)) {
      lines.push("", `Fitted X/Y slopes ${decimal(s.sx)} / ${decimal(s.sy)} · residual ${decimal(s.residual)} px`);
    }
    lines.push("",
      "| # | Target (x, y) | Landed (x, y) | Δx | Δy | Error |" + (comparison ? " Δ error |" : ""),
      "|---:|---:|---:|---:|---:|---:|" + (comparison ? "---:|" : "")
    );
    rows.forEach(({ tx, ty, x, y, dx, dy, error }, i) => {
      const extra = comparison ? ` ${signed(comparison.errorDeltas[i])} |` : "";
      lines.push(`| ${i + 1} | ${decimal(tx)}, ${decimal(ty)} | ${decimal(x)}, ${decimal(y)} | ${signed(dx)} | ${signed(dy)} | ${decimal(error)} |${extra}`);
    });
    return lines.join("\n");
  }

  function markdown(input) {
    const { version, run, baseline, comparison, typing } = build(input);
    const blocks = ["## LandedHere " + version];
    if (run || baseline) {
      blocks.push("Pad-local CSS px. Δ = landed − target. Right and down are positive. Patterns describe observations only.");
    }
    if (comparison) {
      blocks.push(`**Run − baseline** · mean error ${signed(comparison.meanDelta)} px · hits ${signed(comparison.hitsDelta)}. Negative Δ error means closer.`);
    } else if (run && baseline) {
      blocks.push("Comparison skipped because a run is simulated or the test geometry differs.");
    }
    if (run) blocks.push(renderRun("Run", run, comparison));
    if (baseline) blocks.push(renderRun("Baseline", baseline, null));
    if (typing) {
      const { id, stats: s } = typing;
      blocks.push(`### Text · ${id} · ${s.equal ? "match" : "mismatch"}`);
      blocks.push(`Expected ${s.expectedLength} code points · received ${s.actualLength} · first difference (1-based) ${s.first ?? "none"}`);
      blocks.push(`Insertions ${s.insertions} · deletions ${s.deletions} · substitutions ${s.substitutions} · equal after NFC ${s.normalizedEqual ? "yes" : "no"}`);
    }
    if (!run && !baseline && !typing) blocks.push("No complete measurements.");
    return blocks.join("\n\n");
  }

  const api = Object.freeze({ build, markdown });
  globalThis.LHReport = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
