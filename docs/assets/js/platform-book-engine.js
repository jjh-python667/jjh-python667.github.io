  export const PORTFOLIO_CHAPTERS = [
    {
      index: 0,
      num: "00",
      title: "工匠 · 个人作品集",
      pullHint: ""
    },
    {
      index: 1,
      num: "01",
      title: "你好，我是工匠",
      kicker: "01 · ABOUT / 卷首自述",
      lead: "我是人工智能专业的大一学生，正在学习 Python 与 AI 工作流。",
      paragraphs: [
        "我关注 AI 产品的界面与执行过程：先理清一个问题怎样被拆解和核对，再借助 AI 编程助手一步步实现、检查与迭代。",
        "这一段时间投入最多精力的作品是本地 AI 工作平台 JJH Builds，同时也在做边缘资讯工具与个人学习原型。",
        "接下来会继续打磨 C、C++、算法与 NumPy。向右看这组展开的立体纸雕，或翻到下一章核对具体作品。"
      ],
      bullets: [
        ["现在在做什么", "人工智能专业大一 · 学习 Python、AI 工作流与工程实践。"],
        ["代表作品", "本地 AI 工作平台 JJH Builds，以及边缘资讯台与学习原型。"],
        ["接下来", "继续扎实学习 C、C++、算法与 NumPy。"]
      ],
      foot: "工匠 · @jjh-python667",
      windowTag: "点击立体纸雕 · 走近「工匠」粒子签名",
      pullHint: "点击立体纸雕或向右拉页 · 走入纸雕深层"
    },
    {
      index: 2,
      num: "02",
      title: "JJH Builds · 429 回放",
      kicker: "02 · SELECTED WORK / 作品证据",
      lead: "JJH Builds 是我大一搭建的本地 AI 工作平台，也是这本作品集里投入最深的一件作品。",
      paragraphs: [
        "右侧多层镂空纸雕的窗洞里，呈现的是脱敏公开仓的合成回放（trace_id = demo-route-01，非生产实况）。",
        "第 3 步通道 A 第 1 次尝试返回 HTTP 429 并进入短冷却；第 4 步同一请求沿原追踪号切至通道 B 返回 200，最终按官方用量口径写入回执。"
      ],
      bullets: [
        ["第 1 次尝试", "模型路由选中通道 A，返回 HTTP 429，触发短冷却。"],
        ["第 2 次尝试", "沿同一追踪号切至通道 B，返回 HTTP 200 并留档。"],
        ["数据口径", "录制自公开合成回放，非线上真实生产流量。"]
      ],
      foot: "合成回放 · demo-route-01 · 非生产实况",
      windowTag: "穿透纸雕窗洞 · 观看 429 合成回放",
      pullHint: "点击纸雕窗洞或向右拉页 · 完整播放 429 合成回放"
    },
    {
      index: 3,
      num: "03",
      title: "冷却恢复 · 算法走读",
      kicker: "03 · ALGORITHM NOTE / 公开算例",
      lead: "对应公开仓 route_health.py（第 106–109 行）：通道遇 429 短冷却结束后，按 30 秒恢复窗口逐步回权。",
      paragraphs: [
        "代入页面既有假设值：已过时间 15 秒、恢复窗口 30 秒、满额权重 0.15。此时恢复系数为 15 ÷ 30 = 0.5，冷却项贡献 0.075（recovering）。",
        "到第 30 秒系数达 1.0，拿满 0.15（clear）。这个时间窗用于平台内部评分，实际恢复时刻仍以供应商下一次请求回执为准。"
      ],
      bullets: [
        ["假设输入", "短冷却结束 15 秒 · 恢复窗口 30 秒 · 满额权重 0.15。"],
        ["逐步代入", "恢复系数 0.5 · 冷却项贡献 0.15 × 0.5 = 0.075。"],
        ["真实限度", "仅作内部评分参考，实际恢复看下一次请求回执。"]
      ],
      foot: "公开源码 · route_health.py#L106-L109",
      windowTag: "点击立体纸雕 · 交互式数据走一遍",
      pullHint: "点击纸雕窗洞或向右拉页 · 冷却恢复三步走读"
    },
    {
      index: 4,
      num: "04",
      title: "公开模块与作品索引",
      kicker: "04 · PUBLIC ARCHIVE / 可核对证据",
      lead: "书内保留可核对的核心切面，下方首页与独立子页保留全部公开仓库、项目网络与成长记录。",
      paragraphs: [
        "独立示例仓 platform-module-examples（MIT · 合成数据）收录动态能力雷达（Node.js 22.18+）与后端构建指纹（Python 3.11+），均可本地直接跑通测试。",
        "项目网络图谱与平台结构树仍在各自独立页面中展开，不在本书内强行嵌套。"
      ],
      bullets: [
        ["动态能力雷达", "Node.js 22.18+ · 320×320 坐标系七维升十维与单测。"],
        ["后端构建指纹", "Python 3.11+ · Git 提交与源码原始字节指纹校验。"],
        ["独立图谱页", "项目网络与平台结构树在独立页展开，正文下方见全部作品。"]
      ],
      foot: "公开证据 · platform-module-examples · 合成数据",
      windowTag: "点击立体纸雕 · 查看命令与全站入口",
      pullHint: "点击纸雕窗洞或向右拉页 · 模块命令与全站入口"
    }
  ];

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

  const SANS_FONT = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const MONO_FONT = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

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

  export function awaitFonts() {
    if (!document.fonts || !document.fonts.ready) return Promise.resolve();
    return Promise.race([
      document.fonts.ready.catch(function () {}),
      new Promise(function (res) { setTimeout(res, 1500); })
    ]);
  }

  /* ---------- Crisp 2x+ Print-Grade Procedural Textures ---------- */
  function configureTex(THREE, tex, maxAniso, isColor) {
    if (isColor !== false) tex.encoding = THREE.sRGBEncoding;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = Math.min(16, maxAniso || 8);
    tex.needsUpdate = true;
    return tex;
  }

  function fillTextInt(ctx, text, x, y) {
    ctx.fillText(text, Math.round(x), Math.round(y));
  }

  function wrapLines(ctx, text, maxW) {
    var NO_START = /^[、。，：；！？）》」』】\.,:;!\?\)\]]/;
    var tokens = text.match(/[A-Za-z0-9_.\-/+=]+|\s+|./g) || [];
    var lines = [];
    var current = "";
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (tok === "\n") {
        lines.push(current.trimEnd());
        current = "";
        continue;
      }
      var test = current + tok;
      if (ctx.measureText(test).width > maxW && current.length > 0) {
        /* Keep Chinese closing/pause punctuation attached to the end of the previous line */
        if (NO_START.test(tok) && tok.length === 1) {
          current += tok;
          continue;
        }
        lines.push(current.trimEnd());
        current = tok.trimStart();
      } else {
        current = test;
      }
    }
    if (current.trim()) lines.push(current.trimEnd());
    return lines;
  }

  function paintPaperBase(ctx, w, h, side) {
    var grad = ctx.createLinearGradient(0, 0, w, 0);
    if (side === "left") {
      grad.addColorStop(0, "#f2ede2");
      grad.addColorStop(0.82, "#f7f3ea");
      grad.addColorStop(0.93, "#dfd5c3");
      grad.addColorStop(1, "#b4a68f");
    } else {
      grad.addColorStop(0, "#b4a68f");
      grad.addColorStop(0.07, "#dfd5c3");
      grad.addColorStop(0.18, "#f7f3ea");
      grad.addColorStop(1, "#f2ede2");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    /* Fine cotton-paper tooth without muddying typography */
    ctx.fillStyle = "rgba(82, 68, 50, 0.028)";
    for (var i = 0; i < 1600; i++) {
      var px = (Math.sin(i * 127.1 + (side === "left" ? 1 : 9)) * 43758.5453) % 1;
      var py = (Math.sin(i * 311.7 + (side === "left" ? 3 : 11)) * 43758.5453) % 1;
      px = Math.round((px < 0 ? px + 1 : px) * w);
      py = Math.round((py < 0 ? py + 1 : py) * h);
      ctx.fillRect(px, py, (i % 2) + 1, 2);
    }
  }

  function createDeskTexture(THREE, maxAniso) {
    var w = 2048, h = 2048;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#0b0a0c";
    ctx.fillRect(0, 0, w, h);
    var rg = ctx.createRadialGradient(w * 0.48, h * 0.47, 80, w * 0.5, h * 0.5, w * 0.52);
    rg.addColorStop(0, "#241d17");
    rg.addColorStop(0.36, "#161311");
    rg.addColorStop(0.72, "#0c0b0c");
    rg.addColorStop(1, "#050507");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    /* Fine brushed smoked-walnut directional micro-grain */
    for (var y = 0; y < h; y += 3) {
      var alpha = 0.014 + (Math.sin(y * 0.09) + 1) * 0.008;
      ctx.fillStyle = "rgba(232, 206, 168, " + alpha.toFixed(4) + ")";
      ctx.fillRect(0, y, w, 1);
    }
    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  function createBlotterTexture(THREE, maxAniso) {
    var w = 1024, h = 1024;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#101014";
    ctx.fillRect(0, 0, w, h);
    /* Ultra-fine leather pebble grain */
    for (var i = 0; i < 6000; i++) {
      var px = (Math.sin(i * 91.7) * 43758.5453) % 1;
      var py = (Math.sin(i * 213.3) * 43758.5453) % 1;
      px = Math.round((px < 0 ? px + 1 : px) * w);
      py = Math.round((py < 0 ? py + 1 : py) * h);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,244,220,0.022)" : "rgba(0,0,0,0.16)";
      ctx.fillRect(px, py, 2, 2);
    }
    /* Delicate inlaid gilt hairline perimeter */
    ctx.strokeStyle = "rgba(229, 188, 111, 0.36)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.strokeStyle = "rgba(143, 180, 207, 0.14)";
    ctx.lineWidth = 1;
    ctx.strokeRect(32, 32, w - 64, h - 64);
    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  /* Cover PBR Texture Suite: 2560x3300 print-sharp diffuse + synchronized foil metalness/roughness/bump maps */
  function createCoverTextures(THREE, maxAniso, edition) {
    var isPortfolio = edition !== "platform";
    var w = 2560, h = 3300;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");

    var mw = 1280, mh = 1650;
    var rCan = document.createElement("canvas"); rCan.width = mw; rCan.height = mh;
    var rCtx = rCan.getContext("2d");
    var mCan = document.createElement("canvas"); mCan.width = mw; mCan.height = mh;
    var mCtx = mCan.getContext("2d");
    var bCan = document.createElement("canvas"); bCan.width = mw; bCan.height = mh;
    var bCtx = bCan.getContext("2d");

    /* Base obsidian fine-linen cloth */
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#17181f");
    bg.addColorStop(0.52, "#101116");
    bg.addColorStop(1, "#090a0e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    /* Matte cloth defaults: roughness ~0.82 (210), metalness ~0.06 (16), neutral bump (128) */
    rCtx.fillStyle = "rgb(212,212,212)"; rCtx.fillRect(0, 0, mw, mh);
    mCtx.fillStyle = "rgb(16,16,16)"; mCtx.fillRect(0, 0, mw, mh);
    bCtx.fillStyle = "rgb(128,128,128)"; bCtx.fillRect(0, 0, mw, mh);

    /* Tactile archival linen cross-weave */
    ctx.fillStyle = "rgba(255, 246, 228, 0.017)";
    bCtx.fillStyle = "rgb(138,138,138)";
    for (var y = 0; y < h; y += 7) ctx.fillRect(0, y, w, 1);
    for (var x = 0; x < w; x += 9) ctx.fillRect(x, 0, 1, h);
    for (var by = 0; by < mh; by += 4) bCtx.fillRect(0, by, mw, 1);
    for (var bx = 0; bx < mw; bx += 5) bCtx.fillRect(bx, 0, 1, mh);

    /* French-groove hinge channel along spine edge */
    var spine = ctx.createLinearGradient(0, 0, 220, 0);
    spine.addColorStop(0, "rgba(0,0,0,0.62)");
    spine.addColorStop(0.46, "rgba(255,244,220,0.06)");
    spine.addColorStop(0.56, "rgba(0,0,0,0.54)");
    spine.addColorStop(0.68, "rgba(255,244,220,0.04)");
    spine.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = spine;
    ctx.fillRect(0, 0, 220, h);

    bCtx.fillStyle = "rgb(82,82,82)";
    bCtx.fillRect(58, 0, 12, mh);
    rCtx.fillStyle = "rgb(168,168,168)";
    rCtx.fillRect(52, 0, 22, mh);

    /* Helper to stamp metallic gold foil across diffuse + roughness + metalness + bump simultaneously */
    function foilStrokeRect(rx, ry, rw, rh, lw, color) {
      ctx.strokeStyle = color || "#e4be73";
      ctx.lineWidth = lw;
      ctx.strokeRect(Math.round(rx) + 0.5, Math.round(ry) + 0.5, Math.round(rw), Math.round(rh));
      rCtx.strokeStyle = "rgb(54,54,54)"; rCtx.lineWidth = Math.max(1, lw * 0.55);
      rCtx.strokeRect(rx * 0.5, ry * 0.5, rw * 0.5, rh * 0.5);
      mCtx.strokeStyle = "rgb(234,234,234)"; mCtx.lineWidth = Math.max(1, lw * 0.55);
      mCtx.strokeRect(rx * 0.5, ry * 0.5, rw * 0.5, rh * 0.5);
      bCtx.strokeStyle = "rgb(94,94,94)"; bCtx.lineWidth = Math.max(1, lw * 0.55);
      bCtx.strokeRect(rx * 0.5, ry * 0.5, rw * 0.5, rh * 0.5);
    }
    function foilFillRect(rx, ry, rw, rh, color) {
      ctx.fillStyle = color || "#e7c177";
      ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
      rCtx.fillStyle = "rgb(50,50,50)"; rCtx.fillRect(rx * 0.5, ry * 0.5, rw * 0.5, rh * 0.5);
      mCtx.fillStyle = "rgb(240,240,240)"; mCtx.fillRect(rx * 0.5, ry * 0.5, rw * 0.5, rh * 0.5);
      bCtx.fillStyle = "rgb(92,92,92)"; bCtx.fillRect(rx * 0.5, ry * 0.5, rw * 0.5, rh * 0.5);
    }
    function foilText(text, x, y, font, color, isFoil) {
      var ix = Math.round(x), iy = Math.round(y);
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.fillText(text, ix, iy);
      if (isFoil) {
        var halfFont = font.replace(/(\d+)px/, function (_, n) { return Math.round(Number(n) * 0.5) + "px"; });
        rCtx.textAlign = ctx.textAlign;
        mCtx.textAlign = ctx.textAlign;
        rCtx.font = halfFont; rCtx.fillStyle = "rgb(66,66,66)"; rCtx.fillText(text, ix * 0.5, iy * 0.5);
        mCtx.font = halfFont; mCtx.fillStyle = "rgb(208,208,208)"; mCtx.fillText(text, ix * 0.5, iy * 0.5);
      }
    }

    /* Architectural double debossed gilt frame + corner registration ticks */
    foilStrokeRect(302, 220, w - 466, h - 440, 4, "rgba(229, 188, 111, 0.58)");
    ctx.strokeStyle = "rgba(143, 180, 207, 0.24)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(328.5, 246.5, w - 518, h - 492);

    /* Corner L-ticks (precision instrument detailing) */
    var fl = 302, ft = 220, fr = w - 164, fb = h - 220, tk = 54;
    foilFillRect(fl - 2, ft - 2, tk, 8, "#f2d28f");
    foilFillRect(fl - 2, ft - 2, 8, tk, "#f2d28f");
    foilFillRect(fr - tk + 2, ft - 2, tk, 8, "#f2d28f");
    foilFillRect(fr - 6, ft - 2, 8, tk, "#f2d28f");
    foilFillRect(fl - 2, fb - 6, tk, 8, "#f2d28f");
    foilFillRect(fl - 2, fb - tk + 2, 8, tk, "#f2d28f");
    foilFillRect(fr - tk + 2, fb - 6, tk, 8, "#f2d28f");
    foilFillRect(fr - 6, fb - tk + 2, 8, tk, "#f2d28f");

    /* Top gilded accent bar + restrained titanium micro-rule */
    foilFillRect(410, 408, 170, 11, "#e8c072");
    ctx.fillStyle = "rgba(143, 180, 207, 0.78)";
    ctx.fillRect(606, 412, 66, 4);

    if (isPortfolio) {
      /* Portfolio opening edition renders razor-sharp live matrix3d browser vector typography via #archive-cover-sheet;
         the 3D linen cover carries only the tactile weave, French groove, debossed gold frame & subtle geometric rules
         so moving/rotating/lifting cover text NEVER blurs or ghosts! */
      var emY = 1860;
      ctx.strokeStyle = "rgba(229, 188, 111, 0.34)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(410, emY);
      ctx.lineTo(w - 290, emY);
      ctx.stroke();

      [448, 720, 992].forEach(function (nx, idx) {
        ctx.beginPath();
        ctx.arc(nx, emY, idx === 1 ? 15 : 10, 0, Math.PI * 2);
        ctx.fillStyle = idx === 1 ? "#9bc2de" : "#e7c072";
        ctx.fill();
        ctx.strokeStyle = "#101116";
        ctx.lineWidth = 5;
        ctx.stroke();
      });

      /* Subtle blind-debossed draftsman's diamond registration ornament along lower edge */
      foilStrokeRect(410, h - 422, w - 700, 2, 2, "rgba(229, 188, 111, 0.28)");
    } else {
      foilText("00 / PLATFORM CASE VOLUME", 410, 540, "700 52px " + MONO_FONT, "#e8c276", true);
      foilText("JJH Builds", 404, 860, "800 228px " + SANS_FONT, "#fbf4e6", false);
      foilText("平台案例册", 404, 1126, "800 222px " + SANS_FONT, "#f1cf88", true);

      ctx.fillStyle = "rgba(244, 236, 222, 0.90)";
      ctx.font = "500 72px " + SANS_FONT;
      var pLines = wrapLines(ctx, "人工智能专业大一主项目公开证据册：记录任务发起、独立审批、429 限流换路、冷却恢复算法与独立模块示例。", w - 760);
      pLines.forEach(function (line, i) {
        fillTextInt(ctx, line, 410, 1360 + i * 114);
      });

      var pemY = 1860;
      ctx.strokeStyle = "rgba(229, 188, 111, 0.36)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(410, pemY);
      ctx.lineTo(w - 290, pemY);
      ctx.stroke();

      [448, 760, 1072].forEach(function (nx, idx) {
        ctx.beginPath();
        ctx.arc(nx, pemY, idx === 1 ? 15 : 10, 0, Math.PI * 2);
        ctx.fillStyle = idx === 1 ? "#8fb4cf" : "#e5bc6f";
        ctx.fill();
        ctx.strokeStyle = "#111217";
        ctx.lineWidth = 5;
        ctx.stroke();
      });
      ctx.fillStyle = "rgba(143, 180, 207, 0.80)";
      ctx.font = "600 40px " + MONO_FONT;
      fillTextInt(ctx, "TRACE_ID  ·  ROUTE  ·  LEDGER", 1150, pemY + 14);

      var pCols = [
        ["CHAPTERS", "00 封面 · 01 平台 · 02 回放 · 03 走读 · 04 模块"],
        ["EVIDENCE", "脱敏公开仓 · 合成事件回放 · 固定提交源码行号"]
      ];
      pCols.forEach(function (row, idx) {
        var ry = 2100 + idx * 250;
        foilText(row[0], 410, ry, "700 46px " + MONO_FONT, "#e6be72", true);
        ctx.fillStyle = "#f2eadc";
        ctx.font = "500 60px " + SANS_FONT;
        fillTextInt(ctx, row[1], 410, ry + 94);
      });

      ctx.strokeStyle = "rgba(229, 188, 111, 0.28)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(410, h - 420);
      ctx.lineTo(w - 290, h - 420);
      ctx.stroke();

      ctx.fillStyle = "rgba(238, 228, 208, 0.84)";
      ctx.font = "600 52px " + MONO_FONT;
      fillTextInt(ctx, "工匠 · @jjh-python667", 410, h - 310);

      ctx.textAlign = "right";
      foilText("CASE FOLIO · 2026", w - 290, h - 310, "700 44px " + MONO_FONT, "#d8b064", true);
      ctx.textAlign = "left";
    }

    return {
      map: configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true),
      roughnessMap: configureTex(THREE, new THREE.CanvasTexture(rCan), maxAniso, false),
      metalnessMap: configureTex(THREE, new THREE.CanvasTexture(mCan), maxAniso, false),
      bumpMap: configureTex(THREE, new THREE.CanvasTexture(bCan), maxAniso, false)
    };
  }

  function createEndpaperTexture(THREE, maxAniso, edition) {
    var w = 1536, h = 1980;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#16171d");
    bg.addColorStop(1, "#0e0f13");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(229, 188, 111, 0.085)";
    ctx.lineWidth = 1.5;
    for (var x = 64; x < w; x += 64) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke();
    }
    for (var y = 64; y < h; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(229, 188, 111, 0.24)";
    ctx.lineWidth = 2;
    ctx.strokeRect(128.5, 128.5, w - 256, h - 256);

    ctx.fillStyle = "rgba(229, 188, 111, 0.42)";
    ctx.font = "600 28px " + MONO_FONT;
    ctx.textAlign = "center";
    fillTextInt(ctx, edition === "platform" ? "JJH BUILDS · CASE ARCHIVE ENDPAPER" : "工匠 · PORTFOLIO ARCHIVE ENDPAPER", w / 2, h / 2);
    ctx.textAlign = "left";
    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  function createPageEdgeTexture(THREE, maxAniso) {
    var w = 1536, h = 384;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#efe7d6");
    bg.addColorStop(0.5, "#e6dcc8");
    bg.addColorStop(1, "#d8ccb5");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    for (var y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? "rgba(116, 98, 72, 0.22)" : "rgba(255, 252, 244, 0.42)";
      ctx.fillRect(0, y, w, 1.5);
    }
    /* Delicate gilded top edge trim */
    ctx.fillStyle = "rgba(216, 174, 94, 0.28)";
    ctx.fillRect(0, 0, w, 12);
    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  /* Clean archival paper sheet with subtle blind-debossed margin frame (sits behind native 2x HTML typography at rest) */
  function createLeftPaperSheetTexture(THREE, maxAniso) {
    var w = 2048, h = 2652;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    paintPaperBase(ctx, w, h, "left");

    var mL = 136, mR = 186, mT = 132, mB = 136;
    ctx.strokeStyle = "rgba(154, 107, 31, 0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(mL + 0.5, mT + 0.5, w - mL - mR, h - mT - mB);

    /* Fine architectural corner registration marks */
    var tk = 28;
    ctx.fillStyle = "rgba(154, 107, 31, 0.42)";
    ctx.fillRect(mL, mT, tk, 3); ctx.fillRect(mL, mT, 3, tk);
    ctx.fillRect(w - mR - tk, mT, tk, 3); ctx.fillRect(w - mR - 3, mT, 3, tk);
    ctx.fillRect(mL, h - mB - 3, tk, 3); ctx.fillRect(mL, h - mB - tk, 3, tk);
    ctx.fillRect(w - mR - tk, h - mB - 3, tk, 3); ctx.fillRect(w - mR - 3, h - mB - tk, 3, tk);

    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  function createLeftPageTexture(THREE, ch, maxAniso) {
    var w = 2560, h = 3300;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    paintPaperBase(ctx, w, h, "left");

    var mL = 204, mR = 264, innerW = w - mL - mR;
    /* Crisp running editorial header */
    ctx.fillStyle = "#5c5246";
    ctx.font = "700 48px " + MONO_FONT;
    fillTextInt(ctx, ch.kicker || ("CHAPTER " + ch.num), mL, 206);
    ctx.textAlign = "right";
    fillTextInt(ctx, "工匠 · 作品集", w - mR, 206);
    ctx.textAlign = "left";

    ctx.strokeStyle = "rgba(154, 107, 31, 0.38)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(mL, 260);
    ctx.lineTo(w - mR, 260);
    ctx.stroke();

    /* Burnished gold chapter numeral + crisp print-ink title */
    ctx.fillStyle = "#8a5c14";
    ctx.font = "800 72px " + MONO_FONT;
    fillTextInt(ctx, ch.num, mL, 424);

    ctx.fillStyle = "#0e0d0b";
    ctx.font = "800 168px " + SANS_FONT;
    fillTextInt(ctx, ch.title, mL, 628);

    /* Lead paragraph */
    ctx.fillStyle = "#181512";
    ctx.font = "600 72px " + SANS_FONT;
    var leadLines = wrapLines(ctx, ch.lead, innerW);
    var curY = 824;
    leadLines.forEach(function (line) {
      fillTextInt(ctx, line, mL, curY);
      curY += 116;
    });

    if (ch.paragraphs && ch.paragraphs.length) {
      curY += 36;
      ctx.fillStyle = "#2b2620";
      ctx.font = "500 64px " + SANS_FONT;
      ch.paragraphs.forEach(function (para) {
        var pLines = wrapLines(ctx, para, innerW);
        pLines.forEach(function (pl) {
          fillTextInt(ctx, pl, mL, curY);
          curY += 104;
        });
        curY += 44;
      });
    } else if (ch.bullets && ch.bullets.length) {
      curY += 64;
      ch.bullets.forEach(function (pair) {
        ctx.strokeStyle = "rgba(86, 74, 58, 0.28)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(mL, curY);
        ctx.lineTo(w - mR, curY);
        ctx.stroke();
        curY += 98;

        ctx.fillStyle = "#845712";
        ctx.font = "700 62px " + SANS_FONT;
        fillTextInt(ctx, pair[0], mL, curY);

        ctx.fillStyle = "#14110e";
        ctx.font = "500 62px " + SANS_FONT;
        var bLines = wrapLines(ctx, pair[1], innerW - 496);
        bLines.forEach(function (bl, bi) {
          fillTextInt(ctx, bl, mL + 496, curY + bi * 96);
        });
        curY += Math.max(140, bLines.length * 96 + 52);
      });
    }

    /* Folio footer & page number */
    ctx.strokeStyle = "rgba(154, 107, 31, 0.32)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mL, h - 256);
    ctx.lineTo(w - mR, h - 256);
    ctx.stroke();
    ctx.fillStyle = "#5a5044";
    ctx.font = "600 48px " + MONO_FONT;
    fillTextInt(ctx, ch.foot, mL, h - 156);
    ctx.textAlign = "right";
    fillTextInt(ctx, "— " + ch.num + " —", w - mR, h - 156);
    ctx.textAlign = "left";

    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  function createRightPageTexture(THREE, ch, maxAniso, edition) {
    var w = 2560, h = 3300;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    paintPaperBase(ctx, w, h, "right");

    var mL = 276, mR = 216, innerW = w - mL - mR;
    ctx.fillStyle = "#5e5448";
    ctx.font = "700 48px " + MONO_FONT;
    fillTextInt(ctx, edition === "platform" ? "INTERACTIVE WINDOW" : "POP-UP PAPERCRAFT", mL, 206);
    ctx.textAlign = "right";
    fillTextInt(ctx, ch.num + " / 04", w - mR, 206);
    ctx.textAlign = "left";

    ctx.strokeStyle = "rgba(154, 107, 31, 0.34)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(mL, 260);
    ctx.lineTo(w - mR, 260);
    ctx.stroke();

    /* Finely engraved multi-layer accordion base registration footprint under the standing papercraft */
    ctx.fillStyle = "rgba(154, 107, 31, 0.045)";
    ctx.fillRect(mL + 44, 420, innerW - 88, 1520);
    ctx.strokeStyle = "rgba(154, 107, 31, 0.36)";
    ctx.lineWidth = 3.5;
    ctx.strokeRect(mL + 44, 420, innerW - 88, 1520);
    ctx.strokeStyle = "rgba(104, 133, 157, 0.24)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(mL + 68, 444, innerW - 136, 1472);

    /* Four horizontal crease-slot registration lines echoing the 4 standing paper planes */
    [660, 980, 1300, 1620].forEach(function (ly) {
      ctx.strokeStyle = "rgba(154, 107, 31, 0.22)";
      ctx.lineWidth = 2;
      ctx.setLineDash([18, 14]);
      ctx.beginPath();
      ctx.moveTo(mL + 110, ly);
      ctx.lineTo(w - mR - 110, ly);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    /* Engraved caption & interaction cue positioned cleanly BELOW Layer 1's front edge (zero overlap!) */
    ctx.fillStyle = "#8a5c14";
    ctx.font = "700 62px " + SANS_FONT;
    fillTextInt(ctx, ch.windowTag, mL + 44, 2400);

    ctx.fillStyle = "#352f28";
    ctx.font = "500 54px " + SANS_FONT;
    var rightGuideLines = wrapLines(ctx, "可拖动旋转视角观察纸雕孔隙光影，点击纸雕窗洞可平滑走入本章深层。", innerW - 88);
    rightGuideLines.forEach(function (gl, gi) {
      fillTextInt(ctx, gl, mL + 44, 2514 + gi * 86);
    });

    /* Engraved millimeter pull-track registration marks */
    var trackY = 2820;
    ctx.strokeStyle = "rgba(154, 107, 31, 0.56)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(mL + 44, trackY);
    ctx.lineTo(w - mR - 44, trackY);
    ctx.stroke();
    for (var tx = mL + 44; tx <= w - mR - 44; tx += 184) {
      ctx.beginPath();
      ctx.moveTo(tx, trackY - 20);
      ctx.lineTo(tx, trackY + 20);
      ctx.stroke();
    }
    ctx.fillStyle = "#5a5044";
    ctx.font = "700 44px " + MONO_FONT;
    fillTextInt(ctx, "PAPERCRAFT APERTURE  →  ENTER DEPTH", mL + 44, trackY + 92);

    ctx.fillStyle = "#5e5448";
    ctx.textAlign = "right";
    fillTextInt(ctx, (edition === "platform" ? "JJH BUILDS · " : "工匠 · ") + ch.num, w - mR, h - 156);
    ctx.textAlign = "left";

    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  function createWindowArtTexture(THREE, ch, replayImg, maxAniso, edition) {
    var w = 2048, h = 1280;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#121319");
    bg.addColorStop(1, "#07080c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (ch.index === 1 && edition !== "platform") {
      /* Serene obsidian-gold recessed sanctuary stage behind the 3D tech-particle 「工匠」 convergence */
      var rg = ctx.createRadialGradient(w * 0.5, h * 0.50, 40, w * 0.5, h * 0.50, w * 0.55);
      rg.addColorStop(0, "rgba(229, 188, 111, 0.20)");
      rg.addColorStop(0.45, "rgba(137, 173, 200, 0.08)");
      rg.addColorStop(1, "rgba(6, 7, 10, 0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);

      /* Precision architectural coordinate crosshairs */
      ctx.strokeStyle = "rgba(229, 188, 111, 0.22)";
      ctx.lineWidth = 2;
      ctx.strokeRect(86, 86, w - 172, h - 172);
      ctx.strokeStyle = "rgba(143, 180, 207, 0.16)";
      ctx.beginPath();
      ctx.moveTo(86, h * 0.5); ctx.lineTo(w - 86, h * 0.5);
      ctx.moveTo(w * 0.5, 86); ctx.lineTo(w * 0.5, h - 86);
      ctx.stroke();

      /* Subtle horizon ticks along lower chamber floor */
      for (var sx = 180; sx <= w - 180; sx += 120) {
        ctx.strokeStyle = sx === Math.round(w / 2) ? "rgba(229, 188, 111, 0.45)" : "rgba(229, 188, 111, 0.16)";
        ctx.beginPath();
        ctx.moveTo(sx, h - 104);
        ctx.lineTo(sx, h - 82);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(232, 198, 132, 0.52)";
      ctx.font = "700 32px " + MONO_FONT;
      fillTextInt(ctx, "01 / PAPERCRAFT SANCTUARY", 118, h - 84);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(155, 194, 222, 0.52)";
      fillTextInt(ctx, "PORTFOLIO · 2026", w - 118, h - 84);
      ctx.textAlign = "left";
    } else if (ch.index === 2 && replayImg && replayImg.complete && replayImg.naturalWidth > 0) {
      ctx.drawImage(replayImg, 48, 92, w - 96, Math.round((w - 96) * (401 / 798)));
      ctx.fillStyle = "rgba(8, 9, 12, 0.92)";
      ctx.fillRect(0, h - 160, w, 160);
      ctx.strokeStyle = "rgba(229, 188, 111, 0.48)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, h - 160); ctx.lineTo(w, h - 160); ctx.stroke();
      ctx.fillStyle = "#f2cf88";
      ctx.font = "700 46px " + MONO_FONT;
      fillTextInt(ctx, "demo-route-01  ·  A: 429 → B: 200  ·  合成回放（非生产实况）", 68, h - 62);
    } else if (ch.index === 2) {
      /* Crisp fallback if poster image is still decoding */
      ctx.fillStyle = "#f2cf88";
      ctx.font = "700 56px " + MONO_FONT;
      fillTextInt(ctx, "02 / 429 SYNTHETIC REPLAY · demo-route-01", 92, 220);
      ctx.fillStyle = "#e8e0d0";
      ctx.font = "500 58px " + SANS_FONT;
      fillTextInt(ctx, "通道 A 返回 429 → 切至通道 B 返回 200（非生产实况）", 92, 420);
    } else if (ch.index === 1) {
      ctx.fillStyle = "#f4ebd8";
      ctx.font = "700 52px " + MONO_FONT;
      fillTextInt(ctx, "01 / FOUR-STAGE PLATFORM PIPELINE", 88, 144);
      var stages = [
        ["01 Studio", "登记任务号与 trace_id"],
        ["02 独立审批", "复核授权 · 检查点续跑"],
        ["03 模型路由", "六项健康评分 · 429 换路"],
        ["04 账本雷达", "官方用量回执 · 证据升维"]
      ];
      stages.forEach(function (st, idx) {
        var col = idx % 2, row = Math.floor(idx / 2);
        var bx = 88 + col * 960, by = 244 + row * 448;
        ctx.fillStyle = "#17181f";
        ctx.fillRect(bx, by, 904, 384);
        ctx.strokeStyle = idx === 2 ? "#e5bc6f" : "rgba(143, 180, 207, 0.42)";
        ctx.lineWidth = 5;
        ctx.strokeRect(bx, by, 904, 384);
        ctx.fillStyle = idx === 2 ? "#f4d28b" : "#a8cbe4";
        ctx.font = "700 64px " + SANS_FONT;
        fillTextInt(ctx, st[0], bx + 56, by + 152);
        ctx.fillStyle = "#e6dfd2";
        ctx.font = "400 50px " + SANS_FONT;
        fillTextInt(ctx, st[1], bx + 56, by + 272);
      });
    } else if (ch.index === 3) {
      ctx.fillStyle = "#9dc0d8";
      ctx.font = "700 46px " + MONO_FONT;
      fillTextInt(ctx, "03 / route_health.py · L106–L109", 96, 144);
      ctx.fillStyle = "#f2cf88";
      ctx.font = "800 164px " + MONO_FONT;
      fillTextInt(ctx, "15 ÷ 30 = 0.5", 96, 418);
      ctx.fillStyle = "#f5efe3";
      ctx.font = "700 86px " + MONO_FONT;
      fillTextInt(ctx, "0.15 × 0.5 = 0.075", 96, 608);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(96, 732, w - 192, 52);
      ctx.fillStyle = "#e5bc6f";
      ctx.fillRect(96, 732, (w - 192) * 0.5, 52);
      ctx.fillStyle = "#dcd4c6";
      ctx.font = "400 54px " + SANS_FONT;
      fillTextInt(ctx, "短冷却结束 15 秒：状态 recovering，可参选但未拿满；30 秒拿满 0.15", 96, 912);
      ctx.fillStyle = "#9aa7b6";
      ctx.font = "400 44px " + SANS_FONT;
      fillTextInt(ctx, "点击纸雕进入交互式「输入 → 步骤 → 结果」三步走读", 96, 1072);
    } else if (ch.index === 4) {
      ctx.fillStyle = "#e5bc6f";
      ctx.font = "700 46px " + MONO_FONT;
      fillTextInt(ctx, "04 / platform-module-examples (MIT · 合成数据)", 88, 144);
      var mods = [
        ["动态能力雷达", "Node.js 22.18+", "node radar/demo.mjs", "7 维 → 10 维升维 + 本地测试"],
        ["后端构建指纹", "Python 3.11+", "python -B -m unittest", "Git 提交 + 源码字节指纹校验"]
      ];
      mods.forEach(function (m, idx) {
        var bx = 88 + idx * 960;
        ctx.fillStyle = "#16171d";
        ctx.fillRect(bx, 240, 904, 840);
        ctx.strokeStyle = "rgba(229, 188, 111, 0.42)";
        ctx.lineWidth = 5;
        ctx.strokeRect(bx, 240, 904, 840);
        ctx.fillStyle = "#f5efe3";
        ctx.font = "700 72px " + SANS_FONT;
        fillTextInt(ctx, m[0], bx + 56, 396);
        ctx.fillStyle = "#9dc0d8";
        ctx.font = "600 46px " + MONO_FONT;
        fillTextInt(ctx, m[1], bx + 56, 504);
        ctx.fillStyle = "#0b0c10";
        ctx.fillRect(bx + 56, 588, 792, 136);
        ctx.fillStyle = "#f3d28e";
        ctx.font = "500 44px " + MONO_FONT;
        fillTextInt(ctx, "$ " + m[2], bx + 88, 676);
        ctx.fillStyle = "#d9d1c4";
        ctx.font = "400 48px " + SANS_FONT;
        fillTextInt(ctx, m[3], bx + 56, 868);
      });
    }

    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  function createTurnShadowTexture(THREE) {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 256;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 1024, 0);
    g.addColorStop(0, "rgba(8, 7, 6, 0)");
    g.addColorStop(0.28, "rgba(8, 7, 6, 0.16)");
    g.addColorStop(0.46, "rgba(8, 7, 6, 0.54)");
    g.addColorStop(0.54, "rgba(8, 7, 6, 0.54)");
    g.addColorStop(0.72, "rgba(8, 7, 6, 0.16)");
    g.addColorStop(1, "rgba(8, 7, 6, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 256);
    var tex = new THREE.CanvasTexture(c);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }

  function createGroundAOTexture(THREE) {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 1024;
    var ctx = c.getContext("2d");
    var rg = ctx.createRadialGradient(512, 512, 120, 512, 512, 496);
    rg.addColorStop(0, "rgba(0, 0, 0, 0.72)");
    rg.addColorStop(0.56, "rgba(0, 0, 0, 0.42)");
    rg.addColorStop(0.82, "rgba(0, 0, 0, 0.12)");
    rg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 1024, 1024);
    var tex = new THREE.CanvasTexture(c);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }

  /* Procedural Studio PMREM Environment Map so brushed brass, anodized titanium, and gold foil gleam realistically */
  function createStudioEnvironment(THREE, renderer) {
    var pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    var envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x070709);

    var warmStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 4.5),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe1ac).multiplyScalar(2.6), side: THREE.DoubleSide })
    );
    warmStrip.position.set(-4.5, 6.5, -2.5);
    warmStrip.lookAt(0, 0, 0);
    envScene.add(warmStrip);

    var titaniumStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 2.2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xa6cae3).multiplyScalar(1.9), side: THREE.DoubleSide })
    );
    titaniumStrip.position.set(7.2, 4.2, -5.5);
    titaniumStrip.lookAt(0, 0, 0);
    envScene.add(titaniumStrip);

    var frontBounce = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 6),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0x8e6f40).multiplyScalar(0.85), side: THREE.DoubleSide })
    );
    frontBounce.position.set(1.5, 2.5, 9.0);
    frontBounce.lookAt(0, 0, 0);
    envScene.add(frontBounce);

    var rt = pmrem.fromScene(envScene, 0.04);
    envScene.traverse(function (obj) {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
    pmrem.dispose();
    return rt;
  }

  /* Precision chamfered/beveled board geometry (zero crude sharp-edged BoxGeometry) */
  function createBeveledBoardGeo(THREE, width, depth, thickness, cornerR, bevel) {
    var s = new THREE.Shape();
    var r = cornerR || 0.06;
    var hw = width, hd = depth / 2;
    /* Left edge at x = 0 (clean spine seam), outer right corners smoothly rounded */
    s.moveTo(0, -hd);
    s.lineTo(hw - r, -hd);
    s.quadraticCurveTo(hw, -hd, hw, -hd + r);
    s.lineTo(hw, hd - r);
    s.quadraticCurveTo(hw, hd, hw - r, hd);
    s.lineTo(0, hd);
    s.closePath();

    var innerThick = Math.max(0.01, thickness - bevel * 2);
    var geo = new THREE.ExtrudeGeometry(s, {
      depth: innerThick,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 16
    });
    /* Rotate so extrusion runs along +Y and shape sits in XZ plane, centered vertically around y = 0 */
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -innerThick / 2, 0);
    geo.computeVertexNormals();
    return geo;
  }

  function createRoundedRectGeo(THREE, width, depth, thickness, cornerR, bevel) {
    var s = new THREE.Shape();
    var r = cornerR || 0.14;
    var hw = width / 2, hd = depth / 2;
    s.moveTo(-hw + r, -hd);
    s.lineTo(hw - r, -hd);
    s.quadraticCurveTo(hw, -hd, hw, -hd + r);
    s.lineTo(hw, hd - r);
    s.quadraticCurveTo(hw, hd, hw - r, hd);
    s.lineTo(-hw + r, hd);
    s.quadraticCurveTo(-hw, hd, -hw, hd - r);
    s.lineTo(-hw, -hd + r);
    s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
    s.closePath();
    var inner = Math.max(0.006, thickness - bevel * 2);
    var geo = new THREE.ExtrudeGeometry(s, {
      depth: inner,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 16
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -inner / 2, 0);
    geo.computeVertexNormals();
    return geo;
  }

  /* Subtle organic bound-book gutter arch for open page top planes (strictly >= 0 so block edges never poke through) */
  function createArchedPageGeo(THREE, pageW, pageH, side) {
    var geo = new THREE.PlaneGeometry(pageW, pageH, 32, 6);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      /* u = 0 at spine edge, u = 1 at outer fore-edge */
      var rawU = side === "right" ? (x + pageW / 2) / pageW : (pageW / 2 - x) / pageW;
      var u = Math.max(0, Math.min(1, rawU));
      /* Smooth natural crown peaking mid-page and meeting the spine cleanly at y = 0.002 */
      var arch = 0.002 + Math.sin(Math.pow(u, 0.78) * Math.PI) * 0.044;
      pos.setY(i, arch);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }

  /* ---------- Original 6-Layer Ultra-Intricate Laser-Cut Filigree Papercraft Pop-Up ---------- */
  function createCutoutWallGeo(THREE, outerPts, holes, depth, bevel) {
    var shape = new THREE.Shape();
    shape.moveTo(outerPts[0][0], outerPts[0][1]);
    for (var i = 1; i < outerPts.length; i++) {
      shape.lineTo(outerPts[i][0], outerPts[i][1]);
    }
    shape.closePath();

    (holes || []).forEach(function (h) {
      var p = new THREE.Path();
      if (Array.isArray(h[0])) {
        /* Explicit polygon hole (clockwise winding inside CCW outer shape) */
        p.moveTo(h[0][0], h[0][1]);
        for (var k = 1; k < h.length; k++) p.lineTo(h[k][0], h[k][1]);
        p.closePath();
      } else {
        /* Axis-aligned rectangle hole [x0, y0, x1, y1] */
        p.moveTo(h[0], h[1]);
        p.lineTo(h[0], h[3]);
        p.lineTo(h[2], h[3]);
        p.lineTo(h[2], h[1]);
        p.closePath();
      }
      shape.holes.push(p);
    });

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: Boolean(bevel),
      bevelThickness: bevel || 0,
      bevelSize: bevel || 0,
      bevelSegments: 2,
      curveSegments: 6
    });
    geo.translate(0, 0, -depth * 0.5);
    geo.computeVertexNormals();
    return geo;
  }

  /* Helper to build a chamfered octagonal hole polygon [cw] strictly inside a wall */
  function chamferHolePoly(x0, y0, x1, y1, ch) {
    var c = Math.min(ch, (x1 - x0) * 0.25, (y1 - y0) * 0.25);
    return [
      [x0 + c, y0], [x0, y0 + c], [x0, y1 - c], [x0 + c, y1],
      [x1 - c, y1], [x1, y1 - c], [x1, y0 + c], [x1 - c, y0]
    ];
  }

  /* Procedural laser-cut filigree alpha mask + thickened twin-face cardstock assembly with customDepthMaterial shadow casting! */
  function createFiligreeSheetGroup(THREE, w, h, thickness, baseColor, edgeColor, drawMaskFn, maxAniso) {
    var cw = 1280, ch = Math.max(512, Math.round(1280 * (h / w)));
    var can = document.createElement("canvas");
    can.width = cw; can.height = ch;
    var ctx = can.getContext("2d");
    /* White = solid matte cardstock, Black = laser-cut perforation hole */
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cw, ch);

    /* Helper primitives for intricate original workshop filigree carving (ZERO arches, ZERO concentric circular tunnels!) */
    var carve = {
      w: cw,
      h: ch,
      diamond: function (cx, cy, rx, ry) {
        if (rx < 1.5 || ry < 1.5) return;
        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.moveTo(cx, cy - ry);
        ctx.lineTo(cx + rx, cy);
        ctx.lineTo(cx, cy + ry);
        ctx.lineTo(cx - rx, cy);
        ctx.closePath();
        ctx.fill();
      },
      rect: function (x, y, rw, rh) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(x, y, rw, rh);
      },
      chamferRect: function (x, y, rw, rh, c) {
        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.moveTo(x + c, y);
        ctx.lineTo(x + rw - c, y);
        ctx.lineTo(x + rw, y + c);
        ctx.lineTo(x + rw, y + rh - c);
        ctx.lineTo(x + rw - c, y + rh);
        ctx.lineTo(x + c, y + rh);
        ctx.lineTo(x, y + rh - c);
        ctx.lineTo(x, y + c);
        ctx.closePath();
        ctx.fill();
      },
      /* Graduated halftone diamond grid: hole size smoothly modulates with spatial density fn(u, v) in [0..1] */
      diamondField: function (x0, y0, fw, fh, cols, rows, weightFn) {
        var stepX = fw / cols;
        var stepY = fh / rows;
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            var u = (c + 0.5) / cols;
            var v = (r + 0.5) / rows;
            var wt = weightFn ? weightFn(u, v, c, r) : 0.65;
            if (wt <= 0.14) continue;
            var cx = x0 + (c + 0.5 + (r % 2 === 1 ? 0.25 : -0.25) * 0.45) * stepX;
            var cy = y0 + (r + 0.5) * stepY;
            if (cx < x0 + 6 || cx > x0 + fw - 6) continue;
            var rx = stepX * 0.43 * Math.min(0.92, wt);
            var ry = stepY * 0.43 * Math.min(0.92, wt);
            this.diamond(cx, cy, rx, ry);
          }
        }
      },
      /* Original stepped workshop joinery fretwork cell (modernized orthogonal mitered lattice) */
      joineryBlock: function (x, y, bw, bh) {
        var pad = Math.max(4, Math.min(bw, bh) * 0.12);
        var innerW = bw - pad * 2;
        var innerH = bh - pad * 2;
        if (innerW < 10 || innerH < 10) return;
        this.rect(x + pad, y + pad, innerW, innerH);
        /* Leave crisp cross-linked solid paper fret bridge inside */
        ctx.fillStyle = "#ffffff";
        var bar = Math.max(3.5, Math.min(bw, bh) * 0.10);
        ctx.fillRect(x + bw * 0.5 - bar * 0.5, y + pad, bar, innerH);
        ctx.fillRect(x + pad, y + bh * 0.5 - bar * 0.5, innerW, bar);
        /* Punch crisp center diamond eyelet right in the joinery cross */
        this.diamond(x + bw * 0.5, y + bh * 0.5, bar * 1.15, bar * 1.15);
      },
      /* Slanted draftsman herringbone chevron slot */
      chevronSlot: function (cx, cy, len, thick, angle) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.fillStyle = "#000000";
        ctx.fillRect(-len * 0.5, -thick * 0.5, len, thick);
        ctx.restore();
      }
    };

    drawMaskFn(ctx, carve);

    /* Subtle tactile matte cotton-paper diffuse texture so card surface has real paper grain (no flat plastic!) */
    var difC = document.createElement("canvas");
    difC.width = 512; difC.height = 512;
    var dctx = difC.getContext("2d");
    dctx.fillStyle = baseColor;
    dctx.fillRect(0, 0, 512, 512);
    for (var fi = 0; fi < 2400; fi++) {
      var fx = Math.abs(Math.sin(fi * 73.1) * 43758.5) % 1;
      var fy = Math.abs(Math.sin(fi * 197.7) * 43758.5) % 1;
      dctx.fillStyle = fi % 3 === 0 ? "rgba(255,252,244,0.08)" : "rgba(58,46,32,0.045)";
      dctx.fillRect(Math.round(fx * 512), Math.round(fy * 512), (fi % 2) + 1, 2);
    }

    var maskTex = new THREE.CanvasTexture(can);
    maskTex.generateMipmaps = true;
    maskTex.minFilter = THREE.LinearMipmapLinearFilter;
    maskTex.magFilter = THREE.LinearFilter;
    maskTex.anisotropy = Math.min(16, maxAniso || 8);
    maskTex.needsUpdate = true;

    var difTex = configureTex(THREE, new THREE.CanvasTexture(difC), maxAniso, true);

    var faceMat = new THREE.MeshStandardMaterial({
      map: difTex,
      alphaMap: maskTex,
      alphaTest: 0.48,
      roughness: 0.90,
      metalness: 0.02,
      envMapIntensity: 0.34,
      side: THREE.DoubleSide
    });
    var coreEdgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(edgeColor),
      alphaMap: maskTex,
      alphaTest: 0.34,
      roughness: 0.58,
      metalness: 0.06,
      envMapIntensity: 0.55,
      side: THREE.DoubleSide
    });
    var depthMat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      alphaMap: maskTex,
      alphaTest: 0.48
    });

    var g = new THREE.Group();
    var planeGeo = new THREE.PlaneGeometry(w, h);
    /* Front heavy cardstock skin — casts razor-sharp filigree shadows through every single micro-cutout! */
    var frontSkin = new THREE.Mesh(planeGeo, faceMat);
    frontSkin.position.set(0, h * 0.5, thickness * 0.5);
    frontSkin.castShadow = true;
    frontSkin.receiveShadow = true;
    frontSkin.customDepthMaterial = depthMat;
    frontSkin.name = "popup-window";
    g.add(frontSkin);

    /* Center light-catching cut-edge core slightly lower alphaTest so every hole reveals a bright sharp cardstock rim! */
    var midRim = new THREE.Mesh(planeGeo, coreEdgeMat);
    midRim.position.set(0, h * 0.5, 0);
    midRim.receiveShadow = true;
    g.add(midRim);

    /* Rear heavy cardstock skin for real physical double-sided thickness when orbiting! */
    var backSkin = new THREE.Mesh(planeGeo, faceMat);
    backSkin.position.set(0, h * 0.5, -thickness * 0.5);
    backSkin.receiveShadow = true;
    g.add(backSkin);

    return { group: g, hitMesh: frontSkin };
  }

  function buildPapercraftSculpture(THREE, goldFoilMat, artMat, maxAniso) {
    var pivot = new THREE.Group();
    var hitTargets = [];

    /* Heavy matte archival cardstock faces + narrow light-catching cut-edge bevels [faceMat, cutEdgeMat] */
    var cutEdgeLightMat = new THREE.MeshStandardMaterial({ color: 0xfffbf2, roughness: 0.54, metalness: 0.08, envMapIntensity: 0.65 });
    var cutEdgeDarkMat = new THREE.MeshStandardMaterial({ color: 0xd9c6a3, roughness: 0.60, metalness: 0.14, envMapIntensity: 0.72 });

    var cardL1Mat = [
      new THREE.MeshStandardMaterial({ color: 0xf7f1e5, roughness: 0.89, metalness: 0.02, envMapIntensity: 0.36 }),
      cutEdgeLightMat
    ];
    var cardL2Mat = [
      new THREE.MeshStandardMaterial({ color: 0xefe4d0, roughness: 0.90, metalness: 0.02, envMapIntensity: 0.34 }),
      cutEdgeLightMat
    ];
    var cardL3Mat = [
      new THREE.MeshStandardMaterial({ color: 0xe4d5ba, roughness: 0.90, metalness: 0.02, envMapIntensity: 0.32 }),
      cutEdgeLightMat
    ];
    var cardL4Mat = [
      new THREE.MeshStandardMaterial({ color: 0xd7c3a1, roughness: 0.90, metalness: 0.03, envMapIntensity: 0.32 }),
      cutEdgeLightMat
    ];
    var cardL5Mat = [
      new THREE.MeshStandardMaterial({ color: 0xc7ae87, roughness: 0.86, metalness: 0.05, envMapIntensity: 0.44 }),
      cutEdgeDarkMat
    ];
    var bezelMat = new THREE.MeshStandardMaterial({ color: 0x15161b, roughness: 0.42, metalness: 0.36, envMapIntensity: 0.95 });

    /* =========================================================================
       LAYER 1 (z = +0.86): Front Draftsman's Stepped Octagonal Proscenium
       Slim architectural outer rails opening expansive laser-cut diamond-lace wings, vernier crown & sill!
       ========================================================================= */
    var layer1Group = new THREE.Group();
    layer1Group.position.set(0, 0, 0.86);
    pivot.add(layer1Group);

    var l1Outer = [
      [-1.26, 0], [1.26, 0], [1.26, 1.48], [0.80, 1.48],
      [0.70, 1.70], [-0.70, 1.70], [-0.80, 1.48], [-1.26, 1.48]
    ];
    var l1Holes = [
      chamferHolePoly(-0.69, 0.24, 0.69, 1.24, 0.14),
      [-1.20, 0.08, -0.74, 1.42],
      [0.74, 0.08, 1.20, 1.42],
      [-0.65, 1.29, 0.65, 1.64],
      [-0.65, 0.05, 0.65, 0.20]
    ];
    var l1Chassis = new THREE.Mesh(createCutoutWallGeo(THREE, l1Outer, l1Holes, 0.028, 0.0044), cardL1Mat);
    l1Chassis.castShadow = true;
    l1Chassis.receiveShadow = true;
    l1Chassis.name = "popup-window";
    layer1Group.add(l1Chassis);
    hitTargets.push(l1Chassis);

    /* Intricate Laser-Cut Filigree Overlay seated cleanly inside Layer 1's expansive bays (casts ultra-crisp diamond lace!) */
    var l1Filigree = createFiligreeSheetGroup(THREE, 2.48, 1.68, 0.022, "#f7f1e5", "#fffcf4", function (ctx, cv) {
      /* Trim outside stepped silhouette + keep central chamfered octagonal portal 100% open */
      cv.rect(0, 0, cv.w * 0.175, cv.h * 0.125);
      cv.rect(cv.w * 0.825, 0, cv.w * 0.175, cv.h * 0.125);
      cv.chamferRect(cv.w * 0.215, cv.h * 0.248, cv.w * 0.57, cv.h * 0.606, 56);

      /* Left & Right Broad Expansive Wings: Dense Graduated Halftone Diamond Lace + Mitered Corner Medallions */
      var lwX = cv.w * 0.024, lwW = cv.w * 0.178, bayY = cv.h * 0.145, bayH = cv.h * 0.80;
      var rwX = cv.w * 0.798;
      cv.diamondField(lwX, bayY, lwW, bayH, 8, 26, function (u, v) {
        var edgeBias = 0.92 - u * 0.34;
        var wave = 0.82 + 0.18 * Math.sin(v * Math.PI * 6);
        return edgeBias * wave;
      });
      cv.diamondField(rwX, bayY, lwW, bayH, 8, 26, function (u, v) {
        var edgeBias = 0.58 + u * 0.34;
        var wave = 0.82 + 0.18 * Math.sin(v * Math.PI * 6);
        return edgeBias * wave;
      });

      /* Bookbinding stitch oblong eyelets framing both inner portal piers */
      for (var s = 0; s < 15; s++) {
        var sy = bayY + 20 + s * ((bayH - 40) / 14);
        cv.diamond(cv.w * 0.205, sy, 7, 13.5);
        cv.diamond(cv.w * 0.795, sy, 7, 13.5);
      }

      /* Stepped Crown Frieze: Draftsman's Vernier Scale Slits & Dual Micro-Diamond Band */
      var crownX = cv.w * 0.238, crownW = cv.w * 0.524;
      for (var t = 0; t < 28; t++) {
        var tx = crownX + (t + 0.5) * (crownW / 28);
        var tall = t % 4 === 0 ? 58 : (t % 2 === 0 ? 40 : 26);
        cv.rect(tx - 4.5, cv.h * 0.048 + (58 - tall) * 0.5, 9, tall);
      }
      cv.diamondField(crownX + 10, cv.h * 0.132, crownW - 20, cv.h * 0.092, 26, 3, function (u) {
        return 0.58 + 0.34 * Math.sin(u * Math.PI);
      });

      /* Lower Apron Lace Band (casts delicate dotted light right onto the right page caption!) */
      cv.diamondField(cv.w * 0.23, cv.h * 0.868, cv.w * 0.54, cv.h * 0.102, 26, 3, function (u) {
        return 0.52 + 0.38 * Math.sin(u * Math.PI);
      });
    }, maxAniso);
    layer1Group.add(l1Filigree.group);
    hitTargets.push(l1Filigree.hitMesh);

    /* Delicate champagne-gold hairline lintel accents on Layer 1 portal bevels */
    var l1TopBar = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.015, 0.036), goldFoilMat);
    l1TopBar.position.set(0, 1.246, 0.002);
    layer1Group.add(l1TopBar);
    var l1BotBar = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.015, 0.036), goldFoilMat);
    l1BotBar.position.set(0, 0.234, 0.002);
    layer1Group.add(l1BotBar);
    var l1Crest = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.018, 0.036), goldFoilMat);
    l1Crest.position.set(0, 1.704, 0.002);
    layer1Group.add(l1Crest);

    /* =========================================================================
       LAYER 2 (z = +0.58): Angled V-Folded Workshop Joinery Fretwork Wings + Perforated Scale Bridge
       ========================================================================= */
    var layer2Group = new THREE.Group();
    layer2Group.position.set(0, 0, 0.58);
    pivot.add(layer2Group);

    var leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-1.19, 0, 0);
    layer2Group.add(leftWingPivot);

    var rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(1.19, 0, 0);
    layer2Group.add(rightWingPivot);

    var wingW = 0.72, wingH = 1.56;
    var lwChassis = new THREE.Mesh(
      createCutoutWallGeo(THREE, [[0, 0], [wingW, 0], [wingW, wingH - 0.06], [0, wingH]], [[0.045, 0.07, wingW - 0.045, wingH - 0.11]], 0.022, 0.0034),
      cardL2Mat
    );
    lwChassis.castShadow = true;
    lwChassis.receiveShadow = true;
    leftWingPivot.add(lwChassis);

    var rwChassis = new THREE.Mesh(
      createCutoutWallGeo(THREE, [[-wingW, 0], [0, 0], [0, wingH], [-wingW, wingH - 0.06]], [[-wingW + 0.045, 0.07, -0.045, wingH - 0.11]], 0.022, 0.0034),
      cardL2Mat
    );
    rwChassis.castShadow = true;
    rwChassis.receiveShadow = true;
    rightWingPivot.add(rwChassis);

    function drawJoineryWing(ctx, cv) {
      /* 4 stacked rows of interlocking orthogonal workshop joinery fretwork + interleaved halftone diamond ribbons */
      var padX = cv.w * 0.065, padY = cv.h * 0.055, innerW = cv.w * 0.87, innerH = cv.h * 0.89;
      var bands = 4;
      var bandH = innerH / bands;
      for (var b = 0; b < bands; b++) {
        var by = padY + b * bandH;
        var cellW = innerW * 0.485;
        cv.joineryBlock(padX, by + 5, cellW, bandH * 0.62);
        cv.joineryBlock(padX + innerW - cellW, by + 5, cellW, bandH * 0.62);
        cv.diamondField(padX + 4, by + bandH * 0.69, innerW - 8, bandH * 0.27, 10, 2, function (u) {
          return 0.64 + 0.30 * Math.sin(u * Math.PI);
        });
      }
    }
    var lwFil = createFiligreeSheetGroup(THREE, wingW - 0.03, wingH - 0.04, 0.018, "#efe4d0", "#fff9ec", drawJoineryWing, maxAniso);
    lwFil.group.position.set(wingW * 0.5, 0.02, 0);
    leftWingPivot.add(lwFil.group);
    hitTargets.push(lwFil.hitMesh);

    var rwFil = createFiligreeSheetGroup(THREE, wingW - 0.03, wingH - 0.04, 0.018, "#efe4d0", "#fff9ec", drawJoineryWing, maxAniso);
    rwFil.group.position.set(-wingW * 0.5, 0.02, 0);
    rightWingPivot.add(rwFil.group);
    hitTargets.push(rwFil.hitMesh);

    /* Upper carved drafting bridge uniting the V-folded wings */
    var l2BridgeFil = createFiligreeSheetGroup(THREE, 2.28, 0.34, 0.018, "#efe4d0", "#fff9ec", function (ctx, cv) {
      cv.diamondField(cv.w * 0.04, cv.h * 0.14, cv.w * 0.92, cv.h * 0.72, 34, 3, function (u, v) {
        return 0.58 + 0.34 * Math.sin(u * Math.PI * 4) * (0.72 + 0.28 * v);
      });
    }, maxAniso);
    l2BridgeFil.group.position.set(0, 1.30, 0);
    layer2Group.add(l2BridgeFil.group);

    /* =========================================================================
       LAYER 3 (z = +0.28): Suspended Trace-Node & Faceted Diamond Compass Filigree Curtain
       ========================================================================= */
    var layer3Group = new THREE.Group();
    layer3Group.position.set(0, 0, 0.28);
    pivot.add(layer3Group);

    var l3Outer = [
      [-1.22, 0], [1.22, 0], [1.22, 1.56], [0.96, 1.68], [-0.96, 1.68], [-1.22, 1.56]
    ];
    var l3Holes = [
      chamferHolePoly(-0.74, 0.22, 0.74, 1.26, 0.16),
      [-1.16, 0.09, -0.79, 1.48],
      [0.79, 0.09, 1.16, 1.48],
      [-0.73, 1.31, 0.73, 1.62]
    ];
    var l3Chassis = new THREE.Mesh(createCutoutWallGeo(THREE, l3Outer, l3Holes, 0.024, 0.0036), cardL3Mat);
    l3Chassis.castShadow = true;
    l3Chassis.receiveShadow = true;
    l3Chassis.name = "popup-window";
    layer3Group.add(l3Chassis);
    hitTargets.push(l3Chassis);

    var l3Fil = createFiligreeSheetGroup(THREE, 2.40, 1.64, 0.020, "#e4d5ba", "#fff7e6", function (ctx, cv) {
      cv.chamferRect(cv.w * 0.19, cv.h * 0.22, cv.w * 0.62, cv.h * 0.64, 68);

      [cv.w * 0.092, cv.w * 0.908].forEach(function (cx) {
        [cv.h * 0.26, cv.h * 0.53, cv.h * 0.80].forEach(function (cy) {
          cv.diamond(cx, cy, 48, 58);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(cx, cy - 27); ctx.lineTo(cx + 23, cy);
          ctx.lineTo(cx, cy + 27); ctx.lineTo(cx - 23, cy);
          ctx.closePath(); ctx.fill();
          cv.diamond(cx, cy, 12, 14);
        });
        cv.diamondField(cx - 72, cv.h * 0.09, 144, cv.h * 0.84, 7, 28, function (u) {
          var distCenter = Math.abs(u - 0.5) * 2;
          return distCenter > 0.42 ? 0.80 : 0.0;
        });
      });

      for (var k = 0; k < 24; k++) {
        var kx = cv.w * 0.16 + (k + 0.5) * (cv.w * 0.68 / 24);
        cv.chevronSlot(kx, cv.h * 0.088, 44, 8.5, (k % 2 === 0 ? 1 : -1) * 0.68);
        cv.diamond(kx, cv.h * 0.156, 9, 9);
      }
      cv.diamondField(cv.w * 0.20, cv.h * 0.885, cv.w * 0.60, cv.h * 0.08, 28, 2, function () { return 0.78; });
    }, maxAniso);
    layer3Group.add(l3Fil.group);
    hitTargets.push(l3Fil.hitMesh);

    /* =========================================================================
       LAYER 4 (z = -0.04): Inner Chamber Portal + Hollow Ch01 Sanctuary / Recessed Ch02-04 Display
       ========================================================================= */
    var layer4Group = new THREE.Group();
    layer4Group.position.set(0, 0, -0.04);
    pivot.add(layer4Group);

    var l4Chassis = new THREE.Mesh(
      createCutoutWallGeo(
        THREE,
        [[-1.18, 0], [1.18, 0], [1.18, 1.56], [-1.18, 1.56]],
        [chamferHolePoly(-0.79, 0.21, 0.79, 1.25, 0.10), [-1.12, 0.11, -0.84, 1.46], [0.84, 0.11, 1.12, 1.46]],
        0.026, 0.0035
      ),
      cardL4Mat
    );
    l4Chassis.castShadow = true;
    l4Chassis.receiveShadow = true;
    l4Chassis.name = "popup-window";
    layer4Group.add(l4Chassis);
    hitTargets.push(l4Chassis);

    var l4Fil = createFiligreeSheetGroup(THREE, 2.32, 1.52, 0.018, "#d7c3a1", "#f8efe0", function (ctx, cv) {
      cv.rect(cv.w * 0.155, cv.h * 0.165, cv.w * 0.69, cv.h * 0.70);
      [cv.w * 0.028, cv.w * 0.858].forEach(function (bx) {
        for (var col = 0; col < 4; col++) {
          var sx = bx + col * (cv.w * 0.028);
          cv.rect(sx, cv.h * 0.08, 10, cv.h * 0.84);
        }
        cv.diamondField(bx - 4, cv.h * 0.07, cv.w * 0.114, cv.h * 0.86, 5, 26, function (u, v) {
          return 0.62 + 0.28 * Math.cos(v * Math.PI * 6);
        });
      });
      cv.diamondField(cv.w * 0.16, cv.h * 0.05, cv.w * 0.68, cv.h * 0.09, 30, 2, function () { return 0.80; });
    }, maxAniso);
    layer4Group.add(l4Fil.group);
    hitTargets.push(l4Fil.hitMesh);

    /* Obsidian recessed optical bezel around aperture inside Layer 4 */
    var l4Bezel = new THREE.Mesh(
      createCutoutWallGeo(
        THREE,
        [[-0.84, 0.18], [0.84, 0.18], [0.84, 1.28], [-0.84, 1.28]],
        [chamferHolePoly(-0.78, 0.22, 0.78, 1.24, 0.08)],
        0.034, 0.003
      ),
      bezelMat
    );
    l4Bezel.position.z = -0.01;
    l4Bezel.castShadow = true;
    layer4Group.add(l4Bezel);

    /* Interactive Aperture Pane (HIDDEN on portfolio Ch01 so camera flies cleanly through hollow depth into Layers 5 & 6;
       ACTIVE on Ch02 live 429 VideoTexture and Ch03-04 blueprints!) */
    var popupArt = new THREE.Mesh(new THREE.PlaneGeometry(1.60, 1.04), artMat);
    popupArt.position.set(0, 0.73, -0.032);
    popupArt.name = "popup-window";
    layer4Group.add(popupArt);
    hitTargets.push(popupArt);

    /* =========================================================================
       LAYER 5 (z = -0.36): Warm Champagne-Sand Backstage Herringbone & Diamond Filigree Screen
       ========================================================================= */
    var layer5Group = new THREE.Group();
    layer5Group.position.set(0, 0, -0.36);
    pivot.add(layer5Group);

    var l5Chassis = new THREE.Mesh(
      createCutoutWallGeo(
        THREE,
        [[-1.14, 0], [1.14, 0], [1.14, 1.48], [0.74, 1.60], [-0.74, 1.60], [-1.14, 1.48]],
        [chamferHolePoly(-0.66, 0.20, 0.66, 1.18, 0.14), [-1.06, 0.11, -0.72, 1.42], [0.72, 0.11, 1.06, 1.42]],
        0.022, 0.0032
      ),
      cardL5Mat
    );
    l5Chassis.castShadow = true;
    l5Chassis.receiveShadow = true;
    layer5Group.add(l5Chassis);

    var l5Fil = createFiligreeSheetGroup(THREE, 2.24, 1.56, 0.018, "#c7ae87", "#f6e5c4", function (ctx, cv) {
      cv.chamferRect(cv.w * 0.21, cv.h * 0.23, cv.w * 0.58, cv.h * 0.62, 54);
      /* Crisp herringbone chevron & diamond lace covering left, right & top */
      for (var r = 0; r < 18; r++) {
        for (var c = 0; c < 18; c++) {
          var cx = cv.w * 0.04 + (c + 0.5) * (cv.w * 0.92 / 18);
          var cy = cv.h * 0.07 + (r + 0.5) * (cv.h * 0.86 / 18);
          if (cx > cv.w * 0.19 && cx < cv.w * 0.81 && cy > cv.h * 0.21 && cy < cv.h * 0.86) continue;
          cv.chevronSlot(cx, cy, 46, 10, (c % 2 === 0 ? 0.72 : -0.72));
        }
      }
      cv.diamondField(cv.w * 0.22, cv.h * 0.055, cv.w * 0.56, cv.h * 0.13, 24, 3, function () { return 0.76; });
    }, maxAniso);
    layer5Group.add(l5Fil.group);

    /* =========================================================================
       LAYER 6 (z = -0.66): Velvet-Bronze Backlit Sanctuary Frame + Luminous Perimeter Micro-Lace
       Calm obsidian-bronze velvet core keeps floating 「工匠」 crystal-clear while golden rear backlight
       glows through the fine diamond perimeter lace during Beat 5 push-through & orbiting!
       ========================================================================= */
    var layer6Group = new THREE.Group();
    layer6Group.position.set(0, 0, -0.66);
    pivot.add(layer6Group);

    var l6Fil = createFiligreeSheetGroup(THREE, 2.18, 1.50, 0.020, "#241d16", "#e4c284", function (ctx, cv) {
      /* Perimeter diamond micro-lace halo framing a serene velvet-bronze central sanctuary */
      cv.diamondField(cv.w * 0.04, cv.h * 0.06, cv.w * 0.92, cv.h * 0.88, 34, 24, function (u, v) {
        var dx = Math.abs(u - 0.5) * 2;
        var dy = Math.abs(v - 0.5) * 2;
        var edgeDist = Math.max(dx, dy);
        if (edgeDist < 0.54) return 0; /* Keep central sanctuary calm for high-contrast golden 「工匠」 */
        return Math.min(0.84, (edgeDist - 0.50) * 1.9);
      });
      /* Delicate mitered architectural sight-ticks around the sanctuary perimeter */
      for (var t = 0; t < 16; t++) {
        var tx = cv.w * 0.24 + (t + 0.5) * (cv.w * 0.52 / 16);
        cv.diamond(tx, cv.h * 0.225, 6.5, 6.5);
        cv.diamond(tx, cv.h * 0.775, 6.5, 6.5);
      }
    }, maxAniso);
    layer6Group.add(l6Fil.group);

    /* Subtle warm sunlit parchment backdrop glow plane just behind Layer 6 so perimeter lace glows golden! */
    var backGlowC = document.createElement("canvas");
    backGlowC.width = 512; backGlowC.height = 384;
    var bgCtx = backGlowC.getContext("2d");
    var bgGrad = bgCtx.createRadialGradient(256, 192, 24, 256, 192, 260);
    bgGrad.addColorStop(0.0, "#19130d");
    bgGrad.addColorStop(0.42, "#352617");
    bgGrad.addColorStop(0.76, "#b48640");
    bgGrad.addColorStop(1.0, "#f2cf84");
    bgCtx.fillStyle = bgGrad;
    bgCtx.fillRect(0, 0, 512, 384);
    var backGlowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.10, 1.42),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(backGlowC), side: THREE.DoubleSide })
    );
    backGlowMesh.position.set(0, 0.75, -0.06);
    layer6Group.add(backGlowMesh);

    /* Warm gold & restrained titanium rear chamber lights shining forward through all 6 carved layers! */
    var chamberLight = new THREE.PointLight(0xffcf82, 0, 5.4, 1.45);
    chamberLight.position.set(-0.24, 0.84, -0.82);
    pivot.add(chamberLight);

    var chamberRimLight = new THREE.PointLight(0x9ec8e8, 0, 5.0, 1.55);
    chamberRimLight.position.set(0.42, 1.02, -0.78);
    pivot.add(chamberRimLight);

    /* =========================================================================
       CARVED V-GUSSET SIDE BUTTRESSES & SLOTTED ACCORDION FLOOR TRACKS
       ========================================================================= */
    var gussetGroup = new THREE.Group();
    pivot.add(gussetGroup);
    var gussetGeo = createCutoutWallGeo(
      THREE,
      [[-0.66, 0], [0.86, 0], [0.68, 0.68], [-0.48, 0.78]],
      [
        chamferHolePoly(-0.34, 0.14, -0.02, 0.52, 0.06),
        chamferHolePoly(0.10, 0.14, 0.44, 0.48, 0.06)
      ],
      0.015, 0.0022
    );
    [-1.16, 1.16].forEach(function (gx) {
      var strut = new THREE.Mesh(gussetGeo, cardL3Mat);
      strut.rotation.y = Math.PI / 2;
      strut.position.set(gx, 0, 0.10);
      strut.castShadow = true;
      strut.receiveShadow = true;
      gussetGroup.add(strut);
    });

    var baseRail = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.016, 1.56), cardL4Mat[0]);
    baseRail.position.set(0, 0.008, 0.10);
    baseRail.receiveShadow = true;
    gussetGroup.add(baseRail);

    var layerNodes = [
      { node: layer1Group, z: 0.86, lag: 0.00 },
      { node: layer2Group, z: 0.58, lag: 0.04 },
      { node: layer3Group, z: 0.28, lag: 0.08 },
      { node: layer4Group, z: -0.04, lag: 0.11 },
      { node: layer5Group, z: -0.36, lag: 0.14 },
      { node: layer6Group, z: -0.66, lag: 0.17 }
    ];

    var foldState = 0;
    function setFold(rawRatio) {
      /* Allow subtle physical overshoot up to ~1.08 for crisp heavy-cardstock lock rebound! */
      var r = Math.max(0, Math.min(1.12, rawRatio));
      foldState = Math.min(1, r);
      for (var i = 0; i < layerNodes.length; i++) {
        var ln = layerNodes[i];
        var localF = r <= 0 ? 0 : Math.max(0, Math.min(1.10, (r - ln.lag * 0.45) / (1 - ln.lag * 0.45)));
        ln.node.position.z = ln.z * (0.04 + 0.96 * localF);
      }
      var wingAngle = 0.24 * Math.min(1.08, r);
      leftWingPivot.rotation.y = wingAngle;
      rightWingPivot.rotation.y = -wingAngle;
      gussetGroup.scale.z = 0.05 + 0.95 * Math.min(1.06, r);
      gussetGroup.scale.y = Math.max(0.04, Math.min(1.04, r));
    }

    function updateLight(elapsed, chIdx, active) {
      if (!active) {
        chamberLight.intensity = 0;
        chamberRimLight.intensity = 0;
        return;
      }
      var warmHex = (chIdx === 3 || chIdx === 4) ? 0xa4cce6 : 0xffd082;
      chamberLight.color.lerp(new THREE.Color(warmHex), 0.08);
      var breathe = 1.65 + 0.34 * Math.sin(elapsed * 1.15);
      chamberLight.intensity = breathe * foldState;
      chamberRimLight.intensity = (0.78 + 0.18 * Math.cos(elapsed * 0.88)) * foldState;
    }

    setFold(0);
    return {
      pivot: pivot,
      popupArt: popupArt,
      l4Bezel: l4Bezel,
      hitTargets: hitTargets,
      layerCount: layerNodes.length,
      setFold: setFold,
      updateLight: updateLight
    };
  }

  /* ---------- 3D Tech-Particle Convergence Forming 「工匠」 Inside the Unfolded Papercraft ---------- */
  function buildCraftsmanParticles(THREE, gsap) {
    var group = new THREE.Group();
    group.visible = false;

    /* Sample crisp stroke + edge points of 「工匠」 after fonts are ready */
    var cw = 640, ch = 300;
    var scan = document.createElement("canvas");
    scan.width = cw; scan.height = ch;
    var sctx = scan.getContext("2d");
    sctx.clearRect(0, 0, cw, ch);
    sctx.fillStyle = "#ffffff";
    sctx.font = "900 228px " + SANS_FONT;
    sctx.textAlign = "center";
    sctx.textBaseline = "middle";
    sctx.fillText("工匠", cw / 2, ch / 2 + 8);
    var img = sctx.getImageData(0, 0, cw, ch).data;

    var rawPts = [];
    var step = 3;
    for (var y = 6; y < ch - 6; y += step) {
      for (var x = 6; x < cw - 6; x += step) {
        var a = img[(y * cw + x) * 4 + 3];
        if (a < 130) continue;
        var aL = img[(y * cw + (x - step)) * 4 + 3];
        var aR = img[(y * cw + (x + step)) * 4 + 3];
        var aU = img[((y - step) * cw + x) * 4 + 3];
        var aD = img[((y + step) * cw + x) * 4 + 3];
        var isEdge = (aL < 95 || aR < 95 || aU < 95 || aD < 95);
        rawPts.push({ x: x, y: y, isEdge: isEdge });
      }
    }

    /* Rich, solid-stroke glyph sampling (~2250 crisp gold core + titanium rim particles) */
    var edgePts = rawPts.filter(function (p) { return p.isEdge; });
    var fillPts = rawPts.filter(function (p) { return !p.isEdge; });
    var maxFill = Math.max(1150, 2250 - edgePts.length);
    var stride = fillPts.length > maxFill ? fillPts.length / maxFill : 1;
    var glyphPts = edgePts.slice();
    for (var fi = 0; fi < fillPts.length; fi += stride) {
      glyphPts.push(fillPts[Math.floor(fi)]);
    }

    var escortCount = 86;
    var totalCount = glyphPts.length + escortCount;
    var targets = new Float32Array(totalCount * 3);
    var starts = new Float32Array(totalCount * 3);
    var positions = new Float32Array(totalCount * 3);
    var colors = new Float32Array(totalCount * 3);
    var orders = new Float32Array(totalCount);
    var seeds = new Float32Array(totalCount * 4);

    var seedN = 8821;
    function rnd() {
      seedN = (seedN * 1664525 + 1013904223) % 4294967296;
      return seedN / 4294967296;
    }

    var goldA = new THREE.Color(0xfce39e);
    var goldB = new THREE.Color(0xe5b75f);
    var titaniumA = new THREE.Color(0xbce0f7);
    var titaniumB = new THREE.Color(0x8bb9d9);
    var tmpColor = new THREE.Color();

    for (var i = 0; i < totalCount; i++) {
      var isEscort = i >= glyphPts.length;
      var tx, ty, tz, ord, edgeFlag = false;
      if (!isEscort) {
        var gp = glyphPts[i];
        edgeFlag = gp.isEdge;
        tx = ((gp.x - cw * 0.5) / (cw * 0.5)) * 0.54;
        ty = 0.56 + ((ch * 0.5 - gp.y) / (ch * 0.5)) * 0.25;
        tz = 0.44 + (edgeFlag ? 0.032 : 0.0) + (rnd() - 0.5) * 0.016;
        /* Left char 「工」 writes 0.00 -> 0.48, right char 「匠」 writes 0.40 -> 0.94 */
        if (tx < 0) {
          ord = ((tx + 0.54) / 0.54) * 0.38 + ((0.81 - ty) / 0.50) * 0.10;
        } else {
          ord = 0.42 + (tx / 0.54) * 0.38 + ((0.81 - ty) / 0.50) * 0.14;
        }
        ord = Math.max(0, Math.min(0.95, ord));
      } else {
        var ang = rnd() * Math.PI * 2;
        var rad = 0.56 + rnd() * 0.30;
        tx = Math.cos(ang) * rad * 1.10;
        ty = 0.56 + Math.sin(ang) * rad * 0.48;
        tz = 0.34 + (rnd() - 0.5) * 0.34;
        ord = rnd();
      }
      targets[i * 3] = tx;
      targets[i * 3 + 1] = ty;
      targets[i * 3 + 2] = tz;
      orders[i] = ord;

      /* Scattered starting cloud drifting inside the papercraft chamber & lamp volume */
      var sa = rnd() * Math.PI * 2;
      var sr = 0.55 + rnd() * 1.15;
      starts[i * 3] = tx * 0.35 + Math.cos(sa) * sr;
      starts[i * 3 + 1] = 0.22 + rnd() * 1.38;
      starts[i * 3 + 2] = 0.12 + (rnd() - 0.35) * 0.95;

      positions[i * 3] = starts[i * 3];
      positions[i * 3 + 1] = starts[i * 3 + 1];
      positions[i * 3 + 2] = starts[i * 3 + 2];

      seeds[i * 4] = rnd() * Math.PI * 2;
      seeds[i * 4 + 1] = 0.65 + rnd() * 0.85;
      seeds[i * 4 + 2] = (rnd() - 0.5) * 2;
      seeds[i * 4 + 3] = isEscort ? 1 : (edgeFlag ? 2 : 0);

      if (isEscort) {
        tmpColor.copy(rnd() < 0.62 ? goldB : titaniumB);
      } else if (edgeFlag) {
        tmpColor.copy(rnd() < 0.58 ? titaniumA : goldA);
      } else {
        tmpColor.copy(goldA).lerp(goldB, rnd() * 0.65);
      }
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }

    /* Crisp tight radial pinpoint sprite so 「工匠」 reads razor-clear, never as blurry blobs */
    var dotC = document.createElement("canvas");
    dotC.width = dotC.height = 64;
    var dctx = dotC.getContext("2d");
    var dgrad = dctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    dgrad.addColorStop(0.0, "rgba(255, 254, 248, 1.0)");
    dgrad.addColorStop(0.28, "rgba(255, 246, 224, 0.95)");
    dgrad.addColorStop(0.55, "rgba(255, 232, 185, 0.28)");
    dgrad.addColorStop(1.0, "rgba(255, 220, 165, 0.0)");
    dctx.fillStyle = dgrad;
    dctx.fillRect(0, 0, 64, 64);

    var ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    ptsGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    var ptsMat = new THREE.PointsMaterial({
      size: 0.056,
      map: new THREE.CanvasTexture(dotC),
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var points = new THREE.Points(ptsGeo, ptsMat);
    points.frustumCulled = false;
    group.add(points);

    /* Delicate tech filaments tracing glyph contour connections during convergence */
    var pairIdx = [];
    var maxPairs = 340;
    var edgeLimit = Math.min(edgePts.length, glyphPts.length);
    for (var a = 0; a < edgeLimit && pairIdx.length < maxPairs * 2; a += 2) {
      var ax = targets[a * 3], ay = targets[a * 3 + 1];
      var bestB = -1, bestD = 0.095;
      for (var b = a + 1; b < Math.min(edgeLimit, a + 28); b++) {
        var d = Math.hypot(targets[b * 3] - ax, targets[b * 3 + 1] - ay);
        if (d > 0.018 && d < bestD) { bestD = d; bestB = b; }
      }
      if (bestB >= 0) { pairIdx.push(a, bestB); }
    }
    var linePositions = new Float32Array(pairIdx.length * 3);
    var lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    var lineMat = new THREE.LineBasicMaterial({
      color: 0xb7d9f2,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var lines = new THREE.LineSegments(lineGeo, lineMat);
    lines.frustumCulled = false;
    group.add(lines);

    var sigState = { progress: 0, opacity: 0, phase: "hidden" };
    var sigTween = null;

    function update(elapsed) {
      if (!group.visible) return;
      var prog = sigState.progress;
      ptsMat.opacity = sigState.opacity;

      /* Filaments peak cleanly during active convergence (0.2..0.85), then settle into quiet architectural outline */
      var linePeak = Math.sin(Math.min(1, prog) * Math.PI);
      lineMat.opacity = sigState.opacity * (0.11 + 0.30 * linePeak);

      for (var i = 0; i < totalCount; i++) {
        var ix = i * 3;
        var kind = seeds[i * 4 + 3];
        var ph = seeds[i * 4];
        var spd = seeds[i * 4 + 1];
        var swirlSign = seeds[i * 4 + 2];

        if (kind === 1) {
          /* Sparse orbiting escort motes gently circling formed 「工匠」 */
          var ang = ph + elapsed * 0.24 * spd;
          var rx = 0.70 + 0.12 * Math.sin(ph * 2.1);
          var ry = 0.34 + 0.06 * Math.cos(ph * 1.7);
          positions[ix] = Math.cos(ang) * rx;
          positions[ix + 1] = 0.56 + Math.sin(ang) * ry;
          positions[ix + 2] = 0.38 + Math.sin(ang * 1.6) * 0.14;
          continue;
        }

        /* Staggered smooth write-in per stroke order */
        var ord = orders[i];
        var localP = Math.max(0, Math.min(1, (prog * 1.48 - ord * 0.50) / 0.56));
        /* Cubic ease-out with subtle helical convergence swirl */
        var ease = 1 - Math.pow(1 - localP, 3);
        var swirl = (1 - ease) * Math.sin(localP * Math.PI) * 0.16 * swirlSign;
        var breatheX = ease * Math.sin(elapsed * 1.25 * spd + ph) * 0.0028;
        var breatheY = ease * Math.cos(elapsed * 1.05 * spd + ph) * 0.0028;

        positions[ix] = starts[ix] + (targets[ix] - starts[ix]) * ease + swirl + breatheX;
        positions[ix + 1] = starts[ix + 1] + (targets[ix + 1] - starts[ix + 1]) * ease + Math.abs(swirl) * 0.42 + breatheY;
        positions[ix + 2] = starts[ix + 2] + (targets[ix + 2] - starts[ix + 2]) * ease + Math.sin(localP * Math.PI) * 0.09;
      }
      ptsGeo.attributes.position.needsUpdate = true;

      for (var k = 0; k < pairIdx.length; k++) {
        var pid = pairIdx[k] * 3;
        var lid = k * 3;
        linePositions[lid] = positions[pid];
        linePositions[lid + 1] = positions[pid + 1];
        linePositions[lid + 2] = positions[pid + 2];
      }
      lineGeo.attributes.position.needsUpdate = true;
    }

    function play(instant) {
      if (sigTween) { sigTween.kill(); sigTween = null; }
      group.visible = true;
      if (instant || !gsap) {
        sigState.progress = 1;
        sigState.opacity = 0.96;
        sigState.phase = "formed";
        update(performance.now() * 0.001);
        return;
      }
      sigState.progress = 0;
      sigState.opacity = 0;
      sigState.phase = "assembling";
      sigTween = gsap.timeline({
        onComplete: function () {
          sigState.progress = 1;
          sigState.opacity = 0.96;
          sigState.phase = "formed";
          sigTween = null;
        }
      });
      sigTween.to(sigState, { opacity: 0.98, duration: 0.42, ease: "power2.out" }, 0)
        .to(sigState, { progress: 1, duration: 2.15, ease: "power2.inOut" }, 0.04);
    }

    function hide() {
      if (sigTween) { sigTween.kill(); sigTween = null; }
      sigState.progress = 0;
      sigState.opacity = 0;
      sigState.phase = "hidden";
      group.visible = false;
    }

    return {
      group: group,
      play: play,
      hide: hide,
      update: update,
      getState: function () { return sigState.phase; },
      dispose: function () {
        if (sigTween) { sigTween.kill(); sigTween = null; }
      }
    };
  }

  export function createBook(THREE, replayImg, ui) {
    const { webglHost, stageShell, markInteracted, syncUI, goToChapter, enterDeepScene } = ui;
    const edition = ui.edition === "platform" ? "platform" : "portfolio";
    const activeChapters = edition === "platform" ? CHAPTERS : PORTFOLIO_CHAPTERS;
    const gsap = window.gsap;
    let activeTween;
    var w = webglHost.clientWidth || 960;
    var h = webglHost.clientHeight || 640;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060608);
    scene.fog = new THREE.FogExp2(0x060608, 0.032);

    var camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 60);
    var camDefaultPos = edition === "portfolio" ? { x: 0, y: 5.58, z: 5.96 } : { x: 0, y: 5.75, z: 6.15 };
    var camDefaultTarget = edition === "portfolio" ? { x: 0, y: 0.46, z: -0.20 } : { x: 0, y: 0.24, z: -0.05 };
    var camClosedPos = edition === "portfolio" ? { x: 0.08, y: 5.56, z: 6.24 } : { x: 0.06, y: 5.65, z: 6.42 };
    var camClosedTarget = edition === "portfolio" ? { x: -0.24, y: 0.64, z: -0.36 } : { x: -0.24, y: 0.54, z: -0.32 };
    var camState = {
      px: camClosedPos.x, py: camClosedPos.y, pz: camClosedPos.z,
      tx: camClosedTarget.x, ty: camClosedTarget.y, tz: camClosedTarget.z,
      fov: 32
    };
    camera.position.set(camState.px, camState.py, camState.pz);
    camera.lookAt(camState.tx, camState.ty, camState.tz);

    var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.physicallyCorrectLights = false;
    webglHost.innerHTML = "";
    webglHost.appendChild(renderer.domElement);

    var maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 8;
    var studioEnvRT = createStudioEnvironment(THREE, renderer);
    scene.environment = studioEnvRT.texture;

    /* ---------- Precision Lighting Rig ---------- */
    var hemi = new THREE.HemisphereLight(0xded2be, 0x0b0a0c, 0.22);
    scene.add(hemi);

    var keySpot = new THREE.SpotLight(0xffda9e, 3.9, 26, Math.PI * 0.27, 0.72, 1.04);
    var defaultSpotPos = new THREE.Vector3(-1.60, 2.08, -1.16);
    keySpot.position.copy(defaultSpotPos);
    var defaultSpotTarget = new THREE.Vector3(0.18, 0.22, 0.12);
    keySpot.target.position.copy(defaultSpotTarget);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.width = 2048;
    keySpot.shadow.mapSize.height = 2048;
    keySpot.shadow.camera.near = 0.5;
    keySpot.shadow.camera.far = 10.5;
    keySpot.shadow.bias = -0.00018;
    keySpot.shadow.normalBias = 0.008;
    keySpot.shadow.radius = 1.15;
    scene.add(keySpot);
    scene.add(keySpot.target);

    var keyFill = new THREE.DirectionalLight(0xffeed4, 0.24);
    keyFill.position.set(2.4, 5.2, 4.4);
    scene.add(keyFill);

    /* Restrained cool steel-titanium grazing rim light for precision bevels */
    var rimLight = new THREE.DirectionalLight(0x9bbad1, 0.48);
    rimLight.position.set(5.4, 3.6, -4.6);
    scene.add(rimLight);

    /* Dedicated optical slice light used for high-tech opening sweep across beveled spine & foil */
    var sliceLight = new THREE.PointLight(0xb2d4ec, 0, 10, 1.5);
    sliceLight.position.set(-2.6, 1.25, 1.8);
    scene.add(sliceLight);

    /* ---------- Architectural Reading Desk & Inlaid Leather Blotter ---------- */
    var deskGeo = new THREE.PlaneGeometry(26, 22);
    var deskMat = new THREE.MeshStandardMaterial({
      map: createDeskTexture(THREE, maxAniso),
      roughness: 0.88,
      metalness: 0.06,
      envMapIntensity: 0.45
    });
    var desk = new THREE.Mesh(deskGeo, deskMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -0.025;
    desk.receiveShadow = true;
    scene.add(desk);

    /* Beveled obsidian leather archive blotter mat with inlaid gilt hairline border */
    var blotterBase = new THREE.Mesh(
      createRoundedRectGeo(THREE, 8.2, 6.4, 0.028, 0.16, 0.008),
      new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.72, metalness: 0.12, envMapIntensity: 0.6 })
    );
    blotterBase.position.set(-0.18, -0.012, -0.46);
    blotterBase.receiveShadow = true;
    scene.add(blotterBase);

    var blotterTop = new THREE.Mesh(
      new THREE.PlaneGeometry(7.96, 6.16),
      new THREE.MeshStandardMaterial({
        map: createBlotterTexture(THREE, maxAniso),
        roughness: 0.82,
        metalness: 0.08,
        envMapIntensity: 0.55
      })
    );
    blotterTop.rotation.x = -Math.PI / 2;
    blotterTop.position.set(-0.18, 0.003, -0.46);
    blotterTop.receiveShadow = true;
    scene.add(blotterTop);

    /* Soft grounded AO shadows under book and lamp base */
    var groundAOTex = createGroundAOTexture(THREE);
    var bookAO = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 5.1),
      new THREE.MeshBasicMaterial({ map: groundAOTex, transparent: true, opacity: 0.62, depthWrite: false })
    );
    bookAO.rotation.x = -Math.PI / 2;
    bookAO.position.set(0.05, 0.005, 0.04);
    scene.add(bookAO);

    var lampAO = new THREE.Mesh(
      new THREE.PlaneGeometry(1.65, 1.65),
      new THREE.MeshBasicMaterial({ map: groundAOTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    lampAO.rotation.x = -Math.PI / 2;
    lampAO.position.set(-2.18, 0.005, -2.52);
    scene.add(lampAO);

    /* Original CNC-machined precision cantilever optical lamp */
    const lamp = buildReadingLamp(THREE, scene, keySpot);

    /* ---------- Two-Layer CSS-Driven Scene & Theme Palette ---------- */
    let palette;
    function readPalette() {
      const style = getComputedStyle(stageShell);
      const value = name => style.getPropertyValue(name).trim();
      const num = (name, fallback) => {
        const parsed = parseFloat(value(name));
        return Number.isFinite(parsed) ? parsed : fallback;
      };
      palette = {
        power: num("--key-power", 3.9),
        haze: num("--haze", 0.14),
        rimPower: num("--rim-power", 0.45),
        key: new THREE.Color(value("--scene-key") || "#ffda9e"),
        rim: new THREE.Color(value("--lamp-rim") || "#9bbad1"),
        paper: new THREE.Color(value("--archive-paper") || "#faf4e6"),
        cloth: new THREE.Color(value("--archive-cloth") || "#17171b"),
        dust: new THREE.Color(value("--dust") || "#ffe7bc"),
        surround: new THREE.Color(value("--gallery-black") || "#0a0a0c")
      };
    }
    const watcher = new MutationObserver(readPalette);
    watcher.observe(stageShell, { attributes: true, attributeFilter: ["data-scene"] });
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    readPalette();
    keySpot.intensity = palette.power;
    keySpot.color.copy(palette.key);
    scene.background.copy(palette.surround);
    scene.fog.color.copy(scene.background);

    /* Pre-generate closed-cover textures immediately; defer interior chapter spreads until needed */
    var coverMaps = createCoverTextures(THREE, maxAniso, edition);
    var endpaperTex = createEndpaperTexture(THREE, maxAniso, edition);
    var pageEdgeTex = createPageEdgeTexture(THREE, maxAniso);
    var leftPaperSheetTex = createLeftPaperSheetTexture(THREE, maxAniso);
    var leftTexes = {};
    var rightTexes = {};
    var winTexes = {};
    var ch2VideoTex = null;
    function prepareChapter(ci) {
      if (leftTexes[ci]) return;
      leftTexes[ci] = createLeftPageTexture(THREE, activeChapters[ci], maxAniso);
      rightTexes[ci] = createRightPageTexture(THREE, activeChapters[ci], maxAniso, edition);
      winTexes[ci] = createWindowArtTexture(THREE, activeChapters[ci], replayImg, maxAniso, edition);
    }
    if (replayImg) prepareChapter(1);

    /* ---------- Physical 3D Luxury Monograph Assembly ---------- */
    var PAGE_W = 2.95;
    var PAGE_H = 3.82;
    var BLOCK_T = 0.24;
    var COVER_T = 0.082;
    var BOARD_W = PAGE_W + 0.14;
    var BOARD_H = PAGE_H + 0.16;
    var COVER_Y_CLOSED = COVER_T + BLOCK_T + COVER_T / 2;
    var COVER_Y_OPEN = COVER_T / 2;

    var bookGroup = new THREE.Group();
    bookGroup.position.set(-PAGE_W / 2, 0.016, 0);
    scene.add(bookGroup);

    var coverClothMat = new THREE.MeshStandardMaterial({
      color: 0x16171d,
      roughness: 0.62,
      metalness: 0.14,
      envMapIntensity: 0.85
    });
    var goldFoilMat = new THREE.MeshStandardMaterial({
      color: 0xdcb467,
      roughness: 0.24,
      metalness: 0.90,
      envMapIntensity: 1.45
    });
    var pageEdgeMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTex,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.35
    });
    var endpaperMat = new THREE.MeshStandardMaterial({
      map: endpaperTex,
      roughness: 0.82,
      metalness: 0.08,
      envMapIntensity: 0.55
    });
    var frontCoverFaceMat = new THREE.MeshStandardMaterial({
      map: coverMaps.map,
      roughnessMap: coverMaps.roughnessMap,
      metalnessMap: coverMaps.metalnessMap,
      bumpMap: coverMaps.bumpMap,
      bumpScale: 0.008,
      roughness: 1.0,
      metalness: 1.0,
      envMapIntensity: 1.45
    });

    /* Beveled Back Hardcover Board */
    var backBoardGeo = createBeveledBoardGeo(THREE, BOARD_W, BOARD_H, COVER_T, 0.075, 0.015);
    var backBoard = new THREE.Mesh(backBoardGeo, coverClothMat);
    backBoard.position.set(0, COVER_T / 2, 0);
    backBoard.castShadow = true;
    backBoard.receiveShadow = true;
    bookGroup.add(backBoard);

    /* Sculpted Rounded Monograph Spine with 4 Raised Gilded Binding Bands */
    var fullSpineH = BLOCK_T + COVER_T * 2;
    var spineGroup = new THREE.Group();
    spineGroup.position.set(0, fullSpineH / 2, 0);
    bookGroup.add(spineGroup);

    var spineRadius = fullSpineH / 2;
    var spineShellGeo = new THREE.CylinderGeometry(spineRadius, spineRadius, BOARD_H - 0.02, 36, 1, false, Math.PI, Math.PI);
    spineShellGeo.rotateX(Math.PI / 2);
    var spineShell = new THREE.Mesh(spineShellGeo, coverClothMat);
    spineShell.scale.x = 0.68;
    spineShell.castShadow = true;
    spineShell.receiveShadow = true;
    spineGroup.add(spineShell);

    /* Spine core fill so no gap ever shows at top/bottom */
    var spineCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, fullSpineH - 0.01, BOARD_H - 0.02),
      coverClothMat
    );
    spineCore.position.set(0.03, 0, 0);
    spineCore.castShadow = true;
    spineCore.receiveShadow = true;
    spineGroup.add(spineCore);

    /* 4 precision raised gilded spine bands seated flush on the curved leather spine */
    [-1.26, -0.44, 0.44, 1.26].forEach(function (bz) {
      var bandGeo = new THREE.TorusGeometry(spineRadius - 0.002, 0.012, 16, 40, Math.PI);
      bandGeo.rotateZ(Math.PI / 2);
      var band = new THREE.Mesh(bandGeo, goldFoilMat);
      band.position.set(0, 0, bz);
      band.scale.x = 0.695;
      spineGroup.add(band);
    });

    /* Subtle silk-gold bookmark ribbon peeking cleanly from lower spine edge */
    var ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.42, COVER_T + 0.04, PAGE_H / 2 - 0.04),
      new THREE.Vector3(0.48, COVER_T * 0.55, PAGE_H / 2 + 0.14),
      new THREE.Vector3(0.56, 0.016, PAGE_H / 2 + 0.34),
      new THREE.Vector3(0.64, 0.014, PAGE_H / 2 + 0.52)
    ]);
    var ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 20, 0.016, 8, false);
    ribbonGeo.scale(1.6, 0.25, 1.0);
    var ribbonMat = new THREE.MeshStandardMaterial({ color: 0xb88b3a, roughness: 0.42, metalness: 0.58, envMapIntensity: 1.1 });
    var ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.castShadow = true;
    bookGroup.add(ribbonMesh);

    /* Right Page Stack (physical striated page edges + subtly arched printed top surface!) */
    var rightBlockGroup = new THREE.Group();
    bookGroup.add(rightBlockGroup);

    var rightEdgeBox = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W, BLOCK_T, PAGE_H),
      pageEdgeMat
    );
    rightEdgeBox.position.set(PAGE_W / 2 + 0.02, COVER_T + BLOCK_T / 2, 0);
    rightEdgeBox.castShadow = true;
    rightEdgeBox.receiveShadow = true;
    rightBlockGroup.add(rightEdgeBox);

    var rightBlockTopMat = new THREE.MeshStandardMaterial({ map: rightTexes[1] || null, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.24 });
    var rightPageTop = new THREE.Mesh(createArchedPageGeo(THREE, PAGE_W, PAGE_H, "right"), rightBlockTopMat);
    rightPageTop.position.set(PAGE_W / 2 + 0.02, COVER_T + BLOCK_T + 0.004, 0);
    rightPageTop.receiveShadow = true;
    rightBlockGroup.add(rightPageTop);

    /* Left Page Stack (revealed cleanly atop opened front cover) */
    var leftBlock = new THREE.Group();
    leftBlock.position.set(-PAGE_W / 2 - 0.02, COVER_T, 0);
    leftBlock.visible = false;
    bookGroup.add(leftBlock);

    var leftEdgeBox = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W, BLOCK_T, PAGE_H),
      pageEdgeMat
    );
    leftEdgeBox.position.set(0, BLOCK_T / 2, 0);
    leftEdgeBox.castShadow = true;
    leftEdgeBox.receiveShadow = true;
    leftBlock.add(leftEdgeBox);

    var leftBlockTopMat = new THREE.MeshStandardMaterial({ map: leftTexes[1] || null, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.24 });
    var leftPageTop = new THREE.Mesh(createArchedPageGeo(THREE, PAGE_W, PAGE_H, "left"), leftBlockTopMat);
    leftPageTop.position.set(0, BLOCK_T + 0.004, 0);
    leftPageTop.receiveShadow = true;
    leftBlock.add(leftPageTop);

    /* Hinged Beveled Hardcover Front Cover (pivoted strictly on left spine x = 0) */
    var coverPivot = new THREE.Group();
    coverPivot.position.set(0, COVER_Y_CLOSED, 0);
    bookGroup.add(coverPivot);

    var frontCoverBoard = new THREE.Mesh(
      createBeveledBoardGeo(THREE, BOARD_W, BOARD_H, COVER_T, 0.075, 0.015),
      coverClothMat
    );
    frontCoverBoard.castShadow = true;
    frontCoverBoard.receiveShadow = true;
    frontCoverBoard.name = "front-cover";
    coverPivot.add(frontCoverBoard);

    /* Flush inset 2048x2640 gold-foil printed cover face sitting right inside the bevel */
    var frontCoverFace = new THREE.Mesh(
      new THREE.PlaneGeometry(BOARD_W - 0.06, BOARD_H - 0.06),
      frontCoverFaceMat
    );
    frontCoverFace.rotation.x = -Math.PI / 2;
    frontCoverFace.position.set(BOARD_W / 2, COVER_T / 2 + 0.0015, 0);
    frontCoverFace.receiveShadow = true;
    frontCoverFace.name = "front-cover";
    coverPivot.add(frontCoverFace);

    /* Flush 1536x1980 endpaper on underside of front cover */
    var endpaperFace = new THREE.Mesh(
      new THREE.PlaneGeometry(BOARD_W - 0.08, BOARD_H - 0.08),
      endpaperMat
    );
    endpaperFace.rotation.x = Math.PI / 2;
    endpaperFace.position.set(BOARD_W / 2, -COVER_T / 2 - 0.0015, 0);
    endpaperFace.receiveShadow = true;
    coverPivot.add(endpaperFace);

    /* Twin precision machined champagne-brass outer corner guards on front cover */
    [-1, 1].forEach(function (sz) {
      var claspA = new THREE.Mesh(new THREE.BoxGeometry(0.24, COVER_T + 0.006, 0.036), goldFoilMat);
      claspA.position.set(BOARD_W - 0.13, 0, sz * (BOARD_H / 2 - 0.022));
      coverPivot.add(claspA);
      var claspB = new THREE.Mesh(new THREE.BoxGeometry(0.036, COVER_T + 0.006, 0.24), goldFoilMat);
      claspB.position.set(BOARD_W - 0.022, 0, sz * (BOARD_H / 2 - 0.13));
      coverPivot.add(claspB);
    });

    var coverHitTargets = [frontCoverBoard, frontCoverFace];

    /* ---------- Curved Content-Carrying Turning Leaf ---------- */
    var leafSegsX = 32, leafSegsZ = 6;
    var leafFrontGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, leafSegsX, leafSegsZ);
    leafFrontGeo.rotateX(-Math.PI / 2);
    leafFrontGeo.translate(PAGE_W / 2, 0.005, 0);

    var leafBackGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, leafSegsX, leafSegsZ);
    leafBackGeo.rotateX(-Math.PI / 2);
    leafBackGeo.rotateZ(Math.PI);
    leafBackGeo.translate(PAGE_W / 2, -0.005, 0);

    var frontBase = new Float32Array(leafFrontGeo.attributes.position.array);
    var backBase = new Float32Array(leafBackGeo.attributes.position.array);

    var leafFrontMat = new THREE.MeshStandardMaterial({ map: rightTexes[1] || null, roughness: 0.90, metalness: 0.0, envMapIntensity: 0.24 });
    var leafBackMat = new THREE.MeshStandardMaterial({ map: leftTexes[1] || null, roughness: 0.90, metalness: 0.0, envMapIntensity: 0.24 });
    var leafFrontMesh = new THREE.Mesh(leafFrontGeo, leafFrontMat);
    var leafBackMesh = new THREE.Mesh(leafBackGeo, leafBackMat);
    leafFrontMesh.castShadow = true;
    leafFrontMesh.receiveShadow = true;
    leafBackMesh.castShadow = true;
    leafBackMesh.receiveShadow = true;

    var turnPivot = new THREE.Group();
    turnPivot.position.set(0.02, COVER_T + BLOCK_T + 0.022, 0);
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

    /* High-res 1024x256 moving contact shadow across gutter during turn */
    var shadowTex = createTurnShadowTexture(THREE);
    var turnShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, PAGE_H * 0.99),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0, depthWrite: false })
    );
    turnShadowMesh.rotation.x = -Math.PI / 2;
    turnShadowMesh.position.set(0, COVER_T + BLOCK_T + 0.038, 0);
    bookGroup.add(turnShadowMesh);

    /* ---------- Original 6-Layer Laser-Cut Filigree Papercraft Standing on Right Page ---------- */
    var artMat = new THREE.MeshStandardMaterial({
      map: winTexes[1] || null,
      roughness: 0.42,
      metalness: 0.05,
      emissive: new THREE.Color(0x141210),
      emissiveIntensity: 0.22,
      envMapIntensity: 0.45
    });
    var papercraft = buildPapercraftSculpture(THREE, goldFoilMat, artMat, maxAniso);
    var popupPivot = papercraft.pivot;
    popupPivot.position.set(PAGE_W / 2 + 0.04, COVER_T + BLOCK_T + 0.028, -0.32);
    popupPivot.visible = false;
    popupPivot.rotation.x = -Math.PI / 2;
    bookGroup.add(popupPivot);

    /* 3D Tech-Particle Convergence Forming 「工匠」 (portfolio opening edition only; floats inside hollow filigree depth!) */
    var craftsmanSig = edition === "portfolio" ? buildCraftsmanParticles(THREE, gsap) : null;
    if (craftsmanSig) {
      craftsmanSig.group.position.set(0, 0.02, -0.04);
      popupPivot.add(craftsmanSig.group);
    }

    var useHtmlSurfaces = Boolean(ui.onSurfaceMatrices);
    var staticLeftChapter = 1;
    var turnBackChapter = 1;
    var currentTurnBend = 0;

    function syncHollowPortal(chIdx) {
      /* On portfolio Chapter 01, Layer 4's portal stays genuinely HOLLOW so backlit Layers 5-6 shine through
         and the Beat 5 cinematic camera flies cleanly right through the filigree planes! */
      var showArtPane = edition === "platform" || chIdx !== 1;
      papercraft.popupArt.visible = showArtPane;
      if (papercraft.l4Bezel) papercraft.l4Bezel.visible = showArtPane;
    }

    function ensureChapter2VideoTexture() {
      if (ch2VideoTex || !ui.replayVideo) return ch2VideoTex;
      try {
        var vt = new THREE.VideoTexture(ui.replayVideo);
        vt.encoding = THREE.sRGBEncoding;
        vt.minFilter = THREE.LinearFilter;
        vt.magFilter = THREE.LinearFilter;
        vt.generateMipmaps = false;
        ch2VideoTex = vt;
      } catch (e) {
        ch2VideoTex = null;
      }
      return ch2VideoTex;
    }

    function syncChapter2Media(chIdx) {
      var vid = ui.replayVideo;
      if (!vid) return;
      if (chIdx === 2) {
        vid.muted = true;
        vid.loop = true;
        var p = vid.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
        ensureChapter2VideoTexture();
      } else if (!ui.inDeepScene) {
        try { vid.pause(); } catch (e) {}
      }
    }

    /* ---------- Raycaster + Smooth Interactive 3D Drag-Orbit ---------- */
    var raycaster = new THREE.Raycaster();
    var pointer = new THREE.Vector2(-9, -9);
    var hoveringWindow = false;
    var hoveringCover = false;
    var pullTiltExtra = 0;
    var orbitYaw = 0, targetOrbitYaw = 0;
    var orbitPitch = 0, targetOrbitPitch = 0;
    var orbitDragging = false;
    var dragMoved = false;
    var dragStartX = 0, dragStartY = 0;
    var dragOriginYaw = 0, dragOriginPitch = 0;
    var suppressNextClick = false;

    function updatePointer(ev) {
      var rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    }

    renderer.domElement.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0 || ui.isTransitioning || ui.inDeepScene || entranceRig.active) return;
      markInteracted();
      orbitDragging = true;
      dragMoved = false;
      dragStartX = ev.clientX;
      dragStartY = ev.clientY;
      dragOriginYaw = targetOrbitYaw;
      dragOriginPitch = targetOrbitPitch;
      try { renderer.domElement.setPointerCapture(ev.pointerId); } catch (e) {}
    });

    renderer.domElement.addEventListener("pointermove", function (ev) {
      markInteracted();
      if (ui.isTransitioning || ui.inDeepScene || entranceRig.active) return;
      if (orbitDragging) {
        var dx = ev.clientX - dragStartX;
        var dy = ev.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 7) dragMoved = true;
        if (dragMoved) {
          targetOrbitYaw = Math.max(-0.56, Math.min(0.56, dragOriginYaw - dx * 0.0036));
          targetOrbitPitch = Math.max(-0.18, Math.min(0.22, dragOriginPitch + dy * 0.0024));
          webglHost.style.cursor = "grabbing";
          return;
        }
      }
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      if (ui.currentChapter === 0) {
        var hitsC = raycaster.intersectObjects(coverHitTargets, false);
        hoveringCover = hitsC.length > 0;
        hoveringWindow = false;
        webglHost.style.cursor = hoveringCover ? "pointer" : "grab";
      } else {
        var hitsW = raycaster.intersectObjects(papercraft.hitTargets, false);
        hoveringWindow = hitsW.length > 0;
        hoveringCover = false;
        webglHost.style.cursor = hoveringWindow ? "pointer" : "grab";
      }
    });

    function finishDrag() {
      if (!orbitDragging) return;
      orbitDragging = false;
      if (dragMoved) suppressNextClick = true;
      webglHost.style.cursor = (hoveringCover || hoveringWindow) ? "pointer" : "grab";
    }
    renderer.domElement.addEventListener("pointerup", finishDrag);
    renderer.domElement.addEventListener("pointercancel", finishDrag);
    renderer.domElement.addEventListener("pointerleave", function () {
      hoveringCover = false;
      hoveringWindow = false;
      if (!orbitDragging) webglHost.style.cursor = "default";
    });
    renderer.domElement.addEventListener("dblclick", function () {
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
    });
    renderer.domElement.addEventListener("click", function (ev) {
      markInteracted();
      if (suppressNextClick) { suppressNextClick = false; return; }
      if (ui.isTransitioning || ui.inDeepScene || entranceRig.active) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      if (ui.currentChapter === 0) {
        if (raycaster.intersectObjects(coverHitTargets, false).length > 0) {
          goToChapter(1);
        }
      } else {
        if (raycaster.intersectObjects(papercraft.hitTargets, false).length > 0) {
          enterDeepScene();
        }
      }
    });

    var currentLeftIsBlank = false;
    function setLeftSurfaceMode(useBlankPaper, chIdx) {
      var idx = chIdx || ui.currentChapter || 1;
      prepareChapter(idx);
      var desired = useBlankPaper ? leftPaperSheetTex : leftTexes[idx];
      if (leftBlockTopMat.map !== desired) {
        leftBlockTopMat.map = desired;
        leftBlockTopMat.needsUpdate = true;
      }
      currentLeftIsBlank = Boolean(useBlankPaper);
    }

    function setSpreadChapterTextures(chIdx) {
      prepareChapter(chIdx);
      staticLeftChapter = chIdx;
      leftBlockTopMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[chIdx];
      leftBlockTopMat.needsUpdate = true;
      currentLeftIsBlank = useHtmlSurfaces;
      rightBlockTopMat.map = rightTexes[chIdx];
      rightBlockTopMat.needsUpdate = true;
      syncHollowPortal(chIdx);
      if (chIdx === 2 && ui.replayVideo && ui.replayVideo.readyState >= 2 && ensureChapter2VideoTexture()) {
        artMat.map = ch2VideoTex;
      } else {
        artMat.map = winTexes[chIdx];
      }
      artMat.needsUpdate = true;
    }

    /* Authentic weighted cardstock page-lift curve: slow breakaway -> accelerating lift -> airy decelerated fall */
    function weightedCoverCurve(u) {
      var x = Math.max(0, Math.min(1, u));
      if (x < 0.46) {
        var a = x / 0.46;
        return 0.52 * (a * a * (1.85 - 0.85 * a));
      }
      var b = (x - 0.46) / 0.54;
      return 0.52 + 0.48 * (1 - Math.pow(1 - b, 2.6));
    }

    function openCoverToChapter(targetIdx, onDone, instant) {
      ui.isTransitioning = true;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      if (craftsmanSig) craftsmanSig.hide();
      syncUI();
      setSpreadChapterTextures(targetIdx);
      syncChapter2Media(targetIdx);
      leftBlock.visible = false;
      leftBlock.scale.y = 0.05;
      popupPivot.visible = true;
      popupPivot.rotation.x = -Math.PI / 2;
      papercraft.setFold(0);

      var openSpineScale = COVER_T / fullSpineH;
      var state = { t: 0 };
      activeTween = gsap.to(state, {
        t: 1,
        duration: instant ? 0 : 1.12,
        ease: "none",
        onUpdate: function () {
          var t = state.t;
          var covT = Math.min(1, t / 0.72);
          var covEase = weightedCoverCurve(covT);
          coverPivot.rotation.z = covEase * Math.PI;
          coverPivot.position.y = COVER_Y_CLOSED + (COVER_Y_OPEN - COVER_Y_CLOSED) * covEase;

          var spScale = 1 + (openSpineScale - 1) * covEase;
          spineGroup.scale.y = spScale;
          spineGroup.position.y = (fullSpineH * spScale) / 2;

          var posEase = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          bookGroup.position.x = -PAGE_W / 2 * (1 - posEase);
          bookAO.scale.x = 1 + posEase * 0.72;
          bookAO.position.x = 0.05 * (1 - posEase);

          camState.px = camClosedPos.x + (camDefaultPos.x - camClosedPos.x) * posEase;
          camState.py = camClosedPos.y + (camDefaultPos.y - camClosedPos.y) * posEase;
          camState.pz = camClosedPos.z + (camDefaultPos.z - camClosedPos.z) * posEase;
          camState.tx = camClosedTarget.x + (camDefaultTarget.x - camClosedTarget.x) * posEase;
          camState.ty = camClosedTarget.y + (camDefaultTarget.y - camClosedTarget.y) * posEase;
          camState.tz = camClosedTarget.z + (camDefaultTarget.z - camClosedTarget.z) * posEase;

          turnShadowMesh.position.x = (0.5 - covT) * 2.2;
          turnShadowMesh.material.opacity = Math.sin(covT * Math.PI) * 0.48;

          if (covEase >= 0.72) {
            leftBlock.visible = true;
            var lbProg = Math.min(1, (t - 0.50) / 0.30);
            var lbEase = 1 - Math.pow(1 - Math.max(0, lbProg), 3);
            leftBlock.scale.y = 0.08 + 0.92 * lbEase;
          } else {
            leftBlock.visible = false;
          }

          if (t > 0.62) {
            var rise = Math.min(1, (t - 0.62) / 0.38);
            /* Heavy cardstock lock rebound (gentle back.out overshoot) */
            var c1 = 1.65, c3 = c1 + 1;
            var pop = 1 + c3 * Math.pow(rise - 1, 3) + c1 * Math.pow(rise - 1, 2);
            popupPivot.rotation.x = -Math.PI / 2 + Math.min(1.06, pop) * (Math.PI / 2 - 0.16);
            papercraft.setFold(pop);
          }
        },
        onComplete: function () {
          coverPivot.rotation.z = Math.PI;
          coverPivot.position.y = COVER_Y_OPEN;
          spineGroup.scale.y = openSpineScale;
          spineGroup.position.y = COVER_T / 2;
          bookGroup.position.x = 0;
          bookAO.scale.x = 1.72;
          bookAO.position.x = 0;
          turnShadowMesh.material.opacity = 0;
          leftBlock.visible = true;
          leftBlock.scale.y = 1;
          popupPivot.rotation.x = -0.16;
          papercraft.setFold(1);
          ui.isTransitioning = false;
          if (craftsmanSig && targetIdx === 1) {
            craftsmanSig.play(Boolean(instant));
          }
          if (onDone) onDone();
          syncUI();
        }
      });
    }

    function closeBookToCover(onDone, instant) {
      ui.isTransitioning = true;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      if (craftsmanSig) craftsmanSig.hide();
      syncChapter2Media(0);
      syncUI();
      var openSpineScale = COVER_T / fullSpineH;
      var state = { t: 0 };
      activeTween = gsap.to(state, {
        t: 1,
        duration: instant ? 0 : 0.88,
        ease: "power2.inOut",
        onUpdate: function () {
          var t = state.t;
          var fold = Math.min(1, t / 0.32);
          popupPivot.rotation.x = -0.16 - fold * (Math.PI / 2 - 0.16);
          papercraft.setFold(1 - fold);

          if (t < 0.30) {
            var sy = Math.max(0.05, 1 - (t / 0.30));
            leftBlock.visible = true;
            leftBlock.scale.y = sy;
          } else {
            leftBlock.visible = false;
          }

          var covT = Math.max(0, Math.min(1, (t - 0.16) / 0.84));
          var covEase = weightedCoverCurve(covT);
          coverPivot.rotation.z = Math.PI * (1 - covEase);
          coverPivot.position.y = COVER_Y_OPEN + (COVER_Y_CLOSED - COVER_Y_OPEN) * covEase;
          var spScale = openSpineScale + (1 - openSpineScale) * covEase;
          spineGroup.scale.y = spScale;
          spineGroup.position.y = (fullSpineH * spScale) / 2;

          bookGroup.position.x = -PAGE_W / 2 * t;
          bookAO.scale.x = 1.72 - t * 0.72;
          bookAO.position.x = 0.05 * t;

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
          spineGroup.scale.y = 1;
          spineGroup.position.y = fullSpineH / 2;
          bookGroup.position.x = -PAGE_W / 2;
          bookAO.scale.x = 1;
          bookAO.position.x = 0.05;
          turnShadowMesh.material.opacity = 0;
          popupPivot.visible = false;
          papercraft.setFold(0);
          leftBlock.visible = false;
          leftBlock.scale.y = 1;
          ui.isTransitioning = false;
          if (onDone) onDone();
          syncUI();
        }
      });
    }

    function turnSpreadPage(fromIdx, toIdx, onDone) {
      prepareChapter(fromIdx);
      prepareChapter(toIdx);
      ui.isTransitioning = true;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      if (craftsmanSig) craftsmanSig.hide();
      syncChapter2Media(toIdx);
      syncUI();
      var forward = toIdx > fromIdx;

      if (forward) {
        staticLeftChapter = fromIdx;
        turnBackChapter = toIdx;
        leafFrontMat.map = rightTexes[fromIdx];
        leafBackMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[toIdx];
        leftBlockTopMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[fromIdx];
        leftBlockTopMat.needsUpdate = true;
        rightBlockTopMat.map = rightTexes[fromIdx];
        rightBlockTopMat.needsUpdate = true;
      } else {
        staticLeftChapter = fromIdx;
        turnBackChapter = fromIdx;
        leafFrontMat.map = rightTexes[toIdx];
        leafBackMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[fromIdx];
        leftBlockTopMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[fromIdx];
        leftBlockTopMat.needsUpdate = true;
        rightBlockTopMat.map = rightTexes[fromIdx];
        rightBlockTopMat.needsUpdate = true;
      }
      currentLeftIsBlank = useHtmlSurfaces;
      leafFrontMat.needsUpdate = true;
      leafBackMat.needsUpdate = true;

      turnPivot.visible = true;
      turnPivot.rotation.z = forward ? 0 : Math.PI;
      var liftedSwitched = false;
      var midlineSwitched = false;
      var state = { t: 0 };

      activeTween = gsap.to(state, {
        t: 1,
        duration: 0.96,
        ease: "none",
        onUpdate: function () {
          var t = state.t;
          if (t < 0.22) {
            var f = t / 0.22;
            popupPivot.rotation.x = -0.16 - f * (Math.PI / 2 - 0.16);
            papercraft.setFold(1 - f);
          } else if (t < 0.62) {
            popupPivot.rotation.x = -Math.PI / 2;
            papercraft.setFold(0);
            popupPivot.visible = false;
          } else {
            if (!popupPivot.visible) {
              syncHollowPortal(toIdx);
              artMat.map = (toIdx === 2 && ui.replayVideo && ui.replayVideo.readyState >= 2 && ensureChapter2VideoTexture())
                ? ch2VideoTex
                : winTexes[toIdx];
              artMat.needsUpdate = true;
              popupPivot.visible = true;
            }
            var r = (t - 0.62) / 0.38;
            var c1 = 1.55, c3 = c1 + 1;
            var pop = 1 + c3 * Math.pow(r - 1, 3) + c1 * Math.pow(r - 1, 2);
            popupPivot.rotation.x = -Math.PI / 2 + Math.min(1.06, pop) * (Math.PI / 2 - 0.16);
            papercraft.setFold(pop);
          }

          if (t >= 0.04 && !liftedSwitched) {
            liftedSwitched = true;
            if (forward) {
              rightBlockTopMat.map = rightTexes[toIdx];
              rightBlockTopMat.needsUpdate = true;
            } else {
              staticLeftChapter = toIdx;
              leftBlockTopMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[toIdx];
              leftBlockTopMat.needsUpdate = true;
            }
          }

          var wt = weightedCoverCurve(t);
          var angle = forward ? wt * Math.PI : Math.PI * (1 - wt);
          turnPivot.rotation.z = angle;
          currentTurnBend = Math.sin(wt * Math.PI) * 0.14;
          applyLeafBend(currentTurnBend);

          turnShadowMesh.position.x = (forward ? (0.5 - wt) : (wt - 0.5)) * 2.4;
          turnShadowMesh.material.opacity = Math.sin(wt * Math.PI) * 0.56;

          if (t >= 0.92 && !midlineSwitched) {
            midlineSwitched = true;
            if (forward) {
              staticLeftChapter = toIdx;
              leftBlockTopMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[toIdx];
              leftBlockTopMat.needsUpdate = true;
            } else {
              rightBlockTopMat.map = rightTexes[toIdx];
              rightBlockTopMat.needsUpdate = true;
            }
          }
        },
        onComplete: function () {
          turnPivot.visible = false;
          currentTurnBend = 0;
          applyLeafBend(0);
          turnShadowMesh.material.opacity = 0;
          setSpreadChapterTextures(toIdx);
          popupPivot.visible = true;
          popupPivot.rotation.x = -0.16;
          papercraft.setFold(1);
          ui.isTransitioning = false;
          if (craftsmanSig && toIdx === 1) {
            craftsmanSig.play(false);
          }
          if (onDone) onDone();
          syncUI();
        }
      });
    }

    function pushCameraIntoWindow(onEntered) {
      ui.isTransitioning = true;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      syncUI();
      var isSigChapter = edition === "portfolio" && ui.currentChapter === 1;
      activeTween = gsap.to(camState, {
        px: PAGE_W / 2 + 0.04,
        py: isSigChapter ? 1.22 : 1.24,
        pz: isSigChapter ? 2.48 : 1.02,
        tx: PAGE_W / 2 + 0.04,
        ty: isSigChapter ? 0.86 : 1.04,
        tz: isSigChapter ? 0.10 : -0.34,
        fov: isSigChapter ? 30 : 24,
        duration: 0.72,
        ease: "power3.inOut",
        onComplete: function () {
          ui.isTransitioning = false;
          if (craftsmanSig && isSigChapter && craftsmanSig.getState() === "hidden") {
            craftsmanSig.play(false);
          }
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
        fov: 32,
        duration: 0.64,
        ease: "power3.out",
        onComplete: function () {
          ui.isTransitioning = false;
          if (onExited) onExited();
          syncUI();
        }
      });
    }

    function setPullPreview(ratio) {
      pullTiltExtra = Math.max(0, Math.min(1, ratio)) * 0.14;
    }

    /* ---------- Entrance Choreography Rig Controls (used by archive-entrance.js) ---------- */
    var entranceRig = {
      active: false,
      spotMultiplier: 1,
      spotOffsetX: 0,
      spotOffsetZ: 0,
      spotPosOffsetX: 0,
      spotPosOffsetZ: 0,
      slicePower: 0,
      sliceX: -2.4,
      sliceY: 1.15,
      sliceZ: 1.9,
      bookYaw: 0,
      bookLift: 0,
      beamBoost: 0,
      exposure: 1.06,
      ambientScale: 1
    };

    function getRestPose() {
      return {
        px: camClosedPos.x, py: camClosedPos.y, pz: camClosedPos.z,
        tx: camClosedTarget.x, ty: camClosedTarget.y, tz: camClosedTarget.z,
        fov: 32
      };
    }

    function getOpenPose() {
      return {
        px: camDefaultPos.x, py: camDefaultPos.y, pz: camDefaultPos.z,
        tx: camDefaultTarget.x, ty: camDefaultTarget.y, tz: camDefaultTarget.z,
        fov: 32
      };
    }

    function setCameraPose(pose) {
      if (pose.px !== undefined) camState.px = pose.px;
      if (pose.py !== undefined) camState.py = pose.py;
      if (pose.pz !== undefined) camState.pz = pose.pz;
      if (pose.tx !== undefined) camState.tx = pose.tx;
      if (pose.ty !== undefined) camState.ty = pose.ty;
      if (pose.tz !== undefined) camState.tz = pose.tz;
      if (pose.fov !== undefined) camState.fov = pose.fov;
    }

    function setEntranceRig(patch) {
      Object.assign(entranceRig, patch);
    }

    function setViewportFrame(frameX, frameY, frameW, frameH, fullW, fullH) {
      if (frameW <= 0 || frameH <= 0 || fullW <= 0 || fullH <= 0) return;
      camera.aspect = frameW / frameH;
      camera.setViewOffset(frameW, frameH, -frameX, -frameY, fullW, fullH);
      camera.updateProjectionMatrix();
    }

    function clearViewportFrame() {
      camera.clearViewOffset();
      var nw = webglHost.clientWidth || 960;
      var nh = webglHost.clientHeight || 640;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    }

    /* Reset book cleanly to closed cover ready for Beat 1 blackout -> sudden lamp ignition */
    function prepareIntroClosed() {
      if (activeTween) { activeTween.kill(); activeTween = null; }
      ui.isTransitioning = false;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      orbitYaw = 0;
      orbitPitch = 0;
      if (craftsmanSig) craftsmanSig.hide();
      syncChapter2Media(0);
      prepareChapter(1);
      setSpreadChapterTextures(1);
      coverPivot.rotation.z = 0;
      coverPivot.position.y = COVER_Y_CLOSED;
      spineGroup.scale.y = 1;
      spineGroup.position.y = fullSpineH / 2;
      bookGroup.position.set(-PAGE_W / 2, 0.016, 0);
      bookGroup.rotation.y = 0;
      bookAO.scale.x = 1;
      bookAO.position.x = 0.05;
      leftBlock.visible = false;
      leftBlock.scale.y = 0.05;
      turnPivot.visible = false;
      turnShadowMesh.material.opacity = 0;
      popupPivot.visible = false;
      popupPivot.rotation.x = -Math.PI / 2;
      papercraft.setFold(0);
      renderer.shadowMap.needsUpdate = true;
    }

    /* Beat 2 weighted physical cover flip driven by intro timeline (0 -> 1) */
    function setIntroCoverProgress(rawU) {
      var u = Math.max(0, Math.min(1, rawU));
      var covEase = weightedCoverCurve(u);
      var openSpineScale = COVER_T / fullSpineH;
      coverPivot.rotation.z = covEase * Math.PI;
      coverPivot.position.y = COVER_Y_CLOSED + (COVER_Y_OPEN - COVER_Y_CLOSED) * covEase;
      var spScale = 1 + (openSpineScale - 1) * covEase;
      spineGroup.scale.y = spScale;
      spineGroup.position.y = (fullSpineH * spScale) / 2;
      bookGroup.position.x = -PAGE_W / 2 * (1 - covEase);
      bookAO.scale.x = 1 + covEase * 0.72;
      bookAO.position.x = 0.05 * (1 - covEase);
      turnShadowMesh.position.x = (0.5 - u) * 2.2;
      turnShadowMesh.material.opacity = Math.sin(u * Math.PI) * 0.50;
      if (covEase >= 0.70) {
        leftBlock.visible = true;
        var lbProg = Math.min(1, (covEase - 0.70) / 0.28);
        leftBlock.scale.y = 0.08 + 0.92 * (1 - Math.pow(1 - lbProg, 3));
      } else {
        leftBlock.visible = false;
      }
      renderer.shadowMap.needsUpdate = true;
    }

    /* Beat 3 spring-lock filigree papercraft pop-up driven by intro timeline (0 -> 1 with overshoot rebound) */
    function setIntroPapercraftPop(rawPop) {
      if (rawPop <= 0.001) {
        popupPivot.visible = false;
        popupPivot.rotation.x = -Math.PI / 2;
        papercraft.setFold(0);
        return;
      }
      popupPivot.visible = true;
      var clampedRot = Math.max(0, Math.min(1.07, rawPop));
      popupPivot.rotation.x = -Math.PI / 2 + clampedRot * (Math.PI / 2 - 0.16);
      papercraft.setFold(rawPop);
      renderer.shadowMap.needsUpdate = true;
    }

    function snapToRest() {
      entranceRig.active = false;
      entranceRig.spotMultiplier = 1;
      entranceRig.spotOffsetX = 0;
      entranceRig.spotOffsetZ = 0;
      entranceRig.spotPosOffsetX = 0;
      entranceRig.spotPosOffsetZ = 0;
      entranceRig.slicePower = 0;
      entranceRig.bookYaw = 0;
      entranceRig.bookLift = 0;
      entranceRig.beamBoost = 0;
      entranceRig.exposure = 1.06;
      entranceRig.ambientScale = 1;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      orbitYaw = 0;
      orbitPitch = 0;
      setCameraPose(getRestPose());
      keySpot.position.copy(defaultSpotPos);
      keySpot.target.position.copy(defaultSpotTarget);
      sliceLight.intensity = 0;
      bookGroup.rotation.y = 0;
      bookGroup.position.y = 0.016;
      renderer.toneMappingExposure = 1.06;
      readPalette();
      keySpot.intensity = palette.power;
      keySpot.color.copy(palette.key);
      clearViewportFrame();
      renderer.shadowMap.needsUpdate = true;
      resize();
    }

    /* Instant clean settle into the OPEN interactive full-bleed darkroom book (used on intro finish AND skip!) */
    function snapToOpen(targetChapter, instantSig) {
      var ci = targetChapter || 1;
      if (activeTween) { activeTween.kill(); activeTween = null; }
      ui.isTransitioning = false;
      entranceRig.active = false;
      entranceRig.spotMultiplier = 1;
      entranceRig.spotOffsetX = 0;
      entranceRig.spotOffsetZ = 0;
      entranceRig.spotPosOffsetX = 0;
      entranceRig.spotPosOffsetZ = 0;
      entranceRig.slicePower = 0;
      entranceRig.bookYaw = 0;
      entranceRig.bookLift = 0;
      entranceRig.beamBoost = 0;
      entranceRig.exposure = 1.06;
      entranceRig.ambientScale = 1;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      orbitYaw = 0;
      orbitPitch = 0;

      prepareChapter(ci);
      setSpreadChapterTextures(ci);
      syncChapter2Media(ci);
      var openSpineScale = COVER_T / fullSpineH;
      coverPivot.rotation.z = Math.PI;
      coverPivot.position.y = COVER_Y_OPEN;
      spineGroup.scale.y = openSpineScale;
      spineGroup.position.y = COVER_T / 2;
      bookGroup.position.set(0, 0.016, 0);
      bookGroup.rotation.y = 0;
      bookAO.scale.x = 1.72;
      bookAO.position.x = 0;
      leftBlock.visible = true;
      leftBlock.scale.y = 1;
      turnPivot.visible = false;
      turnShadowMesh.material.opacity = 0;
      popupPivot.visible = true;
      popupPivot.rotation.x = -0.16;
      papercraft.setFold(1);

      setCameraPose(getOpenPose());
      keySpot.position.copy(defaultSpotPos);
      keySpot.target.position.copy(defaultSpotTarget);
      sliceLight.intensity = 0;
      renderer.toneMappingExposure = 1.06;
      readPalette();
      keySpot.intensity = palette.power;
      keySpot.color.copy(palette.key);
      clearViewportFrame();
      renderer.shadowMap.needsUpdate = true;
      resize();
      if (craftsmanSig && ci === 1) {
        craftsmanSig.play(Boolean(instantSig));
      }
    }

    /* ---------- Live Every-Frame 3D->2D Surface Projection for Razor-Sharp Moving HTML Vector Typography ---------- */
    var projV = new THREE.Vector4();
    var worldPts = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    var worldCenter = new THREE.Vector3();
    var worldNormal = new THREE.Vector3();
    var normalMat3 = new THREE.Matrix3();
    var camDir = new THREE.Vector3();
    var vpMatrix = new THREE.Matrix4();

    function projectQuadSurface(mesh, localCorners, localNormalVec, cw, ch) {
      vpMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      var screenPts = [];
      for (var i = 0; i < 4; i++) {
        worldPts[i].copy(localCorners[i]).applyMatrix4(mesh.matrixWorld);
        projV.set(worldPts[i].x, worldPts[i].y, worldPts[i].z, 1.0).applyMatrix4(vpMatrix);
        /* Near-plane clip guard so corners passing behind camera during portal fly-through never explode matrix3d */
        if (projV.w <= 0.18) return null;
        var ndcX = projV.x / projV.w;
        var ndcY = projV.y / projV.w;
        screenPts.push([
          (ndcX * 0.5 + 0.5) * cw,
          (-ndcY * 0.5 + 0.5) * ch
        ]);
      }
      /* Compute world facing dot product to fade smoothly as a page turns razor-edge-on */
      worldCenter.copy(worldPts[0]).add(worldPts[1]).add(worldPts[2]).add(worldPts[3]).multiplyScalar(0.25);
      normalMat3.getNormalMatrix(mesh.matrixWorld);
      worldNormal.copy(localNormalVec).applyMatrix3(normalMat3).normalize();
      camDir.subVectors(camera.position, worldCenter).normalize();
      var facingDot = worldNormal.dot(camDir);
      if (facingDot <= 0.07) return null;

      /* Screen-space front-facing area check */
      var cross = (screenPts[1][0] - screenPts[0][0]) * (screenPts[2][1] - screenPts[0][1]) -
                  (screenPts[1][1] - screenPts[0][1]) * (screenPts[2][0] - screenPts[0][0]);
      if (cross <= 40) return null;

      /* Quick viewport visibility bounds check */
      var minX = Math.min(screenPts[0][0], screenPts[1][0], screenPts[2][0], screenPts[3][0]);
      var maxX = Math.max(screenPts[0][0], screenPts[1][0], screenPts[2][0], screenPts[3][0]);
      var minY = Math.min(screenPts[0][1], screenPts[1][1], screenPts[2][1], screenPts[3][1]);
      var maxY = Math.max(screenPts[0][1], screenPts[1][1], screenPts[2][1], screenPts[3][1]);
      if (maxX < -40 || minX > cw + 40 || maxY < -40 || minY > ch + 40) return null;

      var edgeFade = Math.min(1, (facingDot - 0.07) / 0.16);
      return {
        pts: screenPts,
        opacity: edgeFade,
        bounds: { left: minX, top: minY, width: maxX - minX, height: maxY - minY }
      };
    }

    var cfW = BOARD_W - 0.06, cfH = BOARD_H - 0.06;
    var coverLocalCorners = [
      new THREE.Vector3((0.150 - 0.5) * cfW, (0.5 - 0.115) * cfH, 0.004),
      new THREE.Vector3((0.892 - 0.5) * cfW, (0.5 - 0.115) * cfH, 0.004),
      new THREE.Vector3((0.150 - 0.5) * cfW, (0.5 - 0.918) * cfH, 0.004),
      new THREE.Vector3((0.892 - 0.5) * cfW, (0.5 - 0.918) * cfH, 0.004)
    ];
    var coverLocalNormal = new THREE.Vector3(0, 0, 1);

    var lpX0 = -PAGE_W / 2 + 0.16, lpX1 = PAGE_W / 2 - 0.21;
    var lpZ0 = -PAGE_H / 2 + 0.17, lpZ1 = PAGE_H / 2 - 0.17;
    var leftLocalCorners = [
      new THREE.Vector3(lpX0, 0.036, lpZ0),
      new THREE.Vector3(lpX1, 0.036, lpZ0),
      new THREE.Vector3(lpX0, 0.036, lpZ1),
      new THREE.Vector3(lpX1, 0.036, lpZ1)
    ];
    var leftLocalNormal = new THREE.Vector3(0, 1, 0);

    var turnLocalCorners = [
      new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()
    ];
    var turnLocalNormal = new THREE.Vector3(0, -1, 0);

    function emitSurfaceMatrices() {
      if (!ui.onSurfaceMatrices) return;
      var cw = webglHost.clientWidth || 1;
      var ch = webglHost.clientHeight || 1;
      bookGroup.updateMatrixWorld(true);

      /* Sync cover typography visibility cleanly with actual scene lighting so pitch black stays pitch black! */
      var litAlpha = Math.max(0, Math.min(1, (keySpot.intensity * 0.65 + sliceLight.intensity * 0.35 + renderer.toneMappingExposure * 0.18 - 0.16) / 0.85));

      var coverSurf = null;
      if (!ui.inDeepScene && coverPivot.rotation.z < 1.52 && litAlpha > 0.02) {
        coverSurf = projectQuadSurface(frontCoverFace, coverLocalCorners, coverLocalNormal, cw, ch);
        if (coverSurf) coverSurf.opacity *= litAlpha;
      }

      var leftSurf = null;
      if (!ui.inDeepScene && leftBlock.visible && leftBlock.scale.y > 0.38) {
        leftSurf = projectQuadSurface(leftPageTop, leftLocalCorners, leftLocalNormal, cw, ch);
        if (leftSurf) {
          leftSurf.chapter = staticLeftChapter;
          leftSurf.opacity *= Math.min(1, (leftBlock.scale.y - 0.38) / 0.45);
        }
      }

      var turnSurf = null;
      if (!ui.inDeepScene && turnPivot.visible) {
        /* Bind full-leaf opaque paper vector sheet strictly to true displaced leaf corner edges (zero protrusion!) */
        var bend = currentTurnBend;
        var outerX = PAGE_W - Math.abs(bend) * 0.14;
        var spineX = 0.0;
        var zTop = -PAGE_H / 2;
        var zBot = PAGE_H / 2;
        turnLocalCorners[0].set(outerX, -0.008, zTop);
        turnLocalCorners[1].set(spineX, -0.008, zTop);
        turnLocalCorners[2].set(outerX, -0.008, zBot);
        turnLocalCorners[3].set(spineX, -0.008, zBot);
        turnSurf = projectQuadSurface(turnPivot, turnLocalCorners, turnLocalNormal, cw, ch);
        if (turnSurf) {
          turnSurf.chapter = turnBackChapter;
          /* Gently attenuate underlying static left page as descending opaque leaf sweeps over it -> zero double-text! */
          if (leftSurf && turnPivot.rotation.z > Math.PI * 0.54) {
            var sweep = Math.min(1, (turnPivot.rotation.z - Math.PI * 0.54) / (Math.PI * 0.24));
            leftSurf.opacity *= Math.max(0, 1 - sweep * 0.92);
          }
        }
      }

      ui.onSurfaceMatrices({
        cover: coverSurf,
        leftPage: leftSurf,
        turnBack: turnSurf,
        width: cw,
        height: ch
      });
    }

    /* ---------- Render Loop ---------- */
    var rafId = 0;
    var disposed = false;
    var startT = performance.now();
    var previousFrame = performance.now();
    var hoverParallaxX = 0;
    var hoverParallaxY = 0;
    var orbitOffsetVec = new THREE.Vector3();

    function tick(now) {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (stageShell.hidden || document.hidden) return;

      var dt = Math.min(0.15, Math.max(0, (now - previousFrame) / 1000));
      var blend = 1 - Math.exp(-dt * (entranceRig.active ? 18 : 5.8));
      previousFrame = now;

      var elapsed = (now - startT) * 0.001;
      var idleSec = (now - ui.lastInteractionAt) * 0.001;
      var idleWeight = (!entranceRig.active && !ui.isTransitioning && !ui.inDeepScene && idleSec > 1.4)
        ? Math.min(1, (idleSec - 1.4) / 1.5)
        : 0;

      /* Smooth damped drag-orbit around target */
      var orbitBlend = 1 - Math.exp(-dt * 8.5);
      orbitYaw += (targetOrbitYaw - orbitYaw) * orbitBlend;
      orbitPitch += (targetOrbitPitch - orbitPitch) * orbitBlend;

      /* Subtle damped pointer shimmer parallax at rest so gold foil & brass gleam as cursor moves */
      var canHover = !entranceRig.active && !ui.isTransitioning && !ui.inDeepScene && !orbitDragging && hoveringCover;
      var targetPX = canHover ? pointer.x * 0.14 : 0;
      var targetPY = canHover ? pointer.y * 0.07 : 0;
      hoverParallaxX += (targetPX - hoverParallaxX) * (1 - Math.exp(-dt * 4.5));
      hoverParallaxY += (targetPY - hoverParallaxY) * (1 - Math.exp(-dt * 4.5));

      var swayX = Math.sin(elapsed * 0.48) * 0.07 * idleWeight;
      var swayY = Math.cos(elapsed * 0.36) * 0.035 * idleWeight;

      /* Apply smooth orbital rotation around camState target */
      orbitOffsetVec.set(camState.px - camState.tx, camState.py - camState.ty, camState.pz - camState.tz);
      if (Math.abs(orbitYaw) > 0.0004 || Math.abs(orbitPitch) > 0.0004) {
        var rXZ = Math.hypot(orbitOffsetVec.x, orbitOffsetVec.z);
        var baseAng = Math.atan2(orbitOffsetVec.x, orbitOffsetVec.z) + orbitYaw;
        orbitOffsetVec.x = Math.sin(baseAng) * rXZ;
        orbitOffsetVec.z = Math.cos(baseAng) * rXZ;
        orbitOffsetVec.y = Math.max(1.2, orbitOffsetVec.y + orbitPitch * 4.2);
      }

      camera.position.set(
        camState.tx + orbitOffsetVec.x + swayX + hoverParallaxX,
        camState.ty + orbitOffsetVec.y + swayY + hoverParallaxY,
        camState.tz + orbitOffsetVec.z
      );
      if (Math.abs(camera.fov - camState.fov) > 0.02) {
        camera.fov = camState.fov;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(camState.tx, camState.ty, camState.tz);
      camera.updateMatrixWorld();

      if (!entranceRig.active && !ui.isTransitioning && !ui.inDeepScene && ui.currentChapter > 0 && popupPivot.visible) {
        var desiredRot = -0.16 + (hoveringWindow ? 0.07 : 0) + pullTiltExtra;
        popupPivot.rotation.x += (desiredRot - popupPivot.rotation.x) * 0.14;
      }

      /* Live Chapter 02 429 VideoTexture binding inside Layer 4's recessed filigree window */
      if (ui.currentChapter === 2 && ui.replayVideo && ui.replayVideo.readyState >= 2) {
        var vt = ensureChapter2VideoTexture();
        if (vt && artMat.map !== vt) {
          artMat.map = vt;
          artMat.needsUpdate = true;
        }
      }

      var targetExposure = entranceRig.active ? entranceRig.exposure : 1.06;
      renderer.toneMappingExposure += (targetExposure - renderer.toneMappingExposure) * blend;

      var ambScale = entranceRig.active ? entranceRig.ambientScale : 1;
      var targetKeyPower = palette.power * (entranceRig.active ? entranceRig.spotMultiplier : 1);
      keySpot.intensity += (targetKeyPower - keySpot.intensity) * blend;
      keySpot.color.lerp(palette.key, blend);

      /* Living light walk across the 6-layer filigree cutouts when book is open */
      var lightWalkActive = !entranceRig.active && ui.currentChapter > 0 && !ui.inDeepScene;
      var walkX = lightWalkActive ? Math.sin(elapsed * 0.44) * 0.56 : 0;
      var walkZ = lightWalkActive ? Math.cos(elapsed * 0.33) * 0.36 : 0;
      var headSwayX = entranceRig.active ? entranceRig.spotPosOffsetX : (lightWalkActive ? Math.sin(elapsed * 0.44) * 0.14 : 0);
      var headSwayZ = entranceRig.active ? entranceRig.spotPosOffsetZ : (lightWalkActive ? Math.cos(elapsed * 0.33) * 0.10 : 0);

      keySpot.position.set(
        defaultSpotPos.x + headSwayX,
        defaultSpotPos.y,
        defaultSpotPos.z + headSwayZ
      );
      keySpot.target.position.set(
        defaultSpotTarget.x + (entranceRig.active ? entranceRig.spotOffsetX : (lightWalkActive ? 0.62 + walkX : hoverParallaxX * 0.65)),
        defaultSpotTarget.y + (lightWalkActive ? 0.28 : 0),
        defaultSpotTarget.z + (entranceRig.active ? entranceRig.spotOffsetZ : (lightWalkActive ? walkZ : -hoverParallaxY * 0.55))
      );
      keySpot.target.updateMatrixWorld();

      rimLight.color.lerp(palette.rim, blend);
      var targetRim = palette.rimPower * (entranceRig.active ? (0.35 + ambScale * 0.85) : 0.72) + keySpot.intensity * 0.05;
      rimLight.intensity += (targetRim - rimLight.intensity) * blend;

      hemi.intensity = (0.06 + keySpot.intensity * 0.052) * ambScale;
      keyFill.intensity = (0.035 + keySpot.intensity * 0.036) * ambScale;

      sliceLight.intensity = entranceRig.active ? entranceRig.slicePower : 0;
      if (entranceRig.active) {
        sliceLight.position.set(entranceRig.sliceX, entranceRig.sliceY, entranceRig.sliceZ);
      }

      scene.background.lerp(palette.surround, blend);
      scene.fog.color.copy(scene.background);
      pageEdgeMat.color.lerp(palette.paper, blend);
      coverClothMat.color.lerp(palette.cloth, blend);

      var desiredYaw = entranceRig.active ? entranceRig.bookYaw : (canHover ? pointer.x * 0.032 : 0);
      var desiredLift = 0.016 + (entranceRig.active ? entranceRig.bookLift : 0);
      var yawDelta = Math.abs(desiredYaw - bookGroup.rotation.y);
      var liftDelta = Math.abs(desiredLift - bookGroup.position.y);
      bookGroup.rotation.y += (desiredYaw - bookGroup.rotation.y) * blend;
      bookGroup.position.y += (desiredLift - bookGroup.position.y) * blend;

      if (ui.isTransitioning || entranceRig.active || lightWalkActive || yawDelta > 0.0006 || liftDelta > 0.0005) {
        renderer.shadowMap.needsUpdate = true;
      }

      papercraft.updateLight(elapsed, ui.currentChapter || 1, popupPivot.visible);
      if (craftsmanSig) craftsmanSig.update(elapsed);
      lamp.update(elapsed, keySpot.intensity, palette, blend, entranceRig.active ? entranceRig.beamBoost : 0);
      emitSurfaceMatrices();
      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(tick);

    function resize() {
      if (disposed || stageShell.hidden) return;
      var nw = webglHost.clientWidth || 960;
      var nh = webglHost.clientHeight || 640;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      if (!camera.view || !camera.view.enabled) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
      }
      renderer.setSize(nw, nh);
      emitSurfaceMatrices();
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
      getRestPose: getRestPose,
      getOpenPose: getOpenPose,
      setCameraPose: setCameraPose,
      setEntranceRig: setEntranceRig,
      setViewportFrame: setViewportFrame,
      clearViewportFrame: clearViewportFrame,
      prepareIntroClosed: prepareIntroClosed,
      setIntroCoverProgress: setIntroCoverProgress,
      setIntroPapercraftPop: setIntroPapercraftPop,
      snapToRest: snapToRest,
      snapToOpen: snapToOpen,
      getPapercraftLayerCount: function () { return papercraft.layerCount; },
      triggerSignature: function (instant) {
        if (craftsmanSig && ui.currentChapter === 1) craftsmanSig.play(Boolean(instant));
      },
      hideSignature: function () {
        if (craftsmanSig) craftsmanSig.hide();
      },
      getSignatureState: function () {
        return craftsmanSig ? craftsmanSig.getState() : "unsupported";
      },
      resetOrbit: function () {
        targetOrbitYaw = 0;
        targetOrbitPitch = 0;
      },
      getOrbitState: function () {
        return { yaw: orbitYaw, pitch: orbitPitch };
      },
      resize: resize,
      dispose: function () {
        disposed = true;
        cancelAnimationFrame(rafId);
        sizeObserver.disconnect();
        activeTween?.kill();
        if (craftsmanSig) craftsmanSig.dispose();
        watcher.disconnect();
        const materials = new Set(), textures = new Set();
        scene.traverse(function (object) {
          if (object.geometry) object.geometry.dispose();
          if (object.material) [object.material].flat().forEach(function (mat) { materials.add(mat); });
        });
        for (const mat of materials) {
          Object.values(mat).forEach(function (v) { if (v && v.isTexture) textures.add(v); });
          mat.dispose();
        }
        textures.add(leftPaperSheetTex);
        if (ch2VideoTex) textures.add(ch2VideoTex);
        [...Object.values(leftTexes), ...Object.values(rightTexes), ...Object.values(winTexes)].forEach(function (t) { textures.add(t); });
        textures.forEach(function (t) { t.dispose(); });
        if (studioEnvRT) studioEnvRT.dispose();
        keySpot.shadow.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        webglHost.innerHTML = "";
      }
    };
  }

  /* Original CNC-machined architectural optical reading luminaire (64-segment lathe & swept tubular cantilever) */
  function buildReadingLamp(T, scene, light) {
    const champagneBrass = new T.MeshStandardMaterial({
      color: 0xd6b068,
      metalness: 0.88,
      roughness: 0.24,
      envMapIntensity: 1.45
    });
    const anodizedObsidian = new T.MeshStandardMaterial({
      color: 0x1a1b20,
      metalness: 0.56,
      roughness: 0.34,
      envMapIntensity: 1.1
    });
    const brushedTitanium = new T.MeshStandardMaterial({
      color: 0x8a9aa8,
      metalness: 0.82,
      roughness: 0.28,
      envMapIntensity: 1.25
    });
    const innerReflector = new T.MeshStandardMaterial({
      color: 0xe9c983,
      metalness: 0.92,
      roughness: 0.18,
      side: T.DoubleSide,
      envMapIntensity: 1.6
    });
    const glow = new T.MeshBasicMaterial({ color: 0xffe4b4 });

    const point = light.position.clone();
    const axis = light.target.position.clone().sub(point).normalize();
    const up = new T.Vector3(0, 1, 0);

    function addPiece(geo, mat, pos, cast) {
      const mesh = new T.Mesh(geo, mat);
      if (pos) mesh.position.copy(pos);
      mesh.castShadow = cast !== false;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    }

    /* 1. Sculpted 64-segment machined stepped circular plinth base (sits cleanly behind open spread z = -1.99!) */
    const footPos = new T.Vector3(-2.18, 0.0, -2.52);
    const plinthProfile = [
      new T.Vector2(0.0, 0.0),
      new T.Vector2(0.47, 0.0),
      new T.Vector2(0.47, 0.032),
      new T.Vector2(0.445, 0.056),
      new T.Vector2(0.425, 0.056),
      new T.Vector2(0.425, 0.072),
      new T.Vector2(0.435, 0.078),
      new T.Vector2(0.415, 0.122),
      new T.Vector2(0.34, 0.152),
      new T.Vector2(0.14, 0.175),
      new T.Vector2(0.092, 0.195),
      new T.Vector2(0.088, 0.25),
      new T.Vector2(0.0, 0.25)
    ];
    addPiece(new T.LatheGeometry(plinthProfile, 64), anodizedObsidian, footPos);

    /* Chamfered champagne-brass accent ring recessed into plinth waist */
    const plinthRing = addPiece(new T.TorusGeometry(0.432, 0.014, 20, 64), champagneBrass, footPos.clone().add(new T.Vector3(0, 0.072, 0)));
    plinthRing.rotation.x = Math.PI / 2;

    /* Precision upper mast socket collar */
    addPiece(new T.CylinderGeometry(0.078, 0.095, 0.045, 48), champagneBrass, footPos.clone().add(new T.Vector3(0, 0.255, 0)));

    /* 2. Tapered circular vertical precision mast (48 radial segments — zero square boxes!) */
    const mastBottom = footPos.clone().add(new T.Vector3(0, 0.26, 0));
    const elbowPos = new T.Vector3(-2.18, 2.26, -2.44);
    const mastSpan = elbowPos.clone().sub(mastBottom);
    const mastMesh = addPiece(
      new T.CylinderGeometry(0.036, 0.050, mastSpan.length(), 48),
      anodizedObsidian,
      mastBottom.clone().lerp(elbowPos, 0.5)
    );
    mastMesh.quaternion.setFromUnitVectors(up, mastSpan.clone().normalize());

    /* Mid-mast champagne-brass alignment collar */
    const midCollar = addPiece(
      new T.CylinderGeometry(0.052, 0.052, 0.055, 48),
      champagneBrass,
      mastBottom.clone().lerp(elbowPos, 0.62)
    );
    midCollar.quaternion.copy(mastMesh.quaternion);

    /* 3. Sculpted precision cylindrical gimbal knuckle at elbow */
    const knuckleAxis = new T.Vector3(0, 0, 1);
    const armDirHoriz = new T.Vector3(point.x - elbowPos.x, 0, point.z - elbowPos.z).normalize();
    const knuckleSide = up.clone().cross(armDirHoriz).normalize();

    const knuckleDrum = addPiece(new T.CylinderGeometry(0.086, 0.086, 0.145, 48), anodizedObsidian, elbowPos);
    knuckleDrum.quaternion.setFromUnitVectors(up, knuckleSide);
    [-0.074, 0.074].forEach(function (off) {
      const cap = addPiece(
        new T.CylinderGeometry(0.066, 0.078, 0.018, 48),
        champagneBrass,
        elbowPos.clone().addScaledVector(knuckleSide, off)
      );
      cap.quaternion.copy(knuckleDrum.quaternion);
    });
    const knucklePin = addPiece(new T.CylinderGeometry(0.024, 0.024, 0.18, 32), brushedTitanium, elbowPos);
    knucklePin.quaternion.copy(knuckleDrum.quaternion);

    /* 4. Swept tubular cantilever arch + sleek parallel tension strut (TubeGeometry) */
    const headAnchor = point.clone().addScaledVector(axis, -0.34);
    const archMid = elbowPos.clone().lerp(headAnchor, 0.48).add(new T.Vector3(0, 0.16, 0));
    const mainCurve = new T.CatmullRomCurve3([elbowPos, archMid, headAnchor]);
    addPiece(new T.TubeGeometry(mainCurve, 48, 0.032, 24, false), anodizedObsidian);

    /* Parallel fine brushed-brass structural tension hairline above cantilever */
    const strutStart = elbowPos.clone().add(new T.Vector3(0, 0.07, 0));
    const strutMid = archMid.clone().add(new T.Vector3(0, 0.062, 0));
    const strutEnd = headAnchor.clone().add(new T.Vector3(0, 0.056, 0));
    const strutCurve = new T.CatmullRomCurve3([strutStart, strutMid, strutEnd]);
    addPiece(new T.TubeGeometry(strutCurve, 36, 0.011, 16, false), champagneBrass);

    /* Precision brass bridge clamp binding cantilever and tension rod */
    const clampPos = mainCurve.getPoint(0.5);
    const clampTan = mainCurve.getTangent(0.5);
    const clampRing = addPiece(new T.CylinderGeometry(0.044, 0.044, 0.045, 36), champagneBrass, clampPos);
    clampRing.quaternion.setFromUnitVectors(up, clampTan);

    /* Ball-and-yoke optical swivel joint entering rear of lamp housing */
    addPiece(new T.SphereGeometry(0.056, 36, 24), champagneBrass, headAnchor);

    /* 5. Original 64-segment CNC-lathed Optical Lamp Cowl (zero 12-segment facets!) */
    /* Lathe local Y goes from 0 (aperture opening) up to +0.36 (rear crown) along -axis */
    const hoodQuat = new T.Quaternion().setFromUnitVectors(up, axis.clone().negate());
    const cowlProfile = [
      new T.Vector2(0.325, 0.0),
      new T.Vector2(0.342, 0.012),
      new T.Vector2(0.328, 0.055),
      new T.Vector2(0.275, 0.135),
      new T.Vector2(0.215, 0.205),
      new T.Vector2(0.175, 0.228),
      new T.Vector2(0.178, 0.275),
      new T.Vector2(0.155, 0.312),
      new T.Vector2(0.095, 0.335),
      new T.Vector2(0.042, 0.345),
      new T.Vector2(0.0, 0.345)
    ];
    const cowl = addPiece(new T.LatheGeometry(cowlProfile, 64), anodizedObsidian, point);
    cowl.quaternion.copy(hoodQuat);

    /* Inner brushed-gold specular reflector liner inside cowl */
    const linerProfile = [
      new T.Vector2(0.305, 0.004),
      new T.Vector2(0.235, 0.115),
      new T.Vector2(0.145, 0.205)
    ];
    const liner = addPiece(new T.LatheGeometry(linerProfile, 64), innerReflector, point, false);
    liner.quaternion.copy(hoodQuat);

    /* Chamfered brushed champagne-brass aperture bezel lip */
    const bezel = addPiece(new T.TorusGeometry(0.328, 0.016, 24, 64), champagneBrass, point.clone().addScaledVector(axis, -0.008));
    bezel.quaternion.setFromUnitVectors(knuckleAxis, axis);

    /* Three machined precision cooling / optical telemetry rings around the rear crown */
    [0.235, 0.264, 0.292].forEach(function (dist, idx) {
      const r = idx === 2 ? 0.166 : 0.181;
      const ring = addPiece(
        new T.TorusGeometry(r, 0.0065, 16, 64),
        idx === 1 ? brushedTitanium : champagneBrass,
        point.clone().addScaledVector(axis, -dist),
        false
      );
      ring.quaternion.setFromUnitVectors(knuckleAxis, axis);
    });

    /* Recessed warm luminous optical diffuser lens */
    const aperture = addPiece(
      new T.CylinderGeometry(0.235, 0.255, 0.018, 48),
      glow,
      point.clone().addScaledVector(axis, -0.055),
      false
    );
    aperture.quaternion.copy(hoodQuat);

    /* Soft aperture optical halo */
    const haloMap = document.createElement("canvas");
    haloMap.width = haloMap.height = 128;
    const brush = haloMap.getContext("2d");
    const glowFalloff = brush.createRadialGradient(64, 64, 2, 64, 64, 64);
    glowFalloff.addColorStop(0, "rgba(255, 246, 224, 0.72)");
    glowFalloff.addColorStop(0.28, "rgba(255, 222, 162, 0.22)");
    glowFalloff.addColorStop(0.65, "rgba(255, 200, 128, 0.05)");
    glowFalloff.addColorStop(1, "rgba(255, 200, 128, 0)");
    brush.fillStyle = glowFalloff;
    brush.fillRect(0, 0, 128, 128);
    const halo = new T.Sprite(new T.SpriteMaterial({
      map: new T.CanvasTexture(haloMap),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending
    }));
    halo.position.copy(point).addScaledVector(axis, 0.05);
    halo.scale.setScalar(1.22);
    scene.add(halo);

    /* Dual-layer feathered volumetric beam (64 radial segments — zero hard edge or faceting) */
    const beamCanvas = document.createElement("canvas");
    beamCanvas.width = 4; beamCanvas.height = 256;
    const bctx = beamCanvas.getContext("2d");
    const bgrad = bctx.createLinearGradient(0, 0, 0, 256);
    bgrad.addColorStop(0, "rgba(255, 245, 224, 0.44)");
    bgrad.addColorStop(0.22, "rgba(255, 234, 194, 0.28)");
    bgrad.addColorStop(0.62, "rgba(255, 218, 165, 0.11)");
    bgrad.addColorStop(1, "rgba(255, 210, 150, 0)");
    bctx.fillStyle = bgrad;
    bctx.fillRect(0, 0, 4, 256);
    const beamTex = new T.CanvasTexture(beamCanvas);

    const outerMist = new T.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      opacity: 0
    });
    const outerBeam = addPiece(
      new T.CylinderGeometry(0.24, 1.52, 3.25, 64, 1, true),
      outerMist,
      point.clone().addScaledVector(axis, 1.62),
      false
    );
    outerBeam.quaternion.copy(hoodQuat);

    const coreMist = new T.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      opacity: 0
    });
    const coreBeam = addPiece(
      new T.CylinderGeometry(0.14, 0.88, 2.95, 64, 1, true),
      coreMist,
      point.clone().addScaledVector(axis, 1.48),
      false
    );
    coreBeam.quaternion.copy(hoodQuat);

    /* Sparse, fine, soft-circular dust motes strictly confined inside the beam cone */
    const moteMap = document.createElement("canvas");
    moteMap.width = moteMap.height = 64;
    const mctx = moteMap.getContext("2d");
    const mgrad = mctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    mgrad.addColorStop(0, "rgba(255, 252, 244, 1)");
    mgrad.addColorStop(0.35, "rgba(255, 242, 212, 0.65)");
    mgrad.addColorStop(1, "rgba(255, 232, 190, 0)");
    mctx.fillStyle = mgrad;
    mctx.fillRect(0, 0, 64, 64);

    const rightVec = axis.clone().cross(up).normalize();
    const sideVec = axis.clone().cross(rightVec);
    const count = 72;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = Array.from({ length: count }, function () {
      return [Math.random(), Math.random(), Math.random() * Math.PI * 2, 0.5 + Math.random() * 0.5];
    });
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.BufferAttribute(positions, 3));
    geom.setAttribute("color", new T.BufferAttribute(colors, 3));
    const dots = new T.PointsMaterial({
      size: 0.032,
      map: new T.CanvasTexture(moteMap),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    const cloud = new T.Points(geom, dots);
    cloud.frustumCulled = false;
    scene.add(cloud);

    const pos = new T.Vector3();
    return {
      update(time, power, palette, blend, beamBoost) {
        glow.color.copy(light.color).multiplyScalar(0.12 + power * 0.55);
        halo.material.color.copy(light.color);
        halo.material.opacity = Math.min(0.85, power * 0.16);
        outerMist.color.copy(light.color);
        coreMist.color.copy(light.color);
        var targetHaze = palette.haze + (beamBoost || 0);
        outerMist.opacity += (targetHaze - outerMist.opacity) * blend;
        coreMist.opacity += (targetHaze * 0.68 - coreMist.opacity) * blend;
        dots.color.copy(palette.dust);
        dots.opacity = Math.min(0.68, power * 0.16);
        for (let i = 0; i < count; ++i) {
          const [height, radius, phase, speed] = seeds[i];
          const z = 0.22 + height * 2.72;
          const coneR = 0.16 + z * 0.44;
          const r = Math.sqrt(radius) * coneR;
          const x = Math.cos(phase) * r + 0.085 * Math.sin(time * 0.24 * speed + phase);
          const y = Math.sin(phase) * r + 0.062 * Math.cos(time * 0.18 * speed + phase);
          pos.copy(point).addScaledVector(axis, z).addScaledVector(rightVec, x).addScaledVector(sideVec, y);
          pos.toArray(positions, i * 3);
          const radialFade = Math.max(0, 1 - Math.hypot(x, y) / (coneR * 1.05));
          const axialFade = Math.sin(Math.min(1, height) * Math.PI);
          const twinkle = 0.72 + 0.28 * Math.sin(time * 1.1 * speed + phase * 3);
          const brightness = radialFade * (0.35 + 0.65 * axialFade) * twinkle;
          colors.fill(brightness, i * 3, i * 3 + 3);
        }
        geom.attributes.position.needsUpdate = true;
        geom.attributes.color.needsUpdate = true;
      }
    };
  }
