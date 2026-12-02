(() => {
  const stage = document.querySelector("#archive-stage");
  if (!stage) return;
  const host = stage.querySelector(".archive-canvas");
  const hero = stage.closest(".platform-hero");
  const skip = stage.querySelector(".archive-skip");
  const open = stage.querySelector(".archive-open");
  const library = new URL("platform-book-engine.js", document.currentScript.src);
  const desktop = matchMedia("(min-width:860px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let engine, pending = false, serial = 0, chapter = 0, timers = [], intro = false, available = document.documentElement.dataset.archiveLoading ? true : undefined;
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
  function settle(focus = false) {
    timers.forEach(clearTimeout);
    timers = [];
    const previous = intro && stage.getBoundingClientRect();
    intro = false;
    stage.classList.remove("archive-intro");
    skip.hidden = true;
    scene("rest");
    engine?.resize();
    if (previous && !focus && permitted()) {
      const next = stage.getBoundingClientRect();
      stage.animate([
        {transformOrigin:"0 0", transform:"translate(" + (previous.x-next.x) + "px," + (previous.y-next.y) + "px) scale(" + previous.width/next.width + "," + previous.height/next.height + ")"},
        {transformOrigin:"0 0", transform:"none"}
      ], {duration:480, easing:"cubic-bezier(.22,1,.36,1)"});
    }
    if (focus) open.focus({preventScroll:true});
  }
  function reset() {
    delete document.documentElement.dataset.archiveLoading;
    serial++;
    pending = false;
    settle();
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
  async function mount() {
    if (!permitted()) { reset(); return; }
    if (engine || pending) return;
    const token = ++serial;
    pending = true;
    try {
      const module = await import(library.href);
      if (token !== serial || !permitted()) return;
      const T = await module.loadThree();
      if (token !== serial || !permitted()) return;
      let seen = false;
      try { seen = sessionStorage.getItem("jjh-archive-visit") === "1"; } catch {}
      intro = !seen;
      skip.hidden = !intro;
      stage.hidden = false;
      stage.classList.toggle("archive-intro", intro);
      hero.classList.add("book-ready");
      scene(intro ? "entrance" : "rest");
      engine = module.createBook(T, null, {
        stageShell:stage, webglHost:host, syncUI() {}, goToChapter:enter, enterDeepScene:enter,
        markInteracted() { lastInteraction = performance.now(); },
        get lastInteractionAt() { return lastInteraction; },
        get currentChapter() { return chapter; },
        inDeepScene:false, isTransitioning:false
      });
      delete document.documentElement.dataset.archiveLoading;
      if (intro) {
        try { sessionStorage.setItem("jjh-archive-visit","1"); } catch {}
        timers.push(setTimeout(() => scene("lamp-on"),180), setTimeout(() => settle(),2070));
      } else host.animate([{opacity:.55},{opacity:1}], {duration:420});
    } catch {
      if (serial === token) reset();
    } finally {
      if (serial === token) pending = false;
    }
  }
  open.addEventListener("click", event => {
    if (!engine || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); enter();
  });
  stage.addEventListener("click", event => {
    if (intro) { event.preventDefault(); event.stopPropagation(); settle(true); }
  }, true);
  document.addEventListener("keydown", event => {
    if (intro && ["Escape","Tab"].includes(event.key)) { event.preventDefault(); settle(true); }
  });
  window.addEventListener("pagehide",reset);
  window.addEventListener("pageshow",mount);
  document.addEventListener("jjh:motionchange",mount);
  desktop.addEventListener("change",mount);
  reduced.addEventListener("change",mount);
  mount();
})();
