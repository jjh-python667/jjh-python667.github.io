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
