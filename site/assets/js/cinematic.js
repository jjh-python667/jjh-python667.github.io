(function bootstrapCinematic() {
  "use strict";
  var started = false;
  function launchCinematic() {
    if (started) return;
    started = true;
    initCinematic();
  }
  var rootEl = document.documentElement;
  var stageElBoot = document.getElementById("archive-stage");
  function isBookBusyOpening() {
    if (rootEl.dataset.archiveLoading === "true") return true;
    if (stageElBoot && stageElBoot.open) {
      var sc = stageElBoot.dataset.scene || "";
      if (sc === "loading" || sc === "entrance" || sc === "lamp-on" || sc === "cover-turn" || sc === "blank-page" || sc === "printed" || sc === "pop-up") return true;
    }
    return false;
  }
  if (isBookBusyOpening()) {
    var deferTimer = 0;
    var checkReady = function () {
      if (started || isBookBusyOpening()) return;
      obs.disconnect();
      if (stageObs) stageObs.disconnect();
      clearTimeout(deferTimer);
      // Wait 240ms after book-open settles so initial toolbar/UI paint has 0 contention.
      deferTimer = setTimeout(function () {
        if (typeof requestIdleCallback === "function") requestIdleCallback(launchCinematic, { timeout: 900 });
        else launchCinematic();
      }, 240);
    };
    var obs = new MutationObserver(checkReady);
    obs.observe(rootEl, { attributes: true, attributeFilter: ["data-archive-loading", "class"] });
    var stageObs = stageElBoot ? new MutationObserver(checkReady) : null;
    if (stageObs) stageObs.observe(stageElBoot, { attributes: true, attributeFilter: ["open", "data-scene"] });
    setTimeout(function () { obs.disconnect(); if (stageObs) stageObs.disconnect(); launchCinematic(); }, 16000);
    return;
  }
  launchCinematic();

  function initCinematic() {
  var desktop = matchMedia("(min-width: 860px)");
  if (!desktop.matches) {
    desktop.addEventListener("change", initCinematic, { once: true });
    return;
  }
  var root = document.documentElement;
  var main = document.querySelector("main");
  if (!main) return;
  var gsap = window.gsap;
  var fine = matchMedia("(hover: hover) and (pointer: fine)");
  var opening = null, openingPlayed = false, entryObserver = null;
  var entriesInMotion = new Map(), visited = new Set(), registry = [];
  var previousScroll = window.scrollY, previousScrollAt = performance.now(), fastUntil = 0;
  var hoverFrame = 0, glowTarget = null, glowX = 50, glowY = 0;
  var entranceEase = "cubic-bezier(.22, 1, .36, 1)";
  var maxEntrances = 3;
  function enabled() { return desktop.matches && root.dataset.motion === "running"; }
  function mark(node, state) { node.dataset.moduleState = state; }
  function clear(node) {
    if (gsap && node) gsap.set(node, { clearProps: "transform,opacity,visibility,clipPath,willChange" });
  }
  // Register leaf modules; a card's controls never receive separate arrival transforms.
  var selectors = [
    ".hero-copy", ".creative-stage", ".workbench-desktop", ".workbench-mobile", ".preview-project",
    ".section-head", ".project-search-row", "[data-works-filter]",
    ".update-item", ".sync-bar", ".growth-grid > .panel:first-child", ".growth-grid > .panel:last-child > h3", ".timeline-item",
    ".about > .section-display", ".about > p", ".detail-hero", ".agent-launch-card", ".agent-feature-list",
    ".agent-demo-grid > .cover-flow", ".demo-companion", ".agent-progress-card", ".detail-shot",
    ".detail-lead-card", ".detail-lead > figure", ".detail-sections > article"
  ];
  if (!main.classList.contains("detail-page") && !document.body.classList.contains("portfolio-home")) selectors.push("main.wrap.section");
  // Defer flat-page DOM glow/entrance setup while the 3D book covers the viewport so book-open has 0 DOM reflow stalls.
  var flatMounted = false;
  function mountFlatPageCinematic() {
    if (flatMounted) return;
    flatMounted = true;
    document.querySelectorAll(selectors.join(",")).forEach(function (node, index) {
      if (registry.some(function (parent) { return parent.contains(node); })) return;
      node.dataset.cinematicModule = "module-" + index;
      mark(node, "entered");
      registry.push(node);
    });
    // Glow surfaces are independent, non-interactive border masks.
    document.querySelectorAll(".creative-stage, .workshop-card, .preview-project, .updates, .panel, .agent-launch-card, .agent-feature-list, .demo-companion, .agent-progress-card, .detail-shot, .detail-lead-card, .detail-sections > article, .agent-demo-grid > .cover-flow").forEach(function (node) {
      node.classList.add("glow-surface");
      var glow = document.createElement("span");
      glow.className = "surface-glow";
      glow.setAttribute("aria-hidden", "true");
      node.appendChild(glow);
      node.addEventListener("pointermove", function (event) {
        if (!enabled() || !fine.matches || event.pointerType === "touch") return;
        var rect = node.getBoundingClientRect();
        glowTarget = node;
        glowX = Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100));
        glowY = Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100));
        if (!hoverFrame) hoverFrame = requestAnimationFrame(function () {
          glowTarget.style.setProperty("--glow-x", glowX.toFixed(2) + "%");
          glowTarget.style.setProperty("--glow-y", glowY.toFixed(2) + "%");
          hoverFrame = 0;
        });
      });
      node.addEventListener("pointerleave", function () {
        if (hoverFrame && glowTarget === node) { cancelAnimationFrame(hoverFrame); hoverFrame = 0; }
        node.style.setProperty("--glow-x", "50%");
        node.style.setProperty("--glow-y", "0%");
      });
    });
    diagnostic.modules = registry.length;
    build();
  }
  var diagnostic = { version: gsap && gsap.version, personality: "premium", openingDuration: 0,
    modules: registry.length, sectionTitles: document.querySelectorAll(".section-display").length,
    entryStrategy: "intersection-once", maxConcurrentEntries: maxEntrances };
  Object.defineProperty(window, "jjhMotionDiagnostics", { value: diagnostic, configurable: true });

  function finishOpening() {
    if (opening) opening.progress(1);
  }

  document.addEventListener("focusin", function (event) {
    finishOpening();
    registry.forEach(function (node) {
      if (!node.contains(event.target)) return;
      visited.add(node);
      if (entryObserver) entryObserver.unobserve(node);
      var animation = entriesInMotion.get(node);
      if (animation) animation.cancel();
    });
  });

  function playEntry(entry) {
    var node = entry.target;
    if (!entry.isIntersecting || visited.has(node)) return;
    entryObserver.unobserve(node);
    visited.add(node);
    if (!enabled() || document.hidden || opening || performance.now() < fastUntil ||
        entriesInMotion.size >= maxEntrances || node.offsetParent === null) return;

    // Start just ahead of the viewport. Scrolling back to existing content stays still.
    if (entry.boundingClientRect.top < innerHeight - 18) return;
    var target = node.querySelector(".section-display > .display-inner, :scope > .card-body") || node;
    var animation = target.animate([
      { translate: "0 16px", opacity: .9 },
      { translate: "0 0", opacity: 1 }
    ], { duration: 420, easing: entranceEase });
    entriesInMotion.set(node, animation);
    mark(node, "playing");
    animation.onfinish = animation.oncancel = function () {
      entriesInMotion.delete(node);
      mark(node, "entered");
    };
  }
  function createOpening() {
    var shell = document.querySelector(".opening-scene");
    if (!gsap || !shell || openingPlayed || location.hash || scrollY > 40) return;
    openingPlayed = true;
    root.dataset.opening = "running";
    var heroModules = registry.filter(function (node) { return node.matches(".hero-copy, .creative-stage, .hero-showcase .workbench-desktop, .preview-project"); });
    heroModules.forEach(function (node) { visited.add(node); });
    // CSS provides the initial concealed states. Initialize each tween at its
    // own cue rather than measuring every supporting element during startup.
    opening = gsap.timeline({ defaults: { ease: "power3.out", immediateRender: false }, onComplete: function () {
      root.dataset.opening = "complete";
      heroModules.forEach(clear);
      gsap.set(".hero-line-inner, .hero-kicker, .hero-intro, .hero-copy .lead, .hero-actions, .hero-footnote, .opening-shutter, .opening-signature, .stage-ticket, .stage-caption", { clearProps: "transform,opacity,visibility,clipPath,willChange" });
      gsap.set(".stage-core", { clearProps: "opacity,clipPath" });
      clear(document.querySelector(".stage-core strong"));
      opening = null;
    } });
    opening.fromTo(".opening-signature", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .24 }, 0)
      .fromTo(".opening-shutter", { clipPath: "inset(0% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 100% 0%)", duration: .62, ease: "power3.inOut" }, .12)
      .fromTo(".hero-line-inner", { yPercent: 100, scaleX: .95 },
        { yPercent: 0, scaleX: 1, opacity: 1, duration: .7, stagger: .09 }, .22)
      .fromTo(".hero-kicker, .hero-intro", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .32, stagger: .04 }, .46)
      .fromTo(".hero-copy .lead, .hero-actions, .hero-footnote", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .34, stagger: .07 }, .56)
      .fromTo(".creative-stage", { y: 20, scale: .99, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .52 }, .52)
      .fromTo(".stage-core", { opacity: 0 }, { opacity: 1, duration: .38 }, .66)
      .fromTo(".stage-ticket", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .38, stagger: .06 }, .75)
      .fromTo(".stage-caption, .hero-showcase .workbench-desktop", { y: 8, opacity: 0 },
        { y: 0, opacity: 1, duration: .34, stagger: .05 }, .95)
      .fromTo(".preview-project", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .32, stagger: .05 }, 1.05);
    diagnostic.openingDuration = opening.duration() / opening.timeScale();
  }

  function teardown() {
    if (entryObserver) { entryObserver.disconnect(); entryObserver = null; }
    finishOpening();
    entriesInMotion.forEach(function (animation, node) {
      animation.cancel();
      mark(node, "entered");
    });
    entriesInMotion.clear();
    root.dataset.opening = "complete";
  }
  function build() {
    teardown();
    if (!enabled() || document.hidden) return;
    createOpening();
    if ("IntersectionObserver" in window && Element.prototype.animate) {
      entryObserver = new IntersectionObserver(function (entries, observer) {
        if (entryObserver === observer) entries.forEach(playEntry);
      }, { rootMargin: "40px 0px 64px 0px" });
      registry.forEach(function (node) {
        if (!visited.has(node)) entryObserver.observe(node);
      });
    }
  }
  window.addEventListener("scroll", function () {
    var now = performance.now(), top = window.scrollY;
    var distance = Math.abs(top - previousScroll), elapsed = now - previousScrollAt;
    if (distance >= 120 || (distance >= 28 && elapsed < 80 && distance / Math.max(elapsed, 8) > 2)) {
      fastUntil = now + 150;
    }
    previousScroll = top;
    previousScrollAt = now;
    if (opening && top > 96) finishOpening();
  }, { passive: true });
  document.addEventListener("jjh:motionchange", build);
  desktop.addEventListener("change", build);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) teardown();
    else build();
  });
  window.addEventListener("pagehide", teardown);
  window.addEventListener("pageshow", function (event) { if (event.persisted) build(); });
  if (!root.classList.contains("archive-active") && !root.dataset.archiveLoading) {
    mountFlatPageCinematic();
  } else {
    var flatObs = new MutationObserver(function () {
      if (!root.classList.contains("archive-active") && !root.dataset.archiveLoading) {
        flatObs.disconnect();
        requestAnimationFrame(mountFlatPageCinematic);
      }
    });
    flatObs.observe(root, { attributes: true, attributeFilter: ["class", "data-archive-loading"] });
  }

  /* ---------- Living Warm-Gold × Celadon Silk Aurora, Architectural Ink-Wave Contours & Delicate Motes ---------- */
  (function initLivingBackdrops() {
    var desktopMQ = desktop;
    var reducedMQ = matchMedia("(prefers-reduced-motion: reduce)");
    var pointer = { x: 0.5, y: 0.36, active: false };
    var currentScrollY = window.scrollY || 0;

    window.addEventListener("pointermove", function (ev) {
      if (ev.pointerType === "touch") return;
      pointer.x = ev.clientX;
      pointer.y = ev.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener("pointerleave", function () { pointer.active = false; });
    window.addEventListener("blur", function () { pointer.active = false; });
    window.addEventListener("scroll", function () { currentScrollY = window.scrollY || 0; }, { passive: true });

    function lerp(a, b, t) { return a + (b - a) * t; }
    function lerpRgb(cur, target, t) {
      cur[0] = lerp(cur[0], target[0], t);
      cur[1] = lerp(cur[1], target[1], t);
      cur[2] = lerp(cur[2], target[2], t);
    }
    function rgba(rgb, a) {
      return "rgba(" + Math.round(rgb[0]) + "," + Math.round(rgb[1]) + "," + Math.round(rgb[2]) + "," + a.toFixed(3) + ")";
    }

    function createLivingBackdrop(canvas, opts) {
      var darkroom = Boolean(opts && opts.darkroom);
      // Keep the soft overlay off the GPU queue used for the turning WebGL leaf.
      var ctx = canvas.getContext("2d", { willReadFrequently: darkroom });
      if (!ctx) return null;
      var stageEl = (opts && opts.stageEl) || null;
      var shield, shieldOpen;
      var moteCount = (opts && opts.count) || (darkroom ? 34 : 28);
      var raf = 0;
      var lastTs = 0;
      var lastPaintTs = 0;
      var elapsed = 4.2;
      var w = 1, h = 1, dpr = 1;
      var cachedRect = { left: 0, top: 0, width: 1, height: 1 };
      var excludeRect = null;
      var minFrameMs = darkroom ? 42 : 24;

      /* Smooth cursor & scroll springs */
      var mx = 0.5, my = 0.32, mStrength = 0;
      var smoothScroll = currentScrollY;

      /* Smoothly interpolated RGB channels */
      var palCur = {
        primary: darkroom ? [242, 198, 118] : [202, 152, 66],
        secondary: darkroom ? [112, 158, 196] : [96, 136, 166],
        glow: darkroom ? [248, 206, 132] : [220, 176, 98],
        mote: darkroom ? [246, 214, 144] : [168, 120, 38]
      };

      /* Deterministic seeded PRNG so static reduced-motion frames stay thoughtfully composed */
      var seed = darkroom ? 4177 : 1931;
      function rand() {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      }

      /* Architectural topographic / water-ink harmonic contour ribbons */
      var contourSpecs = darkroom
        ? [
            { yFrac: 0.042, amp: 11, freq1: 2.3, freq2: 5.1, speed1: 0.22, speed2: 0.34, phase: 0.2, tone: 0, width: 1.05, alpha: 0.26, wash: true },
            { yFrac: 0.084, amp: 14, freq1: 1.9, freq2: 4.4, speed1: 0.18, speed2: 0.29, phase: 1.5, tone: 1, width: 0.92, alpha: 0.21, wash: false },
            { yFrac: 0.128, amp: 15, freq1: 2.6, freq2: 5.6, speed1: 0.25, speed2: 0.38, phase: 2.7, tone: 0, width: 1.12, alpha: 0.23, wash: true },
            { yFrac: 0.172, amp: 12, freq1: 2.1, freq2: 4.9, speed1: 0.19, speed2: 0.31, phase: 4.0, tone: 1, width: 0.85, alpha: 0.17, wash: false },
            { yFrac: 0.915, amp: 11, freq1: 2.4, freq2: 5.2, speed1: 0.20, speed2: 0.30, phase: 0.9, tone: 0, width: 0.95, alpha: 0.19, wash: false },
            { yFrac: 0.958, amp: 10, freq1: 2.0, freq2: 4.5, speed1: 0.16, speed2: 0.26, phase: 2.4, tone: 1, width: 0.85, alpha: 0.16, wash: false }
          ]
        : [
            { yFrac: 0.12, amp: 26, freq1: 2.1, freq2: 4.6, speed1: 0.20, speed2: 0.31, phase: 0.4, tone: 0, width: 1.15, alpha: 0.195, parallax: 0.08, wash: true },
            { yFrac: 0.21, amp: 22, freq1: 2.5, freq2: 5.2, speed1: 0.17, speed2: 0.28, phase: 1.8, tone: 1, width: 0.95, alpha: 0.16, parallax: 0.11, wash: false },
            { yFrac: 0.34, amp: 20, freq1: 1.8, freq2: 4.1, speed1: 0.15, speed2: 0.24, phase: 3.1, tone: 0, width: 0.9, alpha: 0.125, parallax: 0.14, wash: false },
            { yFrac: 0.52, amp: 24, freq1: 2.2, freq2: 4.9, speed1: 0.19, speed2: 0.29, phase: 4.4, tone: 1, width: 0.88, alpha: 0.115, parallax: 0.16, wash: true },
            { yFrac: 0.69, amp: 21, freq1: 2.4, freq2: 5.4, speed1: 0.16, speed2: 0.27, phase: 5.6, tone: 0, width: 0.98, alpha: 0.145, parallax: 0.12, wash: false },
            { yFrac: 0.81, amp: 25, freq1: 1.9, freq2: 4.3, speed1: 0.21, speed2: 0.32, phase: 2.1, tone: 1, width: 0.98, alpha: 0.165, parallax: 0.09, wash: false },
            { yFrac: 0.91, amp: 18, freq1: 2.6, freq2: 5.5, speed1: 0.18, speed2: 0.26, phase: 0.8, tone: 0, width: 1.1, alpha: 0.185, parallax: 0.06, wash: false }
          ];

      /* Curated fine gold-leaf motes & silk fibers */
      var motes = [];
      for (var i = 0; i < moteCount; i++) {
        var depth = 0.38 + rand() * 0.62;
        var roll = rand();
        var kind = roll < 0.55 ? 0 : (roll < 0.80 ? 1 : 2); /* 0: gold mote, 1: celadon spark, 2: fine curved fiber */
        motes.push({
          x: rand(),
          y: darkroom && i < Math.floor(moteCount * 0.55) ? rand() * 0.34 : rand(),
          depth: depth,
          kind: kind,
          radius: kind === 2 ? (5.2 + rand() * 5.0) * depth : (1.05 + rand() * 1.95) * depth,
          vx: (2.6 + rand() * 7.2) * depth * (rand() < 0.26 ? -0.65 : 1),
          vy: -(4.8 + rand() * 10.5) * depth,
          swayAmp: (4 + rand() * 10) * depth,
          swayFreq: 0.20 + rand() * 0.36,
          phase: rand() * Math.PI * 2,
          rot: rand() * Math.PI * 2,
          rotSpeed: (rand() - 0.5) * 0.24,
          alphaBase: (0.24 + rand() * 0.44) * (0.55 + depth * 0.45),
          pulseFreq: 0.50 + rand() * 0.85
        });
      }

      function targetPalette() {
        if (darkroom) {
          var mood = stageEl && stageEl.dataset ? stageEl.dataset.lampMood : "amber";
          if (mood === "moonlight") {
            return {
              primary: [152, 202, 242],
              secondary: [200, 224, 246],
              glow: [164, 212, 248],
              mote: [204, 232, 252],
              alphaMul: 1.0,
              candle: false
            };
          }
          if (mood === "candle") {
            return {
              primary: [250, 168, 88],
              secondary: [214, 134, 78],
              glow: [255, 184, 106],
              mote: [255, 206, 136],
              alphaMul: 1.05,
              candle: true
            };
          }
          return {
            primary: [240, 196, 118],
            secondary: [116, 162, 200],
            glow: [248, 206, 132],
            mote: [246, 214, 144],
            alphaMul: 1.0,
            candle: false
          };
        }
        var isDark = root.getAttribute("data-theme") === "dark";
        if (isDark) {
          return {
            primary: [236, 196, 118],
            secondary: [118, 166, 206],
            glow: [238, 198, 124],
            mote: [244, 212, 138],
            alphaMul: 1.08,
            isDark: true
          };
        }
        return {
          primary: [184, 134, 52],
          secondary: [86, 124, 152],
          glow: [218, 174, 96],
          mote: [166, 116, 34],
          alphaMul: 0.94,
          isDark: false
        };
      }

      function resize() {
        var host = canvas.parentElement;
        w = (host ? host.clientWidth : window.innerWidth) || window.innerWidth || 1280;
        h = (host ? host.clientHeight : window.innerHeight) || window.innerHeight || 800;
        dpr = Math.min(window.devicePixelRatio || 1, darkroom ? Math.min(.72, 960 / w) : 1.5);
        var nextW = Math.max(1, Math.round(w * dpr));
        var nextH = Math.max(1, Math.round(h * dpr));
        if (canvas.width !== nextW || canvas.height !== nextH) {
          canvas.width = nextW;
          canvas.height = nextH;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var r = canvas.getBoundingClientRect();
        cachedRect = r && r.width > 0 ? r : { left: 0, top: 0, width: w, height: h };
      }

      function draw(nowSec, dt) {
        ctx.clearRect(0, 0, w, h);
        var tgt = targetPalette();
        var colorStep = dt > 0 ? Math.min(1, dt * 4.2) : 1;
        lerpRgb(palCur.primary, tgt.primary, colorStep);
        lerpRgb(palCur.secondary, tgt.secondary, colorStep);
        lerpRgb(palCur.glow, tgt.glow, colorStep);
        lerpRgb(palCur.mote, tgt.mote, colorStep);

        var rect = cachedRect;
        var relX = pointer.active && rect.width > 0 ? (pointer.x - rect.left) / rect.width : 0.5;
        var relY = pointer.active && rect.height > 0 ? (pointer.y - rect.top) / rect.height : 0.32;
        var inBounds = pointer.active && relX >= -0.05 && relX <= 1.05 && relY >= -0.05 && relY <= 1.05;
        var damp = dt > 0 ? Math.min(1, dt * 4.8) : 1;
        if (inBounds) {
          mx = lerp(mx, relX, damp);
          my = lerp(my, relY, damp);
          mStrength = lerp(mStrength, 1, Math.min(1, (dt || 0.016) * 4.5));
        } else {
          mStrength = lerp(mStrength, 0, Math.min(1, (dt || 0.016) * 2.4));
        }

        if (!darkroom) {
          smoothScroll = lerp(smoothScroll, currentScrollY, dt > 0 ? Math.min(1, dt * 5.5) : 1);
        }

        var candleMod = tgt.candle ? (0.92 + 0.08 * Math.sin(nowSec * 3.7) * Math.cos(nowSec * 2.1)) : 1;
        var mul = tgt.alphaMul * candleMod;
        var pxMouse = mx * w;
        var pyMouse = my * h;

        /* 1. Breathing Warm-Gold × Celadon Silk Aurora Veils */
        var a1x = w * (darkroom ? (0.24 + Math.sin(nowSec * 0.16) * 0.07) : (0.76 + Math.sin(nowSec * 0.14) * 0.08));
        var a1y = h * (darkroom ? (0.12 + Math.cos(nowSec * 0.19) * 0.04) : (0.16 + Math.cos(nowSec * 0.17) * 0.06));
        var a1r = Math.max(w, h) * (darkroom ? 0.44 : 0.48);
        var g1 = ctx.createRadialGradient(a1x, a1y, 0, a1x, a1y, a1r);
        var a1Peak = (darkroom ? 0.17 : (tgt.isDark ? 0.085 : 0.088)) * mul;
        g1.addColorStop(0, rgba(palCur.primary, a1Peak));
        g1.addColorStop(0.52, rgba(palCur.primary, a1Peak * 0.28));
        g1.addColorStop(1, rgba(palCur.primary, 0));
        ctx.fillStyle = g1;
        ctx.fillRect(a1x-a1r,a1y-a1r,2*a1r,2*a1r);

        var a2x = w * (darkroom ? (0.78 + Math.cos(nowSec * 0.15) * 0.07) : (0.22 + Math.cos(nowSec * 0.13) * 0.09));
        var a2y = h * (darkroom ? (0.14 + Math.sin(nowSec * 0.21) * 0.04) : (0.78 + Math.sin(nowSec * 0.16) * 0.07));
        var a2r = Math.max(w, h) * (darkroom ? 0.42 : 0.50);
        var g2 = ctx.createRadialGradient(a2x, a2y, 0, a2x, a2y, a2r);
        var a2Peak = (darkroom ? 0.14 : (tgt.isDark ? 0.078 : 0.072)) * mul;
        g2.addColorStop(0, rgba(palCur.secondary, a2Peak));
        g2.addColorStop(0.54, rgba(palCur.secondary, a2Peak * 0.26));
        g2.addColorStop(1, rgba(palCur.secondary, 0));
        ctx.fillStyle = g2;
        ctx.fillRect(a2x-a2r,a2y-a2r,2*a2r,2*a2r);

        /* 2. Soft Interactive Pointer Halo */
        if (mStrength > 0.015) {
          var mr = Math.min(w, h) * (darkroom ? 0.34 : 0.36);
          var mg = ctx.createRadialGradient(pxMouse, pyMouse, 0, pxMouse, pyMouse, mr);
          var mPeak = (darkroom ? 0.14 : (tgt.isDark ? 0.098 : 0.086)) * mStrength * mul;
          mg.addColorStop(0, rgba(palCur.glow, mPeak));
          mg.addColorStop(0.42, rgba(palCur.glow, mPeak * 0.34));
          mg.addColorStop(1, rgba(palCur.glow, 0));
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(pxMouse, pyMouse, mr, 0, Math.PI * 2);
          ctx.fill();
        }

        /* 3. Flowing Water-Ink & Architectural Topographic Contour Ribbons */
        var steps = 42;
        var rippleR = Math.min(w, h) * 0.28;
        var rippleR2 = rippleR * rippleR;
        var scrollNorm = darkroom ? 0 : (smoothScroll * 0.0014);

        for (var ci = 0; ci < contourSpecs.length; ci++) {
          var c = contourSpecs[ci];
          var baseY = h * c.yFrac;
          if (!darkroom && c.parallax) {
            baseY += Math.sin(scrollNorm * (1.2 + c.parallax * 6) + c.phase) * 18;
          }
          var toneRgb = c.tone === 0 ? palCur.primary : palCur.secondary;
          var ptsX = new Array(steps + 1);
          var ptsY = new Array(steps + 1);

          for (var si = 0; si <= steps; si++) {
            var u = si / steps;
            var x = u * w;
            var y = baseY +
              Math.sin(u * Math.PI * c.freq1 + nowSec * c.speed1 + c.phase + scrollNorm) * c.amp +
              Math.cos(u * Math.PI * c.freq2 - nowSec * c.speed2 + c.phase * 1.4) * (c.amp * 0.42);
            if (mStrength > 0.015) {
              var dx = x - pxMouse;
              var dy = y - pyMouse;
              var d2 = dx * dx + dy * dy;
              if (d2 < rippleR2 * 2.2) {
                var influence = Math.exp(-d2 / rippleR2) * mStrength;
                var dir = dy >= 0 ? 1 : -1;
                y += dir * influence * (darkroom ? 20 : 24) + Math.sin(u * 10 - nowSec * 1.8) * influence * 4;
              }
            }
            ptsX[si] = x;
            ptsY[si] = y;
          }

          /* Whisper-soft translucent water-ink ribbon veil beneath primary contours */
          if (c.wash) {
            var washDepth = darkroom ? 64 : 118;
            var wg = ctx.createLinearGradient(0, baseY - c.amp, 0, baseY + washDepth);
            var wPeak = (darkroom ? 0.072 : (tgt.isDark ? 0.056 : 0.046)) * mul;
            wg.addColorStop(0, rgba(toneRgb, wPeak));
            wg.addColorStop(0.55, rgba(toneRgb, wPeak * 0.32));
            wg.addColorStop(1, rgba(toneRgb, 0));
            ctx.beginPath();
            ctx.moveTo(ptsX[0], ptsY[0]);
            for (var wi = 1; wi < steps; wi++) {
              var wmx = (ptsX[wi] + ptsX[wi + 1]) * 0.5;
              var wmy = (ptsY[wi] + ptsY[wi + 1]) * 0.5;
              ctx.quadraticCurveTo(ptsX[wi], ptsY[wi], wmx, wmy);
            }
            ctx.lineTo(ptsX[steps], ptsY[steps]);
            ctx.lineTo(w, baseY + washDepth);
            ctx.lineTo(0, baseY + washDepth);
            ctx.closePath();
            ctx.fillStyle = wg;
            ctx.fill();
          }

          /* Precision horizontal-faded architectural hairline stroke */
          var sg = ctx.createLinearGradient(0, 0, w, 0);
          var lineAlpha = c.alpha * mul;
          sg.addColorStop(0, rgba(toneRgb, 0));
          sg.addColorStop(0.14, rgba(toneRgb, lineAlpha));
          sg.addColorStop(0.5, rgba(toneRgb, lineAlpha * (darkroom ? 0.85 : 0.68)));
          sg.addColorStop(0.86, rgba(toneRgb, lineAlpha));
          sg.addColorStop(1, rgba(toneRgb, 0));
          ctx.beginPath();
          ctx.moveTo(ptsX[0], ptsY[0]);
          for (var ki = 1; ki < steps; ki++) {
            var kmx = (ptsX[ki] + ptsX[ki + 1]) * 0.5;
            var kmy = (ptsY[ki] + ptsY[ki + 1]) * 0.5;
            ctx.quadraticCurveTo(ptsX[ki], ptsY[ki], kmx, kmy);
          }
          ctx.lineTo(ptsX[steps], ptsY[steps]);
          ctx.strokeStyle = sg;
          ctx.lineWidth = c.width;
          ctx.stroke();
        }

        /* 4. Curated Delicate Gold-Leaf Motes & Silk Filaments */
        var ex = excludeRect;
        for (var mi = 0; mi < motes.length; mi++) {
          var p = motes[mi];
          if (dt > 0) {
            p.x += (p.vx * dt) / w;
            p.y += (p.vy * dt) / h;
            p.rot += p.rotSpeed * dt;
            if (p.y < -0.04) { p.y = 1.04; p.x = (p.x + 0.37) % 1; }
            if (p.x > 1.04) p.x = -0.04;
            if (p.x < -0.04) p.x = 1.04;
          }
          var px = p.x * w + Math.sin(nowSec * p.swayFreq + p.phase) * p.swayAmp;
          var py = p.y * h + Math.cos(nowSec * p.swayFreq * 0.72 + p.phase) * (p.swayAmp * 0.45);
          if (mStrength > 0.015) {
            var mdx = px - pxMouse;
            var mdy = py - pyMouse;
            var md2 = mdx * mdx + mdy * mdy;
            if (md2 < rippleR2) {
              var mf = Math.exp(-md2 / (rippleR2 * 0.42)) * mStrength * 14 * p.depth;
              var md = Math.sqrt(md2) || 1;
              px += (mdx / md) * mf;
              py += (mdy / md) * mf;
            }
          }

          var maskAlpha = 1;
          if (ex && ex.width > 0 && ex.height > 0) {
            var pad = 22;
            if (px > ex.left - pad && px < ex.left + ex.width + pad && py > ex.top - pad && py < ex.top + ex.height + pad) {
              maskAlpha = 0.05;
            }
          }
          var pulse = 0.66 + 0.34 * Math.sin(nowSec * p.pulseFreq + p.phase * 1.7);
          var alpha = Math.min(0.76, p.alphaBase * pulse * mul * maskAlpha * (darkroom ? 0.92 : 0.72));
          if (alpha < 0.02) continue;

          var moteRgb = p.kind === 1 ? palCur.secondary : palCur.mote;
          if (p.kind === 2) {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(p.rot);
            ctx.strokeStyle = rgba(moteRgb, alpha * 0.8);
            ctx.lineWidth = Math.max(0.8, 1.05 * p.depth);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-p.radius * 0.5, 0);
            ctx.quadraticCurveTo(0, p.radius * 0.18, p.radius * 0.5, 0);
            ctx.stroke();
            ctx.restore();
          } else {
            if (p.radius > 1.65) {
              var gr = p.radius * 3.0;
              var grad = ctx.createRadialGradient(px, py, 0, px, py, gr);
              grad.addColorStop(0, rgba(moteRgb, alpha * 0.55));
              grad.addColorStop(0.45, rgba(moteRgb, alpha * 0.16));
              grad.addColorStop(1, rgba(moteRgb, 0));
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(px, py, gr, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = rgba(moteRgb, alpha);
            ctx.beginPath();
            ctx.arc(px, py, p.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        /* 5. Darkroom Center Book & Pop-Up Protection Mask: keeps snow-ivory pages & 3D papercraft 100% crisp */
        if (darkroom) {
          var isBookOpen = !stageEl || stageEl.dataset.bookOpen === "true" || stageEl.dataset.scene === "book-open" || stageEl.id === "folio-stage-shell";
          ctx.save();
          ctx.globalCompositeOperation = "destination-out";
          // The mask changes only with the layout. One cached alpha image
          // replaces two elliptical gradient fills on every ambient frame.
          if (!shield || shieldOpen !== isBookOpen) {
            shieldOpen=isBookOpen;
            shield=document.createElement("canvas");
            shield.width=shield.height=256;
            var ink=shield.getContext("2d",{willReadFrequently:true});
            function cutout(cx,cy,rx,ry,start,peak,stop,falloff){
              ink.save();
              ink.translate(cx*256,cy*256);
              ink.scale(rx*256,ry*256);
              var cut=ink.createRadialGradient(0,0,start,0,0,1);
              cut.addColorStop(0,rgba([0,0,0],peak));
              cut.addColorStop(stop,rgba([0,0,0],falloff));
              cut.addColorStop(1,"transparent");
              ink.fillStyle=cut;
              ink.fillRect(-1,-1,2,2);
              ink.restore();
            }
            cutout(.51,isBookOpen?.59:.56,isBookOpen?.43:.28,isBookOpen?.35:.25,.34,.96,.72,.74);
            if(isBookOpen && (!stageEl || stageEl.id==="archive-stage")) cutout(.74,.36,.23,.27,.45,.94,.75,.62);
          }
          ctx.drawImage(shield,0,0,w,h);
          ctx.restore();
        }
      }

      function isHostVisible() {
        if (darkroom && stageEl) {
          if (stageEl.tagName === "DIALOG" && !stageEl.open) return false;
          if (stageEl.hidden) return false;
          var sc = stageEl.dataset ? stageEl.dataset.scene : "";
          if (stageEl.id === "archive-stage") return sc === "book-open";
          if (sc === "deep" || sc === "loading") return false;
          return true;
        }
        return !root.classList.contains("archive-active") && !root.dataset.archiveLoading;
      }

      function isStageHeavyOrLowPerf() {
        if (!darkroom || !stageEl || !stageEl.dataset) return false;
        if (stageEl.dataset.perfTier === "low") return true;
        return false;
      }

      function shouldAnimate() {
        return desktopMQ.matches && !reducedMQ.matches && enabled() && !document.hidden && isHostVisible() && !isStageHeavyOrLowPerf();
      }

      function step(ts) {
        if (!shouldAnimate()) {
          raf = 0;
          return;
        }
        if (lastPaintTs && ts - lastPaintTs < minFrameMs) {
          raf = requestAnimationFrame(step);
          return;
        }
        lastPaintTs = ts;
        var dt = lastTs ? Math.min(0.08, Math.max(0, (ts - lastTs) / 1000)) : 0.032;
        lastTs = ts;
        elapsed += dt;
        draw(elapsed, dt);
        raf = requestAnimationFrame(step);
      }

      function sync(forceResize) {
        if (!isHostVisible()) {
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          return;
        }
        if (forceResize || w <= 1 || h <= 1) resize();
        if (shouldAnimate()) {
          if (!raf) {
            lastTs = 0;
            lastPaintTs = 0;
            raf = requestAnimationFrame(step);
          }
        } else {
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          draw(elapsed, 0);
        }
      }

      function stop() {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
      }

      sync();
      return {
        sync: sync,
        stop: stop,
        isAnimating: function () { return raf !== 0; },
        setExcludeRect: function (rect) { excludeRect = rect || null; }
      };
    }

    var controllers = [];

    /* Mount global webpage living backdrop on .ambient-field */
    var field = document.querySelector(".ambient-field");
    if (field) {
      var pageCanvas = document.createElement("canvas");
      pageCanvas.className = "ambient-backdrop-canvas";
      pageCanvas.setAttribute("aria-hidden", "true");
      field.appendChild(pageCanvas);
      var pageCtrl = createLivingBackdrop(pageCanvas, { darkroom: false, count: 28 });
      if (pageCtrl) controllers.push(pageCtrl);
    }

    /* Mount 3D book darkroom living backdrop on #archive-stage and #folio-stage-shell */
    var archiveCanvas = document.getElementById("archive-ambient-canvas");
    var archiveStage = document.getElementById("archive-stage");
    if (archiveCanvas && archiveStage) {
      var archiveCtrl = createLivingBackdrop(archiveCanvas, { darkroom: true, stageEl: archiveStage, count: 34 });
      if (archiveCtrl) controllers.push(archiveCtrl);
      new MutationObserver(scheduleSync).observe(archiveStage, {
        attributes: true,
        attributeFilter: ["open", "hidden", "data-scene", "data-lamp-mood", "data-book-open", "data-perf-tier"]
      });
    }

    var folioCanvas = document.getElementById("folio-ambient-canvas");
    var folioStage = document.getElementById("folio-stage-shell");
    if (folioCanvas && folioStage) {
      var folioCtrl = createLivingBackdrop(folioCanvas, { darkroom: true, stageEl: folioStage, count: 30 });
      if (folioCtrl) controllers.push(folioCtrl);
      new MutationObserver(scheduleSync).observe(folioStage, {
        attributes: true,
        attributeFilter: ["hidden", "data-scene", "data-perf-tier"]
      });
    }

    var syncScheduled = 0;
    function syncAll(forceResize) {
      controllers.forEach(function (c) { c.sync(Boolean(forceResize)); });
    }
    function scheduleSync() {
      if (syncScheduled) return;
      syncScheduled = requestAnimationFrame(function () {
        syncScheduled = 0;
        syncAll(false);
      });
    }
    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { syncAll(true); }, 90);
    }, { passive: true });
    desktopMQ.addEventListener("change", function () { syncAll(true); });
    reducedMQ.addEventListener("change", scheduleSync);
    document.addEventListener("jjh:motionchange", scheduleSync);
    document.addEventListener("visibilitychange", scheduleSync);
    new MutationObserver(scheduleSync).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-motion", "data-archive-loading", "class"] });

    window.__jjhMountStageParticles = function (canvasEl) {
      if (!canvasEl) return null;
      var ctrl = createLivingBackdrop(canvasEl, { darkroom: true, count: 34 });
      if (ctrl) controllers.push(ctrl);
      return ctrl;
    };
    window.__jjhAmbientParticles = {
      get count() { return controllers.length; },
      get animating() { return controllers.some(function (c) { return c.isAnimating(); }); }
    };
  })();
  }
})();
