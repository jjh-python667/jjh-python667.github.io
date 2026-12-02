(() => {
  const stage = document.querySelector("#archive-stage");
  if (!stage) return;
  const host = stage.querySelector(".archive-canvas");
  const hero = stage.closest(".platform-hero");
  const skip = stage.querySelector(".archive-skip");
  const open = stage.querySelector(".archive-open");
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

    const rest = engine.getRestPose();
    const cam = {
      px: -1.42, py: 2.32, pz: 4.18,
      tx: -0.64, ty: 0.36, tz: -0.18,
      fov: 26
    };
    const rig = {
      active: true,
      spotMultiplier: 0.04,
      spotOffsetX: -1.55,
      spotOffsetZ: -0.45,
      slicePower: 0.0,
      sliceX: -2.5,
      sliceY: 1.15,
      sliceZ: 2.1,
      bookYaw: -0.085,
      beamBoost: 0.0
    };
    const dock = { p: 0 };

    engine.setCameraPose(cam);
    engine.setEntranceRig(rig);

    if (reticle) {
      reticle.hidden = false;
      gsap.set(reticle, { opacity: 1 });
      if (shutterTop) gsap.set(shutterTop, { yPercent: 0 });
      if (shutterBot) gsap.set(shutterBot, { yPercent: 0 });
      if (scanLine) gsap.set(scanLine, { opacity: 0, scaleX: 0.08, transformOrigin: "50% 50%" });
      if (reticleFrame) gsap.set(reticleFrame, { opacity: 0, scale: 1.03 });
      if (reticleLabel) gsap.set(reticleLabel, { opacity: 0, y: 6 });
    }

    function syncCamera() { engine?.setCameraPose(cam); }
    function syncRig() { engine?.setEntranceRig(rig); }

    const tl = gsap.timeline({
      onComplete: () => settle(false)
    });
    introTimeline = tl;

    /* Beat 1 (0.00s – 0.72s): Precision optical shutter parts + cool titanium rim slice across beveled spine */
    if (scanLine) {
      tl.to(scanLine, { opacity: 0.92, scaleX: 1, duration: 0.34, ease: "power2.out" }, 0.04)
        .to(scanLine, { opacity: 0, duration: 0.36, ease: "power2.in" }, 0.42);
    }
    if (shutterTop && shutterBot) {
      tl.to(shutterTop, { yPercent: -104, duration: 0.64, ease: "power3.inOut" }, 0.14)
        .to(shutterBot, { yPercent: 104, duration: 0.64, ease: "power3.inOut" }, 0.14);
    }
    if (reticleFrame) {
      tl.to(reticleFrame, { opacity: 1, scale: 1, duration: 0.56, ease: "power2.out" }, 0.24);
    }
    if (reticleLabel) {
      tl.to(reticleLabel, { opacity: 1, y: 0, duration: 0.42, ease: "power2.out" }, 0.30);
    }

    tl.to(rig, { slicePower: 2.5, sliceX: 1.4, sliceY: 1.4, sliceZ: 1.5, duration: 0.72, ease: "power2.inOut", onUpdate: syncRig }, 0.10);
    tl.to(cam, { px: -1.04, py: 2.72, pz: 4.48, tx: -0.48, ty: 0.38, tz: -0.14, duration: 0.72, ease: "power1.inOut", onUpdate: syncCamera }, 0.08);

    /* Beat 2 (0.72s – 1.62s): Precision optical lamp ignition + metallic gold-foil sweep across cover */
    tl.call(() => scene("lamp-on"), null, 0.72);
    tl.to(rig, { spotMultiplier: 0.52, duration: 0.08, ease: "power2.out", onUpdate: syncRig }, 0.72)
      .to(rig, { spotMultiplier: 0.26, duration: 0.06, ease: "power1.in", onUpdate: syncRig }, 0.80)
      .to(rig, { spotMultiplier: 1.18, beamBoost: 0.07, duration: 0.46, ease: "power3.out", onUpdate: syncRig }, 0.86)
      .to(rig, { spotMultiplier: 1.0, beamBoost: 0.0, duration: 0.42, ease: "power2.inOut", onUpdate: syncRig }, 1.32);

    tl.to(rig, { spotOffsetX: 0.22, spotOffsetZ: 0.08, slicePower: 0.0, duration: 0.78, ease: "power2.inOut", onUpdate: syncRig }, 0.76)
      .to(rig, { spotOffsetX: 0, spotOffsetZ: 0, duration: 0.42, ease: "power2.out", onUpdate: syncRig }, 1.54);

    /* Beat 3 (1.52s – 2.92s): Silky architectural crane-and-orbit to 3/4 reading gallery framing + book alignment */
    tl.to(cam, {
      px: rest.px, py: rest.py, pz: rest.pz,
      tx: rest.tx, ty: rest.ty, tz: rest.tz,
      fov: rest.fov,
      duration: 1.40,
      ease: "power3.inOut",
      onUpdate: syncCamera
    }, 1.52);
    tl.to(rig, { bookYaw: 0, duration: 1.18, ease: "power3.out", onUpdate: syncRig }, 1.62);

    if (reticleFrame) {
      tl.to(reticleFrame, { scale: 0.985, opacity: 0, duration: 0.48, ease: "power2.in" }, 2.38);
    }
    if (reticleLabel) {
      tl.to(reticleLabel, { opacity: 0, duration: 0.36, ease: "power2.in" }, 2.36);
    }

    /* Beat 4 (2.92s – 3.66s): Poised 0.74s breath on the crisp illuminated cover */
    /* Beat 5 (3.66s – 4.44s): Zero-distortion optical viewport dock into exact hero slot */
    tl.call(() => {
      scene("rest");
      skip.hidden = true;
    }, null, 3.66);

    tl.to(dock, {
      p: 1,
      duration: 0.78,
      ease: "power3.inOut",
      onUpdate: () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const p = dock.p;
        const fx = slotRect.left * p;
        const fy = slotRect.top * p;
        const fw = vw + (slotRect.width - vw) * p;
        const fh = vh + (slotRect.height - vh) * p;
        const right = Math.max(0, vw - fx - fw);
        const bottom = Math.max(0, vh - fy - fh);
        const rad = (16 * p).toFixed(2);
        stage.style.clipPath = `inset(${fy.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${fx.toFixed(1)}px round ${rad}px)`;
        engine?.setViewportFrame(fx, fy, fw, fh, vw, vh);
      }
    }, 3.66);
  }

  function playRevisitSettle() {
    const gsap = window.gsap;
    if (!gsap || !engine) {
      scene("rest");
      return;
    }
    const rest = engine.getRestPose();
    const cam = {
      px: rest.px, py: rest.py + 0.28, pz: rest.pz + 0.34,
      tx: rest.tx, ty: rest.ty, tz: rest.tz,
      fov: rest.fov + 1.5
    };
    const rig = { active: true, spotMultiplier: 0.28, spotOffsetX: -0.35, spotOffsetZ: 0, slicePower: 0, bookYaw: -0.025, beamBoost: 0.04 };
    engine.setCameraPose(cam);
    engine.setEntranceRig(rig);
    scene("lamp-on");
    introTimeline = gsap.timeline({
      onComplete: () => {
        introTimeline = null;
        scene("rest");
        engine?.snapToRest();
      }
    });
    introTimeline.to(cam, {
      px: rest.px, py: rest.py, pz: rest.pz, fov: rest.fov,
      duration: 0.48, ease: "power3.out",
      onUpdate: () => engine?.setCameraPose(cam)
    }, 0);
    introTimeline.to(rig, {
      spotMultiplier: 1.0, spotOffsetX: 0, bookYaw: 0, beamBoost: 0,
      duration: 0.48, ease: "power2.out",
      onUpdate: () => engine?.setEntranceRig(rig)
    }, 0);
  }

  async function mount() {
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

      let seen = false;
      try { seen = sessionStorage.getItem("jjh-archive-visit") === "1"; } catch {}

      stage.hidden = false;
      hero.classList.add("book-ready");
      /* Measure resting hero slot rect BEFORE switching into full-viewport intro */
      const slotRect = stage.getBoundingClientRect();
      const canFullIntro = !seen && window.scrollY < 48 && slotRect.width > 160 && slotRect.height > 160;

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
        try { sessionStorage.setItem("jjh-archive-visit", "1"); } catch {}
        playFullEntrance(slotRect);
      } else {
        playRevisitSettle();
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
  window.addEventListener("pageshow", mount);
  document.addEventListener("jjh:motionchange", mount);
  desktop.addEventListener("change", mount);
  reduced.addEventListener("change", mount);
  mount();
})();
