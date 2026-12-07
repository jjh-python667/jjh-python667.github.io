(function () {
  "use strict";
  var svgHost = document.getElementById("tree-svg-host");
  if (!svgHost) return;

  var statusEl = document.getElementById("tree-status");
  var guideSubEl = document.getElementById("tree-guide-sub");
  var hintEl = document.getElementById("tree-stage-hint");
  var btnPlatform = document.getElementById("tree-tab-platform");
  var btnPortfolio = document.getElementById("tree-tab-portfolio");
  var btnToggleAll = document.getElementById("tree-toggle-all");
  var btnReplay = document.getElementById("tree-replay");

  var inspPath = document.getElementById("tree-insp-path");
  var inspBadge = document.getElementById("tree-insp-badge");
  var inspTitle = document.getElementById("tree-insp-title");
  var inspTerm = document.getElementById("tree-insp-term");
  var inspSummary = document.getElementById("tree-insp-summary");
  var inspChildrenWrap = document.getElementById("tree-insp-children-wrap");
  var inspChildrenList = document.getElementById("tree-insp-children");
  var inspOpen = document.getElementById("tree-insp-open");

  var reducedMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var gsap = window.gsap;
  var NS = "http://www.w3.org/2000/svg";

  function isReduced() {
    return reducedMQ.matches || document.documentElement.dataset.motion === "paused";
  }

  function resolveHref(href) {
    if (!href) return "../index.html";
    if (/^https?:\/\//i.test(href)) return href;
    return "../" + href.replace(/^\/+/, "");
  }

  var treeData = null;
  var activeTreeKey = "platform";
  var expandedSet = new Set(["jjh-builds-root", "model-routing", "portfolio-root", "grp-flagship", "grp-online", "grp-local", "grp-practice"]);
  var selectedId = "jjh-builds-root";
  var hoveredId = null;

  var nodeMap = {};
  var parentMap = {};
  var edgeEls = {};
  var nodeEls = {};
  var pathDotRaf = 0;
  var pulseLayer = null;
  var pulseDots = [];
  var grownOnce = false;

  function indexTree(root) {
    nodeMap = {};
    parentMap = {};
    function walk(node, parentId) {
      nodeMap[node.id] = node;
      if (parentId) parentMap[node.id] = parentId;
      if (Array.isArray(node.children)) {
        node.children.forEach(function (c) { walk(c, node.id); });
      }
    }
    walk(root, null);
  }

  function ancestorIds(id) {
    var chain = [];
    var cur = id;
    while (cur && nodeMap[cur]) {
      chain.unshift(cur);
      cur = parentMap[cur];
    }
    return chain;
  }

  function activeFocusId() {
    return hoveredId || selectedId;
  }

  function stopPulseLoop() {
    if (pathDotRaf) {
      cancelAnimationFrame(pathDotRaf);
      pathDotRaf = 0;
    }
    if (pulseLayer) pulseLayer.innerHTML = "";
    pulseDots = [];
  }

  function startPulseAlongLitPath(chain) {
    stopPulseLoop();
    if (isReduced() || !pulseLayer || chain.length < 2) return;

    var segments = [];
    for (var i = 0; i < chain.length - 1; i++) {
      var key = chain[i] + "->" + chain[i + 1];
      var pathEl = edgeEls[key];
      if (pathEl && typeof pathEl.getTotalLength === "function") {
        segments.push({ el: pathEl, len: pathEl.getTotalLength() });
      }
    }
    if (!segments.length) return;

    /* At most 2 slow luminous light dots gliding strictly along the active lit root-to-node path */
    var dotCount = segments.length >= 2 ? 2 : 1;
    for (var d = 0; d < dotCount; d++) {
      var c = document.createElementNS(NS, "circle");
      c.setAttribute("class", "tree-pulse-dot");
      c.setAttribute("r", "3.4");
      c.setAttribute("fill", d === 0 ? "#fff3df" : "#b8f0ff");
      pulseLayer.appendChild(c);
      pulseDots.push({ el: c, phase: d * 0.5 });
    }

    var totalLen = segments.reduce(function (acc, s) { return acc + s.len; }, 0) || 1;
    var startT = performance.now();
    var speedPxPerSec = 95; /* calm, deliberate architectural pulse */

    function tick(now) {
      if (isReduced() || !pulseDots.length || document.hidden) { stopPulseLoop(); return; }
      var elapsed = (now - startT) * 0.001;
      var baseT = (elapsed * speedPxPerSec) / totalLen;
      for (var j = 0; j < pulseDots.length; j++) {
        var prog = (baseT + pulseDots[j].phase) % 1;
        var dist = prog * totalLen;
        var rem = dist;
        var pt = null;
        for (var k = 0; k < segments.length; k++) {
          if (rem <= segments[k].len || k === segments.length - 1) {
            pt = segments[k].el.getPointAtLength(Math.min(segments[k].len, Math.max(0, rem)));
            break;
          }
          rem -= segments[k].len;
        }
        if (pt) {
          pulseDots[j].el.setAttribute("cx", pt.x.toFixed(1));
          pulseDots[j].el.setAttribute("cy", pt.y.toFixed(1));
        }
      }
      pathDotRaf = requestAnimationFrame(tick);
    }
    pathDotRaf = requestAnimationFrame(tick);
  }

  function updateInspector(id) {
    var node = nodeMap[id];
    if (!node) return;
    var chain = ancestorIds(id);
    if (inspPath) {
      inspPath.textContent = chain.map(function (cid) { return nodeMap[cid].label; }).join(" › ");
    }
    if (inspBadge) inspBadge.textContent = node.badge || "节点";
    if (inspTitle) inspTitle.textContent = node.label;
    if (inspTerm) inspTerm.textContent = node.term || node.summary;
    if (inspSummary) {
      inspSummary.textContent = node.sourceRef
        ? node.summary + "（固定源码锚点：" + node.sourceRef + "）"
        : node.summary;
    }
    if (inspOpen) {
      inspOpen.href = resolveHref(node.href);
      inspOpen.textContent = node.cta || "前往对应页面 →";
      if (node.external) {
        inspOpen.target = "_blank";
        inspOpen.rel = "noopener noreferrer";
      } else {
        inspOpen.removeAttribute("target");
        inspOpen.removeAttribute("rel");
      }
    }
    if (inspChildrenWrap && inspChildrenList) {
      var kids = Array.isArray(node.children) ? node.children : [];
      inspChildrenWrap.hidden = kids.length === 0;
      inspChildrenList.innerHTML = "";
      kids.forEach(function (child) {
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tree-insp-child-btn";
        btn.textContent = child.label;
        btn.addEventListener("click", function () {
          if (!expandedSet.has(node.id)) {
            expandedSet.add(node.id);
            renderTree(false);
          }
          selectNode(child.id);
        });
        li.appendChild(btn);
        inspChildrenList.appendChild(li);
      });
    }
  }

  function applyHighlight() {
    var focusId = activeFocusId();
    var chain = ancestorIds(focusId);
    var chainSet = new Set(chain);
    var litEdgeKeys = new Set();
    for (var i = 0; i < chain.length - 1; i++) {
      litEdgeKeys.add(chain[i] + "->" + chain[i + 1]);
    }
    var hasFocus = Boolean(focusId && focusId !== treeData.trees[activeTreeKey].root.id);

    Object.keys(nodeEls).forEach(function (nid) {
      var g = nodeEls[nid];
      var inPath = chainSet.has(nid);
      var isCur = nid === focusId;
      g.classList.toggle("is-current", isCur);
      g.classList.toggle("is-ancestor", hasFocus && inPath && !isCur);
      g.classList.toggle("is-dim", hasFocus && !inPath);
    });

    Object.keys(edgeEls).forEach(function (ek) {
      var p = edgeEls[ek];
      var lit = litEdgeKeys.has(ek);
      p.classList.toggle("is-lit", lit);
      p.classList.toggle("is-dim", hasFocus && !lit);
    });

    if (hasFocus) startPulseAlongLitPath(chain);
    else stopPulseLoop();
  }

  function selectNode(id, toggleExpand) {
    var node = nodeMap[id];
    if (!node) return;
    var hasKids = Array.isArray(node.children) && node.children.length > 0;
    if (toggleExpand && hasKids && id !== treeData.trees[activeTreeKey].root.id) {
      if (expandedSet.has(id)) expandedSet.delete(id);
      else expandedSet.add(id);
      selectedId = id;
      syncToggleAllLabel();
      renderTree(false);
      updateInspector(id);
      applyHighlight();
      return;
    }
    selectedId = id;
    updateInspector(id);
    applyHighlight();
  }

  /* Deterministic non-overlapping architectural top-down layout */
  function computeLayout(root) {
    var nodes = [];
    var edges = [];
    var W = 1040;
    var H = 626;
    var isPlatform = activeTreeKey === "platform";

    var rootLines = Array.isArray(root.lines) ? root.lines : [root.label];
    var rootW = isPlatform ? 226 : 254;
    var rootH = rootLines.length > 1 ? 74 : 62;
    var rootPos = { node: root, x: W / 2, y: 98, w: rootW, h: rootH, depth: 0 };
    nodes.push(rootPos);

    var l1 = Array.isArray(root.children) ? root.children : [];
    var l1Expanded = expandedSet.has(root.id);
    if (l1Expanded && l1.length) {
      var marginX = isPlatform ? 74 : 132;
      var spanX = W - marginX * 2;
      var l1Y = isPlatform ? 246 : 242;
      var l1W = isPlatform ? 124 : 182;
      var l1H = isPlatform ? 64 : 60;

      /* Collect L2 items cleanly across the lower gallery band */
      var l2Items = [];
      l1.forEach(function (c, idx) {
        var cx = l1.length === 1 ? W / 2 : marginX + (spanX * idx) / (l1.length - 1);
        /* Give the central branch node (模型通道选路) slightly extra width for its label */
        var cw = (isPlatform && c.id === "model-routing") ? 148 : l1W;
        var pos = { node: c, x: cx, y: l1Y, w: cw, h: l1H, depth: 1 };
        nodes.push(pos);
        edges.push({ from: rootPos, to: pos, isRootEdge: true, isAlgoEdge: false });

        if (Array.isArray(c.children) && c.children.length && expandedSet.has(c.id)) {
          c.children.forEach(function (gc) {
            l2Items.push({ parent: pos, node: gc });
          });
        }
      });

      if (l2Items.length) {
        var l2Count = l2Items.length;
        var l2Margin = l2Count <= 5 ? 96 : 62;
        var l2Span = W - l2Margin * 2;
        var l2W = l2Count <= 5 ? 176 : Math.max(82, Math.floor(l2Span / l2Count) - 8);
        var l2H = l2Count <= 5 ? 74 : 66;
        /* In portfolio tree with >6 leaf items, stagger alternating rows cleanly so ZERO labels collide! */
        var stagger = l2Count > 6;
        l2Items.forEach(function (entry, j) {
          var gx = l2Count === 1 ? W / 2 : l2Margin + (l2Span * j) / (l2Count - 1);
          var gy = stagger ? (j % 2 === 0 ? 416 : 514) : 454;
          var gPos = { node: entry.node, x: gx, y: gy, w: stagger ? Math.min(132, l2W + 34) : l2W, h: l2H, depth: 2 };
          nodes.push(gPos);
          edges.push({ from: entry.parent, to: gPos, isRootEdge: false, isAlgoEdge: true });
        });
      }
    }
    return { width: W, height: H, nodes: nodes, edges: edges };
  }

  function renderTree(playGrowth) {
    if (!treeData) return;
    var tree = treeData.trees[activeTreeKey];
    if (!tree) return;
    stopPulseLoop();
    indexTree(tree.root);
    if (!nodeMap[selectedId]) selectedId = tree.root.id;

    var layout = computeLayout(tree.root);
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "tree-svg");
    svg.setAttribute("viewBox", "0 0 " + layout.width + " " + layout.height);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", tree.name + "：" + tree.subtitle);

    var defs = document.createElementNS(NS, "defs");
    defs.innerHTML =
      '<filter id="tree-hub-glow" x="-40%" y="-40%" width="180%" height="180%">' +
      '<feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
      '</filter>' +
      '<filter id="tree-node-glow" x="-35%" y="-35%" width="170%" height="170%">' +
      '<feGaussianBlur stdDeviation="4.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
      '</filter>' +
      '<filter id="tree-edge-glow" x="-25%" y="-25%" width="150%" height="150%">' +
      '<feGaussianBlur stdDeviation="2.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
      '</filter>';
    svg.appendChild(defs);

    /* Background click resets focus to root */
    var bg = document.createElementNS(NS, "rect");
    bg.setAttribute("x", "0"); bg.setAttribute("y", "0");
    bg.setAttribute("width", String(layout.width));
    bg.setAttribute("height", String(layout.height));
    bg.setAttribute("fill", "transparent");
    bg.addEventListener("click", function () {
      hoveredId = null;
      selectNode(tree.root.id, false);
    });
    svg.appendChild(bg);

    var edgeGroup = document.createElementNS(NS, "g");
    var pulseGroup = document.createElementNS(NS, "g");
    var nodeGroup = document.createElementNS(NS, "g");
    svg.appendChild(edgeGroup);
    svg.appendChild(pulseGroup);
    svg.appendChild(nodeGroup);
    pulseLayer = pulseGroup;

    edgeEls = {};
    nodeEls = {};

    /* Draw smooth cubic Bezier hierarchy branches from parent bottom to child top */
    layout.edges.forEach(function (e) {
      var x1 = e.from.x;
      var y1 = e.from.y + e.from.h / 2;
      var x2 = e.to.x;
      var y2 = e.to.y - e.to.h / 2;
      var midY = y1 + (y2 - y1) * 0.52;
      var d = "M " + x1.toFixed(1) + " " + y1.toFixed(1) +
        " C " + x1.toFixed(1) + " " + midY.toFixed(1) +
        ", " + x2.toFixed(1) + " " + midY.toFixed(1) +
        ", " + x2.toFixed(1) + " " + y2.toFixed(1);
      var path = document.createElementNS(NS, "path");
      path.setAttribute("d", d);
      path.setAttribute("class", "tree-edge" + (e.isRootEdge ? " is-root-edge" : "") + (e.isAlgoEdge ? " is-algo-edge" : ""));
      path.setAttribute("data-depth", String(e.to.depth));
      edgeGroup.appendChild(path);
      edgeEls[e.from.node.id + "->" + e.to.node.id] = path;
    });

    /* Draw architectural hierarchy nodes */
    layout.nodes.forEach(function (item) {
      var n = item.node;
      var hasKids = Array.isArray(n.children) && n.children.length > 0;
      var isExpanded = expandedSet.has(n.id);

      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "tree-node kind-" + (n.kind || "subsystem"));
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("data-depth", String(item.depth));
      g.setAttribute("aria-label", n.label + "（" + (n.badge || "节点") + "）");
      g.setAttribute("transform", "translate(" + item.x.toFixed(1) + "," + item.y.toFixed(1) + ")");

      var rect = document.createElementNS(NS, "rect");
      rect.setAttribute("class", "tree-node-card");
      rect.setAttribute("x", String((-item.w / 2).toFixed(1)));
      rect.setAttribute("y", String((-item.h / 2).toFixed(1)));
      rect.setAttribute("width", String(item.w));
      rect.setAttribute("height", String(item.h));
      rect.setAttribute("rx", item.depth === 0 ? "14" : "10");
      g.appendChild(rect);

      /* Top micro-badge */
      var badge = document.createElementNS(NS, "text");
      badge.setAttribute("class", "tree-node-badge");
      badge.setAttribute("x", "0");
      badge.setAttribute("y", String(-item.h / 2 + 17));
      badge.setAttribute("text-anchor", "middle");
      badge.setAttribute("font-size", item.depth === 0 ? "11" : "10");
      badge.textContent = n.badge || "";
      g.appendChild(badge);

      /* Multi-line readable Chinese node title */
      var lines = Array.isArray(n.lines) && n.lines.length ? n.lines : [n.label];
      var fz = item.depth === 0 ? 15.5 : (item.depth === 1 ? 12.2 : 11.4);
      var title = document.createElementNS(NS, "text");
      title.setAttribute("class", "tree-node-title");
      title.setAttribute("x", "0");
      title.setAttribute("y", String(lines.length === 1 ? 10 : 3));
      title.setAttribute("text-anchor", "middle");
      title.setAttribute("font-size", String(fz));
      lines.forEach(function (line, li) {
        var ts = document.createElementNS(NS, "tspan");
        ts.setAttribute("x", "0");
        ts.setAttribute("dy", li === 0 ? "0" : String(Math.round(fz * 1.32)));
        ts.textContent = line;
        title.appendChild(ts);
      });
      g.appendChild(title);

      /* Expand / collapse handle on branch nodes with children (except root) */
      if (hasKids && item.depth > 0) {
        var chip = document.createElementNS(NS, "circle");
        chip.setAttribute("class", "tree-toggle-chip");
        chip.setAttribute("cx", "0");
        chip.setAttribute("cy", String(item.h / 2));
        chip.setAttribute("r", "9.5");
        g.appendChild(chip);
        var glyph = document.createElementNS(NS, "text");
        glyph.setAttribute("class", "tree-toggle-glyph");
        glyph.setAttribute("x", "0");
        glyph.setAttribute("y", String(item.h / 2 + 4));
        glyph.setAttribute("text-anchor", "middle");
        glyph.setAttribute("font-size", "12");
        glyph.textContent = isExpanded ? "−" : "+";
        g.appendChild(glyph);
      }

      g.addEventListener("mouseenter", function () {
        hoveredId = n.id;
        updateInspector(n.id);
        applyHighlight();
      });
      g.addEventListener("mouseleave", function () {
        hoveredId = null;
        updateInspector(selectedId);
        applyHighlight();
      });
      g.addEventListener("focus", function () {
        hoveredId = n.id;
        updateInspector(n.id);
        applyHighlight();
      });
      g.addEventListener("blur", function () {
        hoveredId = null;
        updateInspector(selectedId);
        applyHighlight();
      });
      g.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (hasKids && item.depth > 0) {
          selectNode(n.id, true);
        } else {
          selectNode(n.id, false);
        }
      });
      g.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          selectNode(n.id, hasKids && item.depth > 0);
        }
      });

      nodeGroup.appendChild(g);
      nodeEls[n.id] = g;
    });

    svgHost.innerHTML = "";
    svgHost.appendChild(svg);

    if (guideSubEl) guideSubEl.textContent = tree.subtitle;
    if (statusEl) {
      statusEl.textContent = isReduced()
        ? "当前为静态层级视图（已按减少动态关闭生长与光点；名称、从属与链接完整可读）"
        : "当前视图：" + tree.name + "（悬停点亮从根到节点的路径，点击节点展开/收起或查看技术说明）";
    }
    if (hintEl) {
      hintEl.textContent = isReduced()
        ? "点击或按 Tab/Enter 聚焦任意节点 · 下方为同一套完整文字层级列表"
        : "悬停点亮根到当前路径与光点 · 点击分支节点展开/收起子级 · 点空白回到根节点";
    }

    if (playGrowth && !isReduced() && gsap) {
      playRootDownGrowth(svg);
    } else {
      grownOnce = true;
      applyHighlight();
    }

    window.__jjhTreeState = {
      get activeTree() { return activeTreeKey; },
      get selectedId() { return selectedId; },
      get nodeCount() { return Object.keys(nodeEls).length; },
      get edgeCount() { return Object.keys(edgeEls).length; },
      get reduced() { return isReduced(); },
      get grownOnce() { return grownOnce; },
      select: function (id) { selectNode(id, false); },
      toggle: function (id) { selectNode(id, true); }
    };
  }

  function playRootDownGrowth(svg) {
    var rootNodes = Array.prototype.slice.call(svg.querySelectorAll('.tree-node[data-depth="0"]'));
    var l1Edges = Array.prototype.slice.call(svg.querySelectorAll('.tree-edge[data-depth="1"]'));
    var l1Nodes = Array.prototype.slice.call(svg.querySelectorAll('.tree-node[data-depth="1"]'));
    var l2Edges = Array.prototype.slice.call(svg.querySelectorAll('.tree-edge[data-depth="2"]'));
    var l2Nodes = Array.prototype.slice.call(svg.querySelectorAll('.tree-node[data-depth="2"]'));
    var allNodes = Array.prototype.slice.call(svg.querySelectorAll(".tree-node"));

    function prepEdges(list) {
      list.forEach(function (p) {
        var len = typeof p.getTotalLength === "function" ? p.getTotalLength() : 220;
        p.style.strokeDasharray = String(len);
        p.style.strokeDashoffset = String(len);
      });
    }
    prepEdges(l1Edges);
    prepEdges(l2Edges);

    gsap.set(allNodes, { opacity: 0 });
    var tl = gsap.timeline({
      onComplete: function () {
        Array.prototype.forEach.call(svg.querySelectorAll(".tree-edge"), function (p) {
          p.style.strokeDasharray = "";
          p.style.strokeDashoffset = "";
        });
        Array.prototype.forEach.call(allNodes, function (n) {
          n.style.opacity = "";
        });
        grownOnce = true;
        applyHighlight();
      }
    });

    if (rootNodes.length) tl.to(rootNodes, { opacity: 1, duration: 0.24, ease: "power2.out" });
    if (l1Edges.length) tl.to(l1Edges, { strokeDashoffset: 0, duration: 0.36, stagger: 0.032, ease: "power2.out" }, "-=0.06");
    if (l1Nodes.length) tl.to(l1Nodes, { opacity: 1, duration: 0.24, stagger: 0.03, ease: "power2.out" }, "-=0.28");
    if (l2Edges.length) tl.to(l2Edges, { strokeDashoffset: 0, duration: 0.36, stagger: 0.036, ease: "power2.out" }, "-=0.14");
    if (l2Nodes.length) tl.to(l2Nodes, { opacity: 1, duration: 0.24, stagger: 0.032, ease: "power2.out" }, "-=0.26");
  }

  function hasExpandedBranches() {
    if (!treeData || !treeData.trees[activeTreeKey]) return false;
    var root = treeData.trees[activeTreeKey].root;
    var kids = Array.isArray(root.children) ? root.children : [];
    return kids.some(function (c) {
      return Array.isArray(c.children) && c.children.length > 0 && expandedSet.has(c.id);
    });
  }

  function syncToggleAllLabel() {
    if (!btnToggleAll) return;
    btnToggleAll.textContent = hasExpandedBranches() ? "收起二级子级" : "展开全部子级";
  }

  function setTree(key) {
    if (!treeData || !treeData.trees[key]) return;
    activeTreeKey = key;
    selectedId = treeData.trees[key].root.id;
    hoveredId = null;
    if (btnPlatform) btnPlatform.setAttribute("aria-pressed", String(key === "platform"));
    if (btnPortfolio) btnPortfolio.setAttribute("aria-pressed", String(key === "portfolio"));
    syncToggleAllLabel();
    renderTree(true);
    updateInspector(selectedId);
  }

  function toggleAllBranches() {
    if (!treeData) return;
    var root = treeData.trees[activeTreeKey].root;
    var shouldExpand = !hasExpandedBranches();
    expandedSet.add(root.id);
    if (shouldExpand) {
      (root.children || []).forEach(function (c) { expandedSet.add(c.id); });
    } else {
      (root.children || []).forEach(function (c) { expandedSet.delete(c.id); });
    }
    syncToggleAllLabel();
    renderTree(false);
    updateInspector(selectedId);
    applyHighlight();
  }

  if (btnPlatform) btnPlatform.addEventListener("click", function () { setTree("platform"); });
  if (btnPortfolio) btnPortfolio.addEventListener("click", function () { setTree("portfolio"); });
  if (btnToggleAll) btnToggleAll.addEventListener("click", toggleAllBranches);
  if (btnReplay) btnReplay.addEventListener("click", function () { renderTree(true); });

  /* Semantic hierarchy list focus triggers */
  document.querySelectorAll("[data-tree-focus]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetTree = btn.getAttribute("data-tree-key") || "platform";
      var id = btn.getAttribute("data-tree-focus");
      if (targetTree !== activeTreeKey) setTree(targetTree);
      if (id && parentMap[id]) expandedSet.add(parentMap[id]);
      renderTree(false);
      if (id) selectNode(id, false);
      svgHost.scrollIntoView({ behavior: isReduced() ? "auto" : "smooth", block: "nearest" });
    });
  });

  function onMotionChange() {
    if (isReduced()) stopPulseLoop();
    if (treeData) {
      renderTree(false);
      updateInspector(selectedId);
    }
  }
  reducedMQ.addEventListener("change", onMotionChange);
  document.addEventListener("jjh:motionchange", onMotionChange);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopPulseLoop();
    else if (treeData) applyHighlight();
  });

  fetch("../data/platform-tree.json")
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      treeData = data;
      setTree("platform");
    })
    .catch(function () {
      if (statusEl) statusEl.textContent = "结构树数据加载失败，请直接阅读下方的文字层级列表。";
    });
})();
