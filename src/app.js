(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const strings = {
    guide: ["Quick guide", "操作指南"],
    export: ["Export report", "导出报告"],
    pointer: ["Pointer", "点击测试"], text: ["Text input", "输入测试"],
    localOnly: ["Processed on this device", "数据仅在本机处理"],
    pointerTitle: ["Pointer accuracy", "点击精度"],
    pointerIntro: ["Check where clicks land on your desktop, through a remote session or with an AI agent.", "测量本机、远程桌面或 AI 助手的点击落点，找出重复出现的偏差。"],
    textTitle: ["Text accuracy", "输入准确性"],
    textIntro: ["Check what a browser receives when a person, remote client or agent enters a fixed sample.", "使用固定样例比对浏览器实际收到的文字，定位漏字、重字和替换。"],
    ready: ["Ready", "就绪"], running: ["Target", "目标"], done: ["Complete", "完成"],
    simulated: ["Simulation", "模拟结果"],
    hint: ["Start, then click each bright target.", "开始测试后，依次点击亮起的靶心。"],
    aim: ["Click the center of the bright target.", "请点击亮起的靶心。"],
    end: ["See point details below.", "向下查看每个点的测量结果。"],
    target: ["Target", "目标"], landed: ["Landed", "落点"], demo: ["Simulate", "模拟"],
    scaleDemo: ["½ scale", "缩放一半"], offsetDemo: ["Offset", "固定偏移"],
    setup: ["Test setup", "测试设置"], reset: ["Reset", "重置"], source: ["Input source", "输入来源"],
    manual: ["Local", "本机"], remote: ["Remote", "远程"], agent: ["AI agent", "AI 助手"],
    layout: ["Layout", "布局"], radius: ["Hit radius", "命中半径"], five: ["5 points", "5 点"], nine: ["9 points", "9 点"],
    start: ["Start test", "开始测试"], repeat: ["Start new test", "重新测试"], stop: ["Stop test", "停止测试"],
    undo: ["Undo", "撤销"], mean: ["Mean error", "平均偏差"], hits: ["Hits", "命中数"],
    before: ["Start locally to set a baseline. Repeat with the same window size and zoom using the tool you want to check.", "建议先在本机跑一轮并设为基准，保持窗口大小和缩放不变，再用待测工具重复一轮。"],
    active: ["Each press inside the grid counts, even a miss. Undo to retry the last point. Press Esc to stop.", "每次按下都计入结果，包括未命中。可撤销上一个点，按 Esc 停止。"],
    pin: ["Set as baseline", "设为基准"], unpin: ["Remove baseline", "移除基准"],
    base: ["Baseline", "基准"], baseHint: ["Baseline saved. Select a source and start another test.", "已保存基准。选择输入来源后开始下一轮。"],
    mismatch: ["Comparison skipped. Match pad size, zoom, pixel ratio, layout and radius.", "已跳过比较。请保持测试区大小、缩放、像素比、布局和半径一致。"],
    resize: ["Size, zoom or pixel ratio changed. Start a fresh test.", "尺寸、缩放或像素比已改变，请重新开始测试。"],
    demoSkipped: ["Simulations never count toward a baseline.", "模拟结果不参与基准对比。"],
    vs: ["Change in mean error", "平均偏差变化"],
    rescaled: ["Fitted view · original values below", "等比显示 · 下方为原始数据"],
    noInput: ["Record zero characters", "记录零字符"],
    aligned: ["Close to target", "接近靶心"], offset: ["Consistent offset", "固定偏移"], scale: ["Scale mismatch", "比例偏差"],
    mixed: ["Mixed pattern", "混合偏差"], unclear: ["No clear pattern", "规律不明显"],
    alignedTip: ["Clicks cluster near the target centers. Check the largest miss below.", "各点基本对齐。可在下方查看偏差最大的点。"],
    offsetTip: ["The clicks shifted in a similar direction. Check window and display origins.", "各点朝相近方向偏移。建议检查窗口和屏幕的坐标原点。"],
    scaleTip: ["Distances from the top left changed proportionally. Check zoom and coordinate conversion.", "相对左上角的距离成比例变化。建议检查缩放和坐标转换。"],
    mixedTip: ["Axis scales differ or a shift accompanies scaling. Recheck on one display.", "两个方向的缩放不同，或缩放伴随偏移。建议先在单屏复测。"],
    unclearTip: ["Repeat slowly. Target order, pointer noise or a missed event can affect the pattern.", "请慢速复测。顺序错误、点击抖动或丢失事件都可能影响结果。"],
    scaleExplain: ["Synthetic example. Both coordinates are halved from the pad origin.", "合成示例。以测试区左上角为原点，两个方向的坐标都减半。"],
    shiftExplain: ["Synthetic example. Each click shifts 28 px right and 12 px up.", "合成示例。每个落点都右移 28 px、上移 12 px。"],
    breakdown: ["Point details", "落点明细"], median: ["Median", "中位数"], max: ["Max", "最大值"],
    error: ["Error", "距离"], change: ["vs baseline", "相对基准"],
    method: ["CSS pixels from the pad’s top left. Right and down are positive. A negative change means a closer click. Patterns are estimates.", "使用相对测试区左上角的 CSS 像素，向右和向下为正。变化为负值表示更接近靶心。偏差规律仅为估计。"],
    preset: ["Test sample", "测试样例"], sample: ["Expected text", "预期文字"], copy: ["Copy sample", "复制样例"],
    received: ["Received text", "实际输入"], placeholder: ["Type the sample or have your tool enter it here…", "手动输入上方样例，或让待测工具在此输入…"],
    warning: ["Use sample text only. Never enter passwords or personal data.", "仅输入测试样例，切勿填写密码或个人信息。"],
    clear: ["Clear", "清空"], result: ["Comparison", "比对结果"],
    unicode: ["Counts use Unicode code points. Line endings are standardized. The report excludes the text you enter.", "以 Unicode 码点计数，换行统一处理。导出的报告不含输入原文。"],
    empty: ["Waiting for input", "等待输入"], exact: ["Exact match", "完全一致"], diff: ["First difference at #", "首次差异位于第 "],
    tooLong: ["Over 512 code points. Shorten the input to compare.", "超过 512 个码点。请缩短输入后再比较。"],
    nfc: ["Matches after NFC normalization", "NFC 规范化后相同"], expectedLength: ["Expected", "预期长度"],
    actualLength: ["Received", "实际长度"], insertions: ["Insertions", "多出的码点"], deletions: ["Deletions", "缺少的码点"], substitutions: ["Substitutions", "替换的码点"],
    footer: ["No account · No tracking · Works offline", "无需账号 · 无追踪 · 可离线使用"],
    close: ["Close", "关闭"], copyReport: ["Copy Markdown", "复制 Markdown"], copied: ["Copied", "已复制"],
    fallback: ["Selected. Use your device’s Copy command.", "已选中，请用系统复制功能。"],
    aboutReport: ["Choose what to include. The report contains measurements and sample IDs. It leaves out screenshots, raw text and device names.", "选择要包含的内容。报告包含测量数据和样例编号，不包含截图、输入原文或设备名。"],
    need: ["Finish a test or enter a sample to export.", "完成一轮测试或输入一组样例后即可导出。"]
  };
  const help = [
    [["1 · Establish a baseline", "1 · 建立基准"], ["Select Local and start. Click the center of each bright circle once. A press anywhere inside the grid advances the test. Save the completed run as your baseline.", "选本机并开始，依次点击亮起的圆心，每个点只按一次。测试区内任何按下都会记录。完成后设为基准。"]],
    [["2 · Change the input path", "2 · 换一种输入方式"], ["Leave the window and zoom unchanged. Select Remote or AI agent, then start again. Source labels are manual. The page never takes control of your computer.", "保持窗口位置和缩放不变，选择远程或 AI 助手并再次开始。来源由你标注，页面不会控制电脑。"]],
    [["Instructions for a desktop agent", "可发给桌面助手的指令"], ["Use screenshot coordinates and the system pointer. Click the bright numbered circle once. Take a fresh screenshot after each click. Stop at Complete or if no target is visible. Stay inside the test grid. Do not use DOM shortcuts.", "只用屏幕截图和系统鼠标，点击亮起的编号圆心一次。每次点击后重新截图。看到完成提示或看不到靶点就停下。只点测试区，不使用 DOM 定位。"]],
    [["3 · Inspect and share", "3 · 查看和分享"], ["Check the error vectors and per-point table. Export Markdown or JSON for an issue. A change in pad size or pixel ratio stops an active run. Demos are synthetic and replace the current run. Your baseline stays in this tab until you remove it or reload.", "查看误差连线和逐点记录，导出 Markdown 或 JSON。测试区尺寸或像素比变化会中止当前测试。模拟数据会替换当前结果。基准保留到手动移除或刷新为止。"]],
    [["Limits", "测量边界"], ["Only primary pointer presses inside the pad are measurable. Outside clicks may activate other controls. An offset alone cannot identify its cause. Text comparison checks the final browser value only. If all input was lost, choose Record zero characters. Avoid pasting for a typing test.", "只能测量测试区内的主指针按下事件，区域外的点击可能触发其他控件。偏差本身不能证明故障原因。文字只比对浏览器最终收到的值，全部丢失时可选“记录零字符”。测试逐字输入时请勿粘贴。"]]
  ];

  let zh = navigator.language.toLowerCase().startsWith("zh");
  const translate = pair => pair[zh ? 1 : 0];
  const t = key => translate(strings[key]);
  let activeTab = "pointer", phase = "ready", rows = [], geometry, run = null, baseline = null;
  let typing = null, lengthError = false, composing = false, recordEmpty = false;
  const excluded = new Set();
  let timer;
  function notify(message) {
    clearTimeout(timer);
    const box = $("toast");
    const dialog = document.querySelector("dialog[open]");
    (dialog || document.body).append(box);
    box.textContent = message;
    box.hidden = false;
    timer = setTimeout(() => { box.hidden = true; }, 3100);
  }
  const pad = $("pad");
  const n = () => Number($("layout").value);
  const radius = () => Number($("radius").value);
  const fmt = x => x.toFixed(1);
  const sign = x => Number(fmt(x)) === 0 ? "0.0" : (x > 0 ? "+" : "") + fmt(x);
  const demo = () => phase === "demo";
  const busy = () => phase === "running";
  const size = () => {
    const {width, height} = pad.getBoundingClientRect();
    return {width, height, dpr: window.devicePixelRatio || 1, zoom: window.visualViewport?.scale || 1};
  };
  function changed() {
    const s = size();
    return s.width !== geometry.width || s.height !== geometry.height || s.dpr !== geometry.dpr || s.zoom !== geometry.zoom;
  }
  function stop() {
    phase = "ready";
    rows = [];
    run = null;
    render();
  }
  function resize() {
    if (activeTab !== "pointer" || !pad.clientWidth) return;
    if (busy() && changed()) {
      stop();
      notify(t("resize"));
    } else {
      draw();
    }
  }
  function createRun(mode) {
    run = {mode, ...geometry, rows: rows.slice(), radius: radius(), stats: LHMetrics.analyze(rows, radius())};
  }
  function start() {
    if (busy()) return stop();
    rows = [];
    run = null;
    phase = "running";
    geometry = size();
    render();
    const r = pad.getBoundingClientRect();
    // The pin and start buttons can scroll the page between runs. Restore
    // the pad to the same screen location when the viewport permits it.
    const room = Math.max(0, (innerHeight - r.height) / 2);
    window.scrollTo({left:0,top:Math.max(0, window.scrollY + r.top - room),behavior:"instant"});
  }
  function simulate(mode) {
    if (busy()) return;
    geometry = size();
    phase = "demo";
    rows = LHMetrics.targets(n()).map(([u, v]) => {
      const tx = geometry.width * u, ty = geometry.height * v;
      return mode === "demo-scale" ? {tx, ty, x:tx / 2, y:ty / 2} : {tx, ty, x:tx + 28, y:ty - 12};
    });
    createRun(mode);
    render();
  }
  pad.addEventListener("pointerdown", event => {
    if (!busy() || !event.isTrusted || event.button !== 0 || !event.isPrimary) return;
    if (changed()) return resize();
    const {left, top, width, height} = pad.getBoundingClientRect();
    const x = event.clientX - left, y = event.clientY - top;
    if (x < 0 || x > width || y < 0 || y > height) return;
    const [u,v] = LHMetrics.targets(n())[rows.length];
    rows.push({tx:u * width, ty:v * height, x, y});
    if (rows.length === n()) {
      phase = "done";
      createRun($("source").value);
    }
    render();
  });

  function draw() {
    if (activeTab !== "pointer") return;
    const marks = $("marks"), current = size();
    const {width, height} = current;
    const original = run || current;
    // Fit the entire scene together. Scaling just the dot coordinates and
    // retaining the original hit radius can turn a visible miss into a hit.
    const w = original.width, h = original.height;
    const resized = w !== width || h !== height;
    const zoom = resized ? Math.min(width / w, height / h) : 1;
    Object.assign(marks.style, {
      width:w + "px",height:h + "px",
      left:(width - w) / 2 + "px",top:(height - h) / 2 + "px",
      transform:"scale(" + zoom + ")"
    });
    pad.dataset.state = phase;
    $("status").textContent = busy() ? t("running") + " " + (rows.length + 1) + " / " + n() : t(demo() ? "simulated" : phase);
    $("size").textContent = Math.round(w) + " × " + Math.round(h) + " px";
    $("hint").textContent = t(resized ? "rescaled" : run ? "end" : busy() ? "aim" : "hint");
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    marks.replaceChildren(svg);
    function segment(x1,y1,x2,y2,color,dash) {
      const line = document.createElementNS(svgNS, "line");
      for (const [key,val] of Object.entries({x1,y1,x2,y2,stroke:color,"stroke-width":1.5,"stroke-dasharray":dash})) {
        line.setAttribute(key,val);
      }
      svg.append(line);
    }
    function place(x,y,cls,diameter,text) {
      const b = el("span",text,cls);
      b.style.left = x + "px";
      b.style.top = y + "px";
      if (diameter) b.style.width = b.style.height = diameter + "px";
      marks.append(b);
      return b;
    }
    const preview = phase === "ready";
    const coords = LHMetrics.targets(n()).map(([u,v]) => [u*w, v*h]);
    if (preview) {
      const ring = Math.min(h * .47, w * .37);
      place(w/2,h/2,"halo",ring);
      for (let i=1; i<coords.length; i++) {
        segment(...coords[i-1], ...coords[i], "#82ae8859","4 7");
      }
    }
    coords.forEach(([x,y], i) => {
      const active = busy() && i === rows.length;
      const hot = preview && i === (n()-1)/2;
      const cls = active ? "aim" : hot ? "hot" : rows[i] ? "past" : busy() ? "next" : "";
      const point = place(x,y,"mark " + cls,2 * radius(),i+1);
      if (radius() === 8) point.style.fontSize = "10px";
    });
    if (preview) {
      const cursor = place(w/2,h/2,"ghostCursor");
      cursor.innerHTML = '<svg viewBox="0 0 44 52"><path d="M3 3L39 30L23 31L16 47Z" fill="#f2f9f4" stroke="#11201c" stroke-width="2.8" stroke-linejoin="round"/></svg>';
    }
    rows.forEach(p => {
      const {x,y} = p;
      segment(p.tx, p.ty, x,y,"#ffab82","4 3");
      place(x,y,"strike");
    });
  }

  function details(comparison) {
    $("measurements").hidden = !run;
    if (!run) return;
    const s = run.stats;
    $("dimensions").textContent = [t(demo() ? "simulated" : run.mode), fmt(run.width) + " × " + fmt(run.height), "DPR " + run.dpr.toFixed(2)].join("  ·  ");
    $("statline").replaceChildren(...[
      t("median") + " " + fmt(s.median), t("max") + " " + fmt(s.max), "RMS " + fmt(s.rms),
      "Δx " + sign(s.dx), "Δy " + sign(s.dy), "X ×" + s.sx.toFixed(3), "Y ×" + s.sy.toFixed(3)
    ].map(text => el("span",text)));
    $("changeLabel").hidden = !comparison;
    $("results").replaceChildren(...run.rows.map(({tx,ty,x,y}, i) => {
      const row = el("tr");
      const d = Math.hypot(x-tx,y-ty);
      const cells = [i+1, fmt(tx) + ", " + fmt(ty), fmt(x) + ", " + fmt(y), sign(x-tx), sign(y-ty), fmt(d)];
      if (comparison) cells.push(sign(comparison.errorDeltas[i]));
      cells.forEach((v,j) => row.append(el("td", v, j === 5 ? (d <= run.radius ? "hit" : "miss") : "")));
      return row;
    }));
  }

  function render() {
    draw();
    for (const id of ["source","layout","radius","demoScale","demoOffset","openText"]) $(id).disabled = busy();
    $("startLabel").textContent = t(busy() ? "stop" : phase === "done" ? "repeat" : "start");
    $("undo").hidden = !busy();
    $("undo").disabled = !rows.length;
    $("start").querySelector("svg").style.display = busy() ? "none" : "";
    $("reset").disabled = phase === "ready";
    $("openReport").disabled = busy() || !(run || typing || baseline);
    $("openReport").title = $("openReport").disabled ? t("need") : t("export");
    const stats = run ? run.stats : LHMetrics.analyze(rows,radius());
    $("mean").replaceChildren(stats.mean === null ? "—" : fmt(stats.mean), el("em"," px"));
    $("hits").replaceChildren(rows.length ? String(stats.hits) : "—", el("em"," / " + n()));
    const info = $("readout");
    if (!run) {
      info.textContent = t(busy() ? "active" : baseline ? "baseHint" : "before");
    } else {
      const explanation = demo() ? (run.mode === "demo-scale" ? "scaleExplain" : "shiftExplain") : stats.pattern + "Tip";
      info.replaceChildren(el("b", t(stats.pattern)), t(explanation));
    }
    $("pin").hidden = phase !== "done";
    $("unpin").hidden = !baseline || busy();
    $("baseNotice").hidden = !baseline;
    const {comparison} = LHReport.build({run,baseline});
    if (baseline) {
      const label = [t("base"),t(baseline.mode),fmt(baseline.stats.mean) + " px", baseline.stats.hits + "/" + baseline.stats.count].join(" · ");
      const change = comparison ? t("vs") + " " + sign(comparison.meanDelta) + " px" : run ? t(demo() ? "demoSkipped" : "mismatch") : "";
      $("baseNotice").replaceChildren(el("span",label),el("b",change));
    }
    details(comparison);
  }

  const sample = () => LHText.cases.find(c => c.id === $("preset").value);
  function checkText() {
    typing = null;
    lengthError = false;
    $("emptyText").hidden = composing || $("typed").value !== "" || recordEmpty;
    if (!composing && ($("typed").value !== "" || recordEmpty)) {
      const c = sample();
      try {
        typing = {id:c.id,stats:LHText.compare(c.value,$("typed").value)};
      } catch (err) {
        if (!(err instanceof RangeError)) throw err;
        lengthError = true;
      }
    }
    const s = typing?.stats;
    const v = $("verdict");
    v.dataset.ok = s ? s.equal ? "yes" : "no" : "";
    v.textContent = lengthError ? t("tooLong") : !s ? t("empty") : s.equal ? t("exact") :
      t("diff") + s.first + (zh ? " 个码点" : "") + (s.normalizedEqual ? " · " + t("nfc") : "");
    $("edits").replaceChildren(...["expectedLength","actualLength","insertions","deletions","substitutions"].map(key => {
      const row = el("div", t(key));
      row.append(el("b",s ? s[key] : "—"));
      return row;
    }));
    $("openReport").disabled = busy() || !(run || typing || baseline);
    $("openReport").title = $("openReport").disabled ? t("need") : t("export");
  }
  function resetText() {
    $("sample").textContent = sample().value;
    $("typed").value = "";
    recordEmpty = false;
    composing = false;
    checkText();
  }

  function tab(name) {
    activeTab = name;
    const pointer = name === "pointer";
    $("pointerView").hidden = !pointer;
    $("textView").hidden = pointer;
    $("openPointer").setAttribute("aria-pressed", pointer);
    $("openText").setAttribute("aria-pressed", !pointer);
    $("title").textContent = t(name+"Title");
    $("intro").textContent = t(name+"Intro");
    render();
  }
  function localize() {
    document.documentElement.lang = zh ? "zh-CN" : "en";
    document.title = "LandedHere · " + (zh ? "点击与输入测试" : "Pointer & text diagnostics");
    $("lang").textContent = zh ? "EN" : "中文";
    $("lang").lang = zh ? "en" : "zh";
    document.querySelectorAll("[data-t]").forEach(node => { node.textContent = t(node.dataset.t); });
    $("typed").placeholder = t("placeholder");
    for (const id of ["closeHelp","dismiss"]) $(id).setAttribute("aria-label", t("close"));
    $("help").setAttribute("aria-label",t("guide"));
    $("openReport").setAttribute("aria-label",t("export"));
    $("instructions").replaceChildren(...help.flatMap(([title,body]) => [el("h3",translate(title)),el("p",translate(body))]));
    const current = $("preset").value || "mixed";
    $("preset").replaceChildren(...LHText.cases.map(c => new Option(zh ? c.zh : c.en, c.id)));
    $("preset").value = current;
    $("sample").textContent = sample().value;
    tab(activeTab);
    checkText();
  }

  async function copy(node, value) {
    try {
      await navigator.clipboard.writeText(value);
      notify(t("copied"));
    } catch {
      if (node.tagName === "TEXTAREA") {
        node.focus();
        node.select();
      } else {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(node);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      notify(t("fallback"));
    }
  }
  function composeReport() {
    const chosen = {};
    for (const input of $("includes").querySelectorAll("input:checked")) {
      chosen[input.value] = {run,baseline,typing}[input.value];
    }
    return chosen;
  }
  function previewReport() {
    const parts = composeReport();
    $("markdown").value = LHReport.markdown(parts);
    $("copyReport").disabled = $("json").disabled = Object.keys(parts).length === 0;
  }
  function openReport() {
    $("includes").replaceChildren();
    for (const [key, item, label] of [["run",run,demo() ? "simulated" : "pointer"],["baseline",baseline,"base"],["typing",typing,"text"]]) {
      if (!item) continue;
      const cell = el("label"), box = el("input");
      box.type = "checkbox";
      box.value = key;
      box.checked = !excluded.has(key);
      box.onchange = () => {
        if (box.checked) excluded.delete(key);
        else excluded.add(key);
        previewReport();
      };
      cell.append(box,t(label));
      $("includes").append(cell);
    }
    previewReport();
    $("exportDialog").showModal();
  }
  function download() {
    const output = JSON.stringify(LHReport.build(composeReport()), null, 2) + "\n";
    const url = URL.createObjectURL(new Blob([output], {type:"application/json"}));
    const a = el("a");
    a.href = url;
    a.download = "landedhere-report.json";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  $("start").onclick = start;
  $("reset").onclick = stop;
  $("undo").onclick = () => { if (busy()) {rows.pop(); render();} };
  $("pin").onclick = () => {
    if (phase !== "done") return;
    baseline = run;
    stop();
    notify(t("baseHint"));
  };
  $("unpin").onclick = () => {baseline = null; render();};
  $("demoScale").onclick = () => simulate("demo-scale");
  $("demoOffset").onclick = () => simulate("demo-offset");
  $("layout").onchange = $("radius").onchange = stop;
  $("source").onchange = () => { if (!busy()) render(); };
  $("openText").onclick = () => tab("text");
  $("openPointer").onclick = () => tab("pointer");
  $("preset").onchange = $("clearText").onclick = resetText;
  $("typed").addEventListener("compositionstart", () => {composing = true; checkText();});
  $("typed").addEventListener("compositionend", () => {composing = false; checkText();});
  $("emptyText").onclick = () => {
    if (!composing && !$("typed").value) {
      recordEmpty = true;
      checkText();
    }
  };
  $("typed").oninput = () => {recordEmpty = false; checkText();};
  $("copySample").onclick = () => copy($("sample"),sample().value);
  $("lang").onclick = () => {zh = !zh; localize();};
  $("help").onclick = () => $("guideDialog").showModal();
  $("closeHelp").onclick = () => $("guideDialog").close();
  $("openReport").onclick = openReport;
  $("copyReport").onclick = () => copy($("markdown"),$("markdown").value);
  $("json").onclick = download;
  $("dismiss").onclick = () => $("exportDialog").close();
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && busy() && !document.querySelector("dialog[open]")) stop();
  });
  localize();
  resetText();
  window.addEventListener("resize",resize);
  window.visualViewport?.addEventListener("resize", resize);
  new ResizeObserver(resize).observe(pad);
})();
