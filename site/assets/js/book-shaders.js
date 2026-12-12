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
      grad.addColorStop(0, "#f5f0e5");
      grad.addColorStop(0.76, "#faf6ee");
      grad.addColorStop(0.89, "#ebe3d3");
      grad.addColorStop(0.955, "#c9b99f");
      grad.addColorStop(0.985, "#877155");
      grad.addColorStop(1, "#4e3c28");
    } else {
      grad.addColorStop(0, "#4e3c28");
      grad.addColorStop(0.015, "#877155");
      grad.addColorStop(0.045, "#c9b99f");
      grad.addColorStop(0.11, "#ebe3d3");
      grad.addColorStop(0.24, "#faf6ee");
      grad.addColorStop(1, "#f5f0e5");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    /* Whisper-fine archival cotton-rag fiber flecks (museum stock, zero muddy ribbing) */
    ctx.fillStyle = "rgba(92, 76, 56, 0.016)";
    for (var i = 0; i < 1400; i++) {
      var px = (Math.sin(i * 127.1 + (side === "left" ? 1 : 9)) * 43758.5453) % 1;
      var py = (Math.sin(i * 311.7 + (side === "left" ? 3 : 11)) * 43758.5453) % 1;
      px = Math.round((px < 0 ? px + 1 : px) * w);
      py = Math.round((py < 0 ? py + 1 : py) * h);
      ctx.fillRect(px, py, (i % 2) + 1, 1);
    }
  }

  export function createDeskTexture(THREE, maxAniso, portfolio) {
    var w = 2048, h = 2048;
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#080605";
    ctx.fillRect(0, 0, w, h);
    var rg = ctx.createRadialGradient(w * 0.46, h * 0.50, 90, w * 0.48, h * 0.50, w * 0.54);
    rg.addColorStop(0, portfolio ? "#332217" : "#241d17");
    rg.addColorStop(0.28, portfolio ? "#22160f" : "#161311");
    rg.addColorStop(0.62, portfolio ? "#120c09" : "#0c0b0c");
    rg.addColorStop(1, portfolio ? "#050403" : "#050507");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    if (portfolio) {
      // V14 Hand-Rubbed Smoked American Black Walnut Cathedral & Flowing Burl Woodgrain
      let seed = 41927;
      const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      for (let row = 0; row < h; row += 3) {
        const yn = row / h;
        const cathedral = Math.sin(yn * 28.0) * 0.5 + Math.sin(yn * 63.0 + 1.4) * 0.32 + Math.cos(yn * 119.0) * 0.18;
        const bright = cathedral > 0;
        const a = Math.abs(cathedral) * (bright ? 0.046 : 0.068);
        ctx.strokeStyle = bright
          ? `rgba(146, 102, 64, ${a.toFixed(4)})`
          : `rgba(8, 4, 2, ${a.toFixed(4)})`;
        ctx.lineWidth = bright ? 1.8 : 2.4;
        ctx.beginPath();
        const waveAmp = 5 + (row % 7) * 1.4;
        const waveFreq = 0.0024 + (row % 5) * 0.00045;
        const phase = row * 0.031;
        ctx.moveTo(0, row);
        for (let x = 128; x <= w; x += 128) {
          const dy = Math.sin(x * waveFreq + phase) * waveAmp + Math.cos(x * waveFreq * 2.1 - phase * 0.6) * (waveAmp * 0.35);
          ctx.lineTo(x, row + dy);
        }
        ctx.stroke();
      }
      // Subtle warm burl figuring whorls & dark open walnut wood pores
      for (let k = 0; k < 2800; k++) {
        const px = rand() * w;
        const py = rand() * h;
        const len = 10 + rand() * 38;
        ctx.fillStyle = k % 3 === 0 ? "rgba(182, 134, 84, 0.028)" : "rgba(6, 3, 2, 0.085)";
        ctx.fillRect(px, py, len, 1.1);
      }
      // Warm hand-oiled French-polish center glow pooling naturally beneath the monograph & brass desk lamp
      const polish = ctx.createRadialGradient(w * 0.44, h * 0.48, 80, w * 0.46, h * 0.49, w * 0.44);
      polish.addColorStop(0, "rgba(128, 86, 48, 0.14)");
      polish.addColorStop(0.55, "rgba(64, 40, 22, 0.05)");
      polish.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = polish;
      ctx.fillRect(0, 0, w, h);

      /* Deep velvet vignette around outer perimeter so back horizon seamlessly merges into obsidian darkroom */
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.18, w * 0.5, h * 0.50, w * 0.53);
      vig.addColorStop(0, "rgba(0, 0, 0, 0)");
      vig.addColorStop(0.64, "rgba(5, 3, 3, 0.32)");
      vig.addColorStop(1, "rgba(2, 2, 2, 0.90)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    } else {
      for (var y = 0; y < h; y += 4) {
        var alpha = 0.014 + (Math.sin(y * 0.09) + 1) * 0.008;
        ctx.fillStyle = "rgba(220, 188, 146, " + alpha.toFixed(4) + ")";
        ctx.fillRect(0, y, w, 1);
      }
    }
    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  /* V14 Tileable Satin-Lacquer Smoked Walnut Pore Bump Map for Photorealistic Desk Specular Shimmer */
  export function createWalnutGrainBump(THREE, maxAniso) {
    const size = 512;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);
    let seed = 88421;
    const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    for (let y = 0; y < size; y += 2) {
      const wave = Math.sin((y / size) * Math.PI * 16) * 14 + Math.cos((y / size) * Math.PI * 34) * 7;
      const v = Math.max(96, Math.min(164, Math.round(128 + wave)));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, size, 1.5);
    }
    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 8 + rand() * 34;
      ctx.fillStyle = i % 3 === 0 ? "rgba(182,182,182,0.22)" : "rgba(62,62,62,0.34)";
      ctx.fillRect(x, y, len, 1.2);
    }
    const tex = configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, false);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }

  /* V14 Fine Florentine Morocco Calfskin Leather Pebble Bump Map for Book Spine, Bevels & Hardcover Boards */
  export function createLeatherPebbleBump(THREE, maxAniso) {
    const size = 512;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#767676";
    ctx.fillRect(0, 0, size, size);
    let seed = 73109;
    const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    // Dense organic Moroccan calfskin pebble grains (raised smooth tops separated by fine dark crevices)
    for (let i = 0; i < 4200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rx = 2.0 + rand() * 3.4;
      const ry = 1.6 + rand() * 2.8;
      const ang = rand() * Math.PI;
      const shade = 138 + Math.floor(rand() * 44);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(44,44,44,0.38)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    const tex = configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, false);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return tex;
  }

  export function createPaperToothTexture(THREE, maxAniso, canvas = document.createElement("canvas")) {
    const size = 512;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const pixels = ctx.createImageData(size, size);
    let seed = 90210;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const n1 = (seed >>> 24) & 255;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const n2 = (seed >>> 24) & 255;
      // Fine isotropic cotton-rag felt grain (zero harsh horizontal corduroy stripes!)
      const tone = 118 + (((n1 + n2) >> 4) & 31);
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = tone;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    // Feather-light multi-directional rag wisps for macro cotton realism
    ctx.lineWidth = 0.7;
    for (let i = 0; i < 120; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const x = ((seed >>> 16) % size);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const y = ((seed >>> 16) % size);
      const ang = (i * 2.39996) % (Math.PI * 2);
      const len = 5 + (i % 9);
      ctx.strokeStyle = i % 2 ? "rgba(155, 146, 134, 0.14)" : "rgba(105, 96, 86, 0.12)";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    const tex = configureTex(THREE, new THREE.CanvasTexture(canvas), maxAniso, false);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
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

  /* Cover PBR Texture Suite: V14 1536x2024 Hand-Tooled Moroccan Burgundy Calfskin Leather + 24K Gold-Leaf Filigree */
  export function createCoverTextures(THREE, maxAniso, edition) {
    if (edition === "portfolio") {
      const cw = 1536, ch = 2024;
      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const ink = canvas.getContext("2d", { willReadFrequently: true });
      // Deep Imperial Oxblood-Burgundy Florentine Calfskin Leather Base with Hand-Burnished Edge Patina
      const lacquer = ink.createRadialGradient(cw * 0.44, ch * 0.42, cw * 0.08, cw * 0.50, ch * 0.50, ch * 0.72);
      lacquer.addColorStop(0, "#461b16");
      lacquer.addColorStop(0.36, "#321312");
      lacquer.addColorStop(0.74, "#230e0f");
      lacquer.addColorStop(1, "#16090a");
      ink.fillStyle = lacquer;
      ink.fillRect(0, 0, cw, ch);

      // Authentic hand-dyed leather cloud patina tiled via seamless 256x256 pattern (~15x faster than 16,000 ellipses)
      let seed = 55103;
      const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      const patTile = document.createElement("canvas");
      patTile.width = 256;
      patTile.height = 256;
      const pctx = patTile.getContext("2d", { willReadFrequently: true });
      for (let i = 0; i < 480; i++) {
        const x = rand() * 256;
        const y = rand() * 256;
        const r = 1.4 + rand() * 3.2;
        pctx.fillStyle = i % 3 === 0 ? "rgba(232, 174, 126, 0.036)" : "rgba(8, 2, 2, 0.09)";
        pctx.beginPath();
        pctx.ellipse(x, y, r * 1.25, r * 0.85, rand() * Math.PI, 0, Math.PI * 2);
        pctx.fill();
      }
      const leatherPat = ink.createPattern(patTile, "repeat");
      if (leatherPat) {
        ink.fillStyle = leatherPat;
        ink.fillRect(0, 0, cw, ch);
      }
      // French-joint spine crease shadow + outer hand-burnished dark leather border patina
      const spGrad = ink.createLinearGradient(0, 0, 120, 0);
      spGrad.addColorStop(0, "rgba(8, 2, 2, 0.65)");
      spGrad.addColorStop(0.45, "rgba(220, 165, 118, 0.07)");
      spGrad.addColorStop(0.60, "rgba(8, 2, 2, 0.52)");
      spGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ink.fillStyle = spGrad;
      ink.fillRect(0, 0, 120, ch);
      // Fine blind-tooled saddle-stitch welt framing the full-grain calfskin board
      ink.strokeStyle = "rgba(12, 4, 4, 0.65)";
      ink.lineWidth = 5;
      ink.strokeRect(54, 52, cw - 108, ch - 104);
      ink.strokeStyle = "rgba(226, 178, 108, 0.24)";
      ink.lineWidth = 2;
      ink.setLineDash([12, 8]);
      ink.strokeRect(66, 64, cw - 132, ch - 128);
      ink.setLineDash([]);

      // High-resolution 1024x1350 Synchronized Moroccan Leather Pebble Bump Map
      const bw = 1024, bh = 1350;
      const bump = document.createElement("canvas");
      bump.width = bw;
      bump.height = bh;
      const grain = bump.getContext("2d", { willReadFrequently: true });
      const bumpTile = document.createElement("canvas");
      bumpTile.width = 256;
      bumpTile.height = 256;
      const bctx = bumpTile.getContext("2d", { willReadFrequently: true });
      bctx.fillStyle = "#787878";
      bctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 640; i++) {
        const x = rand() * 256;
        const y = rand() * 256;
        const rx = 1.8 + rand() * 3.0;
        const ry = 1.4 + rand() * 2.4;
        const shade = 136 + Math.floor(rand() * 40);
        bctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        bctx.beginPath();
        bctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
        bctx.fill();
      }
      const bumpPat = grain.createPattern(bumpTile, "repeat");
      grain.fillStyle = bumpPat || "#787878";
      grain.fillRect(0, 0, bw, bh);
      // Embossed blind-stitch trench along perimeter
      grain.strokeStyle = "#484848";
      grain.lineWidth = 4;
      grain.strokeRect(36, 35, bw - 72, bh - 70);

      // X4 + V14: Ultra-crisp 1024x1350 24K Gold-Leaf Filigree Mask (double gilded borders, pearl beading, 步步锦 joinery & celestial medallion)
      const foil = document.createElement("canvas");
      foil.width = bw;
      foil.height = bh;
      const fctx = foil.getContext("2d", { willReadFrequently: true });
      fctx.fillStyle = "#000000";
      fctx.fillRect(0, 0, bw, bh);
      // Outer & inner mitered 24K gold fillets
      fctx.strokeStyle = "#ffffff";
      fctx.lineWidth = 4.6;
      fctx.strokeRect(86, 80, bw - 172, bh - 160);
      fctx.lineWidth = 2.2;
      fctx.strokeStyle = "rgba(255,255,255,0.82)";
      fctx.strokeRect(108, 102, bw - 216, bh - 204);
      // Delicate imperial pearl-beading (联珠纹) dotted rule nested between outer and inner fillets!
      fctx.fillStyle = "rgba(255,255,255,0.72)";
      for (let bx = 112; bx <= bw - 112; bx += 16) {
        fctx.beginPath(); fctx.arc(bx, 91, 2.2, 0, Math.PI * 2); fctx.fill();
        fctx.beginPath(); fctx.arc(bx, bh - 91, 2.2, 0, Math.PI * 2); fctx.fill();
      }
      for (let by = 106; by <= bh - 106; by += 16) {
        fctx.beginPath(); fctx.arc(97, by, 2.2, 0, Math.PI * 2); fctx.fill();
        fctx.beginPath(); fctx.arc(bw - 97, by, 2.2, 0, Math.PI * 2); fctx.fill();
      }
      // Four intricate 步步锦 Chinese joinery corner brackets (scaled crisp to 1024x1350)
      const drawCornerFret = (cx, cy, sx, sy) => {
        fctx.save();
        fctx.translate(cx, cy);
        fctx.scale(sx, sy);
        fctx.strokeStyle = "#ffffff";
        fctx.lineWidth = 4.2;
        fctx.beginPath();
        fctx.moveTo(0, 108); fctx.lineTo(0, 0); fctx.lineTo(108, 0);
        fctx.moveTo(24, 84); fctx.lineTo(24, 24); fctx.lineTo(84, 24);
        fctx.moveTo(24, 52); fctx.lineTo(52, 52); fctx.lineTo(52, 24);
        fctx.moveTo(0, 52); fctx.lineTo(24, 52);
        fctx.moveTo(52, 0); fctx.lineTo(52, 24);
        fctx.moveTo(76, 0); fctx.lineTo(76, 14);
        fctx.moveTo(0, 76); fctx.lineTo(14, 76);
        fctx.stroke();
        // Tiny corner gold rosette diamond
        fctx.fillStyle = "#ffffff";
        fctx.beginPath();
        fctx.moveTo(38, 30); fctx.lineTo(46, 38); fctx.lineTo(38, 46); fctx.lineTo(30, 38);
        fctx.closePath(); fctx.fill();
        fctx.restore();
      };
      drawCornerFret(120, 114, 1, 1);
      drawCornerFret(bw - 120, 114, -1, 1);
      drawCornerFret(120, bh - 114, 1, -1);
      drawCornerFret(bw - 120, bh - 114, -1, -1);
      // Fine vernier registration ticks + cardinal diamonds along top & bottom centerlines
      fctx.strokeStyle = "rgba(255,255,255,0.84)";
      fctx.lineWidth = 2.6;
      for (let i = -6; i <= 6; i++) {
        const tx = bw * 0.5 + i * 28;
        const th = i === 0 ? 24 : (i % 2 === 0 ? 16 : 10);
        fctx.beginPath();
        fctx.moveTo(tx, 102); fctx.lineTo(tx, 102 + th);
        fctx.moveTo(tx, bh - 102); fctx.lineTo(tx, bh - 102 - th);
        fctx.stroke();
      }
      // Monumental celestial astrolabe medallion concentric rings centered beneath the cover title
      fctx.strokeStyle = "rgba(255,255,255,0.52)";
      fctx.lineWidth = 2.6;
      fctx.beginPath(); fctx.arc(bw * 0.5, bh * 0.5, 252, 0, Math.PI * 2); fctx.stroke();
      fctx.strokeStyle = "rgba(255,255,255,0.36)";
      fctx.lineWidth = 1.8;
      fctx.beginPath(); fctx.arc(bw * 0.5, bh * 0.5, 274, 0, Math.PI * 2); fctx.stroke();
      fctx.beginPath(); fctx.arc(bw * 0.5, bh * 0.5, 294, 0, Math.PI * 2); fctx.stroke();
      for (let a = 0; a < 24; a++) {
        const ang = (a * Math.PI) / 12;
        const r0 = a % 2 === 0 ? 246 : 254;
        const r1 = a % 6 === 0 ? 306 : 278;
        fctx.beginPath();
        fctx.moveTo(bw * 0.5 + Math.cos(ang) * r0, bh * 0.5 + Math.sin(ang) * r0);
        fctx.lineTo(bw * 0.5 + Math.cos(ang) * r1, bh * 0.5 + Math.sin(ang) * r1);
        fctx.stroke();
      }
      // Gilded landscape below the title, embossed with the existing foil mask.
      fctx.save();
      fctx.beginPath();
      fctx.rect(116, 972, 792, 240);
      fctx.clip();
      fctx.fillStyle = "#fff";
      fctx.beginPath();
      fctx.arc(674, 1036, 35, 0, Math.PI * 2);
      fctx.fill();
      const ridges = [
        [1080, 1012, 1054, 995, 1070, 1040, 1100, 1060, 1090, 1020, 1056],
        [1040, 1090, 1056, 1100, 1086, 1121, 1100, 1128, 1074, 1096, 1040],
        [1106, 1086, 1120, 1110, 1143, 1160, 1145, 1155, 1132, 1096, 1115]
      ];
      ridges.forEach((peaks, layer) => {
        for (let line = 0; line < 8; line++) {
          fctx.beginPath();
          fctx.strokeStyle = "rgba(255,255,255," + (0.94 - line * 0.11) + ")";
          fctx.lineWidth = line === 0 ? 4 : 1.6;
          for (let x = 0; x < 800; x += 3) {
            const i = Math.floor(x / 80);
            const y = peaks[i] + (peaks[i + 1] - peaks[i]) * (x % 80) / 80;
            const rough = 6 * Math.sin(x * .14 + layer) + 3 * Math.sin(x * .46);
            fctx.lineTo(116 + x, y + rough + line * (6 + 2 * Math.cos(x * .04)));
          }
          fctx.stroke();
        }
      });
      fctx.restore();
      // Tint a warm burnished-gold copy of the filigree mask in software memory to avoid a 280ms GPU->CPU Skia readback!
      const goldTint = document.createElement("canvas");
      goldTint.width = bw; goldTint.height = bh;
      const gt = goldTint.getContext("2d", { willReadFrequently: true });
      gt.fillStyle = "#cfa049";
      gt.fillRect(0, 0, bw, bh);
      gt.globalCompositeOperation = "multiply";
      gt.drawImage(foil, 0, 0);
      ink.save();
      ink.globalCompositeOperation = "lighter";
      ink.globalAlpha = 0.34;
      ink.drawImage(goldTint, 0, 0, cw, ch);
      ink.restore();
      // Lightly emboss the 24K gold filigree into the bump map while leaving surrounding calfskin pebble grain untouched!
      grain.save();
      grain.globalAlpha = 0.28;
      grain.globalCompositeOperation = "lighter";
      grain.drawImage(foil, 0, 0);
      grain.restore();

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
      var pLines = wrapLines(ctx, "人工智能专业大一主项目公开证据册：记录任务发起、独立审批、429 限流换路、冷却恢复算法与独立公开模块。", w - 760);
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
        ["EVIDENCE", "公开仓 · 429 路由回放 · 固定提交源码行号"]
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
      const tile = document.createElement("canvas");
      tile.width = 256;
      tile.height = 256;
      const tctx = tile.getContext("2d", { willReadFrequently: true });
      tctx.fillStyle = "#f4e7d2";
      tctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 360; i++) {
        const x = (i * 97) % 256, y = (i * 131) % 256;
        tctx.fillStyle = i % 2 ? "#fff8ea28" : "#8a70461e";
        tctx.fillRect(x, y, 1 + (i % 3), 1);
      }
      const pat = ctx.createPattern(tile, "repeat");
      ctx.fillStyle = pat || "#f4e7d2";
      ctx.fillRect(0, 0, w, h);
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
    if (portfolio) {
      // V4 Burnished Antique-Gold Gilded Fore-Edge Block (matches museum Paper Machines gold-leaf edges)
      bg.addColorStop(0, "#e6c67e");
      bg.addColorStop(0.28, "#d4ae5e");
      bg.addColorStop(0.72, "#be9444");
      bg.addColorStop(1, "#9b732e");
    } else {
      bg.addColorStop(0, "#efe7d6");
      bg.addColorStop(0.5, "#e6dcc8");
      bg.addColorStop(1, "#d8ccb5");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    if (portfolio) {
      let seed = 184;
      const sample = () => {
        seed = (1664525*seed+1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i=0;i<4200;i++) {
        const x = sample()*w, y = sample()*h;
        ctx.fillStyle = sample() > .45 ? "rgba(255, 245, 206, 0.22)" : "rgba(92, 62, 24, 0.14)";
        ctx.fillRect(x,y,1+sample()*34,.4+sample()*.6);
      }
      // Ultra-fine 96-sheet micro-striations + 5 authentic folded signature gathering seams (五帖锁线帖口)
      const fineSheets = 96;
      for (let s = 0; s < fineSheets; s++) {
        const y = (s / fineSheets) * h;
        const wave = Math.sin(s * 1.73) * 0.45;
        ctx.fillStyle = s % 4 === 0 ? "rgba(82, 54, 20, 0.22)" : "rgba(104, 72, 30, 0.11)";
        ctx.fillRect(0, y + wave, w, 0.85);
        ctx.fillStyle = "rgba(255, 246, 212, 0.26)";
        ctx.fillRect(0, y + wave - 0.85, w, 0.65);
      }
      for (let sig = 1; sig < 5; sig++) {
        const sy = (sig / 5) * h;
        ctx.fillStyle = "rgba(56, 34, 12, 0.34)";
        ctx.fillRect(0, sy, w, 2.2);
        ctx.fillStyle = "rgba(255, 240, 192, 0.32)";
        ctx.fillRect(0, sy + 2.2, w, 1.1);
      }
      for (let leaf = 0; leaf < PORTFOLIO_PAPER_LAYERS; leaf++) {
        const runout = .08 * Math.sin(leaf * 2.17);
        const seam = h * (1 - (leaf + .18 + runout) / PORTFOLIO_PAPER_LAYERS);
        ctx.fillStyle = "rgba(78, 50, 18, 0.15)";
        ctx.fillRect(0, seam, w, 0.85);
      }
    } else {
      for (let y=0;y<h;y+=4) {
        ctx.fillStyle = y%8 === 0 ? "rgba(116, 98, 72, 0.22)" : "rgba(255, 252, 244, 0.42)";
        ctx.fillRect(0,y,w,1.5);
      }
    }
    /* Luminous burnished gold top glint */
    ctx.fillStyle = portfolio ? "rgba(255, 236, 174, 0.48)" : "rgba(216, 174, 94, 0.28)";
    ctx.fillRect(0, 0, w, 14);
    return configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
  }

  /* V12 Museum Woven Silk Grosgrain Bookmark Textures (Imperial Oxblood Brocade + Antique-Gold Companion + Bump) */
  export function createSilkRibbonTextures(THREE, maxAniso) {
    const w = 256, h = 1024;
    const makeCanvas = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

    // 1. Imperial Deep-Oxblood Silk Grosgrain Main Ribbon (宫墙深绛朱 · 双道泥金织边 · 回纹暗纹 · 尾端织金「工」字印)
    const mainC = makeCanvas();
    const ctx = mainC.getContext("2d", { willReadFrequently: true });
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "#290407");
    grad.addColorStop(0.11, "#530b0f");
    grad.addColorStop(0.50, "#661015");
    grad.addColorStop(0.89, "#530b0f");
    grad.addColorStop(1, "#290407");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fine horizontal silk grosgrain weft ribs & rich woven shadow troughs
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? "rgba(255, 220, 188, 0.06)" : "rgba(18, 2, 4, 0.34)";
      ctx.fillRect(0, y, w, 1.5);
    }
    // Delicate herringbone warp micro-weave down center panel
    ctx.strokeStyle = "rgba(232, 178, 108, 0.055)";
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 14) {
      ctx.beginPath();
      ctx.moveTo(44, y); ctx.lineTo(w * 0.5, y + 7); ctx.lineTo(w - 44, y);
      ctx.stroke();
    }
    // Crisp double woven antique-gold selvedge stitch lines along both margins (双金丝锁边)
    for (const [gx, gw, col] of [
      [14, 5, "#e2ba68"], [25, 2.5, "rgba(240, 204, 126, 0.78)"],
      [w - 27.5, 2.5, "rgba(240, 204, 126, 0.78)"], [w - 19, 5, "#e2ba68"]
    ]) {
      ctx.fillStyle = col;
      ctx.fillRect(gx, 0, gw, h);
    }
    // Woven gold key-fret meander (织金回纹) + embroidered maker's seal 「工」 centered right on the visible desk tail (t=0.725..0.835) above swallowtail tip (t=0.85..1.0)
    const bandY = Math.round(h * 0.725);
    ctx.fillStyle = "#e6c276";
    ctx.fillRect(32, bandY, w - 64, 4);
    ctx.fillRect(32, bandY + 28, w - 64, 3);
    ctx.strokeStyle = "#deb564";
    ctx.lineWidth = 2.6;
    for (let kx = 38; kx < w - 52; kx += 22) {
      ctx.strokeRect(kx, bandY + 8, 16, 15);
      ctx.strokeRect(kx + 4, bandY + 12, 8, 7);
    }
    // Embroidered gilded artisan emblem 「工」 centered in the tail medallion
    ctx.save();
    ctx.strokeStyle = "#ecc980";
    ctx.lineWidth = 3.2;
    ctx.strokeRect(w * 0.5 - 32, bandY + 44, 64, 64);
    ctx.strokeStyle = "rgba(240, 206, 134, 0.60)";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(w * 0.5 - 26, bandY + 50, 52, 52);
    ctx.fillStyle = "#f4d692";
    ctx.font = "700 38px " + BOOK_SERIF;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("工", w * 0.5, bandY + 78);
    ctx.restore();

    // 2. Synchronized Woven Grosgrain Silk Bump Map
    const bumpC = makeCanvas();
    const bctx = bumpC.getContext("2d", { willReadFrequently: true });
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      bctx.fillStyle = y % 6 === 0 ? "#a8a8a8" : "#565656";
      bctx.fillRect(0, y, w, 1.5);
    }
    bctx.fillStyle = "#cecece";
    for (const gx of [14, 25, w - 28, w - 19]) bctx.fillRect(gx, 0, 4, h);

    // 3. Slender Companion Antique-Gold Silk Ribbon (沉香泥金绛边副签 — rich contrast against both ivory paper and walnut desk)
    const goldC = makeCanvas();
    const gctx = goldC.getContext("2d", { willReadFrequently: true });
    const gGrad = gctx.createLinearGradient(0, 0, w, 0);
    gGrad.addColorStop(0, "#3b260f");
    gGrad.addColorStop(0.14, "#966d2a");
    gGrad.addColorStop(0.50, "#b88d3c");
    gGrad.addColorStop(0.86, "#966d2a");
    gGrad.addColorStop(1, "#3b260f");
    gctx.fillStyle = gGrad;
    gctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      gctx.fillStyle = y % 6 === 0 ? "rgba(255, 240, 200, 0.12)" : "rgba(42, 24, 8, 0.30)";
      gctx.fillRect(0, y, w, 1.5);
    }
    gctx.fillStyle = "#5a0e11";
    gctx.fillRect(16, 0, 14, h);
    gctx.fillRect(w - 30, 0, 14, h);
    gctx.fillStyle = "#f0d48e";
    gctx.fillRect(34, 0, 5, h);
    gctx.fillRect(w - 39, 0, 5, h);

    return {
      mainMap: configureTex(THREE, new THREE.CanvasTexture(mainC), maxAniso, true),
      companionMap: configureTex(THREE, new THREE.CanvasTexture(goldC), maxAniso, true),
      bumpMap: configureTex(THREE, new THREE.CanvasTexture(bumpC), maxAniso, false)
    };
  }

  /* V12 Braided Crimson-Ivory-Gold Chevron Silk Headband & Tailband Texture (织锦堵头布)
   * Note: Three.js CylinderGeometry maps UV.x around circumference and UV.y along cylinder axis (left-right across spine after rotateZ(PI/2)).
   * Therefore braided alternating stripes MUST march along Y so crisp crimson-ivory-gold cords span across the spine width! */
  export function createHeadbandTexture(THREE, maxAniso) {
    const w = 128, h = 256;
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#d9c6a2";
    ctx.fillRect(0, 0, w, h);
    // Crisp alternating woven silk chevron bands marching along cylinder length (Y): Deep Crimson -> Warm Ivory -> Antique Gold -> Warm Ivory
    const band = 16;
    const palette = ["#781210", "#dfd0b2", "#b88936", "#dfd0b2"];
    for (let y = -w; y < h + w; y += band) {
      const idx = Math.floor((y + w) / band);
      ctx.fillStyle = palette[((idx % 4) + 4) % 4];
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w * 0.5, y + 8);
      ctx.lineTo(w, y);
      ctx.lineTo(w, y + band);
      ctx.lineTo(w * 0.5, y + band + 8);
      ctx.lineTo(0, y + band);
      ctx.closePath();
      ctx.fill();
      // Fine dark silk cord twist seam between adjacent woven bands
      ctx.strokeStyle = "rgba(22, 8, 5, 0.42)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w * 0.5, y + 8);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Fine lengthwise silk warp ribbing wrapping around the cylinder circumference (X)
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? "rgba(255, 246, 224, 0.14)" : "rgba(20, 8, 4, 0.24)";
      ctx.fillRect(x, 0, 1.8, h);
    }
    // Subtle dark spine-cavity vignette near the underside seam around circumference
    const shade = ctx.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(0, "rgba(16, 7, 4, 0.44)");
    shade.addColorStop(0.28, "rgba(16, 7, 4, 0.04)");
    shade.addColorStop(0.55, "rgba(255, 248, 228, 0.06)");
    shade.addColorStop(0.82, "rgba(16, 7, 4, 0.12)");
    shade.addColorStop(1, "rgba(16, 7, 4, 0.48)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
    const tex = configureTex(THREE, new THREE.CanvasTexture(c), maxAniso, true);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2.2);
    return tex;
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
${lobe(contactSpread ? 6 : 5, "shadowTight", "tightReach")}
${lobe(contactSpread ? 5 : 4, "shadowWide", "wideReach")}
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
        ${disk("contact", 6)}
        ${disk("falloff", 8)}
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
      fillTextInt(ctx, "JJH Builds  ·  A: 429 → B: 200  ·  限流换路回放", 68, h - 62);
    } else if (ch.index === 2) {
      /* Crisp fallback if poster image is still decoding */
      ctx.fillStyle = "#f2cf88";
      ctx.font = "700 56px " + MONO_FONT;
      fillTextInt(ctx, "02 / 429 ROUTE REPLAY", 92, 220);
      ctx.fillStyle = "#e8e0d0";
      ctx.font = "500 58px " + SANS_FONT;
      fillTextInt(ctx, "通道 A 返回 429 → 切至通道 B 返回 200", 92, 420);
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
      fillTextInt(ctx, "04 / platform-module-examples (MIT)", 88, 144);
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
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.clearRect(0, 0, 512, 512);
    // Soft 2D elliptical feathered gutter-crevice contact AO (zero hard rectangular edges on pages!)
    ctx.save();
    ctx.translate(256, 256);
    ctx.scale(1.0, 1.38);
    var rg = ctx.createRadialGradient(0, 0, 12, 0, 0, 232);
    rg.addColorStop(0, "rgba(10, 7, 5, 0.34)");
    rg.addColorStop(0.35, "rgba(10, 7, 5, 0.16)");
    rg.addColorStop(0.72, "rgba(10, 7, 5, 0.04)");
    rg.addColorStop(1, "rgba(10, 7, 5, 0)");
    ctx.fillStyle = rg;
    ctx.fillRect(-256, -256, 512, 512);
    ctx.restore();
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
      color:0x14100d, metalness:.82, roughness:.30, envMapIntensity:1.25, emissive:0x1a0f06,
      bumpMap:brushedTex, bumpScale:.0014
    }));
    const lampHoverUniform = { value: 0 };
    const copperBase = new T.MeshStandardMaterial({
      color:0xb88130, metalness:.92, roughness:.22, envMapIntensity:1.95, emissive:0x3a2008,
      bumpMap:brushedTex, bumpScale:.0011
    });
    // V4: Spun-lathe anisotropic brushed burnished-gold brass highlight + molten specular ribbon on conical shade
    copperBase.onBeforeCompile = shader => {
      shader.uniforms.lampHover = lampHoverUniform;
      shader.vertexShader = "varying vec3 brassLocalPos;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", "#include <begin_vertex>\nbrassLocalPos = position;"
      );
      shader.fragmentShader = "varying vec3 brassLocalPos;\nuniform float lampHover;\n" + shader.fragmentShader.replace(
        "#include <output_fragment>",
        "vec3 bV = normalize(vViewPosition);\n" +
        "vec3 bN = normalize(normal);\n" +
        "float bAniso = pow(clamp(1.0 - abs(dot(bV, bN)), 0.0, 1.0), 1.9);\n" +
        "float bLathe = 0.80 + 0.20 * sin(brassLocalPos.y * 220.0);\n" +
        "float bCrest = pow(clamp(dot(bN, normalize(vec3(0.55, 0.58, 0.60))), 0.0, 1.0), 5.0);\n" +
        "float bBand = pow(clamp(dot(bN, normalize(vec3(-0.35, 0.72, 0.60))), 0.0, 1.0), 3.2);\n" +
        "outgoingLight = outgoingLight * 0.88 + vec3(0.46, 0.29, 0.09) * bAniso * bLathe * (0.42 + 0.85 * lampHover) + vec3(0.92, 0.68, 0.28) * (bCrest * 0.52 + bBand * 0.24);\n" +
        "#include <output_fragment>"
      );
    };
    copperBase.customProgramCacheKey = () => "lamp-aniso-brass";
    const copper = useExteriorShadow(T, copperBase);
    const lensCanvas = document.createElement("canvas");
    const lensSize = lensCanvas.width = lensCanvas.height = 128;
    const lensCtx = lensCanvas.getContext("2d", { willReadFrequently: true });
    const lGrad = lensCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
    lGrad.addColorStop(0, "#fffdf5");
    lGrad.addColorStop(0.42, "#ffe5ad");
    lGrad.addColorStop(0.78, "#f0b45c");
    lGrad.addColorStop(1, "#a66424");
    lensCtx.fillStyle = lGrad;
    lensCtx.fillRect(0, 0, lensSize, lensSize);
    const lensVignette = configureTex(T, new T.CanvasTexture(lensCanvas), 1, true);
    const reflector = useExteriorShadow(T, new T.MeshStandardMaterial({
      map:lensVignette, color:0xf6c57a, metalness:.74, roughness:.22, envMapIntensity:1.32,
      emissive:0xf4a644, emissiveIntensity:.52, side:T.BackSide
    }));
    const lens = new T.MeshBasicMaterial({map:lensVignette,color:0xffe4ad,toneMapped:false});
    const forward = new T.Vector3(0,-1,0);
    const direction = light.target.position.clone().sub(light.position).normalize();
    const head = new T.Group();
    head.name = "archive-lamp-head";
    head.position.copy(light.position);
    head.quaternion.setFromUnitVectors(forward,direction);
    fixture.add(head);

    // V4: Sculptural 64-segment lathe-turned spun brushed-brass conical gooseneck bell shade (matches Film Reference)
    const bellPts = [
      [0.445, -0.024], [0.468, -0.018], [0.472, -0.002], [0.462, 0.020],
      [0.432, 0.075], [0.378, 0.155], [0.312, 0.245], [0.248, 0.340],
      [0.208, 0.425], [0.194, 0.472], [0.186, 0.478]
    ].map(([r, y]) => new T.Vector2(r, y));
    const shade = new T.Mesh(new T.LatheGeometry(bellPts, 64), copper);
    shade.receiveShadow = true;
    head.add(shade);

    // Warm golden glowing reflective interior cone
    const innerPts = [
      [0.442, -0.020], [0.415, 0.068], [0.358, 0.155],
      [0.292, 0.248], [0.228, 0.342], [0.184, 0.440], [0.001, 0.458]
    ].map(([r, y]) => new T.Vector2(r, y));
    const reflectorPanel = new T.Mesh(new T.LatheGeometry(innerPts, 48), reflector);
    head.add(reflectorPanel);

    // Signature recessed dark anodized thermal-ventilation collar ring between cone & socket housing
    const ventRing = new T.Mesh(new T.CylinderGeometry(0.182, 0.185, 0.056, 48), darkMetal);
    ventRing.position.y = 0.502;
    ventRing.receiveShadow = true;
    head.add(ventRing);

    // Spun-brass rounded rear socket cap cylinder
    const capPts = [
      [0.190, 0.526], [0.204, 0.538], [0.204, 0.692],
      [0.192, 0.728], [0.158, 0.758], [0.095, 0.776], [0.001, 0.782]
    ].map(([r, y]) => new T.Vector2(r, y));
    const rearCap = new T.Mesh(new T.LatheGeometry(capPts, 48), copper);
    rearCap.receiveShadow = true;
    head.add(rearCap);

    // Frosted glowing incandescent globe deep inside the brass bell + soft warm mouth halation halo
    const bulbMesh = new T.Mesh(new T.SphereGeometry(0.115, 24, 18), lens);
    bulbMesh.position.y = 0.24;
    head.add(bulbMesh);

    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = haloCanvas.height = 128;
    const hctx = haloCanvas.getContext("2d", { willReadFrequently: true });
    const hGrad = hctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    hGrad.addColorStop(0, "rgba(255, 238, 196, 0.92)");
    hGrad.addColorStop(0.32, "rgba(255, 206, 128, 0.48)");
    hGrad.addColorStop(0.68, "rgba(232, 152, 68, 0.14)");
    hGrad.addColorStop(1, "rgba(232, 152, 68, 0)");
    hctx.fillStyle = hGrad;
    hctx.fillRect(0, 0, 128, 128);
    const haloTex = configureTex(T, new T.CanvasTexture(haloCanvas), 1, true);
    const mouthHaloMat = new T.MeshBasicMaterial({
      map: haloTex, transparent: true, opacity: 0.42, depthWrite: false,
      blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false
    });
    const mouthHalo = new T.Mesh(new T.PlaneGeometry(1.12, 1.12), mouthHaloMat);
    mouthHalo.rotation.x = Math.PI / 2;
    mouthHalo.position.y = 0.01;
    mouthHalo.renderOrder = 3;
    head.add(mouthHalo);

    const neckCollar = new T.Mesh(new T.CylinderGeometry(.044, .054, .095, 32), darkMetal);
    neckCollar.position.set(0, .615, -.195);
    neckCollar.rotation.x = Math.PI * 0.45;
    neckCollar.receiveShadow = true;
    head.add(neckCollar);

    const mount = new T.Vector3(-4.59, deskY, -2.17);
    const standMetal = useExteriorShadow(T, new T.MeshStandardMaterial({
      color:0x2e2318,metalness:.76,roughness:.30,envMapIntensity:1.18,
      emissive:0x3d2510,emissiveIntensity:.10, bumpMap:brushedTex, bumpScale:.0014
    }));
    // Turned circular weighted brass plinth base anchored strictly at locked mount (-4.59, deskY, -2.17)
    const basePts = [
      [0.44, 0.0], [0.46, 0.018], [0.44, 0.056], [0.36, 0.105], [0.22, 0.138], [0.09, 0.152], [0.001, 0.155]
    ].map(([r, y]) => new T.Vector2(r, y));
    const foot = new T.Mesh(new T.LatheGeometry(basePts, 56), copper);
    foot.name = "archive-lamp-foot";
    foot.receiveShadow = true;
    foot.position.copy(mount);
    fixture.add(foot);
    const shoe = new T.Mesh(new T.CylinderGeometry(.11, .13, .08, 32), standMetal);
    shoe.receiveShadow = true;
    shoe.position.copy(mount);
    shoe.position.y += .165;
    fixture.add(shoe);
    const stemCollar = new T.Mesh(new T.CylinderGeometry(.044, .056, .042, 32), copper);
    stemCollar.position.set(mount.x, mount.y + .21, mount.z);
    stemCollar.receiveShadow = true;
    fixture.add(stemCollar);
    const switchPlate = new T.Mesh(createRoundedRectGeo(T, .082, .056, .010, .014, .003), copper);
    switchPlate.position.set(mount.x + .21, mount.y + .092, mount.z + .14);
    switchPlate.receiveShadow = true;
    fixture.add(switchPlate);
    const switchToggle = new T.Mesh(createRoundedRectGeo(T, .036, .024, .016, .006, .003), darkMetal);
    switchToggle.position.set(mount.x + .21, mount.y + .104, mount.z + .14);
    switchToggle.rotation.z = .18;
    switchToggle.receiveShadow = true;
    fixture.add(switchToggle);

    const contact = new T.Mesh(new T.PlaneGeometry(1.18, 1.18),new T.MeshBasicMaterial({
      map:createGroundAOTexture(T,128),transparent:true,opacity:.78,depthWrite:false
    }));
    contact.rotation.x = -Math.PI / 2;
    contact.position.copy(mount);
    contact.position.y += .001;
    fixture.add(contact);

    const joint = new T.Vector3();
    const elbow = new T.Vector3(mount.x + .32, 1.48, mount.z + .28);
    const bracket = mount.clone().add(new T.Vector3(0,.19,0));
    const linkDirection = new T.Vector3();
    const addLink = (radius, mat) => {
      const bar = new T.Mesh(new T.CylinderGeometry(radius, radius * 1.12, 1, 28), mat);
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
    const stem = addLink(.030, copper);
    const yoke = addLink(.026, copper);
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
    const pin = new T.Mesh(roundedJoint(.056,.056,.082,.009,48),darkMetal);
    pin.receiveShadow = true;
    pivot.add(pin);
    for (const side of [-1,1]) {
      const cap = new T.Mesh(roundedJoint(.050,.056,.014,.0034,48),copper);
      cap.receiveShadow = true;
      cap.position.y = .044 * side;
      cap.rotation.x = side === 1 ? 0 : Math.PI;
      pivot.add(cap);
    }
    const knobStem = new T.Mesh(new T.CylinderGeometry(.015, .015, .024, 20), copper);
    knobStem.position.y = .058;
    knobStem.receiveShadow = true;
    pivot.add(knobStem);
    const knobHead = new T.Mesh(roundedJoint(.030,.032,.016,.0032,28),copper);
    knobHead.position.y = .074;
    knobHead.receiveShadow = true;
    pivot.add(knobHead);
    fixture.add(pivot);

    // Lens, beam and motes share the moving optical axis of the same head.
    const optics = new T.Group();
    head.add(optics);
    const mouth = .38;
    const spread = .46;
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

    const count = 360;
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
      uniforms:moteUniforms, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
      vertexShader:`
        uniform float time, beamLength, mouth, spread, ratio;
        uniform vec3 vortex;
        varying float fade, flake, glint;
        void main() {
          flake = fract(position.z * .713);
          float along = fract(position.x + time*(.018 + flake*.011));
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
          // V16 Haute-Horlogerie 24K Gold-Leaf Specular Twinkle (~16% of tumbling motes briefly catch jewel-like light)
          float sparkleGate = smoothstep(.78, .96, flake);
          glint = sparkleGate * pow(.5 + .5 * sin(time * (2.5 + flake * 3.6) + phase * 3.7), 6.0);
          gl_PointSize = clamp((7.0 + 18.0*flake*flake + 8.5*glint)/max(.2,-eye.z),1.3,5.8)*ratio;
          fade = smoothstep(.025,.14,along) * (1.-smoothstep(.80,1.,along)) *
            smoothstep(.26,.52,height) * (1.-.32*radial) * (.62 + .38*sin(time*.8+phase)*sin(time*.8+phase));
        }`,
      fragmentShader:`
        uniform float power;
        uniform vec3 tone;
        varying float fade, flake, glint;
        void main() {
          vec2 p = gl_PointCoord - .5;
          float edge = 1. - smoothstep(.09,.5,length(vec2(p.x,p.y*(1.15+flake*.9))));
          // Subtle 4-point optical star cross exclusively on specular gold-leaf twinkle peaks
          float star = exp(-abs(p.x) * 18.0) * exp(-abs(p.y) * 5.2) + exp(-abs(p.y) * 18.0) * exp(-abs(p.x) * 5.2);
          float shape = max(edge, star * glint * 0.82);
          vec3 ink = mix(tone,vec3(.88,.58,.22),smoothstep(.22,.65,flake)*.76);
          ink = mix(ink,vec3(1.0,.91,.66),glint * 0.85);
          gl_FragColor = vec4(ink, shape*fade*(power + glint * 0.24));
          #include <encodings_fragment>
        }`
    }));
    motes.renderOrder = 3;
    motes.frustumCulled = false;
    optics.add(motes);

    const moodLensColor = new T.Color(0xffe4ad);
    const moodBeamColor = new T.Color(0xf6c989);
    const moodMoteColor = new T.Color(0xffedc9);
    const hitTargets = [shade, rearCap, ventRing, reflectorPanel, neckCollar, stemCollar, foot, shoe, switchPlate, switchToggle, stem, yoke, pin];
    let targetSwitchAngle = .18;
    let currentSwitchAngle = .18;
    let targetHover = 0;

    return {
      update(time,power,palette,_blend,boost,presence) {
        head.position.copy(light.position);
        direction.copy(light.target.position).sub(head.position).normalize();
        head.quaternion.setFromUnitVectors(forward,direction);
        joint.set(0,.615,-.14).applyQuaternion(head.quaternion).add(head.position);
        placeLink(yoke,elbow,joint);
        currentSwitchAngle += (targetSwitchAngle - currentSwitchAngle) * .22;
        switchToggle.rotation.z = currentSwitchAngle;
        lampHoverUniform.value += (targetHover - lampHoverUniform.value) * .16;

        const lit = T.MathUtils.smoothstep(power,.08,3.25);
        const intensity = lit * presence;
        fixture.visible = lit > .006;
        optics.visible = intensity > .006;
        if (!fixture.visible) return;
        lens.color.copy(moodLensColor).lerp(light.color,.28).multiplyScalar(.58 + .52*lit + lampHoverUniform.value*.10);
        mouthHaloMat.color.copy(moodBeamColor).lerp(light.color,.35);
        mouthHaloMat.opacity = intensity * (.36 + lampHoverUniform.value * .16 + boost * .12);
        darkMetal.emissiveIntensity = lit*(.14 + lampHoverUniform.value*.08);
        copper.emissiveIntensity = lit*(.22 + lampHoverUniform.value*.16);
        reflector.emissiveIntensity = lit*(.58 + lampHoverUniform.value*.18);

        const length = Math.min(5.1,(head.position.y-.20) / Math.max(.13,-direction.y));
        beam.position.y = -length*.5;
        beam.scale.y = length;
        beamUniforms.beamLength.value = length;
        beamUniforms.time.value = time;
        beamUniforms.power.value = intensity * (.074 + palette.haze * .06 + boost * .05);
        beamUniforms.tone.value.copy(moodBeamColor).lerp(light.color,.32);
        moteUniforms.time.value = time;
        moteUniforms.beamLength.value = length;
        moteUniforms.power.value = intensity * Math.min(0.32, 0.19 + boost * 0.07);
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

  /* V14 Museum Collector's Desk Vignette Props (100% peripheral, zero book/lamp collision):
   * 1) Hand-Turned Ebony & 24K-Gold Nib Fountain Pen resting on a Beveled Brass Pen Rest (乌木金笔 · 黄铜笔枕)
   * 2) Turned Rosewood & Brass-Rimmed Cinnabar Inkpad Box with Resting Lid (紫檀铜边朱砂印泥盒) */
  export function buildAtelierDeskProps(T, deskY, goldFoilMat, walnutBump) {
    const group = new T.Group();
    group.name = "atelier-desk-props";

    const ebonyMat = useExteriorShadow(T, new T.MeshStandardMaterial({
      color: 0x0d0907, roughness: 0.22, metalness: 0.14, envMapIntensity: 0.95,
      bumpMap: walnutBump || null, bumpScale: walnutBump ? 0.0005 : 0
    }));
    const rosewoodMat = useExteriorShadow(T, new T.MeshStandardMaterial({
      color: 0x160806, roughness: 0.30, metalness: 0.10, envMapIntensity: 0.65,
      bumpMap: walnutBump || null, bumpScale: walnutBump ? 0.0011 : 0
    }));
    const cinnabarPasteMat = useExteriorShadow(T, new T.MeshStandardMaterial({
      color: 0x6e0e0a, roughness: 0.84, metalness: 0.02, envMapIntensity: 0.22,
      emissive: 0x1c0302, emissiveIntensity: 0.18
    }));

    // 1. Hand-Turned Ebony & 24K-Gold Nib Fountain Pen on Sculpted Brass Pen Rest (100% framed along lower-left walnut periphery!)
    const penUnit = new T.Group();
    penUnit.position.set(-3.46, deskY + 0.002, 0.78);
    penUnit.rotation.y = 1.44;

    // Beveled antique-brass pillow pen rest (黄铜笔枕)
    const restMesh = new T.Mesh(createRoundedRectGeo(T, 0.34, 0.095, 0.056, 0.022, 0.010), goldFoilMat);
    restMesh.position.set(0.06, 0.028, 0);
    restMesh.castShadow = restMesh.receiveShadow = true;
    penUnit.add(restMesh);
    const restGroove = new T.Mesh(new T.CylinderGeometry(0.044, 0.044, 0.11, 20), ebonyMat);
    restGroove.rotation.x = Math.PI / 2;
    restGroove.position.set(0.06, 0.068, 0);
    penUnit.add(restGroove);

    // Fountain pen assembly tilted organically atop the brass rest
    const pen = new T.Group();
    pen.position.set(0.02, 0.088, 0);
    pen.rotation.z = -0.058;
    const barrelPts = [
      [0.001, -0.78], [0.024, -0.75], [0.046, -0.58], [0.056, -0.22],
      [0.058, 0.12], [0.054, 0.26], [0.042, 0.36], [0.034, 0.50], [0.001, 0.51]
    ].map(([r, y]) => new T.Vector2(r, y));
    const barrelGeo = new T.LatheGeometry(barrelPts, 32);
    barrelGeo.rotateZ(-Math.PI / 2);
    const barrel = new T.Mesh(barrelGeo, ebonyMat);
    barrel.castShadow = barrel.receiveShadow = true;
    pen.add(barrel);
    // Triple 24K gold-plated center cap ring + tail finial ring + sculpted pocket clip
    for (const [rx, rad, len] of [[-0.755, 0.027, 0.026], [0.06, 0.061, 0.044], [0.115, 0.060, 0.014], [0.355, 0.044, 0.020]]) {
      const ring = new T.Mesh(new T.CylinderGeometry(rad, rad, len, 28), goldFoilMat);
      ring.rotation.z = Math.PI / 2;
      ring.position.x = rx;
      ring.castShadow = ring.receiveShadow = true;
      pen.add(ring);
    }
    // Pocket clip running neatly along top of barrel
    const clipBar = new T.Mesh(new T.BoxGeometry(0.42, 0.012, 0.020), goldFoilMat);
    clipBar.position.set(-0.22, 0.066, 0);
    clipBar.castShadow = true;
    const clipBall = new T.Mesh(new T.SphereGeometry(0.015, 12, 10), goldFoilMat);
    clipBall.position.set(-0.42, 0.062, 0);
    pen.add(clipBar, clipBall);
    // Faceted 24K Gold Fountain Nib extending cleanly from the grip section
    const nibShape = new T.Shape();
    nibShape.moveTo(0, -0.028);
    nibShape.lineTo(0.11, -0.032);
    nibShape.lineTo(0.24, -0.004);
    nibShape.lineTo(0.24, 0.004);
    nibShape.lineTo(0.11, 0.032);
    nibShape.lineTo(0, 0.028);
    nibShape.closePath();
    const nibGeo = new T.ExtrudeGeometry(nibShape, { depth: 0.007, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
    nibGeo.rotateX(-Math.PI / 2);
    const nib = new T.Mesh(nibGeo, goldFoilMat);
    nib.position.set(0.48, 0.002, 0);
    nib.castShadow = nib.receiveShadow = true;
    pen.add(nib);
    penUnit.add(pen);
    group.add(penUnit);

    // 2. Turned Dark Rosewood & Brass-Bezel Cinnabar Seal Inkpad Dish (紫檀铜边朱砂印泥盒 — clean non-intersecting resting lid!)
    const inkBox = new T.Group();
    inkBox.position.set(-3.84, deskY + 0.002, -0.68);
    const dishPts = [
      [0.001, 0.0], [0.25, 0.0], [0.29, 0.026], [0.305, 0.082], [0.292, 0.132], [0.260, 0.142], [0.232, 0.114], [0.001, 0.108]
    ].map(([r, y]) => new T.Vector2(r, y));
    const dish = new T.Mesh(new T.LatheGeometry(dishPts, 48), rosewoodMat);
    dish.castShadow = dish.receiveShadow = true;
    // Brushed brass lip rim crowning the rosewood seal inkbox
    const dishRim = new T.Mesh(new T.TorusGeometry(0.276, 0.010, 12, 48), goldFoilMat);
    dishRim.rotation.x = Math.PI / 2;
    dishRim.position.y = 0.136;
    // Rich velvety mounded deep vermilion cinnabar silk-paste cushion inside
    const paste = new T.Mesh(new T.SphereGeometry(0.236, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), cinnabarPasteMat);
    paste.scale.set(1, 0.24, 1);
    paste.position.y = 0.084;
    paste.receiveShadow = true;
    inkBox.add(dish, dishRim, paste);

    // Resting companion turned rosewood lid placed cleanly flat on the walnut desk beside the open inkbox (zero intersection!)
    const lid = new T.Group();
    lid.position.set(0.18, 0.002, -0.64);
    const lidPts = [
      [0.285, 0.0], [0.292, 0.028], [0.255, 0.064], [0.14, 0.084], [0.001, 0.088]
    ].map(([r, y]) => new T.Vector2(r, y));
    const lidBody = new T.Mesh(new T.LatheGeometry(lidPts, 40), rosewoodMat);
    lidBody.castShadow = lidBody.receiveShadow = true;
    const lidRim = new T.Mesh(new T.TorusGeometry(0.288, 0.0085, 10, 40), goldFoilMat);
    lidRim.rotation.x = Math.PI / 2;
    lidRim.position.y = 0.011;
    const lidKnob = new T.Mesh(new T.CylinderGeometry(0.028, 0.042, 0.032, 24), goldFoilMat);
    lidKnob.position.y = 0.100;
    lid.add(lidBody, lidRim, lidKnob);
    inkBox.add(lid);
    group.add(inkBox);

    return group;
  }
