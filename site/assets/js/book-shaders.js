import { PORTFOLIO_PAPER_LAYERS, createRoundedRectGeo } from "./book-physics.js";

  const SANS_FONT = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  export const BOOK_SERIF = '"Noto Serif SC", "Songti SC", SimSun, serif';
  export const PORTFOLIO_IMAGES = {
    3: [
      ["Deal Hunter", "screenshots/dealhunter-desktop.webp"],
      ["案头", "screenshots/antou-v32.jpg"],
      ["学习搭子", "screenshots/pla-v040-workspace.webp"]
    ],
    4: [["星球大战入门练习", "optimized/swm-run-960.webp"]]
  };

  const MONO_FONT = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

  /* ---------- Crisp 2x+ Print-Grade Procedural Textures ---------- */
  export function configureTex(THREE, tex, maxAniso, isColor) {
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

  export function createDeskTexture(THREE, maxAniso, portfolio) {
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

  export function createPaperToothTexture(THREE, maxAniso, canvas = document.createElement("canvas")) {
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

  export function createBlotterTexture(THREE, maxAniso) {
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
  export function createCoverTextures(THREE, maxAniso, edition) {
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

      // X4: Oblique-light blind-tooled gold-leaf filigree watermark mask (Bubujin corner joinery + compass ticks).
      const foil = document.createElement("canvas");
      foil.width = 512;
      foil.height = 676;
      const fctx = foil.getContext("2d", { willReadFrequently: true });
      fctx.fillStyle = "#000000";
      fctx.fillRect(0, 0, 512, 676);
      fctx.strokeStyle = "#ffffff";
      fctx.lineWidth = 2.4;
      fctx.strokeRect(48, 44, 416, 588);
      fctx.lineWidth = 1.25;
      fctx.strokeStyle = "rgba(255,255,255,0.68)";
      fctx.strokeRect(58, 54, 396, 568);
      // Four Bubujin step-fretwork corner brackets (original Chinese joinery craft geometry)
      const drawCornerFret = (cx, cy, sx, sy) => {
        fctx.save();
        fctx.translate(cx, cy);
        fctx.scale(sx, sy);
        fctx.strokeStyle = "#ffffff";
        fctx.lineWidth = 2.2;
        fctx.beginPath();
        fctx.moveTo(0, 48); fctx.lineTo(0, 0); fctx.lineTo(48, 0);
        fctx.moveTo(12, 36); fctx.lineTo(12, 12); fctx.lineTo(36, 12);
        fctx.moveTo(12, 24); fctx.lineTo(24, 24); fctx.lineTo(24, 12);
        fctx.moveTo(0, 24); fctx.lineTo(12, 24);
        fctx.moveTo(24, 0); fctx.lineTo(24, 12);
        fctx.stroke();
        fctx.restore();
      };
      drawCornerFret(64, 60, 1, 1);
      drawCornerFret(448, 60, -1, 1);
      drawCornerFret(64, 616, 1, -1);
      drawCornerFret(448, 616, -1, -1);
      // Fine architectural vernier registration ticks along top/bottom centerlines
      fctx.strokeStyle = "rgba(255,255,255,0.75)";
      fctx.lineWidth = 1.4;
      for (let i = -4; i <= 4; i++) {
        const tx = 256 + i * 16;
        const th = i === 0 ? 12 : (i % 2 === 0 ? 8 : 5);
        fctx.beginPath();
        fctx.moveTo(tx, 54); fctx.lineTo(tx, 54 + th);
        fctx.moveTo(tx, 622); fctx.lineTo(tx, 622 - th);
        fctx.stroke();
      }
      // Subtle geometric craft medallion concentric arcs centered on the cover
      fctx.strokeStyle = "rgba(255,255,255,0.42)";
      fctx.lineWidth = 1.3;
      fctx.beginPath(); fctx.arc(256, 338, 126, 0, Math.PI * 2); fctx.stroke();
      fctx.strokeStyle = "rgba(255,255,255,0.28)";
      fctx.beginPath(); fctx.arc(256, 338, 136, 0, Math.PI * 2); fctx.stroke();
      for (let a = 0; a < 12; a++) {
        const ang = (a * Math.PI) / 6;
        fctx.beginPath();
        fctx.moveTo(256 + Math.cos(ang) * 124, 338 + Math.sin(ang) * 124);
        fctx.lineTo(256 + Math.cos(ang) * 138, 338 + Math.sin(ang) * 138);
        fctx.stroke();
      }
      // Also emboss the foil filigree lightly into the bump map for tactile surface relief
      grain.globalAlpha = 0.28;
      grain.drawImage(foil, 0, 0);
      grain.globalAlpha = 1;

      return {
        map: configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, true),
        bumpMap: configureTex(THREE, new THREE.CanvasTexture(bump), maxAniso, false),
        foilMask: configureTex(THREE, new THREE.CanvasTexture(foil), maxAniso, false)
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

  export function createEndpaperTexture(THREE, maxAniso, edition) {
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


  export function createPageEdgeTexture(THREE, maxAniso, portfolio) {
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
  export function createLeftPaperSheetTexture(THREE, maxAniso) {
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

  export function createLeftPageTexture(THREE, ch, maxAniso, edition) {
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

  export function paintPortfolioRight(ctx, ch, images, paper) {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const left = Math.round(w * .13), right = Math.round(w * .88);
    if (paper) ctx.drawImage(paper, 0, 0);
    else paintPaperBase(ctx, w, h, "right");
    const plates = PORTFOLIO_IMAGES[ch.index] || [];
    if (ch.index === 4) {
      const preview = images[plates[0][1]];
      const sourceWidth = preview?.naturalWidth || preview?.width;
      const sourceHeight = preview?.naturalHeight || preview?.height;
      if (sourceWidth && sourceHeight) {
        const width = right - left;
        ctx.drawImage(preview, left, h*.17, width, width * sourceHeight / sourceWidth);
      }
      return;
    }

    const thumbWidth = (right-left) * .64;
    plates.forEach(([,src],i) => {
      const y = h * (.095 + i*.278);
      const preview = images[src];
      const sourceWidth = preview?.naturalWidth || preview?.width;
      const sourceHeight = preview?.naturalHeight || preview?.height;
      if (sourceWidth && sourceHeight) {
        const fit = Math.min(thumbWidth / sourceWidth, h*.205 / sourceHeight);
        ctx.drawImage(preview, left, y, sourceWidth * fit, sourceHeight * fit);
      }
    });
  }

  export function createPortfolioRightTexture(THREE, ch, maxAniso, images, paper) {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 2652;
    paintPortfolioRight(canvas.getContext("2d", { willReadFrequently: true }), ch, images, paper);
    return configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, true);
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

  function archiveDirectLights(THREE, fragmentShader) {
    const include = "#include <lights_fragment_begin>";
    if (!fragmentShader.includes(include)) return fragmentShader;
    // A dark fixture contributes no light and needs no shadow lookup or BRDF work.
    const source = THREE.ShaderChunk.lights_fragment_begin
      .replace(/((?:point|spot|directional)Light) = (?:point|spot|directional)Lights\[ i \];/g,
        "$&\n\t\tif ( $1.color != vec3( 0.0 ) ) {")
      .replaceAll("RE_Direct( directLight, geometry, material, reflectedLight );",
        "if ( directLight.visible ) RE_Direct( directLight, geometry, material, reflectedLight );\n\t\t}");
    return fragmentShader.replace(include, source);
  }

  export function useExteriorShadow(THREE, material) {
    const prior = material.onBeforeCompile;
    const priorKey = material.customProgramCacheKey?.bind(material);
    material.onBeforeCompile = shader => {
      if (prior) prior(shader);
      const source = THREE.ShaderChunk.shadowmap_pars_fragment;
      const fast = source.replace(PCF_BLOCK, FAST_5TAP_PCF);
      if (fast !== source) {
        shader.fragmentShader = shader.fragmentShader.replace("#include <shadowmap_pars_fragment>", fast);
      }
      let body = archiveDirectLights(THREE, shader.fragmentShader);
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

  export function useDensePenumbra(THREE, material, { lattice = false, desk = false, room = false, noDirShadow = false, paperSpread = null } = {}) {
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
      let body = archiveDirectLights(THREE, shader.fragmentShader);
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

  export function shadeBindingPrint(shader, map, amount) {
    shader.uniforms.bindingPrint = map;
    shader.uniforms.bindingInk = amount;
      shader.fragmentShader = "uniform sampler2D bindingPrint;\nuniform float bindingInk;\n" +
      shader.fragmentShader.replace("#include <map_fragment>",
        "#include <map_fragment>\n#ifdef USE_MAP\n" +
        "float inkLine = texture2D(bindingPrint, vUv).a;\n" +
        "float sweep = smoothstep(0.10, 0.0, vUv.y - bindingInk * 1.12);\n" +
        "float stamp = smoothstep(0.08, 0.36, bindingInk) * sweep;\n" +
        "diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.22, .14, .09), inkLine * stamp);\n#endif"
      ).replace("#include <output_fragment>",
        "#ifdef USE_MAP\n" +
        "if (bindingInk > 0.05) {\n" +
        "  float gInk = inkLine * stamp;\n" +
        "  float gView = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normalize(normal))), 0.0, 1.0), 1.9);\n" +
        "  float gGlint = smoothstep(0.12, 0.72, gView) * gInk;\n" +
        "  float draftWave = exp(-pow((vUv.y - bindingInk * 1.12) * 18.0, 2.0)) * smoothstep(0.04, 0.14, bindingInk) * (1.0 - smoothstep(0.84, 0.99, bindingInk));\n" +
        "  outgoingLight += vec3(0.46, 0.30, 0.11) * gGlint + vec3(0.95, 0.56, 0.22) * inkLine * draftWave * 0.95;\n" +
        "}\n" +
        "#endif\n#include <output_fragment>"
      );
  }

  export function createPlatformRightPageTexture(THREE, ch, maxAniso) {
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

  export function createWindowArtTexture(THREE, ch, replayImg, maxAniso) {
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

  export function createTurnShadowTexture(THREE) {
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

  export function createGroundAOTexture(THREE, size = 1024) {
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

  export function shadeDeskBookContact(THREE, desk, tableEdge, book, cover, boardWidth, boardDepth, lampLight) {
    // Let opaque book geometry fill depth before shading the walnut underneath it.
    desk.renderOrder = 1;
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
  export function createStudioEnvDataTexture(THREE) {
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

  export function createStudioEnvironment(THREE, renderer) {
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
  export function buildArchiveLamp(T, scene, light, pixelRatio, deskY) {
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
    const lampHoverUniform = { value: 0 };
    const copperBase = new T.MeshStandardMaterial({
      color:0xb87e51, metalness:.76, roughness:.28, envMapIntensity:.76, emissive:0x8e5027,
      bumpMap:brushedTex, bumpScale:.0014
    });
    // X6: Subtle anisotropic brushed-brass highlight + X5 interactive hover gleam on lamp brass hardware.
    copperBase.onBeforeCompile = shader => {
      shader.uniforms.lampHover = lampHoverUniform;
      shader.vertexShader = "varying vec3 brassLocalPos;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", "#include <begin_vertex>\nbrassLocalPos = position;"
      );
      shader.fragmentShader = "varying vec3 brassLocalPos;\nuniform float lampHover;\n" + shader.fragmentShader.replace(
        "#include <output_fragment>",
        "vec3 bV = normalize(vViewPosition);\n" +
        "vec3 bN = normalize(normal);\n" +
        "float bAniso = pow(clamp(1.0 - abs(dot(bV, bN)), 0.0, 1.0), 2.4);\n" +
        "float bStreak = 0.72 + 0.28 * sin(brassLocalPos.x * 160.0 + brassLocalPos.z * 90.0);\n" +
        "outgoingLight += vec3(0.32, 0.21, 0.09) * bAniso * bStreak * (0.42 + 0.85 * lampHover);\n" +
        "#include <output_fragment>"
      );
    };
    copperBase.customProgramCacheKey = () => "lamp-aniso-brass";
    const copper = useExteriorShadow(T, copperBase);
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
      time:{value:0},
      tone:{value:new T.Color(0xffd59c)},
      beamLength:{value:1},
      mouth:{value:mouth},
      spread:{value:spread}
    };
    const beamMaterial = new T.ShaderMaterial({
      uniforms:beamUniforms, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
      vertexShader:`
        varying vec3 viewRay, surfaceNormal;
        varying float along, height, coneAngle;
        uniform float beamLength, mouth, spread;
        void main() {
          along = .5 - position.y;
          coneAngle = atan(position.z, position.x);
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
        uniform float power, time;
        uniform vec3 tone;
        varying vec3 viewRay, surfaceNormal;
        varying float along, height, coneAngle;
        void main() {
          float chord = max(0., dot(normalize(viewRay),normalize(surfaceNormal)));
          float edge = smoothstep(.03,.88,chord);
          float column = smoothstep(0.,.12,along) * (1. - smoothstep(.32,1.,along));
          float landing = smoothstep(.24,.54,height);
          // X8: Soft crepuscular Tyndall god-ray striations drifting naturally inside the volumetric cone.
          float rayA = .5 + .5 * sin(coneAngle * 5.0 + time * .22 + along * 1.4);
          float rayB = .5 + .5 * cos(coneAngle * 9.0 - time * .17 - along * 2.1);
          float tyndall = .76 + .38 * (rayA * .65 + rayB * .35);
          gl_FragColor = vec4(tone, power * edge * column * landing * tyndall);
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
      ratio:{value:pixelRatio}, tone:{value:new T.Color(0xffedc9)},
      vortex:{value:new T.Vector3(0, 0, 0)}
    };
    const motes = new T.Points(grains,new T.ShaderMaterial({
      uniforms:moteUniforms, transparent:true, depthWrite:false,
      vertexShader:`
        uniform float time, beamLength, mouth, spread, ratio;
        uniform vec3 vortex;
        varying float fade, flake;
        void main() {
          flake = fract(position.z * .713);
          float along = fract(position.x + time*(.020 + flake*.012));
          float phase = position.z + .19*sin(time*.7 + position.z);
          float radial = sqrt(position.y)*(.81 + .07*cos(time*.53 + position.z));
          float reach = (mouth + spread * beamLength * along) * radial;
          vec3 p = vec3(cos(phase)*reach,-along*beamLength,sin(phase)*reach);
          // X9: Divergence-free curl-noise turbulence + live pointer-vortex swirl inside the lamp shaft.
          vec3 q = p * 1.85 + vec3(time * .16, -time * .12, time * .14);
          vec3 curl = vec3(
            sin(q.y * 2.1 + cos(q.z * 1.9)) - cos(q.z * 2.3),
            sin(q.z * 1.8 + cos(q.x * 2.2)) - cos(q.x * 2.0),
            sin(q.x * 2.0 + cos(q.y * 1.7)) - cos(q.y * 2.1)
          ) * (.022 + .026 * flake);
          float swirl = vortex.z * (.08 + .09 * flake) * smoothstep(.05, .95, along);
          p += curl + vec3(-vortex.y * swirl, vortex.x * swirl * .5, vortex.x * swirl);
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

    const moodLensColor = new T.Color(0xffcf8e);
    const moodBeamColor = new T.Color(0xf4c78f);
    const moodMoteColor = new T.Color(0xffedc9);
    const hitTargets = [shade, reflectorPanel, neckCollar, stemCollar, foot, shoe, switchPlate, switchToggle, stem, yoke, pin];
    let targetSwitchAngle = .18;
    let currentSwitchAngle = .18;
    let targetHover = 0;

    return {
      update(time,power,palette,_blend,boost,presence) {
        head.position.copy(light.position);
        direction.copy(light.target.position).sub(head.position).normalize();
        head.quaternion.setFromUnitVectors(forward,direction);
        joint.set(0,.189,0).applyQuaternion(head.quaternion).add(head.position);
        placeLink(yoke,elbow,joint);
        currentSwitchAngle += (targetSwitchAngle - currentSwitchAngle) * .22;
        switchToggle.rotation.z = currentSwitchAngle;
        lampHoverUniform.value += (targetHover - lampHoverUniform.value) * .16;

        const lit = T.MathUtils.smoothstep(power,.08,3.25);
        const intensity = lit * presence;
        fixture.visible = lit > .006;
        optics.visible = intensity > .006;
        if (!fixture.visible) return;
        lens.color.copy(moodLensColor).lerp(light.color,.28).multiplyScalar(.50 + .50*lit + lampHoverUniform.value*.08);
        darkMetal.emissiveIntensity = lit*(.35 + lampHoverUniform.value*.14);
        copper.emissiveIntensity = lit*(.47 + lampHoverUniform.value*.26);

        const length = Math.min(5.1,(head.position.y-.20) / Math.max(.13,-direction.y));
        beam.position.y = -length*.5;
        beam.scale.y = length;
        beamUniforms.beamLength.value = length;
        beamUniforms.time.value = time;
        beamUniforms.power.value = intensity * (.062 + palette.haze * .05 + boost * .04);
        beamUniforms.tone.value.copy(moodBeamColor).lerp(light.color,.32);
        moteUniforms.time.value = time;
        moteUniforms.beamLength.value = length;
        moteUniforms.power.value = intensity * Math.min(0.28, 0.16 + boost * 0.06);
        moteUniforms.tone.value.copy(moodMoteColor).lerp(palette.dust,.38);
      },
      setVortex(x, y, strength) {
        moteUniforms.vortex.value.set(x, y, strength);
      },
      setMoodVisuals(lensHex, beamHex, moteHex, switchAngle) {
        moodLensColor.setHex(lensHex);
        moodBeamColor.setHex(beamHex);
        moodMoteColor.setHex(moteHex);
        targetSwitchAngle = switchAngle;
      },
      setHover(active) { targetHover = active ? 1 : 0; },
      resize(ratio) { moteUniforms.ratio.value = ratio; },
      reflector: reflectorPanel,
      hitTargets,
      brushedTex
    };
  }

  export function buildReadingLamp(T, scene, light) {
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
