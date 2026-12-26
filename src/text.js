// Fixed samples and local comparison for browsers and Node.
(() => {
  "use strict";

  const limit = 512;
  const cases = Object.freeze([
    { id: "mixed", en: "Chinese + English", zh: "中英混排", value: "你好，GitHub! 42 🌱" },
    { id: "path", en: "Windows path", zh: "Windows 路径", value: "C:\\temp\\notes.txt" },
    { id: "lines", en: "Line order", zh: "多行顺序", value: "Alpha 第一行\nBeta 第二行\nGamma 第三行" },
    { id: "korean", en: "Korean + English", zh: "韩英混排", value: "오늘도 ABC 한글" },
    { id: "punctuation", en: "Punctuation", zh: "标点符号", value: "[] {} () / ? @ # — ‘Hi!’ ，。！？" },
    { id: "combining", en: "Combining marks", zh: "组合附加符号", value: "Cafe\u0301 + pin\u0303ata" }
  ].map(Object.freeze));

  function prepare(value) {
    if (typeof value !== "string") throw new TypeError("Expected a string");
    // A code point or CRLF takes at most two UTF-16 units. Reject large pastes
    // before allocating a normalized copy or a distance matrix.
    if (value.length > 2 * limit) throw new RangeError("Limit is 512 code points");
    const points = Array.from(value.replace(/\r\n?/g, "\n"));
    if (points.length > limit) throw new RangeError("Limit is 512 code points");
    return points;
  }

  // Find one shortest edit script from the expected text to the received text.
  // Keep distances only. No characters or edit positions leave this function.
  function edits(a, b) {
    const width = b.length + 1;
    const d = new Uint16Array((a.length + 1) * width);
    for (let j = 1; j < width; j++) d[j] = j;
    for (let i = 1; i <= a.length; i++) {
      d[i * width] = i;
      for (let j = 1; j < width; j++) {
        const k = i * width + j;
        d[k] = Math.min(
          d[k - width - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
          d[k - width] + 1,
          d[k - 1] + 1
        );
      }
    }

    let insertions = 0, deletions = 0, substitutions = 0;
    // Backtrack with a fixed tie order: diagonal, deletion, insertion.
    let i = a.length, j = b.length;
    while (i || j) {
      const k = i * width + j;
      const equal = a[i - 1] === b[j - 1];
      if (i && j && d[k] === d[k - width - 1] + (equal ? 0 : 1)) {
        if (!equal) substitutions++;
        i--;
        j--;
      } else if (i && d[k] === d[k - width] + 1) {
        deletions++;
        i--;
      } else {
        insertions++;
        j--;
      }
    }
    return { insertions, deletions, substitutions };
  }

  function compare(expected, actual) {
    const a = prepare(expected), b = prepare(actual);
    let common = 0;
    while (common < a.length && a[common] === b[common]) common++;
    const equal = common === a.length && common === b.length;
    return {
      equal,
      expectedLength: a.length,
      actualLength: b.length,
      first: equal ? null : common + 1,
      ...(equal ? { insertions: 0, deletions: 0, substitutions: 0 } : edits(a, b)),
      normalizedEqual: equal || a.join("").normalize("NFC") === b.join("").normalize("NFC")
    };
  }

  const api = Object.freeze({ cases, compare });
  globalThis.LHText = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
