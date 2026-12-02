(function () {
  "use strict";
  var host = document.getElementById("network-canvas-host");
  if (!host) return;

  var statusEl = document.getElementById("network-status");
  var hintEl = document.getElementById("network-stage-hint");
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
  var activeInstance = null;
  var activeMode = "static";
  var selectedNodeId = "jjh-builds";
  var userFocusedId = null;
  var hoveredNodeId = null;

  var reducedMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktopMQ = window.matchMedia("(min-width: 860px)");

  function isReducedMotion() {
    return reducedMQ.matches || document.documentElement.dataset.motion === "paused";
  }

  function hasWebGL() {
    try {
      var canvas = document.createElement("canvas");
      return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch (e) {
      return false;
    }
  }

  var webglSupported = hasWebGL();

  function canUse3D() {
    return desktopMQ.matches && webglSupported && !isReducedMotion();
  }

  function resolveHref(href) {
    if (!href) return "../index.html";
    if (/^https?:\/\//i.test(href)) return href;
    return "../" + href.replace(/^\/+/, "");
  }

  function palette() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var cs = getComputedStyle(document.documentElement);
    var accent = (cs.getPropertyValue("--accent") || "").trim() || (dark ? "#e07a5f" : "#b63a24");
    var bgElev = (cs.getPropertyValue("--bg-elevated") || "").trim() || (dark ? "#161a20" : "#faf7f2");
    var text = (cs.getPropertyValue("--text") || "").trim() || (dark ? "#e2e6ed" : "#18181b");
    var muted = (cs.getPropertyValue("--text-muted") || "").trim() || (dark ? "#959eab" : "#5b6472");
    return dark
      ? {
          bg: bgElev,
          text: text,
          muted: muted,
          lead: accent,
          module: "#e09f7d",
          entry: "#5bb894",
          project: "#6ca6cd",
          standalone: "#959eab",
          comp: "rgba(224, 145, 114, 0.78)",
          product: "rgba(91, 184, 148, 0.85)",
          theme: "rgba(108, 166, 205, 0.72)",
          dim: "rgba(139, 147, 161, 0.2)"
        }
      : {
          bg: bgElev,
          text: text,
          muted: muted,
          lead: accent,
          module: "#d16648",
          entry: "#0f766e",
          project: "#2563eb",
          standalone: "#64748b",
          comp: "rgba(182, 58, 36, 0.65)",
          product: "rgba(15, 118, 110, 0.78)",
          theme: "rgba(37, 99, 235, 0.58)",
          dim: "rgba(100, 116, 139, 0.22)"
        };
  }

  function nodeColor(node, colors) {
    if (node.group === "lead") return colors.lead;
    if (node.group === "module") return colors.module;
    if (node.group === "platform-entry" || node.group === "entry") return colors.entry;
    if (node.group === "standalone") return colors.standalone;
    return colors.project;
  }

  function linkColor(link, colors) {
    if (link.type === "same-product") return colors.product;
    if (link.type === "theme") return colors.theme;
    return colors.comp;
  }

  function endpointId(val) {
    return typeof val === "object" && val !== null ? val.id : val;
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

  function cloneGraphData() {
    return {
      nodes: graphData.nodes.map(function (n) { return Object.assign({}, n); }),
      links: graphData.links.map(function (l) { return Object.assign({}, l); })
    };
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
      inspFocusInfo.textContent = "当前聚焦：" + node.label + "（再次点击画布上的该节点或点击下方按钮可直接跳转）";
    }
  }

  function destroyActive() {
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
    var allow3d = canUse3D();
    if (btn3d) {
      btn3d.disabled = !allow3d;
      btn3d.setAttribute("aria-pressed", String(activeMode === "3d"));
      if (!allow3d) {
        btn3d.title = !webglSupported ? "当前浏览器不支持 WebGL" : isReducedMotion() ? "已开启减少动态效果，自动使用平面图" : "窄屏默认使用平面关系图";
      } else {
        btn3d.title = "切换到可旋转的 3D 项目关系图";
      }
    }
    if (btn2d) btn2d.setAttribute("aria-pressed", String(activeMode === "2d"));
    if (btnStatic) btnStatic.setAttribute("aria-pressed", String(activeMode === "static"));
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
      var x = node.x || 0, y = node.y || 0, z = node.z || 0;
      var dist = 140;
      var hypot = Math.hypot(x, y, z) || 1;
      var ratio = 1 + dist / hypot;
      activeInstance.cameraPosition(
        { x: x * ratio, y: y * ratio + 25, z: z * ratio },
        { x: x, y: y, z: z },
        650
      );
      refreshHighlight();
    } else if (activeMode === "2d" && typeof activeInstance.centerAt === "function") {
      activeInstance.centerAt(node.x || 0, node.y || 0, isReducedMotion() ? 0 : 220);
      activeInstance.zoom(2.1, isReducedMotion() ? 0 : 220);
      refreshHighlight();
    }
  }

  function refreshHighlight() {
    if (!activeInstance) return;
    var colors = palette();
    var focusId = hoveredNodeId || userFocusedId;
    var neighbors = neighborSet(focusId);
    if (typeof activeInstance.nodeColor === "function") {
      activeInstance.nodeColor(function (n) {
        return !focusId || neighbors.has(n.id) ? nodeColor(n, colors) : colors.dim;
      });
    }
    if (typeof activeInstance.linkColor === "function") {
      activeInstance.linkColor(function (l) {
        var hit = !focusId || endpointId(l.source) === focusId || endpointId(l.target) === focusId;
        return hit ? linkColor(l, colors) : colors.dim;
      });
    }
    if (typeof activeInstance.linkWidth === "function") {
      activeInstance.linkWidth(function (l) {
        var hit = focusId && (endpointId(l.source) === focusId || endpointId(l.target) === focusId);
        return hit ? (activeMode === "3d" ? 2.6 : 2.6) : (activeMode === "3d" ? 1.5 : 1.5);
      });
    }
  }

  function navigateToNode(node) {
    var url = resolveHref(node.href);
    if (node.external) window.open(url, "_blank", "noopener,noreferrer");
    else window.location.href = url;
  }

  function render3D() {
    if (!canUse3D()) {
      render2D();
      return;
    }
    destroyActive();
    activeMode = "3d";
    syncModeButtons();
    if (statusEl) statusEl.textContent = "正在按需加载 3D 关系图（3d-force-graph@1.80.3）…";

    loadVendorScript("../assets/vendor/3d-force-graph-1.80.3.min.js", "ForceGraph3D")
      .then(function (ForceGraph3D) {
        if (activeMode !== "3d") return;
        var colors = palette();
        var data = cloneGraphData();
        var w = host.clientWidth || 720;
        var h = host.clientHeight || 520;
        var fg = ForceGraph3D({ controlType: "orbit" })(host)
          .width(w)
          .height(h)
          .backgroundColor(colors.bg)
          .graphData(data)
          .nodeId("id")
          .nodeVal("val")
          .nodeRelSize(5.4)
          .nodeLabel(function (n) { return n.label + " · " + n.groupLabel; })
          .nodeColor(function (n) { return nodeColor(n, colors); })
          .linkColor(function (l) { return linkColor(l, colors); })
          .linkWidth(1.5)
          .linkOpacity(0.82)
          .linkLabel(function (l) { return l.label + "：" + l.detail; })
          .cooldownTicks(90)
          .onEngineStop(function () {
            if (!userFocusedId && typeof fg.zoomToFit === "function") fg.zoomToFit(320, 52);
          })
          .onNodeHover(function (node) {
            hoveredNodeId = node ? node.id : null;
            host.style.cursor = node ? "pointer" : "grab";
            refreshHighlight();
          })
          .onNodeClick(function (node) {
            if (!node) return;
            if (userFocusedId === node.id) {
              navigateToNode(node);
              return;
            }
            focusNodeById(node.id);
          });
        fg.cameraPosition({ x: 0, y: 20, z: 185 });
        activeInstance = fg;
        if (statusEl) statusEl.textContent = "当前模式：3D 项目关系图（可拖动旋转，点节点聚焦，再点一次或用右侧按钮跳转）";
        if (hintEl) hintEl.textContent = "拖动旋转 · 滚轮缩放 · 点节点聚焦并亮邻居 · 再次点击跳转";
        refreshHighlight();
      })
      .catch(function () {
        render2D();
      });
  }

  function render2D() {
    destroyActive();
    activeMode = "2d";
    syncModeButtons();
    if (statusEl) statusEl.textContent = "正在加载 2D 平面关系图（force-graph@1.52.1）…";

    loadVendorScript("../assets/vendor/force-graph-1.52.1.min.js", "ForceGraph")
      .then(function (ForceGraph) {
        if (activeMode !== "2d") return;
        var colors = palette();
        var data = cloneGraphData();
        var w = host.clientWidth || 720;
        var h = host.clientHeight || 420;
        var fg = ForceGraph()(host)
          .width(w)
          .height(h)
          .backgroundColor(colors.bg)
          .graphData(data)
          .nodeId("id")
          .nodeRelSize(5)
          .nodeLabel(function (n) { return n.label + " · " + n.groupLabel; })
          .nodeCanvasObject(function (node, ctx, globalScale) {
            var focusId = hoveredNodeId || userFocusedId;
            var neighbors = neighborSet(focusId);
            var hit = !focusId || neighbors.has(node.id);
            var r = Math.sqrt(node.val || 8) * 2.5;
            ctx.beginPath();
            ctx.arc(node.x, node.y, r, 0, 2 * Math.PI, false);
            ctx.fillStyle = hit ? nodeColor(node, colors) : colors.dim;
            ctx.fill();
            if (node.id === selectedNodeId) {
              ctx.lineWidth = 2 / globalScale;
              ctx.strokeStyle = colors.text;
              ctx.stroke();
            }
            var fontSize = Math.max(10, 12 / globalScale);
            ctx.font = (node.group === "lead" ? "700 " : "500 ") + fontSize + "px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillStyle = hit ? colors.text : colors.muted;
            ctx.fillText(node.shortLabel || node.label, node.x, node.y + r + 3);
          })
          .linkColor(function (l) { return linkColor(l, colors); })
          .linkLineDash(function (l) { return l.type === "theme" ? [4, 4] : null; })
          .linkDirectionalParticles(0)
          .enableNodeDrag(false)
          .cooldownTicks(65)
          .cooldownTime(700)
          .onEngineStop(function () {
            fg.zoomToFit(0, 36);
          })
          .onNodeHover(function (node) {
            hoveredNodeId = node ? node.id : null;
            host.style.cursor = node ? "pointer" : "default";
            refreshHighlight();
          })
          .onNodeClick(function (node) {
            if (!node) return;
            if (userFocusedId === node.id) {
              navigateToNode(node);
              return;
            }
            focusNodeById(node.id);
          });
        activeInstance = fg;
        if (statusEl) {
          statusEl.textContent = isReducedMotion()
            ? "当前模式：2D 静止关系图（已关闭持续仿真与链上粒子，尊重减少动态设置）"
            : "当前模式：2D 平面关系图（未加载 3D 脚本，已关闭持续仿真与链上粒子）";
        }
        if (hintEl) hintEl.textContent = "点击节点聚焦并高亮邻居 · 再次点击或使用右侧面板跳转";
        refreshHighlight();
      })
      .catch(function () {
        renderStaticSvg();
      });
  }

  function renderStaticSvg() {
    destroyActive();
    activeMode = "static";
    syncModeButtons();
    var colors = palette();
    var coords = {
      "jjh-builds": [275, 225],
      "algo-route-select": [140, 105],
      "algo-429-recovery": [265, 82],
      "algo-radar-score": [395, 110],
      "algo-radar-activation": [140, 345],
      "algo-evidence-priority": [275, 372],
      "platform-replay": [108, 225],
      "module-examples": [415, 330],
      "dealhunter": [590, 115],
      "newsdesk": [715, 165],
      "antou-office-agent": [585, 265],
      "personal-learning-agent": [680, 340],
      "learning-space": [770, 265],
      "star-wars-mini": [545, 390]
    };
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 860 450");
    svg.setAttribute("class", "network-static-svg");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "项目关系静态图：JJH Builds 周围为五个判断模块、公开回放与独立模块示例，其余项目按真实关系连接");

    var neighbors = neighborSet(selectedNodeId);
    graphData.links.forEach(function (l) {
      var p1 = coords[endpointId(l.source)] || [100, 100];
      var p2 = coords[endpointId(l.target)] || [200, 200];
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", p1[0]);
      line.setAttribute("y1", p1[1]);
      line.setAttribute("x2", p2[0]);
      line.setAttribute("y2", p2[1]);
      var hit = !selectedNodeId || endpointId(l.source) === selectedNodeId || endpointId(l.target) === selectedNodeId;
      line.setAttribute("stroke", hit ? linkColor(l, colors) : colors.dim);
      line.setAttribute("stroke-width", hit ? "2.2" : "1.2");
      if (l.type === "theme") line.setAttribute("stroke-dasharray", "5 4");
      svg.appendChild(line);
    });

    graphData.nodes.forEach(function (n) {
      var p = coords[n.id] || [400, 220];
      var hit = !selectedNodeId || neighbors.has(n.id);
      var g = document.createElementNS(ns, "g");
      g.setAttribute("class", "net-node");
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", n.label + "（" + n.groupLabel + "）");
      var r = n.group === "lead" ? 20 : n.group === "module" ? 10 : 12;
      var circle = document.createElementNS(ns, "circle");
      circle.setAttribute("cx", p[0]);
      circle.setAttribute("cy", p[1]);
      circle.setAttribute("r", r);
      circle.setAttribute("fill", hit ? nodeColor(n, colors) : colors.dim);
      if (n.id === selectedNodeId) {
        circle.setAttribute("stroke", colors.text);
        circle.setAttribute("stroke-width", "2.5");
      }
      var text = document.createElementNS(ns, "text");
      text.setAttribute("x", p[0]);
      text.setAttribute("y", p[1] + r + 15);
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("font-size", n.group === "lead" ? "13" : "11");
      text.setAttribute("font-weight", n.group === "lead" ? "700" : "500");
      text.setAttribute("fill", hit ? colors.text : colors.muted);
      text.textContent = n.shortLabel || n.label;
      g.appendChild(circle);
      g.appendChild(text);
      function select() {
        if (selectedNodeId === n.id) { navigateToNode(n); return; }
        updateInspector(n.id);
        renderStaticSvg();
      }
      g.addEventListener("click", select);
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); }
      });
      svg.appendChild(g);
    });
    host.appendChild(svg);
    if (statusEl) statusEl.textContent = "当前模式：静止关系图（零动画、零 WebGL，键盘可逐个聚焦）";
    if (hintEl) hintEl.textContent = "点击或按回车聚焦节点 · 下方列表包含全部节点与边";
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

  function startDefaultMode() {
    if (canUse3D()) render3D();
    else render2D();
  }

  if (btn3d) btn3d.addEventListener("click", function () { if (canUse3D()) render3D(); });
  if (btn2d) btn2d.addEventListener("click", render2D);
  if (btnStatic) btnStatic.addEventListener("click", renderStaticSvg);
  if (btnReset) {
    btnReset.addEventListener("click", function () {
      hoveredNodeId = null;
      userFocusedId = null;
      updateInspector("jjh-builds");
      if (activeMode === "3d" && activeInstance) {
        if (typeof activeInstance.zoomToFit === "function") activeInstance.zoomToFit(360, 52);
        else activeInstance.cameraPosition({ x: 0, y: 20, z: 185 }, { x: 0, y: 0, z: 0 }, 420);
        refreshHighlight();
      } else if (activeMode === "2d" && activeInstance) {
        activeInstance.zoomToFit(isReducedMotion() ? 0 : 200, 36);
        refreshHighlight();
      } else {
        renderStaticSvg();
      }
    });
  }

  document.addEventListener("jjh:motionchange", function () {
    syncModeButtons();
    if (isReducedMotion() && activeMode === "3d") render2D();
  });
  reducedMQ.addEventListener("change", function () {
    syncModeButtons();
    if (isReducedMotion() && activeMode === "3d") render2D();
  });
  desktopMQ.addEventListener("change", function () {
    syncModeButtons();
    if (!desktopMQ.matches && activeMode === "3d") render2D();
  });

  var themeObserver = new MutationObserver(function () {
    if (!graphData) return;
    var colors = palette();
    if (activeMode === "3d" && activeInstance) {
      activeInstance.backgroundColor(colors.bg);
      refreshHighlight();
    } else if (activeMode === "2d" && activeInstance) {
      activeInstance.backgroundColor(colors.bg);
      refreshHighlight();
    } else if (activeMode === "static") {
      renderStaticSvg();
    }
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  window.addEventListener("resize", function () {
    if (!activeInstance) return;
    if (typeof activeInstance.width === "function") activeInstance.width(host.clientWidth || 720);
    if (typeof activeInstance.height === "function") activeInstance.height(host.clientHeight || 420);
  }, { passive: true });

  fetch("../data/project-network.json")
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      graphData = data;
      updateInspector("jjh-builds");
      hydrateSemanticFocusButtons();
      syncModeButtons();
      startDefaultMode();
    })
    .catch(function () {
      if (statusEl) statusEl.textContent = "图数据读取失败，请直接阅读下方的文字关系列表。";
    });
})();
