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

  /* ---------- Visible Luxury Ambient Gallery Particles (Lightweight Canvas 2D, Zero Dependencies) ---------- */
  (function initAmbientParticles() {
    var field = document.querySelector(".ambient-field");
    if (!field) return;

    var desktopMQ = matchMedia("(min-width: 860px)");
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
