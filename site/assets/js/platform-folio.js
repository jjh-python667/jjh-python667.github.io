(function () {
  "use strict";
  var stageShell = document.getElementById("folio-stage-shell");
  var flatSection = document.getElementById("folio-flat");
  if (!stageShell || !flatSection) return;

  var btnBook = document.getElementById("folio-mode-book");
  var btnFlat = document.getElementById("folio-mode-flat");
  var statusText = document.getElementById("folio-status-text");
  var flatBanner = document.getElementById("folio-flat-banner");

  var bookEl = document.getElementById("folio-book");
  var coverView = document.getElementById("folio-cover-view");
  var spreadView = document.getElementById("folio-spread");
  var turnLeaf = document.getElementById("folio-turn-leaf");
  var deepScene = document.getElementById("folio-deep-scene");
  var deepTitle = document.getElementById("folio-deep-title");
  var deepCloseBtn = document.getElementById("folio-deep-close");
  var deepPanels = Array.prototype.slice.call(document.querySelectorAll("[data-deep-chapter]"));

  var spreadLeftNum = document.getElementById("spread-left-num");
  var spreadRightNum = document.getElementById("spread-right-num");
  var spreadTitle = document.getElementById("spread-title");
  var spreadLead = document.getElementById("spread-lead");
  var spreadFacts = document.getElementById("spread-facts");
  var spreadLinks = document.getElementById("spread-links");
  var popupAperture = document.getElementById("folio-popup-aperture");
  var popupTag = document.getElementById("folio-popup-tag");
  var popupBtn = document.getElementById("folio-popup-window");
  var pullBtn = document.getElementById("folio-pull-btn");
  var openCoverBtn = document.getElementById("folio-open-cover");

  var railBtns = Array.prototype.slice.call(document.querySelectorAll("[data-folio-chapter]"));
  var prevBtn = document.getElementById("folio-prev");
  var nextBtn = document.getElementById("folio-next");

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
  var css3dSupported = typeof CSS !== "undefined" && typeof CSS.supports === "function"
    ? CSS.supports("transform-style", "preserve-3d")
    : true;

  function isReduced() {
    return reducedMQ.matches || document.documentElement.dataset.motion === "paused";
  }

  function canUseBookMode() {
    return desktopMQ.matches && !isReduced() && webglAvailable && css3dSupported;
  }

  var chapters = [
    {
      index: 0,
      num: "00",
      title: "封面 JJH Builds",
      spreadPage: "封面"
    },
    {
      index: 1,
      num: "01",
      title: "平台是什么",
      spreadPage: "01 / 04",
      lead: "我给自己搭了一套本地 AI 工作平台。用任务号定位工作本身，用同一追踪号把发起、独立审批、模型选路、执行检查点与账本回执串成可回查闭环。",
      facts: [
        "<strong>Studio 发起：</strong>校验本机身份与项目范围，登记任务并签发 <code>trace_id</code>。",
        "<strong>独立审批与续跑：</strong>敏感动作需复核人批准，暂停写入检查点，恢复后续跑。",
        "<strong>模型通道选路：</strong>按六项健康指标打分，每次尝试与官方用量来源均留档。",
        "<strong>动态雷达与指纹：</strong>证据达标才升维，发布切换前核对新进程源码指纹。"
      ],
      links: [
        { label: "阅读完整案例页", href: "jjh-builds-platform.html#platform-flow" },
        { label: "工作原理（同源主题）", href: "https://jjh-python667.github.io/jjh-builds-platform-public/platform-principles.html?from=portfolio", ext: true }
      ],
      enterLabel: "进入四阶段流程拆解",
      apertureHtml: '<div class="folio-mini-steps">' +
        '<span><strong>01 Studio</strong>登记任务与 trace_id</span>' +
        '<span><strong>02 审批续跑</strong>独立复核与检查点</span>' +
        '<span><strong>03 模型路由</strong>健康选路与 429 切换</span>' +
        '<span><strong>04 账本雷达</strong>回执入账与证据评估</span>' +
        '</div>'
    },
    {
      index: 2,
      num: "02",
      title: "429 回放",
      spreadPage: "02 / 04",
      lead: "以合成回放 trace_id = demo-route-01 为例：第 3 步通道 A 返回 429 限流，第 4 步仍在模型路由节点切到通道 B 返回 200，最终落盘 completed 回执。",
      facts: [
        "<strong>第 1 次尝试：</strong>模型路由选中通道 A，返回 HTTP 429（进入短冷却）。",
        "<strong>第 2 次尝试：</strong>沿同一追踪号切换至备用通道 B，返回 HTTP 200。",
        "<strong>回执对账：</strong>在 <code>route_attempts</code> 记录两次尝试与 <code>usage_source = official</code>。",
        "<strong>边界说明：</strong>全流程为合成事件回放，非线上真实生产流量。"
      ],
      links: [
        { label: "打开完整公开回放 ↗", href: "https://jjh-python667.github.io/jjh-builds-platform-public/", ext: true },
        { label: "案例页 429 对账", href: "jjh-builds-platform.html#platform-429" }
      ],
      enterLabel: "进入 429 静音短片与账本",
      apertureHtml: '<img src="../assets/img/screenshots/jjh-builds-replay.webp" width="798" height="401" alt="429 限流换路合成回放预览：通道 A 返回 429">'
    },
    {
      index: 3,
      num: "03",
      title: "算法走读",
      spreadPage: "03 / 04",
      lead: "对应案例页第 2 个算例「429 之后，通道怎样重新参与选路」（route_health.py 第 106–109 行）：冷却结束后不立刻拿满权重，而是按恢复窗口逐步回升。",
      facts: [
        "<strong>假设输入：</strong>短冷却刚结束 15 秒，恢复窗口 30 秒，满额权重 0.15。",
        "<strong>恢复系数：</strong><code>min(1.0, max(0.0, 15 ÷ 30)) = 0.5</code>。",
        "<strong>冷却项贡献：</strong><code>0.15 × 0.5 = 0.075</code>（第 30 秒拿满 0.15）。",
        "<strong>真实限度：</strong>该时间窗用于平台内部评分，供应商实际恢复要看下一次回执。"
      ],
      links: [
        { label: "查看五个算法算例", href: "jjh-builds-platform.html#algo-429-recovery" },
        { label: "route_health.py 源码 ↗", href: "https://github.com/jjh-python667/jjh-builds-platform-public/blob/a2e1aacce2099d6b4be4e87e4442a40b345ebd6a/platform/core/route_health.py#L106-L109", ext: true }
      ],
      enterLabel: "进入数据走一遍交互",
      apertureHtml: '<div class="folio-mini-metric"><big>15 ÷ 30 = 0.5</big>冷却项贡献：0.15 × 0.5 = <strong>0.075</strong><br>状态：<code>recovering</code> → 30s 拿满 0.15</div>'
    },
    {
      index: 4,
      num: "04",
      title: "公开模块 / 示例",
      spreadPage: "04 / 04",
      lead: "平台核心规则拆出了独立可运行的中文示例仓 platform-module-examples（合成数据 + 本地自动化测试），并与脱敏公开仓、项目网络互为索引。",
      facts: [
        "<strong>动态能力雷达（Node.js 22.18+）：</strong>320×320 坐标系下模拟七维逐步升到十维。",
        "<strong>后端构建指纹（Python 3.11+）：</strong>结合 Git 提交与源码原始字节校验构建身份。",
        "<strong>脱敏公开仓：</strong>提供源码快照、中文工作原理、数据架构与四种合成回放。",
        "<strong>项目网络：</strong>按真实组成与入口关系查看全站项目图谱（不在此书页重复嵌套 3D 图）。"
      ],
      links: [
        { label: "前往项目网络", href: "network.html" },
        { label: "模块示例仓 ↗", href: "https://github.com/jjh-python667/platform-module-examples", ext: true }
      ],
      enterLabel: "进入模块命令与公开入口",
      apertureHtml: '<div class="folio-mini-steps">' +
        '<span><strong>动态能力雷达</strong>node radar/demo.mjs<br>7 维 → 10 维合成样本</span>' +
        '<span><strong>后端构建指纹</strong>unittest 本地测试<br>校验源码相对路径与字节</span>' +
        '</div>'
    }
  ];

  var mode = "flat";
  var currentChapter = 0;
  var inDeepScene = false;
  var animating = false;

  function renderSpread(ch) {
    if (!ch || ch.index === 0) return;
    spreadLeftNum.textContent = "CHAPTER " + ch.num + " · JJH BUILDS";
    spreadRightNum.textContent = ch.spreadPage;
    spreadTitle.textContent = ch.title;
    spreadLead.textContent = ch.lead;
    spreadFacts.innerHTML = ch.facts.map(function (f) { return "<li>" + f + "</li>"; }).join("");
    spreadLinks.innerHTML = ch.links.map(function (lk) {
      var attrs = lk.ext ? ' target="_blank" rel="noopener noreferrer"' : "";
      return '<a href="' + lk.href + '"' + attrs + ">" + lk.label + "</a>";
    }).join("");
    popupAperture.innerHTML = ch.apertureHtml;
    popupTag.textContent = "点击视窗进入 · " + ch.enterLabel + " →";
    if (pullBtn) pullBtn.textContent = "拉页进入 →";
  }

  function syncRail() {
    railBtns.forEach(function (btn) {
      var idx = Number(btn.getAttribute("data-folio-chapter"));
      btn.setAttribute("aria-current", idx === currentChapter ? "step" : "false");
    });
    if (prevBtn) prevBtn.disabled = currentChapter <= 0 || inDeepScene;
    if (nextBtn) nextBtn.disabled = currentChapter >= chapters.length - 1 || inDeepScene;
    if (statusText) {
      var ch = chapters[currentChapter];
      statusText.innerHTML = "当前章节：<strong>" + ch.num + " " + ch.title + "</strong>" +
        (inDeepScene ? " · 已进入深层场景（按 Esc 返回书页）" : currentChapter === 0 ? " · 点击封面或右侧章节轨翻开书页" : " · 点击右侧视窗或「拉页进入」深入查看");
    }
  }

  function pauseDeepVideo() {
    var vid = deepScene.querySelector("video[data-folio-video]");
    if (vid) {
      try { vid.pause(); } catch (e) {}
    }
  }

  function goToChapter(targetIdx) {
    if (targetIdx < 0 || targetIdx >= chapters.length) return;
    if (inDeepScene) closeDeepScene(true);
    if (targetIdx === currentChapter && !inDeepScene) return;
    var prevIdx = currentChapter;
    var forward = targetIdx > prevIdx;
    currentChapter = targetIdx;

    if (targetIdx === 0) {
      spreadView.hidden = true;
      coverView.hidden = false;
      bookEl.classList.add("is-closed");
      if (gsap && !isReduced()) {
        gsap.fromTo(coverView, { rotateY: -36, opacity: 0.85 }, { rotateY: 0, opacity: 1, duration: 0.36, ease: "power2.out", clearProps: "transform,opacity" });
      }
      syncRail();
      return;
    }

    var wasClosed = prevIdx === 0;
    renderSpread(chapters[targetIdx]);
    coverView.hidden = true;
    spreadView.hidden = false;
    bookEl.classList.remove("is-closed");
    syncRail();

    if (gsap && !isReduced() && !animating) {
      animating = true;
      if (wasClosed) {
        gsap.fromTo(bookEl,
          { rotateX: 14, scale: 0.94, opacity: 0.88 },
          { rotateX: 11, scale: 1, opacity: 1, duration: 0.42, ease: "power2.out", onComplete: function () { animating = false; } }
        );
      } else if (turnLeaf) {
        gsap.killTweensOf(turnLeaf);
        gsap.fromTo(turnLeaf,
          { opacity: 1, rotateY: forward ? 0 : -180 },
          {
            opacity: 1,
            rotateY: forward ? -180 : 0,
            duration: 0.42,
            ease: "power2.inOut",
            onComplete: function () {
              gsap.set(turnLeaf, { opacity: 0, clearProps: "transform" });
              animating = false;
            }
          }
        );
      } else {
        animating = false;
      }
    }
  }

  function openDeepScene() {
    if (currentChapter === 0 || inDeepScene) return;
    var ch = chapters[currentChapter];
    inDeepScene = true;
    deepTitle.textContent = ch.num + " · " + ch.title;
    deepPanels.forEach(function (panel) {
      panel.hidden = Number(panel.getAttribute("data-deep-chapter")) !== currentChapter;
    });

    function revealDeep() {
      deepScene.hidden = false;
      syncRail();
      if (gsap && !isReduced()) {
        gsap.fromTo(deepScene,
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 0.24, ease: "power2.out", clearProps: "transform,opacity" }
        );
      }
      if (currentChapter === 2 && !isReduced()) {
        var vid = deepScene.querySelector("video[data-folio-video]");
        if (vid) {
          vid.muted = true;
          var p = vid.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        }
      }
      if (deepCloseBtn) deepCloseBtn.focus();
    }

    if (gsap && !isReduced()) {
      gsap.to(bookEl, {
        scale: 1.12,
        y: -14,
        opacity: 0.22,
        duration: 0.22,
        ease: "power2.inOut",
        onComplete: revealDeep
      });
    } else {
      revealDeep();
    }
  }

  function closeDeepScene(instant) {
    if (!inDeepScene) return;
    pauseDeepVideo();
    inDeepScene = false;
    deepScene.hidden = true;
    if (gsap && !isReduced() && !instant) {
      gsap.to(bookEl, { scale: 1, y: 0, opacity: 1, duration: 0.22, ease: "power2.out", clearProps: "y,opacity" });
    } else if (gsap) {
      gsap.set(bookEl, { scale: 1, y: 0, opacity: 1, clearProps: "y,opacity" });
    }
    syncRail();
    if (popupBtn && !instant) popupBtn.focus();
  }

  function setMode(nextMode) {
    var allowed = canUseBookMode();
    if (nextMode === "book" && !allowed) nextMode = "flat";
    mode = nextMode;
    stageShell.hidden = mode !== "book";
    flatSection.hidden = mode !== "flat";
    if (btnBook) {
      btnBook.disabled = !allowed;
      btnBook.setAttribute("aria-pressed", String(mode === "book"));
      btnBook.title = allowed ? "切换到桌面立体书页模式" : "手机、减少动态或无 WebGL 时默认使用平面章节清单";
    }
    if (btnFlat) btnFlat.setAttribute("aria-pressed", String(mode === "flat"));
    if (mode === "flat") {
      pauseDeepVideo();
      if (flatBanner) {
        flatBanner.textContent = !allowed
          ? "当前已按平面章节清单显示（手机窄屏、减少动态或无 WebGL 自动降级）：以下 5 个章节与立体书页内容完全一致，可全程使用键盘阅读。"
          : "当前为平面章节清单视图：以下 5 个章节与立体书页内容完全一致，可随时切回上方「立体书页」。";
      }
    } else {
      syncRail();
    }
  }

  // Bind cover, pop-up window, pull tab, bottom rail, prev/next
  if (coverView) coverView.addEventListener("click", function () { goToChapter(1); });
  if (openCoverBtn) openCoverBtn.addEventListener("click", function (e) { e.stopPropagation(); goToChapter(1); });
  if (popupBtn) popupBtn.addEventListener("click", openDeepScene);
  if (pullBtn) pullBtn.addEventListener("click", openDeepScene);
  if (deepCloseBtn) deepCloseBtn.addEventListener("click", function () { closeDeepScene(false); });

  railBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      goToChapter(Number(btn.getAttribute("data-folio-chapter")));
    });
  });
  if (prevBtn) prevBtn.addEventListener("click", function () { goToChapter(currentChapter - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { goToChapter(currentChapter + 1); });

  // Deep scene 01 interactive pipeline tabs
  var stageTabs = Array.prototype.slice.call(document.querySelectorAll("[data-folio-stage-tab]"));
  var stagePanels = Array.prototype.slice.call(document.querySelectorAll("[data-folio-stage-panel]"));
  stageTabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () {
      stageTabs.forEach(function (t, i) { t.setAttribute("aria-selected", String(i === idx)); });
      stagePanels.forEach(function (p, i) { p.hidden = i !== idx; });
    });
  });

  // Deep scene 02 video explicit controls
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

  // Keyboard shortcuts inside book mode
  document.addEventListener("keydown", function (e) {
    if (mode !== "book") return;
    if (document.body.classList.contains("cmdk-open")) return;
    if (e.key === "Escape" && inDeepScene) {
      e.preventDefault();
      closeDeepScene(false);
    } else if (!inDeepScene && e.key === "ArrowRight") {
      if (document.activeElement && document.activeElement.closest("input, textarea, select")) return;
      if (currentChapter < chapters.length - 1) goToChapter(currentChapter + 1);
    } else if (!inDeepScene && e.key === "ArrowLeft") {
      if (document.activeElement && document.activeElement.closest("input, textarea, select")) return;
      if (currentChapter > 0) goToChapter(currentChapter - 1);
    }
  });

  if (btnBook) btnBook.addEventListener("click", function () { setMode("book"); });
  if (btnFlat) btnFlat.addEventListener("click", function () { setMode("flat"); });

  function handleEnvironmentChange() {
    if (!canUseBookMode()) setMode("flat");
    else if (btnBook) btnBook.disabled = false;
  }
  reducedMQ.addEventListener("change", handleEnvironmentChange);
  desktopMQ.addEventListener("change", handleEnvironmentChange);
  document.addEventListener("jjh:motionchange", handleEnvironmentChange);

  // Initialize cleanly
  setMode(canUseBookMode() ? "book" : "flat");
})();
