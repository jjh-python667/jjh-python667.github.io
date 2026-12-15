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
      if (!link) return;
      var wasOpen = nav.classList.contains("is-open");
      if (wasOpen) setNavOpen(false, false);
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !link.hash) return;
      var sameOrigin = link.origin === location.origin;
      var normLink = link.pathname.replace(/\/index\.html$/, "/");
      var normLoc = location.pathname.replace(/\/index\.html$/, "/");
      if (!sameOrigin || normLink !== normLoc) return;
      var target = document.getElementById(link.hash.slice(1));
      if (target) {
        event.preventDefault();
        if (location.hash !== link.hash) {
          try { history.pushState(null, "", location.pathname + location.search + link.hash); } catch (err) { location.hash = link.hash; }
        }
        scrollElementIntoViewStable(target, false, false);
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
      var pickedChoice = picked ? A.choices.filter(function (c) { return c.id === picked; })[0] : null;
      var inspectingOther = Boolean(answeredCorrect && pickedChoice && !pickedChoice.correct);
      A.choices.forEach(function (c) {
        var cls = "flow-choice";
        var tagHtml = "";
        var pressed = picked === c.id ? ' aria-pressed="true"' : ' aria-pressed="false"';
        if (answeredCorrect) {
          if (c.correct) {
            cls += inspectingOther ? " is-solved-anchor" : " is-correct";
            tagHtml = '<span class="flow-choice-tag is-pass">已答对 ✓</span>';
          } else if (picked === c.id) {
            cls += " is-inspecting-wrong";
            tagHtml = '<span class="flow-choice-tag is-inspect">当前试选</span>';
          }
        } else if (picked === c.id && !c.correct) {
          cls += " is-wrong";
          tagHtml = '<span class="flow-choice-tag is-err">本次作答</span>';
        }
        html +=
          '<button type="button" class="' +
          cls +
          '" data-choice="' +
          c.id +
          '"' +
          pressed +
          ">" +
          '<span>' + escapeHtml(c.label) + "</span>" +
          tagHtml +
          "</button>";
      });
      html += '</div><div class="flow-feedback-slot">';
      if (answeredCorrect && inspectingOther && pickedChoice) {
        var inspectHint = pickedChoice.hint || A.bad_fallback;
        html +=
          '<p class="flow-status-banner is-inspect" role="status">本题已完成 · 正在试选其他答案「' + escapeHtml(pickedChoice.label) + '」</p>' +
          '<p class="flow-feedback inspect" role="status">解析当前试选项：' +
          escapeHtml(inspectHint) +
          '（你已答对本题，可直接点下方「下一步：继续」。）</p>';
      } else if (answeredCorrect) {
        html +=
          '<p class="flow-status-banner is-done" role="status">本题已完成 · 已解锁下一步</p>' +
          '<p class="flow-feedback ok" role="status">' +
          escapeHtml(A.ok) +
          '（也可点击其他选项查看错因解析）</p>';
      } else if (pickedChoice) {
        var msg = pickedChoice.hint || A.bad_fallback;
        html +=
          '<p class="flow-status-banner is-try" role="status">本次作答「' + escapeHtml(pickedChoice.label) + '」未通过</p>' +
          '<p class="flow-feedback bad" role="status">' +
          escapeHtml(msg) +
          ' 可以直接改选其他答案。</p>';
      } else {
        html +=
          '<p class="flow-feedback muted" role="status">点一个选项作答；答错可重试。</p>';
      }
      html += "</div>";
      panel.innerHTML = html;

      if (answeredCorrect) {
        setActions(
          '<button type="button" class="btn btn-primary flow-next" data-flow-next="continue">下一步：继续</button>'
        );
        announce(inspectingOther
          ? "本题已完成，正在试选其他答案：" + pickedChoice.label + "。" + (pickedChoice.hint || A.bad_fallback)
          : "第" + (stepIndex("answer") + 1) + "步·答题·正确。" + A.ok);
      } else if (picked && !answeredCorrect) {
        setActions(
          '<button type="button" class="btn btn-ghost flow-retry" data-flow-retry>清空重选</button>'
        );
        announce(
          "第" +
            (stepIndex("answer") + 1) +
            "步·答题·错误。" +
            ((pickedChoice && pickedChoice.hint) || A.bad_fallback)
        );
      } else {
        setActions("");
        announce("第" + (stepIndex("answer") + 1) + "步·答题");
      }

      panel.querySelectorAll("[data-choice]").forEach(function (b) {
        b.addEventListener("click", function () {
          var wasSolved = answeredCorrect;
          picked = b.getAttribute("data-choice");
          var choice = A.choices.filter(function (c) {
            return c.id === picked;
          })[0];
          if (choice && choice.correct) answeredCorrect = true;
          renderAnswer();
          motionFeedback(panel.querySelector(".flow-feedback"),
            [{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 280 });
          if (!wasSolved && answeredCorrect) {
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
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) onScroll();
  });
  // A fresh page starts at zero. Measure after paint when landing at a
  // fragment or restoring a prior scroll position.
  var navigation = performance.getEntriesByType("navigation")[0];
  if (location.hash || navigation?.type === "reload" || navigation?.type === "back_forward") {
    window.requestAnimationFrame(onScroll);
  }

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

    const switcher = document.querySelector(".view-switch");
    const directory = new Map();
    if (switcher) {
      const summaries = {
        "jjh-builds-platform": "追踪 AI 请求，回放限流后的自动换路",
        "tavern-chronicle": "确定性双规则桌面与联机跑团端，含战争迷雾与动态背景",
        dealhunter: "先看优惠门槛，再决定是否值得买",
        newsdesk: "按主题整理资讯，集中阅读更新",
        "isolation-architecture": "用 Rust 管理隔离环境与虚拟机快照",
        "antou-office-agent": "在本地安排办公任务，记录执行过程",
        "personal-learning-agent": "从讲解到答题，接着上次的进度学",
        "star-wars-mini": "用 Pygame 练习游戏循环和碰撞检测",
        "grokbot-workflow-notes": "整理 AI 工具的使用方法和工作流程",
        "yujiang-deepseek": "记录 QQ 机器人接入 DeepSeek 的步骤"
      };
      grid.querySelectorAll(".featured-grid").forEach(group => {
        const list = document.createElement("div");
        list.className = "work-index";
        group.querySelectorAll(".card[data-project]").forEach(card => {
          const title = card.querySelector(".card-title-link");
          const link = document.createElement("a");
          link.href = title.href;
          link.dataset.indexProject = card.dataset.project;
          const name = document.createElement("strong");
          name.textContent = title.firstChild.textContent.trim();
          const summary = document.createElement("span");
          summary.textContent = summaries[card.dataset.project] || card.dataset.tags;
          link.append(name, summary);
          list.append(link);
          directory.set(card, link);
        });
        group.before(list);
      });
      function revealIndex() {
        if (grid.dataset.view !== "list") return;
        let order = 0;
        for (const row of directory.values()) {
          if (row.hidden) continue;
          motionFeedback(row, [
            { opacity:.42, transform:"translateX(-10px)" },
            { opacity:1, transform:"translateX(0)" }
          ], { duration:360, delay:Math.min(5,order++)*38 });
        }
      }
      const setView = view => {
        grid.dataset.view = view;
        switcher.querySelectorAll("button").forEach(btn => {
          btn.setAttribute("aria-pressed", String(btn.dataset.view === view));
        });
      };
      let preferred;
      try { preferred = sessionStorage.getItem("jjh-work-view"); } catch {}
      setView(preferred || (filterBreakpoint.matches ? "cards" : "list"));
      switcher.hidden = false;
      filterRoot.addEventListener("click", event => {
        if (event.target.closest("[data-filter-tag]")) queueMicrotask(revealIndex);
      });
      switcher.addEventListener("click", e => {
        const view = e.target.dataset.view;
        if (!view) return;
        setView(view);
        if (view === "list") revealIndex();
        else motionFeedback(grid, [{opacity:.55,translate:"0 8px"},{opacity:1,translate:"0 0"}],{duration:360});
        try { sessionStorage.setItem("jjh-work-view", view); } catch {}
      });
    }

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
        var cardHay = (card.textContent + " " + (card.getAttribute("data-tags") || "") + " " +
          Array.from(card.querySelectorAll("img[alt]")).map(function (im) { return im.alt; }).join(" ")).toLocaleLowerCase();
        var row = directory.get(card);
        var matchesText = !query || cardHay.includes(query) || row?.textContent.toLocaleLowerCase().includes(query);
        var show = matchesTag && matchesText;
        card.classList.toggle("is-filtered-out", !show);
        card.inert = !show;
        if (row) row.hidden = !show;
        if (show) visible += 1;
      });
      /* Hide empty group wrappers cleanly & keep .works-group-nav counts/states in sync */
      var groupCounts = {};
      grid.querySelectorAll("[data-works-group]").forEach(function (group) {
        var shownCount = group.querySelectorAll(".card[data-tags]:not(.is-filtered-out)").length;
        group.hidden = shownCount === 0;
        if (group.id) groupCounts[group.id] = shownCount;
      });
      document.querySelectorAll("[data-group-jump]").forEach(function (link) {
        var gid = link.getAttribute("data-group-jump") || "";
        var count = Object.prototype.hasOwnProperty.call(groupCounts, gid) ? groupCounts[gid] : 0;
        var countEl = link.querySelector(".works-group-count");
        if (countEl) countEl.textContent = String(count);
        var empty = count === 0;
        link.classList.toggle("is-empty", empty);
        if (empty) {
          link.setAttribute("aria-disabled", "true");
          link.setAttribute("tabindex", "-1");
          link.setAttribute("title", "当前筛选下此分组暂无匹配作品");
        } else {
          link.removeAttribute("aria-disabled");
          link.removeAttribute("tabindex");
          link.removeAttribute("title");
        }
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
    emptyEl?.querySelector("[data-reset-work-filters]")?.addEventListener("click", function () {
      if (searchInput) searchInput.value = "";
      filterRoot.querySelector('[data-filter-tag="*"]').click();
      searchInput?.focus();
    });
    var worksGroupNav = document.querySelector(".works-group-nav");
    if (worksGroupNav) {
      worksGroupNav.addEventListener("click", function (e) {
        var link = e.target.closest?.("[data-group-jump]");
        if (!link) return;
        if (link.getAttribute("aria-disabled") === "true" || link.classList.contains("is-empty")) {
          e.preventDefault();
          return;
        }
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var gid = link.getAttribute("data-group-jump");
        var target = gid ? document.getElementById(gid) : null;
        if (target && !target.hidden) {
          e.preventDefault();
          if (location.hash !== "#" + gid) {
            try { history.pushState(null, "", "#" + gid); } catch (err) {}
          }
          if (typeof window.__jjhScrollStable === "function") {
            window.__jjhScrollStable(target, false);
          } else {
            target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
          }
        }
      });
    }
    applyProjectFilters(false);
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

  // Follow the reader on the two long case studies without changing URL history.
  const contents = document.querySelector(".platform-toc ul");
  if (contents) {
    const entries = Array.from(contents.querySelectorAll('a[href^="#"]'), link => ({
      link, section: document.getElementById(link.hash.slice(1))
    })).filter(entry => entry.section);
    const header = document.querySelector(".site-header");
    let activeLink, queued = false;
    function syncContents() {
      queued = false;
      const rail = getComputedStyle(contents.parentElement).display === "flex";
      const threshold = (header?.offsetHeight || 0) + (rail ? contents.parentElement.offsetHeight : 0) + 72;
      let current = null;
      for (const entry of entries) {
        if (entry.section.getBoundingClientRect().top <= threshold) current = entry.link;
      }
      if (current === activeLink) return;
      activeLink?.removeAttribute("aria-current");
      activeLink = current;
      if (!current) return;
      current.setAttribute("aria-current", "location");
      if (rail && !contents.contains(document.activeElement)) {
        const box = current.getBoundingClientRect(), bounds = contents.getBoundingClientRect();
        if (box.left < bounds.left || box.right > bounds.right) {
          contents.scrollLeft += box.left - bounds.left - (bounds.width - box.width) / 2;
        }
      }
    }
    function scheduleContents() {
      if (!queued) requestAnimationFrame(syncContents);
      queued = true;
    }
    window.addEventListener("scroll", scheduleContents, { passive: true });
    window.addEventListener("resize", scheduleContents);
    window.addEventListener("load", scheduleContents);
    scheduleContents();
  }

  // An expanding point of light marks a press without moving the hit target.
  document.addEventListener("pointerdown", event => {
    if (event.button !== 0 || document.documentElement.dataset.motion !== "running") return;
    const control = event.target.closest(".btn, .view-switch button, .filter-chip, .archive-chapter-rail button, .archive-book-tools button, .platform-toc a, .work-index a, .replay-ctrl-btn");
    if (!control || control.matches(":disabled")) return;
    const spark = document.createElement("i");
    spark.className = "press-foil";
    spark.setAttribute("aria-hidden","true");
    spark.style.left = event.clientX + "px";
    spark.style.top = event.clientY + "px";
    (control.closest("dialog[open]") || document.body).append(spark);
    const burst = motionFeedback(spark, [
      { opacity:.94, transform:"translate(-50%,-50%) scale(.16) rotate(-24deg)" },
      { opacity:.56, offset:.4, transform:"translate(-50%,-50%) scale(.72) rotate(0deg)" },
      { opacity:0, transform:"translate(-50%,-50%) scale(1.12) rotate(24deg)" }
    ], {duration:520, easing:"cubic-bezier(.18,.68,.28,1)"});
    if (burst) burst.finished.then(() => spark.remove(), () => spark.remove());
    else spark.remove();
  }, {passive:true});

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
  var worksFallbackLi = null;
  var worksFallbackBtn = null;
  if (commandList) {
    worksFallbackLi = document.createElement("li");
    worksFallbackLi.setAttribute("role", "presentation");
    worksFallbackLi.hidden = true;
    worksFallbackBtn = document.createElement("button");
    worksFallbackBtn.type = "button";
    worksFallbackBtn.className = "cmdk-item";
    worksFallbackBtn.id = "cmdk-option-works-fallback";
    worksFallbackBtn.setAttribute("role", "option");
    worksFallbackBtn.setAttribute("data-cmdk-action", "filter-works");
    worksFallbackBtn.setAttribute("aria-selected", "false");
    worksFallbackLi.appendChild(worksFallbackBtn);
    worksFallbackBtn.addEventListener("click", function () {
      runCmdk(worksFallbackBtn);
    });
  }

  function filterCommands() {
    if (!commandSearch) return;
    var rawQuery = commandSearch.value.trim();
    var tokens = searchText(rawQuery).split(/\s+/).filter(Boolean);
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
    if (worksFallbackLi && worksFallbackBtn) {
      worksFallbackLi.hidden = true;
      if (visibleCommands.length === 0 && rawQuery) {
        var lower = rawQuery.toLocaleLowerCase();
        var worksCards = document.querySelectorAll("#works .card[data-tags]");
        var matchedWorks = 0;
        worksCards.forEach(function (card) {
          var hay = (card.textContent + " " + (card.getAttribute("data-tags") || "") + " " +
            Array.from(card.querySelectorAll("img[alt]")).map(function (im) { return im.alt; }).join(" ")).toLocaleLowerCase();
          if (hay.includes(lower)) matchedWorks += 1;
        });
        if (matchedWorks > 0) {
          worksFallbackBtn.dataset.query = rawQuery;
          worksFallbackBtn.textContent = "在全部作品中找到 " + matchedWorks + " 项";
          var hintEl = document.createElement("span");
          hintEl.className = "hint";
          hintEl.textContent = "跳转筛选「" + rawQuery + "」 →";
          worksFallbackBtn.appendChild(hintEl);
          worksFallbackLi.hidden = false;
          commandList.append(worksFallbackLi);
          visibleCommands = [worksFallbackBtn];
        }
      }
    }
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
    if (worksFallbackBtn) {
      worksFallbackBtn.setAttribute("aria-selected", String(worksFallbackBtn === active));
    }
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
    if (action === "filter-works") {
      var query = btn.dataset.query || "";
      var worksSearch = document.querySelector("[data-project-search]");
      var worksSection = document.getElementById("works");
      if (worksSearch) {
        worksSearch.value = query;
        worksSearch.dispatchEvent(new Event("input", { bubbles: true }));
      }
      if (worksSection) {
        worksSection.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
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
        if (location.hash !== url.hash) {
          try { history.pushState(null, "", location.pathname + location.search + url.hash); } catch (err) { location.hash = url.hash; }
        }
        scrollElementIntoViewStable(target, false, false);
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

  /* ---------- 3.8 Unified Muted 429 preview video controls (homepage + case page, desktop + mobile) ---------- */
  document.querySelectorAll("[data-replay-video-frame]").forEach(function (frame) {
    var video = frame.querySelector("video[data-replay-video]");
    if (!video) return;
    var badge = frame.querySelector("[data-video-badge]");
    var touchOrNarrow = window.matchMedia("(hover: none), (max-width: 739px)");
    var optIn = frame.hasAttribute("data-replay-opt-in");
    var playButton = frame.querySelector("[data-replay-play]");
    var toggleBtn = frame.querySelector("[data-replay-toggle]");
    var inViewport = false;
    var pointerOrFocus = false;
    var manualPlaying = false;
    var userPaused = false;

    function motionAllowed() {
      return !isMotionDisabled();
    }

    function setBadge(text) {
      if (badge) badge.textContent = text;
    }

    function syncToggleButton(isPlaying) {
      if (!toggleBtn) return;
      toggleBtn.setAttribute("aria-pressed", String(isPlaying));
      toggleBtn.textContent = isPlaying ? "⏸ 暂停回放" : "▶ 播放回放";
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
      syncToggleButton(false);
      if (playButton) playButton.hidden = true;
      if (!motionAllowed()) setBadge("静态封面 · 点击按钮可播");
      else setBadge(touchOrNarrow.matches ? "点击按钮播放 · 静音" : "点击按钮或悬停播放 · 静音");
    }

    function startPlayback(explicit) {
      if ((!explicit && (!motionAllowed() || userPaused)) || document.hidden) {
        stopToPoster(!optIn && !userPaused);
        return;
      }
      if (explicit) {
        userPaused = false;
        manualPlaying = true;
      }
      if (optIn) {
        video.hidden = false;
        video.controls = false;
        if (playButton) playButton.hidden = true;
      }
      video.muted = true;
      var p = video.play();
      if (p && typeof p.then === "function") {
        p.then(function () {
          frame.classList.add("is-video-playing");
          setBadge("回放中 · 静音");
          syncToggleButton(true);
        }).catch(function () {
          frame.classList.remove("is-video-playing");
          syncToggleButton(false);
          if (optIn) {
            video.hidden = true;
            if (playButton) playButton.hidden = true;
          }
        });
      } else {
        frame.classList.add("is-video-playing");
        setBadge("回放中 · 静音");
        syncToggleButton(true);
      }
    }

    function syncVideoState() {
      if (optIn) {
        var nativeControls = touchOrNarrow.matches;
        if (playButton) playButton.hidden = true;
        if (video.controls) video.controls = false;
        if (nativeControls) {
          if (document.hidden) stopToPoster(false);
          else if (video.paused) {
            setBadge("点击按钮播放 · 静音");
            syncToggleButton(false);
          }
          return;
        }
      }
      if (document.hidden || (!manualPlaying && !motionAllowed())) {
        stopToPoster(!optIn && !manualPlaying);
        return;
      }
      if (manualPlaying) {
        startPlayback(true);
        return;
      }
      if (userPaused) {
        stopToPoster(false);
        return;
      }
      if (touchOrNarrow.matches) {
        if (inViewport) startPlayback(false);
        else stopToPoster(false);
      } else {
        if (pointerOrFocus) startPlayback(false);
        else stopToPoster(false);
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (frame.classList.contains("is-video-playing") && !video.paused) {
          userPaused = true;
          stopToPoster(false);
        } else {
          startPlayback(true);
        }
      });
    }

    frame.addEventListener("mouseenter", function () {
      if (touchOrNarrow.matches || userPaused) return;
      pointerOrFocus = true;
      syncVideoState();
    });
    frame.addEventListener("mouseleave", function () {
      if (touchOrNarrow.matches) return;
      pointerOrFocus = false;
      if (!manualPlaying) syncVideoState();
    });
    frame.addEventListener("focusin", function (e) {
      if (e.target === toggleBtn || userPaused) return;
      pointerOrFocus = true;
      syncVideoState();
    });
    frame.addEventListener("focusout", function (e) {
      if (frame.contains(e.relatedTarget)) return;
      pointerOrFocus = false;
      if (!manualPlaying) syncVideoState();
    });
    frame.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      if ((optIn && touchOrNarrow.matches) || (e.target !== frame && e.target !== video)) return;
      e.preventDefault();
      if (frame.classList.contains("is-video-playing") && !video.paused) {
        userPaused = true;
        stopToPoster(false);
      } else {
        startPlayback(true);
      }
    });

    if (!optIn && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        inViewport = Boolean(entries[0] && entries[0].isIntersecting);
        syncVideoState();
      }, { threshold: 0.45 });
      io.observe(frame);
    }

    if (optIn && playButton) {
      playButton.addEventListener("click", function () {
        startPlayback(true);
        if (!video.hidden) video.focus({ preventScroll: true });
      });
    }
    video.addEventListener("play", function () {
      frame.classList.add("is-video-playing");
      setBadge("回放中 · 静音");
      syncToggleButton(true);
    });
    video.addEventListener("pause", function () {
      frame.classList.remove("is-video-playing");
      syncToggleButton(false);
      if (touchOrNarrow.matches) setBadge("点按播放 · 静音");
      else setBadge("已暂停 · 点击继续播放");
    });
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
  /* ---------- 3.10 Direct 3D book chapter jumps + mobile/direct-link parity (?book=1..5) ---------- */
  var BOOK_CHAPTER_FALLBACKS = {
    1: "#works",
    2: "#works-flagship",
    3: "#works-local",
    4: "#works-practice",
    5: "#growth"
  };
  var BOOK_CH4_CARD_SLUGS = [
    "star-wars-mini",
    "grokbot-workflow-notes",
    "yujiang-deepseek"
  ];

  var cancelStableScroll = null;
  function scrollElementIntoViewStable(target, instant, pulseHighlight) {
    if (!target) return false;
    if (cancelStableScroll) { cancelStableScroll(); cancelStableScroll = null; }

    // Disable mobile content-visibility:auto BEFORE measuring so full real document height is laid out!
    document.body.classList.add("is-anchor-jumping");
    void document.body.offsetHeight;
    void target.offsetHeight;

    function getHeaderOffset() {
      var hdr = document.querySelector(".site-header");
      const toc = target.closest(".platform-story") && document.querySelector(".platform-toc");
      const extra = toc && getComputedStyle(toc).display === "flex" ? toc.offsetHeight : 0;
      return (hdr ? Math.ceil(hdr.getBoundingClientRect().height) : 64) + extra + 14;
    }
    function computeExactY() {
      var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var desired = Math.round(window.scrollY + target.getBoundingClientRect().top - getHeaderOffset());
      return Math.max(0, Math.min(maxScroll, desired));
    }

    var heading = target.querySelector("h2, h3, strong") || target;
    var firstY = computeExactY();
    var immediate = Boolean(instant || reduceMotion || Math.abs(firstY - window.scrollY) > window.innerHeight * 2);
    if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    window.scrollTo({ top: firstY, behavior: immediate ? "instant" : "smooth" });

    document.querySelectorAll(".is-shared-target").forEach(function (el) { el.classList.remove("is-shared-target"); });
    if (pulseHighlight) {
      target.classList.add("is-shared-target");
    }

    var stopped = false;
    var timers = [];
    var ro = null;
    var lastY = window.scrollY;
    var smoothSettling = !immediate;

    function cleanup() {
      if (stopped) return;
      stopped = true;
      timers.forEach(clearTimeout);
      timers = [];
      if (ro) { try { ro.disconnect(); } catch (err) {} ro = null; }
      window.removeEventListener("wheel", onUserInterrupt);
      window.removeEventListener("touchstart", onUserInterrupt);
      window.removeEventListener("keydown", onUserKeyInterrupt);
      window.removeEventListener("scrollend", onScrollEnd);
      if (cancelStableScroll === cleanup) cancelStableScroll = null;
    }
    function onUserInterrupt() { cleanup(); }
    function onUserKeyInterrupt(ev) {
      if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(ev.key)) cleanup();
    }
    function verifyAndCorrect(forceNow) {
      if (stopped || !target.isConnected) { cleanup(); return; }
      // Avoid interrupting an active smooth scroll mid-flight unless forced at settle points
      if (smoothSettling && !forceNow) {
        var curY = window.scrollY;
        var moving = Math.abs(curY - lastY) > 6;
        lastY = curY;
        if (moving) return;
      }
      var offset = getHeaderOffset();
      var rect = target.getBoundingClientRect();
      var hRect = heading.getBoundingClientRect();
      var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var atBottom = window.scrollY >= maxScroll - 6 && rect.top <= window.innerHeight * 0.65;
      var headingInView = hRect.top >= offset - 28 && hRect.top <= Math.min(window.innerHeight * 0.45, offset + 140);
      if (!atBottom && (!headingInView || Math.abs(rect.top - offset) > 40)) {
        window.scrollTo({ top: computeExactY(), behavior: "instant" });
      }
    }
    function onScrollEnd() {
      smoothSettling = false;
      verifyAndCorrect(true);
    }

    cancelStableScroll = cleanup;
    window.addEventListener("wheel", onUserInterrupt, { passive: true });
    window.addEventListener("touchstart", onUserInterrupt, { passive: true });
    window.addEventListener("keydown", onUserKeyInterrupt, { passive: true });
    window.addEventListener("scrollend", onScrollEnd, { passive: true });

    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(function () {
        if (!stopped && !smoothSettling) verifyAndCorrect(true);
      });
      ro.observe(document.body);
    }

    var checkpoints = immediate ? [90, 260, 560, 960] : [420, 760, 1120, 1520];
    checkpoints.forEach(function (ms, idx) {
      timers.push(setTimeout(function () {
        if (idx >= 1) smoothSettling = false;
        verifyAndCorrect(idx >= 1);
      }, ms));
    });
    timers.push(setTimeout(cleanup, immediate ? 1400 : 2100));
    return true;
  }
  window.__jjhScrollStable = scrollElementIntoViewStable;

  function resolveChapterFallbackTarget(ch, explicitHref, opts) {
    if (ch === 4 && opts && Number.isInteger(opts.card) && BOOK_CH4_CARD_SLUGS[opts.card]) {
      var cardEl = document.querySelector('[data-project="' + BOOK_CH4_CARD_SLUGS[opts.card] + '"]');
      if (cardEl && !cardEl.classList.contains("is-filtered-out")) {
        const row = document.querySelector('[data-index-project="' + cardEl.dataset.project + '"]');
        return { target: row?.getClientRects().length ? row : cardEl, hash: "#works-practice", highlight: true };
      }
    }
    if (ch === 5 && opts) {
      var milestones = Array.from(document.querySelectorAll("#growth [data-shadow-order]"));
      var itemEl = milestones.find(function (item) { return item.dataset.growthMilestone === opts.milestone; });
      if (!itemEl && opts.date) {
        milestones.sort(function (a, b) { return Number(a.dataset.shadowOrder) - Number(b.dataset.shadowOrder); });
        itemEl = milestones.find(function (item) { return item.dataset.growthLegacyDate === opts.date; }) ||
          milestones.find(function (item) { return item.querySelector("time")?.dateTime === opts.date; });
        if (!itemEl && /^\d{4}-\d{2}-\d{2}$/.test(opts.date)) {
          itemEl = document.querySelector('#growth time[datetime="' + opts.date + '"]')?.closest(".timeline-item");
        }
      }
      if (itemEl) {
        var earlierDetails = itemEl.closest("details.growth-earlier");
        if (earlierDetails) earlierDetails.open = true;
        return { target: itemEl, hash: itemEl.id ? "#" + itemEl.id : "#growth", highlight: true };
      }
    }
    var hash = (explicitHref && explicitHref.startsWith("#")) ? explicitHref : BOOK_CHAPTER_FALLBACKS[ch];
    if (!hash) return null;
    var el = document.getElementById(hash.slice(1));
    return el && !el.hidden ? { target: el, hash: hash, highlight: false } : null;
  }

  function jumpToChapterFallback(ch, explicitHref, instant, opts, fromClick) {
    var resolved = resolveChapterFallbackTarget(ch, explicitHref, opts);
    if (!resolved || !resolved.target) return false;
    var url = new URL(location.href);
    url.hash = resolved.hash;
    if (fromClick) {
      ["book", "card", "room", "iso", "date", "milestone"].forEach(function (key) { url.searchParams.delete(key); });
    }
    if (url.href !== location.href) {
      if (fromClick) history.pushState(null, "", url);
      else history.replaceState(null, "", url);
    }
    return scrollElementIntoViewStable(resolved.target, instant, resolved.highlight);
  }

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest?.("[data-open-book-chapter]");
    if (!link) return;
    var ch = Number(link.getAttribute("data-open-book-chapter"));
    if (!Number.isInteger(ch) || ch < 1 || ch > 5) return;
    if (window.__jjhOpeningBook && typeof window.__jjhOpeningBook.openChapter === "function" && window.__jjhOpeningBook.available) {
      e.preventDefault();
      window.__jjhOpeningBook.openChapter(ch);
      return;
    }
    if (jumpToChapterFallback(ch, link.getAttribute("data-fallback-href"), false, null, true)) {
      e.preventDefault();
    }
  });
  document.addEventListener("jjh:archivefallback", function (event) {
    var state = event.detail;
    if (state?.chapter) jumpToChapterFallback(state.chapter, null, true, state);
  });

  // Each beat changes the mechanism the visitor can also operate by hand.
  // Wait for the actual landing state, including slow chapter preparation.
  const chaptersInFlight = [
    ["规矩初启", [
      "四角浑天罗盘在宣纸上立起，素宣金蝶停在铜镜边。",
      "星盘轻转，经纬仪环对位旋转，金线沿着规矩尺亮起。",
      "仪轨归中。金蝶循着双轨引线，飞进齿轮之间。"
    ]],
    ["双轨问路", [
      "红线在 429 处停住了。第一条通道正忙。",
      "齿轮拨向另一条路，追踪号仍然相同。",
      "第二条通道送回 200，请求抵达终点。",
      "两次尝试写进一张回执。若故障再大些呢？"
    ]],
    ["云阙守关", [
      "三座舱各守一扇门。金蝶停在第三扇门前。",
      "第三舱熔断，红灯亮起。另两舱依然运转。",
      "快照让第三舱复原。我把这次试验记在纸上。"
    ]],
    ["墨山拾笺", [
      "第一笺记下游戏失焦后，怎样让时间停下来。",
      "第二笺追问，任务中断后，怎样从原处继续？",
      "第三笺写下组件的边界。一路的尝试都有了落款。"
    ]],
    ["灯火归卷", [
      "循着塔影回看，第一盏灯照亮了换路回执。",
      "再往前，第二座楼里，情报门户刚刚上线。",
      "第三盏灯，照见那次为游戏补上的暂停。",
      "塔尖亮起，早期的学习搭子也成了书中一页。"
    ]]
  ];
  function installStory(dialog, control, player) {
    if (!control) return;
    const toggle = control.querySelector("[data-story-toggle]");
    const leave = control.querySelector("[data-story-exit]");
    const caption = control.querySelector("output");
    const meter = control.querySelector("i");
    let mode = "idle", volume = 1, beat = 0, timer = 0, due = 0, remaining = 0, pending;
    function update(modeNext) {
      mode = modeNext;
      dialog.dataset.story = mode;
      toggle.textContent = { idle:"连看五卷", playing:"暂停连看", paused:"继续连看", done:"再看一遍" }[mode];
      leave.hidden = mode==="idle";
      toggle.setAttribute("aria-pressed", String(mode==="playing"));
    }
    function stop() {
      if(mode==="idle") return;
      clearTimeout(timer);
      stopFeedback(caption);
      stopFeedback(meter);
      update("idle");
      player.release?.();
      if (caption) caption.textContent="";
    }
    function plan(action,ms) {
      pending=action;
      due=performance.now()+ms;
      timer=setTimeout(()=>{
        if(!dialog.open || isMotionDisabled() || !player.available()) return stop();
        if(mode==="playing") action();
      },ms);
    }
    function pause() {
      clearTimeout(timer);
      remaining=Math.max(0,due-performance.now());
      feedbackAnimations.get(meter)?.pause();
      update("paused");
    }
    function display() {
      if(!player.ready(volume)) return plan(display,65);
      const [title,lines]=chaptersInFlight[volume-1];
      const text=lines[beat];
      const duration=volume===1 && beat===0 ? 3800 : 3100;
      player.show(volume,beat,text);
      if(caption) {
        caption.textContent=title+"　"+text;
        motionFeedback(caption,[{opacity:.28,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:420});
      }
      if(meter) motionFeedback(meter,[{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration,easing:"linear"});
      plan(()=>{
        if(++beat<lines.length) return display();
        if(volume===5) return update("done");
        beat=0;
        volume++;
        player.turn(volume);
        plan(display,120);
      },duration);
    }
    toggle.addEventListener("click",()=>{
      if(mode==="playing") return pause();
      if(mode==="paused") {
        update("playing");
        feedbackAnimations.get(meter)?.play();
        return plan(pending,remaining);
      }
      if(isMotionDisabled() || !player.available()) return;
      update("playing");
      volume=1;beat=0;
      player.turn(1);
      plan(display,50);
    });
    leave.addEventListener("click",()=>{stop();toggle.focus({preventScroll:true});});
    function onInteract(event) {
      if(mode!=="idle" && !control.contains(event.target) && !event.target.closest("#archive-sound-toggle,#archive-lamp-mood")) stop();
    }
    dialog.addEventListener("pointerdown",onInteract,true);
    dialog.addEventListener("click",onInteract,true);
    dialog.addEventListener("wheel",onInteract,{passive:true,capture:true});
    dialog.addEventListener("keydown",e=>{
      if(["ArrowLeft","ArrowRight","Escape"].includes(e.key)) stop();
    },true);
    dialog.addEventListener("close",stop);
    document.addEventListener("visibilitychange",()=>{if(document.hidden && mode==="playing") pause();});
    document.addEventListener("jjh:motionchange",e=>{if(e.detail.reduced) stop();});
    reducedMediaQuery.addEventListener("change",e=>{if(e.matches) stop();});
    addEventListener("popstate",stop);
    update("idle");
  }
  const stageBook=document.querySelector("#archive-stage");
  if(stageBook) {
    const book=()=>window.__jjhOpeningBook;
    installStory(stageBook,stageBook.querySelector(".archive-story"),{
      available:()=>book()?.introBeat==="book-open",
      ready:n=>book()?.chapter===n && !book().isTransitioning && !book().preparing,
      turn:n=>book().storyTurn(n),
      show(n,i) {
        const b=book();
        if(n===1) b.setVolvelleAngle([0,-2.48,2.25][i]);
        else if(n===2) b.setSliderProgress(2,[0,.32,.61,.9][i]);
        else if(n===3) {
          if(i===2) b.toggleIsolationFault();
          else b.setSliderProgress(3,i===0?0:.66);
        } else b.setSliderProgress(n,i/(chaptersInFlight[n-1][1].length-1));
      }
    });
  }

  // A single-leaf edition for narrow screens, using plates from the WebGL scenes.
  const pocket = document.getElementById("pocket-book");
  const pocketLaunch = document.getElementById("pocket-launch");
  const smallScreen = matchMedia("(max-width:859px)");
  if (pocket?.showModal && pocketLaunch) {
    const volumes = [
      ["卷一", "鎏金花窗", "转星盘", "浏览精选作品", "#works", [
        ["pocket-1.jpg", "星盘归中，牡丹围着「工匠」二字展开。轻转星盘，看看花瓣怎样随光开合。"],
        ["pocket-1-1.jpg", "向左转，金光落在左下角的花蕊，细小的花瓣向窗外飘去。"],
        ["pocket-1-2.jpg", "向右转，光线扫过另一侧的花瓣。两层镂空花窗之间，能看见纸页的投影。"]
      ]],
      ["卷二", "双轨机枢", "推拉签", "读 JJH Builds 案例", "projects/jjh-builds-platform.html", [
        ["pocket-2.jpg", "通道 A 返回 429，红色轨道亮起。推一下拉签，看这次请求如何换路。"],
        ["pocket-2-1.jpg", "通道 A 进入冷却。保留原来的追踪号，改由通道 B 发起第二次尝试。"],
        ["pocket-2-2.jpg", "通道 B 返回 200。两次尝试共用一个追踪号，可以逐步复查。"],
        ["pocket-2-3.jpg", "回执标记为 completed，按官方用量入账。再推一次，从限流开始回放。"]
      ]],
      ["卷三", "青铜云阙", "试熔断", "查看隔离架构", "projects/isolation-architecture.html", [
        ["pocket-3.jpg", "三座舱各自运行。试着让第三舱发生故障，观察另外两舱的指示灯。"],
        ["pocket-3-1.jpg", "第三舱的灯转红，舱体向后倾斜。它已被隔离，前两舱仍然正常运行。"],
        ["pocket-3-2.jpg", "第三舱已回滚到基线快照，重新亮起绿灯。前两舱无需重启。"]
      ]],
      ["卷四", "梅岭拾笺", "抽手笺", "读这篇手记", "#works-practice", [
        ["pocket-4.jpg", "游戏窗口失去焦点后，主循环还在运行。我加了自动暂停，用 30 项测试检查改动。"],
        ["pocket-4-1.jpg", "任务中断后怎样接着做？这页记录了连续会话、异步队列和角色分工。"],
        ["pocket-4-2.jpg", "哪些内容留在本机？整理雨酱项目时，我把独立的校验与读取组件拆了出来。"]
      ]],
      ["卷五", "灯影楼阁", "移塔影", "查看这条记录", "#growth", [
        ["pocket-5.jpg", "JJH Builds 把一次请求的换路过程做成了可以复查的回放。"],
        ["pocket-5-1.jpg", "Deal Hunter 公开门户上线，完成 44 项测试。"],
        ["pocket-5-2.jpg", "游戏原型加入失焦暂停，补齐主循环回归测试。"],
        ["pocket-5-3.jpg", "学习搭子开放多用户工作区，邀请同学登录试用。"]
      ]]
    ];
    const page = pocket.querySelector(".pocket-page");
    const cover = pocket.querySelector(".pocket-cover");
    const next = pocket.querySelector("[data-next]");
    const back = pocket.querySelector("[data-back]");
    const link = page.querySelector("a");
    const act = page.querySelector(".pocket-act");
    const plate = page.querySelector("img");
    const glint = page.querySelector(".pocket-glint");
    const notes = page.querySelector("p");
    const milestones = [...document.querySelectorAll("#growth [data-shadow-order]")]
      .sort((a,b) => Number(a.dataset.shadowOrder) - Number(b.dataset.shadowOrder));
    const positions = volumes.map(() => 0);
    let current = 0, leaf, startTouch, turnId = 0;

    function showPlate(interactive) {
      const [num, title, action, label, url, steps] = volumes[current];
      const step = positions[current];
      const [file, text] = steps[step];
      const milestone = current === 4 ? milestones[step] : null;
      page.dataset.volume = current + 1;
      page.dataset.beat = step;
      const figure = plate.parentElement;
      figure.dataset.record = milestone?.dataset.shadowTitle || "";
      figure.dataset.date = milestone?.querySelector("time")?.dateTime || "";
      page.querySelector("small").textContent = num + "　·　工匠造物录　" + (step+1) + " / " + steps.length;
      page.querySelector("h2").textContent = title;
      act.textContent = current === 2 ? ["试熔断", "回滚", "复位"][step] : action;
      plate.src = "assets/img/" + file;
      plate.alt = title + "，第 " + (step + 1) + " 幅";
      notes.textContent = text;
      link.href = milestone ? "#" + milestone.id : current === 3 ?
        "projects/" + BOOK_CH4_CARD_SLUGS[step] + ".html" : url;
      link.textContent = label + " →";
      if (interactive && !reduceMotion) {
        motionFeedback(notes, [{opacity:.35,transform:"translateY(4px)"},{opacity:1,transform:"none"}], {duration:310});
        motionFeedback(glint, [{transform:"translateX(-105%)"},{transform:"translateX(105%)"}],
          {duration:620,easing:"cubic-bezier(.4,0,.2,1)"});
      }
      // Preload only the following state, and only after the user opens a volume.
      if (!navigator.connection?.saveData) {
        const upcoming = new Image();
        upcoming.src = "assets/img/" + steps[(step+1) % steps.length][0];
      }
    }
    act.addEventListener("click", () => {
      positions[current] = (positions[current] + 1) % volumes[current][5].length;
      showPlate(true);
    });
    function resetLeaf() {
      ++turnId;
      stopFeedback(glint);
      stopFeedback(notes);
      stopFeedback(page);
      stopFeedback(cover);
      cover.hidden = true;
      if (leaf) {
        stopFeedback(leaf);
        leaf.remove();
        leaf = null;
      }
    }
    function turnTo(index, opening = false) {
      if (index < 0 || index >= volumes.length) return;
      resetLeaf();
      const id = turnId;
      const reverse = index < current;
      if (!opening && !reduceMotion) {
        leaf = page.cloneNode(true);
        leaf.inert = true;
        leaf.removeAttribute("aria-live");
        leaf.setAttribute("aria-hidden", "true");
        leaf.classList.add("pocket-leaf");
        page.after(leaf);
      }
      current = index;
      if (opening) positions.fill(0);
      showPlate(false);
      back.disabled = index === 0;
      next.disabled = index === volumes.length-1;
      pocket.querySelector(".pocket-toolbar span").textContent = "0" + (index + 1) + " / 05";
      if (reduceMotion) return;
      if (reverse && leaf) leaf.style.zIndex = "-1";
      const target = opening ? cover : reverse ? page : leaf;
      if (opening) cover.hidden = false;
      const flat = { transform:"rotateY(0deg)", opacity:1 };
      const lifted = { transform:"rotateY(-100deg)", opacity:0 };
      const motion = motionFeedback(target, opening ? [flat, {...flat,offset:.27,easing:"cubic-bezier(.48,0,.4,1)"},
        { transform:"rotateY(-72deg)", opacity:1, offset:.82 }, lifted] :
        reverse ? [lifted,flat] : [flat,lifted],
        {duration:opening ? 1500 : 520, easing:opening ? "linear" : "cubic-bezier(.42,0,.16,1)"});
      const done = () => {
        if (id !== turnId) return;
        if (target === cover) cover.hidden = true;
        if (leaf) { leaf.remove(); leaf = null; }
      };
      if (motion) motion.finished.then(done,done);
      else done();
      if (!reverse || opening) motionFeedback(page, [
        {opacity:.55, transform:"rotateY(6deg)"},flat
      ], {duration:opening ? 760 : 460, delay:opening ? 610 : 0});
    }
    installStory(pocket,pocket.querySelector(".pocket-story"),{
      available:()=>pocket.open,
      ready:n=>current===n-1 && !leaf && cover.hidden,
      turn(n) {
        positions[n-1]=0;
        if(current!==n-1) turnTo(n-1);
      },
      show(n,i,text) {
        positions[n-1]=i;
        showPlate(true);
        notes.textContent=text;
      },
      release:()=>showPlate(false)
    });
    pocketLaunch.hidden = false;
    pocketLaunch.addEventListener("click", () => { pocket.showModal(); turnTo(0,true); });
    pocket.querySelector("[data-exit]").addEventListener("click", () => pocket.close());
    pocket.querySelector("[data-reopen]").addEventListener("click", () => turnTo(0,true));
    pocket.addEventListener("close",resetLeaf);
    pocket.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        turnTo(current + (e.key === "ArrowRight" ? 1 : -1));
      }
    });
    smallScreen.addEventListener("change", () => { if (pocket.open) pocket.close(); });
    back.addEventListener("click", () => turnTo(current-1));
    next.addEventListener("click", () => turnTo(current+1));
    link.addEventListener("click", e => {
      pocket.close();
      const options = current === 4 ? {milestone:milestones[positions[4]]?.dataset.growthMilestone} : null;
      if (link.hash && !e.metaKey && !e.ctrlKey && jumpToChapterFallback(current+1, link.hash, false, options, true)) e.preventDefault();
    });
    const binding = pocket.querySelector(".pocket-binding");
    binding.addEventListener("touchcancel", () => { startTouch = null; });
    binding.addEventListener("touchstart", e => {
      startTouch = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    binding.addEventListener("touchmove", e => {
      if (!startTouch || e.touches.length !== 1 || !e.cancelable) return;
      const dx = e.touches[0].clientX - startTouch.clientX;
      const dy = e.touches[0].clientY - startTouch.clientY;
      if (Math.abs(dx) > Math.max(8, Math.abs(dy)*1.4)) e.preventDefault();
    }, {passive:false});
    binding.addEventListener("touchend", e => {
      if (!startTouch) return;
      const dx = e.changedTouches[0].clientX - startTouch.clientX;
      const dy = e.changedTouches[0].clientY - startTouch.clientY;
      startTouch = null;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.4)) turnTo(current + (dx < 0 ? 1 : -1));
    }, {passive:true});
  }

  // On initial load (pasted/shared ?book=N[&card=M|&date=YYYY-MM-DD] link on narrow/mobile or reduced-motion), land directly on the exact item/section!
  if (document.documentElement.dataset.archiveHome === "true") {
    try {
      var initParams = new URLSearchParams(location.search);
      var initialBookCh = Number(initParams.get("book"));
      var rawInitCard = initParams.get("card");
      var initialBookCard = (rawInitCard !== null && rawInitCard !== "" && Number.isInteger(Number(rawInitCard)))
        ? Number(rawInitCard)
        : null;
      var initOpts = { card: initialBookCard, date: initParams.get("date"), milestone: initParams.get("milestone") };
      var canRun3DBook = matchMedia("(min-width:860px)").matches &&
        !reduceMotion &&
        document.documentElement.dataset.motion !== "paused";
      if (Number.isInteger(initialBookCh) && initialBookCh >= 1 && initialBookCh <= 5) {
        var showFallback = function () { jumpToChapterFallback(initialBookCh, null, true, initOpts); };
        if (!canRun3DBook) {
          if (initialBookCh === 1 && smallScreen.matches && !reduceMotion && pocket?.showModal && !location.hash) {
            requestAnimationFrame(() => pocketLaunch.click());
          } else requestAnimationFrame(showFallback);
        } else {
          var checkArchive = function () { if (!window.__jjhOpeningBook?.available) showFallback(); };
          if (document.readyState === "complete") checkArchive();
          else window.addEventListener("load", checkArchive, { once: true });
        }
      }
    } catch (err) {}
  }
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
        var applyThemeDom = function () {
          docEl.setAttribute("data-theme", next);
          docEl.style.colorScheme = next;
          try { localStorage.setItem("jjh-theme", next); } catch (e) {}
          document.querySelectorAll("[data-theme-toggle]").forEach(function (t) {
            t.setAttribute("aria-label", next === "dark" ? "切换到浅色主题" : "切换到深色主题");
          });
        };
        var cleanupRipple = function () {
          docEl.classList.remove("artisan-theme-ripple");
        };
        var vt = null;
        try {
          vt = document.startViewTransition(applyThemeDom);
        } catch (err) {
          applyThemeDom();
          cleanupRipple();
          return;
        }
        if (vt && vt.ready) vt.ready.catch(function () {});
        if (vt && vt.updateCallbackDone) vt.updateCallbackDone.catch(function () {});
        if (vt && vt.finished) vt.finished.then(cleanupRipple, cleanupRipple);
        else cleanupRipple();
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

  /* 4. Desktop Tactile Paper Card Tilt & Machined-Brass Edge Sheen (0 mobile cost) */
  if (finePointer && !reduced) {
    document.querySelectorAll(".card-interactive, .hero-shell, .works-toolbar, .about-next-step, #updates .updates").forEach(function (card) {
      var isTiltCard = card.classList.contains("card-interactive");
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
        if (isTiltCard) {
          card.style.setProperty("--tilt-y", ((px - 0.5) * 3.0).toFixed(2) + "deg");
          card.style.setProperty("--tilt-x", ((0.5 - py) * 2.2).toFixed(2) + "deg");
        }
      }
      card.addEventListener("pointermove", function (ev) {
        if (ev.pointerType !== "mouse") return;
        lastEv = ev;
        if (!raf) raf = window.requestAnimationFrame(updateTilt);
      }, { passive: true });
      card.addEventListener("pointerleave", function () {
        lastEv = null;
        if (isTiltCard) {
          card.style.setProperty("--tilt-x", "0deg");
          card.style.setProperty("--tilt-y", "0deg");
        }
      });
    });
  }
})();
