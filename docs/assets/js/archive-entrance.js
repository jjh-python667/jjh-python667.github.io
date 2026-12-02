(() => {
  const stage = document.querySelector("#archive-stage");
  if (!stage) return;
  const host = stage.querySelector(".archive-canvas");
  const stageParticleCanvas = stage.querySelector(".stage-ambient-particles");
  const pageSheet = stage.querySelector("#archive-page-sheet");
  const hero = stage.closest(".platform-hero");
  const heroCopy = hero?.querySelector(".hero-copy");
  const skip = stage.querySelector(".archive-skip");
  const openBookBtn = stage.querySelector("#archive-open-book");
  const closedControls = stage.querySelector("#archive-closed-controls");
  const openControls = stage.querySelector("#archive-open-controls");
  const hudTop = stage.querySelector("#archive-hud-top");
  const hudStatus = stage.querySelector("#archive-hud-status");
  const railBtns = Array.from(stage.querySelectorAll("[data-home-chapter]"));
  const prevBtn = stage.querySelector("#archive-prev-ch");
  const nextBtn = stage.querySelector("#archive-next-ch");
  const enterDeepBtn = stage.querySelector("#archive-enter-deep");
  const replaySigBtn = stage.querySelector("#archive-replay-sig");
  const replayIntroBtns = Array.from(stage.querySelectorAll(".archive-replay-intro"));
  const deepScene = stage.querySelector("#archive-deep-scene");
  const deepTitle = stage.querySelector("#archive-deep-title");
  const deepCloseBtn = stage.querySelector("#archive-deep-close");
  const deepReplaySigBtn = stage.querySelector("#archive-deep-replay-sig");
  const deepGoCh2Btn = stage.querySelector("#archive-deep-go-ch2");
  const deepPanels = Array.from(stage.querySelectorAll("[data-archive-deep]"));
  const deepVideo = stage.querySelector("video[data-archive-deep-video]");
  const deepVideoToggle = stage.querySelector("#archive-video-toggle");
  const deepVideoRestart = stage.querySelector("#archive-video-restart");

  const reticle = stage.querySelector(".archive-reticle");
  const shutterTop = reticle?.querySelector(".s-top");
  const shutterBot = reticle?.querySelector(".s-bot");
  const scanLine = reticle?.querySelector(".archive-reticle-scan");
  const reticleFrame = reticle?.querySelector(".archive-reticle-frame");
  const reticleLabel = reticle?.querySelector(".archive-reticle-label");

  const library = new URL("platform-book-engine.js", document.currentScript.src);
  const desktop = matchMedia("(min-width:860px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");

  let engine = null;
  let chapters = [];
  let stageParticles = null;
  let pending = false;
  let serial = 0;
  let chapter = 0;
  let inDeep = false;
  let isTransitioning = false;
  let queuedChapter = null;
  let timers = [];
  let intro = false;
  let introTimeline = null;
  let pageOverlayVisible = false;
  let renderedSheetChapter = -1;
  let available = document.documentElement.dataset.archiveLoading ? true : undefined;
  let lastInteraction = performance.now();

  function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function permitted() {
    if (!desktop.matches || reduced.matches || document.documentElement.dataset.motion === "paused") return false;
    if (available === undefined) {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      available = Boolean(gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    }
    return available;
  }

  function scene(name) {
    stage.dataset.scene = name;
    if (hero) hero.dataset.scene = name;
  }

  function setBookOpenAttr(isOpen) {
    const val = isOpen ? "true" : "false";
    stage.dataset.bookOpen = val;
    if (hero) hero.dataset.bookOpen = val;
  }

  function clearIntroStyles() {
    stage.style.clipPath = "";
    stage.style.transform = "";
    stage.style.filter = "";
    stage.style.willChange = "";
    stage.style.opacity = "";
    if (heroCopy) {
      heroCopy.style.transform = "";
      heroCopy.style.filter = "";
      heroCopy.style.opacity = "";
      heroCopy.style.willChange = "";
    }
    if (reticle) {
      reticle.hidden = true;
      reticle.style.opacity = "";
    }
    [shutterTop, shutterBot, scanLine, reticleFrame, reticleLabel].forEach(el => {
      if (el) {
        el.style.transform = "";
        el.style.opacity = "";
      }
    });
  }

  function renderPageSheet(chIdx) {
    if (!pageSheet || !chapters[chIdx] || renderedSheetChapter === chIdx) return;
    renderedSheetChapter = chIdx;
    const ch = chapters[chIdx];
    const bodyHtml = (ch.paragraphs && ch.paragraphs.length)
      ? ch.paragraphs.map(p => `<p class="sheet-para">${escapeHtml(p)}</p>`).join("")
      : (ch.bullets || []).map(pair => `<div class="sheet-row"><strong>${escapeHtml(pair[0])}</strong><span>${escapeHtml(pair[1])}</span></div>`).join("");

    pageSheet.innerHTML =
      `<header class="sheet-head">` +
        `<span class="sheet-kicker">${escapeHtml(ch.kicker || ("CHAPTER " + ch.num))}</span>` +
        `<span class="sheet-folio">工匠 · 作品集</span>` +
      `</header>` +
      `<div class="sheet-num" aria-hidden="true">${escapeHtml(ch.num)}</div>` +
      `<h2 class="sheet-title">${escapeHtml(ch.title)}</h2>` +
      `<p class="sheet-lead">${escapeHtml(ch.lead || "")}</p>` +
      `<div class="sheet-body">${bodyHtml}</div>` +
      `<footer class="sheet-foot">` +
        `<span>${escapeHtml(ch.foot || "")}</span>` +
        `<span>— ${escapeHtml(ch.num)} —</span>` +
      `</footer>`;
  }

  function handlePageOverlayRect(rect) {
    if (!pageSheet) return;
    if (!rect || !rect.visible || intro || inDeep || chapter === 0) {
      if (pageOverlayVisible || !pageSheet.hidden) {
        pageSheet.hidden = true;
        pageOverlayVisible = false;
        stageParticles?.setExcludeRect(null);
      }
      return;
    }
    renderPageSheet(rect.chapter);
    /* Strictly integer CSS box positioning — ZERO transform, ZERO filter, ZERO clip-path for 2x print sharpness */
    pageSheet.style.left = rect.left + "px";
    pageSheet.style.top = rect.top + "px";
    pageSheet.style.width = rect.width + "px";
    pageSheet.style.height = rect.height + "px";
    pageSheet.style.transform = "none";
    pageSheet.style.filter = "none";
    pageSheet.style.clipPath = "none";
    pageSheet.hidden = false;
    pageOverlayVisible = true;
    stageParticles?.setExcludeRect({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });
  }

  function syncUI() {
    const isOpen = chapter > 0;
    setBookOpenAttr(isOpen);
    if (hudTop) hudTop.hidden = inDeep;
    if (closedControls) closedControls.hidden = isOpen || inDeep;
    if (openControls) openControls.hidden = !isOpen || inDeep;

    railBtns.forEach(btn => {
      const idx = Number(btn.getAttribute("data-home-chapter"));
      btn.setAttribute("aria-current", idx === chapter ? "step" : "false");
    });
    if (prevBtn) prevBtn.disabled = chapter <= 0 || inDeep || isTransitioning;
    if (nextBtn) nextBtn.disabled = chapter >= chapters.length - 1 || inDeep || isTransitioning;
    if (enterDeepBtn) {
      enterDeepBtn.disabled = !isOpen || inDeep || isTransitioning;
      enterDeepBtn.textContent = chapter === 1
        ? "走近纸雕与「工匠」 →"
        : chapter === 2
          ? "穿透窗洞看 429 回放 →"
          : "走进纸雕深层 →";
    }
    if (replaySigBtn) {
      replaySigBtn.hidden = chapter !== 1 || inDeep;
      replaySigBtn.disabled = isTransitioning;
    }

    const ch = chapters[chapter];
    if (hudStatus && ch) {
      if (inDeep) {
        hudStatus.innerHTML = `<strong>${escapeHtml(ch.num)} ${escapeHtml(ch.title)}</strong> · 纸雕深层（按 Esc 退回书页）`;
      } else if (chapter === 0) {
        hudStatus.innerHTML = `<strong>00 工匠 · 个人作品集</strong> · 拖动旋转视角 · 点击封面翻开`;
      } else if (chapter === 1) {
        hudStatus.innerHTML = `<strong>01 卷首自述 · 立体纸雕</strong> · 拖动观察光影与「工匠」粒子 · 点击纸雕走入深层`;
      } else if (chapter === 2) {
        hudStatus.innerHTML = `<strong>02 JJH Builds · 429 合成回放</strong> · 纸雕窗洞内嵌回放（非生产实况）· 点击进入完整控制`;
      } else {
        hudStatus.innerHTML = `<strong>${escapeHtml(ch.num)} ${escapeHtml(ch.title)}</strong> · 点击立体纸雕走入本章深层`;
      }
    }
  }

  function pauseDeepVideo() {
    if (deepVideo) {
      try { deepVideo.pause(); } catch {}
    }
  }

  function settle(focus = false) {
    timers.forEach(clearTimeout);
    timers = [];
    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }
    intro = false;
    stage.classList.remove("archive-intro");
    clearIntroStyles();
    skip.hidden = true;
    scene(chapter > 0 ? "book-open" : "rest");
    engine?.snapToRest();
    syncUI();
    stageParticles?.sync();
    if (focus && openBookBtn && chapter === 0) openBookBtn.focus({ preventScroll: true });
  }

  function reset() {
    delete document.documentElement.dataset.archiveLoading;
    document.body.classList.remove("portfolio-darkroom-top");
    serial++;
    pending = false;
    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }
    timers.forEach(clearTimeout);
    timers = [];
    intro = false;
    inDeep = false;
    isTransitioning = false;
    chapter = 0;
    renderedSheetChapter = -1;
    pauseDeepVideo();
    stage.classList.remove("archive-intro");
    clearIntroStyles();
    handlePageOverlayRect({ visible: false });
    if (deepScene) {
      deepScene.classList.remove("is-open");
      deepScene.hidden = true;
    }
    skip.hidden = true;
    stageParticles?.stop();
    engine?.dispose();
    engine = null;
    stage.hidden = true;
    hero?.classList.remove("book-ready");
    if (hero) {
      delete hero.dataset.scene;
      delete hero.dataset.bookOpen;
    }
    delete stage.dataset.bookOpen;
  }

  function goToChapter(targetIdx) {
    lastInteraction = performance.now();
    if (intro) { settle(false); }
    if (!engine || targetIdx < 0 || targetIdx >= chapters.length) return;
    if (isTransitioning) {
      queuedChapter = targetIdx;
      return;
    }
    if (inDeep) {
      exitDeepScene(() => goToChapter(targetIdx));
      return;
    }
    if (targetIdx === chapter) return;
    const prevIdx = chapter;
    chapter = targetIdx;
    handlePageOverlayRect({ visible: false });
    scene(targetIdx > 0 ? "book-open" : "rest");
    syncUI();

    const afterTurn = () => {
      syncUI();
      if (queuedChapter !== null) {
        const nextQ = queuedChapter;
        queuedChapter = null;
        if (nextQ !== chapter) goToChapter(nextQ);
      }
    };

    if (prevIdx === 0 && targetIdx > 0) {
      engine.openCoverToChapter(targetIdx, afterTurn);
    } else if (prevIdx > 0 && targetIdx === 0) {
      engine.closeBookToCover(afterTurn);
    } else {
      engine.turnSpreadPage(prevIdx, targetIdx, afterTurn);
    }
  }

  function enterDeepScene() {
    lastInteraction = performance.now();
    if (intro) { settle(false); return; }
    if (!engine || isTransitioning || inDeep || chapter === 0) return;
    const ch = chapters[chapter];
    handlePageOverlayRect({ visible: false });
    if (deepTitle && ch) deepTitle.textContent = ch.num + " · " + ch.title;
    if (deepScene) deepScene.dataset.deepMode = chapter === 1 ? "signature" : "panel";
    if (deepReplaySigBtn) deepReplaySigBtn.hidden = chapter !== 1;
    deepPanels.forEach(panel => {
      panel.hidden = Number(panel.getAttribute("data-archive-deep")) !== chapter;
    });

    scene("deep");
    engine.pushCameraIntoWindow(() => {
      inDeep = true;
      if (deepScene) {
        deepScene.hidden = false;
        deepScene.classList.add("is-open");
        if (window.gsap) {
          window.gsap.fromTo(deepScene, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: "power2.out" });
        }
      }
      if (chapter === 2 && deepVideo && !reduced.matches) {
        deepVideo.muted = true;
        deepVideo.play().catch(() => {});
        if (deepVideoToggle) deepVideoToggle.textContent = "暂停回放";
      }
      syncUI();
      if (deepCloseBtn) deepCloseBtn.focus({ preventScroll: true });
    });
  }

  function exitDeepScene(afterExit) {
    lastInteraction = performance.now();
    if (!inDeep || isTransitioning) return;
    if (chapter !== 2) pauseDeepVideo();
    inDeep = false;
    scene("book-open");
    const finish = () => {
      if (deepScene) {
        deepScene.classList.remove("is-open");
        deepScene.hidden = true;
        deepScene.style.opacity = "";
      }
      if (engine) engine.pullCameraOutOfWindow(() => {
        syncUI();
        if (afterExit) afterExit();
        else if (queuedChapter !== null) {
          const nextQ = queuedChapter;
          queuedChapter = null;
          if (nextQ !== chapter) goToChapter(nextQ);
        }
      });
      else if (afterExit) afterExit();
    };
    if (window.gsap && deepScene) {
      window.gsap.to(deepScene, { opacity: 0, duration: 0.18, ease: "power2.in", onComplete: finish });
    } else {
      finish();
    }
  }

  /* Tightened, sculptural 5-act precision lighting & 3D orbit opening (~3.85s) docking smoothly into full-bleed darkroom */
  function playFullEntrance(slotRect) {
    const gsap = window.gsap;
    if (!gsap || !engine) {
      timers.push(setTimeout(() => scene("lamp-on"), 240), setTimeout(() => settle(), 2200));
      return;
    }

    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }
    timers.forEach(clearTimeout);
    timers = [];

    intro = true;
    handlePageOverlayRect({ visible: false });
    skip.hidden = false;
    stage.classList.add("archive-intro");
    stage.style.clipPath = "";
    scene("entrance");
    engine.clearViewportFrame();
    engine.resize();
    stageParticles?.sync();

    const initW = window.innerWidth;
    const initH = window.innerHeight;
    const rest = engine.getRestPose();

    const cam = {
      px: -1.86, py: 1.94, pz: 3.86,
      tx: -0.76, ty: 0.34, tz: -0.22,
      fov: 24
    };
    const rig = {
      active: true,
      spotMultiplier: 0.0,
      spotOffsetX: -1.64,
      spotOffsetZ: -0.76,
      slicePower: 0.0,
      sliceX: -2.5,
      sliceY: 0.85,
      sliceZ: 2.1,
      bookYaw: -0.14,
      bookLift: 0.068,
      beamBoost: 0.0,
      exposure: 0.24,
      ambientScale: 0.06
    };
    const dock = { p: 0 };

    engine.setCameraPose(cam);
    engine.setEntranceRig(rig);

    if (heroCopy) {
      gsap.set(heroCopy, { opacity: 0, y: 14 });
    }

    if (reticle) {
      reticle.hidden = false;
      gsap.set(reticle, { opacity: 1 });
      if (shutterTop) gsap.set(shutterTop, { yPercent: 0 });
      if (shutterBot) gsap.set(shutterBot, { yPercent: 0 });
      if (scanLine) gsap.set(scanLine, { y: window.innerHeight * 0.5, scaleX: 0.06, opacity: 0, transformOrigin: "50% 50%" });
      if (reticleFrame) gsap.set(reticleFrame, { opacity: 0, scale: 1.03 });
      if (reticleLabel) gsap.set(reticleLabel, { opacity: 0, y: 6 });
    }

    function syncCamera() { engine?.setCameraPose(cam); }
    function syncRig() { engine?.setEntranceRig(rig); }

    const tl = gsap.timeline({ onComplete: () => settle(false) });
    introTimeline = tl;

    /* Act 1 (0.00s – 0.78s): Obsidian optical shutter parts -> laser scan -> titanium spine sweep */
    if (scanLine) {
      tl.to(scanLine, { opacity: 0.95, scaleX: 1, duration: 0.22, ease: "power2.out" }, 0.02)
        .to(scanLine, { y: window.innerHeight * 0.14, duration: 0.28, ease: "power2.inOut" }, 0.20)
        .to(scanLine, { y: window.innerHeight * 0.86, opacity: 0.52, duration: 0.44, ease: "power2.inOut" }, 0.48)
        .to(scanLine, { opacity: 0, duration: 0.20, ease: "power2.in" }, 0.92);
    }
    if (shutterTop && shutterBot) {
      tl.to(shutterTop, { yPercent: -104, duration: 0.56, ease: "power3.inOut" }, 0.10)
        .to(shutterBot, { yPercent: 104, duration: 0.56, ease: "power3.inOut" }, 0.10);
    }
    if (reticleFrame) tl.to(reticleFrame, { opacity: 1, scale: 1, duration: 0.48, ease: "power2.out" }, 0.20);
    if (reticleLabel) tl.to(reticleLabel, { opacity: 1, y: 0, duration: 0.36, ease: "power2.out" }, 0.26);

    tl.to(rig, {
      slicePower: 4.5, sliceX: -1.1, sliceY: 1.55, sliceZ: -1.65,
      exposure: 0.44, ambientScale: 0.16,
      duration: 0.68, ease: "power2.inOut", onUpdate: syncRig
    }, 0.10);
    tl.to(cam, {
      px: -1.42, py: 2.34, pz: 4.24, tx: -0.54, ty: 0.40, tz: -0.20,
      duration: 0.72, ease: "power1.inOut", onUpdate: syncCamera
    }, 0.06);

    /* Act 2 (0.78s – 1.56s): Crisp relay lamp ignition -> volumetric warm burst -> rolling foil glint */
    tl.call(() => scene("lamp-on"), null, 0.78);
    tl.to(rig, { spotMultiplier: 0.76, exposure: 0.80, beamBoost: 0.10, duration: 0.06, ease: "power2.out", onUpdate: syncRig }, 0.78)
      .to(rig, { spotMultiplier: 0.22, exposure: 0.48, beamBoost: 0.03, duration: 0.05, ease: "power1.in", onUpdate: syncRig }, 0.84)
      .to(rig, { spotMultiplier: 1.38, exposure: 1.14, ambientScale: 1.0, beamBoost: 0.17, duration: 0.38, ease: "power3.out", onUpdate: syncRig }, 0.89)
      .to(rig, { spotMultiplier: 1.02, exposure: 1.08, beamBoost: 0.02, duration: 0.40, ease: "power2.inOut", onUpdate: syncRig }, 1.27);

    tl.to(rig, { spotOffsetX: 0.34, spotOffsetZ: 0.30, slicePower: 0.0, duration: 0.70, ease: "power2.inOut", onUpdate: syncRig }, 0.82)
      .to(rig, { spotOffsetX: 0, spotOffsetZ: 0, duration: 0.40, ease: "power2.out", onUpdate: syncRig }, 1.52);

    /* Act 3 (1.50s – 2.74s): Wide sculptural 3D crane-and-orbit arc + tactile book settle onto blotter */
    tl.to(cam, {
      px: 0.56, py: 4.46, pz: 5.38, tx: -0.22, ty: 0.48, tz: -0.28, fov: 30,
      duration: 0.68, ease: "power2.inOut", onUpdate: syncCamera
    }, 1.50)
      .to(cam, {
        px: rest.px, py: rest.py, pz: rest.pz,
        tx: rest.tx, ty: rest.ty, tz: rest.tz,
        fov: rest.fov,
        duration: 0.58, ease: "power3.out", onUpdate: syncCamera
      }, 2.16);

    tl.to(rig, { bookYaw: 0, bookLift: 0, duration: 1.04, ease: "power3.out", onUpdate: syncRig }, 1.56);

    if (reticleFrame) tl.to(reticleFrame, { scale: 0.985, opacity: 0, duration: 0.38, ease: "power2.in" }, 2.20);
    if (reticleLabel) tl.to(reticleLabel, { opacity: 0, duration: 0.32, ease: "power2.in" }, 2.18);

    /* Act 4 (2.74s – 3.22s): Poised gallery hold on full-bleed darkroom monograph */
    /* Act 5 (3.22s – 3.84s): Zero-distortion dock directly into full-bleed darkroom hero stage */
    tl.call(() => {
      scene("rest");
      skip.hidden = true;
    }, null, 3.22);

    tl.to(dock, {
      p: 1,
      duration: 0.62,
      ease: "power3.inOut",
      onUpdate: () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const sx = initW > 0 ? vw / initW : 1;
        const sy = initH > 0 ? vh / initH : 1;
        const targetL = slotRect.left * sx;
        const targetT = slotRect.top * sy;
        const targetW = slotRect.width * sx;
        const targetH = slotRect.height * sy;
        const p = dock.p;
        const fx = targetL * p;
        const fy = targetT * p;
        const fw = vw + (targetW - vw) * p;
        const fh = vh + (targetH - vh) * p;
        const right = Math.max(0, vw - fx - fw);
        const bottom = Math.max(0, vh - fy - fh);
        stage.style.clipPath = `inset(${fy.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${fx.toFixed(1)}px)`;
        engine?.setViewportFrame(fx, fy, fw, fh, vw, vh);
      }
    }, 3.22);

    if (heroCopy) {
      tl.to(heroCopy, { opacity: 1, y: 0, duration: 0.50, ease: "power3.out" }, 3.36);
    }
  }

  function triggerReplay() {
    if (!engine || intro || isTransitioning || !permitted()) return;
    const startReplay = () => {
      if (window.scrollY > 12) window.scrollTo({ top: 0, behavior: "instant" });
      const slotRect = stage.getBoundingClientRect();
      if (slotRect.width > 160 && slotRect.height > 160) {
        playFullEntrance(slotRect);
      }
    };
    if (inDeep) {
      exitDeepScene(() => {
        if (chapter > 0) {
          chapter = 0;
          engine.closeBookToCover(startReplay, true);
        } else {
          startReplay();
        }
      });
    } else if (chapter > 0) {
      chapter = 0;
      handlePageOverlayRect({ visible: false });
      engine.closeBookToCover(startReplay, true);
    } else {
      startReplay();
    }
  }

  async function mount(isBfCache = false) {
    if (!permitted()) { reset(); return; }
    if (engine || pending) return;
    const token = ++serial;
    pending = true;
    try {
      const replayImg = new Image();
      replayImg.src = "assets/img/screenshots/jjh-builds-replay.webp";

      const [module] = await Promise.all([
        import(library.href),
        new Promise(res => {
          if (replayImg.complete) return res();
          replayImg.onload = res;
          replayImg.onerror = res;
          setTimeout(res, 1100);
        })
      ]);
      if (token !== serial || !permitted()) return;
      const T = await module.loadThree();
      if (module.awaitFonts) await module.awaitFonts();
      if (token !== serial || !permitted()) return;

      chapters = module.PORTFOLIO_CHAPTERS || module.CHAPTERS;
      stage.hidden = false;
      hero?.classList.add("book-ready");
      document.body.classList.add("portfolio-darkroom-top");
      setBookOpenAttr(false);

      /* Measure full-bleed darkroom hero slot BEFORE switching to fixed fullscreen intro */
      const slotRect = stage.getBoundingClientRect();
      const deepLinked = Boolean(location.hash && location.hash !== "#main");
      const canFullIntro = !isBfCache && !deepLinked && window.scrollY < 120 && slotRect.width > 160 && slotRect.height > 160;

      intro = canFullIntro;
      skip.hidden = !intro;
      stage.classList.toggle("archive-intro", intro);
      scene(intro ? "entrance" : "rest");

      if (!stageParticles && stageParticleCanvas && typeof window.__jjhMountStageParticles === "function") {
        stageParticles = window.__jjhMountStageParticles(stageParticleCanvas);
      }

      engine = module.createBook(T, replayImg, {
        edition: "portfolio",
        stageShell: stage,
        webglHost: host,
        replayVideo: deepVideo,
        syncUI,
        goToChapter,
        enterDeepScene,
        onPageOverlayRect: handlePageOverlayRect,
        markInteracted() { lastInteraction = performance.now(); },
        get lastInteractionAt() { return lastInteraction; },
        get currentChapter() { return chapter; },
        get inDeepScene() { return inDeep; },
        get isTransitioning() { return isTransitioning; },
        set isTransitioning(v) { isTransitioning = v; }
      });
      delete document.documentElement.dataset.archiveLoading;

      window.__jjhOpeningBook = {
        get chapter() { return chapter; },
        get inDeep() { return inDeep; },
        get isTransitioning() { return isTransitioning; },
        get intro() { return intro; },
        get hasThree() { return Boolean(window.THREE); },
        get pageOverlayVisible() { return pageOverlayVisible; },
        get signatureState() { return engine ? engine.getSignatureState() : "none"; },
        get orbit() { return engine ? engine.getOrbitState() : { yaw: 0, pitch: 0 }; }
      };

      if (intro) {
        playFullEntrance(slotRect);
      } else {
        engine.snapToRest();
        syncUI();
      }
    } catch {
      if (serial === token) reset();
    } finally {
      if (serial === token) pending = false;
    }
  }

  /* Controls & keyboard shortcuts */
  if (openBookBtn) {
    openBookBtn.addEventListener("click", event => {
      event.preventDefault();
      goToChapter(1);
    });
  }
  railBtns.forEach(btn => {
    btn.addEventListener("click", () => goToChapter(Number(btn.getAttribute("data-home-chapter"))));
  });
  if (prevBtn) prevBtn.addEventListener("click", () => goToChapter(chapter - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => goToChapter(chapter + 1));
  if (enterDeepBtn) enterDeepBtn.addEventListener("click", () => enterDeepScene());
  if (replaySigBtn) replaySigBtn.addEventListener("click", () => engine?.triggerSignature(false));
  if (deepReplaySigBtn) deepReplaySigBtn.addEventListener("click", () => engine?.triggerSignature(false));
  if (deepCloseBtn) deepCloseBtn.addEventListener("click", () => exitDeepScene());
  if (deepGoCh2Btn) deepGoCh2Btn.addEventListener("click", () => goToChapter(2));

  replayIntroBtns.forEach(btn => {
    btn.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      triggerReplay();
    });
  });

  if (deepVideo && deepVideoToggle) {
    deepVideoToggle.addEventListener("click", () => {
      if (reduced.matches) return;
      if (deepVideo.paused) {
        deepVideo.muted = true;
        deepVideo.play().catch(() => {});
        deepVideoToggle.textContent = "暂停回放";
      } else {
        deepVideo.pause();
        deepVideoToggle.textContent = "播放回放";
      }
    });
  }
  if (deepVideo && deepVideoRestart) {
    deepVideoRestart.addEventListener("click", () => {
      if (reduced.matches) return;
      deepVideo.currentTime = 0;
      deepVideo.muted = true;
      deepVideo.play().catch(() => {});
      if (deepVideoToggle) deepVideoToggle.textContent = "暂停回放";
    });
  }

  skip.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    settle(true);
  });
  stage.addEventListener("click", event => {
    if (intro) {
      event.preventDefault();
      event.stopPropagation();
      settle(true);
    }
  }, true);

  document.addEventListener("keydown", event => {
    if (document.body.classList.contains("cmdk-open")) return;
    if (intro && ["Escape", "Tab"].includes(event.key)) {
      event.preventDefault();
      settle(true);
      return;
    }
    if (!engine || stage.hidden) return;
    if (event.key === "Escape" && inDeep) {
      event.preventDefault();
      exitDeepScene();
    } else if (!inDeep && !isTransitioning && window.scrollY < window.innerHeight * 0.6) {
      if (document.activeElement && document.activeElement.closest("input, textarea, select")) return;
      if (event.key === "ArrowRight" && chapter < chapters.length - 1) {
        event.preventDefault();
        goToChapter(chapter + 1);
      } else if (event.key === "ArrowLeft" && chapter > 0) {
        event.preventDefault();
        goToChapter(chapter - 1);
      } else if (event.key === "Enter" && document.activeElement === document.body) {
        event.preventDefault();
        if (chapter === 0) goToChapter(1);
        else enterDeepScene();
      }
    }
  });

  window.addEventListener("pagehide", reset);
  window.addEventListener("pageshow", event => mount(Boolean(event.persisted)));
  document.addEventListener("jjh:motionchange", () => mount(false));
  desktop.addEventListener("change", () => mount(false));
  reduced.addEventListener("change", () => mount(false));
  mount(false);
})();
