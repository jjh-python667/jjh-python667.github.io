(() => {
  const stage = document.querySelector("#archive-stage");
  if (!stage) return;
  const host = stage.querySelector(".archive-canvas");
  const hero = stage.closest(".platform-hero");
  const heroCopy = hero?.querySelector(".hero-copy");
  const skip = stage.querySelector(".archive-skip");
  const open = stage.querySelector(".archive-open");
  const replayBtn = stage.querySelector(".archive-replay-intro");
  const reticle = stage.querySelector(".archive-reticle");
  const shutterTop = reticle?.querySelector(".s-top");
  const shutterBot = reticle?.querySelector(".s-bot");
  const scanLine = reticle?.querySelector(".archive-reticle-scan");
  const reticleFrame = reticle?.querySelector(".archive-reticle-frame");
  const reticleLabel = reticle?.querySelector(".archive-reticle-label");
  const library = new URL("platform-book-engine.js", document.currentScript.src);
  const desktop = matchMedia("(min-width:860px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let engine, pending = false, serial = 0, chapter = 0, timers = [], intro = false, introTimeline = null;
  let available = document.documentElement.dataset.archiveLoading ? true : undefined;
  let lastInteraction = performance.now();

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
    hero.dataset.scene = name;
  }

  function clearIntroStyles() {
    stage.style.clipPath = "";
    stage.style.transform = "";
    stage.style.willChange = "";
    stage.style.opacity = "";
    if (heroCopy) {
      heroCopy.style.transform = "";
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
    scene("rest");
    engine?.snapToRest();
    if (focus) open.focus({ preventScroll: true });
  }

  function reset() {
    delete document.documentElement.dataset.archiveLoading;
    serial++;
    pending = false;
    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }
    timers.forEach(clearTimeout);
    timers = [];
    intro = false;
    stage.classList.remove("archive-intro");
    clearIntroStyles();
    skip.hidden = true;
    engine?.dispose();
    engine = null;
    stage.hidden = true;
    hero.classList.remove("book-ready");
    delete hero.dataset.scene;
    chapter = 0;
  }

  function enter() {
    if (intro) { settle(true); return; }
    if (!engine || chapter) return;
    chapter = 1;
    scene("book-open");
    const token = serial;
    engine.openCoverToChapter(1, () => {
      if (serial === token) location.assign(open.href);
    });
  }

  function playFullEntrance(slotRect) {
    const gsap = window.gsap;
    if (!gsap || !engine) {
      timers.push(setTimeout(() => scene("lamp-on"), 260), setTimeout(() => settle(), 2600));
      return;
    }

    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }
    timers.forEach(clearTimeout);
    timers = [];

    intro = true;
    skip.hidden = false;
    stage.classList.add("archive-intro");
    stage.style.clipPath = "";
    scene("entrance");
    engine.clearViewportFrame();
    engine.resize();

    const initW = window.innerWidth;
    const initH = window.innerHeight;
    const rest = engine.getRestPose();

    /* Act 1 start: intimate low macro angle grazing the 4 gilded spine bands & CNC lamp out of pitch darkness */
    const cam = {
      px: -1.88, py: 1.92, pz: 3.92,
      tx: -0.78, ty: 0.34, tz: -0.22,
      fov: 24
    };
    const rig = {
      active: true,
      spotMultiplier: 0.0,
      spotOffsetX: -1.68,
      spotOffsetZ: -0.78,
      slicePower: 0.0,
      sliceX: -2.5,
      sliceY: 0.85,
      sliceZ: 2.1,
      bookYaw: -0.14,
      bookLift: 0.072,
      beamBoost: 0.0,
      exposure: 0.24,
      ambientScale: 0.06
    };
    const dock = { p: 0 };

    engine.setCameraPose(cam);
    engine.setEntranceRig(rig);

    if (heroCopy) {
      gsap.set(heroCopy, { opacity: 0, y: 16 });
    }

    if (reticle) {
      reticle.hidden = false;
      gsap.set(reticle, { opacity: 1 });
      if (shutterTop) gsap.set(shutterTop, { yPercent: 0 });
      if (shutterBot) gsap.set(shutterBot, { yPercent: 0 });
      if (scanLine) gsap.set(scanLine, { y: window.innerHeight * 0.5, scaleX: 0.06, opacity: 0, transformOrigin: "50% 50%" });
      if (reticleFrame) gsap.set(reticleFrame, { opacity: 0, scale: 1.035 });
      if (reticleLabel) gsap.set(reticleLabel, { opacity: 0, y: 8 });
    }

    function syncCamera() { engine?.setCameraPose(cam); }
    function syncRig() { engine?.setEntranceRig(rig); }

    const tl = gsap.timeline({
      onComplete: () => settle(false)
    });
    introTimeline = tl;

    /* Act 1 (0.00s – 0.96s): Obsidian silence -> optical shutter parts -> titanium calibration beam scans the gilded spine */
    if (scanLine) {
      tl.to(scanLine, { opacity: 0.95, scaleX: 1, duration: 0.26, ease: "power2.out" }, 0.02)
        .to(scanLine, { y: window.innerHeight * 0.14, duration: 0.34, ease: "power2.inOut" }, 0.24)
        .to(scanLine, { y: window.innerHeight * 0.86, opacity: 0.55, duration: 0.52, ease: "power2.inOut" }, 0.58)
        .to(scanLine, { opacity: 0, duration: 0.24, ease: "power2.in" }, 1.10);
    }
    if (shutterTop && shutterBot) {
      tl.to(shutterTop, { yPercent: -104, duration: 0.68, ease: "power3.inOut" }, 0.14)
        .to(shutterBot, { yPercent: 104, duration: 0.68, ease: "power3.inOut" }, 0.14);
    }
    if (reticleFrame) {
      tl.to(reticleFrame, { opacity: 1, scale: 1, duration: 0.60, ease: "power2.out" }, 0.26);
    }
    if (reticleLabel) {
      tl.to(reticleLabel, { opacity: 1, y: 0, duration: 0.44, ease: "power2.out" }, 0.34);
    }

    /* Titanium rim light sweeps up the 4 raised spine bands & flashes the CNC lamp collar out of darkness */
    tl.to(rig, {
      slicePower: 4.4, sliceX: -1.1, sliceY: 1.55, sliceZ: -1.65,
      exposure: 0.42, ambientScale: 0.16,
      duration: 0.84, ease: "power2.inOut", onUpdate: syncRig
    }, 0.12);
    tl.to(cam, {
      px: -1.48, py: 2.38, pz: 4.35, tx: -0.58, ty: 0.42, tz: -0.22,
      duration: 0.88, ease: "power1.inOut", onUpdate: syncCamera
    }, 0.08);

    /* Act 2 (0.96s – 1.92s): Precision optical relay ignition -> warm gold volumetric burst -> rolling foil glint across cover */
    tl.call(() => scene("lamp-on"), null, 0.96);
    tl.to(rig, { spotMultiplier: 0.72, exposure: 0.78, beamBoost: 0.09, duration: 0.07, ease: "power2.out", onUpdate: syncRig }, 0.96)
      .to(rig, { spotMultiplier: 0.20, exposure: 0.46, beamBoost: 0.03, duration: 0.06, ease: "power1.in", onUpdate: syncRig }, 1.03)
      .to(rig, { spotMultiplier: 1.36, exposure: 1.14, ambientScale: 1.0, beamBoost: 0.17, duration: 0.44, ease: "power3.out", onUpdate: syncRig }, 1.09)
      .to(rig, { spotMultiplier: 1.02, exposure: 1.08, beamBoost: 0.02, duration: 0.48, ease: "power2.inOut", onUpdate: syncRig }, 1.53);

    tl.to(rig, { spotOffsetX: 0.36, spotOffsetZ: 0.32, slicePower: 0.0, duration: 0.86, ease: "power2.inOut", onUpdate: syncRig }, 1.00)
      .to(rig, { spotOffsetX: 0, spotOffsetZ: 0, duration: 0.48, ease: "power2.out", onUpdate: syncRig }, 1.86);

    /* Act 3 (1.88s – 3.32s): Wide sculptural 3D crane-and-orbit arc + tactile book alignment settle onto blotter */
    tl.to(cam, {
      px: 0.56, py: 4.68, pz: 5.72, tx: -0.22, ty: 0.56, tz: -0.34, fov: 31,
      duration: 0.82, ease: "power2.inOut", onUpdate: syncCamera
    }, 1.88)
      .to(cam, {
        px: rest.px, py: rest.py, pz: rest.pz,
        tx: rest.tx, ty: rest.ty, tz: rest.tz,
        fov: rest.fov,
        duration: 0.66, ease: "power3.out", onUpdate: syncCamera
      }, 2.68);

    tl.to(rig, { bookYaw: 0, bookLift: 0, duration: 1.24, ease: "power3.out", onUpdate: syncRig }, 1.98);

    if (reticleFrame) {
      tl.to(reticleFrame, { scale: 0.982, opacity: 0, duration: 0.46, ease: "power2.in" }, 2.66);
    }
    if (reticleLabel) {
      tl.to(reticleLabel, { opacity: 0, duration: 0.36, ease: "power2.in" }, 2.64);
    }

    /* Act 4 (3.32s – 3.98s): Poised 0.66s gallery hold on illuminated monograph, CNC lamp & drifting beam dust */
    /* Act 5 (3.98s – 4.82s): Zero-distortion viewport dock into hero slot + synchronized left hero-copy arrival */
    tl.call(() => {
      scene("rest");
      skip.hidden = true;
    }, null, 3.98);

    tl.to(dock, {
      p: 1,
      duration: 0.84,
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
        const rad = (16 * p).toFixed(2);
        stage.style.clipPath = `inset(${fy.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${fx.toFixed(1)}px round ${rad}px)`;
        engine?.setViewportFrame(fx, fy, fw, fh, vw, vh);
      }
    }, 3.98);

    if (heroCopy) {
      tl.to(heroCopy, { opacity: 1, y: 0, duration: 0.62, ease: "power3.out" }, 4.18);
    }
  }

  function triggerReplay() {
    if (!engine || intro || chapter || !permitted()) return;
    if (window.scrollY > 12) window.scrollTo({ top: 0, behavior: "instant" });
    const slotRect = stage.getBoundingClientRect();
    if (slotRect.width > 160 && slotRect.height > 160) {
      playFullEntrance(slotRect);
    }
  }

  async function mount(isBfCache = false) {
    if (!permitted()) { reset(); return; }
    if (engine || pending) return;
    const token = ++serial;
    pending = true;
    try {
      const module = await import(library.href);
      if (token !== serial || !permitted()) return;
      const T = await module.loadThree();
      if (module.awaitFonts) await module.awaitFonts();
      if (token !== serial || !permitted()) return;

      stage.hidden = false;
      hero.classList.add("book-ready");
      /* Measure resting hero slot rect BEFORE switching into full-viewport intro */
      const slotRect = stage.getBoundingClientRect();
      const deepLinked = Boolean(location.hash && location.hash !== "#main");
      const canFullIntro = !isBfCache && !deepLinked && window.scrollY < 120 && slotRect.width > 160 && slotRect.height > 160;

      intro = canFullIntro;
      skip.hidden = !intro;
      stage.classList.toggle("archive-intro", intro);
      scene(intro ? "entrance" : "rest");

      engine = module.createBook(T, null, {
        stageShell: stage,
        webglHost: host,
        syncUI() {},
        goToChapter: enter,
        enterDeepScene: enter,
        markInteracted() { lastInteraction = performance.now(); },
        get lastInteractionAt() { return lastInteraction; },
        get currentChapter() { return chapter; },
        inDeepScene: false,
        isTransitioning: false
      });
      delete document.documentElement.dataset.archiveLoading;

      if (intro) {
        playFullEntrance(slotRect);
      } else {
        engine.snapToRest();
      }
    } catch {
      if (serial === token) reset();
    } finally {
      if (serial === token) pending = false;
    }
  }

  open.addEventListener("click", event => {
    if (!engine || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enter();
  });
  if (replayBtn) {
    replayBtn.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      triggerReplay();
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
    if (intro && ["Escape", "Tab"].includes(event.key)) {
      event.preventDefault();
      settle(true);
    }
  });
  window.addEventListener("pagehide", reset);
  window.addEventListener("pageshow", event => mount(Boolean(event.persisted)));
  document.addEventListener("jjh:motionchange", () => mount(false));
  desktop.addEventListener("change", () => mount(false));
  reduced.addEventListener("change", () => mount(false));
  mount(false);
})();
