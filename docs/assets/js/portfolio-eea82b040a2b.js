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
  /* ---------- nav (R6: inert + focus trap when open) ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var lastNavFocus = null;
  function navFocusables() {
    if (!nav) return [];
    return Array.prototype.slice.call(
      nav.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) {
      return !el.hasAttribute("disabled") && el.offsetParent !== null;
    });
  }
  function setNavOpen(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    if (open) {
      lastNavFocus = document.activeElement;
      if ("inert" in HTMLElement.prototype) {
        /* only mark siblings inert if supported — keep header tools usable */
      }
      nav.removeAttribute("inert");
      var items = navFocusables();
      if (items[0]) items[0].focus();
      if (matchMedia("(max-width: 859px)").matches) {
        motionFeedback(nav, [{ opacity: 0, transform: "translateY(-12px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 360 });
        items.forEach(function (item, index) {
          motionFeedback(item, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 300, delay: Math.min(index, 4) * 35 });
        });
      }
    } else {
      stopFeedback(nav);
      nav.querySelectorAll("a").forEach(stopFeedback);
      if (window.matchMedia("(max-width: 859px)").matches) {
        nav.setAttribute("inert", "");
      } else {
        nav.removeAttribute("inert");
      }
      /* R10 P0-2: never leave body/main inert or cmdk veil after nav close */
      if (document.body.hasAttribute("inert")) {
        document.body.removeAttribute("inert");
      }
      var mainEl = document.querySelector("main");
      if (mainEl && mainEl.hasAttribute("inert")) {
        mainEl.removeAttribute("inert");
      }
      document.body.classList.remove("cmdk-open");
      if (lastNavFocus && typeof lastNavFocus.focus === "function") {
        lastNavFocus.focus();
      } else {
        toggle.focus();
      }
    }
  }
  if (toggle && nav) {
    if (window.matchMedia("(max-width: 859px)").matches) {
      nav.setAttribute("inert", "");
    }
    toggle.addEventListener("click", function () {
      setNavOpen(!nav.classList.contains("is-open"));
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 859px)").matches) {
          setNavOpen(false);
          var target = document.getElementById((link.hash || "").slice(1));
          if (target) {
            target.setAttribute("tabindex", "-1");
            target.focus({ preventScroll: true });
          }
        }
      });
    });
    document.addEventListener("keydown", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setNavOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      var items = navFocusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
    window.matchMedia("(max-width: 859px)").addEventListener("change", function (mq) {
      if (!mq.matches) {
        nav.classList.remove("is-open");
        nav.removeAttribute("inert");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "打开导航");
      } else if (!nav.classList.contains("is-open")) {
        nav.setAttribute("inert", "");
      }
    });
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

  document.querySelectorAll("[data-flow-demo]").forEach(function (root) {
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
      live.textContent = "";
      /* force re-announce */
      void live.offsetWidth;
      live.textContent = msg;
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
      }, 200);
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
    var max = progress ? el.scrollHeight - el.clientHeight : 0;
    var ratio = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
    var offset = siteHeader && sections.length ? siteHeader.getBoundingClientRect().bottom + 8 : 72;
    var active = "";
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= offset) active = section.id;
    });
    if (progress) {
      progress.style.transform = "scaleX(" + ratio + ")";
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
  var cmdkReturnFocus = null;
  var cmdkIndex = 0;

  function cmdkItems() {
    if (!dialog) return [];
    return Array.prototype.slice.call(dialog.querySelectorAll(".cmdk-item"));
  }
  function setCmdkSelected(i) {
    var items = cmdkItems();
    if (!items.length) return;
    cmdkIndex = (i + items.length) % items.length;
    items.forEach(function (el, idx) {
      el.setAttribute("aria-selected", idx === cmdkIndex ? "true" : "false");
    });
    items[cmdkIndex].focus();
  }
  function openCmdk() {
    if (!backdrop || !dialog) return;
    var navToggle = document.querySelector(".nav-toggle");
    if (navToggle && navToggle.getAttribute("aria-expanded") === "true") {
      navToggle.click();
    }
    cmdkReturnFocus = document.activeElement;
    backdrop.hidden = false;
    backdrop.classList.add("is-open");
    backdrop.removeAttribute("hidden");
    document.body.classList.add("cmdk-open");
    setCmdkSelected(0);
  }
  function closeCmdk() {
    stopFeedback(dialog);
    cmdkItems().forEach(stopFeedback);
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
    if (action === "theme") {
      applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
      closeCmdk();
      return;
    }
    var href = btn.getAttribute("data-href");
    var external = btn.getAttribute("data-external") === "1";
    closeCmdk();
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
  cmdkItems().forEach(function (btn) {
    btn.addEventListener("click", function () {
      runCmdk(btn);
    });
  });

  document.addEventListener("keydown", function (e) {
    var metaK = (e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey);
    if (metaK) {
      e.preventDefault();
      if (backdrop && backdrop.classList.contains("is-open")) closeCmdk();
      else openCmdk();
      return;
    }
    if (!backdrop || !backdrop.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeCmdk();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCmdkSelected(cmdkIndex + 1);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setCmdkSelected(cmdkIndex - 1);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      runCmdk(cmdkItems()[cmdkIndex]);
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      setCmdkSelected(e.shiftKey ? cmdkIndex - 1 : cmdkIndex + 1);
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
      if (resetFrame) {
        try { video.currentTime = 0; } catch (e) {}
        try { video.load(); } catch (e) {}
      }
      if (!motionAllowed()) setBadge("静态封面 · 已暂停动效");
      else setBadge(touchOrNarrow.matches ? "进入视口播放 · 静音" : "悬停或聚焦播放 · 静音");
    }

    function startPlayback() {
      if (!motionAllowed() || document.hidden) {
        stopToPoster(true);
        return;
      }
      video.muted = true;
      var p = video.play();
      if (p && typeof p.then === "function") {
        p.then(function () {
          frame.classList.add("is-video-playing");
          setBadge("回放中 · 静音");
        }).catch(function () {
          frame.classList.remove("is-video-playing");
        });
      } else {
        frame.classList.add("is-video-playing");
        setBadge("回放中 · 静音");
      }
    }

    function syncVideoState() {
      if (!motionAllowed() || document.hidden) {
        stopToPoster(true);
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
      if (e.target !== frame && e.target !== video) return;
      e.preventDefault();
      if (!motionAllowed()) return;
      if (frame.classList.contains("is-video-playing")) stopToPoster(false);
      else {
        manualPlaying = true;
        startPlayback();
      }
    });

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        inViewport = Boolean(entries[0] && entries[0].isIntersecting);
        syncVideoState();
      }, { threshold: 0.45 });
      io.observe(frame);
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
      control.setAttribute("aria-label", reduced.matches ? "系统已开启减少动态，当前为静态显示" : running ? "暂停页面装饰动效" : "播放页面装饰动效");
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
(function () {
  "use strict";
  var root = document.documentElement;
  var main = document.querySelector("main");
  if (!main) return;
  var gsap = window.gsap;
  var fine = matchMedia("(hover: hover) and (pointer: fine)");
  var mobile = matchMedia("(max-width: 640px)");
  var opening = null, openingPlayed = false, entryObserver = null;
  var entriesInMotion = new Map(), visited = new Set(), registry = [];
  var previousScroll = window.scrollY, previousScrollAt = performance.now(), fastUntil = 0;
  var hoverFrame = 0, glowTarget = null, glowX = 50, glowY = 0;
  var entranceEase = "cubic-bezier(.22, 1, .36, 1)";
  var maxEntrances = 3;
  function enabled() { return root.dataset.motion === "running"; }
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
    var distance = mobile.matches ? 10 : 16;
    var animation = target.animate([
      { translate: "0 " + distance + "px", opacity: .9 },
      { translate: "0 0", opacity: 1 }
    ], { duration: mobile.matches ? 320 : 420, easing: entranceEase });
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
    if (mobile.matches) opening.timeScale(1.25);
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
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) teardown();
    else build();
  });
  window.addEventListener("pagehide", teardown);
  window.addEventListener("pageshow", function (event) { if (event.persisted) build(); });
  build();
})();

;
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
      return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch (e) {
      return false;
    }
  }
  var webglAvailable = hasWebGL();

  function isReduced() {
    return reducedMQ.matches || document.documentElement.dataset.motion === "paused";
  }
  function canUseBookMode() {
    return desktopMQ.matches && !isReduced() && webglAvailable;
  }

  /* Five fixed chapters (100% 工匠's own verified JJH Builds evidence) */
  var CHAPTERS = [
    {
      index: 0,
      num: "00",
      title: "封面 JJH Builds",
      pullHint: ""
    },
    {
      index: 1,
      num: "01",
      title: "平台是什么",
      kicker: "CHAPTER 01 · ARCHITECTURE",
      lead: "用任务号定位工作本身，用同一追踪号 trace_id 把 Studio 发起、独立审批、检查点续跑、模型通道选路与账本回执串成可回查闭环。",
      bullets: [
        ["Studio 发起", "校验本机身份与项目范围，签发 trace_id 串起全链路证据。"],
        ["独立审批与续跑", "敏感动作经独立复核批准，暂停写入检查点、恢复后继续。"],
        ["模型通道选路", "六项健康指标打分，遇 429 限流快速切换健康通道并留档。"],
        ["雷达与构建指纹", "证据达标才启用新维度，切换版本前核对新进程源码指纹。"]
      ],
      foot: "公开证据 · 案例页 #platform-flow · 原理文档",
      windowTag: "点击视窗进入 · 四阶段闭环拆解",
      pullHint: "向右拉动拉页进入 · 平台四阶段流程"
    },
    {
      index: 2,
      num: "02",
      title: "429 回放",
      kicker: "CHAPTER 02 · SYNTHETIC REPLAY",
      lead: "以合成事件回放 trace_id = demo-route-01 对照限流换路：第 3 步通道 A 返回 429，第 4 步仍在模型路由节点切至通道 B 返回 200。",
      bullets: [
        ["第 1 次尝试", "模型路由选中通道 A，返回 HTTP 429，通道进入短冷却。"],
        ["第 2 次尝试", "同一追踪号立刻切换至备用通道 B，返回 HTTP 200。"],
        ["账本对账", "route_attempts 保留两次尝试，usage_source = official。"],
        ["数据口径", "本片录制自公开合成回放，不代表线上真实生产流量。"]
      ],
      foot: "合成回放 · demo-route-01 · 10.8s 静音短片",
      windowTag: "点击视窗进入 · 观看 429 换路静音短片",
      pullHint: "向右拉动拉页进入 · 429 换路静音短片"
    },
    {
      index: 3,
      num: "03",
      title: "算法走读",
      kicker: "CHAPTER 03 · ROUTE RECOVERY",
      lead: "对应案例页第 2 篇算例「429 之后，通道怎样重新参与选路」（route_health.py 第 106–109 行）：短冷却结束后按恢复窗口逐步恢复权重。",
      bullets: [
        ["假设输入", "短冷却刚结束 15 秒，恢复窗口 30 秒，满额权重 0.15。"],
        ["恢复系数", "min(1.0, max(0.0, 15 ÷ 30)) = 0.5（第 30 秒达 1.0）。"],
        ["冷却项贡献", "0.15 × 0.5 = 0.075，状态 recovering，到 30 秒拿满 0.15。"],
        ["真实限度", "该时间窗用于平台内部评分，实际恢复看下一次请求回执。"]
      ],
      foot: "公开源码 · route_health.py#L106-L109",
      windowTag: "点击视窗进入 · 交互式数据走一遍",
      pullHint: "向右拉动拉页进入 · 429 冷却恢复走读"
    },
    {
      index: 4,
      num: "04",
      title: "公开模块 / 示例",
      kicker: "CHAPTER 04 · RUNNABLE MODULES",
      lead: "将动态能力雷达升维与后端构建指纹抽成可本地运行、带自动化测试的独立示例仓 platform-module-examples，与脱敏公开仓互为对照。",
      bullets: [
        ["动态能力雷达", "Node.js 22.18+ · 320×320 坐标系模拟七维逐步升到十维。"],
        ["后端构建指纹", "Python 3.11+ · 结合 Git 提交与源码原始字节校验构建身份。"],
        ["脱敏公开仓", "含源码快照、同源主题工作原理、数据架构与四种合成回放。"],
        ["独立图谱页", "全站关系见项目网络页，从属层级见平台结构树（书内不嵌套）。"]
      ],
      foot: "公开证据 · platform-module-examples · 合成数据",
      windowTag: "点击视窗进入 · 模块运行命令与入口",
      pullHint: "向右拉动拉页进入 · 模块命令与公开入口"
    }
  ];

  var threePromise = null;
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "../assets/vendor/three-0.149.0.min.js";
      s.async = true;
      s.onload = function () {
        if (window.THREE) resolve(window.THREE);
        else reject(new Error("THREE not found"));
      };
      s.onerror = function () { reject(new Error("Failed to load Three.js UMD")); };
      document.head.appendChild(s);
    });
    return threePromise;
  }

  /* ---------- High-DPI Procedural Editorial Canvas Textures ---------- */
  function wrapLines(ctx, text, maxW) {
    var lines = [];
    var current = "";
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === "\n") {
        lines.push(current);
        current = "";
        continue;
      }
      var test = current + ch;
      if (ctx.measureText(test).width > maxW && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function paintPaperBase(ctx, w, h, side) {
    var grad = ctx.createLinearGradient(0, 0, w, 0);
    if (side === "left") {
      grad.addColorStop(0, "#e3d9c8");
      grad.addColorStop(0.82, "#ece3d4");
      grad.addColorStop(0.94, "#d6c8b2");
      grad.addColorStop(1, "#b5a48b");
    } else {
      grad.addColorStop(0, "#b5a48b");
      grad.addColorStop(0.06, "#d6c8b2");
      grad.addColorStop(0.18, "#ece3d4");
      grad.addColorStop(1, "#e3d9c8");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    /* Subtle cotton fiber speckle & archival paper tooth */
    ctx.fillStyle = "rgba(78, 62, 44, 0.045)";
    for (var i = 0; i < 820; i++) {
      var px = (Math.sin(i * 127.1 + (side === "left" ? 1 : 9)) * 43758.5453) % 1;
      var py = (Math.sin(i * 311.7 + (side === "left" ? 3 : 11)) * 43758.5453) % 1;
      px = (px < 0 ? px + 1 : px) * w;
      py = (py < 0 ? py + 1 : py) * h;
      ctx.fillRect(px, py, (i % 3) + 1.2, 1.4);
    }
  }

  function createDeskTexture(THREE) {
    var w = 1024, h = 1024;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#08080b";
    ctx.fillRect(0, 0, w, h);
    var rg = ctx.createRadialGradient(w * 0.48, h * 0.48, 40, w * 0.5, h * 0.5, w * 0.48);
    rg.addColorStop(0, "#241f1c");
    rg.addColorStop(0.45, "#151314");
    rg.addColorStop(0.78, "#0c0b0e");
    rg.addColorStop(1, "#060608");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
    /* Fine brushed walnut / matte cloth surface grain */
    ctx.fillStyle = "rgba(255, 232, 206, 0.016)";
    for (var y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createCoverTexture(THREE) {
    var w = 1024, h = 1320;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");

    /* Deep editorial slate-charcoal bookcloth (original design, zero copied cover) */
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#232934");
    bg.addColorStop(0.55, "#191e27");
    bg.addColorStop(1, "#12161d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    /* Subtle linen weave lines */
    ctx.fillStyle = "rgba(255, 245, 232, 0.024)";
    for (var y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 1);
    for (var x = 0; x < w; x += 8) ctx.fillRect(x, 0, 1, h);

    /* Left spine crease */
    var spine = ctx.createLinearGradient(0, 0, 96, 0);
    spine.addColorStop(0, "rgba(0,0,0,0.48)");
    spine.addColorStop(0.55, "rgba(255,255,255,0.06)");
    spine.addColorStop(0.62, "rgba(0,0,0,0.34)");
    spine.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = spine;
    ctx.fillRect(0, 0, 96, h);

    /* Subtle inset debossed architectural frame */
    ctx.strokeStyle = "rgba(236, 214, 190, 0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(124, 96, w - 196, h - 192);

    /* Terracotta vertical accent rule */
    ctx.fillStyle = "#d96a44";
    ctx.fillRect(166, 174, 68, 5);

    ctx.fillStyle = "#e6b999";
    ctx.font = "600 24px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("00 / PUBLIC EVIDENCE MONOGRAPH", 166, 234);

    ctx.fillStyle = "#f7f1e8";
    ctx.font = "800 94px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    ctx.fillText("JJH Builds", 164, 370);
    ctx.fillText("平台档案", 164, 480);

    ctx.fillStyle = "rgba(235, 226, 214, 0.78)";
    ctx.font = "400 32px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    var subLines = wrapLines(ctx, "人工智能专业大一主项目公开证据册：记录任务发起、独立审批、429 限流换路、冷却恢复算法与可独立测试模块。", w - 340);
    subLines.forEach(function (line, i) {
      ctx.fillText(line, 166, 576 + i * 50);
    });

    /* Subtle geometric diagram emblem on lower cover */
    ctx.strokeStyle = "rgba(236, 214, 190, 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(166, 860);
    ctx.lineTo(w - 126, 860);
    ctx.stroke();

    var cols = [
      ["CHAPTERS", "00 封面 · 01 平台 · 02 回放 · 03 走读 · 04 模块"],
      ["EVIDENCE", "脱敏公开仓 · 合成事件回放 · 固定提交源码行号"]
    ];
    cols.forEach(function (row, idx) {
      var ry = 928 + idx * 106;
      ctx.fillStyle = "#d96a44";
      ctx.font = "700 20px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText(row[0], 166, ry);
      ctx.fillStyle = "#ece4d8";
      ctx.font = "500 26px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
      ctx.fillText(row[1], 166, ry + 40);
    });

    ctx.fillStyle = "rgba(232, 222, 208, 0.62)";
    ctx.font = "500 23px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("工匠 · @jjh-python667", 166, h - 140);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function createEndpaperTexture(THREE) {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 660;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#262c36";
    ctx.fillRect(0, 0, 512, 660);
    ctx.strokeStyle = "rgba(235, 224, 208, 0.08)";
    ctx.lineWidth = 1;
    for (var x = 24; x < 512; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 660); ctx.stroke(); }
    for (var y = 24; y < 660; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createPageEdgeTexture(THREE) {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#e6ddce";
    ctx.fillRect(0, 0, 512, 128);
    for (var y = 0; y < 128; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? "rgba(120, 102, 82, 0.24)" : "rgba(255, 252, 245, 0.35)";
      ctx.fillRect(0, y, 512, 1.5);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createLeftPageTexture(THREE, ch) {
    var w = 1200, h = 1550;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    paintPaperBase(ctx, w, h, "left");

    var mL = 96, mR = 124, innerW = w - mL - mR;
    /* Running editorial header */
    ctx.fillStyle = "#5c5145";
    ctx.font = "700 26px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(ch.kicker || ("CHAPTER " + ch.num), mL, 96);
    ctx.textAlign = "right";
    ctx.fillText("工匠 · 公开证据", w - mR, 96);
    ctx.textAlign = "left";

    ctx.strokeStyle = "rgba(62, 52, 42, 0.30)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mL, 122);
    ctx.lineTo(w - mR, 122);
    ctx.stroke();

    /* Editorial Chapter Number + Title */
    ctx.fillStyle = "#a62f1b";
    ctx.font = "800 34px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(ch.num, mL, 206);

    ctx.fillStyle = "#12100e";
    ctx.font = "800 84px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    ctx.fillText(ch.title, mL, 304);

    /* Lead paragraph */
    ctx.fillStyle = "#26211c";
    ctx.font = "500 35px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    var leadLines = wrapLines(ctx, ch.lead, innerW);
    var curY = 392;
    leadLines.forEach(function (line) {
      ctx.fillText(line, mL, curY);
      curY += 54;
    });

    /* Structured print callout rows */
    curY += 32;
    ch.bullets.forEach(function (pair) {
      ctx.strokeStyle = "rgba(62, 52, 42, 0.24)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mL, curY);
      ctx.lineTo(w - mR, curY);
      ctx.stroke();
      curY += 48;

      ctx.fillStyle = "#a62f1b";
      ctx.font = "700 30px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
      ctx.fillText(pair[0], mL, curY);

      ctx.fillStyle = "#181411";
      ctx.font = "500 30px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
      var bLines = wrapLines(ctx, pair[1], innerW - 236);
      bLines.forEach(function (bl, bi) {
        ctx.fillText(bl, mL + 236, curY + bi * 46);
      });
      curY += Math.max(66, bLines.length * 46 + 24);
    });

    /* Folio footer & page number */
    ctx.strokeStyle = "rgba(62, 52, 42, 0.26)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mL, h - 122);
    ctx.lineTo(w - mR, h - 122);
    ctx.stroke();
    ctx.fillStyle = "#564b40";
    ctx.font = "600 25px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(ch.foot, mL, h - 74);
    ctx.textAlign = "right";
    ctx.fillText("— " + ch.num + " —", w - mR, h - 74);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 16;
    return tex;
  }

  function createRightPageTexture(THREE, ch) {
    var w = 1024, h = 1320;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    paintPaperBase(ctx, w, h, "right");

    var mL = 112, mR = 88, innerW = w - mL - mR;
    ctx.fillStyle = "#7a6f62";
    ctx.font = "600 21px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("INTERACTIVE WINDOW", mL, 86);
    ctx.textAlign = "right";
    ctx.fillText(ch.num + " / 04", w - mR, 86);
    ctx.textAlign = "left";

    ctx.strokeStyle = "rgba(86, 74, 60, 0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mL, 108);
    ctx.lineTo(w - mR, 108);
    ctx.stroke();

    /* Subtle engraved footprint under the raised 3D pop-up viewing window */
    ctx.strokeStyle = "rgba(120, 102, 82, 0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(mL + 22, 230, innerW - 44, 540);
    ctx.fillStyle = "rgba(120, 102, 82, 0.06)";
    ctx.fillRect(mL + 22, 230, innerW - 44, 540);

    /* Engraved caption & pull-tab guide marks on lower right page (high-contrast editorial ink) */
    ctx.fillStyle = "#9e2e1a";
    ctx.font = "700 28px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    ctx.fillText(ch.windowTag, mL + 18, 846);

    ctx.fillStyle = "#3c342c";
    ctx.font = "500 25px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    var rightGuideLines = wrapLines(ctx, "点上方立体视窗，或向右拖动下方拉页签，镜头将推入本章深层证据。", innerW - 36);
    rightGuideLines.forEach(function (gl, gi) {
      ctx.fillText(gl, mL + 18, 896 + gi * 38);
    });

    /* Horizontal engraved pull-track registration marks */
    var trackY = 1042;
    ctx.strokeStyle = "rgba(90, 74, 56, 0.48)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mL + 18, trackY);
    ctx.lineTo(w - mR - 18, trackY);
    ctx.stroke();
    for (var tx = mL + 18; tx <= w - mR - 18; tx += 74) {
      ctx.beginPath();
      ctx.moveTo(tx, trackY - 9);
      ctx.lineTo(tx, trackY + 9);
      ctx.stroke();
    }
    ctx.fillStyle = "#5c5145";
    ctx.font = "700 20px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("PULL TAB TRACK  →  ENTER SCENE", mL + 18, trackY + 40);

    ctx.fillStyle = "#62574b";
    ctx.textAlign = "right";
    ctx.fillText("JJH BUILDS · " + ch.num, w - mR, h - 66);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function createWindowArtTexture(THREE, ch, replayImg) {
    var w = 1024, h = 640;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");

    ctx.fillStyle = "#111b22";
    ctx.fillRect(0, 0, w, h);

    if (ch.index === 2 && replayImg && replayImg.complete && replayImg.naturalWidth > 0) {
      ctx.drawImage(replayImg, 24, 54, w - 48, Math.round((w - 48) * (401 / 798)));
      ctx.fillStyle = "rgba(10, 18, 22, 0.84)";
      ctx.fillRect(0, h - 78, w, 78);
      ctx.fillStyle = "#ffbe94";
      ctx.font = "700 25px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("trace_id = demo-route-01  ·  A: 429  →  B: 200  →  completed", 36, h - 30);
    } else if (ch.index === 1) {
      ctx.fillStyle = "#f2ebe0";
      ctx.font = "700 28px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("01 / FOUR-STAGE PLATFORM PIPELINE", 44, 72);
      var stages = [
        ["01 Studio", "登记任务号与 trace_id"],
        ["02 独立审批", "复核授权 · 检查点续跑"],
        ["03 模型路由", "六项健康评分 · 429 换路"],
        ["04 账本雷达", "官方用量回执 · 证据升维"]
      ];
      stages.forEach(function (st, idx) {
        var col = idx % 2, row = Math.floor(idx / 2);
        var bx = 44 + col * 480, by = 122 + row * 224;
        ctx.fillStyle = "#1a2630";
        ctx.fillRect(bx, by, 452, 192);
        ctx.strokeStyle = idx === 2 ? "#e07a52" : "rgba(130, 188, 218, 0.42)";
        ctx.lineWidth = 3;
        ctx.strokeRect(bx, by, 452, 192);
        ctx.fillStyle = idx === 2 ? "#ffae88" : "#78d2f2";
        ctx.font = "700 32px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
        ctx.fillText(st[0], bx + 28, by + 76);
        ctx.fillStyle = "#dde7f0";
        ctx.font = "400 26px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
        ctx.fillText(st[1], bx + 28, by + 136);
      });
    } else if (ch.index === 3) {
      ctx.fillStyle = "#78d2f2";
      ctx.font = "700 24px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("03 / route_health.py · L106–L109", 48, 72);
      ctx.fillStyle = "#ffae88";
      ctx.font = "800 84px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("15 ÷ 30 = 0.5", 48, 210);
      ctx.fillStyle = "#f2ebe0";
      ctx.font = "700 44px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("0.15 × 0.5 = 0.075", 48, 304);
      /* Progress bar */
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(48, 366, w - 96, 26);
      ctx.fillStyle = "#e07a52";
      ctx.fillRect(48, 366, (w - 96) * 0.5, 26);
      ctx.fillStyle = "#cbd8e4";
      ctx.font = "400 28px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
      ctx.fillText("短冷却结束 15 秒：状态 recovering，可参选但未拿满；30 秒拿满 0.15", 48, 456);
      ctx.fillStyle = "#8ea3b8";
      ctx.font = "400 23px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
      ctx.fillText("点击进入交互式「输入 → 步骤 → 结果」三步走读", 48, 536);
    } else if (ch.index === 4) {
      ctx.fillStyle = "#78e0b8";
      ctx.font = "700 24px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("04 / platform-module-examples (MIT · 合成数据)", 44, 72);
      var mods = [
        ["动态能力雷达", "Node.js 22.18+", "node radar/demo.mjs", "7 维 → 10 维升维 + 本地测试"],
        ["后端构建指纹", "Python 3.11+", "python -B -m unittest", "Git 提交 + 源码字节指纹校验"]
      ];
      mods.forEach(function (m, idx) {
        var bx = 44 + idx * 480;
        ctx.fillStyle = "#18242e";
        ctx.fillRect(bx, 120, 452, 420);
        ctx.strokeStyle = "rgba(120, 224, 184, 0.45)";
        ctx.lineWidth = 3;
        ctx.strokeRect(bx, 120, 452, 420);
        ctx.fillStyle = "#f2ebe0";
        ctx.font = "700 36px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
        ctx.fillText(m[0], bx + 28, 198);
        ctx.fillStyle = "#78e0b8";
        ctx.font = "600 24px ui-monospace, Menlo, Consolas, monospace";
        ctx.fillText(m[1], bx + 28, 252);
        ctx.fillStyle = "#0e151c";
        ctx.fillRect(bx + 28, 294, 396, 68);
        ctx.fillStyle = "#ffd9b5";
        ctx.font = "500 23px ui-monospace, Menlo, Consolas, monospace";
        ctx.fillText("$ " + m[2], bx + 44, 338);
        ctx.fillStyle = "#cbd8e4";
        ctx.font = "400 25px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
        ctx.fillText(m[3], bx + 28, 434);
      });
    }

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  /* ---------- Three.js Book Engine State ---------- */
  var mode = "flat";
  var currentChapter = 0;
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

  function createThreeBookEngine(THREE, replayImg) {
    var w = webglHost.clientWidth || 960;
    var h = webglHost.clientHeight || 640;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08080b);
    scene.fog = new THREE.FogExp2(0x08080b, 0.068);

    var camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 60);
    var camDefaultPos = { x: 0, y: 5.55, z: 5.95 };
    var camDefaultTarget = { x: 0, y: 0.20, z: 0.14 };
    var camClosedPos = { x: 0, y: 4.85, z: 5.20 };
    var camClosedTarget = { x: 0, y: 0.14, z: 0.08 };
    var camState = {
      px: camClosedPos.x, py: camClosedPos.y, pz: camClosedPos.z,
      tx: camClosedTarget.x, ty: camClosedTarget.y, tz: camClosedTarget.z,
      fov: 34
    };
    camera.position.set(camState.px, camState.py, camState.pz);
    camera.lookAt(camState.tx, camState.ty, camState.tz);

    var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    webglHost.innerHTML = "";
    webglHost.appendChild(renderer.domElement);

    /* Focused warm directional reading beam in a quiet dark space (zero 3D desk lamp) */
    var hemi = new THREE.HemisphereLight(0xd2c4b0, 0x0d0b0a, 0.24);
    scene.add(hemi);

    var keySpot = new THREE.SpotLight(0xffdfb6, 2.35, 24, Math.PI * 0.30, 0.78, 1.12);
    keySpot.position.set(-3.4, 8.2, 3.6);
    keySpot.target.position.set(0.15, 0.15, 0.05);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.width = 2048;
    keySpot.shadow.mapSize.height = 2048;
    keySpot.shadow.camera.near = 2;
    keySpot.shadow.camera.far = 20;
    keySpot.shadow.bias = -0.0004;
    scene.add(keySpot);
    scene.add(keySpot.target);

    var keyFill = new THREE.DirectionalLight(0xffebd0, 0.36);
    keyFill.position.set(2.4, 5.2, 4.4);
    scene.add(keyFill);

    var rimLight = new THREE.DirectionalLight(0x88a4c6, 0.28);
    rimLight.position.set(5.4, 3.4, -4.8);
    scene.add(rimLight);

    /* Dark matte reading desk surface with warm center falloff receiving soft book shadows */
    var deskGeo = new THREE.PlaneGeometry(24, 20);
    var deskMat = new THREE.MeshStandardMaterial({
      map: createDeskTexture(THREE),
      roughness: 0.95,
      metalness: 0.02
    });
    var desk = new THREE.Mesh(deskGeo, deskMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -0.01;
    desk.receiveShadow = true;
    scene.add(desk);

    /* Sparse warm floating micro-dust inside the reading beam (stage-only, disabled on reduced motion) */
    var dustCount = 44;
    var dustPos = new Float32Array(dustCount * 3);
    for (var di = 0; di < dustCount; di++) {
      dustPos[di * 3] = (Math.random() - 0.5) * 8.4;
      dustPos[di * 3 + 1] = 0.6 + Math.random() * 4.0;
      dustPos[di * 3 + 2] = (Math.random() - 0.5) * 5.8;
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    var dustMat = new THREE.PointsMaterial({
      color: 0xffd9ae,
      size: 0.042,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    var dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    /* Pre-generate all editorial textures */
    var coverTex = createCoverTexture(THREE);
    var endpaperTex = createEndpaperTexture(THREE);
    var pageEdgeTex = createPageEdgeTexture(THREE);
    var leftTexes = {};
    var rightTexes = {};
    var winTexes = {};
    for (var ci = 1; ci <= 4; ci++) {
      leftTexes[ci] = createLeftPageTexture(THREE, CHAPTERS[ci]);
      rightTexes[ci] = createRightPageTexture(THREE, CHAPTERS[ci]);
      winTexes[ci] = createWindowArtTexture(THREE, CHAPTERS[ci], replayImg);
    }

    /* ---------- Physical 3D Book Assembly ---------- */
    var PAGE_W = 2.95;
    var PAGE_H = 3.82;
    var BLOCK_T = 0.23;
    var COVER_T = 0.075;
    var COVER_Y_CLOSED = COVER_T + BLOCK_T + COVER_T / 2;
    var COVER_Y_OPEN = COVER_T / 2;

    var bookGroup = new THREE.Group();
    /* Closed state starts shifted left so the front cover sits dead center */
    bookGroup.position.set(-PAGE_W / 2, 0.02, 0);
    scene.add(bookGroup);

    var coverClothMat = new THREE.MeshStandardMaterial({ color: 0x1a202a, roughness: 0.80, metalness: 0.06 });
    var pageEdgeMat = new THREE.MeshStandardMaterial({ map: pageEdgeTex, roughness: 0.90, metalness: 0.0 });
    var endpaperMat = new THREE.MeshStandardMaterial({ map: endpaperTex, roughness: 0.86, metalness: 0.02 });
    var frontCoverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.72, metalness: 0.05 });

    /* Back board (right half under right page stack) */
    var backBoard = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W + 0.14, COVER_T, PAGE_H + 0.16),
      coverClothMat
    );
    backBoard.position.set((PAGE_W + 0.14) / 2, COVER_T / 2, 0);
    backBoard.castShadow = true;
    backBoard.receiveShadow = true;
    bookGroup.add(backBoard);

    /* Spine binding bar along x = 0 (sits cleanly at cover-board level when open; full height when closed) */
    var spineBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, BLOCK_T + COVER_T * 2, PAGE_H + 0.16),
      coverClothMat
    );
    spineBar.position.set(-0.02, (BLOCK_T + COVER_T * 2) / 2, 0);
    spineBar.castShadow = true;
    spineBar.receiveShadow = true;
    bookGroup.add(spineBar);

    /* Right page stack (physical thickness visible on edges!) */
    var rightBlockTopMat = new THREE.MeshStandardMaterial({ map: rightTexes[1], roughness: 0.92, metalness: 0.0 });
    var rightBlock = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W, BLOCK_T, PAGE_H),
      [pageEdgeMat, pageEdgeMat, rightBlockTopMat, pageEdgeMat, pageEdgeMat, pageEdgeMat]
    );
    rightBlock.position.set(PAGE_W / 2 + 0.02, COVER_T + BLOCK_T / 2, 0);
    rightBlock.castShadow = true;
    rightBlock.receiveShadow = true;
    bookGroup.add(rightBlock);

    /* Left page stack (rests ON TOP of opened front cover at y = COVER_T .. COVER_T + BLOCK_T!) */
    var leftBlockTopMat = new THREE.MeshStandardMaterial({ map: leftTexes[1], roughness: 0.92, metalness: 0.0 });
    var leftBlock = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W, BLOCK_T, PAGE_H),
      [pageEdgeMat, pageEdgeMat, leftBlockTopMat, pageEdgeMat, pageEdgeMat, pageEdgeMat]
    );
    leftBlock.position.set(-PAGE_W / 2 - 0.02, COVER_T + BLOCK_T / 2, 0);
    leftBlock.castShadow = true;
    leftBlock.receiveShadow = true;
    leftBlock.visible = false;
    bookGroup.add(leftBlock);

    /* Hinged thick Front Cover pivoted STRICTLY on the LEFT SPINE (x = 0)
     * When closed: sits at y = COVER_Y_CLOSED on top of rightBlock.
     * As it opens 0 -> PI: hinge glides smoothly down to y = COVER_Y_OPEN so the opened board lies flat on desk
     * UNDERNEATH leftBlock — exposing the full printed left page ON TOP of the opened cover! */
    var coverPivot = new THREE.Group();
    coverPivot.position.set(0, COVER_Y_CLOSED, 0);
    bookGroup.add(coverPivot);

    var coverMaterials = [
      coverClothMat, coverClothMat,
      frontCoverMat, /* +Y top face: embossed JJH Builds cover */
      endpaperMat,   /* -Y underside: grid endpaper revealed mid-swing */
      coverClothMat, coverClothMat
    ];
    var frontCoverMesh = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W + 0.14, COVER_T, PAGE_H + 0.16),
      coverMaterials
    );
    frontCoverMesh.position.set((PAGE_W + 0.14) / 2, 0, 0);
    frontCoverMesh.castShadow = true;
    frontCoverMesh.receiveShadow = true;
    frontCoverMesh.name = "front-cover";
    coverPivot.add(frontCoverMesh);

    /* ---------- Curved Content-Carrying Turning Leaf (Front = departing right, Back = arriving left) ---------- */
    var leafSegsX = 28, leafSegsZ = 6;
    var leafFrontGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, leafSegsX, leafSegsZ);
    leafFrontGeo.rotateX(-Math.PI / 2);
    leafFrontGeo.translate(PAGE_W / 2, 0.004, 0);

    /* Proper det=+1 rotation for back face: rotateX(-PI/2) then rotateZ(PI) then translate(+PAGE_W/2, -0.004, 0).
     * Zero negative scale -> proper outward normal (0,-1,0) & non-mirrored Chinese reading left-to-right when flipped! */
    var leafBackGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, leafSegsX, leafSegsZ);
    leafBackGeo.rotateX(-Math.PI / 2);
    leafBackGeo.rotateZ(Math.PI);
    leafBackGeo.translate(PAGE_W / 2, -0.004, 0);

    /* Store undeformed base coordinates for smooth paper arch bending */
    var frontBase = new Float32Array(leafFrontGeo.attributes.position.array);
    var backBase = new Float32Array(leafBackGeo.attributes.position.array);

    var leafFrontMat = new THREE.MeshStandardMaterial({ map: rightTexes[1], roughness: 0.90, metalness: 0.0 });
    var leafBackMat = new THREE.MeshStandardMaterial({ map: leftTexes[2], roughness: 0.90, metalness: 0.0 });
    var leafFrontMesh = new THREE.Mesh(leafFrontGeo, leafFrontMat);
    var leafBackMesh = new THREE.Mesh(leafBackGeo, leafBackMat);
    leafFrontMesh.castShadow = true;
    leafFrontMesh.receiveShadow = true;
    leafBackMesh.castShadow = true;
    leafBackMesh.receiveShadow = true;

    var turnPivot = new THREE.Group();
    turnPivot.position.set(0.02, COVER_T + BLOCK_T + 0.012, 0);
    turnPivot.add(leafFrontMesh);
    turnPivot.add(leafBackMesh);
    turnPivot.visible = false;
    bookGroup.add(turnPivot);

    function applyLeafBend(bendAmount) {
      var fp = leafFrontGeo.attributes.position;
      var bp = leafBackGeo.attributes.position;
      for (var i = 0; i < fp.count; i++) {
        var fbx = frontBase[i * 3];
        var fu = Math.max(0, Math.min(1, fbx / PAGE_W));
        /* Organic curling paper arc: slight crown near spine, soft trailing drape toward outer edge */
        var farc = Math.sin(fu * Math.PI) * bendAmount + Math.sin(fu * Math.PI * 2) * bendAmount * 0.14;
        fp.setY(i, frontBase[i * 3 + 1] + farc);
        fp.setX(i, fbx - Math.abs(bendAmount) * fu * fu * 0.14);

        var bbx = backBase[i * 3];
        var bu = Math.max(0, Math.min(1, bbx / PAGE_W));
        var barc = Math.sin(bu * Math.PI) * bendAmount + Math.sin(bu * Math.PI * 2) * bendAmount * 0.14;
        bp.setY(i, backBase[i * 3 + 1] + barc);
        bp.setX(i, bbx - Math.abs(bendAmount) * bu * bu * 0.14);
      }
      fp.needsUpdate = true;
      bp.needsUpdate = true;
      leafFrontGeo.computeVertexNormals();
      leafBackGeo.computeVertexNormals();
    }

    /* Moving Contact Shadow plane sweeping across the gutter/pages during page turn */
    var shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256; shadowCanvas.height = 64;
    var sctx = shadowCanvas.getContext("2d");
    var sg = sctx.createLinearGradient(0, 0, 256, 0);
    sg.addColorStop(0, "rgba(12, 9, 6, 0)");
    sg.addColorStop(0.45, "rgba(12, 9, 6, 0.58)");
    sg.addColorStop(0.55, "rgba(12, 9, 6, 0.58)");
    sg.addColorStop(1, "rgba(12, 9, 6, 0)");
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 256, 64);
    var shadowTex = new THREE.CanvasTexture(shadowCanvas);

    var turnShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, PAGE_H * 0.99),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0, depthWrite: false })
    );
    turnShadowMesh.rotation.x = -Math.PI / 2;
    turnShadowMesh.position.set(0, COVER_T + BLOCK_T + 0.008, 0);
    bookGroup.add(turnShadowMesh);

    /* ---------- 3D Layered Pop-Up Viewing Window Standing on Right Page ---------- */
    var popupPivot = new THREE.Group();
    popupPivot.position.set(PAGE_W / 2 + 0.04, COVER_T + BLOCK_T + 0.01, 0.16);
    popupPivot.visible = false;
    bookGroup.add(popupPivot);

    var winW = 2.18, winH = 1.40;
    var paperFrameMat = new THREE.MeshStandardMaterial({ color: 0xeee6d8, roughness: 0.86, metalness: 0.0 });
    var innerRimMat = new THREE.MeshStandardMaterial({ color: 0xd0bfa7, roughness: 0.88, metalness: 0.0 });
    var artMat = new THREE.MeshStandardMaterial({ map: winTexes[1], roughness: 0.55, metalness: 0.04 });

    /* Outer stepped paper architectural card */
    var popupBackFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.24, winH + 0.22, 0.05), paperFrameMat);
    popupBackFrame.position.set(0, (winH + 0.22) / 2, -0.04);
    popupBackFrame.castShadow = true;
    popupBackFrame.receiveShadow = true;
    popupBackFrame.name = "popup-window";
    popupPivot.add(popupBackFrame);

    /* Raised inner layered bezel */
    var popupRim = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.08, winH + 0.08, 0.06), innerRimMat);
    popupRim.position.set(0, (winH + 0.22) / 2, 0.0);
    popupRim.castShadow = true;
    popupRim.name = "popup-window";
    popupPivot.add(popupRim);

    /* Luminous aperture screen carrying real chapter artwork (including jjh-builds-replay.webp for Ch 02) */
    var popupArt = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.02, winH - 0.02), artMat);
    popupArt.position.set(0, (winH + 0.22) / 2, 0.036);
    popupArt.name = "popup-window";
    popupPivot.add(popupArt);

    /* Subtle terracotta corner accent tab */
    var accentStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.045, 0.065),
      new THREE.MeshStandardMaterial({ color: 0xd15d39, roughness: 0.5, metalness: 0.1 })
    );
    accentStrip.position.set(0, winH + 0.22, 0.01);
    popupPivot.add(accentStrip);

    /* Default folded flat; lifts smoothly to -0.18 rad (standing upright facing camera!) */
    popupPivot.rotation.x = -Math.PI / 2;

    /* ---------- Raycaster for Clicking Cover & 3D Viewing Window ---------- */
    var raycaster = new THREE.Raycaster();
    var pointer = new THREE.Vector2(-9, -9);
    var hoveringWindow = false;
    var hoveringCover = false;
    var pullTiltExtra = 0;

    function updatePointer(ev) {
      var rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    }

    renderer.domElement.addEventListener("pointermove", function (ev) {
      markInteracted();
      if (isTransitioning || inDeepScene) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      if (currentChapter === 0) {
        var hitsC = raycaster.intersectObject(frontCoverMesh, false);
        hoveringCover = hitsC.length > 0;
        hoveringWindow = false;
        webglHost.style.cursor = hoveringCover ? "pointer" : "default";
      } else {
        var hitsW = raycaster.intersectObjects([popupBackFrame, popupRim, popupArt], false);
        hoveringWindow = hitsW.length > 0;
        hoveringCover = false;
        webglHost.style.cursor = hoveringWindow ? "pointer" : "default";
      }
    });

    renderer.domElement.addEventListener("click", function (ev) {
      markInteracted();
      if (isTransitioning || inDeepScene) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      if (currentChapter === 0) {
        if (raycaster.intersectObject(frontCoverMesh, false).length > 0) {
          goToChapter(1);
        }
      } else {
        if (raycaster.intersectObjects([popupBackFrame, popupRim, popupArt], false).length > 0) {
          enterDeepScene();
        }
      }
    });

    function setSpreadChapterTextures(chIdx) {
      leftBlockTopMat.map = leftTexes[chIdx];
      leftBlockTopMat.needsUpdate = true;
      rightBlockTopMat.map = rightTexes[chIdx];
      rightBlockTopMat.needsUpdate = true;
      artMat.map = winTexes[chIdx];
      artMat.needsUpdate = true;
    }

    function openCoverToChapter(targetIdx, onDone) {
      isTransitioning = true;
      syncUI();
      setSpreadChapterTextures(targetIdx);
      leftBlock.visible = false;
      leftBlock.scale.y = 0.05;
      popupPivot.visible = true;
      popupPivot.rotation.x = -Math.PI / 2;

      var fullSpineH = BLOCK_T + COVER_T * 2;
      var openSpineScale = COVER_T / fullSpineH;
      var state = { t: 0 };
      gsap.to(state, {
        t: 1,
        duration: 0.90,
        ease: "power2.inOut",
        onUpdate: function () {
          var t = state.t;
          /* Cover rotates cleanly around left spine 0 -> PI while hinge drops flush onto desk */
          var covT = Math.min(1, t / 0.78);
          var covEase = covT < 0.5 ? 2 * covT * covT : 1 - Math.pow(-2 * covT + 2, 2) / 2;
          coverPivot.rotation.z = covEase * Math.PI;
          coverPivot.position.y = COVER_Y_CLOSED + (COVER_Y_OPEN - COVER_Y_CLOSED) * covEase;

          /* Spine compresses smoothly to open board level so gutter sits clean */
          var spScale = 1 + (openSpineScale - 1) * covEase;
          spineBar.scale.y = spScale;
          spineBar.position.y = (fullSpineH * spScale) / 2;

          /* Center the open two-page spread smoothly */
          bookGroup.position.x = -PAGE_W / 2 * (1 - t);

          /* Camera glides smoothly from closed framing to open two-page spread framing */
          camState.px = camClosedPos.x + (camDefaultPos.x - camClosedPos.x) * t;
          camState.py = camClosedPos.y + (camDefaultPos.y - camClosedPos.y) * t;
          camState.pz = camClosedPos.z + (camDefaultPos.z - camClosedPos.z) * t;
          camState.tx = camClosedTarget.x + (camDefaultTarget.x - camClosedTarget.x) * t;
          camState.ty = camClosedTarget.y + (camDefaultTarget.y - camClosedTarget.y) * t;
          camState.tz = camClosedTarget.z + (camDefaultTarget.z - camClosedTarget.z) * t;

          /* Contact shadow sweeps across spine */
          turnShadowMesh.position.x = (0.5 - t) * 2.2;
          turnShadowMesh.material.opacity = Math.sin(t * Math.PI) * 0.48;

          /* Reveal left page block ON TOP of opened front cover AFTER cover passes past midline */
          if (covEase >= 0.76) {
            leftBlock.visible = true;
            var lbProg = Math.min(1, (t - 0.56) / 0.34);
            var lbEase = 1 - Math.pow(1 - Math.max(0, lbProg), 3);
            var sy = 0.08 + 0.92 * lbEase;
            leftBlock.scale.y = sy;
            leftBlock.position.y = COVER_T + (BLOCK_T * sy) / 2;
          } else {
            leftBlock.visible = false;
          }

          /* Pop-up viewing window rises gracefully after cover passes midline */
          if (t > 0.54) {
            var rise = Math.min(1, (t - 0.54) / 0.46);
            var easedRise = 1 - Math.pow(1 - rise, 3);
            popupPivot.rotation.x = -Math.PI / 2 + easedRise * (Math.PI / 2 - 0.22);
          }
        },
        onComplete: function () {
          coverPivot.rotation.z = Math.PI;
          coverPivot.position.y = COVER_Y_OPEN;
          spineBar.scale.y = openSpineScale;
          spineBar.position.y = COVER_T / 2;
          bookGroup.position.x = 0;
          turnShadowMesh.material.opacity = 0;
          leftBlock.visible = true;
          leftBlock.scale.y = 1;
          leftBlock.position.y = COVER_T + BLOCK_T / 2;
          popupPivot.rotation.x = -0.22;
          isTransitioning = false;
          if (onDone) onDone();
          syncUI();
        }
      });
    }

    function closeBookToCover(onDone) {
      isTransitioning = true;
      syncUI();
      var fullSpineH = BLOCK_T + COVER_T * 2;
      var openSpineScale = COVER_T / fullSpineH;
      var state = { t: 0 };
      gsap.to(state, {
        t: 1,
        duration: 0.84,
        ease: "power2.inOut",
        onUpdate: function () {
          var t = state.t;
          /* Fold pop-up window flat first */
          var fold = Math.min(1, t / 0.32);
          popupPivot.rotation.x = -0.22 - fold * (Math.PI / 2 - 0.22);

          /* Recede left page block cleanly before cover closes back over */
          if (t < 0.30) {
            var sy = Math.max(0.05, 1 - (t / 0.30));
            leftBlock.visible = true;
            leftBlock.scale.y = sy;
            leftBlock.position.y = COVER_T + (BLOCK_T * sy) / 2;
          } else {
            leftBlock.visible = false;
          }

          /* Reverse cover hinge & spine back to closed hardcover height */
          var covT = Math.max(0, Math.min(1, (t - 0.16) / 0.84));
          var covEase = covT < 0.5 ? 2 * covT * covT : 1 - Math.pow(-2 * covT + 2, 2) / 2;
          coverPivot.rotation.z = Math.PI * (1 - covEase);
          coverPivot.position.y = COVER_Y_OPEN + (COVER_Y_CLOSED - COVER_Y_OPEN) * covEase;
          var spScale = openSpineScale + (1 - openSpineScale) * covEase;
          spineBar.scale.y = spScale;
          spineBar.position.y = (fullSpineH * spScale) / 2;

          bookGroup.position.x = -PAGE_W / 2 * t;
          camState.px = camDefaultPos.x + (camClosedPos.x - camDefaultPos.x) * t;
          camState.py = camDefaultPos.y + (camClosedPos.y - camDefaultPos.y) * t;
          camState.pz = camDefaultPos.z + (camClosedPos.z - camDefaultPos.z) * t;
          camState.tx = camDefaultTarget.x + (camClosedTarget.x - camDefaultTarget.x) * t;
          camState.ty = camDefaultTarget.y + (camClosedTarget.y - camDefaultTarget.y) * t;
          camState.tz = camDefaultTarget.z + (camClosedTarget.z - camDefaultTarget.z) * t;

          turnShadowMesh.position.x = (t - 0.5) * 2.2;
          turnShadowMesh.material.opacity = Math.sin(t * Math.PI) * 0.44;
        },
        onComplete: function () {
          coverPivot.rotation.z = 0;
          coverPivot.position.y = COVER_Y_CLOSED;
          spineBar.scale.y = 1;
          spineBar.position.y = fullSpineH / 2;
          bookGroup.position.x = -PAGE_W / 2;
          turnShadowMesh.material.opacity = 0;
          popupPivot.visible = false;
          leftBlock.visible = false;
          leftBlock.scale.y = 1;
          leftBlock.position.y = COVER_T + BLOCK_T / 2;
          isTransitioning = false;
          if (onDone) onDone();
          syncUI();
        }
      });
    }

    function turnSpreadPage(fromIdx, toIdx, onDone) {
      isTransitioning = true;
      syncUI();
      var forward = toIdx > fromIdx;

      /* Prepare turning leaf with REAL front & back printed chapter pages! */
      if (forward) {
        leafFrontMat.map = rightTexes[fromIdx];
        leafBackMat.map = leftTexes[toIdx];
        /* Keep underlying left page on departing chapter until leaf passes midline! */
        leftBlockTopMat.map = leftTexes[fromIdx];
        leftBlockTopMat.needsUpdate = true;
        /* Keep departing right page until leaf begins lifting so zero pre-jump occurs */
        rightBlockTopMat.map = rightTexes[fromIdx];
        rightBlockTopMat.needsUpdate = true;
      } else {
        leafFrontMat.map = rightTexes[toIdx];
        leafBackMat.map = leftTexes[fromIdx];
        leftBlockTopMat.map = leftTexes[fromIdx];
        leftBlockTopMat.needsUpdate = true;
        rightBlockTopMat.map = rightTexes[fromIdx];
        rightBlockTopMat.needsUpdate = true;
      }
      leafFrontMat.needsUpdate = true;
      leafBackMat.needsUpdate = true;

      turnPivot.visible = true;
      turnPivot.rotation.z = forward ? 0 : Math.PI;
      var liftedSwitched = false;
      var midlineSwitched = false;
      var state = { t: 0 };

      /* 0.82s editorial page turn: slow lift -> brisk midline -> cushioned settle */
      gsap.to(state, {
        t: 1,
        duration: 0.82,
        ease: "power2.inOut",
        onUpdate: function () {
          var t = state.t;
          /* Fold old window during first 22%, rise new window after 66% */
          if (t < 0.22) {
            var f = t / 0.22;
            popupPivot.rotation.x = -0.22 - f * (Math.PI / 2 - 0.22);
          } else if (t < 0.66) {
            popupPivot.rotation.x = -Math.PI / 2;
            popupPivot.visible = false;
          } else {
            if (!popupPivot.visible) {
              artMat.map = winTexes[toIdx];
              artMat.needsUpdate = true;
              popupPivot.visible = true;
            }
            var r = (t - 0.66) / 0.34;
            var er = 1 - Math.pow(1 - r, 3);
            popupPivot.rotation.x = -Math.PI / 2 + er * (Math.PI / 2 - 0.22);
          }

          /* Once opaque turning leaf lifts off the stack, reveal arriving page beneath it */
          if (t >= 0.04 && !liftedSwitched) {
            liftedSwitched = true;
            if (forward) {
              rightBlockTopMat.map = rightTexes[toIdx];
              rightBlockTopMat.needsUpdate = true;
            } else {
              leftBlockTopMat.map = leftTexes[toIdx];
              leftBlockTopMat.needsUpdate = true;
            }
          }

          /* Page angle + organic curling paper arc (keeps entire sheet framed in viewport) */
          var angle = forward ? t * Math.PI : Math.PI * (1 - t);
          turnPivot.rotation.z = angle;
          applyLeafBend(Math.sin(t * Math.PI) * 0.34);

          /* Contact shadow sweeps across gutter & opposite page */
          turnShadowMesh.position.x = (forward ? (0.5 - t) : (t - 0.5)) * 2.4;
          turnShadowMesh.material.opacity = Math.sin(t * Math.PI) * 0.56;

          /* Switch opposite landing stack ONLY AFTER crossing 90-degree midline */
          if (t >= 0.54 && !midlineSwitched) {
            midlineSwitched = true;
            if (forward) {
              leftBlockTopMat.map = leftTexes[toIdx];
              leftBlockTopMat.needsUpdate = true;
            } else {
              rightBlockTopMat.map = rightTexes[toIdx];
              rightBlockTopMat.needsUpdate = true;
            }
          }
        },
        onComplete: function () {
          turnPivot.visible = false;
          applyLeafBend(0);
          turnShadowMesh.material.opacity = 0;
          setSpreadChapterTextures(toIdx);
          popupPivot.visible = true;
          popupPivot.rotation.x = -0.22;
          isTransitioning = false;
          if (onDone) onDone();
          syncUI();
        }
      });
    }

    function pushCameraIntoWindow(onEntered) {
      isTransitioning = true;
      syncUI();
      /* Dolly camera smoothly straight into the right-page 3D viewing window aperture */
      gsap.to(camState, {
        px: PAGE_W / 2 + 0.04,
        py: 1.32,
        pz: 1.34,
        tx: PAGE_W / 2 + 0.04,
        ty: 1.08,
        tz: 0.14,
        fov: 24,
        duration: 0.68,
        ease: "power3.inOut",
        onComplete: function () {
          isTransitioning = false;
          if (onEntered) onEntered();
        }
      });
    }

    function pullCameraOutOfWindow(onExited) {
      isTransitioning = true;
      syncUI();
      gsap.to(camState, {
        px: camDefaultPos.x,
        py: camDefaultPos.y,
        pz: camDefaultPos.z,
        tx: camDefaultTarget.x,
        ty: camDefaultTarget.y,
        tz: camDefaultTarget.z,
        fov: 35,
        duration: 0.62,
        ease: "power3.out",
        onComplete: function () {
          isTransitioning = false;
          if (onExited) onExited();
          syncUI();
        }
      });
    }

    function setPullPreview(ratio) {
      pullTiltExtra = Math.max(0, Math.min(1, ratio)) * 0.16;
    }

    /* Render loop with 1–2 deg idle breathing sway (pauses on interaction) & gentle dust drift */
    var rafId = 0;
    var disposed = false;
    var startT = performance.now();

    function tick(now) {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (stageShell.hidden || document.hidden) return;

      var elapsed = (now - startT) * 0.001;
      var idleSec = (now - lastInteractionAt) * 0.001;
      var idleWeight = (!isTransitioning && !inDeepScene && idleSec > 1.4) ? Math.min(1, (idleSec - 1.4) / 1.5) : 0;

      /* Subtle 1–2 degree breathing sway when idle, stops immediately on interaction */
      var swayX = Math.sin(elapsed * 0.55) * 0.14 * idleWeight;
      var swayY = Math.cos(elapsed * 0.42) * 0.06 * idleWeight;
      camera.position.set(camState.px + swayX, camState.py + swayY, camState.pz);
      if (Math.abs(camera.fov - camState.fov) > 0.05) {
        camera.fov = camState.fov;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(camState.tx, camState.ty, camState.tz);

      /* Subtle pop-up hover/pull lift when resting in spread */
      if (!isTransitioning && !inDeepScene && currentChapter > 0 && popupPivot.visible) {
        var desiredRot = -0.22 + (hoveringWindow ? 0.08 : 0) + pullTiltExtra;
        popupPivot.rotation.x += (desiredRot - popupPivot.rotation.x) * 0.14;
      }

      /* Gentle sparse dust drift strictly inside stage */
      var dp = dustGeo.attributes.position;
      for (var i = 0; i < dustCount; i++) {
        var ny = dp.getY(i) + 0.0018;
        if (ny > 4.6) ny = 0.45;
        dp.setY(i, ny);
      }
      dp.needsUpdate = true;

      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(tick);

    function resize() {
      if (disposed || stageShell.hidden) return;
      var nw = webglHost.clientWidth || 960;
      var nh = webglHost.clientHeight || 640;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener("resize", resize, { passive: true });

    return {
      openCoverToChapter: openCoverToChapter,
      closeBookToCover: closeBookToCover,
      turnSpreadPage: turnSpreadPage,
      pushCameraIntoWindow: pushCameraIntoWindow,
      pullCameraOutOfWindow: pullCameraOutOfWindow,
      setPullPreview: setPullPreview,
      resize: resize,
      dispose: function () {
        disposed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        renderer.dispose();
        webglHost.innerHTML = "";
      }
    };
  }

  /* ---------- Chapter Navigation & Camera Push-In Orchestration ---------- */
  function pauseDeepVideo() {
    var vid = deepScene.querySelector("video[data-folio-video]");
    if (vid) { try { vid.pause(); } catch (e) {} }
  }

  function goToChapter(targetIdx) {
    markInteracted();
    if (!engine || isTransitioning || targetIdx < 0 || targetIdx >= CHAPTERS.length) return;
    if (inDeepScene) {
      exitDeepScene(function () { goToChapter(targetIdx); });
      return;
    }
    if (targetIdx === currentChapter) return;
    var prevIdx = currentChapter;
    currentChapter = targetIdx;
    resetPullThumb();

    if (prevIdx === 0 && targetIdx > 0) {
      engine.openCoverToChapter(targetIdx);
    } else if (prevIdx > 0 && targetIdx === 0) {
      engine.closeBookToCover();
    } else {
      engine.turnSpreadPage(prevIdx, targetIdx);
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
      engine.resize();
      syncUI();
      return;
    }
    if (statusText) statusText.textContent = "正在按需加载本地 Three.js（MIT）渲染三维书页…";
    var replayImg = new Image();
    replayImg.src = "../assets/img/screenshots/jjh-builds-replay.webp";

    Promise.all([
      loadThree(),
      new Promise(function (res) {
        if (replayImg.complete) return res();
        replayImg.onload = res;
        replayImg.onerror = res;
        setTimeout(res, 1200);
      })
    ]).then(function (arr) {
      if (mode !== "book") return;
      var THREE = arr[0];
      engine = createThreeBookEngine(THREE, replayImg);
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
    stageShell.hidden = mode !== "book";
    if (companionEl) companionEl.hidden = mode !== "book";
    flatSection.hidden = mode !== "flat";

    if (btnBook) {
      btnBook.disabled = !allowed;
      btnBook.setAttribute("aria-pressed", String(mode === "book"));
      btnBook.title = allowed ? "切换到桌面 Three.js 三维书页" : "手机、减少动态或无 WebGL 时默认使用平面章节清单";
    }
    if (btnFlat) btnFlat.setAttribute("aria-pressed", String(mode === "flat"));

    if (mode === "flat") {
      pauseDeepVideo();
      if (flatBanner) {
        flatBanner.textContent = !allowed
          ? "当前已按平面章节清单显示（手机窄屏、减少动态或无 WebGL 自动降级，未加载 Three.js）：以下 5 个章节与三维书页内容完全一致，可全程使用键盘阅读。"
          : "当前为平面章节清单视图：以下 5 个章节与三维书页内容完全一致，可随时切回上方「三维书页」。";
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
      if (engine) { engine.dispose(); engine = null; threeReady = false; }
      setMode("flat");
    } else if (btnBook) {
      btnBook.disabled = false;
    }
  }
  reducedMQ.addEventListener("change", handleEnvChange);
  desktopMQ.addEventListener("change", handleEnvChange);
  document.addEventListener("jjh:motionchange", handleEnvChange);

  if (companionNote) {
    companionNote.textContent = "三维书页由本地 vendor Three.js 0.149.0（MIT）渲染，书内不嵌套项目网络或结构树；手机或减少动态自动切至平面章节清单。";
  }

  setMode(canUseBookMode() ? "book" : "flat");
})();
