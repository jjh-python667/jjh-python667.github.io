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
