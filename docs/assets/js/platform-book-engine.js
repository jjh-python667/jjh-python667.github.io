  export const PORTFOLIO_CHAPTERS = [
    {
      "index": 0,
      "num": "00",
      "title": "工匠"
    },
    {
      "index": 1,
      "num": "01",
      "title": "卷首自述",
      "paragraphs": [
        "我是人工智能专业的大一学生，正在学习 Python 与 AI 工作流，关注 AI 产品的界面与执行过程：先理清一个问题怎样被拆解和核对，再借助 AI 编程助手一步步实现、检查与迭代。接下来继续学习 C、C++、算法与 NumPy。"
      ]
    },
    {
      "index": 2,
      "num": "02",
      "title": "JJH Builds",
      "lead": "我大一搭建的本地 AI 工作平台。",
      "paragraphs": [
        "第 3 步模型路由选择通道 A，第 1 次尝试返回 429 触发短冷却；第 4 步同一请求沿原追踪号切至通道 B 返回 200。"
      ],
      "foot": "合成回放，非生产实况 · trace_id = demo-route-01"
    },
    {
      "index": 3,
      "num": "03",
      "title": "线上产品",
      "bullets": [
        [
          "Deal Hunter",
          "汇集 AI 工具、云服务、学生资源与数字优惠，提供中文导读和原文对照。"
        ],
        [
          "案头",
          "处理表格和文档的本地原型，保留工具记录、会话与任务历史。"
        ],
        [
          "学习搭子",
          "用自己的资料做分步练习。新版加入邀请登录并分开保存各自的进度。"
        ]
      ]
    },
    {
      "index": 4,
      "num": "04",
      "title": "练习与笔记",
      "bullets": [
        [
          "星球大战入门练习",
          "用 Python 和 Pygame 实现，加入暂停与失焦保护。"
        ],
        [
          "AI 工具工作流笔记",
          "记录连续对话、异步任务与多角色协作的设计。"
        ],
        [
          "雨酱 DeepSeek 本地部署记录",
          "本地接入笔记与两项已公开的集成组件。"
        ]
      ]
    },
    {
      "index": 5,
      "num": "05",
      "title": "成长记录",
      "lead": "进行中"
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
  const BOOK_SERIF = '"Noto Serif SC", "Songti SC", SimSun, serif';
  const PORTFOLIO_IMAGES = {
    3: [
      ["Deal Hunter", "screenshots/dealhunter-desktop.webp"],
      ["案头", "screenshots/antou-v32.jpg"],
      ["学习搭子", "screenshots/pla-v040-workspace.webp"]
    ],
    4: [["星球大战入门练习", "optimized/swm-run-960.webp"]]
  };

  const WINDOW_WIDTH = 1.55;
  const WINDOW_CENTER = 1.12;
  const WINDOW_PREVIEW_DEPTH = -.176;
  const FRAME_WIDTH = 2.53;
  const FRAME_HEIGHT = 2.26;
  const WINDOW_TILT = -0.49;
  const ARCHIVE_REGISTER_DEPTH = .038;
  const FOLDED_ANGLE = -Math.PI / 2;
  const WINDOW_BASE_Z = 0.90;
  const PAGE_WIDTH = 2.95;
  const PAGE_HEIGHT = 3.82;
  const REPLAY_ASPECT = 16 / 9;
  export const COVER_INK_BANDS = 72;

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

  export async function awaitFonts(edition) {
    if (!document.fonts) return;
    if (edition === "portfolio") {
      await Promise.all([400, 500, 600, 700].map(weight =>
        document.fonts.load(weight + ' 32px "Noto Serif SC"', "工匠卷首自述")));
    }
    await document.fonts.ready;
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
    const segmenter = Intl.Segmenter && new Intl.Segmenter("zh-CN",{granularity:"word"});
    const chunks = text.match(/先理清|助手|一步步|[A-Za-z0-9_.\-/+=]+|[\u3400-\u9fff]+|\r?\n|[^\S\r\n]+|./g) || [];
    const tokens = chunks.flatMap(chunk => {
      if (!/^[\u3400-\u9fff]+$/.test(chunk)) return [chunk];
      const protectedRuns = chunk.split(/(先理清|助手|一步步)/);
      return protectedRuns.flatMap(run => /^(先理清|助手|一步步)$/.test(run)
        ? [run] : segmenter ? Array.from(segmenter.segment(run),part => part.segment) : [run]);
    });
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
      grad.addColorStop(0.80, "#f7f3ea");
      grad.addColorStop(0.91, "#e5dccb");
      grad.addColorStop(0.965, "#c5b59c");
      grad.addColorStop(0.988, "#937f64");
      grad.addColorStop(1, "#6d5a42");
    } else {
      grad.addColorStop(0, "#6d5a42");
      grad.addColorStop(0.012, "#937f64");
      grad.addColorStop(0.035, "#c5b59c");
      grad.addColorStop(0.09, "#e5dccb");
      grad.addColorStop(0.20, "#f7f3ea");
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

  function createDeskTexture(THREE, maxAniso, portfolio) {
    var w = 2048, h = 2048;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#0b0a0c";
    ctx.fillRect(0, 0, w, h);
    var rg = ctx.createRadialGradient(w * 0.48, h * 0.47, 80, w * 0.5, h * 0.5, w * 0.52);
    rg.addColorStop(0, portfolio ? "#3c2e28" : "#241d17");
    rg.addColorStop(0.36, portfolio ? "#2a211c" : "#161311");
    rg.addColorStop(0.72, portfolio ? "#1a1513" : "#0c0b0c");
    rg.addColorStop(1, portfolio ? "#0e0c0b" : "#050507");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    /* Fine brushed smoked-walnut directional micro-grain */
    for (var y = 0; y < h; y += 3) {
      var alpha = 0.014 + (Math.sin(y * 0.09) + 1) * 0.008;
      ctx.fillStyle = "rgba(232, 206, 168, " + alpha.toFixed(4) + ")";
      ctx.fillRect(0, y, w, 1);
    }
    if (portfolio) {
      for (let band = 0; band < 14; band++) {
        const y0 = (band * 131 + 40) % h;
        ctx.fillStyle = band % 2 ? "rgba(86, 58, 38, 0.028)" : "rgba(18, 12, 9, 0.035)";
        ctx.fillRect(0, y0, w, 8 + (band % 5) * 3);
      }
      const sheen = ctx.createLinearGradient(0, h * 0.42, 0, h);
      sheen.addColorStop(0, "rgba(0, 0, 0, 0)");
      sheen.addColorStop(0.35, "rgba(120, 84, 54, 0.1)");
      sheen.addColorStop(1, "rgba(168, 122, 78, 0.16)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);
    }
    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  function createPaperToothTexture(THREE, maxAniso, canvas = document.createElement("canvas")) {
    const size = 512;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const pixels = ctx.createImageData(size, size);
    let seed = 90210;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const row = (i / 4 / size) | 0;
      const fiber = row % 5 === 0 ? 22 : row % 5 === 2 ? 8 : 0;
      const tone = 108 + (seed >>> 24) % 36 - fiber;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = tone;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    ctx.strokeStyle = "rgba(70, 52, 32, 0.45)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 70; i++) {
      const y = (i * 37) % size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(size * 0.3, y + (i % 5) - 2, size * 0.7, y - (i % 4), size, y + (i % 3) - 1);
      ctx.stroke();
    }
    const tex = configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, false);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }

  function createBlotterTexture(THREE, maxAniso) {
    var w = 1024, h = 1024;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d", { willReadFrequently: true });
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
    if (edition === "portfolio") {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 1350;
      const ink = canvas.getContext("2d", { willReadFrequently: true });
      const lacquer = ink.createLinearGradient(0, 0, canvas.width, canvas.height);
      lacquer.addColorStop(0, "#361814");
      lacquer.addColorStop(0.4, "#261517");
      lacquer.addColorStop(1, "#211415");
      ink.fillStyle = lacquer;
      ink.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < 38000; i++) {
        const x = (173 * i + 13 * (i % 97)) % canvas.width;
        const y = (271 * i + 23 * (i % 101)) % canvas.height;
        ink.fillStyle = i % 2 ? "#efc28b0d" : "#00000017";
        ink.fillRect(x, y, i % 3 + 1, 1);
      }
      ink.globalAlpha = 0.07;
      for (let y = 1; y < canvas.height; y += 3) {
        ink.fillStyle = y % 9 === 0 ? "#d7b48a" : "#1c1210";
        const gap = 14 + (y * 5) % 11;
        for (let x = (y * 7) % gap; x < canvas.width; x += gap) {
          ink.fillRect(x, y + ((x * 3) % 5) - 2, 7 + (x % 5), 1);
        }
      }
      ink.globalAlpha = 1;
      const bump = document.createElement("canvas");
      bump.width = 512;
      bump.height = 676;
      const grain = bump.getContext("2d", { willReadFrequently: true });
      grain.fillStyle = "#808080";
      grain.fillRect(0, 0, 512, 676);
      for (let y = 0; y < 676; y += 3) {
        grain.fillStyle = y % 9 === 0 ? "#949494" : "#6e6e6e";
        const gap = 9 + (y % 7);
        for (let x = (y * 3) % gap; x < 512; x += gap) grain.fillRect(x, y, 5, 1);
      }
      return {
        map: configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, true),
        bumpMap: configureTex(THREE, new THREE.CanvasTexture(bump), maxAniso, false)
      };
    }
    var isPortfolio = false;
    var w = 2560, h = 3300;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d", { willReadFrequently: true });

    var mw = 1280, mh = 1650;
    var rCan = document.createElement("canvas"); rCan.width = mw; rCan.height = mh;
    var rCtx = rCan.getContext("2d", { willReadFrequently: true });
    var mCan = document.createElement("canvas"); mCan.width = mw; mCan.height = mh;
    var mCtx = mCan.getContext("2d", { willReadFrequently: true });
    var bCan = document.createElement("canvas"); bCan.width = mw; bCan.height = mh;
    var bCtx = bCan.getContext("2d", { willReadFrequently: true });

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
    var ctx = c.getContext("2d", { willReadFrequently: true });
    if (edition === "portfolio") {
      ctx.fillStyle = "#f4e7d2";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const x = (i * 97) % w, y = (i * 131) % h;
        ctx.fillStyle = i % 2 ? "#fff8ea22" : "#8a70461a";
        ctx.fillRect(x, y, 1 + (i % 3), 1);
      }
      return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
    }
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

    if (edition === "platform") {
      ctx.fillStyle = "rgba(229, 188, 111, 0.42)";
      ctx.font = "600 28px " + MONO_FONT;
      ctx.textAlign = "center";
      fillTextInt(ctx, "JJH BUILDS · CASE ARCHIVE ENDPAPER", w / 2, h / 2);
    }
    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  const PORTFOLIO_PAPER_LAYERS = 23;

  function createPageEdgeTexture(THREE, maxAniso, portfolio) {
    var w = 1536, h = 384;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#efe7d6");
    bg.addColorStop(0.5, "#e6dcc8");
    bg.addColorStop(1, "#d8ccb5");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    if (portfolio) {
      let seed = 184;
      const sample = () => {
        seed = (1664525*seed+1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i=0;i<5200;i++) {
        const x = sample()*w, y = sample()*h;
        ctx.fillStyle = sample() > .48 ? "#fff9d646" : "#654d3829";
        ctx.fillRect(x,y,1+sample()*29,.45+sample()*.9);
      }
      for (let y=8;y<h;y+=3+sample()*12) {
        for (let x=-16;x<w;x+=20+sample()*75) {
          ctx.fillStyle = sample() > .3 ? "#85694023" : "#fffbea3b";
          const bend = 2*Math.sin(x*.012+y*.09);
          ctx.fillRect(x,y+bend,4+sample()*85,.64+sample()*1.2);
        }
      }
      for (let leaf = 0; leaf < PORTFOLIO_PAPER_LAYERS; leaf++) {
        const runout = .14 * Math.sin(leaf * 2.17);
        const seam = h * (1 - (leaf + .18 + runout) / PORTFOLIO_PAPER_LAYERS);
        for (let x = 0; x < w; x += 23 + sample() * 71) {
          const length = 18 + sample() * 84;
          const fiber = seam + (sample() - .5) * 1.9;
          ctx.fillStyle = "#836c4d2b";
          ctx.fillRect(x, fiber, length, .5 + sample() * .56);
          ctx.fillStyle = "#fff4da54";
          ctx.fillRect(x + sample() * 4, fiber - 1.15, length * (.44 + sample() * .5), .5);
        }
      }
    } else {
      for (let y=0;y<h;y+=4) {
        ctx.fillStyle = y%8 === 0 ? "rgba(116, 98, 72, 0.22)" : "rgba(255, 252, 244, 0.42)";
        ctx.fillRect(0,y,w,1.5);
      }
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
    var ctx = c.getContext("2d", { willReadFrequently: true });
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

  function createLeftPageTexture(THREE, ch, maxAniso, edition) {
    var w = 2560, h = 3300;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    paintPaperBase(ctx, w, h, "left");
    const printFont = edition === "portfolio" ? BOOK_SERIF : SANS_FONT;

    var mL = 204, mR = 264, innerW = w - mL - mR;
    /* Crisp running editorial header */
    ctx.fillStyle = "#5c5246";
    ctx.font = "700 48px " + MONO_FONT;
    fillTextInt(ctx, edition === "portfolio" ? ch.num : ch.kicker || ("CHAPTER " + ch.num), mL, 206);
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
    ctx.font = (edition === "portfolio" ? "700" : "800") + " 168px " + printFont;
    fillTextInt(ctx, ch.title, mL, 628);

    /* Lead paragraph */
    ctx.fillStyle = "#181512";
    ctx.font = "600 72px " + printFont;
    var leadLines = wrapLines(ctx, ch.lead || "", innerW);
    var curY = 824;
    leadLines.forEach(function (line) {
      fillTextInt(ctx, line, mL, curY);
      curY += 116;
    });

    if (ch.paragraphs && ch.paragraphs.length) {
      curY += 36;
      ctx.fillStyle = "#2b2620";
      ctx.font = "500 64px " + printFont;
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
        ctx.font = "700 62px " + printFont;
        fillTextInt(ctx, pair[0], mL, curY);

        ctx.fillStyle = "#14110e";
        ctx.font = "500 62px " + printFont;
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
    if (ch.foot) fillTextInt(ctx, ch.foot, mL, h - 156);
    ctx.textAlign = "right";
    fillTextInt(ctx, "— " + ch.num + " —", w - mR, h - 156);
    ctx.textAlign = "left";

    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  function paintPortfolioRight(ctx, ch, images, paper) {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const left = Math.round(w * .13), right = Math.round(w * .88);
    if (paper) ctx.drawImage(paper, 0, 0);
    else paintPaperBase(ctx, w, h, "right");
    const plates = PORTFOLIO_IMAGES[ch.index] || [];
    if (ch.index === 4) {
      const preview = images[plates[0][1]];
      if (preview?.naturalWidth) {
        const width = right - left;
        ctx.drawImage(preview, left, h*.17, width, width * preview.naturalHeight / preview.naturalWidth);
      }
      return;
    }

    const thumbWidth = (right-left) * .64;
    plates.forEach(([,src],i) => {
      const y = h * (.095 + i*.278);
      const preview = images[src];
      if (preview?.naturalWidth) {
        const fit = Math.min(thumbWidth / preview.naturalWidth, h*.205 / preview.naturalHeight);
        ctx.drawImage(preview, left, y, preview.naturalWidth * fit, preview.naturalHeight * fit);
      }
    });
  }

  function createPortfolioRightTexture(THREE, ch, maxAniso, images, paper) {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 2652;
    paintPortfolioRight(canvas.getContext("2d", { willReadFrequently: true }), ch, images, paper);
    return configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, true);
  }

  function createBindingPrintTexture(THREE, maxAniso) {
    const canvas = document.createElement("canvas");
    const w = canvas.width = 2048;
    const h = canvas.height = 2652;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const {outline, cuts} = windowStock();
    // Stock coordinates are the unfolded frame, measured from its hinge.
    const trace = points => {
      ctx.beginPath();
      points.forEach(([x, y], i) => {
        const u = w * (.5 + x / PAGE_WIDTH);
        const v = h * (.5 + (WINDOW_BASE_Z - y) / PAGE_HEIGHT);
        if (i === 0) ctx.moveTo(u, v);
        else ctx.lineTo(u, v);
      });
      ctx.closePath();
      ctx.stroke();
    };
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 5.6;
    trace(outline);
    ctx.lineWidth = 5.0;
    for (const cut of cuts) {
      trace(Array.isArray(cut[0]) ? cut : [
        [cut[0],cut[1]], [cut[0],cut[3]], [cut[2],cut[3]], [cut[2],cut[1]]
      ]);
    }
    return configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, false);
  }

  // Fast 5-tap PCF used for secondary shadow receivers so FXC compiles 3x faster with smooth penumbras.
  const FAST_5TAP_PCF = `#if defined( SHADOWMAP_TYPE_PCF )
\t\t\tvec2 texelSize = vec2( 1.0 ) / shadowMapSize;
\t\t\tvec2 stepR = texelSize * shadowRadius;
\t\t\tshadow = (
\t\t\t  texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) * 2.0 +
\t\t\t  texture2DCompare( shadowMap, shadowCoord.xy + vec2( -stepR.x, -stepR.y ), shadowCoord.z ) +
\t\t\t  texture2DCompare( shadowMap, shadowCoord.xy + vec2(  stepR.x, -stepR.y ), shadowCoord.z ) +
\t\t\t  texture2DCompare( shadowMap, shadowCoord.xy + vec2( -stepR.x,  stepR.y ), shadowCoord.z ) +
\t\t\t  texture2DCompare( shadowMap, shadowCoord.xy + vec2(  stepR.x,  stepR.y ), shadowCoord.z )
\t\t\t) * ( 1.0 / 6.0 );
\t\t#elif defined( SHADOWMAP_TYPE_PCF_SOFT )`;

  // Two lobes. The tight disk keeps 工 holes as openings. The wide disk feathers the long frame edge.
  function densePenumbraFn(fnName, contactSpread) {
    const golden = Math.PI * (3 - Math.sqrt(5));
    const lobe = (count, name, reachName) => {
      const offsets = [];
      const lines = [`\t\t\tfloat ${name} = 0.0;`];
      for (let i = 0; i < count; i++) {
        const radius = Math.sqrt((i + 0.5) / count);
        const theta = i * golden;
        const x = (radius * Math.cos(theta)).toFixed(5);
        const y = (radius * Math.sin(theta)).toFixed(5);
        offsets.push(`vec2(${x}, ${y})`);
      }
      lines.push(
        `\t\t\t#if __VERSION__ >= 300`,
        `\t\t\tconst vec2 ${name}Offsets[${count}] = vec2[${count}](${offsets.join(", ")});`,
        `\t\t\tfor (int i = 0; i < ${count}; ++i) {`,
        `\t\t\t  vec2 point = mat2(cs, sn, -sn, cs) * ${name}Offsets[i];`,
        `\t\t\t  ${name} += texture2DCompare(shadowMap, shadowCoord.xy + point * ${reachName}, shadowCoord.z);`,
        `\t\t\t}`,
        `\t\t\t#else`,
        ...offsets.map(point => `\t\t\t${name} += texture2DCompare(shadowMap, shadowCoord.xy + mat2(cs, sn, -sn, cs) * ${point} * ${reachName}, shadowCoord.z);`),
        `\t\t\t#endif`
      );
      lines.push(`\t\t\t${name} *= ${(1 / count).toFixed(8)};`);
      return lines.join("\n");
    };
    const guardSamples = contactSpread ? `
\t\t\tvec4 blockers = vec4(
\t\t\t  unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + guard ) ),
\t\t\t  unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + vec2( guard.x, -guard.y ) ) ),
\t\t\t  unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + vec2( -guard.x, guard.y ) ) ),
\t\t\t  unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy - guard ) ) );
\t\t\tfloat center = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy ) );
\t\t\tvec4 blocked = 1.0 - step( vec4( shadowCoord.z ), blockers );
\t\t\tfloat centerBlocked = 1.0 - step( shadowCoord.z, center );
\t\t\tfloat blockCount = dot( vec4( 1.0 ), blocked ) + centerBlocked;
\t\t\tfloat guardCoverage = 5.0 - blockCount;` : `
\t\t\tfloat guardCoverage = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z )
\t\t\t  + texture2DCompare( shadowMap, shadowCoord.xy + guard * vec2( 1., 1. ), shadowCoord.z )
\t\t\t  + texture2DCompare( shadowMap, shadowCoord.xy + guard * vec2( 1., -1. ), shadowCoord.z )
\t\t\t  + texture2DCompare( shadowMap, shadowCoord.xy + guard * vec2( -1., 1. ), shadowCoord.z )
\t\t\t  + texture2DCompare( shadowMap, shadowCoord.xy - guard, shadowCoord.z );`;
    const spread = contactSpread ? `
\t\t\tfloat blockerDepth = ( dot( blocked, blockers ) + center * centerBlocked ) / blockCount;
\t\t\tfloat separation = max( 0.0, shadowCoord.z - blockerDepth );
\t\t\tvec2 penumbra = clamp( separation * deskEmitterProjection, .65 * texelSize, .86 * guard );` : "";
    return `
\tfloat ${fnName}( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
\t\tfloat shadow = 1.0;
\t\tshadowCoord.xyz /= shadowCoord.w;
\t\tshadowCoord.z += shadowBias;
\t\tbool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
\t\tif ( inFrustum && shadowCoord.z <= 1.0 ) {
\t\t\tvec2 texelSize = vec2( 1.0 ) / shadowMapSize;
\t\t\tvec2 guard = shadowRadius * ${contactSpread ? "4.2" : "2.55"} * texelSize;
${guardSamples}
\t\t\tif ( guardCoverage <= 0.0 ) return 0.0;
\t\t\tif ( guardCoverage >= 5.0 ) return 1.0;
${spread}
\t\t\tfloat spin = fract( sin( dot( shadowCoord.xy , vec2( 23.14069, 91.29188 ) ) ) * 43758.5453 ) * 6.2831853;
\t\t\tfloat cs = cos( spin );
\t\t\tfloat sn = sin( spin );
\t\t\tvec2 tightReach = ${contactSpread ? "penumbra * .30" : "shadowRadius * .38 * texelSize"};
\t\t\tvec2 wideReach = ${contactSpread ? "penumbra" : "shadowRadius * 3.4 * texelSize"};
${lobe(contactSpread ? 10 : 8, "shadowTight", "tightReach")}
${lobe(contactSpread ? 7 : 6, "shadowWide", "wideReach")}
\t\t\tshadow = mix( shadowWide, shadowTight, ${contactSpread ? ".76" : ".78"} );
\t\t}
\t\treturn shadow;
\t}`;
  }
  const DENSE_SHADOW_FN = densePenumbraFn("getDenseShadow", false);
  const DESK_SHADOW_FN = densePenumbraFn("getDeskShadow", true);
  const PCF_BLOCK = /#if defined\( SHADOWMAP_TYPE_PCF \)\n\t\t\tvec2 texelSize = vec2\( 1\.0 \) \/ shadowMapSize;[\s\S]*?#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)/;

  const LATTICE_SHADOW = (() => {
    const disk = (name, count) => {
      const taps = Array.from({ length: count }, (_, i) => {
        const r = Math.sqrt((i + 0.5) / count);
        const theta = i * Math.PI * (3 - Math.sqrt(5));
        const x = (r * Math.cos(theta)).toFixed(5);
        const y = (r * Math.sin(theta)).toFixed(5);
        return `texture2DCompare(depths, uv + rotation * vec2(${x}, ${y}) * ${name}Reach, key)`;
      });
      return `float ${name} = (${taps.join(" + ")}) * ${(1 / count).toFixed(8)};`;
    };
    return `
      float getLatticeShadow(sampler2D depths, vec2 mapSize, float bias, float radius, vec4 coord) {
        vec3 projected = coord.xyz / coord.w;
        vec2 uv = projected.xy;
        vec2 margins = min(uv, 1.0 - uv);
        float margin = min(margins.x, margins.y);
        if (margin <= 0.0 || projected.z <= 0.0 || projected.z >= 1.0) return 1.0;
        float edgeCoverage = smoothstep(0.0, 0.075, margin);
        float key = projected.z + bias;
        vec2 texel = 1.0 / mapSize;
        // Vary the disk on the shadow map so the source stays fixed to the paper as it moves.
        vec2 cell = floor(uv * mapSize * 2.0);
        float grain = fract(52.9829189 * fract(dot(cell, vec2(0.06711056, 0.00583715))));
        float angle = grain * 6.2831853;
        float c = cos(angle), s = sin(angle);
        mat2 rotation = mat2(c, s, -s, c);
        vec2 stepX = rotation * vec2(1.0, 0.0) * texel * radius;
        vec2 stepY = rotation * vec2(0.0, 1.0) * texel * radius;
        vec4 neighbors = vec4(
          unpackRGBAToDepth(texture2D(depths, uv - stepX)),
          unpackRGBAToDepth(texture2D(depths, uv + stepX)),
          unpackRGBAToDepth(texture2D(depths, uv - stepY)),
          unpackRGBAToDepth(texture2D(depths, uv + stepY))
        );
        vec4 blocked = 1.0 - step(vec4(key - 0.00042), neighbors);
        float blockerCount = dot(blocked, vec4(1.0));
        vec4 gaps = max(vec4(0.0), key - neighbors) * blocked;
        float gap = dot(gaps, vec4(1.0)) / max(1.0, blockerCount);
        float outerGap = max(max(gaps.x, gaps.y), max(gaps.z, gaps.w));
        // A nearer cut sets the firm shadow while deeper walls spread its penumbra.
        float distanceFalloff = smoothstep(0.003, 0.075, gap);
        float edgeFalloff = smoothstep(0.006, 0.18, outerGap);
        vec2 contactReach = radius * mix(0.11, 0.22, distanceFalloff) * texel;
        vec2 falloffReach = radius * mix(0.58, 2.32, edgeFalloff) * texel;
        ${disk("contact", 10)}
        ${disk("falloff", 16)}
        // Keep a bright opening bounded by stock instead of averaging it into that stock.
        float pinhole = smoothstep(0.42, 0.88, contact) * smoothstep(1.6, 3.8, blockerCount);
        float softness = mix(0.18, 0.63, distanceFalloff) * (1.0 - 0.93 * pinhole);
        return mix(1.0, mix(contact, falloff, softness), edgeCoverage);
      }
    `;
  })();

  function useExteriorShadow(THREE, material) {
    const prior = material.onBeforeCompile;
    const priorKey = material.customProgramCacheKey?.bind(material);
    material.onBeforeCompile = shader => {
      if (prior) prior(shader);
      const source = THREE.ShaderChunk.shadowmap_pars_fragment;
      const fast = source.replace(PCF_BLOCK, FAST_5TAP_PCF);
      if (fast !== source) {
        shader.fragmentShader = shader.fragmentShader.replace("#include <shadowmap_pars_fragment>", fast);
      }
      let body = shader.fragmentShader.includes("#include <lights_fragment_begin>")
        ? shader.fragmentShader.replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin)
        : shader.fragmentShader;
      body = body.replace(
        "defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )",
        "defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX == 0 && 0 < NUM_SPOT_LIGHT_SHADOWS )"
      ).replace(
        "defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )",
        "0"
      );
      shader.fragmentShader = body;
    };
    material.customProgramCacheKey = () => (priorKey ? priorKey() : "std") + "|ext-shadow";
    return material;
  }

  function useDensePenumbra(THREE, material, { lattice = false, desk = false, room = false, noDirShadow = false, paperSpread = null } = {}) {
    const prior = material.onBeforeCompile;
    const priorKey = material.customProgramCacheKey?.bind(material);
    material.onBeforeCompile = shader => {
      if (prior) prior(shader);
      const source = THREE.ShaderChunk.shadowmap_pars_fragment;
      const fast = source.replace(PCF_BLOCK, FAST_5TAP_PCF);
      if (fast === source) return;
      const extraFn = lattice ? LATTICE_SHADOW : desk ? DESK_SHADOW_FN : DENSE_SHADOW_FN;
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <shadowmap_pars_fragment>",
        fast.replace("vec2 cubeToUV(", extraFn + "\nvec2 cubeToUV(")
      );
      let body = shader.fragmentShader.includes("#include <lights_fragment_begin>")
        ? shader.fragmentShader.replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin)
        : shader.fragmentShader;
      const spotIdx = room ? 1 : 0;
      body = body.replace(
        "defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )",
        `defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX == ${spotIdx} && ${spotIdx} < NUM_SPOT_LIGHT_SHADOWS )`
      );
      if (!lattice) {
        body = body.replace(
          "getShadow( spotShadowMap[ i ]",
          (desk ? "getDeskShadow" : "getDenseShadow") + "( spotShadowMap[ i ]"
        );
      }
      if (paperSpread) {
        // Only the page receivers soften as the moving sheet rises off the stack.
        shader.uniforms.paperShadowSpread = paperSpread;
        body = "uniform float paperShadowSpread;\n" + body.replace(
          "spotLightShadow.shadowRadius, vSpotLightCoord[ i ]",
          "(spotLightShadow.shadowRadius + paperShadowSpread), vSpotLightCoord[ i ]"
        );
      }
      if (lattice) {
        body = body.replace("getShadow( directionalShadowMap[ i ]", "getLatticeShadow( directionalShadowMap[ i ]");
      } else if (room || noDirShadow) {
        body = body.replace(
          "defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )",
          "0"
        );
      }
      shader.fragmentShader = body;
    };
    material.customProgramCacheKey = () => (priorKey ? priorKey() : "std") +
      (lattice ? "|lattice-penumbra" : desk ? "|desk-penumbra" : room ? "|room-penumbra" : noDirShadow ? "|dense-nodir" : "|dense-penumbra") +
      (paperSpread ? "|paper-spread" : "");
  }

  function traceStock(ctx, outline, cuts) {
    const trace = points => {
      ctx.moveTo(...points[0]);
      for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
      ctx.closePath();
    };
    ctx.beginPath();
    trace(outline);
    for (const cut of cuts) {
      trace(Array.isArray(cut[0]) ? cut :
        [[cut[0],cut[1]], [cut[0],cut[3]], [cut[2],cut[3]], [cut[2],cut[1]]]);
    }
  }

  function paintStockFace(canvas, outline, cuts, tooth) {
    const size = canvas.width = canvas.height = 1024;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const width = FRAME_WIDTH + .10;
    const height = FRAME_HEIGHT + .10;
    const paper = ctx.createLinearGradient(0, size * .06, size, size * .94);
    paper.addColorStop(0, "#e5d2ae");
    paper.addColorStop(.32, "#d8bf95");
    paper.addColorStop(.68, "#c2a174");
    paper.addColorStop(1, "#a68256");
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, size, size);
    // Subtle laid-paper horizontal wire lines so the stock feels like thick cotton board even at full frame.
    ctx.fillStyle = "rgba(88, 60, 32, .046)";
    for (let y = 0; y < size; y += 5) ctx.fillRect(0, y, size, 1);
    // Warm vertical hinge-contact crease shadow near the bottom fold (y = 0) so the sculpture grounds onto the page.
    const hingeGrad = ctx.createLinearGradient(0, size * .88, 0, size);
    hingeGrad.addColorStop(0, "rgba(74, 46, 22, 0)");
    hingeGrad.addColorStop(1, "rgba(62, 36, 16, .22)");
    ctx.fillStyle = hingeGrad;
    ctx.fillRect(0, size * .88, size, size * .12);
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = .38;
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        ctx.drawImage(tooth, x * size / 2, y * size / 2, size / 2, size / 2);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.setTransform(size / width, 0, 0, -size / height, size / 2, size * (1 - .05 / height));
    // The cap geometry already cuts this stock out. Keeping the canvas unmasked
    // avoids rasterizing hundreds of tiny holes again for every deboss stroke.
    const tracePoly = points => {
      ctx.moveTo(...points[0]);
      for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
      ctx.closePath();
    };
    const traceCut = cut => tracePoly(Array.isArray(cut[0]) ? cut :
      [[cut[0],cut[1]], [cut[0],cut[3]], [cut[2],cut[3]], [cut[2],cut[1]]]);
    const mainWindow = cuts[0];
    const joints = [];
    const pinholes = [];
    for (let i = 1; i < cuts.length; i++) {
      const c = cuts[i];
      if (Array.isArray(c[0]) && c.length > 4) joints.push(c);
      else pinholes.push(c);
    }
    // Break the solid perimeter and inner window rim with fine blind-debossed paper rabbet creases
    // so the frame reads as thin precision-scored laminated card rather than a chunky UI picture border.
    ctx.lineJoin = "miter";
    const xOut = FRAME_WIDTH / 2, hOut = FRAME_HEIGHT;
    const halfWin = WINDOW_WIDTH / 2, winBot = WINDOW_CENTER - halfWin, winTop = WINDOW_CENTER + halfWin;
    const strokeRabbet = (inset, lw, shadowCol, hiCol) => {
      const bx = xOut - inset, bh = hOut - inset;
      const step = .10;
      const pts = [[-bx, inset], [bx, inset], [bx, bh - step], [bx - step, bh - step],
        [bx - step, bh], [-bx + step, bh], [-bx + step, bh - step], [-bx, bh - step]];
      ctx.save();
      ctx.translate(-.003, -.004);
      ctx.beginPath(); tracePoly(pts);
      ctx.lineWidth = lw; ctx.strokeStyle = shadowCol; ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(.0025, .0035);
      ctx.beginPath(); tracePoly(pts);
      ctx.lineWidth = lw * .72; ctx.strokeStyle = hiCol; ctx.stroke();
      ctx.restore();
    };
    strokeRabbet(.015, .0092, "rgba(62, 34, 14, .44)", "rgba(255, 252, 236, .74)");
    strokeRabbet(.029, .0066, "rgba(74, 42, 18, .34)", "rgba(255, 251, 234, .60)");
    strokeRabbet(.043, .0048, "rgba(86, 52, 24, .24)", "rgba(255, 250, 234, .46)");
    // Triple-stepped inner window sill (内窗台) with 45-degree miter corner creases so the square window
    // reads like precision laminated museum matboard even at full-frame distance.
    for (const [exp, lw, sh, hi] of [
      [.012, .0102, "rgba(56, 30, 12, .52)", "rgba(255, 253, 240, .86)"],
      [.025, .0070, "rgba(72, 40, 18, .38)", "rgba(255, 251, 236, .66)"],
      [.038, .0050, "rgba(86, 50, 24, .26)", "rgba(255, 250, 234, .48)"]
    ]) {
      const r = [[-halfWin - exp, winBot - exp], [halfWin + exp, winBot - exp],
        [halfWin + exp, winTop + exp], [-halfWin - exp, winTop + exp]];
      ctx.save();
      ctx.translate(-.003, -.004);
      ctx.beginPath(); tracePoly(r);
      ctx.lineWidth = lw; ctx.strokeStyle = sh; ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(.0025, .0035);
      ctx.beginPath(); tracePoly(r);
      ctx.lineWidth = lw * .72; ctx.strokeStyle = hi; ctx.stroke();
      ctx.restore();
    }
    // Crisp 45-degree miter creases at the 4 inner window corners and outer stepped shoulders.
    ctx.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const wx = sx * halfWin, wy = sy < 0 ? winBot : winTop;
      ctx.moveTo(wx, wy); ctx.lineTo(wx + sx * .042, wy + sy * .042);
    }
    ctx.save(); ctx.translate(-.002, -.0025); ctx.lineWidth = .0044; ctx.strokeStyle = "rgba(74, 44, 20, .32)"; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(.0018, .0022); ctx.lineWidth = .0034; ctx.strokeStyle = "rgba(255, 252, 238, .58)"; ctx.stroke(); ctx.restore();

    // Woven blind-debossed Bubujin 工-spine & half-step running-bond mortise channels so the
    // locked 3x11 and 10x2 fields read as intricate interlocking hand-scored latticework at full frame.
    const scoreBubujinJoinery = (gx, gy, gw, gh, cols, rows, vertical = false) => {
      const dx = gw / cols, dy = gh / rows;
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = gx + (c + .5) * dx, cy = gy + (r + .5) * dy;
          if (vertical) {
            // Raised 工 spine running horizontally across each vertical side cell + top/bottom bars.
            ctx.moveTo(gx + c * dx + dx * .14, cy); ctx.lineTo(gx + (c + 1) * dx - dx * .14, cy);
            ctx.moveTo(gx + c * dx + dx * .14, gy + r * dy + dy * .38); ctx.lineTo(gx + c * dx + dx * .14, gy + (r + 1) * dy - dy * .38);
            ctx.moveTo(gx + (c + 1) * dx - dx * .14, gy + r * dy + dy * .38); ctx.lineTo(gx + (c + 1) * dx - dx * .14, gy + (r + 1) * dy - dy * .38);
          } else {
            // Raised 工 spine running vertically inside each top/bottom cell + stepped bars.
            ctx.moveTo(cx, gy + r * dy + dy * .14); ctx.lineTo(cx, gy + (r + 1) * dy - dy * .14);
            ctx.moveTo(gx + c * dx + dx * .36, gy + r * dy + dy * .14); ctx.lineTo(gx + (c + 1) * dx - dx * .36, gy + r * dy + dy * .14);
            ctx.moveTo(gx + c * dx + dx * .36, gy + (r + 1) * dy - dy * .14); ctx.lineTo(gx + (c + 1) * dx - dx * .36, gy + (r + 1) * dy - dy * .14);
          }
        }
      }
      if (vertical) {
        for (let c = 1; c < cols; c++) {
          const x = gx + c * dx;
          for (let r = 0; r < rows; r += 2) {
            const off = (c & 1) ? dy * .45 : 0;
            const y0 = Math.max(gy, gy + r * dy + off);
            const y1 = Math.min(gy + gh, y0 + dy * 1.15);
            if (y1 > y0) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); }
          }
        }
        for (let r = 1; r < rows; r++) {
          const y = gy + r * dy;
          const cStart = (r & 1) ? 0 : 1;
          const x0 = gx + cStart * dx;
          const x1 = Math.min(gx + gw, x0 + dx * 2);
          ctx.moveTo(x0, y); ctx.lineTo(x1, y);
        }
      } else {
        for (let r = 1; r < rows; r++) {
          const y = gy + r * dy;
          for (let c = 0; c < cols; c += 2) {
            const x0 = gx + c * dx + dx * .12;
            const x1 = Math.min(gx + gw, x0 + dx * 1.35);
            ctx.moveTo(x0, y); ctx.lineTo(x1, y);
          }
        }
        for (let c = 1; c < cols; c++) {
          const x = gx + c * dx;
          const y0 = gy + ((c & 1) ? 0 : dy * .48);
          const y1 = Math.min(gy + gh, y0 + dy * 1.18);
          ctx.moveTo(x, y0); ctx.lineTo(x, y1);
        }
      }
      ctx.save();
      ctx.translate(-.0022, -.0028);
      ctx.lineWidth = .0042;
      ctx.strokeStyle = "rgba(74, 42, 18, .26)";
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(.0020, .0024);
      ctx.lineWidth = .0036;
      ctx.strokeStyle = "rgba(255, 253, 240, .58)";
      ctx.stroke();
      ctx.restore();
    };
    const sideW = xOut - halfWin - .09;
    scoreBubujinJoinery(-xOut + .049, .055, sideW, hOut - .205, 3, 11, true);
    scoreBubujinJoinery(xOut - .049 - sideW, .055, sideW, hOut - .205, 3, 11, true);
    scoreBubujinJoinery(-halfWin + .025, .042, WINDOW_WIDTH - .05, winBot - .076, 10, 2, false);
    scoreBubujinJoinery(-halfWin + .025, winTop + .037, WINDOW_WIDTH - .05, hOut - winTop - .083, 10, 2, false);

    // Raking light catches one lip of each cut and leaves the opposite wall recessed.
    // Separate large perimeter/window strokes from crisp 工-joints and fine pinholes so the
    // pinhole field reads densely instead of muddying into wide brown blur.
    ctx.lineJoin = "round";
    // 1. Outer outline + inner square window: deeper stepped paper relief
    ctx.save();
    ctx.translate(-.0075, -.0105);
    ctx.beginPath(); tracePoly(outline); traceCut(mainWindow);
    for (const [lw, col] of [[.056, "rgba(86, 54, 28, .16)"], [.026, "rgba(78, 46, 22, .30)"], [.010, "rgba(54, 32, 16, .38)"]]) {
      ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.translate(.0045, .0075);
    ctx.beginPath(); tracePoly(outline); traceCut(mainWindow);
    ctx.lineWidth = .0095; ctx.strokeStyle = "rgba(255, 252, 236, .80)"; ctx.stroke();
    ctx.restore();

    // 2. 工-joints: sharp pressed shadow + crisp bright upper-left backlit lip
    ctx.save();
    ctx.translate(-.0056, -.0078);
    ctx.beginPath(); for (const c of joints) traceCut(c);
    for (const [lw, col] of [[.028, "rgba(76, 44, 20, .24)"], [.014, "rgba(62, 34, 14, .42)"], [.0062, "rgba(42, 22, 9, .54)"]]) {
      ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.translate(.0034, .0054);
    ctx.beginPath(); for (const c of joints) traceCut(c);
    ctx.lineWidth = .0074; ctx.strokeStyle = "rgba(255, 253, 242, .92)"; ctx.stroke();
    ctx.restore();

    // 3. Pinholes & needles: tight micro-cut contrast so the entire pinhole field sparkles at distance
    ctx.save();
    ctx.translate(-.0032, -.0046);
    ctx.beginPath(); for (const c of pinholes) traceCut(c);
    for (const [lw, col] of [[.013, "rgba(68, 38, 16, .38)"], [.0056, "rgba(40, 20, 8, .54)"]]) {
      ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.translate(.0024, .0036);
    ctx.beginPath(); for (const c of pinholes) traceCut(c);
    ctx.lineWidth = .0058; ctx.strokeStyle = "rgba(255, 254, 246, .96)"; ctx.stroke();
    ctx.restore();

  }

  function createStockFace(THREE, canvas, anisotropy) {
    const texture = configureTex(THREE, new THREE.CanvasTexture(canvas), anisotropy, true);
    texture.repeat.set(1 / (FRAME_WIDTH + .10), 1 / (FRAME_HEIGHT + .10));
    texture.offset.set(.5, .05 / (FRAME_HEIGHT + .10));
    return texture;
  }

  function createPageLattice(THREE) {
    const pad = .16;
    const width = FRAME_WIDTH + 2 * pad;
    const height = FRAME_HEIGHT + 2 * pad;
    const {outline, cuts} = windowStock();
    const textures = [];
    const fromWorld = { value:new THREE.Matrix4() };
    const power = { value:0 };
    const lightDrift = { value:0 };

    function makeMask(ray) {
      const canvas = document.createElement("canvas");
      const size = canvas.width = canvas.height = 1024;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const shear = ray.x * Math.cos(WINDOW_TILT);
      const depth = Math.sin(WINDOW_TILT) - ray.z * Math.cos(WINDOW_TILT);
      ctx.setTransform(size / width, 0, 0, -size / height, size / 2, size * (1 - pad / height));
      const projected = cuts.map(cut => {
        if (!Array.isArray(cut[0]) || cut.length !== 4) return cut;
        // The finite source rounds the needle apertures. Compensate for the
        // projected shear on the receiving leaf while conserving their area.
        const x = (cut[0][0] + cut[2][0]) * .5;
        const y = (cut[0][1] + cut[2][1]) * .5;
        const area = Math.abs((cut[2][0] - cut[0][0]) * (cut[2][1] - cut[0][1]) * depth);
        const radius = Math.sqrt(area / Math.PI);
        return Array.from({length:12}, (_, index) => {
          const angle = index * Math.PI / 6;
          const dy = Math.sin(angle) * radius / depth;
          return [x + Math.cos(angle) * radius + shear * dy, y + dy];
        });
      });
      traceStock(ctx, outline, projected);
      ctx.fill("evenodd");
      const texture = new THREE.CanvasTexture(canvas);
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      textures.push(texture);
      return texture;
    }

    function shade(material, side) {
      const prior = material.onBeforeCompile;
      const priorKey = material.customProgramCacheKey.bind(material);
      const bounce = side === "left";
      // The facing leaf catches a low reflected path. The window leaf catches direct
      // transmission close to the normal of the locked stock.
      const ray = { value:bounce ? new THREE.Vector3(.95, 1, .57) : new THREE.Vector3(.35, 1, .90) };
      const mask = { value:makeMask(ray.value) };
      material.onBeforeCompile = (shader, renderer) => {
        prior.call(material, shader, renderer);
        shader.uniforms.latticeMask = mask;
        shader.uniforms.latticeFromWorld = fromWorld;
        shader.uniforms.latticeRay = ray;
        shader.uniforms.latticePower = power;
        shader.uniforms.latticeLightDrift = lightDrift;
        shader.vertexShader = "uniform mat4 latticeFromWorld;\nvarying vec3 latticePoint;\n" +
          shader.vertexShader.replace("#include <project_vertex>", `
            #include <project_vertex>
            latticePoint = (latticeFromWorld * modelMatrix * vec4(transformed, 1.0)).xyz;
          `);
        shader.fragmentShader = `
          uniform sampler2D latticeMask;
          uniform mat4 latticeFromWorld;
          uniform vec3 latticeRay;
          uniform float latticePower;
          uniform float latticeLightDrift;
          varying vec3 latticePoint;

          float projectedLattice() {
            if (latticePower < .001) return 1.0;
            vec3 ray = mat3(latticeFromWorld) * (latticeRay + vec3(latticeLightDrift, 0.0, 0.0));
            if (abs(ray.z) < .06) return 1.0;
            float travel = -latticePoint.z / ray.z;
            if (travel <= 0.0) return 1.0;
            vec2 stock = latticePoint.xy + ray.xy * travel;
            vec2 extent = vec2(${width.toFixed(4)}, ${height.toFixed(4)});
            vec2 uv = (stock + vec2(${(width / 2).toFixed(4)}, ${pad})) / extent;
            float separation = smoothstep(.04, 2.1, travel);
            // The short kernel preserves the register cut and crisp pinhole field. A broader,
            // low-energy kernel feathers the outside of the stock without filling the pins.
            vec2 fine = vec2(mix(.0010, .0023, separation));
            float core = texture2D(latticeMask, uv).a * .44;
            core += .14 * (
              texture2D(latticeMask, uv + vec2(fine.x, 0.0)).a +
              texture2D(latticeMask, uv - vec2(fine.x, 0.0)).a +
              texture2D(latticeMask, uv + vec2(0.0, fine.y)).a +
              texture2D(latticeMask, uv - vec2(0.0, fine.y)).a
            );
            vec2 wide = vec2(mix(.012, .047, separation));
            float halo = (
              texture2D(latticeMask, uv + vec2(wide.x, 0.0), 2.3).a +
              texture2D(latticeMask, uv - vec2(wide.x, 0.0), 2.3).a +
              texture2D(latticeMask, uv + wide * vec2(.5,.866), 2.3).a +
              texture2D(latticeMask, uv + wide * vec2(-.5,.866), 2.3).a +
              texture2D(latticeMask, uv + wide * vec2(.5,-.866), 2.3).a +
              texture2D(latticeMask, uv + wide * vec2(-.5,-.866), 2.3).a
            ) / 6.0;
            // Feather the long cuts at the perimeter more than the etched detail.
            float outerEdge = min(abs(abs(stock.x) - ${(FRAME_WIDTH / 2).toFixed(4)}),
              min(abs(stock.y), abs(stock.y - ${FRAME_HEIGHT.toFixed(4)})));
            vec2 windowEdge = abs(stock - vec2(0.0, ${WINDOW_CENTER.toFixed(4)})) - ${(WINDOW_WIDTH / 2).toFixed(4)};
            float edge = min(outerEdge, abs(max(windowEdge.x, windowEdge.y)));
            float rim = smoothstep(.004, .082, edge);
            float fineWeight = mix(.86, .70, separation) * mix(.24, 1.0, rim);
            float transmission = mix(halo, core, fineWeight);
            // Off-axis light meets the inner paper walls. The near-normal component
            // still passes through the aligned fine cuts.
            vec2 registerShift = clamp(ray.xy * (${ARCHIVE_REGISTER_DEPTH.toFixed(3)} / ray.z), vec2(-.06), vec2(.06)) / extent;
            float middle = texture2D(latticeMask, uv + registerShift, 1.6).a;
            float rear = texture2D(latticeMask, uv + 3.0 * registerShift, 2.4).a;
            float wall = mix(middle, rear, .58) * mix(.48, 1.0, rim);
            transmission += mix(.40, .22, separation) * wall * transmission * (1.0 - transmission);
            return 1.0 - transmission * latticePower * ${bounce ? ".80" : ".90"};
          }
        ` + (shader.fragmentShader.includes("#include <lights_fragment_begin>")
          ? shader.fragmentShader.replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin)
          : shader.fragmentShader
        ).replace(
          /getShadow\( directionalShadowMap\[ i \][^\n]*?vDirectionalShadowCoord\[ i \] \)/,
          "projectedLattice()"
        );
      };
      material.customProgramCacheKey = () => priorKey() + "|page-lattice-" + side;
    }

    return {textures, shade, pose(frame, amount, drift) {
      power.value = amount;
      lightDrift.value = drift;
      if (amount > .001) {
        frame.updateWorldMatrix(true, false);
        fromWorld.value.copy(frame.matrixWorld).invert();
      }
    }};
  }

  function shadeBindingPrint(shader, map, amount) {
    shader.uniforms.bindingPrint = map;
    shader.uniforms.bindingInk = amount;
      shader.fragmentShader = "uniform sampler2D bindingPrint;\nuniform float bindingInk;\n" +
      shader.fragmentShader.replace("#include <map_fragment>",
        "#include <map_fragment>\n#ifdef USE_MAP\n" +
        "float inkLine = texture2D(bindingPrint, vUv).a;\n" +
        "float sweep = smoothstep(0.12, 0.0, vUv.y - bindingInk * 1.08);\n" +
        "float stamp = smoothstep(0.18, 0.46, bindingInk) * sweep;\n" +
        "diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.28, .19, .13), inkLine * stamp);\n#endif"
      );
  }

  function createPlatformRightPageTexture(THREE, ch, maxAniso) {
    var w = 2560, h = 3300;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    paintPaperBase(ctx, w, h, "right");

    var mL = 276, mR = 216, innerW = w - mL - mR;
    ctx.fillStyle = "#5e5448";
    ctx.font = "700 48px " + MONO_FONT;
    fillTextInt(ctx, "INTERACTIVE WINDOW", mL, 206);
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
    fillTextInt(ctx, "JJH BUILDS · " + ch.num, w - mR, h - 156);
    ctx.textAlign = "left";

    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  function createWindowArtTexture(THREE, ch, replayImg, maxAniso) {
    var w = 2048, h = 1280;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#121319");
    bg.addColorStop(1, "#07080c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (ch.index === 2 && replayImg && replayImg.complete && replayImg.naturalWidth > 0) {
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
    var ctx = c.getContext("2d", { willReadFrequently: true });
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

  function createGroundAOTexture(THREE, size = 1024) {
    var c = document.createElement("canvas");
    c.width = size; c.height = size;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    var center = size / 2;
    var rg = ctx.createRadialGradient(center, center, size * (120 / 1024), center, center, size * (496 / 1024));
    rg.addColorStop(0, "rgba(0, 0, 0, 0.72)");
    rg.addColorStop(0.56, "rgba(0, 0, 0, 0.42)");
    rg.addColorStop(0.82, "rgba(0, 0, 0, 0.12)");
    rg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, size, size);
    var tex = new THREE.CanvasTexture(c);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }

  function shadeDeskBookContact(THREE, desk, tableEdge, book, cover, boardWidth, boardDepth, lampLight) {
    const bookPose = { value: new THREE.Vector4() };
    const boardExtent = { value: new THREE.Vector2(boardWidth / 2, boardDepth / 2) };
    const leftContact = { value: 0 };
    // Convert packed spotlight depth separation into a realistic contact-hardening aperture in UVs
    // so the lifted cover casts a crisp silhouette near the spine and softens naturally with lift.
    const near = lampLight.shadow.camera.near;
    const range = lampLight.distance || lampLight.shadow.camera.far;
    const emitterProjection = new THREE.Vector2(.221, .1315)
      .multiplyScalar(0.21 * (range - near) / (2 * range * near * Math.tan(lampLight.angle)));
    const updateBookPose = () => {
      const yaw = book.rotation.y;
      bookPose.value.set(book.position.x, book.position.z, Math.cos(yaw), Math.sin(yaw));
      leftContact.value = THREE.MathUtils.smoothstep(cover.rotation.z, Math.PI * .86, Math.PI);
    };
    const applyContact = (shader, surfaceLight) => {
      shader.uniforms.contactBookPose = bookPose;
      shader.uniforms.contactBoardExtent = boardExtent;
      shader.uniforms.contactLeft = leftContact;
      shader.uniforms.contactSurfaceLight = { value: surfaceLight };
      shader.uniforms.deskEmitterProjection = { value: emitterProjection };
      shader.vertexShader = "varying vec2 deskContactXZ;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ndeskContactXZ = (modelMatrix * vec4(position, 1.)).xz;"
      );
      shader.fragmentShader = `
        varying vec2 deskContactXZ;
        uniform vec4 contactBookPose;
        uniform vec2 contactBoardExtent;
        uniform float contactLeft, contactSurfaceLight;
        uniform vec2 deskEmitterProjection;

        float contactHash(vec2 p) {
          vec3 q = fract(p.xyx * .1031);
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y) * q.z);
        }
        float contactGrain(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3. - 2. * f);
          return mix(mix(contactHash(i), contactHash(i + vec2(1.,0.)), f.x),
            mix(contactHash(i + vec2(0.,1.)), contactHash(i + 1.), f.x), f.y);
        }
        float boardContact(vec2 p, float fibers, float pores) {
          vec2 q = abs(p) - contactBoardExtent + .075;
          float edge = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .075;
          float grainRelief = smoothstep(.20, .80, mix(fibers, pores, .44));
          // 1. Crisp biting dark seating crevice immediately beneath the board rim.
          float pinch = edge + (pores - .5) * .0045;
          float crevice = mix(.998, .978, grainRelief) * (1. - smoothstep(-.018, .007, pinch));
          // 2. Tight beveled lip transition easing cleanly into the walnut surface.
          float seam = edge + (grainRelief - .5) * .011 + (pores - .5) * .008;
          float hug = mix(.86, .72, grainRelief) * (1. - smoothstep(-.004, .048, seam));
          // 3. Soft near-desk ambient shoulder (smooth, no comb fringes along the spine).
          float shoulder = mix(.24, .16, grainRelief) * (1. - smoothstep(.006, .27, edge));
          // 4. Longer, softly feathered directional tail away from the upper-left archive lamp (+z/+x),
          // letting the shadow dissolve gently into the walnut grain without harsh stripes.
          float front = p.y - contactBoardExtent.y;
          float rightSide = p.x - contactBoardExtent.x;
          float distFront = max(front, 0.);
          float distRight = max(rightSide, 0.);
          float roughEdge = (pores - .5) * min(distFront, 1.0) * .10 + (fibers - .5) * .035;
          float widthFront = abs(p.x - .20 * distFront) - contactBoardExtent.x + roughEdge;
          float sideMask = 1. - smoothstep(-.08, .18 + .46 * distFront, widthFront);
          float fiberHold = mix(1.14, .86, mix(pores, fibers, .42));
          float reach = distFront * fiberHold;
          float spread = exp(-.40 * reach - .14 * reach * reach);
          float frontTail = .54 * sideMask * spread * mix(.88, 1.12, 1. - grainRelief)
            * smoothstep(-.09, .08, front) * (1. - smoothstep(1.55, 3.45, reach));
          float depthMask = 1. - smoothstep(-.08, .22 + .40 * distRight,
            abs(p.y - .16 * distRight) - contactBoardExtent.y + (pores - .5) * .07);
          float rightReach = distRight * fiberHold * 1.20;
          float rightTail = .32 * depthMask * exp(-.60 * rightReach - .20 * rightReach * rightReach)
            * mix(.88, 1.12, 1. - grainRelief) * smoothstep(-.08, .08, rightSide)
            * (1. - smoothstep(1.10, 2.50, rightReach));
          return 1. - (1. - crevice) * (1. - hug) * (1. - shoulder) * (1. - frontTail) * (1. - rightTail);
        }
      ` + shader.fragmentShader.replace("#include <output_fragment>", `
        vec2 deskToBook = deskContactXZ - contactBookPose.xy;
        vec2 footprint = mat2(contactBookPose.z, contactBookPose.w, -contactBookPose.w, contactBookPose.z) * deskToBook;
        outgoingLight *= contactSurfaceLight;
        float rear = contactBoardExtent.y + .42;
        float side = contactBoardExtent.x * 2. + 2.4;
        if (abs(footprint.x) < side && footprint.y > -rear && footprint.y < rear + 3.4) {
          float flow = contactGrain(deskContactXZ * vec2(1.45, 7.));
          vec2 grainSpace = deskContactXZ + vec2(0., (flow - .5) * .043);
          float fibers = contactGrain(grainSpace * vec2(9., 137.));
          float pores = contactGrain(grainSpace * vec2(3.2, 31.));
          vec2 offset = vec2(contactBoardExtent.x, 0.);
          float contact = max(boardContact(footprint - offset, fibers, pores),
            contactLeft * boardContact(footprint + offset, fibers, pores));
          float woodGrain = mix(.94, 1.06, mix(fibers, pores, .42));
          float grainPresence = smoothstep(.04, .18, contact) * (1. - smoothstep(.78, .985, contact));
          outgoingLight *= (1. - clamp(contact, 0., .992)) * mix(1., woodGrain, grainPresence);
        }
        #include <output_fragment>
      `);
    };
    // The recessed lip receives less bounce, and shares the exact same desk shadow/contact shader program.
    for (const [surface, surfaceLight] of [[desk, 1], [tableEdge, .48]]) {
      surface.onBeforeRender = updateBookPose;
      surface.material.customProgramCacheKey = () => "archive-desk-book-contact";
      surface.material.onBeforeCompile = shader => applyContact(shader, surfaceLight);
    }
  }

  /* Procedural Studio PMREM Environment Map so brushed brass, anodized titanium, and gold foil gleam realistically */
  function createStudioEnvScene(THREE) {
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
    return envScene;
  }

  /* Pure-CPU analytic CubeUV studio environment map (~4ms CPU, 0ms GPU shader compile, identical 3-strip
     lighting and CubeUV mip layout to PMREMGenerator.fromScene without compiling the 80-tap blur shader). */
  function createStudioEnvDataTexture(THREE) {
    const lodMax = 5;
    const cubeSize = 1 << lodMax; // 32
    const width = 3 * Math.max(cubeSize, 112); // 336
    const height = 4 * cubeSize; // 128
    const data = new Uint16Array(width * height * 4);
    const toHalf = THREE.DataUtils.toHalfFloat;
    const halfOne = toHalf(1);
    const bg = new THREE.Color(0x070709);
    const up = new THREE.Vector3(0, 1, 0);
    const strips = [
      { pos: [-4.5, 6.5, -2.5], w: 14, h: 4.5, col: new THREE.Color(0xffe1ac).multiplyScalar(2.6) },
      { pos: [7.2, 4.2, -5.5], w: 10, h: 2.2, col: new THREE.Color(0xa6cae3).multiplyScalar(1.9) },
      { pos: [1.5, 2.5, 9.0], w: 16, h: 6.0, col: new THREE.Color(0x8e6f40).multiplyScalar(0.85) }
    ].map(s => {
      const p = new THREE.Vector3(...s.pos);
      const d = p.length();
      const C = p.clone().divideScalar(d);
      const U = new THREE.Vector3().crossVectors(up, C).normalize();
      const V = new THREE.Vector3().crossVectors(C, U).normalize();
      const hu = Math.atan((s.w * 0.5) / d);
      const hv = Math.atan((s.h * 0.5) / d);
      const omega = 4 * Math.asin(Math.min(1, Math.sin(hu) * Math.sin(hv)));
      return {
        cx: C.x, cy: C.y, cz: C.z,
        ux: U.x, uy: U.y, uz: U.z,
        vx: V.x, vy: V.y, vz: V.z,
        tanU: Math.tan(hu), tanV: Math.tan(hv), omega,
        r: s.col.r, g: s.col.g, b: s.col.b
      };
    });
    // Fast smooth box-vs-Gaussian approximation in tangent space (no atan2/erf per pixel -> ~4ms total).
    const boxBell = (coord, half, s) => {
      const over = Math.abs(coord) - half;
      if (over <= -s * 2.2) return 1;
      if (over >= s * 2.6) return 0;
      const t = (over + s * 1.1) / (s * 2.2);
      if (t <= 0) return 1;
      if (t >= 1) return 0;
      return 1 - t * t * (3 - 2 * t);
    };
    const levels = [
      [32, 0, 0, 0.08],
      [16, 0, 64, 0.18],
      [16, 48, 64, 0.28],
      [16, 96, 64, 0.40],
      [16, 144, 64, 0.54],
      [16, 192, 64, 0.70],
      [16, 240, 64, 0.88],
      [16, 288, 64, 1.12]
    ];
    for (const [faceSize, tileX0, tileY0, sigma] of levels) {
      const tDiff = Math.max(0, Math.min(1, (sigma - 0.44) / 0.48));
      const invSpan = 1 / (faceSize - 2);
      for (let face = 0; face < 6; face++) {
        const fx = tileX0 + (face % 3) * faceSize;
        const fy = tileY0 + (face > 2 ? faceSize : 0);
        for (let ly = 0; ly < faceSize; ly++) {
          const v = Math.max(-0.08, Math.min(1.08, (ly - 0.5) * invSpan)) * 2 - 1;
          const rowOff = (fy + ly) * width + fx;
          for (let lx = 0; lx < faceSize; lx++) {
            const u = Math.max(-0.08, Math.min(1.08, (lx - 0.5) * invSpan)) * 2 - 1;
            let dx, dy, dz;
            if (face === 0) { dx = 1; dy = v; dz = u; }
            else if (face === 1) { dx = -u; dy = 1; dz = -v; }
            else if (face === 2) { dx = -u; dy = v; dz = 1; }
            else if (face === 3) { dx = -1; dy = v; dz = -u; }
            else if (face === 4) { dx = -u; dy = -1; dz = v; }
            else { dx = u; dy = v; dz = -1; }
            const invLen = 1 / Math.hypot(dx, dy, dz);
            dx *= invLen; dy *= invLen; dz *= invLen;
            let r = bg.r, g = bg.g, b = bg.b;
            for (let si = 0; si < strips.length; si++) {
              const s = strips[si];
              const wDot = dx * s.cx + dy * s.cy + dz * s.cz;
              let specW = 0;
              if (wDot > 0.02) {
                const invW = 1 / Math.max(0.18, wDot);
                const gu = boxBell((dx * s.ux + dy * s.uy + dz * s.uz) * invW, s.tanU, sigma);
                const gv = boxBell((dx * s.vx + dy * s.vy + dz * s.vz) * invW, s.tanV, sigma);
                const fade = wDot >= 0.22 ? 1 : (wDot - 0.02) * 5;
                specW = gu * gv * fade;
              }
              const diffW = tDiff > 0 ? (s.omega / Math.PI) * Math.max(0, 0.22 + 0.78 * wDot) : 0;
              const weight = specW * (1 - tDiff) + diffW * tDiff;
              r += s.r * weight;
              g += s.g * weight;
              b += s.b * weight;
            }
            const o = (rowOff + lx) * 4;
            data[o] = toHalf(r);
            data[o + 1] = toHalf(g);
            data[o + 2] = toHalf(b);
            data[o + 3] = halfOne;
          }
        }
      }
    }
    const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.HalfFloatType);
    tex.mapping = THREE.CubeUVReflectionMapping;
    tex.encoding = THREE.LinearEncoding;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.flipY = false;
    tex.needsUpdate = true;
    return tex;
  }

  function createStudioEnvironment(THREE, renderer) {
    var pmrem = new THREE.PMREMGenerator(renderer);
    var envScene = createStudioEnvScene(THREE);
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

  function pageCrown(u) {
    return .002 + Math.sin(Math.pow(u, .78) * Math.PI) * .044;
  }

  /* Fine rounded cut edges of the bound signatures, following the saddle of the top sheet. */
  function createPageBlockGeo(THREE, width, height, thickness, side, portfolio) {
    const hw = width / 2, hh = height / 2, radius = .022;
    const perimeter = [];
    const headOrTail = sign => {
      for (let i = 1; i < 32; i++) {
        const x = -hw + radius + (width - 2 * radius) * i / 32;
        perimeter.push([x * sign, -hh * sign]);
      }
    };
    const corner = (cx, cz, start) => {
      for (let i = 0; i <= 5; i++) {
        const angle = start + i * Math.PI / 10;
        perimeter.push([cx + Math.cos(angle) * radius, cz + Math.sin(angle) * radius]);
      }
    };
    headOrTail(1);
    corner(hw - radius, -hh + radius, -Math.PI / 2);
    corner(hw - radius, hh - radius, 0);
    headOrTail(-1);
    corner(-hw + radius, hh - radius, Math.PI / 2);
    corner(-hw + radius, -hh + radius, Math.PI);
    perimeter.push(perimeter[0]);

    const distances = [0];
    for (let i = 1; i < perimeter.length; i++) {
      const [x,z] = perimeter[i], [px,pz] = perimeter[i-1];
      distances.push(distances.at(-1) + Math.hypot(x-px, z-pz));
    }
    const profile = [[0, .012]];
    const leaves = portfolio ? PORTFOLIO_PAPER_LAYERS : 19;
    for (let i=0;i<leaves;i++) {
      const runout = portfolio ? .14*Math.sin(i*2.17) : 0;
      const unevenCut = portfolio ? .005 + .0026*Math.sin(i*1.9) + .0020*Math.sin(i*.73) : .0019+.0009*Math.sin(i*2.4);
      profile.push([(i+.22+runout)/leaves,unevenCut],[(i+.76+runout)/leaves,unevenCut]);
      profile.push([(i+.96)/leaves,portfolio ? unevenCut+.005 : .0065]);
    }
    profile.push([1, .002]);

    const positions = [], uv = [], triangles = [];
    const stride = perimeter.length;
    for (const [level, inset] of profile) {
      for (let i = 0; i < stride; i++) {
        const [x,z] = perimeter[i];
        const u = side === "right" ? (x + hw) / width : (hw - x) / width;
        const crown = pageCrown(u);
        const fiber = portfolio ? .0017*Math.sin(level*111+x*9.3+z*5.9) +
          .0012*Math.sin(level*69-x*3.1+z*2.7) * Math.sin(Math.PI*level) : 0;
        positions.push(x*(1-(inset+fiber)/hw),level*(thickness+.004+crown),z*(1-(inset+fiber)/hh));
        uv.push(distances[i] / distances.at(-1), level);
      }
    }
    for (let row = 0; row < profile.length - 1; row++) {
      for (let i = 0; i < stride - 1; i++) {
        const low = row * stride + i, high = low + stride;
        triangles.push(low, high, low+1, low+1, high, high+1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(triangles);
    geometry.computeVertexNormals();
    return geometry;
  }

  /* Subtle organic bound-book gutter arch for open page top planes */
  function createArchedPageGeo(THREE, pageW, pageH, side) {
    var geo = new THREE.PlaneGeometry(pageW, pageH, 32, 6);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      /* u = 0 at spine edge, u = 1 at outer fore-edge */
      var rawU = side === "right" ? (x + pageW / 2) / pageW : (pageW / 2 - x) / pageW;
      var u = Math.max(0, Math.min(1, rawU));
      pos.setY(i, pageCrown(u));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }

  /* Cut and beveled card stock */
  function createCutoutWallGeo(THREE, outerPts, holes, depth, bevel, bevelSize = bevel, bevelSegments = 3) {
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
      bevelSize: bevelSize || 0,
      bevelSegments: bevelSegments,
      curveSegments: 4
    });
    geo.translate(0, 0, -depth * 0.5);
    geo.computeVertexNormals();
    return geo;
  }

  // Interlocking alternating Bubujin (步步锦) 工-brocade cut into every register inside the locked
  // 3x11 side and 10x2 top/bottom skeleton: paired stepped 工-joints flank a solid central 工 spine,
  // accompanied by fine needle slits and dual pinholes with alternating reflection across cells.
  // Architectural 步步锦 (Bubujin) motif grammar: 5 interlocking families sharing one strict non-touching
  // cell margin (.08-.92) so every cell preserves crisp structural paper ribs while composing clear
  // corner gravity, cardinal 工 medallions, inner-sill light filigree, and a counter-lattice depth layer
  // that breaks straight-through grid monotony across the 4-layer .038 stack.
  const BUBUJIN_MOTIFS = {
    // A: signature paired stepped 工 joints flanking a solid central 工 paper spine + fine twin pinholes.
    joint: [
      [[.09,.14],[.38,.14],[.38,.46],[.23,.46],[.23,.68],[.09,.68]],
      [[.62,.32],[.91,.32],[.91,.86],[.77,.86],[.77,.54],[.62,.54]],
      [[.62,.14],[.91,.14],[.91,.24],[.62,.24]],
      [[.09,.76],[.38,.76],[.38,.86],[.09,.86]],
      [[.31,.56],[.42,.56],[.42,.67],[.31,.67]],
      [[.58,.61],[.69,.61],[.69,.72],[.58,.72]]
    ],
    // B: corner-lock L-key brocade brace giving strong architectural framing at the 4 outer corners.
    corner: [
      [[.08,.10],[.76,.10],[.76,.26],[.26,.26],[.26,.76],[.08,.76]],
      [[.42,.42],[.92,.42],[.92,.58],[.58,.58],[.58,.90],[.42,.90]],
      [[.72,.70],[.90,.70],[.90,.88],[.72,.88]],
      [[.80,.14],[.91,.14],[.91,.28],[.80,.28]],
      [[.10,.82],[.28,.82],[.28,.91],[.10,.91]]
    ],
    // C: interlocked stepped 回-meander weaving continuous diagonal brocade ribbons across the mid-field.
    meander: [
      [[.08,.12],[.62,.12],[.62,.29],[.26,.29],[.26,.61],[.08,.61]],
      [[.42,.45],[.92,.45],[.92,.88],[.38,.88],[.38,.71],[.74,.71],[.74,.61],[.42,.61]],
      [[.11,.73],[.25,.73],[.25,.86],[.11,.86]],
      [[.71,.14],[.89,.14],[.89,.31],[.71,.31]],
      [[.34,.36],[.46,.36],[.46,.42],[.34,.42]]
    ],
    // D: fine inner-window light-sill filigree (higher open-void sparkle right beside the 1.55 aperture).
    aperture: [
      [[.09,.11],[.44,.11],[.44,.25],[.23,.25],[.23,.48],[.09,.48]],
      [[.56,.11],[.91,.11],[.91,.25],[.56,.25]],
      [[.76,.35],[.91,.35],[.91,.65],[.76,.65]],
      [[.09,.75],[.44,.75],[.44,.89],[.09,.89]],
      [[.56,.54],[.69,.54],[.69,.89],[.56,.89]],
      [[.32,.39],[.45,.39],[.45,.52],[.32,.52]],
      [[.32,.59],[.45,.59],[.45,.71],[.32,.71]]
    ],
    // E: cardinal 工-medallion anchor placed at mid-height of sides and center of top/bottom bands.
    medallion: [
      [[.09,.13],[.24,.13],[.24,.87],[.09,.87]],
      [[.76,.13],[.91,.13],[.91,.87],[.76,.87]],
      [[.32,.11],[.68,.11],[.68,.23],[.32,.23]],
      [[.32,.77],[.68,.77],[.68,.89],[.32,.89]],
      [[.34,.33],[.46,.33],[.46,.45],[.34,.45]],
      [[.54,.33],[.66,.33],[.66,.45],[.54,.45]],
      [[.34,.55],[.46,.55],[.46,.67],[.34,.67]],
      [[.54,.55],[.66,.55],[.66,.67],[.54,.67]]
    ],
    // F: counter-depth structural bridge plate (Layers 1 & 3) — broad offset warm-kraft beams and paired
    // counter-voids so looking through Layer 0's openings reveals shadowed 3D paper cavities .038 deeper.
    counter: [
      [[.10,.12],[.46,.12],[.46,.36],[.10,.36]],
      [[.54,.64],[.90,.64],[.90,.88],[.54,.88]],
      [[.62,.16],[.88,.16],[.88,.44],[.74,.44],[.74,.28],[.62,.28]],
      [[.12,.56],[.26,.56],[.26,.72],[.38,.72],[.38,.84],[.12,.84]]
    ]
  };
  function bindingCuts(holes, x, y, width, height, columns, rows, vertical = false, mirrorH = false, mirrorV = false, phase = 0, counterLayer = false) {
    const dx = width / columns, dy = height / rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const flipU = Boolean(((row + col + (counterLayer ? 1 : 0)) & 1) ^ (mirrorH ? 1 : 0));
        const flipV = Boolean(((row + (counterLayer ? 1 : 0)) & 1) ^ (mirrorV ? 1 : 0));
        let motifKey;
        if (counterLayer) {
          // Complementary depth layer: mostly structural counter-bridges with occasional aligned 工 medallions
          // so light punches cleanly through focal points while oblique angles catch shadowed inter-layer walls.
          const isMid = vertical ? (row === 5 && col === 1) : ((col === 4 || col === 5) && row === (mirrorV ? 0 : 1));
          const isEnd = vertical ? (row === 0 || row === rows - 1) : (col === 0 || col === columns - 1);
          motifKey = isMid ? "medallion" : isEnd ? "meander" : ((row + col + phase) % 3 === 0 ? "joint" : "counter");
        } else if (vertical) {
          const innerCol = mirrorV ? 0 : columns - 1;
          const outerCol = mirrorV ? columns - 1 : 0;
          const isCornerZone = row === 0 || row === rows - 1;
          const isMidBand = row === 5 || (row === 4 && col === 1) || (row === 6 && col === 1);
          if (isCornerZone && col !== innerCol) motifKey = "corner";
          else if (row === 5 && col === 1) motifKey = "medallion";
          else if (col === innerCol) motifKey = ((row + phase) % 3 === 0) ? "joint" : "aperture";
          else if (isMidBand) motifKey = "joint";
          else if (col === outerCol) motifKey = ((row + phase) % 2 === 0) ? "meander" : "joint";
          else motifKey = ((row + col + phase) % 3 === 0) ? "medallion" : ((row + phase) % 2 === 0 ? "joint" : "meander");
        } else {
          const innerRow = mirrorV ? 0 : rows - 1;
          const isEnd = col === 0 || col === columns - 1;
          const isCenter = col === 4 || col === 5;
          if (isEnd && row !== innerRow) motifKey = "corner";
          else if (isCenter && row !== innerRow) motifKey = "medallion";
          else if (row === innerRow) motifKey = ((col + phase) % 3 === 0) ? "joint" : "aperture";
          else motifKey = ((col + phase) % 2 === 0) ? "meander" : "joint";
        }
        const cuts = BUBUJIN_MOTIFS[motifKey];
        for (const cut of cuts) {
          holes.push(cut.map(([ru, rv]) => {
            const u = flipU ? 1 - ru : ru;
            const v = flipV ? 1 - rv : rv;
            return [
              x + (col + (vertical ? v : u)) * dx,
              y + (row + (vertical ? 1 - u : v)) * dy
            ];
          }));
        }
      }
    }
  }

  function windowStock(counterLayer = false) {
    const x = FRAME_WIDTH / 2, h = FRAME_HEIGHT;
    const half = WINDOW_WIDTH / 2, bottom = WINDOW_CENTER - half, top = WINDOW_CENTER + half;
    const outline = [[-x,0],[x,0],[x,h-.10],[x-.10,h-.10],[x-.10,h],[-x+.10,h],[-x+.10,h-.10],[-x,h-.10]];
    const cuts = [[-half,bottom,half,top]];
    const sideWidth = x - half - .09;
    bindingCuts(cuts,-x+.049,.055,sideWidth,h-.205,3,11,true,false,false,0,counterLayer);
    bindingCuts(cuts,x-.049-sideWidth,.055,sideWidth,h-.205,3,11,true,false,true,2,counterLayer);
    bindingCuts(cuts,-half+.025,.042,WINDOW_WIDTH-.05,bottom-.076,10,2,false,false,false,1,counterLayer);
    bindingCuts(cuts,-half+.025,top+.037,WINDOW_WIDTH-.05,h-top-.083,10,2,false,true,true,3,counterLayer);
    return {outline,cuts};
  }

  function cutPortfolioStock(THREE, stock, counter, tooth, canvas) {
    const {outline, cuts} = stock;
    const geometry = createCutoutWallGeo(THREE, outline, cuts,
      counter ? .023 : .024, counter ? .0032 : .0034, counter ? .0020 : .0021, 1);
    paintStockFace(canvas, outline, cuts, tooth);
    return { geometry, canvas };
  }

  if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) {
    self.onmessage = async () => {
      try {
        await import(new URL("../vendor/three-0.149.0.min.js", import.meta.url));
        const THREE = self.THREE;
        const tooth = createPaperToothTexture(THREE, 1, new OffscreenCanvas(512, 512));
        for (const counter of [false, true]) {
          const {geometry, canvas} = cutPortfolioStock(THREE, windowStock(counter), counter,
            tooth.image, new OffscreenCanvas(1024, 1024));
          const attributes = Object.fromEntries(Object.entries(geometry.attributes)
            .map(([name, attr]) => [name, { array: attr.array, itemSize: attr.itemSize }]));
          const bitmap = canvas.transferToImageBitmap();
          self.postMessage({counter, attributes, groups: geometry.groups, bitmap},
            [bitmap, ...Object.values(attributes).map(attr => attr.array.buffer)]);
        }
      } catch (error) {
        self.postMessage({error: error.message});
      }
      self.close();
    };
  }

  function buildPapercraftSculpture(THREE, artMat, portfolio, tooth) {
    const pivot = new THREE.Group();
    const layers = [];
    const {outline,cuts} = windowStock(false);
    const frameGeometries = portfolio ? [null, null] :
      [createCutoutWallGeo(THREE, outline, cuts, .025, .0035)];
    const placeholder = portfolio ? new THREE.BufferGeometry() : null;
    const stockMaps = [];
    let stockWorker = null;
    let stockWorkerStarted = false;
    const cutStock = new Map();
    const edge = new THREE.MeshStandardMaterial({
      color: portfolio ? 0xad8359 : 0xb59568,
      roughness: portfolio ? .68 : .83,
      metalness: .02,
      bumpMap: portfolio ? tooth : null,
      bumpScale: portfolio ? .0076 : 0,
      emissive: portfolio ? 0x865624 : 0x000000,
      emissiveIntensity: portfolio ? .026 : 0
    });
    const registerDepth = portfolio ? ARCHIVE_REGISTER_DEPTH : .074;
    if (portfolio) {
      // Raking lamp light catches the lamp-facing cut walls and front chamfer lip brightly,
      // while the opposite wall and exposed core fall into deep warm kraft shadow so all 4 plates read at full frame.
      edge.onBeforeCompile = shader => {
        shader.vertexShader = "varying float stockDepth;\nvarying vec2 stockWallDir;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>", "#include <begin_vertex>\nstockDepth = position.z;\nstockWallDir = normal.xy;"
        );
        shader.fragmentShader = "varying float stockDepth;\nvarying vec2 stockWallDir;\n" + shader.fragmentShader.replace(
          "#include <output_fragment>",
          "float litLip = smoothstep(.0032, .0125, stockDepth);\n" +
          "float returnEdge = smoothstep(.0065, .0125, -stockDepth);\n" +
          "float wallLen = max(.001, length(stockWallDir));\n" +
          "float raking = dot(stockWallDir / wallLen, normalize(vec2(-.78, .62)));\n" +
          "float wallContrast = mix(.22, 1.72, smoothstep(-.72, .80, raking));\n" +
          "float coreShade = .42 + .88 * litLip + .20 * returnEdge;\n" +
          "outgoingLight = outgoingLight * coreShade * wallContrast + vec3(.046, .030, .014) * litLip * max(0., raking);\n#include <output_fragment>"
        );
      };
      edge.customProgramCacheKey = () => "papercraft-cut-edge";
      useExteriorShadow(THREE, edge);
    }
    const colors = portfolio ? [0xd4bc92, 0xa8865c, 0x7d5d3c, 0x563e26] : [0xe9d9ba, 0xcbb793, 0xdcc5a2];
    colors.forEach((color, layerIdx) => {
      const useCounter = portfolio && (layerIdx === 1 || layerIdx === 3);
      const face = new THREE.MeshStandardMaterial({
        color,
        roughness: portfolio ? .82 : .91,
        metalness: .02,
        bumpMap: tooth || null,
        bumpScale: portfolio ? .0066 : 0,
        envMapIntensity: portfolio ? .30 : 1
      });
      if (portfolio) {
        const layerDepth = layerIdx / Math.max(1, colors.length - 1);
        face.onBeforeCompile = shader => {
          shader.uniforms.stockLayerDepth = { value: layerDepth };
          shader.vertexShader = "varying vec2 stockLocalXY;\n" + shader.vertexShader.replace(
            "#include <begin_vertex>", "#include <begin_vertex>\nstockLocalXY = position.xy;"
          );
          shader.fragmentShader = "varying vec2 stockLocalXY;\nuniform float stockLayerDepth;\n" + shader.fragmentShader.replace(
            "#include <output_fragment>",
            // Progressive inter-layer cavity shadow, base hinge contact AO, and warm grazing rim near top-left lamp.
            "float heightGrad = smoothstep(0., " + FRAME_HEIGHT.toFixed(3) + ", stockLocalXY.y);\n" +
            "float baseAO = mix(.78, 1., smoothstep(0., .15, stockLocalXY.y));\n" +
            "float cavity = mix(1., mix(.54, .88, heightGrad), stockLayerDepth);\n" +
            "float warmRim = smoothstep(.14, 1., heightGrad) * smoothstep(.9, -1.1, stockLocalXY.x) * (1. - stockLayerDepth * .58);\n" +
            "outgoingLight = outgoingLight * cavity * baseAO + diffuseColor.rgb * vec3(.076, .050, .022) * warmRim;\n#include <output_fragment>"
          );
        };
        face.customProgramCacheKey = () => "papercraft-stock-face";
        useDensePenumbra(THREE, face, { lattice: true });
      }
      const frame = new THREE.Mesh(frameGeometries[Number(useCounter)] || placeholder,[face,edge]);
      frame.castShadow = frame.receiveShadow = true;
      const layer = new THREE.Group();
      layer.add(frame);
      pivot.add(layer);
      layers.push(layer);
    });
    function startStockWorker() {
      if (!portfolio || stockWorkerStarted || frameGeometries.every(Boolean) || typeof OffscreenCanvas === "undefined") return;
      stockWorkerStarted = true;
      try {
        stockWorker = new Worker(import.meta.url, { type: "module" });
        stockWorker.onmessage = ({data}) => {
          if (data.error) return;
          if (frameGeometries[Number(data.counter)]) data.bitmap.close();
          else cutStock.set(data.counter, data);
        };
        stockWorker.onerror = event => {
          event.preventDefault();
          stockWorker?.terminate();
          stockWorker = null;
        };
        stockWorker.postMessage(null);
      } catch {
        stockWorker?.terminate();
        stockWorker = null;
      }
    }
    function fitStock(counter, finish = false) {
      const slot = Number(counter);
      if (frameGeometries[slot]) return true;
      const data = cutStock.get(counter);
      const canvas = document.createElement("canvas");
      let geometry;
      if (data) {
        cutStock.delete(counter);
        geometry = new THREE.BufferGeometry();
        for (const [name, {array, itemSize}] of Object.entries(data.attributes)) {
          geometry.setAttribute(name, new THREE.BufferAttribute(array, itemSize));
        }
        geometry.groups = data.groups;
        canvas.width = data.bitmap.width;
        canvas.height = data.bitmap.height;
        canvas.getContext("2d", {willReadFrequently:true}).drawImage(data.bitmap, 0, 0);
        data.bitmap.close();
      } else {
        if (!finish) return false;
        geometry = cutPortfolioStock(THREE, windowStock(counter), counter, tooth.image, canvas).geometry;
      }
      const map = createStockFace(THREE, canvas, tooth.anisotropy);
      frameGeometries[slot] = geometry;
      stockMaps.push(map);
      for (let i = slot; i < layers.length; i += 2) {
        const frame = layers[i].children[0];
        frame.geometry = geometry;
        const face = frame.material[0];
        face.map = face.bumpMap = map;
        face.needsUpdate = true;
      }
      if (frameGeometries.every(Boolean)) {
        placeholder.dispose();
        stockWorker?.terminate();
        stockWorker = null;
      }
      return true;
    }
    function disposeStockWorker() {
      stockWorker?.terminate();
      for (const data of cutStock.values()) data.bitmap.close();
      cutStock.clear();
    }
    // Folded paper base mounting-hinge tabs grounding the upright 4-layer stack cleanly onto the page
    // (kept in a separate group so the 4 register layers each remain a single [face,edge] mesh).
    let hingeTabs = null;
    if (portfolio) {
      hingeTabs = new THREE.Group();
      const tabGeo = createRoundedRectGeo(THREE, .24, .052, .009, .012, .002);
      const tabMat = edge;
      for (const tx of [-.92, -.42, .42, .92]) {
        const tab = new THREE.Mesh(tabGeo, tabMat);
        tab.position.set(tx, .005, .026);
        tab.receiveShadow = true;
        hingeTabs.add(tab);
      }
      for (const tx of [-.86, .86]) {
        const rearTab = new THREE.Mesh(tabGeo, tabMat);
        rearTab.position.set(tx, .005, -registerDepth * 3 - .024);
        rearTab.receiveShadow = true;
        hingeTabs.add(rearTab);
      }
      pivot.add(hingeTabs);
    }

    const gate = new THREE.Group();
    gate.position.set(0, WINDOW_CENTER, portfolio ? WINDOW_PREVIEW_DEPTH : -.151);
    pivot.add(gate);
    const back = new THREE.Mesh(
      portfolio ? new THREE.BoxGeometry(WINDOW_WIDTH+.054,WINDOW_WIDTH+.054,.021) : new THREE.PlaneGeometry(WINDOW_WIDTH+.025,WINDOW_WIDTH+.025),
      portfolio
        ? useExteriorShadow(THREE, new THREE.MeshStandardMaterial({color:0x9b774f,roughness:.87}))
        : new THREE.MeshBasicMaterial({color:new THREE.Color(0x0d100e).convertSRGBToLinear(),toneMapped:false,fog:false})
    );
    if (portfolio) back.position.z = -.018;
    back.receiveShadow = portfolio;
    gate.add(back);
    const popupArt = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW_WIDTH+.025,WINDOW_WIDTH+.025),artMat);
    popupArt.position.z = .006;
    gate.add(popupArt);


    const entry = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW_WIDTH,WINDOW_WIDTH),
      new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide}));
    entry.position.set(0,WINDOW_CENTER,.03);
    pivot.add(entry);
    function setFold(ratio) {
      const r = Math.max(0, ratio);
      const shown = Math.min(1, r);
      layers.forEach((layer,i) => {
        const delay = portfolio ? i * .12 : i * .14;
        const span = portfolio ? .64 : .70;
        const u = THREE.MathUtils.clamp((shown - delay) / span, 0, 1);
        const rise = u * u * (3 - 2 * u);
        const kick = portfolio ? Math.sin(Math.PI * THREE.MathUtils.clamp((u - .52) / .48, 0, 1)) : 0;
        const rebound = portfolio ? 0 : Math.sin(Math.PI * THREE.MathUtils.clamp((u - .76) / .24, 0, 1));
        const fold = portfolio ? rise : rise + .038 * rebound;
        // Later sheets stay on the page while earlier ones stand, then each rocks past upright and settles.
        layer.rotation.x = (FOLDED_ANGLE - pivot.rotation.x) * (1 - fold) + kick * (portfolio ? .46 : 0);
        layer.position.set(0, kick * .08, -registerDepth * i * fold);
      });
      if (hingeTabs) {
        hingeTabs.visible = shown > .72;
        hingeTabs.scale.z = THREE.MathUtils.smoothstep(shown, .72, 1);
      }
      gate.visible = shown > .9;
    }
    setFold(0);
    const pinCenters = cuts.slice(1).map(cut => {
      if (Array.isArray(cut[0])) {
        const center = cut.reduce(([x,y],[u,v]) => [x+u,y+v],[0,0]);
        return [center[0]/cut.length,center[1]/cut.length,.028];
      }
      return [(cut[0]+cut[2])/2,(cut[1]+cut[3])/2,.028];
    });
    return {pivot,gate,back,popupArt,frontFrame:layers[0],stockMaps,pinCenters,hitTargets:[entry],
      layerCount:portfolio ? layers.length : layers.length+1,setFold,startStockWorker,fitStock,disposeStockWorker};
  }

  function buildCraftsmanParticles(THREE, gsap) {
    const group = new THREE.Group();
    group.visible = false;
    const mask = document.createElement("canvas");
    mask.width = 1080;
    mask.height = 480;
    const ctx = mask.getContext("2d", {willReadFrequently:true});
    ctx.font = "700 394px " + BOOK_SERIF;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("工匠", 540, 252);
    const rgba = ctx.getImageData(0,0,1080,480).data;
    const start = [], end = [], color = [];
    const tones = [0xc59e63,0xe5c994,0x9b7548,0xcfc7b5].map(c => new THREE.Color(c).convertSRGBToLinear());
    let seed = 33;
    const random = () => {
      seed = (1664525*seed+1013904223) >>> 0;
      return seed / 4294967296;
    };
    const pixel = .001375;
    for (let row=2; row<474; row+=5) {
      for (let col=2; col<1074; col+=5) {
        const x = col + Math.floor(random()*5), y = row + Math.floor(random()*5);
        if (rgba[(1080*y+x)*4+3] < 96) continue;
        end.push((x-540)*pixel, WINDOW_CENTER+(252-y)*pixel, .042+random()*.006);
        start.push((random()-.5)*WINDOW_WIDTH*.97, WINDOW_CENTER+(random()-.5)*WINDOW_WIDTH*.94, .04+random()*.26);
        const tone = tones[Math.floor(random()*tones.length)];
        color.push(tone.r,tone.g,tone.b);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(end,3));
    geometry.setAttribute("drift",new THREE.Float32BufferAttribute(start,3));
    geometry.setAttribute("color",new THREE.Float32BufferAttribute(color,3));
    const material = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, vertexColors:true,
      uniforms:{gather:{value:0}},
      vertexShader:`
        uniform float gather;
        attribute vec3 drift;
        varying vec3 ink;
        void main() {
          float beat = smoothstep(0.,.88,gather-.15*fract(position.x*13.+.5));
          vec3 p = mix(drift,position,beat);
          p.y += sin(beat*3.14159)*(.12+.08*cos(drift.x*17.));
          vec4 eye = modelViewMatrix*vec4(p,1.);
          gl_Position = projectionMatrix*eye;
          gl_PointSize = clamp((10.+5.*fract(drift.y*29.))/max(.2,-eye.z),1.,4.);
          ink=color;
        }`,
      fragmentShader:`
        uniform float gather;
        varying vec3 ink;
        void main() {
          float alpha=(1.-smoothstep(.16,.51,length(gl_PointCoord-.5)))*smoothstep(0.,.16,gather)*.72;
          gl_FragColor=vec4(ink,alpha);
          #include <encodings_fragment>
        }`
    });
    const points = new THREE.Points(geometry,material);
    points.frustumCulled = false;
    group.add(points);
    ctx.globalCompositeOperation = "source-in";
    const foil = ctx.createLinearGradient(80,32,960,450);
    foil.addColorStop(0,"#ead2a1");
    foil.addColorStop(.47,"#b99156");
    foil.addColorStop(1,"#8f704a");
    ctx.fillStyle = foil;
    ctx.fillRect(0,0,mask.width,mask.height);
    const signature = new THREE.Mesh(
      new THREE.PlaneGeometry(mask.width*pixel,mask.height*pixel),
      new THREE.MeshBasicMaterial({map:configureTex(THREE,new THREE.CanvasTexture(mask),4,true),
        transparent:true,opacity:0,depthWrite:false,toneMapped:false})
    );
    signature.position.set(0,WINDOW_CENTER+12*pixel,.040);
    group.add(signature);
    let tween, phase = "hidden";
    function hide() {
      tween?.kill();
      phase = "hidden";
      group.visible = false;
    }
    function play(instant) {
      tween?.kill();
      group.visible = true;
      material.uniforms.gather.value = instant ? 1.05 : 0;
      signature.material.opacity = instant ? .43 : 0;
      phase = instant ? "formed" : "forming";
      if (!instant) {
        tween = gsap.to(material.uniforms.gather,{
          value:1.05,duration:1.62,ease:"power2.inOut",
          onUpdate:() => {
            signature.material.opacity = .43*THREE.MathUtils.smoothstep(material.uniforms.gather.value,.63,1.05);
          },
          onComplete:() => { phase = "formed"; }
        });
      }
    }
    return {group,play,hide,getState:() => phase,dispose:hide};
  }

  function makePaperDust(THREE, origins, drift, pixelRatio) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(origins.flat(),3));
    const uniforms = {
      travel:{value:0}, amount:{value:0}, pixelRatio:{value:pixelRatio},
      drift:{value:new THREE.Vector3(...drift)}
    };
    const material = new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms,
      vertexShader:`
        uniform float travel, amount, pixelRatio;
        uniform vec3 drift;
        varying float opacity, tint;
        void main() {
          float seed = fract(sin(dot(position,vec3(13.84,41.73,91.91)))*43758.54);
          float life = clamp(travel*(.85+seed*.3) - seed*.15,0.,1.);
          vec3 p = position + drift * vec3(life, sin(3.14159*life), life) * (.35+.65*seed);
          p += vec3(sin(seed*70.),.4,cos(seed*112.)) * life * .055;
          vec4 eye = modelViewMatrix * vec4(p,1.);
          gl_Position = projectionMatrix * eye;
          gl_PointSize = clamp((5.+5.*seed)/max(.2,-eye.z),.8,4.4)*pixelRatio;
          opacity = amount * smoothstep(.015,.28,life) * (1.-smoothstep(.6,1.,life));
          tint = seed;
        }`,
      fragmentShader:`
        varying float opacity, tint;
        void main() {
          vec2 p = gl_PointCoord-.5;
          float edge = length(vec2(p.x,p.y*(1.1+tint*.8)));
          vec3 color = mix(vec3(.54,.31,.12),vec3(.92,.84,.68),smoothstep(.3,.8,tint));
          color = mix(color,vec3(.52,.58,.56),smoothstep(.92,1.,tint));
          gl_FragColor = vec4(color,opacity*(1.-smoothstep(.03,.49,edge)));
          #include <encodings_fragment>
        }`
    });
    const cloud = new THREE.Points(geometry,material);
    cloud.frustumCulled = false;
    cloud.renderOrder = 4;
    function sample(travel, amount) {
      uniforms.travel.value = travel;
      uniforms.amount.value = amount;
      cloud.visible = amount > .001;
    }
    sample(0,0);
    return {cloud,sample,resize(ratio) { uniforms.pixelRatio.value = ratio; }};
  }

  function buildEvidenceStage(THREE, maxAniso, scene) {
    const group = new THREE.Group();
    group.visible = false;
    // Keep the room's floor above the book instead of pitching it below the right page.
    group.rotation.x = -WINDOW_TILT;
    const apertureFromWorld = { value: new THREE.Matrix4() };
    const apertureEye = { value: new THREE.Vector3() };
    const apertureActive = { value: 0 };
    const apertureVertex = "uniform mat4 evidenceApertureFromWorld;\nvarying vec3 evidenceAperturePoint;\n";
    const apertureFragment = `
      uniform vec3 evidenceApertureEye;
      uniform float evidenceApertureActive;
      varying vec3 evidenceAperturePoint;
      bool throughEvidenceWindow() {
        float eyeDepth = evidenceApertureEye.z - .020;
        if (eyeDepth <= 0. || evidenceAperturePoint.z >= .020) return false;
        float fraction = eyeDepth / (evidenceApertureEye.z - evidenceAperturePoint.z);
        vec2 gate = mix(evidenceApertureEye.xy, evidenceAperturePoint.xy, fraction);
        gate.y -= ${WINDOW_CENTER.toFixed(4)};
        return max(abs(gate.x), abs(gate.y)) < ${(WINDOW_WIDTH * .5 + .003).toFixed(4)};
      }
    `;
    const locateFragment = point =>
      "evidenceAperturePoint = (evidenceApertureFromWorld * modelMatrix * vec4(" + point + ", 1.)).xyz;";
    const roomMask = "if (evidenceApertureEye.z > .020 && !throughEvidenceWindow()) discard;";
    function clipArchitecture(material, exterior = false, keepInk = false, cardGlow = null) {
      const prior = material.onBeforeCompile;
      const priorKey = material.customProgramCacheKey();
      material.onBeforeCompile = (shader, renderer) => {
        prior.call(material, shader, renderer);
        shader.uniforms.evidenceApertureFromWorld = apertureFromWorld;
        shader.uniforms.evidenceApertureEye = apertureEye;
        shader.uniforms.evidenceApertureActive = apertureActive;
        if (keepInk) shader.uniforms.evidenceCardGlow = cardGlow || { value: 0.05 };
        shader.vertexShader = apertureVertex + shader.vertexShader.replace("#include <project_vertex>",
          "#include <project_vertex>\n" + locateFragment("transformed"));
        const discard = exterior
          ? "if (evidenceApertureActive > .5 && throughEvidenceWindow()) discard;"
          : roomMask;
        shader.fragmentShader = apertureFragment + (keepInk ? "uniform float evidenceCardGlow;\n" : "") +
          shader.fragmentShader.replace("#include <clipping_planes_fragment>",
          "#include <clipping_planes_fragment>\n" + discard);
        if (keepInk) {
          shader.fragmentShader = shader.fragmentShader.replace("#include <output_fragment>", `
            vec3 luma = vec3(.2126, .7152, .0722);
            float reflectedLightLevel = dot(outgoingLight, luma) / max(.001, dot(diffuseColor.rgb, luma));
            outgoingLight = diffuseColor.rgb * clamp(reflectedLightLevel + evidenceCardGlow, .56, 1.22);
            #include <output_fragment>
          `);
        }
      };
      material.customProgramCacheKey = () => priorKey + (exterior ? "|window-exterior" : "|window-room") +
        (keepInk ? "|print-contrast" : "");
      return material;
    }
    const serif = '"Noto Serif SC", "Songti SC", SimSun, serif';
    const beats = [
      { token: "429", size: 168, label: "第 3 步 · 通道 A", detail: "第 1 次尝试返回 HTTP 429" },
      { token: "短冷却", size: 92, label: "第 3 步 · 通道 A", detail: "触发短冷却" },
      { token: "200", size: 168, label: "第 4 步 · 通道 B", detail: "同一追踪号切至通道 B" },
      { token: "completed", size: 58, label: "第 6 步 · 回执", detail: "usage_source = official" }
    ];

    const roomPaint = new Map();
    const paintRoom = (width, height, paint) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const texture = configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, true);
      roomPaint.set(texture, () => paint(canvas.getContext("2d", { willReadFrequently: true }), width, height));
      return texture;
    };
    function prepareMap(texture) {
      const paint = roomPaint.get(texture);
      if (!paint) return false;
      paint();
      roomPaint.delete(texture);
      return true;
    }
    function paperRandom(seed) {
      return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
    }
    const paperSkin = paintRoom(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#d0c2ac";
      ctx.fillRect(0, 0, w, h);
      const random = paperRandom(17423);
      for (let i = 0; i < 96; i++) {
        const x = random() * w;
        const y = random() * h;
        const radius = 8 + random() * 93;
        const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius);
        cloud.addColorStop(0, i % 3 ? "rgba(249, 232, 203, 0.20)" : "rgba(88, 71, 52, 0.20)");
        cloud.addColorStop(1, "rgba(130, 108, 77, 0)");
        ctx.fillStyle = cloud;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      for (const [count, strokeStyle, lineWidth] of [
        [3000, "rgba(248, 228, 192, 0.14)", .5],
        [2900, "rgba(251, 232, 202, 0.16)", .78],
        [3200, "rgba(57, 39, 26, 0.18)", .64]
      ]) {
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const x = random() * w;
          const y = random() * h;
          const fiber = 0.5 + random() * (i % 5 ? 3.2 : 9);
          const angle = random() * Math.PI;
          const dx = Math.cos(angle) * fiber, dy = Math.sin(angle) * fiber;
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + dx * .45 - dy * .18, y + dy * .45 + dx * .18, x + dx, y + dy);
        }
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    });
    const paperCut = paintRoom(512, 128, (ctx, w, h) => {
      ctx.fillStyle = "#c5a887";
      ctx.fillRect(0, 0, w, h);
      const random = paperRandom(9553);
      for (let i = 0; i < 420; i++) {
        const x = random() * w;
        const y = random() * h;
        ctx.strokeStyle = i % 3 ? "rgba(86, 52, 29, 0.21)" : "rgba(254, 226, 188, 0.38)";
        ctx.lineWidth = 0.5 + random() * 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 16, y + (random() - 0.5) * 9, x + 8 + random() * 55, y + 0.8);
        ctx.stroke();
      }
      for (const [y, color] of [
        [13, "rgba(255, 230, 193, 0.5)"], [24, "rgba(91, 57, 35, 0.35)"],
        [48, "rgba(248, 218, 180, 0.4)"], [85, "rgba(91, 57, 35, 0.3)"],
        [103, "rgba(255, 231, 198, 0.42)"]
      ]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.24, y + 1.6, w * 0.72, y - 3.2, w, y);
        ctx.stroke();
      }
    });
    paperCut.wrapS = THREE.RepeatWrapping;
    const makeBatch = () => ({ position: [], normal: [], uv: [], color: [] });
    const faces = makeBatch();
    const cuts = makeBatch();
    const rotation = new THREE.Euler();
    const matrix = new THREE.Matrix4();
    const tint = new THREE.Color();
    const roomBoards = [];
    const roomBatches = [];
    let nextBoard = 0, nextBatch = 0;

    function mountBoardInto(...args) {
      roomBoards.push(args);
    }

    function stepRoomGeometry(budget = 2) {
      const deadline = performance.now() + budget;
      while (nextBoard < roomBoards.length && performance.now() < deadline) {
        appendBoard(...roomBoards[nextBoard++]);
      }
      if (nextBoard < roomBoards.length) return false;
      if (nextBatch < roomBatches.length) {
        const [geometry, data] = roomBatches[nextBatch++];
        for (const [key, values] of Object.entries(data)) {
          geometry.setAttribute(key, new THREE.Float32BufferAttribute(values, key === "uv" ? 2 : 3));
        }
      }
      if (nextBatch < roomBatches.length) return false;
      roomBoards.length = roomBatches.length = 0;
      return true;
    }

    // Build the bevel and exposed core from the same irregular cut outline.
    // Batch the stationary architecture by finish so the layered silhouettes stay cheap to draw.
    function appendBoard(targetFaces, targetCuts, size, center, colors, seed, tilt = [-Math.PI / 2, 0, 0], fray = 0.002, lap = 0, taper = 0) {
      const [width, height, thickness] = size;
      const random = paperRandom(seed);
      const bevel = Math.min(0.008, thickness * 0.21, width * 0.045, height * 0.045);
      const body = thickness - bevel * 2;
      const corner = Math.min(0.014, width * 0.12, height * 0.12);
      const shape = new THREE.Shape();
      const x = width * 0.5;
      const y = height * 0.5;
      const outline = [
        [-x + corner, -y], [x - corner, -y], [x, -y + corner], [x, y - corner],
        [x - corner, y], [-x + corner, y], [-x, y - corner], [-x, -y + corner]
      ].map(([u, v]) => [u * (1 + taper * v / height), v]);
      for (let side = 0; side < outline.length; side++) {
        const a = outline[side];
        const b = outline[(side + 1) % outline.length];
        if (side === 0) shape.moveTo(...a);
        else shape.lineTo(...a);
        if (side % 2 !== 0) continue;
        const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const spacing = fray > 0.003 ? 0.055 : 0.17;
        const samples = Math.min(22, Math.max(2, Math.ceil(span / spacing)));
        for (let i = 1; i < samples; i++) {
          const fraction = i / samples;
          const bow = lap * Math.sin(Math.PI * fraction) * Math.sin(2 * Math.PI * fraction + side);
          const nick = fray * (random() - 0.62) + bow;
          const dx = (b[1] - a[1]) * nick / span;
          const dy = (a[0] - b[0]) * nick / span;
          shape.lineTo(THREE.MathUtils.lerp(a[0], b[0], fraction) + dx,
            THREE.MathUtils.lerp(a[1], b[1], fraction) + dy);
        }
      }
      shape.closePath();
      const textureShift = (random() - 0.5) * 0.15;
      const geometry = new THREE.ExtrudeGeometry(shape, {
        steps: 1, depth: body, bevelThickness: bevel, bevelSize: bevel,
        bevelSegments: 1, curveSegments: 1,
        UVGenerator: {
          generateTopUV(_geometry, vertices, ...indices) {
            return indices.map(i => new THREE.Vector2(
              0.5 + textureShift + vertices[i * 3] / width * 0.79,
              0.5 - textureShift + vertices[i * 3 + 1] / height * 0.79));
          },
          generateSideWallUV(_geometry, vertices, a, b, c, d) {
            const i = Math.abs(vertices[a * 3] - vertices[b * 3]) <
              Math.abs(vertices[a * 3 + 1] - vertices[b * 3 + 1]) ? 1 : 0;
            return [a, b, c, d].map(j => new THREE.Vector2(
              0.5 + textureShift + vertices[j * 3 + i] * 1.55,
              (vertices[j * 3 + 2] + bevel) / thickness));
          }
        }
      });
      geometry.translate(0, 0, -body * 0.5);
      rotation.set(...tilt);
      matrix.makeRotationFromEuler(rotation).setPosition(...center);
      geometry.applyMatrix4(matrix);
      const { position, normal, uv } = geometry.attributes;
      for (const { start, count, materialIndex } of geometry.groups) {
        const batch = materialIndex === 0 ? targetFaces : targetCuts;
        tint.setHex(colors[materialIndex]).multiplyScalar(0.96 + random() * 0.07);
        for (let i = start; i < start + count; i++) {
          const px = position.getX(i), py = position.getY(i), pz = position.getZ(i);
          const ny = normal.getY(i);
          batch.position.push(px, py, pz);
          batch.normal.push(normal.getX(i), ny, normal.getZ(i));
          batch.uv.push(uv.getX(i), uv.getY(i));
          const edgeShade = materialIndex === 1 ?
            THREE.MathUtils.lerp(.76, 1, THREE.MathUtils.smoothstep(uv.getY(i), .24, .90)) : 1;
          const distance = THREE.MathUtils.smoothstep(-pz, .72, 2.78);
          const nearFloor = 1 - THREE.MathUtils.smoothstep(py, -.805, -.684);
          const sideWall = THREE.MathUtils.smoothstep(Math.abs(px), .65, .98) * (1 - Math.max(0, ny));
          const shade = edgeShade * (1 - nearFloor * sideWall * .25);
          // Bake a warm-gray distance tint into the room stock and keep the cards' own palette.
          batch.color.push(
            THREE.MathUtils.lerp(tint.r, .58, distance * .32) * shade,
            THREE.MathUtils.lerp(tint.g, .53, distance * .32) * shade,
            THREE.MathUtils.lerp(tint.b, .47, distance * .32) * shade
          );
        }
      }
      geometry.dispose();
    }
    const mountBoard = (size, center, colors, seed, tilt, fray, lap, taper) =>
      mountBoardInto(faces, cuts, size, center, colors, seed, tilt, fray, lap, taper);
    const ground = [0x806b56, 0x65503e];
    const plaster = [0x908373, 0x726352];
    const backing = [0x7b644f, 0x604836];
    const chipboard = [0xb59d7e, 0x927356];
    const facing = [0xddc7a5, 0xb89a74];
    const kraft = [0xb39a78, 0x967758];
    const tissue = [0xe8d5b5, 0xcbad85];
    const pressedPlaster = [0xb4a394, 0x80705f];
    const limePaper = [0x9e8e7d, 0x756352];
    const boardLining = [0x8f7a60, 0x634d39];
    const platformSkin = [0x998067, 0x8b6f53];
    const flat = [-Math.PI / 2, 0, 0];
    const upright = [0, 0, 0];

    mountBoard([2.22, 4.08, 0.048], [0, -0.833, -1.43], ground, 1);
    mountBoard([2.17, 2.62, 0.048], [0, 0.707, -1.975], backing, 2);
    mountBoard([2.12, 0.075, 0.09], [0, 0.66, -0.93], chipboard, 3, upright);
    for (const side of [-1, 1]) {
      const vertical = [0, side * -Math.PI / 2, 0];
      const shift = side * 15;
      mountBoard([2.68, 1.52, 0.06], [side * 1.082, -0.015, -1.92], plaster, 31 + shift, vertical);
      mountBoard([2.48, 0.44, 0.032], [side * 1.036, -0.57, -1.949], backing, 32 + shift, vertical);
      mountBoard([2.55, 0.073, 0.10], [side * 1.004, -0.76, -1.938], chipboard, 33 + shift, vertical, .005, .022);
      mountBoard([2.49, 0.024, 0.097], [side * .992, -0.715, -1.937], boardLining, 34 + shift, vertical, .004, .013);
      mountBoard([2.52, 0.027, 0.122], [side * .987, -0.692, -1.929], facing, 35 + shift, vertical, .005, .016);
      mountBoard([2.50, 0.038, 0.082], [side * 1.025, 0.28, -1.93], chipboard, 36 + shift, vertical);
      // The liner laps shift in depth across the bays. Returns disappear behind the next skin.
      const bays = [
        { z:-1.38, width:.76, height:.64, depth:1.015, lean:.058 },
        { z:-1.98, width:.72, height:.73, depth:1.041, lean:-.045 },
        { z:-2.58, width:.69, height:.69, depth:1.057, lean:.029 }
      ];
      for (const [i, { z, width, height, depth, lean }] of bays.entries()) {
        const center = z + side * (.021 - i * .013);
        const lap = [side * lean, vertical[1] + side * (lean * .82), .014 * side];
        mountBoard([width,height,.032], [side * depth,-.065 + i * .025,center],
          i === 1 ? limePaper : pressedPlaster, 111 + i + shift, lap, .005, .034, side * .12);
        mountBoard([width-.04,.135 + i*.02,.024], [side * (depth-.038),-.579 + i*.011,center-.05],
          boardLining, 115 + i + shift, lap, .004, .019, -side * .09);
        mountBoard([width-.15,.018,.047], [side * .941,-.724 + i*.005,center+.034],
          kraft, 119 + i + shift, vertical, .005, .022, side * .06);
        const foldEdge = center + width * .47;
        mountBoard([.086 - i*.011,.98 - i*.041,.080], [side * (depth-.031),-.15+i*.023,foldEdge],
          chipboard, 37 + i + shift, [0,side * lean,.016 * side], .003, .012, side * .13);
        mountBoard([.043 - i*.005,.91 - i*.030,.019], [side * (depth-.042),-.135 + i*.014,foldEdge+.046],
          facing, 41 + i + shift, upright, .003, .009, -side * .13);
        // Projecting orthogonal paper/plaster wing-baffles and floor-tie kerbs create staggered depth occlusion.
        const wingZ = center + .14 - i * .06;
        const wingW = .175 - i * .018;
        mountBoard([wingW, 1.12 - i * .08, .026], [side * (.935 - wingW * .35), -.12 + i * .02, wingZ],
          i === 1 ? pressedPlaster : chipboard, 141 + i + shift, [0, side * .035, side * .008], .005, .018, side * .08);
        mountBoard([wingW * .78, .92 - i * .06, .016], [side * (.912 - wingW * .30), -.19 + i * .018, wingZ + .026],
          facing, 145 + i + shift, [0, -side * .024, -side * .006], .004, .014, -side * .07);
        mountBoard([wingW * .56, .68 - i * .04, .013], [side * (.888 - wingW * .24), -.30 + i * .01, wingZ - .022],
          kraft, 149 + i + shift, upright, .004, .011, side * .05);
        // Low stepped paper kerb tying the side wall skirting across into the central plinth edge.
        mountBoard([.34 - i * .02, .26 + i * .03, .018], [side * (.82 - i * .015), -.788 + i * .004, wingZ + .02],
          boardLining, 153 + i + shift, [-Math.PI / 2, 0, side * (.018 - i * .012)], .005, .008);
        mountBoard([.28 - i * .02, .22 + i * .02, .011], [side * (.80 - i * .012), -.772 + i * .004, wingZ + .012],
          kraft, 157 + i + shift, [-Math.PI / 2, 0, -side * (.014 + i * .008)], .005, .008);
      }
      // Upper stepped paper soffit baffle along side ceiling margin (orthogonal paper strip, never an arch).
      mountBoard([.28, .024, 2.38], [side * .88, .545, -1.78], pressedPlaster, 161 + shift, [0, 0, side * .018], .005, .014);
      mountBoard([.19, .016, 2.24], [side * .84, .512, -1.82], facing, 162 + shift, [0, 0, -side * .012], .004, .012);
      // Stepped architectural capital and plinth shoe anchoring each recessed bay pilaster to floor & soffit.
      for (const [bi, bz] of [-1.04, -1.66, -2.28].entries()) {
        mountBoard([.15, .046, .13], [side * .94, .475, bz], facing, 165 + bi + shift, upright, .004, .008);
        mountBoard([.18, .098, .16], [side * .95, -.760, bz], boardLining, 168 + bi + shift, upright, .004, .008);
      }
      mountBoard([0.106, 1.22, 0.072], [side * 0.754, -0.055, -0.53], backing, 45 + shift, upright);
      mountBoard([.082,1.205,.034], [side * .744,-.048,-.479], chipboard, 46 + shift, upright, .002, .011, side * .09);
      mountBoard([.051,1.194,.018], [side * .722,-.044,-.452], kraft, 47 + shift, upright, .004, .012, -side * .13);
      mountBoard([.023,1.168,.012], [side * .710,-.039,-.438], facing, 48 + shift, upright, .002, .007, side * .10);
      mountBoard([.019,1.148,.020], [side * .692,-.033,-.459], boardLining, 128 + shift, upright, .003, .006);
      mountBoard([.098,.168,.113], [side * .740,-.726,-.466], chipboard, 129 + shift, upright);
      mountBoard([.086,.017,.103], [side * .738,-.634,-.462], facing, 130 + shift, upright, .004);
    }
    // Orthogonal stepped paper ceiling cross-beams spanning the upper room bay (adds gallery depth, zero arch).
    for (const [ci, cz] of [-0.98, -1.62, -2.26].entries()) {
      mountBoard([1.88, 0.044, 0.072], [0, 0.568 - ci * 0.012, cz], chipboard, 175 + ci, upright, .004, .010);
      mountBoard([1.74, 0.022, 0.096], [0, 0.534 - ci * 0.012, cz + 0.012], facing, 178 + ci, upright, .004, .008);
    }
    mountBoard([2.16, 1.41, 0.046], [0, -0.10, -2.89], plaster, 71, upright);
    mountBoard([1.53,.82,.028], [.028,-.398,-2.852], boardLining, 72, [0,-.017,.016], .004, .035, -.06);
    mountBoard([1.326,.735,.024], [-.018,-.412,-2.825], limePaper, 73, [0,.019,-.012], .005, .031, .09);
    mountBoard([1.243,.598,.018], [.037,-.458,-2.808], pressedPlaster, 76, [0,-.012,.008], .006, .026, -.08);
    // Chamfered architectural plaque frame seating the rear caption board cleanly into the back wall.
    mountBoard([1.14, 0.024, 0.036], [0, -0.342, -2.796], facing, 186, upright, .003, .005);
    mountBoard([1.14, 0.024, 0.036], [0, -0.538, -2.796], facing, 187, upright, .003, .005);
    mountBoard([0.028, 0.22, 0.036], [-0.556, -0.44, -2.796], kraft, 188, upright, .003, .005);
    mountBoard([0.028, 0.22, 0.036], [0.556, -0.44, -2.796], kraft, 189, upright, .003, .005);
    // Flanking vertical plaster-paper framing fins & rear stepped sill framing the back wall cleanly around the caption.
    for (const side of [-1, 1]) {
      mountBoard([.24, 1.18, .026], [side * .78, -.16, -2.76], pressedPlaster, 171 + side, [0, -side * .045, side * .01], .005, .022, side * .07);
      mountBoard([.15, .94, .016], [side * .71, -.26, -2.71], facing, 173 + side, [0, side * .03, -side * .008], .004, .015, -side * .06);
    }
    mountBoard([1.48, 0.032, 0.11], [0.008, -0.715, -2.748], facing, 74, upright, .004, .008);
    mountBoard([1.58, 0.022, 0.13], [-0.014, -0.746, -2.762], kraft, 75, upright, .004, .008);
    mountBoard([1.68, 0.020, 0.15], [0.012, -0.772, -2.772], backing, 77, upright, .004, .006);

    mountBoard([1.52, 0.22, 0.063], [0, -0.78, -0.23], backing, 81);
    mountBoard([1.49, 0.211, 0.019], [-0.004, -0.739, -0.231], chipboard, 82);
    mountBoard([1.465, 0.196, 0.012], [0.003, -0.724, -0.24], facing, 83);
    // Asymmetrical interlocking multi-ply paper terraces replacing neat symmetrical stacked trays.
    mountBoard([1.36, 2.12, 0.039], [-0.022, -0.786, -1.56], backing, 84, [-Math.PI / 2, 0, .006], .005, .012);
    mountBoard([1.27, 2.06, 0.014], [0.018, -0.760, -1.54], chipboard, 85, [-Math.PI / 2, 0, -.009], .005, .014);
    mountBoard([1.22, 2.01, 0.011], [-0.014, -0.748, -1.56], kraft, 86, [-Math.PI / 2, 0, .007], .006, .015);
    mountBoard([1.18, 1.98, 0.010], [0.009, -0.738, -1.545], chipboard, 87, [-Math.PI / 2, 0, -.005], .005, .012);
    // Side offset paper-stock ledges tying plinth into wall bays asymmetrically.
    mountBoard([.58, .88, .013], [-0.46, -0.752, -1.32], boardLining, 181, [-Math.PI / 2, 0, .028], .006, .014);
    mountBoard([.52, .82, .008], [-0.44, -0.741, -1.30], facing, 182, [-Math.PI / 2, 0, .019], .006, .012);
    mountBoard([.62, .94, .012], [0.47, -0.750, -1.82], pressedPlaster, 183, [-Math.PI / 2, 0, -.024], .006, .014);
    mountBoard([.54, .84, .008], [0.45, -0.739, -1.80], kraft, 184, [-Math.PI / 2, 0, -.016], .006, .012);
    // The top is three overlapping deckled rag-paper sheets with staggered seams in the raking light.
    mountBoard([1.155, 1.06, 0.006], [-0.018, -0.730, -1.075], platformSkin, 88, [-Math.PI / 2, 0, -.006], 0.007, 0.012);
    mountBoard([1.14, 0.94, 0.006], [0.022, -0.730, -2.075],
      [0x9c846b, 0x8b6f53], 89, [-Math.PI / 2, 0, 0.012], 0.006, 0.010);
    mountBoard([.86, .58, .006], [0.06, -0.724, -1.62], limePaper, 185, [-Math.PI / 2, 0, -.018], 0.007, 0.011);

    const stack = (width, depth, thickness, x, y, z, angle, color, seed) =>
      mountBoard([width, depth, thickness], [x, y, z], color, seed,
        [-Math.PI / 2, 0, angle], 0.006, 0.009);
    // Front-left staggered archival rag-paper swatch stack.
    stack(0.35, 0.24, 0.008, -0.375, -0.722, -0.71, -0.11, backing, 91);
    stack(0.332, 0.224, 0.006, -0.392, -0.715, -0.718, -0.075, kraft, 92);
    stack(0.316, 0.212, 0.005, -0.386, -0.709, -0.725, -0.132, facing, 93);
    stack(0.302, 0.194, 0.005, -0.376, -0.703, -0.738, -0.028, chipboard, 94);
    stack(0.286, 0.178, 0.005, -0.368, -0.697, -0.750, 0.042, tissue, 95);
    stack(0.256, 0.152, 0.004, -0.352, -0.692, -0.768, 0.095, kraft, 96);
    // Stepped asymmetrical card plinth riser under the foreground card.
    stack(0.76, 0.45, 0.011, 0.022, -0.721, -1.005, -0.014, chipboard, 97);
    stack(0.718, 0.422, 0.007, 0.038, -0.712, -1.018, 0.018, kraft, 98);
    stack(0.668, 0.394, 0.006, 0.026, -0.706, -1.012, -0.009, facing, 99);
    // Rear-right low paper-stock swatch stack balancing the deep bay organically.
    stack(0.34, 0.26, 0.008, 0.42, -0.722, -1.86, 0.09, backing, 191);
    stack(0.31, 0.23, 0.006, 0.405, -0.715, -1.875, 0.03, chipboard, 192);
    stack(0.28, 0.20, 0.005, 0.418, -0.709, -1.89, -0.05, facing, 193);
    stack(0.24, 0.17, 0.004, 0.395, -0.704, -1.905, 0.07, tissue, 194);

    const roomArchMeshes = [];
    const roomArchMats = [
      [faces, paperSkin, 0.0042],
      [cuts, paperCut, 0.0024]
    ].map(([batch, map, bumpScale]) => {
      const geometry = new THREE.BufferGeometry();
      roomBatches.push([geometry, batch]);
      const material = clipArchitecture(new THREE.MeshStandardMaterial({
        map, bumpMap: map, bumpScale, vertexColors: true, roughness: 0.95,
        metalness: 0, envMapIntensity: 0.14
      }));
      const mesh = new THREE.Mesh(geometry, material);
      roomArchMeshes.push(mesh);
      group.add(mesh);
      return material;
    });
    const [roomFaceMat, roomCutMat] = roomArchMats;
    const cardMaps = [];
    let firstCardBoard = null;
    let firstCardFaceMat = null;

    // Handmade multi-ply rag-paper cards: keep the 4-beat typography razor-sharp while mounting
    // each card onto staggered hand-cut chipboard plies and a stepped base cleat.
    const cardBoxGeo = new THREE.BoxGeometry(0.66, 0.42, 0.016);
    const cardColors = new Float32Array(cardBoxGeo.attributes.position.count * 3);
    for (let i = 0; i < cardColors.length; i += 3) {
      cardColors[i] = 0.80; cardColors[i + 1] = 0.68; cardColors[i + 2] = 0.54;
    }
    cardBoxGeo.setAttribute("color", new THREE.BufferAttribute(cardColors, 3));
    const plates = beats.map((beat, idx) => {
      const map = paintRoom(1024, 640, (ctx) => {
        const face = ctx.createLinearGradient(0, 0, 1024, 640);
        face.addColorStop(0, "#f5ead6");
        face.addColorStop(0.55, "#e8d5b8");
        face.addColorStop(1, "#cdb38c");
        ctx.fillStyle = face;
        ctx.fillRect(0, 0, 1024, 640);
        // Subtle rag-paper texture & soft hand-toned deckle margin (leaves center crisp for typography).
        ctx.globalAlpha = 0.13;
        ctx.drawImage(paperSkin.image, 0, 0, 1024, 640);
        ctx.globalAlpha = 1;
        const edgeGrad = ctx.createRadialGradient(512, 320, 260, 512, 320, 620);
        edgeGrad.addColorStop(0, "rgba(110, 78, 46, 0)");
        edgeGrad.addColorStop(1, "rgba(86, 58, 32, 0.16)");
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, 1024, 640);
        // Fine blind-debossed double archival mount hairline with corner registration ticks.
        ctx.strokeStyle = "rgba(136, 98, 58, 0.72)";
        ctx.lineWidth = 3;
        ctx.strokeRect(24, 22, 976, 596);
        ctx.strokeStyle = "rgba(136, 98, 58, 0.34)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(36, 34, 952, 572);
        ctx.fillStyle = "rgba(128, 90, 52, 0.64)";
        for (const [cx, cy, sx, sy] of [[24, 22, 1, 1], [1000, 22, -1, 1], [24, 618, 1, -1], [1000, 618, -1, -1]]) {
          ctx.fillRect(cx, cy, sx * 22, sy * 3);
          ctx.fillRect(cx, cy, sx * 3, sy * 22);
        }
        ctx.fillStyle = "#362619";
        ctx.font = "700 44px " + serif;
        ctx.textAlign = "center";
        ctx.fillText(beat.label, 512, 118);
        ctx.fillStyle = "#2a2118";
        ctx.font = "700 " + beat.size + "px " + serif;
        ctx.fillText(beat.token, 512, 318);
        ctx.font = "700 45px " + serif;
        ctx.fillStyle = "#281d15";
        ctx.fillText(beat.detail, 512, 448);
        ctx.font = "600 35px " + serif;
        ctx.fillStyle = "#302419";
        ctx.fillText("合成回放，非生产实况", 512, 540);
        ctx.fillText("trace_id = demo-route-01", 512, 587);
      });
      cardMaps.push(map);
      const glow = { value: 0.05 };
      const faceMat = new THREE.MeshStandardMaterial({
        map, color: 0xcbb69b, roughness: 0.83, metalness: 0,
        envMapIntensity: 0.14
      });
      useDensePenumbra(THREE, faceMat, { room: true });
      clipArchitecture(faceMat, false, true, glow);
      const holder = new THREE.Group();
      const board = new THREE.Mesh(cardBoxGeo, [
        roomCutMat, roomCutMat, roomCutMat, roomCutMat, faceMat, roomCutMat
      ]);
      board.castShadow = board.receiveShadow = true;
      if (!firstCardBoard) {
        firstCardBoard = board;
        firstCardFaceMat = faceMat;
      }
      holder.add(board);
      // Staggered multi-ply hand-cut backing boards, beveled 4-sided museum mat-frame trim,
      // slotted display cleat, and angled paper easel prop sharing roomFaceMat/roomCutMat (0 extra shaders).
      const pFaces = makeBatch(), pCuts = makeBatch();
      const sign = idx % 2 === 0 ? 1 : -1;
      mountBoardInto(pFaces, pCuts, [0.708, 0.456, 0.012], [sign * 0.014, -0.008, -0.016],
        chipboard, 211 + idx * 7, [0, 0, sign * 0.014], 0.005, 0.008);
      mountBoardInto(pFaces, pCuts, [0.652, 0.468, 0.010], [-sign * 0.018, 0.006, -0.029],
        kraft, 212 + idx * 7, [0, 0, -sign * 0.018], 0.005, 0.009);
      // 4-sided beveled archival mat-window molding framing the typography face cleanly.
      mountBoardInto(pFaces, pCuts, [0.678, 0.022, 0.014], [0, 0.214, 0.007], facing, 215 + idx * 7, upright, 0.003, 0.004);
      mountBoardInto(pFaces, pCuts, [0.678, 0.022, 0.014], [0, -0.214, 0.007], facing, 216 + idx * 7, upright, 0.003, 0.004);
      mountBoardInto(pFaces, pCuts, [0.022, 0.410, 0.014], [-0.330, 0, 0.007], kraft, 217 + idx * 7, upright, 0.003, 0.004);
      mountBoardInto(pFaces, pCuts, [0.022, 0.410, 0.014], [0.330, 0, 0.007], kraft, 218 + idx * 7, upright, 0.003, 0.004);
      // Slotted display base cleat + rear angled easel support prop.
      mountBoardInto(pFaces, pCuts, [0.56, 0.036, 0.072], [sign * 0.008, -0.222, -0.008],
        backing, 213 + idx * 7, upright, 0.004, 0.005);
      mountBoardInto(pFaces, pCuts, [0.62, 0.018, 0.098], [-sign * 0.006, -0.246, -0.004],
        facing, 214 + idx * 7, upright, 0.004, 0.006);
      mountBoardInto(pFaces, pCuts, [0.11, 0.30, 0.014], [sign * 0.09, -0.08, -0.078],
        boardLining, 219 + idx * 7, [-0.28, sign * 0.14, 0], 0.004, 0.006);
      for (const [bData, bMat] of [[pFaces, roomFaceMat], [pCuts, roomCutMat]]) {
        const bGeo = new THREE.BufferGeometry();
        roomBatches.push([bGeo, bData]);
        const bMesh = new THREE.Mesh(bGeo, bMat);
        bMesh.castShadow = true;
        holder.add(bMesh);
      }
      holder.userData.cardGlow = glow;
      group.add(holder);
      return holder;
    });
    const contactMap = paintRoom(256, 256, (ctx, w, h) => {
      const pixels = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = Math.max(0, Math.abs(x / w - 0.50) - 0.32) / 0.18;
          const dy = Math.max(0, Math.abs(y / h - 0.50) - 0.30) / 0.20;
          const distance = Math.min(1, Math.hypot(dx, dy));
          const i = (y * w + x) * 4;
          pixels.data[i] = 39;
          pixels.data[i + 1] = 25;
          pixels.data[i + 2] = 17;
          pixels.data[i + 3] = 130 * (1 - distance * distance * (3 - 2 * distance));
        }
      }
      ctx.putImageData(pixels, 0, 0);
    });
    const contactMat = clipArchitecture(new THREE.MeshBasicMaterial({
      map: contactMap, transparent: true, depthWrite: false, toneMapped: false
    }));
    const contactPatches = [
      [1.36, 2.17, 0.014, -0.808, -1.521, 0],
      [1.63, 0.28, 0.012, -0.808, -0.214, 0],
      [0.405, 0.275, -0.357, -0.726, -0.697, -0.10],
      [0.825, 0.498, 0.045, -0.726, -0.989, 0],
      [0.39, 0.30, 0.41, -0.726, -1.88, 0.06],
      [1.04, 0.72, 0.08, -0.726, -1.48, -0.02]
    ];
    for (const side of [-1, 1]) {
      contactPatches.push([.212, .224, side * .740, -.807, -.466, 0]);
      contactPatches.push([.218, 2.55, side * .992, -.807, -1.94, 0]);
    }
    const contactPositions = [], contactUVs = [];
    for (const [w, d, x, y, z, angle] of contactPatches) {
      const plane = new THREE.PlaneGeometry(w, d);
      const patch = plane.toNonIndexed().rotateZ(angle).rotateX(-Math.PI / 2).translate(x, y, z);
      contactPositions.push(...patch.attributes.position.array);
      contactUVs.push(...patch.attributes.uv.array);
      plane.dispose();
      patch.dispose();
    }
    const contactGeometry = new THREE.BufferGeometry()
      .setAttribute("position", new THREE.Float32BufferAttribute(contactPositions, 3))
      .setAttribute("uv", new THREE.Float32BufferAttribute(contactUVs, 2));
    const contactMesh = new THREE.Mesh(contactGeometry, contactMat);
    group.add(contactMesh);

    const source = new THREE.Vector3(-0.52, 0.61, -0.36);
    const lightAxis = new THREE.Vector3();
    const lightAim = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const shaftLength = 1.7;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.49, shaftLength, 24, 1, true),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { evidenceApertureFromWorld: apertureFromWorld, evidenceApertureEye: apertureEye },
        vertexShader: apertureVertex + `
          varying vec2 lightUv;
          varying vec3 eye;
          varying vec3 surfaceNormal;
          void main() {
            lightUv = uv;
            vec4 view = modelViewMatrix * vec4(position, 1.);
            ${locateFragment("position")}
            eye = -view.xyz;
            surfaceNormal = normalMatrix * normal;
            gl_Position = projectionMatrix * view;
          }`,
        fragmentShader: apertureFragment + `
          varying vec2 lightUv;
          varying vec3 eye;
          varying vec3 surfaceNormal;
          void main() {
            ${roomMask}
            float facing = max(0., dot(normalize(eye), normalize(surfaceNormal)));
            float fade = smoothstep(0., .38, lightUv.y) * (1. - smoothstep(.88, 1., lightUv.y));
            gl_FragColor = vec4(.83, .56, .30, pow(facing, 2.2) * fade * .115);
            #include <encodings_fragment>
          }`
      }));
    group.add(shaft);

    const dustPositions = new Float32Array(170 * 3);
    let dustSeed = 90210;
    for (let i = 0; i < dustPositions.length; i += 3) {
      dustSeed = (Math.imul(dustSeed, 1664525) + 1013904223) >>> 0;
      const a = dustSeed / 4294967296;
      dustSeed = (Math.imul(dustSeed, 1664525) + 1013904223) >>> 0;
      const b = dustSeed / 4294967296;
      dustSeed = (Math.imul(dustSeed, 1664525) + 1013904223) >>> 0;
      const c = dustSeed / 4294967296;
      dustPositions[i] = (a - 0.5) * 1.25;
      dustPositions[i + 1] = -0.34 + b * 0.84;
      dustPositions[i + 2] = -0.45 - c * 2.05;
    }
    const dustMap = paintRoom(32, 32, (ctx, w, h) => {
      const falloff = ctx.createRadialGradient(w * 0.5, h * 0.5, 1, w * 0.5, h * 0.5, w * 0.46);
      falloff.addColorStop(0, "rgba(255, 255, 255, 0.9)");
      falloff.addColorStop(0.4, "rgba(255, 255, 255, 0.42)");
      falloff.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = falloff;
      ctx.fillRect(0, 0, w, h);
    });
    const dust = new THREE.Points(
      new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dustPositions, 3)),
      clipArchitecture(new THREE.PointsMaterial({
        map: dustMap, color: 0xf3ddb8, size: 0.0095, transparent: true, opacity: 0.44,
        depthWrite: false, sizeAttenuation: true
      }))
    );
    group.add(dust);

    const captionMap = paintRoom(1024, 180, note => {
      note.fillStyle = "#241c17";
      note.fillRect(0, 0, 1024, 180);
      note.fillStyle = "#ead7b4";
      note.font = "700 48px " + serif;
      note.textAlign = "center";
      note.fillText("合成回放，非生产实况", 512, 72);
      note.font = "600 39px " + serif;
      note.fillText("trace_id = demo-route-01", 512, 132);
    });
    const captionMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04, 0.18),
      clipArchitecture(new THREE.MeshBasicMaterial({
        map: captionMap,
        toneMapped: false
      }))
    );
    captionMesh.position.set(0, -0.44, -2.791);
    group.add(captionMesh);

    const spot = new THREE.SpotLight(0xffe5c2, 0, 6.4, 0.54, 0.55, 1.15);
    spot.position.copy(source);
    spot.castShadow = true;
    spot.shadow.autoUpdate = false;
    spot.shadow.mapSize.set(1024, 1024);
    spot.shadow.radius = 3;
    spot.shadow.bias = -0.00035;
    spot.shadow.normalBias = 0.015;
    // Maintain one lighting program as the room appears and disappears in the aperture.
    // The root rig keeps the room's transform when its lamps turn on.
    const lighting = new THREE.Group();
    lighting.matrixAutoUpdate = false;
    lighting.matrix.makeTranslation(0, -40, 0);
    lighting.matrixWorldNeedsUpdate = true;
    lighting.add(spot, spot.target);
    const fill = new THREE.PointLight(0xe4dbce, 0, 3.2, 1.5);
    fill.position.set(0.58, 0.04, -2.42);
    lighting.add(fill);
    scene.add(lighting);

    const until = [2.35, 5.2, 8, 10.6];
    const cardCadence = [
      { dx: 0.00, dy: 0.000, dz: 0.00, yaw: -0.022, roll: -0.010 },
      { dx: 0.02, dy: 0.014, dz: -0.03, yaw: 0.038, roll: 0.015 },
      { dx: -0.02, dy: -0.008, dz: 0.02, yaw: -0.032, roll: -0.014 },
      { dx: 0.01, dy: 0.012, dz: -0.02, yaw: 0.026, roll: 0.011 }
    ];
    let lastFocus = -1;
    const parentMatrix = new THREE.Matrix4();
    function pose(time, eye) {
      if (eye) {
        group.updateWorldMatrix(true, false);
        if (!lighting.matrix.equals(group.matrixWorld)) {
          lighting.matrix.copy(group.matrixWorld);
          lighting.matrixWorldNeedsUpdate = true;
        }
        if (!parentMatrix.equals(group.parent.matrixWorld)) {
          parentMatrix.copy(group.parent.matrixWorld);
          apertureFromWorld.value.copy(parentMatrix).invert();
        }
        apertureEye.value.copy(eye).applyMatrix4(apertureFromWorld.value);
      }
      let index = until.findIndex(end => time < end);
      if (index < 0) index = 3;
      const start = index ? until[index - 1] : 0;
      const sweep = Math.min(1, Math.max(0, time - start) / 0.54);
      const ease = sweep * sweep * (3 - 2 * sweep);
      const focus = index === 0 ? 0 : index - 1 + ease;
      if (focus === lastFocus) return;
      lastFocus = focus;
      plates.forEach((plate, i) => {
        const offset = i - focus;
        const abs = Math.abs(offset);
        const c = cardCadence[i] || cardCadence[0];
        // Active card seats square for crisp reading; flanking cards show curated gallery stagger.
        const stagger = Math.min(1, abs * 1.15);
        plate.position.set(
          offset * 0.295 + c.dx * stagger,
          -0.502 - abs * 0.040 + c.dy * stagger,
          -0.92 - abs * 0.365 + c.dz * stagger
        );
        plate.rotation.set(WINDOW_TILT * 0.68, -offset * 0.22 + c.yaw * stagger, c.roll * stagger);
        plate.userData.cardGlow.value = 0.03 + Math.max(0, 1 - abs) * 0.11;
      });
      // Ease the same lamp and shaft toward the incoming card as it crosses the rail.
      const arrival = THREE.MathUtils.smoothstep(sweep, .03, .82);
      lightAim.copy(plates[Math.max(0, index - 1)].position).lerp(plates[index].position, arrival);
      lightAim.y += .08;
      spot.target.position.copy(source).lerp(lightAim, 1.28);
      lightAxis.copy(source).sub(spot.target.position);
      shaft.position.copy(spot.target.position).lerp(source, .5);
      shaft.scale.y = lightAxis.length() / shaftLength;
      shaft.quaternion.setFromUnitVectors(up, lightAxis.normalize());
    }
    pose(0);
    return {
      group,
      pose,
      get focus() { return lastFocus; },
      shadow: spot.shadow,
      prepareMap,
      stepRoomGeometry,
      warmTargets: {
        facesMesh: roomArchMeshes[0],
        roomFaceMat,
        roomCutMat,
        cardBoard: firstCardBoard,
        cardFaceMat: firstCardFaceMat,
        cardMaps,
        miscMaps: [paperSkin, paperCut, contactMap, dustMap, captionMesh.material.map],
        miscMeshes: [contactMesh, shaft, dust, captionMesh]
      },
      clipExterior: material => clipArchitecture(material,true),
      setVisible(active) {
        group.visible = active;
        apertureActive.value = active ? 1 : 0;
        spot.intensity = active ? 3.5 : 0;
        fill.intensity = active ? 0.77 : 0;
        if (active) {
          group.updateWorldMatrix(true, false);
          lighting.matrix.copy(group.matrixWorld);
        } else {
          lighting.matrix.makeTranslation(0, -40, 0);
        }
        lighting.matrixWorldNeedsUpdate = true;
      },
      dispose() { spot.shadow.dispose(); }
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
    scene.background = new THREE.Color(edition === "portfolio" ? 0x100e0c : 0x060608);
    scene.fog = new THREE.FogExp2(scene.background, edition === "portfolio" ? 0.012 : 0.032);

    const closedFov = edition === "portfolio" ? 28.9 : 32;
    const openFov = 32;
    function framedFieldOfView(fov, aspect, align = 0) {
      if (edition !== "portfolio") return fov;
      // Preserve the table composition on narrow desktops and release the fit through the aperture.
      const frameAspect = THREE.MathUtils.lerp(1.72, 1.38, align);
      const fit = Math.max(1, frameAspect / aspect);
      return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov * .5)) * fit));
    }

    var camera = new THREE.PerspectiveCamera(framedFieldOfView(closedFov, w / h), w / h, 0.08, 60);
    var camDefaultPos = edition === "portfolio" ? { x: -.15, y: 6.0, z: 5.39 } : { x: 0, y: 5.75, z: 6.15 };
    var camDefaultTarget = edition === "portfolio" ? { x: -.10, y: .43, z: .01 } : { x: 0, y: 0.24, z: -0.05 };
    var camClosedPos = edition === "portfolio" ? { x: .28, y: 3.84, z: 5.92 } : { x: 0.06, y: 5.65, z: 6.42 };
    var camClosedTarget = edition === "portfolio" ? { x: -.27, y: .36, z: .30 } : { x: -0.24, y: 0.54, z: -0.32 };
    var camState = {
      px: camClosedPos.x, py: camClosedPos.y, pz: camClosedPos.z,
      tx: camClosedTarget.x, ty: camClosedTarget.y, tz: camClosedTarget.z,
      fov: closedFov
    };
    camera.position.set(camState.px, camState.py, camState.pz);
    camera.lookAt(camState.tx, camState.ty, camState.tz);

    var renderer = new THREE.WebGLRenderer({
      canvas: ui.context?.canvas, context: ui.context,
      antialias: true, powerPreference: "high-performance"
    });
    if (edition === "portfolio") renderer.debug.checkShaderErrors = false;
    function sizeDrawingBuffer(width, height, ratio) {
      renderer.setDrawingBufferSize(width, height, ratio);
      renderer.domElement.style.width = width + "px";
      renderer.domElement.style.height = height + "px";
    }
    sizeDrawingBuffer(w, h, Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = edition === "portfolio" ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.physicallyCorrectLights = false;
    webglHost.innerHTML = "";
    webglHost.appendChild(renderer.domElement);

    var maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 8;
    let studioEnvRT;
    function prepareStudioLighting() {
      if (studioEnvRT) return;
      if (edition === "portfolio" && renderer.capabilities.isWebGL2 && THREE.DataUtils?.toHalfFloat) {
        const envTex = createStudioEnvDataTexture(THREE);
        studioEnvRT = { texture: envTex, dispose: () => envTex.dispose() };
      } else {
        studioEnvRT = createStudioEnvironment(THREE, renderer);
      }
      scene.environment = studioEnvRT.texture;
    }
    if (edition === "platform") prepareStudioLighting();

    /* ---------- Precision Lighting Rig ---------- */
    var hemi = new THREE.HemisphereLight(0xded2be, 0x0b0a0c, 0.22);
    scene.add(hemi);

    var keySpot = new THREE.SpotLight(0xffd7a2, 3.9, 16, edition === "portfolio" ? 0.4 : Math.PI * 0.27, edition === "portfolio" ? 0.62 : 0.72, 1.45);
    // The fixture occupies the desk to the left of the entire moving book.
    var defaultSpotPos = edition === "portfolio" ? new THREE.Vector3(-3.77, .94, -1.87) : new THREE.Vector3(-1.60,2.08,-1.16);
    keySpot.position.copy(defaultSpotPos);
    var defaultSpotTarget = edition === "portfolio" ? new THREE.Vector3(-.63, .26, .31) : new THREE.Vector3(.18,.22,.12);
    keySpot.target.position.copy(defaultSpotTarget);
    keySpot.castShadow = true;
    keySpot.shadow.autoUpdate = edition !== "portfolio";
    keySpot.shadow.mapSize.width = edition === "portfolio" ? 2048 : 2048;
    keySpot.shadow.mapSize.height = edition === "portfolio" ? 2048 : 2048;
    keySpot.shadow.camera.near = 0.4;
    keySpot.shadow.camera.far = 12;
    keySpot.shadow.bias = edition === "portfolio" ? -0.00008 : -0.00018;
    keySpot.shadow.normalBias = edition === "portfolio" ? 0.0004 : .008;
    keySpot.shadow.radius = edition === "portfolio" ? 2.2 : 1.15;
    scene.add(keySpot);
    scene.add(keySpot.target);
    const windowSpot = edition === "portfolio" ? new THREE.SpotLight(0xffe7c6, 0, 6.5, 0.34, 0.04, 1.2) : null;
    if (windowSpot) {
      windowSpot.position.set(-0.35, 2.55, 1.15);
      windowSpot.target.position.set(1.55, 0.95, 0.2);
      windowSpot.castShadow = false;
      windowSpot.shadow.camera.near = 0.2;
      windowSpot.shadow.camera.far = 6;
      windowSpot.shadow.bias = -0.00005;
      windowSpot.shadow.normalBias = 0.00025;
      scene.add(windowSpot, windowSpot.target);
    }
    const patternLight = edition === "portfolio" ? new THREE.DirectionalLight(0xffe4c2, 0) : null;
    if (patternLight) {
      // A ray closer to the locked stack's normal keeps aligned pinholes from eclipsing each other.
      patternLight.position.set(1.64, 2.73, 2.98);
      patternLight.target.position.set(1.35, 0.5, 0.05);
      patternLight.castShadow = true;
      patternLight.shadow.autoUpdate = false;
      const shadowCamera = patternLight.shadow.camera;
      shadowCamera.near = 0.4;
      shadowCamera.far = 6.5;
      // Leave the entire stock and the shadow-receiving page plus a filter guard band inside.
      shadowCamera.left = -2.36;
      shadowCamera.right = 2.36;
      shadowCamera.top = 2.36;
      shadowCamera.bottom = -2.36;
      patternLight.shadow.mapSize.set(2048, 2048);
      patternLight.shadow.bias = -0.00004;
      patternLight.shadow.normalBias = 0.0008;
      patternLight.shadow.radius = 8;
      scene.add(patternLight, patternLight.target);
    }

    var keyFill = new THREE.DirectionalLight(0xffeed4, 0.24);
    keyFill.position.set(2.4, 5.2, 4.4);
    scene.add(keyFill);

    /* Restrained cool steel-titanium grazing rim light for precision bevels */
    var rimLight = new THREE.DirectionalLight(0x9bbad1, 0.48);
    rimLight.position.set(5.4, 3.6, -4.6);
    scene.add(rimLight);

    /* Dedicated optical slice light used for high-tech opening sweep across beveled spine & foil */
    var sliceLight = new THREE.PointLight(edition === "portfolio" ? 0xffdcac : 0xb2d4ec, 0, 10, 1.5);
    sliceLight.position.set(-2.6, 1.25, 1.8);
    scene.add(sliceLight);

    /* ---------- Architectural Reading Desk & Inlaid Leather Blotter ---------- */
    var deskGeo = edition === "portfolio" ? new THREE.PlaneGeometry(11.4,7.0) : new THREE.PlaneGeometry(26,22);
    var deskMat = new THREE.MeshStandardMaterial({
      map: createDeskTexture(THREE,maxAniso,edition === "portfolio"),
      roughness: 0.88,
      metalness: 0.06,
      envMapIntensity: 0.45
    });
    var desk = new THREE.Mesh(deskGeo, deskMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -0.025;
    desk.receiveShadow = true;
    scene.add(desk);

    /* Beveled obsidian leather archive blotter mat (platform edition only; skipped on portfolio startup). */
    let blotterBase = null, blotterTop = null;
    if (edition === "platform") {
      blotterBase = new THREE.Mesh(
        createRoundedRectGeo(THREE, 8.2, 6.4, 0.028, 0.16, 0.008),
        new THREE.MeshStandardMaterial({ color: 0x141418, roughness: 0.72, metalness: 0.12, envMapIntensity: 0.6 })
      );
      blotterBase.position.set(-0.18, -0.012, -0.46);
      blotterBase.receiveShadow = true;
      scene.add(blotterBase);

      blotterTop = new THREE.Mesh(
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
    }

    /* Platform reading desk ambient occlusion. The portfolio shades its walnut surface directly. */
    let bookAO;
    if (edition === "platform") {
      const groundAOTex = createGroundAOTexture(THREE);
      bookAO = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 5.1),
        new THREE.MeshBasicMaterial({ map: groundAOTex, transparent: true, opacity: .62, depthWrite: false })
      );
      bookAO.rotation.x = -Math.PI / 2;
      bookAO.position.set(0.05, 0.005, 0.04);
      scene.add(bookAO);

      const lampAO = new THREE.Mesh(
        new THREE.PlaneGeometry(1.65, 1.65),
        new THREE.MeshBasicMaterial({ map: groundAOTex, transparent: true, opacity: 0.72, depthWrite: false })
      );
      lampAO.rotation.x = -Math.PI / 2;
      lampAO.position.set(-2.18, 0.005, -2.52);
      scene.add(lampAO);
    }

    function setPlatformBookAO(open) {
      if (!bookAO) return;
      bookAO.scale.x = 1 + .72 * open;
      bookAO.position.x = .05 * (1 - open);
    }

    let tableEdge;
    let whitePixelTex = null;
    if (edition === "portfolio") {
      whitePixelTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      whitePixelTex.encoding = THREE.sRGBEncoding;
      whitePixelTex.needsUpdate = true;
      desk.position.set(0, -0.034, 0.2);
      desk.material.color.set(0xffffff);
      desk.material.roughness = 0.44;
      desk.material.metalness = 0.18;
      desk.material.envMapIntensity = 0.42;
      tableEdge = new THREE.Mesh(
        new THREE.BoxGeometry(9.2, 0.07, 0.16),
        new THREE.MeshStandardMaterial({
          map: whitePixelTex, color: 0x161311, roughness: 0.28, metalness: 0.24, envMapIntensity: 0.4
        })
      );
      tableEdge.position.set(0, -0.055, 2.05);
      tableEdge.scale.set(1.35, 0.7, 1);
      tableEdge.receiveShadow = true;
      tableEdge.castShadow = true;
      scene.add(tableEdge);
      rimLight.color.setHex(0xc4ad96);
      rimLight.intensity = 0.22;
    }
    const lamp = edition === "portfolio"
      ? buildArchiveLamp(THREE, scene, keySpot, renderer.getPixelRatio(), desk.position.y)
      : buildReadingLamp(THREE, scene, keySpot);

    /* ---------- Two-Layer CSS-Driven Scene & Theme Palette (cached to prevent mid-motion style recalc) ---------- */
    let palette;
    const paletteCache = new Map();
    const paletteKey = () => {
      const s = stageShell.dataset.scene || "";
      const bucket = s === "entrance" || s === "lamp-on" || s === "book-open" ? s : "default";
      return (document.documentElement.dataset.theme || "") + ":" + bucket;
    };
    function readPalette(force = false) {
      const key = paletteKey();
      if (!force && paletteCache.has(key)) {
        palette = paletteCache.get(key);
        return;
      }
      const style = getComputedStyle(stageShell);
      const value = name => style.getPropertyValue(name).trim();
      const num = (name, fallback) => {
        const parsed = parseFloat(value(name));
        return Number.isFinite(parsed) ? parsed : fallback;
      };
      palette = {
        power: num("--key-power", 3.9) * (edition === "portfolio" ? 1.38 : 1),
        haze: num("--haze", 0.14),
        rimPower: num("--rim-power", 0.45),
        key: new THREE.Color(value("--scene-key") || "#ffda9e"),
        rim: new THREE.Color(edition === "portfolio" ? "#b29f88" : value("--lamp-rim") || "#9bbad1"),
        paper: new THREE.Color(value("--archive-paper") || "#faf4e6"),
        cloth: new THREE.Color(value("--archive-cloth") || "#17171b"),
        dust: new THREE.Color(value("--dust") || "#ffe7bc"),
        surround: new THREE.Color(value("--gallery-black") || "#0a0a0c")
      };
      paletteCache.set(key, palette);
    }
    const watcher = new MutationObserver(records => {
      const themeChanged = records.some(r => r.attributeName === "data-theme");
      if (themeChanged) paletteCache.clear();
      readPalette(themeChanged);
    });
    watcher.observe(stageShell, { attributes: true, attributeFilter: ["data-scene"] });
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    // Pre-cache all 4 CSS scene buckets once before motion so scene transitions never force style recalc.
    if (edition === "portfolio") {
      const initialScene = stageShell.dataset.scene;
      for (const s of ["loading", "entrance", "lamp-on", "book-open"]) {
        stageShell.dataset.scene = s;
        readPalette(true);
      }
      if (initialScene !== undefined) stageShell.dataset.scene = initialScene;
      else delete stageShell.dataset.scene;
      readPalette();
    } else {
      readPalette(true);
    }
    keySpot.intensity = palette.power;
    keySpot.color.copy(palette.key);
    scene.background.copy(palette.surround);
    scene.fog.color.copy(scene.background);

    /* Pre-generate closed-cover textures immediately; defer interior chapter spreads until needed */
    const paperTooth = edition === "portfolio" ? createPaperToothTexture(THREE, maxAniso) : null;
    var coverMaps = createCoverTextures(THREE, maxAniso, edition);
    var endpaperTex = createEndpaperTexture(THREE, maxAniso, edition);
    var pageEdgeTex = createPageEdgeTexture(THREE,maxAniso,edition === "portfolio");
    var leftPaperSheetTex = createLeftPaperSheetTexture(THREE, maxAniso);
    const bindingPrint = {value: edition === "portfolio" ? createBindingPrintTexture(THREE, maxAniso) : null};
    const rightPrint = {value:0};
    const leafRightPrint = {value:0};
    function setRightPrint(progress, index) {
      rightPrint.value = index === 1 || index === 2 ? THREE.MathUtils.clamp(progress,0,1) : 0;
    }
    function setLeafRightPrint(progress, index) {
      leafRightPrint.value = index === 1 || index === 2 ? THREE.MathUtils.clamp(progress,0,1) : 0;
    }
    var leftTexes = {};
    var rightTexes = {};
    var winTexes = {};
    let plainRightPaper = null;
    var ch2VideoTex = null;
    const replayCanvasTexture = edition === "portfolio" && ui.replayCanvas
      ? configureTex(THREE,new THREE.CanvasTexture(ui.replayCanvas),maxAniso,true)
      : null;
    if (replayCanvasTexture) {
      replayCanvasTexture.minFilter = THREE.LinearFilter;
      replayCanvasTexture.generateMipmaps = false;
    }
    let paintedReplayFrame = -1;
    const images = {};
    const plateLoads = new Map();
    function loadChapterPlates() {
      for (const [chapter, plates] of Object.entries(PORTFOLIO_IMAGES)) {
        const index = Number(chapter);
        if (plateLoads.has(index)) continue;
        const load = { ready: false, fallbackAt: performance.now() + 1800 };
        plateLoads.set(index, load);
        Promise.all(plates.map(([,src]) => {
          const img = new Image();
          img.src = new URL("../img/" + src, import.meta.url).href;
          return img.decode().then(() => { images[src] = img; }, () => {});
        })).then(() => { load.ready = true; });
      }
    }
    function prepareChapter(ci) {
      if (rightTexes[ci]) return;
      const ch = activeChapters[ci];
      if (!ui.onSurfaceMatrices) leftTexes[ci] = createLeftPageTexture(THREE, ch, maxAniso, edition);
      if (edition === "portfolio") {
        if (PORTFOLIO_IMAGES[ci]) {
          rightTexes[ci] = createPortfolioRightTexture(THREE, ch, maxAniso, images, plainRightPaper?.image);
        } else {
          plainRightPaper ??= createPortfolioRightTexture(THREE, ch, maxAniso, images);
          rightTexes[ci] = plainRightPaper;
        }
        if (ci === 2 && replayImg?.naturalWidth) {
          winTexes[ci] = configureTex(THREE, new THREE.Texture(replayImg), maxAniso, true);
        }
      } else {
        rightTexes[ci] = createPlatformRightPageTexture(THREE, ch, maxAniso);
        winTexes[ci] = createWindowArtTexture(THREE, ch, replayImg, maxAniso);
      }
    }
    if (replayImg || edition === "portfolio") prepareChapter(1);

    /* ---------- Physical 3D Luxury Monograph Assembly ---------- */
    var PAGE_W = PAGE_WIDTH;
    var PAGE_H = PAGE_HEIGHT;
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
      bumpMap: edition === "portfolio" ? paperTooth : null,
      bumpScale: edition === "portfolio" ? .0014 : 0,
      roughness: edition === "portfolio" ? .91 : .88,
      metalness: 0.02,
      envMapIntensity: 0.35
    });
    var endpaperMat = new THREE.MeshStandardMaterial({
      map: endpaperTex,
      bumpMap: edition === "portfolio" ? paperTooth : null,
      bumpScale: edition === "portfolio" ? 0.0008 : 0,
      roughness: 0.82,
      metalness: 0.08,
      envMapIntensity: 0.55
    });
    var frontCoverFaceMat = new THREE.MeshStandardMaterial({
      map: coverMaps.map,
      roughnessMap: coverMaps.roughnessMap || null,
      metalnessMap: coverMaps.metalnessMap || null,
      bumpMap: coverMaps.bumpMap || null,
      bumpScale: edition === "portfolio" ? 0.0045 : 0.008,
      roughness: edition === "portfolio" ? 0.72 : 1,
      metalness: edition === "portfolio" ? 0.04 : 1,
      envMapIntensity: edition === "portfolio" ? 0.4 : 1.45
    });

    /* Beveled Back Hardcover Board */
    if (edition === "portfolio") {
      [coverClothMat, goldFoilMat, pageEdgeMat, endpaperMat, frontCoverFaceMat].forEach(m => useExteriorShadow(THREE, m));
    }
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
    var spineShellGeo = new THREE.CylinderGeometry(spineRadius, spineRadius, BOARD_H - 0.02, 64, 1, false, Math.PI, Math.PI);
    spineShellGeo.rotateX(Math.PI / 2);
    var spineShell = new THREE.Mesh(spineShellGeo, coverClothMat);
    spineShell.scale.x = 0.68;
    spineShell.castShadow = true;
    spineShell.receiveShadow = true;
    spineGroup.add(spineShell);

    /* Spine core fill so no gap ever shows at top/bottom */
    var spineCore = new THREE.Mesh(
      createRoundedRectGeo(THREE, .11, BOARD_H - .036, fullSpineH - .024, .026, .009),
      coverClothMat
    );
    spineCore.position.set(0.03, 0, 0);
    spineCore.castShadow = true;
    spineCore.receiveShadow = true;
    spineGroup.add(spineCore);

    /* 4 precision raised gilded spine bands cradled by twin blind-tooled leather cord fillets */
    const spineFilletGeo = new THREE.TorusGeometry(spineRadius - 0.001, 0.0065, 12, 48, Math.PI);
    spineFilletGeo.rotateZ(Math.PI / 2);
    [-1.26, -0.44, 0.44, 1.26].forEach(function (bz) {
      var bandGeo = new THREE.TorusGeometry(spineRadius - 0.002, 0.0125, 20, 56, Math.PI);
      bandGeo.rotateZ(Math.PI / 2);
      var band = new THREE.Mesh(bandGeo, goldFoilMat);
      band.position.set(0, 0, bz);
      band.scale.x = 0.695;
      band.receiveShadow = edition === "portfolio";
      spineGroup.add(band);
      if (edition === "portfolio") {
        for (const dz of [-0.032, 0.032]) {
          const fillet = new THREE.Mesh(spineFilletGeo, coverClothMat);
          fillet.position.set(0, 0, bz + dz);
          fillet.scale.x = 0.688;
          fillet.receiveShadow = true;
          spineGroup.add(fillet);
        }
      }
    });

    /* Woven dual-tone silk headbands (堵头布) seated cleanly at top and bottom spine cavities */
    let headbandTex = null;
    if (edition === "portfolio") {
      const hbCanvas = document.createElement("canvas");
      hbCanvas.width = 64; hbCanvas.height = 32;
      const hctx = hbCanvas.getContext("2d", { willReadFrequently: true });
      for (let x = 0; x < 64; x += 8) {
        hctx.fillStyle = (x / 8) % 2 === 0 ? "#7a2c24" : "#d8b064";
        hctx.fillRect(x, 0, 8, 32);
      }
      hctx.fillStyle = "rgba(22, 12, 8, 0.24)";
      for (let y = 0; y < 32; y += 4) hctx.fillRect(0, y, 64, 1);
      headbandTex = configureTex(THREE, new THREE.CanvasTexture(hbCanvas), maxAniso, true);
      headbandTex.wrapS = headbandTex.wrapT = THREE.RepeatWrapping;
      headbandTex.repeat.set(3.5, 1);
      const headbandMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
        map: headbandTex, bumpMap: paperTooth, bumpScale: paperTooth ? 0.0012 : 0,
        roughness: 0.72, metalness: 0.14, envMapIntensity: 0.55
      }));
      const hbGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.16, 20);
      hbGeo.rotateZ(Math.PI / 2);
      for (const side of [-1, 1]) {
        const hb = new THREE.Mesh(hbGeo, headbandMat);
        hb.position.set(0.015, COVER_T + BLOCK_T * 0.42, side * (PAGE_H / 2 - 0.008));
        hb.scale.set(1.0, 1.35, 0.75);
        hb.receiveShadow = true;
        bookGroup.add(hb);
      }
    }

    /* Sculpted flat woven-silk bookmark ribbon with crisp V-notched swallowtail cut + open gutter strand */
    function createFlatRibbonGeo(curve, segs, halfW, swallowtail) {
      const cols = 4;
      const positions = [], uvs = [], indices = [];
      const pt = new THREE.Vector3(), tan = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        curve.getPoint(t, pt);
        curve.getTangent(t, tan).normalize();
        right.crossVectors(up, tan);
        if (right.lengthSq() < 1e-5) right.set(1, 0, 0);
        else right.normalize();
        const wave = Math.sin(t * Math.PI * 2.2) * 0.004 * t;
        for (let c = 0; c <= cols; c++) {
          const s = (c / cols) * 2 - 1; // -1..1 across ribbon width
          const crease = (1 - Math.abs(s)) * 0.0032;
          // Crisp V-notch swallowtail cut at the tail tip (t -> 1, center pulled back along tangent)
          const notch = swallowtail && t > 0.84
            ? -Math.max(0, 1 - Math.abs(s)) * ((t - 0.84) / 0.16) * 0.068
            : 0;
          positions.push(
            pt.x + right.x * s * halfW + tan.x * notch,
            pt.y + crease + wave + tan.y * notch,
            pt.z + right.z * s * halfW + tan.z * notch
          );
          uvs.push(c / cols, t);
        }
      }
      for (let i = 0; i < segs; i++) {
        for (let c = 0; c < cols; c++) {
          const a = i * (cols + 1) + c, b = a + 1;
          const d = (i + 1) * (cols + 1) + c, e = d + 1;
          indices.push(a, d, b, b, d, e);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(indices);
      g.computeVertexNormals();
      return g;
    }
    var ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.42, COVER_T + 0.056, PAGE_H / 2 - 0.06),
      new THREE.Vector3(0.44, COVER_T + 0.034, PAGE_H / 2 + 0.07),
      new THREE.Vector3(0.48, COVER_T * 0.54, PAGE_H / 2 + 0.16),
      new THREE.Vector3(0.56, 0.012, PAGE_H / 2 + 0.30),
      new THREE.Vector3(0.64, 0.007, PAGE_H / 2 + 0.48),
      new THREE.Vector3(0.70, 0.006, PAGE_H / 2 + 0.62)
    ]);
    var ribbonGeo = edition === "portfolio"
      ? createFlatRibbonGeo(ribbonCurve, 36, 0.036, true)
      : (() => { const g = new THREE.TubeGeometry(ribbonCurve, 20, 0.016, 8, false); g.scale(1.6, 0.25, 1.0); return g; })();
    var ribbonMat = new THREE.MeshStandardMaterial({
      color: edition === "portfolio" ? 0xc29340 : 0xb88b3a,
      roughness: edition === "portfolio" ? 0.36 : 0.42,
      metalness: edition === "portfolio" ? 0.52 : 0.58,
      envMapIntensity: 1.15,
      side: THREE.DoubleSide
    });
    if (edition === "portfolio") useExteriorShadow(THREE, ribbonMat);
    var ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.castShadow = true;
    ribbonMesh.receiveShadow = edition === "portfolio";
    bookGroup.add(ribbonMesh);
    // Open-book silk ribbon strand running cleanly down the center sewn gutter when spread is open.
    let gutterRibbon = null;
    if (edition === "portfolio") {
      const gutterCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.01, COVER_T + BLOCK_T + 0.011, -PAGE_H / 2 + 0.04),
        new THREE.Vector3(0.024, COVER_T + BLOCK_T + 0.007, -0.35),
        new THREE.Vector3(0.030, COVER_T + BLOCK_T + 0.008, 0.45),
        new THREE.Vector3(0.048, COVER_T + BLOCK_T + 0.012, PAGE_H / 2 - 0.02),
        new THREE.Vector3(0.068, COVER_T + 0.044, PAGE_H / 2 + 0.09),
        new THREE.Vector3(0.096, COVER_T * 0.56, PAGE_H / 2 + 0.18),
        new THREE.Vector3(0.126, 0.011, PAGE_H / 2 + 0.34),
        new THREE.Vector3(0.152, 0.007, PAGE_H / 2 + 0.52)
      ]);
      gutterRibbon = new THREE.Mesh(createFlatRibbonGeo(gutterCurve, 44, 0.032, true), ribbonMat);
      gutterRibbon.castShadow = true;
      gutterRibbon.receiveShadow = true;
      gutterRibbon.visible = false;
      bookGroup.add(gutterRibbon);
    }

    /* Right Page Stack (physical striated page edges + subtly arched printed top surface!) */
    var rightBlockGroup = new THREE.Group();
    bookGroup.add(rightBlockGroup);

    var rightCutEdges = new THREE.Mesh(
      createPageBlockGeo(THREE, PAGE_W, PAGE_H, BLOCK_T, "right",edition === "portfolio"),
      pageEdgeMat
    );
    rightCutEdges.position.set(PAGE_W / 2 + .02, COVER_T, 0);
    rightCutEdges.castShadow = true;
    rightCutEdges.receiveShadow = true;
    rightBlockGroup.add(rightCutEdges);

    var rightBlockTopMat = new THREE.MeshStandardMaterial({
      map: rightTexes[1] || null,
      roughness: edition === "portfolio" ? 0.76 : 0.92,
      metalness: 0.0,
      envMapIntensity: 0.24,
      bumpMap: paperTooth,
      bumpScale: paperTooth ? 0.004 : 0
    });
    const interiorGround = { value: 0 };
    const paperShadowSpread = { value: 0 };
    const stationaryInkActive = { value: 0 };
    const stationaryInkLeft = { value: null };
    const stationaryInkRight = { value: null };
    let stationaryInkTimeline = null;
    if (bindingPrint.value) {
      rightBlockTopMat.onBeforeCompile = shader => {
        shadeBindingPrint(shader, bindingPrint, rightPrint);
        if (edition !== "portfolio") return;
        shader.uniforms.interiorGround = interiorGround;
        shader.fragmentShader = "uniform float interiorGround;\n" + shader.fragmentShader.replace(
          "#include <output_fragment>",
          "outgoingLight = mix(outgoingLight, outgoingLight * vec3(.55,.46,.36) + vec3(.06,.04,.025), interiorGround);\n#include <output_fragment>"
        );
        shadeStationaryInk(shader, stationaryInkRight, 0, 1, 0, 1);
      };
    }
    const pageLattice = edition === "portfolio" ? createPageLattice(THREE) : null;
    if (pageLattice) {
      useDensePenumbra(THREE, rightBlockTopMat, { paperSpread: paperShadowSpread });
      pageLattice.shade(rightBlockTopMat, "right");
    }
    var rightPageTop = new THREE.Mesh(createArchedPageGeo(THREE, PAGE_W, PAGE_H, "right"), rightBlockTopMat);
    rightPageTop.position.set(PAGE_W / 2 + 0.02, COVER_T + BLOCK_T + 0.004, 0);
    rightPageTop.receiveShadow = true;
    rightBlockGroup.add(rightPageTop);

    /* Left Page Stack (revealed cleanly atop opened front cover) */
    var leftBlock = new THREE.Group();
    leftBlock.position.set(-PAGE_W / 2 - 0.02, COVER_T, 0);
    leftBlock.visible = false;
    bookGroup.add(leftBlock);

    var leftCutEdges = new THREE.Mesh(
      createPageBlockGeo(THREE, PAGE_W, PAGE_H, BLOCK_T, "left",edition === "portfolio"),
      pageEdgeMat
    );
    leftCutEdges.castShadow = true;
    leftCutEdges.receiveShadow = true;
    leftBlock.add(leftCutEdges);

    var leftBlockTopMat = new THREE.MeshStandardMaterial({
      map: leftTexes[1] || null,
      roughness: edition === "portfolio" ? 0.76 : 0.92,
      metalness: 0.0,
      envMapIntensity: 0.24,
      bumpMap: paperTooth,
      bumpScale: paperTooth ? 0.004 : 0
    });
    if (pageLattice) {
      leftBlockTopMat.onBeforeCompile = shader =>
        shadeStationaryInk(shader, stationaryInkLeft, .16 / PAGE_W, 1 - .21 / PAGE_W, .17 / PAGE_H, 1 - .17 / PAGE_H);
      useDensePenumbra(THREE, leftBlockTopMat, { paperSpread: paperShadowSpread });
      pageLattice.shade(leftBlockTopMat, "left");
    }
    var leftPageTop = new THREE.Mesh(createArchedPageGeo(THREE, PAGE_W, PAGE_H, "left"), leftBlockTopMat);
    leftPageTop.position.set(0, BLOCK_T + 0.004, 0);
    leftPageTop.receiveShadow = true;
    leftBlock.add(leftPageTop);

    /* Hinged Beveled Hardcover Front Cover (pivoted strictly on left spine x = 0) */
    var coverPivot = new THREE.Group();
    coverPivot.position.set(0, COVER_Y_CLOSED, 0);
    bookGroup.add(coverPivot);
    if (edition === "portfolio") {
      shadeDeskBookContact(THREE, desk, tableEdge, bookGroup, coverPivot, BOARD_W, BOARD_H, keySpot);
      useDensePenumbra(THREE, deskMat, { desk: true });
      useDensePenumbra(THREE, tableEdge.material, { desk: true });
    }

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

    let coverFlyleaf = null;
    let coverEdge = null;
    const coverGuards = [];
    const coverInk = { value: null };
    const turnInkFront = { value: null, chapter: 0 };
    const turnInkBack = { value: null, chapter: 0 };
    const stagedInkCanvases = new Map();
    const chapterInkTextures = new Map();
    const pendingInkTextures = new Set();

    function usesStationaryTurnInk(front, back) {
      return edition === "portfolio" && front === 3 && back === 4;
    }

    function shadeStationaryInk(shader, ink, left, right, bottom, top) {
      shader.uniforms.stationaryInk = ink;
      shader.uniforms.stationaryInkActive = stationaryInkActive;
      shader.uniforms.stationaryInkBounds = {
        value: new THREE.Vector4(left, 1 / (right - left), bottom, 1 / (top - bottom))
      };
      shader.vertexShader = "uniform vec4 stationaryInkBounds;\nvarying vec2 stationaryInkUv;\n" +
        shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
          stationaryInkUv = (uv - stationaryInkBounds.xz) * stationaryInkBounds.yw;`);
      shader.fragmentShader = "uniform sampler2D stationaryInk;\nuniform float stationaryInkActive;\nvarying vec2 stationaryInkUv;\n" +
        shader.fragmentShader.replace("#include <output_fragment>", `
          if (stationaryInkActive > .5) {
            vec4 ink = texture2D(stationaryInk, stationaryInkUv);
            vec2 inside = step(vec2(0.), stationaryInkUv) * step(stationaryInkUv, vec2(1.));
            outgoingLight *= mix(vec3(1.), .020 + .10 * ink.rgb, ink.a * inside.x * inside.y);
          }
          #include <output_fragment>`);
    }

    function paintMovingInkCached(chapter, side) {
      if (!ui.paintMovingInk) return null;
      const key = chapter + ":" + side;
      let canvas = stagedInkCanvases.get(key);
      if (!canvas) {
        canvas = ui.paintMovingInk(chapter, side);
        stagedInkCanvases.set(key, canvas);
      }
      return canvas;
    }

    function uploadMovingInk(ink, chapter, side) {
      if (!ui.paintMovingInk || ink.chapter === chapter) return;
      const key = chapter + ":" + side;
      let tex = chapterInkTextures.get(key);
      if (!tex) {
        const canvas = stagedInkCanvases.get(key) || ui.paintMovingInk(chapter, side);
        stagedInkCanvases.delete(key);
        tex = configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, false);
        renderer.initTexture(tex);
        chapterInkTextures.set(key, tex);
      }
      ink.value = tex;
      ink.chapter = chapter;
    }

    function prepareFirstTurnInk() {
      if (!ui.paintMovingInk) return;
      // Both directions between the first two chapters use these same faces.
      prepareChapter(2);
      uploadMovingInk(turnInkBack, 2, "left");
      uploadMovingInk(turnInkFront, 1, "right");
    }

    function attachInkArc(front, segmentsX, segmentsZ, mirroredBack = null) {
      const stride = segmentsX + 1;
      const count = stride * (segmentsZ + 1);
      const arc = new Float32Array(stride);
      const coordinates = new THREE.BufferAttribute(new Float32Array(count), 1).setUsage(THREE.DynamicDrawUsage);
      const mirrored = mirroredBack && new THREE.BufferAttribute(new Float32Array(count), 1).setUsage(THREE.DynamicDrawUsage);
      front.setAttribute("inkU", coordinates);
      if (mirroredBack) mirroredBack.setAttribute("inkU", mirrored);
      const positions = front.attributes.position;
      const center = Math.floor(segmentsZ / 2) * stride;
      const project = () => {
        let length = 0;
        for (let col = 1; col <= segmentsX; col++) {
          const i = center + col;
          length += Math.hypot(positions.getX(i) - positions.getX(i - 1), positions.getY(i) - positions.getY(i - 1));
          arc[col] = length;
        }
        for (let col = 0; col <= segmentsX; col++) {
          // Track physical arc length closely along the steep roll so narrow Songti
          // glyphs resist horizontal compression while keeping a light margin anchor.
          const printed = THREE.MathUtils.lerp(col / segmentsX, arc[col] / length, .93);
          for (let row = 0; row <= segmentsZ; row++) {
            coordinates.setX(row * stride + col, printed);
            if (mirrored) mirrored.setX(row * stride + segmentsX - col, 1 - printed);
          }
        }
        coordinates.needsUpdate = true;
        if (mirrored) mirrored.needsUpdate = true;
      };
      project();
      return project;
    }

    function shadeMovingInk(shader, ink, left, right, bottom, top, reverse = false) {
      shader.uniforms.movingInk = ink;
      shader.uniforms.movingInkBounds = {
        value: new THREE.Vector4(left, 1 / (right - left), bottom, 1 / (top - bottom))
      };
      shader.vertexShader = "attribute float inkU;\nuniform vec4 movingInkBounds;\nvarying vec2 inkUv;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", `#include <begin_vertex>
        inkUv = vec2((inkU - movingInkBounds.x) * movingInkBounds.y,
          (uv.y - movingInkBounds.z) * movingInkBounds.w);`
      );
      shader.fragmentShader = "varying vec2 inkUv;\nuniform sampler2D movingInk;\n" +
        shader.fragmentShader.replace("#include <output_fragment>", `
          // Compare the projected footprint with a square of the same area. At
          // steep oblique angles, sample a finer mip level and preserve thin
          // Songti stroke coverage along the compressed axis.
          vec2 inkAspect = vec2(1., 1060. / 820.);
          vec2 inkDx = dFdx(inkUv) * inkAspect;
          vec2 inkDy = dFdy(inkUv) * inkAspect;
          float inkArea = abs(inkDx.x * inkDy.y - inkDx.y * inkDy.x);
          float inkStretch = (dot(inkDx, inkDx) + dot(inkDy, inkDy)) / max(2. * inkArea, 1.e-10);
          float inkOblique = smoothstep(1.35, 3.4, inkStretch);
          vec4 ink = texture2D(movingInk, inkUv, -.72 * inkOblique);
          vec2 inkInside = step(vec2(0.), inkUv) * step(inkUv, vec2(1.));
          float inkCoverage = ink.a * inkInside.x * inkInside.y;
          inkCoverage += .24 * inkOblique * inkCoverage * (1. - inkCoverage);
          ${reverse ? "inkCoverage *= gl_FrontFacing ? 0. : 1.;" : ""}
          outgoingLight *= mix(vec3(1.), .045 + .17 * ink.rgb, inkCoverage);
          #include <output_fragment>`);
    }
    function shadePaperTransmission(shader, lighting, distance, transmittance) {
      // Three orders the archive lamp first because it casts a shadow on the book.
      shader.fragmentShader = shader.fragmentShader.replace("#include <lights_fragment_begin>",
        "vec3 paperTransmission = vec3(0.);\n" + lighting.replace(
          "getSpotLightInfo( spotLight, geometry, directLight );",
          `$&
          #if UNROLLED_LOOP_INDEX == 0
            float incidence = dot(geometry.normal, directLight.direction);
            float backlit = smoothstep(-.20, .64, -incidence);
            float grazing = 1. - smoothstep(.03, .72, abs(incidence));
            float scatter = (.34 * backlit + .21 * grazing) * (${transmittance});
            paperTransmission = min(directLight.color, vec3(2.5)) * vec3(1., .58, .23) * scatter;
          #endif`
        )
      );
      shader.fragmentShader = shader.fragmentShader.replace("#include <output_fragment>", `
        float foldDistance = ${distance};
        float crest = exp(-foldDistance * foldDistance / .0055);
        float shoulder = exp(-foldDistance * foldDistance / .032);
        vec3 pearlCrest = vec3(1., .90, .74) * (.29 * crest + .79 * crest * crest);
        vec3 transmitted = paperTransmission * (.60 * crest + .31 * shoulder);
        outgoingLight += diffuseColor.rgb * (pearlCrest + transmitted) * leafLight.y;
        #include <output_fragment>`);
    }

    if (edition === "portfolio") {
      // The bend is sharp across the spine and nearly linear along it.
      const segsX = 160, segsZ = 6;
      const flyleafGeo = new THREE.PlaneGeometry(BOARD_W, BOARD_H, segsX, segsZ);
      flyleafGeo.rotateX(-Math.PI / 2);
      flyleafGeo.translate(BOARD_W / 2, 0, 0);
      const projectInkArc = attachInkArc(flyleafGeo, segsX, segsZ);
      const frontPos = flyleafGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);
      const faceNormals = flyleafGeo.attributes.normal.setUsage(THREE.DynamicDrawUsage);
      const flyMat = leftBlockTopMat.clone();
      flyMat.roughness = 0.48;
      flyMat.side = THREE.DoubleSide;
      flyMat.emissive = new THREE.Color(0xd8c4a4);
      flyMat.emissiveIntensity = 0.05;
      const flyLight = { value: new THREE.Vector2(0, 0) };
      flyMat.onBeforeCompile = shader => {
        shader.uniforms.leafLight = flyLight;
        const u0 = ((BOARD_W - PAGE_W) / 2 + .16) / BOARD_W;
        const u1 = 1 - ((BOARD_W - PAGE_W) / 2 + .21) / BOARD_W;
        const v0 = ((BOARD_H - PAGE_H) / 2 + .17) / BOARD_H;
        shader.vertexShader = "varying float paperX;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\npaperX = position.x;"
        );
        shader.fragmentShader = "varying float paperX;\nuniform vec2 leafLight;\n" + shader.fragmentShader;
        // A grazing shadow ray can re-hit the curved sheet within the same depth texel.
        const lighting = THREE.ShaderChunk.lights_fragment_begin.replace(
          "spotLightShadow.shadowBias, spotLightShadow.shadowRadius",
          "spotLightShadow.shadowBias - .00036, spotLightShadow.shadowRadius"
        );
        shadePaperTransmission(shader, lighting, "paperX - leafLight.x", ".76");
        shadeMovingInk(shader, coverInk, u1, u0, v0, 1 - v0, true);
      };
      flyMat.customProgramCacheKey = () => "cover-curl";
      useDensePenumbra(THREE, flyMat, { noDirShadow: true });
      coverFlyleaf = new THREE.Mesh(flyleafGeo, flyMat);
      coverFlyleaf.castShadow = coverFlyleaf.receiveShadow = true;
      coverFlyleaf.visible = false;
      coverFlyleaf.userData.curl = { segsX, segsZ, bandCount: COVER_INK_BANDS };
      const flyStride = segsX + 1;
      const coverThickness = 0.09;
      const backGeo = flyleafGeo.clone();
      const backPos = backGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);
      backGeo.setAttribute("normal", faceNormals);
      backGeo.setAttribute("inkU", flyleafGeo.attributes.inkU);
      const backLeaf = new THREE.Mesh(backGeo, flyMat);
      backLeaf.castShadow = true;
      backLeaf.receiveShadow = true;
      const perimeter = [];
      for (let col = 0; col < segsX; col++) perimeter.push(col);
      for (let row = 0; row < segsZ; row++) perimeter.push(row * flyStride + segsX);
      for (let col = segsX; col > 0; col--) perimeter.push(segsZ * flyStride + col);
      for (let row = segsZ; row > 0; row--) perimeter.push(row * flyStride);
      const edgeRings = 8;
      const edgeStride = edgeRings + 1;
      const edgeRadius = .016;
      const edgeProfile = Array.from({ length: edgeStride }, (_, ring) => {
        const theta = Math.PI * ring / edgeRings;
        const cos = Math.cos(theta), sin = Math.sin(theta);
        return [(1 - cos) / 2, sin * edgeRadius, cos * edgeRadius, sin * coverThickness / 2];
      });
      const edgePositions = new Float32Array(perimeter.length * edgeStride * 3);
      const edgeNormals = new Float32Array(edgePositions.length);
      const edgeIndices = new Uint16Array(perimeter.length * edgeRings * 6);
      for (let point = 0; point < perimeter.length; point++) {
        const next = (point + 1) % perimeter.length;
        for (let ring = 0; ring < edgeRings; ring++) {
          const a = point * edgeStride + ring;
          const b = next * edgeStride + ring;
          edgeIndices.set([a, b + 1, b, a, a + 1, b + 1], (point * edgeRings + ring) * 6);
        }
      }
      const edgeGeo = new THREE.BufferGeometry();
      edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgePositions, 3).setUsage(THREE.DynamicDrawUsage));
      edgeGeo.setAttribute("normal", new THREE.BufferAttribute(edgeNormals, 3).setUsage(THREE.DynamicDrawUsage));
      edgeGeo.setIndex(new THREE.BufferAttribute(edgeIndices, 1));
      const bendBounds = new THREE.Sphere(new THREE.Vector3(BOARD_W / 2, -.25, 0),
        Math.hypot(BOARD_W / 2 + .12, .55, BOARD_H / 2 + .04));
      for (const geometry of [flyleafGeo, backGeo, edgeGeo]) geometry.boundingSphere = bendBounds;
      coverEdge = new THREE.Mesh(edgeGeo, useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
        color: 0xe6d2b6, roughness: 0.74, metalness: 0.02,
        emissive: 0xa88862, emissiveIntensity: 0.04, side: THREE.DoubleSide
      })));
      coverEdge.castShadow = true;
      coverEdge.receiveShadow = true;
      coverFlyleaf.add(backLeaf, coverEdge);
      const edgeFront = new THREE.Vector3(), edgeBack = new THREE.Vector3(), edgePoint = new THREE.Vector3();
      const edgeNormal = new THREE.Vector3();
      const nrm = new THREE.Vector3(), tan = new THREE.Vector3(), out = new THREE.Vector3();
      const pb = new THREE.Vector3(), pc = new THREE.Vector3();
      coverFlyleaf.userData.bend = travel => {
        const t = THREE.MathUtils.clamp(travel, 0, 1);
        const amount = Math.sin(t * Math.PI) * 0.62;
        const crestU = THREE.MathUtils.lerp(0.9, 0.12, t);
        flyLight.value.set(BOARD_W * crestU, amount * 3.1);
        const sigma = 0.132;
        for (let col = 0; col <= segsX; col++) {
          const u = col / segsX;
          const d = (u - crestU) / sigma;
          const curl = amount * Math.exp(-d * d);
          const lean = Math.tanh(d);
          const x = BOARD_W * u - .16 * curl * lean;
          const dx = BOARD_W - .16 * curl / sigma * (1 - lean * lean - 2 * d * lean);
          const dyDz = -.02 * curl / BOARD_H;
          for (let row = 0; row <= segsZ; row++) {
            const index = row * flyStride + col;
            const z = frontPos.getZ(index);
            const twist = 1 + .02 * z / BOARD_H;
            const y = -curl * twist;
            const dyDu = 2 * d * curl * twist / sigma;
            // Differentiate the bend directly so both offset faces have the same tangent.
            nrm.set(-dyDu, dx, -dx * dyDz).normalize();
            frontPos.setXY(index, x, y);
            faceNormals.setXYZ(index, nrm.x, nrm.y, nrm.z);
            backPos.setXYZ(index, x + nrm.x * coverThickness, y + nrm.y * coverThickness, z + nrm.z * coverThickness);
          }
        }
        frontPos.needsUpdate = true;
        backPos.needsUpdate = true;
        faceNormals.needsUpdate = true;
        projectInkArc();
        for (let point = 0; point < perimeter.length; point++) {
          const index = perimeter[point];
          const prev = perimeter[(point + perimeter.length - 1) % perimeter.length];
          const next = perimeter[(point + 1) % perimeter.length];
          edgeFront.fromBufferAttribute(frontPos,index);
          edgeBack.fromBufferAttribute(backPos,index);
          pb.fromBufferAttribute(frontPos,prev).sub(edgeFront).normalize();
          pc.fromBufferAttribute(frontPos,next).sub(edgeFront).normalize();
          tan.subVectors(pc,pb);
          nrm.fromBufferAttribute(faceNormals,index).negate();
          out.crossVectors(tan,nrm).normalize();
          for (let ring = 0; ring < edgeStride; ring++) {
            const [across, bulge, faceWeight, rimWeight] = edgeProfile[ring];
            const offset = (point * edgeStride + ring) * 3;
            edgePoint.lerpVectors(edgeFront,edgeBack,across).addScaledVector(out,bulge);
            edgePoint.toArray(edgePositions,offset);
            // The ellipse meets the face tangentially at both endpoints.
            edgeNormal.copy(nrm).multiplyScalar(faceWeight).addScaledVector(out,rimWeight).normalize();
            edgeNormal.toArray(edgeNormals,offset);
          }
        }
        edgeGeo.attributes.position.needsUpdate = true;
        edgeGeo.attributes.normal.needsUpdate = true;
      };
      coverPivot.add(coverFlyleaf);
    }

    function setCoverFlyleaf(angle) {
      if (!coverFlyleaf) return;
      const hinge = THREE.MathUtils.smoothstep(angle,.48,.995);
      coverFlyleaf.position.y = -THREE.MathUtils.lerp(COVER_T * .55 + .08, BLOCK_T + COVER_T * .5 + .012, hinge);
      coverFlyleaf.visible = angle > .002 && angle < .997;
      if (coverFlyleaf.visible) coverFlyleaf.userData.bend(angle);
      leftBlock.visible = angle >= .997;
      leftBlock.scale.y = 1;
    }

    /* Rounded brass lips follow the front board's outside corners. */
    const guardOutline = new THREE.Shape();
    guardOutline.moveTo(-.235, 0);
    guardOutline.lineTo(-.075, 0);
    guardOutline.quadraticCurveTo(0, 0, 0, .075);
    guardOutline.lineTo(0, .235);
    guardOutline.lineTo(-.023, .235);
    guardOutline.lineTo(-.023, .081);
    guardOutline.quadraticCurveTo(-.023, .023, -.081, .023);
    guardOutline.lineTo(-.235, .023);
    guardOutline.closePath();
    const guardDepth = COVER_T - .01;
    const guardGeometry = new THREE.ExtrudeGeometry(guardOutline, {
      depth:guardDepth, bevelEnabled:true, bevelThickness:.0095,
      bevelSize:.0075, bevelSegments:4, curveSegments:16
    });
    guardGeometry.rotateX(-Math.PI / 2);
    guardGeometry.translate(0, -guardDepth / 2, 0);
    const guardPinGeo = edition === "portfolio" ? new THREE.CylinderGeometry(0.010, 0.013, 0.007, 20) : null;
    for (const side of [-1, 1]) {
      const guard = new THREE.Mesh(guardGeometry, goldFoilMat);
      guard.position.set(BOARD_W - .006, 0, side * (BOARD_H / 2 - .006));
      guard.scale.z = side;
      guard.receiveShadow = edition === "portfolio";
      if (guardPinGeo) {
        // guardOutline rotates -PI/2 around X, so local shape +Y maps to -Z along the side arm.
        for (const [px, pz] of [[-0.165, -0.011], [-0.011, -0.165]]) {
          const pin = new THREE.Mesh(guardPinGeo, goldFoilMat);
          pin.position.set(px, guardDepth * 0.5 + 0.0085, pz);
          pin.receiveShadow = true;
          guard.add(pin);
        }
      }
      coverGuards.push(guard);
      coverPivot.add(guard);
    }
    /* Bookbinder French-joint spine hinge groove fillet along the front cover board */
    if (edition === "portfolio") {
      const hingeGroove = new THREE.Mesh(
        createRoundedRectGeo(THREE, 0.014, BOARD_H - 0.09, 0.006, 0.005, 0.002),
        coverClothMat
      );
      hingeGroove.position.set(0.096, COVER_T / 2 + 0.001, 0);
      hingeGroove.receiveShadow = true;
      coverPivot.add(hingeGroove);
    }

    var coverHitTargets = [frontCoverBoard, frontCoverFace];

    /* ---------- Curved Content-Carrying Turning Leaf ---------- */
    const leafSegsX = edition === "portfolio" ? 96 : 64;
    const leafSegsZ = edition === "portfolio" ? 56 : 18;
    const leafHalfThickness = edition === "portfolio" ? .028 : .005;
    var leafFrontGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, leafSegsX, leafSegsZ);
    leafFrontGeo.rotateX(-Math.PI / 2);
    leafFrontGeo.translate(PAGE_W / 2, leafHalfThickness, 0);

    var leafBackGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, leafSegsX, leafSegsZ);
    leafBackGeo.rotateX(-Math.PI / 2);
    leafBackGeo.rotateZ(Math.PI);
    leafBackGeo.translate(PAGE_W / 2, -leafHalfThickness, 0);
    const projectLeafInkArc = edition === "portfolio" && attachInkArc(leafFrontGeo, leafSegsX, leafSegsZ, leafBackGeo);

    var frontBase = new Float32Array(leafFrontGeo.attributes.position.array);
    var backBase = new Float32Array(leafBackGeo.attributes.position.array);

    var leafFrontMat = new THREE.MeshStandardMaterial({
      map: rightTexes[1] || null, roughness: edition === "portfolio" ? 0.68 : 0.90, metalness: 0.0, envMapIntensity: 0.28,
      bumpMap: paperTooth, bumpScale: paperTooth ? 0.0035 : 0
    });
    var leafBackMat = new THREE.MeshStandardMaterial({
      map: edition === "portfolio" && ui.onSurfaceMatrices ? leftPaperSheetTex : leftTexes[1] || null,
      roughness: edition === "portfolio" ? 0.68 : 0.90, metalness: 0.0, envMapIntensity: 0.28,
      bumpMap: paperTooth, bumpScale: paperTooth ? 0.0035 : 0
    });
    const leafLight = { value: new THREE.Vector2(0, 0) };
    const frontRidge = new THREE.BufferAttribute(new Float32Array(leafFrontGeo.attributes.position.count),1);
    const backRidge = new THREE.BufferAttribute(new Float32Array(leafBackGeo.attributes.position.count),1);
    leafFrontGeo.setAttribute("ridgeDistance",frontRidge);
    leafBackGeo.setAttribute("ridgeDistance",backRidge);
    const ridgePositions = new Float32Array(leafSegsZ+1);
    if (edition === "portfolio") {
      const zeroPrint = { value: 0 };
      for (const material of [leafFrontMat, leafBackMat]) {
        const isFront = material === leafFrontMat;
        material.onBeforeCompile = shader => {
          shadeBindingPrint(shader, bindingPrint, isFront ? leafRightPrint : zeroPrint);
          shader.uniforms.leafLight = leafLight;
          shader.vertexShader = "attribute float ridgeDistance;\nvarying vec2 paperRidge;\nvarying float leafGutter;\n" + shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\npaperRidge = vec2(ridgeDistance, position.z / " + PAGE_H.toFixed(3) + ");\nleafGutter = clamp(position.x / " + PAGE_W.toFixed(3) + ", 0., 1.);"
          );
          shader.fragmentShader = "varying vec2 paperRidge;\nvarying float leafGutter;\nuniform vec2 leafLight;\n" + shader.fragmentShader.replace(
            "#include <output_fragment>",
            "float gutterAO = mix(.66, 1., smoothstep(0., .11, leafGutter));\n" +
            "outgoingLight *= gutterAO;\n" +
            "#include <output_fragment>"
          );
          shadePaperTransmission(shader, THREE.ShaderChunk.lights_fragment_begin, "paperRidge.x", "1.");
          if (isFront) {
            shadeMovingInk(shader, turnInkFront, 0, 1, 0, 1);
          } else {
            shadeMovingInk(shader, turnInkBack, .16 / PAGE_W, 1 - .21 / PAGE_W, .17 / PAGE_H, 1 - .17 / PAGE_H);
          }
        };
        material.customProgramCacheKey = () => "leaf-wash-binding-print";
        useExteriorShadow(THREE, material);
      }
    }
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
    const stride = leafSegsX + 1;
    const edgeLoop = [];
    for (let col = 0; col <= leafSegsX; col++) edgeLoop.push(col);
    for (let row = 1; row <= leafSegsZ; row++) edgeLoop.push(row * stride + leafSegsX);
    for (let col = leafSegsX - 1; col >= 0; col--) edgeLoop.push(leafSegsZ * stride + col);
    for (let row = leafSegsZ - 1; row >= 1; row--) edgeLoop.push(row * stride);
    const edgeCount = edgeLoop.length;
    const leafEdge = new THREE.BufferGeometry();
    const edgePositions = new Float32Array(edgeCount * 9);
    const edgeNormals = new Float32Array(edgeCount * 9);
    const edgeIndices = [];
    for (let i = 0; i < edgeCount; i++) {
      const j = (i + 1) % edgeCount;
      const a = i * 3;
      const b = j * 3;
      edgeIndices.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }
    leafEdge.setAttribute("position", new THREE.BufferAttribute(edgePositions, 3).setUsage(THREE.DynamicDrawUsage));
    leafEdge.setAttribute("normal", new THREE.BufferAttribute(edgeNormals, 3).setUsage(THREE.DynamicDrawUsage));
    leafEdge.setIndex(edgeIndices);
    const edgeMeshMat = new THREE.MeshStandardMaterial({
      color: edition === "portfolio" ? 0xf6e6cc : 0xdac29e,
      roughness: edition === "portfolio" ? 0.4 : 0.67,
      metalness: edition === "portfolio" ? 0.07 : 0,
      side: THREE.DoubleSide
    });
    if (edition === "portfolio") useExteriorShadow(THREE, edgeMeshMat);
    const edgeMesh = new THREE.Mesh(leafEdge, edgeMeshMat);
    edgeMesh.castShadow = edgeMesh.receiveShadow = edition === "portfolio";
    edgeMesh.frustumCulled = false;
    turnPivot.add(edgeMesh);
    const mirrorLeafVertex = i => Math.floor(i / stride) * stride + leafSegsX - i % stride;
    const edgeOut = new THREE.Vector3();
    function updateLeafEdge(fp, bp) {
      for (let i = 0; i < edgeCount; i++) {
        const frontIndex = edgeLoop[i];
        const backIndex = mirrorLeafVertex(frontIndex);
        const fx = fp.getX(frontIndex), fy = fp.getY(frontIndex), fz = fp.getZ(frontIndex);
        const bx = bp.getX(backIndex), by = bp.getY(backIndex), bz = bp.getZ(backIndex);
        edgeOut.set(fx - PAGE_W / 2, 0, fz);
        if (edgeOut.lengthSq() < 1e-8) edgeOut.set(1, 0, 0);
        edgeOut.normalize().multiplyScalar(edition === "portfolio" ? 0.012 : 0.004);
        const o = i * 9;
        edgePositions[o] = fx;
        edgePositions[o + 1] = fy;
        edgePositions[o + 2] = fz;
        edgePositions[o + 3] = (fx + bx) * 0.5 + edgeOut.x;
        edgePositions[o + 4] = (fy + by) * 0.5 + (edition === "portfolio" ? 0.006 : 0);
        edgePositions[o + 5] = (fz + bz) * 0.5 + edgeOut.z;
        edgePositions[o + 6] = bx;
        edgePositions[o + 7] = by;
        edgePositions[o + 8] = bz;
      }
      leafEdge.attributes.position.needsUpdate = true;
      leafEdge.computeVertexNormals();
    }
    // Populate leafEdge positions and normals before warmup so edgeMesh prelinks with vertex normals
    // instead of compiling FLAT_SHADED during warmup and recompiling on the first page-turn frame.
    leafFrontGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);
    leafBackGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);
    frontRidge.setUsage(THREE.DynamicDrawUsage);
    backRidge.setUsage(THREE.DynamicDrawUsage);
    updateLeafEdge(leafFrontGeo.attributes.position, leafBackGeo.attributes.position);
    turnPivot.visible = false;
    bookGroup.add(turnPivot);

    const leafFrontNorm = leafFrontGeo.attributes.normal.setUsage(THREE.DynamicDrawUsage);
    const leafBackNorm = leafBackGeo.attributes.normal.setUsage(THREE.DynamicDrawUsage);
    const leafNrm = new THREE.Vector3();
    function applyLeafBend(bendAmount, travel = 0) {
      const fp = leafFrontGeo.attributes.position;
      const bp = leafBackGeo.attributes.position;
      const crownDirection = edition === "portfolio" ? Math.cos(turnPivot.rotation.z) : 0;
      const clampedTravel = THREE.MathUtils.clamp(travel, 0, 1);
      const baseCrestU = THREE.MathUtils.lerp(0.9, 0.12, clampedTravel);
      const sigma = 0.152;
      // Diagonal corner-lead curl: lower outer corner (+z) initiates and leads the cardstock wave
      // with exact analytical normals across both u and z so grazing lamp light walks silkily.
      const diagSkew = edition === "portfolio" ? 0.085 * Math.sin(clampedTravel * Math.PI) : 0;
      for (let col = 0; col <= leafSegsX; col++) {
        const u = col / leafSegsX;
        const crown = pageCrown(u) * crownDirection;
        const uClamped = Math.max(0.004, u);
        const dCrownDu = edition === "portfolio"
          ? crownDirection * .044 * Math.cos(Math.pow(uClamped, .78) * Math.PI) * Math.PI * .78 * Math.pow(uClamped, -.22)
          : 0;
        if (edition === "portfolio") {
          for (let row = 0; row <= leafSegsZ; row++) {
            const front = row * stride + col;
            const back = row * stride + leafSegsX - col;
            const z = frontBase[front * 3 + 2];
            const zNorm = z / PAGE_H; // -0.5 (top) .. +0.5 (bottom corner lead)
            const crestU = Math.max(0.08, Math.min(0.95, baseCrestU - diagSkew * zNorm));
            const d = (u - crestU) / sigma;
            const bell = Math.exp(-d * d);
            const lean = Math.tanh(d);
            const twistScale = 1 + 0.095 * zNorm;
            const curl = bendAmount * bell * twistScale;
            const x = PAGE_W * u - bendAmount * 0.22 * bell * lean * (1 + 0.05 * zNorm);
            const dx = PAGE_W - bendAmount * 0.22 * bell / sigma * (1 - lean * lean - 2 * d * lean) * (1 + 0.05 * zNorm);
            const dCurlDu = -2 * d * curl / sigma;
            // Exact partial derivative dy/dz combining corner-lead diagonal shift + twist taper.
            const dyDz = (2 * d * curl * (diagSkew / (sigma * PAGE_H))) + (bendAmount * bell * 0.095 / PAGE_H);
            const y = curl + crown;
            fp.setXY(front, x, frontBase[front * 3 + 1] + y);
            bp.setXY(back, x, backBase[back * 3 + 1] + y);
            const dyDu = dCurlDu + dCrownDu;
            leafNrm.set(-dyDu, dx, -dx * dyDz).normalize();
            leafFrontNorm.setXYZ(front, leafNrm.x, leafNrm.y, leafNrm.z);
            leafBackNorm.setXYZ(back, -leafNrm.x, -leafNrm.y, -leafNrm.z);
            const distance = x - PAGE_W * crestU;
            frontRidge.setX(front, distance);
            backRidge.setX(back, distance);
          }
        } else {
          const x = PAGE_W * u - Math.abs(bendAmount) * u * u * .14;
          const curl = (Math.sin(u * Math.PI) + Math.sin(u * Math.PI * 2) * .14) * bendAmount;
          const y = curl + crown;
          for (let row = 0; row <= leafSegsZ; row++) {
            const front = row * stride + col;
            const back = row * stride + leafSegsX - col;
            fp.setXY(front, x, frontBase[front * 3 + 1] + y);
            bp.setXY(back, x, backBase[back * 3 + 1] + y);
          }
        }
      }
      fp.needsUpdate = bp.needsUpdate = true;
      if (edition === "portfolio") {
        frontRidge.needsUpdate = backRidge.needsUpdate = true;
        leafFrontNorm.needsUpdate = leafBackNorm.needsUpdate = true;
        projectLeafInkArc();
      } else {
        leafFrontGeo.computeVertexNormals();
        leafBackGeo.computeVertexNormals();
      }
      updateLeafEdge(fp,bp);
    }
    applyLeafBend(0);

    /* High-res 1024x256 moving contact shadow across gutter during turn */
    var shadowTex = createTurnShadowTexture(THREE);
    var turnShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, PAGE_H * 0.99),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0, depthWrite: false })
    );
    turnShadowMesh.rotation.x = -Math.PI / 2;
    turnShadowMesh.position.set(0, COVER_T + BLOCK_T + 0.038, 0);
    turnShadowMesh.visible = edition === "platform";
    bookGroup.add(turnShadowMesh);

    /* ---------- Layered cut-paper window on the right page ---------- */
    var artMat = new THREE.MeshBasicMaterial({map:replayCanvasTexture || winTexes[1] || null,toneMapped:false,fog:false});
    const evidenceGlaze = {value:1};
    if (edition === "portfolio") {
      artMat.onBeforeCompile = shader => {
        shader.uniforms.evidenceGlaze = evidenceGlaze;
        shader.vertexShader = "varying vec2 evidencePosition;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>","#include <begin_vertex>\nevidencePosition=uv;"
        );
        shader.fragmentShader = "varying vec2 evidencePosition;\nuniform float evidenceGlaze;\n" + shader.fragmentShader.replace(
          "#include <output_fragment>",
          "vec2 wash=evidencePosition-vec2(.22,.78);\n"+
          "float falloff=exp(-9.*dot(wash,wash))*evidenceGlaze;\n"+
          "outgoingLight=outgoingLight*(1.+.19*falloff)+vec3(.075,.040,.015)*falloff;\n"+
          "#include <output_fragment>"
        );
      };
    }
    var papercraft = buildPapercraftSculpture(THREE, artMat, edition === "portfolio", paperTooth);
    var popupPivot = papercraft.pivot;
    const evidenceStage = edition === "portfolio" ? buildEvidenceStage(THREE, maxAniso, scene) : null;
    if (evidenceStage) {
      evidenceStage.group.position.set(0, WINDOW_CENTER, WINDOW_PREVIEW_DEPTH - 0.04);
      popupPivot.add(evidenceStage.group);
      evidenceStage.clipExterior(rightBlockTopMat);
    }
    if (edition === "platform") papercraft.popupArt.scale.y = 1/REPLAY_ASPECT;
    popupPivot.position.set(PAGE_W / 2 + .02, COVER_T + BLOCK_T + .045, WINDOW_BASE_Z);
    popupPivot.visible = false;
    popupPivot.rotation.x = -Math.PI / 2;
    bookGroup.add(popupPivot);

    /* The portfolio signature assembles in front of the first aperture. */
    var craftsmanSig = edition === "portfolio" ? buildCraftsmanParticles(THREE, gsap) : null;
    if (craftsmanSig) {
      popupPivot.add(craftsmanSig.group);
    }
    const lockDust = edition === "portfolio"
      ? makePaperDust(THREE,papercraft.pinCenters,[.14,.22,.35],renderer.getPixelRatio())
      : null;
    if (lockDust) popupPivot.add(lockDust.cloud);
    const turnDust = edition === "portfolio"
      ? makePaperDust(THREE,Array.from({length:330},(_,i) => [
        .33 + 2.3*((113*i)%331)/330,
        .37 + .14*((67*i)%331)/330,
        -1.24 + 2.48*((101*i)%331)/330
      ]),[-.5,.62,.22],renderer.getPixelRatio())
      : null;
    if (turnDust) bookGroup.add(turnDust.cloud);

    var useHtmlSurfaces = Boolean(ui.onSurfaceMatrices);
    var staticLeftChapter = 1;
    var staticRightChapter = 1;
    var turnFrontChapter = 1;
    var turnBackChapter = 1;
    var currentTurnBend = 0;
    let turnWash = 0, turnLanding = 0, turnDirection = 1;
    let windowLift = 0;

    function syncHollowPortal(chIdx) {
      const showRoom = Boolean(evidenceStage) && chIdx === 2;
      papercraft.popupArt.visible = papercraft.back.visible = (edition === "platform" || chIdx === 2) && !showRoom;
      evidenceStage?.setVisible(showRoom && papercraft.gate.visible);
    }
    function chapterHasWindow(index) {
      return edition === "platform" || index === 1 || index === 2;
    }
    function chapterCanEnter(index) {
      return edition === "platform" || index === 2;
    }
    function sampleLockDust(progress) {
      const rise = THREE.MathUtils.smoothstep(progress,.46,.95);
      const fall = 1 - THREE.MathUtils.smoothstep(progress,1.02,1.42);
      const drift = THREE.MathUtils.smoothstep(progress,.46,1.42);
      lockDust?.sample(.13 + drift*.79,rise*fall);
    }
    function setPaperRise(ratio, index, dustProgress = 0) {
      const value = Math.max(0, Math.min(1,ratio));
      windowLift = value;
      const show = value > .001 && chapterHasWindow(index);
      if (show) ensurePopupReady();
      popupPivot.visible = show;
      const shown = Math.min(1, value);
      popupPivot.rotation.x = FOLDED_ANGLE + shown * (WINDOW_TILT - FOLDED_ANGLE);
      papercraft.setFold(value);
      evidenceStage?.setVisible(index === 2 && papercraft.gate.visible);
      sampleLockDust(dustProgress);
      renderer.shadowMap.needsUpdate = true;
    }

    function appendChapterReveal(timeline, index, {settleDust = false, onPrint, onRise} = {}) {
      const rest = { value:0 };
      timeline.to(rest, {
        value:1, duration:1, ease:"none",
        onUpdate: settleDust
          ? () => {
            turnLanding = 1 - THREE.MathUtils.smoothstep(rest.value,0,.46);
            turnDust?.sample(.63+rest.value*.37,.83*(1-rest.value)**2);
          }
          : undefined
      });
      if (!chapterHasWindow(index)) return;
      const print = { value:0 };
      const rise = { value:0 };
      if (onPrint) timeline.call(onPrint);
      timeline.to(print, {
        value:1, duration:.48, ease:"sine.inOut",
        onUpdate:() => setRightPrint(print.value,index)
      });
      if (onRise) timeline.call(onRise);
      timeline.to(rise, {
        value:1, duration:.82, ease:"none",
        onUpdate:() => {
          const t = rise.value;
          const main = THREE.MathUtils.smoothstep(t,0,.61);
          const tail = THREE.MathUtils.smoothstep(t,.61,1);
          const rebound = Math.sin(2*Math.PI*tail) * (1-tail) * .105;
          setPaperRise(main+rebound,index,t*1.42);
        }
      });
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
      if (edition === "portfolio") {
        ui.setReplayPlaying?.(chIdx === 2);
        return;
      }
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
      if (edition === "portfolio" || ev.button !== 0 || ui.isTransitioning || ui.inDeepScene || entranceRig.active) return;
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
        hoveringWindow = chapterCanEnter(ui.currentChapter) && popupPivot.visible &&
          raycaster.intersectObjects(papercraft.hitTargets,false).length > 0;
        ui.onWindowHover?.(hoveringWindow);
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
      ui.onWindowHover?.(false);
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
        if (chapterCanEnter(ui.currentChapter) && popupPivot.visible &&
            raycaster.intersectObjects(papercraft.hitTargets,false).length > 0) {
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
      staticRightChapter = chIdx;
      leftBlockTopMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[chIdx];
      leftBlockTopMat.needsUpdate = true;
      currentLeftIsBlank = useHtmlSurfaces;
      rightBlockTopMat.map = rightTexes[chIdx];
      rightBlockTopMat.needsUpdate = true;
      syncHollowPortal(chIdx);
      if (replayCanvasTexture) {
        setReplayCrop(0);
      } else if (chIdx === 2 && ui.replayVideo && ui.replayVideo.readyState >= 2 && ensureChapter2VideoTexture()) {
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
        return 0.52 * Math.pow(a, 2.04);
      }
      var b = (x - 0.46) / 0.54;
      return 0.52 + 0.48 * (1 - Math.pow(1 - b, 2.6));
    }

    function openCoverToChapter(targetIdx, onDone, instant) {
      ensureCoverTurnReady();
      ui.isTransitioning = true;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      if (craftsmanSig) craftsmanSig.hide();
      syncUI();
      setSpreadChapterTextures(targetIdx);
      setRightPrint(0,targetIdx);
      syncChapter2Media(targetIdx);
      leftBlock.visible = false;
      leftBlock.scale.y = edition === "portfolio" ? 1 : .05;
      setCoverFlyleaf(0);
      setPaperRise(0,targetIdx);

      var openSpineScale = COVER_T / fullSpineH;
      var state = { t: 0 };
      const finish = () => {
        ui.isTransitioning = false;
        if (craftsmanSig && targetIdx === 1) craftsmanSig.play(Boolean(instant));
        onDone?.();
        syncUI();
      };
      const timeline = gsap.timeline({onComplete:finish});
      activeTween = timeline;
      timeline.to(state, {
        t: 1,
        duration: instant ? 0 : edition === "portfolio" ? .76 : 1.12,
        ease: "none",
        onUpdate: function () {
          var t = state.t;
          var covT = edition === "portfolio" ? t : Math.min(1,t/.72);
          var covEase = weightedCoverCurve(covT);
          coverPivot.rotation.z = covEase * Math.PI;
          coverPivot.position.y = COVER_Y_CLOSED + (COVER_Y_OPEN - COVER_Y_CLOSED) * covEase;

          var spScale = 1 + (openSpineScale - 1) * covEase;
          spineGroup.scale.y = spScale;
          spineGroup.position.y = (fullSpineH * spScale) / 2;

          var posEase = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          bookGroup.position.x = -PAGE_W / 2 * (1 - (edition === "portfolio" ? covEase : posEase));
          setPlatformBookAO(posEase);

          camState.px = camClosedPos.x + (camDefaultPos.x - camClosedPos.x) * posEase;
          camState.py = camClosedPos.y + (camDefaultPos.y - camClosedPos.y) * posEase;
          camState.pz = camClosedPos.z + (camDefaultPos.z - camClosedPos.z) * posEase;
          camState.tx = camClosedTarget.x + (camDefaultTarget.x - camClosedTarget.x) * posEase;
          camState.ty = camClosedTarget.y + (camDefaultTarget.y - camClosedTarget.y) * posEase;
          camState.tz = camClosedTarget.z + (camDefaultTarget.z - camClosedTarget.z) * posEase;
          camState.fov = THREE.MathUtils.lerp(closedFov, openFov, posEase);

          turnShadowMesh.position.x = (0.5 - covT) * 2.2;
          turnShadowMesh.material.opacity = Math.sin(covT * Math.PI) * 0.48;

          if (edition === "portfolio") {
            setCoverFlyleaf(covEase);
          } else if (covEase >= 0.72) {
            leftBlock.visible = true;
            var lbProg = Math.min(1, (t - 0.50) / 0.30);
            var lbEase = 1 - Math.pow(1 - Math.max(0, lbProg), 3);
            leftBlock.scale.y = 0.08 + 0.92 * lbEase;
          } else {
            leftBlock.visible = false;
          }

          if (edition === "platform" && t > 0.62) {
            var rise = Math.min(1, (t - 0.62) / 0.38);
            /* Heavy cardstock lock rebound (gentle back.out overshoot) */
            var c1 = 1.65, c3 = c1 + 1;
            var pop = 1 + c3 * Math.pow(rise - 1, 3) + c1 * Math.pow(rise - 1, 2);
            setPaperRise(pop,targetIdx);
          }
        },
        onComplete: function () {
          coverPivot.rotation.z = Math.PI;
          coverPivot.position.y = COVER_Y_OPEN;
          spineGroup.scale.y = openSpineScale;
          spineGroup.position.y = COVER_T / 2;
          bookGroup.position.x = 0;
          setPlatformBookAO(1);
          turnShadowMesh.material.opacity = 0;
          leftBlock.visible = true;
          leftBlock.scale.y = 1;
          if (instant || edition === "platform") {
            setRightPrint(1,targetIdx);
            setPaperRise(1,targetIdx);
          }
        }
      });
      if (!instant && edition === "portfolio") {
        timeline.call(() => ui.onChapterRevealPhase?.("blank-page"));
        appendChapterReveal(timeline,targetIdx,{
          onPrint:() => ui.onChapterRevealPhase?.("printed"),
          onRise:() => ui.onChapterRevealPhase?.("pop-up")
        });
      }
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
          setPaperRise(1-fold,ui.currentChapter);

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

          bookGroup.position.x = -PAGE_W / 2 * (edition === "portfolio" ? covEase : t);
          setPlatformBookAO(1 - t);

          camState.px = camDefaultPos.x + (camClosedPos.x - camDefaultPos.x) * t;
          camState.py = camDefaultPos.y + (camClosedPos.y - camDefaultPos.y) * t;
          camState.pz = camDefaultPos.z + (camClosedPos.z - camDefaultPos.z) * t;
          camState.tx = camDefaultTarget.x + (camClosedTarget.x - camDefaultTarget.x) * t;
          camState.ty = camDefaultTarget.y + (camClosedTarget.y - camDefaultTarget.y) * t;
          camState.tz = camDefaultTarget.z + (camClosedTarget.z - camDefaultTarget.z) * t;
          camState.fov = THREE.MathUtils.lerp(openFov, closedFov, t);

          turnShadowMesh.position.x = (t - 0.5) * 2.2;
          turnShadowMesh.material.opacity = Math.sin(t * Math.PI) * 0.44;
        },
        onComplete: function () {
          coverPivot.rotation.z = 0;
          coverPivot.position.y = COVER_Y_CLOSED;
          spineGroup.scale.y = 1;
          spineGroup.position.y = fullSpineH / 2;
          bookGroup.position.x = -PAGE_W / 2;
          setPlatformBookAO(0);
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
      if (edition === "portfolio") {
        warmReadingTurn();
        // Chapter 02 shows the room through the risen paper before it can be entered.
        if (toIdx === 2) warmReadingRoom();
      }
      prepareChapter(fromIdx);
      prepareChapter(toIdx);
      ui.isTransitioning = true;
      suppressNextClick = false;
      targetOrbitYaw = targetOrbitPitch = 0;
      craftsmanSig?.hide();
      ui.onWindowHover?.(false);
      syncChapter2Media(toIdx);
      syncUI();

      const forward = toIdx > fromIdx;
      turnBackChapter = forward || edition === "platform" ? toIdx : fromIdx;
      turnFrontChapter = forward ? fromIdx : toIdx;
      uploadMovingInk(turnInkBack, turnBackChapter, "left");
      uploadMovingInk(turnInkFront, turnFrontChapter, "right");
      leafFrontMat.map = rightTexes[turnFrontChapter];
      leafBackMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[turnBackChapter];
      leafFrontMat.needsUpdate = leafBackMat.needsUpdate = true;
      turnPivot.rotation.z = forward ? 0 : Math.PI;
      const fold = {value:1};
      const leaf = {value:0};
      const finish = () => {
        ui.isTransitioning = false;
        if (craftsmanSig && toIdx === 1) craftsmanSig.play(false);
        onDone?.();
        syncUI();
      };

      const timeline = gsap.timeline({onComplete:finish});
      activeTween = timeline;
      stationaryInkTimeline = usesStationaryTurnInk(turnFrontChapter, turnBackChapter) ? timeline : null;
      if (chapterHasWindow(fromIdx)) {
        timeline.to(fold,{
          value:0,duration:edition === "portfolio" ? .48 : .18,ease:"sine.inOut",
          onUpdate:() => setPaperRise(fold.value,fromIdx)
        });
      }
      function poseLeaf(weight,lift) {
        turnPivot.rotation.z = (forward ? weight : 1-weight)*Math.PI;
        if (edition === "portfolio") {
          turnPivot.position.x = .02*Math.cos(turnPivot.rotation.z);
          turnPivot.position.y = COVER_T+BLOCK_T+.006-leafHalfThickness+.034*lift;
        } else {
          turnPivot.position.y = COVER_T+BLOCK_T+.035+.034*lift;
        }
        currentTurnBend = edition === "portfolio" ? lift * .62 : lift * .29;
        applyLeafBend(currentTurnBend, weight);
      }
      timeline.call(() => {
        if (turnDust) turnDust.cloud.scale.x = forward ? 1 : -1;
        setPaperRise(0,toIdx);
        setLeafRightPrint(forward ? 1 : 0,turnFrontChapter);
        if (!forward || edition === "platform") {
          staticLeftChapter = toIdx;
          leftBlockTopMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[toIdx];
          leftBlockTopMat.needsUpdate = true;
        }
        if (forward || edition === "platform") {
          staticRightChapter = toIdx;
          rightBlockTopMat.map = rightTexes[toIdx];
          rightBlockTopMat.needsUpdate = true;
          setRightPrint(0,toIdx);
        }
        poseLeaf(0,0);
        turnPivot.visible = true;
      });
      timeline.to(leaf,{
        value:1,duration:.82,ease:"none",
        onUpdate:() => {
          const angle = leaf.value;
          const eased = angle * angle * angle * (10 + angle * (-15 + 6 * angle));
          // The leaf accelerates after peeling away, then spends longer settling through air.
          const weight = edition === "portfolio"
            ? eased + 3.6 * (angle * (1 - angle)) ** 3
            : angle * angle * (3 - 2 * angle);
          const lift = Math.sin(weight*Math.PI);
          poseLeaf(weight,lift);
          turnWash = lift*lift;
          turnDirection = forward ? 1 : -1;
          leafLight.value.set(0, turnWash * (edition === "portfolio" ? 1.65 : 2.05));
          turnDust?.sample(.15+angle*.48,.83*THREE.MathUtils.smoothstep(angle,.10,.65));
          turnShadowMesh.position.x = turnDirection*(.5-weight)*2.4;
          turnShadowMesh.material.opacity = lift*.56;
        },
        onComplete:() => {
          turnPivot.visible = false;
          currentTurnBend = turnWash = 0;
          turnLanding = edition === "portfolio" ? 1 : 0;
          leafLight.value.y = 0;
          applyLeafBend(0);
          turnShadowMesh.material.opacity = 0;
          setSpreadChapterTextures(toIdx);
          setRightPrint(0,toIdx);
        }
      });
      if (edition === "portfolio") {
        appendChapterReveal(timeline,toIdx,{settleDust:true});
      } else if (chapterHasWindow(toIdx)) {
        const rise = {value:0};
        timeline.to(rise,{
          value:1,duration:.83,delay:1.03,ease:"none",
          onUpdate:() => setPaperRise(rise.value,toIdx)
        });
      }
    }

    // Dust lives inside the aperture in world space. Perspective carries the
    // reader between the flecks; a shared timeline reverses the same passage.
    const grainCount = edition === "portfolio" ? 4600 : 2100;
    const grains = new Float32Array(grainCount*3);
    const hues = new Float32Array(grainCount*3);
    const dustPalette = [0xeac787,0xf1e1bd,0xc79c63,0xa0aca5].map(c => new THREE.Color(c).convertSRGBToLinear());
    let seed = 729;
    function randomGrain() {
      seed = (1664525*seed+1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i=0;i<grainCount;i++) {
      let x=randomGrain()-.5, y=randomGrain()-.5;
      if (edition === "portfolio" && i%5<3) {
        const rail = randomGrain() < .5 ? -.5 : .5;
        const inset = .22 * randomGrain()**2;
        if (i%2) x = rail * (1-inset);
        else y = rail * (1-inset);
      }
      grains[i*3] = x * WINDOW_WIDTH*.98;
      grains[i*3+1] = WINDOW_CENTER + y * WINDOW_WIDTH*.98;
      const depth = randomGrain();
      grains[i*3+2] = .075 - (edition === "portfolio" ? depth**2.2 : depth)*1.48;
      dustPalette[i%19===0 ? 3 : i%3].toArray(hues,i*3);
    }
    const volume = new THREE.BufferGeometry();
    volume.setAttribute("position",new THREE.BufferAttribute(grains,3));
    volume.setAttribute("color",new THREE.BufferAttribute(hues,3));
    const dustInk = new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,vertexColors:true,blending:THREE.AdditiveBlending,
      uniforms:{time:{value:0},density:{value:0},bloom:{value:0},ratio:{value:renderer.getPixelRatio()},
        spread:{value:edition === "portfolio" ? new THREE.Vector2(.32,.208) : new THREE.Vector2(.18,.105)},
        scatter:{value:0},apertureBurst:{value:0},windowCenter:{value:WINDOW_CENTER},windowRadius:{value:WINDOW_WIDTH*.5}},
      vertexShader:`
        varying vec3 ink;
        varying float flake;
        uniform float time,ratio,bloom,scatter,apertureBurst,windowCenter,windowRadius;
        uniform vec2 spread;
        void main(){
          vec3 p=position;
          flake = fract(sin(dot(p,vec3(28.37,47.11,13.21)))*43758.54);
          vec2 fromCenter = p.xy - vec2(0.,windowCenter);
          vec2 dir = fromCenter / max(.08, length(fromCenter));
          float blossom = apertureBurst;
          float ring = mix(.04, .55 + .72 * flake, blossom);
          p.xy = mix(p.xy, dir * ring, blossom);
          p.z = mix(p.z, -.04 - .18 * flake, blossom);
          p.x += (.035+spread.x*bloom)*sin(time*.72+p.z*4.+p.y*6.);
          p.y += (.021+spread.y*bloom)*cos(time*.62+p.x*7.+p.z*3.);
          p.xy += dir * scatter * (.55 + .95 * flake);
          p.z -= .12 * bloom * flake;
          vec4 eye=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*eye;
          gl_PointSize=clamp((2.0+15.0*blossom*flake+3.6*bloom*flake)/max(.23,-eye.z),1.1,18.0)*ratio;
          ink=color;
        }`,
      fragmentShader:`
        varying vec3 ink;
        varying float flake;
        uniform float density,bloom;
        void main(){
          vec2 q = gl_PointCoord-.5;
          float r = length(vec2(q.x + q.y*(flake-.5),q.y*(1.05+flake)));
          float opacity = density*(.7+1.05*flake)*(1.-smoothstep(.08,.48,r));
          gl_FragColor=vec4(ink,opacity);
          #include <encodings_fragment>
        }`
    });
    const passage = new THREE.Points(volume,dustInk);
    passage.renderOrder=5;
    passage.frustumCulled = false;
    popupPivot.add(passage);
    passage.visible=false;
    // The same media surface stays on the optical axis through the full passage.
    const backingTone = new THREE.Color(0x0d100e).convertSRGBToLinear();
    const backingUniforms = {
      eye:{value:new THREE.Vector3()}, depth:{value:0},
      halfOpening:{value:(WINDOW_WIDTH+.025)*.5}, tone:{value:backingTone}
    };
    const backingMaterial = edition === "portfolio" ? new THREE.ShaderMaterial({
      uniforms:backingUniforms,
      toneMapped:false,
      vertexShader:`
        varying vec2 backingPoint;
        void main() {
          backingPoint = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        }`,
      fragmentShader:`
        uniform vec3 eye,tone;
        uniform float depth,halfOpening;
        varying vec2 backingPoint;
        void main() {
          // Outside the window, restrict the backing to rays through the aperture.
          if (eye.z > 0.) {
            vec2 crossing = mix(eye.xy,backingPoint,eye.z/(eye.z-depth));
            if (max(abs(crossing.x),abs(crossing.y)) > halfOpening) discard;
          }
          gl_FragColor = vec4(tone,1.);
          #include <encodings_fragment>
        }`
    }) : new THREE.MeshBasicMaterial({color:backingTone,toneMapped:false,fog:false});
    const inside = new THREE.Mesh(
      new THREE.PlaneGeometry(16,16),
      backingMaterial
    );
    const previewDepth = edition === "portfolio" ? WINDOW_PREVIEW_DEPTH : -.151;
    inside.position.set(0,WINDOW_CENTER,previewDepth-.03);
    inside.visible = false;
    popupPivot.add(inside);
    const cameraUp = new THREE.Vector3(0,1,0);
    const portalUp = new THREE.Vector3();
    const portalRight = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const apertureCenter = new THREE.Vector3();
    const enterPosition = new THREE.Vector3();
    const enterTarget = new THREE.Vector3();
    const passageTarget = new THREE.Vector3();
    let passageAlign = 0;
    let passageProgress = 0;
    let journey = null;
    let readingPose = null;

    function setReplayCrop(progress) {
      const ratio = THREE.MathUtils.lerp(1,REPLAY_ASPECT,progress);
      if (!replayCanvasTexture) return REPLAY_ASPECT;
      papercraft.popupArt.scale.y = 1/ratio;
      replayCanvasTexture.repeat.x = ratio/REPLAY_ASPECT;
      replayCanvasTexture.offset.x = (1-replayCanvasTexture.repeat.x)*.5;
      return ratio;
    }

    function renderPassage(percent, initial) {
      const t = THREE.MathUtils.smoothstep(percent,0,1);
      const archive = edition === "portfolio";
      const align = THREE.MathUtils.smoothstep(t,0,archive ? .48 : .61);
      // Settle onto the opening before the rim fills the view. Interpolating
      // inverse distance keeps the paper edges from accelerating near the lens.
      const advance = THREE.MathUtils.smoothstep(t,.29,1);
      const depth = archive
        ? 1 / THREE.MathUtils.lerp(1 / 2.15, 1 / .84, advance)
        : THREE.MathUtils.lerp(2.95,-.43,t);
      passageAlign = align;
      passageProgress = t;
      enterTarget.copy(apertureCenter).addScaledVector(normal,depth);
      // Approach from the left, letting the near and far jambs leave at different times.
      if (archive) enterTarget.addScaledVector(portalRight, -.18 * Math.sin(Math.PI * t));
      enterPosition.set(initial.px,initial.py,initial.pz).lerp(enterTarget,align);
      enterTarget.set(initial.tx,initial.ty,initial.tz).lerp(passageTarget,align);
      camState.px = enterPosition.x;
      camState.py = enterPosition.y;
      camState.pz = enterPosition.z;
      camState.tx = enterTarget.x;
      camState.ty = enterTarget.y;
      camState.tz = enterTarget.z;

      const travel = THREE.MathUtils.smoothstep(t,.23,.89);
      const z = edition === "portfolio" ? previewDepth : THREE.MathUtils.lerp(previewDepth,-.88,travel);
      const ratio = setReplayCrop(edition === "portfolio" ? 0 : travel);
      evidenceGlaze.value = 1-THREE.MathUtils.smoothstep(t,.23,.85);
      papercraft.gate.position.z = z;
      inside.position.z = z - .03;
      backingUniforms.depth.value = inside.position.z;
      const widthPerDepth = 2 * Math.tan(THREE.MathUtils.degToRad(camState.fov * .5)) * Math.min(camera.aspect,ratio);
      const fit = Math.min(1,widthPerDepth * (depth-z) / (WINDOW_WIDTH + .025 + .006 * widthPerDepth));
      papercraft.gate.scale.setScalar(edition === "portfolio" ? 1 : THREE.MathUtils.lerp(1,fit,THREE.MathUtils.smoothstep(t,.22,.48)));
      papercraft.back.visible = edition === "portfolio" ? false : t < .87;
      inside.visible = edition === "portfolio" ? false : t > .48;
      const bloom = THREE.MathUtils.smoothstep(t,.12,.4) * (1-THREE.MathUtils.smoothstep(t,.62,.96));
      dustInk.uniforms.bloom.value = bloom;
      dustInk.uniforms.density.value = bloom * (edition === "portfolio" ? 1.85 : .94);
      if (edition === "portfolio") {
        dustInk.uniforms.scatter.value = THREE.MathUtils.smoothstep(t,.38,.82);
        dustInk.uniforms.apertureBurst.value = THREE.MathUtils.smoothstep(t,.08,.32) * (1-THREE.MathUtils.smoothstep(t,.48,.78));
      }
    }

    function pushCameraIntoWindow(onEntered) {
      if (edition === "portfolio") warmReadingRoom();
      ui.isTransitioning = true;
      ui.onWindowHover?.(false);
      syncUI();
      popupPivot.updateWorldMatrix(true,false);
      apertureCenter.set(0,WINDOW_CENTER,0);
      popupPivot.localToWorld(apertureCenter);
      const rotation = popupPivot.getWorldQuaternion(new THREE.Quaternion());
      normal.set(0,0,1).applyQuaternion(rotation);
      portalUp.set(0,1,0).applyQuaternion(rotation);
      portalRight.set(1,0,0).applyQuaternion(rotation);
      passageTarget.copy(apertureCenter).addScaledVector(normal,-2.8);
      readingPose = { ...camState, orbitYaw, orbitPitch, targetOrbitYaw, targetOrbitPitch };
      const initial = { ...camState, px:camera.position.x, py:camera.position.y, pz:camera.position.z };
      orbitYaw = orbitPitch = targetOrbitYaw = targetOrbitPitch = 0;
      hoverParallaxX = hoverParallaxY = 0;
      const move = {fraction:0};
      passage.visible = true;
      journey = gsap.timeline({
        onComplete() {
          ui.isTransitioning = false;
          onEntered?.();
        }
      });
      activeTween = journey;
      journey.to(move,{fraction:1,duration:.98,ease:"none",onUpdate:() => renderPassage(move.fraction,initial)});
    }

    function pullCameraOutOfWindow(onExited) {
      if (!journey) {
        onExited?.();
        return;
      }
      ui.isTransitioning = true;
      syncUI();
      journey.eventCallback("onReverseComplete",() => {
        const {orbitYaw:yaw, orbitPitch:pitch, targetOrbitYaw:yawTarget, targetOrbitPitch:pitchTarget, ...pose} = readingPose;
        Object.assign(camState,pose);
        orbitYaw = yaw;
        orbitPitch = pitch;
        targetOrbitYaw = yawTarget;
        targetOrbitPitch = pitchTarget;
        resetPassage();
        ui.isTransitioning = false;
        onExited?.();
        syncUI();
      });
      journey.reverse();
    }

    function resetPassage() {
      journey?.kill();
      journey = null;
      readingPose = null;
      passage.visible = inside.visible = false;
      passageAlign = 0;
      passageProgress = 0;
      papercraft.gate.position.z = previewDepth;
      evidenceGlaze.value = 1;
      papercraft.gate.scale.setScalar(1);
      setReplayCrop(0);
      dustInk.uniforms.density.value = 0;
      dustInk.uniforms.bloom.value = 0;
      dustInk.uniforms.scatter.value = 0;
      dustInk.uniforms.apertureBurst.value = 0;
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
        fov: closedFov
      };
    }

    function getOpenPose() {
      return {
        px: camDefaultPos.x, py: camDefaultPos.y, pz: camDefaultPos.z,
        tx: camDefaultTarget.x, ty: camDefaultTarget.y, tz: camDefaultTarget.z,
        fov: openFov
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
      resetPassage();
      ui.isTransitioning = false;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      orbitYaw = 0;
      orbitPitch = 0;
      if (craftsmanSig) craftsmanSig.hide();
      syncChapter2Media(0);
      prepareChapter(1);
      setSpreadChapterTextures(1);
      setRightPrint(0,1);
      coverPivot.rotation.z = 0;
      coverPivot.position.y = COVER_Y_CLOSED;
      spineGroup.scale.y = 1;
      spineGroup.position.y = fullSpineH / 2;
      bookGroup.position.set(-PAGE_W / 2, 0.016, 0);
      bookGroup.rotation.y = 0;
      setPlatformBookAO(0);
      setCoverFlyleaf(0);
      leftBlock.visible = false;
      leftBlock.scale.y = edition === "portfolio" ? 1 : .05;
      turnPivot.visible = false;
      turnWash = turnLanding = 0;
      turnShadowMesh.material.opacity = 0;
      setPaperRise(0,1);
      turnDust?.sample(0,0);
      keySpot.intensity = keyFill.intensity = hemi.intensity = rimLight.intensity = sliceLight.intensity = 0;
      renderer.toneMappingExposure = .02;
      lamp.update(0, 0, palette, 1, 0, 1);
      renderer.shadowMap.needsUpdate = true;
    }

    /* Beat 2 weighted physical cover flip driven by intro timeline (0 -> 1) */
    function setIntroCoverProgress(rawU) {
      ensureCoverTurnReady();
      var u = Math.max(0, Math.min(1, rawU));
      var covEase = weightedCoverCurve(u);
      var openSpineScale = COVER_T / fullSpineH;
      coverPivot.rotation.z = covEase * Math.PI;
      coverPivot.position.y = COVER_Y_CLOSED + (COVER_Y_OPEN - COVER_Y_CLOSED) * covEase;
      var spScale = 1 + (openSpineScale - 1) * covEase;
      spineGroup.scale.y = spScale;
      spineGroup.position.y = (fullSpineH * spScale) / 2;
      bookGroup.position.x = -PAGE_W / 2 * (1 - covEase);
      turnShadowMesh.position.x = (0.5 - u) * 2.2;
      turnShadowMesh.material.opacity = Math.sin(u * Math.PI) * 0.50;
      setCoverFlyleaf(covEase);
      renderer.shadowMap.needsUpdate = true;
    }

    function snapToRest() {
      if (liveHoldActive) exitLiveHold(true);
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
      ensureCoverTurnReady();
      ensurePopupReady();
      var ci = targetChapter || 1;
      if (activeTween) { activeTween.kill(); activeTween = null; }
      resetPassage();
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
      setRightPrint(1,ci);
      syncChapter2Media(ci);
      var openSpineScale = COVER_T / fullSpineH;
      coverPivot.rotation.z = Math.PI;
      coverPivot.position.y = COVER_Y_OPEN;
      setCoverFlyleaf(1);
      spineGroup.scale.y = openSpineScale;
      spineGroup.position.y = COVER_T / 2;
      bookGroup.position.set(0, 0.016, 0);
      bookGroup.rotation.y = 0;
      setPlatformBookAO(1);
      leftBlock.visible = true;
      leftBlock.scale.y = 1;
      turnPivot.visible = false;
      turnWash = turnLanding = 0;
      turnShadowMesh.material.opacity = 0;
      turnDust?.sample(0,0);
      lockDust?.sample(0,0);
      setPaperRise(1,ci);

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
      } else {
        craftsmanSig?.hide();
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

    function projectQuadSurface(mesh, localCorners, localNormalVec, cw, ch, minArea = 40, prepared = false) {
      if (!prepared) {
        vpMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        normalMat3.getNormalMatrix(mesh.matrixWorld);
      }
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
      worldNormal.copy(localNormalVec).applyMatrix3(normalMat3).normalize();
      camDir.subVectors(camera.position, worldCenter).normalize();
      var facingDot = worldNormal.dot(camDir);
      if (facingDot <= 0.07) return null;

      /* Screen-space front-facing area check */
      var cross = (screenPts[1][0] - screenPts[0][0]) * (screenPts[2][1] - screenPts[0][1]) -
                  (screenPts[1][1] - screenPts[0][1]) * (screenPts[2][0] - screenPts[0][0]);
      if (cross <= minArea) return null;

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
    const flyleafCorners = leftLocalCorners.map(point => new THREE.Vector3(-point.x,-point.y,point.z));
    const flyleafNormal = new THREE.Vector3(0,-1,0);
    const coverMaskCorners = [[0,-BOARD_H*.5],[BOARD_W,-BOARD_H*.5],[BOARD_W,BOARD_H*.5],[0,BOARD_H*.5]];
    const frameOutline = windowStock().outline;
    const windowOutline = [
      [-WINDOW_WIDTH/2,WINDOW_CENTER-WINDOW_WIDTH/2],
      [WINDOW_WIDTH/2,WINDOW_CENTER-WINDOW_WIDTH/2],
      [WINDOW_WIDTH/2,WINDOW_CENTER+WINDOW_WIDTH/2],
      [-WINDOW_WIDTH/2,WINDOW_CENTER+WINDOW_WIDTH/2]
    ];
    function projectFrameMask(width,height, solid) {
      const frame = papercraft.frontFrame;
      vpMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(frame.matrixWorld);
      // The paper and the room together occlude the projected ink behind the frame.
      const contours = solid ? [frameOutline] : [frameOutline,windowOutline];
      return contours.map(points => {
        const screen = [];
        for (const [x,y] of points) {
          projV.set(x,y,.020,1).applyMatrix4(vpMatrix);
          if (projV.w <= .18) return "";
          const px = (.5+projV.x/(2*projV.w))*width;
          const py = (.5-projV.y/(2*projV.w))*height;
          screen.push(px.toFixed(1)+","+py.toFixed(1));
        }
        return "M"+screen.join("L")+"Z";
      }).join("");
    }
    function projectCoverMask(width,height) {
      vpMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(coverPivot.matrixWorld);
      const points = [];
      for (const [x,z] of coverMaskCorners) {
        projV.set(x,0,z,1).applyMatrix4(vpMatrix);
        if (projV.w < .18) return null;
        const px = (.5+projV.x/(2*projV.w))*width;
        const py = (.5-projV.y/(2*projV.w))*height;
        points.push(px.toFixed(1)+","+py.toFixed(1));
      }
      return points.join(" ");
    }
    const rightLocalCorners = [
      new THREE.Vector3(-PAGE_W/2,.026,-PAGE_H/2),
      new THREE.Vector3(PAGE_W/2,.026,-PAGE_H/2),
      new THREE.Vector3(-PAGE_W/2,.026,PAGE_H/2),
      new THREE.Vector3(PAGE_W/2,.026,PAGE_H/2)
    ];

    var turnLocalCorners = [
      new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()
    ];
    var turnLocalNormal = new THREE.Vector3(0, -1, 0);
    const leafVertex = new THREE.Vector3();

    function projectTurnInk(geometry, chapter, left, width, height) {
      vpMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      normalMat3.getNormalMatrix(turnPivot.matrixWorld);
      const vertices = geometry.attributes.position;
      const bands = [];
      const bottom = leafSegsZ * (leafSegsX + 1);
      const bandCount = leafSegsX / 4;
      const u0 = left ? (lpX0 + PAGE_W/2)/PAGE_W : 0;
      const u1 = left ? (lpX1 + PAGE_W/2)/PAGE_W : 1;
      const v0 = left ? (lpZ0 + PAGE_H/2)/PAGE_H : 0;
      const v1 = left ? (lpZ1 + PAGE_H/2)/PAGE_H : 1;
      function edgeAt(u, row, corner) {
        const column = THREE.MathUtils.lerp(u0,u1,u)*leafSegsX;
        const first = Math.min(leafSegsX-1,Math.floor(column));
        corner.fromBufferAttribute(vertices,row+first);
        leafVertex.fromBufferAttribute(vertices,row+first+1);
        corner.lerp(leafVertex,column-first);
      }
      for (let band = 0; band < bandCount; band++) {
        edgeAt(band/bandCount,0,turnLocalCorners[0]);
        edgeAt((band+1)/bandCount,0,turnLocalCorners[1]);
        edgeAt(band/bandCount,bottom,turnLocalCorners[2]);
        edgeAt((band+1)/bandCount,bottom,turnLocalCorners[3]);
        for (let edge = 0; edge < 2; edge++) {
          const top = turnLocalCorners[edge], end = turnLocalCorners[edge+2];
          end.lerp(top,1-v1);
          top.lerp(end,v0/v1);
        }
        turnLocalNormal.subVectors(turnLocalCorners[2],turnLocalCorners[0])
          .cross(worldNormal.subVectors(turnLocalCorners[1],turnLocalCorners[0])).normalize();
        bands.push(projectQuadSurface(turnPivot,turnLocalCorners,turnLocalNormal,width,height,40,true));
      }
      return {chapter,bands};
    }

    function projectCoverCurl(width, height) {
      const curl = coverFlyleaf?.userData.curl;
      if (!curl) return null;
      vpMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      normalMat3.getNormalMatrix(coverFlyleaf.matrixWorld);
      const { segsX, segsZ, bandCount } = curl;
      const vertices = coverFlyleaf.geometry.attributes.position;
      const bands = [];
      const bottom = segsZ * (segsX + 1);
      const insetX = (BOARD_W - PAGE_W) / 2;
      const insetZ = (BOARD_H - PAGE_H) / 2;
      const u0 = (insetX + 0.16) / BOARD_W;
      const u1 = 1 - (insetX + 0.21) / BOARD_W;
      const v0 = (insetZ + 0.17) / BOARD_H;
      const v1 = 1 - (insetZ + 0.17) / BOARD_H;
      function edgeAt(u, row, corner) {
        const column = THREE.MathUtils.lerp(u1, u0, u) * segsX;
        const first = Math.min(segsX - 1, Math.floor(column));
        corner.fromBufferAttribute(vertices, row + first);
        leafVertex.fromBufferAttribute(vertices, row + first + 1);
        corner.lerp(leafVertex, column - first);
      }
      for (let band = 0; band < bandCount; band++) {
        edgeAt(band / bandCount, 0, turnLocalCorners[0]);
        edgeAt((band + 1) / bandCount, 0, turnLocalCorners[1]);
        edgeAt(band / bandCount, bottom, turnLocalCorners[2]);
        edgeAt((band + 1) / bandCount, bottom, turnLocalCorners[3]);
        for (let edge = 0; edge < 2; edge++) {
          const top = turnLocalCorners[edge], end = turnLocalCorners[edge + 2];
          end.lerp(top, 1 - v1);
          top.lerp(end, v0 / v1);
        }
        turnLocalNormal.subVectors(turnLocalCorners[2], turnLocalCorners[0])
          .cross(worldNormal.subVectors(turnLocalCorners[1], turnLocalCorners[0])).normalize();
        bands.push(projectQuadSurface(coverFlyleaf, turnLocalCorners, turnLocalNormal, width, height, 6, true));
      }
      return { chapter: staticLeftChapter, bands };
    }

    const foilInverse = new THREE.Matrix4();
    const foilLight = new THREE.Vector3();
    const foilHalf = new THREE.Vector3();

    function emitSurfaceMatrices() {
      if (!ui.onSurfaceMatrices) return;
      const cw = w, ch = h;
      bookGroup.updateMatrixWorld(true);
      const leafVisible = !ui.inDeepScene && turnPivot.visible;
      const depthInkTransition = ui.isTransitioning && stationaryInkTimeline &&
        stationaryInkTimeline === activeTween;
      if (depthInkTransition) {
        stationaryInkLeft.value = chapterInkTextures.get(staticLeftChapter + ":left") ?? null;
        stationaryInkRight.value = chapterInkTextures.get(staticRightChapter + ":right") ?? null;
      }
      const depthInk = Boolean(depthInkTransition && stationaryInkLeft.value && stationaryInkRight.value);
      stationaryInkActive.value = depthInk ? 1 : 0;

      /* Sync cover typography visibility cleanly with actual scene lighting so pitch black stays pitch black! */
      var litAlpha = Math.max(0, Math.min(1, (keySpot.intensity * 0.65 + sliceLight.intensity * 0.35 + renderer.toneMappingExposure * 0.18 - 0.16) / 0.85));

      var coverSurf = null;
      if (!ui.inDeepScene && litAlpha > 0.02) {
        coverSurf = projectQuadSurface(frontCoverFace, coverLocalCorners, coverLocalNormal, cw, ch);
        if (coverSurf) {
          coverSurf.opacity *= litAlpha;
          if (edition === "portfolio") {
            foilInverse.copy(frontCoverFace.matrixWorld).invert();
            foilLight.copy(keySpot.position).applyMatrix4(foilInverse).normalize();
            foilHalf.copy(camera.position).applyMatrix4(foilInverse).normalize().add(foilLight).normalize();
            const across = foilHalf.x / Math.max(.15, foilHalf.z);
            const along = foilHalf.y / Math.max(.15, foilHalf.z);
            coverSurf.foil = {
              center: THREE.MathUtils.clamp(.53 + foilHalf.x * .9 + foilHalf.y * .16, .07, .93),
              intensity: litAlpha * Math.exp(-(.42 * across * across + .15 * along * along))
            };
          }
        }
      }

      var leftSurf = null;
      if (!depthInk && !ui.inDeepScene && leftBlock.visible) {
        leftSurf = projectQuadSurface(leftPageTop,leftLocalCorners,leftLocalNormal,cw,ch);
        if (leftSurf) {
          leftSurf.chapter = staticLeftChapter;
          if (edition === "platform") leftSurf.opacity *= Math.min(1,(leftBlock.scale.y-.38)/.45);
        }
      }
      const coverMoving = Boolean(coverFlyleaf?.visible && !ui.inDeepScene);
      const insideInk = coverMoving && !coverInk.value
        ? (coverFlyleaf.userData.curl
          ? projectCoverCurl(cw, ch)
          : projectQuadSurface(coverFlyleaf,flyleafCorners,flyleafNormal,cw,ch))
        : null;
      if (insideInk && !insideInk.bands) insideInk.opacity = 1;
      const rightSurf = !depthInk && !ui.inDeepScene && (leftBlock.visible || coverMoving)
        ? projectQuadSurface(rightPageTop,rightLocalCorners,leftLocalNormal,cw,ch)
        : null;
      if (rightSurf) rightSurf.chapter = staticRightChapter;
      ui.onSurfaceMatrices({
        cover: coverSurf,
        coverInner: insideInk ? (insideInk.bands ? insideInk : {chapter:staticLeftChapter,bands:[insideInk]}) : null,
        leftPage: leftSurf,
        rightPage: rightSurf,
        depthInk,
        turnBack: leafVisible && !turnInkBack.value ? projectTurnInk(leafBackGeo,turnBackChapter,true,cw,ch) : null,
        turnFront: leafVisible && !turnInkFront.value ? projectTurnInk(leafFrontGeo,turnFrontChapter,false,cw,ch) : null,
        leafSilhouette: leafVisible && !depthInk ? projectLeafSilhouette(cw,ch) : coverMoving ? projectCoverMask(cw,ch) : null,
        windowSilhouette: (leftSurf || rightSurf) && popupPivot.visible && windowLift > .21
          ? projectFrameMask(cw,ch,evidenceStage?.group.visible)
          : "",
        width: cw,
        height: ch
      });
    }

    function projectLeafSilhouette(width,height) {
      const vertices = leafFrontGeo.attributes.position;
      const bottom = leafSegsZ * (leafSegsX + 1);
      vpMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(turnPivot.matrixWorld);
      const points = [];
      for (const row of [0,bottom]) {
        for (let step = 0; step <= leafSegsX; step += 2) {
          const index = row ? row + leafSegsX - step : step;
          projV.set(vertices.getX(index),vertices.getY(index),vertices.getZ(index),1).applyMatrix4(vpMatrix);
          if (projV.w <= .18) return null;
          const x = (.5 + projV.x / (2 * projV.w)) * width;
          const y = (.5 - projV.y / (2 * projV.w)) * height;
          points.push(x.toFixed(1) + "," + y.toFixed(1));
        }
      }
      return points.join(" ");
    }

    /* ---------- Render Loop ---------- */
    var rafId = 0;
    var disposed = false;
    var startT = performance.now();
    var previousFrame = performance.now();
    var hoverParallaxX = 0;
    var hoverParallaxY = 0;
    var orbitOffsetVec = new THREE.Vector3();
    const archiveAxis = defaultSpotTarget.clone().sub(defaultSpotPos).normalize();
    let archiveSlide = 0;
    let lastCasterPose;
    let lastRoomFocus = -1;
    let lastLampSlide = -1;
    let patternWasVisible = false;
    let keyWasVisible = false;

    function updateArchiveShadows() {
      const coverLift = coverFlyleaf?.visible ? Math.sin(coverPivot.rotation.z) : 0;
      paperShadowSpread.value = 2.35 * Math.max(coverLift, currentTurnBend / .62);
      const roomVisible = evidenceStage.group.visible;
      const casterPose = [bookGroup.position.x,bookGroup.position.y,bookGroup.rotation.y,
        coverPivot.rotation.z,Number(leftBlock.visible),leftBlock.scale.y,Number(turnPivot.visible),
        turnPivot.rotation.z,turnPivot.position.x,turnPivot.position.y,currentTurnBend,
        Number(popupPivot.visible),popupPivot.rotation.x,windowLift,
        Number(roomVisible)];
      // Camera travel and the airborne dust cannot change the depth maps.
      const moved = !lastCasterPose || casterPose.some((value,i) => Math.abs(value - lastCasterPose[i]) > .0007);
      if (moved) lastCasterPose = casterPose;
      const patternVisible = patternLight.intensity > 0;
      const keyVisible = !journey || passageProgress < .86;
      const roomMoved = Math.abs(evidenceStage.focus - lastRoomFocus) > .0007;
      const lampMoved = Math.abs(archiveSlide - lastLampSlide) * .05 > .0015;
      const needKey = keyVisible && (moved || lampMoved || !keyWasVisible || !keySpot.shadow.map);
      const needPattern = patternVisible && (moved || !patternWasVisible || !patternLight.shadow.map);
      const needRoom = roomVisible && (moved || roomMoved || !evidenceStage.shadow.map);
      patternWasVisible = patternVisible;
      keyWasVisible = keyVisible;
      if (needKey) lastLampSlide = archiveSlide;
      if (needRoom) lastRoomFocus = evidenceStage.focus;
      if (needKey) keySpot.shadow.needsUpdate = true;
      if (needPattern) patternLight.shadow.needsUpdate = true;
      if (needRoom) evidenceStage.shadow.needsUpdate = true;
      renderer.shadowMap.needsUpdate = needKey || needPattern || needRoom;
    }

    function updateArchiveLighting(_elapsed, dt) {
      const opening = coverPivot.rotation.z / Math.PI;
      const coverWash = Math.max(0, Math.sin(opening * Math.PI));
      const paperWash = Math.sin(Math.min(1, windowLift) * Math.PI);
      const passageWash = THREE.MathUtils.smoothstep(passageProgress, 0, .4) * (1 - THREE.MathUtils.smoothstep(passageProgress, .55, .9));
      const motion = Math.max(coverWash, turnWash, paperWash * .45, passageWash);
      const intro = entranceRig.active ? Math.max(0, entranceRig.beamBoost) : 0;
      const slideTarget = Math.min(1, motion * .8 + intro * .35);
      archiveSlide += (slideTarget - archiveSlide) * (1 - Math.exp(-dt * 2.8));
      keySpot.position.copy(defaultSpotPos).addScaledVector(archiveAxis, archiveSlide * .05);
      keySpot.target.position.copy(defaultSpotTarget);
      sliceLight.position.copy(defaultSpotPos).addScaledVector(archiveAxis, .42);
      const washTarget = turnWash * .22;
      sliceLight.intensity += (washTarget - sliceLight.intensity) * (1 - Math.exp(-dt * 5));
      return .015 + archiveSlide * .03;
    }

    function tick(now) {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (stageShell.hidden || document.hidden) return;

      var dt = resetClock ? 0 : Math.min(0.15, Math.max(0, (now - previousFrame) / 1000));
      var blend = 1 - Math.exp(-dt * (entranceRig.active ? 18 : 5.8));
      previousFrame = now;
      resetClock = false;

      dustInk.uniforms.time.value = now * .001;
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

      var swayX = edition === "portfolio" ? 0 : Math.sin(elapsed * 0.48) * .07 * idleWeight;
      var swayY = edition === "portfolio" ? 0 : Math.cos(elapsed * 0.36) * .035 * idleWeight;

      /* Apply smooth orbital rotation around camState target */
      orbitOffsetVec.set(camState.px - camState.tx, camState.py - camState.ty, camState.pz - camState.tz);
      if (Math.abs(orbitYaw) > 0.0004 || Math.abs(orbitPitch) > 0.0004) {
        var rXZ = Math.hypot(orbitOffsetVec.x, orbitOffsetVec.z);
        var baseAng = Math.atan2(orbitOffsetVec.x, orbitOffsetVec.z) + orbitYaw;
        orbitOffsetVec.x = Math.sin(baseAng) * rXZ;
        orbitOffsetVec.z = Math.cos(baseAng) * rXZ;
        orbitOffsetVec.y = Math.max(1.2, orbitOffsetVec.y + orbitPitch * 4.2);
      }

      const coverArc = edition === "portfolio" ? Math.sin(coverPivot.rotation.z) : 0;
      camera.position.set(
        camState.tx + orbitOffsetVec.x + swayX + hoverParallaxX - .75 * coverArc,
        camState.ty + orbitOffsetVec.y + swayY + hoverParallaxY,
        camState.tz + orbitOffsetVec.z + .86 * coverArc
      );
      const fov = framedFieldOfView(camState.fov, camera.aspect, passageAlign);
      if (Math.abs(camera.fov - fov) > 0.02) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.up.copy(cameraUp).lerp(portalUp, passageAlign);
      camera.lookAt(camState.tx - .23 * coverArc, camState.ty + .30 * coverArc, camState.tz);
      camera.updateMatrixWorld();

      if (inside.visible && edition === "portfolio") {
        const eye = backingUniforms.eye.value;
        popupPivot.worldToLocal(eye.copy(camera.position));
        eye.y -= WINDOW_CENTER;
      }

      if (!entranceRig.active && !ui.isTransitioning && !ui.inDeepScene && ui.currentChapter > 0 && popupPivot.visible) {
        var desiredRot = WINDOW_TILT + (edition === "platform" ? pullTiltExtra : 0);
        popupPivot.rotation.x += (desiredRot - popupPivot.rotation.x) * 0.14;
      }

      if (replayCanvasTexture && ui.currentChapter === 2 && paintedReplayFrame !== ui.replayFrame) {
        replayCanvasTexture.needsUpdate = true;
        paintedReplayFrame = ui.replayFrame;
      }
      if (edition === "portfolio" && rightPageTop) {
        const inside = ui.currentChapter === 2 && windowLift > 0.82
          ? THREE.MathUtils.smoothstep(passageProgress, 0.16, 0.68)
          : 0;
        if (ui.currentChapter === 2 && windowLift > 0.82) setRightPrint(1 - inside, 2);
        interiorGround.value = inside;
      }

      /* Optional platform-book video */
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
      const windowPower = windowSpot && popupPivot.visible && !journey
        ? THREE.MathUtils.smoothstep(windowLift,.18,.84) : 0;
      const windowDrift = windowPower * Math.pow(1 - windowLift, 2);
      if (windowSpot) {
        windowSpot.intensity = windowPower * 0.32;
        windowSpot.shadow.autoUpdate = false;
        windowSpot.color.set(0xffecd3).lerp(palette.key,.43);
        patternLight.intensity = windowPower * 2.6;
        // The side light rakes across the real stack during the lift, then comes to rest.
        patternLight.target.position.x = 1.35 - windowDrift * 1.75;
      }

      /* The key light drifts across the cutouts while the spread is open. */
      var lightWalkActive = !entranceRig.active && ui.currentChapter > 0 && !ui.inDeepScene;
      let beamBoost;
      if (edition === "portfolio") {
        beamBoost = updateArchiveLighting(elapsed,dt);
      } else {
        const walkX = lightWalkActive ? Math.sin(elapsed * .44) * .56 : 0;
        const walkZ = lightWalkActive ? Math.cos(elapsed * .33) * .36 : 0;
        const headSwayX = entranceRig.active ? entranceRig.spotPosOffsetX : walkX * .25;
        const headSwayZ = entranceRig.active ? entranceRig.spotPosOffsetZ : walkZ * (.10/.36);
        keySpot.position.set(defaultSpotPos.x + headSwayX, defaultSpotPos.y, defaultSpotPos.z + headSwayZ);
        keySpot.target.position.set(
          defaultSpotTarget.x + (entranceRig.active ? entranceRig.spotOffsetX : (lightWalkActive ? .62 + walkX : hoverParallaxX * .65)),
          defaultSpotTarget.y + (lightWalkActive ? .28 : 0),
          defaultSpotTarget.z + (entranceRig.active ? entranceRig.spotOffsetZ : (lightWalkActive ? walkZ : -hoverParallaxY * .55))
        );
        sliceLight.intensity = entranceRig.active ? entranceRig.slicePower : turnWash * 2.1;
        if (entranceRig.active) {
          sliceLight.position.set(entranceRig.sliceX, entranceRig.sliceY, entranceRig.sliceZ);
        } else if (turnWash > 0) {
          sliceLight.position.set(-1.48*turnDirection,2.28,.45);
        }
        beamBoost = entranceRig.active ? entranceRig.beamBoost : 0;
      }
      keySpot.target.updateMatrixWorld();
      patternLight?.target.updateMatrixWorld();

      rimLight.color.lerp(palette.rim, blend);
      var targetRim = (palette.rimPower * (entranceRig.active ? (0.35 + ambScale * 0.85) : 0.72) + keySpot.intensity * 0.05) * (edition === "portfolio" ? .54 : 1);
      rimLight.intensity += (targetRim - rimLight.intensity) * blend;

      const fillScale = edition === "portfolio" ? 0.28 : 1;
      hemi.intensity = (0.06 + keySpot.intensity * 0.052) * ambScale * fillScale;
      keyFill.intensity = (0.035 + keySpot.intensity * 0.036) * ambScale * fillScale;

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
      if (evidenceStage?.group.visible) evidenceStage.pose(ui.getReplayTime?.() ?? 0, camera.position);

      const bookInView = edition === "platform" || !journey || passageProgress < .84;
      if (edition === "portfolio") {
        if (!warming) stepBackgroundWarm();
        if (!liveHoldActive) updateArchiveShadows();
      } else if (bookInView && (ui.isTransitioning || entranceRig.active || lightWalkActive || yawDelta > 0.0006 || liftDelta > 0.0005)) {
        renderer.shadowMap.needsUpdate = true;
      }

      const beamPresence = 1 - THREE.MathUtils.smoothstep(passageAlign,.18,.87);
      lamp.update(elapsed, keySpot.intensity, palette, blend, beamBoost, beamPresence);
      if (gutterRibbon) {
        gutterRibbon.visible = leftBlock.visible && !turnPivot.visible;
        ribbonMesh.visible = !leftBlock.visible;
      }
      pageLattice?.pose(papercraft.frontFrame, windowPower, windowDrift * .42);
      if (liveHoldActive) beginLiveHoldFrame();
      emitSurfaceMatrices();
      renderer.render(scene, camera);
      if (liveHoldActive) endLiveHoldFrame();
    }
    const afterPaint = () => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
    let warming = edition === "portfolio";
    let liveHoldActive = false;
    let liveHold = null;
    let resetClock = false;
    const wave1Prelinks = [];
    let wave1LaunchIdx = 0;
    let wave1HydrateIdx = 0;
    let wave1Hydrated = false;
    let coverVboBound = false;
    let coverInkPainter = null;
    let coverInkUploader = null;
    let turnBackInkPainter = null;
    let turnFrontInkPainter = null;
    let turnBackUploader = null;
    let turnFrontUploader = null;
    let rightTex2Uploader = null;
    let turnInksPrepared = false;
    let activeTexUploader = null;
    let wave1TexIdx = 0;
    let wave1TexList = null;
    let stockMapUploader = null;
    let stockMapIdx = 0;
    const stripScratch = document.createElement("canvas");
    const stripScratchCtx = stripScratch.getContext("2d", { willReadFrequently: true });
    const deferredDisposeMats = [];
    const wave2APrelinks = [];
    let wave2ALaunchIdx = 0;
    let wave2AHydrated = false;
    const wave2BPrelinks = [];
    let wave2BLaunchIdx = 0;
    let wave2BHydrated = false;
    let popupReady = false;
    let turnReady = false;
    let roomReady = false;
    let bgWarmCooldown = 2;
    let bgWarmStep = 0;
    const rightPagesReady = new Set([1]);
    const paperOnlyPlates = new Set();
    const extraInkJobs = new Map();
    const rightPageUploads = new Map();
    const readingInks = [[3,"left"],[2,"right"],[4,"left"],[3,"right"],[5,"left"],[4,"right"]];
    let readingTurn = null;

    function createTexStripUploader(tex, strips = 4) {
      if (!tex || !tex.image || !tex.image.width || !tex.image.height) {
        return { done: true, step: () => true, finishSync: () => {} };
      }
      const props = renderer.properties.get(tex);
      if (props.__webglTexture && props.__version === tex.version) {
        return { done: true, step: () => true, finishSync: () => {} };
      }
      const src = tex.image;
      const W = src.width, H = src.height;
      const isCanvas = typeof HTMLCanvasElement !== "undefined" && src instanceof HTMLCanvasElement;
      if (!renderer.capabilities.isWebGL2 || !isCanvas || W * H <= 512 * 512 || strips <= 1) {
        let done = false;
        const run = () => {
          if (done) return true;
          renderer.initTexture(tex);
          done = true;
          return true;
        };
        return { get done() { return done; }, step: run, finishSync: run };
      }
      const origMip = tex.generateMipmaps !== false;
      const sliceH = Math.ceil(H / strips);
      let phase = 0; // 0 = allocate storage, 1..strips = upload strip (phase-1), strips+1 = done
      let done = false;
      const gl = renderer.getContext();
      const wrapToGL = w => w === THREE.RepeatWrapping ? gl.REPEAT
        : w === THREE.MirroredRepeatWrapping ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE;
      const alloc = () => {
        const webglTex = gl.createTexture();
        const levels = origMip ? (Math.floor(Math.log2(Math.max(W, H))) + 1) : 1;
        const internalFormat = tex.encoding === THREE.sRGBEncoding ? gl.SRGB8_ALPHA8 : gl.RGBA8;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, webglTex);
        gl.texStorage2D(gl.TEXTURE_2D, levels, internalFormat, W, H);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapToGL(tex.wrapS));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapToGL(tex.wrapT));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, origMip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        const anisoExt = renderer.extensions.get("EXT_texture_filter_anisotropic");
        if (anisoExt && tex.anisotropy > 1) {
          gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(tex.anisotropy, maxAniso));
        }
        gl.bindTexture(gl.TEXTURE_2D, null);
        renderer.state.unbindTexture();
        props.__webglTexture = webglTex;
        props.__webglInit = true;
        props.__version = tex.version;
        tex.addEventListener("dispose", () => {
          if (props.__webglTexture === webglTex) {
            gl.deleteTexture(webglTex);
            delete props.__webglTexture;
            delete props.__webglInit;
            delete props.__version;
          }
        });
      };
      const uploadSlice = idx => {
        const srcY = idx * sliceH;
        const sh = Math.min(sliceH, H - srcY);
        if (sh <= 0) return;
        if (stripScratch.width !== W || stripScratch.height !== sh) {
          stripScratch.width = W;
          stripScratch.height = sh;
        }
        stripScratchCtx.clearRect(0, 0, W, sh);
        stripScratchCtx.drawImage(src, 0, srcY, W, sh, 0, 0, W, sh);
        const stripTex = new THREE.CanvasTexture(stripScratch);
        tex.generateMipmaps = false;
        const dstY = tex.flipY ? (H - srcY - sh) : srcY;
        renderer.copyTextureToTexture(new THREE.Vector2(0, dstY), stripTex, tex);
        stripTex.dispose();
      };
      const finishMipmap = () => {
        tex.generateMipmaps = origMip;
        if (origMip && props.__webglTexture) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, props.__webglTexture);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.bindTexture(gl.TEXTURE_2D, null);
          renderer.state.unbindTexture();
        }
        done = true;
      };
      return {
        get done() { return done; },
        step() {
          if (done) return true;
          if (phase === 0) {
            alloc();
            phase = 1;
            return false;
          }
          if (phase <= strips) {
            uploadSlice(phase - 1);
            phase++;
            if (phase > strips && !origMip) {
              tex.generateMipmaps = origMip;
              done = true;
            }
            return done;
          }
          finishMipmap();
          return true;
        },
        finishSync() {
          while (!done) this.step();
        }
      };
    }

    function createInkUploader(ink, chapter, side, strips = 6) {
      const key = chapter + ":" + side;
      const canvas = stagedInkCanvases.get(key) || ui.paintMovingInk(chapter, side);
      stagedInkCanvases.delete(key);
      const tex = configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, false);
      pendingInkTextures.add(tex);
      const uploader = createTexStripUploader(tex, strips);
      let committed = false;
      const commit = () => {
        if (committed) return;
        committed = true;
        pendingInkTextures.delete(tex);
        chapterInkTextures.set(key, tex);
        ink.value = tex;
        ink.chapter = chapter;
      };
      return {
        get done() { return committed; },
        step() {
          if (committed) return true;
          if (uploader.step()) {
            commit();
            return true;
          }
          return false;
        },
        finishSync() {
          if (committed) return;
          uploader.finishSync();
          commit();
        }
      };
    }

    function cancelChapterTurn() {
      const pending = readingTurn;
      readingTurn = null;
      pending?.resolve(false);
    }

    function turnAssetsReady(front, back, target) {
      return turnReady && (target !== 2 || roomReady) &&
        rightPagesReady.has(front) && rightPagesReady.has(back) &&
        chapterInkTextures.has(front + ":right") && chapterInkTextures.has(back + ":left") &&
        (!usesStationaryTurnInk(front, back) || (chapterInkTextures.has("3:left") && chapterInkTextures.has("4:right")));
    }

    function prepareChapterTurn(from, target) {
      const front = Math.min(from, target), back = Math.max(from, target);
      cancelChapterTurn();
      if (turnAssetsReady(front, back, target)) return null;
      return new Promise(resolve => { readingTurn = { front, back, target, resolve }; });
    }

    function stepReadingInk(chapter, side) {
      const key = chapter + ":" + side;
      if (chapterInkTextures.has(key)) return false;
      let job = extraInkJobs.get(key);
      if (!job) {
        job = { painter: ui.createMovingInkPainter(chapter, side) };
        extraInkJobs.set(key, job);
      }
      if (job.painter) {
        if (job.painter.step(22)) {
          stagedInkCanvases.set(key, job.painter.canvas);
          job.painter = null;
          job.uploader = createInkUploader({}, chapter, side, 8);
        }
      } else if (job.uploader.step()) {
        extraInkJobs.delete(key);
      }
      return true;
    }

    function stepRightPage(chapter) {
      const ready = rightPagesReady.has(chapter);
      if (ready && !paperOnlyPlates.has(chapter)) return false;
      const load = plateLoads.get(chapter);
      if (!load || !load.ready) {
        if (load && (ready || performance.now() < load.fallbackAt)) return false;
        rightTexes[chapter] = plainRightPaper;
        rightPagesReady.add(chapter);
        if (load) paperOnlyPlates.add(chapter);
        return true;
      }
      let job = rightPageUploads.get(chapter);
      if (!job) {
        const texture = createPortfolioRightTexture(THREE, activeChapters[chapter], maxAniso, images, plainRightPaper.image);
        rightPageUploads.set(chapter, {texture, upload: createTexStripUploader(texture, 8)});
        return true;
      }
      const {texture, upload} = job;
      if (!upload.done) {
        upload.step();
      } else {
        // Exercise the uploaded image on the stationary paper shader before a
        // newly selected plate first appears underneath the moving leaf.
        const previous = rightBlockTopMat.map;
        rightBlockTopMat.map = texture;
        try {
          warmSurfaces([rightPageTop], false, true, {key:false, pattern:false});
        } finally {
          rightBlockTopMat.map = previous;
        }
        rightTexes[chapter] = texture;
        if (staticRightChapter === chapter) rightBlockTopMat.map = texture;
        rightPagesReady.add(chapter);
        paperOnlyPlates.delete(chapter);
        rightPageUploads.delete(chapter);
      }
      return true;
    }

    function stepReadingAssets() {
      if (readingTurn) {
        const {front, back, target, resolve} = readingTurn;
        if (turnAssetsReady(front, back, target)) {
          readingTurn = null;
          resolve(true);
          return true;
        }
        if (target !== 2 || roomReady) {
          return stepRightPage(front) || stepRightPage(back) ||
            stepReadingInk(back, "left") || stepReadingInk(front, "right") ||
            (usesStationaryTurnInk(front, back) && (stepReadingInk(3, "left") || stepReadingInk(4, "right")));
        }
      }
      if (!roomReady) return false;
      return stepRightPage(3) || stepRightPage(4) || stepRightPage(5) ||
        readingInks.some(([chapter, side]) => stepReadingInk(chapter, side));
    }

    let prelinkMocking = false;
    function installLazyHydrate(prog) {
      if (!prog?.program || prog.__lazyHydrateInstalled) return;
      const gl = renderer.getContext();
      const prev = prog.getUniforms();
      const Ctor = prev?.constructor;
      if (!Ctor) return;
      let fresh = null;
      prog.getUniforms = () => {
        if (prelinkMocking) return prev;
        if (!fresh) fresh = new Ctor(gl, prog.program);
        return fresh;
      };
      prog.__lazyHydrateInstalled = true;
    }

    function hydrateProgram(prog) {
      if (!prog?.program) return;
      installLazyHydrate(prog);
      prog.getUniforms();
    }

    function ensurePopupReady() {
      if (edition !== "portfolio") return;
      papercraft.fitStock(false, true);
      papercraft.fitStock(true, true);
      if (stockMapUploader) {
        stockMapUploader.finishSync();
        stockMapUploader = null;
      }
      const sMaps = papercraft.stockMaps || [];
      while (stockMapIdx < sMaps.length) {
        createTexStripUploader(sMaps[stockMapIdx++], 1).finishSync();
      }
      if (!wave2AHydrated && wave2APrelinks.length) {
        for (const p of wave2APrelinks) p.hydrate();
        wave2AHydrated = true;
      }
    }

    function ensureCoverTurnReady() {
      if (edition !== "portfolio") return;
      if (liveHoldActive) exitLiveHold(true);
      if (rightPageTop) rightPageTop.visible = true;
      if (!coverInk.value) {
        if (coverInkUploader) {
          coverInkUploader.finishSync();
          coverInkUploader = null;
        } else {
          if (coverInkPainter) {
            while (!coverInkPainter.done) coverInkPainter.step(4096);
            stagedInkCanvases.set("1:left", coverInkPainter.canvas);
            coverInkPainter = null;
          }
          uploadMovingInk(coverInk, 1, "left");
        }
      }
    }

    function getWave1Batches() {
      const lampFoot = scene.getObjectByName("archive-lamp-foot");
      return [
        { roots: [desk], depth: true },
        { roots: [frontCoverFace], depth: false },
        { roots: [endpaperFace, rightCutEdges], depth: false },
        { roots: [backBoard, coverGuards[0], ribbonMesh], depth: false },
        { roots: [rightPageTop], depth: false },
        { roots: [leftPageTop], depth: false },
        { roots: [coverFlyleaf, coverEdge], depth: false },
        { roots: [lampFoot, lamp.reflector, tableEdge], depth: false }
      ];
    }

    function startParallelPrelink(roots, includeShadowLights = true, includeDepth = false) {
      const gl = renderer.getContext();
      const parExt = gl.getExtension("KHR_parallel_shader_compile");
      if (!parExt) return { isReady: () => true, hydrate: () => {}, dispose: () => {} };
      const miniScene = new THREE.Scene();
      miniScene.environment = scene.environment;
      miniScene.fog = scene.fog;
      if (includeShadowLights) {
        scene.traverseVisible(o => {
          if (!o.isLight) return;
          const lc = o.clone();
          lc.castShadow = o.castShadow;
          miniScene.add(lc);
        });
      }
      const seenSig = new Set();
      const tempMats = [];
      let addedCount = 0;
      const addMat = (obj, m) => {
        if (!m) return;
        const keyFn = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => "";
        const shaderSig = m.isShaderMaterial ? m.uuid : "";
        const sig = [
          m.type, keyFn(), shaderSig, Boolean(m.map), Boolean(m.bumpMap), Boolean(m.roughnessMap),
          Boolean(m.metalnessMap), Boolean(m.emissiveMap), Boolean(m.alphaMap), Boolean(m.vertexColors),
          m.side, m.blending, Boolean(m.transparent), Boolean(m.fog), Boolean(m.toneMapped),
          Boolean(obj.receiveShadow), Boolean(obj.isPoints)
        ].join("|");
        if (seenSig.has(sig)) return;
        seenSig.add(sig);
        // Share the EXACT same customProgramCacheKey as the real material so Three.js caches
        // the compiled WebGLProgram directly — zero duplicate GLSL->HLSL recompile later.
        const clone = m.clone();
        clone.onBeforeCompile = m.onBeforeCompile;
        if (Object.prototype.hasOwnProperty.call(m, "customProgramCacheKey")) {
          clone.customProgramCacheKey = keyFn;
        }
        tempMats.push(clone);
        deferredDisposeMats.push(clone);
        const dummy = obj.isPoints
          ? new THREE.Points(obj.geometry, clone)
          : new THREE.Mesh(obj.geometry, clone);
        dummy.receiveShadow = obj.receiveShadow;
        dummy.castShadow = obj.castShadow;
        miniScene.add(dummy);
        addedCount++;
      };
      const addNode = obj => {
        if (!obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) addMat(obj, m);
      };
      for (const root of roots) {
        if (!root) continue;
        if (root.mesh && root.mat) addMat(root.mesh, root.mat);
        else if (typeof root.traverse === "function") root.traverse(addNode);
      }
      let depthGeo = null;
      if (includeDepth) {
        const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
        depthGeo = new THREE.PlaneGeometry(0.1, 0.1);
        tempMats.push(depthMat);
        deferredDisposeMats.push(depthMat);
        miniScene.add(new THREE.Mesh(depthGeo, depthMat));
        addedCount++;
      }
      if (!addedCount) return { isReady: () => true, hydrate: () => {}, dispose: () => {} };
      const origGetParam = gl.getProgramParameter.bind(gl);
      const origLink = gl.linkProgram.bind(gl);
      const prevProgCount = renderer.info.programs.length;
      const pending = [];
      gl.linkProgram = p => { pending.push(p); return origLink(p); };
      gl.getProgramParameter = (p, pname) => pname === gl.ACTIVE_UNIFORMS ? 0 : origGetParam(p, pname);
      prelinkMocking = true;
      try {
        renderer.compile(miniScene, camera);
      } finally {
        prelinkMocking = false;
        gl.getProgramParameter = origGetParam;
        gl.linkProgram = origLink;
        depthGeo?.dispose();
      }
      const newProgs = renderer.info.programs.slice(prevProgCount);
      for (const prog of newProgs) installLazyHydrate(prog);
      let hydrated = false;
      return {
        isReady: () => hydrated || pending.every(p => origGetParam(p, parExt.COMPLETION_STATUS_KHR)),
        hydrate: () => {
          if (hydrated) return;
          for (const prog of newProgs) hydrateProgram(prog);
          hydrated = true;
        },
        dispose: () => { hydrated = true; }
      };
    }

    function compileSingleMaterial(mesh, material) {
      if (!mesh || !material) return;
      const mini = new THREE.Scene();
      mini.environment = scene.environment;
      mini.fog = scene.fog;
      scene.traverseVisible(o => {
        if (!o.isLight) return;
        const lc = o.clone();
        lc.castShadow = o.castShadow;
        mini.add(lc);
      });
      const dummy = mesh.isPoints
        ? new THREE.Points(mesh.geometry, material)
        : new THREE.Mesh(mesh.geometry, material);
      dummy.receiveShadow = mesh.receiveShadow;
      dummy.castShadow = mesh.castShadow;
      mini.add(dummy);
      renderer.compile(mini, camera);
    }

    function stepBackgroundWarm() {
      if (disposed) return;
      if (bgWarmCooldown > 0) {
        bgWarmCooldown--;
        return;
      }
      // Stage 0: During live lamp-on hold, build the 4ms CPU studio CubeUV map, stagger Wave 1 shader
      // prelinks, incrementally paint & strip-upload coverInk + Wave-1 textures so EXIT_HOLD uploads 0MB.
      if (liveHoldActive) {
        if (!studioEnvRT) {
          prepareStudioLighting();
          if (studioEnvRT?.texture) renderer.initTexture(studioEnvRT.texture);
          if (ui.createMovingInkPainter && !coverInkPainter && !coverInk.value) {
            coverInkPainter = ui.createMovingInkPainter(1, "left");
          }
          bgWarmCooldown = 2;
          return;
        }
        const w1Batches = getWave1Batches();
        if (wave1LaunchIdx < w1Batches.length) {
          const b = w1Batches[wave1LaunchIdx];
          wave1Prelinks.push(startParallelPrelink(b.roots, true, b.depth));
          wave1LaunchIdx++;
          bgWarmCooldown = 2;
          return;
        }
        if (coverInkPainter) {
          if (coverInkPainter.step(10)) {
            stagedInkCanvases.set("1:left", coverInkPainter.canvas);
            coverInkPainter = null;
          }
          bgWarmCooldown = 1;
          return;
        }
        if (!coverInk.value) {
          if (!coverInkUploader) coverInkUploader = createInkUploader(coverInk, 1, "left", 8);
          if (coverInkUploader.step()) coverInkUploader = null;
          bgWarmCooldown = 1;
          return;
        }
        // Pre-upload all remaining Wave-1 textures (rightTexes[1], bindingPrint, leftPaperSheetTex,
        // endpaperTex, pageLattice masks) in small strips while ANGLE compiles Wave 1 on background cores.
        if (!wave1TexList) {
          wave1TexList = [
            [pageEdgeTex, 1],
            [paperTooth, 1],
            [headbandTex, 1],
            [lamp.brushedTex, 1],
            [rightTexes[1], 6],
            [bindingPrint.value, 6],
            [leftPaperSheetTex, 4],
            [endpaperTex, 4],
            ...(pageLattice?.textures || []).map(t => [t, 2])
          ].filter(([t]) => Boolean(t));
        }
        if (wave1TexIdx < wave1TexList.length || activeTexUploader) {
          if (!activeTexUploader) {
            const [tex, strips] = wave1TexList[wave1TexIdx++];
            activeTexUploader = createTexStripUploader(tex, strips);
          }
          if (activeTexUploader.step()) activeTexUploader = null;
          bgWarmCooldown = 1;
          return;
        }
        if (!wave1Hydrated) {
          if (!wave1Prelinks.every(p => p.isReady())) return;
          const end = Math.min(wave1Prelinks.length, wave1HydrateIdx + 2);
          for (; wave1HydrateIdx < end; wave1HydrateIdx++) wave1Prelinks[wave1HydrateIdx].hydrate();
          if (wave1HydrateIdx >= wave1Prelinks.length) wave1Hydrated = true;
          bgWarmCooldown = 1;
          return;
        }
        exitLiveHold(false);
        bgWarmCooldown = 2;
        return;
      }
      const phase = stageShell.dataset.scene;
      papercraft.startStockWorker();
      // Bind coverFlyleaf + leftBlock VBOs cleanly on their own calm lamp-on frame after shadow pass.
      if (!coverVboBound && phase === "lamp-on") {
        warmSurfaces([leftBlock, coverFlyleaf], false, true, { key: false, pattern: false });
        coverVboBound = true;
        bgWarmCooldown = 3;
        return;
      }
      // Never compete with lamp-on transition into cover-turn, cover-turn itself, or pop-up rise.
      if (phase === "lamp-on" || phase === "cover-turn" || phase === "pop-up") return;

      // Stage 1: Wave 2A (papercraft + signature) launched in 4 single-heavy-shader micro-batches during blank-page/printed.
      if (wave2ALaunchIdx < 4) {
        if (phase !== "blank-page" && phase !== "printed" && phase !== "signature" && phase !== "book-open") return;
        if (!(papercraft.fitStock(false) && papercraft.fitStock(true))) return;
        const frontMesh = papercraft.frontFrame.children[0];
        const batchesA = [
          [{ mesh: frontMesh, mat: frontMesh.material[0] }],
          [{ mesh: frontMesh, mat: frontMesh.material[1] }],
          [papercraft.popupArt, papercraft.back, lockDust.cloud],
          [craftsmanSig.group]
        ];
        wave2APrelinks.push(startParallelPrelink(batchesA[wave2ALaunchIdx]));
        wave2ALaunchIdx++;
        bgWarmCooldown = 6;
        return;
      }
      if (!wave2AHydrated) {
        if (!wave2APrelinks.every(p => p.isReady())) return;
        for (const p of wave2APrelinks) p.hydrate();
        wave2AHydrated = true;
        bgWarmCooldown = 2;
        return;
      }
      if (!popupReady && (phase === "blank-page" || phase === "printed" || phase === "signature" || phase === "book-open")) {
        const frontMesh = papercraft.frontFrame.children[0];
        const sigMeshes = [];
        craftsmanSig.group.traverse(o => { if (o.material) sigMeshes.push(o); });
        if (bgWarmStep === 0) {
          const sMaps = papercraft.stockMaps || [];
          if (stockMapIdx < sMaps.length || stockMapUploader) {
            if (!stockMapUploader) stockMapUploader = createTexStripUploader(sMaps[stockMapIdx++], 4);
            if (!stockMapUploader.step()) { bgWarmCooldown = 1; return; }
            stockMapUploader = null;
            if (stockMapIdx < sMaps.length) { bgWarmCooldown = 1; return; }
          }
          bgWarmStep = 1; bgWarmCooldown = 1; return;
        }
        if (bgWarmStep === 1) {
          compileSingleMaterial(frontMesh, frontMesh?.material?.[0]);
          bgWarmStep = 2; bgWarmCooldown = 1; return;
        }
        if (bgWarmStep === 2) {
          compileSingleMaterial(frontMesh, frontMesh?.material?.[1]);
          bgWarmStep = 3; bgWarmCooldown = 1; return;
        }
        if (bgWarmStep === 3) {
          compileSingleMaterial(papercraft.popupArt, papercraft.popupArt.material);
          bgWarmStep = 4; bgWarmCooldown = 1; return;
        }
        if (bgWarmStep === 4) {
          compileSingleMaterial(papercraft.back, papercraft.back.material);
          bgWarmStep = 5; bgWarmCooldown = 1; return;
        }
        if (bgWarmStep === 5) {
          compileSingleMaterial(lockDust.cloud, lockDust.cloud.material);
          bgWarmStep = 6; bgWarmCooldown = 1; return;
        }
        if (bgWarmStep >= 6 && bgWarmStep < 6 + sigMeshes.length) {
          const sm = sigMeshes[bgWarmStep - 6];
          compileSingleMaterial(sm, sm.material);
          bgWarmStep++; bgWarmCooldown = 1; return;
        }
        // Split papercraft VBO upload, lockDust/sig VBO upload, and 2048 patternLight shadow across 3 frames.
        if (bgWarmStep === 6 + sigMeshes.length) {
          warmSurfaces([popupPivot, papercraft.gate, papercraft.popupArt], false, true, { key: false, pattern: false });
          bgWarmStep++; bgWarmCooldown = 3; return;
        }
        if (bgWarmStep === 7 + sigMeshes.length) {
          warmSurfaces([lockDust.cloud, craftsmanSig.group], false, true, { key: false, pattern: false });
          bgWarmStep++; bgWarmCooldown = 2; return;
        }
        warmSurfaces([popupPivot], false, true, { key: false, pattern: true });
        popupReady = true;
        bgWarmStep = 0; bgWarmCooldown = 4;
        return;
      }
      if (!popupReady) return;

      // Stage 2: Launch Wave 2B (turn leaf + 429 room) in 5 spaced micro-batches during calm signature/book-open
      // so ANGLE compiles on background CPU cores without competing with blank-page or printed phases.
      if (wave2BLaunchIdx < 5) {
        if (phase !== "signature" && phase !== "book-open") return;
        if (!evidenceStage.stepRoomGeometry()) return;
        const wt = evidenceStage.warmTargets;
        const batchesB = [
          [turnPivot],
          [turnDust.cloud, passage, inside],
          [wt.facesMesh],
          [wt.cardBoard],
          wt.miscMeshes
        ];
        wave2BPrelinks.push(startParallelPrelink(batchesB[wave2BLaunchIdx]));
        wave2BLaunchIdx++;
        bgWarmCooldown = 6;
        return;
      }
      // Incrementally paint Chapter 2/1 moving inks (14 glyphs/frame, ~4ms) while Wave 2B compiles.
      if (!turnInksPrepared) {
        if (!turnBackInkPainter && !stagedInkCanvases.has("2:left") && turnInkBack.chapter !== 2) {
          prepareChapter(2);
          if (ui.createMovingInkPainter) {
            turnBackInkPainter = ui.createMovingInkPainter(2, "left");
            bgWarmCooldown = 1;
            return;
          }
        }
        if (turnBackInkPainter) {
          if (turnBackInkPainter.step(10)) {
            stagedInkCanvases.set("2:left", turnBackInkPainter.canvas);
            turnBackInkPainter = null;
          }
          bgWarmCooldown = 1;
          return;
        }
        if (!turnFrontInkPainter && !stagedInkCanvases.has("1:right") && turnInkFront.chapter !== 1) {
          if (ui.createMovingInkPainter) {
            turnFrontInkPainter = ui.createMovingInkPainter(1, "right");
            bgWarmCooldown = 1;
            return;
          }
        }
        if (turnFrontInkPainter) {
          if (turnFrontInkPainter.step(10)) {
            stagedInkCanvases.set("1:right", turnFrontInkPainter.canvas);
            turnFrontInkPainter = null;
          }
          bgWarmCooldown = 1;
          return;
        }
        turnInksPrepared = true;
      }
      if (!wave2BHydrated) {
        if (!wave2BPrelinks.every(p => p.isReady())) return;
        for (const p of wave2BPrelinks) p.hydrate();
        wave2BHydrated = true;
        bgWarmCooldown = 2;
        return;
      }
      if (phase === "signature" || (phase === "book-open" && !ui.isTransitioning)) {
        loadChapterPlates();
        if (!turnReady) {
          if (bgWarmStep === 0) {
            prepareChapter(2);
            if (turnInkBack.chapter !== 2) {
              if (!turnBackUploader) turnBackUploader = createInkUploader(turnInkBack, 2, "left", 8);
              if (!turnBackUploader.step()) { bgWarmCooldown = 1; return; }
              turnBackUploader = null;
            }
            bgWarmStep = 1; bgWarmCooldown = 1; return;
          }
          if (bgWarmStep === 1) {
            if (turnInkFront.chapter !== 1) {
              if (!turnFrontUploader) turnFrontUploader = createInkUploader(turnInkFront, 1, "right", 8);
              if (!turnFrontUploader.step()) { bgWarmCooldown = 1; return; }
              turnFrontUploader = null;
            }
            bgWarmStep = 2; bgWarmCooldown = 1; return;
          }
          if (bgWarmStep === 2) {
            // Strip-upload Chapter 2's 2048x2652 plainRightPaper so clicking Chapter 2 uploads 0MB mid-turn.
            if (rightTexes[2]) {
              if (!rightTex2Uploader) rightTex2Uploader = createTexStripUploader(rightTexes[2], 6);
              if (!rightTex2Uploader.step()) { bgWarmCooldown = 1; return; }
              rightTex2Uploader = null;
            }
            rightPagesReady.add(2);
            bgWarmStep = 3; bgWarmCooldown = 1; return;
          }
          if (bgWarmStep === 3) {
            compileSingleMaterial(leafFrontMesh, leafFrontMat);
            bgWarmStep = 4; bgWarmCooldown = 1; return;
          }
          if (bgWarmStep === 4) {
            compileSingleMaterial(leafBackMesh, leafBackMat);
            bgWarmStep = 5; bgWarmCooldown = 1; return;
          }
          if (bgWarmStep === 5) {
            compileSingleMaterial(edgeMesh, edgeMesh.material);
            bgWarmStep = 6; bgWarmCooldown = 1; return;
          }
          if (bgWarmStep === 6) {
            compileSingleMaterial(turnDust.cloud, turnDust.cloud.material);
            bgWarmStep = 7; bgWarmCooldown = 1; return;
          }
          // Pre-bind 21k-tri curved leaf VBOs + keySpot depth state during calm signature so turn-forward frame 1 has zero spike.
          warmSurfaces([turnPivot, turnDust.cloud], false, true, { key: true, pattern: false });
          turnReady = true;
          bgWarmStep = 0; bgWarmCooldown = 3;
          return;
        }
        if (stepReadingAssets()) return;
        if (!roomReady) {
          const wt = evidenceStage.warmTargets;
          // Upload room maps strictly 1 small texture or 1 strip per frame so mipmaps never stall SwapBuffers.
          const allRoomMaps = [
            ...wt.miscMaps.map(t => [t, 1]),
            ...wt.cardMaps.map(t => [t, 2])
          ];
          if (bgWarmStep < allRoomMaps.length || activeTexUploader) {
            if (!activeTexUploader) {
              if (evidenceStage.prepareMap(allRoomMaps[bgWarmStep][0])) {
                bgWarmCooldown = 1;
                return;
              }
              const [tex, strips] = allRoomMaps[bgWarmStep++];
              activeTexUploader = createTexStripUploader(tex, strips);
            }
            if (activeTexUploader.step()) activeTexUploader = null;
            bgWarmCooldown = 1; return;
          }
          const matStep = bgWarmStep - allRoomMaps.length;
          if (matStep === 0) {
            compileSingleMaterial(wt.facesMesh, wt.roomFaceMat);
            bgWarmStep++; bgWarmCooldown = 1; return;
          }
          if (matStep === 1) {
            compileSingleMaterial(wt.cardBoard, wt.cardFaceMat);
            bgWarmStep++; bgWarmCooldown = 1; return;
          }
          if (matStep === 2) {
            compileSingleMaterial(wt.cardBoard, wt.roomCutMat);
            bgWarmStep++; bgWarmCooldown = 1; return;
          }
          if (matStep === 3) {
            compileSingleMaterial(passage, passage.material);
            bgWarmStep++; bgWarmCooldown = 1; return;
          }
          if (matStep === 4) {
            compileSingleMaterial(inside, inside.material);
            bgWarmStep++; bgWarmCooldown = 1; return;
          }
          if (matStep >= 5 && matStep < 5 + wt.miscMeshes.length) {
            const mm = wt.miscMeshes[matStep - 5];
            compileSingleMaterial(mm, mm.material);
            bgWarmStep++; bgWarmCooldown = 1; return;
          }
          warmSurfaces([popupPivot, passage, inside], true, true, { key: false, pattern: false });
          roomReady = true;
          bgWarmStep = 0;
        }
      }
    }

    function warmReadingTurn() {
      if (turnReady || disposed) return;
      ensureCoverTurnReady();
      for (const p of wave2BPrelinks) p.hydrate();
      wave2BHydrated = wave2BPrelinks.length > 0;
      if (turnBackUploader) { turnBackUploader.finishSync(); turnBackUploader = null; }
      if (turnFrontUploader) { turnFrontUploader.finishSync(); turnFrontUploader = null; }
      if (rightTex2Uploader) { rightTex2Uploader.finishSync(); rightTex2Uploader = null; }
      if (turnBackInkPainter) {
        while (!turnBackInkPainter.done) turnBackInkPainter.step(4096);
        stagedInkCanvases.set("2:left", turnBackInkPainter.canvas);
        turnBackInkPainter = null;
      }
      if (turnFrontInkPainter) {
        while (!turnFrontInkPainter.done) turnFrontInkPainter.step(4096);
        stagedInkCanvases.set("1:right", turnFrontInkPainter.canvas);
        turnFrontInkPainter = null;
      }
      prepareFirstTurnInk();
      if (rightTexes[2]) renderer.initTexture(rightTexes[2]);
      rightPagesReady.add(2);
      warmSurfaces([turnPivot,turnDust.cloud], false, false, { key: false, pattern: false });
      turnReady = true;
    }

    function warmReadingRoom() {
      if (roomReady || disposed) return;
      ensureCoverTurnReady();
      for (const p of wave2BPrelinks) p.hydrate();
      wave2BHydrated = wave2BPrelinks.length > 0;
      if (activeTexUploader) { activeTexUploader.finishSync(); activeTexUploader = null; }
      while (!evidenceStage.stepRoomGeometry(Infinity)) { /* finish on direct entry */ }
      const {miscMaps, cardMaps} = evidenceStage.warmTargets;
      for (const map of [...miscMaps, ...cardMaps]) evidenceStage.prepareMap(map);
      warmSurfaces([popupPivot,passage,inside], true, false, { key: false, pattern: false });
      roomReady = true;
    }

    function warmSurfaces(surfaces, showRoom, inTick = false, shadows = { key: true, pattern: true }) {
      const visibility = surfaces.map(surface => surface.visible);
      const roomVisible = evidenceStage.group.visible;
      const bookX = bookGroup.position.x;
      const viewport = renderer.getViewport(new THREE.Vector4());
      const scissor = renderer.getScissor(new THREE.Vector4());
      const scissorTest = renderer.getScissorTest();
      surfaces.forEach(surface => { surface.visible = true; });
      // Use a small real viewport with the left block in frame. A one-pixel scissor
      // can miss it and leave the GPU compiling its first draw as the cover lands.
      bookGroup.position.x = 0;
      renderer.setViewport(0, 0, 64, 36);
      renderer.setScissor(0, 0, 64, 36);
      renderer.setScissorTest(true);
      try {
        if (showRoom) {
          evidenceStage.setVisible(true);
          evidenceStage.pose(0,camera.position);
          evidenceStage.shadow.needsUpdate = true;
        }
        if (shadows.key) keySpot.shadow.needsUpdate = true;
        if (shadows.pattern) patternLight.shadow.needsUpdate = true;
        renderer.shadowMap.needsUpdate = Boolean(showRoom || shadows.key || shadows.pattern);
        renderer.render(scene, camera);
      } finally {
        surfaces.forEach((surface,index) => { surface.visible = visibility[index]; });
        evidenceStage.setVisible(roomVisible);
        bookGroup.position.x = bookX;
        renderer.setViewport(viewport);
        renderer.setScissor(scissor);
        renderer.setScissorTest(scissorTest);
        // Always invalidate cached shadow-pose keys so no temporary warm caster can linger on screen.
        lastCasterPose = null;
        lastRoomFocus = -1;
        renderer.shadowMap.needsUpdate = true;
        if (!warming && !inTick) {
          keySpot.shadow.needsUpdate = patternLight.shadow.needsUpdate = true;
          renderer.render(scene, camera);
        }
      }
    }

    function prepareLiveHold() {
      const paint = new Map();
      const entries = [];
      const lightAxis = defaultSpotTarget.clone().sub(defaultSpotPos).normalize();
      const keyColor = palette.key.clone();
      const rimColor = palette.rim.clone();
      const keyPower = { value: keySpot.intensity };
      const bookPoseVec = new THREE.Vector4(bookGroup.position.x + BOARD_W * 0.5, bookGroup.position.z, BOARD_W * 0.5, BOARD_H * 0.5);
      // Unify every visible standard surface into ONE fast PBR-matched hold shader using Three.js's
      // exact SpotLight + Hemisphere/Fill/Rim + studio PMREM lighting math so live lamp-on matches closed.png.
      scene.traverseVisible(object => {
        const material = object.material;
        if (!material?.isMeshStandardMaterial) return;
        if (!paint.has(material)) {
          const isDesk = object === desk || object === tableEdge;
          const hasTooth = Boolean(material.bumpMap && material.bumpScale > 0);
          const emissive = { value: material.emissive ? material.emissive.clone().multiplyScalar(material.emissiveIntensity || 0) : new THREE.Color(0) };
          const simple = new THREE.MeshBasicMaterial({
            map: material.map || whitePixelTex,
            color: material.color.clone(),
            side: material.side,
            vertexColors: material.vertexColors,
            fog: material.fog
          });
          simple.extensions = { derivatives: true };
          simple.onBeforeCompile = shader => {
            shader.uniforms.holdLamp = { value: keySpot.position };
            shader.uniforms.holdAxis = { value: lightAxis };
            shader.uniforms.holdEye = { value: camera.position };
            shader.uniforms.holdKeyColor = { value: keyColor };
            shader.uniforms.holdRimColor = { value: rimColor };
            shader.uniforms.holdKeyPower = keyPower;
            shader.uniforms.holdMat = { value: new THREE.Vector4(material.roughness ?? 0.7, material.metalness ?? 0.05, material.envMapIntensity ?? 0.5, isDesk ? (object === tableEdge ? 0.48 : 1.0) : 0.0) };
            shader.uniforms.holdEmissive = emissive;
            shader.uniforms.holdGrainScale = { value: hasTooth ? 1.0 : 0.0 };
            shader.uniforms.holdTooth = { value: hasTooth ? material.bumpMap : whitePixelTex };
            shader.uniforms.holdBookPose = { value: bookPoseVec };
            shader.vertexShader = "varying vec3 holdPosition, holdNormal;\nvarying vec2 holdUv;\n" + shader.vertexShader.replace(
              "#include <project_vertex>", `#include <project_vertex>
              holdPosition = (modelMatrix * vec4(transformed, 1.)).xyz;
              holdNormal = inverseTransformDirection(normalMatrix * normal, viewMatrix);
              holdUv = uv;`
            );
            shader.fragmentShader = `varying vec3 holdPosition, holdNormal;
              varying vec2 holdUv;
              uniform vec3 holdLamp, holdAxis, holdEye, holdKeyColor, holdRimColor, holdEmissive;
              uniform float holdKeyPower, holdGrainScale;
              uniform vec4 holdMat, holdBookPose;
              uniform sampler2D holdTooth;\n` + shader.fragmentShader.replace(
              "#include <output_fragment>", `vec3 albedo = outgoingLight;
              vec3 normal = normalize(holdNormal);
              float grain = 0.;
              if (holdGrainScale > .5) {
                float h = texture2D(holdTooth, holdUv).r;
                grain = (h - .5) * 1.15;
                vec3 pDx = dFdx(holdPosition);
                vec3 pDy = dFdy(holdPosition);
                float hDx = dFdx(h), hDy = dFdy(h);
                vec3 bumpN = normalize(normal - (pDx * hDx + pDy * hDy) * 15.0);
                normal = normalize(mix(normal, bumpN, .54));
              }
              vec3 viewDir = normalize(holdEye - holdPosition);
              float ndv = max(.001, dot(normal, viewDir));
              float rough = clamp(holdMat.x, .14, .98);
              float metal = clamp(holdMat.y, 0., 1.);
              float envAmt = holdMat.z;
              vec3 F0 = mix(vec3(.04), albedo, metal);
              vec3 diffColor = albedo * (1. - metal);
              // Fast PBR-matched SpotLight (angle=0.4, penumbra=0.62, decay=1.45) + studio PMREM lights.
              vec3 toLight = holdLamp - holdPosition;
              float dist = length(toLight);
              vec3 L = toLight / max(.01, dist);
              float cone = smoothstep(.92106, .98847, dot(-L, holdAxis));
              float atten = pow(clamp(1. - dist / 16., 0., 1.), 1.45);
              float ndl = max(0., dot(normal, L));
              vec3 H = normalize(L + viewDir);
              float ndh = max(0., dot(normal, H));
              float specPow = mix(96., 6., rough * rough);
              float spotSpec = pow(ndh, specPow) * (specPow + 2.) * .072 * mix(.22, .95, 1. - rough);
              float fres = (1. - ndv); fres *= fres; fres *= fres;
              vec3 Fspec = F0 + (vec3(1.) - F0) * fres;
              vec3 spotIrrad = holdKeyColor * (holdKeyPower * cone * atten);
              vec3 spotDirect = (diffColor + Fspec * spotSpec * (1. + grain * .45)) * spotIrrad * ndl;
              float deskSpotMask = 1.;
              float deskAmbMask = 1.;
              if (holdMat.w > .05) {
                spotDirect += holdKeyColor * (holdKeyPower * cone * atten * .068 * mix(.42, 1., smoothstep(.935, .986, dot(-L, holdAxis))));
                vec2 p = holdPosition.xz - holdBookPose.xy;
                vec2 q = abs(p) - holdBookPose.zw + .075;
                float edge = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .075;
                float crevice = .990 * (1. - smoothstep(-.024, .014, edge));
                float hug = .78 * (1. - smoothstep(-.006, .072, edge));
                float shoulder = .25 * (1. - smoothstep(.008, .32, edge));
                float front = max(p.y - holdBookPose.w, 0.);
                float frontSide = 1. - smoothstep(-.08, .20 + .46 * front, abs(p.x - .20 * front) - holdBookPose.z);
                float frontTail = .54 * frontSide * exp(-.42 * front - .15 * front * front) * smoothstep(-.09, .08, p.y - holdBookPose.w);
                float rx = max(0., p.x - holdBookPose.z);
                float rightCast = smoothstep(-.08, .24, p.x - holdBookPose.z)
                  * (1. - smoothstep(-.12, .24, abs(p.y - .20 * rx) - holdBookPose.w - .30 * rx));
                float contactSh = 1. - (1. - crevice) * (1. - hug) * (1. - shoulder) * (1. - frontTail);
                deskSpotMask = (1. - rightCast) * (1. - contactSh);
                deskAmbMask = 1. - contactSh;
              }
              vec3 hemiLit = mix(vec3(.004, .004, .005), vec3(.72, .63, .50), .5 + .5 * normal.y) * .072;
              vec3 fillLit = vec3(1.0, .86, .66) * max(0., dot(normal, normalize(vec3(2.4, 5.2, 4.4)))) * .050;
              vec3 rimLit = holdRimColor * max(0., dot(normal, normalize(vec3(5.4, 3.6, -4.6)))) * .22;
              vec3 envWarmDir = normalize(vec3(-4.5, 6.5, -2.5));
              vec3 envCoolDir = normalize(vec3(7.2, 4.2, -5.5));
              vec3 envFrontDir = normalize(vec3(1.5, 2.5, 9.0));
              vec3 R = reflect(-viewDir, normal);
              float specSharp = mix(30., 2.4, rough);
              vec3 envSpec = (
                vec3(1.18, .94, .64) * pow(max(0., dot(R, envWarmDir)), specSharp) * .72 +
                vec3(.68, .82, .94) * pow(max(0., dot(R, envCoolDir)), specSharp) * .38 +
                vec3(.78, .60, .38) * pow(max(0., dot(R, envFrontDir)), max(1.8, specSharp * .55)) * .36 +
                vec3(.14, .12, .10) * (.45 + .55 * max(R.y, 0.))
              ) * envAmt;
              vec3 envDiff = (
                vec3(.34, .27, .20) * (.42 + .58 * max(normal.y, 0.)) +
                vec3(.24, .19, .14) * max(0., dot(normal, envWarmDir)) +
                vec3(.12, .14, .16) * max(0., dot(normal, envCoolDir))
              ) * envAmt;
              vec3 Fenv = F0 + (max(vec3(1. - rough), F0) - F0) * fres;
              vec3 ambientLit = diffColor * (hemiLit + fillLit + rimLit + envDiff) + Fenv * envSpec;
              if (holdMat.w > .05) ambientLit += vec3(.020, .016, .012) * holdMat.w;
              vec3 lit = spotDirect * deskSpotMask + ambientLit * deskAmbMask;
              if (holdGrainScale > .5) {
                vec2 spill = (holdPosition.xz - vec2(-.94, -.14)) * vec2(.84, .58);
                float reflected = .16 + .84 * exp(-dot(spill, spill));
                lit += vec3(.055, .038, .024) * reflected * (1. + grain * 1.9);
              }
              if (holdMat.w > .05) lit *= holdMat.w;
              outgoingLight = lit + holdEmissive;
              #include <output_fragment>`
            );
          };
          simple.customProgramCacheKey = () => "archive-hold-pbr";
          paint.set(material, { simple, emissive });
        }
        entries.push([object, material, paint.get(material).simple]);
      });
      liveHold = {
        paint, entries, lightAxis, keyColor, rimColor, keyPower, bookPoseVec,
        savedShadowEnabled: renderer.shadowMap.enabled
      };
      liveHoldActive = true;
    }

    function beginLiveHoldFrame() {
      if (!liveHold) return;
      liveHold.savedShadowEnabled = renderer.shadowMap.enabled;
      renderer.shadowMap.enabled = false;
      liveHold.keyColor.copy(keySpot.color);
      liveHold.rimColor.copy(rimLight.color);
      liveHold.keyPower.value = keySpot.intensity;
      liveHold.lightAxis.copy(keySpot.target.position).sub(keySpot.position).normalize();
      liveHold.bookPoseVec.set(bookGroup.position.x + BOARD_W * 0.5, bookGroup.position.z, BOARD_W * 0.5, BOARD_H * 0.5);
      for (const [origMat, rec] of liveHold.paint) {
        rec.simple.color.copy(origMat.color);
        if (origMat.emissive) rec.emissive.value.copy(origMat.emissive).multiplyScalar(origMat.emissiveIntensity || 0);
      }
      for (const [object, , holdMat] of liveHold.entries) object.material = holdMat;
    }

    function endLiveHoldFrame() {
      if (!liveHold) return;
      for (const [object, origMat] of liveHold.entries) object.material = origMat;
      renderer.shadowMap.enabled = liveHold.savedShadowEnabled;
    }

    function disposeLiveHold() {
      if (!liveHold) return;
      for (const rec of liveHold.paint.values()) rec.simple.dispose();
      liveHold = null;
    }

    function exitLiveHold(forceSync = false) {
      if (!liveHoldActive) return;
      if (forceSync) {
        prepareStudioLighting();
        if (activeTexUploader) { activeTexUploader.finishSync(); activeTexUploader = null; }
        if (!wave1Hydrated) {
          for (const p of wave1Prelinks) p.hydrate();
          wave1Hydrated = true;
        }
        if (coverInkUploader) {
          coverInkUploader.finishSync();
          coverInkUploader = null;
        } else {
          if (coverInkPainter) {
            while (!coverInkPainter.done) coverInkPainter.step(4096);
            stagedInkCanvases.set("1:left", coverInkPainter.canvas);
            coverInkPainter = null;
          }
          if (!coverInk.value) uploadMovingInk(coverInk, 1, "left");
        }
      }
      liveHoldActive = false;
      renderer.shadowMap.enabled = true;
      disposeLiveHold();
      if (forceSync) {
        warmSurfaces([leftBlock, coverFlyleaf], false, true, { key: false, pattern: false });
        coverVboBound = true;
      }
      lastCasterPose = null;
      keySpot.shadow.needsUpdate = true;
      renderer.shadowMap.needsUpdate = true;
    }

    async function warmOpening() {
      prepareIntroClosed();
      setCameraPose(getRestPose());
      readPalette();
      setEntranceRig({ active: true, spotMultiplier: .96, exposure: 1.03, ambientScale: .96 });
      keySpot.intensity = palette.power * entranceRig.spotMultiplier;
      renderer.toneMappingExposure = entranceRig.exposure;
      lamp.update(0, keySpot.intensity, palette, 1, .04, 1);
      prepareLiveHold();
      tick(performance.now());
      setRendering(false);

      // Hold the first full-size, lit WebGL frame through initial compositor commit (~2 rAFs, ~240ms)
      // while building the 0-shader CPU studio CubeUV map so live lamp-on starts cleanly with zero stall.
      const still = document.createElement("canvas");
      still.width = renderer.domElement.width;
      still.height = renderer.domElement.height;
      still.style.position = "absolute";
      still.style.inset = "0";
      still.getContext("2d").drawImage(renderer.domElement, 0, 0);
      webglHost.appendChild(still);
      try {
        await afterPaint();
        if (disposed) return;
        const firstPaintAt = performance.now();
        const nextRaf = () => new Promise(resolve => requestAnimationFrame(resolve));
        prepareStudioLighting();
        if (studioEnvRT?.texture) renderer.initTexture(studioEnvRT.texture);
        ui.warmClipRaster?.();
        if (ui.createMovingInkPainter && !coverInkPainter && !coverInk.value) {
          coverInkPainter = ui.createMovingInkPainter(1, "left");
        }
        // Launch all Wave-1 parallel prelinks and settle Viz Frame-0 + Dawn large-path clip raster
        // during the brief ~300ms held-still window while WebGL rendering is paused, so
        // live lamp-on and turn-forward run with zero Viz spill and zero shader-compile stall.
        const w1Batches = getWave1Batches();
        let clipCleaned = false;
        while (!disposed && (wave1LaunchIdx < w1Batches.length || performance.now() - firstPaintAt < 300)) {
          if (wave1LaunchIdx < w1Batches.length) {
            const end = Math.min(w1Batches.length, wave1LaunchIdx + 2);
            for (; wave1LaunchIdx < end; wave1LaunchIdx++) {
              const b = w1Batches[wave1LaunchIdx];
              wave1Prelinks.push(startParallelPrelink(b.roots, true, b.depth));
            }
          } else {
            if (!clipCleaned && performance.now() - firstPaintAt >= 180) {
              ui.cleanupClipRaster?.();
              clipCleaned = true;
            }
            if (coverInkPainter) {
              if (coverInkPainter.step(14)) {
                stagedInkCanvases.set("1:left", coverInkPainter.canvas);
                coverInkPainter = null;
              }
            }
          }
          await nextRaf();
        }
      } finally {
        ui.cleanupClipRaster?.();
        warming = false;
        still.remove();
      }
    }

    function setRendering(active) {
      cancelAnimationFrame(rafId);
      rafId = active ? requestAnimationFrame(tick) : 0;
      if (active) {
        previousFrame = performance.now();
        resetClock = true;
      }
    }
    if (!warming) setRendering(true);

    function resize() {
      if (disposed || stageShell.hidden) return;
      const nw = webglHost.clientWidth || 960;
      const nh = webglHost.clientHeight || 640;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (!camera.view || !camera.view.enabled) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
      }
      if (nw !== w || nh !== h || ratio !== renderer.getPixelRatio()) {
        sizeDrawingBuffer(nw, nh, ratio);
        w = nw;
        h = nh;
      }
      lamp.resize?.(ratio);
      dustInk.uniforms.ratio.value = ratio;
      turnDust?.resize(ratio);
      lockDust?.resize(ratio);
      if (evidenceStage?.group.visible) evidenceStage.pose(ui.getReplayTime?.() ?? 0, camera.position);
      if (liveHoldActive) beginLiveHoldFrame();
      emitSurfaceMatrices();
      if (edition === "portfolio" && !liveHoldActive) updateArchiveShadows();
      renderer.render(scene, camera);
      if (liveHoldActive) endLiveHoldFrame();
    }
    const sizeObserver = new ResizeObserver(() => {
      if (!warming) resize();
    });
    sizeObserver.observe(webglHost);

    function getWindowBounds() {
      if (!chapterCanEnter(ui.currentChapter) || !popupPivot.visible) return null;
      const half = WINDOW_WIDTH / 2;
      const points = [[-half,half],[half,half],[-half,-half],[half,-half]];
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (const [x,y] of points) {
        projV.set(x,WINDOW_CENTER+y,.03,1).applyMatrix4(popupPivot.matrixWorld);
        projV.applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
        if (projV.w <= 0) return null;
        const px = (.5+projV.x/(2*projV.w))*webglHost.clientWidth;
        const py = (.5-projV.y/(2*projV.w))*webglHost.clientHeight;
        left = Math.min(left,px);
        right = Math.max(right,px);
        top = Math.min(top,py);
        bottom = Math.max(bottom,py);
      }
      return {left,top,width:right-left,height:bottom-top};
    }

    return {
      getWindowBounds,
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
      appendChapterReveal: appendChapterReveal,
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
      isCoverReady: () => !liveHoldActive && Boolean(coverInk.value) && coverVboBound,
      ensureRealPBR: () => { if (liveHoldActive) exitLiveHold(true); },
      warmOpening,
      prepareChapterTurn,
      cancelChapterTurn,
      warmReadingTurn,
      warmReadingRoom,
      setRendering,
      dispose: function () {
        disposed = true;
        coverInkPainter?.dispose?.();
        turnBackInkPainter?.dispose?.();
        turnFrontInkPainter?.dispose?.();
        coverInkPainter = turnBackInkPainter = turnFrontInkPainter = null;
        while (wave1Prelinks.length) wave1Prelinks.pop().dispose();
        while (wave2APrelinks.length) wave2APrelinks.pop().dispose();
        while (wave2BPrelinks.length) wave2BPrelinks.pop().dispose();
        disposeLiveHold();
        liveHoldActive = false;
        while (deferredDisposeMats.length) deferredDisposeMats.pop().dispose();
        stagedInkCanvases.clear();
        setRendering(false);
        sizeObserver.disconnect();
        activeTween?.kill();
        if (craftsmanSig) craftsmanSig.dispose();
        papercraft.disposeStockWorker();
        cancelChapterTurn();
        coverInkPainter?.dispose();
        turnBackInkPainter?.dispose();
        turnFrontInkPainter?.dispose();
        for (const job of extraInkJobs.values()) job.painter?.dispose();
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
        if (headbandTex) textures.add(headbandTex);
        if (lamp.brushedTex) textures.add(lamp.brushedTex);
        if (whitePixelTex) textures.add(whitePixelTex);
        for (const tex of chapterInkTextures.values()) textures.add(tex);
        for (const tex of pendingInkTextures) textures.add(tex);
        for (const {texture} of rightPageUploads.values()) textures.add(texture);
        if (coverInk.value) textures.add(coverInk.value);
        if (turnInkFront.value) textures.add(turnInkFront.value);
        if (turnInkBack.value) textures.add(turnInkBack.value);
        if (bindingPrint.value) textures.add(bindingPrint.value);
        pageLattice?.textures.forEach(texture => textures.add(texture));
        if (ch2VideoTex) textures.add(ch2VideoTex);
        if (replayCanvasTexture) textures.add(replayCanvasTexture);
        [...Object.values(leftTexes), ...Object.values(rightTexes), ...Object.values(winTexes)].forEach(function (t) { textures.add(t); });
        textures.forEach(function (t) { t.dispose(); });
        if (studioEnvRT) studioEnvRT.dispose();
        keySpot.shadow.dispose();
        patternLight?.shadow.dispose();
        windowSpot?.shadow.dispose();
        evidenceStage?.dispose?.();
        renderer.dispose();
        renderer.forceContextLoss();
        webglHost.innerHTML = "";
      }
    };
  }

  function buildArchiveLamp(T, scene, light, pixelRatio, deskY) {
    const fixture = new T.Group();
    fixture.name = "archive-lamp";
    scene.add(fixture);

    // Subtle brushed anodized metal micro-grain so lamp housing reads as machined hardware at 2x zoom.
    const brushCanvas = document.createElement("canvas");
    brushCanvas.width = brushCanvas.height = 128;
    const bctx = brushCanvas.getContext("2d", { willReadFrequently: true });
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, 128, 128);
    let bSeed = 4099;
    for (let y = 0; y < 128; y++) {
      bSeed = (Math.imul(bSeed, 1664525) + 1013904223) >>> 0;
      const v = 112 + ((bSeed >>> 24) & 31);
      bctx.fillStyle = `rgb(${v},${v},${v})`;
      bctx.fillRect(0, y, 128, 1);
    }
    const brushedTex = new T.CanvasTexture(brushCanvas);
    brushedTex.wrapS = brushedTex.wrapT = T.RepeatWrapping;
    brushedTex.repeat.set(2, 2);

    const darkMetal = useExteriorShadow(T, new T.MeshStandardMaterial({
      color:0x4a3a2c, metalness:.62, roughness:.38, envMapIntensity:.62, emissive:0x6a4528,
      bumpMap:brushedTex, bumpScale:.0018
    }));
    const copper = useExteriorShadow(T, new T.MeshStandardMaterial({
      color:0xb87e51, metalness:.76, roughness:.28, envMapIntensity:.76, emissive:0x8e5027,
      bumpMap:brushedTex, bumpScale:.0014
    }));
    const lensCanvas = document.createElement("canvas");
    const lensSize = lensCanvas.width = lensCanvas.height = 64;
    const lensCtx = lensCanvas.getContext("2d", { willReadFrequently: true });
    const optic = lensCtx.createImageData(lensSize,lensSize);
    for (let y = 0; y < lensSize; y++) {
      for (let x = 0; x < lensSize; x++) {
        const u = Math.abs(2 * x / (lensSize - 1) - 1);
        const v = Math.abs(2 * y / (lensSize - 1) - 1);
        // Darken the diffuse plate where the retainer shades its four edges.
        const rim = T.MathUtils.smoothstep(Math.hypot(u ** 5,v ** 5), .34, 1.1);
        const i = 4 * (y * lensSize + x);
        optic.data[i] = 255 - 22 * rim;
        optic.data[i + 1] = 254 - 40 * rim;
        optic.data[i + 2] = 249 - 61 * rim;
        optic.data[i + 3] = 255;
      }
    }
    lensCtx.putImageData(optic,0,0);
    const lensVignette = configureTex(T,new T.CanvasTexture(lensCanvas),1,true);
    const reflector = useExteriorShadow(T, new T.MeshStandardMaterial({
      map:lensVignette, color:0xe9b479, metalness:.67, roughness:.26, envMapIntensity:.94,
      emissive:0xd48532, emissiveIntensity:.17
    }));
    const lens = new T.MeshBasicMaterial({map:lensVignette,color:0xffcf8e,toneMapped:false});
    const forward = new T.Vector3(0,-1,0);
    const direction = light.target.position.clone().sub(light.position).normalize();
    const head = new T.Group();
    head.name = "archive-lamp-head";
    head.position.copy(light.position);
    head.quaternion.setFromUnitVectors(forward,direction);
    fixture.add(head);

    const addHeadPart = (width, depth, thickness, radius, bevel, y, material) => {
      const part = new T.Mesh(createRoundedRectGeo(T,width,depth,thickness,radius,bevel),material);
      part.position.y = y;
      if (material.isMeshStandardMaterial) part.receiveShadow = true;
      head.add(part);
      return part;
    };
    function addOpticalPart(width, depth, thickness, radius, bevel, y, material) {
      const part = addHeadPart(width, depth, thickness, radius, bevel, y, material);
      const {position,uv} = part.geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        uv.setXY(i,.5 + position.getX(i) / (width + 2 * bevel),
          .5 + position.getZ(i) / (depth + 2 * bevel));
      }
      uv.needsUpdate = true;
      return part;
    }
    const shade = addHeadPart(.518,.347,.19,.076,.027,.137,darkMetal);
    const profile = shade.geometry.attributes.position;
    for (let i=0; i<profile.count; i++) {
      const taper = 1 - .24 * T.MathUtils.smoothstep(profile.getY(i),-.081,.097);
      profile.setX(i,profile.getX(i) * taper);
      profile.setZ(i,profile.getZ(i) * taper);
    }
    shade.geometry.computeVertexNormals();
    addHeadPart(.549,.369,.071,.072,.015,.042,copper);
    const reflectorPanel = addOpticalPart(.484,.305,.027,.055,.008,.013,reflector);
    addOpticalPart(.442,.263,.012,.043,.003,.004,lens);
    // Machined cooling-vent louver fins along the rear-top crown + recessed swivel collar on shade back.
    const louverGeo = createRoundedRectGeo(T, .016, .165, .014, .005, .002);
    for (const lx of [-.12, -.06, 0, .06, .12]) {
      const fin = new T.Mesh(louverGeo, copper);
      fin.position.set(lx, .232, -.005);
      fin.receiveShadow = true;
      head.add(fin);
    }
    const neckCollar = new T.Mesh(new T.CylinderGeometry(.044, .052, .052, 32), copper);
    neckCollar.position.set(0, .248, -.018);
    neckCollar.receiveShadow = true;
    head.add(neckCollar);

    const mount = new T.Vector3(-4.59, deskY, -2.17);
    const standMetal = useExteriorShadow(T, new T.MeshStandardMaterial({
      color:0x45392e,metalness:.58,roughness:.52,envMapIntensity:.56,
      emissive:0x4c3323,emissiveIntensity:.085, bumpMap:brushedTex, bumpScale:.0020
    }));
    const foot = new T.Mesh(createRoundedRectGeo(T,.56,.37,.058,.081,.011),standMetal);
    foot.name = "archive-lamp-foot";
    foot.receiveShadow = true;
    foot.position.copy(mount);
    foot.position.y += .029;
    fixture.add(foot);
    const shoe = new T.Mesh(createRoundedRectGeo(T,.213,.16,.119,.046,.012),standMetal);
    shoe.receiveShadow = true;
    shoe.position.copy(mount);
    shoe.position.y += .109;
    fixture.add(shoe);
    // Machined brass stem-ferrule collar + recessed power switch toggle strictly within foot footprint.
    const stemCollar = new T.Mesh(new T.CylinderGeometry(.038, .046, .032, 32), copper);
    stemCollar.position.set(mount.x, mount.y + .174, mount.z);
    stemCollar.receiveShadow = true;
    fixture.add(stemCollar);
    const switchPlate = new T.Mesh(createRoundedRectGeo(T, .082, .056, .010, .014, .003), copper);
    switchPlate.position.set(mount.x - .165, mount.y + .061, mount.z + .045);
    switchPlate.receiveShadow = true;
    fixture.add(switchPlate);
    const switchToggle = new T.Mesh(createRoundedRectGeo(T, .036, .024, .016, .006, .003), darkMetal);
    switchToggle.position.set(mount.x - .165, mount.y + .071, mount.z + .045);
    switchToggle.rotation.z = .18;
    switchToggle.receiveShadow = true;
    fixture.add(switchToggle);
    // Low-profile rear cord strain-relief bushing tucked cleanly behind the lamp plinth.
    const grommet = new T.Mesh(new T.CylinderGeometry(.016, .021, .036, 20), darkMetal);
    grommet.rotation.x = Math.PI / 2;
    grommet.position.set(mount.x, mount.y + .022, mount.z - .192);
    grommet.receiveShadow = true;
    fixture.add(grommet);

    const contact = new T.Mesh(new T.PlaneGeometry(.88,.63),new T.MeshBasicMaterial({
      map:createGroundAOTexture(T,128),transparent:true,opacity:.72,depthWrite:false
    }));
    contact.rotation.x = -Math.PI / 2;
    contact.position.copy(mount);
    contact.position.y += .001;
    fixture.add(contact);

    const joint = new T.Vector3();
    const elbow = new T.Vector3(mount.x + .24, .855, mount.z - .03);
    const bracket = mount.clone().add(new T.Vector3(0,.125,0));
    const linkDirection = new T.Vector3();
    const addLink = width => {
      const bar = new T.Mesh(createRoundedRectGeo(T,width,width*.75,1,width*.26,.009),darkMetal);
      bar.receiveShadow = true;
      fixture.add(bar);
      return bar;
    };
    const placeLink = (bar, from, to) => {
      bar.position.copy(from).lerp(to,.5);
      linkDirection.subVectors(from,to);
      bar.scale.y = linkDirection.length();
      bar.quaternion.setFromUnitVectors(forward,linkDirection.normalize());
    };
    const stem = addLink(.05);
    const yoke = addLink(.078);
    placeLink(stem,elbow,bracket);
    const pivot = new T.Group();
    pivot.position.copy(elbow);
    pivot.rotation.x = Math.PI / 2;
    function roundedJoint(top, bottom, width, bevel, segments) {
      const half = width / 2;
      const profile = [[0,-half],[bottom-bevel,-half],
        [bottom-bevel*.32,-half+bevel*.21],[bottom,-half+bevel*.78],
        [top,half-bevel*.78],[top-bevel*.32,half-bevel*.21],
        [top-bevel,half],[0,half]];
      return new T.LatheGeometry(profile.map(([radius,z]) => new T.Vector2(radius,z)),segments);
    }
    const pin = new T.Mesh(roundedJoint(.065,.065,.088,.009,64),darkMetal);
    pin.receiveShadow = true;
    pivot.add(pin);
    for (const side of [-1,1]) {
      const cap = new T.Mesh(roundedJoint(.059,.065,.014,.0034,64),copper);
      cap.receiveShadow = true;
      cap.position.y = .046 * side;
      cap.rotation.x = side === 1 ? 0 : Math.PI;
      pivot.add(cap);
    }
    // Knurled brass friction-tension thumbscrew on front (+z in world, +y in rotated pivot) of elbow drum.
    const knobStem = new T.Mesh(new T.CylinderGeometry(.016, .016, .026, 24), copper);
    knobStem.position.y = .062;
    knobStem.receiveShadow = true;
    pivot.add(knobStem);
    const knobHead = new T.Mesh(roundedJoint(.032,.034,.018,.0032,32),copper);
    knobHead.position.y = .078;
    knobHead.receiveShadow = true;
    pivot.add(knobHead);
    fixture.add(pivot);

    // Lens, beam and motes share the moving optical axis of the same head.
    const optics = new T.Group();
    head.add(optics);
    const mouth = .20;
    const spread = .34;
    const beamUniforms = {
      power:{value:0},
      tone:{value:new T.Color(0xffd59c)},
      beamLength:{value:1},
      mouth:{value:mouth},
      spread:{value:spread}
    };
    const beamMaterial = new T.ShaderMaterial({
      uniforms:beamUniforms, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
      vertexShader:`
        varying vec3 viewRay, surfaceNormal;
        varying float along, height;
        uniform float beamLength, mouth, spread;
        void main() {
          along = .5 - position.y;
          vec3 p = position;
          p.xz *= (mouth + spread * along * beamLength) / (mouth + spread * along);
          p.z *= mix(.60,1.,smoothstep(0.,.23,along));
          vec4 eye = modelViewMatrix * vec4(p,1.);
          viewRay = -eye.xyz;
          surfaceNormal = normalMatrix * normal;
          height = (modelMatrix * vec4(p,1.)).y;
          gl_Position = projectionMatrix * eye;
        }`,
      fragmentShader:`
        uniform float power;
        uniform vec3 tone;
        varying vec3 viewRay, surfaceNormal;
        varying float along, height;
        void main() {
          float chord = max(0., dot(normalize(viewRay),normalize(surfaceNormal)));
          float edge = smoothstep(.03,.88,chord);
          float column = smoothstep(0.,.12,along) * (1. - smoothstep(.32,1.,along));
          float landing = smoothstep(.24,.54,height);
          gl_FragColor = vec4(tone, power * edge * column * landing);
          #include <encodings_fragment>
        }`
    });
    const beam = new T.Mesh(new T.CylinderGeometry(mouth,mouth+spread,1,64,1,true),beamMaterial);
    beam.renderOrder = 2;
    beam.frustumCulled = false;
    optics.add(beam);

    const count = 280;
    const seeds = new Float32Array(count * 3);
    for (let i=0; i<count; ++i) {
      seeds.set([(i*149%count)/count,(i*73%count)/count,i*2.39996], i*3);
    }
    const grains = new T.BufferGeometry();
    grains.setAttribute("position",new T.BufferAttribute(seeds,3));
    const moteUniforms = {
      power:{value:0}, time:{value:0}, beamLength:{value:1}, mouth:{value:mouth}, spread:{value:spread},
      ratio:{value:pixelRatio}, tone:{value:new T.Color(0xffedc9)}
    };
    const motes = new T.Points(grains,new T.ShaderMaterial({
      uniforms:moteUniforms, transparent:true, depthWrite:false,
      vertexShader:`
        uniform float time, beamLength, mouth, spread, ratio;
        varying float fade, flake;
        void main() {
          flake = fract(position.z * .713);
          float along = fract(position.x + time*(.020 + flake*.012));
          float phase = position.z + .19*sin(time*.7 + position.z);
          float radial = sqrt(position.y)*(.81 + .07*cos(time*.53 + position.z));
          float reach = (mouth + spread * beamLength * along) * radial;
          vec3 p = vec3(cos(phase)*reach,-along*beamLength,sin(phase)*reach);
          p.z *= mix(.60,1.,smoothstep(0.,.23,along));
          float height = (modelMatrix * vec4(p,1.)).y;
          vec4 eye = modelViewMatrix * vec4(p,1.);
          gl_Position = projectionMatrix * eye;
          gl_PointSize = clamp((7.0 + 18.0*flake*flake)/max(.2,-eye.z),1.3,5.1)*ratio;
          fade = smoothstep(.025,.14,along) * (1.-smoothstep(.80,1.,along)) *
            smoothstep(.26,.52,height) * (1.-.32*radial) * (.62 + .38*sin(time*.8+phase)*sin(time*.8+phase));
        }`,
      fragmentShader:`
        uniform float power;
        uniform vec3 tone;
        varying float fade, flake;
        void main() {
          vec2 p = gl_PointCoord - .5;
          float edge = 1. - smoothstep(.09,.5,length(vec2(p.x,p.y*(1.15+flake*.9))));
          vec3 ink = mix(tone,vec3(.79,.44,.19),smoothstep(.22,.65,flake)*.79);
          ink = mix(ink,vec3(.58,.63,.62),smoothstep(.91,.995,flake)*.79);
          gl_FragColor = vec4(ink, edge*fade*power);
          #include <encodings_fragment>
        }`
    }));
    motes.renderOrder = 3;
    motes.frustumCulled = false;
    optics.add(motes);

    return {
      update(time,power,palette,_blend,boost,presence) {
        head.position.copy(light.position);
        direction.copy(light.target.position).sub(head.position).normalize();
        head.quaternion.setFromUnitVectors(forward,direction);
        joint.set(0,.189,0).applyQuaternion(head.quaternion).add(head.position);
        placeLink(yoke,elbow,joint);

        const lit = T.MathUtils.smoothstep(power,.08,3.25);
        const intensity = lit * presence;
        fixture.visible = lit > .006;
        optics.visible = intensity > .006;
        if (!fixture.visible) return;
        lens.color.set(0xffcf8e).lerp(light.color,.22).multiplyScalar(.50 + .50*lit);
        darkMetal.emissiveIntensity = lit*.35;
        copper.emissiveIntensity = lit*.47;

        const length = Math.min(5.1,(head.position.y-.20) / Math.max(.13,-direction.y));
        beam.position.y = -length*.5;
        beam.scale.y = length;
        beamUniforms.beamLength.value = length;
        beamUniforms.power.value = intensity * (.060 + palette.haze * .05 + boost * .04);
        beamUniforms.tone.value.set(0xf4c78f).lerp(light.color,.25);
        moteUniforms.time.value = time;
        moteUniforms.beamLength.value = length;
        moteUniforms.power.value = intensity * Math.min(0.28, 0.16 + boost * 0.06);
        moteUniforms.tone.value.set(0xffedc9).lerp(palette.dust,.38);
      },
      resize(ratio) { moteUniforms.ratio.value = ratio; },
      reflector: reflectorPanel,
      brushedTex
    };
  }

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
    const brush = haloMap.getContext("2d", { willReadFrequently: true });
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
    const bctx = beamCanvas.getContext("2d", { willReadFrequently: true });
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
    const mctx = moteMap.getContext("2d", { willReadFrequently: true });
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
