(function () {
  // One Premium motion vocabulary for feedback. Decorative scenes use GSAP;
  // short interactions use cancellable native animations, without a new ticker.
  var motionSpec = Object.freeze({ quick: 160, standard: 480, slow: 800,
    entrance: "cubic-bezier(.22,1,.36,1)", exit: "cubic-bezier(.3,0,1,1)" });
  window.jjhMotionSpec = motionSpec;
  var feedbackAnimations = new Map();
  function motionFeedback(node, frames, options) {
    if (!node) return null;
    var previous = feedbackAnimations.get(node);
    if (previous) previous.cancel();
    if (!node.animate || document.documentElement.dataset.motion === "paused" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    var animation = node.animate(frames, Object.assign({ duration: motionSpec.standard,
      easing: motionSpec.entrance, fill: "both" }, options));
    feedbackAnimations.set(node, animation);
    function release() {
      if (feedbackAnimations.get(node) === animation) feedbackAnimations.delete(node);
    }
    animation.oncancel = release;
    animation.onfinish = function () { release(); animation.cancel(); };
    return animation;
  }
  function stopFeedback(node) {
    var animation = feedbackAnimations.get(node);
    if (animation) animation.cancel();
  }
  document.addEventListener("jjh:motionchange", function (event) {
    if (event.detail.reduced) feedbackAnimations.forEach(function (animation) { animation.finish(); });
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) feedbackAnimations.forEach(function (animation) { animation.finish(); });
  });
  /* ---------- Narrow-screen navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var navHeader = toggle && toggle.closest(".site-header");
  var desktopNav = window.matchMedia("(min-width: 860px)");
  var navBackdrop;
  var navIcon;
  var closedNavIcon;

  function setNavOpen(open, restoreFocus) {
    if (!navHeader || !nav || !navBackdrop) return;
    open = open && !desktopNav.matches;
    nav.classList.toggle("is-open", open);
    navHeader.classList.toggle("has-open-nav", open);
    document.documentElement.classList.toggle("nav-open", open);
    navBackdrop.hidden = !open;
    nav.toggleAttribute("inert", !open && !desktopNav.matches);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    if (navIcon) navIcon.textContent = open ? "×" : closedNavIcon;
    if (open) {
      var first = nav.querySelector("a[href]");
      if (first) first.focus({ preventScroll: true });
    } else if (restoreFocus && !desktopNav.matches) {
      toggle.focus({ preventScroll: true });
    }
  }

  if (navHeader && nav) {
    navIcon = toggle.querySelector('[aria-hidden="true"]');
    closedNavIcon = navIcon && navIcon.textContent;
    navBackdrop = document.createElement("div");
    navBackdrop.className = "nav-backdrop";
    navBackdrop.setAttribute("aria-hidden", "true");
    navBackdrop.hidden = true;
    navHeader.after(navBackdrop);

    setNavOpen(false);
    toggle.addEventListener("click", function () {
      setNavOpen(!nav.classList.contains("is-open"), true);
    });
    navBackdrop.addEventListener("click", function () { setNavOpen(false, true); });
    nav.addEventListener("click", function (event) {
      var link = event.target.closest("a[href]");
      if (!link || !nav.classList.contains("is-open")) return;
      setNavOpen(false, true);
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          link.pathname !== location.pathname || !link.hash) return;
      var target = document.getElementById(link.hash.slice(1));
      if (target) {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    });
    document.addEventListener("keydown", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setNavOpen(false, true);
        return;
      }
      if (event.key !== "Tab") return;
      var items = Array.from(navHeader.querySelectorAll("a[href], button:not(:disabled)"))
        .filter(function (item) { return item.getClientRects().length > 0; });
      var first = items[0];
      var last = items[items.length - 1];
      if (!first) return;
      var focused = document.activeElement;
      var outside = !navHeader.contains(focused);
      if ((event.shiftKey && focused === first) || (!event.shiftKey && focused === last) || outside) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus({ preventScroll: true });
      }
    });
    desktopNav.addEventListener("change", function () {
      setNavOpen(false, nav.contains(document.activeElement));
    });
    window.addEventListener("pagehide", function () { setNavOpen(false); });
  }

  document.querySelectorAll("img[data-fallback]").forEach(function (img) {
    img.addEventListener("error", function () {
      var fallback = img.getAttribute("data-fallback") || "?";
      var wrap = img.parentElement;
      if (!wrap) return;
      var el = document.createElement("div");
      el.className = "cover-fallback";
      el.setAttribute("aria-hidden", "true");
      el.textContent = fallback;
      wrap.replaceChild(el, img);
    });
  });

  /* ---------- View Transitions (deepen; no API → direct nav, never throw) ---------- */
  document.querySelectorAll('a[href*="projects/"], a[href$="index.html"], a[href^="index.html"], a.card-title-link, a.card-detail-link').forEach(function (a) {
    var href = a.getAttribute("href") || "";
    if (href.indexOf("http") === 0) return;
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === "_blank") return;
      if (typeof document.startViewTransition !== "function") return;
      /* MPA: let the browser handle; named elements aid Chromium cross-doc VT when enabled */
      try {
        var card = a.closest("[data-project]");
        if (card) {
          var pid = card.getAttribute("data-project") || "";
          card.style.setProperty("--vt-title", "vt-title-" + pid);
          card.style.setProperty("--vt-cover", "vt-cover-" + pid);
        }
      } catch (err) {
        /* never block navigation */
      }
    });
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadFlowData() {
    var el = document.getElementById("flow-demo-data");
    if (el && el.textContent) {
      try {
        return JSON.parse(el.textContent);
      } catch (err) {
        console.warn("flow-demo-data parse failed", err);
      }
    }
    return null;
  }

  var FLOW = loadFlowData();
  if (!FLOW) {
    /* fallback fetch for pages that only have the file */
    /* keep demo inert until loaded — index always embeds JSON */
  }

  var reducedMediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = reducedMediaQuery.matches;
  try { reduceMotion = reduceMotion || localStorage.getItem("jjh-motion") === "off"; } catch (error) {}
  function isMotionDisabled() {
    return reducedMediaQuery.matches || reduceMotion || document.documentElement.dataset.motion === "paused";
  }
  reducedMediaQuery.addEventListener("change", function () {
    reduceMotion = reducedMediaQuery.matches;
    try { reduceMotion = reduceMotion || localStorage.getItem("jjh-motion") === "off"; } catch (error) {}
  });
  document.addEventListener("jjh:motionchange", function (event) { reduceMotion = event.detail.reduced; });

  function mountFlowDemo(root) {
    if (!FLOW) return;
    var steps = Array.prototype.slice.call(root.querySelectorAll("[data-flow-step]"));
    var panel = root.querySelector("[data-flow-panel]");
    var actions = root.querySelector("[data-flow-actions]");
    var live = root.querySelector("[data-flow-live]");
    if (!steps.length || !panel) return;

    var detailHref =
      root.getAttribute("data-detail-href") || "projects/personal-learning-agent.html";
    var picked = null;
    var answeredCorrect = false;
    var currentKey = "explain";
    var renderGeneration = 0;
    var announceFrame = 0;
    var params = new URLSearchParams(window.location.search);
    var demoMode = params.get("demo");
    var STEP_ORDER = (FLOW.steps || []).map(function (s) {
      return s.id;
    });
    if (!STEP_ORDER.length) STEP_ORDER = ["explain", "quiz", "answer", "continue"];

    function stepByKey(key) {
      return root.querySelector('[data-flow-step="' + key + '"]');
    }

    function stepIndex(key) {
      var i = STEP_ORDER.indexOf(key);
      return i < 0 ? 0 : i;
    }

    function announce(msg) {
      if (!live) return;
      cancelAnimationFrame(announceFrame);
      if (live.textContent !== msg) {
        live.textContent = msg;
        return;
      }
      live.textContent = "";
      announceFrame = requestAnimationFrame(function () {
        announceFrame = requestAnimationFrame(function () { live.textContent = msg; });
      });
    }

    function setStep(btn) {
      var key = btn.getAttribute("data-flow-step");
      currentKey = key;
      panel.setAttribute("aria-labelledby", btn.id);
      var idx = stepIndex(key);
      steps.forEach(function (s, i) {
        var on = s === btn;
        s.classList.toggle("is-active", on);
        s.classList.toggle("is-done", stepIndex(s.getAttribute("data-flow-step")) < idx);
        s.setAttribute("aria-selected", on ? "true" : "false");
        s.setAttribute("tabindex", on ? "0" : "-1");
      });
      root.querySelectorAll("[data-flow-arrow]").forEach(function (arrow) {
        var ai = parseInt(arrow.getAttribute("data-flow-arrow"), 10);
        arrow.classList.toggle("is-lit", ai < idx);
      });
    }

    function setActions(html) {
      if (!actions) return;
      actions.innerHTML = html || "";
      actions.classList.toggle("is-empty", !html);
      actions.classList.toggle("has-dual", actions.querySelectorAll(".btn").length >= 2);
    }

    function goTo(key) {
      var btn = stepByKey(key);
      if (btn) activate(btn, true);
    }

    function crossfade(renderFn) {
      var generation = ++renderGeneration;
      stopFeedback(panel);
      panel.classList.remove("is-exit", "is-enter");
      function commit() {
        if (generation !== renderGeneration) return;
        renderFn();
        motionFeedback(panel, [{ opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "translateY(0)" }], { duration: 320 });
      }
      if (reduceMotion) { renderFn(); return; }
      var exit = motionFeedback(panel, [{ opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-6px)" }], { duration: 110, easing: motionSpec.exit });
      if (exit) exit.finished.then(commit, commit);
      else commit();
    }

    function renderAnswer() {
      var A = FLOW.answer;
      var html =
        '<p class="flow-panel-kicker">' +
        escapeHtml(A.kicker) +
        '</p><p class="flow-q">' +
        (A.prompt_html || "") +
        '</p><div class="flow-choices" role="group" aria-label="选项">';
      A.choices.forEach(function (c) {
        var cls = "flow-choice";
        var disabled = "";
        var pressed = ' aria-pressed="false"';
        if (answeredCorrect) {
          disabled = " disabled";
          if (c.correct) cls += " is-correct";
          if (picked === c.id && !c.correct) cls += " is-wrong";
        } else if (picked === c.id && !c.correct) {
          cls += " is-wrong";
          pressed = ' aria-pressed="true"';
        }
        html +=
          '<button type="button" class="' +
          cls +
          '" data-choice="' +
          c.id +
          '"' +
          disabled +
          pressed +
          ">" +
          escapeHtml(c.label) +
          "</button>";
      });
      html += '</div><div class="flow-feedback-slot">';
      if (picked) {
        var choice = A.choices.filter(function (c) {
          return c.id === picked;
        })[0];
        var ok = choice && choice.correct;
        var msg = ok ? A.ok : (choice && choice.hint) || A.bad_fallback;
        html +=
          '<p class="flow-feedback ' +
          (ok ? "ok" : "bad") +
          '" role="status">' +
          escapeHtml(msg) +
          (ok ? "" : " 可以再选一次。") +
          "</p>";
      } else {
        html +=
          '<p class="flow-feedback muted" role="status">点一个选项作答；答错可重试。</p>';
      }
      html += "</div>";
      panel.innerHTML = html;

      if (answeredCorrect) {
        setActions(
          '<button type="button" class="btn btn-primary flow-next" data-flow-next="continue">继续</button>'
        );
        announce("第" + (stepIndex("answer") + 1) + "步·答题·正确。" + A.ok);
      } else if (picked && !answeredCorrect) {
        setActions(
          '<button type="button" class="btn btn-ghost flow-retry" data-flow-retry>再试一次</button>'
        );
        var badChoice = A.choices.filter(function (c) {
          return c.id === picked;
        })[0];
        announce(
          "第" +
            (stepIndex("answer") + 1) +
            "步·答题·错误。" +
            ((badChoice && badChoice.hint) || A.bad_fallback)
        );
      } else {
        setActions("");
        announce("第" + (stepIndex("answer") + 1) + "步·答题");
      }

      panel.querySelectorAll("[data-choice]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (answeredCorrect) return;
          picked = b.getAttribute("data-choice");
          var choice = A.choices.filter(function (c) {
            return c.id === picked;
          })[0];
          answeredCorrect = !!(choice && choice.correct);
          renderAnswer();
          motionFeedback(panel.querySelector(".flow-feedback"),
            [{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 280 });
          if (answeredCorrect) {
            var cont = actions && actions.querySelector("[data-flow-next]");
            if (cont) cont.focus();
          } else {
            var selected = panel.querySelector('[data-choice="' + picked + '"]');
            if (selected) selected.focus({ preventScroll: true });
          }
        });
      });

      if (actions) {
        var retry = actions.querySelector("[data-flow-retry]");
        if (retry) {
          retry.addEventListener("click", function () {
            picked = null;
            answeredCorrect = false;
            renderAnswer();
            var first = panel.querySelector("[data-choice]");
            if (first) first.focus();
          });
        }
        var nextBtn = actions.querySelector('[data-flow-next="continue"]');
        if (nextBtn) {
          nextBtn.addEventListener("click", function () {
            goTo("continue");
          });
        }
      }
    }

    function renderContinue() {
      var C = FLOW.continue;
      panel.innerHTML =
        '<p class="flow-panel-kicker">' +
        escapeHtml(C.kicker) +
        "</p>" +
        '<p class="flow-panel-body">' +
        (C.body_html || "") +
        "</p>" +
        '<p class="flow-panel-body muted">' +
        (C.note_html || "") +
        "</p>";
      setActions(
        '<button type="button" class="btn btn-ghost" data-flow-restart>' +
          escapeHtml(FLOW.restart_label || "重新体验") +
          "</button>" +
          '<a class="btn btn-primary" href="' +
          escapeHtml(detailHref) +
          '">' +
          escapeHtml(FLOW.detail_label || "查看项目详情") +
          "</a>"
      );
      announce("第" + (stepIndex("continue") + 1) + "步·继续");
      if (actions) {
        var restart = actions.querySelector("[data-flow-restart]");
        if (restart) {
          restart.addEventListener("click", function () {
            picked = null;
            answeredCorrect = false;
            activate(stepByKey("explain"));
            var first = stepByKey("explain");
            if (first) first.focus();
          });
        }
      }
    }

    function renderExplainOrQuiz(key) {
      var data = FLOW[key];
      if (!data) return;
      var html =
        '<p class="flow-panel-kicker">' + escapeHtml(data.kicker) + "</p>";
      if (data.code) {
        html +=
          '<pre class="flow-code"><code>' +
          escapeHtml(data.code) +
          "</code></pre>";
      }
      if (data.body_html) {
        html += '<p class="flow-panel-body">' + data.body_html + "</p>";
      }
      if (data.question_html) {
        html += '<p class="flow-q">' + data.question_html + "</p>";
      }
      panel.innerHTML = html;
      if (data.next) {
        setActions(
          '<button type="button" class="btn btn-primary flow-next" data-flow-next="' +
            escapeHtml(data.next.step) +
            '">' +
            escapeHtml(data.next.label) +
            "</button>"
        );
        var nb = actions && actions.querySelector("[data-flow-next]");
        if (nb) {
          nb.addEventListener("click", function () {
            goTo(data.next.step);
          });
        }
      } else {
        setActions("");
      }
      announce("第" + (stepIndex(key) + 1) + "步·" + (data.kicker || key));
    }

    function activate(btn, focusContent) {
      var key = btn.getAttribute("data-flow-step");
      setStep(btn);
      crossfade(function () {
        if (key === "answer") {
          renderAnswer();
        } else if (key === "continue") {
          renderContinue();
        } else {
          renderExplainOrQuiz(key);
        }
        if (focusContent) {
          var target = panel.querySelector("[data-choice]:not(:disabled)") ||
            (actions && actions.querySelector("button, a")) || panel;
          target.focus({ preventScroll: true });
        }
      });
    }

    steps.forEach(function (btn, index) {
      btn.addEventListener("click", function () {
        activate(btn);
      });
      btn.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          next = steps[(index + 1) % steps.length];
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          next = steps[(index - 1 + steps.length) % steps.length];
        } else if (e.key === "Home") {
          next = steps[0];
        } else if (e.key === "End") {
          next = steps[steps.length - 1];
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate(btn);
          return;
        }
        if (next) {
          e.preventDefault();
          /* roving tabindex only — do NOT activate */
          steps.forEach(function (s) {
            s.setAttribute("tabindex", "-1");
          });
          next.setAttribute("tabindex", "0");
          next.focus();
        }
      });
    });

    var initial = steps[0];
    if (demoMode === "answered") {
      picked = "b";
      answeredCorrect = true;
      initial = stepByKey("answer") || steps[2];
    } else if (demoMode === "wrong") {
      picked = "a";
      answeredCorrect = false;
      initial = stepByKey("answer") || steps[2];
    } else if (demoMode === "answer") {
      initial = stepByKey("answer") || steps[2];
    } else if (demoMode === "continue") {
      picked = "b";
      answeredCorrect = true;
      initial = stepByKey("continue") || steps[3];
    }
    /* first paint without waiting on exit animation */
    var prevReduce = reduceMotion;
    reduceMotion = true;
    activate(initial);
    reduceMotion = prevReduce;
  }

  document.querySelectorAll("[data-flow-demo]").forEach(function (root) {
    if (!document.body.classList.contains("portfolio-home") ||
        !window.matchMedia("(max-width: 859px)").matches || !("IntersectionObserver" in window)) {
      mountFlowDemo(root);
      return;
    }
    // The homepage example sits below the first screen. Initialize it on
    // approach, or immediately if keyboard or pointer focus gets there first.
    var mounted = false;
    var observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) mount();
    }, {rootMargin: "200px"});
    function mount() {
      if (mounted) return;
      mounted = true;
      observer.disconnect();
      root.removeEventListener("focusin", mount);
      root.removeEventListener("pointerdown", mount);
      mountFlowDemo(root);
    }
    observer.observe(root);
    root.addEventListener("focusin", mount);
    root.addEventListener("pointerdown", mount);
  });
  /* Theme, filtering and command palette share the same cancellable feedback. */
  var THEME_KEY = "jjh-theme";

  function currentTheme() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t === "light" || t === "dark") return t;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  /* R10 P0-2: clear stuck cmdk/backdrop veil without touching intentional aurora */
  function clearOverlayResidue() {
    var bd = document.querySelector("[data-cmdk-backdrop]");
    var dlg = document.getElementById("cmdk");
    var shouldOpen = !!(bd && bd.classList.contains("is-open") && !bd.hidden);
    if (!shouldOpen) {
      document.body.classList.remove("cmdk-open");
      if (bd) {
        bd.classList.remove("is-open");
        bd.hidden = true;
        bd.setAttribute("hidden", "");
      }
    }
    /* never inert document.body; nav inert stays on #site-nav only */
    if (document.body.hasAttribute("inert")) {
      document.body.removeAttribute("inert");
    }
    var main = document.querySelector("main");
    if (main && main.hasAttribute("inert")) {
      main.removeAttribute("inert");
    }
  }

  var themeTimer;
  function applyTheme(theme, persist) {
    if (theme !== "light" && theme !== "dark") return;
    if (!reduceMotion && document.documentElement.dataset.theme !== theme) {
      document.documentElement.classList.add("theme-animating");
      window.clearTimeout(themeTimer);
      themeTimer = window.setTimeout(function () {
        document.documentElement.classList.remove("theme-animating");
      }, 300);
    }
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {}
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? "切换到浅色主题" : "切换到深色主题"
      );
    });
    clearOverlayResidue();
  }

  /* Ensure attribute present even if boot script missed */
  applyTheme(currentTheme(), false);

  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  });

  /* Follow system only when user has no manual override */
  try {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", function (e) {
      var stored = null;
      try {
        stored = localStorage.getItem(THEME_KEY);
      } catch (err) {}
      if (stored === "light" || stored === "dark") return;
      applyTheme(e.matches ? "dark" : "light", false);
    });
  } catch (e) {}

  /* ---------- scroll progress + section aria-current ---------- */
  var progress = document.querySelector("[data-scroll-progress]");
  var siteHeader = document.querySelector(".site-header");
  var sectionLinks = document.querySelectorAll(".site-nav a[data-nav-section]");
  var sections = ["works", "updates", "growth"].map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);
  var currentSection;
  function updateScrollUI() {
    var el = document.documentElement;
    var top = window.scrollY;
    var max = progress && top > 0 ? el.scrollHeight - el.clientHeight : 0;
    var ratio = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
    var active = "";
    if (top > 0 && sections.length) {
      var offset = siteHeader ? siteHeader.getBoundingClientRect().bottom + 8 : 72;
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= offset) active = section.id;
      });
    }
    if (progress) {
      progress.style.setProperty("--scroll-pct", ratio.toFixed(4));
      progress.style.setProperty("--scroll-active", top > 12 ? "1" : "0");
      var pct = String(Math.round(ratio * 100));
      if (progress.dataset.progress !== pct) progress.dataset.progress = pct;
    }
    if (siteHeader) {
      var scrolled = siteHeader.classList.contains("is-scrolled");
      siteHeader.classList.toggle("is-scrolled", top > (scrolled ? 16 : 32));
    }
    if (active === currentSection) return;
    currentSection = active;
    sectionLinks.forEach(function (link) {
      if (link.getAttribute("aria-current") === "page") return;
      if (active && link.dataset.navSection === active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateScrollUI();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("hashchange", onScroll);
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollUI();

  /* ---------- tag filter (R10 P0-1: mobile collapse) ---------- */
  var filterRoot = document.querySelector("[data-works-filter]");
  var grid = document.querySelector("[data-featured-grid]");
  var emptyEl = document.querySelector("[data-works-empty]");
  if (filterRoot && grid) {
    var filterToggle = filterRoot.querySelector("[data-filter-toggle]");
    var filterChips = filterRoot.querySelector("[data-filter-chips]");
    var filterCurrent = filterRoot.querySelector("[data-filter-current]");
    var searchInput = document.querySelector("[data-project-search]");
    var clearSearch = document.querySelector("[data-clear-search]");
    var projectCount = document.querySelector("[data-project-count]");
    var activeFilterTag = "*";
    var activeFilterLabel = "";
    var filterBreakpoint = window.matchMedia("(min-width: 641px)");

    function filterIsDesktop() {
      return filterBreakpoint.matches;
    }
    function setFilterCollapsed(collapsed) {
      if (!filterToggle || !filterChips) return;
      filterRoot.setAttribute("data-collapsed", collapsed ? "true" : "false");
      filterToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      filterToggle.textContent = collapsed ? "按技术筛选" : "收起筛选";
      if (collapsed) {
        if (filterChips.contains(document.activeElement)) {
          filterToggle.focus();
        }
        filterChips.hidden = true;
        filterChips.setAttribute("hidden", "");
      } else {
        filterChips.hidden = false;
        filterChips.removeAttribute("hidden");
        motionFeedback(filterChips, [{ opacity: 0, transform: "translateY(-6px)" },
          { opacity: 1, transform: "translateY(0)" }], { duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      }
    }
    function updateFilterCurrent(tag, label) {
      if (!filterCurrent) return;
      if (tag === "*") {
        filterCurrent.hidden = true;
        filterCurrent.setAttribute("hidden", "");
        filterCurrent.textContent = "";
        return;
      }
      filterCurrent.hidden = false;
      filterCurrent.removeAttribute("hidden");
      filterCurrent.textContent = "当前：" + (label || tag);
    }


    function applyProjectFilters(withFeedback) {
      grid.classList.toggle("is-filtering", withFeedback);
      grid.querySelectorAll(".featured-grid").forEach(function (subGrid) {
        subGrid.classList.toggle("is-filtering", withFeedback);
      });
      var query = searchInput ? searchInput.value.trim().toLocaleLowerCase() : "";
      var visible = 0;
      grid.querySelectorAll(".card[data-tags]").forEach(function (card) {
        var tags = (card.getAttribute("data-tags") || "").split(",");
        var matchesTag = activeFilterTag === "*" || tags.indexOf(activeFilterTag) >= 0;
        var matchesText = !query || card.textContent.toLocaleLowerCase().includes(query);
        var show = matchesTag && matchesText;
        card.classList.toggle("is-filtered-out", !show);
        card.inert = !show;
        if (show) visible += 1;
      });
      /* Hide empty group wrappers cleanly during tag/search filtering */
      grid.querySelectorAll("[data-works-group]").forEach(function (group) {
        var anyShown = Boolean(group.querySelector(".card[data-tags]:not(.is-filtered-out)"));
        group.hidden = !anyShown;
      });
      if (emptyEl) {
        emptyEl.hidden = visible !== 0;
        emptyEl.classList.toggle("is-visible", visible === 0);
      }
      if (projectCount) projectCount.textContent = visible + " 个作品";
      if (clearSearch) clearSearch.disabled = !query;
    }
    if (searchInput) searchInput.addEventListener("input", function () { applyProjectFilters(true); });
    if (clearSearch) clearSearch.addEventListener("click", function () {
      searchInput.value = "";
      applyProjectFilters(true);
      searchInput.focus();
    });
    applyProjectFilters(false);
    setFilterCollapsed(true);
    if (filterToggle) {
      filterToggle.addEventListener("click", function () {
        var collapsed = filterRoot.getAttribute("data-collapsed") !== "false";
        setFilterCollapsed(!collapsed);
      });
    }
    filterBreakpoint.addEventListener("change", function () {
      setFilterCollapsed(true);
      updateFilterCurrent(activeFilterTag, activeFilterLabel);
    });

    filterRoot.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter-tag]");
      if (!btn) return;
      var tag = btn.getAttribute("data-filter-tag") || "*";
      var label = (btn.textContent || "").trim();
      activeFilterTag = tag;
      activeFilterLabel = label;
      filterRoot.querySelectorAll("[data-filter-tag]").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      applyProjectFilters(true);
      updateFilterCurrent(tag, label);
      /* After picking a tag on mobile, collapse and keep current condition visible */
      if (!filterIsDesktop()) {
        setFilterCollapsed(true);
      }
    });
  }

  /* ---------- command palette ---------- */
  var backdrop = document.querySelector("[data-cmdk-backdrop]");
  var dialog = document.getElementById("cmdk");
  var cmdkTrigger = document.querySelector("[data-cmdk-open]");
  var commandSearch = dialog?.querySelector("[data-cmdk-search]");
  var commandList = dialog?.querySelector(".cmdk-list");
  var commandEmpty = dialog?.querySelector("[data-cmdk-empty]");
  var shortcuts = document.getElementById("site-shortcuts");
  var commandOptions = Array.from(dialog?.querySelectorAll(".cmdk-item") || []);
  var visibleCommands = commandOptions;
  var cmdkReturnFocus = null;
  var cmdkIndex = 0;

  function searchText(text) {
    return text.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase();
  }
  function matchCommand(token, text) {
    var exact = text.indexOf(token);
    if (exact !== -1) return token === text ? 0 : 1 + exact / Math.max(1, text.length);
    if (token.length < 2) return Infinity;
    var first = text.indexOf(token[0]), last = first;
    if (first < 0) return Infinity;
    for (var j = 1; j < token.length; j++) {
      last = text.indexOf(token[j], last + 1);
      if (last < 0) return Infinity;
    }
    return 5 + (last - first + 1 - token.length) * .15;
  }
  var commandTerms = commandOptions.map(function (button) {
    var hint = button.querySelector(".hint");
    return {
      title: searchText(button.firstChild?.textContent.trim() || button.textContent.trim()),
      details: searchText((hint?.textContent || "") + " " + (button.dataset.keywords || ""))
    };
  });
  function filterCommands() {
    if (!commandSearch) return;
    var tokens = searchText(commandSearch.value.trim()).split(/\s+/).filter(Boolean);
    var ranked = commandOptions.map(function (button, index) {
      var terms = commandTerms[index];
      var score = tokens.reduce(function (sum, token) {
        return sum + Math.min(matchCommand(token, terms.title), 2 + matchCommand(token, terms.details));
      }, 0);
      button.parentElement.hidden = !Number.isFinite(score);
      return { button: button, score: score };
    }).sort(function (a, b) { return a.score - b.score; });
    ranked.forEach(function (entry) { commandList.append(entry.button.parentElement); });
    visibleCommands = ranked.filter(function (entry) { return Number.isFinite(entry.score); })
      .map(function (entry) { return entry.button; });
    commandEmpty.hidden = visibleCommands.length > 0;
    setCmdkSelected(0);
  }
  function setCmdkSelected(i) {
    var count = visibleCommands.length;
    cmdkIndex = count ? (i + count) % count : -1;
    var active = visibleCommands[cmdkIndex];
    commandOptions.forEach(function (button) {
      button.setAttribute("aria-selected", String(button === active));
    });
    if (active?.id) commandSearch?.setAttribute("aria-activedescendant", active.id);
    else commandSearch?.removeAttribute("aria-activedescendant");
    return active;
  }
  function openCmdk() {
    if (!backdrop || !dialog) return;
    cmdkReturnFocus = document.activeElement;
    if (nav && nav.classList.contains("is-open")) {
      if (nav.contains(cmdkReturnFocus)) cmdkReturnFocus = toggle;
      setNavOpen(false);
    }
    backdrop.hidden = false;
    backdrop.classList.add("is-open");
    backdrop.removeAttribute("hidden");
    document.body.classList.add("cmdk-open");
    if (commandSearch) {
      commandSearch.value = "";
      filterCommands();
      commandSearch.focus({ preventScroll: true });
    } else setCmdkSelected(0)?.focus();
  }
  function closeCmdk() {
    stopFeedback(dialog);
    commandOptions.forEach(stopFeedback);
    if (backdrop) {
      backdrop.classList.remove("is-open");
      backdrop.hidden = true;
      backdrop.setAttribute("hidden", "");
    }
    document.body.classList.remove("cmdk-open");
    clearOverlayResidue();
    var returnTarget = cmdkReturnFocus;
    if (!returnTarget || returnTarget === document.body || !returnTarget.isConnected ||
        dialog.contains(returnTarget) || !returnTarget.getClientRects().length) returnTarget = cmdkTrigger;
    if (returnTarget && typeof returnTarget.focus === "function") returnTarget.focus({ preventScroll: true });
  }
  function runCmdk(btn) {
    if (!btn) return;
    var action = btn.getAttribute("data-cmdk-action");
    closeCmdk();
    if (action === "theme") {
      document.querySelector("[data-theme-toggle]")?.click();
      return;
    }
    if (action === "shortcuts") {
      shortcuts?.showModal();
      return;
    }
    if (action === "open-book") {
      var launch = document.getElementById("archive-launch");
      if (launch && !launch.hidden) {
        launch.click();
        return;
      }
      var fallback = btn.getAttribute("data-fallback-href");
      var desktopMotion = matchMedia("(min-width:860px) and (prefers-reduced-motion:no-preference)").matches &&
        document.documentElement.dataset.motion !== "paused";
      if (fallback && (launch || !desktopMotion)) {
        location.href = fallback;
        return;
      }
    }
    var href = btn.getAttribute("data-href");
    var external = btn.getAttribute("data-external") === "1";
    if (!href) return;
    if (external) {
      window.open(href, "_blank", "noopener,noreferrer");
      return;
    }
    /* same-page hash */
    try {
      var url = new URL(href, window.location.href);
      var samePage = url.pathname === location.pathname ||
        (location.pathname === "/" && url.pathname === "/index.html") ||
        (location.pathname === "/index.html" && url.pathname === "/");
      var target = url.hash && document.getElementById(url.hash.slice(1));
      if (samePage && target) {
        location.hash = url.hash;
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        return;
      }
      location.href = href;
    } catch (err) {
      location.href = href;
    }
  }

  if (cmdkTrigger) {
    cmdkTrigger.addEventListener("click", function () {
      openCmdk();
    });
  }
  if (backdrop) {
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeCmdk();
    });
  }
  commandOptions.forEach(function (btn) {
    btn.addEventListener("click", function () {
      runCmdk(btn);
    });
    btn.addEventListener("focus", function () {
      var index = visibleCommands.indexOf(btn);
      if (index >= 0) setCmdkSelected(index);
    });
  });
  commandSearch?.addEventListener("input", filterCommands);
  shortcuts?.addEventListener("click", function (e) {
    if (e.target !== shortcuts) return;
    var bounds = shortcuts.getBoundingClientRect();
    if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) shortcuts.close();
  });

  document.addEventListener("keydown", function (e) {
    if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || document.querySelector("dialog[open]")) return;
    var isOpen = backdrop?.classList.contains("is-open");
    var editable = e.target instanceof HTMLElement &&
      (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
    var metaK = e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey;
    if (metaK) {
      if (!backdrop) return;
      e.preventDefault();
      if (isOpen) closeCmdk();
      else openCmdk();
      return;
    }
    if (e.key === "?" && !editable && !e.altKey && !e.ctrlKey && !e.metaKey && shortcuts) {
      e.preventDefault();
      if (isOpen) closeCmdk();
      shortcuts.showModal();
      return;
    }
    if (!isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeCmdk();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      var active = setCmdkSelected(cmdkIndex + (e.key === "ArrowDown" ? 1 : -1));
      if (document.activeElement === commandSearch) active?.scrollIntoView({ block: "nearest" });
      else active?.focus();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      runCmdk(visibleCommands[cmdkIndex]);
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      var focusable = [commandSearch, ...visibleCommands].filter(Boolean);
      var current = focusable.indexOf(document.activeElement);
      var next = (current + (e.shiftKey ? -1 : 1) + focusable.length) % focusable.length;
      (focusable[next] || dialog).focus();
    }
  });

  /* ---------- magnetic CTA (fine pointer, ≤6px) ---------- */
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && !reduceMotion) {
    document.querySelectorAll(".btn-cta-strong").forEach(function (btn) {
      btn.classList.add("is-magnetic");
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2);
        var y = e.clientY - (r.top + r.height / 2);
        var max = 6;
        var mx = Math.max(-max, Math.min(max, x * 0.15));
        var my = Math.max(-max, Math.min(max, y * 0.15));
        btn.style.setProperty("--mx", mx.toFixed(2) + "px");
        btn.style.setProperty("--my", my.toFixed(2) + "px");
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.setProperty("--mx", "0px");
        btn.style.setProperty("--my", "0px");
      });
    });
  }

  /* ---------- 3.8 Muted 429 preview video in CSS device frame ---------- */
  document.querySelectorAll("[data-replay-video-frame]").forEach(function (frame) {
    var video = frame.querySelector("video[data-replay-video]");
    if (!video) return;
    var badge = frame.querySelector("[data-video-badge]");
    var touchOrNarrow = window.matchMedia("(hover: none), (max-width: 739px)");
    var optIn = frame.hasAttribute("data-replay-opt-in");
    var playButton = frame.querySelector("[data-replay-play]");
    var inViewport = false;
    var pointerOrFocus = false;
    var manualPlaying = false;

    function motionAllowed() {
      return !isMotionDisabled();
    }

    function setBadge(text) {
      if (badge) badge.textContent = text;
    }

    function stopToPoster(resetFrame) {
      manualPlaying = false;
      frame.classList.remove("is-video-playing");
      try { video.pause(); } catch (e) {}
      if (optIn && !touchOrNarrow.matches) video.hidden = true;
      if (resetFrame) {
        try { video.currentTime = 0; } catch (e) {}
        try { video.load(); } catch (e) {}
      }
      if (!motionAllowed()) setBadge("静态封面 · 已暂停动效");
      else setBadge(touchOrNarrow.matches ? "进入视口播放 · 静音" : "悬停或聚焦播放 · 静音");
    }

    function startPlayback(explicit) {
      if ((!explicit && !motionAllowed()) || document.hidden) {
        stopToPoster(!optIn);
        return;
      }
      if (optIn) {
        video.hidden = false;
        video.controls = touchOrNarrow.matches;
        if (playButton) playButton.hidden = true;
      }
      video.muted = true;
      var p = video.play();
      if (p && typeof p.then === "function") {
        p.then(function () {
          frame.classList.add("is-video-playing");
          setBadge("回放中 · 静音");
        }).catch(function () {
          frame.classList.remove("is-video-playing");
          if (optIn) {
            video.hidden = true;
            if (playButton && touchOrNarrow.matches) playButton.hidden = false;
          }
        });
      } else {
        frame.classList.add("is-video-playing");
        setBadge("回放中 · 静音");
      }
    }

    function syncVideoState() {
      if (optIn) {
        var nativeControls = touchOrNarrow.matches;
        if (playButton) playButton.hidden = !nativeControls || !video.hidden;
        if (video.controls !== (nativeControls && !video.hidden)) video.controls = nativeControls && !video.hidden;
        if (nativeControls) {
          if (document.hidden) stopToPoster(false);
          else if (video.paused) setBadge("点按播放 · 静音");
          return;
        }
      }
      if (!motionAllowed() || document.hidden) {
        stopToPoster(!optIn);
        return;
      }
      if (touchOrNarrow.matches) {
        if (inViewport) startPlayback();
        else stopToPoster(false);
      } else {
        if (pointerOrFocus || manualPlaying) startPlayback();
        else stopToPoster(false);
      }
    }

    frame.addEventListener("mouseenter", function () {
      if (touchOrNarrow.matches) return;
      pointerOrFocus = true;
      syncVideoState();
    });
    frame.addEventListener("mouseleave", function () {
      if (touchOrNarrow.matches) return;
      pointerOrFocus = false;
      manualPlaying = false;
      syncVideoState();
    });
    frame.addEventListener("focusin", function () {
      pointerOrFocus = true;
      syncVideoState();
    });
    frame.addEventListener("focusout", function (e) {
      if (frame.contains(e.relatedTarget)) return;
      pointerOrFocus = false;
      manualPlaying = false;
      syncVideoState();
    });
    frame.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      if ((optIn && touchOrNarrow.matches) || (e.target !== frame && e.target !== video)) return;
      e.preventDefault();
      if (!motionAllowed()) return;
      if (frame.classList.contains("is-video-playing")) stopToPoster(false);
      else {
        manualPlaying = true;
        startPlayback();
      }
    });

    if (!optIn && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        inViewport = Boolean(entries[0] && entries[0].isIntersecting);
        syncVideoState();
      }, { threshold: 0.45 });
      io.observe(frame);
    }

    if (optIn) {
      if (playButton) playButton.addEventListener("click", function () {
        startPlayback(true);
        if (!video.hidden) video.focus({ preventScroll: true });
      });
      video.addEventListener("play", function () {
        if (touchOrNarrow.matches) setBadge("回放中 · 静音");
      });
      video.addEventListener("pause", function () {
        if (touchOrNarrow.matches) setBadge("点按播放 · 静音");
      });
    }
    document.addEventListener("jjh:motionchange", syncVideoState);
    reducedMediaQuery.addEventListener("change", syncVideoState);
    document.addEventListener("visibilitychange", syncVideoState);
    touchOrNarrow.addEventListener("change", syncVideoState);
    syncVideoState();
  });

  /* ---------- 3.9 Algorithm #2 step-by-step walkthrough ---------- */
  document.querySelectorAll("[data-algo-walkthrough]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-walk-tab]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll("[data-walk-panel]"));
    var prevBtn = root.querySelector("[data-walk-prev]");
    var nextBtn = root.querySelector("[data-walk-next]");
    var allBtn = root.querySelector("[data-walk-all]");
    var statusEl = root.querySelector("[data-walk-status]");
    if (!tabs.length || !panels.length) return;

    var current = 0;
    var showAll = false;

    function motionAllowed() {
      return !isMotionDisabled();
    }

    function renderWalk(animate) {
      var forceAll = showAll || !motionAllowed();
      root.setAttribute("data-walk-mode", forceAll ? "all" : "step");
      tabs.forEach(function (tab, i) {
        var active = !forceAll && i === current;
        tab.classList.toggle("is-active", active || (forceAll && i === current));
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.setAttribute("aria-current", active ? "step" : "false");
        tab.setAttribute("tabindex", i === current ? "0" : "-1");
      });
      panels.forEach(function (panel, i) {
        var visible = forceAll || i === current;
        panel.hidden = !visible;
        panel.classList.toggle("is-active", visible);
        if (visible && animate && motionAllowed() && !forceAll) {
          motionFeedback(panel, [
            { opacity: 0, transform: "translateY(6px)" },
            { opacity: 1, transform: "translateY(0)" }
          ], { duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        }
      });
      if (prevBtn) prevBtn.disabled = forceAll || current <= 0;
      if (nextBtn) nextBtn.disabled = forceAll || current >= panels.length - 1;
      if (allBtn) {
        allBtn.setAttribute("aria-pressed", String(forceAll));
        allBtn.textContent = forceAll ? (motionAllowed() ? "回到分步走读" : "已展开完整推导") : "显示完整推导";
        allBtn.disabled = !motionAllowed();
      }
      if (statusEl) {
        statusEl.textContent = forceAll
          ? "完整推导（3 / 3 步）· 恢复系数 0.5 · 冷却项贡献 0.075"
          : "第 " + (current + 1) + " / " + panels.length + " 步：" + (tabs[current].getAttribute("data-walk-label") || "");
      }
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        showAll = false;
        current = idx;
        renderWalk(true);
      });
      tab.addEventListener("keydown", function (e) {
        var nextIdx = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") nextIdx = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          showAll = false;
          current = idx;
          renderWalk(false);
          return;
        }
        if (nextIdx !== null) {
          e.preventDefault();
          showAll = false;
          current = nextIdx;
          renderWalk(false);
          tabs[nextIdx].focus();
        }
      });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { if (current > 0) { showAll = false; current -= 1; renderWalk(true); } });
    if (nextBtn) nextBtn.addEventListener("click", function () { if (current < panels.length - 1) { showAll = false; current += 1; renderWalk(true); } });
    if (allBtn) allBtn.addEventListener("click", function () { if (!motionAllowed()) return; showAll = !showAll; renderWalk(false); });
    document.addEventListener("jjh:motionchange", function () { renderWalk(false); });
    reducedMediaQuery.addEventListener("change", function () { renderWalk(false); });
    renderWalk(false);
  });

  /* ---------- 3.7 / 3.9 Measured-height 180ms disclosure for algorithm details ---------- */
  document.querySelectorAll(".algorithm-note details").forEach(function (details) {
    var summary = details.querySelector("summary");
    var body = details.querySelector("pre");
    if (!summary || !body) return;
    var anim = null;
    summary.addEventListener("click", function (e) {
      if (reduceMotion || document.documentElement.dataset.motion === "paused" || !details.animate) return;
      e.preventDefault();
      if (anim) anim.cancel();
      var startH = details.offsetHeight;
      if (!details.open) {
        details.open = true;
        var endH = details.offsetHeight;
        details.style.overflow = "hidden";
        anim = details.animate([
          { height: startH + "px", opacity: 0.92 },
          { height: endH + "px", opacity: 1 }
        ], { duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        anim.onfinish = anim.oncancel = function () {
          details.style.overflow = "";
          anim = null;
        };
      } else {
        var closedH = summary.offsetHeight;
        details.style.overflow = "hidden";
        anim = details.animate([
          { height: startH + "px", opacity: 1 },
          { height: closedH + "px", opacity: 0.92 }
        ], { duration: 170, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        anim.onfinish = function () {
          details.open = false;
          details.style.overflow = "";
          anim = null;
        };
        anim.oncancel = function () {
          details.style.overflow = "";
          anim = null;
        };
      }
    });
  });
})();

// Provide the same short exit on engines without cross-document view transitions.
if (!("CSSViewTransitionRule" in window)) {
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target || link.download || link.origin !== location.origin || link.pathname === location.pathname) return;
    if (!/\/projects\/(network|platform-tree|jjh-builds-platform|platform-folio)\.html$/.test(link.pathname)) return;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || document.documentElement.dataset.motion === "paused") return;
    event.preventDefault();
    document.body.animate([{opacity:1},{opacity:.22}], {duration:230,fill:"forwards"}).finished.then(() => location.assign(link.href));
  });
  window.addEventListener("pageshow", e => { if (e.persisted) document.body.getAnimations().forEach(a => a.cancel()); });
}

;
(function () {
  "use strict";
  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var header = document.querySelector(".site-header");
  var stage = document.querySelector("[data-stage]");
  var controls = document.querySelectorAll("[data-motion-toggle]");
  var preference = "on";
  try { preference = localStorage.getItem("jjh-motion") === "off" ? "off" : "on"; } catch (error) {}
  var active = new Set();
  var stageVisible = false;
  var pending = false;
  var frame = 0, x = 0, y = 0;
  function enabled() { return !reduced.matches && preference !== "off"; }
  function resetStage() {
    if (!stage) return;
    cancelAnimationFrame(frame); frame = 0;
    stage.style.setProperty("--stage-x", "0deg");
    stage.style.setProperty("--stage-y", "0deg");
  }
  function syncStageVisibility() {
    root.dataset.pageVisible = String(!document.hidden);
    if (stage) stage.classList.toggle("is-stage-visible", stageVisible && !document.hidden);
  }
  function syncMotion() {
    var running = enabled();
    root.dataset.motion = running ? "running" : "paused";
    if (!running) {
      resetStage();
      active.forEach(function (animation) { animation.cancel(); });
      active.clear();
    }
    controls.forEach(function (control) {
      control.hidden = false;
      control.disabled = reduced.matches;
      control.textContent = reduced.matches ? "静态显示" : running ? "暂停动效" : "播放动效";
      control.setAttribute("aria-pressed", String(running));
      control.setAttribute("aria-label", reduced.matches ? "静态显示（系统已开启减少动态）" : running ? "暂停动效（页面装饰）" : "播放动效（页面装饰）");
    });
    syncStageVisibility();
    document.dispatchEvent(new CustomEvent("jjh:motionchange", { detail: { reduced: !running } }));
  }
  controls.forEach(function (control) { control.addEventListener("click", function () {
    preference = enabled() ? "off" : "on";
    try { localStorage.setItem("jjh-motion", preference); } catch (error) {}
    syncMotion();
  }); });
  reduced.addEventListener("change", syncMotion);
  window.addEventListener("storage", function (event) {
    if (event.key !== "jjh-motion") return;
    preference = event.newValue === "off" ? "off" : "on";
    syncMotion();
  });
  document.addEventListener("visibilitychange", syncStageVisibility);
  syncMotion();
  function animate(element, frames, options) {
    if (!element || !enabled() || !element.animate) return;
    var animation = element.animate(frames, options);
    active.add(animation);
    animation.onfinish = animation.oncancel = function () { active.delete(animation); };
  }
  if (stage && "IntersectionObserver" in window) {
    var stageObserver = new IntersectionObserver(function (entries) {
      stageVisible = entries[0].isIntersecting;
      syncStageVisibility();
    }, { threshold: 0.03 });
    stageObserver.observe(stage);
  } else if (stage) { stageVisible = true; syncStageVisibility(); }
  if (stage) {
    stage.addEventListener("pointermove", function (event) {
      if (!enabled() || !fine.matches || event.pointerType === "touch") return;
      var rect = stage.getBoundingClientRect();
      x = Math.max(-3, Math.min(3, ((event.clientY - rect.top) / rect.height - .5) * -6));
      y = Math.max(-4, Math.min(4, ((event.clientX - rect.left) / rect.width - .5) * 8));
      if (!frame) frame = requestAnimationFrame(function () {
        stage.style.setProperty("--stage-x", x.toFixed(2) + "deg");
        stage.style.setProperty("--stage-y", y.toFixed(2) + "deg");
        frame = 0;
      });
    });
    stage.addEventListener("pointerleave", resetStage);
  }
})();

;
(function initCinematic() {
  "use strict";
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
  build();

  /* ---------- Visible Luxury Ambient Gallery Particles (Lightweight Canvas 2D, Zero Dependencies) ---------- */
  (function initAmbientParticles() {
    var field = document.querySelector(".ambient-field");
    if (!field) return;

    var desktopMQ = desktop;
    var reducedMQ = matchMedia("(prefers-reduced-motion: reduce)");

    function createParticleField(canvas, opts) {
      var ctx = canvas.getContext("2d");
      if (!ctx) return null;
      var darkroom = Boolean(opts && opts.darkroom);
      var count = (opts && opts.count) || (darkroom ? 64 : 78);
      var raf = 0;
      var lastTs = 0;
      var w = 1, h = 1, dpr = 1;
      var excludeRect = null;

      /* Deterministic seeded PRNG so static fallback frame also looks thoughtfully composed */
      var seed = darkroom ? 4177 : 1931;
      function rand() {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      }

      var particles = [];
      for (var i = 0; i < count; i++) {
        var depth = 0.35 + rand() * 0.65;
        var kindRoll = rand();
        /* 0: warm gold dust, 1: ivory/paper mote, 2: tilted paper fiber, 3: restrained cool titanium spark */
        var kind = kindRoll < 0.46 ? 0 : (kindRoll < 0.72 ? 1 : (kindRoll < 0.87 ? 2 : 3));
        particles.push({
          x: rand(),
          y: rand(),
          depth: depth,
          kind: kind,
          radius: kind === 2 ? (5.5 + rand() * 5.5) * depth : (1.15 + rand() * 2.45) * depth,
          vx: (3.2 + rand() * 9.5) * depth * (rand() < 0.22 ? -0.6 : 1),
          vy: -(6.5 + rand() * 14.5) * depth,
          swayAmp: (4 + rand() * 11) * depth,
          swayFreq: 0.22 + rand() * 0.42,
          phase: rand() * Math.PI * 2,
          rot: rand() * Math.PI * 2,
          rotSpeed: (rand() - 0.5) * 0.28,
          alphaBase: (0.28 + rand() * 0.52) * (0.55 + depth * 0.45),
          pulseFreq: 0.55 + rand() * 0.9
        });
      }

      function paletteColors() {
        var isDark = darkroom || root.getAttribute("data-theme") === "dark";
        if (isDark) {
          return {
            gold: "242, 206, 128",
            ivory: "246, 236, 214",
            fiber: "229, 194, 124",
            titanium: "152, 194, 224",
            alphaMul: darkroom ? 0.92 : 0.96
          };
        }
        return {
          gold: "162, 110, 26",
          ivory: "126, 94, 48",
          fiber: "142, 100, 34",
          titanium: "84, 118, 146",
          alphaMul: 0.84
        };
      }

      function resize() {
        var host = canvas.parentElement;
        w = (host ? host.clientWidth : window.innerWidth) || window.innerWidth || 1280;
        h = (host ? host.clientHeight : window.innerHeight) || window.innerHeight || 800;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(w * dpr));
        canvas.height = Math.max(1, Math.round(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function draw(nowSec, dt) {
        ctx.clearRect(0, 0, w, h);
        var pal = paletteColors();
        var ex = excludeRect;

        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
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

          /* Soft fade inside active HTML reading-sheet rect so particles never cross/muddy crisp text */
          var maskAlpha = 1;
          if (ex && ex.width > 0 && ex.height > 0) {
            var pad = 22;
            if (px > ex.left - pad && px < ex.left + ex.width + pad && py > ex.top - pad && py < ex.top + ex.height + pad) {
              maskAlpha = 0.04;
            }
          }

          var pulse = 0.68 + 0.32 * Math.sin(nowSec * p.pulseFreq + p.phase * 1.7);
          var alpha = Math.min(0.88, p.alphaBase * pulse * pal.alphaMul * maskAlpha);
          if (alpha < 0.02) continue;

          var rgb = p.kind === 0 ? pal.gold : (p.kind === 1 ? pal.ivory : (p.kind === 2 ? pal.fiber : pal.titanium));

          if (p.kind === 2) {
            /* Delicate floating archival cotton/gold fiber */
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(p.rot);
            ctx.strokeStyle = "rgba(" + rgb + "," + (alpha * 0.85).toFixed(3) + ")";
            ctx.lineWidth = Math.max(0.85, 1.15 * p.depth);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-p.radius * 0.5, 0);
            ctx.quadraticCurveTo(0, p.radius * 0.16, p.radius * 0.5, 0);
            ctx.stroke();
            ctx.restore();
          } else {
            /* Soft outer air glow on larger foreground motes + crisp luminous core */
            if (p.radius > 1.75) {
              var gR = p.radius * 3.1;
              var grad = ctx.createRadialGradient(px, py, 0, px, py, gR);
              grad.addColorStop(0, "rgba(" + rgb + "," + (alpha * 0.62).toFixed(3) + ")");
              grad.addColorStop(0.45, "rgba(" + rgb + "," + (alpha * 0.18).toFixed(3) + ")");
              grad.addColorStop(1, "rgba(" + rgb + ",0)");
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(px, py, gR, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = "rgba(" + rgb + "," + alpha.toFixed(3) + ")";
            ctx.beginPath();
            ctx.arc(px, py, p.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      function shouldAnimate() {
        return desktopMQ.matches && !reducedMQ.matches && enabled() && !document.hidden;
      }

      function step(ts) {
        if (!shouldAnimate()) {
          raf = 0;
          return;
        }
        var dt = lastTs ? Math.min(0.05, Math.max(0, (ts - lastTs) / 1000)) : 0.016;
        lastTs = ts;
        draw(ts * 0.001, dt);
        raf = requestAnimationFrame(step);
      }

      function sync() {
        resize();
        if (shouldAnimate()) {
          if (!raf) {
            lastTs = 0;
            raf = requestAnimationFrame(step);
          }
        } else {
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          /* Mobile / reduced motion: render ONE subtle static frame, zero per-frame loop */
          draw(4.2, 0);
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

    var pageCanvas = document.createElement("canvas");
    pageCanvas.className = "ambient-particles";
    pageCanvas.setAttribute("aria-hidden", "true");
    field.appendChild(pageCanvas);

    var controllers = [];
    var pageCtrl = createParticleField(pageCanvas, { darkroom: false, count: 78 });
    if (pageCtrl) controllers.push(pageCtrl);

    function syncAll() {
      controllers.forEach(function (c) { c.sync(); });
    }
    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncAll, 90);
    }, { passive: true });
    desktopMQ.addEventListener("change", syncAll);
    reducedMQ.addEventListener("change", syncAll);
    document.addEventListener("jjh:motionchange", syncAll);
    document.addEventListener("visibilitychange", syncAll);
    new MutationObserver(syncAll).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-motion"] });

    window.__jjhMountStageParticles = function (canvasEl) {
      if (!canvasEl) return null;
      var ctrl = createParticleField(canvasEl, { darkroom: true, count: 66 });
      if (ctrl) controllers.push(ctrl);
      return ctrl;
    };
    window.__jjhAmbientParticles = {
      get count() { return controllers.length; },
      get animating() { return Boolean(pageCtrl && pageCtrl.isAnimating()); }
    };
  })();
})();

;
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
  const maskWindow = depthMask.querySelector("#archive-window-mask");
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
  const motionLibrary = new URL("../vendor/gsap/gsap.min.js", document.currentScript.src);
  const archiveHome = root.dataset.archiveHome === "true";
  const desktop = matchMedia("(min-width:860px)");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const sheetWidth = 820;
  const sheetHeight = 1060;
  const inkBleed = 3.25;

  let engine = null;
  let motionRequest;
  let chapters = [];
  let growth;
  let trace;
  let available = root.dataset.archiveLoading ? true : undefined;
  let serial = 0;
  let pending = false;
  let chapter = 0;
  let queuedChapter = null;
  let introTimeline = null;
  let manualOpening = false;
  let isTransitioning = false;
  let preparingTurn = false;
  let turnRequest = 0;
  let growthExpanded = false;
  let renderedChapter = -1;
  let renderedPlateChapter = -1;
  let coverSheetVisible = false;
  let pageOverlayVisible = false;
  let turnSheetVisible = false;
  let lastClipPath = "";
  let lastInteraction = performance.now();
  const inkStyle = new WeakMap();

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // The four projected corners define the homography for this sheet or strip.
  function projectInk(element, surface, width = sheetWidth, bleed = 0) {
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

    // Shift source coordinates before the homography, so expanded edges still
    // share the unexpanded strips' page coordinates.
    const matrix = [a, d, 0, g, b, e, 0, h, 0, 0, 1, 0,
      x0 - a * bleed, y0 - d * bleed, 0, 1 - g * bleed];
    const transform = "matrix3d(" + matrix.join(",") + ")";
    const opacity = Math.min(1, surface.opacity).toFixed(3);
    const prior = inkStyle.get(element);
    if (prior?.transform !== transform) element.style.transform = transform;
    if (prior?.opacity !== opacity) element.style.opacity = opacity;
    if (prior?.transform !== transform || prior?.opacity !== opacity) inkStyle.set(element, {transform, opacity});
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
    const paragraphs = (entry.paragraphs ?? []).map(para => {
      if (index === 1) {
        const lines = para.match(/.+?(?:学生，|工作流，|执行过程：|和核对，|与迭代。|$)/gu);
        if (lines) {
          return '<p class="sheet-para sheet-foreword">' +
            lines.map(line => "<span>" + escapeHtml(line) + "</span>").join("") + "</p>";
        }
      }
      return '<p class="sheet-para">' + escapeHtml(para) + "</p>";
    }).join("");
    return "<span class=\"sheet-folio\" aria-hidden=\"true\">" + entry.num + "</span>" +
      "<h2 class=\"sheet-title\">" + escapeHtml(entry.title) + "</h2>" +
      (lead ? "<p class=\"sheet-lead\">" + escapeHtml(lead) + "</p>" : "") +
      paragraphs +
      (rows.length ? "<dl class=\"sheet-body\">" + rows.map(([title, detail]) =>
        "<div class=\"sheet-row\"><dt>" + escapeHtml(title) + "</dt><dd>" + escapeHtml(detail) + "</dd></div>"
      ).join("") + "</dl>" : "") +
      (index === 1 ? '<footer class="sheet-foot sheet-imprint">工匠 · @jjh-python667</footer>' :
        entry.foot ? '<footer class="sheet-foot">' + escapeHtml(entry.foot) + "</footer>" : "");
  }

  function createMovingInkPainter(chapter, side) {
    // Keep extra spreads at display density. The opening and first turn retain
    // more ink samples for their close camera and foreshortened text.
    const density = chapter >= 3 || (chapter === 2 && side === "right") ? 2 : 3;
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
    const glyphs = [];
    const rules = [];
    let drawIdx = 0;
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
      step(batchSize = 12) {
        if (phase === 4) return true;
        if (phase === 0) {
          // Mount in its own frame with strict containment so the browser computes style/layout
          // naturally before measurement instead of triggering a 29ms forced synchronous reflow.
          sheet = document.createElement("div");
          sheet.className = side === "left" ? "archive-page-sheet" : "archive-plate-sheet";
          sheet.style.cssText = "visibility:hidden;position:fixed;left:0;top:0;contain:layout style paint;pointer-events:none;";
          sheet.innerHTML = side === "left" ? renderPage(chapter) : renderPlate(chapter);
          stage.appendChild(sheet);
          phase = 1;
          return false;
        }
        if (phase === 1) {
          bounds = sheet.getBoundingClientRect();
          range = document.createRange();
          const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
          const measureCanvas = document.createElement("canvas");
          const mctx = measureCanvas.getContext("2d", { willReadFrequently: true });
          const ascentCache = new Map();
          textRuns = [];
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const style = getComputedStyle(node.parentElement);
            const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const color = style.color;
            let ascent = ascentCache.get(font);
            if (ascent === undefined) {
              mctx.font = font;
              ascent = mctx.measureText("卷").fontBoundingBoxAscent;
              ascentCache.set(font, ascent);
            }
            textRuns.push({ node, text: node.textContent, font, color, ascent });
          }
          for (const rule of sheet.querySelectorAll(".sheet-title, .sheet-row, .sheet-foot, .plate-imprint, .plate-growth li")) {
            const style = getComputedStyle(rule);
            const box = rule.getBoundingClientRect();
            const top = parseFloat(style.borderTopWidth);
            const bottom = parseFloat(style.borderBottomWidth);
            if (top) rules.push([style.borderTopColor, box.left - bounds.left, box.top - bounds.top, box.width, top]);
            if (bottom) rules.push([style.borderBottomColor, box.left - bounds.left, box.bottom - bounds.top - bottom, box.width, bottom]);
          }
          phase = 2;
          return false;
        }
        if (phase === 2) {
          let measured = 0;
          try {
            while (runIdx < textRuns.length && measured < batchSize) {
              const run = textRuns[runIdx];
              const str = run.text;
              while (charOff < str.length && measured < batchSize) {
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
        const drawBatch = Math.max(batchSize * 2, 24);
        const end = Math.min(glyphs.length, drawIdx + drawBatch);
        for (; drawIdx < end; drawIdx++) {
          const [font, color, ch, x, y] = glyphs[drawIdx];
          if (font !== lastFont) { ctx.font = font; lastFont = font; }
          if (color !== lastColor) { ctx.fillStyle = color; lastColor = color; }
          ctx.fillText(ch, x, y);
        }
        if (drawIdx >= glyphs.length) {
          for (const [color, x, y, w, h] of rules) {
            ctx.fillStyle = color;
            ctx.fillRect(x, y, w, h);
          }
          phase = 4;
        }
        return phase === 4;
      }
    };
  }

  function paintMovingInk(chapter, side) {
    const painter = createMovingInkPainter(chapter, side);
    while (!painter.done) painter.step(4096);
    return painter.canvas;
  }

  function renderPlate(index) {
    const caption = (title, top) => `<p class="plate-caption" style="top:${top}%">${escapeHtml(title)}</p>`;
    const imprint = title => '<div class="plate-imprint"><p>' + title +
      '</p><span aria-hidden="true">' + chapters[index].num + '</span></div>';
    switch (index) {
      case 1:
        return imprint("步步锦窗格");
      case 2:
        return imprint("429 限流换路") +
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
      if (projectInk(container.children[index], quad, width, index === 0 ? 0 : inkBleed)) visible = true;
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
    coverSheetVisible = projectInk(coverSheet, payload.cover);
    if (coverSheetVisible) shadeCoverFoil(payload.cover.foil);
    const depthInk = Boolean(payload.depthInk);
    if (pageInk.hasAttribute("data-depth-ink") !== depthInk) {
      pageInk.toggleAttribute("data-depth-ink", depthInk);
      pageInk.style.visibility = depthInk ? "hidden" : "";
    }
    pageOverlayVisible = false;
    if (!payload.depthInk) {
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
    }
    const { leafSilhouette, windowSilhouette } = payload;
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
      if (cutout) {
        clip = `path(evenodd, "M0,0 H${payload.width} V${payload.height} H0 Z ${cutout}")`;
      }
    }
    if (lastClipPath !== clip) {
      lastClipPath = clip;
      pageInk.style.clipPath = clip;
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
      { until: 2.35, key: "rate-limited", token: "429", size: 154, label: "第 3 步 · 通道 A", detail: "第 1 次尝试返回 HTTP 429" },
      { until: 5.2, key: "cooldown", token: "短冷却", size: 94, label: "第 3 步 · 通道 A", detail: "触发短冷却", printedDetail: "第 1 次尝试 · HTTP 429" },
      { until: 8, key: "rerouted", token: "200", size: 154, label: "第 4 步 · 通道 B", detail: "同一请求沿原追踪号切换" },
      { until: duration, key: "receipt", token: "completed", size: 66, label: "第 6 步 · 回执", detail: "按官方用量口径写入 completed 回执", printedDetail: "usage_source = official" }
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
      text("trace_id = demo-route-01", center, 710, 28, "#ead8b7", 500);
      text("合成回放，非生产实况", center, 752, 24, "#d2c2a7", 500);

      if (canvas.dataset.traceStage !== active.key) {
        canvas.dataset.traceStage = active.key;
        canvas.setAttribute("aria-label", active.label + "，" + active.detail + "。合成回放，非生产实况。");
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
    enter.disabled = isTransitioning || preparingTurn;
    olderGrowth.hidden = chapter !== 5 || !growth?.older.length;
    olderGrowth.disabled = isTransitioning || preparingTurn;
  }

  function markInteracted() {
    lastInteraction = performance.now();
  }

  function skipIntro(focus = false) {
    if (!engine || stage.dataset.scene === "loading") {
      shutStage(focus);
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
    manualOpening = false;
    chapter = 1;
    skip.hidden = true;
    setScene("book-open");
    markInteracted();
    syncUI();
    if (focus || document.activeElement === skip) rail[0].focus({ preventScroll: true });
  }

  function openFromIndex() {
    manualOpening = true;
    engine.prepareIntroClosed();
    setScene("cover-turn");
    engine.snapToRest();
    engine.openCoverToChapter(1, () => finishIntro());
  }

  function playEntrance(warmed = false) {
    introTimeline?.kill();
    chapter = 0;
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
    const timeline = window.gsap.timeline({
      onUpdate: () => {
        if (warmed && !engine.isCoverReady?.()) {
          // If an external visual probe pauses & seeks directly to closed pose (e.g. t=0.84), exit live hold immediately.
          if (timeline.paused() && timeline.time() >= 0.5) {
            engine.ensureRealPBR?.();
          } else if (!timeline.paused() && !coverStarted && timeline.time() >= 0.90) {
            // Keep lamp-on beam & dust live if background Wave 1 shaders need a tiny extra breath before camera/cover motion (0.92s).
            timeline.time(0.90, true);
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
        if (warmed && !timeline.paused() && !engine.isCoverReady?.()) timeline.time(0.90, true);
      }, null, 0.91)
      .call(() => { coverStarted = true; setScene("cover-turn"); }, null, 1)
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

  async function goToChapter(target) {
    if (stage.dataset.scene !== "book-open" || target < 1 || target >= chapters.length) return;
    markInteracted();
    if (isTransitioning) {
      queuedChapter = target;
      return;
    }
    const request = ++turnRequest;
    if (target === chapter) {
      engine.cancelChapterTurn();
      preparingTurn = false;
      syncUI();
      return;
    }
    const from = chapter;
    const ready = engine.prepareChapterTurn(from, target);
    if (ready) {
      preparingTurn = true;
      syncUI();
      if (!await ready || request !== turnRequest) return;
    }
    preparingTurn = false;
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
    if (stage.dataset.scene !== "book-open" || chapter !== 2 || isTransitioning || preparingTurn) return;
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

  function cleanupClipRaster() {
    clipWarmNode?.remove();
    clipWarmNode = null;
  }

  let clipWarmNode = null;
  function warmClipRaster() {
    if (clipWarmNode) return;
    // Trigger Skia Graphite / Dawn to compile its large-path (>256px) hardware-tessellated
    // evenodd clip-path pipeline (TessellateWedgesRenderStep) and Chapter-2 plate text raster
    // during the initial held frame so turn-forward's 98-vertex leafSilhouette never stalls.
    const w = host.clientWidth || 1536;
    const h = host.clientHeight || 864;
    const box = document.createElement("div");
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0.002;overflow:hidden;will-change:clip-path;";
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      pts.push((w * (0.28 + u * 0.44)).toFixed(1) + "," + (h * (0.18 + Math.sin(u * Math.PI) * 0.14)).toFixed(1));
    }
    for (let i = 48; i >= 0; i--) {
      const u = i / 48;
      pts.push((w * (0.28 + u * 0.44)).toFixed(1) + "," + (h * (0.72 + Math.sin(u * Math.PI) * 0.14)).toFixed(1));
    }
    box.style.clipPath = `path(evenodd, "M0,0 H${w} V${h} H0 Z M${pts.join("L")}Z")`;
    const inner = document.createElement("div");
    inner.className = "archive-plate-sheet";
    inner.style.cssText = "position:absolute;left:0;top:0;width:820px;height:1060px;opacity:1;visibility:visible;transform:matrix3d(0.82,0.02,0,0.0001,-0.02,0.78,0,0,0,0,1,0,260,60,0,1);background:#0c0a09;";
    inner.innerHTML = renderPlate(2) + renderPage(2);
    box.append(inner);
    stage.append(box);
    clipWarmNode = box;
  }

  function shutStage(focus = false, keepRenderer = false) {
    cleanupClipRaster();
    serial++;
    pending = false;
    introTimeline?.kill();
    introTimeline = null;
    manualOpening = false;
    trace?.setPlaying(false);
    turnRequest++;
    preparingTurn = false;
    engine?.cancelChapterTurn();
    if (keepRenderer && engine) {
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
    queuedChapter = null;
    growthExpanded = false;
    olderGrowth.setAttribute("aria-pressed", "false");
    olderGrowth.textContent = "展开更早记录";
    renderedChapter = -1;
    renderedPlateChapter = -1;
    handleSurfaceMatrices({ cover: null, leftPage: null, turnBack: null });
    isTransitioning = false;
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
    if (!eligible && (stage.open || engine)) shutStage();
    if (!eligible) delete root.dataset.archiveLoading;
    return eligible;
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

  async function startTheater(fromIndex = false) {
    if (!syncEligibility() || pending || stage.open) return;
    const token = ++serial;
    pending = true;
    try {
      setScene("loading");
      skip.hidden = false;
      syncUI();
      stage.hidden = false;
      stage.showModal();
      root.classList.add("archive-active");
      delete root.dataset.archiveLoading;

      if (engine) {
        trace.seek(0);
        engine.setRendering(true);
        if (fromIndex) openFromIndex();
        else playEntrance();
        return;
      }

      const poster = new Image();
      poster.src = document.querySelector(".platform-preview-video").poster;
      const [module] = await Promise.all([import(library.href), loadBookMotion()]);
      if (serial !== token) return;
      const [THREE] = await Promise.all([module.loadThree(), module.awaitFonts("portfolio")]);
      if (serial !== token) return;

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
        warmClipRaster,
        cleanupClipRaster,
        replayCanvas: traceCanvas,
        setReplayPlaying: trace.setPlaying,
        get replayFrame() { return trace.frame; },
        getReplayTime() { return trace.time; },
        syncUI,
        goToChapter,
        enterDeepScene,
        onSurfaceMatrices: handleSurfaceMatrices,
        onChapterRevealPhase(name) {
          if (manualOpening) setScene(name);
        },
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

      await engine.warmOpening();
      if (serial !== token) return;
      engine.setRendering(true);
      if (fromIndex) openFromIndex();
      else playEntrance(true);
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
    else if (scene === "loading" || introTimeline || manualOpening) skipIntro(true);
    else if (scene === "book-open") shutStage(true,true);
  }

  videoToggle.addEventListener("click", () => trace.setPlaying(!trace.playing));
  videoTime.addEventListener("input", () => trace.seek(Number(videoTime.value)));

  skip.addEventListener("click", () => skipIntro(true));
  host.addEventListener("webglcontextlost", () => {
    if (!engine) return;
    available = false;
    launch.hidden = true;
    shutStage();
  }, true);
  launch.addEventListener("click", () => startTheater(true));
  replay.addEventListener("click", () => { if (!isTransitioning) playEntrance(); });
  close.addEventListener("click", () => shutStage(true,true));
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
    } else if (event.key === "Tab" && (stage.dataset.scene === "loading" || introTimeline || manualOpening)) {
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

  window.addEventListener("pagehide", () => { if (stage.open || engine) shutStage(); });
  document.addEventListener("jjh:motionchange", syncEligibility);
  desktop.addEventListener("change", syncEligibility);
  reduced.addEventListener("change", syncEligibility);

  window.__jjhOpeningBook = {
    get chapter() { return chapter; },
    get inDeep() { return stage.dataset.scene === "deep"; },
    get isTransitioning() { return isTransitioning; },
    get intro() { return Boolean(introTimeline || manualOpening); },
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

;
(function () {
  var docEl = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(min-width: 860px) and (hover: hover)").matches;

  /* 2. Circular Ink-Ripple Theme Switch via Native View Transitions API */
  if (!reduced && typeof document.startViewTransition === "function") {
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        if (docEl.dataset.motion === "paused") return;
        ev.stopImmediatePropagation();
        var rect = btn.getBoundingClientRect();
        var x = ev.clientX || (rect.left + rect.width / 2);
        var y = ev.clientY || (rect.top + rect.height / 2);
        var maxR = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );
        docEl.style.setProperty("--ripple-x", x + "px");
        docEl.style.setProperty("--ripple-y", y + "px");
        docEl.style.setProperty("--ripple-r", Math.ceil(maxR) + "px");
        var next = docEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
        docEl.classList.add("artisan-theme-ripple");
        var vt = document.startViewTransition(function () {
          docEl.setAttribute("data-theme", next);
          docEl.style.colorScheme = next;
          try { localStorage.setItem("jjh-theme", next); } catch (e) {}
          document.querySelectorAll("[data-theme-toggle]").forEach(function (t) {
            t.setAttribute("aria-label", next === "dark" ? "切换到浅色主题" : "切换到深色主题");
          });
        });
        vt.finished.finally(function () {
          docEl.classList.remove("artisan-theme-ripple");
        });
      }, true);
    });
  }

  /* 3. Joinery Scroll Reveal & Self-Drawing Brass Hairlines (Desktop only) */
  if (finePointer && !reduced && "IntersectionObserver" in window) {
    docEl.classList.add("artisan-ready");
    var revealTargets = document.querySelectorAll(".artisan-reveal, .works-group");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* 4. Desktop Tactile Paper Card Tilt & Gold Foil Edge Sheen (0 mobile cost) */
  if (finePointer && !reduced) {
    document.querySelectorAll(".card-interactive").forEach(function (card) {
      var raf = 0;
      var lastEv = null;
      function updateTilt() {
        raf = 0;
        if (!lastEv || docEl.dataset.motion === "paused") return;
        var r = card.getBoundingClientRect();
        var px = (lastEv.clientX - r.left) / Math.max(1, r.width);
        var py = (lastEv.clientY - r.top) / Math.max(1, r.height);
        card.style.setProperty("--sheen-x", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--sheen-y", (py * 100).toFixed(1) + "%");
        card.style.setProperty("--tilt-y", ((px - 0.5) * 3.4).toFixed(2) + "deg");
        card.style.setProperty("--tilt-x", ((0.5 - py) * 2.6).toFixed(2) + "deg");
      }
      card.addEventListener("pointermove", function (ev) {
        if (ev.pointerType !== "mouse") return;
        lastEv = ev;
        if (!raf) raf = window.requestAnimationFrame(updateTilt);
      }, { passive: true });
      card.addEventListener("pointerleave", function () {
        lastEv = null;
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
  }
})();
