(() => {
  const stage = document.querySelector("#archive-stage");
  if (!stage) return;
  const host = stage.querySelector(".archive-canvas");
  const stageParticleCanvas = stage.querySelector(".stage-ambient-particles");
  const coverSheet = stage.querySelector("#archive-cover-sheet");
  const pageSheet = stage.querySelector("#archive-page-sheet");
  const turnSheet = stage.querySelector("#archive-turn-sheet");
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

  const library = new URL("platform-book-engine.js", document.currentScript.src);
  const desktop = matchMedia("(min-width:860px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");

  const SHEET_W = 820;
  const SHEET_H = 1060;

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
  let introBeat = "idle";
  let introTimeline = null;
  let coverSheetVisible = false;
  let pageOverlayVisible = false;
  let turnSheetVisible = false;
  let renderedSheetChapter = -1;
  let renderedTurnChapter = -1;
  let available = document.documentElement.dataset.archiveLoading ? true : undefined;
  let lastInteraction = performance.now();

  function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* Exact closed-form 2D projective homography mapping (0,0)-(W,H) -> projected 3D screen quad [TL, TR, BL, BR] */
  function computeHomographyMatrix3d(W, H, pts) {
    const x0 = pts[0][0], y0 = pts[0][1];
    const x1 = pts[1][0], y1 = pts[1][1];
    const x2 = pts[2][0], y2 = pts[2][1];
    const x3 = pts[3][0], y3 = pts[3][1];

    const dx1 = x1 - x3, dy1 = y1 - y3;
    const dx2 = x2 - x3, dy2 = y2 - y3;
    const sx = x0 - x1 + x3 - x2;
    const sy = y0 - y1 + y3 - y2;
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-4) return null;

    const gu = (sx * dy2 - dx2 * sy) / det;
    const hv = (dx1 * sy - sx * dy1) / det;
    const au = x1 - x0 + gu * x1;
    const bv = x2 - x0 + hv * x2;
    const du = y1 - y0 + gu * y1;
    const ev = y2 - y0 + hv * y2;

    const a = au / W, b = bv / H, c = x0;
    const d = du / W, e = ev / H, f = y0;
    const g = gu / W, h = hv / H;

    if (![a, b, c, d, e, f, g, h].every(Number.isFinite)) return null;
    return `matrix3d(${a.toFixed(6)},${d.toFixed(6)},0,${g.toFixed(8)},${b.toFixed(6)},${e.toFixed(6)},0,${h.toFixed(8)},0,0,1,0,${c.toFixed(3)},${f.toFixed(3)},0,1)`;
  }

  function applySurfaceMatrix(el, surf) {
    if (!el) return false;
    if (!surf || !surf.pts || surf.opacity <= 0.015) {
      if (!el.hidden) el.hidden = true;
      return false;
    }
    const m = computeHomographyMatrix3d(SHEET_W, SHEET_H, surf.pts);
    if (!m) {
      if (!el.hidden) el.hidden = true;
      return false;
    }
    el.style.transform = m;
    el.style.opacity = Math.min(1, surf.opacity).toFixed(3);
    if (el.hidden) el.hidden = false;
    return true;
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
  }

  function buildPageMarkup(chIdx) {
    const ch = chapters[chIdx];
    if (!ch) return "";
    const bodyHtml = (ch.paragraphs && ch.paragraphs.length)
      ? ch.paragraphs.map(p => `<p class="sheet-para">${escapeHtml(p)}</p>`).join("")
      : (ch.bullets || []).map(pair => `<div class="sheet-row"><strong>${escapeHtml(pair[0])}</strong><span>${escapeHtml(pair[1])}</span></div>`).join("");

    return (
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
      `</footer>`
    );
  }

  function renderPageSheet(el, chIdx, isTurn) {
    if (!el || !chapters[chIdx]) return;
    if (isTurn) {
      if (renderedTurnChapter === chIdx) return;
      renderedTurnChapter = chIdx;
    } else {
      if (renderedSheetChapter === chIdx) return;
      renderedSheetChapter = chIdx;
    }
    el.innerHTML = buildPageMarkup(chIdx);
  }

  function handleSurfaceMatrices(payload) {
    if (!payload) return;
    coverSheetVisible = applySurfaceMatrix(coverSheet, payload.cover);

    if (payload.leftPage && payload.leftPage.chapter) {
      renderPageSheet(pageSheet, payload.leftPage.chapter, false);
      pageOverlayVisible = applySurfaceMatrix(pageSheet, payload.leftPage);
    } else {
      pageOverlayVisible = applySurfaceMatrix(pageSheet, null);
    }

    if (payload.turnBack && payload.turnBack.chapter) {
      renderPageSheet(turnSheet, payload.turnBack.chapter, true);
      turnSheetVisible = applySurfaceMatrix(turnSheet, payload.turnBack);
    } else {
      turnSheetVisible = applySurfaceMatrix(turnSheet, null);
    }

    /* Keep floating darkroom particles strictly outside active reading typography bounds */
    const activeBounds = (pageOverlayVisible && payload.leftPage?.bounds)
      || (coverSheetVisible && payload.cover?.bounds)
      || null;
    stageParticles?.setExcludeRect(activeBounds);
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
        ? "走近雕花与「工匠」 →"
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
        hudStatus.innerHTML = `<strong>01 卷首自述 · 六层镂空纸雕</strong> · 拖动观察雕花影子与「工匠」粒子 · 点击纸雕走入深层`;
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

  function syncDarkroomHeader() {
    if (!document.body.classList.contains("portfolio-darkroom-top")) {
      document.body.classList.remove("portfolio-darkroom-header");
      return;
    }
    const threshold = Math.max(180, (stage.offsetHeight || 720) - 180);
    document.body.classList.toggle("portfolio-darkroom-header", window.scrollY < threshold);
  }

  /* Settle cleanly into the OPEN interactive Chapter 01 book (both on intro completion AND instant skip!) */
  function settle(focus = false) {
    const wasIntro = intro;
    timers.forEach(clearTimeout);
    timers = [];
    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }
    intro = false;
    introBeat = "complete";
    chapter = 1;
    inDeep = false;
    isTransitioning = false;
    queuedChapter = null;
    stage.classList.remove("archive-intro");
    clearIntroStyles();
    skip.hidden = true;
    scene("book-open");
    if (wasIntro && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    document.body.classList.add("portfolio-darkroom-top");
    syncDarkroomHeader();
    engine?.snapToOpen(1, false);
    syncUI();
    stageParticles?.sync();
    if (focus && enterDeepBtn) enterDeepBtn.focus({ preventScroll: true });
  }

  function reset() {
    delete document.documentElement.dataset.archiveLoading;
    document.body.classList.remove("portfolio-darkroom-top", "portfolio-darkroom-header");
    serial++;
    pending = false;
    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }
    timers.forEach(clearTimeout);
    timers = [];
    intro = false;
    introBeat = "idle";
    inDeep = false;
    isTransitioning = false;
    queuedChapter = null;
    chapter = 0;
    renderedSheetChapter = -1;
    renderedTurnChapter = -1;
    pauseDeepVideo();
    stage.classList.remove("archive-intro");
    clearIntroStyles();
    handleSurfaceMatrices({ cover: null, leftPage: null, turnBack: null });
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

  /* =========================================================================
     9.0-SECOND REFERENCE-GRAMMAR CINEMATIC OPENING SEQUENCE
     1) Blackout -> sudden original main lamp ignition on closed book (0.00–1.45s)
     2) Steady camera -> weighted physical cover lift & fall (1.45–3.05s, 1.60s)
     3) Steady camera -> 6-layer filigree papercraft spring-pop & card lock rebound (3.05–3.65s, 0.60s)
     4) Steady camera -> main lamp shadow-walk across intricate filigree cutouts (3.65–5.85s, 2.20s)
     5) Crisp camera push-through original chamfered-octagonal portal wipe -> decelerated emerge & full-bleed dock (5.85–8.85s)
     6) Settles OPEN on Chapter 01 interactive darkroom book -> triggers 「工匠」 particle signature!
     ========================================================================= */
  function playFullEntrance(slotRect) {
    const gsap = window.gsap;
    if (!gsap || !engine) {
      timers.push(setTimeout(() => settle(false), 1200));
      return;
    }

    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }
    timers.forEach(clearTimeout);
    timers = [];

    intro = true;
    introBeat = "blackout";
    chapter = 0;
    inDeep = false;
    isTransitioning = false;
    skip.hidden = false;
    if (reticle) reticle.hidden = true;
    stage.classList.add("archive-intro");
    stage.style.clipPath = "";
    scene("entrance");

    engine.prepareIntroClosed();
    engine.clearViewportFrame();
    engine.resize();
    stageParticles?.sync();

    const initW = window.innerWidth;
    const initH = window.innerHeight;
    const closedPose = engine.getRestPose();
    const openPose = engine.getOpenPose();

    const cam = {
      px: closedPose.px, py: closedPose.py, pz: closedPose.pz,
      tx: closedPose.tx, ty: closedPose.ty, tz: closedPose.tz,
      fov: closedPose.fov
    };
    const rig = {
      active: true,
      spotMultiplier: 0.0,
      spotOffsetX: 0.0,
      spotOffsetZ: 0.0,
      spotPosOffsetX: 0.0,
      spotPosOffsetZ: 0.0,
      slicePower: 0.0,
      sliceX: -2.4,
      sliceY: 1.2,
      sliceZ: 1.6,
      bookYaw: 0.0,
      bookLift: 0.0,
      beamBoost: 0.0,
      exposure: 0.02,
      ambientScale: 0.0
    };
    const bookAnim = { coverU: 0, popP: 0 };
    const dock = { p: 0 };

    engine.setCameraPose(cam);
    engine.setEntranceRig(rig);

    function syncCamera() { engine?.setCameraPose(cam); }
    function syncRig() { engine?.setEntranceRig(rig); }

    const tl = gsap.timeline({ onComplete: () => settle(false) });
    introTimeline = tl;

    /* Beat 1 (0.00s – 1.45s): Pitch darkness -> sudden crisp main lamp ignition on closed monograph */
    tl.call(() => { introBeat = "lamp-ignition"; scene("lamp-on"); }, null, 0.36);
    tl.to(rig, {
      spotMultiplier: 1.24, exposure: 1.12, ambientScale: 1.0, beamBoost: 0.14,
      duration: 0.10, ease: "power3.out", onUpdate: syncRig
    }, 0.36)
      .to(rig, {
        spotMultiplier: 1.02, exposure: 1.06, beamBoost: 0.02,
        duration: 0.36, ease: "power2.out", onUpdate: syncRig
      }, 0.46);

    /* Beat 2 (1.45s – 3.05s, 1.60s): Steady camera -> weighted physical cover lift & fall (live matrix3d text rides cover!) */
    tl.call(() => { introBeat = "weighted-flip"; chapter = 1; scene("book-open"); }, null, 1.45);
    tl.to(bookAnim, {
      coverU: 1,
      duration: 1.60,
      ease: "none",
      onUpdate: () => engine?.setIntroCoverProgress(bookAnim.coverU)
    }, 1.45);
    /* Minimal lateral framing glide keeping the spreading book centered without distracting camera shake */
    tl.to(cam, {
      px: openPose.px, py: openPose.py, pz: openPose.pz,
      tx: openPose.tx, ty: openPose.ty, tz: openPose.tz,
      duration: 1.55, ease: "power2.inOut", onUpdate: syncCamera
    }, 1.48);

    /* Beat 3 (3.05s – 3.65s, 0.60s): Steady camera -> 6-layer filigree springs up with heavy-cardstock lock rebound! */
    tl.call(() => { introBeat = "papercraft-pop"; }, null, 3.05);
    tl.to(bookAnim, {
      popP: 1,
      duration: 0.60,
      ease: "back.out(1.75)",
      onUpdate: () => engine?.setIntroPapercraftPop(bookAnim.popP)
    }, 3.05);

    /* Beat 4 (3.65s – 5.85s, 2.20s): Steady camera -> main lamp shadow-walk painting intricate filigree lace shadows */
    tl.call(() => { introBeat = "shadow-walk"; }, null, 3.65);
    tl.to(rig, {
      spotOffsetX: -0.45, spotOffsetZ: -0.42, spotPosOffsetX: -0.22, spotPosOffsetZ: -0.14,
      spotMultiplier: 1.16, beamBoost: 0.08,
      duration: 0.72, ease: "sine.inOut", onUpdate: syncRig
    }, 3.65)
      .to(rig, {
        spotOffsetX: 1.18, spotOffsetZ: 0.56, spotPosOffsetX: 0.28, spotPosOffsetZ: 0.16,
        spotMultiplier: 1.22,
        duration: 1.10, ease: "sine.inOut", onUpdate: syncRig
      }, 4.37)
      .to(rig, {
        spotOffsetX: 0.42, spotOffsetZ: 0.12, spotPosOffsetX: 0.0, spotPosOffsetZ: 0.0,
        spotMultiplier: 1.04, beamBoost: 0.02,
        duration: 0.45, ease: "power2.out", onUpdate: syncRig
      }, 5.47);

    /* Beat 5 (5.85s – 8.85s): Decisive push-through original chamfered-octagonal portal wipe -> decelerated emerge & dock */
    tl.call(() => { introBeat = "portal-push"; scene("deep"); }, null, 5.85);
    /* 5a: Surge forward cleanly straight through Layers 1 -> 2 -> 3 -> 4 (filigree walls sweep past both viewport edges!) */
    tl.to(cam, {
      px: 1.52, py: 1.24, pz: 1.62,
      tx: 1.52, ty: 0.96, tz: -0.48,
      fov: 35,
      duration: 0.62, ease: "power2.in", onUpdate: syncCamera
    }, 5.85)
      .to(cam, {
        px: 1.52, py: 1.06, pz: -0.16,
        tx: 1.52, ty: 0.96, tz: -1.40,
        fov: 44,
        duration: 0.52, ease: "power2.out", onUpdate: syncCamera
      }, 6.47);

    /* 5b: Luminous backlit filigree peak inside the hollow depth sanctuary */
    tl.to(rig, { exposure: 1.26, slicePower: 1.8, sliceX: 1.52, sliceY: 1.05, sliceZ: -0.85, duration: 0.24, ease: "power2.out", onUpdate: syncRig }, 6.82)
      .to(rig, { exposure: 1.06, slicePower: 0.0, duration: 0.48, ease: "power2.inOut", onUpdate: syncRig }, 7.06);

    /* 5c: Silky decelerated emerge back out to full-bleed darkroom reading pose + synchronized viewport dock */
    tl.call(() => {
      introBeat = "dock-open";
      scene("book-open");
      skip.hidden = true;
    }, null, 7.22);

    tl.to(cam, {
      px: openPose.px, py: openPose.py, pz: openPose.pz,
      tx: openPose.tx, ty: openPose.ty, tz: openPose.tz,
      fov: openPose.fov,
      duration: 1.58, ease: "power3.out", onUpdate: syncCamera
    }, 7.22);

    tl.to(dock, {
      p: 1,
      duration: 0.88,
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
    }, 7.95);
  }

  function triggerReplay() {
    if (!engine || intro || !permitted()) return;
    const startReplay = () => {
      if (window.scrollY > 12) window.scrollTo({ top: 0, behavior: "instant" });
      const slotRect = stage.getBoundingClientRect();
      if (slotRect.width > 160 && slotRect.height > 160) {
        playFullEntrance(slotRect);
      }
    };
    if (inDeep) {
      exitDeepScene(startReplay);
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
      syncDarkroomHeader();
      setBookOpenAttr(false);

      /* Measure full-bleed darkroom hero slot BEFORE switching to fixed fullscreen intro */
      const slotRect = stage.getBoundingClientRect();
      const deepLinked = Boolean(location.hash && location.hash !== "#main");
      const canFullIntro = !isBfCache && !deepLinked && window.scrollY < 120 && slotRect.width > 160 && slotRect.height > 160;

      intro = canFullIntro;
      skip.hidden = !intro;
      stage.classList.toggle("archive-intro", intro);
      scene(intro ? "entrance" : "book-open");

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
        onSurfaceMatrices: handleSurfaceMatrices,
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
        get introBeat() { return introBeat; },
        get introTime() { return introTimeline ? Number(introTimeline.time().toFixed(3)) : -1; },
        get introDuration() { return introTimeline ? Number(introTimeline.duration().toFixed(3)) : 0; },
        get hasThree() { return Boolean(window.THREE); },
        get papercraftLayers() { return engine ? engine.getPapercraftLayerCount() : 0; },
        get coverSheetVisible() { return coverSheetVisible; },
        get pageOverlayVisible() { return pageOverlayVisible; },
        get turnSheetVisible() { return turnSheetVisible; },
        get signatureState() { return engine ? engine.getSignatureState() : "none"; },
        get orbit() { return engine ? engine.getOrbitState() : { yaw: 0, pitch: 0 }; }
      };

      if (intro) {
        playFullEntrance(slotRect);
      } else {
        /* When fullscreen takeover is bypassed (BFCache / #hash / scrolled), land cleanly on open interactive Ch01 book */
        chapter = 1;
        scene("book-open");
        engine.snapToOpen(1, true);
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

  window.addEventListener("scroll", syncDarkroomHeader, { passive: true });
  window.addEventListener("pagehide", reset);
  window.addEventListener("pageshow", event => mount(Boolean(event.persisted)));
  document.addEventListener("jjh:motionchange", () => mount(false));
  desktop.addEventListener("change", () => mount(false));
  reduced.addEventListener("change", () => mount(false));
  mount(false);
})();
