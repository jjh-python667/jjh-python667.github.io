  export const CHAPTERS = [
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
  export function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = new URL("../vendor/three-0.149.0.min.js", import.meta.url).href;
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
    ctx.fillStyle = "#201915";
    ctx.fillRect(0, 0, w, h);
    var rg = ctx.createRadialGradient(w * 0.48, h * 0.48, 40, w * 0.5, h * 0.5, w * 0.48);
    rg.addColorStop(0, "#4d3c2e");
    rg.addColorStop(0.45, "#2e251e");
    rg.addColorStop(0.78, "#171410");
    rg.addColorStop(1, "#060608");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
    /* Fine brushed walnut / matte cloth surface grain */
    ctx.fillStyle = "rgba(255, 232, 206, 0.045)";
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

  export function createBook(THREE, replayImg, ui) {
    const {webglHost, stageShell, markInteracted, syncUI, goToChapter, enterDeepScene} = ui;
    const gsap = window.gsap;
    let activeTween;
    var w = webglHost.clientWidth || 960;
    var h = webglHost.clientHeight || 640;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08080b);
    scene.fog = new THREE.FogExp2(0x08080b, 0.038);

    var camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 60);
    var camDefaultPos = { x: 0, y: 5.55, z: 5.95 };
    var camDefaultTarget = { x: 0, y: 0.20, z: 0.14 };
    var camClosedPos = { x: 0, y: 5.7, z: 6.35 };
    var camClosedTarget = { x: -0.32, y: 0.48, z: -0.15 };
    var camState = {
      px: camClosedPos.x, py: camClosedPos.y, pz: camClosedPos.z,
      tx: camClosedTarget.x, ty: camClosedTarget.y, tz: camClosedTarget.z,
      fov: 34
    };
    camera.position.set(camState.px, camState.py, camState.pz);
    camera.lookAt(camState.tx, camState.ty, camState.tz);

    var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    webglHost.innerHTML = "";
    webglHost.appendChild(renderer.domElement);

    /* The reading light is mounted inside the brass shade */
    var hemi = new THREE.HemisphereLight(0xd2c4b0, 0x0d0b0a, 0.24);
    scene.add(hemi);

    var keySpot = new THREE.SpotLight(0xffdfb6, 2.35, 24, Math.PI * 0.24, 0.78, 1.12);
    keySpot.position.set(-1.8, 2.25, -0.85);
    keySpot.target.position.set(0.15, 0.15, 0.05);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.width = 1024;
    keySpot.shadow.mapSize.height = 1024;
    keySpot.shadow.camera.near = 0.12;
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

    const lamp = buildReadingLamp(THREE, scene, keySpot);
    let palette;
    function readPalette() {
      const style = getComputedStyle(stageShell);
      const value = name => style.getPropertyValue(name).trim();
      palette = {
        power: Number(value("--key-power")) || 0,
        haze: Number(value("--haze")) || 0,
        key: new THREE.Color(value("--scene-key")),
        rim: new THREE.Color(value("--lamp-rim")),
        paper: new THREE.Color(value("--archive-paper")),
        cloth: new THREE.Color(value("--archive-cloth")),
        dust: new THREE.Color(value("--dust")),
        surround: new THREE.Color(value("--gallery-black"))
      };
    }
    const watcher = new MutationObserver(readPalette);
    watcher.observe(stageShell, {attributes:true, attributeFilter:["data-scene"]});
    watcher.observe(document.documentElement, {attributes:true, attributeFilter:["data-theme"]});
    readPalette();
    keySpot.intensity = palette.power;
    keySpot.color.copy(palette.key);
    scene.background.copy(palette.surround);
    scene.fog.color.copy(scene.background);
    /* Pre-generate all editorial textures */
    var coverTex = createCoverTexture(THREE);
    var endpaperTex = createEndpaperTexture(THREE);
    var pageEdgeTex = createPageEdgeTexture(THREE);
    var leftTexes = {};
    var rightTexes = {};
    var winTexes = {};
    function prepareChapter(ci) {
      if (leftTexes[ci]) return;
      leftTexes[ci] = createLeftPageTexture(THREE, CHAPTERS[ci]);
      rightTexes[ci] = createRightPageTexture(THREE, CHAPTERS[ci]);
      winTexes[ci] = createWindowArtTexture(THREE, CHAPTERS[ci], replayImg);
    }

    prepareChapter(1);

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
    var leafBackMat = new THREE.MeshStandardMaterial({ map: leftTexes[1], roughness: 0.90, metalness: 0.0 });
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
      if (ui.isTransitioning || ui.inDeepScene) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      if (ui.currentChapter === 0) {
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

    let grabbed = null;
    renderer.domElement.addEventListener("pointerdown", ev => {
      if (ui.currentChapter || ui.isTransitioning) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObject(frontCoverMesh).length) grabbed = ev.clientX;
    });
    renderer.domElement.addEventListener("pointerup", ev => {
      if (grabbed !== null && Math.abs(ev.clientX - grabbed) > 20 && !ui.isTransitioning) goToChapter(1);
      grabbed = null;
    });
    renderer.domElement.addEventListener("pointercancel", () => { grabbed = null; });
    renderer.domElement.addEventListener("pointerleave", () => { hoveringCover = false; grabbed = null; });
    renderer.domElement.addEventListener("click", function (ev) {
      markInteracted();
      if (ui.isTransitioning || ui.inDeepScene) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      if (ui.currentChapter === 0) {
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
      prepareChapter(chIdx);
      leftBlockTopMat.map = leftTexes[chIdx];
      leftBlockTopMat.needsUpdate = true;
      rightBlockTopMat.map = rightTexes[chIdx];
      rightBlockTopMat.needsUpdate = true;
      artMat.map = winTexes[chIdx];
      artMat.needsUpdate = true;
    }

    function openCoverToChapter(targetIdx, onDone, instant) {
      ui.isTransitioning = true;
      syncUI();
      setSpreadChapterTextures(targetIdx);
      leftBlock.visible = false;
      leftBlock.scale.y = 0.05;
      popupPivot.visible = true;
      popupPivot.rotation.x = -Math.PI / 2;

      var fullSpineH = BLOCK_T + COVER_T * 2;
      var openSpineScale = COVER_T / fullSpineH;
      var state = { t: 0 };
      activeTween = gsap.to(state, {
        t: 1,
        duration: instant ? 0 : 0.90,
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
          ui.isTransitioning = false;
          if (onDone) onDone();
          syncUI();
        }
      });
    }

    function closeBookToCover(onDone) {
      ui.isTransitioning = true;
      syncUI();
      var fullSpineH = BLOCK_T + COVER_T * 2;
      var openSpineScale = COVER_T / fullSpineH;
      var state = { t: 0 };
      activeTween = gsap.to(state, {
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
          ui.isTransitioning = false;
          if (onDone) onDone();
          syncUI();
        }
      });
    }

    function turnSpreadPage(fromIdx, toIdx, onDone) {
      prepareChapter(toIdx);
      ui.isTransitioning = true;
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
      activeTween = gsap.to(state, {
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
          ui.isTransitioning = false;
          if (onDone) onDone();
          syncUI();
        }
      });
    }

    function pushCameraIntoWindow(onEntered) {
      ui.isTransitioning = true;
      syncUI();
      /* Dolly camera smoothly straight into the right-page 3D viewing window aperture */
      activeTween = gsap.to(camState, {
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
          ui.isTransitioning = false;
          if (onEntered) onEntered();
        }
      });
    }

    function pullCameraOutOfWindow(onExited) {
      ui.isTransitioning = true;
      syncUI();
      activeTween = gsap.to(camState, {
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
          ui.isTransitioning = false;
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

    let previousFrame = performance.now();
    function tick(now) {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (stageShell.hidden || document.hidden) return;

      var elapsed = (now - startT) * 0.001;
      var idleSec = (now - ui.lastInteractionAt) * 0.001;
      var idleWeight = (!ui.isTransitioning && !ui.inDeepScene && idleSec > 1.4) ? Math.min(1, (idleSec - 1.4) / 1.5) : 0;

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
      if (!ui.isTransitioning && !ui.inDeepScene && ui.currentChapter > 0 && popupPivot.visible) {
        var desiredRot = -0.22 + (hoveringWindow ? 0.08 : 0) + pullTiltExtra;
        popupPivot.rotation.x += (desiredRot - popupPivot.rotation.x) * 0.14;
      }

      const blend = 1 - Math.exp(-Math.min(0.15, Math.max(0, (now - previousFrame) / 1000)) * 5);
      previousFrame = now;
      keySpot.intensity += (palette.power - keySpot.intensity) * blend;
      keySpot.color.lerp(palette.key, blend);
      rimLight.color.lerp(palette.rim, blend);
      rimLight.intensity = 0.08 + keySpot.intensity * 0.09;
      hemi.intensity = 0.045 + keySpot.intensity * 0.065;
      keyFill.intensity = 0.035 + keySpot.intensity * 0.038;
      scene.background.lerp(palette.surround, blend);
      scene.fog.color.copy(scene.background);
      pageEdgeMat.color.lerp(palette.paper, blend);
      coverClothMat.color.lerp(palette.cloth, blend);
      pageEdgeMat.roughness = ui.isTransitioning ? 0.43 : 0.78;
      bookGroup.rotation.y += ((hoveringCover ? pointer.x * 0.035 : 0) - bookGroup.rotation.y) * blend;
      lamp.update(elapsed, keySpot.intensity, palette, blend);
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
      renderer.render(scene, camera);
    }
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(webglHost);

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
        sizeObserver.disconnect();
        activeTween?.kill();
        watcher.disconnect();
        const materials = new Set(), textures = new Set();
        scene.traverse(object => {
          object.geometry?.dispose();
          if (object.material) [object.material].flat().forEach(mat => materials.add(mat));
        });
        for (const mat of materials) {
          Object.values(mat).forEach(v => { if (v?.isTexture) textures.add(v); });
          mat.dispose();
        }
        [...Object.values(leftTexes), ...Object.values(rightTexes), ...Object.values(winTexes)].forEach(t => textures.add(t));
        textures.forEach(t => t.dispose());
        keySpot.shadow.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        webglHost.innerHTML = "";
      }
    };
  }


// A folded brass bar on a weighted plinth. The aperture, beam and motes
// share the spotlight's position and direction in world coordinates.
function buildReadingLamp(T, scene, light) {
  const brass = new T.MeshStandardMaterial({color:0xaf8051, metalness:0.64, roughness:0.33});
  const enamel = new T.MeshStandardMaterial({color:0x443e35, metalness:0.42, roughness:0.45});
  const glow = new T.MeshBasicMaterial();
  const point = light.position.clone();
  const axis = light.target.position.clone().sub(point).normalize();
  const up = new T.Vector3(0, 1, 0);
  function piece(shape, material, position) {
    const mesh = new T.Mesh(shape, material);
    mesh.position.copy(position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }
  const foot = new T.Vector3(-2.2, 0.09, -1.42);
  piece(new T.CylinderGeometry(.38, .45, .18, 36), enamel, foot);
  function bar(a, b, width) {
    const span = b.clone().sub(a);
    const rod = piece(new T.BoxGeometry(width, span.length(), width * .7), brass, a.clone().lerp(b,.5));
    rod.quaternion.setFromUnitVectors(up, span.normalize());
  }
  const elbow = foot.clone().add(new T.Vector3(-.05, 2.45, 0));
  bar(foot, elbow, .085);
  bar(elbow, point, .105);
  const hood = piece(new T.CylinderGeometry(.16, .34, .28, 12), brass, point.clone().addScaledVector(axis, -.16));
  hood.quaternion.setFromUnitVectors(up, axis.clone().negate());
  const aperture = piece(new T.CylinderGeometry(.28, .28, .016, 32), glow, point);
  aperture.quaternion.copy(hood.quaternion);
  aperture.castShadow = false;
  const collar = piece(new T.TorusGeometry(.333,.018,8,36),brass,point.clone().addScaledVector(axis,-.018));
  collar.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis);
  piece(new T.CylinderGeometry(.415,.425,.025,48),brass,foot.clone().add(new T.Vector3(0,.053,0)));
  const haloMap = document.createElement("canvas");
  haloMap.width = haloMap.height = 64;
  const brush = haloMap.getContext("2d");
  const glowFalloff = brush.createRadialGradient(32,32,1,32,32,32);
  glowFalloff.addColorStop(0,"rgba(255,255,255,.65)");
  glowFalloff.addColorStop(.3,"rgba(255,255,255,.16)");
  glowFalloff.addColorStop(1,"rgba(255,255,255,0)");
  brush.fillStyle=glowFalloff; brush.fillRect(0,0,64,64);
  const halo = new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(haloMap), transparent:true, depthWrite:false, blending:T.AdditiveBlending}));
  halo.position.copy(point).addScaledVector(axis,.08);
  halo.scale.setScalar(1.15);
  scene.add(halo);
  // Fade at the edges and at the table so there is no solid cone silhouette.
  const canvas = document.createElement("canvas");
  canvas.width = 2; canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0,0,0,128);
  grad.addColorStop(0,"rgba(255,255,255,.45)");
  grad.addColorStop(.55,"rgba(255,255,255,.19)");
  grad.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle = grad; ctx.fillRect(0,0,2,128);
  const mist = new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas), transparent:true, depthWrite:false, blending:T.AdditiveBlending, side:T.DoubleSide});
  const beam = piece(new T.CylinderGeometry(.22, 1.4, 3.1, 48, 1, true), mist, point.clone().addScaledVector(axis, 1.55));
  beam.quaternion.copy(hood.quaternion);
  beam.castShadow = false;
  mist.opacity = 0;
  const right = axis.clone().cross(up).normalize(), side = axis.clone().cross(right);
  const count = 88, positions = new Float32Array(count*3), colors = new Float32Array(count*3);
  const seeds = Array.from({length:count}, () => [Math.random(), Math.random(), Math.random()*Math.PI*2]);
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.BufferAttribute(positions,3));
  geom.setAttribute("color", new T.BufferAttribute(colors,3));
  const dots = new T.PointsMaterial({size:.014, vertexColors:true, transparent:true, depthWrite:false, blending:T.AdditiveBlending});
  const cloud = new T.Points(geom,dots);
  cloud.frustumCulled=false;
  scene.add(cloud);
  const pos=new T.Vector3();
  return {update(time, power, palette, blend) {
    glow.color.copy(light.color).multiplyScalar(.08 + power*.65);
    halo.material.color.copy(light.color);
    halo.material.opacity = power * .2;
    mist.color.copy(light.color);
    mist.opacity += (palette.haze - mist.opacity)*blend;
    dots.color.copy(palette.dust);
    dots.opacity = Math.min(.70, power*.2);
    for (let i=0; i<count; ++i) {
      const [height, radius, phase] = seeds[i];
      const z = .16+height*2.8;
      const r = Math.sqrt(radius)*(.19+z*.58);
      const x = Math.cos(phase)*r + .12*Math.sin(time*.27 + phase);
      const y = Math.sin(phase)*r + .08*Math.cos(time*.19 + phase);
      pos.copy(point).addScaledVector(axis,z).addScaledVector(right,x).addScaledVector(side,y);
      pos.toArray(positions,i*3);
      const brightness = Math.max(0,1-Math.hypot(x,y)/(.22+z*.53));
      colors.fill(brightness,i*3,i*3+3);
    }
    geom.attributes.position.needsUpdate=true;
    geom.attributes.color.needsUpdate=true;
  }};
}
