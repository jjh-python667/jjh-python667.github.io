import {
  PORTFOLIO_IMAGES,
  buildArchiveLamp,
  buildAtelierDeskProps,
  buildReadingLamp,
  configureTex,
  createBlotterTexture,
  createCoverTextures,
  createDeskTexture,
  createEndpaperTexture,
  createGroundAOTexture,
  createHeadbandTexture,
  createLeatherPebbleBump,
  createLeftPageTexture,
  createLeftPaperSheetTexture,
  createPageEdgeTexture,
  createPaperToothTexture,
  createPlatformRightPageTexture,
  createPortfolioRightTexture,
  createSilkRibbonTextures,
  createStudioEnvDataTexture,
  createStudioEnvironment,
  createTurnShadowTexture,
  createWalnutGrainBump,
  createWindowArtTexture,
  shadeBindingPrint,
  shadeDeskBookContact,
  useDensePenumbra,
  useExteriorShadow
} from "./book-shaders.js";
import {
  FOLDED_ANGLE,
  FRAME_WIDTH,
  PAGE_HEIGHT,
  PAGE_WIDTH,
  REPLAY_ASPECT,
  WINDOW_BASE_Z,
  WINDOW_CENTER,
  WINDOW_PREVIEW_DEPTH,
  WINDOW_TILT,
  WINDOW_WIDTH,
  createAdaptiveResolution,
  createArchedPageGeo,
  createBeveledBoardGeo,
  createFlatRibbonGeo,
  createPageBlockGeo,
  createRibbonFlex,
  createRoundedRectGeo,
  keepRibbonAboveBoard,
  pageCrown,
  weightedCoverCurve
} from "./book-physics.js";
import {
  buildChapter4NotebookStand,
  buildChapter5TimelineSteps,
  buildCinnabarSeal,
  buildGildedButterfly,
  buildCraftVolvelleDial,
  buildCraftsmanParticles,
  buildEvidenceStage,
  buildIsolationChamber,
  buildPageSliderTrack,
  buildPapercraftSculpture,
  createBindingPrintTexture,
  createPageLattice,
  makePaperDust,
  windowStock
} from "./book-papercraft.js";
import {
  bindBookPointerEvents,
  createDragVelocityTracker,
  detectPageCornerGrab,
  updateBookPointer
} from "./book-interactions.js";
import { DARKROOM } from "./book-optics.js";
import { furniture } from "./book-reliefs.js";
import { createBookVideoTexture, createCraftsmanAudio, syncChapter2Media } from "./book-audio.js";

class FrameBudgetScheduler {
  deadline = Infinity;

  run(task, frameDeadline = Infinity, maxSliceMs = 2.5) {
    this.deadline = Math.min(performance.now() + maxSliceMs, frameDeadline);
    try {
      if (this.hasTime()) task(this);
    } finally {
      this.deadline = Infinity;
    }
  }

  hasTime() {
    return performance.now() < this.deadline;
  }
}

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
        "我是人工智能专业的大一学生，专注可审计的 AI 工作流与系统原型：先理清怎样核对与容错，再逐步实现和验证。"
      ],
      "bullets": [
        [
          "遇 429 自动换路，同号全程可查",
          "JJH Builds 平台 · 路由短冷却、独立审批检查点与 official 用量入账"
        ],
        [
          "单舱熔断隔离，其余实例零波及",
          "Rust 12-Crate 隔离原型 · Win32 JobObject、独占锁与 VM 快照边界"
        ],
        [
          "边缘门户上线，44 项测试跑通",
          "Deal Hunter · Cloudflare Workers + D1 · 24 项响应式交互验收通过"
        ]
      ]
    },
    {
      "index": 2,
      "num": "02",
      "title": "JJH Builds",
      "lead": "我大一搭建的本地 AI 工作平台。",
      "paragraphs": [
        "第 3 步模型路由选中通道 A，第 1 次尝试返回 429 触发短冷却；第 4 步沿原追踪号记录换路至备用通道 B（此时请求尚未完成）；第 5 步通道 B 返回 200，第 6 步按 official 用量落盘回执。"
      ],
      "foot": "429 限流换路回放 · 通道 A 429 → 通道 B 200"
    },
    {
      "index": 3,
      "num": "03",
      "title": "隔离架构",
      "lead": "把多环境隔离、虚拟机边界与故障回滚拆成三层。",
      "bullets": [
        [
          "L1 · Rust 12-Crate 进程沙箱",
          "Win32 JobObject、独占 Profile 锁与 AES-GCM 凭证保护，锁死单实例越界。"
        ],
        [
          "L2 · 虚拟机强隔离快照边界",
          "按快照基线（#vm-base-01）切分出口与磁盘，故障不跨舱扩散。"
        ],
        [
          "L3 · env-03 单舱熔断隔离",
          "拖拉右页红签或点击拱洞，观察 03 号舱独立熔断并回滚，其余 2 舱 0 波及。"
        ]
      ],
      "foot": "三层隔离架构 · trace_id = iso-03"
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
      kicker: "CHAPTER 02 · ROUTE REPLAY",
      lead: "以 429 限流换路回放对照全链路：第 3 步通道 A 返回 429，第 4 步记录换路至通道 B（结果待回），第 5 步由通道 B 返回 200。",
      bullets: [
        ["第 1 次尝试", "模型路由选中通道 A，返回 HTTP 429，通道进入短冷却。"],
        ["第 2 次尝试", "同一追踪号立刻切换至备用通道 B，返回 HTTP 200。"],
        ["账本对账", "route_attempts 保留两次尝试，usage_source = official。"],
        ["回执留痕", "单条追踪号贯通路由尝试、状态切换与最终落盘记录。"]
      ],
      foot: "429 限流换路 · 10.8s 静音短片",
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
        ["输入参数", "短冷却刚结束 15 秒，恢复窗口 30 秒，满额权重 0.15。"],
        ["恢复系数", "min(1.0, max(0.0, 15 ÷ 30)) = 0.5（第 30 秒达 1.0）。"],
        ["冷却项贡献", "0.15 × 0.5 = 0.075，状态 recovering，到 30 秒拿满 0.15。"],
        ["评分边界", "该时间窗用于平台内部评分，实际恢复看下一次请求回执。"]
      ],
      foot: "公开源码 · route_health.py#L106-L109",
      windowTag: "点击视窗进入 · 交互式数据走一遍",
      pullHint: "向右拉动拉页进入 · 429 冷却恢复走读"
    },
    {
      index: 4,
      num: "04",
      title: "公开模块",
      kicker: "CHAPTER 04 · RUNNABLE MODULES",
      lead: "将动态能力雷达升维与后端构建指纹抽成可本地运行、带自动化测试的独立模块仓 platform-module-examples，与公开仓互为对照。",
      bullets: [
        ["动态能力雷达", "Node.js 22.18+ · 320×320 坐标系呈现七维逐步升到十维。"],
        ["后端构建指纹", "Python 3.11+ · 结合 Git 提交与源码原始字节校验构建身份。"],
        ["公开仓文档", "含源码快照、同源主题工作原理、数据架构与路由回放。"],
        ["独立图谱页", "全站关系见项目网络页，从属层级见平台结构树（书内不嵌套）。"]
      ],
      foot: "公开证据 · platform-module-examples · MIT",
      windowTag: "点击视窗进入 · 模块运行命令与入口",
      pullHint: "向右拉动拉页进入 · 模块命令与公开入口"
    }
  ];

  export const COVER_INK_BANDS = 72;

  var threePromise = null;
  export function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = new URL("../vendor/three-0.149.0.min.js", import.meta.url).href;
      s.async = true;
      s.onload = function () {
        s.remove();
        if (window.THREE) resolve(window.THREE);
        else reject(new Error("THREE not found"));
      };
      s.onerror = function () {
        s.remove();
        reject(new Error("Failed to load Three.js UMD"));
      };
      document.head.appendChild(s);
    }).catch(error => {
      threePromise = null;
      throw error;
    });
    return threePromise;
  }

  export async function awaitFonts(edition) {
    if (!document.fonts) return;
    if (edition === "portfolio") {
      // Load secondary weights non-blocking in the background; only wait briefly for the two primary weights.
      [500, 700].forEach(w => { document.fonts.load(w + ' 32px "Noto Serif SC"', "工匠卷首自述").catch(() => {}); });
      const primary = Promise.all([400, 600].map(weight =>
        document.fonts.load(weight + ' 32px "Noto Serif SC"', "工匠卷首自述")));
      await Promise.race([
        primary.catch(() => {}),
        new Promise(resolve => setTimeout(resolve, 1400))
      ]);
      return;
    }
    await Promise.race([
      document.fonts.ready.catch(() => {}),
      new Promise(resolve => setTimeout(resolve, 1800))
    ]);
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
    scene.background = new THREE.Color(edition === "portfolio" ? 0x070606 : 0x060608);
    scene.fog = new THREE.FogExp2(scene.background, edition === "portfolio" ? 0.022 : 0.032);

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

    const queryTier = (() => {
      try {
        const t = new URLSearchParams(location.search).get("tier");
        return t === "high" || t === "mid" || t === "low" || t === "software" ? t : "";
      } catch { return ""; }
    })();
    const hintPerfTier = queryTier || document.documentElement?.dataset?.archivePerfTier || "";
    var renderer = new THREE.WebGLRenderer({
      canvas: ui.context?.canvas, context: ui.context,
      antialias: hintPerfTier !== "software", powerPreference: "high-performance"
    });
    const detectGpuTier = ctx => {
      // The head probe defaults to high even for integrated GPUs. Refine that default here.
      if (queryTier || hintPerfTier === "mid" || hintPerfTier === "low" || hintPerfTier === "software") {
        return hintPerfTier;
      }
      try {
        const dbg = ctx.getExtension("WEBGL_debug_renderer_info");
        const raw = String((dbg ? ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "") || ctx.getParameter(ctx.RENDERER) || "");
        if (/swiftshader|llvmpipe|subzero|software|basic render|mesa offscreen/i.test(raw)) return "software";
        if (/intel\(r\)\s*(uhd|hd)\s*graphics|intel\s+(uhd|hd)\s+graphics|mali-|adreno|powervr/i.test(raw)) return "low";
        // Integrated laptop GPUs (Iris Xe / AMD Vega-680M-780M / base Apple Retina / MX-GTX1650) run silky at mid-tier pixel & shadow budgets.
        if (/iris(\(r\))?\s*(xe|plus|pro)?|intel\(r\)\s*arc\(tm\)\s*graphics|amd\s+radeon\(tm\)\s+graphics|radeon\s+vega|radeon\s+[67][68]0m|geforce\s+(mx|gtx\s*(9|105|165))|apple\s+m[1-4](?!\s*(pro|max|ultra))/i.test(raw)) return "mid";
        if (/apple\s+gpu/i.test(raw) && (window.devicePixelRatio || 1) >= 2 && (navigator.hardwareConcurrency || 8) <= 10) return "mid";
      } catch {}
      if ((navigator.hardwareConcurrency || 8) <= 4 && (navigator.deviceMemory || 8) <= 4) return "low";
      if ((navigator.hardwareConcurrency || 8) <= 6 && (window.devicePixelRatio || 1) >= 2) return "mid";
      return "high";
    };
    const gpuTier = detectGpuTier(renderer.getContext());
    let shadowsAllowed = gpuTier !== "software";
    if (stageShell?.dataset && (gpuTier === "software" || gpuTier === "low")) stageShell.dataset.perfTier = "low";
    if (edition === "portfolio") renderer.debug.checkShaderErrors = false;
    function sizeDrawingBuffer(width, height, ratio) {
      renderer.setDrawingBufferSize(width, height, ratio);
      renderer.domElement.style.width = width + "px";
      renderer.domElement.style.height = height + "px";
    }
    const maxDpr = gpuTier === "software" ? 0.72 : gpuTier === "low" ? 1.05 : gpuTier === "mid" ? 1.5 : 2;
    const pixelCap = gpuTier === "software" ? 0.8e6 : gpuTier === "low" ? 1.15e6 : gpuTier === "mid" ? 2.25e6 : Infinity;
    function computeNativeRatio(viewW, viewH) {
      const base = Math.min(window.devicePixelRatio || 1, maxDpr);
      if (!Number.isFinite(pixelCap) || viewW <= 0 || viewH <= 0) return base;
      const capRatio = Math.sqrt(pixelCap / (viewW * viewH));
      return Math.max(0.75, Math.min(base, Math.round(capRatio * 100) / 100));
    }
    let nativeRatio = computeNativeRatio(w, h);
    const adaptiveResolution = edition === "portfolio"
      ? createAdaptiveResolution({
          minRatio: gpuTier === "software" ? 0.6 : gpuTier === "low" ? 0.78 : 0.85,
          floorRatio: gpuTier === "software" ? 0.52 : gpuTier === "low" ? 0.68 : 0.75,
          slowMs: gpuTier === "high" ? 36 : gpuTier === "mid" ? 30 : 26,
          severeMs: gpuTier === "high" ? 60 : gpuTier === "mid" ? 52 : 46,
          minResizeGap: gpuTier === "high" ? 1200 : gpuTier === "mid" ? 1400 : 1000,
          downStep: gpuTier === "high" ? 0.2 : 0.15
        })
      : null;
    const frameBudget = new FrameBudgetScheduler();
    sizeDrawingBuffer(w, h, nativeRatio);
    renderer.shadowMap.enabled = shadowsAllowed;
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
    var hemi = new THREE.HemisphereLight(edition === "portfolio" ? DARKROOM.hemisphere : 0xf7ecd8, 0x070606, edition === "portfolio" ? DARKROOM.fill : 0.22);
    scene.add(hemi);

    var keySpot = new THREE.SpotLight(edition === "portfolio" ? DARKROOM.key : 0xffe0b2, edition === "portfolio" ? DARKROOM.power : 3.9, 18, edition === "portfolio" ? DARKROOM.cone : Math.PI * 0.27, edition === "portfolio" ? DARKROOM.penumbra : 0.72, edition === "portfolio" ? DARKROOM.decay : 1.32);
    // V4: Hero brushed-brass conical lamp sweeps gracefully into the upper-left-front above the left page,
    // brightly illuminating the front face of all 5 snow-ivory halftone walls while casting crisp diagonal lace shadows!
    var defaultSpotPos = edition === "portfolio" ? new THREE.Vector3(-2.18, 2.38, 0.36) : new THREE.Vector3(-1.60,2.08,-1.16);
    keySpot.position.copy(defaultSpotPos);
    var defaultSpotTarget = edition === "portfolio" ? new THREE.Vector3(.38, .28, -.08) : new THREE.Vector3(.18,.22,.12);
    keySpot.target.position.copy(defaultSpotTarget);
    keySpot.castShadow = shadowsAllowed;
    keySpot.shadow.autoUpdate = edition !== "portfolio";
    const keyShadowDim = gpuTier === "software" ? 512 : gpuTier === "low" ? 768 : gpuTier === "mid" ? 1024 : 2048;
    keySpot.shadow.mapSize.width = keyShadowDim;
    keySpot.shadow.mapSize.height = keyShadowDim;
    keySpot.shadow.camera.near = 0.35;
    keySpot.shadow.camera.far = 12;
    keySpot.shadow.bias = edition === "portfolio" ? -0.00010 : -0.00018;
    keySpot.shadow.normalBias = edition === "portfolio" ? 0.0009 : .008;
    keySpot.shadow.radius = edition === "portfolio" ? DARKROOM.penumbraRadius : 1.15;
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
      patternLight.castShadow = shadowsAllowed;
      patternLight.shadow.autoUpdate = false;
      const shadowCamera = patternLight.shadow.camera;
      shadowCamera.near = 0.4;
      shadowCamera.far = 6.5;
      // Leave the entire stock and the shadow-receiving page plus a filter guard band inside.
      shadowCamera.left = -2.36;
      shadowCamera.right = 2.36;
      shadowCamera.top = 2.36;
      shadowCamera.bottom = -2.36;
      const patShadowDim = gpuTier === "software" ? 768 : gpuTier === "low" ? 768 : gpuTier === "mid" ? 1536 : 2048;
      patternLight.shadow.mapSize.set(patShadowDim, patShadowDim);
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
    let walnutBump = null;
    let leatherBump = null;
    if (edition === "portfolio") {
      walnutBump = createWalnutGrainBump(THREE, maxAniso);
      leatherBump = createLeatherPebbleBump(THREE, maxAniso);
      whitePixelTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      whitePixelTex.encoding = THREE.sRGBEncoding;
      whitePixelTex.needsUpdate = true;
      desk.position.set(0, -0.034, 0.2);
      desk.material.color.set(0xffffff);
      desk.material.bumpMap = walnutBump;
      desk.material.bumpScale = 0.0022;
      desk.material.roughness = 0.36;
      desk.material.metalness = 0.22;
      desk.material.envMapIntensity = 0.68;
      tableEdge = new THREE.Mesh(
        new THREE.BoxGeometry(9.2, 0.07, 0.16),
        new THREE.MeshStandardMaterial({
          map: whitePixelTex, color: 0x1b120d, roughness: 0.26, metalness: 0.26, envMapIntensity: 0.55,
          bumpMap: walnutBump, bumpScale: 0.0014
        })
      );
      tableEdge.position.set(0, -0.055, 2.05);
      tableEdge.scale.set(1.35, 0.7, 1);
      tableEdge.receiveShadow = true;
      tableEdge.castShadow = true;
      scene.add(tableEdge);
      // V14 Subtle brushed-brass inlay molding inset along the front walnut desk edge
      const deskBrassTrim = new THREE.Mesh(
        new THREE.BoxGeometry(9.18, 0.010, 0.018),
        useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
          color: 0xc99c4a, roughness: 0.26, metalness: 0.88, envMapIntensity: 1.4
        }))
      );
      deskBrassTrim.position.set(0, 0.030, 0.074);
      tableEdge.add(deskBrassTrim);
      rimLight.color.setHex(0xa6cee6);
      rimLight.position.set(5.4, 1.84, -5.1);
      rimLight.intensity = 0.26;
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
        power: num("--key-power", 3.9) * (edition === "portfolio" ? 1.08 : 1),
        haze: num("--haze", 0.14),
        rimPower: num("--rim-power", 0.45),
        // 2850 K tungsten adapted to a warm-white camera balance.
        key: new THREE.Color(edition === "portfolio" ? DARKROOM.key : value("--scene-key") || "#ffda9e"),
        rim: new THREE.Color(edition === "portfolio" ? "#a6cee6" : value("--lamp-rim") || "#9bbad1"),
        paper: new THREE.Color(value("--archive-paper") || "#faf4e6"),
        cloth: new THREE.Color(value("--archive-cloth") || (edition === "portfolio" ? "#1b0a0a" : "#17171b")),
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
    let leftPaperSheetTex = edition === "portfolio" ? null : createLeftPaperSheetTexture(THREE, maxAniso);
    const bindingPrint = {value: null};
    const rightPrint = {value:0};
    const leafRightPrint = {value:0};
    function setRightPrint(progress, index) {
      rightPrint.value = index >= 1 && index <= 4 ? THREE.MathUtils.clamp(progress,0,1) : 0;
      if (rightPrint.value && edition === "portfolio") ensureBindingPrint();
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
    function loadPlateImages(chapter, load) {
      Promise.all(PORTFOLIO_IMAGES[chapter].map(([,src]) => {
        const img = new Image();
        img.src = new URL("../img/" + src, import.meta.url).href;
        return img.decode().then(() => { images[src] = img; }, () => {});
      })).then(() => { load.ready = true; });
    }
    function loadChapterPlates() {
      if (plateLoads.size) return;
      for (const chapter of Object.keys(PORTFOLIO_IMAGES)) {
        const index = Number(chapter);
        // Chapters 3 & 4 right pages host 3D origami mechanisms on clean archival paper (worker still serves on request).
        if (index === 3 || index === 4) continue;
        const load = { ready: false, worker: papercraft.requestRightPage(index), fallbackAt: performance.now() + 1800 };
        plateLoads.set(index, load);
        if (!load.worker) loadPlateImages(index, load);
      }
    }
    function prepareChapter(ci) {
      if (rightTexes[ci]) return;
      const ch = activeChapters[ci];
      if (!ui.onSurfaceMatrices) leftTexes[ci] = createLeftPageTexture(THREE, ch, maxAniso, edition);
      if (edition === "portfolio") {
        if (PORTFOLIO_IMAGES[ci] && ci !== 3 && ci !== 4) {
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
    var BLOCK_T = edition === "portfolio" ? 0.188 : 0.24;
    var COVER_T = 0.082;
    var BOARD_W = PAGE_W + 0.14;
    var BOARD_H = PAGE_H + 0.16;
    var COVER_Y_CLOSED = COVER_T + BLOCK_T + COVER_T / 2;
    var COVER_Y_OPEN = COVER_T / 2;

    var bookGroup = new THREE.Group();
    bookGroup.position.set(-PAGE_W / 2, 0.016, 0);
    scene.add(bookGroup);

    var coverClothMat = new THREE.MeshStandardMaterial({
      color: edition === "portfolio" ? 0x1b0a0a : 0x16171d,
      bumpMap: leatherBump,
      bumpScale: leatherBump ? 0.0055 : 0,
      roughness: edition === "portfolio" ? 0.62 : 0.62,
      metalness: edition === "portfolio" ? 0.06 : 0.14,
      envMapIntensity: edition === "portfolio" ? 0.42 : 0.85
    });
    var goldFoilMat = new THREE.MeshStandardMaterial({
      color: 0xe2b968,
      roughness: 0.185,
      metalness: 0.92,
      envMapIntensity: 1.62
    });
    if (edition === "portfolio") {
      // X6 + V14: Anisotropic 24K brushed-gold sheen along raised gilded spine bands, corner guards, clasps & desk props.
      goldFoilMat.onBeforeCompile = shader => {
        shader.vertexShader = "varying vec3 foilLocalPos;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>", "#include <begin_vertex>\nfoilLocalPos = position;"
        );
        shader.fragmentShader = "varying vec3 foilLocalPos;\n" + shader.fragmentShader.replace(
          "#include <output_fragment>",
          "float fEdge = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normalize(normal))), 0.0, 1.0), 2.1);\n" +
          "float fBrush = 0.78 + 0.22 * sin(foilLocalPos.y * 140.0 + foilLocalPos.x * 70.0);\n" +
          "outgoingLight += vec3(0.54, 0.39, 0.16) * fEdge * fBrush * 0.65;\n" +
          "#include <output_fragment>"
        );
      };
      goldFoilMat.customProgramCacheKey = () => "spine-aniso-foil-v14";
    }
    var pageEdgeMat = new THREE.MeshStandardMaterial({
      map: pageEdgeTex,
      bumpMap: edition === "portfolio" ? paperTooth : null,
      bumpScale: edition === "portfolio" ? .0010 : 0,
      roughness: edition === "portfolio" ? .36 : .88,
      metalness: edition === "portfolio" ? 0.48 : 0.02,
      envMapIntensity: edition === "portfolio" ? 1.12 : 0.35
    });
    if (edition === "portfolio") {
      // V14 Burnished 24K Gold-Leaf Fore-Edge Anisotropic Shimmer across the 5 folded signatures
      pageEdgeMat.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <output_fragment>",
          "vec3 gV = normalize(vViewPosition);\n" +
          "vec3 gN = normalize(normal);\n" +
          "float gHalf = clamp(dot(gN, normalize(gV + vec3(-0.36, 0.78, 0.50))), 0.0, 1.0);\n" +
          "float gGlint = pow(gHalf, 10.0) * 0.34 + pow(1.0 - clamp(abs(dot(gV, gN)), 0.0, 1.0), 2.5) * 0.16;\n" +
          "outgoingLight += vec3(0.84, 0.64, 0.24) * gGlint;\n" +
          "#include <output_fragment>"
        );
      };
      pageEdgeMat.customProgramCacheKey = () => "gilded-edge-shimmer-v14";
    }
    var endpaperMat = new THREE.MeshStandardMaterial({
      map: endpaperTex,
      bumpMap: edition === "portfolio" ? paperTooth : null,
      bumpScale: edition === "portfolio" ? 0.0010 : 0,
      roughness: 0.80,
      metalness: 0.08,
      envMapIntensity: 0.55
    });
    const coverTime = {value:0};
    const coverFoilSweep = { value: new THREE.Vector3(0.5, 0.5, 0.0) };
    var frontCoverFaceMat = new THREE.MeshStandardMaterial({
      map: coverMaps.map,
      roughnessMap: coverMaps.roughnessMap || null,
      metalnessMap: coverMaps.metalnessMap || null,
      bumpMap: coverMaps.bumpMap || null,
      bumpScale: edition === "portfolio" ? 0.0068 : 0.008,
      roughness: edition === "portfolio" ? 0.58 : 1,
      metalness: edition === "portfolio" ? 0.08 : 1,
      envMapIntensity: edition === "portfolio" ? 0.62 : 1.45
    });
    if (edition === "portfolio" && coverMaps.foilMask) {
      // X4 + V14: 24K Gold-Leaf Embossed Filigree Glint + Subtle Hand-Burnished Calfskin Satin Fresnel Clearcoat
      frontCoverFaceMat.onBeforeCompile = shader => {
        shader.uniforms.coverFoilMask = { value: coverMaps.foilMask };
        shader.uniforms.coverFoilSweep = coverFoilSweep;
        shader.uniforms.coverTime = coverTime;
        shader.fragmentShader = "uniform float coverTime;\nuniform sampler2D coverFoilMask;\nuniform vec3 coverFoilSweep;\n" +
          shader.fragmentShader.replace(
            "#include <output_fragment>",
            "#ifdef USE_MAP\n" +
            "vec3 cV = normalize(vViewPosition);\n" +
            "vec3 cN = normalize(normal);\n" +
            "float cFresnel = pow(1.0 - clamp(abs(dot(cV, cN)), 0.0, 1.0), 1.9);\n" +
            // Hand-oiled Florentine leather micro-sheen at grazing light angles
            "outgoingLight += vec3(0.18, 0.08, 0.05) * cFresnel * 0.24;\n" +
            "float wm = texture2D(coverFoilMask, vUv).r;\n" +
            "if (wm > 0.02) {\n" +
            "  float band = exp(-pow((vUv.x * 0.82 + vUv.y * 0.24 - coverFoilSweep.x) * 2.9, 2.0));\n" +
            "  float glint = wm * (0.14 + (0.58 * cFresnel + 0.92 * band) * (0.45 + 0.65 * coverFoilSweep.y));\n" +
            "  float ribbon = abs(vUv.x+.23*vUv.y - mod(coverTime*.48,1.86)+.22);\n" +
            "  glint += wm*coverFoilSweep.z*(1.-smoothstep(.0,.092,ribbon))*1.34;\n" +
            "  outgoingLight += vec3(1.0, 0.80, 0.40) * glint;\n" +
            "}\n" +
            "#endif\n#include <output_fragment>"
          );
      };
      frontCoverFaceMat.customProgramCacheKey = () => "cover-oblique-foil-v14";
    }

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

    /* V12 Woven crimson-ivory-gold chevron silk headbands (堵头布), center kettle-stitch binding threads & twin heirloom silk bookmark ribbons */
    let headbandTex = null;
    let openBindingGroup = null;
    let closedHeadbands = null;
    if (edition === "portfolio") {
      headbandTex = createHeadbandTexture(THREE, maxAniso);
      const headbandMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
        map: headbandTex, bumpMap: paperTooth, bumpScale: paperTooth ? 0.0014 : 0,
        roughness: 0.78, metalness: 0.05, envMapIntensity: 0.30
      }));
      // Closed-cover headbands tucked neatly inside the closed spine throat
      closedHeadbands = new THREE.Group();
      const closedHbGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.16, 20);
      closedHbGeo.rotateZ(Math.PI / 2);
      for (const side of [-1, 1]) {
        const hb = new THREE.Mesh(closedHbGeo, headbandMat);
        hb.position.set(0.064, COVER_T + BLOCK_T * 0.56, side * (PAGE_H / 2 + 0.003));
        hb.scale.set(1.0, 1.32, 0.85);
        hb.receiveShadow = true;
        closedHeadbands.add(hb);
      }
      bookGroup.add(closedHeadbands);

      // Open-spread heirloom binding details: braided crimson-ivory-gold woven headbands + sewn valley crease + 5 kettle-stitch linen threads
      openBindingGroup = new THREE.Group();
      openBindingGroup.visible = false;
      const openHbGeo = new THREE.CylinderGeometry(0.017, 0.017, 0.235, 24);
      openHbGeo.rotateZ(Math.PI / 2);
      const hbCoreMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
        color: 0x160f0b, roughness: 0.90, metalness: 0.02
      }));
      const hbCavityGeo = new THREE.CylinderGeometry(0.030, 0.030, 0.21, 16);
      hbCavityGeo.rotateZ(Math.PI / 2);
      for (const side of [-1, 1]) {
        // Dark recessed spine hollow backing under the woven headband roll
        const cav = new THREE.Mesh(hbCavityGeo, hbCoreMat);
        cav.position.set(0.0, COVER_T + BLOCK_T * 0.48, side * (PAGE_H / 2 + 0.004));
        cav.scale.set(1.0, 1.72, 0.72);
        openBindingGroup.add(cav);
        // Braided crimson-ivory-gold chevron silk headband roll seated cleanly below the draping ribbon arch (matches rise1_c_71!)
        const hb = new THREE.Mesh(openHbGeo, headbandMat);
        hb.position.set(0.0, COVER_T + BLOCK_T - 0.014, side * (PAGE_H / 2 + 0.005));
        hb.scale.set(1.0, 1.05, 0.90);
        hb.castShadow = hb.receiveShadow = true;
        openBindingGroup.add(hb);
        // Delicate gilt cord fillet tucked along the outer lip of the woven headband (never intersects draping ribbons)
        const bead = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0036, 0.228, 12), goldFoilMat);
        bead.rotation.z = Math.PI / 2;
        bead.position.set(0.0, COVER_T + BLOCK_T - 0.007, side * (PAGE_H / 2 + 0.017));
        openBindingGroup.add(bead);
      }
      // Deep center sewn-gutter crease shadow strip + 5 waxed-linen kettle-stitch binding threads (中缝锁线)
      const gutterCrease = new THREE.Mesh(
        new THREE.PlaneGeometry(0.058, PAGE_H - 0.02),
        useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
          color: 0x2a1f16, roughness: 0.94, metalness: 0.0, transparent: true, opacity: 0.54, depthWrite: false
        }))
      );
      gutterCrease.rotation.x = -Math.PI / 2;
      gutterCrease.position.set(0.0, COVER_T + BLOCK_T + 0.0042, 0);
      openBindingGroup.add(gutterCrease);
      const stitchMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
        color: 0xe9ddc4, roughness: 0.72, metalness: 0.04, envMapIntensity: 0.42
      }));
      const stitchGeo = new THREE.CapsuleGeometry
        ? new THREE.CapsuleGeometry(0.0036, 0.068, 4, 8)
        : new THREE.CylinderGeometry(0.0036, 0.0036, 0.072, 8);
      stitchGeo.rotateX(Math.PI / 2);
      for (const sz of [-1.42, -0.72, 0.0, 0.72, 1.42]) {
        const stitch = new THREE.Mesh(stitchGeo, stitchMat);
        stitch.position.set(-0.002, COVER_T + BLOCK_T + 0.0058, sz);
        stitch.receiveShadow = true;
        openBindingGroup.add(stitch);
      }
      bookGroup.add(openBindingGroup);
    }

    /* Sculpted Imperial Oxblood-Crimson Silk Grosgrain Bookmark Ribbon (双道泥金织边 · 尾端织金「工」印 · 燕尾剪口) + Companion Antique-Gold Ribbon & Brass Charm */
    const silkMaps = edition === "portfolio" ? createSilkRibbonTextures(THREE, maxAniso) : null;
    var ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.46, COVER_T + 0.048, PAGE_H / 2 - 0.06),
      new THREE.Vector3(0.49, COVER_T + 0.024, BOARD_H / 2 + 0.008),
      new THREE.Vector3(0.55, 0.024, BOARD_H / 2 + 0.095),
      new THREE.Vector3(0.66, 0.010, BOARD_H / 2 + 0.195),
      new THREE.Vector3(0.80, 0.008, BOARD_H / 2 + 0.275),
      new THREE.Vector3(0.94, 0.007, BOARD_H / 2 + 0.305)
    ]);
    var ribbonGeo = edition === "portfolio"
      ? createFlatRibbonGeo(THREE, ribbonCurve, 44, 0.039, true, { twist: 0.10, notchDepth: 0.092 })
      : (() => { const g = new THREE.TubeGeometry(ribbonCurve, 20, 0.016, 8, false); g.scale(1.6, 0.25, 1.0); return g; })();
    const ribbonHoverUniform = { value: 0 };
    const applySilkSheen = (mat, isGoldCompanion = false) => {
      mat.onBeforeCompile = shader => {
        shader.uniforms.uSilkHover = ribbonHoverUniform;
        shader.vertexShader = "varying vec2 vSilkUv;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>", "#include <begin_vertex>\nvSilkUv = uv;"
        );
        shader.fragmentShader = "varying vec2 vSilkUv;\nuniform float uSilkHover;\n" + shader.fragmentShader.replace(
          "#include <output_fragment>",
          "vec3 sV = normalize(vViewPosition);\n" +
          "vec3 sN = normalize(normal);\n" +
          "float sFres = pow(1.0 - clamp(abs(dot(sV, sN)), 0.0, 1.0), 2.3);\n" +
          // Restrained anisotropic velvet-silk specular band (keeps deep imperial oxblood rich under direct desk spotlight!)
          "float sHalf = clamp(dot(sN, normalize(sV + vec3(-0.32, 0.84, 0.42))), 0.0, 1.0);\n" +
          "float sSatin = pow(sHalf, 16.0) * 0.22 + pow(sHalf, 4.5) * 0.07;\n" +
          "float selvedge = 1.0 - smoothstep(0.05, 0.14, min(vSilkUv.x, 1.0 - vSilkUv.x));\n" +
          "vec3 sheenTone = " + (isGoldCompanion ? "vec3(0.68, 0.50, 0.20)" : "vec3(0.36, 0.06, 0.05)") + ";\n" +
          "vec3 giltEdge = vec3(0.84, 0.64, 0.26) * selvedge * (0.22 + 0.36 * sHalf);\n" +
          "outgoingLight += sheenTone * (sSatin + sFres * 0.24) + giltEdge + vec3(0.34, 0.20, 0.08) * uSilkHover * 0.28;\n" +
          "#include <output_fragment>"
        );
      };
      mat.customProgramCacheKey = () => isGoldCompanion ? "silk-ribbon-gold" : "silk-ribbon-crimson";
      useExteriorShadow(THREE, mat);
    };
    var ribbonMat = new THREE.MeshStandardMaterial({
      color: edition === "portfolio" ? 0xffffff : 0xb88b3a,
      map: silkMaps ? silkMaps.mainMap : null,
      bumpMap: silkMaps ? silkMaps.bumpMap : null,
      bumpScale: silkMaps ? 0.0024 : 0,
      roughness: edition === "portfolio" ? 0.58 : 0.42,
      metalness: edition === "portfolio" ? 0.10 : 0.58,
      emissive: edition === "portfolio" ? 0x160203 : 0x000000,
      emissiveIntensity: edition === "portfolio" ? 0.10 : 0,
      envMapIntensity: edition === "portfolio" ? 0.72 : 1.15,
      side: THREE.DoubleSide
    });
    if (edition === "portfolio") applySilkSheen(ribbonMat, false);
    var ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.castShadow = true;
    ribbonMesh.receiveShadow = edition === "portfolio";
    bookGroup.add(ribbonMesh);

    // Open-book twin silk bookmark ribbons: Main Imperial Oxblood Swallowtail (draping cleanly OVER tailband -> right walnut strip ABOVE dock)
    // + Companion Antique-Gold Thread Ribbon (sweeping left walnut strip ABOVE dock with sculpted octagonal brass weight charm!)
    let gutterRibbon = null;
    let gutterFlex = null;
    let companionRibbon = null;
    let companionFlex = null;
    let bookmarkCharm = null;
    let bookmarkCharmBase = null;
    let bookmarkHitTargets = [];
    let hoveringBookmark = false;
    if (edition === "portfolio") {
      backBoardGeo.computeBoundingBox();
      const ribbonSupport = backBoardGeo.boundingBox.clone().translate(backBoard.position);
      keepRibbonAboveBoard(ribbonGeo, ribbonSupport);

      const gutterCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.005, COVER_T + BLOCK_T - 0.002, -PAGE_H / 2 + 0.005),
        new THREE.Vector3(0.014, COVER_T + BLOCK_T + 0.007, -1.08),
        new THREE.Vector3(0.009, COVER_T + BLOCK_T + 0.007, 0.10),
        new THREE.Vector3(0.019, COVER_T + BLOCK_T + 0.009, 1.24),
        new THREE.Vector3(0.032, COVER_T + BLOCK_T + 0.014, PAGE_H / 2 + 0.004),
        new THREE.Vector3(0.068, COVER_T + BLOCK_T * 0.48, PAGE_H / 2 + 0.056),
        new THREE.Vector3(0.128, COVER_T + 0.016, BOARD_H / 2 + 0.018),
        new THREE.Vector3(0.245, 0.022, BOARD_H / 2 + 0.072),
        new THREE.Vector3(0.405, 0.011, BOARD_H / 2 + 0.112),
        new THREE.Vector3(0.575, 0.009, BOARD_H / 2 + 0.128)
      ]);
      gutterRibbon = new THREE.Mesh(
        createFlatRibbonGeo(THREE, gutterCurve, 56, 0.041, true, { twist: 0.10, notchDepth: 0.098 }),
        ribbonMat
      );
      gutterRibbon.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
      gutterRibbon.geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage);
      gutterRibbon.geometry.computeBoundingSphere();
      gutterRibbon.geometry.boundingSphere.radius += .06;
      gutterFlex = createRibbonFlex(gutterRibbon.geometry);
      gutterRibbon.castShadow = true;
      gutterRibbon.receiveShadow = true;
      gutterRibbon.visible = false;
      bookGroup.add(gutterRibbon);

      // Slender companion antique-gold silk thread ribbon draping gracefully left along walnut strip with sculpted octagonal brass weight charm!
      const companionMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: silkMaps.companionMap,
        bumpMap: silkMaps.bumpMap,
        bumpScale: 0.0020,
        roughness: 0.50,
        metalness: 0.28,
        emissive: 0x181004,
        emissiveIntensity: 0.10,
        envMapIntensity: 0.85,
        side: THREE.DoubleSide
      });
      applySilkSheen(companionMat, true);
      const companionCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.006, COVER_T + BLOCK_T - 0.002, -PAGE_H / 2 + 0.005),
        new THREE.Vector3(-0.013, COVER_T + BLOCK_T + 0.006, -0.82),
        new THREE.Vector3(-0.010, COVER_T + BLOCK_T + 0.006, 0.42),
        new THREE.Vector3(-0.020, COVER_T + BLOCK_T + 0.009, 1.32),
        new THREE.Vector3(-0.030, COVER_T + BLOCK_T + 0.013, PAGE_H / 2 + 0.004),
        new THREE.Vector3(-0.062, COVER_T + BLOCK_T * 0.46, PAGE_H / 2 + 0.056),
        new THREE.Vector3(-0.118, COVER_T + 0.016, BOARD_H / 2 + 0.018),
        new THREE.Vector3(-0.225, 0.020, BOARD_H / 2 + 0.068),
        new THREE.Vector3(-0.355, 0.010, BOARD_H / 2 + 0.102),
        new THREE.Vector3(-0.465, 0.009, BOARD_H / 2 + 0.115)
      ]);
      const companionGeo = createFlatRibbonGeo(THREE, companionCurve, 48, 0.020, false, { miter: true, twist: -0.08, notchDepth: 0.055 });
      companionGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);
      companionGeo.attributes.normal.setUsage(THREE.DynamicDrawUsage);
      companionGeo.computeBoundingSphere();
      companionGeo.boundingSphere.radius += .06;
      companionRibbon = new THREE.Mesh(companionGeo, companionMat);
      companionRibbon.castShadow = true;
      companionRibbon.receiveShadow = true;
      companionRibbon.visible = false;
      bookGroup.add(companionRibbon);

      // Sculpted octagonal antique-brass bookmark charm (压书铜佩) linked cleanly onto the companion silk ribbon tip!
      bookmarkCharm = new THREE.Group();
      const charmBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.039, 0.012, 8), goldFoilMat);
      charmBody.scale.set(0.84, 1, 1.28);
      charmBody.castShadow = charmBody.receiveShadow = true;
      const charmCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.0135, 8),
        useExteriorShadow(THREE, new THREE.MeshStandardMaterial({ color: 0x6b1414, roughness: 0.46, metalness: 0.16 }))
      );
      charmCore.scale.set(0.84, 1, 1.24);
      const jumpRing = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0034, 8, 18), goldFoilMat);
      jumpRing.rotation.x = Math.PI / 2;
      jumpRing.position.set(0, 0.002, -0.048);
      bookmarkCharm.add(charmBody, charmCore, jumpRing);
      const tipPt = companionGeo.userData.tipPoint || new THREE.Vector3(-0.465, 0.009, BOARD_H / 2 + 0.115);
      const tipTan = companionGeo.userData.tipTangent || new THREE.Vector3(-0.96, 0, 0.24);
      bookmarkCharmBase = new THREE.Vector3(tipPt.x + tipTan.x * 0.044, 0.009, tipPt.z + tipTan.z * 0.044);
      bookmarkCharm.position.copy(bookmarkCharmBase);
      bookmarkCharm.rotation.y = Math.atan2(tipTan.x, tipTan.z);
      bookmarkCharm.visible = false;
      bookGroup.add(bookmarkCharm);

      companionFlex = createRibbonFlex(companionGeo, (dx, dy) => {
        if (!bookmarkCharm || !bookmarkCharmBase) return;
        bookmarkCharm.position.set(bookmarkCharmBase.x + dx, bookmarkCharmBase.y + dy * 0.55, bookmarkCharmBase.z);
        bookmarkCharm.rotation.z = -dx * 2.2;
      });
      bookmarkHitTargets = [gutterRibbon, companionRibbon, charmBody, charmCore];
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
      roughness: edition === "portfolio" ? 0.78 : 0.92,
      metalness: 0.0,
      envMapIntensity: 0.28,
      bumpMap: paperTooth,
      bumpScale: paperTooth ? 0.0014 : 0
    });
    const interiorGround = { value: 0 };
    const paperShadowSpread = { value: 0 };
    const stationaryInkActive = { value: 0 };
    const stationaryInkLeft = { value: null };
    const stationaryInkRight = { value: null };
    const stationaryRevealLeft = { value: 1 };
    const stationaryRevealRight = { value: 1 };
    let stationaryInkTimeline = null;
    let inkHandoverPending = false;
    let preprojectSettledInk = false;
    let roomRevealGate = null;
    if (edition === "portfolio") {
      rightBlockTopMat.onBeforeCompile = shader => {
        shadeBindingPrint(shader, bindingPrint, rightPrint);
        if (edition !== "portfolio") return;
        shader.uniforms.interiorGround = interiorGround;
        shader.fragmentShader = "uniform float interiorGround;\n" + shader.fragmentShader.replace(
          "#include <output_fragment>",
          "outgoingLight = mix(outgoingLight, outgoingLight * vec3(.55,.46,.36) + vec3(.06,.04,.025), interiorGround);\n#include <output_fragment>"
        );
        shadeStationaryInk(shader, stationaryInkRight, stationaryRevealRight, 0, 1, 0, 1, 1);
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
      roughness: edition === "portfolio" ? 0.78 : 0.92,
      metalness: 0.0,
      envMapIntensity: 0.28,
      bumpMap: paperTooth,
      bumpScale: paperTooth ? 0.0014 : 0
    });
    if (pageLattice) {
      leftBlockTopMat.onBeforeCompile = shader =>
        shadeStationaryInk(shader, stationaryInkLeft, stationaryRevealLeft, .16 / PAGE_W, 1 - .21 / PAGE_W, .17 / PAGE_H, 1 - .17 / PAGE_H, -1);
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
    const coverFurniture = edition === "portfolio" ? furniture(THREE, BOARD_W, BOARD_H, COVER_T * .5 + .006) : null;
    if (coverFurniture) coverPivot.add(coverFurniture);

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
    const coverInkReveal = { value: 1 };
    const turnInkFront = { value: null, chapter: 0 };
    const turnInkBack = { value: null, chapter: 0 };
    const turnRevealFront = { value: 1 };
    const turnRevealBack = { value: 1 };
    const stagedInkCanvases = new Map();
    const chapterInkTextures = new Map();
    const pendingInkTextures = new Set();

    function usesStationaryTurnInk() {
      return edition === "portfolio" && useHtmlSurfaces;
    }

    function chapterInkKey(chapter, side, earlier = false) {
      return chapter + ":" + side + (chapter === 5 && side === "right" && earlier ? ":earlier" : "");
    }

    function bindStationaryTurnInk(earlier) {
      stationaryInkLeft.value = chapterInkTextures.get(chapterInkKey(staticLeftChapter, "left")) ?? null;
      stationaryInkRight.value = chapterInkTextures.get(chapterInkKey(staticRightChapter, "right", earlier)) ?? null;
    }

    // Compress the shoulder before ink is laid down. Sampling the existing tooth
    // texture at paper scale keeps the flecks stationary through page deformation.
    const stockResponse = `
      // Preserve the white point while keeping shadow density in the toe.
      float paperGain = mix(.478,.57,smoothstep(.17,.64,outgoingLight.g));
      #ifdef USE_BUMPMAP
        paperGain *= 1. + (texture2D(bumpMap, vUv * 1.75).r - .52) * .84;
      #endif
      outgoingLight *= paperGain / (1. + .086*max(outgoingLight.g,0.));
    `;

    // Page-local coordinates keep contact and spill registered during orbit and drag.
    const reliefLight = {value: new THREE.Vector4()};
    const lanternLight = {value: new THREE.Vector3()};
    const sandboxInk = {value:new THREE.Vector2()};
    const piercedVault = {value: null};
    const cityLight={value:new THREE.Vector4()};
    function shadePageFootprints(shader, right) {
      shader.uniforms.reliefLight = reliefLight;
      shader.uniforms.lanternLight = lanternLight;
      shader.uniforms.sandboxInk=sandboxInk;
      shader.uniforms.piercedVault=piercedVault;
      shader.uniforms.cityLight=cityLight;
      shader.vertexShader = "varying vec2 pageXZ;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", "#include <begin_vertex>\npageXZ = position.xz;");
      shader.fragmentShader = `varying vec2 pageXZ;
        uniform vec4 reliefLight;
        uniform vec3 lanternLight;
        uniform vec4 cityLight;
        uniform vec2 sandboxInk;
        uniform sampler2D piercedVault;
      ` + shader.fragmentShader.replace("#include <output_fragment>", `
        ${stockResponse}
        // A small amount of paper-to-paper bounce in the reading area
        // lets the black ink remain legible where the cone falls away.
        float reserve = 1.-smoothstep(.04,.32,outgoingLight.g);
        float inner = (1.-smoothstep(1.0,1.34,abs(pageXZ.x)))
                    * (1.-smoothstep(1.48,1.94,abs(pageXZ.y)));
        outgoingLight += diffuseColor.rgb * vec3(.054,.045,.033) * reserve * inner;
        float spineGap = ${(PAGE_W/2).toFixed(4)} + pageXZ.x * ${right ? "1." : "-1."};
        outgoingLight *= mix(.41,1.,smoothstep(0.,.135,spineGap));
        ${right ? `
          if(sandboxInk.x>.001){
            vec2 d=(pageXZ-vec2(.0,.94))*vec2(.84,3.9);
            float base=max(0.,1.-dot(d,d));
            vec2 aperture=vec2(.5+pageXZ.x*.436,.15-(pageXZ.y-.86)*.65);
            float star=1.-smoothstep(.22,.79,texture2D(piercedVault,aperture,-.85).g);
            float fuse=sandboxInk.y*smoothstep(.07,.36,d.x);
            outgoingLight+=mix(vec3(.014,.17,.135),vec3(.77,.048,.009),fuse)
              *sandboxInk.x*base*base*(.25+.86*star);
          }
          vec2 hinge = vec2(abs(pageXZ.x),pageXZ.y - reliefLight.y);
          float heel = (reliefLight.z<1.1 && reliefLight.z>1.) ? .115*pow(min(1.,hinge.x/1.06),2.) : 0.;
          float foot = length(vec2(max(0.,hinge.x-reliefLight.z),hinge.y + heel + .018));
          outgoingLight *= 1.-.78*reliefLight.x*(1.-smoothstep(.0,.084,foot));
          vec2 rose = (hinge-vec2(1.05,0.))*vec2(2.9,3.85);
          float blush = max(0.,1.-dot(rose,rose));
          outgoingLight += diffuseColor.rgb*vec3(.23,.024,.014)*blush*blush*reliefLight.w;
        ` : `
          if(lanternLight.z>.001){
            vec4 axial=(vec4(pageXZ.x)-vec4(-.90,-.50,-.08,.35))*4.;
            vec4 crossway=(vec4(pageXZ.y)-vec4(1.3,1.17,1.348,1.20))*3.5;
            vec4 falloff=max(vec4(0.),1.-axial*axial-crossway*crossway);
            outgoingLight+=vec3(.36,.10,.018)*dot(falloff*falloff,cityLight)*lanternLight.z;
          }
          vec2 lampGap = (pageXZ-lanternLight.xy)*vec2(2.26,2.02);
          float lightPool = max(0.,1.-dot(lampGap,lampGap));
          outgoingLight += diffuseColor.rgb*vec3(.43,.116,.027)*lightPool*lightPool*lanternLight.z;
        `}
        #include <output_fragment>`);
    }

    function shadeStationaryInk(shader, ink, revealUniform, left, right, bottom, top, sweepDir = 1) {
      shadePageFootprints(shader, sweepDir > 0);
      shader.uniforms.stationaryInk = ink;
      shader.uniforms.stationaryInkActive = stationaryInkActive;
      shader.uniforms.stationaryInkReveal = revealUniform;
      shader.uniforms.stationaryInkSweepDir = { value: sweepDir };
      shader.uniforms.stationaryInkBounds = {
        value: new THREE.Vector4(left, 1 / (right - left), bottom, 1 / (top - bottom))
      };
      shader.vertexShader = "uniform vec4 stationaryInkBounds;\nvarying vec2 stationaryInkUv;\n" +
        shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
          stationaryInkUv = (uv - stationaryInkBounds.xz) * stationaryInkBounds.yw;`);
      shader.fragmentShader = "uniform sampler2D stationaryInk;\nuniform float stationaryInkActive;\nuniform float stationaryInkReveal;\nuniform float stationaryInkSweepDir;\nvarying vec2 stationaryInkUv;\n" +
        shader.fragmentShader.replace("#include <output_fragment>", `
          if (stationaryInkActive > .5) {
            vec2 inside = step(vec2(0.), stationaryInkUv) * step(stationaryInkUv, vec2(1.));
            float inPage = inside.x * inside.y;
            if (inPage > .5) {
              vec4 ink = texture2D(stationaryInk, stationaryInkUv, -.65);
              float rev = clamp(stationaryInkReveal, 0., 1.);
              float sharpAlpha = ink.a;
              float wetAlpha = 0.;
              vec3 inkRgb = ink.rgb;
              float inkCoverage = sharpAlpha;
              float goldAmt = 0.;
              if (rev < .995) {
                vec4 wetInk = texture2D(stationaryInk, stationaryInkUv, 1.55);
                wetAlpha = wetInk.a;
                if (max(sharpAlpha, wetAlpha) > .003) {
                  // V9.5 Anisotropic mulberry-fiber Xuan-paper capillary bloom -> crisp Songti snap + brushed gold meniscus
                  vec2 fGrid = stationaryInkUv * vec2(18., 54.);
                  vec2 fId = floor(fGrid);
                  vec2 fFrac = fract(fGrid);
                  fFrac = fFrac * fFrac * (3. - 2. * fFrac);
                  float f00 = fract(sin(dot(fId, vec2(127.1, 311.7))) * 43758.5453);
                  float f10 = fract(sin(dot(fId + vec2(1., 0.), vec2(127.1, 311.7))) * 43758.5453);
                  float f01 = fract(sin(dot(fId + vec2(0., 1.), vec2(127.1, 311.7))) * 43758.5453);
                  float f11 = fract(sin(dot(fId + vec2(1., 1.), vec2(127.1, 311.7))) * 43758.5453);
                  float fiber = mix(mix(f00, f10, fFrac.x), mix(f01, f11, fFrac.x), fFrac.y);
                  float fineGrain = fract(sin(dot(floor(stationaryInkUv * vec2(150., 220.)), vec2(269.5, 183.3))) * 43758.5453);
                  float xuanNoise = fiber * .72 + fineGrain * .28;
                  float coord = stationaryInkSweepDir > 0.
                    ? ((1. - stationaryInkUv.x) * .62 + (1. - stationaryInkUv.y) * .38)
                    : (stationaryInkUv.x * .62 + (1. - stationaryInkUv.y) * .38);
                  float front = rev * 1.38 - .18;
                  float bloomEnv = smoothstep(coord - .26 + xuanNoise * .13, coord + .02 + xuanNoise * .07, front);
                  float crispEnv = smoothstep(coord - .10 + xuanNoise * .07, coord + .11 + xuanNoise * .04, front);
                  float bleedAlpha = wetAlpha * bloomEnv * (1. - crispEnv) * .56;
                  float coreAlpha = sharpAlpha * smoothstep(0., .88, bloomEnv * .42 + crispEnv * .58);
                  inkCoverage = clamp(max(coreAlpha, bleedAlpha), 0., 1.);
                  inkRgb = mix(wetInk.rgb * vec3(1.12, 1.02, .88), ink.rgb, crispEnv);
                  float meniscus = exp(-pow((front - (coord + xuanNoise * .055)) * 6.4, 2.)) * smoothstep(.03, .16, rev) * (1. - smoothstep(.87, .996, rev));
                  goldAmt = max(sharpAlpha, wetAlpha * .74) * meniscus * 1.18;
                } else {
                  inkCoverage = 0.;
                }
              }
              if (inkCoverage > .003 || goldAmt > .003) {
                // Invertible perceptual-sRGB HDR ink compositing: V16 24K hot-foil molten-gold leading meniscus -> razor-sharp pine-soot ink!
                vec3 posLight = max(outgoingLight, vec3(0.));
                vec3 bgPercep = pow(posLight / (posLight + vec3(.58)), vec3(1. / 2.2));
                float bgLum = max(bgPercep.r, max(bgPercep.g, bgPercep.b));
                vec3 inkPercep = inkRgb * mix(vec3(.12), bgPercep, .88);
                vec3 giltPercep = vec3(.93, .69, .26) * mix(.72, 1.14, smoothstep(.20, .82, bgLum));
                float strokeMask = clamp(max(inkCoverage, goldAmt * .92), 0., 1.);
                vec3 strokeColor = mix(inkPercep, giltPercep, clamp(goldAmt * .94, 0., .94));
                vec3 resPercep = mix(bgPercep, strokeColor, strokeMask);
                vec3 linRes = pow(clamp(resPercep, 0., .9985), vec3(2.2));
                outgoingLight = (.58 * linRes) / max(vec3(1.) - linRes, vec3(.0015));
              }
            }
          }
          #include <output_fragment>`);
    }

    function uploadMovingInk(ink, chapter, side, earlier = false) {
      const key = chapterInkKey(chapter, side, earlier);
      if (!ui.paintMovingInk || ink.key === key) return;
      let tex = chapterInkTextures.get(key);
      if (!tex) {
        const canvas = stagedInkCanvases.get(key) || ui.paintMovingInk(chapter, side, earlier);
        stagedInkCanvases.delete(key);
        tex = configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, false);
        renderer.initTexture(tex);
        chapterInkTextures.set(key, tex);
      }
      ink.value = tex;
      ink.chapter = chapter;
      ink.key = key;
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

    function shadeMovingInk(shader, ink, revealUniform, left, right, bottom, top, reverse = false) {
      shader.uniforms.movingInk = ink;
      shader.uniforms.movingInkReveal = revealUniform;
      shader.uniforms.movingInkBounds = {
        value: new THREE.Vector4(left, 1 / (right - left), bottom, 1 / (top - bottom))
      };
      shader.vertexShader = "attribute float inkU;\nuniform vec4 movingInkBounds;\nvarying vec2 inkUv;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", `#include <begin_vertex>
        inkUv = vec2((inkU - movingInkBounds.x) * movingInkBounds.y,
          (uv.y - movingInkBounds.z) * movingInkBounds.w);`
      );
      shader.fragmentShader = "varying vec2 inkUv;\nuniform sampler2D movingInk;\nuniform float movingInkReveal;\n" +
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
          vec2 inkInside = step(vec2(0.), inkUv) * step(inkUv, vec2(1.));
          float inInkPage = inkInside.x * inkInside.y${reverse ? " * (gl_FrontFacing ? 0. : 1.)" : ""};
          if (inInkPage > .5) {
            vec4 ink = texture2D(movingInk, inkUv, -.78 * inkOblique - .28);
            float sharpAlpha = ink.a;
            sharpAlpha += .26 * inkOblique * sharpAlpha * (1. - sharpAlpha);
            float rev = clamp(movingInkReveal, 0., 1.);
            float inkCoverage = sharpAlpha;
            vec3 inkRgb = ink.rgb;
            float goldAmt = 0.;
            if (rev < .995) {
              vec4 wetInk = texture2D(movingInk, inkUv, 1.55);
              float wetAlpha = wetInk.a;
              if (max(sharpAlpha, wetAlpha) > .003) {
                // V9.5 Xuan-paper pine-soot capillary bloom -> razor-sharp Songti crystallization + gilt meniscus!
                vec2 fGrid = inkUv * vec2(18., 54.);
                vec2 fId = floor(fGrid);
                vec2 fFrac = fract(fGrid);
                fFrac = fFrac * fFrac * (3. - 2. * fFrac);
                float f00 = fract(sin(dot(fId, vec2(127.1, 311.7))) * 43758.5453);
                float f10 = fract(sin(dot(fId + vec2(1., 0.), vec2(127.1, 311.7))) * 43758.5453);
                float f01 = fract(sin(dot(fId + vec2(0., 1.), vec2(127.1, 311.7))) * 43758.5453);
                float f11 = fract(sin(dot(fId + vec2(1., 1.), vec2(127.1, 311.7))) * 43758.5453);
                float fiber = mix(mix(f00, f10, fFrac.x), mix(f01, f11, fFrac.x), fFrac.y);
                float fineGrain = fract(sin(dot(floor(inkUv * vec2(150., 220.)), vec2(269.5, 183.3))) * 43758.5453);
                float xuanNoise = fiber * .72 + fineGrain * .28;
                float waveCoord = (1. - inkUv.y) * .58 + inkUv.x * .42;
                float front = rev * 1.40 - .18;
                float bloomEnv = smoothstep(waveCoord - .26 + xuanNoise * .14, waveCoord + .02 + xuanNoise * .08, front);
                float crispEnv = smoothstep(waveCoord - .10 + xuanNoise * .07, waveCoord + .11 + xuanNoise * .04, front);
                float bleedAlpha = wetAlpha * bloomEnv * (1. - crispEnv) * .60;
                float coreAlpha = sharpAlpha * smoothstep(0., .88, bloomEnv * .40 + crispEnv * .60);
                inkCoverage = clamp(max(coreAlpha, bleedAlpha), 0., 1.);
                inkRgb = mix(wetInk.rgb * vec3(1.12, 1.02, .88), ink.rgb, crispEnv);
                float meniscus = exp(-pow((front - (waveCoord + xuanNoise * .055)) * 6.2, 2.)) * smoothstep(.03, .16, rev) * (1. - smoothstep(.87, .996, rev));
                goldAmt = max(sharpAlpha, wetAlpha * .76) * meniscus * 1.18;
              } else {
                inkCoverage = 0.;
              }
            }
            if (inkCoverage > .003 || goldAmt > .003) {
              // Invertible perceptual-sRGB HDR ink compositing: V16 24K liquid-gold meniscus -> charcoal & cinnabar!
              vec3 posLight = max(outgoingLight, vec3(0.));
              vec3 bgPercep = pow(posLight / (posLight + vec3(.58)), vec3(1. / 2.2));
              float bgLum = max(bgPercep.r, max(bgPercep.g, bgPercep.b));
              vec3 inkPercep = inkRgb * mix(vec3(.12), bgPercep, .88);
              vec3 giltPercep = vec3(.93, .69, .26) * mix(.72, 1.14, smoothstep(.20, .82, bgLum));
              float strokeMask = clamp(max(inkCoverage, goldAmt * .92), 0., 1.);
              vec3 strokeColor = mix(inkPercep, giltPercep, clamp(goldAmt * .94, 0., .94));
              vec3 resPercep = mix(bgPercep, strokeColor, strokeMask);
              vec3 linRes = pow(clamp(resPercep, 0., .9985), vec3(2.2));
              outgoingLight = (.58 * linRes) / max(vec3(1.) - linRes, vec3(.0015));
            }
          }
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
            float backlit = smoothstep(-.22, .72, -incidence);
            float grazing = 1. - smoothstep(.02, .74, abs(incidence));
            // 90gsm stock scatters most at the crest, with weaker transmission through the sheet.
            float sssBack = pow(clamp(dot(geometry.viewDir,-directLight.direction+geometry.normal*.35),0.,1.),2.8);
            float scatter = (.42 * backlit + .15 * grazing + .52 * sssBack) * (${transmittance});
            paperTransmission = min(directLight.color, vec3(2.4)) * vec3(1., .81, .54) * scatter;
          #endif`
        )
      );
      shader.fragmentShader = shader.fragmentShader.replace("#include <output_fragment>", `
        ${stockResponse}
        float foldDistance = ${distance};
        float crest = exp(-foldDistance * foldDistance / .016);
        float shoulder = exp(-foldDistance * foldDistance / .095);
        vec3 pearlCrest = vec3(1., .95, .82) * (.056 * crest + .075 * crest * crest);
        vec3 transmitted = paperTransmission * (.12 + .42 * crest + .38 * shoulder);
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
      flyMat.roughness = 0.68;
      flyMat.side = THREE.DoubleSide;
      flyMat.emissive = new THREE.Color(0xd8c4a4);
      flyMat.emissiveIntensity = 0.012;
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
        shadeMovingInk(shader, coverInk, coverInkReveal, u1, u0, v0, 1 - v0, true);
      };
      flyMat.customProgramCacheKey = () => "cover-curl";
      useDensePenumbra(THREE, flyMat, { noDirShadow: true });
      coverFlyleaf = new THREE.Mesh(flyleafGeo, flyMat);
      coverFlyleaf.castShadow = coverFlyleaf.receiveShadow = true;
      coverFlyleaf.visible = false;
      coverFlyleaf.userData.curl = { segsX, segsZ, bandCount: COVER_INK_BANDS };
      const flyStride = segsX + 1;
      const coverThickness = 0.044;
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
      const edgeRadius = .009;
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
        emissive: 0xa88862, emissiveIntensity: 0.01, side: THREE.DoubleSide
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
      coverInkReveal.value = THREE.MathUtils.smoothstep(angle, .30, .95);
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
      // V12 Symmetric 4-Corner Brass Protectors: match the two outer corners of the back hardcover board as well!
      if (edition === "portfolio") {
        const backGuard = new THREE.Mesh(guardGeometry, goldFoilMat);
        backGuard.position.set(BOARD_W - .006, COVER_T / 2, side * (BOARD_H / 2 - .006));
        backGuard.scale.z = side;
        backGuard.receiveShadow = true;
        if (guardPinGeo) {
          for (const [px, pz] of [[-0.165, -0.011], [-0.011, -0.165]]) {
            const pin = new THREE.Mesh(guardPinGeo, goldFoilMat);
            pin.position.set(px, guardDepth * 0.5 + 0.0085, pz);
            pin.receiveShadow = true;
            backGuard.add(pin);
          }
        }
        bookGroup.add(backGuard);
      }
    }
    /* Bookbinder French-joint spine hinge groove fillet + V14 Sculpted 24K Brushed-Brass Fore-Edge Book Clasps & Peripheral Museum Desk Props */
    let atelierDeskProps = null;
    if (edition === "portfolio") {
      const hingeGroove = new THREE.Mesh(
        createRoundedRectGeo(THREE, 0.014, BOARD_H - 0.09, 0.006, 0.005, 0.002),
        coverClothMat
      );
      hingeGroove.position.set(0.096, COVER_T / 2 + 0.001, 0);
      hingeGroove.receiveShadow = true;
      coverPivot.add(hingeGroove);

      // Twin heirloom brushed-brass fore-edge clasp plates with dome rivets (锁书铜扣) along z = ±0.88!
      const claspPlateGeo = createRoundedRectGeo(THREE, 0.145, 0.135, 0.014, 0.022, 0.004);
      const claspTongueGeo = createRoundedRectGeo(THREE, 0.048, 0.098, 0.022, 0.012, 0.004);
      for (const cz of [-0.88, 0.88]) {
        const frontClasp = new THREE.Group();
        const fPlate = new THREE.Mesh(claspPlateGeo, goldFoilMat);
        fPlate.position.set(BOARD_W - 0.072, COVER_T / 2 + 0.004, cz);
        fPlate.receiveShadow = true;
        const fLip = new THREE.Mesh(claspTongueGeo, goldFoilMat);
        fLip.position.set(BOARD_W + 0.006, 0, cz);
        fLip.receiveShadow = true;
        frontClasp.add(fPlate, fLip);
        if (guardPinGeo) {
          for (const rz of [-0.036, 0.036]) {
            const rivet = new THREE.Mesh(guardPinGeo, goldFoilMat);
            rivet.position.set(BOARD_W - 0.098, COVER_T / 2 + 0.013, cz + rz);
            frontClasp.add(rivet);
          }
        }
        coverPivot.add(frontClasp);

        const backClasp = new THREE.Mesh(claspPlateGeo, goldFoilMat);
        backClasp.position.set(BOARD_W - 0.072, COVER_T + 0.003, cz);
        backClasp.receiveShadow = true;
        bookGroup.add(backClasp);
      }

      // Museum collector's desk vignette props: Ebony & 24K-Gold Nib Fountain Pen on Brass Rest + Rosewood Cinnabar Seal Inkpad Box
      atelierDeskProps = buildAtelierDeskProps(THREE, desk.position.y, goldFoilMat, walnutBump);
      scene.add(atelierDeskProps);
    }

    var coverHitTargets = [frontCoverBoard, frontCoverFace];

    /* ---------- Curved Content-Carrying Turning Leaf (V9 Razor-Thin 75gsm Inextensible Cotton Sheet) ---------- */
    const leafSegsX = edition === "portfolio" ? 96 : 64;
    const leafSegsZ = edition === "portfolio" ? 56 : 18;
    const leafHalfThickness = edition === "portfolio" ? .0014 : .0024;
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
      map: rightTexes[1] || null, roughness: edition === "portfolio" ? 0.66 : 0.90, metalness: 0.0, envMapIntensity: 0.30,
      bumpMap: paperTooth, bumpScale: paperTooth ? 0.0009 : 0
    });
    var leafBackMat = new THREE.MeshStandardMaterial({
      map: edition === "portfolio" && ui.onSurfaceMatrices ? leftPaperSheetTex : leftTexes[1] || null,
      roughness: edition === "portfolio" ? 0.66 : 0.90, metalness: 0.0, envMapIntensity: 0.30,
      bumpMap: paperTooth, bumpScale: paperTooth ? 0.0009 : 0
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
            "float gutterAO = mix(.44, 1., smoothstep(0., .075, leafGutter));\n" +
            "outgoingLight *= gutterAO;\n" +
            "#include <output_fragment>"
          );
          shadePaperTransmission(shader, THREE.ShaderChunk.lights_fragment_begin, "paperRidge.x", "1.");
          if (isFront) {
            shadeMovingInk(shader, turnInkFront, turnRevealFront, 0, 1, 0, 1);
          } else {
            shadeMovingInk(shader, turnInkBack, turnRevealBack, .16 / PAGE_W, 1 - .21 / PAGE_W, .17 / PAGE_H, 1 - .17 / PAGE_H);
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
    turnPivot.position.set(0.02, COVER_T + BLOCK_T + 0.009, 0);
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
      color: edition === "portfolio" ? 0xf8ebd2 : 0xdac29e,
      roughness: edition === "portfolio" ? 0.34 : 0.67,
      metalness: edition === "portfolio" ? 0.28 : 0,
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
        edgeOut.normalize().multiplyScalar(edition === "portfolio" ? 0.00085 : 0.0012);
        const o = i * 9;
        edgePositions[o] = fx;
        edgePositions[o + 1] = fy;
        edgePositions[o + 2] = fz;
        edgePositions[o + 3] = (fx + bx) * 0.5 + edgeOut.x;
        edgePositions[o + 4] = (fy + by) * 0.5 + (edition === "portfolio" ? 0.00035 : 0);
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
    const leafCrown = new Float32Array(leafSegsX + 1);
    const leafCrownSlope = new Float32Array(leafSegsX + 1);
    const leafStiffness = new Float32Array(leafSegsX + 1);
    const leafStiffnessSlope = new Float32Array(leafSegsX + 1);
    if (edition === "portfolio") for (let col = 0; col <= leafSegsX; col++) {
      const u = col / leafSegsX;
      const uc = Math.max(.004, u);
      const distance = 1 - u;
      const free = 1 - distance ** 3;
      leafCrown[col] = pageCrown(u);
      leafCrownSlope[col] = .044 * Math.cos(uc ** .78 * Math.PI) * Math.PI * .78 * uc ** -.22;
      leafStiffness[col] = free * free;
      leafStiffnessSlope[col] = 6 * free * distance * distance;
    }
    // Pre-allocated scratch buffers & column LUTs for zero-GC fast V9 inextensible elastica integration
    const elasticaX = new Float32Array((leafSegsZ + 1) * stride);
    const elasticaY = new Float32Array((leafSegsZ + 1) * stride);
    const elasticaCrownAngle = new Float32Array(leafSegsX + 1);
    const elasticaUPrev = new Float32Array(leafSegsX + 1);
    const elasticaFree = new Float32Array(leafSegsX + 1);
    const elasticaUOuter = new Float32Array(leafSegsX + 1);
    const elasticaSWave = new Float32Array(leafSegsX + 1);
    const elasticaSinU = new Float32Array(leafSegsX + 1);
    if (edition === "portfolio") {
      for (let col = 0; col <= leafSegsX; col++) {
        elasticaCrownAngle[col] = Math.atan2(leafCrownSlope[col], PAGE_W);
        const uPrev = col > 0 ? (col - 0.5) / leafSegsX : 0;
        elasticaUPrev[col] = uPrev;
        elasticaFree[col] = THREE.MathUtils.smoothstep(uPrev, 0.0, 0.26);
        elasticaUOuter[col] = uPrev * uPrev;
        elasticaSWave[col] = Math.sin(uPrev * Math.PI * 0.96) - 0.34 * Math.sin(uPrev * Math.PI * 1.92);
        elasticaSinU[col] = Math.sin(uPrev * Math.PI);
      }
    }

    function applyLeafBend(bendAmount, travel = 0, cornerBias = 1, isForward = true) {
      const fp = leafFrontGeo.attributes.position;
      const bp = leafBackGeo.attributes.position;
      if (edition !== "portfolio") {
        for (let col = 0; col <= leafSegsX; col++) {
          const u = col / leafSegsX;
          const x = PAGE_W * u - Math.abs(bendAmount) * u * u * .14;
          const curl = (Math.sin(u * Math.PI) + Math.sin(u * Math.PI * 2) * .14) * bendAmount;
          for (let row = 0; row <= leafSegsZ; row++) {
            const front = row * stride + col;
            const back = row * stride + leafSegsX - col;
            fp.setXY(front, x, frontBase[front * 3 + 1] + curl);
            bp.setXY(back, x, backBase[back * 3 + 1] + curl);
          }
        }
        fp.needsUpdate = bp.needsUpdate = true;
        leafFrontGeo.computeVertexNormals();
        leafBackGeo.computeVertexNormals();
        updateLeafEdge(fp, bp);
        return;
      }

      // V9 True Arc-Length-Preserving Inextensible Thin-Paper Elastica (75gsm handmade cotton rag):
      // Integrates exact world-space (Xw, Yw) from sewn gutter (u=0) to fore-edge (u=1) so ds = PAGE_W/leafSegsX
      // is preserved 100%, guaranteeing zero Songti glyph stretching and mathematically zero page-stack clipping!
      const rotZ = turnPivot.rotation.z;
      const cosR = Math.cos(rotZ);
      const sinR = Math.sin(rotZ);
      const g = THREE.MathUtils.clamp(rotZ / Math.PI, 0, 1); // 0 = right page, 1 = left page
      const clampedBias = THREE.MathUtils.clamp(cornerBias, -1.15, 1.15);
      const leadSign = clampedBias >= 0 ? 1 : -1;
      const dirSign = isForward ? 1 : -1;
      const ds = PAGE_W / leafSegsX;
      const liftEnv = Math.sin(g * Math.PI);
      const bendScale = THREE.MathUtils.clamp(Math.abs(bendAmount), 0, 1.25);
      const flutterTerm = Math.max(-0.08, Math.min(0.08, bendAmount - liftEnv * 0.90));

      for (let row = 0; row <= leafSegsZ; row++) {
        const z = frontBase[row * stride * 3 + 2];
        const zNorm = z / PAGE_H; // -0.5 (top) .. +0.5 (bottom corner thumb lead)
        // Diagonal lower-corner peel lead: bottom fore-edge peels first, then unrolls smoothly onto left air cushion
        const cornerPhase = 0.095 * zNorm * leadSign * dirSign * liftEnv * (0.64 + 0.36 * Math.abs(clampedBias));
        const rowG = THREE.MathUtils.clamp(g + cornerPhase, 0, 1);
        const rowSin = Math.sin(rowG * Math.PI);

        // Phase envelopes for authentic 3-stage cotton-paper aerodynamics:
        // 1) Breakaway thumb-peel cup (0 -> 0.44), 2) Mid-air silk S-billow (0.16 -> 0.84), 3) Air-cushion hover (0.56 -> 1.0)
        const rightPeel = Math.sin(THREE.MathUtils.clamp(rowG / 0.44, 0, 1) * Math.PI) * (1 - THREE.MathUtils.smoothstep(rowG, 0.26, 0.56));
        const leftCushion = Math.sin(THREE.MathUtils.clamp((1 - rowG) / 0.44, 0, 1) * Math.PI) * (1 - THREE.MathUtils.smoothstep(1 - rowG, 0.26, 0.56));
        const aeroDrag = Math.pow(rowSin, 1.22) * bendScale;
        const cornerCup = Math.max(0, 0.58 + 0.88 * zNorm * leadSign);
        // Spine-to-fore-edge exhale wave on touchdown (spine kisses down first while fore-edge exhales trapped air)
        const settleProg = isForward ? THREE.MathUtils.smoothstep(rowG, 0.72, 0.995) : THREE.MathUtils.smoothstep(1 - rowG, 0.72, 0.995);

        // Spine root starts cleanly at sewn gutter saddle
        let wx = 0;
        let wy = leafCrown[0];
        const rowOff = row * stride;
        elasticaX[rowOff] = wx * cosR + wy * sinR;
        elasticaY[rowOff] = -wx * sinR + wy * cosR;

        const spineBlend = THREE.MathUtils.smoothstep(rowG, 0.0, 1.0);
        const peelEnv = rightPeel * (0.72 + 0.45 * bendScale);
        const peelOuterK = 0.52 * cornerCup * peelEnv;
        const peelPrevK = 0.16 * peelEnv;
        const dragWaveK = dirSign * 0.56 * aeroDrag;
        const dragOuterK = dirSign * 0.16 * (0.42 + 0.58 * zNorm * leadSign) * aeroDrag;
        const cushionEnv = leftCushion * (0.72 + 0.45 * bendScale);
        const cushionOuterK = 0.44 * (0.65 + 0.55 * (0.5 - zNorm * leadSign)) * cushionEnv;
        const cushionPrevK = 0.15 * cushionEnv;
        const exhaleCenter = 0.28 + 0.72 * settleProg;
        const exhaleK = 0.18 * (1 - settleProg) * settleProg * 4.0 * cushionEnv;
        const hasExhale = exhaleK > 1e-6;
        const flutterK = dirSign * flutterTerm * 1.15;

        for (let col = 1; col <= leafSegsX; col++) {
          const uPrev = elasticaUPrev[col];
          const free = elasticaFree[col];
          const uOuter = elasticaUOuter[col];
          const crownAng = elasticaCrownAngle[col];

          // Base world tangent smoothly blends from right bound-page saddle (crownAng) to left saddle (PI - crownAng)
          let theta = crownAng + (Math.PI - 2 * crownAng) * spineBlend;

          // 1) Right-side breakaway peel
          theta += free * (peelOuterK * uOuter + peelPrevK * uPrev);

          // 2) Mid-flight silk S-catenary aerodynamic drag
          theta -= free * (dragWaveK * elasticaSWave[col] + dragOuterK * uOuter);

          // 3) Left-side air-cushion hover & spine-outward exhale settle
          let cushionTerm = cushionOuterK * uOuter + cushionPrevK * uPrev;
          if (hasExhale) {
            const dx = (uPrev - exhaleCenter) * 4.4;
            cushionTerm += exhaleK * Math.exp(-dx * dx);
          }
          theta -= free * cushionTerm;

          // 4) Whisper-soft aerodynamic landing breath flutter along outer third
          theta -= free * uOuter * flutterK * elasticaSinU[col];

          // Clamp world angle cleanly so sheet never folds back into stack
          if (theta < -0.06) theta = -0.06;
          else if (theta > Math.PI + 0.06) theta = Math.PI + 0.06;

          wx += ds * Math.cos(theta);
          wy += ds * Math.sin(theta);

          // Hard physical non-penetration floor: never dip below bound page-block saddle!
          const floorY = leafCrown[col] + 0.0004;
          if (wy < floorY) wy = floorY;

          // Transform exact world-space (wx, wy) cleanly into turnPivot local coordinates
          elasticaX[rowOff + col] = wx * cosR + wy * sinR;
          elasticaY[rowOff + col] = -wx * sinR + wy * cosR;
        }
      }

      // Compute exact smooth 3D normals from finite differences along u (T_u) & z (T_z),
      // offset front/back faces by +/- leafHalfThickness along true surface normal (zero self-intersection!),
      // and update translucent backlit crest distance for shadePaperTransmission.
      const dz = PAGE_H / leafSegsZ;
      const crestU = THREE.MathUtils.lerp(0.86, 0.14, isForward ? g : 1 - g);
      for (let row = 0; row <= leafSegsZ; row++) {
        const rowOff = row * stride;
        const rPrev = Math.max(0, row - 1) * stride;
        const rNext = Math.min(leafSegsZ, row + 1) * stride;
        const spanZ = (row === 0 || row === leafSegsZ) ? dz : 2 * dz;
        const z = frontBase[rowOff * 3 + 2];
        const zNorm = z / PAGE_H;
        const ridgeCenter = PAGE_W * THREE.MathUtils.clamp(crestU - 0.14 * zNorm * leadSign * liftEnv, 0.08, 0.92);

        for (let col = 0; col <= leafSegsX; col++) {
          const i = rowOff + col;
          const cPrev = Math.max(0, col - 1);
          const cNext = Math.min(leafSegsX, col + 1);
          const tx = elasticaX[rowOff + cNext] - elasticaX[rowOff + cPrev];
          const ty = elasticaY[rowOff + cNext] - elasticaY[rowOff + cPrev];
          const sx = elasticaX[rNext + col] - elasticaX[rPrev + col];
          const sy = elasticaY[rNext + col] - elasticaY[rPrev + col];
          // T_z = (sx, sy, spanZ), T_u = (tx, ty, 0) -> N = T_z × T_u = (-spanZ*ty, spanZ*tx, sx*ty - sy*tx)
          leafNrm.set(-spanZ * ty, spanZ * tx, sx * ty - sy * tx).normalize();

          const lx = elasticaX[i];
          const ly = elasticaY[i];
          const back = rowOff + leafSegsX - col;
          fp.setXYZ(i, lx + leafNrm.x * leafHalfThickness, ly + leafNrm.y * leafHalfThickness, z + leafNrm.z * leafHalfThickness);
          bp.setXYZ(back, lx - leafNrm.x * leafHalfThickness, ly - leafNrm.y * leafHalfThickness, z - leafNrm.z * leafHalfThickness);
          leafFrontNorm.setXYZ(i, leafNrm.x, leafNrm.y, leafNrm.z);
          leafBackNorm.setXYZ(back, -leafNrm.x, -leafNrm.y, -leafNrm.z);

          const dist = (col / leafSegsX) * PAGE_W - ridgeCenter;
          frontRidge.setX(i, dist);
          backRidge.setX(back, dist);
        }
      }

      fp.needsUpdate = bp.needsUpdate = true;
      frontRidge.needsUpdate = backRidge.needsUpdate = true;
      leafFrontNorm.needsUpdate = leafBackNorm.needsUpdate = true;
      projectLeafInkArc();
      updateLeafEdge(fp, bp);
    }
    applyLeafBend(0);

    /* High-res 1024x256 moving contact shadow across gutter & blueprint during sculptural page turn (t_385!) */
    var shadowTex = createTurnShadowTexture(THREE);
    var turnShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, PAGE_H * 0.995),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0, depthWrite: false })
    );
    turnShadowMesh.rotation.x = -Math.PI / 2;
    turnShadowMesh.position.set(0, COVER_T + BLOCK_T + 0.044, 0);
    turnShadowMesh.visible = true;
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
    var papercraft = buildPapercraftSculpture(THREE, artMat, edition === "portfolio", paperTooth, keySpot, ()=>{shadowPoseValid=false;});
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
    let craftsmanSig = null;
    let pendingCustomPressText = "";
    let isolationChamber = null;
    let ch4Stand = null;
    let ch5Steps = null;
    let cinnabarSeal = null;
    let volvelleDial = null;
    let ch2Slider = null;
    let ch3Slider = null;
    let ch4Slider = null;
    let ch5Slider = null;
    let volvelleAngle = 0;
    let volvelleSmooth = 0;
    let lastVolvelleSmooth = 0;
    let sundialProgress = 0;
    let sundialSmooth = 0;
    let lastSundialSmooth = 0;
    let ch5SundialBlend = 0;
    let lastCh5SundialBlend = 0;
    let activeMechanismDrag = null;
    let hoveringDial = false;
    let hoveringSliderKind = null;
    let hoveringPortalCh1 = false;
    let hoveringPortalCh3 = false;
    let hoveringPortalCh4 = false;
    let craftAudio = null;
    let pullTab = null;
    let pullTabTex = null;
    let pullTabHitTargets = [];
    let pullTabTargetOffset = 0;
    let pullTabOffset = 0;
    let pull429StageIdx = 0;
    const PULL_429_TIMES = [0.4, 3.4, 6.4, 9.4];
    let isolationLift = 0;
    let ch4Lift = 0;
    let ch5Lift = 0;
    let turnArcSmooth = 0;
    let loupeActive = false;
    let loupeClientX = 0;
    let loupeClientY = 0;
    const mechanismPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(COVER_T + BLOCK_T + 0.049));
    const mechanismHit = new THREE.Vector3();
    const mechanismLocal = new THREE.Vector3();
    const calloutProjV = new THREE.Vector3();

    function buildChapter2PullTab() {
      const tab = new THREE.Group();
      tab.name = "chapter2-pull-tab";
      tab.visible = false;
      tab.position.set(FRAME_WIDTH / 2 + 0.06, WINDOW_CENTER - 0.14, 0.016);
      const tc = document.createElement("canvas");
      tc.width = 128; tc.height = 256;
      const g = tc.getContext("2d", { willReadFrequently: true });
      g.fillStyle = "#efe2c8";
      g.fillRect(0, 0, 128, 256);
      g.strokeStyle = "#b08446";
      g.lineWidth = 5;
      g.strokeRect(7, 7, 114, 242);
      g.fillStyle = "#5a391b";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "700 32px ui-monospace, Consolas, monospace";
      g.fillText("429", 64, 64);
      g.font = "700 24px \"Noto Serif SC\", serif";
      g.fillText("推拉", 64, 112);
      g.fillText("换路", 64, 146);
      const tabTex = configureTex(THREE, new THREE.CanvasTexture(tc), 4, true);
      pullTabTex = tabTex;
      const cardMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({ map: tabTex, roughness: 0.72, metalness: 0.05 }));
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.014), cardMat);
      card.receiveShadow = true;
      tab.add(card);
      const brassEyelet = new THREE.Mesh(
        new THREE.TorusGeometry(0.026, 0.0085, 10, 20),
        goldFoilMat
      );
      brassEyelet.receiveShadow = true;
      brassEyelet.position.set(0, -0.168, 0.008);
      tab.add(brassEyelet);
      popupPivot.add(tab);
      pullTabHitTargets = [card, brassEyelet];
      return tab;
    }

    function ensureChapterMechanism(ci) {
      if (edition !== "portfolio") return;
      if(ci===1||ci===2) papercraft.prepareRegisters(ci);
      if (ci === 1) {
        if (!volvelleDial) {
          volvelleDial = buildCraftVolvelleDial(THREE);
          volvelleDial.group.position.set(PAGE_W * 0.36, COVER_T + BLOCK_T + 0.050, 1.40);
          bookGroup.add(volvelleDial.group);
        }
      } else if (ci === 2) {
        if (!pullTab) pullTab = buildChapter2PullTab();
        if (!ch2Slider) {
          ch2Slider = buildPageSliderTrack(THREE, { width: 1.56, stops: 4, label: "ch2-429", initial: 0 });
          ch2Slider.group.position.set(PAGE_W * 0.505, COVER_T + BLOCK_T + 0.049, 1.15);
          bookGroup.add(ch2Slider.group);
        }
      } else if (ci === 3) {
        if (!isolationChamber) {
          isolationChamber = buildIsolationChamber(THREE, paperTooth, papercraft.takeWall);
          isolationChamber.group.position.set(PAGE_W * 0.505, COVER_T + BLOCK_T + 0.048, WINDOW_BASE_Z - 0.04);
          bookGroup.add(isolationChamber.group);
        }
        if (!ch3Slider) {
          ch3Slider = buildPageSliderTrack(THREE, { width: 1.56, stops: 5, label: "ch3-iso", initial: 0 });
          ch3Slider.group.position.set(PAGE_W * 0.505, COVER_T + BLOCK_T + 0.049, 1.15);
          bookGroup.add(ch3Slider.group);
        }
      } else if (ci === 4) {
        if (!ch4Stand) {
          ch4Stand = buildChapter4NotebookStand(THREE, papercraft.takeWall);
          ch4Stand.group.position.set(PAGE_W * 0.505, COVER_T + BLOCK_T + 0.048, WINDOW_BASE_Z - 0.04);
          bookGroup.add(ch4Stand.group);
        }
        if (!ch4Slider) {
          ch4Slider = buildPageSliderTrack(THREE, { width: 1.56, stops: 3, label: "ch4-tunnel", initial: 0 });
          ch4Slider.group.position.set(PAGE_W * 0.505, COVER_T + BLOCK_T + 0.049, 1.15);
          bookGroup.add(ch4Slider.group);
        }
      } else if (ci === 5) {
        if (!ch5Steps) {
          ch5Steps = buildChapter5TimelineSteps(THREE, ui.milestones,papercraft.dies.request(5));
          ch5Steps.group.position.set(-PAGE_W * 0.50, COVER_T + BLOCK_T + 0.048, 1.36);
          bookGroup.add(ch5Steps.group);
        }
        if (!ch5Slider) {
          ch5Slider = buildPageSliderTrack(THREE, { width: 1.56, stops: 4, label: "ch5-sundial", initial: 0 });
          ch5Slider.group.position.set(-PAGE_W * 0.50, COVER_T + BLOCK_T + 0.049, 1.66);
          bookGroup.add(ch5Slider.group);
        }
      }
    }

    function prepareReadingSurfaces() {
      if (edition !== "portfolio" || leftPaperSheetTex) return;
      pageLattice.prepareMasks();
      leftPaperSheetTex = createLeftPaperSheetTexture(THREE, maxAniso);
      if (useHtmlSurfaces) {
        leftBlockTopMat.map = leafBackMat.map = leftPaperSheetTex;
        leftBlockTopMat.needsUpdate = leafBackMat.needsUpdate = true;
      }
      craftsmanSig = buildCraftsmanParticles(THREE, gsap);
      if (pendingCustomPressText) craftsmanSig.setCustomText(pendingCustomPressText, true);
      popupPivot.add(craftsmanSig.group);
      cinnabarSeal = buildCinnabarSeal(THREE);
      cinnabarSeal.group.position.set(PAGE_W * 0.78, COVER_T + BLOCK_T + 0.044, 1.38);
      cinnabarSeal.group.rotation.z = -0.025;
      bookGroup.add(cinnabarSeal.group);
      // Build only Chapter 1's opening mechanism synchronously; Chapters 2-5 build lazily on demand via ensureChapterMechanism().
      ensureChapterMechanism(1);
      craftAudio = createCraftsmanAudio();
    }
    function hidePageMechanisms() {
      volvelleDial?.setVisible(false);
      ch2Slider?.setVisible(false);
      ch3Slider?.setVisible(false);
      ch4Slider?.setVisible(false);
      ch5Slider?.setVisible(false);
      activeMechanismDrag = null;
      hoveringDial = false;
      hoveringSliderKind = null;
      hoveringPortalCh1 = false;
      hoveringPortalCh3 = false;
      hoveringPortalCh4 = false;
      craftsmanSig?.setHover?.(false);
      ui.onCallout?.(null);
    }
    function syncPageMechanisms() {
      if (edition !== "portfolio") return;
      // GSAP and the render loop can run in either order. Keep handles stowed
      // through the whole fold, including the frame before the leaf lifts.
      const openRead = !ui.isTransitioning && !cornerDrag.active && !cornerDrag.settling &&
        !turnPivot.visible && !journey && !ui.inDeepScene && !entranceRig.active && leftBlock.visible;
      volvelleDial?.setVisible(openRead && ui.currentChapter === 1 && windowLift > 0.85);
      ch2Slider?.setVisible(openRead && ui.currentChapter === 2 && windowLift > 0.85);
      ch3Slider?.setVisible(openRead && ui.currentChapter === 3 && isolationLift > 0.85);
      ch4Slider?.setVisible(openRead && ui.currentChapter === 4 && ch4Lift > 0.85);
      ch5Slider?.setVisible(openRead && ui.currentChapter === 5 && ch5Lift > 0.85);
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
    const messenger = edition === "portfolio" ? buildGildedButterfly(THREE) : null;
    if (messenger) bookGroup.add(messenger.mesh);

    var useHtmlSurfaces = Boolean(ui.onSurfaceMatrices);
    var staticLeftChapter = 1;
    var staticRightChapter = 1;
    var turnFrontChapter = 1;
    var turnBackChapter = 1;
    var currentTurnBend = 0;
    let turnWash = 0, turnLanding = 0, turnDirection = 1, pageLandGlow = 0;
    let windowLift = 0;

    function syncHollowPortal(chIdx) {
      const showRoom = Boolean(evidenceStage) && chIdx === 2;
      papercraft.popupArt.visible = papercraft.back.visible = (edition === "platform" || chIdx === 2) && !showRoom;
      evidenceStage?.setVisible(showRoom && papercraft.gate.visible);
    }
    function chapterHasWindow(index) {
      return edition === "platform" || index === 1 || index === 2;
    }
    function chapterHasChamber(index) {
      return edition === "portfolio" && index === 3;
    }
    function chapterHasNotebook(index) {
      return edition === "portfolio" && index === 4;
    }
    function chapterHasSteps(index) {
      return edition === "portfolio" && index === 5;
    }
    function chapterHasOrigami(index) {
      return edition === "portfolio" && (index === 3 || index === 4 || index === 5);
    }
    function chapterCanEnter(index) {
      return edition === "platform" || index === 1 || index === 2 || index === 3 || index === 4;
    }
    function setIsolationRise(ratio, wireRatio = 0) {
      const value = Math.max(0, Math.min(1, ratio));
      isolationLift = value;
      isolationChamber?.setFold(value, wireRatio);
      renderer.shadowMap.needsUpdate = true;
    }
    function setCh4Rise(ratio, wireRatio = 0) {
      const value = Math.max(0, Math.min(1, ratio));
      ch4Lift = value;
      ch4Stand?.setFold(value, wireRatio);
      renderer.shadowMap.needsUpdate = true;
    }
    function setCh5Rise(ratio, wireRatio = 0) {
      const value = Math.max(0, Math.min(1, ratio));
      ch5Lift = value;
      ch5Steps?.setFold(value, wireRatio);
      renderer.shadowMap.needsUpdate = true;
    }
    function setOrigamiRise(ratio, index, wireRatio = 0) {
      if (index === 3) setIsolationRise(ratio, wireRatio);
      else if (index === 4) setCh4Rise(ratio, wireRatio);
      else if (index === 5) setCh5Rise(ratio, wireRatio);
    }
    function foldAllOrigami() {
      setIsolationRise(0, 0);
      setCh4Rise(0, 0);
      setCh5Rise(0, 0);
    }
    function flattenTurnArtwork(index) {
      // During the line-drawing phase the frame is visible before its lift
      // becomes positive. Test the actual groups as well as the fold values.
      if (popupPivot.visible || windowLift > 0) setPaperRise(0, index);
      if (isolationChamber?.group.visible || ch4Stand?.group.visible || ch5Steps?.group.visible ||
          isolationLift > 0 || ch4Lift > 0 || ch5Lift > 0) foldAllOrigami();
      hidePageMechanisms();
    }
    function sampleLockDust(progress) {
      const rise = THREE.MathUtils.smoothstep(progress,.22,.82);
      const fall = 1 - THREE.MathUtils.smoothstep(progress,.94,1.42);
      const drift = THREE.MathUtils.smoothstep(progress,.22,1.42);
      lockDust?.sample(.10 + drift*.84,rise*fall);
    }
    function setPaperRise(ratio, index, dustProgress = 0, wireRatio = 0, solidOnly = false, bloom = ratio) {
      const value = Math.max(0, Math.min(1,ratio));
      const wire = edition === "portfolio" ? Math.max(0, Math.min(1, wireRatio)) : 0;
      windowLift = chapterHasWindow(index) ? value : 0;
      const show = (value > .001 || wire > .001) && chapterHasWindow(index);
      if (show) ensurePopupReady();
      popupPivot.visible = show;
      const shown = Math.max(Math.min(1, value), wire * .96);
      popupPivot.rotation.x = FOLDED_ANGLE + shown * (WINDOW_TILT - FOLDED_ANGLE);
      papercraft.setFold(value, wire, solidOnly, bloom, index);
      evidenceStage?.setVisible(index === 2 && papercraft.gate.visible);
      if (pullTab) pullTab.visible = edition === "portfolio" && index === 2 && value > .85 && !journey;
      sampleLockDust(dustProgress);
      renderer.shadowMap.needsUpdate = true;
    }

    function resumeRoomReveal() {
      if (!roomReady || !roomRevealGate) return;
      const {timeline, position, waiting} = roomRevealGate;
      roomRevealGate = null;
      if (timeline !== activeTween) return;
      timeline.removePause(position);
      if (waiting) timeline.resume();
    }

    function appendChapterReveal(timeline, index, {settleDust = false, onPrint, onRise, waitForRoom = false} = {}) {
      // Preserve the slower cinematic opening; chapter turns use a lush 1.22s sequential layer-by-layer cascade
      // (instantly fast-forwarded via timeScale(12) whenever a visitor rapid-clicks!).
      if(settleDust){
        const score={time:0};
        timeline.call(()=>{
          if (!ui.hasQueuedChapter?.()) ensureChapterMechanism(index);
          else if (timeline===activeTween) timeline.timeScale(12);
        });
        timeline.to(score,{time:1.22,duration:1.22,ease:"none",
          onUpdate:()=>{
            if(ui.hasQueuedChapter?.()) return;
            const t=score.time;
            const smooth=THREE.MathUtils.smoothstep;
            const trace=Math.sin(Math.PI*smooth(t,0,.24));
            const wire=smooth(t,.06,.34)*(1-smooth(t,.36,.78));
            const solid=smooth(t,.14,1.10);
            const bloom=smooth(t,.36,1.22);
            turnLanding=1-smooth(t,0,.36);
            turnDust?.sample(.63+.37*Math.min(1,t/.82),.66*turnLanding);
            if(index!==5) setRightPrint(index<3?smooth(t,0,.24):trace,index);
            if(chapterHasWindow(index)) setPaperRise(solid,index,t*1.28,wire,false,bloom);
            else setOrigamiRise(solid,index,wire);
          },
          onComplete:()=>{
            turnLanding=0;
            turnDust?.sample(0,0);
            if(ui.hasQueuedChapter?.()) return;
            if(chapterHasWindow(index)) setPaperRise(1,index,0,0,true);
            else setOrigamiRise(1,index,0);
            if(index===1 && craftsmanSig?.getState()==="hidden"){craftsmanSig.play(false);stampSeal(true);}
            syncPageMechanisms();
          }
        });
        timeline.call(()=>{if(!ui.hasQueuedChapter?.())craftAudio?.playOrigamiSnap();},null,"-=.72");
        return;
      }
      timeline.to({}, { duration:1 });
      if (chapterHasOrigami(index)) {
        // V11 Intricate 3-Stage Slow Choreography (~2.55s):
        // 1) Blueprint Crease Trace -> 2) Architectural Compass-Wireframe Ghost Rise (.78s) -> 3) Slow Back-to-Front Organic Paper-Fiber Condensation + Inner Core Reveal (1.96s)!
        timeline.call(() => ensureChapterMechanism(index), null, "-=.95");
        if (index === 3 || index === 4) {
          const bp = { value: 0 };
          timeline.to(bp, {
            value: 1, duration: .64, ease: "sine.inOut",
            onUpdate: () => setRightPrint(Math.sin(bp.value * Math.PI) * 0.96, index),
            onComplete: () => setRightPrint(0, index)
          }, "-=.94");
        }
        const stage = { wire: 0, solid: 0 };
        timeline.to(stage, {
          wire: 1, duration: .78, ease: "power2.out",
          onUpdate: () => setOrigamiRise(stage.solid, index, stage.wire)
        }, "-=.92");
        timeline.call(() => craftAudio?.playOrigamiSnap(), null, "-=.28");
        timeline.to(stage, {
          solid: 1, duration: 1.96, ease: "none",
          onUpdate: () => {
            const t = stage.solid;
            const main = THREE.MathUtils.smoothstep(t, 0, .86);
            const tail = THREE.MathUtils.smoothstep(t, .84, 1);
            const rebound = Math.sin(2.0 * Math.PI * tail) * (1 - tail) * .038;
            const wireFade = Math.max(0, 1 - THREE.MathUtils.smoothstep(t, .22, .84));
            setOrigamiRise(main + rebound, index, wireFade);
            if (index !== 5) turnDust?.sample(.12 + t * .82, Math.sin(t * Math.PI) * .52);
          },
          onComplete: () => {
            setOrigamiRise(1, index, 0);
            turnDust?.sample(0, 0);
            syncPageMechanisms();
          }
        }, "-=.30");
        return;
      }
      if (!chapterHasWindow(index)) return;
      const print = { value:0 };
      const stage = { wire:0, solid:0 };
      if (onPrint) timeline.call(onPrint);
      timeline.to(print, {
        value:1, duration:.52, ease:"sine.inOut",
        onUpdate:() => setRightPrint(print.value,index)
      });
      if (waitForRoom && !roomReady) {
        // The leaf and print lead-in warm the closed portal's room in background;
        // finish any remaining room textures cleanly right before rise without pausing GSAP.
        roomRevealGate = { timeline, position: timeline.duration(), waiting: false };
        timeline.call(() => {
          if (!roomReady) warmReadingRoom();
          if (roomRevealGate?.timeline === timeline) roomRevealGate = null;
        });
      }
      if (onRise) timeline.call(onRise);
      // V11 Slow Intricate 步步锦 4-Layer Architectural Rise (~2.68s):
      // Stage 1: Glowing 4-layer laser-cut blueprint wireframe unfolds off the page (.78s)
      timeline.to(stage, {
        wire:1, duration:.78, ease:"power2.out",
        onUpdate:() => {
          if (waitForRoom && !roomReady) return;
          setPaperRise(stage.solid, index, stage.wire * .28, stage.wire, false);
        }
      }, "-=.22");
      timeline.call(() => craftAudio?.playOrigamiSnap?.(), null, "-=.24");
      // Stage 2: Rear-to-front 4-layer 步步锦 organic cardstock condensation, accordion bloom, raking shadow sweep & damped lock settle (2.18s)
      timeline.to(stage, {
        solid:1, duration:2.18, ease:"none",
        onUpdate:() => {
          if (waitForRoom && !roomReady) return;
          const t = stage.solid;
          const main = THREE.MathUtils.smoothstep(t, 0, .86);
          const tail = THREE.MathUtils.smoothstep(t, .82, 1);
          const rebound = Math.sin(2 * Math.PI * tail) * (1 - tail) * .055;
          const wireFade = Math.max(0, 1 - THREE.MathUtils.smoothstep(t, .24, .82));
          // Let the front register come upright before the enamel unfolds.
          const bloom = THREE.MathUtils.clamp((t - .48) / .52, 0, 1);
          setPaperRise(main + rebound, index, .28 + t * 1.14, wireFade, false, bloom);
        },
        onComplete: () => {
          setPaperRise(1, index, 0, 0, true);
          ensureChapterMechanism(index);
          syncPageMechanisms();
        }
      }, "-=.28");
    }

    function ensureChapter2VideoTexture() {
      if (ch2VideoTex || !ui.replayVideo) return ch2VideoTex;
      try {
        ch2VideoTex = createBookVideoTexture(THREE, ui.replayVideo);
      } catch (e) {
        ch2VideoTex = null;
      }
      return ch2VideoTex;
    }

    /* ---------- X5: Craftsman Archive Lamp Moods + Pointer IK Tracking ---------- */
    const LAMP_MOODS = [
      { id: "amber", label: "暖琥珀", keyHex: null, rimHex: null, powerScale: 1.0, lensHex: 0xffcf8e, beamHex: 0xf4c78f, moteHex: 0xffedc9, switchAngle: .18, flicker: 0 },
      { id: "moonlight", label: "月光青", keyHex: 0xc2daf8, rimHex: 0x8eb4da, powerScale: .94, lensHex: 0xd4e8ff, beamHex: 0x9ec5ef, moteHex: 0xd7ebff, switchAngle: 0, flicker: 0 },
      { id: "candle", label: "烛火微澜", keyHex: 0xffa74f, rimHex: 0xc79263, powerScale: .98, lensHex: 0xffb35c, beamHex: 0xf7a44c, moteHex: 0xffd194, switchAngle: -.18, flicker: 1 }
    ];
    let lampMoodIdx = 0;
    const lampMoodKey = new THREE.Color();
    const lampMoodRim = new THREE.Color();
    let hoveringLamp = false;
    let pointerLive = false;
    let lampAimX = 0, lampAimZ = 0;
    let lastLampAimX = 0, lastLampAimZ = 0;

    function getLampMood() {
      const m = LAMP_MOODS[lampMoodIdx];
      return { index: lampMoodIdx, id: m.id, label: m.label };
    }
    function setLampMood(index) {
      if (edition !== "portfolio") return getLampMood();
      lampMoodIdx = ((index % LAMP_MOODS.length) + LAMP_MOODS.length) % LAMP_MOODS.length;
      const m = LAMP_MOODS[lampMoodIdx];
      lamp.setMoodVisuals?.(m.lensHex, m.beamHex, m.moteHex, m.switchAngle);
      craftAudio?.playLampClick(lampMoodIdx);
      ui.onLampMoodChange?.(getLampMood());
      return getLampMood();
    }
    function cycleLampMood() {
      return setLampMood(lampMoodIdx + 1);
    }

    /* ---------- X7 Pull-Tab 429 Step + X17 Isolation Fault + X11 X-Ray + X10/X12/X13/X14 ---------- */
    let hoveringPullTab = false;
    let hoveringChamber = false;
    let hoveringCh4 = false;
    let hoveringCh5 = false;
    let hoveringSeal = false;
    let xrayActive = false;
    const xrayOrigWireframe = new WeakMap();
    let peekX = 0, peekY = 0;
    let prevPointerX = 0, prevPointerY = 0;
    let vortexStrength = 0;
    let telemetryTimer = 0;
    let smoothedFrameMs = 16.7;
    let lastShadowRebuilt = false;

    function beginTurnMedia(toIdx) {
      // Hold the first receipt until the mechanism is upright and readable.
      if (edition === "portfolio" && toIdx === 2) {
        ui.setReplayPlaying?.(false);
        ui.seekReplay?.(0);
        pull429StageIdx = 0;
        pullTabTargetOffset = 0;
        ch2Slider?.setValue(0, true);
      } else syncChapter2Media(edition, ui, toIdx, ensureChapter2VideoTexture);
    }

    function resumeTurnMedia(toIdx) {
      if (edition === "portfolio" && toIdx === 2 && !ui.hasQueuedChapter?.()) {
        ui.setReplayPlaying?.(true);
      }
    }

    function stepPull429() {
      if (edition !== "portfolio") return null;
      ui.setReplayPlaying?.(false);
      pull429StageIdx = (pull429StageIdx + 1) % PULL_429_TIMES.length;
      pullTabTargetOffset = pull429StageIdx * 0.085;
      const t = PULL_429_TIMES[pull429StageIdx];
      ch2Slider?.setValue(pull429StageIdx / (PULL_429_TIMES.length - 1));
      craftAudio?.playRouteTick(pull429StageIdx);
      ui.seekReplay?.(t);
      ui.onPull429Change?.({ step: pull429StageIdx, time: t });
      return { step: pull429StageIdx, time: t };
    }

    function setVolvelleAngle(rad, instant = false) {
      ensureChapterMechanism(1);
      if (!volvelleDial) return 0;
      volvelleAngle = volvelleDial.setAngle(rad, instant);
      if (instant) volvelleSmooth = volvelleAngle;
      ui.onVolvelleChange?.({ angle: Number(volvelleAngle.toFixed(3)), degrees: Math.round(THREE.MathUtils.radToDeg(volvelleAngle)) });
      return volvelleAngle;
    }

    function setSliderProgress(chapterIdx, value, instant = false) {
      ensureChapterMechanism(chapterIdx);
      const v = THREE.MathUtils.clamp(Number(value) || 0, 0, 1);
      if (chapterIdx === 2) {
        ui.setReplayPlaying?.(false);
        ch2Slider?.setValue(v, instant);
        pullTabTargetOffset = v * 0.255;
        const t = Number((v * 10.55).toFixed(2));
        const stage = t < 2.35 ? 0 : t < 5.2 ? 1 : t < 8 ? 2 : 3;
        const stageChanged = stage !== pull429StageIdx;
        pull429StageIdx = stage;
        ui.seekReplay?.(t);
        if (stageChanged) {
          craftAudio?.playRouteTick(stage);
          ui.onPull429Change?.({ step: stage, time: t });
        }
        return { chapter: 2, value: v, step: stage, time: t };
      }
      if (chapterIdx === 3 && isolationChamber) {
        const previous = isolationChamber.getState().lifecycle;
        ch3Slider?.setValue(v, instant);
        const st = isolationChamber.setProgress(v);
        if (st.lifecycle !== previous) {
          if (st.modeChanged) craftAudio?.playIsolationAlert(st.mode);
          ui.onIsolationChange?.(st);
        }
        return { chapter: 3, value: v, ...st };
      }
      if (chapterIdx === 4 && ch4Stand) {
        ch4Slider?.setValue(v, instant);
        const prevIdx = ch4Stand.getState().activeIndex;
        const st = ch4Stand.setProgress(v);
        if (st.activeIndex !== prevIdx) {
          craftAudio?.playOrigamiSnap();
          ui.onNotebookCardChange?.(st);
        }
        return { chapter: 4, value: v, ...st };
      }
      if (chapterIdx === 5 && ch5Steps) {
        ch5Slider?.setValue(v, instant);
        const prevIdx = ch5Steps.getState().activeIndex;
        sundialProgress = ch5Steps.setSundial(v);
        if (instant) sundialSmooth = sundialProgress;
        const st = ch5Steps.getState();
        if (st.activeIndex !== prevIdx) craftAudio?.playRouteTick(st.activeIndex);
        ui.onSundialChange?.(st);
        return { chapter: 5, value: v, ...st };
      }
      return null;
    }

    function getSliderProgress(chapterIdx) {
      if (chapterIdx === 2) return ch2Slider?.getValue() ?? 0;
      if (chapterIdx === 3) return ch3Slider?.getValue() ?? 0;
      if (chapterIdx === 4) return ch4Slider?.getValue() ?? 0;
      if (chapterIdx === 5) return ch5Slider?.getValue() ?? sundialProgress;
      return 0;
    }

    function toggleIsolationFault() {
      ensureChapterMechanism(3);
      if (!isolationChamber) return null;
      const current = isolationChamber.getState();
      if (current.isAutoRestoring) return current;
      const st = isolationChamber.toggleFault();
      ch3Slider?.setValue(st.mode === "fault" ? 0.66 : 1.0);
      craftAudio?.playIsolationAlert(st.mode);
      ui.onIsolationChange?.(st);
      return st;
    }

    function setIsolationMode(mode, silent = false) {
      ensureChapterMechanism(3);
      if (!isolationChamber) return null;
      const progress = mode === "fault" ? 0.66 : mode === "rolled_back" ? 1 : 0;
      ch3Slider?.setValue(progress, true);
      const st = isolationChamber.setProgress(progress);
      if (!silent) ui.onIsolationChange?.(st);
      return st;
    }

    function selectNotebookCard(idx, silent = false) {
      ensureChapterMechanism(4);
      if (!ch4Stand) return null;
      const st = ch4Stand.selectCard(Number(idx) || 0);
      ch4Slider?.setValue(st.progress ?? 0);
      if (!silent) ui.onNotebookCardChange?.(st);
      return st;
    }

    function cycleNotebookCard() {
      ensureChapterMechanism(4);
      if (!ch4Stand) return null;
      const st = ch4Stand.cycleCard();
      ch4Slider?.setValue(st.progress ?? 0);
      craftAudio?.playOrigamiSnap();
      ui.onNotebookCardChange?.(st);
      return st;
    }

    function cycleTimelineStep() {
      ensureChapterMechanism(5);
      if (!ch5Steps) return null;
      const st = ch5Steps.cycleStep();
      sundialProgress = st.sundial ?? 0;
      ch5Slider?.setValue(sundialProgress);
      craftAudio?.playOrigamiSnap();
      ui.onSundialChange?.(st);
      ui.onTimelineStepChange?.(st);
      return st;
    }

    function stampSeal(instant = false) {
      if (!cinnabarSeal) return null;
      const st = cinnabarSeal.stamp(instant, () => craftAudio?.playSealStamp());
      ui.onSealStamp?.(st);
      return st;
    }

    function setSound(enabled) {
      if (!craftAudio) return false;
      const st = craftAudio.setEnabled(enabled);
      ui.onSoundChange?.(st);
      return st;
    }
    function toggleSound() { return setSound(!(craftAudio?.enabled)); }

    function setLoupe(active) {
      const next = Boolean(active);
      if (loupeActive === next) return loupeActive;
      loupeActive = next;
      if (loupeActive && !loupeClientX && !loupeClientY) {
        const rect = renderer.domElement.getBoundingClientRect();
        loupeClientX = rect.left + rect.width * 0.62;
        loupeClientY = rect.top + rect.height * 0.48;
      }
      ui.onLoupeChange?.(loupeActive);
      return loupeActive;
    }
    function toggleLoupe() { return setLoupe(!loupeActive); }

    function setXray(active) {
      const next = Boolean(active);
      if (xrayActive === next) return xrayActive;
      xrayActive = next;
      scene.traverse(obj => {
        if (!obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m.isShaderMaterial || typeof m.wireframe !== "boolean") continue;
          if (xrayActive) {
            if (!xrayOrigWireframe.has(m)) xrayOrigWireframe.set(m, m.wireframe);
            m.wireframe = true;
          } else if (xrayOrigWireframe.has(m)) {
            m.wireframe = xrayOrigWireframe.get(m);
          }
        }
      });
      ui.onXrayChange?.(xrayActive);
      return xrayActive;
    }
    function toggleXray() { return setXray(!xrayActive); }

    function setCustomPressText(text, instant = false) {
      pendingCustomPressText = String(text || "");
      if (craftsmanSig) return craftsmanSig.setCustomText(pendingCustomPressText, instant);
      return pendingCustomPressText;
    }
    function getCustomPressText() {
      return craftsmanSig ? craftsmanSig.getCustomText() : (pendingCustomPressText || "工匠");
    }
    function captureCanvasFrame() {
      if (disposed) return "";
      renderer.render(scene, camera);
      try { return renderer.domElement.toDataURL("image/png"); } catch { return ""; }
    }

    /* ---------- X1: Interactive Corner-Curl Drag Page Turn ---------- */
    const dragVel = createDragVelocityTracker();
    const cornerDrag = {
      active: false, settling: false, pointerId: -1,
      side: null, forward: true, fromIdx: 1, toIdx: 2,
      progress: 0, target: 0, cornerBias: 1,
      startX: 0, span: 420, hadWindow: false, hadOrigami: false, earlier: false
    };
    let hoverCorner = null;

    function ensureStationaryInkForDrag(leftCh, rightCh, earlier) {
      if (!usesStationaryTurnInk() || !ui.paintMovingInk) return;
      for (const [ch, side, flag] of [[leftCh, "left", false], [rightCh, "right", earlier]]) {
        const key = chapterInkKey(ch, side, flag);
        if (!chapterInkTextures.has(key)) {
          const canvas = stagedInkCanvases.get(key) || ui.paintMovingInk(ch, side, flag);
          stagedInkCanvases.delete(key);
          const tex = configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, false);
          renderer.initTexture(tex);
          chapterInkTextures.set(key, tex);
        }
      }
      bindStationaryTurnInk(earlier);
    }

    function poseCornerDragLeaf(progress, flutter = 0) {
      const foldEnd = (cornerDrag.hadWindow || cornerDrag.hadOrigami) ? .12 : 0;
      const p = THREE.MathUtils.clamp((progress-foldEnd)/(1-foldEnd), 0, 1);
      turnPivot.visible = p > 0;
      const lift = Math.sin(p * Math.PI);
      turnPivot.rotation.z = (cornerDrag.forward ? p : 1 - p) * Math.PI;
      turnPivot.position.x = .016 * Math.cos(turnPivot.rotation.z);
      turnPivot.position.y = COVER_T + BLOCK_T + .005 + .018 * lift;
      currentTurnBend = Math.max(0, lift * .90 + flutter);
      applyLeafBend(currentTurnBend, p, cornerDrag.cornerBias, cornerDrag.forward);
      // V9.5 Live interactive ink emergence synchronized 1:1 with user's drag hand!
      const incomingRev = THREE.MathUtils.smoothstep(p, .30, .95);
      const uncoveredRev = THREE.MathUtils.smoothstep(p, .14, .88);
      if (cornerDrag.forward) {
        turnRevealFront.value = 1;
        turnRevealBack.value = incomingRev;
        stationaryRevealLeft.value = 1;
        stationaryRevealRight.value = uncoveredRev;
      } else {
        turnRevealBack.value = 1;
        turnRevealFront.value = incomingRev;
        stationaryRevealRight.value = 1;
        stationaryRevealLeft.value = uncoveredRev;
      }
      turnWash = lift * lift;
      turnDirection = cornerDrag.forward ? 1 : -1;
      leafLight.value.set(0, turnWash * 2.25);
      turnShadowMesh.position.x = turnDirection * (.44 - p) * 1.45;
      turnShadowMesh.scale.x = 0.72 + 0.42 * lift;
      turnShadowMesh.material.opacity = lift * .26;
      if (cornerDrag.hadWindow) {
        const foldRatio = 1 - THREE.MathUtils.smoothstep(progress, 0, foldEnd);
        setPaperRise(foldRatio, cornerDrag.fromIdx);
      } else if (cornerDrag.hadOrigami) {
        const foldRatio = 1 - THREE.MathUtils.smoothstep(progress, 0, foldEnd);
        setOrigamiRise(foldRatio, cornerDrag.fromIdx);
      }
    }

    function beginCornerDrag(grab, ev) {
      if (edition !== "portfolio" || cornerDrag.active || cornerDrag.settling) return;
      const fromIdx = ui.currentChapter;
      const toIdx = fromIdx + (grab.forward ? 1 : -1);
      if (toIdx < 1 || toIdx >= activeChapters.length) return;
      warmReadingTurn();
      prepareChapter(fromIdx);
      prepareChapter(toIdx);
      const earlier = ui.growthExpanded === true;
      ui.onDragTurnPrepare?.(fromIdx, toIdx);
      craftsmanSig?.hide();
      cinnabarSeal?.hide();
      hidePageMechanisms();
      craftAudio?.playPageRustle(0.85);
      ui.onWindowHover?.(false);
      ui.onCornerHover?.(null);

      cornerDrag.active = true;
      cornerDrag.settling = false;
      cornerDrag.pointerId = ev.pointerId;
      cornerDrag.side = grab.side;
      cornerDrag.forward = grab.forward;
      cornerDrag.fromIdx = fromIdx;
      cornerDrag.toIdx = toIdx;
      cornerDrag.progress = .025;
      cornerDrag.target = .025;
      cornerDrag.cornerBias = grab.cornerBias;
      cornerDrag.startX = ev.clientX;
      cornerDrag.span = Math.max(260, Math.min(540, renderer.domElement.clientWidth * .38));
      cornerDrag.hadWindow = chapterHasWindow(fromIdx);
      cornerDrag.hadOrigami = chapterHasOrigami(fromIdx);
      cornerDrag.earlier = earlier;
      dragVel.reset(.025, performance.now());

      turnBackChapter = grab.forward ? toIdx : fromIdx;
      turnFrontChapter = grab.forward ? fromIdx : toIdx;
      uploadMovingInk(turnInkBack, turnBackChapter, "left");
      uploadMovingInk(turnInkFront, turnFrontChapter, "right", earlier);
      leafFrontMat.map = rightTexes[turnFrontChapter];
      leafBackMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[turnBackChapter];
      leafFrontMat.needsUpdate = leafBackMat.needsUpdate = true;
      setLeafRightPrint(grab.forward ? 1 : 0, turnFrontChapter);

      if (!grab.forward) {
        staticLeftChapter = toIdx;
        leftBlockTopMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[toIdx];
        leftBlockTopMat.needsUpdate = true;
      } else {
        staticRightChapter = toIdx;
        rightBlockTopMat.map = rightTexes[toIdx];
        rightBlockTopMat.needsUpdate = true;
        setRightPrint(0, toIdx);
      }
      ensureStationaryInkForDrag(staticLeftChapter, staticRightChapter, earlier);
      stationaryInkTimeline = null;
      inkHandoverPending = false;
      preprojectSettledInk = false;
      turnPivot.visible = true;
      poseCornerDragLeaf(cornerDrag.progress);
      webglHost.style.cursor = "grabbing";
      try { renderer.domElement.setPointerCapture(ev.pointerId); } catch (e) {}
    }

    function endCornerDrag() {
      if (!cornerDrag.active) return;
      cornerDrag.active = false;
      cornerDrag.settling = true;
      suppressNextClick = true;
      try { renderer.domElement.releasePointerCapture(cornerDrag.pointerId); } catch (e) {}
      const commit = cornerDrag.progress >= .34 || (cornerDrag.progress >= .12 && dragVel.value > .80);
      const { fromIdx, toIdx, earlier, hadWindow } = cornerDrag;
      const startP = cornerDrag.progress;
      const state = { p: startP };

      if (commit) {
        ui.isTransitioning = true;
        beginTurnMedia(toIdx);
        ui.onDragTurnCommit?.(toIdx);
        const rem = Math.max(.22, (1 - startP) * .54);
        const timeline = gsap.timeline({
          onComplete: () => {
            cornerDrag.settling = false;
            if (stationaryInkTimeline === timeline && !inkHandoverPending) stationaryInkTimeline = null;
            if (roomRevealGate?.timeline === timeline) roomRevealGate = null;
            ui.isTransitioning = false;
            if (craftsmanSig && toIdx === 1) {
              craftsmanSig.play(false);
              stampSeal(true);
            }
            syncUI();
            resumeTurnMedia(toIdx);
            ui.onDragTurnSettled?.();
          }
        });
        activeTween = timeline;
        stationaryInkTimeline = usesStationaryTurnInk() ? timeline : null;
        timeline.to(state, {
          p: 1, duration: rem, ease: "power2.out",
          onUpdate: () => {
            preprojectSettledInk = state.p >= .78;
            const settle = Math.max(0, (state.p - .84) / .16);
            const flutter = .018 * Math.sin(settle * Math.PI * 3) * (1 - settle) ** 2;
            poseCornerDragLeaf(state.p, flutter);
          },
          onComplete: () => {
            turnPivot.visible = false;
            inkHandoverPending = stationaryInkTimeline === timeline;
            preprojectSettledInk = false;
            currentTurnBend = turnWash = 0;
            turnLanding = 1;
            pageLandGlow = 1;
            leafLight.value.y = 0;
            applyLeafBend(0);
            turnShadowMesh.material.opacity = 0;
            turnShadowMesh.scale.x = 1;
            turnRevealFront.value = turnRevealBack.value = stationaryRevealLeft.value = stationaryRevealRight.value = 1;
            setSpreadChapterTextures(toIdx);
            if (inkHandoverPending) ensureStationaryInkForDrag(toIdx, toIdx, earlier);
            setRightPrint(0, toIdx);
            ui.onChapterLanded?.(toIdx);
          }
        });
        appendChapterReveal(timeline, toIdx, { settleDust: true, waitForRoom: toIdx === 2 });
      } else {
        ui.isTransitioning = true;
        const dur = Math.max(.20, startP * .42);
        const timeline = gsap.timeline({
          onComplete: () => {
            turnPivot.visible = false;
            currentTurnBend = turnWash = 0;
            leafLight.value.y = 0;
            applyLeafBend(0);
            turnShadowMesh.material.opacity = 0;
            turnShadowMesh.scale.x = 1;
            setSpreadChapterTextures(fromIdx);
            if (hadWindow) {
              setRightPrint(1, fromIdx);
              setPaperRise(1, fromIdx);
            } else if (cornerDrag.hadOrigami) {
              setOrigamiRise(1, fromIdx);
            }
            if (craftsmanSig && fromIdx === 1) {
              craftsmanSig.play(true);
              stampSeal(true);
            }
            syncPageMechanisms();
            stationaryInkTimeline = null;
            inkHandoverPending = false;
            preprojectSettledInk = false;
            cornerDrag.settling = false;
            ui.isTransitioning = false;
            syncUI();
            ui.onDragTurnSettled?.();
          }
        });
        activeTween = timeline;
        stationaryInkTimeline = usesStationaryTurnInk() ? timeline : null;
        timeline.to(state, {
          p: 0, duration: dur, ease: "power2.out",
          onUpdate: () => poseCornerDragLeaf(state.p)
        });
      }
      webglHost.style.cursor = "default";
    }

    /* ---------- Raycaster + Smooth Interactive 3D Drag-Orbit / Corner Drag / Lamp Switch ---------- */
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

    function projectCallout(obj, offsetY, verb, text) {
      if (!ui.onCallout || !obj) return;
      obj.updateWorldMatrix(true, false);
      calloutProjV.set(0, offsetY, 0).applyMatrix4(obj.matrixWorld).project(camera);
      if (calloutProjV.z >= 1 || calloutProjV.z <= -1) { ui.onCallout(null); return; }
      const rect = renderer.domElement.getBoundingClientRect();
      ui.onCallout({
        x: rect.left + (calloutProjV.x * 0.5 + 0.5) * rect.width,
        y: rect.top + (-calloutProjV.y * 0.5 + 0.5) * rect.height,
        verb,
        text
      });
    }

    function scrubActiveMechanism() {
      if (!activeMechanismDrag) return;
      raycaster.setFromCamera(pointer, camera);
      if (!raycaster.ray.intersectPlane(mechanismPlane, mechanismHit)) return;
      const { kind } = activeMechanismDrag;
      if (kind === "volvelle" && volvelleDial) {
        volvelleDial.group.updateWorldMatrix(true, false);
        mechanismLocal.copy(mechanismHit);
        volvelleDial.group.worldToLocal(mechanismLocal);
        const curAng = Math.atan2(-mechanismLocal.z, mechanismLocal.x);
        const delta = Math.atan2(Math.sin(curAng - activeMechanismDrag.startPointerAngle), Math.cos(curAng - activeMechanismDrag.startPointerAngle));
        const nextAngle = THREE.MathUtils.clamp(activeMechanismDrag.startAngle + delta, -Math.PI * 0.85, Math.PI * 0.85);
        setVolvelleAngle(nextAngle);
        const detent = Math.round(nextAngle / (Math.PI / 12));
        if (detent !== activeMechanismDrag.lastDetent) {
          activeMechanismDrag.lastDetent = detent;
          craftAudio?.playRouteTick(Math.abs(detent) % 4);
        }
        projectCallout(volvelleDial.group, 0.10, "TURN", "光影方位 " + Math.round(THREE.MathUtils.radToDeg(nextAngle)) + "°");
        return;
      }
      const sliderMap = { ch2: [ch2Slider, 2], ch3: [ch3Slider, 3], ch4: [ch4Slider, 4], ch5: [ch5Slider, 5] };
      const entry = sliderMap[kind];
      if (!entry || !entry[0]) return;
      const [slider, chIdx] = entry;
      slider.group.updateWorldMatrix(true, false);
      mechanismLocal.copy(mechanismHit);
      slider.group.worldToLocal(mechanismLocal);
      const span = slider.trackHalfSpan || 0.62;
      const v = THREE.MathUtils.clamp((mechanismLocal.x + span) / (2 * span), 0, 1);
      const res = setSliderProgress(chIdx, v, true);
      if (chIdx === 2 && res) {
        const labels = ["429 限流 · 通道 A", "短冷却分流闸门", "切至通道 B · 200", "official 回执完成"];
        projectCallout(slider.group, 0.08, "PULL", (labels[res.step] || "") + " · " + res.time + "s");
      } else if (chIdx === 3 && res) {
        const txt = res.mode === "fault" ? "env-03 隔离熔断" : res.mode === "restoring" ? "快照回滚 #VM-BASE-01" : "五层半调隔离健康巡检";
        projectCallout(slider.group, 0.08, "PULL", txt);
      } else if (chIdx === 4 && res) {
        projectCallout(slider.group, 0.08, "PULL", "光隧焦点 · " + (res.activeTitle || ""));
      } else if (chIdx === 5 && res) {
        projectCallout(slider.group, 0.08, "SUNDIAL", "塔影所指 · " + (res.date || "2026-12-05"));
      }
    }

    function finishDrag() {
      if (activeMechanismDrag) {
        try { renderer.domElement.releasePointerCapture(activeMechanismDrag.pointerId); } catch (e) {}
        activeMechanismDrag = null;
        suppressNextClick = true;
        webglHost.style.cursor = "grab";
        return;
      }
      if (cornerDrag.active) {
        endCornerDrag();
        return;
      }
      if (!orbitDragging) return;
      orbitDragging = false;
      if (dragMoved) suppressNextClick = true;
      webglHost.style.cursor = (hoveringCover || hoveringWindow || hoveringLamp) ? "pointer" : "grab";
    }

    const detachPointerEvents = bindBookPointerEvents(renderer.domElement, {
      pointerdown: function (ev) {
        if (ev.button !== 0 || ui.isTransitioning || ui.inDeepScene || entranceRig.active) return;
        markInteracted();
        if (edition === "portfolio") {
          if (stageShell.dataset.scene !== "book-open" || ui.currentChapter < 1) return;
          updateBookPointer(pointer, renderer.domElement, ev);
          raycaster.setFromCamera(pointer, camera);
          // V3: Direct 1:1 pointer dragging on Ch 1 Volvelle Dial & Ch 2/3/4 recessed vermilion pull-tab sliders
          if (volvelleDial?.group.visible && raycaster.intersectObjects(volvelleDial.hitTargets, false).length > 0) {
            if (raycaster.ray.intersectPlane(mechanismPlane, mechanismHit)) {
              volvelleDial.group.updateWorldMatrix(true, false);
              mechanismLocal.copy(mechanismHit);
              volvelleDial.group.worldToLocal(mechanismLocal);
              activeMechanismDrag = {
                kind: "volvelle",
                pointerId: ev.pointerId,
                startAngle: volvelleAngle,
                startPointerAngle: Math.atan2(-mechanismLocal.z, mechanismLocal.x),
                lastDetent: Math.round(volvelleAngle / (Math.PI / 12))
              };
              webglHost.style.cursor = "grabbing";
              try { renderer.domElement.setPointerCapture(ev.pointerId); } catch (e) {}
              return;
            }
          }
          for (const [kind, slider] of [["ch2", ch2Slider], ["ch3", ch3Slider], ["ch4", ch4Slider], ["ch5", ch5Slider]]) {
            if (slider?.group.visible && raycaster.intersectObjects(slider.hitTargets, false).length > 0) {
              activeMechanismDrag = { kind, pointerId: ev.pointerId, lastDetent: -1 };
              scrubActiveMechanism();
              webglHost.style.cursor = "grabbing";
              try { renderer.domElement.setPointerCapture(ev.pointerId); } catch (e) {}
              return;
            }
          }
          if (lamp.hitTargets && raycaster.intersectObjects(lamp.hitTargets, false).length > 0) return;
          if (pullTab?.visible && raycaster.intersectObjects(pullTabHitTargets, false).length > 0) return;
          if (isolationChamber?.group.visible && (
              raycaster.intersectObjects(isolationChamber.portalHitTargets || [], false).length > 0 ||
              raycaster.intersectObjects(isolationChamber.hitTargets, false).length > 0)) return;
          if (ch4Stand?.group.visible && (
              raycaster.intersectObjects(ch4Stand.portalHitTargets || [], false).length > 0 ||
              raycaster.intersectObjects(ch4Stand.hitTargets, false).length > 0)) return;
          if (ch5Steps?.group.visible && raycaster.intersectObjects(ch5Steps.hitTargets, false).length > 0) return;
          if (cinnabarSeal?.group.visible && raycaster.intersectObjects(cinnabarSeal.hitTargets, false).length > 0) return;
          if (gutterRibbon?.visible && bookmarkHitTargets.length && raycaster.intersectObjects(bookmarkHitTargets, false).length > 0) return;
          if (ui.currentChapter === 1 && craftsmanSig?.group.visible && windowLift > 0.85 &&
              raycaster.intersectObjects(craftsmanSig.hitTargets || [], false).length > 0) return;
          if (chapterCanEnter(ui.currentChapter) && popupPivot.visible &&
              raycaster.intersectObjects(papercraft.hitTargets, false).length > 0) return;
          const grab = detectPageCornerGrab(raycaster, pointer, camera, leftPageTop, rightPageTop, ui.currentChapter, activeChapters.length - 1);
          if (grab) beginCornerDrag(grab, ev);
          return;
        }
        orbitDragging = true;
        dragMoved = false;
        dragStartX = ev.clientX;
        dragStartY = ev.clientY;
        dragOriginYaw = targetOrbitYaw;
        dragOriginPitch = targetOrbitPitch;
        try { renderer.domElement.setPointerCapture(ev.pointerId); } catch (e) {}
      },
      pointermove: function (ev) {
        markInteracted();
        loupeClientX = ev.clientX;
        loupeClientY = ev.clientY;
        if (ui.isTransitioning || ui.inDeepScene || entranceRig.active) return;
        updateBookPointer(pointer, renderer.domElement, ev);
        pointerLive = true;
        if (activeMechanismDrag) {
          scrubActiveMechanism();
          webglHost.style.cursor = "grabbing";
          return;
        }
        if (cornerDrag.active) {
          const rawDx = cornerDrag.forward
            ? (cornerDrag.startX - ev.clientX)
            : (ev.clientX - cornerDrag.startX);
          cornerDrag.target = THREE.MathUtils.clamp(.025 + rawDx / cornerDrag.span, .015, .965);
          cornerDrag.cornerBias = THREE.MathUtils.clamp(-pointer.y * 1.25, -1, 1);
          dragVel.sample(cornerDrag.target, performance.now());
          if (Math.abs(dragVel.value) > 0.35) craftAudio?.playPageRustle(Math.abs(dragVel.value) * 0.75 + 0.55);
          webglHost.style.cursor = "grabbing";
          return;
        }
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
        raycaster.setFromCamera(pointer, camera);
        if (edition === "portfolio" && lamp.hitTargets) {
          hoveringLamp = raycaster.intersectObjects(lamp.hitTargets, false).length > 0;
          lamp.setHover?.(hoveringLamp);
          ui.onLampHover?.(hoveringLamp);
        } else {
          hoveringLamp = false;
        }
        if (ui.currentChapter === 0) {
          var hitsC = raycaster.intersectObjects(coverHitTargets, false);
          hoveringCover = hitsC.length > 0;
          hoveringWindow = false;
          hoverCorner = null;
          ui.onCornerHover?.(null);
          ui.onCallout?.(null);
          webglHost.style.cursor = (hoveringCover || hoveringLamp) ? "pointer" : "grab";
        } else {
          hoveringDial = edition === "portfolio" && Boolean(volvelleDial?.group.visible) &&
            raycaster.intersectObjects(volvelleDial.hitTargets, false).length > 0;
          volvelleDial?.setHover?.(hoveringDial);
          hoveringSliderKind = null;
          for (const [kind, slider] of [["ch2", ch2Slider], ["ch3", ch3Slider], ["ch4", ch4Slider], ["ch5", ch5Slider]]) {
            const hit = edition === "portfolio" && Boolean(slider?.group.visible) &&
              raycaster.intersectObjects(slider.hitTargets, false).length > 0;
            slider?.setHover?.(hit);
            if (hit) hoveringSliderKind = kind;
          }
          hoveringPullTab = edition === "portfolio" && Boolean(pullTab?.visible) &&
            raycaster.intersectObjects(pullTabHitTargets, false).length > 0;
          hoveringPortalCh1 = edition === "portfolio" && ui.currentChapter === 1 && Boolean(craftsmanSig?.group.visible) &&
            windowLift > 0.85 && !hoveringDial && !hoveringSeal && !hoveringBookmark &&
            (raycaster.intersectObjects(craftsmanSig.hitTargets || [], false).length > 0 ||
             (popupPivot.visible && raycaster.intersectObjects(papercraft.hitTargets, false).length > 0));
          craftsmanSig?.setHover?.(hoveringPortalCh1);
          hoveringPortalCh3 = edition === "portfolio" && ui.currentChapter === 3 && Boolean(isolationChamber?.group.visible) &&
            isolationLift > 0.85 && raycaster.intersectObjects(isolationChamber.portalHitTargets || [], false).length > 0;
          hoveringPortalCh4 = edition === "portfolio" && ui.currentChapter === 4 && Boolean(ch4Stand?.group.visible) &&
            ch4Lift > 0.85 && raycaster.intersectObjects(ch4Stand.portalHitTargets || [], false).length > 0;
          isolationChamber?.setPortalHover?.(hoveringPortalCh3);
          ch4Stand?.setPortalHover?.(hoveringPortalCh4);
          hoveringChamber = edition === "portfolio" && Boolean(isolationChamber?.group.visible) &&
            raycaster.intersectObjects(isolationChamber.hitTargets, false).length > 0;
          hoveringCh4 = edition === "portfolio" && Boolean(ch4Stand?.group.visible) &&
            raycaster.intersectObjects(ch4Stand.hitTargets, false).length > 0;
          hoveringCh5 = edition === "portfolio" && Boolean(ch5Steps?.group.visible) &&
            raycaster.intersectObjects(ch5Steps.hitTargets, false).length > 0;
          hoveringSeal = edition === "portfolio" && Boolean(cinnabarSeal?.group.visible) &&
            raycaster.intersectObjects(cinnabarSeal.hitTargets, false).length > 0;
          hoveringBookmark = edition === "portfolio" && Boolean(gutterRibbon?.visible) && bookmarkHitTargets.length > 0 &&
            raycaster.intersectObjects(bookmarkHitTargets, false).length > 0;
          gutterFlex?.setHover?.(hoveringBookmark);
          companionFlex?.setHover?.(hoveringBookmark);
          hoveringWindow = !hoveringLamp && !hoveringPullTab && !hoveringDial && !hoveringSliderKind && !hoveringBookmark && !hoveringSeal &&
            (hoveringPortalCh1 ||
             (ui.currentChapter === 2 && popupPivot.visible && raycaster.intersectObjects(papercraft.hitTargets, false).length > 0) ||
             hoveringPortalCh3 || hoveringPortalCh4);
          ui.onWindowHover?.(hoveringWindow);
          ui.onPullTabHover?.(hoveringPullTab);
          ui.onChamberHover?.(hoveringChamber);
          hoveringCover = false;
          // V4 + V13: Project crisp Paper Machines floating vermilion micro-callout above hovered 3D mechanism
          if (stageShell.dataset.scene === "book-open") {
            if (hoveringDial) projectCallout(volvelleDial.group, 0.12, "TURN", "按住旋转激光星盘 · 实时牵引拉丝黄铜台灯");
            else if (hoveringSliderKind === "ch2") projectCallout(ch2Slider.group, 0.08, "PULL", "左右拖拽红签 · 1:1 回放 429 换路光廊");
            else if (hoveringSliderKind === "ch3") projectCallout(ch3Slider.group, 0.08, "PULL", "左右拖拽红签 · 切换五层半调隔离舱熔断与回滚");
            else if (hoveringSliderKind === "ch4") projectCallout(ch4Slider.group, 0.08, "PULL", "左右拖拽红签 · 穿梭五层偏心半调光隧焦点");
            else if (hoveringSliderKind === "ch5") projectCallout(ch5Slider.group, 0.08, "SUNDIAL", "拖拽日晷红签 · 转动黄铜灯影扫过 Paper City 桁架塔");
            else if (hoveringSeal) projectCallout(cinnabarSeal.group, 0.14, "STAMP", "点击重新落印朱砂篆刻「工匠造物」");
            else if (hoveringBookmark) projectCallout(bookmarkCharm || gutterRibbon, 0.48, "BOOKMARK", "点击轻拨真丝织锦书签 · 标记当前章节");
            else if (hoveringPortalCh1) projectCallout(popupPivot, WINDOW_CENTER + 0.56, "ENTER ▸", "点击「工匠」穿窗入殿 · 步入流金活字造物星穹");
            else if (hoveringPortalCh3) projectCallout(isolationChamber.group, 1.56, "ENTER ▸", "点击穿孔入镜 · 步入多环境隔离交互展厅");
            else if (hoveringPortalCh4) projectCallout(ch4Stand.group, 1.56, "ENTER ▸", "点击穿孔入镜 · 飞穿激光半调光隧查看笔记");
            else if (hoveringWindow) projectCallout(popupPivot, WINDOW_CENTER + 0.55, "ENTER ▸", "点击步入 429 限流换路深层空间");
            else if (hoveringChamber) projectCallout(isolationChamber.group, 1.56, "ISOLATE", "点击隔离拱龛触发熔断 · 点击中心拱洞穿孔入镜");
            else if (hoveringCh4) projectCallout(ch4Stand.group, 1.56, "FOCUS", "点击光隧切卡 · 点击发光焦心穿孔入镜");
            else if (hoveringCh5) projectCallout(ch5Steps.group, 1.15, "CITY", "点击 Paper City 折纸建筑步进里程碑 · 下方拖签移光");
            else ui.onCallout?.(null);
          } else {
            ui.onCallout?.(null);
          }
          if (edition === "portfolio" && !hoveringLamp && !hoveringDial && !hoveringSliderKind && !hoveringPullTab && !hoveringChamber && !hoveringCh4 && !hoveringCh5 && !hoveringSeal && !hoveringBookmark && !hoveringWindow && stageShell.dataset.scene === "book-open") {
            hoverCorner = detectPageCornerGrab(raycaster, pointer, camera, leftPageTop, rightPageTop, ui.currentChapter, activeChapters.length - 1);
            ui.onCornerHover?.(hoverCorner);
          } else {
            hoverCorner = null;
            ui.onCornerHover?.(null);
          }
          webglHost.style.cursor = (hoveringDial || hoveringSliderKind) ? "grab"
            : (hoveringWindow || hoveringLamp || hoveringPullTab || hoveringChamber || hoveringCh4 || hoveringCh5 || hoveringSeal || hoveringBookmark) ? "pointer"
            : hoverCorner ? "grab"
            : (edition === "portfolio" ? "default" : "grab");
        }
      },
      pointerup: finishDrag,
      pointercancel: finishDrag,
      pointerleave: function () {
        hoveringCover = false;
        hoveringWindow = false;
        hoveringLamp = false;
        hoveringDial = false;
        hoveringSliderKind = null;
        hoveringPortalCh1 = false;
        hoveringPortalCh3 = false;
        hoveringPortalCh4 = false;
        hoveringPullTab = false;
        hoveringChamber = false;
        hoveringCh4 = false;
        hoveringCh5 = false;
        hoveringSeal = false;
        hoveringBookmark = false;
        craftsmanSig?.setHover?.(false);
        gutterFlex?.setHover?.(false);
        companionFlex?.setHover?.(false);
        hoverCorner = null;
        pointerLive = false;
        lamp.setHover?.(false);
        volvelleDial?.setHover?.(false);
        ch2Slider?.setHover?.(false);
        ch3Slider?.setHover?.(false);
        ch4Slider?.setHover?.(false);
        ch5Slider?.setHover?.(false);
        isolationChamber?.setPortalHover?.(false);
        ch4Stand?.setPortalHover?.(false);
        ui.onLampHover?.(false);
        ui.onPullTabHover?.(false);
        ui.onChamberHover?.(false);
        ui.onCornerHover?.(null);
        ui.onWindowHover?.(false);
        ui.onCallout?.(null);
        if (!orbitDragging && !cornerDrag.active && !activeMechanismDrag) webglHost.style.cursor = "default";
      },
      dblclick: function () {
        targetOrbitYaw = 0;
        targetOrbitPitch = 0;
      },
      click: function (ev) {
        markInteracted();
        if (suppressNextClick) { suppressNextClick = false; return; }
        if (ui.isTransitioning || ui.inDeepScene || entranceRig.active) return;
        updateBookPointer(pointer, renderer.domElement, ev);
        raycaster.setFromCamera(pointer, camera);
        if (edition === "portfolio" && lamp.hitTargets &&
            raycaster.intersectObjects(lamp.hitTargets, false).length > 0) {
          cycleLampMood();
          return;
        }
        if (edition === "portfolio" && pullTab?.visible &&
            raycaster.intersectObjects(pullTabHitTargets, false).length > 0) {
          stepPull429();
          return;
        }
        if (edition === "portfolio" && ui.currentChapter === 3 && isolationChamber?.group.visible &&
            raycaster.intersectObjects(isolationChamber.portalHitTargets || [], false).length > 0) {
          enterDeepScene();
          return;
        }
        if (edition === "portfolio" && ui.currentChapter === 4 && ch4Stand?.group.visible &&
            raycaster.intersectObjects(ch4Stand.portalHitTargets || [], false).length > 0) {
          enterDeepScene();
          return;
        }
        if (edition === "portfolio" && isolationChamber?.group.visible &&
            raycaster.intersectObjects(isolationChamber.hitTargets, false).length > 0) {
          toggleIsolationFault();
          return;
        }
        if (edition === "portfolio" && ch4Stand?.group.visible &&
            raycaster.intersectObjects(ch4Stand.hitTargets, false).length > 0) {
          cycleNotebookCard();
          return;
        }
        if (edition === "portfolio" && ch5Steps?.group.visible &&
            raycaster.intersectObjects(ch5Steps.hitTargets, false).length > 0) {
          cycleTimelineStep();
          return;
        }
        if (edition === "portfolio" && cinnabarSeal?.group.visible &&
            raycaster.intersectObjects(cinnabarSeal.hitTargets, false).length > 0) {
          stampSeal(false);
          return;
        }
        if (edition === "portfolio" && gutterRibbon?.visible && bookmarkHitTargets.length &&
            raycaster.intersectObjects(bookmarkHitTargets, false).length > 0) {
          gutterFlex?.flick?.(1.35, 1);
          companionFlex?.flick?.(1.15, -1);
          craftAudio?.playPageRustle?.(0.55);
          ui.onCallout?.(null);
          ui.onBookmarkToggle?.(ui.currentChapter);
          return;
        }
        if (edition === "portfolio" && ui.currentChapter === 1 && craftsmanSig?.group.visible && windowLift > 0.85 &&
            (raycaster.intersectObjects(craftsmanSig.hitTargets || [], false).length > 0 ||
             (popupPivot.visible && raycaster.intersectObjects(papercraft.hitTargets, false).length > 0))) {
          enterDeepScene();
          return;
        }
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
    function openCoverToChapter(targetIdx, onDone, instant) {
      ensureCoverTurnReady();
      ui.isTransitioning = true;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      if (craftsmanSig) craftsmanSig.hide();
      syncUI();
      setSpreadChapterTextures(targetIdx);
      setRightPrint(0,targetIdx);
      syncChapter2Media(edition, ui, targetIdx, ensureChapter2VideoTexture);
      leftBlock.visible = false;
      leftBlock.scale.y = edition === "portfolio" ? 1 : .05;
      if (gutterRibbon) {
        gutterRibbon.visible = false;
        if (companionRibbon) companionRibbon.visible = false;
        if (bookmarkCharm) bookmarkCharm.visible = false;
        if (openBindingGroup) openBindingGroup.visible = false;
        if (closedHeadbands) closedHeadbands.visible = true;
        ribbonMesh.visible = true;
      }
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
      syncChapter2Media(edition, ui, 0, ensureChapter2VideoTexture);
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
          hidePageMechanisms();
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
      }
      prepareChapter(fromIdx);
      prepareChapter(toIdx);
      ui.isTransitioning = true;
      suppressNextClick = false;
      targetOrbitYaw = targetOrbitPitch = 0;
      if (fromIdx === 1 && craftsmanSig?.group.visible) craftsmanSig.foldDown(0.19);
      else craftsmanSig?.hide();
      cinnabarSeal?.hide();
      hidePageMechanisms();
      ui.onWindowHover?.(false);
      beginTurnMedia(toIdx);
      syncUI();

      const forward = toIdx > fromIdx;
      const earlier = ui.growthExpanded === true;
      turnBackChapter = forward || edition === "platform" ? toIdx : fromIdx;
      turnFrontChapter = forward ? fromIdx : toIdx;
      uploadMovingInk(turnInkBack, turnBackChapter, "left");
      uploadMovingInk(turnInkFront, turnFrontChapter, "right", earlier);
      leafFrontMat.map = rightTexes[turnFrontChapter];
      leafBackMat.map = useHtmlSurfaces ? leftPaperSheetTex : leftTexes[turnBackChapter];
      leafFrontMat.needsUpdate = leafBackMat.needsUpdate = true;
      turnPivot.rotation.z = forward ? 0 : Math.PI;
      const fold = {value:Math.max(windowLift, isolationLift, ch4Lift, ch5Lift)};
      const leaf = {value:0};
      const finish = () => {
        if (stationaryInkTimeline === timeline && !inkHandoverPending) stationaryInkTimeline = null;
        if (roomRevealGate?.timeline === timeline) roomRevealGate = null;
        ui.isTransitioning = false;
        if (craftsmanSig && toIdx === 1 && !ui.hasQueuedChapter?.() && craftsmanSig.getState() === "hidden") {
          craftsmanSig.play(false);
          stampSeal(true);
        }
        syncPageMechanisms();
        resumeTurnMedia(toIdx);
        onDone?.();
        syncUI();
      };

      const timeline = gsap.timeline({onComplete:finish});
      activeTween = timeline;
      stationaryInkTimeline = usesStationaryTurnInk() ? timeline : null;
      inkHandoverPending = false;
      preprojectSettledInk = false;
      const foldsWindow = chapterHasWindow(fromIdx);
      const foldsOrigami = chapterHasOrigami(fromIdx);
      // V13 Silky Pop-Up Fold-Down: velvety 0.21s power3.inOut fold flat right before the leaf catches air (zero harsh 2-frame snap!).
      const foldDuration = edition === "portfolio" ? (foldsOrigami ? .21 : .22) : .18;
      const leafStart = fold.value > 0 && (foldsWindow || foldsOrigami) ? foldDuration : 0;
      if (foldsWindow && fold.value>0) {
        timeline.to(fold,{
          value:0,duration:foldDuration,ease:edition === "portfolio" ? "power3.inOut" : "sine.inOut",
          onUpdate:() => setPaperRise(fold.value,fromIdx,0,0,true),
          onComplete:() => setPaperRise(0,toIdx,0,0,true)
        }, 0);
      } else if (foldsOrigami && fold.value>0) {
        timeline.to(fold,{
          value:0,duration:foldDuration,ease:"power3.inOut",
          onUpdate:() => setOrigamiRise(fold.value, fromIdx),
          onComplete:() => foldAllOrigami()
        }, 0);
      }
      function poseLeaf(weight,lift,flutter = 0, bias = 1) {
        turnPivot.rotation.z = (forward ? weight : 1-weight)*Math.PI;
        if (edition === "portfolio") {
          turnPivot.position.x = .016*Math.cos(turnPivot.rotation.z);
          // V9 Flush-anchored spine pivot: elastica curve integrates directly above bound crown with zero spine float
          turnPivot.position.y = COVER_T+BLOCK_T+.005+.018*lift;
        } else {
          turnPivot.position.y = COVER_T+BLOCK_T+.035+.034*lift;
        }
        currentTurnBend = edition === "portfolio" ? Math.max(0, lift * .90 + flutter) : lift * .29;
        applyLeafBend(currentTurnBend, weight, bias, forward);
      }
      timeline.call(() => {
        craftAudio?.playPageRustle(1.15);
        if (turnDust) turnDust.cloud.scale.x = forward ? 1 : -1;
        if (!foldsWindow || edition !== "portfolio") setPaperRise(0,toIdx);
        setLeafRightPrint(forward ? 1 : 0,turnFrontChapter);
        if (forward) {
          turnRevealFront.value = 1;
          turnRevealBack.value = 0;
          stationaryRevealLeft.value = 1;
          stationaryRevealRight.value = 0;
        } else {
          turnRevealBack.value = 1;
          turnRevealFront.value = 0;
          stationaryRevealRight.value = 1;
          stationaryRevealLeft.value = 0;
        }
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
        if (stationaryInkTimeline === timeline) bindStationaryTurnInk(earlier);
        poseLeaf(0,0,0,1.08);
        if (edition === "portfolio") flattenTurnArtwork(toIdx);
        turnPivot.visible = true;
      }, [], leafStart);
      timeline.to(leaf,{
        value:1,duration:edition === "portfolio" ? .94 : .82,ease:"none",
        onUpdate:() => {
          const angle = leaf.value;
          // V13 Anti-Clip Guard (fires cleanly after 0.21s velvety fold finishes): once leaf lifts past 0.08, outgoing sculpture is 100% flat!
          if (edition === "portfolio" && angle >= .08) {
            if (windowLift > 0) setPaperRise(0, toIdx);
            if (isolationLift > 0 || ch4Lift > 0 || ch5Lift > 0) foldAllOrigami();
          }
          preprojectSettledInk = angle >= .82;
          const eased = angle * angle * angle * (10 + angle * (-15 + 6 * angle));
          // V9 Luxury 75gsm sheet kinematics: deliberate lower-corner breakaway -> graceful buoyant flight -> air-cushion exhale settle
          const weight = edition === "portfolio"
            ? THREE.MathUtils.clamp(eased + 1.85 * (angle * (1 - angle)) ** 3 + .12 * angle * (1 - angle) ** 3, 0, 1)
            : angle * angle * (3 - 2 * angle);
          const lift = Math.sin(weight*Math.PI);
          const settle = Math.max(0, (angle - .76) / .24);
          const flutter = (.046 * Math.sin(settle * Math.PI * 2.5) + .016 * Math.sin(settle * Math.PI * 5.0)) * (1 - settle) ** 2;
          const dynamicBias = THREE.MathUtils.lerp(1.08, 0.25, THREE.MathUtils.smoothstep(weight, 0.12, 0.88));
          poseLeaf(weight,lift,flutter,dynamicBias);
          // V9.5 Synchronized Xuan-Paper Capillary Ink Emergence: blooms as back face swings into raking lamplight & locks 1.0 before landing!
          const incomingRev = THREE.MathUtils.smoothstep(angle, .32, .96);
          const uncoveredRev = THREE.MathUtils.smoothstep(angle, .14, .88);
          if (forward) {
            turnRevealBack.value = incomingRev;
            stationaryRevealRight.value = uncoveredRev;
          } else {
            turnRevealFront.value = incomingRev;
            stationaryRevealLeft.value = uncoveredRev;
          }
          turnWash = lift*lift;
          turnDirection = forward ? 1 : -1;
          leafLight.value.set(0, turnWash * (edition === "portfolio" ? 2.52 : 2.05));
          turnDust?.sample(.14+angle*.52,.92*THREE.MathUtils.smoothstep(angle,.06,.65));
          turnShadowMesh.position.x = turnDirection*(.44-weight)*1.45;
          turnShadowMesh.scale.x = 0.72 + 0.42 * lift;
          turnShadowMesh.material.opacity = lift * (edition === "portfolio" ? .26 : .42);
        },
        onComplete:() => {
          turnPivot.visible = false;
          inkHandoverPending = stationaryInkTimeline === timeline;
          preprojectSettledInk = false;
          currentTurnBend = turnWash = 0;
          turnLanding = edition === "portfolio" ? 1 : 0;
          if (edition === "portfolio") pageLandGlow = 1;
          leafLight.value.y = 0;
          turnRevealFront.value = turnRevealBack.value = stationaryRevealLeft.value = stationaryRevealRight.value = 1;
          applyLeafBend(0);
          turnShadowMesh.material.opacity = 0;
          turnShadowMesh.scale.x = 1;
          setSpreadChapterTextures(toIdx);
          if (inkHandoverPending) bindStationaryTurnInk(earlier);
          setRightPrint(0,toIdx);
          ui.onChapterLanded?.(toIdx);
        }
      }, leafStart);
      if (edition === "portfolio") {
        appendChapterReveal(timeline,toIdx,{settleDust:true,waitForRoom:toIdx === 2});
      } else {
        const print = {value:0};
        timeline.to(print,{
          value:1,duration:.36,delay:.06,ease:"power2.out",
          onUpdate:() => setRightPrint(print.value,toIdx)
        });
        if (chapterHasWindow(toIdx)) {
          const rise = {value:0};
          timeline.to(rise,{
            value:1,duration:.68,ease:"power2.out",
            onUpdate:() => setPaperRise(rise.value,toIdx)
          }, "-=.12");
        }
      }
    }

    function hastenChapterTurn() {
      if (stationaryInkTimeline && stationaryInkTimeline === activeTween) {
        // Immediately flatten any standing or half-risen pop-up so rapid queued turns never clip!
        flattenTurnArtwork(ui.currentChapter);
        activeTween.timeScale(turnPivot.visible ? 2.6 : 6.0);
      } else if (edition === "platform" && activeTween && typeof activeTween.timeScale === "function") {
        activeTween.timeScale(turnPivot.visible ? 2.8 : 5.0);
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
      if (edition === "portfolio") {
        // V6: Gather gallery dust inside the slanted side window beam & outer pilasters so the central card reading zone stays serene!
        if (i % 5 < 4) {
          const leftBeam = randomGrain() < 0.72;
          if (leftBeam) {
            x = -0.5 + 0.24 * randomGrain() ** 1.45;
            y = -0.42 + randomGrain() * 0.92;
          } else {
            x = 0.5 - 0.16 * randomGrain() ** 1.8;
            y = -0.45 + randomGrain() * 0.90;
          }
        } else {
          // Delicate upper-window halo motes well above the foreground card
          x = (randomGrain() - 0.5) * 0.86;
          y = 0.22 + randomGrain() * 0.28;
        }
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
      uniforms:{time:{value:0},density:{value:0},bloom:{value:0},warpMode:{value:0},ratio:{value:renderer.getPixelRatio()},
        spread:{value:edition === "portfolio" ? new THREE.Vector2(.24,.16) : new THREE.Vector2(.18,.105)},
        scatter:{value:0},apertureBurst:{value:0},windowCenter:{value:WINDOW_CENTER},windowRadius:{value:WINDOW_WIDTH*.5},
        vortex:{value:new THREE.Vector3(0,0,0)}},
      vertexShader:`
        varying vec3 ink;
        varying float flake;
        varying float beamMask;
        uniform float time,ratio,bloom,warpMode,scatter,apertureBurst,windowCenter,windowRadius;
        uniform vec2 spread;
        uniform vec3 vortex;
        void main(){
          vec3 p=position;
          flake = fract(sin(dot(p,vec3(28.37,47.11,13.21)))*43758.54);
          vec2 fromCenter = p.xy - vec2(0.,windowCenter);
          vec2 dir = fromCenter / max(.08, length(fromCenter));
          float blossom = apertureBurst;
          float ring = mix(.04, .58 + .84 * flake, blossom);
          if (warpMode > .01) {
            // V11 360-degree golden stardust vortex streaming past the lens through the 5-layer carved tunnel!
            float ang = warpMode * (.95 + 2.35 * flake) * (.35 + scatter);
            float cs = cos(ang), sn = sin(ang);
            vec2 radial = vec2(dir.x * cs - dir.y * sn, dir.x * sn + dir.y * cs);
            float rOrb = (.18 + .72 * flake) * (.75 + scatter * .85);
            vec2 warpXY = vec2(0., windowCenter) + radial * rOrb;
            p.xy = mix(p.xy, warpXY, warpMode * .82);
            p.z = mix(p.z, .32 - 2.15 * fract(flake + scatter * (.55 + .45 * flake)), warpMode * .78);
          }
          p.xy = mix(p.xy, vec2(0., windowCenter) + dir * ring, blossom * .72);
          p.z = mix(p.z, -.04 - .24 * flake, blossom * .65);
          p.x += (.028+spread.x*bloom)*sin(time*.72+p.z*4.+p.y*6.) + (.018*sin(p.y*5.2-time*.55)*cos(p.z*3.1));
          p.y += (.018+spread.y*bloom)*cos(time*.62+p.x*7.+p.z*3.) + (.014*cos(p.x*4.8+time*.48));
          p.xy += vec2(-vortex.y, vortex.x) * vortex.z * (.09 + .08 * flake);
          p.xy += dir * scatter * (.55 + .95 * flake);
          p.z -= .12 * bloom * flake;
          // V6 Reading-zone protection inside calm 429 gallery; opens 360-deg luminous tunnel during active warpMode!
          float sideShaft = smoothstep(0.26, 0.56, abs(p.x));
          float upperShaft = smoothstep(0.24, 0.52, p.y - windowCenter);
          float safeDeep = clamp(max(sideShaft, upperShaft * 0.85), 0.0, 1.0);
          beamMask = mix(mix(1.0, safeDeep, smoothstep(0.12, 0.55, bloom)), 1.0, warpMode);
          vec4 eye=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*eye;
          gl_PointSize=clamp((1.9+14.5*blossom*flake+(3.2+4.8*warpMode)*bloom*flake)/max(.22,-eye.z),1.0,16.5)*ratio;
          ink=color;
        }`,
      fragmentShader:`
        varying vec3 ink;
        varying float flake;
        varying float beamMask;
        uniform float density,bloom;
        void main(){
          vec2 q = gl_PointCoord-.5;
          float r = length(vec2(q.x + q.y*(flake-.5),q.y*(1.05+flake)));
          float opacity = density*beamMask*(.62+.92*flake)*(1.-smoothstep(.08,.48,r));
          gl_FragColor=vec4(ink,opacity);
          #include <encodings_fragment>
        }`
    });
    const passage = new THREE.Points(volume,dustInk);
    passage.renderOrder=5;
    passage.frustumCulled = false;
    popupPivot.add(passage);
    passage.visible=false;
    // Shared zero-overhead world-space golden starburst warp cloud for Ch 3 & Ch 4 halftone tunnel fly-throughs
    const portalWarp = new THREE.Points(volume, dustInk);
    portalWarp.renderOrder = 6;
    portalWarp.frustumCulled = false;
    portalWarp.visible = false;
    scene.add(portalWarp);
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

    let activePassageChapter = 2;
    let activePassageReveal = null;
    const heroPosition = new THREE.Vector3();
    const tunnelPosition = new THREE.Vector3();
    const lookAperture = new THREE.Vector3();

    function quinticStep(x, edge0, edge1) {
      const u = THREE.MathUtils.clamp((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
      return u * u * u * (10 + u * (-15 + 6 * u));
    }

    function renderPassage(percent, initial) {
      const t = THREE.MathUtils.clamp(percent, 0, 1);
      const archive = edition === "portfolio";
      const isCraftsmanPortal = archive && activePassageChapter === 1;
      const isHalftonePortal = archive && (activePassageChapter === 3 || activePassageChapter === 4);
      const isFullPassPortal = isCraftsmanPortal || isHalftonePortal;

      // V11 + V13 3-Act Cinema Portal Rail (Ch 1 「工匠」 Parting Monoliths, Ch 2 429 Arch, Ch 3 Isolation Vault, Ch 4 Lotus Tunnel):
      // Act 1 (0.00 -> 0.35): Graceful jib-arm arc onto exact symmetrical optical centerline (ZERO 1-frame snap!)
      // Act 2 (0.34 -> 0.90): Dramatic threshold breath -> measured glide dead-center THROUGH every carved layer
      // Act 3 (0.76 -> 1.00): Luminous golden stardust emergence & silky cross-dissolve handover into deep world!
      const align = quinticStep(t, 0, isFullPassPortal ? .35 : (archive ? .36 : .52));
      const advance = quinticStep(t, isFullPassPortal ? .34 : (archive ? .36 : .22), isFullPassPortal ? .96 : .98);
      const heroDist = isCraftsmanPortal ? 3.45 : isHalftonePortal ? 3.05 : (archive ? 3.55 : 2.95);
      const endDist = isCraftsmanPortal ? -0.92 : isHalftonePortal ? (activePassageChapter === 3 ? -1.42 : -1.38) : (archive ? .78 : -.43);
      const depth = isFullPassPortal
        ? THREE.MathUtils.lerp(heroDist, endDist, advance)
        : archive
          ? 1 / THREE.MathUtils.lerp(1 / heroDist, 1 / endDist, advance)
          : THREE.MathUtils.lerp(heroDist, endDist, advance);
      passageAlign = align;
      passageProgress = t;

      // Blend out any residual hover peek/orbit smoothly across Act 1 so frame 0 has ZERO snap!
      const residual = 1 - align;
      peekX = (initial.peekX || 0) * residual;
      peekY = (initial.peekY || 0) * residual;
      hoverParallaxX = (initial.hoverX || 0) * residual;
      hoverParallaxY = (initial.hoverY || 0) * residual;

      // Act 1 sweeps cleanly from initial reading pose -> dead-center heroDist with subtle upward crane arc;
      // Act 2 glides straight down the exact optical normal with zero lateral drift!
      heroPosition.copy(apertureCenter).addScaledVector(normal, heroDist);
      tunnelPosition.copy(apertureCenter).addScaledVector(normal, depth);
      enterPosition.set(initial.px, initial.py, initial.pz).lerp(tunnelPosition, align);
      if (archive) {
        const jibArc = Math.sin(Math.PI * align) * (1 - advance);
        enterPosition.y += .16 * jibArc;
      }

      // Gaze first locks squarely onto the glowing center of the carving, then gazes deep down the optical tunnel
      const gazeDeep = quinticStep(t, .22, .62);
      lookAperture.copy(apertureCenter).lerp(passageTarget, gazeDeep);
      enterTarget.set(initial.tx, initial.ty, initial.tz).lerp(lookAperture, align);

      camState.px = enterPosition.x;
      camState.py = enterPosition.y;
      camState.pz = enterPosition.z;
      camState.tx = enterTarget.x;
      camState.ty = enterTarget.y;
      camState.tz = enterTarget.z;

      // Subtle telephoto compression at hero framing -> exhilarating optical warp breath passing through the layers -> serene settle
      const heroCompress = archive ? (isCraftsmanPortal ? -2.7 : -2.4) * Math.sin(Math.PI * quinticStep(t, .04, .44)) : 0;
      const warpBreath = isCraftsmanPortal
        ? 9.2 * Math.sin(Math.PI * quinticStep(t, .34, .98))
        : isHalftonePortal
          ? 11.4 * Math.sin(Math.PI * quinticStep(t, .34, .98))
          : archive
            ? 5.6 * Math.sin(Math.PI * quinticStep(t, .34, .95))
            : 0;
      camState.fov = openFov + heroCompress + warpBreath;

      if (isCraftsmanPortal) {
        // V13 Ceremonial Parting of 「工」「匠」 Monoliths + Breathing 步步锦 Lattice + Golden Stardust Vortex!
        const ch1Spread = quinticStep(t, .16, .86);
        papercraft.setFlySpread?.(ch1Spread);
        craftsmanSig?.setPortalSplit?.(quinticStep(t, .06, .86));
        portalWarp.position.copy(apertureCenter).addScaledVector(portalUp, -WINDOW_CENTER).addScaledVector(normal, THREE.MathUtils.lerp(0.32, -0.96, advance));
      } else if (isHalftonePortal) {
        const layerSpread = quinticStep(t, .14, .88);
        if (activePassageChapter === 3) isolationChamber?.setFlySpread?.(layerSpread);
        else if (activePassageChapter === 4) ch4Stand?.setFlySpread?.(layerSpread);
        portalWarp.position.copy(apertureCenter).addScaledVector(portalUp, -WINDOW_CENTER).addScaledVector(normal, THREE.MathUtils.lerp(0.28, -1.05, advance));
      } else if (archive) {
        const ch2Spread = quinticStep(t, .20, .78) * (1 - quinticStep(t, .82, .99));
        papercraft.setFlySpread?.(ch2Spread);
      }

      const travel = THREE.MathUtils.smoothstep(t,.26,.90);
      const z = edition === "portfolio" ? previewDepth : THREE.MathUtils.lerp(previewDepth,-.88,travel);
      const ratio = setReplayCrop(edition === "portfolio" ? 0 : travel);
      evidenceGlaze.value = 1 - THREE.MathUtils.smoothstep(t, .34, .88);
      papercraft.gate.position.z = z;
      inside.position.z = z - .03;
      backingUniforms.depth.value = inside.position.z;
      const widthPerDepth = 2 * Math.tan(THREE.MathUtils.degToRad(camState.fov * .5)) * Math.min(camera.aspect,ratio);
      const fit = Math.min(1,widthPerDepth * (depth-z) / (WINDOW_WIDTH + .025 + .006 * widthPerDepth));
      papercraft.gate.scale.setScalar(edition === "portfolio" ? 1 : THREE.MathUtils.lerp(1,fit,THREE.MathUtils.smoothstep(t,.22,.48)));
      papercraft.back.visible = edition === "portfolio" ? false : t < .87;
      inside.visible = edition === "portfolio" ? false : t > .48;

      // Rich golden stardust tunnel bloom across Act 2 -> graceful dissolve into deep gallery
      const bloom = THREE.MathUtils.smoothstep(t, .18, .50) * (1 - THREE.MathUtils.smoothstep(t, isFullPassPortal ? .86 : .72, 1.0));
      const warpMode = isFullPassPortal
        ? quinticStep(t, .24, .48)
        : archive
          ? quinticStep(t, .28, .48) * (1 - quinticStep(t, .76, .95))
          : 0;
      dustInk.uniforms.warpMode.value = warpMode;
      dustInk.uniforms.bloom.value = bloom;
      dustInk.uniforms.density.value = bloom * (isCraftsmanPortal ? 2.95 : isHalftonePortal ? 2.65 : (edition === "portfolio" ? 1.95 : .94));
      if (edition === "portfolio") {
        dustInk.uniforms.scatter.value = quinticStep(t, isFullPassPortal ? .28 : .36, isFullPassPortal ? .96 : .88);
        dustInk.uniforms.apertureBurst.value = THREE.MathUtils.smoothstep(t, .18, .44) * (1 - THREE.MathUtils.smoothstep(t, isFullPassPortal ? .74 : .58, isFullPassPortal ? .96 : .86));
      }

      // Smooth cross-dissolve handover into deep HTML/canvas world across Act 3 (works both forward & reverse!)
      const revealAlpha = isFullPassPortal ? quinticStep(t, .76, .99) : quinticStep(t, .82, 1.0);
      activePassageReveal?.(revealAlpha, t);
    }

    function pushCameraIntoWindow(onEntered, instant = false, onReveal = null) {
      activePassageChapter = ui.currentChapter;
      activePassageReveal = typeof onReveal === "function" ? onReveal : null;
      if (edition === "portfolio" && ui.currentChapter === 2) warmReadingRoom();
      ui.isTransitioning = !instant;
      hidePageMechanisms();
      ui.onWindowHover?.(false);
      syncUI();
      // V11 + V13 Perfected Multi-Chapter Optical Tunnel Alignment:
      // Ch 1 (「工匠」 Parting Monoliths -> Kinetic Gold-Leaf Sanctuary), Ch 2 (4-Layer 步步锦 -> 429 Diorama), Ch 3 (Halftone Vault), Ch 4 (Lotus Tunnel)
      const isCraftsmanPortal = edition === "portfolio" && ui.currentChapter === 1;
      if (isCraftsmanPortal && !instant) craftAudio?.playAtelierChime?.("enter");
      const isHalftonePortal = edition === "portfolio" && (ui.currentChapter === 3 || ui.currentChapter === 4);
      const isFullPassPortal = isCraftsmanPortal || isHalftonePortal;
      const portalObj = ui.currentChapter === 3 && isolationChamber?.group.visible
        ? isolationChamber.group
        : ui.currentChapter === 4 && ch4Stand?.group.visible
          ? ch4Stand.group
          : popupPivot;
      const portalY = ui.currentChapter === 3 ? 0.62 : ui.currentChapter === 4 ? 0.76 : WINDOW_CENTER;
      const portalZ = isHalftonePortal ? -0.02 : 0;
      portalObj.updateWorldMatrix(true, false);
      apertureCenter.set(0, portalY, portalZ);
      portalObj.localToWorld(apertureCenter);
      const rotation = portalObj.getWorldQuaternion(new THREE.Quaternion());
      normal.set(0,0,1).applyQuaternion(rotation);
      portalUp.set(0,1,0).applyQuaternion(rotation);
      portalRight.set(1,0,0).applyQuaternion(rotation);
      passageTarget.copy(apertureCenter).addScaledVector(normal,-3.2);
      readingPose = { ...camState, orbitYaw, orbitPitch, targetOrbitYaw, targetOrbitPitch };
      // Capture exact live camera position AND live parallax offsets so frame 0 has ZERO snap!
      const initial = {
        ...camState,
        px: camera.position.x - peekX - hoverParallaxX,
        py: camera.position.y - peekY - hoverParallaxY,
        pz: camera.position.z,
        peekX,
        peekY,
        hoverX: hoverParallaxX,
        hoverY: hoverParallaxY
      };
      orbitYaw = orbitPitch = targetOrbitYaw = targetOrbitPitch = 0;
      const move = {fraction:0};
      passage.visible = ui.currentChapter === 2 || edition === "platform";
      if (isFullPassPortal) {
        portalWarp.quaternion.copy(rotation);
        portalWarp.position.copy(apertureCenter).addScaledVector(portalUp, -WINDOW_CENTER).addScaledVector(normal, isCraftsmanPortal ? 0.32 : 0.28);
        portalWarp.visible = true;
      } else {
        portalWarp.visible = false;
      }
      if (instant) {
        renderPassage(1, initial);
        ui.isTransitioning = false;
        onEntered?.();
        syncUI();
        return;
      }
      const duration = isCraftsmanPortal ? 3.20 : isHalftonePortal ? 3.05 : (edition === "portfolio" ? 2.85 : 1.45);
      journey = gsap.timeline({
        onComplete() {
          ui.isTransitioning = false;
          onEntered?.();
        }
      });
      activeTween = journey;
      journey.to(move,{fraction:1,duration,ease:"none",onUpdate:() => renderPassage(move.fraction,initial)});
    }

    function pullCameraOutOfWindow(onExited) {
      if (!journey) {
        if (readingPose) {
          const {orbitYaw:yaw, orbitPitch:pitch, targetOrbitYaw:yawTarget, targetOrbitPitch:pitchTarget, ...pose} = readingPose;
          Object.assign(camState,pose);
          orbitYaw = yaw;
          orbitPitch = pitch;
          targetOrbitYaw = yawTarget;
          targetOrbitPitch = pitchTarget;
        } else {
          setCameraPose(getOpenPose());
        }
        activePassageReveal?.(0, 0);
        resetPassage();
        onExited?.();
        syncUI();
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
      journey.timeScale(1.18).reverse();
    }

    function resetPassage() {
      journey?.kill();
      journey = null;
      readingPose = null;
      activePassageReveal = null;
      passage.visible = portalWarp.visible = inside.visible = false;
      passageAlign = 0;
      passageProgress = 0;
      camState.fov = openFov;
      papercraft.setFlySpread?.(0);
      craftsmanSig?.setPortalSplit?.(0);
      isolationChamber?.setFlySpread?.(0);
      ch4Stand?.setFlySpread?.(0);
      papercraft.gate.position.z = previewDepth;
      evidenceGlaze.value = 1;
      papercraft.gate.scale.setScalar(1);
      setReplayCrop(0);
      dustInk.uniforms.warpMode.value = 0;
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
      stationaryInkTimeline = null;
      inkHandoverPending = false;
      preprojectSettledInk = false;
      roomRevealGate = null;
      cornerDrag.active = cornerDrag.settling = false;
      pointerLive = false;
      lampAimX = lampAimZ = peekX = peekY = 0;
      pullTabTargetOffset = pullTabOffset = 0;
      pull429StageIdx = 0;
      foldAllOrigami();
      cinnabarSeal?.hide();
      if (loupeActive) setLoupe(false);
      if (pullTab) pullTab.visible = false;
      if (xrayActive) setXray(false);
      resetPassage();
      ui.isTransitioning = false;
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
      orbitYaw = 0;
      orbitPitch = 0;
      if (craftsmanSig) craftsmanSig.hide();
      syncChapter2Media(edition, ui, 0, ensureChapter2VideoTexture);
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
      if (gutterRibbon) {
        gutterRibbon.visible = false;
        if (companionRibbon) companionRibbon.visible = false;
        if (bookmarkCharm) bookmarkCharm.visible = false;
        if (openBindingGroup) openBindingGroup.visible = false;
        if (closedHeadbands) closedHeadbands.visible = true;
        ribbonMesh.visible = true;
      }
      turnPivot.visible = false;
      turnWash = turnLanding = turnArcSmooth = 0;
      bookGroup.rotation.z = 0;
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
      if (edition === "portfolio" && ci === 2) warmReadingRoom();
      ensureChapterMechanism(ci);
      if (activeTween) { activeTween.kill(); activeTween = null; }
      setIsolationRise(chapterHasChamber(ci) ? 1 : 0);
      setCh4Rise(chapterHasNotebook(ci) ? 1 : 0);
      setCh5Rise(chapterHasSteps(ci) ? 1 : 0);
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
      setRightPrint(chapterHasWindow(ci) ? 1 : 0,ci);
      syncChapter2Media(edition, ui, ci, ensureChapter2VideoTexture);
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
      turnWash = turnLanding = turnArcSmooth = 0;
      bookGroup.rotation.z = 0;
      turnShadowMesh.material.opacity = 0;
      turnDust?.sample(0,0);
      lockDust?.sample(0,0);
      setPaperRise(1,ci,0,0,true);

      if (gutterRibbon) {
        gutterRibbon.visible = true;
        if (companionRibbon) companionRibbon.visible = true;
        if (bookmarkCharm) bookmarkCharm.visible = true;
        if (openBindingGroup) openBindingGroup.visible = true;
        if (closedHeadbands) closedHeadbands.visible = false;
        ribbonMesh.visible = false;
      }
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
        stampSeal(Boolean(instantSig));
      } else {
        craftsmanSig?.hide();
        cinnabarSeal?.hide();
      }
      syncPageMechanisms();
    }

    /* ---------- Live Every-Frame 3D->2D Surface Projection for Razor-Sharp Moving HTML Vector Typography ---------- */
    var projV = new THREE.Vector4();
    var worldPts = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    var worldCenter = new THREE.Vector3();
    var worldNormal = new THREE.Vector3();
    var normalMat3 = new THREE.Matrix3();
    var camDir = new THREE.Vector3();
    var vpMatrix = new THREE.Matrix4();

    function makeQuadProjection() {
      return { pts: [[0,0],[0,0],[0,0],[0,0]], opacity:0, bounds:{left:0,top:0,width:0,height:0} };
    }
    const coverProjection = makeQuadProjection();
    const leftProjection = makeQuadProjection();
    const rightProjection = makeQuadProjection();
    const flyleafProjection = makeQuadProjection();
    const foilProjection = {center:0, intensity:0};

    function projectQuadSurface(mesh, localCorners, localNormalVec, cw, ch, minArea = 40, prepared = false,
      projection = makeQuadProjection()) {
      if (!prepared) {
        vpMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        normalMat3.getNormalMatrix(mesh.matrixWorld);
      }
      const screenPts = projection.pts;
      for (var i = 0; i < 4; i++) {
        worldPts[i].copy(localCorners[i]).applyMatrix4(mesh.matrixWorld);
        projV.set(worldPts[i].x, worldPts[i].y, worldPts[i].z, 1.0).applyMatrix4(vpMatrix);
        /* Near-plane clip guard so corners passing behind camera during portal fly-through never explode matrix3d */
        if (projV.w <= 0.18) return null;
        var ndcX = projV.x / projV.w;
        var ndcY = projV.y / projV.w;
        screenPts[i][0] = (ndcX * 0.5 + 0.5) * cw;
        screenPts[i][1] = (-ndcY * 0.5 + 0.5) * ch;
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

      projection.opacity = Math.min(1, (facingDot - 0.07) / 0.16);
      projection.bounds.left = minX;
      projection.bounds.top = minY;
      projection.bounds.width = maxX - minX;
      projection.bounds.height = maxY - minY;
      return projection;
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
    const chamberOutline = [[-1.05, 0], [1.05, 0], [1.05, 1.47], [-1.05, 1.47]];
    const ch4Outline = [[-1.05, 0], [1.05, 0], [1.05, 1.46], [-1.05, 1.46]];
    const ch5Outline = [[-0.98, 0], [0.98, 0], [0.98, 0.90], [0.66, 0.90], [0.66, 0.56], [-0.98, 0.56]];
    function projectGroupMask(group, outline, width, height) {
      if (!group) return "";
      vpMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(group.matrixWorld);
      const screen = [];
      for (const [x, y] of outline) {
        projV.set(x, y, 0.02, 1).applyMatrix4(vpMatrix);
        if (projV.w <= .18) return "";
        const px = (.5 + projV.x / (2 * projV.w)) * width;
        const py = (.5 - projV.y / (2 * projV.w)) * height;
        screen.push(px.toFixed(1) + "," + py.toFixed(1));
      }
      return "M" + screen.join("L") + "Z";
    }
    const frameMaskCache = {matrix:new THREE.Matrix4(), width:0, height:0, solid:null, path:""};
    function projectFrameMask(width,height, solid) {
      const frame = papercraft.frontFrame;
      vpMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(frame.matrixWorld);
      if (frameMaskCache.width === width && frameMaskCache.height === height &&
          frameMaskCache.solid === solid && frameMaskCache.matrix.equals(vpMatrix)) return frameMaskCache.path;
      // The paper and the room together occlude the projected ink behind the frame.
      const contours = solid ? [frameOutline] : [frameOutline,windowOutline];
      frameMaskCache.path = contours.map(points => {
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
      frameMaskCache.matrix.copy(vpMatrix);
      frameMaskCache.width = width;
      frameMaskCache.height = height;
      frameMaskCache.solid = solid;
      return frameMaskCache.path;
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
    const projectedFlyleaf = {chapter:0,bands:[flyleafProjection]};
    const projectedSurfaces = {cover:null,coverInner:null,leftPage:null,rightPage:null,depthInk:false,
      turnBack:null,turnFront:null,leafSilhouette:null,windowSilhouette:"",width:0,height:0};

    function emitSurfaceMatrices() {
      if (!ui.onSurfaceMatrices) return;
      const cw = w, ch = h;
      bookGroup.updateMatrixWorld(true);
      const leafVisible = !ui.inDeepScene && turnPivot.visible;
      const inkHandover = inkHandoverPending && !ui.inDeepScene;
      const depthInkTransition = (leafVisible || inkHandover) &&
        (cornerDrag.active || (stationaryInkTimeline && stationaryInkTimeline === activeTween));
      const depthInk = Boolean(depthInkTransition && stationaryInkLeft.value && stationaryInkRight.value);
      stationaryInkActive.value = depthInk ? 1 : 0;
      const preproject = depthInk && leafVisible && preprojectSettledInk;
      const projectPaper = (!depthInk || inkHandover || preproject) && !ui.inDeepScene;

      /* Sync cover typography visibility cleanly with actual scene lighting so pitch black stays pitch black! */
      var litAlpha = Math.max(0, Math.min(1, (keySpot.intensity * 0.65 + sliceLight.intensity * 0.35 + renderer.toneMappingExposure * 0.18 - 0.16) / 0.85));

      var coverSurf = null;
      if (!ui.inDeepScene && litAlpha > 0.02) {
        coverSurf = projectQuadSurface(frontCoverFace, coverLocalCorners, coverLocalNormal, cw, ch, 40, false, coverProjection);
        if (coverSurf) {
          coverSurf.opacity *= litAlpha;
          if (edition === "portfolio") {
            foilInverse.copy(frontCoverFace.matrixWorld).invert();
            foilLight.copy(keySpot.position).applyMatrix4(foilInverse).normalize();
            foilHalf.copy(camera.position).applyMatrix4(foilInverse).normalize().add(foilLight).normalize();
            const across = foilHalf.x / Math.max(.15, foilHalf.z);
            const along = foilHalf.y / Math.max(.15, foilHalf.z);
            foilProjection.center = THREE.MathUtils.clamp(.53 + foilHalf.x * .9 + foilHalf.y * .16, .07, .93);
            foilProjection.intensity = litAlpha * Math.exp(-(.42 * across * across + .15 * along * along));
            coverFoilSweep.value.set(foilProjection.center, foilProjection.intensity, litAlpha);
            coverSurf.foil = foilProjection;
          }
        }
      }

      var leftSurf = null;
      if (projectPaper && leftBlock.visible) {
        leftSurf = projectQuadSurface(leftPageTop,leftLocalCorners,leftLocalNormal,cw,ch,40,false,leftProjection);
        if (leftSurf) {
          leftSurf.chapter = preproject ? ui.currentChapter : staticLeftChapter;
          if (edition === "platform") leftSurf.opacity *= Math.min(1,(leftBlock.scale.y-.38)/.45);
        }
      }
      const coverMoving = Boolean(coverFlyleaf?.visible && !ui.inDeepScene);
      const insideInk = coverMoving && !coverInk.value
        ? (coverFlyleaf.userData.curl
          ? projectCoverCurl(cw, ch)
          : projectQuadSurface(coverFlyleaf,flyleafCorners,flyleafNormal,cw,ch,40,false,flyleafProjection))
        : null;
      if (insideInk && !insideInk.bands) {
        insideInk.opacity = 1;
        projectedFlyleaf.chapter = staticLeftChapter;
      }
      const rightSurf = projectPaper && (leftBlock.visible || coverMoving)
        ? projectQuadSurface(rightPageTop,rightLocalCorners,leftLocalNormal,cw,ch,40,false,rightProjection)
        : null;
      if (rightSurf) rightSurf.chapter = preproject ? ui.currentChapter : staticRightChapter;
      projectedSurfaces.cover = coverSurf;
      projectedSurfaces.coverInner = insideInk ? (insideInk.bands ? insideInk : projectedFlyleaf) : null;
      projectedSurfaces.leftPage = leftSurf;
      projectedSurfaces.rightPage = rightSurf;
      projectedSurfaces.depthInk = depthInk;
      projectedSurfaces.turnBack = leafVisible && !turnInkBack.value ? projectTurnInk(leafBackGeo,turnBackChapter,true,cw,ch) : null;
      projectedSurfaces.turnFront = leafVisible && !turnInkFront.value ? projectTurnInk(leafFrontGeo,turnFrontChapter,false,cw,ch) : null;
      projectedSurfaces.leafSilhouette = leafVisible && !depthInk ? projectLeafSilhouette(cw,ch) : coverMoving ? projectCoverMask(cw,ch) : null;
      projectedSurfaces.windowSilhouette = !preproject && (leftSurf || rightSurf) && popupPivot.visible && windowLift > .21
        ? projectFrameMask(cw,ch,evidenceStage?.group.visible)
        : !preproject && (leftSurf || rightSurf) && isolationChamber?.group.visible && isolationLift > .21
          ? projectGroupMask(isolationChamber.group, chamberOutline, cw, ch)
          : !preproject && (leftSurf || rightSurf) && ch4Stand?.group.visible && ch4Lift > .21
            ? projectGroupMask(ch4Stand.group, ch4Outline, cw, ch)
            : !preproject && (leftSurf || rightSurf) && ch5Steps?.group.visible && ch5Lift > .21
              ? projectGroupMask(ch5Steps.group, ch5Outline, cw, ch)
              : "";
      projectedSurfaces.width = cw;
      projectedSurfaces.height = ch;
      ui.onSurfaceMatrices(projectedSurfaces);
      inkHandoverPending = false;
      if (inkHandover && !ui.isTransitioning) stationaryInkTimeline = null;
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
    let leafWasVisible = false;
    let warmResumeAt = 0;
    var hoverParallaxX = 0;
    var hoverParallaxY = 0;
    var orbitOffsetVec = new THREE.Vector3();
    const archiveAxis = defaultSpotTarget.clone().sub(defaultSpotPos).normalize();
    let archiveSlide = 0;
    const casterPose = new Float64Array(19);
    const lastCasterPose = new Float64Array(casterPose.length);
    let shadowPoseValid = false;
    let lastRoomFocus = -1;
    let lastLampSlide = -1;
    let patternWasVisible = false;
    let keyWasVisible = false;
    let lastSoftShadowAt = -Infinity;

    function updateArchiveShadows(ribbonShadowDirty = false, nowMs = performance.now(), lowPerf = false) {
      if (!shadowsAllowed) {
        renderer.shadowMap.needsUpdate = false;
        return;
      }
      const coverLift = coverFlyleaf?.visible ? Math.sin(coverPivot.rotation.z) : 0;
      paperShadowSpread.value = 2.35 * Math.max(coverLift, currentTurnBend / .62);
      const roomVisible = evidenceStage.group.visible;
      casterPose[0] = bookGroup.position.x;
      casterPose[1] = bookGroup.position.y;
      casterPose[2] = bookGroup.rotation.y;
      casterPose[3] = coverPivot.rotation.z;
      casterPose[4] = leftBlock.visible;
      casterPose[5] = leftBlock.scale.y;
      casterPose[6] = turnPivot.visible;
      casterPose[7] = turnPivot.rotation.z;
      casterPose[8] = turnPivot.position.x;
      casterPose[9] = turnPivot.position.y;
      casterPose[10] = currentTurnBend;
      casterPose[11] = popupPivot.visible;
      casterPose[12] = popupPivot.rotation.x;
      casterPose[13] = windowLift;
      casterPose[14] = roomVisible;
      casterPose[15] = patternLight.target.position.x;
      casterPose[16] = isolationLift;
      casterPose[17] = ch4Lift;
      casterPose[18] = ch5Lift;
      // Camera travel and the airborne dust cannot change the depth maps.
      let moved = !shadowPoseValid;
      for (let i = 0; !moved && i < casterPose.length; i++) {
        moved = Math.abs(casterPose[i] - lastCasterPose[i]) > .0007;
      }
      if (moved) {
        lastCasterPose.set(casterPose);
        shadowPoseValid = true;
      }
      const patternVisible = patternLight.intensity > 0;
      const keyVisible = !journey || passageProgress < .86;
      const roomMoved = Math.abs(evidenceStage.focus - lastRoomFocus) > .0007;
      const dialMoved = Math.abs(volvelleSmooth - lastVolvelleSmooth) > .002 ||
        Math.abs(sundialSmooth - lastSundialSmooth) > .002 ||
        Math.abs(ch5SundialBlend - lastCh5SundialBlend) > .002;
      const lampMoved = Math.abs(archiveSlide - lastLampSlide) * .05 > .0015 ||
        Math.hypot(lampAimX - lastLampAimX, lampAimZ - lastLampAimZ) > .0025 || dialMoved;
      const softOnly = !moved && keyWasVisible && Boolean(keySpot.shadow.map) &&
        (!patternVisible || (patternWasVisible && Boolean(patternLight.shadow.map)));
      const softInterval = lowPerf ? 85 : 42;
      const softThrottle = softOnly && (nowMs - lastSoftShadowAt) < softInterval;
      const needKey = keyVisible && (moved || !keyWasVisible || !keySpot.shadow.map || (!softThrottle && (ribbonShadowDirty || lampMoved || (popupPivot.visible && windowLift>.95))));
      const needPattern = patternVisible && (moved || !patternWasVisible || !patternLight.shadow.map || (!softThrottle && (ribbonShadowDirty || lampMoved || (popupPivot.visible && windowLift>.95))));
      const needRoom = roomVisible && (moved || roomMoved || !evidenceStage.shadow.map);
      patternWasVisible = patternVisible;
      keyWasVisible = keyVisible;
      if (needKey || needPattern) lastSoftShadowAt = nowMs;
      if (needKey) {
        lastLampSlide = archiveSlide;
        lastLampAimX = lampAimX;
        lastLampAimZ = lampAimZ;
        lastVolvelleSmooth = volvelleSmooth;
        lastSundialSmooth = sundialSmooth;
        lastCh5SundialBlend = ch5SundialBlend;
      }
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
      // X5 + V3 Volvelle Sundial + V6 Ch 5 Pagoda Shadow physically pointing to right-page dated milestones!
      const dialActive = !entranceRig.active && !ui.inDeepScene && !journey && ui.currentChapter === 1;
      const targetVolvelle = dialActive ? volvelleAngle : 0;
      volvelleSmooth += (targetVolvelle - volvelleSmooth) * (1 - Math.exp(-dt * 10));
      if (!dialActive && Math.abs(volvelleSmooth) < .0004) volvelleSmooth = 0;

      const sundialActive = !entranceRig.active && !ui.inDeepScene && !journey && ui.currentChapter === 5;
      ch5SundialBlend += ((sundialActive ? 1 : 0) - ch5SundialBlend) * (1 - Math.exp(-dt * 7.5));
      if (!sundialActive && ch5SundialBlend < .0004) ch5SundialBlend = 0;
      sundialSmooth += (sundialProgress - sundialSmooth) * (1 - Math.exp(-dt * 11));

      const dialAimX = Math.sin(volvelleSmooth) * 1.18;
      const dialAimZ = (Math.cos(volvelleSmooth) - 1) * 0.42;
      const trackActive = pointerLive && !entranceRig.active && !ui.isTransitioning && !ui.inDeepScene &&
        ui.currentChapter > 0 && ui.currentChapter !== 5 && !cornerDrag.active && !journey && !activeMechanismDrag;
      const aimTargetX = trackActive ? THREE.MathUtils.clamp(pointer.x * .44, -.48, .48) : 0;
      const aimTargetZ = trackActive ? THREE.MathUtils.clamp(-pointer.y * .26, -.28, .28) : 0;
      const aimBlend = 1 - Math.exp(-dt * 5.2);
      lampAimX += (aimTargetX - lampAimX) * aimBlend;
      lampAimZ += (aimTargetZ - lampAimZ) * aimBlend;
      if (!trackActive && Math.abs(lampAimX) < .0004 && Math.abs(lampAimZ) < .0004) lampAimX = lampAimZ = 0;
      keySpot.position.copy(defaultSpotPos).addScaledVector(archiveAxis, archiveSlide * .05);
      keySpot.position.x += Math.sin(volvelleSmooth) * 0.22;
      keySpot.target.position.set(defaultSpotTarget.x + lampAimX + dialAimX, defaultSpotTarget.y, defaultSpotTarget.z + lampAimZ + dialAimZ);
      if (edition==="portfolio") keySpot.shadow.radius = THREE.MathUtils.lerp(DARKROOM.penumbraRadius,DARKROOM.sunsetRadius,ch5SundialBlend);
      if (ch5SundialBlend > 0.001) {
        // V7 Ray-calibrated sundial sweep: keeps the studio brass lamp gracefully framed in the upper-left
        // while sweeping the pagoda spire shadow tick-by-tick across the 4 fixed spine-side dates (58% -> 88%)!
        const sunPosX = DARKROOM.sunX;
        const sunPosY = THREE.MathUtils.lerp(DARKROOM.high,DARKROOM.low,sundialSmooth);
        // Project through the tower axis onto the four date baselines.
        const sunPosZ = THREE.MathUtils.lerp(DARKROOM.north,DARKROOM.south,sundialSmooth);
        const sunTgtX = 0.56;
        const sunTgtY = 0.24;
        const sunTgtZ = THREE.MathUtils.lerp(.22,1.17,sundialSmooth);
        keySpot.position.x = THREE.MathUtils.lerp(keySpot.position.x, sunPosX, ch5SundialBlend);
        keySpot.position.y = THREE.MathUtils.lerp(keySpot.position.y, sunPosY, ch5SundialBlend);
        keySpot.position.z = THREE.MathUtils.lerp(keySpot.position.z, sunPosZ, ch5SundialBlend);
        keySpot.target.position.x = THREE.MathUtils.lerp(keySpot.target.position.x, sunTgtX, ch5SundialBlend);
        keySpot.target.position.y = THREE.MathUtils.lerp(keySpot.target.position.y, sunTgtY, ch5SundialBlend);
        keySpot.target.position.z = THREE.MathUtils.lerp(keySpot.target.position.z, sunTgtZ, ch5SundialBlend);
      }
      if (pageLandGlow > 0.001) {
        pageLandGlow *= Math.exp(-dt * 2.15);
        if (pageLandGlow < 0.002) pageLandGlow = 0;
      }
      // V16 Post-Turn Champagne Optical Kiss: warm golden light glides smoothly across the freshly settled spread!
      if (pageLandGlow > 0.004 && !entranceRig.active) {
        const sweepT = 1 - pageLandGlow;
        sliceLight.position.set(THREE.MathUtils.lerp(-1.55, 1.38, sweepT), 1.56, 0.72);
      } else {
        sliceLight.position.copy(defaultSpotPos).addScaledVector(archiveAxis, .42);
      }
      const landKiss = pageLandGlow > 0.004 ? Math.sin(pageLandGlow * Math.PI) * 0.74 : 0;
      const washTarget = turnWash * .26 + landKiss;
      sliceLight.intensity += (washTarget - sliceLight.intensity) * (1 - Math.exp(-dt * 6.5));
      return .028 + archiveSlide * .034 + pageLandGlow * .24;
    }

    let lastIdleRenderAt = 0;
    let idlePaced = false;
    let severeFreezeStreak = 0;
    let bookOpenStartedAt = null;
    function tick(now) {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (stageShell.hidden || document.hidden) {
        resetClock = true;
        idlePaced = false;
        adaptiveResolution?.reset();
        return;
      }
      if (stageShell.dataset.scene === "book-open") bookOpenStartedAt ??= now;
      else bookOpenStartedAt = null;
      // Energy & fan governor for integrated/low laptop GPUs when calmly reading at rest (~30 Hz idle, instant 0ms full-rate wake).
      const calmRest = gpuTier !== "high" && edition === "portfolio" && !warming && !liveHoldActive &&
          stageShell.dataset.scene === "book-open" && stageShell.dataset.story !== "playing" &&
          !turnPivot.visible && !journey && !orbitDragging && !cornerDrag.active &&
          !activeMechanismDrag && !ui.isTransitioning && !ui.inDeepScene &&
          !readingTurn && turnReady && roomReady && popupReady &&
          (now - ui.lastInteractionAt) > 1800 &&
          Math.abs(targetOrbitYaw - orbitYaw) <= 0.0004 && Math.abs(targetOrbitPitch - orbitPitch) <= 0.0004 &&
          pageLandGlow <= 0.002 && vortexStrength <= 0.002;
      if (calmRest && (now - lastIdleRenderAt) < 31) {
        idlePaced = true;
        return;
      }
      const wasIdlePaced = idlePaced;
      idlePaced = false;
      lastIdleRenderAt = now;

      var dt = resetClock ? 0 : Math.min(0.15, Math.max(0, (now - previousFrame) / 1000));
      var physDt = Math.min(dt, 0.05);
      var blend = 1 - Math.exp(-physDt * (entranceRig.active ? 18 : 6.4));
      previousFrame = now;
      resetClock = false;

      // Keep fast openings & active motion completely free of D3D11 SwapChain resize flushes,
      // while still downscaling cleanly on genuinely sustained low-FPS devices.
      let runtimeLowPerf = gpuTier === "software";
      if (adaptiveResolution && !warming && !liveHoldActive) {
        if (wasIdlePaced || calmRest) {
          adaptiveResolution.reset();
        } else {
          const phase = stageShell.dataset.scene;
          const activeGesture = turnPivot.visible || Boolean(journey) || orbitDragging || cornerDrag.active || Boolean(activeMechanismDrag);
          const moving = phase === "entrance" || phase === "lamp-on" || phase === "cover-turn" ||
            phase === "pop-up" || activeGesture ||
            Math.abs(targetOrbitYaw - orbitYaw) > .0004 || Math.abs(targetOrbitPitch - orbitPitch) > .0004;
          const resolution = adaptiveResolution.sample(now, moving, nativeRatio);
          const canResizeBuffer = !entranceRig.active && !activeGesture;
          if (canResizeBuffer && resolution !== renderer.getPixelRatio()) {
            sizeDrawingBuffer(w, h, resolution);
            sizeEffects(resolution);
          }
        }
        runtimeLowPerf = gpuTier === "software" || adaptiveResolution.isStruggling();
        // Emergency catastrophic-freeze watchdog: if an unknown/throttled GPU driver stalls >280ms (<3.5 FPS)
        // for 10 consecutive active frames even at minimum resolution, shed dynamic shadows to rescue responsiveness!
        if (!wasIdlePaced && !calmRest && shadowsAllowed && adaptiveResolution.isStruggling()) {
          if (dt > 0.28) {
            if (++severeFreezeStreak >= 10) {
              shadowsAllowed = false;
              keySpot.castShadow = false;
              if (patternLight) patternLight.castShadow = false;
              renderer.shadowMap.enabled = false;
              renderer.shadowMap.needsUpdate = false;
            }
          } else {
            severeFreezeStreak = Math.max(0, severeFreezeStreak - 1);
          }
        } else {
          severeFreezeStreak = 0;
        }
        if (stageShell?.dataset) {
          if (runtimeLowPerf || gpuTier === "low") {
            if (stageShell.dataset.perfTier !== "low") stageShell.dataset.perfTier = "low";
          } else if (stageShell.dataset.perfTier === "low") {
            delete stageShell.dataset.perfTier;
          }
        }
      }

      dustInk.uniforms.time.value = now * .001;
      var elapsed = (now - startT) * 0.001;
      coverTime.value = elapsed;
      var idleSec = (now - ui.lastInteractionAt) * 0.001;
      var idleWeight = (!entranceRig.active && !ui.isTransitioning && !ui.inDeepScene && idleSec > 1.4)
        ? Math.min(1, (idleSec - 1.4) / 1.5)
        : 0;

      /* Smooth frame-rate-independent damped drag-orbit around target */
      var orbitBlend = 1 - Math.exp(-physDt * 9.2);
      orbitYaw += (targetOrbitYaw - orbitYaw) * orbitBlend;
      orbitPitch += (targetOrbitPitch - orbitPitch) * orbitBlend;

      /* Subtle damped pointer shimmer parallax at rest so gold foil & brass gleam as cursor moves */
      var canHover = !entranceRig.active && !ui.isTransitioning && !ui.inDeepScene && !orbitDragging && hoveringCover;
      if (!journey) {
        var targetPX = canHover ? pointer.x * 0.14 : 0;
        var targetPY = canHover ? pointer.y * 0.07 : 0;
        hoverParallaxX += (targetPX - hoverParallaxX) * (1 - Math.exp(-physDt * 5.6));
        hoverParallaxY += (targetPY - hoverParallaxY) * (1 - Math.exp(-physDt * 5.6));

        // V4 + V13: Buttery damped cinema breathing parallax across all open spreads (strictly 0 when pointer inactive!)
        const peekActive = edition === "portfolio" && pointerLive && !entranceRig.active && !ui.isTransitioning &&
          !ui.inDeepScene && !cornerDrag.active && ui.currentChapter >= 1;
        const peekGainX = ui.currentChapter === 2 ? .15 : .065;
        const peekGainY = ui.currentChapter === 2 ? .08 : .038;
        const targetPeekX = peekActive ? THREE.MathUtils.clamp(pointer.x * peekGainX, -.16, .16) : 0;
        const targetPeekY = peekActive ? THREE.MathUtils.clamp(pointer.y * peekGainY, -.09, .09) : 0;
        const peekBlend = 1 - Math.exp(-physDt * 6.4);
        peekX += (targetPeekX - peekX) * peekBlend;
        peekY += (targetPeekY - peekY) * peekBlend;
        if (!peekActive && Math.abs(peekX) < .0003 && Math.abs(peekY) < .0003) peekX = peekY = 0;
      }

      // Smooth aerodynamic arc coupling during page turns (strictly 0 at rest & during passage!)
      const turnArcTarget = (!journey && !entranceRig.active && turnPivot.visible)
        ? Math.sqrt(Math.max(0, turnWash)) * turnDirection
        : 0;
      turnArcSmooth += (turnArcTarget - turnArcSmooth) * (1 - Math.exp(-dt * 14));
      if (!turnPivot.visible && Math.abs(turnArcSmooth) < 0.0004) turnArcSmooth = 0;

      // X9: Pointer-velocity + page-turn aerodynamic gust wake for curl-noise dust in lamp beam and window aperture.
      const pDx = pointerLive ? (pointer.x - prevPointerX) : 0;
      const pDy = pointerLive ? (pointer.y - prevPointerY) : 0;
      prevPointerX = pointer.x;
      prevPointerY = pointer.y;
      const pSpeed = dt > 0 ? Math.min(1, Math.hypot(pDx, pDy) / Math.max(.008, dt) * .35) : 0;
      const pageGust = Math.abs(turnArcSmooth) * 0.92;
      const wakeTarget = Math.max(pSpeed, pageGust);
      vortexStrength += (wakeTarget - vortexStrength) * (1 - Math.exp(-dt * 7.5));
      if (vortexStrength < .001) vortexStrength = 0;
      const wakeX = pageGust > pSpeed ? (turnArcSmooth * 0.65) : pointer.x;
      const wakeY = pageGust > pSpeed ? 0.14 : pointer.y;
      lamp.setVortex?.(wakeX, wakeY, vortexStrength);
      dustInk.uniforms.vortex.value.set(wakeX, wakeY, vortexStrength);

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
      const camTurnX = edition === "portfolio" ? turnArcSmooth * 0.055 : 0;
      const camTurnY = edition === "portfolio" ? Math.abs(turnArcSmooth) * 0.026 : 0;
      camera.position.set(
        camState.tx + orbitOffsetVec.x + swayX + hoverParallaxX + peekX + camTurnX - .75 * coverArc,
        camState.ty + orbitOffsetVec.y + swayY + hoverParallaxY + peekY + camTurnY,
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
        popupPivot.rotation.x += (desiredRot - popupPivot.rotation.x) * (1 - Math.exp(-physDt * 9.5));
      }

      if (replayCanvasTexture && ui.currentChapter === 2 && paintedReplayFrame !== ui.replayFrame) {
        replayCanvasTexture.needsUpdate = true;
        paintedReplayFrame = ui.replayFrame;
      }
      if (edition === "portfolio" && rightPageTop) {
        const inside = (ui.currentChapter === 1 || ui.currentChapter === 2) && windowLift > 0.82
          ? THREE.MathUtils.smoothstep(passageProgress, ui.currentChapter === 1 ? 0.14 : 0.34, ui.currentChapter === 1 ? 0.56 : 0.78)
          : 0;
        if ((ui.currentChapter === 1 || ui.currentChapter === 2) && windowLift > 0.82) setRightPrint(1 - inside, ui.currentChapter);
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
      const mood = edition === "portfolio" ? LAMP_MOODS[lampMoodIdx] : null;
      const candlePulse = mood?.flicker && !entranceRig.active
        ? 1 + .042 * Math.sin(elapsed * 7.3) + .024 * Math.sin(elapsed * 13.7 + 1.1) + .015 * Math.cos(elapsed * 21.1)
        : 1;
      var targetKeyPower = palette.power * (entranceRig.active ? entranceRig.spotMultiplier : (mood ? mood.powerScale * candlePulse : 1)) * (1 + turnWash * 0.045);
      keySpot.intensity += (targetKeyPower - keySpot.intensity) * blend;
      if (mood && mood.keyHex !== null && !entranceRig.active) {
        lampMoodKey.setHex(mood.keyHex);
        keySpot.color.lerp(lampMoodKey, blend);
      } else {
        keySpot.color.lerp(palette.key, blend);
      }
      const windowPower = windowSpot && popupPivot.visible && !journey
        ? THREE.MathUtils.smoothstep(windowLift,.14,.86) : 0;
      const windowDrift = windowPower * Math.pow(1 - windowLift, 1.45);
      if (windowSpot) {
        windowSpot.intensity = windowPower * 0.32;
        windowSpot.shadow.autoUpdate = false;
        windowSpot.color.set(0xffecd3).lerp(keySpot.color,.48);
        patternLight.intensity = windowPower * .88 * candlePulse;
        patternLight.color.copy(keySpot.color);
        // The side light rakes across the real stack during the lift, and sweeps with live lamp IK aim & Volvelle Sundial.
        patternLight.target.position.x = 1.35 - windowDrift * 1.75 + lampAimX * .65 + Math.sin(volvelleSmooth) * 1.45;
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

      if (mood && mood.rimHex !== null && !entranceRig.active) {
        lampMoodRim.setHex(mood.rimHex);
        rimLight.color.lerp(lampMoodRim, blend);
      } else {
        rimLight.color.lerp(palette.rim, blend);
      }
      var targetRim = (palette.rimPower * (entranceRig.active ? (0.35 + ambScale * 0.85) : 0.72) + keySpot.intensity * 0.05) * (edition === "portfolio" ? .46 : 1);
      rimLight.intensity += (targetRim - rimLight.intensity) * blend;

      const fillScale = edition === "portfolio" ? 0.19 : 1;
      hemi.intensity = edition==="portfolio" ? .12*ambScale : (0.06 + keySpot.intensity * 0.052)*ambScale;
      keyFill.intensity = (0.035 + keySpot.intensity * 0.036) * ambScale * fillScale;

      scene.background.lerp(palette.surround, blend);
      scene.fog.color.copy(scene.background);
      pageEdgeMat.color.lerp(palette.paper, blend);
      coverClothMat.color.lerp(palette.cloth, blend);

      var desiredYaw = entranceRig.active ? entranceRig.bookYaw : (canHover ? pointer.x * 0.032 : 0);
      var desiredLift = 0.016 + (entranceRig.active ? entranceRig.bookLift : 0) + Math.abs(turnArcSmooth) * 0.009;
      var desiredRoll = edition === "portfolio" ? -turnArcSmooth * 0.0075 : 0;
      var yawDelta = Math.abs(desiredYaw - bookGroup.rotation.y);
      var liftDelta = Math.abs(desiredLift - bookGroup.position.y);
      bookGroup.rotation.y += (desiredYaw - bookGroup.rotation.y) * blend;
      bookGroup.rotation.z += (desiredRoll - bookGroup.rotation.z) * blend;
      bookGroup.position.y += (desiredLift - bookGroup.position.y) * blend;
      if (evidenceStage?.group.visible) evidenceStage.pose(ui.getReplayTime?.() ?? 0, camera.position);

      // X1: Smoothly damp active corner-curl drag leaf in sync with pointer movement.
      if (cornerDrag.active) {
        cornerDrag.progress += (cornerDrag.target - cornerDrag.progress) * (1 - Math.exp(-dt * 24));
        poseCornerDragLeaf(cornerDrag.progress);
      }

      // X2 + V13: Continuous silky kinetic astrolabe, gold-foil sheen & damped spring pointer-breeze for 3D 「工匠」 monument.
      if (popupPivot.visible && papercraft.routeClock?.mesh.visible) {
        const clock = papercraft.routeClock.clock.value;
        clock.x = elapsed;
        clock.y = ui.getReplayTime?.() ?? 0;
        const step = clock.y < 2.35 ? 0 : clock.y < 5.2 ? 1 : clock.y < 8 ? 2 : 3;
        if (step !== pull429StageIdx && !activeMechanismDrag) {
          pull429StageIdx = step;
          pullTabTargetOffset = step * .085;
          ch2Slider?.setValue(step / 3);
        }
      }
      if (popupPivot.visible && papercraft.relief?.mesh.visible) {
        const relief = papercraft.relief, hand = relief.cursor.value;
        const interactive = pointerLive && !ui.isTransitioning && !journey && !cornerDrag.active;
        const follow = 1 - Math.exp(-physDt * 12);
        if (interactive) {
          hand.x += (pointer.x - hand.x) * follow;
          hand.y += (pointer.y - hand.y) * follow;
        }
        hand.z += ((interactive ? 1 : 0) - hand.z) * follow;
        // Local phase keeps the bloom attached when the tab resumes.
        if (relief.progress.value > .86 && !ui.inDeepScene) relief.season.value += physDt;
        relief.lightTime.value += physDt;
        relief.dial.value = volvelleSmooth;
      }
      if (turnDust) turnDust.stitch.value=turnPivot.visible ? turnWash : 0;
      if (messenger) {
        const ch=ui.currentChapter;
        const reading=stageShell.dataset.scene==="book-open" && !ui.isTransitioning &&
          !journey && !cornerDrag.active && !runtimeLowPerf;
        messenger.fly(physDt,ch,reading,ch===2 ? pull429StageIdx : ch>=3 ? getSliderProgress(ch) : 0);
      }
      const breezeActive = pointerLive && !entranceRig.active && !ui.isTransitioning && !ui.inDeepScene &&
        ui.currentChapter === 1 && !cornerDrag.active;
      const breezeShadowDirty = Boolean(craftsmanSig?.updateBreeze?.(physDt, pointer.x, pointer.y, breezeActive, elapsed));

      // X7: Smooth mechanical pull-tab slide on Chapter 2.
      if (pullTab) {
        const showTab = edition === "portfolio" && ui.currentChapter === 2 && windowLift > .85 && !journey && !ui.inDeepScene;
        pullTab.visible = showTab;
        if (showTab) {
          pullTabOffset += (pullTabTargetOffset - pullTabOffset) * (1 - Math.exp(-dt * 12));
          pullTab.position.x = FRAME_WIDTH / 2 + 0.06 + pullTabOffset;
        }
      }

      // X17 + X10 + X13 + V3: Animate Ch3 isolation chamber, Ch4 halftone tunnel, Ch5 spire steps, Ch1 cinnabar seal & V3 interactive dial/sliders.
      syncPageMechanisms();
      const chamberShadowDirty = Boolean(isolationChamber?.update?.(dt, elapsed, ui.onIsolationChange));
      const ch4ShadowDirty = Boolean(ch4Stand?.update?.(dt, elapsed));
      const ch5ShadowDirty = Boolean(ch5Steps?.update?.(dt));
      if (edition === "portfolio") {
        const windowOpen = popupPivot.visible ? windowLift : 0;
        const lift = Math.min(1, Math.max(windowOpen, isolationLift, ch4Lift));
        reliefLight.value.set(lift, WINDOW_BASE_Z - (windowOpen ? 0 : .04), windowOpen ? 1.265 : (isolationLift>0?1.06:1.),
          ui.currentChapter === 1 ? windowOpen : 0);
        sandboxInk.value.set(isolationLift,isolationChamber?.spill.value || 0);
        if(isolationChamber) piercedVault.value=papercraft.dies.request(3);
        if(ch5Steps) cityLight.value.copy(ch5Steps.illumination);
        const beacon = ch5Steps?.beacon;
        if (beacon) lanternLight.value.set(beacon.x + .02, 1.36 + beacon.z, THREE.MathUtils.smoothstep(ch5Lift,.84,1));
      }
      const dialShadowDirty = Boolean(volvelleDial?.update?.(dt));
      const sliderShadowDirty = Boolean(ch2Slider?.update?.(dt)) || Boolean(ch3Slider?.update?.(dt)) || Boolean(ch4Slider?.update?.(dt)) || Boolean(ch5Slider?.update?.(dt));
      cinnabarSeal?.update?.(dt);

      let ribbonShadowDirty = false;
      if (gutterRibbon) {
        const open = leftBlock.visible;
        const targetHover = open && hoveringBookmark ? 1 : 0;
        ribbonHoverUniform.value += (targetHover - ribbonHoverUniform.value) * (1 - Math.exp(-Math.min(dt, 0.05) * 10));
        const revMain = gutterFlex.revision;
        const revComp = companionFlex ? companionFlex.revision : 0;
        const wind = open ? turnWash * 1.42 : 0;
        gutterFlex.update(dt, wind, turnDirection);
        companionFlex?.update(dt, wind * 0.92, -turnDirection);
        ribbonShadowDirty = gutterRibbon.visible !== open ||
          (open && (gutterFlex.revision !== revMain || (companionFlex && companionFlex.revision !== revComp)));
        gutterRibbon.visible = open;
        if (companionRibbon) companionRibbon.visible = open;
        if (bookmarkCharm) bookmarkCharm.visible = open;
        if (openBindingGroup) openBindingGroup.visible = open;
        if (closedHeadbands) closedHeadbands.visible = !open;
        ribbonMesh.visible = !open;
      }
      const bookInView = edition === "platform" || !journey || passageProgress < .84;
      if (edition === "portfolio") {
        if (leafWasVisible && !turnPivot.visible) warmResumeAt = now + 45;
        leafWasVisible = turnPivot.visible;
        const urgentWarm = liveHoldActive || !coverVboBound || Boolean(readingTurn) || Boolean(roomRevealGate);
        const userBusy = orbitDragging || cornerDrag.active || Boolean(activeMechanismDrag) ||
          (stageShell.dataset.scene === "book-open" && !urgentWarm && (now - ui.lastInteractionAt) < 550);
        if (!warming && !leafWasVisible && !inkHandoverPending && !journey && !userBusy && now >= warmResumeAt) {
          const urgentHold = liveHoldActive || !coverVboBound;
          const holdElapsed = liveHoldStartedAt ? (now - liveHoldStartedAt) : 0;
          const warmSlice = urgentHold
            ? ((runtimeLowPerf || dt > 0.032 || holdElapsed > 1200) ? 14 : 4.5)
            : 2.5;
          frameBudget.run(stepBackgroundWarm, now + Math.max(13, warmSlice + 4), warmSlice);
        }
        resumeRoomReveal();
        if (stageShell.dataset.scene === "book-open" ||
            (gpuTier === "high" && stageShell.dataset.scene === "signature")) {
          papercraft.warmWall(readingTurn?.target);
        }
        if (stageShell.dataset.scene === "book-open" && gpuTier === "high" && !journey) {
          // A direct jump has no preceding reading interval. Prelink while
          // the outgoing sheet is still in flight, unless the target changed.
          if (turnPivot.visible && !cornerDrag.active && !ui.hasQueuedChapter?.()) {
            warmMechanism(now, ui.currentChapter);
          } else if (!userBusy && !runtimeLowPerf && !ui.isTransitioning && !readingTurn) {
            warmMechanism(now, ui.currentChapter + 1);
          }
        }
        if (!liveHoldActive) {
          updateArchiveShadows(ribbonShadowDirty || breezeShadowDirty || chamberShadowDirty || ch4ShadowDirty || ch5ShadowDirty || dialShadowDirty || sliderShadowDirty, now, runtimeLowPerf);
          lastShadowRebuilt = Boolean(renderer.shadowMap.needsUpdate);
        }
      } else if (bookInView && (ui.isTransitioning || entranceRig.active || lightWalkActive || yawDelta > 0.0006 || liftDelta > 0.0005)) {
        renderer.shadowMap.needsUpdate = true;
      }

      const beamPresence = 1 - THREE.MathUtils.smoothstep(passageAlign,.18,.87);
      lamp.update(elapsed, keySpot.intensity, palette, blend, beamBoost, beamPresence);
      pageLattice?.pose(papercraft.frontFrame, windowPower, windowDrift * .42 + Math.sin(volvelleSmooth) * .58);
      // Chapters I, III and IV fully cover the WebGL view with a 2D room.
      // Keep simulations and the return camera alive without drawing hidden geometry.
      if (edition === "portfolio" && ui.inDeepScene && ui.currentChapter !== 2 && !liveHoldActive &&
          stageShell.dataset.scene === "deep") return;
      if (liveHoldActive) beginLiveHoldFrame();
      emitSurfaceMatrices();
      renderer.render(scene, camera);
      if (liveHoldActive) endLiveHoldFrame();
      // X12: Optical brass magnifier post-render crop (0ms when closed).
      if (loupeActive && ui.onLoupeFrame) ui.onLoupeFrame(renderer.domElement, loupeClientX, loupeClientY);

      // X11: Live Craftsman Telemetry HUD updates (zero overhead when X-Ray HUD is closed).
      if (xrayActive && ui.onTelemetry) {
        const frameMs = dt > 0 ? dt * 1000 : 16.7;
        smoothedFrameMs = smoothedFrameMs * 0.85 + frameMs * 0.15;
        telemetryTimer += dt;
        if (telemetryTimer >= 0.12) {
          telemetryTimer = 0;
          const dprNow = renderer.getPixelRatio();
          ui.onTelemetry({
            fps: Math.round(1000 / Math.max(1, smoothedFrameMs)),
            frameMs: Number(smoothedFrameMs.toFixed(1)),
            calls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles,
            lines: renderer.info.render.lines,
            primitives: renderer.info.render.triangles + Math.round(renderer.info.render.lines / 3),
            geometries: renderer.info.memory.geometries,
            textures: renderer.info.memory.textures,
            programs: renderer.info.programs?.length ?? 0,
            dpr: Number(dprNow.toFixed(2)),
            bufferW: renderer.domElement.width,
            bufferH: renderer.domElement.height,
            shadowFrozen: !lastShadowRebuilt,
            lampMood: LAMP_MOODS[lampMoodIdx]?.label || "暖琥珀",
            chapter: ui.currentChapter
          });
        }
      }
    }
    let settleWarmWait = null;
    function waitForWarmFrame(afterComposite = false) {
      return new Promise(resolve => {
        let timer = null;
        const finish = () => {
          cancelAnimationFrame(frame);
          if (timer !== null) clearTimeout(timer);
          settleWarmWait = null;
          resolve();
        };
        const frame = requestAnimationFrame(() => {
          if (afterComposite) timer = setTimeout(finish, 0);
          else finish();
        });
        settleWarmWait = finish;
      });
    }
    let warming = edition === "portfolio";
    let liveHoldActive = false;
    let liveHoldStartedAt = 0;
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
    let wave2AHydrateIdx = 0;
    let wave2AHydrated = false;
    const wave2BPrelinks = [];
    let wave2BLaunchIdx = 0;
    let wave2BHydrateIdx = 0;
    let wave2BHydrated = false;
    let popupReady = false;
    let turnReady = false;
    let roomReady = false;
    let roomWarmStep = 0;
    let roomMapList = null;
    let roomMapUploader = null;
    let preheatReading = false;
    let bgWarmCooldown = 2;
    let bgWarmStep = 0;
    const rightPagesReady = new Set([1]);
    const paperOnlyPlates = new Set();
    const extraInkJobs = new Map();
    const rightPageUploads = new Map();
    const readingInks = [[2,"right"],[3,"left"],[3,"right"],[4,"left"],[4,"right"],[5,"left"],[5,"right"],[5,"right",true]];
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
      const canCrop = (typeof HTMLCanvasElement !== "undefined" && src instanceof HTMLCanvasElement) ||
        (typeof ImageBitmap !== "undefined" && src instanceof ImageBitmap);
      if (!renderer.capabilities.isWebGL2 || !canCrop || W * H <= 512 * 512 || strips <= 1) {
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
        renderer.state.bindTexture(gl.TEXTURE_2D, webglTex, gl.TEXTURE0);
        gl.texStorage2D(gl.TEXTURE_2D, levels, internalFormat, W, H);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapToGL(tex.wrapS));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapToGL(tex.wrapT));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, origMip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        const anisoExt = renderer.extensions.get("EXT_texture_filter_anisotropic");
        if (anisoExt && tex.anisotropy > 1) {
          gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(tex.anisotropy, maxAniso));
        }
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
          renderer.state.bindTexture(gl.TEXTURE_2D, props.__webglTexture, gl.TEXTURE0);
          gl.generateMipmap(gl.TEXTURE_2D);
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

    function createInkUploader(ink, chapter, side, strips = 6, earlier = false) {
      const key = chapterInkKey(chapter, side, earlier);
      const canvas = stagedInkCanvases.get(key) || ui.paintMovingInk(chapter, side, earlier);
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
        ink.key = key;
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

    function turnAssetsReady(front, back, earlier) {
      return turnReady &&
        rightPagesReady.has(front) && rightPagesReady.has(back) &&
        chapterInkTextures.has(chapterInkKey(front, "right", earlier)) && chapterInkTextures.has(chapterInkKey(back, "left")) &&
        (!usesStationaryTurnInk() || (chapterInkTextures.has(chapterInkKey(front, "left")) &&
          chapterInkTextures.has(chapterInkKey(back, "right", earlier))));
    }

    // At rest prepare one future mechanism at a time. Separate material linking,
    // uniform discovery and texture uploads to avoid blocking the first moving frame.
    const linkedChapters = new Set();
    let nextPrelink = null;
    let pendingRoots = null;
    let nextWarmAt = 0;
    let bookOpenSince = 0;
    const staticMaps = new Set();
    function warmMechanism(now, target) {
      if (stageShell.dataset.scene === "book-open") {
        if (!bookOpenSince) bookOpenSince = now;
        if (!turnPivot.visible && now - bookOpenSince < 1100) return;
      } else {
        bookOpenSince = 0;
      }
      if (now < nextWarmAt || gpuTier === "software" || !turnReady ||
          !renderer.extensions.has("KHR_parallel_shader_compile")) return;
      nextWarmAt = now + (turnPivot.visible ? 18 : 42);
      // Never allocate geometry, link materials and upload a 2K sheet on
      // the same warm-up tick. Feed the driver while compilation is pending.
      if (pendingRoots) {
        nextPrelink=startParallelPrelink(pendingRoots,true,true);
        pendingRoots=null;
        return;
      }
      if (nextPrelink?.isReady()) {
        nextPrelink.hydrate();
        nextPrelink = null;
        return;
      }
      if (staticMaps.size) {
        const map = staticMaps.values().next().value;
        staticMaps.delete(map);
        if (map.image && !renderer.properties.get(map).__webglTexture) renderer.initTexture(map);
        return;
      }
      if (nextPrelink) return;
      if (target < 2 || target > 5 || linkedChapters.has(target)) return;
      // Give the newly revealed book and its controls time to composite before building chapter 2.
      if (target === 2 && bookOpenStartedAt !== null && now - bookOpenStartedAt < 1100) return;
      const die = papercraft.dies.request(target);
      if (!die.userData.cuts) return;
      if ((target === 3 || target === 4) && !papercraft.warmNextWall(target)) return;
      ensureChapterMechanism(target);
      const roots = target === 2 ? [pullTab, ch2Slider.group, papercraft.routeClock.mesh,...papercraft.registers.get(2)]
        : target === 3 ? [isolationChamber.group, ch3Slider.group]
        : target === 4 ? [ch4Stand.group, ch4Slider.group]
        : [ch5Steps.group, ch5Slider.group];
      staticMaps.add(die);
      for (const group of roots) group.traverse(obj => {
        const mat = obj.material;
        if (!mat) return;
        for (const map of [mat.map,mat.alphaMap,mat.bumpMap]) {
          if (map && !map.isVideoTexture) staticMaps.add(map);
        }
      });
      pendingRoots = roots;
      linkedChapters.add(target);
    }

    function prepareChapterTurn(from, target) {
      const front = Math.min(from, target), back = Math.max(from, target);
      const earlier = ui.growthExpanded === true;
      cancelChapterTurn();
      // Let the urgent work queue finish the first turn in slices. A synchronous
      // upload here blocks subsequent chapter choices on a cold start.
      if (edition === "portfolio" && !turnReady && stageShell.dataset.scene !== "book-open") warmReadingTurn();
      if (edition === "portfolio" && turnReady && !turnAssetsReady(front, back, earlier)) {
        // V9.5 Zero-stall first-turn micro-burst: finishes missing small plate captions (< 12ms) synchronously so leaf lifts on frame 1!
        const burstEnd = performance.now() + 12;
        while (!turnAssetsReady(front, back, earlier) && performance.now() < burstEnd) {
          const worked = stepRightPage(front) || stepRightPage(back) ||
            stepReadingInk(back, "left", false, true) || stepReadingInk(front, "right", earlier, true) ||
            (usesStationaryTurnInk() && (stepReadingInk(front, "left", false, true) || stepReadingInk(back, "right", earlier, true)));
          if (!worked) break;
        }
      }
      if (turnAssetsReady(front, back, earlier) && papercraft.wallsReady(target)) return null;
      return new Promise(resolve => { readingTurn = { front, back, target, earlier, resolve }; });
    }

    function stepReadingInk(chapter, side, earlier = false, urgent = false) {
      const key = chapterInkKey(chapter, side, earlier);
      if (chapterInkTextures.has(key)) return false;
      let job = extraInkJobs.get(key);
      if (!job) {
        job = { painter: ui.createMovingInkPainter(chapter, side, earlier) };
        extraInkJobs.set(key, job);
      }
      if (job.painter) {
        const done = urgent
          ? job.painter.step(260, performance.now() + 9)
          : job.painter.step(22, frameBudget.deadline);
        if (done) {
          stagedInkCanvases.set(key, job.painter.canvas);
          job.painter = null;
          job.uploader = createInkUploader({}, chapter, side, urgent ? 2 : 8, earlier);
        }
      } else if (urgent ? (job.uploader.finishSync(), true) : job.uploader.step()) {
        extraInkJobs.delete(key);
      }
      return true;
    }

    function stepRightPage(chapter) {
      const ready = rightPagesReady.has(chapter);
      if (ready && !paperOnlyPlates.has(chapter)) return false;
      const load = plateLoads.get(chapter);
      const workerBitmap = load?.worker && !load.ready ? papercraft.takeRightPage(chapter) : null;
      if (workerBitmap === false) {
        load.worker = false;
        loadPlateImages(chapter, load);
      }
      if (workerBitmap) load.ready = true;
      if (!load?.ready) {
        if (load && (ready || performance.now() < load.fallbackAt)) return false;
        rightTexes[chapter] = plainRightPaper;
        rightPagesReady.add(chapter);
        if (load) paperOnlyPlates.add(chapter);
        return true;
      }
      let job = rightPageUploads.get(chapter);
      if (!job) {
        const texture = workerBitmap ? adoptRaster(workerBitmap, true, true)
          : createPortfolioRightTexture(THREE, activeChapters[chapter], maxAniso, images, plainRightPaper.image);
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

    function stepReadingAssets(allowBackground = true) {
      if (readingTurn) {
        const {front, back, earlier, resolve} = readingTurn;
        if (turnAssetsReady(front, back, earlier)) {
          if (!papercraft.wallsReady(readingTurn.target)) return false;
          readingTurn = null;
          resolve(true);
          return true;
        }
        return stepRightPage(front) || stepRightPage(back) ||
          stepReadingInk(back, "left", false, true) || stepReadingInk(front, "right", earlier, true) ||
          (usesStationaryTurnInk() && (stepReadingInk(front, "left", false, true) || stepReadingInk(back, "right", earlier, true)));
      }
      if (!allowBackground) return false;
      return stepRightPage(3) || stepRightPage(4) || stepRightPage(5) ||
        readingInks.some(([chapter, side, earlier]) => stepReadingInk(chapter, side, earlier));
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
      wave2ALaunchIdx = 4;
      wave2AHydrated = true;
      popupReady = true;
      bgWarmStep = 0;
    }

    function ensureCoverTurnReady() {
      if (edition !== "portfolio") return;
      prepareReadingSurfaces();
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

    function adoptRaster(bitmap, isColor, stripUpload = false) {
      if (stripUpload && renderer.capabilities.isWebGL2) {
        // The uploader crops the transferred bitmap directly, flipping each strip as it is copied.
        const texture = configureTex(THREE, new THREE.Texture(bitmap), maxAniso, isColor);
        texture.addEventListener("dispose", () => bitmap.close());
        return texture;
      }
      // Canvas preserves the expected flip when Three.js uses its regular upload path.
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      try {
        canvas.getContext("2d", {willReadFrequently:true}).drawImage(bitmap, 0, 0);
      } finally {
        bitmap.close();
      }
      return configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, isColor);
    }

    function ensureBindingPrint() {
      if (bindingPrint.value) return;
      const bitmap = papercraft.takeBindingPrint();
      bindingPrint.value = bitmap ? adoptRaster(bitmap, false) : createBindingPrintTexture(THREE, maxAniso);
    }

    function getWave1Batches() {
      const lampFoot = scene.getObjectByName("archive-lamp-foot");
      return [
        { roots: [desk], depth: true },
        { roots: [frontCoverFace, coverFurniture], depth: false },
        { roots: [endpaperFace, rightCutEdges], depth: false },
        { roots: [backBoard, coverGuards[0], ribbonMesh, companionRibbon, openBindingGroup, atelierDeskProps].filter(Boolean), depth: false },
        { roots: [rightPageTop], depth: false },
        { roots: [leftPageTop, leftBlock, turnShadowMesh].filter(Boolean), depth: true },
        { roots: [coverFlyleaf, coverEdge].filter(Boolean), depth: true },
        { roots: [lampFoot, lamp.reflector, tableEdge], depth: false }
      ];
    }

    let depthPrelinkTarget = null;
    function startParallelPrelink(roots, includeShadowLights = true, includeDepth = false) {
      const gl = renderer.getContext();
      const parExt = gl.getExtension("KHR_parallel_shader_compile");
      if (!parExt) return { isReady: () => true, hydrate: () => {}, dispose: () => {} };
      const miniScene = new THREE.Scene();
      let depthTarget = keySpot.shadow.map;
      if (includeDepth && !depthTarget && shadowsAllowed) {
        depthPrelinkTarget ??= new THREE.WebGLRenderTarget(16, 16, { depthBuffer: false, stencilBuffer: false });
        depthTarget = depthPrelinkTarget;
      }
      const depthScene = includeDepth && depthTarget ? new THREE.Scene() : null;
      miniScene.environment = scene.environment;
      miniScene.fog = scene.fog;
      if (includeShadowLights) {
        scene.traverseVisible(o => {
          if (!o.isLight) return;
          const lc = o.clone();
          lc.castShadow = o.castShadow;
          miniScene.add(lc);
          if (depthScene) depthScene.add(lc.clone());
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
          m.side, m.blending, Boolean(m.transparent), Boolean(m.fog), Boolean(m.toneMapped), m.alphaTest, Boolean(m.normalMap),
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
        (depthScene && m.isMeshDepthMaterial ? depthScene : miniScene).add(dummy);
        addedCount++;
      };
      const addNode = obj => {
        if (!obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) addMat(obj, m);
        if (includeDepth && obj.customDepthMaterial) addMat(obj,obj.customDepthMaterial);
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
        (depthScene || miniScene).add(new THREE.Mesh(depthGeo, depthMat));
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
        if (depthScene) {
          // Shadow draws use a linear target without scene fog. Compile with
          // that same program key, without drawing into the lamp's depth map.
          const previousTarget = renderer.getRenderTarget();
          try {
            renderer.setRenderTarget(depthTarget);
            renderer.compile(depthScene, camera);
          } finally {
            renderer.setRenderTarget(previousTarget);
          }
        }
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

    function stepRoomWarm(urgent = false) {
      if (roomReady) return;
      const wt = evidenceStage.warmTargets;
      roomMapList ??= [
        ...wt.miscMaps.map(t => [t, 1]),
        ...wt.cardMaps.map(t => [t, 2])
      ];
      if (roomWarmStep < roomMapList.length || roomMapUploader) {
        if (!roomMapUploader) {
          const [tex, strips] = roomMapList[roomWarmStep];
          if (evidenceStage.prepareMap(tex)) {
            if (!urgent) bgWarmCooldown = 1;
            return;
          }
          roomWarmStep++;
          roomMapUploader = createTexStripUploader(tex, strips);
        }
        if (roomMapUploader.step()) roomMapUploader = null;
        if (!urgent) bgWarmCooldown = 1;
        return;
      }
      const matStep = roomWarmStep - roomMapList.length;
      const roomPrelinked = wave2BHydrated && renderer.extensions.has("KHR_parallel_shader_compile");
      if (!roomPrelinked) {
        if (matStep === 0) compileSingleMaterial(wt.facesMesh, wt.roomFaceMat);
        else if (matStep === 1) compileSingleMaterial(wt.cardBoard, wt.cardFaceMat);
        else if (matStep === 2) compileSingleMaterial(wt.cardBoard, wt.roomCutMat);
        else if (matStep === 3) compileSingleMaterial(passage, passage.material);
        else if (matStep === 4) compileSingleMaterial(inside, inside.material);
        else if (matStep < 5 + wt.miscMeshes.length) {
          const mesh = wt.miscMeshes[matStep - 5];
          compileSingleMaterial(mesh, mesh.material);
        } else {
          warmSurfaces([popupPivot, passage, inside], true, true, { key: false, pattern: false });
          roomReady = true;
          roomMapList = null;
          resumeRoomReveal();
          return;
        }
        roomWarmStep++;
        if (!urgent) bgWarmCooldown = 1;
        return;
      }
      warmSurfaces([popupPivot, passage, inside], true, true, { key: false, pattern: false });
      roomReady = true;
      roomMapList = null;
      resumeRoomReveal();
    }

    function prelinkPopup(budget) {
      if (!papercraft.fitStock(false) || !budget.hasTime() || !papercraft.fitStock(true) || !budget.hasTime()) return;
      const frontMesh = papercraft.frontFrame.children[0];
      const batchesA = [
        [{ mesh: frontMesh, mat: frontMesh.material[0] }],
        [{ mesh: frontMesh, mat: frontMesh.material[1] }],
        [papercraft.popupArt, papercraft.back, papercraft.relief.mesh, ...papercraft.registers.get(1), messenger.mesh, lockDust.cloud],
        [craftsmanSig.group, ...(cinnabarSeal ? [cinnabarSeal.group] : []), ...(volvelleDial ? [volvelleDial.group] : [])]
      ];
      wave2APrelinks.push(startParallelPrelink(batchesA[wave2ALaunchIdx], true, wave2ALaunchIdx >= 2));
      wave2ALaunchIdx++;
      bgWarmCooldown = 2;
    }

    function stepBackgroundWarm(budget) {
      if (disposed) return;
      const phase = stageShell.dataset.scene;
      const preheatChapters = !liveHoldActive &&
        (phase === "blank-page" || phase === "printed" || phase === "signature");
      // Use spare opening frames so a first jump to any chapter can start with ready ink.
      if (preheatChapters) loadChapterPlates();
      const roomNeeded = Boolean(roomRevealGate && !roomReady && !inkHandoverPending);
      const turnUrgent = Boolean(readingTurn);
      const holdUrgent = liveHoldActive || (!coverVboBound && phase === "lamp-on");
      if (bgWarmCooldown > 0 && !roomNeeded && !turnUrgent && !holdUrgent) {
        bgWarmCooldown--;
        if (preheatChapters && budget.hasTime()) stepReadingAssets();
        return;
      }
      // Batch strips under the loading overlay, then pace uploads during the visible lamp animation.
      if (liveHoldActive) {
        let glOps = 0;
        const maxGlOps = warming ? 6 : gpuTier === "high" ? 1 : 2;
        while (liveHoldActive && budget.hasTime()) {
          if (!studioEnvRT) {
            prepareStudioLighting();
            if (studioEnvRT?.texture) renderer.initTexture(studioEnvRT.texture);
            if (ui.createMovingInkPainter && !coverInkPainter && !coverInk.value) {
              coverInkPainter = ui.createMovingInkPainter(1, "left");
            }
            if (++glOps >= maxGlOps) break;
            continue;
          }
          const w1Batches = getWave1Batches();
          if (wave1LaunchIdx < w1Batches.length) {
            const b = w1Batches[wave1LaunchIdx];
            wave1Prelinks.push(startParallelPrelink(b.roots, true, b.depth));
            wave1LaunchIdx++;
            if (++glOps >= maxGlOps) break;
            continue;
          }
          if (coverInkPainter) {
            if (coverInkPainter.step(6, budget.deadline)) {
              stagedInkCanvases.set("1:left", coverInkPainter.canvas);
              coverInkPainter = null;
            }
            // Yield immediately after a painter step so phase-0 DOM mount never triggers a same-frame forced reflow.
            break;
          }
          if (!coverInk.value) {
            if (!coverInkUploader) coverInkUploader = createInkUploader(coverInk, 1, "left", 10);
            if (coverInkUploader.step()) coverInkUploader = null;
            if (++glOps >= maxGlOps) break;
            continue;
          }
          // Pre-upload remaining Wave-1 textures in compact strips while ANGLE compiles Wave 1 on background cores.
          if (!wave1TexList) {
            ensureBindingPrint();
            wave1TexList = [
              [pageEdgeTex, 1],
              [paperTooth, 1],
              [headbandTex, 1],
              [pullTabTex, 1],
              [lamp.brushedTex, 1],
              [rightTexes[1], 10],
              [bindingPrint.value, 10],
              [leftPaperSheetTex, 8],
              [endpaperTex, 8],
              ...(pageLattice?.textures || []).map(t => [t, 4])
            ].filter(([t]) => Boolean(t));
          }
          if (wave1TexIdx < wave1TexList.length || activeTexUploader) {
            if (!activeTexUploader) {
              const [tex, strips] = wave1TexList[wave1TexIdx++];
              activeTexUploader = createTexStripUploader(tex, strips);
            }
            if (activeTexUploader.step()) activeTexUploader = null;
            if (++glOps >= maxGlOps) break;
            continue;
          }
          if (!wave1Hydrated) {
            // The entrance timeline owns the hold deadline. Querying uniforms
            // before a parallel link completes blocks the live lamp frame.
            if (!wave1Prelinks.every(p => p.isReady())) {
              // Use idle link time for the next shaders without delaying the cover gate.
              if (warming && gpuTier !== "software" && wave2ALaunchIdx < 4) prelinkPopup(budget);
              return;
            }
            while (wave1HydrateIdx < wave1Prelinks.length && budget.hasTime()) {
              wave1Prelinks[wave1HydrateIdx].hydrate();
              wave1HydrateIdx++;
              if (++glOps >= maxGlOps) break;
            }
            if (wave1HydrateIdx >= wave1Prelinks.length) wave1Hydrated = true;
            if (glOps >= maxGlOps) break;
            continue;
          }
          exitLiveHold(false);
          bgWarmCooldown = 0;
          break;
        }
        return;
      }
      // If loading reached its deadline, bind the cover buffers before releasing the lamp-on gate.
      if (!coverVboBound && phase === "lamp-on") {
        warmSurfaces([leftBlock, coverFlyleaf], false, true, { key: false, pattern: false });
        coverVboBound = true;
        bgWarmCooldown = 1;
        return;
      }
      if (phase === "lamp-on") return;
      if (phase === "cover-turn") {
        if (gpuTier !== "software" && wave2ALaunchIdx < 4) prelinkPopup(budget);
        return;
      }
      // During silky 170fps pop-up rise: finish room geometry + launch async Wave 2B (turn leaf + full 429 room) prelinks
      // in background (<1ms/frame) so ANGLE compiles all Chapter 2 / 429 room shaders before book-open lands.
      if (phase === "pop-up") {
        if (gpuTier !== "software" && wave2BLaunchIdx < 5) {
          if (wave2BLaunchIdx > 0 &&
              (!evidenceStage.stepRoomGeometry(Math.max(0, budget.deadline - performance.now())) || !budget.hasTime())) return;
          const wt = evidenceStage.warmTargets;
          const batchesB = [
            [turnPivot],
            [turnDust.cloud, passage, inside],
            [wt.facesMesh],
            [wt.cardBoard],
            [evidenceStage.group, ...wt.miscMeshes]
          ];
          wave2BPrelinks.push(startParallelPrelink(batchesB[wave2BLaunchIdx], true, wave2BLaunchIdx === 4));
          wave2BHydrated = false;
          wave2BLaunchIdx++;
          bgWarmCooldown = 1;
        }
        return;
      }

      // V9.5 Top-priority preemption: never starve an interactive page turn behind background 429-room Wave 2B prelinks!
      if (readingTurn && turnReady) {
        loadChapterPlates();
        while (readingTurn && budget.hasTime()) {
          if (!stepReadingAssets(false)) break;
        }
        return;
      }
      // On software WebGL (no hardware GPU), skip speculative future-chapter / deep-room precompiles unless actively requested.
      if (gpuTier === "software" && !roomNeeded && !turnUrgent) return;

      if (wave2ALaunchIdx < 4) {
        if (phase === "blank-page" || phase === "printed" || phase === "signature" || phase === "book-open") {
          prelinkPopup(budget);
        }
        return;
      }
      if (!wave2AHydrated) {
        if (!wave2APrelinks.every(p => p.isReady())) {
          if (preheatChapters && budget.hasTime()) stepReadingAssets();
          return;
        }
        while (wave2AHydrateIdx < wave2APrelinks.length && budget.hasTime()) {
          wave2APrelinks[wave2AHydrateIdx++].hydrate();
        }
        wave2AHydrated = wave2AHydrateIdx === wave2APrelinks.length;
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
        if (phase !== "printed" && phase !== "signature" && phase !== "book-open") return;
        if (wave2BLaunchIdx > 0 &&
            (!evidenceStage.stepRoomGeometry(Math.max(0, budget.deadline - performance.now())) || !budget.hasTime())) return;
        const wt = evidenceStage.warmTargets;
        const batchesB = [
          [turnPivot],
          [turnDust.cloud, passage, inside],
          [wt.facesMesh],
          [wt.cardBoard],
          [evidenceStage.group, ...wt.miscMeshes]
        ];
        wave2BPrelinks.push(startParallelPrelink(batchesB[wave2BLaunchIdx], true, wave2BLaunchIdx === 4));
        wave2BHydrated = false;
        wave2BLaunchIdx++;
        bgWarmCooldown = (roomNeeded || turnUrgent) ? 0 : 6;
        return;
      }
      // Incrementally paint Chapter 2/1 moving inks (14 glyphs/frame, ~4ms) while Wave 2B compiles.
      if (!turnInksPrepared && !roomNeeded) {
        if (!turnBackInkPainter && !stagedInkCanvases.has("2:left") && turnInkBack.chapter !== 2) {
          prepareChapter(2);
          if (ui.createMovingInkPainter) {
            turnBackInkPainter = ui.createMovingInkPainter(2, "left");
            bgWarmCooldown = 1;
            return;
          }
        }
        if (turnBackInkPainter) {
          if (turnBackInkPainter.step(10, budget.deadline)) {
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
          if (turnFrontInkPainter.step(10, budget.deadline)) {
            stagedInkCanvases.set("1:right", turnFrontInkPainter.canvas);
            turnFrontInkPainter = null;
          }
          bgWarmCooldown = 1;
          return;
        }
        turnInksPrepared = true;
      }
      if (!wave2BHydrated) {
        if (!wave2BPrelinks.every(p => p.isReady())) {
          if (preheatChapters && budget.hasTime()) stepReadingAssets();
          return;
        }
        while (wave2BHydrateIdx < wave2BPrelinks.length && budget.hasTime()) {
          wave2BPrelinks[wave2BHydrateIdx++].hydrate();
        }
        wave2BHydrated = wave2BHydrateIdx === wave2BPrelinks.length;
        bgWarmCooldown = (roomNeeded || turnUrgent) ? 0 : 2;
        return;
      }
      // Protect the landing handover, then use the existing quiet interval before the
      // chapter-02 aperture rises. The physical leaf has already finished its motion.
      if (roomNeeded) {
        while (!roomReady && budget.hasTime()) stepRoomWarm(true);
        return;
      }
      const stableWindow = !popupPivot.visible || windowLift <= .005 || windowLift >= .995;
      if (phase === "signature" || (phase === "book-open" && !inkHandoverPending && stableWindow)) {
        loadChapterPlates();
        if (readingTurn && stepReadingAssets(false)) return;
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
          const turnPrelinked = wave2BHydrated && renderer.extensions.has("KHR_parallel_shader_compile");
          if (!turnPrelinked) {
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
          }
          // Pre-bind curved leaf VBOs calmly without forcing a synchronous 2048px shadow-map rebuild on a resting frame.
          warmSurfaces([turnPivot, turnDust.cloud], false, true, { key: false, pattern: false });
          turnReady = true;
          bgWarmStep = 0; bgWarmCooldown = 3;
          return;
        }
        if (!turnPivot.visible && !ui.isTransitioning) {
          preheatReading = !preheatReading;
          if ((roomReady || (preheatReading && readingTurn?.target !== 2)) && stepReadingAssets()) return;
          if (phase === "book-open") stepRoomWarm();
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
      if (roomMapUploader) { roomMapUploader.finishSync(); roomMapUploader = null; }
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
        shadowPoseValid = false;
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
              // Closed-cover portrait uses a snoot; match the live lamp falloff and cool fill.
              vec3 toLight = holdLamp - holdPosition;
              float dist = length(toLight);
              vec3 L = toLight / max(.01, dist);
              float cone = smoothstep(.92106, .98847, dot(-L, holdAxis));
              float atten = pow(clamp(1. - dist / 18., 0., 1.), 2.);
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
              vec3 hemiLit = mix(vec3(.004, .004, .005), vec3(.72, .88, 1.), .5 + .5 * normal.y) * .051;
              vec3 fillLit = vec3(1.0, .86, .66) * max(0., dot(normal, normalize(vec3(2.4, 5.2, 4.4)))) * .050;
              vec3 rimLit = holdRimColor * max(0., dot(normal, normalize(vec3(5.4, 1.84, -5.1)))) * .22;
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
      renderer.shadowMap.enabled = shadowsAllowed;
      disposeLiveHold();
      adaptiveResolution?.reset();
      if (forceSync) {
        warmSurfaces([leftBlock, coverFlyleaf], false, true, { key: false, pattern: false });
        coverVboBound = true;
      }
      shadowPoseValid = false;
      keySpot.shadow.needsUpdate = shadowsAllowed;
      renderer.shadowMap.needsUpdate = shadowsAllowed;
    }

    function ensureRealPBR() {
      if (liveHoldActive) exitLiveHold(true);
      if (!coverInk.value) uploadMovingInk(coverInk, 1, "left");
      if (!coverVboBound) {
        warmSurfaces([leftBlock, coverFlyleaf], false, true, { key: false, pattern: false });
        coverVboBound = true;
      }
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
      liveHoldStartedAt = performance.now();
      tick(liveHoldStartedAt);
      setRendering(false);

      // Let the compositor retain this frame while uploads and shader links run without another draw.
      try {
        await waitForWarmFrame(true);
        if (disposed) return;
        const firstPaintAt = performance.now();
        papercraft.startStockWorker();
        prepareReadingSurfaces();
        prepareStudioLighting();
        if (studioEnvRT?.texture) renderer.initTexture(studioEnvRT.texture);
        if (ui.createMovingInkPainter && !coverInkPainter && !coverInk.value) {
          coverInkPainter = ui.createMovingInkPainter(1, "left");
        }
        // Prime 2D Canvas CJK font rasterizer once during loading so lamp-on never eats cold DirectWrite shaping stalls.
        try {
          const fc = document.createElement("canvas");
          fc.width = fc.height = 16;
          const fctx = fc.getContext("2d", { willReadFrequently: true });
          if (fctx) {
            for (const wgt of ["400", "600", "700"]) {
              fctx.font = `${wgt} 24px "Noto Serif SC", "Songti SC", serif`;
              fctx.measureText("卷首自述工匠");
              fctx.fillText("卷", 0, 12);
            }
          }
        } catch {}
        // Launch the first shader links and finish coverInkPainter cleanly across held frames before lamp-on begins.
        const w1Batches = getWave1Batches();
        const prepareHeldFrame = budget => {
          if (wave1LaunchIdx < w1Batches.length) {
            const end = Math.min(w1Batches.length, wave1LaunchIdx + 2);
            for (; wave1LaunchIdx < end && budget.hasTime(); wave1LaunchIdx++) {
              const b = w1Batches[wave1LaunchIdx];
              wave1Prelinks.push(startParallelPrelink(b.roots, true, b.depth));
            }
          } else if (coverInkPainter && budget.hasTime()) {
            if (coverInkPainter.step(28, budget.deadline)) {
              stagedInkCanvases.set("1:left", coverInkPainter.canvas);
              coverInkPainter = null;
            }
          } else if (budget.hasTime()) {
            stepBackgroundWarm(budget);
          }
        };
        const warmSliceMs = gpuTier === "high" ? 10 : 12;
        const maxWarmMs = 2400;
        while (!disposed && performance.now() - firstPaintAt < maxWarmMs && (
          !coverInk.value || !wave1Hydrated || liveHoldActive || performance.now() - firstPaintAt < 340
        )) {
          frameBudget.run(prepareHeldFrame, Infinity, warmSliceMs);
          await waitForWarmFrame();
        }
        if (disposed) return;
        // Finish any timed-out uploads before the first full shadow pass, still under the loading overlay.
        ensureRealPBR();
        // The dial and butterfly first become visible when the reading controls appear.
        warmSurfaces([volvelleDial.group, messenger.mesh], false, true, { key: false, pattern: false });
        updateArchiveShadows();
        renderer.render(scene, camera);
        await waitForWarmFrame(true);
      } finally {
        liveHoldStartedAt = performance.now();
        warming = false;
      }
    }

    function setRendering(active) {
      cancelAnimationFrame(rafId);
      rafId = active && !disposed ? requestAnimationFrame(tick) : 0;
      adaptiveResolution?.reset();
      if (!active && !warming && !disposed) papercraft.pauseStockWorker();
      if (rafId) {
        previousFrame = performance.now();
        resetClock = true;
      }
    }
    if (!warming) setRendering(true);

    function sizeEffects(ratio) {
      lamp.resize?.(ratio);
      dustInk.uniforms.ratio.value = ratio;
      turnDust?.resize(ratio);
      lockDust?.resize(ratio);
    }

    function resize() {
      if (disposed || stageShell.hidden) return;
      const nw = webglHost.clientWidth || 960;
      const nh = webglHost.clientHeight || 640;
      const deviceRatio = computeNativeRatio(nw, nh);
      const deviceRatioChanged = nativeRatio !== deviceRatio;
      if (deviceRatioChanged) {
        nativeRatio = deviceRatio;
        adaptiveResolution?.reset();
      }
      const ratio = adaptiveResolution && !deviceRatioChanged ? renderer.getPixelRatio() : nativeRatio;
      if (!camera.view || !camera.view.enabled) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
      }
      if (nw !== w || nh !== h || ratio !== renderer.getPixelRatio()) {
        sizeDrawingBuffer(nw, nh, ratio);
        w = nw;
        h = nh;
      }
      sizeEffects(ratio);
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
      getPapercraftLayerCount: function () { return ui.currentChapter>=3 ? (ui.currentChapter===4?6:5) : papercraft.layerCount; },
      triggerSignature: function (instant) {
        if (craftsmanSig && ui.currentChapter === 1) {
          craftsmanSig.play(Boolean(instant));
          stampSeal(Boolean(instant));
          syncPageMechanisms();
        }
      },
      hideSignature: function () {
        if (craftsmanSig) craftsmanSig.hide();
        cinnabarSeal?.hide();
        hidePageMechanisms();
      },
      getSignatureState: function () {
        return craftsmanSig ? craftsmanSig.getState() : "unsupported";
      },
      isOrigamiReady: function () {
        return Boolean(craftsmanSig?.isOrigamiReady?.());
      },
      setCustomPressText,
      getCustomPressText,
      captureCanvasFrame,
      stepPull429,
      setVolvelleAngle,
      getVolvelleAngle: () => Number(volvelleAngle.toFixed(3)),
      setSliderProgress,
      getSliderProgress,
      getClipAuditState: () => ({
        tier: gpuTier,
        dpr: Number(renderer.getPixelRatio().toFixed(2)),
        cuts: papercraft.dies.counts(),
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        lampHeight: keySpot.position.y,
        leafVisible: turnPivot.visible,
        artworkVisible: Boolean(popupPivot.visible || isolationChamber?.group.visible ||
          ch4Stand?.group.visible || ch5Steps?.group.visible),
        tabVisible: Boolean(pullTab?.visible),
        leafSin: Number(Math.abs(Math.sin(turnPivot.rotation.z)).toFixed(3)),
        windowLift: Number(windowLift.toFixed(3)),
        isolationLift: Number(isolationLift.toFixed(3)),
        ch4Lift: Number(ch4Lift.toFixed(3)),
        ch5Lift: Number(ch5Lift.toFixed(3)),
        dialVisible: Boolean(volvelleDial?.group.visible),
        sliderVisible: Boolean(ch2Slider?.group.visible || ch3Slider?.group.visible || ch4Slider?.group.visible || ch5Slider?.group.visible)
      }),
      toggleIsolationFault,
      setIsolationMode,
      getIsolationState: () => isolationChamber?.getState?.() ?? null,
      selectNotebookCard,
      cycleNotebookCard,
      getNotebookState: () => ch4Stand?.getState?.() ?? null,
      cycleTimelineStep,
      getTimelineState: () => ch5Steps?.getState?.() ?? null,
      stampSeal,
      getSealState: () => cinnabarSeal?.getState?.() ?? null,
      setSound,
      toggleSound,
      isSoundEnabled: () => Boolean(craftAudio?.enabled),
      playAtelierChime: kind => craftAudio?.playAtelierChime?.(kind),
      setLoupe,
      toggleLoupe,
      isLoupeActive: () => loupeActive,
      setXray,
      toggleXray,
      isXrayActive: () => xrayActive,
      getLampMood,
      setLampMood,
      cycleLampMood,
      getDragState: function () {
        return {
          active: cornerDrag.active,
          settling: cornerDrag.settling,
          progress: Number(cornerDrag.progress.toFixed(3)),
          forward: cornerDrag.forward,
          fromIdx: cornerDrag.fromIdx,
          toIdx: cornerDrag.toIdx
        };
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
      ensureRealPBR,
      warmOpening,
      prepareChapterTurn,
      cancelChapterTurn,
      hastenChapterTurn,
      warmReadingTurn,
      warmReadingRoom,
      setRendering,
      dispose: function () {
        if (disposed) return;
        if (xrayActive) setXray(false);
        if (loupeActive) setLoupe(false);
        craftAudio?.dispose?.();
        disposed = true;
        setRendering(false);
        settleWarmWait?.();
        ui.cleanupClipRaster?.();
        detachPointerEvents();
        sizeObserver.disconnect();
        watcher.disconnect();
        activeTween?.kill();
        cancelChapterTurn();
        ui.replayVideo?.pause();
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
        nextPrelink?.dispose();
        staticMaps.clear();
        stagedInkCanvases.clear();
        if (craftsmanSig) craftsmanSig.dispose();
        papercraft.disposeStockWorker();
        for (const job of extraInkJobs.values()) job.painter?.dispose();
        const geometries = new Set(), materials = new Set(), textures = new Set();
        scene.traverse(function (object) {
          if (object.geometry) geometries.add(object.geometry);
          if (object.material) [object.material].flat().forEach(function (mat) { materials.add(mat); });
        });
        geometries.add(spineFilletGeo);
        for (const geometry of geometries) geometry.dispose();
        for (const mat of materials) {
          Object.values(mat).forEach(function (v) { if (v && v.isTexture) textures.add(v); });
          for (const uniform of Object.values(mat.uniforms || {})) {
            if (uniform.value?.isTexture) textures.add(uniform.value);
          }
          mat.dispose();
        }
        if (leftPaperSheetTex) textures.add(leftPaperSheetTex);
        if (headbandTex) textures.add(headbandTex);
        if (lamp.brushedTex) textures.add(lamp.brushedTex);
        if (coverMaps?.foilMask) textures.add(coverMaps.foilMask);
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
        chapterInkTextures.clear();
        pendingInkTextures.clear();
        rightPageUploads.clear();
        extraInkJobs.clear();
        if (studioEnvRT) studioEnvRT.dispose();
        keySpot.shadow.dispose();
        patternLight?.shadow.dispose();
        windowSpot?.shadow.dispose();
        evidenceStage?.dispose?.();
        depthPrelinkTarget?.dispose();
        depthPrelinkTarget = null;
        renderer.dispose();
        renderer.forceContextLoss();
        webglHost.innerHTML = "";
      }
    };
  }
