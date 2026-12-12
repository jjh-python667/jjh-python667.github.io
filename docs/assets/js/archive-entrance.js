(() => {
  const stage = document.querySelector("#archive-stage");
  if (!stage) return;
  const root = document.documentElement;
  const host = stage.querySelector(".archive-canvas");
  const coverSheet = stage.querySelector("#archive-cover-sheet");
  const pageSheet = stage.querySelector("#archive-page-sheet");
  const pageInk = pageSheet.parentElement;
  const plateSheet = stage.querySelector("#archive-plate-sheet");
  const pageSlots = { host: pageSheet, render: renderPage, className: "archive-page-sheet", nodes: new Map(), active: null };
  const plateSlots = { host: plateSheet, render: renderPlate, className: "archive-plate-sheet", nodes: new Map(), active: null };
  const turnSheet = stage.querySelector("#archive-turn-sheet");
  const turnPlate = stage.querySelector("#archive-turn-plate");
  const introActions = stage.querySelector(".archive-intro-actions");
  const directWeb = stage.querySelector("#archive-direct-web");
  const skip = stage.querySelector(".archive-skip");
  const bookControls = stage.querySelector(".archive-book-controls");
  const rail = [...stage.querySelectorAll("[data-home-chapter]")];
  const pull429Btn = stage.querySelector("#archive-pull-429");
  const enter = stage.querySelector("#archive-enter-deep");
  const isoFaultBtn = stage.querySelector("#archive-iso-fault");
  const ch4NextBtn = stage.querySelector("#archive-ch4-next");
  const ch5NextBtn = stage.querySelector("#archive-ch5-next");
  const olderGrowth = stage.querySelector("#archive-older-growth");
  const launch = document.querySelector("#archive-launch");
  const pressToggle = stage.querySelector("#archive-press-toggle");
  const pressForm = stage.querySelector("#archive-type-press");
  const pressInput = stage.querySelector("#archive-press-input");
  const pressShare = stage.querySelector("#archive-press-share");
  const pressPoster = stage.querySelector("#archive-press-poster");
  const pressReset = stage.querySelector("#archive-press-reset");
  const pressClose = stage.querySelector("#archive-press-close");
  const loupeToggle = stage.querySelector("#archive-loupe-toggle");
  const loupeEl = stage.querySelector("#archive-loupe");
  const loupeCanvas = stage.querySelector("#archive-loupe-canvas");
  const loupeCtx = loupeCanvas?.getContext("2d") || null;
  const soundToggle = stage.querySelector("#archive-sound-toggle");
  const xrayToggle = stage.querySelector("#archive-xray-toggle");
  const xrayScanline = stage.querySelector("#archive-xray-scanline");
  const xrayHud = stage.querySelector("#archive-xray-hud");
  const xrayFps = stage.querySelector("#xray-fps");
  const xrayCalls = stage.querySelector("#xray-calls");
  const xrayTris = stage.querySelector("#xray-tris");
  const xrayBuf = stage.querySelector("#xray-buf");
  const xrayMem = stage.querySelector("#xray-mem");
  const xrayShadow = stage.querySelector("#xray-shadow");
  const replay = stage.querySelector("#archive-replay-opening");
  const lampMoodBtn = stage.querySelector("#archive-lamp-mood");
  const craftHint = stage.querySelector("#archive-craft-hint");
  const calloutEl = stage.querySelector("#archive-callout");
  const calloutVerb = stage.querySelector("#archive-callout-verb");
  const calloutText = stage.querySelector("#archive-callout-text");
  const turnCrestEl = stage.querySelector("#archive-turn-crest");
  const crestNumEl = stage.querySelector("#archive-crest-num");
  const crestTitleEl = stage.querySelector("#archive-crest-title");
  const crestSubEl = stage.querySelector("#archive-crest-sub");
  const close = stage.querySelector("#archive-close-book");
  const deep = stage.querySelector("#archive-deep-scene");
  const deepClose = stage.querySelector("#archive-deep-close");
  const deepIsoToggle = stage.querySelector("#archive-deep-iso-toggle");
  const deepExitHint = stage.querySelector("#archive-deep-exit-hint");
  const atelierBar = stage.querySelector("#archive-atelier-bar");
  const atelierPulseBtn = stage.querySelector("#archive-atelier-pulse");
  const atelierModeBtns = [...stage.querySelectorAll("[data-atelier-mode]")];
  const isoDrawer = stage.querySelector("#archive-iso-drawer");
  const traceCanvas = stage.querySelector("[data-archive-trace-canvas]");
  const worldCanvas = stage.querySelector("[data-archive-world-canvas]");
  const videoToggle = stage.querySelector("#archive-video-toggle");
  const videoTime = stage.querySelector("#archive-video-time");

  const library = new URL("platform-book-engine.js", document.currentScript.src);
  const motionLibrary = new URL("../vendor/gsap/gsap.min.js", document.currentScript.src);
  const stageStyles = document.querySelector("[data-archive-styles]");
  const archiveHome = root.dataset.archiveHome === "true";
  const desktop = matchMedia("(min-width:860px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const sheetWidth = 820;
  const sheetHeight = 1060;
  const projScale = 1;
  const projWidth = sheetWidth * projScale;
  const projHeight = sheetHeight * projScale;
  const inkBleed = 3.25;

  let engine = null;
  let motionRequest;
  let stylesRequest;
  let chapters = [];
  let growth;
  let trace;
  let available = root.dataset.archiveLoading ? true : undefined;
  let serial = 0;
  let pending = false;
  let chapter = 0;
  let queuedChapter = null;
  let introTimeline = null;
  let isTransitioning = false;
  let preparingTurn = false;
  let turnRequest = 0;
  let growthExpanded = false;
  let lastTelemetry = null;
  let hintToastTimer = 0;
  let skipPending = false;
  let activeCh4CardIdx = 0;
  let activeIsoEvidence = null;
  let isoLifecycleState = "baseline";
  const RESUME_KEY = "jjh-book-resume";

  function readBookResumeState(preferStorage = false) {
    let urlCh = null, urlCard = null, urlRoom = false, urlIso = null, urlDate = null, urlMilestone = null;
    try {
      const sp = new URLSearchParams(location.search);
      const rawCh = Number(sp.get("book"));
      if (Number.isInteger(rawCh) && rawCh >= 1 && rawCh <= 5) urlCh = rawCh;
      const rawCard = sp.get("card");
      if (rawCard !== null && rawCard !== "") {
        const c = Number(rawCard);
        if (Number.isInteger(c) && c >= 0 && c <= 2) urlCard = c;
      }
      urlRoom = sp.get("room") === "1" || sp.get("room") === "true";
      const rawIso = sp.get("iso");
      if (rawIso === "fault" || rawIso === "rolled_back" || rawIso === "baseline" || rawIso === "healthy") {
        urlIso = rawIso === "healthy" ? "baseline" : rawIso;
      }
      const rawDate = sp.get("date");
      if (rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)) urlDate = rawDate;
      urlMilestone = sp.get("milestone");
    } catch {}
    if (urlCh !== null) {
      return { chapter: urlCh, card: urlCard, room: urlRoom, iso: urlIso, date: urlDate, milestone: urlMilestone };
    }
    const navType = (() => {
      try { return performance.getEntriesByType?.("navigation")?.[0]?.type || ""; } catch { return ""; }
    })();
    if (preferStorage || navType === "back_forward") {
      try {
        const saved = JSON.parse(sessionStorage.getItem(RESUME_KEY) || "null");
        if (saved && Number.isInteger(saved.chapter) && saved.chapter >= 1 && saved.chapter <= 5) {
          return {
            chapter: saved.chapter,
            card: Number.isInteger(saved.card) && saved.card >= 0 && saved.card <= 2 ? saved.card : null,
            room: Boolean(saved.room),
            iso: (saved.iso === "fault" || saved.iso === "rolled_back") ? saved.iso : null,
            date: (typeof saved.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(saved.date)) ? saved.date : null,
            milestone: saved.milestone ?? null
          };
        }
      } catch {}
    }
    return null;
  }

  // Volume I doubles as the front door. Preserve deep links, history restores
  // and explicit requests for the instant reading view.
  const bookmark = readBookResumeState(false);
  const fromCover = bookmark?.chapter === 1 && !bookmark.room &&
    performance.getEntriesByType("navigation")[0]?.type !== "back_forward" &&
    new URLSearchParams(location.search).get("instant") !== "1";
  const initialResume = fromCover ? null : bookmark;
  let pendingBookChapter = initialResume ? initialResume.chapter : null;
  let pendingBookCard = initialResume ? initialResume.card : null;
  let pendingBookRoom = initialResume ? initialResume.room : false;
  let pendingBookIso = initialResume ? initialResume.iso : null;
  let pendingBookDate = initialResume ? initialResume.date : null;
  let pendingBookMilestone = initialResume ? initialResume.milestone : null;
  if (pendingBookCard !== null) activeCh4CardIdx = pendingBookCard;

  function syncBookHistoryState(active) {
    try {
      const url = new URL(location.href);
      if (active && chapter >= 1) {
        const inRoom = stage.dataset.scene === "deep" && [1, 2, 3, 4].includes(chapter);
        const cardIdx = chapter === 4
          ? Math.max(0, Math.min(2, engine?.getNotebookState?.()?.activeIndex ?? activeCh4CardIdx))
          : activeCh4CardIdx;
        const isoState = chapter === 3 && isoLifecycleState === "restoring" ? "fault" : isoLifecycleState;
        const shadow = chapter === 5 ? SHADOW_MILESTONES[activeShadowIdx] : null;
        url.searchParams.set("book", String(chapter));
        if (chapter === 4) url.searchParams.set("card", String(cardIdx));
        else url.searchParams.delete("card");
        if (chapter === 3 && (isoState === "fault" || isoState === "rolled_back")) url.searchParams.set("iso", isoState);
        else url.searchParams.delete("iso");
        if (shadow) {
          url.searchParams.set("date", shadow.date);
          url.searchParams.set("milestone", shadow.id);
        } else {
          url.searchParams.delete("date");
          url.searchParams.delete("milestone");
        }
        if (inRoom) url.searchParams.set("room", "1");
        else url.searchParams.delete("room");
        history.replaceState(null, "", url.pathname + url.search + url.hash);
        sessionStorage.setItem(RESUME_KEY, JSON.stringify({
          chapter,
          card: cardIdx,
          iso: isoState,
          date: shadow?.date ?? null,
          milestone: shadow?.id ?? null,
          room: inRoom
        }));
      } else {
        let changed = false;
        for (const k of ["book", "card", "room", "iso", "date", "milestone"]) {
          if (url.searchParams.has(k)) { url.searchParams.delete(k); changed = true; }
        }
        if (changed) history.replaceState(null, "", url.pathname + url.search + url.hash);
        sessionStorage.removeItem(RESUME_KEY);
      }
    } catch {}
  }

  const initialForParam = (() => {
    try {
      const raw = new URLSearchParams(location.search).get("for");
      return raw ? Array.from(raw.trim().replace(/[\r\n\t<>]/g, "")).slice(0, 8).join("") : "";
    } catch { return ""; }
  })();
  if (pressInput && initialForParam) pressInput.value = initialForParam;

  const CREST_META = {
    1: { num: "卷 壹", title: "卷首自述", sub: "ATELIER MONOGRAPH · I" },
    2: { num: "卷 贰", title: "JJH Builds", sub: "429 ROUTING & RECEIPT · II" },
    3: { num: "卷 叁", title: "隔离架构", sub: "RUST 12-CRATE · VM SANDBOX · III" },
    4: { num: "卷 肆", title: "练习与笔记", sub: "FIELD NOTEBOOK ARCHIVE · IV" },
    5: { num: "卷 伍", title: "成长记录", sub: "SUNDIAL CHRONICLE · V" }
  };
  let turnCrestTimer = 0;
  function triggerTurnCrest(chIdx) {
    if (!turnCrestEl || stage.dataset.scene === "deep" || stage.dataset.story === "playing") return;
    const meta = CREST_META[Number(chIdx)];
    if (!meta) return;
    clearTimeout(turnCrestTimer);
    if (crestNumEl) crestNumEl.textContent = meta.num;
    if (crestTitleEl) crestTitleEl.textContent = meta.title;
    if (crestSubEl) crestSubEl.textContent = meta.sub;
    turnCrestEl.classList.remove("is-showing");
    void turnCrestEl.offsetWidth;
    turnCrestEl.classList.add("is-showing");
    turnCrestTimer = setTimeout(() => {
      turnCrestEl.classList.remove("is-showing");
    }, 2450);
  }

  function showCraftToast(message, durationMs = 2600) {
    if (!craftHint || stage.dataset.story === "playing") return;
    clearTimeout(hintToastTimer);
    craftHint.textContent = message;
    craftHint.hidden = false;
    hintToastTimer = setTimeout(() => {
      if (craftHint.textContent === message) craftHint.hidden = true;
    }, durationMs);
  }

  function exportPressPoster(download = true) {
    if (!engine) return null;
    const frameUrl = engine.captureCanvasFrame?.();
    if (!frameUrl) return null;
    const name = engine.getCustomPressText?.() || "工匠";
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const W = 2400, H = 1500;
        const c = document.createElement("canvas");
        c.width = W; c.height = H;
        const ctx = c.getContext("2d");
        // Archival cotton museum mat frame
        ctx.fillStyle = "#f4ece0";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#b58d52";
        ctx.lineWidth = 4;
        ctx.strokeRect(48, 48, W - 96, H - 96);
        ctx.strokeStyle = "rgba(181,141,82,0.45)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(62, 62, W - 124, H - 124);
        // Live 3D WebGL book spread framed cleanly at 16:9
        const drawW = 2112, drawH = 1188, drawX = (W - drawW) / 2, drawY = 92;
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        ctx.strokeStyle = "#8a6838";
        ctx.lineWidth = 2;
        ctx.strokeRect(drawX, drawY, drawW, drawH);
        // Engraved fine-press colophon footer
        const serif = '"Noto Serif SC", "Songti SC", SimSun, serif';
        ctx.fillStyle = "#3a2717";
        ctx.font = "700 42px " + serif;
        ctx.textAlign = "left";
        ctx.fillText(name === "工匠" ? "工匠 · 3D 立体书手工艺档案" : "谨以此页赠予 · " + name, drawX, 1364);
        ctx.fillStyle = "#7a5b3b";
        ctx.font = "500 26px " + serif;
        ctx.fillText("工匠活字立台 · https://jjh-python667.github.io/" + (name !== "工匠" ? "?for=" + encodeURIComponent(name) : ""), drawX, 1412);
        // Cinnabar artisan seal stamp on bottom right
        const sx = drawX + drawW - 92, sy = 1322;
        ctx.fillStyle = "#a63827";
        ctx.fillRect(sx, sy, 86, 86);
        ctx.strokeStyle = "#f4ece0";
        ctx.lineWidth = 3;
        ctx.strokeRect(sx + 6, sy + 6, 74, 74);
        ctx.fillStyle = "#f9efe0";
        ctx.font = "700 50px " + serif;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("工", sx + 43, sy + 45);
        const dataUrl = c.toDataURL("image/png");
        if (download) {
          const a = document.createElement("a");
          a.href = dataUrl;
          a.download = "gongjiang-press-" + (name || "craft").replace(/[^\w\u4e00-\u9fa5-]/g, "") + ".png";
          a.click();
        }
        resolve({ width: W, height: H, name, dataUrlLength: dataUrl.length });
      };
      img.onerror = () => resolve(null);
      img.src = frameUrl;
    });
  }

  function setPressOpen(open) {
    if (!pressForm || !pressToggle) return;
    pressForm.hidden = !open;
    pressToggle.setAttribute("aria-expanded", String(open));
    if (open && pressInput) {
      pressInput.focus({ preventScroll: true });
      pressInput.select();
    }
  }
  let prepareSlotsFrame = 0;
  let coverSheetVisible = false;
  let pageOverlayVisible = false;
  let turnSheetVisible = false;
  let lastClipPath = "";
  const clipSource = {leaf:null, window:"", width:0, height:0};
  let lastInteraction = performance.now();
  const inkTransforms = new WeakMap();

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // The four projected corners define the homography for this sheet or strip.
  function projectInk(element, surface, width = sheetWidth, bleed = 0, height = sheetHeight) {
    if (!surface?.pts || surface.opacity <= 0.015) return null;

    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = surface.pts;
    const opacity = String(Math.round(Math.min(1, surface.opacity) * 1000) / 1000);
    const previous = inkTransforms.get(element);
    if (previous && previous.width === width && previous.height === height && previous.bleed === bleed) {
      const point = previous.corners;
      if (point[0] === x0 && point[1] === y0 && point[2] === x1 && point[3] === y1 &&
          point[4] === x2 && point[5] === y2 && point[6] === x3 && point[7] === y3) return opacity;
    }
    const dx1 = x1 - x3, dy1 = y1 - y3;
    const dx2 = x2 - x3, dy2 = y2 - y3;
    const sx = x0 - x1 - x2 + x3;
    const sy = y0 - y1 - y2 + y3;
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-4) return null;

    const gu = (sx * dy2 - dx2 * sy) / det;
    const hv = (dx1 * sy - sx * dy1) / det;
    const a = (x1 - x0 + gu * x1) / width;
    const b = (x2 - x0 + hv * x2) / height;
    const d = (y1 - y0 + gu * y1) / width;
    const e = (y2 - y0 + hv * y2) / height;
    const g = gu / width, h = hv / height;
    if (![a, b, d, e, g, h, x0, y0].every(Number.isFinite)) return null;

    // Shift source coordinates before the homography, so expanded edges still
    // share the unexpanded strips' page coordinates.
    const matrix = [a, d, 0, g, b, e, 0, h, 0, 0, 1, 0,
      x0 - a * bleed, y0 - d * bleed, 0, 1 - g * bleed];
    const transform = "matrix3d(" + matrix.join(",") + ")";
    if (previous?.transform !== transform) element.style.transform = transform;
    const cached = previous || { corners: new Float64Array(8) };
    cached.corners[0] = x0;
    cached.corners[1] = y0;
    cached.corners[2] = x1;
    cached.corners[3] = y1;
    cached.corners[4] = x2;
    cached.corners[5] = y2;
    cached.corners[6] = x3;
    cached.corners[7] = y3;
    cached.width = width;
    cached.height = height;
    cached.bleed = bleed;
    cached.transform = transform;
    if (!previous) inkTransforms.set(element, cached);
    return opacity;
  }

  function setInkOpacity(element, opacity) {
    if (element.style.opacity !== opacity) element.style.opacity = opacity;
  }

  function showProjectedInk(element, surface, width, bleed) {
    const opacity = projectInk(element, surface, width, bleed);
    const visible = opacity !== null;
    if (element.hidden === visible) element.hidden = !visible;
    if (visible) setInkOpacity(element, opacity);
    return visible;
  }

  function prepareSheetSlot(slots, index, earlier = false) {
    const key = earlier ? "5-earlier" : index;
    let slot = slots.nodes.get(key);
    if (slot) return slot;
    slot = document.createElement("div");
    slot.className = slots.className + " archive-sheet-slot";
    slot.dataset.chapter = String(index);
    slot.inert = true;
    slot.setAttribute("aria-hidden", "true");
    slot.innerHTML = slots.render(index, earlier);
    slots.host.append(slot);
    slots.nodes.set(key, slot);
    return slot;
  }

  function warmSheetSlots(deferRest = true) {
    prepareSheetSlot(pageSlots, 1);
    prepareSheetSlot(plateSlots, 1);
    if (!deferRest || prepareSlotsFrame) return;
    const queue = chapters.slice(2).flatMap(({index}) => [[pageSlots, index], [plateSlots, index]]);
    queue.push([plateSlots, 5, true]);
    let next = 0;
    const runToken = serial;
    function scheduleNext() {
      if (runToken !== serial || next >= queue.length) { prepareSlotsFrame = 0; return; }
      prepareSlotsFrame = setTimeout(() => {
        if (runToken !== serial) { prepareSlotsFrame = 0; return; }
        // Never mutate heavy 1.5x DOM sheet slots during lamp-on or cover-turn animations.
        const sc = stage.dataset.scene;
        if (sc === "loading" || sc === "entrance" || sc === "lamp-on" || sc === "cover-turn") {
          scheduleNext();
          return;
        }
        requestAnimationFrame(() => {
          if (runToken !== serial) { prepareSlotsFrame = 0; return; }
          if (next < queue.length) prepareSheetSlot(...queue[next++]);
          scheduleNext();
        });
      }, 110);
    }
    scheduleNext();
  }

  function projectSheetSlot(slots, surface, show, earlier = false) {
    const slot = surface?.chapter ? prepareSheetSlot(slots, surface.chapter, earlier) : null;
    const opacity = slot ? projectInk(slots.host, surface, projWidth, 0, projHeight) : null;
    const visible = show && opacity !== null ? slot : null;
    if (slots.active !== visible) {
      if (slots.active) {
        setInkOpacity(slots.active, "0");
        slots.active.classList.remove("is-just-landed");
        slots.active.inert = true;
        slots.active.setAttribute("aria-hidden", "true");
      }
      if (visible) {
        setInkOpacity(visible, "1");
        visible.inert = false;
        visible.removeAttribute("aria-hidden");
        visible.classList.add("is-just-landed");
      }
      slots.active = visible;
    }
    setInkOpacity(slots.host, visible ? opacity : "0");
    return Boolean(visible);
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

  const SHADOW_MILESTONES = [...document.querySelectorAll("#growth [data-shadow-order]")]
    .sort((a, b) => Number(a.dataset.shadowOrder) - Number(b.dataset.shadowOrder))
    .map(item => ({
      id: item.dataset.growthMilestone,
      date: item.querySelector("time").dateTime,
      legacyDate: item.dataset.growthLegacyDate,
      title: item.dataset.shadowTitle,
      detail: item.dataset.shadowDetail,
      img: item.dataset.shadowImg,
      alt: item.dataset.shadowAlt
    }));
  let activeShadowIdx = 0;
  let activeCh4Row = 0;
  let activeCh3Row = 0;

  function syncLeftCinnabarRow(chapterIdx, rowIdx) {
    if (chapterIdx === 4) activeCh4Row = rowIdx;
    if (chapterIdx === 3) activeCh3Row = rowIdx;
    const slot = pageSlots.nodes.get(chapterIdx);
    if (!slot) return;
    slot.querySelectorAll(".sheet-row").forEach((row, idx) => {
      row.classList.toggle("is-cinnabar-active", idx === rowIdx);
    });
  }

  function syncShadowMilestone(activeIdx, persist = true) {
    if (!SHADOW_MILESTONES.length) return;
    activeShadowIdx = Math.max(0, Math.min(SHADOW_MILESTONES.length - 1, activeIdx));
    const slot = plateSlots.nodes.get(5);
    if (slot) {
      const m = SHADOW_MILESTONES[activeShadowIdx];
      const stageImg = slot.querySelector("[data-shadow-stage-img]");
      const stageDate = slot.querySelector("[data-shadow-stage-date]");
      const stageTitle = slot.querySelector("[data-shadow-stage-title]");
      const stageDetail = slot.querySelector("[data-shadow-stage-detail]");
      if (stageImg && m) { stageImg.src = m.img; stageImg.alt = m.alt; }
      if (stageDate && m) stageDate.textContent = m.date;
      if (stageTitle && m) stageTitle.textContent = m.title;
      if (stageDetail && m) stageDetail.textContent = m.detail;
      slot.querySelectorAll(".shadow-milestone").forEach((item, idx) => {
        const hit = idx === activeShadowIdx;
        item.classList.toggle("is-shadow-hit", hit);
        const btn = item.querySelector(".shadow-milestone-head");
        if (btn) btn.setAttribute("aria-pressed", String(hit));
      });
    }
    if (persist && stage.open && chapter === 5) syncBookHistoryState(true);
  }

  function renderPage(index) {
    const entry = chapters[index];
    if (!entry) return "";
    const lead = index === 5 ? "进行中" : entry.lead;
    const rows = index === 5 ? growth.inProgress.map(item => [item.title, item.detail]) : (entry.bullets ?? []);
    const paragraphs = (entry.paragraphs ?? []).map(para => {
      if (index === 1) {
        return '<p class="sheet-para sheet-foreword-v7">' + escapeHtml(para) + "</p>";
      }
      return '<p class="sheet-para">' + escapeHtml(para) + "</p>";
    }).join("");
    const ch2Quiz = index === 2 ? (
      '<section class="sheet-quiz" aria-label="429 恢复选路快问">' +
        '<p class="sheet-quiz-q">先猜一步 · 通道 A 的冷却已结束，进入 30 秒恢复窗口后的第 15 秒，它能否参选？</p>' +
        '<div class="sheet-quiz-opts">' +
          '<button type="button" class="sheet-quiz-btn" data-quiz-choice="drop">A. 不能，须等满 30 秒</button>' +
          '<button type="button" class="sheet-quiz-btn" data-quiz-choice="half">B. 可以，冷却项按 0.5 折半参评</button>' +
          '<button type="button" class="sheet-quiz-btn" data-quiz-choice="full">C. 可以，立即恢复满分权重</button>' +
        '</div>' +
        '<p class="sheet-quiz-verdict" data-quiz-verdict>点一项验证工程判断，右侧 429 机关同步推演</p>' +
      '</section>'
    ) : "";
    const activeRow = index === 4 ? activeCh4Row : (index === 3 ? activeCh3Row : -1);
    const bodyClass = index === 1 ? "sheet-body sheet-body-ch1" : (index === 5 ? "sheet-body sheet-body-compact" : "sheet-body");
    const titleGlyphs = Array.from(String(entry.title ?? "")).map((ch, gi) =>
      ch === " "
        ? '<span class="title-glyph is-space" style="--gi:' + gi + '">&nbsp;</span>'
        : '<span class="title-glyph" style="--gi:' + gi + '">' + escapeHtml(ch) + "</span>"
    ).join("");
    return "<span class=\"sheet-folio\" aria-hidden=\"true\">" + entry.num + "</span>" +
      "<h2 class=\"sheet-title\">" + titleGlyphs + "</h2>" +
      (lead ? "<p class=\"sheet-lead\">" + escapeHtml(lead) + "</p>" : "") +
      paragraphs +
      ch2Quiz +
      (rows.length ? "<dl class=\"" + bodyClass + "\">" + rows.map(([title, detail], rowIdx) =>
        "<div class=\"sheet-row" + (rowIdx === activeRow ? " is-cinnabar-active" : "") + "\" data-row-idx=\"" + rowIdx + "\"><dt>" + escapeHtml(title) + "</dt><dd>" + escapeHtml(detail) + "</dd></div>"
      ).join("") + "</dl>" : "") +
      (index === 1 ? '<footer class="sheet-foot sheet-imprint">工匠 · @jjh-python667 · 接下来继续学习 C/C++、算法与 NumPy</footer>' :
        entry.foot ? '<footer class="sheet-foot">' + escapeHtml(entry.foot) + "</footer>" : "");
  }

  function createMovingInkPainter(chapter, side, earlier = false) {
    // Keep print textures crisp while avoiding 31MB 3x canvas stalls during cold opening & strip uploads.
    const tier = root.dataset.archivePerfTier || "high";
    const density = tier === "high" ? 2 : 1.5;
    const canvas = document.createElement("canvas");
    canvas.width = sheetWidth * density;
    canvas.height = sheetHeight * density;
    // Keep the offscreen ink canvas in software memory so incremental fillText batches never
    // trigger 31MB GPU-canvas Skia Ganesh flushes that stall WebGL SwapBuffers.
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.scale(density, density);
    let sheet = null;
    let textRuns = null;
    let runIdx = 0;
    let charOff = 0;
    let bounds = null;
    let range = null;
    let walker;
    let nextTextNode;
    let measureContext;
    let ascentCache;
    let ruleNodes;
    let ruleNodeIndex = 0;
    const fills = [];
    const glyphs = [];
    const rules = [];
    let drawFillIndex = 0;
    let drawIdx = 0;
    let drawRuleIndex = 0;
    let lastFont = "";
    let lastColor = "";
    let phase = 0; // 0=mount, 1=scan, 2=measure, 3=draw, 4=done

    const cleanupSheet = () => {
      if (sheet) {
        sheet.remove();
        sheet = null;
      }
    };

    return {
      canvas,
      get done() { return phase === 4; },
      dispose: cleanupSheet,
      step(batchSize = 12, deadline = Infinity) {
        if (phase === 4) return true;
        if (performance.now() >= deadline) return false;
        if (phase === 0) {
          // Mount in its own frame with strict containment so the browser computes style/layout
          // naturally before measurement instead of triggering a 29ms forced synchronous reflow.
          sheet = document.createElement("div");
          sheet.className = side === "left" ? "archive-page-sheet" : "archive-plate-sheet";
          sheet.style.cssText = "visibility:hidden;position:fixed;left:0;top:0;contain:layout style paint;pointer-events:none;";
          sheet.innerHTML = side === "left" ? renderPage(chapter) : renderPlate(chapter, earlier);
          stage.appendChild(sheet);
          phase = 1;
          return false;
        }
        if (phase === 1) {
          if (!textRuns) {
            bounds = sheet.getBoundingClientRect();
            range = document.createRange();
            walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
            nextTextNode = walker.nextNode();
            measureContext = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
            ascentCache = new Map();
            ruleNodes = sheet.querySelectorAll(
              ".sheet-title, .sheet-row, .sheet-row.is-cinnabar-active dt, .sheet-foot, " +
              ".sheet-quiz, .sheet-quiz-btn, .sheet-quiz-verdict, " +
              ".plate-imprint, .plate-growth li, .plate-shadow-head, .shadow-stage, .shadow-stage-pill, .shadow-hit-badge, .shadow-spine-tick"
            );
            textRuns = [];
          }
          let scanned = 0;
          while (nextTextNode && scanned < batchSize && performance.now() < deadline) {
            const node = nextTextNode;
            const style = getComputedStyle(node.parentElement);
            const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const color = style.color;
            let ascent = ascentCache.get(font);
            if (ascent === undefined) {
              measureContext.font = font;
              ascent = measureContext.measureText("卷").fontBoundingBoxAscent;
              ascentCache.set(font, ascent);
            }
            textRuns.push({ node, text: node.textContent, font, color, ascent });
            nextTextNode = walker.nextNode();
            scanned++;
          }
          while (!nextTextNode && ruleNodeIndex < ruleNodes.length && scanned < batchSize && performance.now() < deadline) {
            const rule = ruleNodes[ruleNodeIndex++];
            const style = getComputedStyle(rule);
            if (style.display === "none") { scanned++; continue; }
            const box = rule.getBoundingClientRect();
            const bx = box.left - bounds.left, by = box.top - bounds.top;
            const bg = style.backgroundColor;
            if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent" && !rule.classList.contains("sheet-quiz-btn") && !rule.classList.contains("shadow-stage")) {
              fills.push([bg, bx, by, box.width, box.height]);
            }
            if (rule.classList.contains("is-cinnabar-active")) {
              fills.push(["rgba(186, 48, 24, 0.08)", bx, by, box.width, box.height]);
              rules.push(["#b82c16", bx, by + 14, 6, Math.max(8, box.height - 22)]);
            }
            const top = parseFloat(style.borderTopWidth);
            const bottom = parseFloat(style.borderBottomWidth);
            const left = parseFloat(style.borderLeftWidth);
            const right = parseFloat(style.borderRightWidth);
            if (top) rules.push([style.borderTopColor, bx, by, box.width, top]);
            if (bottom) rules.push([style.borderBottomColor, bx, by + box.height - bottom, box.width, bottom]);
            if (left) rules.push([style.borderLeftColor, bx, by, left, box.height]);
            if (right) rules.push([style.borderRightColor, bx + box.width - right, by, right, box.height]);
            scanned++;
          }
          if (!nextTextNode && ruleNodeIndex === ruleNodes.length) {
            walker = measureContext = ascentCache = ruleNodes = null;
            phase = 2;
          }
          return false;
        }
        if (phase === 2) {
          let measured = 0;
          try {
            while (runIdx < textRuns.length && measured < batchSize && performance.now() < deadline) {
              const run = textRuns[runIdx];
              const str = run.text;
              while (charOff < str.length && measured < batchSize && performance.now() < deadline) {
                const cp = str.codePointAt(charOff);
                const ch = String.fromCodePoint(cp);
                const nextOff = charOff + ch.length;
                if (ch.trim()) {
                  range.setStart(run.node, charOff);
                  range.setEnd(run.node, nextOff);
                  const box = range.getBoundingClientRect();
                  glyphs.push([run.font, run.color, ch, box.left - bounds.left, box.top - bounds.top + run.ascent]);
                  measured++;
                }
                charOff = nextOff;
              }
              if (charOff >= str.length) {
                runIdx++;
                charOff = 0;
              }
            }
          } catch (err) {
            cleanupSheet();
            throw err;
          }
          if (runIdx >= textRuns.length) {
            cleanupSheet();
            textRuns = null;
            range = null;
            phase = 3;
          }
          return false;
        }
        while (drawFillIndex < fills.length && performance.now() < deadline) {
          const [color, x, y, w, h] = fills[drawFillIndex++];
          ctx.fillStyle = color;
          ctx.fillRect(x, y, w, h);
          lastColor = color;
        }
        if (drawFillIndex < fills.length) return false;
        const drawBatch = Math.max(batchSize * 2, 24);
        const end = Math.min(glyphs.length, drawIdx + drawBatch);
        for (; drawIdx < end && performance.now() < deadline; drawIdx++) {
          const [font, color, ch, x, y] = glyphs[drawIdx];
          if (font !== lastFont) { ctx.font = font; lastFont = font; }
          if (color !== lastColor) { ctx.fillStyle = color; lastColor = color; }
          ctx.fillText(ch, x, y);
        }
        if (drawIdx === glyphs.length) {
          while (drawRuleIndex < rules.length && performance.now() < deadline) {
            const [color, x, y, w, h] = rules[drawRuleIndex++];
            ctx.fillStyle = color;
            ctx.fillRect(x, y, w, h);
          }
          if (drawRuleIndex === rules.length) phase = 4;
        }
        return phase === 4;
      }
    };
  }

  function paintMovingInk(chapter, side, earlier) {
    const painter = createMovingInkPainter(chapter, side, earlier);
    while (!painter.done) painter.step(4096);
    return painter.canvas;
  }

  function renderPlate(index, earlier = growthExpanded) {
    switch (index) {
      case 1:
        return '<p class="plate-caption plate-ch1-colophon">01 · 星轨流金<small>转星盘看涡旋仪轨流转 · 点击「工匠」入殿</small></p>';
      case 2:
        return '<p class="plate-caption plate-foot">02 · 双轨机枢 · 429 换路<small>通道 A 429 → 通道 B 200 · 拖拉红签或穿窗入展厅</small></p>';
      case 3:
        return '<p class="plate-caption plate-foot">03 · 青铜云阙 · Rust 隔离舱<small>拖动红签隔离第三舱，继续拖动可回滚快照</small></p>';
      case 4:
        return '<p class="plate-caption plate-foot">04 · 墨山流场 · 练习与笔记<small>拖拽朱签沿纸槽抽出卡面 · 左页同步添朱线</small></p>';
      case 5: {
        if (earlier || !SHADOW_MILESTONES.length) {
          const items = (earlier ? growth.older : growth.recent).map(({date,title}) => "<li><time>" + escapeHtml(date) +
            "</time><strong>" + escapeHtml(title) + "</strong></li>").join("");
          return '<div class="plate-growth plate-growth-earlier"><h3>' + (earlier ? "更早记录" : "近期记录") + "</h3><ol>" + items + "</ol></div>";
        }
        const cur = SHADOW_MILESTONES[activeShadowIdx] || SHADOW_MILESTONES[0];
        const items = SHADOW_MILESTONES.map((m, idx) => {
          const hit = idx === activeShadowIdx;
          return '<li class="shadow-milestone' + (hit ? " is-shadow-hit" : "") + '" data-shadow-idx="' + idx + '">' +
            '<span class="shadow-spine-tick" aria-hidden="true"></span>' +
            '<button type="button" class="shadow-milestone-head" data-shadow-pick="' + idx + '" aria-pressed="' + String(hit) + '">' +
              '<time>' + escapeHtml(m.date) + '</time>' +
              '<strong>' + escapeHtml(m.title) + '</strong>' +
              '<span class="shadow-hit-badge">塔影所指</span>' +
            '</button>' +
          '</li>';
        }).join("");
        return '<div class="plate-growth plate-growth-shadow">' +
          '<div class="plate-shadow-head"><h3>塔影纪事</h3><span>拖左页日晷 · 影落书脊展图</span></div>' +
          '<section class="shadow-stage" aria-label="塔影所指历史记录实拍">' +
            '<figure class="shadow-milestone-shot">' +
              '<img data-shadow-stage-img src="' + escapeHtml(cur.img) + '" alt="' + escapeHtml(cur.alt) + '" decoding="async">' +
            '</figure>' +
            '<div class="shadow-stage-meta">' +
              '<span class="shadow-stage-pill">塔影所指 · <time data-shadow-stage-date>' + escapeHtml(cur.date) + '</time></span>' +
              '<strong data-shadow-stage-title>' + escapeHtml(cur.title) + '</strong>' +
              '<p data-shadow-stage-detail>' + escapeHtml(cur.detail) + '</p>' +
            '</div>' +
          '</section>' +
          '<ol class="shadow-milestone-list" aria-label="书脊塔影日晷刻度">' + items + '</ol>' +
          '</div>';
      }
      default:
        return "";
    }
  }

  function prepareTurnBands(container, chapter, count, side) {
    const key = chapter + ":" + growthExpanded;
    if (container.dataset.inkChapter === key && container.children.length === count) return;
    container.dataset.inkChapter = key;
    const width = sheetWidth / count;
    const ink = document.createElement("div");
    ink.className = side === "left" ? "archive-page-sheet" : "archive-plate-sheet";
    // The strip's projected normal determines visibility, so its nested ink can paint flat.
    ink.style.backfaceVisibility = "visible";
    ink.innerHTML = side === "left" ? renderPage(chapter) : renderPlate(chapter);
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < count; index++) {
      const band = document.createElement("div");
      band.className = "archive-ink-band";
      band.style.contain = "paint";
      band.style.willChange = "transform";
      const left = index === 0 ? 0 : inkBleed;
      const right = index === count - 1 ? 0 : inkBleed;
      band.style.width = (width + left + right) + "px";
      const slice = ink.cloneNode(true);
      slice.style.left = (left - index * width) + "px";
      band.append(slice);
      fragment.append(band);
    }
    container.replaceChildren(fragment);
  }

  function renderTurnBands(container, surface, side) {
    const count = surface?.bands.length ?? 0;
    container.hidden = count === 0;
    if (!count) return false;
    prepareTurnBands(container, surface.chapter, count, side);
    const width = sheetWidth / count;
    let visible = false;
    surface.bands.forEach((quad, index) => {
      if (showProjectedInk(container.children[index], quad, width, index === 0 ? 0 : inkBleed)) visible = true;
    });
    return visible;
  }

  let foilGlyphs;
  let lastFoil;
  function shadeCoverFoil(foil) {
    if (!foil) return;
    const center = Math.round(foil.center * 25) * 4;
    const intensity = Math.round(foil.intensity * 12) / 12;
    const stamp = center * 13 + Math.round(intensity * 12);
    if (stamp === lastFoil) return;
    lastFoil = stamp;

    foilGlyphs ??= Array.from(coverSheet.querySelectorAll(".archive-cover-seal, .archive-cover-title, .archive-cover-imprint"), label => {
      const glyph = document.createElement("span");
      glyph.append(...label.childNodes);
      label.append(glyph);
      glyph.style.backgroundClip = "text";
      glyph.style.color = "transparent";
      glyph.style.webkitTextStroke = ".35px #875b37";
      return glyph;
    });
    const highlight = `rgb(${Math.round(219 + intensity * 36)} ${Math.round(169 + intensity * 73)} ${Math.round(105 + intensity * 91)})`;
    foilGlyphs.forEach((glyph, index) => {
      const glint = center + (index - 1) * 3;
      glyph.style.backgroundImage = `linear-gradient(106deg, #d1a66b, #e0b878 ${glint - 12}%, #ebc483 ${glint - 4}%, ${highlight} ${glint}%, #d9aa6c ${glint + 7}%, #cfa367)`;
    });
  }

  function handleSurfaceMatrices(payload) {
    coverSheetVisible = showProjectedInk(coverSheet, payload.cover);
    if (coverSheetVisible) shadeCoverFoil(payload.cover.foil);
    const depthInk = Boolean(payload.depthInk);
    if (pageInk.hasAttribute("data-depth-ink") !== depthInk) pageInk.toggleAttribute("data-depth-ink", depthInk);
    // Keep the primed HTML invisible through the single WebGL landing frame.
    const showSheets = !depthInk;
    pageOverlayVisible = projectSheetSlot(pageSlots, payload.leftPage, showSheets);
    const plate = payload.rightPage;
    projectSheetSlot(plateSlots, plate, showSheets, plate?.chapter === 5 && growthExpanded);
    const leafSilhouette = depthInk ? null : payload.leafSilhouette;
    const { windowSilhouette, width, height } = payload;
    if (clipSource.leaf !== leafSilhouette || clipSource.window !== windowSilhouette ||
        clipSource.width !== width || clipSource.height !== height) {
      clipSource.leaf = leafSilhouette;
      clipSource.window = windowSilhouette;
      clipSource.width = width;
      clipSource.height = height;
      const occluded = Boolean(leafSilhouette || windowSilhouette);
      pageInk.toggleAttribute("data-leaf-occludes", occluded);
      let clip = "";
      if (occluded) {
        let cutout = "";
        if (leafSilhouette) {
          const pts = leafSilhouette.split(" ");
          if (pts.length >= 3) cutout += "M" + pts.join("L") + "Z";
        }
        if (windowSilhouette) cutout += windowSilhouette;
        if (cutout) clip = `path(evenodd, "M0,0 H${width} V${height} H0 Z ${cutout}")`;
      }
      if (lastClipPath !== clip) {
        lastClipPath = clip;
        pageInk.style.clipPath = clip;
      }
    }
    const backVisible = renderTurnBands(turnSheet, payload.turnBack ?? payload.coverInner, "left");
    const frontVisible = renderTurnBands(turnPlate, payload.turnFront, "right");
    turnSheetVisible = backVisible || frontVisible;
  }

  function createTraceReplay(canvas) {
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    const duration = 10.6;
    const center = width / 2;
    const stages = [
      { until: 2.35, key: "rate-limited", token: "429", size: 154, label: "第 3 步 · 通道 A", detail: "第 1 次尝试返回 HTTP 429，触发短冷却" },
      { until: 5.2, key: "cooldown", token: "换路 B", size: 94, label: "第 4 步 · 换路决策", detail: "沿原追踪号切至通道 B（结果尚未返回）", printedDetail: "attempt = 2 · slot = channel-b" },
      { until: 8, key: "rerouted", token: "200", size: 154, label: "第 5 步 · 备用返回", detail: "备用通道 B 返回 HTTP 200" },
      { until: duration, key: "receipt", token: "completed", size: 66, label: "第 6 步 · 回执入账", detail: "按官方用量口径写入 completed 回执", printedDetail: "attempts = 2 · usage_source = official" }
    ];
    let time = 0;
    let playing = false;
    let last = 0;
    let raf = 0;
    let frame = 0;
    let drawnStage = -1;
    let drawnFocus;

    const serif = '"Noto Serif SC", "Songti SC", SimSun, serif';
    const grain = document.createElement("canvas");
    grain.width = grain.height = 86;
    const grit = grain.getContext("2d");
    const pixels = grit.createImageData(grain.width, grain.height);
    let seed = 21493;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const light = seed >>> 30 ? 255 : 0;
      pixels.data.set([light, light, light, (seed >>> 23) & 15], i);
    }
    grit.putImageData(pixels, 0, 0);
    const fiber = ctx.createPattern(grain, "repeat");

    function text(value, x, y, size, color, weight = 500, maxWidth = 440) {
      ctx.fillStyle = color;
      ctx.font = weight + " " + size + "px " + serif;
      ctx.fillText(value, x, y, maxWidth);
    }

    function polygon(points, fill) {
      ctx.beginPath();
      points.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function room(focus) {
      const vanishingX = center + (1.5 - focus) * 117;
      const roomLight = ctx.createRadialGradient(vanishingX - 216, 164, 28, vanishingX - 80, 278, 930);
      roomLight.addColorStop(0, "#59402b");
      roomLight.addColorStop(0.38, "#2b1c13");
      roomLight.addColorStop(1, "#0d0b09");
      ctx.fillStyle = roomLight;
      ctx.fillRect(0, 0, width, height);

      const table = ctx.createLinearGradient(0, 402, 100, height);
      table.addColorStop(0, "#291e16");
      table.addColorStop(0.47, "#453020");
      table.addColorStop(1, "#0e0b08");
      polygon([[0, 458], [vanishingX - 135, 360], [width, 431], [width, height], [0, height]], table);
      ctx.strokeStyle = "#ad855532";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, 458);
      ctx.lineTo(vanishingX - 135, 360);
      ctx.lineTo(width, 431);
      ctx.moveTo(0, 587);
      ctx.lineTo(vanishingX - 135, 360);
      ctx.moveTo(width, 622);
      ctx.lineTo(vanishingX - 135, 360);
      ctx.stroke();

      const light = ctx.createLinearGradient(220, 4, 950, 626);
      light.addColorStop(0, "#ebae5d24");
      light.addColorStop(1, "#e6bc7400");
      polygon([[0, 0], [129, 0], [1082, 560], [784, 622], [497, 447]], light);
      ctx.globalAlpha = 0.27;
      ctx.fillStyle = fiber;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    function archivePlate(item, offset, available) {
      const scale = 1 / (1 + Math.abs(offset) * 0.37);
      const angle = Math.tanh(offset) * 0.13;
      const x = center + offset * 365;
      const y = 438 - (1 - scale) * 159;
      const covered = Math.min(0.92, Math.abs(offset) * 0.38 + (available ? 0 : 0.28));
      const shadow = ctx.createRadialGradient(x + 42, y + 151 * scale, 15, x + 42, y + 151 * scale, 230 * scale);
      shadow.addColorStop(0, "#060403c9");
      shadow.addColorStop(1, "#06040300");
      polygon([[x - 235 * scale, y + 144 * scale], [x + 207 * scale, y + 144 * scale],
        [x + 361 * scale, y + 230 * scale], [x - 61 * scale, y + 243 * scale]], shadow);

      ctx.save();
      ctx.translate(x, y);
      ctx.transform(scale, angle * scale, -angle * 0.4, scale, 0, 0);
      polygon([[-241, 166], [238, 166], [259, 181], [-222, 181]], "#443626");
      ctx.fillStyle = "#1c150e";
      ctx.fillRect(-222, 181, 481, 4);
      const face = ctx.createLinearGradient(-235, -195, 235, 172);
      face.addColorStop(0, "#e3c392");
      face.addColorStop(0.43, "#c9ab7b");
      face.addColorStop(1, "#92734e");
      polygon([[-232, 165], [232, 165], [248, 179], [-216, 179]], "#716047");
      polygon([[232, -180], [248, -166], [248, 179], [232, 165]], "#573c28");
      ctx.fillStyle = face;
      ctx.fillRect(-232, -180, 464, 345);
      ctx.fillStyle = "#f5d7a6";
      ctx.fillRect(-232, -180, 464, 1.8);
      ctx.fillRect(-232, -180, 1.8, 345);

      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = fiber;
      ctx.fillRect(-230, -178, 460, 342);
      ctx.restore();
      ctx.fillStyle = "#6b513d8c";
      ctx.fillRect(-191, -101, 382, 1.3);
      ctx.fillRect(-191, 86, 382, 1.3);

      text(item.label, 0, -134, 30, "#543825", 600);
      if (available) {
        const ink = item.until <= 5.2 ? "#65321d" : "#372d21";
        text(item.token, 0, -5, item.size, ink, 700);
        text(item.printedDetail ?? item.detail, 0, 119, 27, "#39291c", 600, 417);
      }
      ctx.fillStyle = "rgba(13, 9, 7," + covered.toFixed(3) + ")";
      ctx.fillRect(-232, -180, 464, 345);
      ctx.restore();
    }

    function draw() {
      videoTime.value = String(time);
      let index = stages.findIndex(item => time < item.until);
      if (index < 0) index = stages.length - 1;
      const active = stages[index];
      const elapsed = index ? time - stages[index - 1].until : 0;
      const sweep = Math.min(1, elapsed / 0.54);
      const focus = index === 0 ? 0 : index - 1 + sweep * sweep * (3 - 2 * sweep);
      // The playhead can advance without repainting and re-uploading a held plate.
      if (index === drawnStage && focus === drawnFocus) return;
      drawnStage = index;
      drawnFocus = focus;
      frame++;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      room(focus);
      const order = stages.map((item, position) => ({ item, position, offset: position - focus }));
      order.sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset));
      for (const plate of order) {
        archivePlate(plate.item, plate.offset, plate.position <= index);
      }

      text("429 限流换路", center, 111, 34, "#e9d1a6", 600);
      ctx.fillStyle = "#bd986667";
      ctx.fillRect(center - 303, 671, 606, 1.2);
      text("JJH BUILDS · 429 ROUTE RECOVERY", center, 722, 26, "#ead8b7", 500);

      if (canvas.dataset.traceStage !== active.key) {
        canvas.dataset.traceStage = active.key;
        canvas.setAttribute("aria-label", active.label + "，" + active.detail + "。");
      }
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
      get time() { return time; },
      seek(value) {
        time = Math.min(duration, Math.max(0, value));
        draw();
      }
    };
  }

  function permitted() {
    if (!archiveHome || !desktop.matches || reduced.matches || root.dataset.motion === "paused") return false;
    if (!root.dataset.motion) {
      try {
        if (localStorage.getItem("jjh-motion") === "off") return false;
      } catch {}
    }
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

  let bookmarkedChapter = 0;
  try {
    const savedBm = Number(localStorage.getItem("jjh-book-bookmark") || 0);
    if (savedBm >= 1 && savedBm <= 5) bookmarkedChapter = savedBm;
  } catch {}
  function syncBookmarkRail() {
    rail.forEach(button => {
      const chNum = Number(button.dataset.homeChapter);
      if (bookmarkedChapter && chNum === bookmarkedChapter) {
        button.dataset.bookmarked = "true";
        button.title = "已夹入真丝书签";
      } else {
        delete button.dataset.bookmarked;
        button.removeAttribute("title");
      }
    });
  }

  function syncUI() {
    bookControls.hidden = stage.dataset.scene !== "book-open";
    stage.dataset.bookOpen = String(chapter > 0);
    rail.forEach(button => button.setAttribute("aria-current", Number(button.dataset.homeChapter) === chapter ? "step" : "false"));
    syncBookmarkRail();
    if (pull429Btn) {
      pull429Btn.hidden = chapter !== 2;
      pull429Btn.disabled = isTransitioning || preparingTurn;
    }
    enter.hidden = ![1, 2, 3, 4].includes(chapter);
    enter.disabled = isTransitioning || preparingTurn;
    if (chapter === 1) enter.textContent = "穿窗入镜 · 工匠";
    else if (chapter === 2) enter.textContent = "穿窗入镜 · 429";
    else if (chapter === 3) enter.textContent = "穿孔入镜 · 隔离舱";
    else if (chapter === 4) enter.textContent = "穿隧入镜 · 笔记";
    if (isoFaultBtn) {
      isoFaultBtn.hidden = chapter !== 3;
      isoFaultBtn.disabled = isTransitioning || preparingTurn;
      const iso = engine?.getIsolationState?.();
      isoFaultBtn.setAttribute("aria-disabled", String(Boolean(iso?.isAutoRestoring)));
      isoFaultBtn.textContent = iso?.isAutoRestoring ? "正在回滚基线快照…" :
        iso?.mode === "fault" || iso?.mode === "restoring" ? "回滚基线快照" : "触发隔离熔断";
    }
    if (ch4NextBtn) {
      ch4NextBtn.hidden = chapter !== 4;
      ch4NextBtn.disabled = isTransitioning || preparingTurn;
    }
    if (ch5NextBtn) {
      ch5NextBtn.hidden = chapter !== 5;
      ch5NextBtn.disabled = isTransitioning || preparingTurn;
    }
    olderGrowth.hidden = chapter !== 5 || !growth?.older.length;
    olderGrowth.disabled = isTransitioning || preparingTurn;
  }

  function drawLoupeFrame(srcCanvas, clientX, clientY) {
    if (!loupeEl || loupeEl.hidden || !loupeCtx || !srcCanvas) return;
    const rect = srcCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const cx = Math.max(rect.left + 16, Math.min(rect.right - 16, clientX || rect.left + rect.width * 0.62));
    const cy = Math.max(rect.top + 16, Math.min(rect.bottom - 16, clientY || rect.top + rect.height * 0.48));
    loupeEl.style.left = cx + "px";
    loupeEl.style.top = cy + "px";
    const scaleX = srcCanvas.width / rect.width;
    const scaleY = srcCanvas.height / rect.height;
    const mag = 2.5;
    const dst = loupeCanvas.width;
    const srcW = (dst / mag) * scaleX;
    const srcH = (dst / mag) * scaleY;
    const sx = (cx - rect.left) * scaleX - srcW * 0.5;
    const sy = (cy - rect.top) * scaleY - srcH * 0.5;
    loupeCtx.save();
    loupeCtx.clearRect(0, 0, dst, dst);
    loupeCtx.beginPath();
    loupeCtx.arc(dst * 0.5, dst * 0.5, dst * 0.5, 0, Math.PI * 2);
    loupeCtx.clip();
    loupeCtx.fillStyle = "#120e0b";
    loupeCtx.fillRect(0, 0, dst, dst);
    loupeCtx.imageSmoothingEnabled = true;
    loupeCtx.imageSmoothingQuality = "high";
    loupeCtx.drawImage(srcCanvas, sx, sy, srcW, srcH, 0, 0, dst, dst);
    // Fine brass vernier crosshair reticle inside the optical glass
    loupeCtx.strokeStyle = "rgba(232, 194, 122, 0.52)";
    loupeCtx.lineWidth = 1;
    loupeCtx.beginPath();
    loupeCtx.moveTo(dst * 0.5 - 16, dst * 0.5); loupeCtx.lineTo(dst * 0.5 - 5, dst * 0.5);
    loupeCtx.moveTo(dst * 0.5 + 5, dst * 0.5); loupeCtx.lineTo(dst * 0.5 + 16, dst * 0.5);
    loupeCtx.moveTo(dst * 0.5, dst * 0.5 - 16); loupeCtx.lineTo(dst * 0.5, dst * 0.5 - 5);
    loupeCtx.moveTo(dst * 0.5, dst * 0.5 + 5); loupeCtx.lineTo(dst * 0.5, dst * 0.5 + 16);
    loupeCtx.stroke();
    loupeCtx.restore();
  }

  function markInteracted() {
    lastInteraction = performance.now();
  }

  function resetSkipButton() {
    skip.disabled = false;
    skip.textContent = "跳过动画 · 看三维书";
  }

  function openDirectToChapter(targetCh = 1, focus = false, opts = null) {
    const ch = Math.max(1, Math.min(chapters.length - 1 || 5, Number(targetCh) || 1));
    const restoreCard = opts && typeof opts.card === "number" ? opts.card : pendingBookCard;
    const restoreRoom = opts && typeof opts.room === "boolean" ? opts.room : pendingBookRoom;
    const restoreIso = opts && opts.iso ? opts.iso : pendingBookIso;
    const restoreDate = opts && opts.date ? opts.date : pendingBookDate;
    const restoreMilestone = opts && opts.milestone ? opts.milestone : pendingBookMilestone;
    skipPending = false;
    pendingBookChapter = null;
    pendingBookCard = null;
    pendingBookRoom = false;
    pendingBookIso = null;
    pendingBookDate = null;
    pendingBookMilestone = null;
    resetSkipButton();
    introTimeline?.kill();
    introTimeline = null;
    chapter = ch;
    prepareSheetSlot(pageSlots, ch);
    prepareSheetSlot(plateSlots, ch, ch === 5 && growthExpanded);
    engine.snapToOpen(ch, true);
    if (ch === 4) {
      const cardIdx = typeof restoreCard === "number" ? Math.max(0, Math.min(2, restoreCard)) : (engine.getNotebookState?.()?.activeIndex ?? activeCh4CardIdx);
      activeCh4CardIdx = cardIdx;
      engine.selectNotebookCard?.(cardIdx, true);
      syncLeftCinnabarRow(4, cardIdx);
    }
    if (ch === 3) {
      isoLifecycleState = restoreIso || "baseline";
      engine.setIsolationMode?.(isoLifecycleState, true);
      syncLeftCinnabarRow(3, engine.getIsolationState?.()?.mode === "fault" ? 2 : 0);
    }
    if (ch === 5) {
      const idIndex = restoreMilestone ? SHADOW_MILESTONES.findIndex(m => m.id === restoreMilestone) : -1;
      const oldDateIndex = restoreDate ? SHADOW_MILESTONES.findIndex(m => m.legacyDate === restoreDate) : -1;
      const dateIndex = restoreDate ? SHADOW_MILESTONES.findIndex(m => m.date === restoreDate) : -1;
      const targetShadowIdx = idIndex >= 0 ? idIndex : oldDateIndex >= 0 ? oldDateIndex : Math.max(0, dateIndex);
      engine.setSliderProgress?.(5, targetShadowIdx / 3, true);
      syncShadowMilestone(targetShadowIdx, false);
    }
    finishIntro(focus && !restoreRoom, ch);
    if (restoreRoom && [1, 2, 3, 4].includes(ch)) {
      enterDeepScene(true);
    }
  }

  function skipIntro(focus = false) {
    if (!engine || stage.dataset.scene === "loading") {
      skipPending = true;
      if (pendingBookChapter === null) pendingBookChapter = 1;
      skip.disabled = true;
      skip.textContent = "已跳过动画 · 资源就绪后直开第一章…";
      return;
    }
    openDirectToChapter(pendingBookChapter || 1, focus);
  }

  function finishIntro(focus = false, targetCh = 1) {
    introTimeline = null;
    skipPending = false;
    pendingBookChapter = null;
    resetSkipButton();
    chapter = targetCh;
    if (introActions) introActions.hidden = true;
    skip.hidden = true;
    setScene("book-open");
    markInteracted();
    syncUI();
    syncBookHistoryState(true);
    triggerTurnCrest(chapter);
    const railTarget = rail[Math.max(0, Math.min(rail.length - 1, chapter - 1))] || rail[0];
    if (focus || document.activeElement === skip) railTarget?.focus({ preventScroll: true });
  }

  function openFromIndex() {
    playEntrance();
  }

  function playEntrance(warmed = false) {
    introTimeline?.kill();
    cancelRequestedTurn();
    chapter = 0;
    if (introActions) introActions.hidden = false;
    skip.hidden = false;
    setScene(warmed ? "lamp-on" : "entrance");
    syncUI();
    if (!warmed) engine.prepareIntroClosed();

    const rig = {
      active: true, spotMultiplier: warmed ? .96 : 0, spotOffsetX: 0, spotOffsetZ: 0,
      spotPosOffsetX: 0, spotPosOffsetZ: 0, slicePower: 0, beamBoost: 0,
      sliceX: -2.9, sliceY: 1.28, sliceZ: 1.28,
      bookYaw: 0, bookLift: 0, exposure: warmed ? 1.03 : .02, ambientScale: warmed ? .96 : 0
    };
    const pose = engine.getRestPose();
    const book = { cover: 0 };
    engine.setEntranceRig(rig);
    engine.setCameraPose(pose);
    if (!warmed) engine.resize();
    skip.focus({ preventScroll: true });

    const light = () => engine.setEntranceRig(rig);
    const camera = () => engine.setCameraPose(pose);
    let coverStarted = false;
    let holdStartedAt = 0;
    const HOLD_MAX_MS = 2600;
    function holdCoverGate() {
      if (!warmed || timeline.paused() || coverStarted || engine.isCoverReady?.()) return false;
      const now = performance.now();
      if (!holdStartedAt) holdStartedAt = now;
      if (now - holdStartedAt >= HOLD_MAX_MS) {
        engine.ensureRealPBR?.();
        return false;
      }
      timeline.time(0.90, true);
      return true;
    }
    if (window.gsap?.ticker?.lagSmoothing) {
      const softwareMode = root.dataset.archivePerfTier === "software";
      window.gsap.ticker.lagSmoothing(softwareMode ? 0 : 1200, softwareMode ? 0 : 200);
    }
    const timeline = window.gsap.timeline({
      onUpdate: () => {
        if (warmed && !engine.isCoverReady?.()) {
          // If an external visual probe pauses & seeks directly to closed pose (e.g. t=0.84), exit live hold immediately.
          if (timeline.paused() && timeline.time() >= 0.5) {
            engine.ensureRealPBR?.();
          } else if (!timeline.paused() && !coverStarted && timeline.time() >= 0.90) {
            // Keep lamp-on beam & dust live briefly if Wave 1 shaders are still compiling, with a hard wall-clock ceiling so low-FPS devices never stall closed.
            holdCoverGate();
          }
        }
      },
      onComplete: () => {
        engine.setEntranceRig({ active: false });
        finishIntro();
      }
    });
    introTimeline = timeline;
    timeline.call(() => setScene("lamp-on"), null, 0.35)
      .to(rig, { spotMultiplier: 1.06, beamBoost: .24, exposure: 1.06, ambientScale: 1, duration: 0.19, ease: "power2.out", onUpdate: light }, 0.35)
      .call(() => {
        holdCoverGate();
      }, null, 0.91)
      .call(() => { coverStarted = true; setScene("cover-turn"); }, null, 1)
      .to(book, { cover: 1, duration: 1.32, ease: "none", onUpdate: () => engine.setIntroCoverProgress(book.cover) }, 1)
      .to(pose, { ...engine.getOpenPose(), duration: 1.4, ease: "sine.inOut", onUpdate: camera }, 0.92)
      .to(rig, { spotOffsetX: -.38, spotOffsetZ: .07, spotPosOffsetX: .06, spotPosOffsetZ: -.035, spotMultiplier: 1.12, duration: 1.28, ease: "sine.inOut", onUpdate: light }, 1.04)
      .to(rig, { sliceX: -1.36, sliceY: 2.1, sliceZ: .52, slicePower: 1.85, beamBoost: .30, duration: .51, ease: "sine.out", onUpdate: light }, 1)
      .to(rig, { sliceX: -.52, sliceY: 1.45, slicePower: .16, beamBoost: .13, duration: .81, ease: "sine.in", onUpdate: light }, 1.51)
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

  function cancelRequestedTurn() {
    turnRequest++;
    preparingTurn = false;
    queuedChapter = null;
    engine?.cancelChapterTurn();
  }

  async function goToChapter(target) {
    if (stage.dataset.scene !== "book-open" || target < 1 || target >= chapters.length) return;
    markInteracted();
    if (isTransitioning) {
      queuedChapter = target === chapter ? null : target;
      if (queuedChapter !== null) engine.hastenChapterTurn?.();
      return;
    }
    if (target === chapter) {
      cancelRequestedTurn();
      syncUI();
      return;
    }
    const request = ++turnRequest;
    const currentEngine = engine;
    const from = chapter;
    prepareSheetSlot(pageSlots, target);
    prepareSheetSlot(plateSlots, target, target === 5 && growthExpanded);
    const ready = currentEngine.prepareChapterTurn(from, target);
    if (ready) {
      preparingTurn = true;
      syncUI();
      if (!await ready || request !== turnRequest || currentEngine !== engine ||
          stage.dataset.scene !== "book-open" || chapter !== from) return;
    }
    preparingTurn = false;
    chapter = target;
    syncBookHistoryState(true);
    stage.classList.remove("archive-window-hover");
    currentEngine.turnSpreadPage(from, target, () => {
      if (queuedChapter !== null) {
        const next = queuedChapter;
        queuedChapter = null;
        goToChapter(next);
      }
      syncUI();
      syncBookHistoryState(true);
    });
  }

  function createDeepWorldRenderer(canvas) {
    if (!canvas) return { start() {}, stop() {}, setMode() {}, setFocusedCard() {}, setAtelierMode() {}, triggerAtelierPulse() {} };
    const ctx = canvas.getContext("2d");
    let rafId = 0;
    let activeChapter = 0;
    let isoMode = "healthy";
    let focusedCardIdx = 0;
    let restorePulse = 0;
    let ptrX = 0.5, ptrY = 0.43;
    let smoothX = 0.5, smoothY = 0.43;
    let prevSmoothX = 0.5, prevSmoothY = 0.43;
    let ptrActive = false;
    let t0 = 0;

    // Deterministic starfield, telemetry packets & V13 「工匠造物殿」 1,350-particle kinetic calligraphy engine
    let rng = 20261206;
    const rand = () => { rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0; return rng / 4294967296; };
    const stars = Array.from({ length: 180 }, () => ({
      x: rand(), y: rand() * 0.72, z: 0.25 + rand() * 0.95,
      r: 0.7 + rand() * 1.9, phase: rand() * Math.PI * 2,
      warm: rand() < 0.72
    }));
    const packets = Array.from({ length: 42 }, (_, i) => ({
      lane: i % 3, u: rand(), speed: 0.14 + rand() * 0.18, size: 2.2 + rand() * 2.4
    }));

    // V13 Chapter 1 「工匠造物殿 · 流金活字星穹」 Kinetic Particle Calligraphy System (1,800 liquid-gold particles)
    const ATELIER_WORDS = ["工匠", "格物", "造境"];
    const ATELIER_SEALS = ["造物", "求证", "入镜"];
    const ATELIER_COUNT = 1800;
    const ATELIER_PALETTE = [
      "248, 218, 142", // Imperial liquid gold
      "226, 166, 74",  // Burnished antique amber
      "255, 244, 214", // Warm Xuan-ivory highlight
      "234, 92, 54"    // Molten cinnabar ember
    ];
    let atelierMode = 0;
    let atelierWord0 = "工匠";
    let atelierSettle = 0;
    const atelierTargetCache = new Map();
    const atelierParticles = Array.from({ length: ATELIER_COUNT }, () => {
      const pick = rand();
      const toneIdx = pick < 0.52 ? 0 : pick < 0.78 ? 1 : pick < 0.92 ? 2 : 3;
      const angle = rand() * Math.PI * 2;
      const rad = 0.18 + rand() * 0.34;
      return {
        x: 0.5 + Math.cos(angle) * rad,
        y: 0.43 + Math.sin(angle) * rad * 0.65,
        px: 0.5,
        py: 0.43,
        vx: 0,
        vy: 0,
        tx: 0.5,
        ty: 0.43,
        size: 0.95 + rand() * 1.55,
        phase: rand() * Math.PI * 2,
        tone: ATELIER_PALETTE[toneIdx],
        isCinnabar: toneIdx === 3
      };
    });
    const atelierWaves = [];
    const atelierSparks = [];
    let atelierInitialized = false;

    function sampleAtelierWord(word) {
      const key = String(word || "工匠");
      if (atelierTargetCache.has(key)) return atelierTargetCache.get(key);
      const off = document.createElement("canvas");
      const ow = off.width = 640;
      const oh = off.height = 260;
      const octx = off.getContext("2d", { willReadFrequently: true });
      octx.clearRect(0, 0, ow, oh);
      const len = Math.max(2, Array.from(key).length);
      const fSize = Math.min(208, Math.round(520 / len));
      octx.font = `700 ${fSize}px "Noto Serif SC", "Songti SC", "STSong", Georgia, serif`;
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = "#ffffff";
      octx.fillText(key, ow * 0.5, oh * 0.53);
      const data = octx.getImageData(0, 0, ow, oh).data;
      const pts = [];
      for (let y = 2; y < oh - 2; y += 3) {
        for (let x = 2; x < ow - 2; x += 3) {
          if (data[(y * ow + x) * 4 + 3] >= 120) {
            pts.push([(x - ow * 0.5) / ow, (y - oh * 0.5) / oh]);
          }
        }
      }
      // Deterministic Fisher-Yates shuffle so all strokes populate evenly
      let s = 918273 ^ key.length;
      const sRand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(sRand() * (i + 1));
        const tmp = pts[i]; pts[i] = pts[j]; pts[j] = tmp;
      }
      // Tint offscreen glyph canvas into a whisper-gold underlay for 100% pixel-exact 1:1 registration with the 1,800 particles
      octx.globalCompositeOperation = "source-in";
      const goldGrad = octx.createLinearGradient(0, 0, ow, oh);
      goldGrad.addColorStop(0, "#ffe4a8");
      goldGrad.addColorStop(0.5, "#e8b35a");
      goldGrad.addColorStop(1, "#c78532");
      octx.fillStyle = goldGrad;
      octx.fillRect(0, 0, ow, oh);
      const entry = { pts, canvas: off };
      atelierTargetCache.set(key, entry);
      return entry;
    }

    function applyAtelierWordTargets(modeIdx, swirlImpulse = false, customWord = "") {
      atelierMode = ((Number(modeIdx) || 0) % 3 + 3) % 3;
      if (customWord) atelierWord0 = customWord;
      atelierSettle = 0;
      const word = atelierMode === 0 ? (atelierWord0 || "工匠") : ATELIER_WORDS[atelierMode];
      const { pts } = sampleAtelierWord(word);
      const total = pts.length || 1;
      for (let i = 0; i < ATELIER_COUNT; i++) {
        const p = atelierParticles[i];
        const [nx, ny] = pts[i % total] || [0, 0];
        p.tx = 0.5 + nx * 0.44;
        p.ty = 0.425 + ny * 0.30;
        if (swirlImpulse) {
          const dx = p.x - 0.5;
          const dy = p.y - 0.425;
          const dist = Math.max(0.03, Math.hypot(dx, dy));
          const swirl = 0.42 + (i % 19) * 0.018;
          p.vx += (-dy / dist) * swirl + (dx / dist) * 0.14;
          p.vy += (dx / dist) * swirl + (dy / dist) * 0.14;
        }
      }
      if (!atelierInitialized) {
        for (let i = 0; i < ATELIER_COUNT; i++) {
          const p = atelierParticles[i];
          const ang = (i * 2.39996) % (Math.PI * 2);
          const r = 0.08 + (i / ATELIER_COUNT) * 0.22;
          p.x = p.px = 0.5 + Math.cos(ang) * r;
          p.y = p.py = 0.425 + Math.sin(ang) * r * 0.62;
          p.vx = -Math.sin(ang) * 0.11;
          p.vy = Math.cos(ang) * 0.11;
        }
        atelierInitialized = true;
      }
    }

    function spawnAtelierPulse(nx = 0.5, ny = 0.425) {
      atelierSettle = Math.min(atelierSettle, 0.25);
      atelierWaves.push({ nx, ny, age: 0 });
      if (atelierWaves.length > 5) atelierWaves.shift();
      // Immediate gentle kick to particles right around epicenter
      for (let i = 0; i < ATELIER_COUNT; i++) {
        const p = atelierParticles[i];
        const dx = p.x - nx;
        const dy = p.y - ny;
        const d = Math.hypot(dx, dy);
        if (d < 0.22) {
          const push = (1 - d / 0.22) * 0.68;
          const inv = 1 / Math.max(0.012, d);
          p.vx += (dx * inv * 0.82 - dy * inv * 0.36) * push;
          p.vy += (dy * inv * 0.82 + dx * inv * 0.36) * push;
        }
      }
      // 48 radiant gold-leaf & cinnabar spark bursts
      for (let k = 0; k < 48; k++) {
        const ang = (k / 48) * Math.PI * 2 + (rand() - 0.5) * 0.22;
        const spd = 0.14 + rand() * 0.38;
        atelierSparks.push({
          x: nx, y: ny,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd * 1.15 - 0.04,
          life: 1,
          decay: 0.72 + rand() * 0.65,
          size: 1.4 + rand() * 2.4,
          cinnabar: k % 6 === 0
        });
      }
      if (atelierSparks.length > 180) atelierSparks.splice(0, atelierSparks.length - 180);
    }

    function onMove(ev) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        ptrX = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
        ptrY = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
        ptrActive = true;
      }
    }

    function drawCh1(w, h, sec, dt) {
      const minDim = Math.min(w, h);
      const cx = w * (0.50 + (smoothX - 0.5) * 0.045);
      const cy = h * (0.425 + (smoothY - 0.5) * 0.035);
      const scaleX = w;
      const scaleY = h;

      // 1. Deep imperial obsidian-walnut vault dome
      const dome = ctx.createRadialGradient(cx, cy, minDim * 0.03, cx, cy, Math.max(w, h) * 0.78);
      dome.addColorStop(0, "#24190f");
      dome.addColorStop(0.38, "#130e0a");
      dome.addColorStop(0.76, "#090706");
      dome.addColorStop(1, "#040303");
      ctx.fillStyle = dome;
      ctx.fillRect(0, 0, w, h);

      // 2. Diagonal warm amber volumetric lamp god-rays streaming from upper-left across the vault
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let b = 0; b < 3; b++) {
        const sway = Math.sin(sec * (0.36 + b * 0.14) + b * 1.7) * w * 0.045;
        const bx0 = w * (0.04 + b * 0.11) + sway * 0.4;
        const bx1 = w * (0.42 + b * 0.18) + sway;
        const rayGrad = ctx.createLinearGradient(bx0, 0, bx1, h * 0.92);
        rayGrad.addColorStop(0, `rgba(248, 202, 124, ${(0.068 - b * 0.015).toFixed(3)})`);
        rayGrad.addColorStop(0.55, `rgba(224, 166, 82, ${(0.032 - b * 0.007).toFixed(3)})`);
        rayGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(bx0 - w * 0.06, 0);
        ctx.lineTo(bx0 + w * 0.08, 0);
        ctx.lineTo(bx1 + w * 0.14, h);
        ctx.lineTo(bx1 - w * 0.16, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Subtle recessed 步步锦 corner filigree framing the Sanctuary
      ctx.save();
      const pad = Math.round(minDim * 0.038);
      const arm = Math.round(minDim * 0.072);
      ctx.strokeStyle = "rgba(232, 192, 122, 0.16)";
      ctx.lineWidth = 1.4;
      for (const [sx, sy, dx, dy] of [
        [pad, pad, 1, 1], [w - pad, pad, -1, 1],
        [pad, h - pad, 1, -1], [w - pad, h - pad, -1, -1]
      ]) {
        ctx.beginPath();
        ctx.moveTo(sx, sy + dy * arm);
        ctx.lineTo(sx, sy);
        ctx.lineTo(sx + dx * arm, sy);
        ctx.moveTo(sx + dx * 12, sy + dy * (arm * 0.62));
        ctx.lineTo(sx + dx * 12, sy + dy * 12);
        ctx.lineTo(sx + dx * (arm * 0.62), sy + dy * 12);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Ambient depth-layered floating gold-leaf dust motes
      for (let i = 0; i < 120; i++) {
        const s = stars[i];
        const px = ((s.x + (smoothX - 0.5) * 0.045 * s.z + sec * 0.005 * s.z + 1) % 1) * w;
        const py = ((s.y * 1.35 - sec * 0.008 * s.z + 1) % 1) * h;
        const tw = (0.16 + 0.36 * (0.5 + 0.5 * Math.sin(sec * 1.7 + s.phase))) * s.z;
        ctx.fillStyle = s.warm
          ? `rgba(246, 214, 150, ${tw.toFixed(3)})`
          : `rgba(238, 124, 78, ${(tw * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r * (0.55 + 0.4 * s.z), 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Three counter-rotating precision brass astrolabe rings behind the calligraphy
      const astroR = minDim * 0.295;
      ctx.save();
      ctx.translate(cx, cy);
      // Warm central lantern aura
      const aura = ctx.createRadialGradient(0, 0, astroR * 0.08, 0, 0, astroR * 1.38);
      aura.addColorStop(0, "rgba(255, 224, 156, 0.15)");
      aura.addColorStop(0.45, "rgba(222, 162, 74, 0.065)");
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, astroR * 1.38, 0, Math.PI * 2); ctx.fill();

      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const R = astroR * (0.76 + rIdx * 0.165);
        ctx.save();
        ctx.rotate(sec * (rIdx === 0 ? 0.095 : rIdx === 1 ? -0.065 : 0.042) + rIdx * 0.8);
        ctx.strokeStyle = `rgba(236, 198, 126, ${(0.28 - rIdx * 0.065).toFixed(3)})`;
        ctx.lineWidth = rIdx === 1 ? 1.7 : 1.1;
        if (rIdx === 0) ctx.setLineDash([12, 8]);
        else if (rIdx === 2) ctx.setLineDash([3, 11]);
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        const ticks = rIdx === 1 ? 72 : 24;
        for (let k = 0; k < ticks; k++) {
          const a = (k / ticks) * Math.PI * 2;
          const major = k % (rIdx === 1 ? 6 : 6) === 0;
          const len = major ? 12 : 5;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R);
          ctx.lineTo(Math.cos(a) * (R + len), Math.sin(a) * (R + len));
          ctx.stroke();
          if (rIdx === 1 && k % 18 === 0) {
            const dx = Math.cos(a) * (R + 18), dy = Math.sin(a) * (R + 18);
            ctx.fillStyle = "rgba(248, 212, 138, 0.72)";
            ctx.beginPath();
            ctx.moveTo(dx, dy - 4.5); ctx.lineTo(dx + 4.5, dy);
            ctx.lineTo(dx, dy + 4.5); ctx.lineTo(dx - 4.5, dy);
            ctx.closePath(); ctx.fill();
          }
        }
        ctx.restore();
      }
      ctx.restore();

      // 6. Update & draw expanding Triple Golden Ink-Ripple Shockwaves
      for (let i = atelierWaves.length - 1; i >= 0; i--) {
        const wv = atelierWaves[i];
        wv.age += dt * 0.82;
        if (wv.age >= 1.15) { atelierWaves.splice(i, 1); continue; }
        const prog = wv.age / 1.15;
        const fade = (1 - prog) * (1 - prog);
        const wx = wv.nx * w;
        const wy = wv.ny * h;
        const radius = prog * minDim * 0.72;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        // Outer antique-gold hairline ring
        ctx.strokeStyle = `rgba(250, 220, 146, ${(fade * 0.72).toFixed(3)})`;
        ctx.lineWidth = 2.4 * (1 - prog * 0.5);
        ctx.beginPath(); ctx.arc(wx, wy, radius, 0, Math.PI * 2); ctx.stroke();
        // Mid amber resonance ring
        ctx.strokeStyle = `rgba(236, 168, 72, ${(fade * 0.44).toFixed(3)})`;
        ctx.lineWidth = 5.5 * (1 - prog * 0.6);
        ctx.beginPath(); ctx.arc(wx, wy, radius * 0.84, 0, Math.PI * 2); ctx.stroke();
        // Inner cinnabar spark ring
        ctx.strokeStyle = `rgba(235, 92, 54, ${(fade * 0.56).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(wx, wy, radius * 0.64, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // 7. Physics step + render all 1,800 Kinetic Liquid-Gold & Cinnabar Calligraphy Particles + subtle embossed Songti whisper underlay!
      atelierSettle = Math.min(1, atelierSettle + dt * 0.92);
      const damp = Math.exp(-dt * 7.2);
      const springK = 22.0;
      const ptrVelX = (smoothX - prevSmoothX) / Math.max(0.008, dt);
      const ptrVelY = (smoothY - prevSmoothY) / Math.max(0.008, dt);
      const cursorR = 0.145;
      const parallaxShiftX = (smoothX - 0.5) * 0.032;
      const parallaxShiftY = (smoothY - 0.5) * 0.024;

      // Subtle gilded Songti whisper halo + V14 mirrored obsidian-floor liquid-gold caustic reflection & anamorphic crown glint!
      if (atelierSettle > 0.15) {
        const word = atelierMode === 0 ? (atelierWord0 || "工匠") : ATELIER_WORDS[atelierMode];
        const cached = sampleAtelierWord(word);
        if (cached?.canvas) {
          const baseLeft = (0.5 + parallaxShiftX - 0.22) * w;
          const baseTop = (0.425 + parallaxShiftY - 0.15) * h;
          const drawW = w * 0.44;
          const drawH = h * 0.30;
          ctx.save();
          ctx.globalAlpha = (atelierSettle - 0.15) * 0.20;
          ctx.drawImage(cached.canvas, baseLeft, baseTop, drawW, drawH);
          // Inverted soft liquid-gold mirror reflection across the polished obsidian vault floor right above the toolbar
          ctx.translate(0, baseTop + drawH * 1.98);
          ctx.scale(1, -0.34);
          ctx.globalAlpha = (atelierSettle - 0.15) * 0.11;
          ctx.filter = "blur(4px)";
          ctx.drawImage(cached.canvas, baseLeft, 0, drawW, drawH);
          ctx.filter = "none";
          ctx.restore();
        }
      }
      // Subtle film-grade anamorphic horizontal gold lens flare skimming the top astrolabe crown
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const flareY = cy - astroR * 0.92;
      const flareX = cx + Math.sin(sec * 0.42) * astroR * 0.32;
      const flareW = astroR * 1.45;
      const fGrad = ctx.createLinearGradient(flareX - flareW, flareY, flareX + flareW, flareY);
      fGrad.addColorStop(0, "rgba(255, 224, 152, 0)");
      fGrad.addColorStop(0.42, "rgba(246, 206, 122, 0.12)");
      fGrad.addColorStop(0.50, "rgba(255, 246, 218, 0.36)");
      fGrad.addColorStop(0.58, "rgba(246, 206, 122, 0.12)");
      fGrad.addColorStop(1, "rgba(255, 224, 152, 0)");
      ctx.fillStyle = fGrad;
      ctx.fillRect(flareX - flareW, flareY - 1.5, flareW * 2, 3);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = 0; i < ATELIER_COUNT; i++) {
        const p = atelierParticles[i];
        p.px = p.x;
        p.py = p.y;

        // Subtle living breath around calligraphy target
        const breathX = Math.sin(sec * 1.35 + p.phase) * 0.0011;
        const breathY = Math.cos(sec * 1.62 + p.phase * 1.3) * 0.0014;
        const goalX = p.tx + parallaxShiftX + breathX;
        const goalY = p.ty + parallaxShiftY + breathY;

        p.vx += (goalX - p.x) * springK * dt;
        p.vy += (goalY - p.y) * springK * dt;

        // Magnetic pointer vortex swirl + parting halo
        if (ptrActive) {
          const dx = p.x - smoothX;
          const dy = (p.y - smoothY) * (h / Math.max(1, w));
          const dist = Math.hypot(dx, dy);
          if (dist < cursorR && dist > 0.001) {
            const f = (1 - dist / cursorR);
            const force = f * f * 2.15 * dt;
            const nx = dx / dist;
            const ny = dy / dist;
            // Radial gentle parting + silky clockwise swirl + subtle wake drag from pointer velocity
            p.vx += (nx * 0.72 - ny * 0.85) * force + ptrVelX * f * 0.018;
            p.vy += (ny * 0.72 + nx * 0.85) * force * (w / Math.max(1, h)) + ptrVelY * f * 0.018;
          }
        }

        // Expanding shockwave wavefront coupling
        for (let wi = 0; wi < atelierWaves.length; wi++) {
          const wv = atelierWaves[wi];
          const wRad = (wv.age / 1.15) * (minDim * 0.72) / w;
          const dx = p.x - wv.nx;
          const dy = (p.y - wv.ny) * (h / Math.max(1, w));
          const dist = Math.hypot(dx, dy);
          const band = Math.abs(dist - wRad);
          if (band < 0.038 && dist > 0.002) {
            const kick = (1 - band / 0.038) * (1 - wv.age / 1.15) * 2.4 * dt;
            p.vx += (dx / dist) * kick;
            p.vy += (dy / dist) * kick * (w / Math.max(1, h));
          }
        }

        p.vx *= damp;
        p.vy *= damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const sx = p.x * scaleX;
        const sy = p.y * scaleY;
        const spx = p.px * scaleX;
        const spy = p.py * scaleY;
        const speed = Math.hypot(sx - spx, sy - spy);
        const twinkle = 0.70 + 0.30 * Math.sin(sec * 2.8 + p.phase * 2.1);
        const alpha = Math.min(0.98, (p.isCinnabar ? 0.62 : 0.76) * twinkle + Math.min(0.28, speed * 0.04));

        if (speed > 1.8) {
          // Luminous silky comet streak when particles dance or morph!
          ctx.strokeStyle = `rgba(${p.tone}, ${(alpha * 0.82).toFixed(3)})`;
          ctx.lineWidth = p.size * (minDim / 900) * 1.15;
          ctx.beginPath();
          ctx.moveTo(spx, spy);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${p.tone}, ${alpha.toFixed(3)})`;
        const radPx = p.size * (minDim / 920) * (1 + Math.min(0.55, speed * 0.05));
        ctx.beginPath();
        ctx.arc(sx, sy, radPx, 0, Math.PI * 2);
        ctx.fill();
      }

      // 8. Click burst gold-leaf sparks
      for (let i = atelierSparks.length - 1; i >= 0; i--) {
        const sp = atelierSparks[i];
        sp.life -= dt * sp.decay;
        if (sp.life <= 0) { atelierSparks.splice(i, 1); continue; }
        const ox = sp.x * w, oy = sp.y * h;
        sp.vx *= Math.exp(-dt * 2.4);
        sp.vy = sp.vy * Math.exp(-dt * 2.4) + 0.08 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const nx = sp.x * w, ny = sp.y * h;
        const col = sp.cinnabar ? "244, 102, 62" : "255, 224, 148";
        ctx.strokeStyle = `rgba(${col}, ${(sp.life * 0.85).toFixed(3)})`;
        ctx.lineWidth = sp.size * sp.life * 1.1;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(nx, ny); ctx.stroke();
      }
      ctx.restore();

      // 9. Glowing Traditional Cinnabar Artisan Seal Stamp anchored gracefully beside the calligraphy
      const sealBox = Math.round(minDim * 0.056);
      const sealX = cx + w * 0.255;
      const sealY = cy + h * 0.088 + Math.sin(sec * 1.5) * 3;
      const sealAlpha = 0.76 + 0.14 * Math.sin(sec * 2.1);
      ctx.save();
      ctx.translate(sealX, sealY);
      ctx.shadowColor = "rgba(218, 56, 36, 0.55)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = `rgba(176, 36, 26, ${(sealAlpha * 0.88).toFixed(3)})`;
      ctx.strokeStyle = `rgba(246, 206, 134, ${(sealAlpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-sealBox * 0.5, -sealBox * 0.5, sealBox, sealBox);
      ctx.strokeRect(-sealBox * 0.5, -sealBox * 0.5, sealBox, sealBox);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff1d6";
      ctx.font = `700 ${Math.round(sealBox * 0.42)}px "Noto Serif SC", "Songti SC", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const sealWord = ATELIER_SEALS[atelierMode] || "造物";
      ctx.fillText(sealWord[0], 0, -sealBox * 0.19);
      ctx.fillText(sealWord[1] || "", 0, sealBox * 0.21);
      ctx.restore();
    }

    function sizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(640, Math.round((rect.width || window.innerWidth) * dpr));
      const h = Math.max(400, Math.round((rect.height || window.innerHeight) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }

    function drawCh3(w, h, sec, dt) {
      const cx = w * (0.50 + (smoothX - 0.5) * 0.06);
      const cy = h * (0.43 + (smoothY - 0.5) * 0.05);
      const isFault = isoMode === "fault";
      const isRestoring = isoMode === "restoring";

      // Obsidian-bronze architectural atmosphere
      const bg = ctx.createRadialGradient(cx, cy, h * 0.04, cx, cy, Math.max(w, h) * 0.75);
      bg.addColorStop(0, isFault ? "#291410" : "#221a12");
      bg.addColorStop(0.45, "#110e0b");
      bg.addColorStop(1, "#060505");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural blueprint grid receding toward the vault core
      ctx.save();
      ctx.strokeStyle = "rgba(224, 186, 122, 0.065)";
      ctx.lineWidth = 1;
      const step = Math.max(40, Math.round(w / 24));
      for (let x = (cx % step); x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = (cy % step); y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.restore();

      // Rotating holographic JobObject & VM Snapshot concentric containment rings (p_445 aesthetic)
      const baseR = Math.min(w, h) * 0.24;
      ctx.save();
      ctx.translate(cx, cy);
      for (let ring = 0; ring < 3; ring++) {
        const R = baseR * (0.64 + ring * 0.24);
        ctx.save();
        ctx.rotate(sec * (ring % 2 === 0 ? 0.14 : -0.10) + ring * 1.1);
        ctx.strokeStyle = ring === 2 && isFault
          ? "rgba(232, 82, 54, 0.42)"
          : `rgba(234, 198, 132, ${0.30 - ring * 0.06})`;
        ctx.lineWidth = ring === 0 ? 2.2 : 1.3;
        ctx.setLineDash(ring === 1 ? [14, 10] : ring === 2 ? [4, 12] : []);
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        // Fine calibrated brass vernier ticks around the containment ring
        const ticks = 36;
        for (let k = 0; k < ticks; k++) {
          const a = (k / ticks) * Math.PI * 2;
          const len = k % 6 === 0 ? 11 : 5;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R);
          ctx.lineTo(Math.cos(a) * (R + len), Math.sin(a) * (R + len));
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();

      // 3 Luminous Isolation Sandbox Telemetry Lanes (ENV-01 / ENV-02 / ENV-03)
      const laneLabels = [
        { id: "ENV-01", meta: "JOBOBJECT · PROFILE LOCK · HEALTHY", fault: false },
        { id: "ENV-02", meta: "VM SNAPSHOT #vm-base-01 · HEALTHY", fault: false },
        { id: "ENV-03", meta: isFault ? "03 舱已熔断 · 其余两舱仍运行" :
          isRestoring ? "正在回滚 · 等待探针验收" : "03 舱健康 · 生命周期调度", fault: isFault, restoring: isRestoring }
      ];
      const laneSpacing = Math.min(h * 0.115, 92);
      const laneW = Math.min(w * 0.68, 920);
      const x0 = cx - laneW * 0.5;
      const x1 = cx + laneW * 0.5;

      laneLabels.forEach((lane, i) => {
        const y = cy + (i - 1) * laneSpacing;
        const accent = lane.fault ? "#eb593c" : lane.restoring ? "#f4c370" : "#56c99a";
        const glow = lane.fault ? "rgba(235, 89, 60, 0.22)" :
          lane.restoring ? "rgba(244, 195, 112, 0.20)" : "rgba(86, 201, 154, 0.16)";

        // Glowing rail
        const g = ctx.createLinearGradient(x0, y, x1, y);
        g.addColorStop(0, "transparent");
        g.addColorStop(0.18, glow);
        g.addColorStop(0.82, glow);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(x0, y - 16, laneW, 32);

        ctx.strokeStyle = lane.fault ? "rgba(235, 89, 60, 0.72)" :
          lane.restoring ? "rgba(244, 195, 112, 0.66)" : "rgba(116, 214, 172, 0.44)";
        ctx.lineWidth = lane.fault ? 2.2 : 1.4;
        ctx.beginPath();
        if (lane.fault) {
          // Segmented fault lane terminated cleanly at containment wall
          const wallX = cx + laneW * 0.12;
          ctx.moveTo(x0 + 24, y);
          ctx.lineTo(wallX - 8, y);
          ctx.stroke();
          // Vertical cinnabar isolation shutter bar preventing blast propagation!
          ctx.save();
          ctx.strokeStyle = "#f26344";
          ctx.lineWidth = 4;
          ctx.shadowColor = "#eb4d2c";
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.moveTo(wallX, y - 34);
          ctx.lineTo(wallX, y + 34);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.moveTo(x0 + 24, y);
          ctx.lineTo(x1 - 24, y);
          ctx.stroke();
        }

        // Crisp monospace telemetry readout per lane
        ctx.fillStyle = accent;
        ctx.font = `700 ${Math.round(Math.max(12, w * 0.0095))}px ui-monospace, Consolas, monospace`;
        ctx.textAlign = "left";
        ctx.fillText(lane.id, x0 + 28, y - 10);
        ctx.fillStyle = lane.fault ? "#f9c4b6" : "rgba(235, 224, 202, 0.72)";
        ctx.font = `600 ${Math.round(Math.max(11, w * 0.0082))}px ui-monospace, Consolas, monospace`;
        ctx.textAlign = "right";
        ctx.fillText(lane.meta, x1 - 28, y - 10);
      });

      // Flowing live telemetry pulse particles along the 3 lanes
      for (const p of packets) {
        const blocked = p.lane === 2 && isFault;
        p.u = (p.u + dt * p.speed * (blocked ? 0.45 : 1)) % 1;
        const maxU = blocked ? 0.61 : 0.96;
        const u = 0.04 + (p.u * maxU);
        const px = x0 + u * laneW;
        const py = cy + (p.lane - 1) * laneSpacing + (blocked ? Math.sin(sec * 24 + p.u * 12) * 3 : 0);
        ctx.beginPath();
        ctx.fillStyle = blocked ? "#ff7759" : "#7ee6ba";
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Expanding golden VM Snapshot restore wave when returning to healthy state!
      if (restorePulse > 0) {
        restorePulse = Math.max(0, restorePulse - dt * 0.85);
        const u = 1 - restorePulse;
        const rWave = baseR * (0.25 + u * 2.1);
        ctx.save();
        ctx.strokeStyle = `rgba(246, 204, 118, ${restorePulse * 0.85})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy + laneSpacing, rWave, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawCh4(w, h, sec) {
      const cx = w * (0.50 + (smoothX - 0.5) * 0.08);
      const horizonY = h * (0.54 + (smoothY - 0.5) * 0.05);

      // Deep Tianwen obsidian-indigo twilight sky fading to warm parchment gold at horizon (p_145!)
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#05060a");
      sky.addColorStop(0.45, "#0d0f17");
      sky.addColorStop(0.55, "#231a12");
      sky.addColorStop(0.72, "#0d0a08");
      sky.addColorStop(1, "#050404");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Luminous golden celestial corona rising at the horizon center
      const sun = ctx.createRadialGradient(cx, horizonY, 6, cx, horizonY, Math.min(w, h) * 0.42);
      sun.addColorStop(0, "rgba(255, 240, 204, 0.52)");
      sun.addColorStop(0.28, "rgba(232, 184, 102, 0.20)");
      sun.addColorStop(0.65, "rgba(186, 118, 52, 0.06)");
      sun.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      // Twinkling golden & ivory stardust field with subtle parallax (p_162!)
      for (const s of stars) {
        const px = ((s.x + (smoothX - 0.5) * 0.06 * s.z + 1) % 1) * w;
        const py = s.y * h + (smoothY - 0.5) * 18 * s.z;
        const alpha = (0.32 + 0.55 * (0.5 + 0.5 * Math.sin(sec * 1.9 + s.phase))) * s.z;
        ctx.fillStyle = s.warm
          ? `rgba(248, 224, 174, ${alpha.toFixed(3)})`
          : `rgba(182, 214, 242, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r * (0.7 + 0.4 * s.z), 0, Math.PI * 2);
        ctx.fill();
      }

      // Perspective golden code-horizon lattice plane (Tianwen p_145 inspired!)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, w, h - horizonY);
      ctx.clip();
      ctx.strokeStyle = "rgba(232, 190, 118, 0.20)";
      ctx.lineWidth = 1.1;
      const cols = 18;
      for (let i = -cols; i <= cols; i++) {
        const bx = cx + i * (w * 0.14);
        ctx.beginPath();
        ctx.moveTo(cx + i * 8, horizonY);
        ctx.lineTo(bx, h);
        ctx.stroke();
      }
      const scroll = (sec * 0.28) % 1;
      for (let row = 0; row < 12; row++) {
        const f = ((row + scroll) / 12);
        const y = horizonY + Math.pow(f, 2.25) * (h - horizonY);
        ctx.strokeStyle = `rgba(232, 190, 118, ${(0.06 + f * 0.26).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      // Glowing 3-node constellation arc above horizon linking the 3 notebook milestones,
      // dynamically focusing the exact card drawn in Chapter 4!
      const nodes = [
        { x: cx - w * 0.22, y: horizonY - h * 0.14, label: "01 · PYGAME 失焦暂停" },
        { x: cx, y: horizonY - h * 0.23, label: "02 · AI 多角色工作流" },
        { x: cx + w * 0.22, y: horizonY - h * 0.14, label: "03 · DEEPSEEK 本地边界" }
      ];
      ctx.save();
      ctx.strokeStyle = "rgba(238, 194, 118, 0.36)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(nodes[0].x, nodes[0].y);
      ctx.quadraticCurveTo(cx, horizonY - h * 0.30, nodes[2].x, nodes[2].y);
      ctx.stroke();
      ctx.setLineDash([]);
      nodes.forEach((n, idx) => {
        const isFocus = idx === focusedCardIdx;
        const bob = Math.sin(sec * 1.8 + idx * 1.9) * (isFocus ? 4 : 5);
        const ny = n.y + bob;
        if (isFocus) {
          // Vertical golden-vermilion focus beam down toward the highlighted bottom card
          const beam = ctx.createLinearGradient(n.x, ny, n.x, horizonY + h * 0.22);
          beam.addColorStop(0, "rgba(255, 214, 134, 0.32)");
          beam.addColorStop(0.55, "rgba(222, 86, 44, 0.14)");
          beam.addColorStop(1, "rgba(222, 86, 44, 0)");
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(n.x - 10, ny);
          ctx.lineTo(n.x + 10, ny);
          ctx.lineTo(n.x + 68, horizonY + h * 0.22);
          ctx.lineTo(n.x - 68, horizonY + h * 0.22);
          ctx.closePath();
          ctx.fill();
        }
        const haloR = isFocus ? 44 + Math.sin(sec * 3.1) * 5 : 22;
        const halo = ctx.createRadialGradient(n.x, ny, 2, n.x, ny, haloR);
        if (isFocus) {
          halo.addColorStop(0, "rgba(255, 240, 196, 1)");
          halo.addColorStop(0.32, "rgba(248, 186, 92, 0.72)");
          halo.addColorStop(0.65, "rgba(222, 78, 38, 0.34)");
          halo.addColorStop(1, "rgba(222, 78, 38, 0)");
        } else {
          halo.addColorStop(0, "rgba(245, 212, 152, 0.54)");
          halo.addColorStop(0.5, "rgba(218, 86, 48, 0.18)");
          halo.addColorStop(1, "rgba(218, 86, 48, 0)");
        }
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(n.x, ny, haloR, 0, Math.PI * 2); ctx.fill();
        if (isFocus) {
          ctx.save();
          ctx.translate(n.x, ny);
          ctx.rotate(sec * 0.55);
          ctx.strokeStyle = "rgba(255, 224, 146, 0.85)";
          ctx.lineWidth = 1.6;
          ctx.setLineDash([7, 5]);
          ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        ctx.fillStyle = isFocus ? "#fffaf0" : "rgba(255, 240, 212, 0.72)";
        ctx.beginPath(); ctx.arc(n.x, ny, isFocus ? 6.5 : 3.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = isFocus ? "#ffe7b3" : "rgba(232, 216, 186, 0.56)";
        const fSize = Math.round(Math.max(12, w * (isFocus ? 0.0112 : 0.0088)));
        ctx.font = `${isFocus ? 700 : 600} ${fSize}px ui-monospace, Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.fillText(n.label, n.x, ny - (isFocus ? 28 : 16));
        if (isFocus) {
          ctx.fillStyle = "#ff9768";
          ctx.font = `700 ${Math.round(Math.max(11, w * 0.0082))}px ui-monospace, Consolas, monospace`;
          ctx.fillText("● 当前抽出焦点", n.x, ny + 36);
        }
      });
      ctx.restore();
    }

    // A single transient rosette uses the same clock as the deep canvas.
    // Starting a new action retires the previous bloom immediately.
    let flowerAge = 0, flowerX = .5, flowerY = .425;
    function bloomAt(nx, ny) {
      flowerAge = 0;
      flowerX = nx;
      flowerY = ny;
    }
    function drawRosette(w,h,dt) {
      flowerAge += dt;
      if (flowerAge >= 1.75) return;
      const r = Math.min(w,h) * .31;
      ctx.save();
      ctx.translate(w*flowerX,h*flowerY);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = activeChapter === 3 ? "#7de4c0" : "#ffc76d";
      ctx.fillStyle = "#ffe1a1";
      const ringCount = stage.dataset.perfTier === "low" ? 1 : 2;
      for (let ring=0; ring<ringCount; ring++) {
        const t = Math.max(0, Math.min(1,(flowerAge-ring*.19)/1.55));
        if (t <= 0 || t >= 1) continue;
        const radius = r*(.12+(1-(1-t)**3)*(.83+ring*.28));
        const fade = Math.sin(Math.PI*t)**1.4;
        const n = activeChapter === 3 ? 12 : 18;
        ctx.save();
        ctx.rotate((ring? -1 : 1)*(.18+t*.58));
        ctx.lineWidth = Math.max(1,r*.003);
        ctx.beginPath();
        for (let i=0; i<n; i++) {
          ctx.rotate(2*Math.PI/n);
          const tip = radius*(i%2 ? .91 : 1);
          ctx.moveTo(0,-radius*.52);
          ctx.bezierCurveTo(-radius*.18,-radius*.75,-radius*.05,-tip,0,-tip);
          ctx.bezierCurveTo(radius*.05,-tip,radius*.18,-radius*.75,0,-radius*.52);
          ctx.moveTo(0,-tip*1.05);
          ctx.lineTo(0,-tip*(1.06+.09*t));
        }
        ctx.globalAlpha = fade*(ring ? .46 : .62);
        ctx.stroke();
        ctx.globalAlpha = fade*.045;
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    let lastFrame = 0;
    function tick(now) {
      if (!activeChapter) return;
      rafId = requestAnimationFrame(tick);
      if (!t0) t0 = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - (lastFrame || now)) * 0.001));
      lastFrame = now;
      prevSmoothX = smoothX;
      prevSmoothY = smoothY;
      const pBlend = 1 - Math.exp(-dt * 8.5);
      smoothX += (ptrX - smoothX) * pBlend;
      smoothY += (ptrY - smoothY) * pBlend;
      sizeCanvas();
      const sec = (now - t0) * 0.001;
      if (activeChapter === 1) drawCh1(canvas.width, canvas.height, sec, dt);
      else if (activeChapter === 3) drawCh3(canvas.width, canvas.height, sec, dt);
      else if (activeChapter === 4) drawCh4(canvas.width, canvas.height, sec);
      drawRosette(canvas.width,canvas.height,dt);
    }

    return {
      start(chIdx, mode = "healthy", cardIdx = 0, customWord = "") {
        activeChapter = chIdx;
        flowerAge = 2;
        isoMode = mode;
        focusedCardIdx = Math.max(0, Math.min(2, Number(cardIdx) || 0));
        if (chIdx === 1) {
          atelierInitialized = false;
          atelierWaves.length = 0;
          atelierSparks.length = 0;
          applyAtelierWordTargets(0, false, customWord || "工匠");
          // Gentle visual welcome ring without kicking condensing particles back outward
          atelierWaves.push({ nx: 0.5, ny: 0.425, age: 0.12 });
        }
        canvas.hidden = false;
        t0 = 0;
        lastFrame = 0;
        ptrActive = false;
        window.addEventListener("pointermove", onMove, { passive: true });
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      },
      openRosette() {
        bloomAt(.5,activeChapter === 4 ? .54 : .425);
      },
      setMode(mode, pulseRestore = false) {
        isoMode = mode;
        if (pulseRestore) {
          restorePulse = 1;
          bloomAt(.5,.43);
        }
      },
      setFocusedCard(cardIdx) {
        if (activeChapter === 4 && focusedCardIdx !== cardIdx) bloomAt(.5,.54);
        focusedCardIdx = Math.max(0, Math.min(2, Number(cardIdx) || 0));
      },
      setAtelierMode(modeIdx, customWord = "") {
        bloomAt(.5,.425);
        applyAtelierWordTargets(modeIdx, true, customWord);
        spawnAtelierPulse(0.5, 0.425);
        return atelierMode;
      },
      triggerAtelierPulse(nx = 0.5, ny = 0.425) {
        bloomAt(nx,ny);
        spawnAtelierPulse(nx, ny);
      },
      getAtelierMode() {
        return atelierMode;
      },
      stop() {
        activeChapter = 0;
        cancelAnimationFrame(rafId);
        rafId = 0;
        canvas.hidden = true;
        window.removeEventListener("pointermove", onMove);
      }
    };
  }
  const deepWorld = createDeepWorldRenderer(worldCanvas);

  const CH4_NOTEBOOK_ITEMS = [
    {
      idx: 0,
      code: "01 · PYGAME",
      title: "星球大战入门练习",
      question: "「窗口失焦时，游戏为什么还在跑？」补齐暂停状态机、非阻塞受击恢复与 30 项本地回归测试。",
      cta: "打开星球大战项目页 →",
      href: "projects/star-wars-mini.html"
    },
    {
      idx: 1,
      code: "02 · WORKFLOW",
      title: "AI 工具工作流笔记",
      question: "「任务断掉后，怎样沿检查点续跑？」记录连续对话、异步任务与多角色边界。",
      cta: "阅读 AI 工作流笔记 →",
      href: "projects/grokbot-workflow-notes.html"
    },
    {
      idx: 2,
      code: "03 · DEPLOY",
      title: "雨酱 · DeepSeek 部署记录",
      question: "「哪些留本机，哪些抽成 MIT 组件？」清晰划定密钥与公仓边界，附两项公开组件。",
      cta: "阅读雨酱 DeepSeek 记录 →",
      href: "projects/yujiang-deepseek.html"
    }
  ];

  function buildIsoEvidence(lifecycle) {
    if (lifecycle === "restoring") {
      const pending = {
        tag: "03 · SNAPSHOT VERIFY · #vm-base-01",
        title: "03 舱正在回滚 · 等待健康检查",
        summary: "正在丢弃故障实例的写入层并恢复基线快照。完成检查后会显示新进程号和恢复回执。",
        rows: [
          ["03 舱恢复状态", "#vm-base-01", "RESTORING"],
          ["03 舱健康探针", "等待检查结果", "PENDING"]
        ]
      };
      return { diff: pending, receipts: buildIsoEvidence("fault").receipts, verify: pending };
    }
    const state = (lifecycle === "fault" || lifecycle === "rolled_back") ? lifecycle : "baseline";
    if (state === "baseline") {
      return {
        diff: {
          tag: "01 · STATE DIFF · ENV-03 · BASELINE",
          title: "故障前后状态对照（当前：03 舱初始健康 · 尚未触发熔断）",
          summary: "当前处于初始健康基线：env-03 尚未触发熔断，也未执行快照回滚。点击上方「触发 03 舱隔离熔断」可查看隔离收口，再执行回滚即可核对恢复后的新进程号。",
          rows: [
            ["JobObject 进程树", "active (pid 4812)", "BASELINE · 初始健康运行"],
            ["Profile 独占锁", "held (env-03)", "INTACT · 正常独占持有"],
            ["熔断器状态", "CLOSED (healthy)", "STANDBY · 尚未触发熔断"],
            ["跨舱影响半径", "0 pods", "3/3 健康基线"]
          ]
        },
        receipts: {
          tag: "02 · HEALTH RECEIPTS · ENV-01 & ENV-02",
          title: "未受影响两舱回执（当前：初始健康基线）",
          summary: "初始基线下，env-01、env-02 与 env-03 各自持有独立 Profile 锁、只读基线层与出口隔离规则；触发 03 舱熔断后，可在此核对另外两舱持续健康回执。",
          rows: [
            ["env-01 · 进程/锁回执", "job_handle = OK · profile_lock = INTACT", "http 200 · p95 14ms · err 0.00%"],
            ["env-02 · 快照/出口回执", "base_layer = #vm-base-01 (RO)", "http 200 · p95 16ms · egress isolated"],
            ["跨舱串写检测", "shared_fd = 0 · shared_cookie = 0", "PASS · 隔离边界就绪"],
            ["追踪号", "trace_id = iso-03", "fleet_health = 3/3 BASELINE"]
          ]
        },
        verify: {
          tag: "03 · SNAPSHOT VERIFY · #vm-base-01",
          title: "基线快照回滚检查（尚未执行回滚）",
          summary: "03 舱当前为初始健康态，尚未发生故障或执行回滚，因此暂无恢复回执。先点击上方「触发 03 舱隔离熔断」，再点击「回滚 #vm-base-01 基线快照」，此处才会出示恢复回执与新进程号。",
          rows: [
            ["基线镜像摘要", "#vm-base-01 (read-only)", "sha256:9f4c…b81a · STANDBY"],
            ["临时脏写叠层", "clean · 初始基线运行态", "NO FAULT YET"],
            ["AES-GCM 凭据边界", "per-pod key · no cross-read", "SEALED · BASELINE"],
            ["回滚恢复回执", "尚未执行回滚（暂未生成新 PID）", "STANDBY"]
          ]
        }
      };
    }
    const isFault = state === "fault";
    return {
      diff: {
        tag: isFault ? "01 · STATE DIFF · ENV-03 · FAULT" : "01 · STATE DIFF · ENV-03 · ROLLED BACK",
        title: isFault ? "故障前后状态对照（当前：03 舱已熔断隔离）" : "故障前后状态对照（当前：03 舱已回滚健康）",
        summary: isFault
          ? "env-03 触发异常句柄后，Win32 JobObject 在 18ms 内收口整棵进程树并释放独占 Profile 锁，熔断器切入 OPEN，阻断跨舱外溢。"
          : "03 舱已完成故障隔离并从 #vm-base-01 基线快照回滚：旧异常进程树已彻底收口，新进程（pid 5021）在干净隔离腔内重新拉起并通过检查。",
        rows: [
          ["JobObject 进程树", "active (pid 4812)", isFault ? "TERMINATED · 0 orphan proc" : "restored · clean pid 5021"],
          ["Profile 独占锁", "held (env-03)", isFault ? "RELEASED · sealed" : "re-acquired (isolated)"],
          ["熔断器状态", "CLOSED (healthy)", isFault ? "OPEN · ISOLATED (18ms)" : "CLOSED · VERIFIED"],
          ["跨舱影响半径", "0 pods", "0 pods (ENV-01 / ENV-02 untouched)"]
        ]
      },
      receipts: {
        tag: "02 · HEALTH RECEIPTS · ENV-01 & ENV-02",
        title: isFault ? "未受影响两舱回执（03 舱熔断期间持续健康）" : "未受影响两舱回执（熔断与回滚全程 0 波及）",
        summary: isFault
          ? "03 舱熔断期间，env-01 与 env-02 各自持有独立 Profile 锁、只读基线层与出口规则，连续 3 轮心跳探针零报错、延迟无抖动。"
          : "从 03 舱熔断到快照回滚全程，env-01 与 env-02 保持独立进程边界、独立只读基线层与出口隔离策略，持续返回健康回执。",
        rows: [
          ["env-01 · 进程/锁回执", "job_handle = OK · profile_lock = INTACT", "http 200 · p95 14ms · err 0.00%"],
          ["env-02 · 快照/出口回执", "base_layer = #vm-base-01 (RO)", "http 200 · p95 16ms · egress isolated"],
          ["跨舱串写检测", "shared_fd = 0 · shared_cookie = 0", "PASS · blast_radius = 0/2"],
          ["追踪号", "trace_id = iso-03", isFault ? "isolation_gate = ENGAGED" : "fleet_health = 3/3 RECOVERED"]
        ]
      },
      verify: {
        tag: "03 · SNAPSHOT VERIFY · #vm-base-01",
        title: isFault ? "基线快照回滚检查（等待执行回滚）" : "基线快照回滚后的检查结果（已通过验收）",
        summary: isFault
          ? "当前 03 舱处于熔断隔离态，脏写叠层已标记待丢弃；点击上方「回滚 #vm-base-01 基线快照」即可执行一键复原并验证校验和。"
          : "03 舱已从只读基线 #vm-base-01 恢复：临时脏写叠层清空、AES-GCM 凭据腔重封，且连续 3 次健康检查全部通过。",
        rows: [
          ["基线镜像摘要", "#vm-base-01 (read-only)", "sha256:9f4c…b81a · MATCH"],
          ["临时脏写叠层", isFault ? "quarantined (pending purge)" : "purged · 0 residual files", isFault ? "awaiting rollback" : "CLEAN"],
          ["AES-GCM 凭据边界", "per-pod key · no cross-read", isFault ? "SEALED · QUARANTINED" : "RE-SEALED · PASS"],
          ["恢复后探针验收", isFault ? "03 舱已隔离（等待回滚）" : "3/3 probes OK · ready in 420ms", isFault ? "ISOLATED" : "READY"]
        ]
      }
    };
  }

  function renderIsoDrawer(evidenceKey, moveFocus = false) {
    if (!isoDrawer) return;
    const cardsEl = stage.querySelector("#archive-deep-cards");
    const previousTrigger = cardsEl?.querySelector('[data-iso-evidence][aria-expanded="true"]');
    const hadFocus = isoDrawer.contains(document.activeElement);
    if (!evidenceKey) {
      activeIsoEvidence = null;
      isoDrawer.hidden = true;
      isoDrawer.innerHTML = "";
      cardsEl?.querySelectorAll("[data-iso-evidence]").forEach(btn => {
        btn.classList.remove("is-focused-card");
        btn.setAttribute("aria-expanded", "false");
        const badge = btn.querySelector(".deep-card-badge");
        if (badge) badge.textContent = "点击展开";
      });
      if (moveFocus || hadFocus) previousTrigger?.focus({ preventScroll: true });
      return;
    }
    const resolvedState = isoLifecycleState;
    const all = buildIsoEvidence(resolvedState);
    const item = all[evidenceKey];
    if (!item) return;
    activeIsoEvidence = evidenceKey;
    isoDrawer.hidden = false;
    isoDrawer.dataset.state = resolvedState;
    const statusTone = afterVal => {
      if (resolvedState === "fault" && /TERMINATED|RELEASED|OPEN|ISOLATED|QUARANTINED|awaiting|ENGAGED/i.test(afterVal)) return " is-fault";
      if ((resolvedState === "baseline" || resolvedState === "restoring") && /STANDBY|PENDING|RESTORING|NO FAULT/i.test(afterVal)) return " is-standby";
      return "";
    };
    isoDrawer.innerHTML = `
      <div class="iso-drawer-head">
        <div>
          <span class="iso-drawer-tag">${escapeHtml(item.tag)}</span>
          <h3 id="archive-iso-drawer-title">${escapeHtml(item.title)}</h3>
        </div>
        <button type="button" class="iso-drawer-close" data-iso-drawer-close aria-label="收起证据详情">收起 ×</button>
      </div>
      <p class="iso-drawer-summary">${escapeHtml(item.summary)}</p>
      <div class="iso-drawer-grid">
        ${item.rows.map(([k, beforeVal, afterVal]) => `
          <div class="iso-drawer-row">
            <span class="iso-drawer-key">${escapeHtml(k)}</span>
            <code class="iso-drawer-val">${escapeHtml(beforeVal)}</code>
            <code class="iso-drawer-status${statusTone(afterVal)}">${escapeHtml(afterVal)}</code>
          </div>`).join("")}
      </div>`;
    cardsEl?.querySelectorAll("[data-iso-evidence]").forEach(btn => {
      const on = btn.getAttribute("data-iso-evidence") === evidenceKey;
      btn.classList.toggle("is-focused-card", on);
      btn.setAttribute("aria-expanded", String(on));
      const badge = btn.querySelector(".deep-card-badge");
      if (badge) badge.textContent = on ? "已展开" : "点击展开";
    });
    if (moveFocus || hadFocus) isoDrawer.querySelector("[data-iso-drawer-close]")?.focus({ preventScroll: true });
  }

  function syncCh4DeepFocus(idx, syncBook = false) {
    const safeIdx = Math.max(0, Math.min(CH4_NOTEBOOK_ITEMS.length - 1, Number(idx) || 0));
    activeCh4CardIdx = safeIdx;
    const active = CH4_NOTEBOOK_ITEMS[safeIdx];
    const descEl = stage.querySelector("#archive-deep-desc");
    const linkEl = stage.querySelector("#archive-deep-link");
    const cardsEl = stage.querySelector("#archive-deep-cards");
    if (descEl) descEl.textContent = `当前聚焦第 ${safeIdx + 1} 张手账卡「${active.title}」：${active.question}`;
    if (linkEl) {
      linkEl.href = active.href;
      linkEl.removeAttribute("target");
      linkEl.textContent = active.cta;
    }
    cardsEl?.querySelectorAll("[data-ch4-card]").forEach(card => {
      const on = Number(card.getAttribute("data-ch4-card")) === safeIdx;
      card.classList.toggle("is-focused-card", on);
      const badge = card.querySelector(".deep-card-badge");
      if (badge) badge.hidden = !on;
    });
    deepWorld.setFocusedCard(safeIdx);
    if (syncBook && engine) {
      engine.selectNotebookCard?.(safeIdx, true);
      syncLeftCinnabarRow(4, safeIdx);
      syncBookHistoryState(true);
    }
  }

  function syncDeepIsoBtn(state) {
    if (!deepIsoToggle) return;
    const mode = state?.mode || "healthy";
    deepIsoToggle.dataset.mode = mode;
    deepIsoToggle.setAttribute("aria-disabled", String(Boolean(state?.isAutoRestoring)));
    deepIsoToggle.textContent = state?.isAutoRestoring ? "正在回滚 #vm-base-01…" :
      mode === "fault" || mode === "restoring" ? "回滚 #vm-base-01 基线快照" : "触发 03 舱隔离熔断";
  }

  function syncAtelierModeUI(modeIdx) {
    const safe = ((Number(modeIdx) || 0) % 3 + 3) % 3;
    atelierModeBtns.forEach(btn => {
      const on = Number(btn.dataset.atelierMode) === safe;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  function populateDeepExhibit(chIdx) {
    const titleEl = stage.querySelector("#archive-deep-title");
    const metaEl = stage.querySelector("#archive-deep-meta");
    const descEl = stage.querySelector("#archive-deep-desc");
    const linkEl = stage.querySelector("#archive-deep-link");
    const exhibitEl = stage.querySelector("#archive-deep-exhibit");
    const cardsEl = stage.querySelector("#archive-deep-cards");
    const replayCtrl = stage.querySelector("#archive-replay-controls");
    const traceCanvasEl = stage.querySelector("[data-archive-trace-canvas]");
    deep.dataset.deepChapter = String(chIdx);
    if (worldCanvas) worldCanvas.tabIndex = chIdx === 1 ? 0 : -1;
    renderIsoDrawer(null);
    if (atelierBar) atelierBar.hidden = chIdx !== 1;
    if (chIdx === 1) {
      if (traceCanvasEl) traceCanvasEl.hidden = true;
      if (exhibitEl) exhibitEl.hidden = false;
      if (replayCtrl) replayCtrl.hidden = true;
      if (deepIsoToggle) deepIsoToggle.hidden = true;
      const customWord = engine?.getCustomPressText?.() || "工匠";
      if (atelierModeBtns[0]) atelierModeBtns[0].textContent = `${customWord} · 初心`;
      syncAtelierModeUI(0);
      if (titleEl) titleEl.textContent = `${customWord} · 造物星穹工坊`;
      if (metaEl) metaEl.innerHTML = '穿过步步锦双扇「工匠」立字 · <code>1,800 KINETIC GOLD-LEAF PARTICLES</code>';
      if (descEl) descEl.textContent = "移动指针在流金活字间拨起引力漩涡，点击星穹任意位置绽放三层金箔朱砂涟漪，或切换「工匠 / 格物 / 造境」观看实时粒子重写。";
      if (linkEl) { linkEl.href = "projects/jjh-builds-platform.html"; linkEl.removeAttribute("target"); linkEl.textContent = "直达主项目 · JJH Builds 平台案例 →"; }
      if (cardsEl) {
        cardsEl.innerHTML = `
          <a class="deep-exhibit-card is-focused-card" href="projects/jjh-builds-platform.html">
            <span class="deep-card-head"><span>01 · FLAGSHIP</span><em class="deep-card-badge">主项目</em></span>
            <h3>JJH Builds 平台</h3>
            <p>同一 trace_id 串起模型路由 429 短冷却自动换路、独立审批检查点与 official 用量入账。</p>
          </a>
          <a class="deep-exhibit-card" href="projects/isolation-architecture.html">
            <span class="deep-card-head"><span>02 · SYSTEMS</span><em class="deep-card-badge">Rust 12-Crate</em></span>
            <h3>多环境隔离与快照原型</h3>
            <p>Win32 JobObject、独占锁与 VM 只读基线快照，单舱熔断时其余实例零波及。</p>
          </a>
          <button type="button" class="deep-exhibit-card" data-atelier-browse-works>
            <span class="deep-card-head"><span>03 · ALL WORKS</span><em class="deep-card-badge">4 组实证</em></span>
            <h3>浏览完整作品与源码证据</h3>
            <p>收起三维典藏书，直接进入 Deal Hunter 边缘产品、工具与学习笔记全部页面。</p>
          </button>`;
      }
      deepWorld.start(1, "healthy", 0, customWord);
    } else if (chIdx === 2) {
      deepWorld.stop();
      if (traceCanvasEl) traceCanvasEl.hidden = false;
      if (exhibitEl) exhibitEl.hidden = true;
      if (replayCtrl) replayCtrl.hidden = false;
      if (deepIsoToggle) deepIsoToggle.hidden = true;
      if (titleEl) titleEl.textContent = "JJH Builds · 429 限流换路";
      if (metaEl) metaEl.innerHTML = 'JJH Builds 路由回放 · <code>429 → 200</code>';
      if (descEl) descEl.textContent = "第 3 步通道 A 返回 429 触发短冷却；第 4 步记录换路至备用通道 B（结果尚未返回）；第 5 步通道 B 返回 200，第 6 步按 official 用量入账。";
      if (linkEl) { linkEl.href = "https://jjh-python667.github.io/jjh-builds-platform-public/?scenario=fallback&step=3"; linkEl.target = "_blank"; linkEl.textContent = "打开完整 429 公开回放 ↗"; }
    } else if (chIdx === 3) {
      if (traceCanvasEl) traceCanvasEl.hidden = true;
      if (exhibitEl) exhibitEl.hidden = false;
      if (replayCtrl) replayCtrl.hidden = true;
      const curState = engine?.getIsolationState?.();
      const curMode = curState?.mode || "healthy";
      if (deepIsoToggle) { deepIsoToggle.hidden = false; syncDeepIsoBtn(curState); }
      if (titleEl) titleEl.textContent = "隔离架构 · 三层沙盘实时展厅";
      if (metaEl) metaEl.innerHTML = '多环境三层隔离 · <code>trace_id = iso-03</code> · Rust 12-Crate + VM Snapshot';
      if (descEl) descEl.textContent = "穿过 5 层激光半调拱龛，直达多环境隔离实时沙盘：点击右侧按钮触发 03 舱熔断与回滚，点击下方三份材料展开核对证据。";
      if (linkEl) { linkEl.href = "projects/isolation-architecture.html"; linkEl.removeAttribute("target"); linkEl.textContent = "打开隔离架构专题页 →"; }
      if (cardsEl) {
        cardsEl.innerHTML = `
          <button type="button" class="deep-exhibit-card deep-evidence-trigger" data-iso-evidence="diff" aria-controls="archive-iso-drawer" aria-expanded="false">
            <span class="deep-card-head"><span>01 · STATE DIFF</span><em class="deep-card-badge">点击展开</em></span>
            <h3>故障前后状态对照</h3>
            <p>对照 env-03 熔断前后的 JobObject 进程树、Profile 独占锁与熔断器状态。</p>
          </button>
          <button type="button" class="deep-exhibit-card deep-evidence-trigger" data-iso-evidence="receipts" aria-controls="archive-iso-drawer" aria-expanded="false">
            <span class="deep-card-head"><span>02 · HEALTH RECEIPTS</span><em class="deep-card-badge">点击展开</em></span>
            <h3>未受影响两舱回执</h3>
            <p>查验 env-01 与 env-02 的独立心跳、p95 延迟与零串写校验（0 blast radius）。</p>
          </button>
          <button type="button" class="deep-exhibit-card deep-evidence-trigger" data-iso-evidence="verify" aria-controls="archive-iso-drawer" aria-expanded="false">
            <span class="deep-card-head"><span>03 · SNAPSHOT VERIFY</span><em class="deep-card-badge">点击展开</em></span>
            <h3>基线快照回滚检查</h3>
            <p>核对 #vm-base-01 只读层摘要、脏写叠层清空与 AES-GCM 凭据腔重封结果。</p>
          </button>`;
      }
      if (curMode === "fault") renderIsoDrawer("receipts");
      deepWorld.start(3, curMode);
    } else if (chIdx === 4) {
      if (traceCanvasEl) traceCanvasEl.hidden = true;
      if (exhibitEl) exhibitEl.hidden = false;
      if (replayCtrl) replayCtrl.hidden = true;
      if (deepIsoToggle) deepIsoToggle.hidden = true;
      const drawnIdx = Math.max(0, Math.min(2, engine?.getNotebookState?.()?.activeIndex ?? activeCh4CardIdx));
      activeCh4CardIdx = drawnIdx;
      if (titleEl) titleEl.textContent = "练习与笔记 · 星图代码视界";
      if (metaEl) metaEl.innerHTML = '穿越 5 层莲花半调光隧 · <code>SHAPE OF LEARNING</code>';
      if (cardsEl) {
        cardsEl.innerHTML = CH4_NOTEBOOK_ITEMS.map(item => `
          <a class="deep-exhibit-card${item.idx === drawnIdx ? " is-focused-card" : ""}" data-ch4-card="${item.idx}" href="${item.href}">
            <span class="deep-card-head"><span>${item.code}</span><em class="deep-card-badge"${item.idx === drawnIdx ? "" : " hidden"}>当前抽出</em></span>
            <h3>${item.title}</h3>
            <p>${item.question}</p>
          </a>`).join("");
      }
      deepWorld.start(4, "healthy", drawnIdx);
      syncCh4DeepFocus(drawnIdx, false);
    }
  }

  let deepEnteredAt = 0;
  let deepExitAccum = 0;
  let deepExitLastAt = 0;
  let deepExitHintTimer = 0;

  function resetDeepExitScroll() {
    deepExitAccum = 0;
    deepExitLastAt = 0;
    clearTimeout(deepExitHintTimer);
    if (deepExitHint) deepExitHint.textContent = "大幅上滑或按 Esc";
  }

  function enterDeepScene(instant = false) {
    const snap = instant === true;
    if ((!snap && stage.dataset.scene !== "book-open") || ![1, 2, 3, 4].includes(chapter) || (!snap && (isTransitioning || preparingTurn))) return;
    markInteracted();
    populateDeepExhibit(chapter);
    resetDeepExitScroll();
    setScene("passage-in");
    stage.classList.remove("archive-window-hover");
    deep.classList.remove("is-deep-settled", "is-deep-instant");
    if (!snap) {
      deep.classList.add("is-deep-revealing");
      deep.style.setProperty("--deep-reveal", "0");
      deep.hidden = true;
    } else {
      deep.classList.remove("is-deep-revealing");
      deep.classList.add("is-deep-instant", "is-deep-settled");
      deep.style.setProperty("--deep-reveal", "1");
      deep.hidden = false;
    }
    const handlePassageReveal = alpha => {
      if (snap) return;
      const v = Math.max(0, Math.min(1, Number(alpha) || 0));
      if (v > 0.004) {
        if (deep.hidden) deep.hidden = false;
        deep.style.setProperty("--deep-reveal", v.toFixed(4));
      } else {
        deep.style.setProperty("--deep-reveal", "0");
        if (!deep.hidden) deep.hidden = true;
      }
    };
    engine.pushCameraIntoWindow(() => {
      deepEnteredAt = performance.now();
      deep.hidden = false;
      deep.style.setProperty("--deep-reveal", "1");
      deep.classList.remove("is-deep-revealing");
      if (snap) {
        deep.classList.add("is-deep-instant", "is-deep-settled");
      } else {
        // Trigger clean staggered plaque & exhibit card glide-in on next paint frame
        void deep.offsetWidth;
        deep.classList.add("is-deep-settled");
        deepWorld.openRosette();
      }
      setScene("deep");
      syncUI();
      syncBookHistoryState(true);
      deepClose.focus({ preventScroll: true });
    }, snap, handlePassageReveal);
  }

  function exitDeepScene() {
    if (stage.dataset.scene !== "deep" || isTransitioning) return;
    markInteracted();
    resetDeepExitScroll();
    renderIsoDrawer(null);
    deep.classList.remove("is-deep-settled", "is-deep-instant");
    deep.classList.add("is-deep-revealing");
    setScene("passage-out");
    engine.pullCameraOutOfWindow(() => {
      deepWorld.stop();
      deep.hidden = true;
      deep.style.setProperty("--deep-reveal", "0");
      deep.classList.remove("is-deep-revealing", "is-deep-settled", "is-deep-instant");
      setScene("book-open");
      syncUI();
      syncBookHistoryState(true);
      enter.focus({ preventScroll: true });
    });
  }

  function shutStage(focus = false, keepRenderer = false, preserveResume = false) {
    clearTimeout(prepareSlotsFrame);
    cancelAnimationFrame(prepareSlotsFrame);
    prepareSlotsFrame = 0;
    serial++;
    pending = false;
    skipPending = false;
    pendingBookChapter = null;
    pendingBookCard = null;
    pendingBookRoom = false;
    pendingBookIso = null;
    pendingBookDate = null;
    pendingBookMilestone = null;
    if (!preserveResume) {
      isoLifecycleState = "baseline";
      syncBookHistoryState(false);
    }
    resetSkipButton();
    resetDeepExitScroll();
    renderIsoDrawer(null);
    deepWorld.stop();
    introTimeline?.kill();
    introTimeline = null;
    trace?.setPlaying(false);
    cancelRequestedTurn();
    if (keepRenderer && engine) {
      if (engine.getIsolationState?.()?.progress) engine.setIsolationMode?.("baseline", true);
      engine.setRendering(false);
      engine.prepareIntroClosed();
    } else {
      engine?.dispose();
      engine = null;
    }
    const context = root.archiveContext;
    delete root.archiveContext;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    chapter = 0;
    growthExpanded = false;
    olderGrowth.setAttribute("aria-pressed", "false");
    olderGrowth.textContent = "展开更早记录";
    handleSurfaceMatrices({ cover: null, leftPage: null, turnBack: null });
    if (!keepRenderer) {
      for (const slots of [pageSlots, plateSlots]) {
        slots.host.replaceChildren();
        slots.nodes.clear();
      }
    }
    isTransitioning = false;
    deep.hidden = true;
    setScene("closed");
    stage.close();
    stage.hidden = true;
    stage.classList.remove("archive-window-hover");
    if (craftHint) craftHint.hidden = true;
    if (calloutEl) calloutEl.hidden = true;
    setPressOpen(false);
    if (xrayHud) xrayHud.hidden = true;
    if (xrayToggle) xrayToggle.setAttribute("aria-pressed", "false");
    if (loupeEl) loupeEl.hidden = true;
    if (loupeToggle) loupeToggle.setAttribute("aria-pressed", "false");
    if (!keepRenderer && soundToggle) {
      soundToggle.setAttribute("aria-pressed", "false");
      soundToggle.textContent = "声效 · 关";
    }
    delete root.dataset.archiveLoading;
    root.classList.remove("archive-active");
    const floatBtn = document.getElementById("archive-launch-float");
    if (floatBtn) floatBtn.hidden = !permitted();
    if (focus && !launch.hidden) launch.focus({ preventScroll: true });
  }

  function syncEligibility() {
    const eligible = permitted();
    launch.hidden = !eligible;
    const floatBtn = document.getElementById("archive-launch-float");
    if (floatBtn) floatBtn.hidden = !eligible || stage.open || pending;
    if (!eligible && (pending || stage.open || engine || root.archiveContext)) shutStage();
    if (!eligible) delete root.dataset.archiveLoading;
    return eligible;
  }

  function fallBackFromArchive() {
    const state = readBookResumeState(false) || { chapter: pendingBookChapter || chapter };
    available = false;
    shutStage(false, false, Boolean(state.chapter));
    syncEligibility();
    if (state.chapter) document.dispatchEvent(new CustomEvent("jjh:archivefallback", { detail: state }));
  }

  function loadBookMotion() {
    if (window.gsap) return Promise.resolve();
    motionRequest ??= new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = motionLibrary.href;
      script.onload = () => window.gsap ? resolve() : reject(new Error("Missing book animation runtime"));
      script.onerror = () => reject(new Error("Unable to load book animation runtime"));
      document.head.append(script);
    });
    return motionRequest;
  }

  function loadStageStyles() {
    stylesRequest ??= new Promise((resolve, reject) => {
      const sheet = document.createElement("link");
      sheet.rel = "stylesheet";
      sheet.href = stageStyles.href;
      sheet.onload = resolve;
      sheet.onerror = () => reject(new Error("Unable to load archive styles"));
      document.head.append(sheet);
    });
    return stylesRequest;
  }

  async function startTheater(fromIndex = false) {
    if (!syncEligibility() || pending || stage.open) return;
    const token = ++serial;
    pending = true;
    try {
      const styles = loadStageStyles();
      const stageReady = styles.then(() => {
        if (serial !== token || !syncEligibility()) return false;
        setScene("loading");
        if (introActions) introActions.hidden = false;
        skip.hidden = false;
        syncUI();
        stage.hidden = false;
        stage.showModal();
        root.classList.add("archive-active");
        delete root.dataset.archiveLoading;
        return true;
      });
      const poster = engine ? null : new Image();
      if (poster) poster.src = document.querySelector(".platform-preview-video").poster;
      const motion = engine ? null : loadBookMotion();
      const bookReady = engine ? null : import(library.href).then(async module => {
        if (serial !== token) return null;
        const fonts = stageReady.then(shown => {
          if (shown && serial === token) return module.awaitFonts("portfolio");
        });
        const [THREE] = await Promise.all([module.loadThree(), fonts]);
        return { module, THREE };
      });
      const [shown, assets] = await Promise.all([stageReady, bookReady, motion]);
      if (!shown || serial !== token) return;

      if (engine) {
        trace.seek(0);
        engine.setRendering(true);
        if (skipPending || pendingBookChapter !== null) {
          openDirectToChapter(pendingBookChapter || 1, true);
        } else if (fromIndex) openFromIndex();
        else playEntrance();
        return;
      }

      if (!assets) return;
      const { module, THREE } = assets;

      chapters = module.PORTFOLIO_CHAPTERS;
      growth = readGrowth();
      trace ??= createTraceReplay(traceCanvas);
      trace.seek(0);
      const context = root.archiveContext;
      delete root.archiveContext;
      engine = module.createBook(THREE, poster, {
        edition: "portfolio",
        stageShell: stage,
        webglHost: host,
        context: context && !context.isContextLost() ? context : undefined,
        paintMovingInk,
        createMovingInkPainter,
        replayCanvas: traceCanvas,
        setReplayPlaying: trace.setPlaying,
        seekReplay: trace.seek,
        get replayFrame() { return trace.frame; },
        getReplayTime() { return trace.time; },
        milestones: SHADOW_MILESTONES.map(({id, title, date}) => ({
          date, label: ({
            "jjh-builds-book": "JJH Builds", "dealhunter-launch": "Deal Hunter",
            "star-wars-regression": "游戏回归测试", "learning-agent-v040": "学习搭子"
          })[id] || title.slice(0, 7)
        })),
        syncUI,
        goToChapter,
        enterDeepScene,
        onSurfaceMatrices: handleSurfaceMatrices,
        onChapterLanded(chIdx) {
          triggerTurnCrest(chIdx);
        },
        onWindowHover(active) {
          stage.classList.toggle("archive-window-hover", active && stage.dataset.scene === "book-open");
        },
        onLampMoodChange(mood) {
          stage.dataset.lampMood = mood.id;
          if (lampMoodBtn) lampMoodBtn.textContent = "灯影 · " + mood.label;
        },
        onLampHover(active) {
          if (!craftHint) return;
          if (active && stage.dataset.scene === "book-open") {
            craftHint.textContent = "点击台灯或按 L 切换三档光影";
            craftHint.hidden = false;
          } else if (craftHint.textContent === "点击台灯或按 L 切换三档光影") {
            craftHint.hidden = true;
          }
        },
        onPullTabHover(active) {
          if (!craftHint) return;
          if (active && stage.dataset.scene === "book-open") {
            craftHint.textContent = "点击推拉纸签，实时推进 429 换路光珠";
            craftHint.hidden = false;
          } else if (craftHint.textContent === "点击推拉纸签，实时推进 429 换路光珠") {
            craftHint.hidden = true;
          }
        },
        onPull429Change(info) {
          const labels = ["429 限流（通道 A）", "短冷却分流闸门", "切至通道 B · 200", "official 回执完成"];
          showCraftToast("429 机械推拉：" + (labels[info.step] || "") + " · t = " + info.time + "s");
        },
        onChamberHover(active) {
          if (!craftHint) return;
          if (active && stage.dataset.scene === "book-open") {
            craftHint.textContent = "点击三层纸雕隔离舱触发单舱熔断与快照回滚";
            craftHint.hidden = false;
          } else if (craftHint.textContent === "点击三层纸雕隔离舱触发单舱熔断与快照回滚") {
            craftHint.hidden = true;
          }
        },
        onIsolationChange(state) {
          isoLifecycleState = state.lifecycle;
          if (chapter !== 3) return;
          syncUI();
          syncLeftCinnabarRow(3, state.mode === "fault" ? 2 : state.mode === "restoring" ? 1 : 0);
          syncBookHistoryState(true);
          if (stage.dataset.scene === "deep") {
            syncDeepIsoBtn(state);
            deepWorld.setMode(state.mode, state.mode === "restoring");
            if (activeIsoEvidence) renderIsoDrawer(activeIsoEvidence);
            else if (state.mode === "fault") renderIsoDrawer("receipts");
          }
          if (state.mode === "fault") {
            showCraftToast("trace_id = iso-03 · env-03 隔离熔断（其余 2 舱 0 波及）", 3200);
          } else if (state.mode === "restoring") {
            showCraftToast("正在回滚 #vm-base-01，等待 03 舱健康检查");
          } else if (isoLifecycleState === "rolled_back") {
            showCraftToast("L2 快照回滚 #vm-base-01 · env-03 已恢复健康态（clean pid 5021）", 2800);
          }
        },
        onNotebookCardChange(st) {
          if (typeof st?.activeIndex === "number") {
            activeCh4CardIdx = st.activeIndex;
            syncLeftCinnabarRow(4, st.activeIndex);
            syncBookHistoryState(true);
          }
          if (st?.activeTitle) showCraftToast("手账抽卡 · " + st.activeTitle, 2200);
        },
        onSundialChange(st) {
          if (typeof st?.activeIndex === "number") syncShadowMilestone(st.activeIndex);
        },
        onTimelineStepChange(st) {
          if (typeof st?.activeIndex === "number") syncShadowMilestone(st.activeIndex);
          if (st?.date) showCraftToast("塔影所指 · " + st.date + " · " + (SHADOW_MILESTONES[st.activeIndex]?.title || st.label), 2400);
        },
        onSealStamp(st) {
          if (st?.phase === "descending") showCraftToast("朱砂篆刻落印 · 「工匠造物」", 2000);
        },
        onBookmarkToggle(chIdx) {
          const idx = Math.max(1, Math.min(5, Number(chIdx) || chapter || 1));
          const title = chapters?.[idx]?.title || `第 ${idx} 章`;
          if (bookmarkedChapter === idx) {
            showCraftToast(`真丝织锦书签 · 当前已标记「0${idx} ${title}」`, 2400);
          } else {
            bookmarkedChapter = idx;
            try { localStorage.setItem("jjh-book-bookmark", String(idx)); } catch {}
            syncBookmarkRail();
            showCraftToast(`已夹入真丝书签 · 「0${idx} ${title}」`, 2600);
          }
        },
        onSoundChange(enabled) {
          if (soundToggle) {
            soundToggle.setAttribute("aria-pressed", String(enabled));
            soundToggle.textContent = enabled ? "声效 · 开" : "声效 · 关";
          }
          showCraftToast(enabled ? "0KB 物理拟音已开启（纸声 / 开关 / 印章）" : "物理拟音已静音", 2000);
        },
        onLoupeChange(active) {
          if (loupeToggle) loupeToggle.setAttribute("aria-pressed", String(active));
          if (loupeEl) loupeEl.hidden = !active;
          if (active) showCraftToast("黄铜光学放大镜 2.5× · 移动鼠标检视纸纹与榫卯（按 Z 关闭）", 2600);
        },
        onLoupeFrame: drawLoupeFrame,
        onXrayChange(active) {
          if (xrayToggle) xrayToggle.setAttribute("aria-pressed", String(active));
          if (xrayHud) xrayHud.hidden = !active;
          if (xrayScanline) {
            xrayScanline.classList.remove("is-sweeping");
            void xrayScanline.offsetWidth;
            xrayScanline.classList.add("is-sweeping");
          }
        },
        onTelemetry(t) {
          lastTelemetry = t;
          if (!xrayHud || xrayHud.hidden) return;
          if (xrayFps) xrayFps.textContent = t.fps + " fps / " + t.frameMs + " ms";
          if (xrayCalls) xrayCalls.textContent = String(t.calls);
          if (xrayTris) xrayTris.textContent = (t.primitives || t.triangles).toLocaleString("en-US") + (t.lines > 0 ? " (wire)" : "");
          if (xrayBuf) xrayBuf.textContent = t.bufferW + "×" + t.bufferH + " @ " + t.dpr + "×";
          if (xrayMem) xrayMem.textContent = t.geometries + " / " + t.textures + " / " + t.programs;
          if (xrayShadow) xrayShadow.textContent = (t.shadowFrozen ? "FROZEN" : "ACTIVE") + " · " + t.lampMood;
        },
        onCornerHover(grab) {
          if (!craftHint) return;
          if (grab && stage.dataset.scene === "book-open") {
            craftHint.textContent = grab.forward ? "按住右页角向左拖拽翻至下章" : "按住左页角向右拖拽回翻上章";
            craftHint.hidden = false;
          } else if (craftHint.textContent.startsWith("按住")) {
            craftHint.hidden = true;
          }
        },
        onDragTurnPrepare(_fromIdx, toIdx) {
          prepareSheetSlot(pageSlots, toIdx);
          prepareSheetSlot(plateSlots, toIdx, toIdx === 5 && growthExpanded);
        },
        onDragTurnCommit(toIdx) {
          chapter = toIdx;
          syncUI();
          syncBookHistoryState(true);
        },
        onDragTurnSettled() {
          if (queuedChapter !== null) {
            const next = queuedChapter;
            queuedChapter = null;
            goToChapter(next);
          }
        },
        onCallout(info) {
          if (!calloutEl || !calloutVerb || !calloutText) return;
          if (!info || stage.dataset.scene !== "book-open") {
            calloutEl.hidden = true;
            return;
          }
          calloutVerb.textContent = info.verb || "PULL";
          calloutText.textContent = info.text || "";
          calloutEl.style.left = Math.round(info.x) + "px";
          calloutEl.style.top = Math.round(info.y) + "px";
          calloutEl.hidden = false;
        },
        onVolvelleChange(info) {
          if (info) showCraftToast("天文光影转盘 · 方位角 " + info.degrees + "°", 1600);
        },
        hasQueuedChapter: () => queuedChapter !== null,
        markInteracted,
        get lastInteractionAt() { return lastInteraction; },
        get currentChapter() { return chapter; },
        get growthExpanded() { return growthExpanded; },
        get inDeepScene() { return stage.dataset.scene === "deep"; },
        get isTransitioning() { return isTransitioning; },
        set isTransitioning(active) { isTransitioning = active; }
      });

      if (initialForParam) engine.setCustomPressText?.(initialForParam, true);
      // Mount Chapter 1 DOM slots BEFORE warmOpening finishes so layout/raster happens during loading, not lamp-on.
      prepareSheetSlot(pageSlots, 1);
      prepareSheetSlot(plateSlots, 1);
      await engine.warmOpening();
      if (serial !== token) return;
      warmSheetSlots(true);
      engine.setRendering(true);
      if (skipPending || pendingBookChapter !== null) {
        openDirectToChapter(pendingBookChapter || 1, true);
      } else if (fromIndex) openFromIndex();
      else playEntrance(true);
    } catch {
      if (serial === token) fallBackFromArchive();
    } finally {
      if (serial === token) pending = false;
    }
  }

  function handleEscape(event) {
    if (event.defaultPrevented || !stage.open) return;
    event.preventDefault();
    const scene = stage.dataset.scene;
    if (scene === "deep" && activeIsoEvidence) renderIsoDrawer(null, true);
    else if (scene === "deep") exitDeepScene();
    else if (scene === "loading") shutStage(true, Boolean(engine));
    else if (introTimeline) skipIntro(true);
    else if (scene === "book-open") shutStage(true,true);
  }

  function openBookAtChapter(targetCh) {
    const ch = Math.max(1, Math.min(5, Number(targetCh) || 1));
    if (!syncEligibility()) return false;
    if (stage.open && stage.dataset.scene === "book-open" && engine) {
      goToChapter(ch);
      return true;
    }
    if (stage.open && stage.dataset.scene === "deep") {
      exitDeepScene();
    }
    pendingBookChapter = ch;
    skipPending = true;
    if (!stage.open && !pending) startTheater(true);
    else if (engine && stage.open && stage.dataset.scene !== "loading") openDirectToChapter(ch, true);
    return true;
  }

  videoToggle.addEventListener("click", () => trace.setPlaying(!trace.playing));
  videoTime.addEventListener("input", () => trace.seek(Number(videoTime.value)));

  skip.addEventListener("click", () => skipIntro(true));
  directWeb?.addEventListener("click", () => shutStage(true, Boolean(engine)));
  host.addEventListener("webglcontextlost", () => {
    if (!engine) return;
    fallBackFromArchive();
  }, true);
  launch.addEventListener("click", () => startTheater(true));
  document.getElementById("archive-launch-float")?.addEventListener("click", () => startTheater(true));
  replay.addEventListener("click", () => { if (!isTransitioning) playEntrance(); });
  lampMoodBtn?.addEventListener("click", () => { if (engine && !isTransitioning) engine.cycleLampMood?.(); });
  loupeToggle?.addEventListener("click", () => { if (engine && !isTransitioning) engine.toggleLoupe?.(); });
  soundToggle?.addEventListener("click", () => { if (engine) engine.toggleSound?.(); });
  xrayToggle?.addEventListener("click", () => { if (engine && !isTransitioning) engine.toggleXray?.(); });
  pressToggle?.addEventListener("click", () => {
    if (!pressForm) return;
    setPressOpen(pressForm.hidden);
  });
  pressClose?.addEventListener("click", () => setPressOpen(false));
  pressForm?.addEventListener("submit", ev => {
    ev.preventDefault();
    if (!engine) return;
    const val = (pressInput?.value || "").trim();
    const applied = engine.setCustomPressText?.(val, false);
    if (chapter !== 1 && stage.dataset.scene === "book-open") goToChapter(1);
    showCraftToast(applied ? "已为你立起专属活字 · 「" + applied + "」" : "已恢复默认立体字 · 「工匠」");
  });
  pressReset?.addEventListener("click", () => {
    if (pressInput) pressInput.value = "";
    engine?.setCustomPressText?.("", false);
    if (chapter !== 1 && stage.dataset.scene === "book-open") goToChapter(1);
    showCraftToast("已恢复默认立体字 · 「工匠」");
  });
  pressShare?.addEventListener("click", async () => {
    const raw = (pressInput?.value || engine?.getCustomPressText?.() || "").trim();
    const url = new URL(location.href);
    if (raw && raw !== "工匠") url.searchParams.set("for", raw);
    else url.searchParams.delete("for");
    try {
      await navigator.clipboard?.writeText(url.toString());
      showCraftToast("已复制专属裂变链接：" + url.search);
    } catch {
      showCraftToast("专属链接：" + url.toString());
    }
  });
  pressPoster?.addEventListener("click", async () => {
    const res = await exportPressPoster(true);
    if (res) showCraftToast("已导出 2400×1500 高清活字纪念海报（" + res.name + "）");
  });
  pull429Btn?.addEventListener("click", () => { if (engine && !isTransitioning && chapter === 2) engine.stepPull429?.(); });
  isoFaultBtn?.addEventListener("click", () => { if (engine && !isTransitioning && chapter === 3) engine.toggleIsolationFault?.(); });
  ch4NextBtn?.addEventListener("click", () => { if (engine && !isTransitioning && chapter === 4) engine.cycleNotebookCard?.(); });
  ch5NextBtn?.addEventListener("click", () => { if (engine && !isTransitioning && chapter === 5) engine.cycleTimelineStep?.(); });
  deepIsoToggle?.addEventListener("click", () => {
    if (stage.dataset.scene === "deep" && chapter === 3) engine?.toggleIsolationFault?.();
  });

  // V13 Chapter 1 「工匠造物殿」 Interactive Calligraphy Mode Switcher, Pulse Button & Anywhere-Click Shockwaves
  atelierModeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.atelierMode) || 0;
      const customWord = engine?.getCustomPressText?.() || "工匠";
      deepWorld.setAtelierMode(idx, customWord);
      syncAtelierModeUI(idx);
      engine?.playAtelierChime?.("morph");
    });
  });
  atelierPulseBtn?.addEventListener("click", () => {
    deepWorld.triggerAtelierPulse(0.5, 0.425);
    engine?.playAtelierChime?.("pulse");
  });
  deep?.addEventListener("click", ev => {
    if (stage.dataset.scene !== "deep" || chapter !== 1) return;
    if (ev.target.closest?.("button, a, input, .archive-deep-plaque, .archive-deep-cards, .archive-atelier-bar")) return;
    worldCanvas?.focus?.({ preventScroll: true });
    const rect = worldCanvas?.getBoundingClientRect?.();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(0.05, Math.min(0.95, (ev.clientX - rect.left) / rect.width));
    const ny = Math.max(0.08, Math.min(0.88, (ev.clientY - rect.top) / rect.height));
    deepWorld.triggerAtelierPulse(nx, ny);
    engine?.playAtelierChime?.("pulse");
  });

  // Ch 1 browse-works card + Ch 3 expandable isolation evidence drawers + Ch 4 live focus & return-state sync
  const deepExhibitHost = stage.querySelector("#archive-deep-exhibit");
  deepExhibitHost?.addEventListener("click", ev => {
    if (ev.target.closest?.("[data-atelier-browse-works]")) {
      shutStage(false, true);
      document.querySelector("#works")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const closeBtn = ev.target.closest?.("[data-iso-drawer-close]");
    if (closeBtn) {
      renderIsoDrawer(null, true);
      return;
    }
    const isoBtn = ev.target.closest?.("[data-iso-evidence]");
    if (isoBtn) {
      const key = isoBtn.getAttribute("data-iso-evidence");
      renderIsoDrawer(activeIsoEvidence === key ? null : key, true);
      return;
    }
    const ch4Card = ev.target.closest?.("[data-ch4-card]");
    if (ch4Card) {
      const idx = Number(ch4Card.getAttribute("data-ch4-card"));
      if (Number.isInteger(idx)) syncCh4DeepFocus(idx, true);
    }
  });
  deepExhibitHost?.addEventListener("pointerenter", ev => {
    const ch4Card = ev.target.closest?.("[data-ch4-card]");
    if (ch4Card && stage.dataset.scene === "deep" && chapter === 4) {
      const idx = Number(ch4Card.getAttribute("data-ch4-card"));
      if (Number.isInteger(idx) && idx !== activeCh4CardIdx) syncCh4DeepFocus(idx, true);
    }
  }, true);
  deepExhibitHost?.addEventListener("focusin", ev => {
    const ch4Card = ev.target.closest?.("[data-ch4-card]");
    if (ch4Card && stage.dataset.scene === "deep" && chapter === 4) {
      const idx = Number(ch4Card.getAttribute("data-ch4-card"));
      if (Number.isInteger(idx) && idx !== activeCh4CardIdx) syncCh4DeepFocus(idx, true);
    }
  });
  // V8: Ch 2 Left-Page Interactive 429 Recovery Routing Guess (unambiguous recovery window phrasing)
  pageSlots.host.addEventListener("click", ev => {
    const btn = ev.target.closest?.(".sheet-quiz-btn");
    if (!btn || stage.dataset.scene !== "book-open" || chapter !== 2) return;
    const choice = btn.dataset.quizChoice;
    const box = btn.closest(".sheet-quiz");
    if (!box) return;
    box.querySelectorAll(".sheet-quiz-btn").forEach(b => b.classList.remove("is-picked", "is-correct", "is-wrong"));
    const verdict = box.querySelector("[data-quiz-verdict]");
    if (choice === "half") {
      btn.classList.add("is-picked", "is-correct");
      if (verdict) {
        verdict.textContent = "✓ 判断准确：冷却结束后已恢复参选资格；恢复窗第 15s 按 15 ÷ 30 = 0.5 折半，冷却项拿 0.075（recovering）温和回权。";
        verdict.dataset.state = "ok";
      }
      showCraftToast("工程判断准确 · 通道 A 以 recovering(0.075) 参与评分", 2800);
    } else if (choice === "drop") {
      btn.classList.add("is-picked", "is-wrong");
      box.querySelector('[data-quiz-choice="half"]')?.classList.add("is-correct");
      if (verdict) {
        verdict.textContent = "× 冷却已结束，通道 A 已可参选：在 30s 恢复窗的第 15s，冷却项按 15 ÷ 30 = 0.5 折半计 0.075 参与评分。";
        verdict.dataset.state = "hint";
      }
    } else {
      btn.classList.add("is-picked", "is-wrong");
      box.querySelector('[data-quiz-choice="half"]')?.classList.add("is-correct");
      if (verdict) {
        verdict.textContent = "× 不会一步回满：立刻满分容易把刚解封的通道再次打爆；按 15 ÷ 30 = 0.5 渐进回权（0.075）更稳。";
        verdict.dataset.state = "hint";
      }
    }
    engine?.setSliderProgress?.(2, 0.36);
  });
  plateSlots.host.addEventListener("click", ev => {
    const btn = ev.target.closest?.(".shadow-milestone-head");
    if (!btn || stage.dataset.scene !== "book-open" || chapter !== 5) return;
    const idx = Number(btn.dataset.shadowPick);
    if (!Number.isFinite(idx)) return;
    syncShadowMilestone(idx);
    engine?.setSliderProgress?.(5, idx / 3);
  });
  close.addEventListener("click", () => shutStage(true,true));
  enter.addEventListener("click", () => enterDeepScene(false));
  deepClose.addEventListener("click", exitDeepScene);
  olderGrowth.addEventListener("click", () => {
    growthExpanded = !growthExpanded;
    olderGrowth.setAttribute("aria-pressed", String(growthExpanded));
    olderGrowth.textContent = growthExpanded ? "收起更早记录" : "展开更早记录";
    prepareSheetSlot(plateSlots, 5, growthExpanded);
    markInteracted();
  });
  rail.forEach(button => button.addEventListener("click", () => goToChapter(Number(button.dataset.homeChapter))));
  stage.addEventListener("cancel", handleEscape);
  let lastWheelTurnAt = 0;
  let deepTouchStartY = null;
  stage.addEventListener("wheel", event => {
    if (stage.dataset.scene === "deep" && event.target !== videoTime) {
      // Allow vertical scrolling inside an expanded evidence drawer without triggering exit
      if (isoDrawer && !isoDrawer.hidden && isoDrawer.contains(event.target)) return;
      event.preventDefault();
      const now = performance.now();
      if (now - deepEnteredAt < 420) return;
      // Only a deliberate, sustained upward gesture (deltaY < 0, >= 220px within 380ms) exits the deep room!
      if (event.deltaY >= 0) {
        resetDeepExitScroll();
        return;
      }
      if (now - deepExitLastAt > 380) deepExitAccum = 0;
      deepExitLastAt = now;
      const stepY = event.deltaMode === 1 ? Math.abs(event.deltaY) * 28 : Math.abs(event.deltaY);
      deepExitAccum += stepY;
      if (deepExitAccum >= 220) {
        resetDeepExitScroll();
        exitDeepScene();
        return;
      }
      if (deepExitAccum >= 55 && deepExitHint) {
        deepExitHint.textContent = "继续大幅上滑退回书页…";
        clearTimeout(deepExitHintTimer);
        deepExitHintTimer = setTimeout(resetDeepExitScroll, 520);
      }
      return;
    }
    if (stage.dataset.scene === "book-open" && (!pressForm || pressForm.hidden) && Math.abs(event.deltaY) >= 18) {
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheelTurnAt < 380) return;
      const step = event.deltaY > 0 ? 1 : -1;
      const target = (queuedChapter ?? chapter) + step;
      if (target >= 1 && target < chapters.length) {
        lastWheelTurnAt = now;
        goToChapter(target);
      }
    }
  }, { passive: false });

  deep?.addEventListener("touchstart", ev => {
    if (stage.dataset.scene !== "deep" || ev.touches.length !== 1) return;
    if (isoDrawer && !isoDrawer.hidden && isoDrawer.contains(ev.target)) return;
    deepTouchStartY = ev.touches[0].clientY;
  }, { passive: true });
  deep?.addEventListener("touchend", ev => {
    if (deepTouchStartY === null || stage.dataset.scene !== "deep") { deepTouchStartY = null; return; }
    const dy = deepTouchStartY - (ev.changedTouches?.[0]?.clientY ?? deepTouchStartY);
    deepTouchStartY = null;
    if (dy >= 120 && performance.now() - deepEnteredAt > 420) exitDeepScene();
  }, { passive: true });

  document.addEventListener("keydown", event => {
    if (!stage.open || event.defaultPrevented) return;
    const typing = event.target && (event.target.tagName === "INPUT" || event.target.tagName === "TEXTAREA");
    if (event.key === "Escape") {
      if (engine?.isLoupeActive?.()) {
        event.preventDefault();
        engine.setLoupe?.(false);
        return;
      }
      if (pressForm && !pressForm.hidden) {
        event.preventDefault();
        setPressOpen(false);
        return;
      }
      handleEscape(event);
    } else if (typing) {
      return;
    } else if (event.key === "Tab" && (stage.dataset.scene === "loading" || introTimeline)) {
      event.preventDefault();
      skipIntro(true);
    } else if (stage.dataset.scene === "deep" && chapter === 1 && event.target === worldCanvas &&
      event.code === "Space" && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const nextMode = ((deepWorld.getAtelierMode?.() ?? 0) + 1) % 3;
      const customWord = engine?.getCustomPressText?.() || "工匠";
      deepWorld.setAtelierMode(nextMode, customWord);
      syncAtelierModeUI(nextMode);
      engine?.playAtelierChime?.("morph");
    } else if (stage.dataset.scene === "book-open") {
      if (event.shiftKey && (event.key === "W" || event.key === "w") && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        engine?.toggleXray?.();
        return;
      }
      if ((event.key === "z" || event.key === "Z") && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        engine?.toggleLoupe?.();
        return;
      }
      if ((event.key === "m" || event.key === "M") && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        engine?.toggleSound?.();
        return;
      }
      if ((event.key === "l" || event.key === "L") && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        engine?.cycleLampMood?.();
        return;
      }
      const increment = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (increment) {
        event.preventDefault();
        goToChapter((queuedChapter ?? chapter) + increment);
      }
    }
  });

  window.addEventListener("pagehide", () => { if (pending || stage.open || engine) shutStage(false, false, true); });
  window.addEventListener("pageshow", ev => {
    if (!ev.persisted || !syncEligibility()) return;
    const resumed = readBookResumeState(true);
    if (!resumed) return;
    pendingBookChapter = resumed.chapter;
    pendingBookCard = resumed.card;
    pendingBookRoom = resumed.room;
    pendingBookIso = resumed.iso;
    pendingBookDate = resumed.date;
    pendingBookMilestone = resumed.milestone;
    if (pendingBookCard !== null) activeCh4CardIdx = pendingBookCard;
    skipPending = true;
    if (!stage.open && !pending) startTheater(true);
    else if (engine && stage.open && stage.dataset.scene !== "loading") openDirectToChapter(resumed.chapter, true, resumed);
  });
  document.addEventListener("jjh:motionchange", syncEligibility);
  desktop.addEventListener("change", syncEligibility);
  reduced.addEventListener("change", syncEligibility);

  window.__jjhOpeningBook = {
    get available() { return Boolean(permitted()); },
    get preparing() { return preparingTurn; },
    storyTurn(n) {
      if (growthExpanded) {
        growthExpanded=false;
        olderGrowth.setAttribute("aria-pressed","false");
        olderGrowth.textContent="展开更早记录";
      }
      if(n!==chapter || preparingTurn || isTransitioning) goToChapter(n);
    },
    openChapter(ch) { return openBookAtChapter(ch); },
    selectNotebookCard(idx) {
      const st = engine?.selectNotebookCard?.(idx, false);
      if (typeof st?.activeIndex === "number") {
        activeCh4CardIdx = st.activeIndex;
        syncLeftCinnabarRow(4, st.activeIndex);
        if (stage.dataset.scene === "deep" && chapter === 4) syncCh4DeepFocus(st.activeIndex, false);
        syncBookHistoryState(true);
      }
      return st ?? null;
    },
    get activeCh4Card() { return activeCh4CardIdx; },
    get activeIsoEvidence() { return activeIsoEvidence; },
    get isoLifecycleState() { return isoLifecycleState; },
    get activeShadowDate() { return SHADOW_MILESTONES[activeShadowIdx]?.date || SHADOW_MILESTONES[0]?.date || null; },
    setAtelierMode(idx) {
      const m = deepWorld.setAtelierMode(idx, engine?.getCustomPressText?.() || "工匠");
      syncAtelierModeUI(m);
      return m;
    },
    triggerAtelierPulse(nx = 0.5, ny = 0.425) { deepWorld.triggerAtelierPulse(nx, ny); },
    get skipPending() { return skipPending; },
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
    get origamiReady() { return Boolean(engine?.isOrigamiReady?.()); },
    get customName() { return engine?.getCustomPressText?.() ?? "工匠"; },
    setCustomName(name, instant = false) { return engine?.setCustomPressText?.(name, instant); },
    exportPoster(download = false) { return exportPressPoster(download); },
    pull429Step() { return engine?.stepPull429?.(); },
    get volvelleAngle() { return engine?.getVolvelleAngle?.() ?? 0; },
    setVolvelleAngle(rad, instant = false) { return engine?.setVolvelleAngle?.(rad, instant); },
    setSliderProgress(ch, val, instant = false) { return engine?.setSliderProgress?.(ch, val, instant); },
    getSliderProgress(ch) { return engine?.getSliderProgress?.(ch) ?? 0; },
    get clipAudit() { return engine?.getClipAuditState?.() ?? null; },
    get isolationState() { return engine?.getIsolationState?.() ?? null; },
    toggleIsolationFault() { return engine?.toggleIsolationFault?.(); },
    get notebookState() { return engine?.getNotebookState?.() ?? null; },
    cycleNotebookCard() { return engine?.cycleNotebookCard?.(); },
    get timelineState() { return engine?.getTimelineState?.() ?? null; },
    cycleTimelineStep() { return engine?.cycleTimelineStep?.(); },
    get sealState() { return engine?.getSealState?.() ?? null; },
    stampSeal(instant = false) { return engine?.stampSeal?.(instant); },
    get soundEnabled() { return Boolean(engine?.isSoundEnabled?.()); },
    toggleSound() { return engine?.toggleSound?.(); },
    get loupeActive() { return Boolean(engine?.isLoupeActive?.()); },
    toggleLoupe() { return engine?.toggleLoupe?.(); },
    get xrayActive() { return Boolean(engine?.isXrayActive?.()); },
    toggleXray() { return engine?.toggleXray?.(); },
    get telemetry() { return lastTelemetry; },
    get lampMood() { return engine?.getLampMood?.() ?? { index: 0, id: "amber", label: "暖琥珀" }; },
    setLampMood(index) { return engine?.setLampMood?.(index); },
    cycleLampMood() { return engine?.cycleLampMood?.(); },
    get dragState() { return engine?.getDragState?.() ?? { active: false, settling: false, progress: 0 }; },
    get orbit() { return engine?.getOrbitState() ?? { yaw: 0, pitch: 0 }; },
    get windowBounds() { return engine?.getWindowBounds?.() ?? null; }
  };
  const skipSoftwareAuto = root.dataset.archivePerfTier === "software" &&
    new URLSearchParams(location.search).get("tier") !== "software";
  if (syncEligibility() && !skipSoftwareAuto &&
      (pendingBookChapter !== null || fromCover || ((!location.hash || location.hash === "#main") && window.scrollY < 120))) {
    startTheater();
  }
})();
