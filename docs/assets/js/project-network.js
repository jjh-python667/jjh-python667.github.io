(function () {
  "use strict";
  var host = document.getElementById("network-canvas-host");
  var stage = document.getElementById("network-stage");
  if (!host || !stage) return;
  var page = stage.closest(".network-page");

  var haloLayer = document.getElementById("network-halo-layer");
  var labelLayer = document.getElementById("network-label-layer");
  var statusEl = document.getElementById("network-status");
  var hintEl = document.getElementById("network-stage-hint");
  var jumpDetailBtn = document.getElementById("network-jump-detail");
  var inspectorEl = document.querySelector(".network-inspector");
  var btn3d = document.getElementById("net-mode-3d");
  var btn2d = document.getElementById("net-mode-2d");
  var btnStatic = document.getElementById("net-mode-static");
  var btnReset = document.getElementById("net-reset");

  var inspKicker = document.getElementById("insp-kicker");
  var inspTitle = document.getElementById("insp-title");
  var inspSummary = document.getElementById("insp-summary");
  var inspLinks = document.getElementById("insp-links");
  var inspOpen = document.getElementById("insp-open");
  var inspFocusInfo = document.getElementById("insp-focus-info");

  var loadedScripts = {};
  var graphData = null;
  var graphLoad = null;
  var activeInstance = null;
  var activeMode = null;
  var renderVersion = 0;
  var selectedNodeId = "jjh-builds";
  var userFocusedId = null;
  var hoveredNodeId = null;
  var overlayRaf = 0;
  var overlayNodes = [];
  var layoutFrozen = false;
  var orbitSettleTimer = 0;
  var orbitResumeTimer = 0;
  var cleanup3DListeners = null;

  /* Elevated 3/4 camera framing centered on JJH Builds hub */
  var DEFAULT_CAM_POS = { x: 0, y: 152, z: 412 };
  var DEFAULT_CAM_LOOK = { x: 0, y: 0, z: 0 };
  var ORBIT_DAMPING = 0.065;
  var ORBIT_SPEED = 0.48;
  var ORBIT_MIN_POLAR = Math.PI * 0.28;
  var ORBIT_MAX_POLAR = Math.PI * 0.45;
  var ORBIT_RESUME_MS = 1750;

  var reducedMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktopMQ = window.matchMedia("(min-width: 860px)");

  function isReducedMotion() {
    return reducedMQ.matches || document.documentElement.dataset.motion === "paused";
  }

  function hasWebGL() {
    try {
      var canvas = document.createElement("canvas");
      var gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (gl) gl.getExtension("WEBGL_lose_context")?.loseContext();
      return Boolean(gl);
    } catch (e) {
      return false;
    }
  }

  var webglSupported;

  function canUse3D() {
    if (!desktopMQ.matches || isReducedMotion()) return false;
    if (webglSupported === undefined) webglSupported = hasWebGL();
    return webglSupported;
  }

  function resolveHref(href) {
    if (!href) return "../index.html";
    if (/^https?:\/\//i.test(href)) return href;
    return "../" + href.replace(/^\/+/, "");
  }

  /* Deep-stage luminous node & edge palette (no purple-blue gradient) */
  var COLORS = {
    lead: "#ff8a5b",
    leadBright: "#ffb08a",
    module: "#56ccf2",
    moduleBright: "#9ae7ff",
    entry: "#4fd1a5",
    entryBright: "#8cf0cc",
    project: "#eab66c",
    projectBright: "#ffd89b",
    standalone: "#9fb1c4",
    standaloneBright: "#d2e0ee",
    comp: "rgba(116, 214, 247, 0.68)",
    compBright: "rgba(176, 236, 255, 0.96)",
    product: "rgba(79, 209, 165, 0.78)",
    productBright: "rgba(140, 240, 204, 0.98)",
    theme: "rgba(234, 182, 108, 0.64)",
    themeBright: "rgba(255, 214, 148, 0.96)",
    dimNode: "rgba(118, 142, 168, 0.24)",
    dimLink: "rgba(116, 138, 162, 0.11)",
    pulseComp: "#fff2d8",
    pulseProduct: "#c8ffe9",
    pulseTheme: "#ffe3b3"
  };

  function nodeColor(node, bright) {
    if (node.group === "lead") return bright ? COLORS.leadBright : COLORS.lead;
    if (node.group === "module") return bright ? COLORS.moduleBright : COLORS.module;
    if (node.group === "platform-entry" || node.group === "entry") return bright ? COLORS.entryBright : COLORS.entry;
    if (node.group === "standalone") return bright ? COLORS.standaloneBright : COLORS.standalone;
    return bright ? COLORS.projectBright : COLORS.project;
  }

  function haloClass(node) {
    if (node.group === "lead") return "is-hub";
    if (node.group === "module") return "is-module";
    if (node.group === "platform-entry" || node.group === "entry") return "is-entry";
    if (node.group === "standalone") return "is-standalone";
    return "is-project";
  }

  function linkColor(link, bright) {
    if (link.type === "same-product") return bright ? COLORS.productBright : COLORS.product;
    if (link.type === "theme") return bright ? COLORS.themeBright : COLORS.theme;
    return bright ? COLORS.compBright : COLORS.comp;
  }

  function pulseColor(link) {
    if (link.type === "same-product") return COLORS.pulseProduct;
    if (link.type === "theme") return COLORS.pulseTheme;
    return COLORS.pulseComp;
  }

  function endpointId(val) {
    return typeof val === "object" && val !== null ? val.id : val;
  }

  function activeFocusId() {
    return hoveredNodeId || userFocusedId;
  }

  function neighborSet(nodeId) {
    var set = new Set();
    if (!nodeId || !graphData) return set;
    set.add(nodeId);
    graphData.links.forEach(function (l) {
      var s = endpointId(l.source);
      var t = endpointId(l.target);
      if (s === nodeId) set.add(t);
      if (t === nodeId) set.add(s);
    });
    return set;
  }

  function relationBetween(idA, idB) {
    if (!idA || !idB || idA === idB || !graphData) return null;
    return graphData.links.find(function (l) {
      var s = endpointId(l.source);
      var t = endpointId(l.target);
      return (s === idA && t === idB) || (s === idB && t === idA);
    }) || null;
  }

  function loadVendorScript(src, globalName) {
    if (window[globalName]) return Promise.resolve(window[globalName]);
    if (loadedScripts[src]) return loadedScripts[src];
    loadedScripts[src] = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = function () {
        if (window[globalName]) resolve(window[globalName]);
        else reject(new Error(globalName + " did not initialize"));
      };
      s.onerror = function () {
        reject(new Error("Failed to load " + src));
      };
      document.head.appendChild(s);
    });
    return loadedScripts[src];
  }

  function cloneSeededGraphData(is2D) {
    return {
      nodes: graphData.nodes.map(function (n) {
        var copy = Object.assign({}, n);
        if (is2D) {
          var p2 = n.pos2d || [0, 0];
          copy.x = p2[0];
          copy.y = p2[1];
          copy.fx = p2[0];
          copy.fy = p2[1];
        } else {
          var p3 = n.pos || [0, 0, 0];
          copy.x = p3[0];
          copy.y = p3[1];
          copy.z = p3[2];
          copy._seed = [p3[0], p3[1], p3[2]];
          /* Anchor ONLY JJH Builds at center hub; let the remaining 13 nodes run one-shot force layout then freeze on onEngineStop */
          if (n.id === "jjh-builds") {
            copy.fx = 0;
            copy.fy = 0;
            copy.fz = 0;
          }
        }
        return copy;
      }),
      links: graphData.links.map(function (l) { return Object.assign({}, l); })
    };
  }

  function clearOrbitTimers() {
    if (orbitSettleTimer) { clearTimeout(orbitSettleTimer); orbitSettleTimer = 0; }
    if (orbitResumeTimer) { clearTimeout(orbitResumeTimer); orbitResumeTimer = 0; }
  }

  function setAutoOrbit(enabled) {
    if (activeMode !== "3d" || !activeInstance || typeof activeInstance.controls !== "function") return;
    var controls = activeInstance.controls();
    if (!controls) return;
    controls.autoRotate = Boolean(enabled && !isReducedMotion() && !userFocusedId && layoutFrozen);
  }

  function pauseAutoOrbitTemporarily() {
    clearOrbitTimers();
    if (activeMode !== "3d" || !activeInstance || typeof activeInstance.controls !== "function") return;
    var controls = activeInstance.controls();
    if (controls) controls.autoRotate = false;
  }

  function scheduleOrbitResume() {
    if (orbitResumeTimer) { clearTimeout(orbitResumeTimer); orbitResumeTimer = 0; }
    if (activeMode !== "3d" || userFocusedId || isReducedMotion() || !layoutFrozen) return;
    orbitResumeTimer = setTimeout(function () {
      orbitResumeTimer = 0;
      setAutoOrbit(true);
    }, ORBIT_RESUME_MS);
  }

  function clearOverlay() {
    if (overlayRaf) {
      cancelAnimationFrame(overlayRaf);
      overlayRaf = 0;
    }
    overlayNodes = [];
    if (haloLayer) haloLayer.innerHTML = "";
    if (labelLayer) labelLayer.innerHTML = "";
  }

  function updateInspector(nodeId) {
    if (!graphData) return;
    var node = graphData.nodes.find(function (n) { return n.id === nodeId; }) || graphData.nodes[0];
    if (!node) return;
    selectedNodeId = node.id;
    inspKicker.textContent = node.groupLabel;
    inspTitle.textContent = node.label;
    inspSummary.textContent = node.summary;

    var resolved = resolveHref(node.href);
    inspOpen.href = resolved;
    if (node.external) {
      inspOpen.target = "_blank";
      inspOpen.rel = "noopener noreferrer";
      inspOpen.textContent = "打开公开回放 ↗";
    } else {
      inspOpen.removeAttribute("target");
      inspOpen.removeAttribute("rel");
      inspOpen.textContent = "前往站内页面 →";
    }

    var related = graphData.links.filter(function (l) {
      return endpointId(l.source) === node.id || endpointId(l.target) === node.id;
    });
    inspLinks.innerHTML = "";
    if (!related.length) {
      var emptyLi = document.createElement("li");
      emptyLi.textContent = "独立节点：与 JJH Builds 平台及其他项目均无连线，不编造关联。";
      inspLinks.appendChild(emptyLi);
    } else {
      related.forEach(function (l) {
        var otherId = endpointId(l.source) === node.id ? endpointId(l.target) : endpointId(l.source);
        var other = graphData.nodes.find(function (n) { return n.id === otherId; });
        if (!other) return;
        var li = document.createElement("li");
        var badge = document.createElement("span");
        badge.className = "network-rel-badge " + (l.type === "theme" ? "is-theme" : l.type === "same-product" ? "is-product" : "is-comp");
        badge.textContent = l.label;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "network-neighbor-btn";
        btn.textContent = other.label;
        btn.addEventListener("click", function () { focusNodeById(other.id); });
        var detail = document.createElement("div");
        detail.style.color = "var(--text-muted)";
        detail.style.fontSize = "0.82rem";
        detail.style.marginTop = "2px";
        detail.textContent = l.detail;
        li.appendChild(badge);
        li.appendChild(btn);
        li.appendChild(detail);
        inspLinks.appendChild(li);
      });
    }
    if (inspFocusInfo) {
      inspFocusInfo.textContent = userFocusedId
        ? "已锁定聚焦：" + node.label + "（再次点击该节点或点击下方按钮即可跳转，点空白处恢复全景）"
        : "当前查看：" + node.label + "（悬停或点击图上任意节点点亮其邻居与连线）";
    }
    if (jumpDetailBtn) {
      var showJump = Boolean(userFocusedId);
      jumpDetailBtn.hidden = !showJump;
      if (showJump) {
        jumpDetailBtn.setAttribute("aria-label", "查看「" + node.label + "」的完整说明");
      }
    }
  }

  if (jumpDetailBtn && inspectorEl) {
    jumpDetailBtn.addEventListener("click", function () {
      var header = document.querySelector(".site-header");
      var offset = (header ? Math.ceil(header.getBoundingClientRect().height) : 64) + 14;
      var top = Math.max(0, Math.round(window.scrollY + inspectorEl.getBoundingClientRect().top - offset));
      window.scrollTo({ top: top, behavior: isReducedMotion() ? "auto" : "smooth" });
      inspectorEl.classList.remove("is-detail-pulse");
      void inspectorEl.offsetWidth;
      inspectorEl.classList.add("is-detail-pulse");
      if (inspTitle) {
        inspTitle.setAttribute("tabindex", "-1");
        inspTitle.focus({ preventScroll: true });
      }
    });
  }

  function destroyActive() {
    renderVersion += 1;
    clearOrbitTimers();
    layoutFrozen = false;
    if (cleanup3DListeners) {
      cleanup3DListeners();
      cleanup3DListeners = null;
    }
    clearOverlay();
    if (activeInstance) {
      try {
        if (typeof activeInstance._destructor === "function") activeInstance._destructor();
        else if (typeof activeInstance.pauseAnimation === "function") activeInstance.pauseAnimation();
      } catch (e) {}
      activeInstance = null;
    }
    host.innerHTML = "";
  }

  function syncModeButtons() {
    var allow3d = desktopMQ.matches && !isReducedMotion() && webglSupported !== false;
    if (btn3d) {
      btn3d.hidden = !desktopMQ.matches;
      btn3d.disabled = !allow3d;
      btn3d.setAttribute("aria-pressed", String(activeMode === "3d"));
      if (!allow3d) {
        btn3d.title = isReducedMotion() ? "已开启减少动态效果" : "当前浏览器无法打开 3D 视图";
      } else {
        btn3d.title = "切换到可旋转的 3D 项目关系图";
      }
    }
    if (btn2d) {
      btn2d.hidden = !desktopMQ.matches;
      btn2d.setAttribute("aria-pressed", String(activeMode === "2d"));
    }
    if (btnStatic) {
      btnStatic.hidden = !desktopMQ.matches;
      btnStatic.setAttribute("aria-pressed", String(activeMode === "static"));
    }
  }

  function navigateToNode(node) {
    var url = resolveHref(node.href);
    if (node.external) window.open(url, "_blank", "noopener,noreferrer");
    else window.location.href = url;
  }

  function updateOverlayStates() {
    var focusId = activeFocusId();
    var neighbors = neighborSet(focusId);
    overlayNodes.forEach(function (item) {
      var n = item.node;
      var isSelf = focusId === n.id;
      var isNeighbor = !focusId || neighbors.has(n.id);
      item.halo.classList.toggle("is-active", Boolean(focusId && isNeighbor));
      item.halo.classList.toggle("is-dimmed", Boolean(focusId && !isNeighbor));
      item.label.classList.toggle("is-active", Boolean(focusId && isNeighbor));
      item.label.classList.toggle("is-dimmed", Boolean(focusId && !isNeighbor));

      /* Contextual micro-tag: show hub caption or relation tag when highlighting neighbors */
      var subText = "";
      var subCls = "net-label-sub";
      if (n.group === "lead") {
        subText = "主项目 · 中心枢纽";
      } else if (focusId && isNeighbor && !isSelf) {
        var rel = relationBetween(focusId, n.id);
        if (rel) {
          if (rel.type === "theme") {
            subText = "主题不是依赖";
            subCls += " is-theme-tag";
          } else if (rel.type === "same-product") {
            subText = "同一产品的两个入口";
            subCls += " is-product-tag";
          } else if (n.group === "module") {
            subText = "平台里的判断模块";
          } else {
            subText = rel.label;
          }
        }
      } else if (isSelf && n.group === "module") {
        subText = "平台里的判断模块";
      }
      if (item.sub) {
        item.sub.textContent = subText;
        item.sub.className = subCls;
        item.sub.hidden = !subText;
      }
    });
  }

  function refreshHighlight() {
    if (activeMode === "3d") updateOverlayStates();
    if (!activeInstance) return;
    var focusId = activeFocusId();
    var neighbors = neighborSet(focusId);

    if (activeMode === "3d") {
      activeInstance
        .nodeColor(function (n) {
          if (!focusId) return nodeColor(n, false);
          return neighbors.has(n.id) ? nodeColor(n, true) : COLORS.dimNode;
        })
        .linkColor(function (l) {
          if (!focusId) return linkColor(l, false);
          var hit = endpointId(l.source) === focusId || endpointId(l.target) === focusId;
          return hit ? linkColor(l, true) : COLORS.dimLink;
        })
        .linkWidth(function (l) {
          if (!focusId) return l.type === "theme" ? 1.2 : 1.8;
          var hit = endpointId(l.source) === focusId || endpointId(l.target) === focusId;
          return hit ? 2.8 : 0.7;
        })
        .linkDirectionalParticles(function (l) {
          if (isReducedMotion()) return 0;
          if (!focusId) return l.type === "theme" ? 1 : 2;
          var hit = endpointId(l.source) === focusId || endpointId(l.target) === focusId;
          return hit ? 2 : 0;
        });
    } else if (activeMode === "2d") {
      activeInstance.linkDirectionalParticles(function (l) {
        if (isReducedMotion()) return 0;
        if (!focusId) return l.type === "theme" ? 1 : 2;
        var hit = endpointId(l.source) === focusId || endpointId(l.target) === focusId;
        return hit ? 2 : 0;
      });
    }
  }

  function focusNodeById(id) {
    userFocusedId = id;
    updateInspector(id);
    if (!activeInstance) {
      if (activeMode === "static") renderStaticSvg();
      return;
    }
    var data = typeof activeInstance.graphData === "function" ? activeInstance.graphData() : null;
    var node = data && data.nodes ? data.nodes.find(function (n) { return n.id === id; }) : null;
    if (!node) return;
    if (activeMode === "3d" && typeof activeInstance.cameraPosition === "function") {
      /* Pause slow auto-orbit while focused on a selected node */
      pauseAutoOrbitTemporarily();
      var x = node.x || 0, y = node.y || 0, z = node.z || 0;
      var dist = 240;
      var hypot = Math.hypot(x, z) || 1;
      if (Math.hypot(x, y, z) < 12) {
        activeInstance.cameraPosition({ x: 0, y: 124, z: 328 }, { x: 0, y: 0, z: 0 }, 620);
      } else {
        /* Keep elevated 3/4 side framing even when focusing outer nodes */
        var dirX = x / hypot;
        var dirZ = z / hypot;
        activeInstance.cameraPosition(
          { x: x + dirX * dist * 0.72, y: Math.max(82, y + 115), z: z + dirZ * dist * 0.72 + 70 },
          { x: x * 0.65, y: y * 0.55, z: z * 0.65 },
          620
        );
      }
      refreshHighlight();
    } else if (activeMode === "2d" && typeof activeInstance.centerAt === "function") {
      activeInstance.centerAt(node.x || 0, node.y || 0, isReducedMotion() ? 0 : 200);
      activeInstance.zoom(1.35, isReducedMotion() ? 0 : 200);
      refreshHighlight();
    }
  }

  function clearFocus() {
    userFocusedId = null;
    hoveredNodeId = null;
    updateInspector("jjh-builds");
    if (activeMode === "3d" && activeInstance) {
      pauseAutoOrbitTemporarily();
      activeInstance.cameraPosition(DEFAULT_CAM_POS, DEFAULT_CAM_LOOK, 680);
      refreshHighlight();
      if (layoutFrozen && !isReducedMotion()) {
        orbitSettleTimer = setTimeout(function () {
          orbitSettleTimer = 0;
          setAutoOrbit(true);
        }, 720);
      }
    } else if (activeMode === "2d" && activeInstance) {
      activeInstance.zoomToFit(isReducedMotion() ? 0 : 220, 48);
      refreshHighlight();
    } else if (activeMode === "static") {
      renderStaticSvg();
    }
  }

  function build3DOverlay(fg, nodes) {
    clearOverlay();
    if (!haloLayer || !labelLayer) return;
    nodes.forEach(function (n) {
      var halo = document.createElement("span");
      halo.className = "net-halo " + haloClass(n);
      haloLayer.appendChild(halo);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "net-label-btn" + (n.group === "lead" ? " is-hub" : "");
      btn.setAttribute("aria-label", n.label + "（" + n.groupLabel + "）");
      var lines = Array.isArray(n.displayLines) && n.displayLines.length ? n.displayLines : [n.label];
      var textSpan = document.createElement("span");
      textSpan.innerHTML = lines.map(function (line) {
        return line.replace(/[&<>"']/g, function (c) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
      }).join("<br>");
      btn.appendChild(textSpan);

      var sub = document.createElement("span");
      sub.className = "net-label-sub";
      sub.hidden = true;
      btn.appendChild(sub);

      btn.addEventListener("mouseenter", function () {
        hoveredNodeId = n.id;
        updateInspector(n.id);
        refreshHighlight();
      });
      btn.addEventListener("mouseleave", function () {
        hoveredNodeId = null;
        if (userFocusedId) updateInspector(userFocusedId);
        refreshHighlight();
      });
      btn.addEventListener("click", function () {
        if (userFocusedId === n.id) {
          navigateToNode(n);
          return;
        }
        focusNodeById(n.id);
      });
      labelLayer.appendChild(btn);
      overlayNodes.push({ node: n, halo: halo, label: btn, sub: sub });
    });

    updateOverlayStates();

    function syncPositions() {
      if (activeMode !== "3d" || !activeInstance) return;
      var w = host.clientWidth || 720;
      var h = host.clientHeight || 580;
      var cam = typeof fg.camera === "function" ? fg.camera() : null;
      var focusId = activeFocusId();
      for (var i = 0; i < overlayNodes.length; i++) {
        var item = overlayNodes[i];
        var n = item.node;
        var nx = n.x || 0, ny = n.y || 0, nz = n.z || 0;
        var coords = fg.graph2ScreenCoords(nx, ny, nz);
        var visible = coords && Number.isFinite(coords.x) && Number.isFinite(coords.y) &&
          coords.x > -72 && coords.x < w + 72 && coords.y > -54 && coords.y < h + 54;
        if (!visible) {
          item.halo.style.visibility = "hidden";
          item.label.style.visibility = "hidden";
          continue;
        }
        item.halo.style.visibility = "visible";
        item.label.style.visibility = "visible";
        var rx = Math.round(coords.x);
        var ry = Math.round(coords.y);
        item.halo.style.left = rx + "px";
        item.halo.style.top = ry + "px";
        /* Keep labels cleanly framed inside stage margins during 360-degree slow orbit */
        var lx = Math.max(88, Math.min(w - 88, rx));
        var ly = Math.max(60, Math.min(h - 76, ry));
        item.label.style.left = lx + "px";
        item.label.style.top = ly + "px";
        /* Depth-aware stacking & gentle atmospheric depth cue during 3D orbit */
        if (cam && cam.position) {
          var dist = Math.hypot(cam.position.x - nx, cam.position.y - ny, cam.position.z - nz);
          var zLayer = Math.max(1, Math.min(40, Math.round(600 - dist)));
          item.label.style.zIndex = String(n.group === "lead" ? zLayer + 20 : zLayer);
          if (!focusId) {
            var depthAlpha = Math.max(0.78, Math.min(1, 1.32 - dist / 760));
            item.label.style.opacity = depthAlpha.toFixed(2);
          } else {
            item.label.style.opacity = "";
          }
        }
      }
      overlayRaf = requestAnimationFrame(syncPositions);
    }
    overlayRaf = requestAnimationFrame(syncPositions);
  }

  function render3D() {
    if (!canUse3D()) {
      syncModeButtons();
      if (statusEl) statusEl.textContent = "当前浏览器无法打开 3D 视图，已保留静止关系图。";
      return;
    }
    destroyActive();
    activeMode = "3d";
    var version = renderVersion;
    syncModeButtons();
    if (statusEl) statusEl.textContent = "正在打开 3D 关系图…";

    loadVendorScript("../assets/vendor/3d-force-graph-1.80.3.min.js", "ForceGraph3D")
      .then(function (ForceGraph3D) {
        if (version !== renderVersion) return;
        var data = cloneSeededGraphData(false);
        var w = host.clientWidth || 720;
        var h = host.clientHeight || 580;
        var stoppedOnce = false;

        var fg = ForceGraph3D({ controlType: "orbit", rendererConfig: { antialias: true, alpha: true } })(host)
          .width(w)
          .height(h)
          .backgroundColor("rgba(0,0,0,0)")
          .showNavInfo(false)
          .enableNodeDrag(false)
          .graphData(data)
          .nodeId("id")
          .nodeVal("val")
          .nodeRelSize(4.5)
          .nodeResolution(24)
          .nodeOpacity(0.95)
          .nodeLabel(function (n) { return n.label + " · " + n.groupLabel; })
          .nodeColor(function (n) { return nodeColor(n, false); })
          .linkColor(function (l) { return linkColor(l, false); })
          .linkWidth(function (l) { return l.type === "theme" ? 1.2 : 1.85; })
          .linkOpacity(0.84)
          .linkDirectionalParticles(function (l) { return l.type === "theme" ? 1 : 2; })
          .linkDirectionalParticleWidth(1.9)
          .linkDirectionalParticleSpeed(0.0028)
          .linkDirectionalParticleResolution(8)
          .linkDirectionalParticleColor(function (l) { return pulseColor(l); })
          .linkLabel(function (l) { return l.label + "：" + l.detail; })
          .d3AlphaDecay(0.045)
          .d3VelocityDecay(0.38)
          .cooldownTicks(68)
          .onEngineStop(function () {
            if (stoppedOnce || activeInstance !== fg) return;
            stoppedOnce = true;
            /* Freeze ALL 14 nodes permanently after one-shot force layout so nodes never jitter during orbit */
            var cur = fg.graphData();
            if (cur && cur.nodes) {
              cur.nodes.forEach(function (n) {
                n.fx = n.x;
                n.fy = n.y;
                n.fz = n.z;
                n.vx = 0;
                n.vy = 0;
                n.vz = 0;
              });
            }
            fg.cooldownTicks(0);
            layoutFrozen = true;

            /* 750ms smooth settle to elevated 3/4 view centered on JJH Builds, then begin damped slow orbit */
            if (!userFocusedId) {
              fg.cameraPosition(DEFAULT_CAM_POS, DEFAULT_CAM_LOOK, 750);
              orbitSettleTimer = setTimeout(function () {
                orbitSettleTimer = 0;
                setAutoOrbit(true);
              }, 780);
            }
            if (statusEl) statusEl.textContent = "3D 关系图已就绪。点击项目查看关联。";
          })
          .onNodeHover(function (node) {
            hoveredNodeId = node ? node.id : null;
            host.style.cursor = node ? "pointer" : "grab";
            if (node) updateInspector(node.id);
            else if (userFocusedId) updateInspector(userFocusedId);
            refreshHighlight();
          })
          .onNodeClick(function (node) {
            if (!node) return;
            if (userFocusedId === node.id) {
              navigateToNode(node);
              return;
            }
            focusNodeById(node.id);
          })
          .onBackgroundClick(function () {
            if (userFocusedId) clearFocus();
          });

        /* Gentle sector-keeping force during one-shot layout so disconnected clusters frame cleanly without fake links */
        if (typeof fg.d3Force === "function") {
          var charge = fg.d3Force("charge");
          if (charge && typeof charge.strength === "function") charge.strength(-95);
          var linkF = fg.d3Force("link");
          if (linkF && typeof linkF.distance === "function") {
            linkF.distance(function (l) { return l.type === "composition" ? 96 : 74; });
          }
          fg.d3Force("sector", function (alpha) {
            var cur = fg.graphData();
            if (!cur || !cur.nodes) return;
            var k = 0.24 * alpha;
            for (var i = 0; i < cur.nodes.length; i++) {
              var n = cur.nodes[i];
              if (n.id === "jjh-builds" || !n._seed) continue;
              n.vx += (n._seed[0] - (n.x || 0)) * k;
              n.vy += (n._seed[1] - (n.y || 0)) * k;
              n.vz += (n._seed[2] - (n.z || 0)) * k;
            }
          });
        }

        if (typeof fg.renderer === "function" && fg.renderer()) {
          fg.renderer().setClearColor(0x000000, 0);
        }

        /* Configure big-tech damped OrbitControls with clamped elevated 3/4 polar angle and zero pan */
        var controls = typeof fg.controls === "function" ? fg.controls() : null;
        if (controls) {
          controls.enableDamping = true;
          controls.dampingFactor = ORBIT_DAMPING;
          controls.autoRotate = false;
          controls.autoRotateSpeed = ORBIT_SPEED;
          controls.minPolarAngle = ORBIT_MIN_POLAR;
          controls.maxPolarAngle = ORBIT_MAX_POLAR;
          controls.enablePan = false;
          controls.minDistance = 210;
          controls.maxDistance = 640;
        }

        var onPointerDown = function () { pauseAutoOrbitTemporarily(); };
        var onPointerUp = function () { scheduleOrbitResume(); };
        var onWheel = function () {
          pauseAutoOrbitTemporarily();
          scheduleOrbitResume();
        };
        host.addEventListener("pointerdown", onPointerDown, { passive: true });
        window.addEventListener("pointerup", onPointerUp, { passive: true });
        host.addEventListener("wheel", onWheel, { passive: true });
        cleanup3DListeners = function () {
          host.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("pointerup", onPointerUp);
          host.removeEventListener("wheel", onWheel);
        };

        /* Start slightly wider during one-shot layout so the 750ms smooth settle gently brings the constellation into framing */
        fg.cameraPosition({ x: 0, y: 175, z: 465 }, DEFAULT_CAM_LOOK, 0);
        activeInstance = fg;
        build3DOverlay(fg, data.nodes);
        refreshHighlight();

        /* Read-only diagnostics for automated verification */
        window.__jjhNetworkState = {
          get mode() { return activeMode; },
          get frozen() { return layoutFrozen; },
          get autoRotate() { return Boolean(controls && controls.autoRotate); },
          get dampingFactor() { return controls ? controls.dampingFactor : 0; },
          get autoRotateSpeed() { return controls ? controls.autoRotateSpeed : 0; },
          get enablePan() { return controls ? controls.enablePan : true; },
          get minPolarAngle() { return controls ? controls.minPolarAngle : 0; },
          get maxPolarAngle() { return controls ? controls.maxPolarAngle : 0; },
          cameraPos: function () {
            var c = typeof fg.camera === "function" ? fg.camera() : null;
            return c ? { x: c.position.x, y: c.position.y, z: c.position.z } : null;
          },
          nodePositions: function () {
            var cur = fg.graphData();
            return cur ? cur.nodes.map(function (n) { return { id: n.id, x: n.x, y: n.y, z: n.z }; }) : [];
          }
        };

        if (statusEl) statusEl.textContent = "正在排布项目关系…";
        if (hintEl) hintEl.textContent = "拖动旋转 · 滚轮缩放 · 点空白恢复全景";
      })
      .catch(function () {
        if (version === renderVersion) renderStaticSvg();
      });
  }

  function render2D() {
    if (!desktopMQ.matches || !graphData) return;
    destroyActive();
    activeMode = "2d";
    var version = renderVersion;
    syncModeButtons();
    if (statusEl) statusEl.textContent = "正在打开平面关系图…";

    loadVendorScript("../assets/vendor/force-graph-1.52.1.min.js", "ForceGraph")
      .then(function (ForceGraph) {
        if (version !== renderVersion) return;
        var data = cloneSeededGraphData(true);
        var w = host.clientWidth || 720;
        var h = host.clientHeight || 520;
        var reduced = isReducedMotion();

        var fg = ForceGraph()(host)
          .width(w)
          .height(h)
          .backgroundColor("rgba(0,0,0,0)")
          .graphData(data)
          .nodeId("id")
          .nodeLabel(function (n) { return n.label + " · " + n.groupLabel; })
          .linkCanvasObject(function (link, ctx, globalScale) {
            var focusId = activeFocusId();
            var hit = !focusId || endpointId(link.source) === focusId || endpointId(link.target) === focusId;
            var s = link.source, t = link.target;
            if (!s || !t || !Number.isFinite(s.x) || !Number.isFinite(t.x)) return;
            ctx.save();
            ctx.beginPath();
            if (link.type === "theme") ctx.setLineDash([5 / globalScale, 4 / globalScale]);
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(t.x, t.y);
            ctx.strokeStyle = hit ? linkColor(link, Boolean(focusId)) : COLORS.dimLink;
            ctx.lineWidth = (hit ? (focusId ? 2.4 : 1.7) : 0.8) / globalScale;
            if (hit) {
              ctx.shadowColor = linkColor(link, true);
              ctx.shadowBlur = focusId ? 10 : 6;
            }
            ctx.stroke();

            /* Mark theme edges directly on the canvas so they are never mistaken for code dependencies */
            if (link.type === "theme" && hit) {
              ctx.setLineDash([]);
              ctx.shadowBlur = 0;
              var mx = (s.x + t.x) / 2;
              var my = (s.y + t.y) / 2;
              var fz = Math.max(8, 9.5 / globalScale);
              ctx.font = "600 " + fz + "px system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              var tag = "主题不是依赖";
              var tw = ctx.measureText(tag).width + 8 / globalScale;
              var th = fz + 5 / globalScale;
              ctx.fillStyle = "rgba(18, 22, 30, 0.88)";
              ctx.fillRect(mx - tw / 2, my - th / 2, tw, th);
              ctx.fillStyle = "#f3c885";
              ctx.fillText(tag, mx, my);
            }
            ctx.restore();
          })
          .linkDirectionalParticles(function (l) {
            if (reduced) return 0;
            var focusId = activeFocusId();
            if (!focusId) return l.type === "theme" ? 1 : 2;
            var hit = endpointId(l.source) === focusId || endpointId(l.target) === focusId;
            return hit ? 2 : 0;
          })
          .linkDirectionalParticleWidth(2.6)
          .linkDirectionalParticleSpeed(0.0028)
          .linkDirectionalParticleColor(function (l) { return pulseColor(l); })
          .nodeCanvasObject(function (node, ctx, globalScale) {
            var focusId = activeFocusId();
            var neighbors = neighborSet(focusId);
            var hit = !focusId || neighbors.has(node.id);
            var isHub = node.group === "lead";
            var r = isHub ? 15 : (node.group === "module" ? 7.5 : 9);
            var col = hit ? nodeColor(node, Boolean(focusId)) : COLORS.dimNode;

            ctx.save();
            /* Soft radial outer glow (strongest on JJH Builds central hub) */
            if (hit) {
              var glowR = isHub ? r * 3.1 : r * 2.3;
              var grad = ctx.createRadialGradient(node.x, node.y, r * 0.4, node.x, node.y, glowR);
              grad.addColorStop(0, isHub ? "rgba(255, 146, 98, 0.52)" : "rgba(86, 204, 242, 0.28)");
              grad.addColorStop(1, "rgba(0, 0, 0, 0)");
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(node.x, node.y, glowR, 0, 2 * Math.PI, false);
              ctx.fill();
            }

            /* Core node circle */
            ctx.beginPath();
            ctx.arc(node.x, node.y, r, 0, 2 * Math.PI, false);
            ctx.fillStyle = col;
            ctx.fill();
            if (node.id === focusId || isHub) {
              ctx.lineWidth = (isHub ? 2 : 1.5) / globalScale;
              ctx.strokeStyle = isHub ? "#ffd6be" : "#ffffff";
              ctx.stroke();
            }

            /* Crisp readable Chinese label pill below every node */
            var lines = Array.isArray(node.displayLines) && node.displayLines.length ? node.displayLines : [node.label];
            var fontSize = (isHub ? 12 : 10.5) / globalScale;
            ctx.font = (isHub ? "700 " : "500 ") + fontSize + "px system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
            var lineH = fontSize * 1.32;
            var maxW = 0;
            for (var i = 0; i < lines.length; i++) {
              maxW = Math.max(maxW, ctx.measureText(lines[i]).width);
            }
            var padX = 6 / globalScale;
            var padY = 3.5 / globalScale;
            var boxW = maxW + padX * 2;
            var boxH = lines.length * lineH + padY * 2;
            var boxX = node.x - boxW / 2;
            var boxY = node.y + r + 5 / globalScale;

            ctx.fillStyle = hit ? "rgba(9, 16, 24, 0.84)" : "rgba(9, 16, 24, 0.34)";
            ctx.strokeStyle = hit ? (isHub ? "rgba(255, 146, 98, 0.72)" : "rgba(156, 194, 224, 0.34)") : "rgba(156, 194, 224, 0.1)";
            ctx.lineWidth = 1 / globalScale;
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxW, boxH, 5 / globalScale);
            ctx.fill();
            ctx.stroke();

            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillStyle = hit ? "#eef5fc" : "rgba(176, 194, 212, 0.36)";
            for (var j = 0; j < lines.length; j++) {
              ctx.fillText(lines[j], node.x, boxY + padY + j * lineH);
            }
            ctx.restore();
          })
          .enableNodeDrag(false)
          .cooldownTicks(1)
          .cooldownTime(0)
          .onEngineStop(function () {
            fg.zoomToFit(0, 48);
          })
          .onNodeHover(function (node) {
            hoveredNodeId = node ? node.id : null;
            host.style.cursor = node ? "pointer" : "default";
            if (node) updateInspector(node.id);
            else if (userFocusedId) updateInspector(userFocusedId);
            refreshHighlight();
          })
          .onNodeClick(function (node) {
            if (!node) return;
            if (userFocusedId === node.id) {
              navigateToNode(node);
              return;
            }
            focusNodeById(node.id);
          })
          .onBackgroundClick(function () {
            if (userFocusedId) clearFocus();
          });

        activeInstance = fg;
        setTimeout(function () {
          if (activeInstance === fg) fg.zoomToFit(0, 48);
        }, 60);
        if (statusEl) {
          statusEl.textContent = reduced
            ? "平面关系图 · 已减少动效"
            : "平面关系图已就绪。点击项目查看关联。";
        }
        if (hintEl) {
          hintEl.textContent = reduced
            ? "点击节点高亮邻居与关系 · 再次点击跳转 · 已按减少动态关闭光点"
            : "拖动平移 · 滚轮缩放 · 点击节点点亮邻居与关系";
        }
      })
      .catch(function () {
        if (version === renderVersion) renderStaticSvg();
      });
  }

  function renderStaticSvg(focusedNodeId) {
    if (!graphData) return;
    destroyActive();
    activeMode = "static";
    syncModeButtons();
    var focusId = activeFocusId();
    var neighbors = neighborSet(focusId);

    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    var compact = !desktopMQ.matches;
    var halfWidth = compact ? 186 : 410;
    var viewTop = compact ? -232 : -220;
    var viewHeight = compact ? 452 : 440;
    var focusedNode;
    svg.setAttribute("viewBox", [-halfWidth, viewTop, halfWidth * 2, viewHeight].join(" "));
    svg.setAttribute("class", "network-static-svg");
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", "项目关系静止图：JJH Builds 为中心枢纽，周围五个节点为平台里的判断模块，其余按真实关系连接");

    /* Soft SVG glow filters */
    var defs = document.createElementNS(ns, "defs");
    defs.innerHTML =
      '<filter id="hub-glow" x="-60%" y="-60%" width="220%" height="220%">' +
      '<feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
      '</filter>' +
      '<filter id="edge-glow" x="-30%" y="-30%" width="160%" height="160%">' +
      '<feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
      '</filter>';
    svg.appendChild(defs);

    /* Background click clears focus */
    var bgRect = document.createElementNS(ns, "rect");
    bgRect.setAttribute("x", String(-halfWidth));
    bgRect.setAttribute("y", String(viewTop));
    bgRect.setAttribute("width", String(halfWidth * 2));
    bgRect.setAttribute("height", String(viewHeight));
    bgRect.setAttribute("fill", "transparent");
    bgRect.addEventListener("click", function () {
      if (userFocusedId) clearFocus();
    });
    svg.appendChild(bgRect);

    var COMPACT_POS = {
      "isolation-vm": [-118, -192],
      "isolation-architecture": [0, -192],
      "isolation-lifecycle": [118, -192],
      "antou-office-agent": [-144, -104],
      "algo-route-select": [-74, -102],
      "algo-429-recovery": [6, -124],
      "algo-radar-score": [76, -84],
      "dealhunter": [144, -126],
      "personal-learning-agent": [-146, 10],
      "platform-replay": [-88, -32],
      "jjh-builds": [0, 0],
      "module-examples": [86, 22],
      "newsdesk": [148, -14],
      "learning-space": [-136, 114],
      "algo-radar-activation": [-52, 102],
      "algo-evidence-priority": [36, 118],
      "star-wars-mini": [128, 112]
    };
    var COMPACT_LABELS = {
      "jjh-builds": "JJH Builds",
      "algo-route-select": "通道选路",
      "algo-429-recovery": "冷却恢复",
      "algo-radar-score": "雷达计分",
      "algo-radar-activation": "升维门槛",
      "algo-evidence-priority": "补证排序",
      "platform-replay": "工作回放",
      "module-examples": "模块示例",
      "dealhunter": "羊毛情报",
      "newsdesk": "资讯台",
      "antou-office-agent": "案头",
      "personal-learning-agent": "学习搭子",
      "learning-space": "学习空间",
      "isolation-architecture": "进程监管",
      "isolation-vm": "VM 快照",
      "isolation-lifecycle": "生命周期",
      "star-wars-mini": "星战 mini"
    };

    var positions = new Map(graphData.nodes.map(function (node) {
      if (compact && COMPACT_POS[node.id]) {
        return [node.id, COMPACT_POS[node.id]];
      }
      var [x, y] = node.pos2d || [0, 0];
      return [node.id, [x, y]];
    }));

    graphData.links.forEach(function (l) {
      var p1 = positions.get(endpointId(l.source));
      var p2 = positions.get(endpointId(l.target));
      if (!p1 || !p2) return;
      var hit = !focusId || endpointId(l.source) === focusId || endpointId(l.target) === focusId;
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", String(p1[0]));
      line.setAttribute("y1", String(p1[1]));
      line.setAttribute("x2", String(p2[0]));
      line.setAttribute("y2", String(p2[1]));
      line.setAttribute("stroke", hit ? linkColor(l, Boolean(focusId)) : COLORS.dimLink);
      line.setAttribute("stroke-width", hit ? (focusId ? "2.4" : "1.8") : "1");
      line.setAttribute("pointer-events", "none");
      if (l.type === "theme") line.setAttribute("stroke-dasharray", "5 4");
      if (hit && !compact) line.setAttribute("filter", "url(#edge-glow)");
      svg.appendChild(line);

      if (l.type === "theme" && focusId && hit && !compact) {
        var mx = (p1[0] + p2[0]) / 2;
        var my = (p1[1] + p2[1]) / 2;
        var pill = document.createElementNS(ns, "rect");
        pill.setAttribute("x", String(mx - 36));
        pill.setAttribute("y", String(my - 9));
        pill.setAttribute("width", "72");
        pill.setAttribute("height", "18");
        pill.setAttribute("rx", "4");
        pill.setAttribute("fill", "rgba(12, 19, 27, 0.88)");
        pill.setAttribute("stroke", "rgba(234, 182, 108, 0.45)");
        var t = document.createElementNS(ns, "text");
        t.setAttribute("x", String(mx));
        t.setAttribute("y", String(my + 3.5));
        t.setAttribute("text-anchor", "middle");
        t.setAttribute("font-size", "9.5");
        t.setAttribute("font-weight", "600");
        t.setAttribute("fill", "#f3c885");
        t.textContent = "主题不是依赖";
        svg.appendChild(pill);
        svg.appendChild(t);
      }
    });

    graphData.nodes.forEach(function (n) {
      var p = positions.get(n.id);
      var hit = !focusId || neighbors.has(n.id);
      var isHub = n.group === "lead";
      var lines = compact
        ? [COMPACT_LABELS[n.id] || n.shortLabel || n.label]
        : (Array.isArray(n.displayLines) && n.displayLines.length ? n.displayLines : [n.label]);
      var g = document.createElementNS(ns, "g");
      g.setAttribute("class", "net-node");
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", n.label + "（" + n.groupLabel + "）");
      g.setAttribute("aria-pressed", String(n.id === userFocusedId));
      if (n.id === focusedNodeId) focusedNode = g;
      var r = isHub ? (compact ? 15 : 17) : (n.group === "module" ? 8 : 9.5);

      if (hit && isHub) {
        var ring = document.createElementNS(ns, "circle");
        ring.setAttribute("cx", String(p[0]));
        ring.setAttribute("cy", String(p[1]));
        ring.setAttribute("r", String(r + 12));
        ring.setAttribute("fill", "rgba(255, 138, 91, 0.24)");
        ring.setAttribute("filter", "url(#hub-glow)");
        g.appendChild(ring);
      }

      var hitArea = document.createElementNS(ns, "rect");
      var hitHalfW = Math.max(r + 8, compact ? 26 : 32);
      hitArea.setAttribute("x", String(p[0] - hitHalfW));
      hitArea.setAttribute("y", String(p[1] - r - 6));
      hitArea.setAttribute("width", String(hitHalfW * 2));
      hitArea.setAttribute("height", String(r * 2 + (compact ? 28 : 34)));
      hitArea.setAttribute("rx", "8");
      hitArea.setAttribute("fill", "transparent");
      g.appendChild(hitArea);

      var circle = document.createElementNS(ns, "circle");
      circle.setAttribute("cx", String(p[0]));
      circle.setAttribute("cy", String(p[1]));
      circle.setAttribute("r", String(r));
      circle.setAttribute("fill", hit ? nodeColor(n, Boolean(focusId)) : COLORS.dimNode);
      if (hit && !compact) circle.setAttribute("filter", isHub ? "url(#hub-glow)" : "url(#edge-glow)");
      if (n.id === focusId || isHub) {
        circle.setAttribute("stroke", isHub ? "#ffd6be" : "#ffffff");
        circle.setAttribute("stroke-width", isHub ? "2" : "1.5");
      }
      g.appendChild(circle);

      var labelX = p[0];
      var labelY = p[1] + r + (compact ? 14 : 15);
      if (compact) {
        var textWidth = 0;
        for (var ci = 0; ci < lines[0].length; ci++) {
          textWidth += lines[0].charCodeAt(ci) < 128 ? (isHub ? 6.6 : 5.8) : (isHub ? 11.4 : 10.2);
        }
        var pillW = Math.max(32, textWidth + 10);
        var pill = document.createElementNS(ns, "rect");
        pill.setAttribute("x", String(labelX - pillW / 2));
        pill.setAttribute("y", String(labelY - 10.5));
        pill.setAttribute("width", String(pillW));
        pill.setAttribute("height", "15.5");
        pill.setAttribute("rx", "4");
        pill.setAttribute("fill", n.id === focusId ? "rgba(30, 44, 58, 0.94)" : (hit ? "rgba(10, 16, 24, 0.78)" : "rgba(10, 16, 24, 0.36)"));
        if (n.id === focusId) {
          pill.setAttribute("stroke", "rgba(255, 176, 138, 0.8)");
          pill.setAttribute("stroke-width", "1");
        }
        g.appendChild(pill);
      }
      var text = document.createElementNS(ns, "text");
      text.setAttribute("x", String(labelX));
      text.setAttribute("y", String(labelY));
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("font-size", isHub ? (compact ? "11.5" : "12.5") : (compact ? "10" : "10.5"));
      text.setAttribute("font-weight", (isHub || n.id === focusId) ? "700" : "500");
      text.setAttribute("fill", hit ? "#eef5fc" : "rgba(176, 194, 212, 0.34)");
      lines.forEach(function (line, idx) {
        var tspan = document.createElementNS(ns, "tspan");
        tspan.setAttribute("x", String(labelX));
        tspan.setAttribute("dy", idx === 0 ? "0" : "13.5");
        tspan.textContent = line;
        text.appendChild(tspan);
      });
      g.appendChild(text);

      function activate() {
        if (userFocusedId === n.id) { navigateToNode(n); return; }
        userFocusedId = n.id;
        updateInspector(n.id);
        renderStaticSvg(n.id);
      }
      g.addEventListener("click", activate);
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
      });
      svg.appendChild(g);
    });

    host.appendChild(svg);
    if (focusedNode) focusedNode.focus({ preventScroll: true });
    if (statusEl) statusEl.textContent = "静止关系图 · 支持键盘选择项目";
    if (hintEl) {
      var focusedObj = userFocusedId ? graphData.nodes.find(function (x) { return x.id === userFocusedId; }) : null;
      if (focusedObj) {
        var displayName = compact ? (COMPACT_LABELS[focusedObj.id] || focusedObj.shortLabel || focusedObj.label) : focusedObj.label;
        hintEl.textContent = compact
          ? "已选：" + displayName + "（再点打开）"
          : "当前选中：" + displayName + "（再点打开，可点右侧查看详情）";
      } else {
        hintEl.textContent = compact
          ? "点短标签查看完整问题与相邻关系 · 再点打开页面"
          : "选中节点查看相邻关系 · 再次选中打开页面";
      }
    }
  }

  function hydrateSemanticFocusButtons() {
    document.querySelectorAll("[data-network-focus]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-network-focus");
        if (id) {
          focusNodeById(id);
          host.scrollIntoView({ behavior: isReducedMotion() ? "auto" : "smooth", block: "nearest" });
        }
      });
    });
  }

  if (btn3d) btn3d.addEventListener("click", render3D);
  if (btn2d) btn2d.addEventListener("click", render2D);
  if (btnStatic) btnStatic.addEventListener("click", renderStaticSvg);
  if (btnReset) btnReset.addEventListener("click", clearFocus);

  function handleMotionChange() {
    if (!activeMode) return;
    syncModeButtons();
    if (isReducedMotion() && activeMode !== "static") renderStaticSvg();
  }
  document.addEventListener("jjh:motionchange", handleMotionChange);
  reducedMQ.addEventListener("change", handleMotionChange);
  desktopMQ.addEventListener("change", syncViewport);

  window.addEventListener("resize", function () {
    if (!activeInstance) return;
    if (typeof activeInstance.width === "function") activeInstance.width(host.clientWidth || 720);
    if (typeof activeInstance.height === "function") activeInstance.height(host.clientHeight || 520);
  }, { passive: true });

  function syncViewport() {
    var showGraph = Boolean(graphData);
    page.classList.toggle("has-graph", showGraph);

    if (showGraph) {
      if (!activeMode || activeMode === "static" || !desktopMQ.matches) renderStaticSvg();
      return;
    }
    if (!graphLoad) {
      graphLoad = fetch("../data/project-network.json")
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          return response.json();
        })
        .then(function (data) {
          graphData = data;
          updateInspector("jjh-builds");
          hydrateSemanticFocusButtons();
          syncViewport();
        })
        .finally(function () { graphLoad = null; })
        .catch(function () {
          stage.hidden = true;
        });
    }
  }

  syncViewport();
})();
