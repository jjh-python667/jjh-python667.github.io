import {
  ARCHIVE_REGISTER_DEPTH,
  FOLDED_ANGLE,
  FRAME_HEIGHT,
  FRAME_WIDTH,
  PAGE_HEIGHT,
  PAGE_WIDTH,
  WINDOW_BASE_Z,
  WINDOW_CENTER,
  WINDOW_PREVIEW_DEPTH,
  WINDOW_TILT,
  WINDOW_WIDTH,
  createRoundedRectGeo
} from "./book-physics.js";
import {
  BOOK_SERIF,
  PORTFOLIO_IMAGES,
  configureTex,
  createPaperToothTexture,
  paintPortfolioRight,
  useDensePenumbra,
  useExteriorShadow
} from "./book-shaders.js";

  export function createBindingPrintTexture(THREE, maxAniso, canvas = document.createElement("canvas")) {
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

  export function createPageLattice(THREE) {
    const pad = .16;
    const width = FRAME_WIDTH + 2 * pad;
    const height = FRAME_HEIGHT + 2 * pad;
    const textures = [];
    const pendingMasks = new Map();
    const fromWorld = { value:new THREE.Matrix4() };
    const power = { value:0 };
    const lightDrift = { value:0 };

    function makeMask(ray, outline, cuts) {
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

    function prepareMasks() {
      if (!pendingMasks.size) return;
      const {outline, cuts} = windowStock();
      for (const [mask, ray] of pendingMasks) mask.value = makeMask(ray, outline, cuts);
      pendingMasks.clear();
    }

    function shade(material, side) {
      const prior = material.onBeforeCompile;
      const priorKey = material.customProgramCacheKey.bind(material);
      const bounce = side === "left";
      // The facing leaf catches a low reflected path. The window leaf catches direct
      // transmission close to the normal of the locked stock.
      const ray = { value:bounce ? new THREE.Vector3(.95, 1, .57) : new THREE.Vector3(.35, 1, .90) };
      const mask = { value:null };
      pendingMasks.set(mask, ray.value);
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

    return {textures, shade, prepareMasks, pose(frame, amount, drift) {
      power.value = amount;
      lightDrift.value = drift;
      if (amount > .001) {
        frame.updateWorldMatrix(true, false);
        fromWorld.value.copy(frame.matrixWorld).invert();
      }
    }};
  }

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

  export function windowStock(counterLayer = false) {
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
    let rightPaper;
    let loadThree;
    self.onmessage = async ({data}) => {
      const chapter = data?.rightChapter;
      try {
        if (chapter) {
          const images = {};
          try {
            await Promise.all(PORTFOLIO_IMAGES[chapter].map(async ([, name]) => {
              try {
                const response = await fetch(new URL("../img/" + name, import.meta.url));
                if (response.ok) images[name] = await createImageBitmap(await response.blob());
              } catch { /* A missing photograph leaves the archival paper visible. */ }
            }));
            const canvas = new OffscreenCanvas(2048, 2652);
            if (!rightPaper) {
              rightPaper = new OffscreenCanvas(canvas.width, canvas.height);
              paintPortfolioRight(rightPaper.getContext("2d"), {index: 1}, {});
            }
            paintPortfolioRight(canvas.getContext("2d"), {index: chapter}, images, rightPaper);
            const bitmap = canvas.transferToImageBitmap();
            self.postMessage({rightChapter: chapter, bitmap}, [bitmap]);
          } finally {
            for (const image of Object.values(images)) image.close();
          }
          return;
        }
        loadThree ??= import(new URL("../vendor/three-0.149.0.min.js", import.meta.url));
        await loadThree;
        const THREE = self.THREE;
        if (data?.bindingPrint) {
          const canvas = new OffscreenCanvas(2048, 2652);
          createBindingPrintTexture(THREE, 1, canvas);
          const bitmap = canvas.transferToImageBitmap();
          self.postMessage({bindingPrint: true, bitmap}, [bitmap]);
          return;
        }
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
        self.postMessage({rightChapter: chapter, error: error.message});
      }
    };
  }

  export function buildPapercraftSculpture(THREE, artMat, portfolio, tooth) {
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
    const rightPlates = new Map();
    let bindingBitmap = null;
    let bindingTaken = false;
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
          "float sssRim = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normalize(normal))), 0.0, 1.0), 2.5) * smoothstep(-.2, .85, raking);\n" +
          "outgoingLight = outgoingLight * coreShade * wallContrast + vec3(.046, .030, .014) * litLip * max(0., raking) + vec3(.14, .072, .022) * sssRim;\n#include <output_fragment>"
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
      if (!portfolio || stockWorkerStarted || typeof OffscreenCanvas === "undefined" || typeof Worker === "undefined") return;
      stockWorkerStarted = true;
      try {
        stockWorker = new Worker(import.meta.url, { type: "module" });
        stockWorker.onmessage = ({data}) => {
          if (data.bindingPrint) {
            if (bindingTaken) data.bitmap.close();
            else bindingBitmap = data.bitmap;
            return;
          }
          if (data.rightChapter) {
            if (rightPlates.has(data.rightChapter)) rightPlates.set(data.rightChapter, data.bitmap || false);
            else data.bitmap?.close();
            return;
          }
          if (data.error) return;
          if (frameGeometries[Number(data.counter)]) data.bitmap.close();
          else cutStock.set(data.counter, data);
        };
        stockWorker.onerror = event => {
          event.preventDefault();
          stockWorker?.terminate();
          stockWorker = null;
          for (const [chapter, bitmap] of rightPlates) {
            if (bitmap === null) rightPlates.set(chapter, false);
          }
        };
        if (!bindingTaken) stockWorker.postMessage({bindingPrint: true});
        if (!frameGeometries.every(Boolean)) stockWorker.postMessage(null);
      } catch {
        stockWorker?.terminate();
        stockWorker = null;
      }
    }
    function requestRightPage(chapter) {
      startStockWorker();
      if (!stockWorker) return false;
      try {
        rightPlates.set(chapter, null);
        stockWorker.postMessage({rightChapter: chapter});
        return true;
      } catch {
        rightPlates.delete(chapter);
        return false;
      }
    }
    function takeRightPage(chapter) {
      const bitmap = rightPlates.get(chapter);
      if (bitmap !== null) rightPlates.delete(chapter);
      return bitmap;
    }
    function takeBindingPrint() {
      bindingTaken = true;
      const bitmap = bindingBitmap;
      bindingBitmap = null;
      return bitmap;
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
      }
      return true;
    }
    function pauseStockWorker() {
      stockWorker?.terminate();
      stockWorker = null;
      stockWorkerStarted = false;
      for (const data of cutStock.values()) data.bitmap.close();
      cutStock.clear();
      for (const [chapter, bitmap] of rightPlates) {
        if (bitmap) bitmap.close();
        rightPlates.set(chapter, false);
      }
      bindingBitmap?.close();
      bindingBitmap = null;
    }
    function disposeStockWorker() {
      pauseStockWorker();
      rightPlates.clear();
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
      layerCount:portfolio ? layers.length : layers.length+1,setFold,startStockWorker,fitStock,disposeStockWorker,
      requestRightPage,takeRightPage,takeBindingPrint,pauseStockWorker};
  }

  export function buildCraftsmanParticles(THREE, gsap) {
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
        end.push((x-540)*pixel, WINDOW_CENTER+(252-y)*pixel, .052+random()*.010);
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
          float fadeOut = 1. - smoothstep(.82, 1.05, gather) * .68;
          float alpha=(1.-smoothstep(.16,.51,length(gl_PointCoord-.5)))*smoothstep(0.,.16,gather)*.72*fadeOut;
          gl_FragColor=vec4(ink,alpha);
          #include <encodings_fragment>
        }`
    });
    const points = new THREE.Points(geometry,material);
    points.frustumCulled = false;
    group.add(points);

    // Subtle soft embossed shadow backdrop behind the 3D standing letters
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
    signature.position.set(0,WINDOW_CENTER+12*pixel,.032);
    group.add(signature);

    // X2: Sculptural 3D standing origami 「工」 & 「匠」 pop-up letters with V-fold hinges + oblique gold sheen
    const makePolyShape = pts => {
      const s = new THREE.Shape();
      s.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
      s.closePath();
      return s;
    };
    const extrudeOpts = {
      depth: 0.040,
      bevelEnabled: true,
      bevelThickness: 0.0055,
      bevelSize: 0.0042,
      bevelSegments: 2,
      curveSegments: 8
    };
    const gongShape = makePolyShape([
      [-0.245, 0.0], [0.245, 0.0], [0.245, 0.084],
      [0.046, 0.084], [0.046, 0.422], [0.204, 0.422],
      [0.228, 0.454], [0.194, 0.502], [-0.210, 0.502],
      [-0.210, 0.422], [-0.046, 0.422], [-0.046, 0.084],
      [-0.245, 0.084]
    ]);
    const jiangFrameShape = makePolyShape([
      [-0.242, 0.0], [0.248, 0.0], [0.248, 0.076],
      [-0.164, 0.076], [-0.164, 0.428], [0.218, 0.428],
      [0.242, 0.460], [0.208, 0.502], [-0.242, 0.502]
    ]);
    const jiangAxeShape = makePolyShape([
      [0.050, 0.072], [0.114, 0.072], [0.114, 0.228],
      [0.220, 0.228], [0.220, 0.286], [-0.024, 0.286],
      [-0.024, 0.336], [0.178, 0.366], [0.168, 0.410],
      [-0.094, 0.372], [-0.094, 0.216], [-0.130, 0.112],
      [-0.072, 0.102], [-0.032, 0.206], [-0.032, 0.228],
      [0.050, 0.228]
    ]);

    const origamiFaceMatBase = new THREE.MeshStandardMaterial({
      color: 0x6e4318,
      roughness: 0.56,
      metalness: 0.30,
      envMapIntensity: 0.30,
      emissive: 0x241104,
      emissiveIntensity: 0.05
    });
    origamiFaceMatBase.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <output_fragment>",
        "vec3 oV = normalize(vViewPosition);\n" +
        "vec3 oN = normalize(normal);\n" +
        "float oFresnel = pow(1.0 - clamp(abs(dot(oV, oN)), 0.0, 1.0), 2.1);\n" +
        "outgoingLight = outgoingLight * 0.72 + vec3(0.42, 0.27, 0.09) * oFresnel * 0.52;\n" +
        "#include <output_fragment>"
      );
    };
    origamiFaceMatBase.customProgramCacheKey = () => "origami-gilded-face";
    const origamiFaceMat = useExteriorShadow(THREE, origamiFaceMatBase);

    const origamiEdgeMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xdfbe84,
      roughness: 0.58,
      metalness: 0.14,
      envMapIntensity: 0.42,
      emissive: 0x5c3c16,
      emissiveIntensity: 0.08
    }));
    const strutMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0x8f693c,
      roughness: 0.74,
      metalness: 0.06,
      side: THREE.DoubleSide
    }));

    const baseY = WINDOW_CENTER - 0.245;
    const baseZ = 0.046;
    const origamiRoot = new THREE.Group();
    origamiRoot.name = "craftsman-origami-letters";
    origamiRoot.visible = false;
    group.add(origamiRoot);

    // Fine folded cardstock baseline sill grounding both standing characters
    const sillMesh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.014, 0.072), strutMat);
    sillMesh.position.set(0, baseY - 0.007, baseZ + 0.008);
    sillMesh.receiveShadow = true;
    origamiRoot.add(sillMesh);

    const strutShape = makePolyShape([[0, 0], [0.065, 0], [0, 0.22]]);
    const strutGeo = new THREE.ShapeGeometry(strutShape);

    const buildStandingChar = (name, xPos, shapes) => {
      const hinge = new THREE.Group();
      hinge.name = name;
      hinge.position.set(xPos, baseY, baseZ);
      for (const sh of shapes) {
        const geo = new THREE.ExtrudeGeometry(sh, extrudeOpts);
        geo.translate(0, 0, -0.014);
        const mesh = new THREE.Mesh(geo, [origamiFaceMat, origamiEdgeMat]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        hinge.add(mesh);
      }
      // Subtle paper V-fold easel brace tucked behind each standing glyph
      const brace = new THREE.Mesh(strutGeo, strutMat);
      brace.rotation.y = Math.PI / 2;
      brace.position.set(0, 0.006, -0.016);
      hinge.add(brace);
      origamiRoot.add(hinge);
      return hinge;
    };

    const gongHinge = buildStandingChar("origami-gong", -0.325, [gongShape]);
    const jiangHinge = buildStandingChar("origami-jiang", 0.325, [jiangFrameShape, jiangAxeShape]);

    // X3: Dynamic custom standing-name letterpress container (supports any 1..8 CJK/Latin characters at 0 KB extra font weight)
    const defaultBreeze = [
      { hinge: gongHinge, xCenter: -0.325, restX: -0.14, fold: 0, rx: 0, ry: 0, vx: 0, vy: 0 },
      { hinge: jiangHinge, xCenter: 0.325, restX: -0.14, fold: 0, rx: 0, ry: 0, vx: 0, vy: 0 }
    ];
    let activeBreeze = defaultBreeze;
    const customRoot = new THREE.Group();
    customRoot.name = "custom-standing-press";
    customRoot.visible = false;
    origamiRoot.add(customRoot);
    let customResources = [];
    let customText = "";

    function clearCustomPress() {
      for (const r of customResources) r.dispose?.();
      customResources = [];
      customRoot.clear();
    }

    function makeGlyphCardTexture(ch, mode) {
      const c = document.createElement("canvas");
      const size = c.width = c.height = 256;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.clearRect(0, 0, size, size);
      g.textAlign = "center";
      g.textBaseline = "middle";
      const isAscii = /^[\x20-\x7e]$/.test(ch);
      g.font = (isAscii ? "700 184px " : "700 198px ") + BOOK_SERIF;
      if (mode === "face") {
        // Deep hand-rubbed antique bronze-walnut movable type face for crisp contrast against ivory stock
        const grad = g.createLinearGradient(28, 24, 228, 232);
        grad.addColorStop(0, "#6d4019");
        grad.addColorStop(0.45, "#3d210b");
        grad.addColorStop(0.8, "#563011");
        grad.addColorStop(1, "#2a1406");
        g.fillStyle = grad;
        g.fillText(ch, 128, 134);
        g.lineWidth = 2.6;
        g.strokeStyle = "#c99b52";
        g.strokeText(ch, 128, 134);
      } else {
        // Warm carved bronze-kraft laminated depth slice
        g.fillStyle = "#9b6f38";
        g.fillText(ch, 128, 134);
      }
      const tex = configureTex(THREE, new THREE.CanvasTexture(c), 4, true);
      customResources.push(tex);
      return tex;
    }

    function setCustomText(raw, instant = false) {
      const cleaned = Array.from(String(raw || "").trim().replace(/[\r\n\t<>]/g, "")).slice(0, 8).join("");
      clearCustomPress();
      customText = cleaned === "工匠" ? "" : cleaned;
      const useCustom = customText.length > 0;
      gongHinge.visible = jiangHinge.visible = !useCustom;
      customRoot.visible = useCustom;
      if (!useCustom) {
        activeBreeze = defaultBreeze;
        if (group.visible) play(instant);
        return customText;
      }
      const chars = Array.from(customText);
      const n = chars.length;
      const maxSpan = 1.24;
      const stepX = Math.min(0.46, maxSpan / Math.max(1, n));
      const glyphSize = Math.min(0.50, stepX * 1.12);
      const planeGeo = new THREE.PlaneGeometry(glyphSize, glyphSize);
      customResources.push(planeGeo);
      const nextBreeze = [];
      const depthSlices = 6;
      const totalDepth = 0.036;
      for (let i = 0; i < n; i++) {
        const xPos = (i - (n - 1) / 2) * stepX;
        const hinge = new THREE.Group();
        hinge.name = "custom-glyph-" + i;
        hinge.position.set(xPos, baseY, baseZ);
        const faceTex = makeGlyphCardTexture(chars[i], "face");
        const edgeTex = makeGlyphCardTexture(chars[i], "edge");
        const edgeMat = new THREE.MeshStandardMaterial({
          map: edgeTex, alphaTest: 0.34, transparent: false, side: THREE.DoubleSide,
          roughness: 0.68, metalness: 0.14, envMapIntensity: 0.24, emissive: 0x2d1908, emissiveIntensity: 0.04
        });
        const faceMat = new THREE.MeshStandardMaterial({
          map: faceTex, alphaTest: 0.34, transparent: false, side: THREE.DoubleSide,
          roughness: 0.64, metalness: 0.18, envMapIntensity: 0.20, emissive: 0x1a0c03, emissiveIntensity: 0.04
        });
        customResources.push(edgeMat, faceMat);
        // Stack depth-stepped laser-cut cardstock layers so every custom glyph has true 3D thickness from any angle
        for (let s = 0; s < depthSlices; s++) {
          const isFront = s === depthSlices - 1;
          const m = new THREE.Mesh(planeGeo, isFront ? faceMat : edgeMat);
          m.position.set(0, glyphSize * 0.48, -totalDepth * 0.5 + (s / (depthSlices - 1)) * totalDepth);
          m.castShadow = isFront;
          m.receiveShadow = true;
          hinge.add(m);
        }
        // Physical paper V-fold easel brace tucked behind each standing character
        const brace = new THREE.Mesh(strutGeo, strutMat);
        brace.rotation.y = Math.PI / 2;
        brace.scale.setScalar(Math.min(1, glyphSize / 0.46));
        brace.position.set(0, 0.006, -totalDepth * 0.55);
        hinge.add(brace);
        customRoot.add(hinge);
        nextBreeze.push({ hinge, xCenter: xPos, restX: -0.14, fold: 0, rx: 0, ry: 0, vx: 0, vy: 0 });
      }
      activeBreeze = nextBreeze;
      if (group.visible) {
        tween?.kill();
        phase = instant ? "formed" : "forming";
        signature.material.opacity = 0;
        origamiRoot.visible = true;
        if (instant) {
          applyOrigamiPose(1.05);
        } else {
          material.uniforms.gather.value = 0.35;
          tween = gsap.to(material.uniforms.gather, {
            value: 1.05, duration: 0.92, ease: "power2.out",
            onUpdate: () => applyOrigamiPose(material.uniforms.gather.value),
            onComplete: () => { phase = "formed"; applyOrigamiPose(1.05); }
          });
        }
      }
      return customText;
    }

    function applyOrigamiPose(g) {
      const showOrigami = g > 0.36;
      origamiRoot.visible = showOrigami;
      if (!showOrigami) return;
      sillMesh.scale.x = THREE.MathUtils.smoothstep(g, 0.36, 0.62);
      const count = activeBreeze.length;
      for (let i = 0; i < count; i++) {
        const b = activeBreeze[i];
        const startAt = 0.38 + (count > 1 ? (i / (count - 1)) * 0.16 : 0);
        const raw = THREE.MathUtils.clamp((g - startAt) / 0.42, 0, 1);
        const smooth = raw * raw * (3 - 2 * raw);
        const bounce = Math.sin(raw * Math.PI * 1.85) * (1 - raw) * (1 - raw) * 0.14;
        b.fold = THREE.MathUtils.clamp(smooth + bounce, 0, 1.08);
        const foldedAngle = -Math.PI * 0.48;
        b.hinge.rotation.x = foldedAngle + b.fold * (b.restX - foldedAngle) + b.rx;
        b.hinge.rotation.y = b.ry;
        const sc = 0.86 + 0.14 * smooth;
        b.hinge.scale.set(sc, Math.max(0.01, sc), sc);
      }
    }

    function updateBreeze(dt, pointerX, pointerY, active) {
      if (phase !== "formed" || !origamiRoot.visible) return false;
      const step = Math.min(dt, 0.05);
      let moving = false;
      for (let i = 0; i < activeBreeze.length; i++) {
        const b = activeBreeze[i];
        let targetY = 0;
        let targetX = 0;
        if (active) {
          // Pointer is in NDC (-1..1); right-page aperture sits around x ≈ 0.05..0.72, y ≈ -0.35..0.55
          const localX = pointerX - (0.34 + b.xCenter * 0.42);
          const localY = pointerY - 0.10;
          const dist = Math.hypot(localX, localY);
          const influence = Math.max(0, 1 - dist / 0.78);
          const gust = influence * influence;
          targetY = THREE.MathUtils.clamp(-localX * 0.68 * gust, -0.28, 0.28);
          targetX = THREE.MathUtils.clamp(localY * 0.36 * gust, -0.15, 0.15);
        }
        const k = 42.0;
        const damp = 7.4;
        b.vx += ((targetX - b.rx) * k - b.vx * damp) * step;
        b.vy += ((targetY - b.ry) * k - b.vy * damp) * step;
        b.rx += b.vx * step;
        b.ry += b.vy * step;
        if (Math.abs(b.rx) > 0.0004 || Math.abs(b.ry) > 0.0004 ||
            Math.abs(b.vx) > 0.0004 || Math.abs(b.vy) > 0.0004) {
          moving = true;
        } else {
          b.rx = b.ry = b.vx = b.vy = 0;
        }
        b.hinge.rotation.x = b.restX + b.rx;
        b.hinge.rotation.y = b.ry;
      }
      return moving;
    }

    let tween, phase = "hidden";
    function hide() {
      tween?.kill();
      phase = "hidden";
      group.visible = false;
      origamiRoot.visible = false;
      for (const b of activeBreeze) b.rx = b.ry = b.vx = b.vy = 0;
    }
    function play(instant) {
      tween?.kill();
      group.visible = true;
      for (const b of activeBreeze) b.rx = b.ry = b.vx = b.vy = 0;
      material.uniforms.gather.value = instant ? 1.05 : 0;
      signature.material.opacity = customText ? 0 : (instant ? .15 : 0);
      applyOrigamiPose(instant ? 1.05 : 0);
      phase = instant ? "formed" : "forming";
      if (!instant) {
        tween = gsap.to(material.uniforms.gather,{
          value:1.05,duration:1.62,ease:"power2.inOut",
          onUpdate:() => {
            const g = material.uniforms.gather.value;
            signature.material.opacity = customText ? 0 : .15*THREE.MathUtils.smoothstep(g,.63,1.05);
            applyOrigamiPose(g);
          },
          onComplete:() => {
            phase = "formed";
            applyOrigamiPose(1.05);
          }
        });
      }
    }
    return {
      group,
      play,
      hide,
      setCustomText,
      getCustomText: () => customText || "工匠",
      updateBreeze,
      isOrigamiReady: () => origamiRoot.visible && phase === "formed",
      getState:() => phase,
      dispose() {
        hide();
        clearCustomPress();
      }
    };
  }

  export function makePaperDust(THREE, origins, drift, pixelRatio) {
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

  export function buildEvidenceStage(THREE, maxAniso, scene) {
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

    // X7: Mechanical 429 brass routing rail, 4 etched station pins, cooldown diverter gate, and glowing bead
    // Reuse captionMesh (mapped Basic + toneMapped:false) & contactMesh (mapped Basic + transparent) clipArchitecture shaders (0 new shaders!)
    const whitePixel = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
    whitePixel.needsUpdate = true;
    const railGroup = new THREE.Group();
    railGroup.position.set(0, -0.715, -0.66);
    const railBrassMat = clipArchitecture(new THREE.MeshBasicMaterial({ map: whitePixel, color: 0xc2954f, toneMapped: false }));
    const railBase = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.010, 0.022), railBrassMat);
    railGroup.add(railBase);
    const stationGeo = new THREE.CylinderGeometry(0.017, 0.019, 0.016, 16);
    const stationXs = [-0.42, -0.14, 0.14, 0.42];
    for (const sx of stationXs) {
      const pin = new THREE.Mesh(stationGeo, railBrassMat);
      pin.position.set(sx, 0.008, 0);
      railGroup.add(pin);
    }
    // Mechanical cooldown diverter gate between station 0 (429) and station 2 (200)
    const gateArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.014), railBrassMat);
    gateArm.position.set(-0.14, 0.024, 0.018);
    railGroup.add(gateArm);

    const beadTone = new THREE.Color(0xd85538);
    const beadPalette = [0xd85538, 0xeaa948, 0x46b889, 0xf2ca7e].map(c => new THREE.Color(c));
    const beadMat = clipArchitecture(new THREE.MeshBasicMaterial({ map: whitePixel, color: beadTone, toneMapped: false }));
    const beadHaloMat = clipArchitecture(new THREE.MeshBasicMaterial({
      map: dustMap, color: beadTone, transparent: true, opacity: 0.48, depthWrite: false
    }));
    const rerouteBead = new THREE.Group();
    rerouteBead.position.set(stationXs[0], 0.032, 0);
    const beadCore = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 14), beadMat);
    rerouteBead.add(beadCore);
    const beadRing = new THREE.Mesh(new THREE.TorusGeometry(0.040, 0.005, 10, 28), beadHaloMat);
    beadRing.rotation.x = Math.PI / 2;
    rerouteBead.add(beadRing);
    railGroup.add(rerouteBead);
    group.add(railGroup);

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

      // X7: Synchronize the mechanical routing bead, color state, and cooldown diverter gate with focus (0..3).
      const clampedF = THREE.MathUtils.clamp(focus, 0, 3);
      const seg = Math.min(2, Math.floor(clampedF));
      const frac = clampedF - seg;
      rerouteBead.position.x = THREE.MathUtils.lerp(stationXs[seg], stationXs[seg + 1], frac);
      rerouteBead.position.y = 0.032 + Math.sin(frac * Math.PI) * 0.022;
      beadTone.copy(beadPalette[seg]).lerp(beadPalette[seg + 1], frac);
      beadMat.color.copy(beadTone);
      beadHaloMat.color.copy(beadTone);
      const gateDeflect = THREE.MathUtils.smoothstep(clampedF, 0.45, 1.35) * (1 - THREE.MathUtils.smoothstep(clampedF, 1.75, 2.55));
      gateArm.rotation.y = gateDeflect * 0.66;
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

  // V3 Shared Helper: Real 3D extruded perforated halftone paper-cut frame (casts authentic dot-matrix shadows, 0 new PBR shaders!)
  function makePerforatedFrameGeo(THREE, outerW, outerH, innerSpec, dots, depth = 0.026) {
    const hw = outerW * 0.5;
    const s = new THREE.Shape();
    s.moveTo(-hw, 0);
    s.lineTo(hw, 0);
    s.lineTo(hw, outerH);
    s.lineTo(-hw, outerH);
    s.closePath();

    const addCircleHole = (cx, cy, r, segs) => {
      const p = new THREE.Path();
      for (let i = 0; i < segs; i++) {
        // Clockwise winding for interior holes inside CCW outer contour
        const a = -(i / segs) * Math.PI * 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) p.moveTo(x, y);
        else p.lineTo(x, y);
      }
      p.closePath();
      s.holes.push(p);
    };

    // Central aperture hole (rectangular or circular)
    if (innerSpec?.type === "circle") {
      addCircleHole(innerSpec.cx || 0, innerSpec.cy, innerSpec.r, 32);
    } else if (innerSpec?.type === "rect") {
      const hole = new THREE.Path();
      const ihw = innerSpec.w * 0.5;
      hole.moveTo(-ihw, innerSpec.bottom);
      hole.lineTo(ihw, innerSpec.bottom);
      hole.lineTo(ihw, innerSpec.bottom + innerSpec.h);
      hole.lineTo(-ihw, innerSpec.bottom + innerSpec.h);
      hole.closePath();
      s.holes.push(hole);
    }

    // Laser-cut circular halftone perforation matrix with strict non-overlap guards
    const placed = [];
    for (const [cx, cy, r] of (dots || [])) {
      if (r < 0.008) continue;
      if (Math.abs(cx) + r > hw - 0.024 || cy - r < 0.024 || cy + r > outerH - 0.024) continue;
      if (innerSpec?.type === "circle") {
        if (Math.hypot(cx - (innerSpec.cx || 0), cy - innerSpec.cy) < innerSpec.r + r + 0.024) continue;
      } else if (innerSpec?.type === "rect") {
        const ihw = innerSpec.w * 0.5 + r + 0.022;
        if (Math.abs(cx) < ihw && cy > innerSpec.bottom - r - 0.022 && cy < innerSpec.bottom + innerSpec.h + r + 0.022) continue;
      }
      let overlap = false;
      for (const [px, py, pr] of placed) {
        if (Math.hypot(cx - px, cy - py) < r + pr + 0.012) { overlap = true; break; }
      }
      if (overlap) continue;
      placed.push([cx, cy, r]);
      addCircleHole(cx, cy, r, 10);
    }

    const geo = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.0032,
      bevelSize: 0.0024,
      bevelSegments: 1,
      curveSegments: 1
    });
    geo.translate(0, 0, -depth * 0.5);
    return geo;
  }

  // V3 Shared Mechanism: Direct-manipulation 1:1 on-page recessed vermilion pull-tab slider (`◄ ►`)
  // Inspired by FOLIO · PAPER MACHINES. Reuses Wave-1 useExteriorShadow + MeshBasicMaterial (0 new PBR shaders!).
  export function buildPageSliderTrack(THREE, { width = 1.54, stops = 4, label = "PULL", initial = 0 } = {}) {
    const group = new THREE.Group();
    group.name = "page-slider-" + label;
    group.visible = false;

    const trackHalfSpan = width * 0.5 - 0.16;
    const slotMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0x261c15, roughness: 0.84, metalness: 0.06, envMapIntensity: 0.22
    }));
    const trimMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xd9c39e, roughness: 0.78, metalness: 0.04, envMapIntensity: 0.26
    }));
    const brassTickMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xc99c54, roughness: 0.34, metalness: 0.72, envMapIntensity: 0.82
    }));
    const vermilionMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xb02e16, roughness: 0.56, metalness: 0.06, envMapIntensity: 0.28, emissive: 0x2a0903, emissiveIntensity: 0.12
    }));

    // Outer recessed cream paper collar framing the slit
    const collar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.10, 0.008, 0.165), trimMat);
    collar.position.y = 0.004;
    collar.receiveShadow = true;
    group.add(collar);

    // Recessed charcoal slot channel
    const slot = new THREE.Mesh(new THREE.BoxGeometry(width - 0.04, 0.011, 0.048), slotMat);
    slot.position.y = 0.006;
    slot.receiveShadow = true;
    group.add(slot);

    // Fine brass vernier stop ticks along the top/bottom rails
    const tickGeo = new THREE.BoxGeometry(0.014, 0.012, 0.026);
    const count = Math.max(2, stops);
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const tx = THREE.MathUtils.lerp(-trackHalfSpan, trackHalfSpan, u);
      for (const tz of [-0.054, 0.054]) {
        const tick = new THREE.Mesh(tickGeo, brassTickMat);
        tick.position.set(tx, 0.007, tz);
        tick.receiveShadow = true;
        group.add(tick);
      }
    }

    // Crisp printed white chevron `◄  ►` face on top of the 3D vermilion cardstock pull-tab handle
    const capCanvas = document.createElement("canvas");
    capCanvas.width = 256; capCanvas.height = 96;
    const cctx = capCanvas.getContext("2d", { willReadFrequently: true });
    cctx.fillStyle = "#c44627";
    cctx.fillRect(0, 0, 256, 96);
    cctx.strokeStyle = "rgba(255, 236, 212, 0.42)";
    cctx.lineWidth = 4;
    cctx.strokeRect(8, 8, 240, 80);
    // Crisp white tactile left/right pull chevrons + central grip bar
    cctx.fillStyle = "#fff6e8";
    cctx.beginPath(); cctx.moveTo(42, 48); cctx.lineTo(74, 28); cctx.lineTo(74, 68); cctx.closePath(); cctx.fill();
    cctx.beginPath(); cctx.moveTo(214, 48); cctx.lineTo(182, 28); cctx.lineTo(182, 68); cctx.closePath(); cctx.fill();
    cctx.fillStyle = "rgba(255, 246, 232, 0.85)";
    cctx.fillRect(116, 28, 5, 40);
    cctx.fillRect(135, 28, 5, 40);
    const capTex = configureTex(THREE, new THREE.CanvasTexture(capCanvas), 4, true);

    const handleGroup = new THREE.Group();
    const handleBody = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.026, 0.115), vermilionMat);
    handleBody.position.y = 0.020;
    handleBody.castShadow = handleBody.receiveShadow = true;
    handleGroup.add(handleBody);
    const handleTop = new THREE.Mesh(
      new THREE.PlaneGeometry(0.245, 0.102),
      new THREE.MeshBasicMaterial({ map: capTex })
    );
    handleTop.rotation.x = -Math.PI / 2;
    handleTop.position.y = 0.034;
    handleGroup.add(handleTop);
    group.add(handleGroup);

    let value = THREE.MathUtils.clamp(initial, 0, 1);
    let displayValue = value;
    let hovered = false;
    let lift = 0;

    function syncPos() {
      handleGroup.position.x = THREE.MathUtils.lerp(-trackHalfSpan, trackHalfSpan, displayValue);
      handleGroup.position.y = lift;
    }
    syncPos();

    const hitTargets = [handleBody, handleTop, slot, collar];

    return {
      group,
      hitTargets,
      trackHalfSpan,
      setValue(v, instant = false) {
        value = THREE.MathUtils.clamp(v, 0, 1);
        if (instant) { displayValue = value; syncPos(); }
        return value;
      },
      getValue: () => value,
      setVisible(show) {
        group.visible = Boolean(show);
      },
      setHover(active) { hovered = Boolean(active); },
      update(dt) {
        if (!group.visible) return false;
        const step = 1 - Math.exp(-Math.min(dt, 0.05) * 18);
        const prevV = displayValue;
        const prevL = lift;
        displayValue += (value - displayValue) * step;
        const targetLift = hovered ? 0.009 : 0;
        lift += (targetLift - lift) * step;
        if (Math.abs(displayValue - prevV) > 0.0004 || Math.abs(lift - prevL) > 0.0003) {
          syncPos();
          return true;
        }
        return false;
      }
    };
  }

  // V3 NEW Chapter 1 Mechanism: Physical Rotatable 3D Cut-Paper Volvelle Sundial (`天文转盘`, 00:08–00:10)
  // Dragging rotates the wheel 1:1 and sweeps the desk lamp & Bubujin lattice shadows across both pages!
  export function buildCraftVolvelleDial(THREE) {
    const group = new THREE.Group();
    group.name = "craftsman-volvelle-dial";
    group.visible = false;

    const creamMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xe6d6b8, roughness: 0.78, metalness: 0.04, envMapIntensity: 0.28
    }));
    const brassMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xc99c54, roughness: 0.30, metalness: 0.78, envMapIntensity: 0.90
    }));
    const vermilionMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xb02e16, roughness: 0.54, metalness: 0.06, envMapIntensity: 0.28, emissive: 0x2a0903, emissiveIntensity: 0.12
    }));

    // Stationary outer azimuth compass ring printed onto parchment disc
    const baseCanvas = document.createElement("canvas");
    baseCanvas.width = baseCanvas.height = 512;
    const bctx = baseCanvas.getContext("2d", { willReadFrequently: true });
    bctx.clearRect(0, 0, 512, 512);
    bctx.strokeStyle = "rgba(116, 78, 42, 0.78)";
    bctx.lineWidth = 4;
    bctx.beginPath(); bctx.arc(256, 256, 240, 0, Math.PI * 2); bctx.stroke();
    bctx.strokeStyle = "rgba(156, 108, 52, 0.52)";
    bctx.lineWidth = 2;
    bctx.beginPath(); bctx.arc(256, 256, 214, 0, Math.PI * 2); bctx.stroke();
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const major = i % 3 === 0;
      const r0 = major ? 212 : 224;
      bctx.strokeStyle = i % 9 === 0 ? "#a6341c" : "rgba(104, 68, 36, 0.72)";
      bctx.lineWidth = major ? 4 : 2;
      bctx.beginPath();
      bctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
      bctx.lineTo(256 + Math.cos(a) * 238, 256 + Math.sin(a) * 238);
      bctx.stroke();
    }
    const baseTex = configureTex(THREE, new THREE.CanvasTexture(baseCanvas), 4, true);
    const baseRing = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.76),
      new THREE.MeshBasicMaterial({ map: baseTex, transparent: true, depthWrite: false })
    );
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.004;
    group.add(baseRing);

    // Rotating 3D die-cut cream cardstock volvelle wheel
    const wheelCanvas = document.createElement("canvas");
    wheelCanvas.width = wheelCanvas.height = 512;
    const wctx = wheelCanvas.getContext("2d", { willReadFrequently: true });
    const grad = wctx.createRadialGradient(256, 256, 18, 256, 256, 252);
    grad.addColorStop(0, "#f5ecd8");
    grad.addColorStop(0.78, "#e6d4b3");
    grad.addColorStop(1, "#cfb78e");
    wctx.fillStyle = grad;
    wctx.beginPath(); wctx.arc(256, 256, 250, 0, Math.PI * 2); wctx.fill();
    wctx.strokeStyle = "#8a6234";
    wctx.lineWidth = 6;
    wctx.beginPath(); wctx.arc(256, 256, 240, 0, Math.PI * 2); wctx.stroke();
    wctx.strokeStyle = "rgba(138, 98, 52, 0.56)";
    wctx.lineWidth = 2.5;
    wctx.beginPath(); wctx.arc(256, 256, 182, 0, Math.PI * 2); wctx.stroke();
    wctx.beginPath(); wctx.arc(256, 256, 108, 0, Math.PI * 2); wctx.stroke();
    // Astrolabe radial degree spokes + sun pointer arrow
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      wctx.strokeStyle = i === 0 ? "#b8381d" : "rgba(116, 78, 40, 0.45)";
      wctx.lineWidth = i === 0 ? 5 : 2;
      wctx.beginPath();
      wctx.moveTo(256 + Math.cos(a) * 52, 256 + Math.sin(a) * 52);
      wctx.lineTo(256 + Math.cos(a) * 232, 256 + Math.sin(a) * 232);
      wctx.stroke();
    }
    // Engraved vermilion index arrowhead pointing to current azimuth
    wctx.fillStyle = "#a82a14";
    wctx.beginPath(); wctx.moveTo(494, 256); wctx.lineTo(438, 230); wctx.lineTo(438, 282); wctx.closePath(); wctx.fill();
    wctx.fillStyle = "#1a1008";
    wctx.textAlign = "center";
    wctx.textBaseline = "middle";
    wctx.font = "700 42px " + BOOK_SERIF;
    wctx.fillText("光影", 256, 138);
    wctx.fillText("转盘", 256, 374);
    wctx.fillStyle = "#a82a14";
    wctx.font = "700 24px ui-monospace, Consolas, monospace";
    wctx.fillText("TURN · AZIMUTH", 256, 206);
    const wheelTex = configureTex(THREE, new THREE.CanvasTexture(wheelCanvas), 4, true);

    const wheelGroup = new THREE.Group();
    const wheelDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.292, 0.018, 40), creamMat);
    wheelDisc.position.y = 0.014;
    wheelDisc.castShadow = wheelDisc.receiveShadow = true;
    wheelGroup.add(wheelDisc);

    const wheelFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.282, 40),
      new THREE.MeshBasicMaterial({ map: wheelTex })
    );
    wheelFace.rotation.x = -Math.PI / 2;
    wheelFace.position.y = 0.0245;
    wheelGroup.add(wheelFace);

    // Tactile 3D vermilion thumb lug protruding slightly off rim (classic volvelle handle!)
    const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.026, 20), vermilionMat);
    lug.position.set(0.275, 0.022, 0);
    lug.castShadow = lug.receiveShadow = true;
    wheelGroup.add(lug);

    // Turned brass center brad rivet pinning the volvelle wheel to the page
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.036, 0.030, 20), brassMat);
    rivet.position.y = 0.024;
    rivet.castShadow = rivet.receiveShadow = true;
    wheelGroup.add(rivet);
    group.add(wheelGroup);

    const hitTargets = [wheelDisc, wheelFace, lug, rivet, baseRing];
    let targetAngle = 0;
    let currentAngle = 0;
    let hovered = false;
    let lift = 0;

    return {
      group,
      hitTargets,
      setAngle(rad, instant = false) {
        targetAngle = THREE.MathUtils.clamp(rad, -Math.PI * 0.85, Math.PI * 0.85);
        if (instant) {
          currentAngle = targetAngle;
          wheelGroup.rotation.y = currentAngle;
        }
        return targetAngle;
      },
      getAngle: () => currentAngle,
      setVisible(show) { group.visible = Boolean(show); },
      setHover(active) { hovered = Boolean(active); },
      update(dt) {
        if (!group.visible) return false;
        const step = 1 - Math.exp(-Math.min(dt, 0.05) * 14);
        const prevA = currentAngle;
        const prevL = lift;
        currentAngle += (targetAngle - currentAngle) * step;
        lift += ((hovered ? 0.008 : 0) - lift) * step;
        if (Math.abs(currentAngle - prevA) > 0.0005 || Math.abs(lift - prevL) > 0.0003) {
          wheelGroup.rotation.y = currentAngle;
          wheelGroup.position.y = lift;
          return true;
        }
        return false;
      }
    };
  }

  // X17 + S3 + V3: Chapter 3 5-Layer Perforated Halftone Papercraft Isolation Chamber + Continuous 0..1 Scrubbing
  // Strictly synthetic/redacted demo (env-demo-01..03, trace_id = iso-synth-03), zero production secrets.
  export function buildIsolationChamber(THREE, tooth) {
    const pivot = new THREE.Group();
    pivot.name = "isolation-chamber-pivot";
    pivot.visible = false;

    const makeLabelTex = (title, sub, bg, fg, accent) => {
      const c = document.createElement("canvas");
      c.width = 512; c.height = 128;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, 496, 112);
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 34px " + BOOK_SERIF;
      ctx.fillText(title, 256, 48);
      ctx.fillStyle = accent;
      ctx.font = "600 22px ui-monospace, Consolas, monospace";
      ctx.fillText(sub, 256, 88);
      return configureTex(THREE, new THREE.CanvasTexture(c), 4, true);
    };

    // Reuse Wave-1 useExteriorShadow MeshStandardMaterial program (0 new PBR shaders!)
    const creamMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xf4e6cc, roughness: 0.76, metalness: 0.03, envMapIntensity: 0.34, emissive: 0x45311c, emissiveIntensity: 0.16
    }));
    const kraftMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xd5b88e, roughness: 0.76, metalness: 0.05, envMapIntensity: 0.32, emissive: 0x332212, emissiveIntensity: 0.12
    }));
    const slateMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0x8e765c, roughness: 0.74, metalness: 0.10, envMapIntensity: 0.35, emissive: 0x24190e, emissiveIntensity: 0.09
    }));
    const brassMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xd6a85a, roughness: 0.32, metalness: 0.74, envMapIntensity: 0.88, emissive: 0x422d0e, emissiveIntensity: 0.10
    }));
    const podMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xf7ecd7, roughness: 0.72, metalness: 0.04, envMapIntensity: 0.32, emissive: 0x3d2c19, emissiveIntensity: 0.14
    }));

    // Build perforated halftone corner dot arrays for authentic laser-cut paper shadow filigree
    const l3Dots = [];
    for (const sx of [-1, 1]) {
      for (let row = 0; row < 7; row++) {
        const cy = 0.16 + row * 0.18;
        const r = (row === 0 || row === 6) ? 0.030 : (row % 2 === 0 ? 0.024 : 0.017);
        l3Dots.push([sx * 0.93, cy, r]);
        if (row > 0 && row < 6) l3Dots.push([sx * 0.86, cy + 0.09, 0.014]);
      }
    }
    const l25Dots = [];
    for (const sx of [-1, 1]) {
      for (let row = 0; row < 5; row++) {
        l25Dots.push([sx * 0.82, 0.20 + row * 0.21, 0.022]);
      }
    }
    const l2Dots = [];
    for (const sx of [-1, 1]) {
      for (let row = 0; row < 4; row++) {
        l2Dots.push([sx * 0.70, 0.20 + row * 0.21, 0.019]);
      }
    }

    // L3 Outer Perforated Halftone Arch: Lifecycle Pipeline Bridge
    const l3Group = new THREE.Group();
    const l3Arch = new THREE.Mesh(
      makePerforatedFrameGeo(THREE, 2.08, 1.46, { type: "rect", w: 1.56, h: 1.04, bottom: 0.12 }, l3Dots, 0.030),
      creamMat
    );
    l3Arch.castShadow = l3Arch.receiveShadow = true;
    l3Group.add(l3Arch);
    const l3Header = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 0.18),
      new THREE.MeshBasicMaterial({ map: makeLabelTex("L3 · 生命周期健康流水线", "WARMUP · COOLDOWN · ROLLBACK", "#f2e7d2", "#2b1b10", "#a6341c") })
    );
    l3Header.position.set(0, 1.32, 0.020);
    l3Group.add(l3Header);
    // 6 brass-scored pipeline phase rivets along top cornice
    const rivetGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.014, 12);
    rivetGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const r = new THREE.Mesh(rivetGeo, brassMat);
      r.position.set(-0.75 + i * 0.30, 1.44, 0.017);
      r.receiveShadow = true;
      l3Group.add(r);
    }
    pivot.add(l3Group);

    // L2.5 Perforated Halftone Baffle Layer (mid-depth chiaroscuro parallax)
    const l25Group = new THREE.Group();
    l25Group.position.set(0, 0.01, -0.13);
    const l25Arch = new THREE.Mesh(
      makePerforatedFrameGeo(THREE, 1.84, 1.28, { type: "rect", w: 1.42, h: 0.92, bottom: 0.11 }, l25Dots, 0.024),
      kraftMat
    );
    l25Arch.castShadow = l25Arch.receiveShadow = true;
    l25Group.add(l25Arch);
    pivot.add(l25Group);

    // L2 Middle Bulkhead: VM Snapshot Boundary Frame (perforated)
    const l2Group = new THREE.Group();
    l2Group.position.set(0, 0.02, -0.26);
    const l2Arch = new THREE.Mesh(
      makePerforatedFrameGeo(THREE, 1.58, 1.10, { type: "rect", w: 1.24, h: 0.76, bottom: 0.10 }, l2Dots, 0.032),
      slateMat
    );
    l2Arch.castShadow = l2Arch.receiveShadow = true;
    l2Group.add(l2Arch);
    const l2Plate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.14),
      new THREE.MeshBasicMaterial({ map: makeLabelTex("L2 · 虚拟机快照边界", "SNAPSHOT #VM-BASE-01 · EGRESS ISOLATION", "#2e241c", "#f5e7cc", "#e0a955") })
    );
    l2Plate.position.set(0, 0.97, 0.021);
    l2Group.add(l2Plate);
    // Golden snapshot-restore pulse wave ring around L2 bulkhead
    const restoreRingMat = new THREE.MeshBasicMaterial({
      color: 0xf2c268, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const restoreRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.50, 40), restoreRingMat);
    restoreRing.position.set(0.36, 0.44, -0.02);
    l2Group.add(restoreRing);
    pivot.add(l2Group);

    // L1 Inner Core: 3 Rust 12-Crate Process Sandbox Pods (env-demo-01..03) + warm telemetry backdrop
    const l1Group = new THREE.Group();
    l1Group.position.set(0, 0.04, -0.48);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.024, 0.44), slateMat);
    deck.position.set(0, 0.012, 0.06);
    deck.receiveShadow = true;
    l1Group.add(deck);

    // Subtle warm backlit glowing aperture halo behind L1 pods (0 new shaders — basic toneMapped:false)
    const coreGlowMat = new THREE.MeshBasicMaterial({
      color: 0xd9a156, transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false
    });
    const coreGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.68), coreGlowMat);
    coreGlow.position.set(0, 0.38, -0.12);
    l1Group.add(coreGlow);

    const healthyColor = new THREE.Color(0x3ea87e);
    const faultColor = new THREE.Color(0xd94b38);
    const restoringColor = new THREE.Color(0xeab14d);
    const pods = [];
    const hitTargets = [];
    const podGeo = new THREE.BoxGeometry(0.30, 0.54, 0.18);
    const clampGeo = new THREE.BoxGeometry(0.32, 0.032, 0.20);
    const winGeo = new THREE.PlaneGeometry(0.20, 0.11);

    ["env-demo-01", "env-demo-02", "env-demo-03"].forEach((id, idx) => {
      const podPivot = new THREE.Group();
      podPivot.position.set((idx - 1) * 0.39, 0.024, 0.04);
      const body = new THREE.Mesh(podGeo, podMat);
      body.position.y = 0.27;
      body.castShadow = body.receiveShadow = true;
      podPivot.add(body);
      const clamp = new THREE.Mesh(clampGeo, brassMat);
      clamp.position.y = 0.54;
      clamp.receiveShadow = true;
      podPivot.add(clamp);
      const ledMat = new THREE.MeshBasicMaterial({ color: healthyColor.clone(), toneMapped: false });
      const win = new THREE.Mesh(winGeo, ledMat);
      win.position.set(0, 0.36, 0.092);
      podPivot.add(win);
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.26, 0.08),
        new THREE.MeshBasicMaterial({ map: makeLabelTex(id, idx === 2 ? "PULL / CLICK" : "JOBOBJECT LOCK", "#f7efe0", "#1e140c", "#a6341c") })
      );
      label.position.set(0, 0.16, 0.092);
      podPivot.add(label);
      l1Group.add(podPivot);
      pods.push({ id, pivot: podPivot, ledMat, targetTilt: 0, tilt: 0 });
      hitTargets.push(body, clamp, win, label);
    });
    pivot.add(l1Group);

    let mode = "healthy"; // "healthy" | "fault" | "restoring"
    let restoreTimer = 0;
    let foldLevel = 0;
    let scrubProgress = 0;
    let layerSpread = 0;

    function applyDepthLayout() {
      const spread = 1 + layerSpread * 0.28;
      l25Group.position.z = -0.13 * foldLevel * spread;
      l2Group.position.z = -0.26 * foldLevel * spread;
      l1Group.position.z = -0.48 * foldLevel * spread;
    }

    function setFold(ratio) {
      foldLevel = THREE.MathUtils.clamp(ratio, 0, 1);
      pivot.visible = foldLevel > 0.002;
      if (!pivot.visible) return;
      const openTilt = -0.34;
      pivot.rotation.x = FOLDED_ANGLE + foldLevel * (openTilt - FOLDED_ANGLE);
      applyDepthLayout();
    }

    function injectFault() {
      mode = "fault";
      scrubProgress = 0.66;
      restoreTimer = 0;
      pods[2].targetTilt = -0.38;
      pods[2].ledMat.color.copy(faultColor);
      pods[0].targetTilt = pods[1].targetTilt = 0;
      pods[0].ledMat.color.copy(healthyColor);
      pods[1].ledMat.color.copy(healthyColor);
      coreGlowMat.color.setHex(0xd95638);
      coreGlowMat.opacity = 0.26;
      return getState();
    }

    function restoreSnapshot() {
      mode = "restoring";
      scrubProgress = 1.0;
      restoreTimer = 0.001;
      pods[2].targetTilt = 0;
      pods[2].ledMat.color.copy(restoringColor);
      coreGlowMat.color.setHex(0xeab860);
      coreGlowMat.opacity = 0.28;
      return getState();
    }

    // V3: Continuous 0..1 pipeline scrubbing linked 1:1 to Chapter 3's vermilion slider!
    function setProgress(v) {
      const prevMode = mode;
      scrubProgress = THREE.MathUtils.clamp(v, 0, 1);
      if (scrubProgress < 0.48) {
        mode = "healthy";
        restoreTimer = 0;
        pods[0].targetTilt = pods[1].targetTilt = pods[2].targetTilt = 0;
        pods.forEach(p => p.ledMat.color.copy(healthyColor));
        coreGlowMat.color.setHex(0xd9a156);
        coreGlowMat.opacity = 0.14 + scrubProgress * 0.22;
      } else if (scrubProgress < 0.78) {
        mode = "fault";
        restoreTimer = 0;
        const f = THREE.MathUtils.smoothstep(scrubProgress, 0.48, 0.62);
        pods[2].targetTilt = -0.40 * f;
        pods[2].ledMat.color.copy(faultColor);
        pods[0].targetTilt = pods[1].targetTilt = 0;
        pods[0].ledMat.color.copy(healthyColor);
        pods[1].ledMat.color.copy(healthyColor);
        coreGlowMat.color.setHex(0xd95638);
        coreGlowMat.opacity = 0.26;
      } else {
        const u = THREE.MathUtils.smoothstep(scrubProgress, 0.78, 0.98);
        mode = u < 0.92 ? "restoring" : "healthy";
        pods[2].targetTilt = -0.40 * (1 - u);
        pods[2].ledMat.color.copy(restoringColor).lerp(healthyColor, u);
        restoreRing.scale.setScalar(0.55 + u * 1.15);
        restoreRingMat.opacity = Math.sin(u * Math.PI) * 0.80;
        coreGlowMat.color.setHex(0xeab860);
        coreGlowMat.opacity = 0.22;
      }
      return { ...getState(), modeChanged: prevMode !== mode };
    }

    function toggleFault() {
      return mode === "fault" ? restoreSnapshot() : injectFault();
    }

    function getState() {
      return {
        mode,
        progress: Number(scrubProgress.toFixed(3)),
        fold: Number(foldLevel.toFixed(3)),
        traceId: "iso-synth-03",
        affectedPods: mode === "fault" ? ["env-demo-03"] : [],
        healthyPods: mode === "fault" ? ["env-demo-01", "env-demo-02"] : ["env-demo-01", "env-demo-02", "env-demo-03"]
      };
    }

    function update(dt, elapsed) {
      if (!pivot.visible) return false;
      let dirty = false;
      const blend = 1 - Math.exp(-Math.min(dt, 0.05) * 10);
      const targetSpread = Math.sin(scrubProgress * Math.PI);
      if (Math.abs(layerSpread - targetSpread) > 0.0005) {
        layerSpread += (targetSpread - layerSpread) * blend;
        applyDepthLayout();
        dirty = true;
      }
      for (let i = 0; i < pods.length; i++) {
        const p = pods[i];
        const prev = p.tilt;
        p.tilt += (p.targetTilt - p.tilt) * blend;
        if (Math.abs(p.tilt - prev) > 0.0005) dirty = true;
        p.pivot.rotation.x = p.tilt;
      }
      if (mode === "fault") {
        const pulse = 0.72 + 0.28 * Math.sin(elapsed * 9.5);
        pods[2].ledMat.color.copy(faultColor).multiplyScalar(pulse);
      } else if (mode === "restoring" && restoreTimer > 0) {
        restoreTimer += dt;
        const u = Math.min(1, restoreTimer / 0.85);
        restoreRing.scale.setScalar(0.55 + u * 1.15);
        restoreRingMat.opacity = Math.sin(u * Math.PI) * 0.78;
        if (u >= 1) {
          mode = "healthy";
          restoreTimer = 0;
          restoreRingMat.opacity = 0;
          pods[2].ledMat.color.copy(healthyColor);
          coreGlowMat.color.setHex(0xd9a156);
          coreGlowMat.opacity = 0.16;
        }
        dirty = true;
      } else if (mode === "healthy") {
        restoreRingMat.opacity = 0;
      }
      return dirty;
    }

    return { group: pivot, hitTargets, setFold, setProgress, injectFault, restoreSnapshot, toggleFault, getState, update };
  }

  // X13: 3D Sculpted Cinnabar Craftsman Seal Stamp + GLSL Xuan-Paper Capillary Ink-Bleed
  // Reuses Wave-1 useExteriorShadow PBR program for the stone chop + 1 lightweight ShaderMaterial for ink bleed.
  export function buildCinnabarSeal(THREE) {
    const group = new THREE.Group();
    group.name = "cinnabar-craftsman-seal";
    group.visible = false;

    const sealCanvas = document.createElement("canvas");
    sealCanvas.width = 512;
    sealCanvas.height = 512;
    const sctx = sealCanvas.getContext("2d", { willReadFrequently: true });
    sctx.clearRect(0, 0, 512, 512);
    // Carved Zhuwen (vermilion relief) square artisan chop: 「工匠 / 造物」
    sctx.strokeStyle = "#b0261b";
    sctx.lineWidth = 26;
    sctx.lineJoin = "miter";
    sctx.strokeRect(30, 30, 452, 452);
    sctx.lineWidth = 6;
    sctx.strokeRect(56, 56, 400, 400);
    // Subtle hand-carved corner relief breaks for authentic stone-seal warmth
    sctx.clearRect(18, 128, 28, 18);
    sctx.clearRect(466, 362, 28, 20);
    sctx.clearRect(218, 18, 22, 26);
    sctx.clearRect(334, 466, 20, 26);
    // Central vertical hairline divider
    sctx.fillStyle = "#b0261b";
    sctx.fillRect(252, 74, 8, 364);
    sctx.textAlign = "center";
    sctx.textBaseline = "middle";
    sctx.font = "700 132px " + BOOK_SERIF;
    // Traditional right-to-left vertical chop layout: right col「工」「匠」, left col「造」「物」
    sctx.fillText("工", 352, 166);
    sctx.fillText("匠", 352, 344);
    sctx.fillText("造", 158, 166);
    sctx.fillText("物", 158, 344);
    // Fine artisanal mineral speckles carved out of strokes
    let rSeed = 314159;
    const rng = () => { rSeed = (Math.imul(rSeed, 1664525) + 1013904223) >>> 0; return rSeed / 4294967296; };
    for (let i = 0; i < 240; i++) {
      const rx = 26 + rng() * 460;
      const ry = 26 + rng() * 460;
      const sz = 2 + rng() * 5.5;
      sctx.clearRect(rx, ry, sz, sz * (0.5 + rng() * 0.9));
    }
    const sealTex = configureTex(THREE, new THREE.CanvasTexture(sealCanvas), 4, true);

    const bleedUniforms = {
      uMap: { value: sealTex },
      uBleed: { value: 0 },
      uOpacity: { value: 0 }
    };
    const inkMat = new THREE.ShaderMaterial({
      uniforms: bleedUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uBleed;
        uniform float uOpacity;
        varying vec2 vUv;
        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        void main() {
          // Xuan paper capillary fiber field: slight radial spread + directional paper grain seepage.
          float fiber = vnoise(vUv * vec2(34.0, 14.0)) * 0.65 + vnoise(vUv * 68.0) * 0.35;
          float bleedRadius = 0.012 * uBleed;
          vec4 c0 = texture2D(uMap, vUv);
          vec4 c1 = texture2D(uMap, vUv + vec2(bleedRadius, 0.0));
          vec4 c2 = texture2D(uMap, vUv - vec2(bleedRadius, 0.0));
          vec4 c3 = texture2D(uMap, vUv + vec2(0.0, bleedRadius));
          vec4 c4 = texture2D(uMap, vUv - vec2(0.0, bleedRadius));
          float halo = max(max(c1.a, c2.a), max(c3.a, c4.a));
          float dist = length((vUv - 0.5) * 1.414);
          float reveal = smoothstep(dist - 0.18, dist + 0.12, uBleed * 1.38 - fiber * 0.22);
          float seep = halo * smoothstep(0.32, 0.78, fiber) * 0.34 * uBleed;
          float alpha = clamp(c0.a * reveal + seep * reveal, 0.0, 1.0) * uOpacity;
          if (alpha < 0.01) discard;
          // Rich mineral cinnabar darkening subtly toward center while edges stay warm vermilion-paper blend.
          vec3 cinnabar = mix(vec3(0.76, 0.22, 0.16), vec3(0.62, 0.13, 0.09), c0.a * (0.65 + 0.35 * fiber));
          gl_FragColor = vec4(cinnabar, alpha * 0.90);
        }
      `
    });
    const inkMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), inkMat);
    inkMesh.rotation.x = -Math.PI / 2;
    inkMesh.position.y = 0.012;
    group.add(inkMesh);

    // 3D Carved Shoushan-stone chop + brass finial (reusing Wave-1 useExteriorShadow program — 0 new shaders!)
    const chopGroup = new THREE.Group();
    chopGroup.visible = false;
    const stoneMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0x3b2f28, roughness: 0.42, metalness: 0.14, envMapIntensity: 0.55
    }));
    const brassKnobMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xc99c54, roughness: 0.30, metalness: 0.78, envMapIntensity: 0.95
    }));
    const cinnabarFootMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xa7291e, roughness: 0.68, metalness: 0.04, envMapIntensity: 0.22
    }));
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.28), stoneMat);
    body.position.y = 0.24;
    body.castShadow = body.receiveShadow = true;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.025, 0.285), cinnabarFootMat);
    foot.position.y = 0.0125;
    foot.receiveShadow = true;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.042, 20), brassKnobMat);
    collar.position.y = 0.48;
    collar.receiveShadow = true;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.062, 18, 14), brassKnobMat);
    finial.position.y = 0.545;
    finial.castShadow = finial.receiveShadow = true;
    chopGroup.add(body, foot, collar, finial);
    group.add(chopGroup);

    const hitTargets = [inkMesh, body, finial];
    let phase = "hidden"; // "hidden" | "descending" | "pressing" | "lifting" | "stamped"
    let timer = 0;
    let onImpactCb = null;

    function stamp(instant = false, onImpact = null) {
      onImpactCb = onImpact;
      group.visible = true;
      if (instant) {
        phase = "stamped";
        timer = 0;
        bleedUniforms.uBleed.value = 1;
        bleedUniforms.uOpacity.value = 1;
        chopGroup.visible = false;
        return getState();
      }
      phase = "descending";
      timer = 0;
      bleedUniforms.uBleed.value = 0;
      bleedUniforms.uOpacity.value = 0;
      chopGroup.visible = true;
      chopGroup.position.set(0.04, 0.64, -0.04);
      chopGroup.rotation.set(0.08, -0.05, 0.06);
      return getState();
    }

    function hide() {
      phase = "hidden";
      timer = 0;
      group.visible = false;
      chopGroup.visible = false;
      bleedUniforms.uBleed.value = 0;
      bleedUniforms.uOpacity.value = 0;
    }

    function getState() {
      return {
        phase,
        bleed: Number(bleedUniforms.uBleed.value.toFixed(3)),
        visible: group.visible
      };
    }

    function update(dt) {
      if (phase === "hidden" || phase === "stamped") return false;
      const step = Math.min(dt, 0.05);
      timer += step;
      if (phase === "descending") {
        const u = Math.min(1, timer / 0.24);
        const ease = u * u * (3 - 2 * u);
        chopGroup.position.set(0.04 * (1 - ease), THREE.MathUtils.lerp(0.64, 0.015, ease), -0.04 * (1 - ease));
        chopGroup.rotation.set(0.08 * (1 - ease), -0.05 * (1 - ease), 0.06 * (1 - ease));
        if (u >= 1) {
          phase = "pressing";
          timer = 0;
          bleedUniforms.uOpacity.value = 1;
          onImpactCb?.();
          onImpactCb = null;
        }
        return true;
      }
      if (phase === "pressing") {
        const u = Math.min(1, timer / 0.20);
        chopGroup.position.y = 0.015 - Math.sin(u * Math.PI) * 0.006;
        bleedUniforms.uBleed.value = u * 0.65;
        if (u >= 1) {
          phase = "lifting";
          timer = 0;
        }
        return true;
      }
      if (phase === "lifting") {
        const u = Math.min(1, timer / 0.34);
        const ease = 1 - Math.pow(1 - u, 3);
        chopGroup.position.set(0.06 * ease, THREE.MathUtils.lerp(0.015, 0.72, ease), -0.05 * ease);
        chopGroup.rotation.set(-0.06 * ease, 0.04 * ease, -0.07 * ease);
        bleedUniforms.uBleed.value = THREE.MathUtils.lerp(0.65, 1.0, ease);
        if (u >= 1) {
          phase = "stamped";
          chopGroup.visible = false;
          bleedUniforms.uBleed.value = 1;
        }
        return true;
      }
      return false;
    }

    return { group, hitTargets, stamp, hide, getState, update };
  }

  // Helper: Draw subtle die-cut mountain/valley fold crease legend on flat origami apron
  function makeDieCutApronTex(THREE, labelText) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 128;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.clearRect(0, 0, 512, 128);
    // Dashed valley-fold crease line
    ctx.strokeStyle = "rgba(128, 92, 52, 0.62)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(22, 34); ctx.lineTo(490, 34);
    ctx.stroke();
    // Dash-dot mountain-fold line
    ctx.strokeStyle = "rgba(156, 114, 62, 0.45)";
    ctx.setLineDash([18, 6, 3, 6]);
    ctx.beginPath();
    ctx.moveTo(46, 56); ctx.lineTo(466, 56);
    ctx.stroke();
    ctx.setLineDash([]);
    // Corner die-cut crop marks
    ctx.strokeStyle = "rgba(116, 80, 44, 0.72)";
    ctx.lineWidth = 2;
    for (const [cx, sx] of [[22, 1], [490, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx, 20); ctx.lineTo(cx, 48);
      ctx.moveTo(cx, 34); ctx.lineTo(cx + sx * 16, 34);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(104, 72, 42, 0.82)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 16px ui-monospace, Consolas, monospace";
    ctx.fillText(labelText, 256, 94);
    return configureTex(THREE, new THREE.CanvasTexture(c), 4, true);
  }

  // X10 + V3: Chapter 4 4-Layer Concentric Laser-Cut Halftone Paper Tunnel ("Shape of Learning" style)
  // + Illuminated Focal Core + 3 Interactive Project Cards scrubbed 1:1 by the on-page vermilion slider.
  // Reuses Wave-1 useExteriorShadow PBR program (0 new PBR shaders!).
  export function buildChapter4NotebookStand(THREE) {
    const pivot = new THREE.Group();
    pivot.name = "chapter4-notebook-stand";
    pivot.visible = false;

    const layerMats = [
      [0xf5e8d0, 0x45311c, 0.16],
      [0xdcc39b, 0x362413, 0.12],
      [0xc09f74, 0x2b1c0e, 0.10],
      [0x8f7152, 0x22160b, 0.08]
    ].map(([hex, em, ei]) => useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: hex, roughness: 0.76, metalness: 0.04, envMapIntensity: 0.32, emissive: em, emissiveIntensity: ei
    })));
    const brassTabMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xd6a85a, roughness: 0.30, metalness: 0.76, envMapIntensity: 0.88, emissive: 0x3d2a0d, emissiveIntensity: 0.10
    }));
    const vermilionMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xb02e16, roughness: 0.54, metalness: 0.06, envMapIntensity: 0.30, emissive: 0x2a0903, emissiveIntensity: 0.12
    }));

    const makeCardFaceTex = (num, title, line1, line2, tag) => {
      const c = document.createElement("canvas");
      c.width = 512; c.height = 384;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      const grad = ctx.createLinearGradient(0, 0, 512, 384);
      grad.addColorStop(0, "#faf3e4");
      grad.addColorStop(1, "#e8d8bc");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 384);
      ctx.strokeStyle = "#a6341c";
      ctx.lineWidth = 5;
      ctx.strokeRect(16, 16, 480, 352);
      ctx.strokeStyle = "rgba(138, 98, 52, 0.28)";
      ctx.lineWidth = 1.5;
      for (let y = 176; y <= 316; y += 34) {
        ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(476, y); ctx.stroke();
      }
      ctx.fillStyle = "#a6341c";
      ctx.font = "700 24px ui-monospace, Consolas, monospace";
      ctx.fillText(num + "  ·  " + tag, 38, 62);
      ctx.fillStyle = "#17100a";
      ctx.font = "700 42px " + BOOK_SERIF;
      ctx.fillText(title, 38, 128);
      ctx.fillStyle = "#2b1e14";
      ctx.font = "600 26px " + BOOK_SERIF;
      ctx.fillText(line1, 38, 208);
      ctx.fillText(line2, 38, 254);
      ctx.fillStyle = "rgba(116, 74, 38, 0.82)";
      ctx.font = "700 18px ui-monospace, Consolas, monospace";
      ctx.fillText("PULL SLIDER · 拖拽下方红签切换焦点", 38, 338);
      return configureTex(THREE, new THREE.CanvasTexture(c), 4, true);
    };

    // Base plinth & die-cut crease apron
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.020, 0.56), layerMats[2]);
    plinth.position.set(0, 0.010, -0.22);
    plinth.castShadow = plinth.receiveShadow = true;
    pivot.add(plinth);

    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(1.98, 0.24),
      new THREE.MeshBasicMaterial({ map: makeDieCutApronTex(THREE, "HALFTONE TUNNEL - - -  ·  4-LAYER DIE-CUT 04"), transparent: true, depthWrite: false })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, 0.023, 0.13);
    pivot.add(apron);

    // 4 Concentric Circular-Arch Perforated Halftone Paper-Cut Layers
    const archSpecs = [
      { w: 2.08, h: 1.44, cy: 0.72, r: 0.56, z: 0.00, dotRings: [[0.70, 16, 0.032], [0.84, 16, 0.020]] },
      { w: 1.90, h: 1.32, cy: 0.70, r: 0.47, z: -0.14, dotRings: [[0.60, 14, 0.028], [0.74, 14, 0.018]] },
      { w: 1.72, h: 1.20, cy: 0.68, r: 0.39, z: -0.28, dotRings: [[0.51, 12, 0.024]] },
      { w: 1.54, h: 1.08, cy: 0.66, r: 0.32, z: -0.42, dotRings: [[0.43, 10, 0.020]] }
    ];
    const tunnelLayers = [];
    const hitTargets = [];
    archSpecs.forEach((sp, idx) => {
      const dots = [];
      sp.dotRings.forEach(([ringR, count, dotR], rIdx) => {
        const phase = (idx * 0.35 + rIdx * 0.5) * (Math.PI * 2 / count);
        for (let i = 0; i < count; i++) {
          const a = phase + (i / count) * Math.PI * 2;
          dots.push([Math.cos(a) * ringR, sp.cy + Math.sin(a) * ringR, dotR]);
        }
      });
      // Corner halftone cascades filling the four upper/lower corners cleanly
      for (const sx of [-1, 1]) {
        dots.push([sx * (sp.w * 0.42), sp.h - 0.14, 0.024]);
        dots.push([sx * (sp.w * 0.36), sp.h - 0.12, 0.016]);
        dots.push([sx * (sp.w * 0.42), 0.16, 0.022]);
      }
      const grp = new THREE.Group();
      grp.position.set(0, 0.018, sp.z);
      const geo = makePerforatedFrameGeo(THREE, sp.w, sp.h, { type: "circle", cx: 0, cy: sp.cy, r: sp.r }, dots, 0.024);
      const mesh = new THREE.Mesh(geo, layerMats[idx]);
      mesh.castShadow = mesh.receiveShadow = true;
      grp.add(mesh);
      // Brushed-brass hairline aperture bezel on front halftone portal for sculptural contrast
      if (idx === 0) {
        const bezel = new THREE.Mesh(new THREE.TorusGeometry(sp.r + 0.008, 0.011, 12, 48), brassTabMat);
        bezel.position.set(0, sp.cy, 0.014);
        bezel.receiveShadow = true;
        grp.add(bezel);
      }
      pivot.add(grp);
      tunnelLayers.push({ group: grp, baseZ: sp.z, idx });
      hitTargets.push(mesh);
    });

    // Glowing brass-vermilion focal lantern ring seated inside the deepest circular halftone aperture
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(0, 0.68, -0.48);
    const lanternBackMat = new THREE.MeshBasicMaterial({
      color: 0xd96b34, transparent: true, opacity: 0.24, depthWrite: false, toneMapped: false
    });
    const lanternBack = new THREE.Mesh(new THREE.CircleGeometry(0.42, 36), lanternBackMat);
    lanternGroup.add(lanternBack);
    const lanternRingMat = new THREE.MeshBasicMaterial({
      color: 0xf4c672, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const lanternRing = new THREE.Mesh(new THREE.RingGeometry(0.305, 0.335, 40), lanternRingMat);
    lanternRing.position.z = 0.01;
    lanternGroup.add(lanternRing);
    pivot.add(lanternGroup);

    // 3 Crisp Interactive Project Folio Cards gliding through the illuminated halftone aperture
    const specs = [
      { num: "01", title: "星球大战练习", line1: "Python + Pygame 入门实战", line2: "暂停状态机与窗口失焦保护", tag: "PYGAME" },
      { num: "02", title: "AI 工作流笔记", line1: "连续对话与异步任务编排", line2: "多角色协作与检查点设计", tag: "WORKFLOW" },
      { num: "03", title: "雨酱 · DeepSeek", line1: "提示词拆解与结构化评测", line2: "轻量工具链迭代实验记录", tag: "PROMPT" }
    ];

    const cards = [];
    const cardGeo = new THREE.BoxGeometry(0.70, 0.52, 0.020);
    const tabGeo = new THREE.BoxGeometry(0.24, 0.056, 0.024);
    const faceGeo = new THREE.PlaneGeometry(0.66, 0.48);

    specs.forEach((sp, idx) => {
      const holder = new THREE.Group();
      const board = new THREE.Mesh(cardGeo, idx === 1 ? layerMats[0] : layerMats[1]);
      board.position.y = 0.26;
      board.castShadow = board.receiveShadow = true;
      holder.add(board);

      const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({
        map: makeCardFaceTex(sp.num, sp.title, sp.line1, sp.line2, sp.tag)
      }));
      face.position.set(0, 0.26, 0.012);
      holder.add(face);

      const tab = new THREE.Mesh(tabGeo, idx === 0 ? vermilionMat : brassTabMat);
      tab.position.set((idx - 1) * 0.14, 0.54, 0);
      tab.castShadow = tab.receiveShadow = true;
      holder.add(tab);

      pivot.add(holder);
      cards.push({ id: sp.num, title: sp.title, holder, curX: 0, curY: 0.40, curZ: -0.22, curRotY: 0 });
      hitTargets.push(board, face, tab);
    });

    let activeIdx = 0;
    let scrubProgress = 0;
    let displayFocus = 0;
    let foldLevel = 0;

    function layoutTunnelAndCards() {
      const spread = 1 + Math.sin(scrubProgress * Math.PI) * 0.22;
      for (let i = 0; i < tunnelLayers.length; i++) {
        const l = tunnelLayers[i];
        l.group.position.z = l.baseZ * foldLevel * spread;
        l.group.position.x = (displayFocus - 1) * -0.045 * i * foldLevel;
      }
      lanternGroup.position.z = -0.48 * foldLevel * spread;
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        const offset = i - displayFocus;
        const abs = Math.abs(offset);
        // Keep flanking cards strictly inside the outer 2.08 frame footprint (never poking past +/-1.04!)
        c.holder.visible = abs < 1.32;
        const tx = THREE.MathUtils.clamp(offset * 0.44, -0.54, 0.54);
        const ty = 0.43 - abs * 0.06;
        const tz = (-0.18 - abs * 0.16) * foldLevel * spread;
        const sc = Math.max(0.62, 1 - abs * 0.26);
        c.holder.position.set(tx, ty * foldLevel + 0.02, tz);
        c.holder.rotation.set(0.05 * (1 - Math.min(1, abs)), -offset * 0.22, 0);
        c.holder.scale.setScalar(sc);
      }
    }

    function setFold(ratio) {
      foldLevel = THREE.MathUtils.clamp(ratio, 0, 1);
      pivot.visible = foldLevel > 0.002;
      if (!pivot.visible) return;
      const openTilt = -0.32;
      pivot.rotation.x = FOLDED_ANGLE + foldLevel * (openTilt - FOLDED_ANGLE);
      layoutTunnelAndCards();
    }

    function selectCard(idx) {
      activeIdx = ((idx % cards.length) + cards.length) % cards.length;
      scrubProgress = activeIdx / Math.max(1, cards.length - 1);
      return getState();
    }

    function setProgress(v) {
      scrubProgress = THREE.MathUtils.clamp(v, 0, 1);
      activeIdx = Math.round(scrubProgress * (cards.length - 1));
      return getState();
    }

    function cycleCard() {
      return selectCard(activeIdx + 1);
    }

    function getState() {
      return {
        activeIndex: activeIdx,
        activeTitle: cards[activeIdx]?.title || "",
        progress: Number(scrubProgress.toFixed(3)),
        fold: Number(foldLevel.toFixed(3))
      };
    }

    function update(dt, elapsed = 0) {
      if (!pivot.visible) return false;
      const targetFocus = scrubProgress * (cards.length - 1);
      const blend = 1 - Math.exp(-Math.min(dt, 0.05) * 11);
      const prev = displayFocus;
      displayFocus += (targetFocus - displayFocus) * blend;
      const pulse = 0.22 + 0.08 * Math.sin(elapsed * 2.4);
      lanternBackMat.opacity = pulse;
      lanternRing.scale.setScalar(1 + 0.025 * Math.sin(elapsed * 2.4));
      if (Math.abs(displayFocus - prev) > 0.0005) {
        layoutTunnelAndCards();
        return true;
      }
      layoutTunnelAndCards();
      return false;
    }

    return { group: pivot, hitTargets, setFold, setProgress, selectCard, cycleCard, getState, update };
  }

  // X10 + V3: Chapter 5 Stepped Origami Milestones + Perforated Filigree Spire Tower ("Paper city" style)
  // Mounted strictly inside Ch5 left-page lower open margin with zero text overlap!
  export function buildChapter5TimelineSteps(THREE) {
    const pivot = new THREE.Group();
    pivot.name = "chapter5-timeline-steps";
    pivot.visible = false;

    const creamMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xf4e6cc, roughness: 0.76, metalness: 0.04, envMapIntensity: 0.32, emissive: 0x422f1a, emissiveIntensity: 0.15
    }));
    const kraftMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xd4b68c, roughness: 0.75, metalness: 0.06, envMapIntensity: 0.30, emissive: 0x302010, emissiveIntensity: 0.12
    }));
    const walnutMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0x8a6f54, roughness: 0.72, metalness: 0.10, envMapIntensity: 0.34, emissive: 0x22160c, emissiveIntensity: 0.09
    }));
    const brassCapMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xd8aa58, roughness: 0.30, metalness: 0.78, envMapIntensity: 0.90, emissive: 0x3f2b0d, emissiveIntensity: 0.10
    }));
    const vermilionMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xb02e16, roughness: 0.54, metalness: 0.06, envMapIntensity: 0.28, emissive: 0x2a0903, emissiveIntensity: 0.12
    }));

    const makeStepPlaqueTex = (date, label, dark = false) => {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 160;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.fillStyle = dark ? "#2a1e16" : "#f7efe0";
      ctx.fillRect(0, 0, 256, 160);
      ctx.strokeStyle = dark ? "#dfa955" : "#a6341c";
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, 240, 144);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = dark ? "#f0c87c" : "#a6341c";
      ctx.font = "700 28px ui-monospace, Consolas, monospace";
      ctx.fillText(date, 128, 56);
      ctx.fillStyle = dark ? "#fbf2e1" : "#1b120b";
      ctx.font = "700 26px " + BOOK_SERIF;
      ctx.fillText(label, 128, 108);
      return configureTex(THREE, new THREE.CanvasTexture(c), 4, true);
    };

    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(1.92, 0.22),
      new THREE.MeshBasicMaterial({ map: makeDieCutApronTex(THREE, "VALLEY FOLD - - -  ·  MILESTONE SPIRE 05"), transparent: true, depthWrite: false })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, 0.022, 0.12);
    pivot.add(apron);

    const tiers = [
      { date: "2026.09", label: "Python 启程", h: 0.22, mat: creamMat, dark: false },
      { date: "2026.11", label: "边缘产品线", h: 0.31, mat: kraftMat, dark: false },
      { date: "2026.12", label: "隔离架构原型", h: 0.41, mat: walnutMat, dark: true },
      { date: "V3.0", label: "纸艺机关影院", h: 0.51, mat: walnutMat, dark: true }
    ];

    const steps = [];
    const hitTargets = [];
    tiers.forEach((t, idx) => {
      const holder = new THREE.Group();
      const x = -0.78 + idx * 0.40;
      const z = -0.04 - idx * 0.035;
      holder.position.set(x, 0, z);
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.35, t.h, 0.13), t.mat);
      block.position.y = t.h * 0.5;
      block.castShadow = block.receiveShadow = true;
      holder.add(block);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.022, 0.15), idx === 3 ? vermilionMat : creamMat);
      cap.position.y = t.h + 0.011;
      cap.castShadow = cap.receiveShadow = true;
      holder.add(cap);
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(0.31, 0.17),
        new THREE.MeshBasicMaterial({ map: makeStepPlaqueTex(t.date, t.label, t.dark) })
      );
      plaque.position.set(0, Math.min(t.h * 0.52, t.h - 0.10), 0.068);
      holder.add(plaque);
      pivot.add(holder);
      steps.push({ date: t.date, label: t.label, holder, liftY: 0 });
      hitTargets.push(block, cap, plaque);
    });

    // V3 NEW: Laser-Cut Perforated Origami Filigree Spire Tower ("Paper city" aesthetic)
    // Placed strictly in Ch5 left-page lower-right open corner so its perforated lattice shadow sweeps cleanly across the parchment!
    const spireGroup = new THREE.Group();
    spireGroup.position.set(0.84, 0, -0.14);
    const makeSpireFinGeo = () => {
      const s = new THREE.Shape();
      s.moveTo(-0.14, 0);
      s.lineTo(0.14, 0);
      s.lineTo(0.11, 0.24);
      s.lineTo(0.13, 0.26);
      s.lineTo(0.085, 0.48);
      s.lineTo(0.10, 0.50);
      s.lineTo(0.045, 0.72);
      s.lineTo(0, 0.80);
      s.lineTo(-0.045, 0.72);
      s.lineTo(-0.10, 0.50);
      s.lineTo(-0.085, 0.48);
      s.lineTo(-0.13, 0.26);
      s.lineTo(-0.11, 0.24);
      s.closePath();
      // Perforated vertical filigree dot + arch windows through the spire body
      for (const [hx, hy, hr] of [
        [0, 0.12, 0.036],
        [-0.065, 0.12, 0.016], [0.065, 0.12, 0.016],
        [0, 0.34, 0.030],
        [-0.052, 0.34, 0.014], [0.052, 0.34, 0.014],
        [0, 0.56, 0.022]
      ]) {
        const p = new THREE.Path();
        for (let k = 0; k < 10; k++) {
          const a = -(k / 10) * Math.PI * 2;
          const px = hx + Math.cos(a) * hr, py = hy + Math.sin(a) * hr;
          if (k === 0) p.moveTo(px, py); else p.lineTo(px, py);
        }
        p.closePath();
        s.holes.push(p);
      }
      const geo = new THREE.ExtrudeGeometry(s, {
        depth: 0.018, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.002, bevelSegments: 1, curveSegments: 1
      });
      geo.translate(0, 0, -0.009);
      return geo;
    };
    const finGeo = makeSpireFinGeo();
    const finA = new THREE.Mesh(finGeo, creamMat);
    finA.castShadow = finA.receiveShadow = true;
    spireGroup.add(finA);
    const finB = new THREE.Mesh(finGeo, kraftMat);
    finB.rotation.y = Math.PI / 2;
    finB.castShadow = finB.receiveShadow = true;
    spireGroup.add(finB);
    // Stepped origami spire cornice rings + turned brass finial needle
    const collar1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.24), brassCapMat);
    collar1.position.y = 0.25;
    collar1.castShadow = collar1.receiveShadow = true;
    spireGroup.add(collar1);
    const collar2 = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.016, 0.17), vermilionMat);
    collar2.position.y = 0.49;
    collar2.castShadow = collar2.receiveShadow = true;
    spireGroup.add(collar2);
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.016, 0.12, 12), brassCapMat);
    needle.position.y = 0.85;
    needle.castShadow = true;
    spireGroup.add(needle);
    pivot.add(spireGroup);
    hitTargets.push(finA, finB, collar1, collar2);

    let activeStep = 3;
    let foldLevel = 0;

    function setFold(ratio) {
      foldLevel = THREE.MathUtils.clamp(ratio, 0, 1);
      pivot.visible = foldLevel > 0.002;
      if (!pivot.visible) return;
      const openTilt = -0.32;
      pivot.rotation.x = FOLDED_ANGLE + foldLevel * (openTilt - FOLDED_ANGLE);
    }

    function cycleStep() {
      activeStep = (activeStep + 1) % steps.length;
      return getState();
    }

    function getState() {
      const s = steps[activeStep];
      return { activeIndex: activeStep, date: s.date, label: s.label, fold: Number(foldLevel.toFixed(3)) };
    }

    function update(dt) {
      if (!pivot.visible) return false;
      let dirty = false;
      const blend = 1 - Math.exp(-Math.min(dt, 0.05) * 10);
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        const target = i === activeStep ? 0.055 : 0;
        const prev = s.liftY;
        s.liftY += (target - s.liftY) * blend;
        if (Math.abs(s.liftY - prev) > 0.0005) dirty = true;
        s.holder.position.y = s.liftY;
      }
      return dirty;
    }

    return { group: pivot, hitTargets, setFold, cycleStep, getState, update };
  }
