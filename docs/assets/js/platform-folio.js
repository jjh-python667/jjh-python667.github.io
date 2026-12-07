(function () {
  "use strict";
  var stageShell = document.getElementById("folio-stage-shell");
  var flatSection = document.getElementById("folio-flat");
  var webglHost = document.getElementById("folio-webgl-host");
  if (!stageShell || !flatSection || !webglHost) return;

  var companionEl = document.getElementById("folio-print-companion");
  var companionNote = document.getElementById("folio-companion-note");
  var btnBook = document.getElementById("folio-mode-book");
  var btnFlat = document.getElementById("folio-mode-flat");
  var statusText = document.getElementById("folio-status-text");
  var flatBanner = document.getElementById("folio-flat-banner");

  const theatre = document.getElementById("folio-theatre-toggle");
  function theatreMode(active) {
    document.body.classList.toggle("folio-theatre", active);
    theatre.textContent = active ? "退出剧场" : "进入剧场";
    theatre.setAttribute("aria-pressed", String(active));
  }
  theatre.addEventListener("click", () => theatreMode(!document.body.classList.contains("folio-theatre")));
  var coverDock = document.getElementById("folio-cover-dock");
  var openCoverBtn = document.getElementById("folio-open-cover");
  var pullDock = document.getElementById("folio-pull-dock");
  var pullTrack = document.getElementById("folio-pull-track");
  var pullThumb = document.getElementById("folio-pull-thumb");
  var pullLabel = document.getElementById("folio-pull-label");

  var scaleBar = document.getElementById("folio-scale-bar");
  var railBtns = Array.prototype.slice.call(document.querySelectorAll("[data-folio-chapter]"));
  var prevBtn = document.getElementById("folio-prev");
  var nextBtn = document.getElementById("folio-next");

  var deepScene = document.getElementById("folio-deep-scene");
  var deepTitle = document.getElementById("folio-deep-title");
  var deepCloseBtn = document.getElementById("folio-deep-close");
  var deepPanels = Array.prototype.slice.call(document.querySelectorAll("[data-deep-chapter]"));

  var reducedMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktopMQ = window.matchMedia("(min-width: 860px)");
  var gsap = window.gsap;

  function hasWebGL() {
    try {
      var c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      return Boolean(gl);
    } catch (e) {
      return false;
    }
  }
  var webglAvailable;

  function isReduced() {
    return reducedMQ.matches || document.documentElement.dataset.motion === "paused";
  }
  function canUseBookMode() {
    return desktopMQ.matches && !isReduced() && (webglAvailable ??= hasWebGL());
  }

  let CHAPTERS = [];
  const library = new URL("platform-book-engine.js", document.currentScript.src);
  /* ---------- Three.js Book Engine State ---------- */
  var mode = "flat";
  var currentChapter = 0;
  var queuedChapter = null;
  var inDeepScene = false;
  var isTransitioning = false;
  var threeReady = false;
  var engine = null;
  var lastInteractionAt = 0;

  function markInteracted() {
    lastInteractionAt = performance.now();
  }

  function syncUI() {
    railBtns.forEach(function (btn) {
      var idx = Number(btn.getAttribute("data-folio-chapter"));
      btn.setAttribute("aria-current", idx === currentChapter ? "step" : "false");
    });
    if (prevBtn) prevBtn.disabled = currentChapter <= 0 || inDeepScene || isTransitioning;
    if (nextBtn) nextBtn.disabled = currentChapter >= CHAPTERS.length - 1 || inDeepScene || isTransitioning;
    if (coverDock) coverDock.hidden = currentChapter !== 0 || inDeepScene || isTransitioning;
    if (pullDock) pullDock.hidden = currentChapter === 0 || inDeepScene || isTransitioning;
    if (scaleBar) scaleBar.style.opacity = inDeepScene ? "0" : "1";
    if (scaleBar) scaleBar.style.pointerEvents = inDeepScene ? "none" : "auto";

    var ch = CHAPTERS[currentChapter];
    if (pullLabel && ch && ch.pullHint) pullLabel.textContent = ch.pullHint;
    if (statusText && ch) {
      statusText.innerHTML = "<strong>" + ch.num + " " + ch.title + "</strong>" +
        (inDeepScene
          ? " · 深层场景（按 Esc 沿原路退回对开）"
          : currentChapter === 0
            ? " · 点击封面沿书脊翻开，或从底部刻度选章"
            : " · 点击右页立体视窗或向右拖动拉页进入场景");
    }
  }

  /* ---------- Chapter Navigation & Camera Push-In Orchestration ---------- */
  function pauseDeepVideo() {
    var vid = deepScene.querySelector("video[data-folio-video]");
    if (vid) { try { vid.pause(); } catch (e) {} }
  }

  function drainQueuedChapter() {
    if (queuedChapter !== null) {
      var next = queuedChapter;
      queuedChapter = null;
      if (next !== currentChapter) {
        goToChapter(next);
        return;
      }
    }
    syncUI();
  }

  function goToChapter(targetIdx) {
    markInteracted();
    if (!engine || targetIdx < 0 || targetIdx >= CHAPTERS.length) return;
    if (inDeepScene) {
      exitDeepScene(function () { goToChapter(targetIdx); });
      return;
    }
    if (isTransitioning) {
      queuedChapter = targetIdx === currentChapter ? null : targetIdx;
      if (queuedChapter !== null) engine.hastenChapterTurn?.();
      return;
    }
    if (targetIdx === currentChapter) return;
    var prevIdx = currentChapter;
    currentChapter = targetIdx;
    stageShell.dataset.scene = targetIdx ? "book-open" : "rest";
    resetPullThumb();

    if (prevIdx === 0 && targetIdx > 0) {
      engine.openCoverToChapter(targetIdx, drainQueuedChapter);
    } else if (prevIdx > 0 && targetIdx === 0) {
      engine.closeBookToCover(drainQueuedChapter);
    } else {
      engine.turnSpreadPage(prevIdx, targetIdx, drainQueuedChapter);
    }
  }

  function enterDeepScene() {
    markInteracted();
    if (!engine || isTransitioning || inDeepScene || currentChapter === 0) return;
    var ch = CHAPTERS[currentChapter];
    deepTitle.textContent = ch.num + " · " + ch.title;
    deepPanels.forEach(function (panel) {
      panel.hidden = Number(panel.getAttribute("data-deep-chapter")) !== currentChapter;
    });

    stageShell.dataset.scene = "deep";
    engine.pushCameraIntoWindow(function () {
      inDeepScene = true;
      deepScene.hidden = false;
      deepScene.classList.add("is-open");
      if (gsap) {
        gsap.fromTo(deepScene, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power2.out" });
      }
      if (currentChapter === 2 && !isReduced()) {
        var vid = deepScene.querySelector("video[data-folio-video]");
        if (vid) {
          vid.muted = true;
          var p = vid.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        }
      }
      syncUI();
      if (deepCloseBtn) deepCloseBtn.focus();
    });
  }

  function exitDeepScene(afterExit) {
    markInteracted();
    if (!inDeepScene || isTransitioning) return;
    pauseDeepVideo();
    inDeepScene = false;
    stageShell.dataset.scene = "book-open";
    resetPullThumb();
    if (gsap) {
      gsap.to(deepScene, {
        opacity: 0,
        duration: 0.18,
        ease: "power2.in",
        onComplete: function () {
          deepScene.classList.remove("is-open");
          deepScene.hidden = true;
          if (engine) engine.pullCameraOutOfWindow(afterExit);
          else if (afterExit) afterExit();
        }
      });
    } else {
      deepScene.classList.remove("is-open");
      deepScene.hidden = true;
      if (engine) engine.pullCameraOutOfWindow(afterExit);
      else if (afterExit) afterExit();
    }
  }

  /* ---------- Draggable Horizontal Pull-Tab ("拉页签") ---------- */
  var dragging = false;
  var dragStartX = 0;
  var dragMoved = false;

  function maxPullOffset() {
    if (!pullTrack || !pullThumb) return 220;
    return Math.max(80, pullTrack.clientWidth - pullThumb.offsetWidth - 8);
  }
  function resetPullThumb() {
    dragging = false;
    if (pullThumb) pullThumb.style.transform = "translateX(0px)";
    if (engine) engine.setPullPreview(0);
  }
  if (pullThumb && pullTrack) {
    pullThumb.addEventListener("pointerdown", function (ev) {
      if (isTransitioning || inDeepScene || currentChapter === 0) return;
      markInteracted();
      dragging = true;
      dragMoved = false;
      dragStartX = ev.clientX;
      pullThumb.setPointerCapture(ev.pointerId);
    });
    pullThumb.addEventListener("pointermove", function (ev) {
      if (!dragging) return;
      markInteracted();
      var dx = Math.max(0, Math.min(maxPullOffset(), ev.clientX - dragStartX));
      if (dx > 6) dragMoved = true;
      pullThumb.style.transform = "translateX(" + dx.toFixed(1) + "px)";
      var ratio = dx / maxPullOffset();
      if (engine) engine.setPullPreview(ratio);
      if (ratio >= 0.58) {
        dragging = false;
        resetPullThumb();
        enterDeepScene();
      }
    });
    pullThumb.addEventListener("pointerup", function () {
      if (!dragging) return;
      var wasClick = !dragMoved;
      resetPullThumb();
      if (wasClick) enterDeepScene();
    });
    pullThumb.addEventListener("pointercancel", resetPullThumb);
    pullThumb.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "ArrowRight") {
        ev.preventDefault();
        enterDeepScene();
      }
    });
  }

  /* ---------- Mode Switching & Initialization ---------- */
  function initThreeIfNeeded() {
    if (threeReady && engine) {
      engine.setRendering(true);
      engine.resize();
      syncUI();
      return;
    }
    if (statusText) statusText.textContent = "正在按需加载本地 Three.js（MIT）渲染三维书页…";
    var replayImg = new Image();
    replayImg.src = "../assets/img/screenshots/jjh-builds-replay.webp";

    Promise.all([
      import(library.href).then(async module => {
        const THREE = await module.loadThree();
        if (module.awaitFonts) await module.awaitFonts();
        return { module, THREE };
      }),
      new Promise(function (res) {
        if (replayImg.complete) return res();
        replayImg.onload = res;
        replayImg.onerror = res;
        setTimeout(res, 1200);
      })
    ]).then(function (arr) {
      if (mode !== "book") return;
      if (engine) return;
      const {module, THREE} = arr[0];
      CHAPTERS = module.CHAPTERS;
      stageShell.dataset.scene = "rest";
      engine = module.createBook(THREE, replayImg, {
        edition: "platform",
        stageShell, webglHost, replayVideo: deepVideo, syncUI, goToChapter, enterDeepScene, markInteracted,
        get isTransitioning() { return isTransitioning; },
        set isTransitioning(v) { isTransitioning = v; },
        get lastInteractionAt() { return lastInteractionAt; },
        get currentChapter() { return currentChapter; },
        get inDeepScene() { return inDeepScene; }
      });
      const incoming = Number(new URLSearchParams(location.hash.slice(1)).get("chapter"));
      if (incoming >= 1 && incoming < CHAPTERS.length && Number.isInteger(incoming)) {
        currentChapter = incoming;
        stageShell.dataset.scene = "book-open";
        engine.openCoverToChapter(incoming, syncUI, true);
      }
      threeReady = true;
      window.__jjhFolioEngine = {
        get chapter() { return currentChapter; },
        get inDeep() { return inDeepScene; },
        get hasThree() { return Boolean(window.THREE); }
      };
      syncUI();
    }).catch(function () {
      setMode("flat");
    });
  }

  function setMode(nextMode) {
    var allowed = canUseBookMode();
    if (nextMode === "book" && !allowed) nextMode = "flat";
    mode = nextMode;
    /* Platform case page never forces fullscreen theatre takeover automatically */
    if (mode !== "book") theatreMode(false);
    stageShell.hidden = mode !== "book";
    if (companionEl) companionEl.hidden = mode !== "book";
    flatSection.hidden = mode !== "flat";

    if (btnBook) {
      btnBook.disabled = !allowed;
      btnBook.setAttribute("aria-pressed", String(mode === "book"));
      btnBook.title = allowed ? "切换到本页三维案例书视图" : "手机、减少动态或无 WebGL 时使用平面章节清单";
    }
    if (btnFlat) btnFlat.setAttribute("aria-pressed", String(mode === "flat"));

    if (mode === "flat") {
      engine?.setRendering(false);
      pauseDeepVideo();
      if (flatBanner) {
        flatBanner.textContent = !allowed
          ? "当前为 JJH Builds 平台案例页平面章节清单（手机窄屏、减少动态或无 WebGL 自动保持零三维负载）：以下 5 个章节支持键盘完整阅读。"
          : "当前为 JJH Builds 平台案例页阅读视图（不是作品集开场）；如需在页内翻阅本案例的三维立体书页，可点击上方「三维书页」。";
      }
    } else {
      initThreeIfNeeded();
    }
  }

  /* Bind rail, cover button, deep scene controls & keyboard shortcuts */
  if (openCoverBtn) openCoverBtn.addEventListener("click", function () { goToChapter(1); });
  if (deepCloseBtn) deepCloseBtn.addEventListener("click", function () { exitDeepScene(); });
  railBtns.forEach(function (btn) {
    btn.addEventListener("click", function () { goToChapter(Number(btn.getAttribute("data-folio-chapter"))); });
  });
  if (prevBtn) prevBtn.addEventListener("click", function () { goToChapter(currentChapter - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { goToChapter(currentChapter + 1); });

  /* Deep scene 01 pipeline tabs */
  var stageTabs = Array.prototype.slice.call(document.querySelectorAll("[data-folio-stage-tab]"));
  var stagePanels = Array.prototype.slice.call(document.querySelectorAll("[data-folio-stage-panel]"));
  stageTabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () {
      stageTabs.forEach(function (t, i) { t.setAttribute("aria-selected", String(i === idx)); });
      stagePanels.forEach(function (p, i) { p.hidden = i !== idx; });
    });
  });

  /* Deep scene 02 video explicit controls */
  var deepVideo = deepScene.querySelector("video[data-folio-video]");
  var deepPlayBtn = document.getElementById("folio-video-toggle");
  var deepRestartBtn = document.getElementById("folio-video-restart");
  if (deepVideo && deepPlayBtn) {
    deepPlayBtn.addEventListener("click", function () {
      if (isReduced()) return;
      if (deepVideo.paused) {
        deepVideo.muted = true;
        deepVideo.play().catch(function () {});
        deepPlayBtn.textContent = "暂停回放";
      } else {
        deepVideo.pause();
        deepPlayBtn.textContent = "播放回放";
      }
    });
  }
  if (deepVideo && deepRestartBtn) {
    deepRestartBtn.addEventListener("click", function () {
      if (isReduced()) return;
      deepVideo.currentTime = 0;
      deepVideo.muted = true;
      deepVideo.play().catch(function () {});
      if (deepPlayBtn) deepPlayBtn.textContent = "暂停回放";
    });
  }

  document.addEventListener("keydown", function (e) {
    if (mode !== "book" || document.body.classList.contains("cmdk-open")) return;
    if (e.key === "Escape" && inDeepScene) {
      e.preventDefault();
      exitDeepScene();
    } else if (!inDeepScene && !isTransitioning && e.key === "ArrowRight") {
      if (document.activeElement && document.activeElement.closest("input, textarea, select")) return;
      if (currentChapter < CHAPTERS.length - 1) goToChapter(currentChapter + 1);
    } else if (!inDeepScene && !isTransitioning && e.key === "ArrowLeft") {
      if (document.activeElement && document.activeElement.closest("input, textarea, select")) return;
      if (currentChapter > 0) goToChapter(currentChapter - 1);
    } else if (!inDeepScene && !isTransitioning && e.key === "Enter" && document.activeElement === document.body) {
      if (currentChapter === 0) goToChapter(1);
      else enterDeepScene();
    }
  });

  if (btnBook) btnBook.addEventListener("click", function () { setMode("book"); });
  if (btnFlat) btnFlat.addEventListener("click", function () { setMode("flat"); });

  function handleEnvChange() {
    if (!canUseBookMode()) {
      if (engine) {
        engine.dispose(); engine = null; threeReady = false;
        currentChapter = 0; queuedChapter = null; inDeepScene = false; isTransitioning = false;
        deepScene.hidden = true;
        deepScene.classList.remove("is-open");
      }
      setMode("flat");
    } else if (btnBook) {
      btnBook.disabled = false;
    }
  }
  reducedMQ.addEventListener("change", handleEnvChange);
  desktopMQ.addEventListener("change", handleEnvChange);
  document.addEventListener("jjh:motionchange", handleEnvChange);
  window.addEventListener("pagehide", function (event) {
    if (!engine) return;
    if (event.persisted) engine.setRendering(false);
    else engine.dispose();
  });
  window.addEventListener("pageshow", function (event) {
    if (event.persisted && mode === "book") engine?.setRendering(true);
  });

  if (companionNote) {
    companionNote.textContent = "本页三维案例书由本地 vendor Three.js 0.149.0（MIT）按需渲染，不替代官网首页开场；书内不嵌套项目网络或结构树。";
  }

  /* Open directly as a readable platform case page — NEVER hijack with a forced portfolio opening popup */
  theatreMode(false);
  setMode("flat");
})();
