(() => {
  const stage = document.querySelector("#archive-stage");
  if (!stage) return;
  const root = document.documentElement;
  const host = stage.querySelector(".archive-canvas");
  const coverSheet = stage.querySelector("#archive-cover-sheet");
  const pageSheet = stage.querySelector("#archive-page-sheet");
  const pageInk = pageSheet.parentElement;
  const plateSheet = stage.querySelector("#archive-plate-sheet");
  const turnSheet = stage.querySelector("#archive-turn-sheet");
  const turnPlate = stage.querySelector("#archive-turn-plate");
  const depthMask = stage.querySelector("#archive-leaf-mask");
  const maskBackground = depthMask.querySelector("rect");
  const maskLeaf = depthMask.querySelector("polygon");
  const skip = stage.querySelector(".archive-skip");
  const bookControls = stage.querySelector(".archive-book-controls");
  const rail = [...stage.querySelectorAll("[data-home-chapter]")];
  const enter = stage.querySelector("#archive-enter-deep");
  const olderGrowth = stage.querySelector("#archive-older-growth");
  const launch = document.querySelector("#archive-launch");
  const replay = stage.querySelector("#archive-replay-opening");
  const close = stage.querySelector("#archive-close-book");
  const deep = stage.querySelector("#archive-deep-scene");
  const deepClose = stage.querySelector("#archive-deep-close");
  const traceCanvas = stage.querySelector("[data-archive-trace-canvas]");
  const videoToggle = stage.querySelector("#archive-video-toggle");
  const videoTime = stage.querySelector("#archive-video-time");

  const library = new URL("platform-book-engine.js", document.currentScript.src);
  const archiveHome = ["jjh-python667.github.io", "localhost", "127.0.0.1", "[::1]"].includes(location.hostname) &&
    (location.pathname === "/" || location.pathname === "/index.html");
  const desktop = matchMedia("(min-width:860px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const sheetWidth = 820;
  const sheetHeight = 1060;

  let engine = null;
  let chapters = [];
  let growth;
  let trace;
  let available = root.dataset.archiveLoading ? true : undefined;
  let serial = 0;
  let pending = false;
  let chapter = 0;
  let queuedChapter = null;
  let introTimeline = null;
  let skipPending = false;
  let isTransitioning = false;
  let growthExpanded = false;
  let renderedChapter = -1;
  let renderedPlateChapter = -1;
  let coverSheetVisible = false;
  let pageOverlayVisible = false;
  let turnSheetVisible = false;
  let lastInteraction = performance.now();

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // The four projected corners define the homography for this sheet or strip.
  function projectInk(element, surface, width = sheetWidth) {
    if (!surface?.pts || surface.opacity <= 0.015) {
      element.hidden = true;
      return false;
    }

    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = surface.pts;
    const dx1 = x1 - x3, dy1 = y1 - y3;
    const dx2 = x2 - x3, dy2 = y2 - y3;
    const sx = x0 - x1 - x2 + x3;
    const sy = y0 - y1 - y2 + y3;
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-4) {
      element.hidden = true;
      return false;
    }

    const gu = (sx * dy2 - dx2 * sy) / det;
    const hv = (dx1 * sy - sx * dy1) / det;
    const a = (x1 - x0 + gu * x1) / width;
    const b = (x2 - x0 + hv * x2) / sheetHeight;
    const d = (y1 - y0 + gu * y1) / width;
    const e = (y2 - y0 + hv * y2) / sheetHeight;
    const g = gu / width, h = hv / sheetHeight;
    if (![a, b, d, e, g, h, x0, y0].every(Number.isFinite)) {
      element.hidden = true;
      return false;
    }

    const matrix = [a, d, 0, g, b, e, 0, h, 0, 0, 1, 0, x0, y0, 0, 1];
    element.style.transform = "matrix3d(" + matrix.join(",") + ")";
    element.style.opacity = Math.min(1, surface.opacity).toFixed(3);
    element.hidden = false;
    return true;
  }

  function readGrowth() {
    const read = (selector, title, detail) => [...document.querySelectorAll(selector)].map(item => ({
      title: item.querySelector(title)?.textContent.trim() ?? "",
      detail: item.querySelector(detail)?.textContent.trim() ?? "",
      date: item.querySelector("time")?.dateTime ?? ""
    }));
    return {
      inProgress: read("#growth .growth-doing-list > li", "strong", "p"),
      recent: read("#growth .growth-panel > .timeline > li", ".timeline-body strong", ".timeline-body p"),
      older: read("#growth .timeline-earlier > li", ".timeline-body strong", ".timeline-body p")
    };
  }

  function renderPage(index) {
    const entry = chapters[index];
    if (!entry) return "";
    const lead = index === 5 ? "进行中" : entry.lead;
    const rows = index === 5 ? growth.inProgress.map(item => [item.title, item.detail]) : (entry.bullets ?? []);
    return "<span class=\"sheet-folio\" aria-hidden=\"true\">" + entry.num + "</span>" +
      "<h2 class=\"sheet-title\">" + escapeHtml(entry.title) + "</h2>" +
      (lead ? "<p class=\"sheet-lead\">" + escapeHtml(lead) + "</p>" : "") +
      (entry.paragraphs ?? []).map(p => "<p class=\"sheet-para\">" + escapeHtml(p) + "</p>").join("") +
      (rows.length ? "<dl class=\"sheet-body\">" + rows.map(([title, detail]) =>
        "<div class=\"sheet-row\"><dt>" + escapeHtml(title) + "</dt><dd>" + escapeHtml(detail) + "</dd></div>"
      ).join("") + "</dl>" : "") +
      (entry.foot ? "<footer class=\"sheet-foot\">" + escapeHtml(entry.foot) + "</footer>" : "");
  }

  function renderPlate(index) {
    const caption = (title, top) => `<p class="plate-caption" style="top:${top}%">${escapeHtml(title)}</p>`;
    switch (index) {
      case 1:
        return '<p class="plate-caption plate-heading">步步锦窗格</p>';
      case 2:
        return '<p class="plate-caption plate-heading">429 限流换路</p>' +
          '<p class="plate-caption plate-foot">合成回放，非生产实况<small>trace_id = demo-route-01</small></p>';
      case 3:
        return chapters[3].bullets.map(([title], index) => caption(title, 32.8 + index * 27.8)).join("");
      case 4:
        return chapters[4].bullets.map(([title], index) => caption(title, 59 + index * 8)).join("");
      case 5: {
        const records = growthExpanded ? growth.older : growth.recent;
        const items = records.map(({date,title,detail}) => "<li><time>" + escapeHtml(date) +
          "</time><strong>" + escapeHtml(title) + "</strong>" +
          (detail && !growthExpanded ? "<p>" + escapeHtml(detail) + "</p>" : "") + "</li>").join("");
        return "<div class=\"plate-growth" + (growthExpanded ? " plate-growth-earlier" : "") +
          "\"><h3>" + (growthExpanded ? "更早记录" : "最近记录") +
          "</h3><ol>" + items + "</ol></div>";
      }
      default:
        return "";
    }
  }

  function renderTurnBands(container, surface, side) {
    container.hidden = !surface?.bands.length;
    if (container.hidden) return false;
    const width = sheetWidth / surface.bands.length;
    const key = surface.chapter + ":" + growthExpanded;
    if (container.dataset.inkChapter !== key || container.children.length !== surface.bands.length) {
      container.dataset.inkChapter = key;
      const markup = side === "left" ? renderPage(surface.chapter) : renderPlate(surface.chapter);
      container.replaceChildren(...surface.bands.map((_, index) => {
        const band = document.createElement("div");
        band.className = "archive-ink-band";
        band.style.width = width + "px";
        const ink = document.createElement("div");
        ink.className = side === "left" ? "archive-page-sheet" : "archive-plate-sheet";
        ink.style.left = -index * width + "px";
        ink.innerHTML = markup;
        band.append(ink);
        return band;
      }));
    }
    let visible = false;
    surface.bands.forEach((quad, index) => {
      if (projectInk(container.children[index], quad, width)) visible = true;
    });
    return visible;
  }

  function handleSurfaceMatrices(payload) {
    coverSheetVisible = projectInk(coverSheet, payload.cover);
    const paper = payload.leftPage;
    if (paper?.chapter && renderedChapter !== paper.chapter) {
      renderedChapter = paper.chapter;
      pageSheet.innerHTML = renderPage(paper.chapter);
    }
    pageOverlayVisible = projectInk(pageSheet, paper?.chapter ? paper : null);
    const plate = payload.rightPage;
    if (plate?.chapter && renderedPlateChapter !== plate.chapter) {
      renderedPlateChapter = plate.chapter;
      plateSheet.innerHTML = renderPlate(plate.chapter);
    }
    projectInk(plateSheet, plate?.chapter ? plate : null);
    const { leafSilhouette } = payload;
    pageInk.toggleAttribute("data-leaf-occludes", Boolean(leafSilhouette));
    if (leafSilhouette) {
      depthMask.setAttribute("width", payload.width);
      depthMask.setAttribute("height", payload.height);
      maskBackground.setAttribute("width", payload.width);
      maskBackground.setAttribute("height", payload.height);
      maskLeaf.setAttribute("points", leafSilhouette);
    }
    const backVisible = renderTurnBands(turnSheet, payload.turnBack, "left");
    const frontVisible = renderTurnBands(turnPlate, payload.turnFront, "right");
    turnSheetVisible = backVisible || frontVisible;
  }

  function createTraceReplay(canvas) {
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    const duration = 10.6;
    const center = width / 2;
    const stages = [
      { until: 2.35, key: "rate-limited", status: "429", label: "第 3 步 · 通道 A", detail: "第 1 次尝试返回 HTTP 429" },
      { until: 5.2, key: "cooldown", status: "429", label: "第 3 步 · 通道 A", detail: "触发短冷却" },
      { until: 8, key: "rerouted", status: "200", label: "第 4 步 · 通道 B", detail: "同一请求沿原追踪号切换" },
      { until: duration, key: "receipt", status: "200", label: "第 6 步 · 回执", detail: "按官方用量口径写入 completed 回执" }
    ];
    let time = 0;
    let playing = false;
    let last = 0;
    let raf = 0;
    let frame = 0;

    function text(value, y, size, color, weight = 500) {
      ctx.fillStyle = color;
      ctx.font = weight + ' ' + size + 'px "Noto Serif SC", "Songti SC", SimSun, serif';
      ctx.fillText(value, center, y);
    }

    function draw() {
      frame++;
      const item = stages.find(stage => time < stage.until) ?? stages.at(-1);
      const returned = item.status === "200";
      const number = returned ? "#eaede0" : "#f2cc91";
      const detail = returned ? "#c4cbb9" : "#dfc28e";
      const glow = ctx.createRadialGradient(center + Math.sin(time * 0.48) * 35, 290, 20, center, 415, 650);
      glow.addColorStop(0, returned ? "#28352d" : "#392d1d");
      glow.addColorStop(0.58, returned ? "#16201a" : "#201b13");
      glow.addColorStop(1, "#0d100e");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.strokeStyle = returned ? "#83918480" : "#b0956880";
      ctx.beginPath();
      ctx.moveTo(center - 350, 149);
      ctx.lineTo(center + 350, 149);
      ctx.moveTo(center - 350, 643);
      ctx.lineTo(center + 350, 643);
      ctx.stroke();
      text("429 限流换路", 105, 37, "#e5dbc4", 600);
      text(item.label, 210, 37, detail, 600);
      text(item.status, 386, 245, number, 700);
      text(item.detail, 555, 40, "#eee9dc");
      text("trace_id = demo-route-01", 696, 29, "#d4c6ab");
      text("合成回放，非生产实况", 748, 28, "#c9c6b4");

      if (canvas.dataset.traceStage !== item.key) {
        canvas.dataset.traceStage = item.key;
        canvas.setAttribute("aria-label", item.label + "，" + item.detail + "。合成回放，非生产实况。");
      }
      videoTime.value = String(time);
    }

    function step(now) {
      if (!playing) return;
      raf = requestAnimationFrame(step);
      if (!last) last = now;
      if (now - last < 42) return;
      time = (time + Math.min((now - last) / 1000, 0.14)) % duration;
      last = now;
      draw();
    }

    function setPlaying(active) {
      if (playing === active) return;
      playing = active;
      last = 0;
      if (active) raf = requestAnimationFrame(step);
      else cancelAnimationFrame(raf);
      videoToggle.textContent = active ? "暂停回放" : "播放回放";
    }

    videoTime.max = String(duration);
    videoTime.disabled = false;
    draw();
    return {
      setPlaying,
      get playing() { return playing; },
      get frame() { return frame; },
      seek(value) {
        time = Math.min(duration, Math.max(0, value));
        draw();
      }
    };
  }

  function permitted() {
    if (!archiveHome || !desktop.matches || reduced.matches || root.dataset.motion === "paused") return false;
    if (available === undefined) {
      try {
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
        available = Boolean(gl);
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        available = false;
      }
    }
    return available;
  }

  function setScene(name) {
    stage.dataset.scene = name;
  }

  function syncUI() {
    bookControls.hidden = stage.dataset.scene !== "book-open";
    stage.dataset.bookOpen = String(chapter > 0);
    rail.forEach(button => button.setAttribute("aria-current", Number(button.dataset.homeChapter) === chapter ? "step" : "false"));
    enter.hidden = chapter !== 2;
    enter.disabled = isTransitioning;
    olderGrowth.hidden = chapter !== 5 || !growth?.older.length;
    olderGrowth.disabled = isTransitioning;
  }

  function markInteracted() {
    lastInteraction = performance.now();
  }

  function skipIntro(focus = false) {
    if (!engine) {
      skipPending = true;
      return;
    }
    introTimeline?.kill();
    introTimeline = null;
    chapter = 1;
    engine.snapToOpen(1, true);
    finishIntro(focus);
  }

  function finishIntro(focus = false) {
    introTimeline = null;
    chapter = 1;
    skip.hidden = true;
    setScene("book-open");
    markInteracted();
    syncUI();
    if (focus || document.activeElement === skip) rail[0].focus({ preventScroll: true });
  }

  function playEntrance() {
    introTimeline?.kill();
    chapter = 0;
    skip.hidden = false;
    setScene("entrance");
    syncUI();
    engine.prepareIntroClosed();

    const rig = {
      active: true, spotMultiplier: 0, spotOffsetX: 0, spotOffsetZ: 0,
      spotPosOffsetX: 0, spotPosOffsetZ: 0, slicePower: 0, beamBoost: 0,
      sliceX: -2.9, sliceY: 1.28, sliceZ: 1.28,
      bookYaw: 0, bookLift: 0, exposure: 0.02, ambientScale: 0
    };
    const pose = engine.getRestPose();
    const book = { cover: 0 };
    engine.setEntranceRig(rig);
    engine.setCameraPose(pose);
    engine.resize();
    skip.focus({ preventScroll: true });

    const light = () => engine.setEntranceRig(rig);
    const camera = () => engine.setCameraPose(pose);
    const timeline = window.gsap.timeline({
      onComplete: () => {
        engine.setEntranceRig({ active: false });
        finishIntro();
      }
    });
    introTimeline = timeline;
    timeline.call(() => setScene("lamp-on"), null, 0.35)
      .to(rig, { spotMultiplier: 1.06, beamBoost: .24, exposure: 1.06, ambientScale: 1, duration: 0.19, ease: "power2.out", onUpdate: light }, 0.35)
      .call(() => setScene("cover-turn"), null, 1)
      .to(book, { cover: 1, duration: 0.72, ease: "none", onUpdate: () => engine.setIntroCoverProgress(book.cover) }, 1)
      .to(pose, { ...engine.getOpenPose(), duration: 0.8, ease: "sine.inOut", onUpdate: camera }, 0.92)
      .to(rig, { spotOffsetX: -.38, spotOffsetZ: .07, spotPosOffsetX: .06, spotPosOffsetZ: -.035, spotMultiplier: 1.12, duration: .68, ease: "sine.inOut", onUpdate: light }, 1.04)
      .to(rig, { sliceX: -1.36, sliceY: 2.1, sliceZ: .52, slicePower: 1.85, beamBoost: .30, duration: .29, ease: "sine.out", onUpdate: light }, 1)
      .to(rig, { sliceX: -.52, sliceY: 1.45, slicePower: .16, beamBoost: .13, duration: .43, ease: "sine.in", onUpdate: light }, 1.29)
      .call(() => setScene("blank-page"));
    engine.appendChapterReveal(timeline,1,{
      onPrint: () => setScene("printed"),
      onRise: () => setScene("pop-up")
    });
    timeline.call(() => {
        chapter = 1;
        setScene("signature");
        engine.triggerSignature(false);
      })
      .to(rig, { spotOffsetX: .23, spotOffsetZ: -.12, spotPosOffsetX: .02, spotPosOffsetZ: .025, duration: 1.22, ease: "sine.inOut", onUpdate: light }, "<")
      .to(rig, { spotOffsetX: 0, spotOffsetZ: 0, spotPosOffsetX: 0, spotPosOffsetZ: 0, spotMultiplier: 1, slicePower: 0, beamBoost: 0, duration: 1.14, ease: "sine.inOut", onUpdate: light });
  }

  function goToChapter(target) {
    if (stage.dataset.scene !== "book-open" || target < 1 || target >= chapters.length) return;
    markInteracted();
    if (isTransitioning) {
      queuedChapter = target;
      return;
    }
    if (target === chapter) return;

    const from = chapter;
    chapter = target;
    stage.classList.remove("archive-window-hover");
    engine.turnSpreadPage(from, target, () => {
      if (queuedChapter !== null) {
        const next = queuedChapter;
        queuedChapter = null;
        goToChapter(next);
      }
      syncUI();
    });
  }

  function enterDeepScene() {
    if (stage.dataset.scene !== "book-open" || chapter !== 2 || isTransitioning) return;
    markInteracted();
    setScene("passage-in");
    stage.classList.remove("archive-window-hover");
    engine.pushCameraIntoWindow(() => {
      setScene("deep");
      syncUI();
      deep.hidden = false;
      deepClose.focus({ preventScroll: true });
    });
  }

  function exitDeepScene() {
    if (stage.dataset.scene !== "deep" || isTransitioning) return;
    markInteracted();
    deep.hidden = true;
    setScene("passage-out");
    engine.pullCameraOutOfWindow(() => {
      setScene("book-open");
      syncUI();
      enter.focus({ preventScroll: true });
    });
  }

  function shutStage(focus = false) {
    serial++;
    pending = false;
    introTimeline?.kill();
    introTimeline = null;
    trace?.setPlaying(false);
    engine?.dispose();
    engine = null;
    chapter = 0;
    queuedChapter = null;
    growthExpanded = false;
    olderGrowth.setAttribute("aria-pressed", "false");
    olderGrowth.textContent = "展开更早记录";
    renderedChapter = -1;
    renderedPlateChapter = -1;
    handleSurfaceMatrices({ cover: null, leftPage: null, turnBack: null });
    isTransitioning = false;
    skipPending = false;
    deep.hidden = true;
    setScene("closed");
    stage.close();
    stage.hidden = true;
    stage.classList.remove("archive-window-hover");
    delete root.dataset.archiveLoading;
    root.classList.remove("archive-active");
    if (focus && !launch.hidden) launch.focus({ preventScroll: true });
  }

  function syncEligibility() {
    const eligible = permitted();
    launch.hidden = !eligible;
    if (!eligible && stage.open) shutStage();
    if (!eligible) delete root.dataset.archiveLoading;
    return eligible;
  }

  async function startTheater() {
    if (!syncEligibility() || pending || stage.open) return;
    const token = ++serial;
    pending = true;
    try {
      if (!window.gsap) throw new Error("Missing book animation runtime");
      setScene("loading");
      skip.hidden = false;
      syncUI();
      stage.hidden = false;
      stage.showModal();
      root.classList.add("archive-active");
      delete root.dataset.archiveLoading;

      const poster = new Image();
      poster.src = document.querySelector(".platform-preview-video").poster;
      const [module] = await Promise.all([import(library.href), poster.decode().catch(() => {})]);
      if (serial !== token) return;
      const [THREE] = await Promise.all([module.loadThree(), module.awaitFonts("portfolio")]);
      if (serial !== token) return;

      chapters = module.PORTFOLIO_CHAPTERS;
      growth = readGrowth();
      trace ??= createTraceReplay(traceCanvas);
      trace.seek(0);
      engine = module.createBook(THREE, poster, {
        edition: "portfolio",
        stageShell: stage,
        webglHost: host,
        replayCanvas: traceCanvas,
        setReplayPlaying: trace.setPlaying,
        get replayFrame() { return trace.frame; },
        syncUI,
        goToChapter,
        enterDeepScene,
        onSurfaceMatrices: handleSurfaceMatrices,
        onWindowHover(active) {
          stage.classList.toggle("archive-window-hover", active && stage.dataset.scene === "book-open");
        },
        markInteracted,
        get lastInteractionAt() { return lastInteraction; },
        get currentChapter() { return chapter; },
        get inDeepScene() { return stage.dataset.scene === "deep"; },
        get isTransitioning() { return isTransitioning; },
        set isTransitioning(active) { isTransitioning = active; }
      });

      if (skipPending) skipIntro(true);
      else playEntrance();
    } catch {
      if (serial === token) {
        available = false;
        launch.hidden = true;
        shutStage();
      }
    } finally {
      if (serial === token) pending = false;
    }
  }

  function handleEscape(event) {
    if (event.defaultPrevented || !stage.open) return;
    event.preventDefault();
    const scene = stage.dataset.scene;
    if (scene === "deep") exitDeepScene();
    else if (scene === "loading" || introTimeline) skipIntro(true);
    else if (scene === "book-open") shutStage(true);
  }

  videoToggle.addEventListener("click", () => trace.setPlaying(!trace.playing));
  videoTime.addEventListener("input", () => trace.seek(Number(videoTime.value)));

  skip.addEventListener("click", () => skipIntro(true));
  launch.addEventListener("click", startTheater);
  replay.addEventListener("click", () => { if (!isTransitioning) playEntrance(); });
  close.addEventListener("click", () => shutStage(true));
  enter.addEventListener("click", enterDeepScene);
  deepClose.addEventListener("click", exitDeepScene);
  olderGrowth.addEventListener("click", () => {
    growthExpanded = !growthExpanded;
    plateSheet.innerHTML = renderPlate(5);
    olderGrowth.setAttribute("aria-pressed", String(growthExpanded));
    olderGrowth.textContent = growthExpanded ? "收起更早记录" : "展开更早记录";
  });
  rail.forEach(button => button.addEventListener("click", () => goToChapter(Number(button.dataset.homeChapter))));
  stage.addEventListener("cancel", handleEscape);
  stage.addEventListener("wheel", event => {
    if (stage.dataset.scene === "deep" && Math.abs(event.deltaY) > 0 && event.target !== videoTime) {
      event.preventDefault();
      exitDeepScene();
    }
  }, { passive: false });

  document.addEventListener("keydown", event => {
    if (!stage.open || event.defaultPrevented) return;
    if (event.key === "Escape") {
      handleEscape(event);
    } else if (event.key === "Tab" && (stage.dataset.scene === "loading" || introTimeline)) {
      event.preventDefault();
      skipIntro(true);
    } else if (stage.dataset.scene === "book-open") {
      const increment = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (increment) {
        event.preventDefault();
        goToChapter(chapter + increment);
      }
    }
  });

  window.addEventListener("pagehide", () => { if (stage.open) shutStage(); });
  document.addEventListener("jjh:motionchange", syncEligibility);
  desktop.addEventListener("change", syncEligibility);
  reduced.addEventListener("change", syncEligibility);

  window.__jjhOpeningBook = {
    get chapter() { return chapter; },
    get inDeep() { return stage.dataset.scene === "deep"; },
    get isTransitioning() { return isTransitioning; },
    get intro() { return Boolean(introTimeline); },
    get introBeat() { return stage.dataset.scene; },
    get introTime() { return introTimeline ? Number(introTimeline.time().toFixed(3)) : -1; },
    get introDuration() { return introTimeline ? Number(introTimeline.duration().toFixed(3)) : 0; },
    get hasThree() { return Boolean(window.THREE); },
    get papercraftLayers() { return engine?.getPapercraftLayerCount() ?? 0; },
    get coverSheetVisible() { return coverSheetVisible; },
    get pageOverlayVisible() { return pageOverlayVisible; },
    get turnSheetVisible() { return turnSheetVisible; },
    get signatureState() { return engine?.getSignatureState() ?? "none"; },
    get orbit() { return engine?.getOrbitState() ?? { yaw: 0, pitch: 0 }; },
    get windowBounds() { return engine?.getWindowBounds?.() ?? null; }
  };
  if (syncEligibility() && (!location.hash || location.hash === "#main") && window.scrollY < 120) startTheater();
})();
