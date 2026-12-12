import { engrave, plateLibrary, retainStock } from "./book-engraving.js";
import { register, lotus, blossomBough, brackets } from "./book-reliefs.js";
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
    const size = canvas.width = canvas.height = 1536;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const width = FRAME_WIDTH + .10;
    const height = FRAME_HEIGHT + .10;
    const paper = ctx.createLinearGradient(0, size * .04, size, size * .96);
    paper.addColorStop(0, "#fbf7ee");
    paper.addColorStop(.36, "#f4ede0");
    paper.addColorStop(.72, "#eadfcd");
    paper.addColorStop(1, "#ddd0ba");
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, size, size);
    // Whisper-fine museum cotton-paper texture + subtle hinge contact crease near bottom fold (y = 0)
    ctx.fillStyle = "rgba(116, 94, 68, .022)";
    for (let y = 0; y < size; y += 7) ctx.fillRect(0, y, size, 1);
    const hingeGrad = ctx.createLinearGradient(0, size * .90, 0, size);
    hingeGrad.addColorStop(0, "rgba(74, 46, 22, 0)");
    hingeGrad.addColorStop(1, "rgba(62, 36, 16, .16)");
    ctx.fillStyle = hingeGrad;
    ctx.fillRect(0, size * .90, size, size * .10);
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = .20;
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

    // V5 National-Treasure Heritage Finishing: restrained antique-gold silk inlay along inner window sill
    // & outer stepped frame + 4 finely carved Ruyi cloud corner brackets (故宫隔扇金丝回纹与如意角花)
    ctx.save();
    ctx.strokeStyle = "rgba(172, 126, 52, .56)";
    ctx.lineWidth = .0054;
    const goldInner = [[-halfWin - .019, winBot - .019], [halfWin + .019, winBot - .019],
      [halfWin + .019, winTop + .019], [-halfWin - .019, winTop + .019]];
    ctx.beginPath(); tracePoly(goldInner); ctx.stroke();
    // Subtle gold hairline meander fretwork ticks hugging the inner window sill
    ctx.strokeStyle = "rgba(164, 118, 48, .38)";
    ctx.lineWidth = .0032;
    ctx.beginPath();
    const fretStep = .072;
    for (let fx = -halfWin + .04; fx < halfWin - .04; fx += fretStep) {
      ctx.moveTo(fx, winBot - .031); ctx.lineTo(fx + .034, winBot - .031); ctx.lineTo(fx + .034, winBot - .022);
      ctx.moveTo(fx, winTop + .031); ctx.lineTo(fx + .034, winTop + .031); ctx.lineTo(fx + .034, winTop + .022);
    }
    for (let fy = winBot + .04; fy < winTop - .04; fy += fretStep) {
      ctx.moveTo(-halfWin - .031, fy); ctx.lineTo(-halfWin - .031, fy + .034); ctx.lineTo(-halfWin - .022, fy + .034);
      ctx.moveTo(halfWin + .031, fy); ctx.lineTo(halfWin + .031, fy + .034); ctx.lineTo(halfWin + .022, fy + .034);
    }
    ctx.stroke();
    // Carved Ruyi cloud spandrel accents in all 4 stepped corner shoulders
    ctx.strokeStyle = "rgba(154, 108, 44, .46)";
    ctx.lineWidth = .0038;
    for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const cx = sx * (xOut - .118);
      const cy = sy > 0 ? hOut - .118 : .118;
      ctx.beginPath();
      ctx.arc(cx, cy, .026, 0, Math.PI * 2);
      ctx.moveTo(cx - sx * .038, cy); ctx.quadraticCurveTo(cx, cy + sy * .042, cx + sx * .038, cy);
      ctx.stroke();
    }
    ctx.restore();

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

  // One indexed relief for both the cloisonné flowers and the scrolling stems.
  // Local roots keep each petal attached during the fold and reverse turn.
  // Three's depth pass otherwise sees unbent petals and static escapement wheels.
  function movingCaster(T,mesh) {
    const source=mesh.material;
    const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
    depth.customProgramCacheKey=()=>mesh.name+"|animated-depth";
    depth.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,source.uniforms);
      shader.vertexShader="varying vec2 vHighPrecisionZW;\n"+source.vertexShader.replace(
        /gl_Position\s*=[^;]+;/g,"$& vHighPrecisionZW=gl_Position.zw;");
    };
    mesh.customDepthMaterial=depth;
    mesh.castShadow=true;
  }
  // Vol 1: Asymmetrical frame-breaking orbital vortex astrolabes + 3D twisting calligraphic gilded ribbons (zero rigid boxes, zero flowers).
  function createFloralRelief(THREE, lamp) {
    const positions = [], roots = [], details = [], indices = [];
    function strip(steps, across, sample) {
      for (let i = 0; i <= steps; i++) {
        for (let j = 0; j <= across; j++) {
          const k = positions.length / 3, prev = k - across - 1;
          sample(i / steps, j / across * 2 - 1);
          if (i && j) indices.push(prev-1, prev, k, prev-1, k, k-1);
        }
      }
    }
    // 3D calligraphic ribbon with organic thick-thin brush taper & axial twist that draws progressively along t!
    function fluidRibbon(ctrlPts, maxW, twist, delayStart, delaySpan, kind, segs = 68) {
      const curve = new THREE.CubicBezierCurve3(...ctrlPts.map(p => new THREE.Vector3(...p)));
      const pts = curve.getSpacedPoints(segs);
      const fr = curve.computeFrenetFrames(segs, false);
      strip(segs, 4, (t, v) => {
        const idx = Math.min(segs, Math.round(t * segs));
        const pt = pts[idx], n = fr.normals[idx], b = fr.binormals[idx];
        const brush = Math.pow(Math.sin(Math.PI * t), 0.58) * (0.72 + 0.28 * Math.sin(t * Math.PI * 3.0 + .4));
        const w = maxW * brush * v;
        const a = t * twist + Math.sin(t * Math.PI * 2) * .35;
        const dx = n.x * Math.cos(a) + b.x * Math.sin(a);
        const dy = n.y * Math.cos(a) + b.y * Math.sin(a);
        const dz = n.z * Math.cos(a) + b.z * Math.sin(a);
        positions.push(pt.x + dx * w, pt.y + dy * w, pt.z + dz * w + .005 * (1 - v * v));
        roots.push(pt.x, pt.y, pt.z);
        details.push(delayStart + t * delaySpan, t, v, kind);
      });
    }
    // Tilted eccentric elliptical orbital ring (rotates organically in shader with Volvelle dial!)
    function orbitEllipse(cx, cy, cz, rx, ry, tilt, halfW, lift, delay, kind, segs = 56) {
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      strip(segs, 2, (t, v) => {
        const a = t * Math.PI * 2;
        const swell = 0.72 + 0.28 * Math.sin(a * 2.0 + .6);
        const lx = (rx + halfW * swell * v) * Math.cos(a);
        const ly = (ry + halfW * swell * v) * Math.sin(a);
        const px = cx + lx * ct - ly * st;
        const py = cy + lx * st + ly * ct;
        const pz = cz + lift * Math.sin(a + tilt) + .006 * (1 - v * v);
        positions.push(px, py, pz);
        roots.push(cx, cy, cz);
        details.push(delay, t, v, kind);
      });
    }
    // Bronzeware cloud-scroll spiral (青铜云雷涡纹) uncoiling organically out from a vortex core
    function spiralScroll(cx, cy, cz, r0, r1, turns, phase, maxW, delay, kind, segs = 52) {
      strip(segs, 2, (t, v) => {
        const a = phase + t * turns * Math.PI * 2;
        const r = r0 + (r1 - r0) * Math.pow(t, 0.85);
        const taper = Math.pow(Math.sin(Math.PI * Math.min(1, t * .96 + .04)), 0.65);
        const w = maxW * taper * v;
        const px = cx + (r + w) * Math.cos(a);
        const py = cy + (r + w) * Math.sin(a);
        const pz = cz + .032 * Math.sin(Math.PI * t) + .005 * (1 - v * v);
        positions.push(px, py, pz);
        roots.push(cx, cy, cz);
        details.push(delay + t * .22, t, v, kind);
      });
    }
    function jewelDisc(cx, cy, cz, radius, lift, delay, kind, segs = 24) {
      strip(segs, 2, (t, v) => {
        const a = t * Math.PI * 2;
        const r = radius * (v + 1) * 0.5;
        positions.push(cx + r * Math.cos(a), cy + r * Math.sin(a), cz + lift * (1 - (r / Math.max(1e-4, radius)) ** 2));
        roots.push(cx, cy, cz);
        details.push(delay, t, v, kind);
      });
    }

    // 1. Primary Dramatic Orbital Vortex — Lower-Left (breaks organically past the bottom-left corner!)
    const lx = -1.03, ly = .25, lz = .062;
    orbitEllipse(lx, ly, lz, .275, .175, .42, .016, .028, .22, 2, 60);
    orbitEllipse(lx, ly, lz + .018, .215, .135, -.58, .012, .022, .28, 3, 52);
    orbitEllipse(lx, ly, lz + .008, .148, .148, .0, .022, .008, .25, 1, 44);
    spiralScroll(lx, ly, lz + .022, .042, .305, 1.35, .6, .018, .32, 0, 56);
    spiralScroll(lx, ly, lz + .015, .055, .245, -1.15, 3.6, .013, .36, 1, 48);
    jewelDisc(lx, ly, lz + .046, .042, .016, .42, 4, 24);
    jewelDisc(lx, ly, lz + .062, .015, .009, .46, 5, 16);

    // 2. Companion Asymmetrical Orbital Crest — Upper-Right (breaks boldly above upper-right skyline!)
    const rx = 1.03, ry = 2.02, rz = .064;
    orbitEllipse(rx, ry, rz, .248, .152, -.46, .015, .026, .30, 3, 56);
    orbitEllipse(rx, ry, rz + .016, .185, .112, .64, .011, .020, .36, 2, 48);
    orbitEllipse(rx, ry, rz + .006, .122, .122, 0, .019, .008, .33, 1, 40);
    spiralScroll(rx, ry, rz + .020, .036, .265, 1.25, 2.2, .016, .40, 0, 52);
    jewelDisc(rx, ry, rz + .044, .036, .014, .48, 4, 22);
    jewelDisc(rx, ry, rz + .058, .013, .008, .52, 5, 16);

    // 3. Secondary Delicate Accent Nodes (Upper-Left & Lower-Right — intentionally smaller & asymmetric for rhythm!)
    orbitEllipse(-1.01, 2.03, .048, .125, .082, .72, .010, .016, .38, 2, 36);
    spiralScroll(-1.01, 2.03, .056, .024, .155, 1.05, 1.2, .012, .42, 0, 36);
    orbitEllipse(1.01, .21, .048, .132, .086, -.65, .010, .016, .42, 3, 36);
    spiralScroll(1.01, .21, .056, .024, .162, -1.05, 4.1, .012, .46, 0, 36);

    // 4. Sweeping 3D Twisting Calligraphic Gilded & Ink Ribbons (飞白流金丝带 — organically weaving around & breaking the frame!)
    // Ribbon A: Sweeps up from Lower-Left vortex, bows out past left margin, crests across Top-Left toward center
    fluidRibbon([[-1.04, .28, .062], [-1.26, .94, .152], [-1.14, 1.78, .135], [-.24, 2.18, .072]], .042, 2.1, .16, .52, 0, 72);
    fluidRibbon([[-.96, .34, .048], [-1.14, .98, .105], [-.98, 1.68, .092], [-.42, 2.06, .052]], .024, -1.4, .24, .46, 1, 56);
    // Ribbon B: Sweeps down from Upper-Right crest, bows past right margin, glides along lower-right toward bottom-center
    fluidRibbon([[1.05, 1.98, .064], [1.26, 1.32, .148], [1.14, .48, .126], [.26, .08, .068]], .040, -2.0, .24, .54, 0, 72);
    fluidRibbon([[.96, 1.92, .048], [1.14, 1.28, .102], [.98, .56, .088], [.44, .18, .050]], .023, 1.3, .32, .46, 1, 56);
    // Ribbon C: Top sweeping gold calligraphic arc bridging Top-Left to Upper-Right crest
    fluidRibbon([[-.68, 2.12, .056], [-.10, 2.28, .118], [.52, 2.16, .106], [1.02, 2.03, .064]], .028, 1.5, .36, .42, 5, 52);
    // Ribbon D: Bottom counter-sweep bridging Lower-Left vortex to Lower-Right anchor
    fluidRibbon([[-1.01, .24, .058], [-.44, .06, .112], [.22, .14, .098], [.98, .21, .054]], .026, -1.5, .40, .42, 5, 52);

    // 5. Delicate Orbital Golden Stardust Motes drifting off the broken frame crests
    for (let j = 0; j < 7; j++) {
      const side = j % 2 === 0 ? 1 : -1;
      const sx = side > 0 ? rx : -1.01;
      const sy = side > 0 ? ry : 2.03;
      strip(4, 2, (t, v) => {
        const prof = Math.sin(Math.PI * t);
        positions.push(sx + (t - .5) * .036, sy + v * .011 * prof, .115 + .004 * (1 - v * v));
        roots.push(sx, sy, .11);
        details.push((j + (side > 0 ? .35 : 0)) / 7, t, v, 6);
      });
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("rootPoint", new THREE.Float32BufferAttribute(roots, 3));
    geometry.setAttribute("detail", new THREE.Float32BufferAttribute(details, 4));
    geometry.setIndex(indices);
    const season = { value: 0 }, progress = { value: 0 }, lightTime = { value: 0 }, dial = { value: 0 };
    const cursor = { value: new THREE.Vector3(0, 0, 0) };
    const material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      extensions: { derivatives: true },
      uniforms: { progress, lightTime, cursor, dial, season, lampPoint: { value: lamp.position }, lampTint: { value: lamp.color } },
      vertexShader: `
        attribute vec3 rootPoint;
        attribute vec4 detail;
        uniform float lightTime;
        uniform float dial, season;
        uniform vec3 cursor;
        uniform float progress;
        mat2 spin(float a) { float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
        varying vec3 petalWorld;
        varying vec4 motif;
        varying float gleam;
        void main() {
          float p = smoothstep(detail.x, detail.x + .20, progress);
          vec4 ndc = projectionMatrix * modelViewMatrix * vec4(rootPoint, 1.);
          vec2 d = (ndc.xy / max(.1, ndc.w) - cursor.xy) * vec2(1.56, 1.);
          float touch = cursor.z * (1. - smoothstep(.025, .38, length(d)));
          float kind = detail.w;
          vec3 delta = position - rootPoint;
          vec2 local = rootPoint.xy - vec2(0., 1.12);
          vec2 ray = vec2(sin(dial), cos(dial));
          float focus = smoothstep(.76, .999, dot(ray, local / max(.001, length(local))));
          float turning = smoothstep(.02, .24, abs(dial));
          // Orbital rings (kind 2 & 3) counter-rotate gracefully with Volvelle dial & gentle celestial drift
          float isOrbit = step(1.5, kind) * (1. - step(3.5, kind));
          float spinDir = kind < 2.5 ? -1.0 : 1.0;
          float rotAngle = isOrbit * (dial * 1.15 * spinDir + sin(season * .72) * .12 * spinDir + touch * .36 * spinDir);
          delta.xy = spin(rotAngle) * delta.xy;
          // Calligraphic ribbons breathe subtly in 3D depth like silk in warm air
          float ribbonWave = (kind < .5 || (kind > 4.5 && kind < 5.5))
            ? sin(season * 1.15 + rootPoint.x * 2.4 + rootPoint.y * 2.1 + dial * .9) * .014
            : 0.;
          float liftUnfurl = sin(3.14159 * p);
          vec3 pos = rootPoint + delta * p;
          pos.z += .034 * liftUnfurl + ribbonWave + isOrbit * (.016 * touch + .012 * focus * turning);
          if (kind > 5.5) {
            float seed = detail.x, side = sign(rootPoint.x);
            float age = fract(lightTime * .13 + seed);
            float life = smoothstep(0., .16, age) * (1. - smoothstep(.70, .99, age));
            float phase = seed * 47. + age * 7. + dial * .9;
            vec3 mote = delta;
            mote.xy = spin(phase) * mote.xy;
            pos = rootPoint + mote * life * smoothstep(.86, 1., progress);
            pos.x += side * (.14 + .16 * sin(phase * .7) + .09 * age) * life;
            pos.y += .16 * sin(3.14159 * age) - .52 * age * age;
            pos.z += .15 * life + .04 * cos(phase);
          }
          motif = detail;
          petalWorld = (modelMatrix * vec4(pos, 1.)).xyz;
          float sweep = mod(lightTime, 5.2) * 1.56 - 2.;
          float beam = 1. - smoothstep(.0, .24, abs(sweep - position.x - .26 * position.y));
          float flash = 1. - smoothstep(.0, .085, abs(progress - .72 - position.x * .12 - position.y * .02));
          gleam = flash + (.85 * beam + .58 * touch + .92 * focus * turning) * smoothstep(.90, 1., progress);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
        }`,
      fragmentShader: `
        varying vec3 petalWorld;
        varying vec4 motif;
        varying float gleam;
        uniform float progress;
        uniform vec3 lampPoint, lampTint;
        void main() {
          vec3 n = normalize(cross(dFdx(petalWorld), dFdy(petalWorld)));
          vec3 l = normalize(lampPoint - petalWorld);
          vec3 eye = normalize(cameraPosition - petalWorld);
          float v = motif.z, kind = motif.w;
          if (kind < 5.5 && progress <= motif.x + .004) discard;
          float ndl = max(0., dot(n, l));
          float spec = pow(max(0., dot(normalize(l + eye), n)), 22.);
          vec3 brass = mix(vec3(.32, .20, .06), vec3(.96, .79, .40), .32 + .68 * (1. - abs(v)));
          vec3 brightGold = mix(vec3(.60, .42, .14), vec3(1.0, .89, .56), 1. - abs(v));
          vec3 obsidian = vec3(.082, .065, .054);
          vec3 bronze = vec3(.22, .17, .11);
          vec3 cinnabar = vec3(.58, .095, .055);
          float bevel = smoothstep(.74, .95, abs(v));
          vec3 color = brass;
          if (kind > 0.5 && kind < 1.5) color = mix(obsidian, brass, bevel * .88);
          else if (kind > 1.5 && kind < 2.5) color = mix(bronze, brass, .52 + .48 * bevel);
          else if (kind > 2.5 && kind < 3.5) color = mix(brass, brightGold, .46 + .54 * (1. - abs(v)));
          else if (kind > 3.5 && kind < 4.5) color = mix(cinnabar, brightGold, bevel * .65);
          else if (kind > 4.5) color = brightGold;
          color *= (.68 + .44 * ndl);
          color += lampTint * vec3(.44, .32, .13) * spec * (kind > 0.5 && kind < 1.5 ? .28 : .82);
          color += vec3(1.0, .82, .40) * gleam * (.22 + .70 * pow(1. - abs(v), 4.));
          gl_FragColor = vec4(color, 1.);
          #include <encodings_fragment>
        }`
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = "Fluid orbital brass relief";
    movingCaster(THREE, mesh);
    return { mesh, progress, lightTime, cursor, dial, season };
  }

  // A hinged pair of forewings and hindwings share one material with the
  // thorax, abdomen, antennae and tails. Wing roots lie along the body axis.
  export function buildGildedButterfly(THREE) {
    const coords=[], ink=[], indices=[];
    function patch(n,m,kind,sample) {
      for (let i=0;i<=n;i++) for (let j=0;j<=m;j++) {
        const k=coords.length/3, a=i/n, b=j/m;
        const [x,y,z]=sample(a,b);
        coords.push(x,y,z);
        ink.push(a,b,kind);
        if(i && j) indices.push(k-m-2,k-m-1,k,k-m-2,k,k-1);
      }
    }
    for (const sign of [-1,1]) {
      patch(22,12,1,(u,v)=>{
        const rib=Math.sin(Math.PI*u);
        const edge=.194*u*(1-.16*v+.027*Math.sin(v*24)*u*u);
        return [sign*(.005+edge),.021+.145*u-.104*u*u*v-v*(.024+.114*rib),.018*rib];
      });
      patch(20,14,2,(u,v)=>{
        const fan=Math.sin(u*Math.PI);
        const tail=Math.exp(-Math.pow((u-.66)*18,2))*.056;
        return [sign*(.004+.139*u),-.014-.052*u-v*(.022+.094*fan+tail),.011*fan-.006];
      });
      patch(12,1,0,(u,v)=>[sign*(.003+.038*u*u+.004*v),.063+.064*u,.008]);
    }
    patch(18,8,0,(u,v)=>{
      const r=(.009+.004*Math.cos(8*u))*Math.sin(Math.PI*u)**.45;
      return [r*Math.sin(v*6.283),u*.17-.10,.015+r*Math.cos(v*6.283)];
    });
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(coords,3));
    geometry.setAttribute("pattern",new THREE.Float32BufferAttribute(ink,3));
    geometry.setIndex(indices);
    const wing={value:0};
    const material=new THREE.ShaderMaterial({
      side:THREE.DoubleSide,uniforms:{wing},
      vertexShader:`
        attribute vec3 pattern;
        uniform float wing;
        varying vec3 uvk;
        varying float gloss;
        void main(){
          uvk=pattern;
          vec3 p=position;
          float a=wing*(1.-.17*pattern.y)+.15*pattern.x;
          if(pattern.z>.5) {
            p.z+=abs(p.x)*sin(a);
            p.x*=cos(a);
          }
          vec3 eye=normalize(-(modelViewMatrix*vec4(p,1.)).xyz);
          vec3 wingN=normalize(normalMatrix*vec3(-sign(p.x)*sin(a),0.,cos(a)));
          gloss=.5+.5*cos(a*3.-pattern.x*3.+pattern.y+dot(eye,wingN)*2.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        varying vec3 uvk;
        varying float gloss;
        void main(){
          float u=uvk.x,v=uvk.y;
          vec3 gold=mix(vec3(.46,.26,.07),vec3(1.,.86,.44),gloss);
          vec3 ink=vec3(.048,.042,.038);
          float lines=abs(sin((v+.085*u*u)*18.85));
          float rim=min(min(v,1.-v),min(u,1.-u));
          // Museum archival ivory parchment forewings + smoky antique bronze hindwings with gilded filigree
          vec3 silk=mix(vec3(.72,.64,.52),vec3(.95,.90,.78),gloss*u);
          if(uvk.z>1.5) silk=mix(vec3(.14,.10,.075),vec3(.34,.25,.15),gloss);
          vec3 c=mix(ink,silk,smoothstep(.048,.14,rim));
          // Single restrained cinnabar lacquer jewel ocellus near wingtip
          float jewel=length(vec2((u-.78)*6.8,(v-.44)*4.8));
          if(jewel<.26) c=mix(vec3(.62,.10,.055),gold,smoothstep(.17,.26,jewel));
          float speck=length(vec2((u-.82)*7.5,(fract(v*5.)-.5)*2.0));
          if(rim<.036 || lines<.115 || speck<.22 || u<.105) c=gold;
          float spec = smoothstep(.90,1.,gloss);
          float vein = min(lines, rim*3.2);
          c += spec*(vec3(.44,.36,.18)*(1.-smoothstep(.025,.105,vein))
                  + vec3(.14,.09,.04)*(1.-smoothstep(.08,.235,vein)));
          if(uvk.z<.5) c=mix(ink,gold,.42+.42*sin(u*51.));
          gl_FragColor=vec4(c,1.);
          #include <encodings_fragment>
        }`
    });
    const mesh=new THREE.Mesh(geometry,material);
    mesh.visible=false;
    mesh.name="Gilded messenger";
    const aim=new THREE.Vector3();
    const roofs=[-.92,-.52,-.10,.33];
    let time=0, flap=0, size=0, last=0, roll=0;
    function fly(dt,chapter,open,step) {
      if(!open && size<.012) {mesh.visible=false;size=last=0;return;}
      if(!open) chapter=last;
      if(open && last!==chapter){last=chapter;time=0;size=0;}
      time+=dt;
      const phase=time*.34, leg=Math.floor(phase), f=phase-leg;
      const t=THREE.MathUtils.smoothstep(f,.12,.89);
      const arch=Math.sin(Math.PI*t);
      const from=leg%4, to=(leg+1)%4;
      const pulse=Math.sin(time*2.6);
      if(chapter===1) {
        const x0=from<2?1:-1, x1=to<2?1:-1;
        const y0=from===0||from===3?1:0, y1=to===0||to===3?1:0;
        const h=y0+(y1-y0)*t;
        aim.set(1.49+.98*(x0+(x1-x0)*t)+.13*arch*x0,
          .65+1.63*h+.10*arch,1.10-.83*h+.29*arch);
      }else if(chapter===2) {
        aim.set(step<1?2.48:.49,2.21+.065*pulse,.45+.095*arch);
      }else if(chapter===3){
        aim.set(1.49+(step>.47&&step<.78?.44:.49*Math.sin(time*.9)),1.68+.11*arch,1.15);
      }else if(chapter===4){
        aim.set(1.02+.82*step,1.74+.064*pulse,.92+.06*arch);
      }else{
        const i=Math.min(3,Math.floor(step*3.999));
        const finish=THREE.MathUtils.smoothstep(step,.88,1);
        aim.set(-1.475+THREE.MathUtils.lerp(roofs[i],.82+.17*Math.cos(time*1.6),finish),
          THREE.MathUtils.lerp(.88+i*.073,1.48,finish)+.045*pulse,1.48+.17*finish*Math.sin(time*1.6));
      }
      aim.y+=.028*pulse;
      if(!mesh.visible || !size) mesh.position.copy(aim);
      const dx=aim.x-mesh.position.x;
      const flying=Math.min(1,Math.abs(dx)*6+arch*.86);
      size+=((open?1:0)-size)*(1-Math.exp(-dt*(open?4:22)));
      mesh.position.lerp(aim,1-Math.exp(-dt*5.2));
      flap+=dt*(8+18*flying);
      wing.value=.43+.18*flying+(.29+.29*flying)*Math.sin(flap);
      roll+=(-Math.atan(3.4*dx)-roll)*(1-Math.exp(-dt*6));
      mesh.rotation.set(-.46+.12*pulse,.26*Math.cos(phase*3.14),roll+.14*pulse,"ZXY");
      mesh.scale.setScalar(size*(chapter===5?.58:chapter===1?.97:.8));
      mesh.visible=true;
    }
    return {mesh,fly};
  }

  // Two conjugate gear pairs and a dual-channel inlay. Each cog uses a
  // common tooth pitch. All rails, teeth, spokes and hubs share one draw.
  function buildRouteClock(THREE) {
    const vertices = [], attributes = [], indices = [];
    const tau = Math.PI*2;
    function strip(count, sample) {
      for (let i = 0; i <= count; i++) {
        for (const edge of [-1,1]) {
          const k = vertices.length / 3;
          sample(i/count,edge,i);
          if (i && edge === 1) indices.push(k-3,k-2,k,k-3,k,k-1);
        }
      }
    }
    function point(x,y,z,cx,cy,speed,kind) {
      vertices.push(x,y,z);
      attributes.push(cx,cy,speed,kind);
    }
    function wheel(x,y,teeth,spin,offset) {
      const pitch = teeth*.00625;
      function polar(a,r,z,kind) {
        point(x+r*Math.cos(a+offset),y+r*Math.sin(a+offset),z,x,y,spin,kind);
      }
      strip(teeth*6,(u,e,i)=>{
        const r = [0,.012,.012,.001,-.012,-.012][i%6];
        polar(tau*u,e>0 ? pitch+r : pitch*.71,.067+e*.005,1);
      });
      for (let i=0; i<6; i++) {
        strip(6,(u,e)=>polar(i*tau/6+.52*u+.145*e,pitch*(.13+.62*u),.064+.01*u,2));
      }
      // Keep the space between spokes open even in the shadow pass.
      strip(80,(u,e)=>polar(tau*u,pitch*(e?.75:.69),.059+e*.011,3));
      strip(teeth*6,(u,e,i)=>{
        const r=[0,.012,.012,.001,-.012,-.012][i%6];
        polar(tau*u,pitch+r-.001*(1-e),.049+e*.023,3);
      });
      strip(teeth*6,(u,e,i)=>{
        const r=[0,.012,.012,.001,-.012,-.012][i%6];
        polar(tau*u,pitch+r-e*.004,.072+e*.003,5);
      });
      strip(40,(u,e)=>polar(tau*u,e>0?pitch*.35:0,.082,1));
      strip(32,(u,e)=>polar(tau*u,e>0?pitch*.20:0,.089,4));
      strip(teeth*3,(u,e)=>polar(tau*u,pitch*.79+e*.0035,.078,5));
    }
    for (const side of [-1,1]) {
      for (const top of [-1,1]) {
        const y = 1.12 + top*.925;
        wheel(side*1.045,y,24,side*top,0);
        wheel(side*.795,y,16,-1.5*side*top,Math.PI/16);
      }
      for (const lane of [-1,1]) {
        for (const axis of [0,1]) {
          strip(100,(u,e)=>{
            const lead = (u-.5)*(axis?1.86:1.58);
            // Organic double-S fluid routing conduits breathing gracefully along the clockwork frame
            const rail = lane*(.054+.042*Math.sin(tau*2*u + lane*.55))+.018*e;
            const x = axis ? side*(1.045+rail) : lead;
            const y = 1.12 + (axis ? lead : side*(.925+rail));
            point(x,y,.045+.016*Math.sin(u*tau*2+lane)+.021*e,u,e,0,lane<0?6:7);
          });
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    geometry.setAttribute("axis",new THREE.Float32BufferAttribute(attributes,4));
    geometry.setIndex(indices);
    const clock = {value: new THREE.Vector3()};
    const material = new THREE.ShaderMaterial({
      side:THREE.DoubleSide, uniforms:{clock},
      vertexShader:`
        attribute vec4 axis;
        uniform vec3 clock;
        varying vec3 surface;
        varying float light;
        void main() {
          float turn = axis.z*(clock.x*.46+clock.y*.49+clock.z*1.1);
          float c=cos(turn), s=sin(turn);
          vec3 pos=position;
          if (axis.w<5.5) {
            // Sequential corner-by-corner mechanical gear unfurl!
            float cornerIdx = step(0., axis.x) * 2. + step(1.12, axis.y);
            float gearBloom = smoothstep(.14 + cornerIdx * .13, .52 + cornerIdx * .13, clock.z);
            vec2 delta = mat2(c,s,-s,c)*(position.xy-axis.xy);
            pos.xy = axis.xy+delta*gearBloom;
            pos.z += .062*sin(gearBloom*3.14159);
          }
          surface=axis.xyw;
          vec3 sight=normalize(-(modelViewMatrix*vec4(pos,1.)).xyz);
          light=.5+.5*sin(19.*pos.x-12.*pos.y+clock.x*1.35+7.*dot(sight,normalMatrix[2]));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
        }`,
      fragmentShader:`
        uniform vec3 clock;
        varying vec3 surface;
        varying float light;
        void main() {
          vec3 gold=mix(vec3(.24,.12,.03),vec3(.92,.69,.30),light) + vec3(.58,.49,.32)*smoothstep(.965,1.,light);
          vec3 jade=vec3(.026,.092,.090);
          vec3 ink=vec3(.018,.044,.098);
          float kind=surface.z;
          vec3 color=kind<1.5?gold:kind<2.5?gold*.72:kind<3.5?ink:kind<4.5?jade:vec3(.98,.84,.48);
          if (kind>5.5) {
            float u=surface.x, v=abs(surface.y);
            if (min(u,1.-u)>.5*smoothstep(.25,.79,clock.z)) discard;
            bool first=kind<6.5;
            float phase=clock.y;
            vec3 signal=phase<2.35?vec3(.92,.11,.05):phase<5.2?vec3(.94,.54,.08):vec3(.12,.72,.54);
            bool live=first?(phase<2.35):(phase>=2.35);
            float sparks=pow(.5+.5*cos((u*3.-clock.x*1.27)*6.283185),6.);
            color=mix(first?ink:jade,gold,smoothstep(.54,.83,v));
            if (live) color+=signal*(.24+1.15*sparks)*(1.-v);
          }
          gl_FragColor=vec4(color,1.);
          #include <encodings_fragment>
        }`
    });
    const mesh = new THREE.Mesh(geometry,material);
    mesh.name = "Routing escapement";
    movingCaster(THREE,mesh);
    mesh.visible = false;
    return {mesh,clock};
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
    const cutFields = new Map();
    self.onmessage = async ({data}) => {
      if (data?.field) { cutFields.set(data.field,data.pixels); return; }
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
              paintPortfolioRight(rightPaper.getContext("2d", { willReadFrequently: true }), {index: 1}, {});
            }
            // These bitmaps are read back for strip uploads. Keep their raster work off the live WebGL queue.
            paintPortfolioRight(canvas.getContext("2d", { willReadFrequently: true }), {index: chapter}, images, rightPaper);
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
        if (data?.wall) {
          const pixels = paintWall(THREE, data.wall, new OffscreenCanvas(1, 1),
            cutFields.get(Math.floor(data.wall.seed / 100)), true);
          self.postMessage({wall: data.wall.seed, pixels}, [pixels]);
          return;
        }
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
        self.postMessage({rightChapter: chapter, wall:data?.wall?.seed, error:error.message});
      }
    };
  }

  // View-space light vectors already include camera motion. Reuse the actual cone
  // and attenuation of the shadow-casting lamp without a second lighting pass.
  function transmitStock(shader, thickness) {
    shader.fragmentShader = shader.fragmentShader.replace("#include <output_fragment>", `
      #if NUM_SPOT_LIGHTS > 0
        IncidentLight paperRay;
        getSpotLightInfo(spotLights[0], geometry, paperRay);
        float facing = dot(normal, paperRay.direction);
        float scatter = smoothstep(-.08,.78,-facing)
          * (.28+.72*pow(clamp(dot(geometry.viewDir,-paperRay.direction+normal*.35),0.,1.),2.8));
        outgoingLight += min(paperRay.color, vec3(2.)) * diffuseColor.rgb
          * vec3(1.,.75,.39) * scatter * (${thickness});
      #endif
      #include <output_fragment>`);
  }

  export function buildPapercraftSculpture(THREE, artMat, portfolio, tooth, lamp, invalidate) {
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
    const makeEdgeMaterial = solidifyUniform => {
      const mat = new THREE.MeshStandardMaterial({
        color: portfolio ? 0xe7d8be : 0xb59568,
        roughness: portfolio ? .66 : .83,
        metalness: .02,
        bumpMap: portfolio ? tooth : null,
        bumpScale: portfolio ? .0022 : 0,
        emissive: portfolio ? 0x6e4e26 : 0x000000,
        emissiveIntensity: portfolio ? .012 : 0
      });
      if (portfolio) {
        // Raking lamp light catches the lamp-facing cut walls and front chamfer lip brightly,
        // while the opposite wall and exposed core fall into deep warm kraft shadow so all 4 plates read at full frame.
        mat.onBeforeCompile = shader => {
          shader.uniforms.uStockSolidify = solidifyUniform;
          shader.vertexShader = "varying float stockDepth;\nvarying vec2 stockWallDir;\nvarying vec2 stockEdgeXY;\n" + shader.vertexShader.replace(
            "#include <begin_vertex>", "#include <begin_vertex>\nstockDepth = position.z;\nstockWallDir = normal.xy;\nstockEdgeXY = position.xy;"
          );
          shader.fragmentShader =
            "varying float stockDepth;\nvarying vec2 stockWallDir;\nvarying vec2 stockEdgeXY;\nuniform float uStockSolidify;\n" +
            "float edgeSolidHash(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.23);return fract(p.x*p.y);}\n" +
            shader.fragmentShader.replace(
              "#include <output_fragment>",
              "float edgeWave = clamp(stockEdgeXY.y / " + FRAME_HEIGHT.toFixed(3) + ", 0.0, 1.0) * 0.68 + (1.0 - clamp(abs(stockEdgeXY.x) / " + (FRAME_WIDTH * 0.5).toFixed(3) + ", 0.0, 1.0)) * 0.16 + edgeSolidHash(floor(stockEdgeXY * 26.0)) * 0.22;\n" +
              "float edgeCut = uStockSolidify * 1.24;\n" +
              "if (uStockSolidify < 0.998 && edgeWave > edgeCut) discard;\n" +
              "float edgeBurn = (uStockSolidify < 0.998) ? (1.0 - smoothstep(0.0, 0.10, edgeCut - edgeWave)) : 0.0;\n" +
              "float litLip = smoothstep(.0032, .0125, stockDepth);\n" +
              "float returnEdge = smoothstep(.0065, .0125, -stockDepth);\n" +
              "float wallLen = max(.001, length(stockWallDir));\n" +
              "float raking = dot(stockWallDir / wallLen, normalize(vec2(-.78, .62)));\n" +
              "float wallContrast = mix(.22, 1.72, smoothstep(-.72, .80, raking));\n" +
              "float coreShade = .42 + .88 * litLip + .20 * returnEdge;\n" +
              "float sssRim = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normalize(normal))), 0.0, 1.0), 2.5) * smoothstep(-.2, .85, raking);\n" +
              "outgoingLight = outgoingLight * coreShade * wallContrast + vec3(.046, .030, .014) * litLip * max(0., raking) + vec3(.14, .072, .022) * sssRim + vec3(.52, .34, .12) * edgeBurn * .55;\n#include <output_fragment>"
            );
        };
        mat.customProgramCacheKey = () => "papercraft-cut-edge";
        useExteriorShadow(THREE, mat);
      }
      return mat;
    };
    const edge = makeEdgeMaterial({ value: 1 });
    const registerDepth = portfolio ? ARCHIVE_REGISTER_DEPTH : .074;

    // Build shared architectural drafting blueprint wireframe geometry for the 4-layer 步步锦 window (0 extra PBR shaders!)
    let stockWireGeo = null;
    if (portfolio) {
      const wv = [];
      const pushSeg = (x0, y0, x1, y1, z = 0.015) => wv.push(x0, y0, z, x1, y1, z);
      const pushPoly = (pts, z = 0.015) => {
        for (let k = 0; k < pts.length; k++) {
          const a = pts[k], b = pts[(k + 1) % pts.length];
          pushSeg(a[0], a[1], b[0], b[1], z);
        }
      };
      const hx = FRAME_WIDTH * 0.5, fh = FRAME_HEIGHT;
      const half = WINDOW_WIDTH * 0.5, bot = WINDOW_CENTER - half, top = WINDOW_CENTER + half;
      pushPoly(outline, 0.015);
      // Inner 1.55 window aperture + double mitered molding frame
      pushPoly([[-half, bot], [half, bot], [half, top], [-half, top]], 0.016);
      const m = 0.042;
      pushPoly([[-half - m, bot - m], [half + m, bot - m], [half + m, top + m], [-half - m, top + m]], 0.015);
      // 4 mitered diagonal architectural construction rays linking outer corners to aperture corners
      pushSeg(-hx, 0, -half, bot, 0.014);
      pushSeg(hx, 0, half, bot, 0.014);
      pushSeg(-hx, fh - 0.10, -half, top, 0.014);
      pushSeg(hx, fh - 0.10, half, top, 0.014);
      // Precision 步步锦 register bay guide hairlines (side 3x11 & top/bottom 10x2 registration ticks)
      const sideW = hx - half - 0.09;
      for (const sx of [-hx + 0.049, hx - 0.049 - sideW]) {
        for (let col = 1; col < 3; col++) pushSeg(sx + (sideW * col) / 3, 0.055, sx + (sideW * col) / 3, fh - 0.15, 0.014);
        for (let row = 0; row <= 11; row += 2) {
          const ry = 0.055 + ((fh - 0.205) * row) / 11;
          pushSeg(sx, ry, sx + sideW, ry, 0.014);
        }
      }
      for (let col = 0; col <= 10; col += 2) {
        const cx = -half + 0.025 + ((WINDOW_WIDTH - 0.05) * col) / 10;
        pushSeg(cx, 0.042, cx, bot - 0.034, 0.014);
        pushSeg(cx, top + 0.037, cx, fh - 0.046, 0.014);
      }
      // 4 cardinal compass medallion circles framing the aperture axes
      const cardinals = [[0, bot * 0.5, 0.085], [0, (top + fh) * 0.5, 0.078], [-(hx + half) * 0.5, WINDOW_CENTER, 0.11], [(hx + half) * 0.5, WINDOW_CENTER, 0.11]];
      for (const [cx, cy, cr] of cardinals) {
        const ring = [];
        for (let s = 0; s < 20; s++) {
          const a = (s / 20) * Math.PI * 2;
          ring.push([cx + Math.cos(a) * cr, cy + Math.sin(a) * cr]);
        }
        pushPoly(ring, 0.016);
      }
      stockWireGeo = new THREE.BufferGeometry();
      stockWireGeo.setAttribute("position", new THREE.Float32BufferAttribute(wv, 3));
    }

    const colors = portfolio ? [0xfcf8f0, 0xf2eada, 0xe6dcc7, 0xd8cab1] : [0xe9d9ba, 0xcbb793, 0xdcc5a2];
    const layerMeta = [];
    colors.forEach((color, layerIdx) => {
      const useCounter = portfolio && (layerIdx === 1 || layerIdx === 3);
      const solidifyUniform = { value: 1 };
      const flyGlowUniform = { value: 0 };
      const face = new THREE.MeshStandardMaterial({
        color,
        roughness: portfolio ? .78 : .91,
        metalness: .02,
        bumpMap: tooth || null,
        bumpScale: portfolio ? .0016 : 0,
        envMapIntensity: portfolio ? .34 : 1
      });
      if (portfolio) {
        const layerDepth = layerIdx / Math.max(1, colors.length - 1);
        face.onBeforeCompile = shader => {
          shader.uniforms.stockLayerDepth = { value: layerDepth };
          shader.uniforms.uStockSolidify = solidifyUniform;
          shader.uniforms.uStockFlyGlow = flyGlowUniform;
          shader.vertexShader = "varying vec2 stockLocalXY;\n" + shader.vertexShader.replace(
            "#include <begin_vertex>", "#include <begin_vertex>\nstockLocalXY = position.xy;"
          );
          shader.fragmentShader =
            "varying vec2 stockLocalXY;\nuniform float stockLayerDepth;\nuniform float uStockSolidify;\nuniform float uStockFlyGlow;\n" +
            "float stockSolidHash(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.23);return fract(p.x*p.y);}\n" +
            "float stockSolidNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(stockSolidHash(i),stockSolidHash(i+vec2(1.,0.)),f.x),mix(stockSolidHash(i+vec2(0.,1.)),stockSolidHash(i+vec2(1.,1.)),f.x),f.y);}\n" +
            shader.fragmentShader.replace(
              "#include <output_fragment>",
              "if (uStockSolidify < 0.998) {\n" +
              "  float nFib = stockSolidNoise(stockLocalXY * 14.0) * 0.65 + stockSolidNoise(stockLocalXY * 34.0) * 0.35;\n" +
              "  float sY = clamp(stockLocalXY.y / " + FRAME_HEIGHT.toFixed(3) + ", 0.0, 1.0);\n" +
              "  float sEdge = 1.0 - clamp(abs(stockLocalXY.x) / " + (FRAME_WIDTH * 0.5).toFixed(3) + ", 0.0, 1.0);\n" +
              "  float sWave = sY * 0.62 + sEdge * 0.22 + nFib * 0.34;\n" +
              "  float sCut = uStockSolidify * 1.26;\n" +
              "  if (sWave > sCut) discard;\n" +
              "  float frontier = 1.0 - smoothstep(0.0, 0.095, sCut - sWave);\n" +
              "  outgoingLight = mix(outgoingLight, outgoingLight * 0.52 + vec3(0.56, 0.36, 0.14), frontier * 0.72);\n" +
              "}\n" +
              // Progressive inter-layer cavity shadow, base hinge contact AO, warm grazing rim near top-left lamp & portal backlit rim bloom.
              "float heightGrad = smoothstep(0., " + FRAME_HEIGHT.toFixed(3) + ", stockLocalXY.y);\n" +
              "float baseAO = mix(.41, 1., smoothstep(0., .115, stockLocalXY.y));\n" +
              "float cavity = mix(1., mix(.54, .88, heightGrad), stockLayerDepth);\n" +
              "float warmRim = smoothstep(.14, 1., heightGrad) * (1. - smoothstep(-1.1, .9, stockLocalXY.x)) * (1. - stockLayerDepth * .58);\n" +
              "vec2 apD = abs(stockLocalXY - vec2(0., " + WINDOW_CENTER.toFixed(3) + ")) - " + (WINDOW_WIDTH * 0.5).toFixed(3) + ";\n" +
              "float apRim = 1.0 - smoothstep(0.0, 0.18, max(apD.x, apD.y));\n" +
              "outgoingLight = outgoingLight * cavity * baseAO + diffuseColor.rgb * vec3(.076, .050, .022) * warmRim + vec3(.34, .22, .085) * apRim * uStockFlyGlow;\n#include <output_fragment>"
            );
          transmitStock(shader, ".32 * baseAO * cavity");
        };
        face.customProgramCacheKey = () => "papercraft-stock-face";
        useDensePenumbra(THREE, face, { lattice: true });
      }
      const layerEdge = portfolio ? makeEdgeMaterial(solidifyUniform) : edge;
      const frame = new THREE.Mesh(frameGeometries[Number(useCounter)] || placeholder,[face,layerEdge]);
      frame.castShadow = frame.receiveShadow = true;
      const layer = new THREE.Group();
      layer.add(frame);
      let wireMesh = null, wireMat = null;
      if (portfolio && stockWireGeo) {
        wireMat = new THREE.LineBasicMaterial({
          color: layerIdx === 0 ? 0xfff3d8 : 0xe8d0a4,
          transparent: true, opacity: 0, depthWrite: false, toneMapped: false
        });
        wireMesh = new THREE.LineSegments(stockWireGeo, wireMat);
        wireMesh.visible = false;
        layer.add(wireMesh);
      }
      pivot.add(layer);
      layers.push(layer);
      layerMeta.push({ layer, frame, wireMesh, wireMat, solidifyUniform, flyGlowUniform });
    });
    // Paint at most one future plate at a time, between turns. The same specs
    // and painter run locally when workers or image transfer are unavailable.
    const plates = new Map();
    const dies = plateLibrary(THREE, invalidate);
    const preparedWalls = new Map();
    const queue = [...wallSpecs,...archSpecs];
    function assembleWall(spec) {
      const volume = Math.floor(spec.seed / 100);
      const wall = createHalftonePaperWall(THREE, spec, plates, dies.request(volume));
      if (volume === 4) {
        const idx = archSpecs.indexOf(spec);
        const iris = lotus(THREE, idx, spec.aperture.r);
        iris.material.onBeforeCompile = shader => transmitStock(shader, ".88");
        iris.position.set(spec.aperture.cx, spec.aperture.cy, .014);
        wall.cardMesh.add(iris);
        wall.iris = iris;
        if (idx === 0) {
          for (const s of [-1, 1]) {
            const branch = blossomBough(THREE, s);
            branch.material.onBeforeCompile = shader => transmitStock(shader, ".64");
            wall.cardMesh.add(branch);
          }
        }
      }
      return wall;
    }
    function warmNextWall(volume) {
      // Consume at most one completed worker result per background slice.
      // Direct navigation may take any layer already assembled here.
      const specs = volume === 3 ? wallSpecs : archSpecs;
      const ready = specs.find(spec => plates.get(spec.seed));
      if (ready) preparedWalls.set(ready.seed, assembleWall(ready));
      return !ready && specs.every(spec => plates.has(spec.seed));
    }
    function takeWall(spec) {
      const wall = preparedWalls.get(spec.seed) || assembleWall(spec);
      preparedWalls.delete(spec.seed);
      return wall;
    }
    let painting = false;
    const sentFields = new Set();
    // A rapid turn can change the priority without waiting for a stale chapter.
    function wallsReady(target) {
      if (!stockWorker || (target!==3 && target!==4)) return true;
      return !queue.some(w=>Math.floor(w.seed/100)===target) && Math.floor(painting/100)!==target;
    }
    function warmWall(target) {
      if (painting || !stockWorker || !queue.length) return;
      const first=queue.findIndex(w=>Math.floor(w.seed/100)===target);
      const index=Math.max(0,first);
      const volume=Math.floor(queue[index].seed/100);
      const die=dies.request(volume);
      if (!die.userData.cuts) return;
      if (!sentFields.has(volume)) {
        stockWorker.postMessage({field:volume,pixels:die.image.data});
        sentFields.add(volume);
      }
      const [wall]=queue.splice(index,1);
      if (plates.has(wall.seed)) return;
      painting = wall.seed;
      try { stockWorker.postMessage({wall}); }
      catch { painting = false; queue.length = 0; }
    }
    function startStockWorker() {
      if (!portfolio || stockWorkerStarted || typeof OffscreenCanvas === "undefined" || typeof Worker === "undefined") return;
      stockWorkerStarted = true;
      try {
        stockWorker = new Worker(import.meta.url, { type: "module" });
        stockWorker.onmessage = ({data}) => {
          if (data.wall) {
            painting = false;
            if (!data.pixels || plates.has(data.wall)) return;
            const tex = configureTex(THREE,
              new THREE.DataTexture(new Uint8Array(data.pixels), 2048, 2048), 8, true);
            plates.set(data.wall,tex);
            return;
          }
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
      if (painting && !plates.has(painting)) {
        const interrupted=[...wallSpecs,...archSpecs].find(w=>w.seed===painting);
        if(interrupted) queue.unshift(interrupted);
      }
      sentFields.clear();
      painting = false;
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
      dies.dispose();
      for (const layer of preparedWalls.values()) layer.tex.dispose();
      preparedWalls.clear();
      for (const tex of plates.values()) tex?.dispose();
      plates.clear();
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
    const relief = portfolio ? createFloralRelief(THREE, lamp) : null;
    const routeClock = portfolio ? buildRouteClock(THREE) : null;
    const registers = new Map();
    function prepareRegisters(volume) {
      if(!portfolio || registers.has(volume)) return;
      const plate=dies.request(volume);
      const bank=Array.from({length:volume===1?3:5},(_,i)=>{
        const m=register(THREE,volume,i,plate,routeClock.clock);
        m.visible=false;
        // Hang the inner rings from the matching folding register.
        layers[Math.min(i,3)].add(m);
        return m;
      });
      registers.set(volume,bank);
    }
    let windowChapter = 1;
    if (relief) layers[0].add(relief.mesh,routeClock.mesh);
    let lastFoldRatio = 0;
    let lastWireRatio = 0;
    let flySpread = 0;
    function setFold(ratio, wireRatio = 0, solidOnly = false, bloom = ratio, chapter = windowChapter) {
      windowChapter = chapter;
      const r = Math.max(0, ratio);
      const shown = Math.min(1, r);
      const wireShown = portfolio ? THREE.MathUtils.clamp(wireRatio, 0, 1) : 0;
      if (relief) {
        if (chapter===1 || chapter===2) prepareRegisters(chapter);
        for(const [volume,bank] of registers) for(let i=0;i<bank.length;i++){
          const item=bank[i];
          // True back-to-front sequential unfurl for Vol 1 & Vol 2 inner engraved registers
          const regOrder = (bank.length - 1) - i;
          const progress=THREE.MathUtils.smoothstep(shown,.10+regOrder*.115,.44+regOrder*.115);
          item.visible=volume===chapter && progress>.01;
          if(!item.visible) continue;
          const offset=volume===1 ? .038*(4+i) : .08*i;
          const accordionZ = shown < .995 ? Math.sin(Math.PI * progress) * .055 * (i + 1) : 0;
          item.position.z=(registerDepth*Math.min(i,3)-offset-accordionZ)*(1+flySpread*1.48);
          item.scale.y=progress;
          item.castShadow=progress>.48;
        }
        relief.mesh.visible = chapter === 1 && bloom > .22;
        if (!relief.mesh.visible) relief.season.value = 0;
        routeClock.mesh.visible = chapter === 2 && bloom > .18;
        routeClock.clock.value.z = bloom;
        relief.progress.value = bloom;
      }
      lastFoldRatio = r;
      lastWireRatio = wireShown;
      const count = layers.length;
      const flyZMult = portfolio ? (1 + flySpread * 1.48) : 1;
      const flyScale = portfolio ? (1 + flySpread * 0.045) : 1;
      layers.forEach((layer, i) => {
        const meta = layerMeta[i];
        if (portfolio) {
          // Dramatic Back-to-Front 4-Layer Theatrical Cascade (L3 -> L2 -> L1 -> L0)!
          const order = (count - 1) - i;
          const delay = solidOnly ? order * .07 : order * .145;
          const span = solidOnly ? .66 : .46;
          const u = THREE.MathUtils.clamp((shown - delay) / span, 0, 1);
          const rise = u * u * u * (10 + u * (-15 + 6 * u));
          const wireDelay = order * .10;
          const wireU = THREE.MathUtils.clamp((wireShown - wireDelay) / (1 - wireDelay * .75), 0, 1);
          const wireLift = wireU * wireU * (3 - 2 * wireU);
          const lift = Math.max(rise, wireLift);
          // Pronounced elastic cardstock unfold kick & damped architectural lock-in rebound
          const tail = THREE.MathUtils.clamp((u - .56) / .44, 0, 1);
          const kick = solidOnly ? 0 : Math.sin(Math.PI * tail) * (1 - tail * .35) * .32;
          const lockBounce = solidOnly ? 0 : Math.sin(Math.PI * 2.2 * tail) * (1 - tail) * (1 - tail) * .068;
          const fold = lift;
          // Mid-air accordion depth bloom: plates fan visibly apart as each layer unfolds, then seat crisply!
          const accordion = solidOnly ? 0 : Math.sin(Math.PI * u) * .064 * i;
          layer.rotation.x = (FOLDED_ANGLE - pivot.rotation.x) * (1 - fold) + kick + lockBounce;
          layer.position.set(0, kick * .09, (-registerDepth * i * fold - accordion) * flyZMult);
          const layerScale = flyScale + flySpread * .022 * i;
          layer.scale.setScalar(layerScale);

          const solidify = solidOnly
            ? 1
            : (shown >= .995 && wireShown <= .005)
              ? 1
              : THREE.MathUtils.smoothstep(u, .06, .92);
          meta.solidifyUniform.value = solidify;
          meta.flyGlowUniform.value = flySpread * (.82 + .18 * (1 - i / Math.max(1, count - 1)));
          meta.frame.visible = chapter !== 2 && (solidOnly ? shown > .005 : solidify > .012);
          meta.frame.castShadow = solidOnly ? (shown > .04) : (solidify > .22);
          if (meta.wireMesh && meta.wireMat) {
            const wireFade = 1 - THREE.MathUtils.smoothstep(solidify, .28, .92);
            const wireOp = (wireLift * .84 + (solidOnly ? 0 : Math.sin(Math.PI * u) * .28)) * wireFade;
            meta.wireMesh.visible = wireOp > .012;
            meta.wireMat.opacity = THREE.MathUtils.clamp(wireOp, 0, .86);
          }
        } else {
          const delay = i * .14;
          const span = .70;
          const u = THREE.MathUtils.clamp((shown - delay) / span, 0, 1);
          const rise = u * u * (3 - 2 * u);
          const rebound = Math.sin(Math.PI * THREE.MathUtils.clamp((u - .76) / .24, 0, 1));
          const fold = rise + .038 * rebound;
          layer.rotation.x = (FOLDED_ANGLE - pivot.rotation.x) * (1 - fold);
          layer.position.set(0, 0, -registerDepth * i * fold);
        }
      });
      if (hingeTabs) {
        const tabProgress = THREE.MathUtils.smoothstep(shown, .64, .98);
        hingeTabs.visible = tabProgress > .01 && flySpread < .5;
        hingeTabs.scale.set(1, Math.max(.01, tabProgress), Math.max(.01, tabProgress));
        hingeTabs.position.z = -flySpread * .08;
      }
      gate.visible = shown > .88;
    }
    function setFlySpread(ratio) {
      flySpread = portfolio ? THREE.MathUtils.clamp(ratio, 0, 1) : 0;
      if (pivot.visible) setFold(lastFoldRatio, lastWireRatio, true);
    }
    setFold(0);
    const pinCenters = cuts.slice(1).map(cut => {
      if (Array.isArray(cut[0])) {
        const center = cut.reduce(([x,y],[u,v]) => [x+u,y+v],[0,0]);
        return [center[0]/cut.length,center[1]/cut.length,.028];
      }
      return [(cut[0]+cut[2])/2,(cut[1]+cut[3])/2,.028];
    });
    return {pivot,gate,back,popupArt,relief,routeClock,dies,prepareRegisters,registers,frontFrame:layers[0],stockMaps,pinCenters,hitTargets:[entry],
      get layerCount(){return portfolio ? (windowChapter===2?5:7) : layers.length+1;},setFold,setFlySpread,startStockWorker,fitStock,disposeStockWorker,
      requestRightPage,takeRightPage,takeBindingPrint,pauseStockWorker,warmNextWall,takeWall,warmWall,wallsReady};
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
      blending: THREE.NormalBlending,
      uniforms:{
        gather:{value:0},
        uTime:{value:0},
        uHover:{value:0},
        uSplit:{value:0}
      },
      vertexShader:`
        uniform float gather, uTime, uHover, uSplit;
        attribute vec3 drift;
        varying vec3 ink;
        varying float vSpark;
        void main() {
          float seed = fract(position.x * 13.7 + position.y * 29.3 + drift.z * 7.1);
          float beat = smoothstep(0., .88, gather - .15 * fract(position.x * 13. + .5));
          vec3 p = mix(drift, position, beat);
          p.y += sin(beat * 3.14159) * (.12 + .08 * cos(drift.x * 17.));
          // V13 Living ambient gold-leaf halo once formed + magnetic hover swirl + radial portal burst!
          float formed = smoothstep(.78, 1.02, gather);
          float orbitA = uTime * (.55 + seed * .55) + seed * 6.2831;
          float hoverSpread = .018 + uHover * .048;
          vec3 ambient = vec3(
            cos(orbitA) * hoverSpread,
            sin(orbitA * 1.15 + seed * 3.1) * hoverSpread + mod(uTime * (.055 + seed * .04) + seed, .34) * .12 * uHover,
            sin(orbitA * .8) * .018 + uHover * .032
          ) * formed;
          // Radial golden vortex burst when camera enters 「工匠」 portal
          vec2 dir = p.xy - vec2(0., ${WINDOW_CENTER.toFixed(2)});
          float rLen = max(.06, length(dir));
          vec2 radial = dir / rLen;
          vec2 tang = vec2(-radial.y, radial.x);
          float splitCurve = uSplit * uSplit;
          vec3 burst = vec3(
            radial * splitCurve * (.62 + seed * .75) + tang * uSplit * (.22 + seed * .34),
            uSplit * (.45 + seed * .85)
          );
          p += ambient + burst;
          vec4 eye = modelViewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * eye;
          float pBoost = 1. + uHover * .42 + uSplit * .85;
          gl_PointSize = clamp(((10.5 + 5.5 * fract(drift.y * 29.)) * pBoost) / max(.2, -eye.z), 1.1, 6.2);
          ink = color * (1. + uHover * .28 + uSplit * .48);
          vSpark = .65 + .35 * sin(uTime * (2.6 + seed * 3.2) + seed * 19.0);
        }`,
      fragmentShader:`
        uniform float gather, uHover, uSplit;
        varying vec3 ink;
        varying float vSpark;
        void main() {
          float restHalo = mix(.34, .68, uHover) * vSpark;
          float fadeOut = mix(1., restHalo, smoothstep(.82, 1.05, gather));
          float portalBoost = mix(1., 1.38 * (1. - smoothstep(.78, 1.0, uSplit)), step(.001, uSplit));
          float alpha = (1. - smoothstep(.14, .51, length(gl_PointCoord - .5))) * smoothstep(0., .16, gather) * .78 * fadeOut * portalBoost;
          gl_FragColor = vec4(ink, alpha);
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

    // X2 + V13: Sculptural Cloisonné Obsidian-Lacquer & Brushed-Gold 「工」 & 「匠」 Monument + Kinetic Astrolabe Halo
    const makePolyShape = pts => {
      const s = new THREE.Shape();
      s.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
      s.closePath();
      return s;
    };
    const extrudeOpts = {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.0042,
      bevelSize: 0.0032,
      bevelSegments: 3,
      curveSegments: 10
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

    const craftShaderUniforms = {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uPortalGlow: { value: 0 }
    };
    const origamiFaceMatBase = new THREE.MeshStandardMaterial({
      color: 0x0e0906,
      roughness: 0.56,
      metalness: 0.14,
      envMapIntensity: 0.22,
      emissive: 0x160c04,
      emissiveIntensity: 0.012
    });
    origamiFaceMatBase.onBeforeCompile = shader => {
      shader.uniforms.uCraftTime = craftShaderUniforms.uTime;
      shader.uniforms.uCraftHover = craftShaderUniforms.uHover;
      shader.uniforms.uPortalGlow = craftShaderUniforms.uPortalGlow;
      shader.vertexShader = "varying vec3 vCraftLocal;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", "#include <begin_vertex>\nvCraftLocal = position;"
      );
      shader.fragmentShader = "uniform float uCraftTime, uCraftHover, uPortalGlow;\nvarying vec3 vCraftLocal;\n" + shader.fragmentShader.replace(
        "#include <output_fragment>",
        "vec3 oV = normalize(vViewPosition);\n" +
        "vec3 oN = normalize(normal);\n" +
        "float oFresnel = pow(1.0 - clamp(abs(dot(oV, oN)), 0.0, 1.0), 2.1);\n" +
        // Diagonal imperial gold-foil sheen sweeping rhythmically across the hand-hammered deep ebony-lacquer strokes!
        "float diag = vCraftLocal.x * 2.4 + vCraftLocal.y * 1.9;\n" +
        "float sweepPhase = mod(uCraftTime * 0.52, 4.2) - 1.4;\n" +
        "float sweep = exp(-pow((diag - sweepPhase) * 4.2, 2.0)) * (0.26 + 0.56 * uCraftHover + 0.78 * uPortalGlow);\n" +
        "float hammer = 0.88 + 0.12 * sin(vCraftLocal.x * 95.0) * cos(vCraftLocal.y * 95.0);\n" +
        "vec3 goldRim = vec3(0.96, 0.74, 0.34) * oFresnel * (0.40 + 0.58 * uCraftHover + 0.70 * uPortalGlow) * hammer;\n" +
        "vec3 goldSweep = vec3(1.0, 0.86, 0.50) * sweep * hammer;\n" +
        // Clamp specular washout from overhead lamp so faces remain deep regal imperial obsidian-bronze at every viewing angle!
        "vec3 deepLacquer = (min(outgoingLight * 0.34, vec3(0.22, 0.15, 0.09)) + vec3(0.045, 0.028, 0.014)) * hammer;\n" +
        "outgoingLight = deepLacquer + goldRim + goldSweep;\n" +
        "#include <output_fragment>"
      );
    };
    origamiFaceMatBase.customProgramCacheKey = () => "origami-gilded-face-v13r2";
    const origamiFaceMat = useExteriorShadow(THREE, origamiFaceMatBase);

    const origamiEdgeMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xcf9f48,
      roughness: 0.34,
      metalness: 0.62,
      envMapIntensity: 1.08,
      emissive: 0x3b2408,
      emissiveIntensity: 0.24
    }));
    const goldInlayMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xdfb25c,
      roughness: 0.30,
      metalness: 0.70,
      envMapIntensity: 1.12,
      emissive: 0x422808,
      emissiveIntensity: 0.24
    }));
    const strutMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xe2d3ba,
      roughness: 0.68,
      metalness: 0.06,
      side: THREE.DoubleSide
    }));

    const baseY = WINDOW_CENTER - 0.245;
    const baseZ = 0.046;
    const origamiRoot = new THREE.Group();
    origamiRoot.name = "craftsman-origami-letters";
    origamiRoot.visible = false;
    group.add(origamiRoot);

    // V13 Two-tier stepped architectural ivory & inlaid-brass plinth grounding 「工」「匠」
    const sillGroup = new THREE.Group();
    sillGroup.position.set(0, baseY - 0.008, baseZ + 0.008);
    const sillMesh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.015, 0.076), strutMat);
    sillMesh.receiveShadow = true;
    const sillLower = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.009, 0.092), strutMat);
    sillLower.position.set(0, -0.010, 0.004);
    sillLower.receiveShadow = true;
    const sillBrassLine = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.0046, 0.006), goldInlayMat);
    sillBrassLine.position.set(0, 0.003, 0.038);
    // Tiny carved cinnabar jewel cabochon inset dead-center on the plinth apron (朱砂宝珠镶嵌)
    const sillJewel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.016, 0.008, 16),
      useExteriorShadow(THREE, new THREE.MeshStandardMaterial({ color: 0xa61d14, roughness: 0.24, metalness: 0.18, emissive: 0x380704, emissiveIntensity: 0.34 }))
    );
    sillJewel.rotation.x = Math.PI / 2;
    sillJewel.position.set(0, 0.002, 0.041);
    sillGroup.add(sillMesh, sillLower, sillBrassLine, sillJewel);
    origamiRoot.add(sillGroup);

    // V13 Suspended Precision Brass Astrolabe Gimbal Rings + Whisper-Warm Lantern Corona behind 「工」「匠」
    // (castShadow = false so idle silky orbital rotation costs ZERO shadow-map rebuilds!)
    const astrolabeGroup = new THREE.Group();
    astrolabeGroup.name = "craftsman-astrolabe-halo";
    astrolabeGroup.position.set(0, WINDOW_CENTER + 0.015, -0.018);
    const ringBrassMat = new THREE.MeshStandardMaterial({
      color: 0xb68432, roughness: 0.36, metalness: 0.62, envMapIntensity: 0.92,
      emissive: 0x2c1a06, emissiveIntensity: 0.012
    });
    const outerGimbal = new THREE.Group();
    const outerRingMesh = new THREE.Mesh(new THREE.TorusGeometry(0.615, 0.0092, 10, 72), ringBrassMat);
    outerGimbal.add(outerRingMesh);
    const tickGeo = new THREE.BoxGeometry(0.0085, 0.032, 0.0085);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(tickGeo, ringBrassMat);
      tick.position.set(Math.cos(a) * 0.615, Math.sin(a) * 0.615, 0);
      tick.rotation.z = a + Math.PI / 2;
      if (k % 3 === 0) tick.scale.set(1.45, 1.55, 1.3);
      outerGimbal.add(tick);
    }
    const innerGimbal = new THREE.Group();
    innerGimbal.rotation.x = 0.22;
    const innerRingMesh = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.0062, 10, 64), ringBrassMat);
    innerGimbal.add(innerRingMesh);
    const studGeo = new THREE.OctahedronGeometry(0.015, 0);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const stud = new THREE.Mesh(studGeo, goldInlayMat);
      stud.position.set(Math.cos(a) * 0.505, Math.sin(a) * 0.505, 0);
      innerGimbal.add(stud);
    }
    // Deep obsidian-cosmos portal veil inside the 步步锦 aperture: invisible at rest (0% opacity so hollow window stays pure),
    // smoothly deepening to starry imperial obsidian during portal fly-through so zero white paper glare bleeds behind the parting gates!
    const portalVoidMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: {
        uVeil: { value: 0 },
        uTime: craftShaderUniforms.uTime
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        uniform float uVeil, uTime;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float a = atan(p.y, p.x);
          float rays = 0.5 + 0.5 * sin(a * 14.0 + uTime * 0.9) * cos(a * 7.0 - uTime * 0.5);
          vec3 col = mix(vec3(0.03, 0.022, 0.016), vec3(0.18, 0.11, 0.05), exp(-r * r * 2.8) * (0.65 + 0.35 * rays));
          col += vec3(0.42, 0.26, 0.10) * exp(-r * r * 7.5) * uVeil;
          gl_FragColor = vec4(col, uVeil * 0.97);
          #include <encodings_fragment>
        }`
    });
    const portalVoidDisc = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.52), portalVoidMat);
    portalVoidDisc.position.set(0, WINDOW_CENTER, -0.042);
    portalVoidDisc.visible = false;
    origamiRoot.add(portalVoidDisc);
    // Whisper-soft golden aperture corona shader (subtle warm sheen at rest; golden corona rays on hover & portal entry!)
    const coronaMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: craftShaderUniforms.uTime,
        uHover: craftShaderUniforms.uHover,
        uPortalGlow: craftShaderUniforms.uPortalGlow
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        uniform float uTime, uHover, uPortalGlow;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float a = atan(p.y, p.x);
          float rays = 0.82 + 0.18 * sin(a * 12.0 + uTime * 0.85) * cos(a * 6.0 - uTime * 0.45);
          float core = exp(-r * r * 5.2) * (0.04 + 0.24 * uHover + 0.52 * uPortalGlow);
          float ring = exp(-pow((r - 0.72) * 11.0, 2.0)) * (0.05 + 0.22 * uHover + 0.42 * uPortalGlow);
          float fade = smoothstep(1.0, 0.35, r);
          vec3 col = mix(vec3(0.88, 0.60, 0.24), vec3(1.0, 0.86, 0.56), core + uPortalGlow * 0.35);
          gl_FragColor = vec4(col, (core + ring) * rays * fade);
          #include <encodings_fragment>
        }`
    });
    const coronaDisc = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), coronaMat);
    coronaDisc.position.z = -0.025;
    astrolabeGroup.add(coronaDisc, outerGimbal, innerGimbal);
    origamiRoot.add(astrolabeGroup);

    // Generous invisible clickable hit plane across the 「工匠」 aperture so clicking anywhere on the sculpture or frame opens the Sanctuary!
    const portalHitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 1.24),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
    );
    portalHitPlane.position.set(0, WINDOW_CENTER, baseZ + 0.032);
    portalHitPlane.name = "craftsman-portal-hit";
    origamiRoot.add(portalHitPlane);

    const strutShape = makePolyShape([[0, 0], [0.065, 0], [0, 0.22]]);
    const strutGeo = new THREE.ShapeGeometry(strutShape);
    const hitTargets = [portalHitPlane];

    const buildStandingChar = (name, xPos, shapes) => {
      const hinge = new THREE.Group();
      hinge.name = name;
      hinge.position.set(xPos, baseY, baseZ);
      for (const sh of shapes) {
        const geo = new THREE.ExtrudeGeometry(sh, extrudeOpts);
        geo.translate(0, 0, -0.015);
        const mesh = new THREE.Mesh(geo, [origamiFaceMat, origamiEdgeMat]);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        hinge.add(mesh);
        hitTargets.push(mesh);
        // Micro-offset gold-foil cloisonné relief rim behind each stroke so every contour shimmers delicately!
        const inlayGeo = new THREE.ShapeGeometry(sh, 10);
        const inlay = new THREE.Mesh(inlayGeo, goldInlayMat);
        inlay.scale.set(1.035, 1.028, 1);
        inlay.position.set(0, -0.006, -0.019);
        hinge.add(inlay);
      }
      // Subtle paper V-fold easel brace tucked behind each standing glyph
      const brace = new THREE.Mesh(strutGeo, strutMat);
      brace.rotation.y = Math.PI / 2;
      brace.position.set(0, 0.006, -0.021);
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
    let hovering = false;
    let hoverLevel = 0;
    let portalSplit = 0;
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
          roughness: 0.68, metalness: 0.14, envMapIntensity: 0.24, emissive: 0x2d1908, emissiveIntensity: 0.012
        });
        const faceMat = new THREE.MeshStandardMaterial({
          map: faceTex, alphaTest: 0.34, transparent: false, side: THREE.DoubleSide,
          roughness: 0.64, metalness: 0.18, envMapIntensity: 0.20, emissive: 0x1a0c03, emissiveIntensity: 0.012
        });
        const faceDepthMat = new THREE.MeshDepthMaterial({
          depthPacking: THREE.RGBADepthPacking, map: faceTex, alphaTest: 0.34, side: THREE.DoubleSide
        });
        customResources.push(edgeMat, faceMat, faceDepthMat);
        // Stack depth-stepped laser-cut cardstock layers so every custom glyph has true 3D thickness + crisp cast shadow
        for (let s = 0; s < depthSlices; s++) {
          const isFront = s === depthSlices - 1;
          const m = new THREE.Mesh(planeGeo, isFront ? faceMat : edgeMat);
          m.position.set(0, glyphSize * 0.48, -totalDepth * 0.5 + (s / (depthSlices - 1)) * totalDepth);
          m.castShadow = isFront;
          if (isFront) m.customDepthMaterial = faceDepthMat;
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

    function applyPortalSplitLayout() {
      const p = portalSplit;
      const ignite = THREE.MathUtils.smoothstep(p, 0.0, 0.34);
      const part = THREE.MathUtils.smoothstep(p, 0.22, 0.90);
      const partEased = part * part * (3 - 2 * part);
      const veilAmt = THREE.MathUtils.smoothstep(p, 0.04, 0.44);
      portalVoidMat.uniforms.uVeil.value = veilAmt;
      portalVoidDisc.visible = veilAmt > 0.005;
      portalVoidDisc.scale.setScalar(1 + 0.35 * partEased);
      craftShaderUniforms.uPortalGlow.value = ignite;
      material.uniforms.uSplit.value = partEased;
      origamiEdgeMat.emissiveIntensity = 0.22 + 0.36 * hoverLevel + 0.58 * ignite;
      goldInlayMat.emissiveIntensity = 0.24 + 0.34 * hoverLevel + 0.60 * ignite;
      ringBrassMat.emissiveIntensity = 0.18 + 0.32 * hoverLevel + 0.55 * ignite;
      const ringScale = (0.92 + 0.08 * THREE.MathUtils.smoothstep(material.uniforms.gather.value, 0.42, 0.96)) *
        (1 + 0.055 * hoverLevel + 0.62 * partEased);
      astrolabeGroup.scale.setScalar(Math.max(0.001, ringScale));
      astrolabeGroup.position.z = -0.018 - 0.14 * partEased;
      sillGroup.position.y = baseY - 0.008 - 0.18 * partEased;
      sillGroup.scale.y = Math.max(0.01, 1 - partEased * 0.85);
      const count = activeBreeze.length;
      for (let i = 0; i < count; i++) {
        const b = activeBreeze[i];
        const dir = b.xCenter === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(b.xCenter);
        b.hinge.position.x = b.xCenter + dir * 0.84 * partEased;
        b.hinge.position.z = baseZ + 0.022 * hoverLevel + 0.16 * partEased;
        b.hinge.position.y = baseY + 0.012 * hoverLevel * (1 - partEased);
        if (p > 0.001) {
          b.hinge.rotation.y = b.ry - dir * 0.52 * partEased;
          b.hinge.rotation.x = b.restX + b.rx * (1 - partEased) + 0.14 * ignite * (1 - partEased);
        }
      }
    }

    function applyOrigamiPose(g) {
      const showOrigami = g > 0.36;
      origamiRoot.visible = showOrigami;
      if (!showOrigami) return;
      const sillReveal = THREE.MathUtils.smoothstep(g, 0.36, 0.64);
      sillGroup.scale.set(sillReveal, 1, 1);
      const haloReveal = THREE.MathUtils.smoothstep(g, 0.44, 0.92);
      astrolabeGroup.visible = haloReveal > 0.01;
      const count = activeBreeze.length;
      for (let i = 0; i < count; i++) {
        const b = activeBreeze[i];
        const startAt = 0.38 + (count > 1 ? (i / (count - 1)) * 0.16 : 0);
        const raw = THREE.MathUtils.clamp((g - startAt) / 0.44, 0, 1);
        const smooth = raw * raw * (3 - 2 * raw);
        const bounce = Math.sin(raw * Math.PI * 1.85) * (1 - raw) * (1 - raw) * 0.12;
        b.fold = THREE.MathUtils.clamp(smooth + bounce, 0, 1.06);
        const foldedAngle = -Math.PI * 0.48;
        b.hinge.rotation.x = foldedAngle + b.fold * (b.restX - foldedAngle) + b.rx;
        b.hinge.rotation.y = b.ry;
        const sc = 0.86 + 0.14 * smooth;
        b.hinge.scale.set(sc, Math.max(0.01, sc), sc);
      }
      applyPortalSplitLayout();
      if (astrolabeGroup.visible && portalSplit <= 0.001) {
        astrolabeGroup.scale.setScalar(Math.max(0.01, haloReveal * (1 + 0.055 * hoverLevel)));
      }
    }

    function setHover(active) {
      hovering = Boolean(active);
    }

    function setPortalSplit(progress) {
      portalSplit = THREE.MathUtils.clamp(Number(progress) || 0, 0, 1);
      if (origamiRoot.visible) applyPortalSplitLayout();
    }

    function updateBreeze(dt, pointerX, pointerY, active, elapsed = 0) {
      if (!group.visible) return false;
      const step = Math.min(Math.max(dt, 0), 0.05);
      craftShaderUniforms.uTime.value = elapsed || (craftShaderUniforms.uTime.value + step);
      material.uniforms.uTime.value = craftShaderUniforms.uTime.value;

      const hoverTarget = active && hovering && portalSplit < 0.05 ? 1 : 0;
      const prevHover = hoverLevel;
      hoverLevel += (hoverTarget - hoverLevel) * (1 - Math.exp(-step * 9.5));
      if (Math.abs(hoverLevel - hoverTarget) < 0.0005) hoverLevel = hoverTarget;
      craftShaderUniforms.uHover.value = hoverLevel;
      material.uniforms.uHover.value = hoverLevel;

      // Silky harmonic counter-rotation of the brushed-brass astrolabe gimbal rings (0 shadow rebuild cost!)
      if (astrolabeGroup.visible) {
        const spinBoost = 1 + hoverLevel * 2.8 + portalSplit * 5.2;
        outerGimbal.rotation.z -= step * 0.14 * spinBoost;
        innerGimbal.rotation.z += step * 0.21 * spinBoost;
        innerGimbal.rotation.y = Math.sin(craftShaderUniforms.uTime.value * 0.45) * 0.18 + hoverLevel * 0.16;
      }

      if (phase !== "formed" || !origamiRoot.visible) return false;
      let moving = Math.abs(hoverLevel - prevHover) > 0.001;
      for (let i = 0; i < activeBreeze.length; i++) {
        const b = activeBreeze[i];
        let targetY = 0;
        let targetX = 0;
        if (active && portalSplit < 0.05) {
          const localX = pointerX - (0.34 + b.xCenter * 0.42);
          const localY = pointerY - 0.10;
          const dist = Math.hypot(localX, localY);
          const influence = Math.max(0, 1 - dist / 0.82);
          const gust = influence * influence;
          targetY = THREE.MathUtils.clamp(-localX * 0.62 * gust, -0.26, 0.26);
          targetX = THREE.MathUtils.clamp(localY * 0.32 * gust + hoverLevel * 0.06, -0.14, 0.16);
        }
        const k = 38.0;
        const damp = 8.4;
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
        if (portalSplit < 0.001) {
          b.hinge.rotation.x = b.restX + b.rx;
          b.hinge.rotation.y = b.ry;
        }
      }
      applyPortalSplitLayout();
      return moving;
    }

    let tween, phase = "hidden";
    function hide() {
      tween?.kill();
      phase = "hidden";
      hovering = false;
      hoverLevel = 0;
      portalSplit = 0;
      portalVoidDisc.visible = false;
      portalVoidMat.uniforms.uVeil.value = 0;
      craftShaderUniforms.uHover.value = 0;
      craftShaderUniforms.uPortalGlow.value = 0;
      material.uniforms.uHover.value = 0;
      material.uniforms.uSplit.value = 0;
      group.visible = false;
      origamiRoot.visible = false;
      for (const b of activeBreeze) b.rx = b.ry = b.vx = b.vy = 0;
    }
    function foldDown(duration = 0.19) {
      if (!group.visible) return;
      tween?.kill();
      hovering = false;
      phase = "folding";
      const proxy = { g: material.uniforms.gather.value };
      tween = gsap.to(proxy, {
        g: 0.34, duration, ease: "power3.inOut",
        onUpdate: () => {
          material.uniforms.gather.value = proxy.g;
          applyOrigamiPose(proxy.g);
        },
        onComplete: () => hide()
      });
    }
    function play(instant) {
      tween?.kill();
      group.visible = true;
      portalSplit = 0;
      craftShaderUniforms.uPortalGlow.value = 0;
      material.uniforms.uSplit.value = 0;
      for (const b of activeBreeze) b.rx = b.ry = b.vx = b.vy = 0;
      material.uniforms.gather.value = instant ? 1.05 : 0;
      signature.material.opacity = 0;
      applyOrigamiPose(instant ? 1.05 : 0);
      phase = instant ? "formed" : "forming";
      if (!instant) {
        tween = gsap.to(material.uniforms.gather,{
          value:1.05,duration:1.52,ease:"power2.inOut",
          onUpdate:() => {
            const g = material.uniforms.gather.value;
            signature.material.opacity = 0;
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
      hitTargets,
      play,
      hide,
      foldDown,
      setHover,
      setPortalSplit,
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
    // Reuse the first 180 paper motes for the silk thread carried over the spine.
    const threads=new Float32Array(origins.length);
    for(let i=0;i<Math.min(180,threads.length);i++) threads[i]=(i+1)/180;
    geometry.setAttribute("thread",new THREE.BufferAttribute(threads,1));
    const uniforms = {
      travel:{value:0}, amount:{value:0}, stitch:{value:0}, pixelRatio:{value:pixelRatio},
      drift:{value:new THREE.Vector3(...drift)}
    };
    const material = new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms,
      vertexShader:`
        attribute float thread;
        uniform float travel, amount, pixelRatio, stitch;
        uniform vec3 drift;
        varying float opacity, tint;
        void main() {
          float seed = fract(sin(dot(position,vec3(13.84,41.73,91.91)))*43758.54);
          float life = clamp(travel*(.85+seed*.3) - seed*.15,0.,1.);
          vec3 p = position + drift * vec3(life, sin(3.14159*life), life) * (.35+.65*seed);
          float curl = life*6.28318 + seed*34.;
          float wave = sin(life*3.14159);
          p += vec3(sin(curl),cos(curl*.85),sin(curl+.88)) * wave * (.035+.12*seed);
          p.y += wave*wave*seed*.135;
          bool onSilk=stitch>0. && thread>0.;
          if(onSilk){
            float u=clamp((travel-.14)*1.94,0.,1.);
            float theta=3.14159*smoothstep(0.,1.12,u+.125-.31*thread);
            float arc=sin(theta);
            vec2 curl=vec2(cos(23.*thread+u*6.),sin(23.*thread+u*6.));
            p=vec3(2.24*cos(theta),.41+1.46*arc,1.27-.42*arc);
            p.yz+=curl*(.024+.074*thread)*arc;
          }
          vec4 eye = modelViewMatrix * vec4(p,1.);
          gl_Position = projectionMatrix * eye;
          gl_PointSize = (clamp((9.+11.*seed)/max(.2,-eye.z),1.,4.8)+step(.89,seed)*10.*wave)*pixelRatio;
          opacity = amount * smoothstep(.015,.28,life) * (1.-smoothstep(.6,1.,life));
          tint = seed;
          if(onSilk){
            float taper=1.-thread;
            gl_PointSize=(2.+4.*taper+11.*step(.977,taper))*pixelRatio;
            opacity=taper*(.75+.25*seed)*stitch;
            tint=thread<.045?1.:-.5;
          }
        }`,
      fragmentShader:`
        varying float opacity, tint;
        void main() {
          vec2 p = gl_PointCoord-.5;
          float edge = length(vec2(p.x,p.y*(1.1+tint*.8)));
          vec3 color = mix(vec3(.54,.31,.12),vec3(.92,.84,.68),smoothstep(.3,.8,tint));
          float star = step(.89,tint);
          float rays = max(0.,1.-min(abs(p.x),abs(p.y))*32.)*(1.-smoothstep(.0,.5,length(p)));
          if(tint<0.) color=mix(vec3(1.,.49,.071),vec3(.33,.053,.004),smoothstep(.08,.39,edge));
          color = mix(color,vec3(1.,.46,.066),star);
          color += vec3(.64,.69,.52)*star*(1.-smoothstep(.0,.15,length(p)));
          gl_FragColor = vec4(color,opacity*(1.-smoothstep(.03,.49-.27*star,edge)+star*rays));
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
    return {cloud,sample,stitch:uniforms.stitch,resize(ratio) { uniforms.pixelRatio.value = ratio; }};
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
      { token: "429", size: 168, label: "第 3 步 · 通道 A", detail: "第 1 次尝试返回 HTTP 429，触发短冷却" },
      { token: "换路 B", size: 92, label: "第 4 步 · 换路决策", detail: "沿原追踪号切至通道 B（结果待回）" },
      { token: "200", size: 168, label: "第 5 步 · 备用返回", detail: "备用通道 B 返回 HTTP 200" },
      { token: "completed", size: 58, label: "第 6 步 · 回执", detail: "attempts = 2 · usage_source = official" }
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
    const paperSkin = paintRoom(768, 768, (ctx, w, h) => {
      ctx.fillStyle = "#f4eee0";
      ctx.fillRect(0, 0, w, h);
      const random = paperRandom(17423);
      for (let i = 0; i < 84; i++) {
        const x = random() * w;
        const y = random() * h;
        const radius = 12 + random() * 130;
        const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius);
        cloud.addColorStop(0, i % 3 ? "rgba(255, 250, 238, 0.24)" : "rgba(128, 108, 82, 0.10)");
        cloud.addColorStop(1, "rgba(150, 130, 102, 0)");
        ctx.fillStyle = cloud;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      // V5 Subtle palace coffered caisson & Suzhou ice-crackle blind-emboss texture inside the 429 gallery
      ctx.strokeStyle = "rgba(148, 114, 68, 0.14)";
      ctx.lineWidth = 1.4;
      const cell = 96;
      for (let gx = 0; gx <= w; gx += cell) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (let gy = 0; gy <= h; gy += cell) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(176, 134, 66, 0.12)";
      ctx.lineWidth = 1.0;
      for (let gy = 0; gy < h; gy += cell) {
        for (let gx = 0; gx < w; gx += cell) {
          ctx.strokeRect(gx + 10, gy + 10, cell - 20, cell - 20);
          ctx.beginPath();
          ctx.moveTo(gx + 10, gy + 32); ctx.lineTo(gx + 32, gy + 10);
          ctx.moveTo(gx + cell - 10, gy + 32); ctx.lineTo(gx + cell - 32, gy + 10);
          ctx.moveTo(gx + 10, gy + cell - 32); ctx.lineTo(gx + 32, gy + cell - 10);
          ctx.moveTo(gx + cell - 10, gy + cell - 32); ctx.lineTo(gx + cell - 32, gy + cell - 10);
          ctx.stroke();
        }
      }
      for (const [count, strokeStyle, lineWidth] of [
        [2400, "rgba(255, 248, 232, 0.15)", .55],
        [2000, "rgba(255, 250, 236, 0.16)", .75],
        [2200, "rgba(92, 72, 52, 0.085)", .56]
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
        face.addColorStop(0, "#fbf4e6");
        face.addColorStop(0.55, "#f2e4ca");
        face.addColorStop(1, "#dfd0b3");
        ctx.fillStyle = face;
        ctx.fillRect(0, 0, 1024, 640);
        // Subtle rag-paper texture & soft hand-toned deckle margin (leaves center crisp for typography).
        ctx.globalAlpha = 0.09;
        ctx.drawImage(paperSkin.image, 0, 0, 1024, 640);
        ctx.globalAlpha = 1;
        const edgeGrad = ctx.createRadialGradient(512, 320, 290, 512, 320, 640);
        edgeGrad.addColorStop(0, "rgba(110, 78, 46, 0)");
        edgeGrad.addColorStop(1, "rgba(74, 48, 26, 0.14)");
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, 1024, 640);
        // Bright cut-paper outer catch-light rim so knife-edge cardstock thickness reads crisply against darkened rear gallery.
        ctx.strokeStyle = "rgba(255, 251, 240, 0.92)";
        ctx.lineWidth = 7;
        ctx.strokeRect(4, 4, 1016, 632);
        // Fine blind-debossed double archival mount hairline with corner registration ticks.
        ctx.strokeStyle = "rgba(132, 92, 50, 0.78)";
        ctx.lineWidth = 3;
        ctx.strokeRect(24, 22, 976, 596);
        ctx.strokeStyle = "rgba(132, 92, 50, 0.36)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(36, 34, 952, 572);
        ctx.fillStyle = "rgba(128, 90, 52, 0.68)";
        for (const [cx, cy, sx, sy] of [[24, 22, 1, 1], [1000, 22, -1, 1], [24, 618, 1, -1], [1000, 618, -1, -1]]) {
          ctx.fillRect(cx, cy, sx * 22, sy * 3);
          ctx.fillRect(cx, cy, sx * 3, sy * 22);
        }
        ctx.fillStyle = "#2d1d12";
        ctx.font = "700 44px " + serif;
        ctx.textAlign = "center";
        ctx.fillText(beat.label, 512, 118);
        ctx.fillStyle = idx <= 1 ? "#5e170c" : "#15100b";
        ctx.font = "700 " + beat.size + "px " + serif;
        ctx.fillText(beat.token, 512, 318);
        ctx.font = "700 45px " + serif;
        ctx.fillStyle = "#1c130d";
        ctx.fillText(beat.detail, 512, 448);
        ctx.font = "600 34px " + serif;
        ctx.fillStyle = "#3c2c1e";
        ctx.fillText("JJH BUILDS · 429 ROUTE", 512, 558);
      });
      cardMaps.push(map);
      const glow = { value: idx === 0 ? 0.08 : 0.24 };
      const faceMat = new THREE.MeshStandardMaterial({
        map, color: 0xf4ead8, roughness: 0.74, metalness: 0,
        envMapIntensity: 0.22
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
      // Layered warm walnut backing plies + luminous ivory cut-paper bevel mat-board trim ([faceHex, cutHex] arrays!).
      const darkBack = [0x6c5440, 0x4e3b2a];
      const darkPly = [0x4c3a2c, 0x38291e];
      const brightRim = [0xf8efe0, 0xd8c39f];
      mountBoardInto(pFaces, pCuts, [0.714, 0.464, 0.014], [sign * 0.014, -0.008, -0.018],
        darkBack, 211 + idx * 7, [0, 0, sign * 0.014], 0.005, 0.008);
      mountBoardInto(pFaces, pCuts, [0.664, 0.474, 0.012], [-sign * 0.018, 0.006, -0.032],
        darkPly, 212 + idx * 7, [0, 0, -sign * 0.018], 0.005, 0.009);
      // 4-sided luminous ivory cut-paper bevel molding highlighting cardstock edge thickness.
      mountBoardInto(pFaces, pCuts, [0.684, 0.020, 0.015], [0, 0.214, 0.008], brightRim, 215 + idx * 7, upright, 0.003, 0.004);
      mountBoardInto(pFaces, pCuts, [0.684, 0.020, 0.015], [0, -0.214, 0.008], brightRim, 216 + idx * 7, upright, 0.003, 0.004);
      mountBoardInto(pFaces, pCuts, [0.020, 0.412, 0.015], [-0.332, 0, 0.008], brightRim, 217 + idx * 7, upright, 0.003, 0.004);
      mountBoardInto(pFaces, pCuts, [0.020, 0.412, 0.015], [0.332, 0, 0.008], brightRim, 218 + idx * 7, upright, 0.003, 0.004);
      // Slotted display base cleat + rear angled easel support prop.
      mountBoardInto(pFaces, pCuts, [0.56, 0.036, 0.072], [sign * 0.008, -0.222, -0.008],
        darkBack, 213 + idx * 7, upright, 0.004, 0.005);
      mountBoardInto(pFaces, pCuts, [0.62, 0.018, 0.098], [-sign * 0.006, -0.246, -0.004],
        facing, 214 + idx * 7, upright, 0.004, 0.006);
      mountBoardInto(pFaces, pCuts, [0.11, 0.30, 0.014], [sign * 0.09, -0.08, -0.078],
        darkPly, 219 + idx * 7, [-0.28, sign * 0.14, 0], 0.004, 0.006);
      for (const [bData, bMat] of [[pFaces, roomFaceMat], [pCuts, roomCutMat]]) {
        const bGeo = new THREE.BufferGeometry();
        roomBatches.push([bGeo, bData]);
        const bMesh = new THREE.Mesh(bGeo, bMat);
        bMesh.castShadow = true;
        holder.add(bMesh);
      }
      holder.userData.cardGlow = glow;
      holder.userData.faceMat = faceMat;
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

    const dustPositions = new Float32Array(140 * 3);
    let dustSeed = 90210;
    for (let i = 0; i < dustPositions.length; i += 3) {
      dustSeed = (Math.imul(dustSeed, 1664525) + 1013904223) >>> 0;
      const a = dustSeed / 4294967296;
      dustSeed = (Math.imul(dustSeed, 1664525) + 1013904223) >>> 0;
      const b = dustSeed / 4294967296;
      dustSeed = (Math.imul(dustSeed, 1664525) + 1013904223) >>> 0;
      const c = dustSeed / 4294967296;
      // V6: Confine chamber dust strictly inside the slanted side window light beam so 0 flecks cross the reading typography!
      const alongBeam = b; // 0 near upper-left window source (-0.52, 0.61), 1 deeper along side pilaster
      const xBeam = -0.82 + a * 0.42 + alongBeam * 0.14;
      const yBeam = 0.56 - alongBeam * 0.72 + (a - 0.5) * 0.18;
      // Keep the central card reading corridor (x > -0.36 && y < 0.08) completely clean
      dustPositions[i] = yBeam < 0.10 ? Math.min(xBeam, -0.44 - a * 0.18) : xBeam;
      dustPositions[i + 1] = yBeam;
      dustPositions[i + 2] = -0.38 - c * 1.95;
    }
    const dustMap = paintRoom(32, 32, (ctx, w, h) => {
      const falloff = ctx.createRadialGradient(w * 0.5, h * 0.5, 1, w * 0.5, h * 0.5, w * 0.46);
      falloff.addColorStop(0, "rgba(255, 255, 255, 0.88)");
      falloff.addColorStop(0.4, "rgba(255, 255, 255, 0.36)");
      falloff.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = falloff;
      ctx.fillRect(0, 0, w, h);
    });
    const dust = new THREE.Points(
      new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dustPositions, 3)),
      clipArchitecture(new THREE.PointsMaterial({
        map: dustMap, color: 0xf3ddb8, size: 0.0085, transparent: true, opacity: 0.32,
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
      note.fillText("429 限流自动换路", 512, 74);
      note.font = "600 36px " + serif;
      note.fillText("CHANNEL A 429 → CHANNEL B 200", 512, 132);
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

    // V7: Engraved Antique-Brass Astrolabe Routing Track (`429 · 短冷却 · 200 · completed`), etched station pins & glowing bead
    // Reuses captionMesh (mapped Basic + toneMapped:false) & contactMesh (mapped Basic + transparent) clipArchitecture shaders (0 new shaders!)
    const whitePixel = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
    whitePixel.needsUpdate = true;
    const railGroup = new THREE.Group();
    railGroup.position.set(0, -0.715, -0.66);
    const railMap = paintRoom(1024, 192, rctx => {
      const bg = rctx.createLinearGradient(0, 0, 1024, 0);
      bg.addColorStop(0, "#231912");
      bg.addColorStop(0.5, "#312319");
      bg.addColorStop(1, "#231912");
      rctx.fillStyle = bg;
      rctx.fillRect(0, 0, 1024, 192);
      // Antique-brass perimeter double engraving
      rctx.strokeStyle = "#c89b52";
      rctx.lineWidth = 4;
      rctx.strokeRect(8, 8, 1008, 176);
      rctx.strokeStyle = "rgba(218, 176, 104, 0.42)";
      rctx.lineWidth = 1.5;
      rctx.strokeRect(18, 18, 988, 156);
      // Recessed central routing groove + fine vernier ticks
      rctx.fillStyle = "#130d09";
      rctx.fillRect(68, 54, 888, 22);
      rctx.strokeStyle = "#b98a42";
      rctx.lineWidth = 2;
      rctx.strokeRect(68, 54, 888, 22);
      rctx.fillStyle = "rgba(224, 182, 112, 0.52)";
      for (let i = 0; i <= 48; i++) {
        const tx = 86 + (i / 48) * 852;
        const major = i % 16 === 0;
        rctx.fillRect(tx - 1, major ? 34 : 42, major ? 3 : 1.5, major ? 18 : 10);
        rctx.fillRect(tx - 1, 78, major ? 3 : 1.5, major ? 18 : 10);
      }
      // Crisp engraved station labels aligned with the 4 pins
      const labels = ["第 3 步 · 429", "第 4 步 · 换路 B", "第 5 步 · 200", "第 6 步 · 入账"];
      rctx.textAlign = "center";
      rctx.textBaseline = "middle";
      rctx.font = "700 28px " + serif;
      labels.forEach((lbl, i) => {
        const lx = 114 + i * 265;
        rctx.fillStyle = i <= 1 ? "#f2b880" : "#e8d2a6";
        rctx.fillText(lbl, lx, 140);
      });
    });
    const railTrackMat = clipArchitecture(new THREE.MeshBasicMaterial({ map: railMap, toneMapped: false }));
    const railTrackPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.21), railTrackMat);
    railTrackPlate.rotation.x = -Math.PI / 2;
    railTrackPlate.position.set(0, 0.002, 0.032);
    railGroup.add(railTrackPlate);
    const railBrassMat = clipArchitecture(new THREE.MeshBasicMaterial({ map: whitePixel, color: 0x9c7238, toneMapped: false }));
    const railBase = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.008, 0.016), railBrassMat);
    railBase.position.y = 0.005;
    railGroup.add(railBase);
    const stationGeo = new THREE.CylinderGeometry(0.017, 0.020, 0.018, 16);
    const stationXs = [-0.42, -0.14, 0.14, 0.42];
    for (const sx of stationXs) {
      const pin = new THREE.Mesh(stationGeo, railBrassMat);
      pin.position.set(sx, 0.011, 0);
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
      const activeCardColor = new THREE.Color(0xfcf4e6);
      const recedingCardColor = new THREE.Color(0xc8b89f);
      plates.forEach((plate, i) => {
        const offset = i - focus;
        const abs = Math.abs(offset);
        const c = cardCadence[i] || cardCadence[0];
        // Active card seats square for crisp reading; flanking cards gently recede in warm archival ivory without turning dark.
        const stagger = Math.min(1, abs * 1.15);
        const focusWeight = Math.max(0, 1 - abs * 1.18);
        plate.position.set(
          offset * 0.295 + c.dx * stagger,
          -0.502 - abs * 0.042 + c.dy * stagger,
          -0.91 - abs * 0.39 + c.dz * stagger
        );
        plate.rotation.set(WINDOW_TILT * 0.68, -offset * 0.22 + c.yaw * stagger, c.roll * stagger);
        plate.userData.cardGlow.value = 0.08 + focusWeight * 0.16;
        if (plate.userData.faceMat) {
          plate.userData.faceMat.color.copy(recedingCardColor).lerp(activeCardColor, focusWeight * focusWeight);
        }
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
        miscMaps: [paperSkin, paperCut, contactMap, dustMap, captionMesh.material.map, railMap],
        miscMeshes: [contactMesh, shaft, dust, captionMesh, railTrackPlate]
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

  // V4 Masterpiece Engine: High-Resolution Laser-Cut Halftone Cotton-Paper Wall + True Through-Hole Shadow Depth
  // V5 National-Treasure Intangible Heritage × Paper Machines Laser-Cut Halftone Paper Wall:
  // Generates curved-top snow-ivory cardstock (1280px+) combining 1,200–1,800+ organic halftone micro-perforations
  // with traditional Chinese fine-cut 양刻 filigree (Begonia/Haitang windows, Ruyi clouds, 24-petal lotus mandalas,
  // antique-gold key-fret borders), true through-hole cast shadows (customDepthMaterial), slim 3D edge bevel & wireframe!
  const wallSpecs = [
    { w: 2.12, h: 1.44, archRise: 0.11, z: 0.00, tone: "#fcf9f2", edgeHex: 0xf7f1e5, pattern: "arch-lace", heritageMotif: "cloud-scroll", niches: true, stars: false, layerTag: "L0", seed: 301,
      aperture: { type: "arch", cx: 0, bottom: 0.16, w: 1.24, h: 1.12 } },
    { w: 2.04, h: 1.50, archRise: 0.12, z: -0.14, tone: "#f8f4ea", edgeHex: 0xf2eadc, pattern: "arch-lace", heritageMotif: "cloud-scroll", niches: true, stars: false, layerTag: "L1", seed: 302,
      aperture: { type: "arch", cx: 0, bottom: 0.15, w: 1.16, h: 1.06 } },
    { w: 1.96, h: 1.56, archRise: 0.13, z: -0.28, tone: "#f4eee2", edgeHex: 0xede4d3, pattern: "diag-band", heritageMotif: "cloud-scroll", niches: false, stars: true, layerTag: "L2", seed: 303,
      aperture: { type: "triple-arch", bottom: 0.16, w: 0.34, h: 0.86, span: 0.40 } },
    { w: 1.88, h: 1.62, archRise: 0.14, z: -0.42, tone: "#efe8da", edgeHex: 0xe7ddc9, pattern: "diag-band", heritageMotif: "none", niches: false, stars: false, layerTag: "L3", seed: 304,
      aperture: { type: "roundrect", cx: 0, bottom: 0.18, w: 1.12, h: 0.84, cr: 0.11 } },
    { w: 1.80, h: 1.68, archRise: 0.14, z: -0.56, tone: "#e9e1d0", edgeHex: 0xe0d5bf, pattern: "arch-lace", heritageMotif: "none", niches: false, stars: false, layerTag: "L4", seed: 305,
      aperture: { type: "roundrect", cx: 0, bottom: 0.22, w: 0.96, h: 0.72, cr: 0.10 } }
  ];
  const archSpecs = [
    { w: 2.12, h: 1.44, archRise: 0.10, z: 0.00, tone: "#fcf9f2", edgeHex: 0xf7f1e5, layerTag: "L0", seed: 401,
      aperture: { type: "circle", cx: 0.00, cy: 0.72, r: 0.56 } },
    { w: 2.04, h: 1.50, archRise: 0.11, z: -0.13, tone: "#f8f4ea", edgeHex: 0xf2eadc, layerTag: "L1", seed: 402,
      aperture: { type: "circle", cx: -0.02, cy: 0.75, r: 0.48 } },
    { w: 1.96, h: 1.56, archRise: 0.12, z: -0.26, tone: "#f4eee2", edgeHex: 0xede4d3, layerTag: "L2", seed: 403,
      aperture: { type: "circle", cx: -0.04, cy: 0.78, r: 0.41 } },
    { w: 1.88, h: 1.62, archRise: 0.13, z: -0.39, tone: "#efe8da", edgeHex: 0xe7ddc9, layerTag: "L3", seed: 404,
      aperture: { type: "circle", cx: -0.05, cy: 0.81, r: 0.34 } },
    { w: 1.80, h: 1.68, archRise: 0.14, z: -0.52, tone: "#e9e1d0", edgeHex: 0xe0d5bf, layerTag: "L4", seed: 405,
      aperture: { type: "circle", cx: -0.06, cy: 0.84, r: 0.27 } },
    { w: 1.71, h: 1.72, archRise: .17, z: -.65, tone: "#ded1b2", edgeHex: 0xd7c19c, layerTag:"L5", seed:406,
      aperture:{type:"circle",cx:-.065,cy:.85,r:.218} }
  ].map((spec,i) => ({
    ...spec, pattern: "radial-vortex", heritageMotif: i < 4 ? "lotus-mandala" : "none",
    stars: i < 3, niches: false
  }));

  function ridgeCut(spec,x){
    if(spec.seed<400) return 0;
    const seed=spec.seed-400;
    return .045*(1+Math.cos(x*8+seed*1.42)) + .018*(1+Math.sin(23*x+seed)) + .003*(1+Math.sin(135*x));
  }
  function paintWall(THREE, spec, canvas, field, transfer = false) {
    const {
      w = 2.08,
      h = 1.48,
      archRise = 0.11,
      aperture = { type: "circle", cx: 0, cy: 0.72, r: 0.54 },
      pattern = "radial-vortex", // "arch-lace" | "diag-band" | "radial-vortex"
      heritageMotif = "none", // "cloud-scroll" | "lotus-mandala" | "none"
      tone = "#faf6ee",
      edgeHex = 0xf4ece0,
      layerTag = "L0",
      seed = 101,
      niches = false,
      stars = false
    } = spec;

    const totalH = h + archRise;
    // Artwork uses drawing units; the taller upload grid does not squeeze arch radii.
    const cw=1280, ch=cw*totalH/w;
    canvas.width = canvas.height = 2048;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.scale(canvas.width/cw,canvas.height/ch);

    // Coordinate helpers: world (x in [-w/2, w/2], y in [0, totalH]) <-> canvas (px, py)
    const toX = x => ((x + w * 0.5) / w) * cw;
    const toY = y => (1 - y / totalH) * ch;
    const scaleX = cw / w;
    const scaleY = ch / totalH;
    const topYAt = x => {
      const nx = THREE.MathUtils.clamp(x / (w * 0.5), -1, 1);
      return h + archRise * (1 - nx * nx * 0.88) - ridgeCut(spec,x);
    };

    // 1. Snow-ivory museum cotton cardstock gradient (clips cleanly to curved-top contour)
    const traceOuter = c => {
      c.beginPath();
      c.moveTo(toX(-w * 0.5), toY(0));
      c.lineTo(toX(w * 0.5), toY(0));
      c.lineTo(toX(w * 0.5), toY(topYAt(w * 0.5)));
      const steps = seed>400 ? 128 : 48;
      for (let i = steps; i >= 0; i--) {
        const x = -w * 0.5 + (i / steps) * w;
        c.lineTo(toX(x), toY(topYAt(x)));
      }
      c.closePath();
    };

    ctx.clearRect(0, 0, cw, ch);
    ctx.save();
    traceOuter(ctx);
    ctx.clip();

    const grad = ctx.createLinearGradient(0, 0, cw * 0.85, ch);
    grad.addColorStop(0, tone);
    grad.addColorStop(0.58, tone);
    grad.addColorStop(1, "#ede5d6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);

    // Subtle hinge-contact crease shadow along bottom edge + whisper cotton grain
    const footShade = ctx.createLinearGradient(0, ch * 0.88, 0, ch);
    footShade.addColorStop(0, "rgba(84, 62, 38, 0)");
    footShade.addColorStop(1, "rgba(74, 52, 30, 0.14)");
    ctx.fillStyle = footShade;
    ctx.fillRect(0, ch * 0.88, cw, ch * 0.12);

    let rng = (seed * 2654435761) >>> 0;
    const rand = () => {
      rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
      return rng / 4294967296;
    };
    ctx.fillStyle = "rgba(110, 92, 68, 0.025)";
    for (let i = 0; i < 900; i++) {
      ctx.fillRect(rand() * cw, rand() * ch, 1.5, 1.5);
    }

    // Helper: signed distance from aperture edge (>0 outside opening, <0 inside opening)
    const apertureDist = (x, y) => {
      if (aperture.type === "circle") {
        return Math.hypot(x - (aperture.cx || 0), y - aperture.cy) - aperture.r;
      }
      if (aperture.type === "arch") {
        const hw = aperture.w * 0.5;
        const archCy = aperture.bottom + aperture.h - hw;
        if (y >= archCy) {
          return Math.hypot(x - (aperture.cx || 0), y - archCy) - hw;
        }
        const dx = Math.abs(x - (aperture.cx || 0)) - hw;
        const dy = aperture.bottom - y;
        if (dx > 0 && dy > 0) return Math.hypot(dx, dy);
        return Math.max(dx, dy);
      }
      if (aperture.type === "triple-arch") {
        let best = 999;
        for (const ox of [-aperture.span, 0, aperture.span]) {
          const hw = aperture.w * 0.5;
          const archCy = aperture.bottom + aperture.h - hw;
          let d;
          if (y >= archCy) {
            d = Math.hypot(x - ox, y - archCy) - hw;
          } else {
            const dx = Math.abs(x - ox) - hw;
            const dy = aperture.bottom - y;
            d = (dx > 0 && dy > 0) ? Math.hypot(dx, dy) : Math.max(dx, dy);
          }
          if (d < best) best = d;
        }
        return best;
      }
      // Rounded rect aperture ("roundrect")
      const hw = aperture.w * 0.5;
      const hh = aperture.h * 0.5;
      const cy = aperture.bottom + hh;
      const cr = aperture.cr || 0.09;
      const qx = Math.abs(x - (aperture.cx || 0)) - (hw - cr);
      const qy = Math.abs(y - cy) - (hh - cr);
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - cr;
    };

    const traceAperture = (c, expand = 0) => {
      c.beginPath();
      if (aperture.type === "circle") {
        c.arc(toX(aperture.cx || 0), toY(aperture.cy), (aperture.r + expand) * scaleX, 0, Math.PI * 2);
        c.closePath();
      } else if (aperture.type === "arch") {
        const cx = aperture.cx || 0;
        const hw = aperture.w * 0.5 + expand;
        const bot = aperture.bottom - expand;
        const archCy = aperture.bottom + aperture.h - aperture.w * 0.5;
        c.moveTo(toX(cx - hw), toY(bot));
        c.lineTo(toX(cx + hw), toY(bot));
        c.lineTo(toX(cx + hw), toY(archCy));
        c.arc(toX(cx), toY(archCy), hw * scaleX, 0, Math.PI, true);
        c.closePath();
      } else if (aperture.type === "triple-arch") {
        for (const ox of [-aperture.span, 0, aperture.span]) {
          const hw = aperture.w * 0.5 + expand;
          const bot = aperture.bottom - expand;
          const archCy = aperture.bottom + aperture.h - aperture.w * 0.5;
          c.moveTo(toX(ox - hw), toY(bot));
          c.lineTo(toX(ox + hw), toY(bot));
          c.lineTo(toX(ox + hw), toY(archCy));
          c.arc(toX(ox), toY(archCy), hw * scaleX, 0, Math.PI, true);
          c.closePath();
        }
      } else {
        const cx = aperture.cx || 0;
        const hw = aperture.w * 0.5 + expand;
        const hh = aperture.h * 0.5 + expand;
        const cy = aperture.bottom + aperture.h * 0.5;
        const cr = Math.min(hw, hh, (aperture.cr || 0.09) + expand * 0.6);
        const x0 = toX(cx - hw), x1 = toX(cx + hw);
        const y0 = toY(cy + hh), y1 = toY(cy - hh);
        const r = cr * scaleX;
        c.moveTo(x0 + r, y0);
        c.lineTo(x1 - r, y0);
        c.quadraticCurveTo(x1, y0, x1, y0 + r);
        c.lineTo(x1, y1 - r);
        c.quadraticCurveTo(x1, y1, x1 - r, y1);
        c.lineTo(x0 + r, y1);
        c.quadraticCurveTo(x0, y1, x0, y1 - r);
        c.lineTo(x0, y0 + r);
        c.quadraticCurveTo(x0, y0, x0 + r, y0);
        c.closePath();
      }
    };

    // Give each paper register a different skyline. Ink sits below the die cuts.
    ctx.save();
    const level = seed % 100 - 1;
    if (seed < 400) {
      const base = ["#112d2f","#183a3c","#204849","#2b5556","#3c6665"][level];
      const panel = ctx.createLinearGradient(0,0,0,ch);
      panel.addColorStop(0,base);
      panel.addColorStop(.62,"#142830");
      panel.addColorStop(1,"#0e1f26");
      ctx.fillStyle = panel;
      ctx.fillRect(0,0,cw,ch);
      ctx.lineJoin = "round";
      // Flowing bronze cloud-scroll circuit traces curving gracefully around the three isolated chambers.
      for (const flip of [false,true]) {
        ctx.save();
        if (flip) {ctx.translate(cw,0);ctx.scale(-1,1);}
        for (let j=0;j<6;j++) {
          const x = 24+23*j, y = 218+28*j;
          ctx.lineWidth = j%2 ? 3 : 5;
          ctx.strokeStyle = j%2 ? "#4f8280" : "#d4aa58";
          ctx.beginPath();
          ctx.moveTo(x, ch-74);
          ctx.bezierCurveTo(x, y + 72, x + 28, y - 34, x + 98, y - 92);
          ctx.bezierCurveTo(212 + j*18, y - 118, 298 + j*22, y - 74, 412 + j*23, y - 192);
          ctx.stroke();
          ctx.fillStyle="#ebd080";
          for (const [px,py] of [[x,ch-74],[412+j*23,y-192]]) {
            ctx.beginPath();ctx.arc(px,py,6.5,0,2*Math.PI);ctx.fill();
          }
        }
        ctx.restore();
      }
      ctx.lineWidth=4;
      ctx.strokeStyle="#ddb25c";
      for (const inset of [.015,.069]) {
        ctx.beginPath();
        for (let i=0;i<=64;i++) {
          const x=w*(i/64-.5);
          ctx.lineTo(toX(x),toY(topYAt(x)-inset));
        }
        ctx.stroke();
      }
      for (let j=-2;j<=2;j++) {
        ctx.save();
        ctx.translate(cw*.5+j*31,30);
        ctx.rotate(Math.PI*.25);
        ctx.fillStyle=Math.abs(j)<=level/2?"#e8be6c":"#4f8f88";
        ctx.fillRect(-8,-8,16,16);
        ctx.restore();
      }
    } else {
      // Vol 4: Song-dynasty roasted pine-tea ink ridges + hairline gold contour elevations + drafting scales.
      const ink=["#2c2621","#43372c","#5c4b3c","#7c654f","#9e866c","#c2ad90"][level];
      const wash=ctx.createLinearGradient(0,0,0,ch);
      wash.addColorStop(0,"#f9f3e6");
      wash.addColorStop(.45,"#efe5d2");
      wash.addColorStop(1,"#d8c7ab");
      ctx.fillStyle=wash;
      ctx.fillRect(0,0,cw,ch);
      // Faint architectural drafting coordinate paper grid across the archival ivory ground
      ctx.strokeStyle="rgba(68, 54, 40, 0.085)";
      ctx.lineWidth=1;
      for(let gx=64;gx<cw;gx+=64){ ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,ch);ctx.stroke(); }
      for(let gy=64;gy<ch;gy+=64){ ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(cw,gy);ctx.stroke(); }
      // Layered Song pine-tea ink ridges with luminous antique-gold elevation contour lines
      for (let k=0;k<3;k++) {
        ctx.beginPath();
        for(let i=0;i<=cw;i+=4) {
          const u=i/cw;
          const ridge = 122+k*68+52*Math.sin(u*15+level*1.1+k*1.8)+26*Math.sin(u*29+k)+12*Math.sin(u*74)+4*Math.sin(u*220);
          ctx.lineTo(i,ridge);
        }
        ctx.lineTo(cw,ch);ctx.lineTo(0,ch);ctx.closePath();
        const fog=ctx.createLinearGradient(0,86+k*68,0,380+k*56);
        fog.addColorStop(0,k===0?"#382e25":ink);
        fog.addColorStop(1,"rgba(232,218,194,0)");
        ctx.fillStyle=fog;ctx.fill();
        // Hairline antique-gold topographic contour tracing the upper crest
        ctx.beginPath();
        for(let i=0;i<=cw;i+=6) {
          const u=i/cw;
          const ridge = 122+k*68+52*Math.sin(u*15+level*1.1+k*1.8)+26*Math.sin(u*29+k)+12*Math.sin(u*74)+4*Math.sin(u*220);
          if(i===0) ctx.moveTo(i,ridge); else ctx.lineTo(i,ridge);
        }
        ctx.strokeStyle=k===0?"rgba(222,174,82,0.84)":"rgba(196,148,68,0.52)";
        ctx.lineWidth=k===0?2.8:1.6;
        ctx.stroke();
      }
      // Sweeping Song ink-wash contour arcs & curvilinear gold elevation threads on both flanks (replaces rigid vertical rulers)
      for (const flip of [false,true]) {
        ctx.save();
        if (flip) {ctx.translate(cw,0);ctx.scale(-1,1);}
        ctx.strokeStyle="rgba(186, 142, 64, 0.54)";
        ctx.lineWidth=2.0;
        ctx.beginPath();
        ctx.moveTo(28, ch - 84);
        ctx.bezierCurveTo(96, ch * .68, 42, ch * .40, 148, 174);
        ctx.stroke();
        ctx.strokeStyle="rgba(46, 40, 35, 0.36)";
        ctx.lineWidth=1.4;
        ctx.beginPath();
        ctx.moveTo(52, ch - 76);
        ctx.bezierCurveTo(124, ch * .64, 68, ch * .44, 174, 210);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
    // 2. Crisp architectural double-hairline antique-gold & ink engraving around aperture & fold margin
    ctx.strokeStyle = "rgba(182, 138, 62, 0.62)";
    ctx.lineWidth = 2.0;
    traceAperture(ctx, 0.014);
    ctx.stroke();
    ctx.strokeStyle = "rgba(56, 46, 36, 0.38)";
    ctx.lineWidth = 1.1;
    traceAperture(ctx, 0.032);
    ctx.stroke();

    // Foil inlay is printed before the cuts, so the perforations remain open.
    const lotus = aperture.type === "circle";
    const jade = lotus ? "#2d2823" : "#1f4d4b";
    ctx.save();
    ctx.strokeStyle = jade;
    ctx.lineWidth = 8;
    traceAperture(ctx,.024);
    ctx.stroke();
    ctx.strokeStyle = "#cfa04e";
    ctx.lineWidth = 4;
    traceAperture(ctx,.042);
    ctx.stroke();
    if (lotus) {
      // Flowing calligraphic orbital crescent arcs around Vol 4 circular aperture (organic, non-rigid)
      const radius = aperture.r;
      const cy = aperture.cy;
      const count = 18;
      ctx.translate(toX(aperture.cx || 0),toY(cy));
      for (let i=0; i<count; i++) {
        ctx.save();
        ctx.rotate((i/count)*Math.PI*2 - Math.PI/2);
        const accent = i%6===0;
        const rArc = (radius + (i%2 ? .056 : .042)) * scaleX;
        ctx.strokeStyle = accent ? "#9e2c1d" : (i%2 ? "#cfa04e" : "rgba(52,44,36,0.58)");
        ctx.lineWidth = accent ? 4.4 : (i%2 ? 2.8 : 1.8);
        ctx.beginPath();
        ctx.arc(0, 0, rArc, -0.11, 0.14);
        ctx.stroke();
        if (accent) {
          ctx.fillStyle = "#a62e1e";
          ctx.beginPath();
          ctx.arc(0, -rArc - 10, 4.5, 0, Math.PI*2);
          ctx.fill();
        }
        ctx.restore();
      }
    } else if (aperture.type === "arch") {
      const radius = aperture.w/2;
      const cy = aperture.bottom+aperture.h-radius;
      const count = 19;
      ctx.translate(toX(aperture.cx || 0),toY(cy));
      for (let i=0; i<count; i++) {
        ctx.save();
        ctx.rotate((i+.5)*Math.PI/count - Math.PI/2);
        ctx.translate(0,-(radius+.046)*scaleX);
        const height = i%2 ? 32 : 52;
        // Flowing bronze cloud-scroll crest wave (replaces stiff trapezoidal teeth)
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.bezierCurveTo(-18, -height*.52, -4, -height, 0, -height);
        ctx.bezierCurveTo(4, -height, 18, -height*.52, 14, 0);
        ctx.closePath();
        ctx.fillStyle = i%2 ? "#cfa04e" : jade;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ebd086";
        ctx.beginPath();
        ctx.arc(0,-height*.52,4.2,0,Math.PI*2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();

    // Traditional continuous key-fret meander (万字回纹底饰带) finely engraved along bottom fold hem
    ctx.strokeStyle = "rgba(154, 110, 44, 0.42)";
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    const hemY = toY(0.036);
    const hemH = 12;
    for (let hx = toX(-w * 0.44); hx < toX(w * 0.43); hx += 22) {
      ctx.moveTo(hx, hemY);
      ctx.lineTo(hx + 16, hemY);
      ctx.lineTo(hx + 16, hemY - hemH);
      ctx.lineTo(hx + 6, hemY - hemH);
      ctx.lineTo(hx + 6, hemY - 5);
      ctx.lineTo(hx + 11, hemY - 5);
    }
    ctx.stroke();

    // Delicate gilded top-arch double border hugging the curved crown
    ctx.strokeStyle = "rgba(168, 124, 52, 0.42)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const x = -w * 0.48 + (i / 36) * (w * 0.96);
      const py = toY(topYAt(x) - 0.022);
      if (i === 0) ctx.moveTo(toX(x), py); else ctx.lineTo(toX(x), py);
    }
    ctx.stroke();

    // Fine architectural compass ticks & layer registration mark
    ctx.fillStyle = "rgba(118, 82, 42, 0.58)";
    ctx.font = "600 14px ui-monospace, Consolas, monospace";
    ctx.fillText(layerTag, toX(-w * 0.46), toY(0.062));

    // 3. Punch out the main central aperture + 1,000–1,800+ organic laser-cut halftone micro-perforations!
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000000";

    // Main window cutout
    traceAperture(ctx, 0);
    ctx.fill();

    // Procedural organic halftone micro-dot lattice (angled 18deg printing screen for authentic museum laser-cut lace!)
    const pitch = pattern === "diag-band" ? 0.036 : 0.039;
    const rot = 0.31; // ~17.8 deg halftone screen angle
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    const maxSpan = Math.hypot(w, totalH) * 0.62;
    const stepsN = Math.ceil(maxSpan / pitch);
    const punchedDots = [];

    for (let gy = -stepsN; gy <= stepsN; gy++) {
      for (let gx = -stepsN; gx <= stepsN; gx++) {
        const lx = gx * pitch;
        const ly = gy * pitch;
        const x = lx * cosR - ly * sinR;
        const y = totalH * 0.48 + lx * sinR + ly * cosR;
        if (Math.abs(x) > w * 0.5 - 0.036 || y < 0.055 || y > topYAt(x) - 0.055) continue;
        const dAp = apertureDist(x, y);
        const minApMargin = pattern === "radial-vortex" ? 0.135 : 0.038;
        if (dAp < minApMargin) continue;
        // V6: Leave a calm, unperforated blank ivory cotton band (`素纸`) behind the foreground pull-out sketchbook card!
        if (pattern === "radial-vortex" && (layerTag === "L0" || layerTag === "L1") &&
            Math.abs(x) < 0.58 && y > 0.14 && y < 0.84) continue;

        // Compute organic halftone dot density [0..1] based on artistic pattern
        let density = 0;
        const nWave = 0.5 + 0.5 * Math.sin(x * 4.2 + seed * 0.7) * Math.cos(y * 3.8 - seed * 0.4);
        if (pattern === "arch-lace") {
          // Dense lace cascading organically around the arch edge & side piers (ILLUMINE aesthetic)
          const rimProx = Math.exp(-Math.pow((dAp - 0.04) / 0.24, 2));
          const sideBand = Math.max(0, 1 - Math.abs(Math.abs(x) - (w * 0.39)) / 0.22) * (y < h * 0.88 ? 0.72 : 0.25);
          const bottomTrim = Math.exp(-Math.pow((y - 0.095) / 0.055, 2)) * (Math.abs(x) < w * 0.36 ? 0.92 : 0);
          density = Math.max(rimProx * (0.58 + 0.42 * nWave), sideBand * (0.45 + 0.55 * nWave), bottomTrim);
        } else if (pattern === "diag-band") {
          // Precision diagonal/framed halftone bands around the viewport (Nobel / FX Foundry aesthetic)
          const rimProx = Math.exp(-Math.pow((dAp - 0.045) / 0.22, 2));
          const topBand = Math.exp(-Math.pow((y - (h - 0.14)) / 0.11, 2)) * 0.82;
          const botBand = Math.exp(-Math.pow((y - 0.11) / 0.075, 2)) * 0.88;
          const sideCols = Math.exp(-Math.pow((Math.abs(x) - (w * 0.43)) / 0.11, 2)) * 0.86;
          density = Math.max(rimProx * 0.95, topBand, botBand, sideCols) * (0.72 + 0.28 * nWave);
        } else {
          // V6 "radial-vortex": Dense along outer perimeter & corners, fading gracefully sparse inward toward calm blank `素纸`!
          const outerEdgeX = THREE.MathUtils.smoothstep(Math.abs(x), w * 0.26, w * 0.47);
          const outerEdgeY = Math.max(
            THREE.MathUtils.smoothstep(y, h * 0.74, h * 0.98),
            THREE.MathUtils.smoothstep(0.28 - y, 0.0, 0.20)
          );
          const cornerProx = Math.max(
            Math.exp(-Math.hypot((x - w * 0.45) * 1.1, (y - (h - 0.10)) * 1.05) * 2.1),
            Math.exp(-Math.hypot((x + w * 0.45) * 1.1, (y - (h - 0.10)) * 1.05) * 2.1),
            Math.exp(-Math.hypot((x - w * 0.45) * 1.15, (y - 0.13) * 1.15) * 2.2),
            Math.exp(-Math.hypot((x + w * 0.45) * 1.15, (y - 0.13) * 1.15) * 2.2)
          );
          const innerFade = THREE.MathUtils.smoothstep(dAp, 0.135, 0.34);
          density = Math.max(cornerProx * 1.06, Math.max(outerEdgeX, outerEdgeY) * 0.86) * innerFade * (0.76 + 0.24 * nWave);
        }

        if (density < 0.24) continue;
        // Occasional organic skip near faint edges for handcrafted feathery dissipation
        if (density < 0.36 && rand() > (density - 0.22) * 5.2) continue;

        const rWorld = THREE.MathUtils.clamp((density - 0.20) * pitch * 0.48, 0.0042, pitch * 0.38);
        const px = toX(x);
        const py = toY(y);
        const pr = rWorld * scaleX;
        if (pattern === "radial-vortex") {
          // Flowing topographic wave-slit strokes for Vol 4 (sinuous fluid field, zero boxy grid!)
          const flowAng = Math.atan2(Math.cos(x * 6.5 + seed * .5) * .32, 1.0);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(flowAng);
          ctx.beginPath();
          ctx.moveTo(-pr * 1.65, 0);
          ctx.quadraticCurveTo(0, -pr * 0.82, pr * 1.65, 0);
          ctx.quadraticCurveTo(0, pr * 0.62, -pr * 1.65, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        if (pr > 2.4) punchedDots.push([px, py, pr]);
      }
    }

    // Optional architectural micro-arch side niches (like ILLUMINE grotto Buddha niches!)
    if (niches) {
      const nicheSpecs = [
        [w * 0.415, h * 0.56, 0.046, 0.095],
        [w * 0.445, h * 0.47, 0.036, 0.072],
        [w * 0.375, h * 0.48, 0.034, 0.068],
        [-w * 0.415, h * 0.32, 0.036, 0.074],
        [-w * 0.375, h * 0.74, 0.030, 0.060]
      ];
      for (const [nx, ny, nw, nh] of nicheSpecs) {
        if (apertureDist(nx, ny) < 0.07) continue;
        const hw = nw * 0.5;
        ctx.beginPath();
        ctx.moveTo(toX(nx - hw), toY(ny - nh * 0.5));
        ctx.lineTo(toX(nx + hw), toY(ny - nh * 0.5));
        ctx.lineTo(toX(nx + hw), toY(ny + nh * 0.5 - hw));
        ctx.arc(toX(nx), toY(ny + nh * 0.5 - hw), hw * scaleX, 0, Math.PI, true);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Optional laser-cut 4-point celestial star cutouts & vertical precision node holes (Shape of Learning / Tianwen!)
    if (stars) {
      for (const sx of [-w * 0.42, w * 0.42]) {
        for (let k = 0; k < 6; k++) {
          const ny = 0.22 + k * 0.175;
          if (ny > h - 0.18 || apertureDist(sx, ny) < 0.06) continue;
          ctx.beginPath();
          ctx.arc(toX(sx), toY(ny), 0.017 * scaleX, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Delicate 4-point star piercings flanking the upper arch
      for (const [sx, sy, sr] of [[-w * 0.36, h * 0.78, 0.024], [w * 0.36, h * 0.78, 0.024], [0, h * 0.94, 0.020]]) {
        if (apertureDist(sx, sy) < 0.05) continue;
        const px = toX(sx), py = toY(sy), R = sr * scaleX, r = R * 0.28;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const rad = i % 2 === 0 ? R : r;
          const vx = px + Math.cos(a) * rad, vy = py + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
      }
    }

    // V5 National-Treasure Intangible Heritage Fine-Cut Filigree Piercings (蔚县/扬州非遗阳刻镂空)
    // Every pierced motif cuts cleanly through alpha -> casts true dappled heritage shadows via customDepthMaterial!
    const punchBegoniaFlower = (wx, wy, radW) => {
      if (apertureDist(wx, wy) < radW + 0.024 || wy < 0.08 || wy > topYAt(wx) - 0.06) return;
      const cx = toX(wx), cy = toY(wy), R = radW * scaleX;
      // 4-petal Begonia / Haitang carved filigree flower with hair-thin paper cross-bridges preserved!
      for (let p = 0; p < 4; p++) {
        const a = p * (Math.PI / 2) + Math.PI / 4;
        const px = cx + Math.cos(a) * R * 0.56;
        const py = cy + Math.sin(a) * R * 0.56;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * 0.42, R * 0.23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Fine central diamond stamen eyelet
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.14, 0, Math.PI * 2);
      ctx.fill();
    };

    const punchRuyiCloud = (wx, wy, radW, flipX = 1) => {
      if (apertureDist(wx, wy) < radW + 0.025 || wy < 0.09 || wy > topYAt(wx) - 0.055) return;
      const cx = toX(wx), cy = toY(wy), R = radW * scaleX;
      // Sculpted triple-lobe Ruyi auspicious cloud crescent piercing (preserves crisp inner paper ribs)
      for (const [ox, oy, rr] of [[0, -0.18, 0.34], [-0.46 * flipX, 0.12, 0.24], [0.46 * flipX, 0.12, 0.24]]) {
        ctx.beginPath();
        ctx.arc(cx + ox * R, cy + oy * R, rr * R, 0, Math.PI * 2);
        ctx.fill();
      }
      // Flowing tail scroll teardrop
      ctx.beginPath();
      ctx.ellipse(cx + 0.78 * flipX * R, cy + 0.24 * R, R * 0.22, R * 0.11, flipX * 0.25, 0, Math.PI * 2);
      ctx.fill();
    };

    if (heritageMotif === "cloud-scroll") {
      // Crown jewel Begonia medallions & flanking auspicious Ruyi clouds along upper spandrels & piers
      punchBegoniaFlower(0, topYAt(0) - 0.12, 0.048);
      punchBegoniaFlower(-w * 0.38, h * 0.84, 0.056);
      punchBegoniaFlower(w * 0.38, h * 0.84, 0.056);
      punchBegoniaFlower(-w * 0.39, h * 0.26, 0.046);
      punchBegoniaFlower(w * 0.39, h * 0.26, 0.046);
      punchRuyiCloud(-w * 0.24, topYAt(-w * 0.24) - 0.12, 0.052, -1);
      punchRuyiCloud(w * 0.24, topYAt(w * 0.24) - 0.12, 0.052, 1);
      // Traditional Sea-Wave (海水江崖) carved filigree scallops flanking the lower piers
      for (const sx of [-w * 0.40, w * 0.40]) {
        for (let k = 0; k < 3; k++) {
          const wy = 0.44 + k * 0.14;
          if (apertureDist(sx, wy) < 0.055) continue;
          const cx = toX(sx), cy = toY(wy), R = 0.036 * scaleX;
          ctx.beginPath();
          ctx.arc(cx, cy, R, Math.PI * 1.12, Math.PI * 1.88);
          ctx.arc(cx, cy + R * 0.35, R * 0.65, Math.PI * 1.88, Math.PI * 1.12, true);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (heritageMotif === "lotus-mandala" && aperture.type === "circle") {
      // Sweeping curved crescent orbital flow slits around Vol 4 circular aperture (organic, non-boxy!)
      const acx = aperture.cx || 0, acy = aperture.cy;
      const slotRingR = aperture.r + 0.148;
      const slotCount = 16;
      for (let i = 0; i < slotCount; i++) {
        const a = (i / slotCount) * Math.PI * 2 + .08;
        const wx = acx + Math.cos(a) * slotRingR;
        const wy = acy + Math.sin(a) * slotRingR;
        if (Math.abs(wx) > w * 0.46 || wy < 0.095 || wy > topYAt(wx) - 0.06) continue;
        if ((layerTag === "L0" || layerTag === "L1") && Math.abs(wx) < 0.58 && wy < 0.82) continue;
        const px = toX(wx), py = toY(wy);
        const arcLen = (i % 2 === 0 ? 0.056 : 0.040) * scaleX;
        const arcW = 0.011 * scaleX;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-a + Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-arcLen, arcW * .4);
        ctx.quadraticCurveTo(0, -arcW * 1.4, arcLen, arcW * .4);
        ctx.quadraticCurveTo(0, -arcW * 0.15, -arcLen, arcW * .4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Outer undulating topographic ribbon apertures framing the upper flanks
      const outerR = aperture.r + 0.23;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + Math.PI / 10;
        const wx = acx + Math.cos(a) * outerR;
        const wy = acy + Math.sin(a) * outerR;
        if (Math.abs(wx) > w * 0.43 || wy < 0.10 || wy > topYAt(wx) - 0.065) continue;
        if ((layerTag === "L0" || layerTag === "L1") && Math.abs(wx) < 0.58 && wy < 0.82) continue;
        const px = toX(wx), py = toY(wy), L = 0.044 * scaleX, W = 0.012 * scaleX;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-a + Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-L, 0);
        ctx.quadraticCurveTo(0, -W * 1.4, L, 0);
        ctx.quadraticCurveTo(0, W * 0.8, -L, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();

    // 4. Crisp subtle warm-charred laser-cut bevel rim around larger pinholes for tactile macro depth
    ctx.strokeStyle = "rgba(116, 86, 56, 0.32)";
    ctx.lineWidth = 0.85;
    for (let i = 0; i < punchedDots.length; i += 2) {
      const [px, py, pr] = punchedDots[i];
      ctx.beginPath();
      ctx.arc(px, py, pr + 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    if (transfer) return retainStock(ctx, field, true);
    retainStock(ctx, field);
    return canvas;
  }

  function createHalftonePaperWall(THREE, spec, plates, plate) {
    const {w,h,archRise,aperture,edgeHex,seed} = spec;
    const totalH = h + archRise;
    const topYAt = x => h + archRise * (1 - .88 * (2*x/w)**2) - ridgeCut(spec,x);
    const tex = plates?.get(seed) || configureTex(THREE,
      new THREE.CanvasTexture(paintWall(THREE, spec, document.createElement("canvas"),plate.image.data)), 8, true);
    // Mark the plate consumed, even when we used the synchronous fallback.
    plates?.set(seed,null);

    // 5. Curved-top paper card geometry with exact [0..1] UV normalization
    const outerShape = new THREE.Shape();
    outerShape.moveTo(-w * 0.5, 0);
    outerShape.lineTo(w * 0.5, 0);
    outerShape.lineTo(w * 0.5, topYAt(w * 0.5));
    const curveSteps = seed>400 ? 128 : 48;
    for (let i = curveSteps; i >= 0; i--) {
      const x = -w * 0.5 + (i / curveSteps) * w;
      outerShape.lineTo(x, topYAt(x));
    }
    outerShape.closePath();

    // Sample the curved vault at regular intervals. A triangle fan would flatten
    // the bow on the long edge between the two lower corners.
    const bow = x => seed<400 ? -.115*(2*x/w)**2 : 0;
    const cardGeo = new THREE.PlaneGeometry(w,totalH,curveSteps,6);
    const verts=cardGeo.attributes.position;
    for(let i=0;i<verts.count;i++){
      const x=verts.getX(i),t=cardGeo.attributes.uv.getY(i);
      verts.setXYZ(i,x,topYAt(x)*t,bow(x));
    }
    cardGeo.computeVertexNormals();
    const posAttr = cardGeo.attributes.position;
    const uvArr = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      uvArr[i * 2] = (posAttr.getX(i) + w * 0.5) / w;
      uvArr[i * 2 + 1] = posAttr.getY(i) / totalH;
    }
    cardGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));

    const solidifyUniform = { value: 1 };
    const flyGlowUniform = { value: 0 };
    const foilPhase = { value: new THREE.Vector4(0,0,0,0) };
    const cardMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      map: tex,
      alphaTest: 0.48,
      side: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.38,
      emissive: 0x766855,
      emissiveIntensity: 0.012
    }));
    {
      const priorCompile = cardMat.onBeforeCompile;
      const priorKey = cardMat.customProgramCacheKey ? cardMat.customProgramCacheKey.bind(cardMat) : () => "";
      cardMat.onBeforeCompile = (shader, renderer) => {
        priorCompile.call(cardMat, shader, renderer);
        shader.uniforms.uWallSolidify = solidifyUniform;
        shader.uniforms.uFoilPhase = foilPhase;
        shader.uniforms.uWallFlyGlow = flyGlowUniform;
        shader.vertexShader = "varying vec2 vWallUv;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>", "#include <begin_vertex>\nvWallUv = uv;"
        );
        shader.fragmentShader =
          "uniform vec4 uFoilPhase;\nvarying vec2 vWallUv;\nuniform float uWallSolidify;\nuniform float uWallFlyGlow;\n" +
          "float wallSolidHash(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.23);return fract(p.x*p.y);}\n" +
          "float wallSolidNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(wallSolidHash(i),wallSolidHash(i+vec2(1.,0.)),f.x),mix(wallSolidHash(i+vec2(0.,1.)),wallSolidHash(i+vec2(1.,1.)),f.x),f.y);}\n" +
          shader.fragmentShader.replace(
            "#include <output_fragment>",
            "if (uWallSolidify < 0.998) {\n" +
            "  float wf = wallSolidNoise(vWallUv * vec2(18.0, 14.0)) * 0.62 + wallSolidNoise(vWallUv * 42.0) * 0.38;\n" +
            "  float wWave = vWallUv.y * 0.58 + (1.0 - abs(vWallUv.x - 0.5) * 2.0) * 0.24 + wf * 0.36;\n" +
            "  float wCut = uWallSolidify * 1.28;\n" +
            "  if (wWave > wCut) discard;\n" +
            "  float wFront = 1.0 - smoothstep(0.0, 0.095, wCut - wWave);\n" +
            "  outgoingLight = mix(outgoingLight, outgoingLight * 0.50 + vec3(0.58, 0.38, 0.16), wFront * 0.78);\n" +
            "}\n" +
            // The moving caustic follows saturated ink, leaving ivory and holes alone.
            `float enamel = 1. - smoothstep(.12,.55,diffuseColor.b);
             float pigment = smoothstep(.06,.35,max(diffuseColor.r,diffuseColor.g)-diffuseColor.b);
             outgoingLight = mix(outgoingLight, diffuseColor.rgb*.79, pigment*enamel*.61);
             float phase = uFoilPhase.x;
             float wave = vWallUv.x + .27*vWallUv.y - phase;
             float shine = 1. - smoothstep(.0,.14,abs(wave));
             float crown = 1.-smoothstep(.001,.006,abs(vWallUv.y-.978+.060*pow(abs(vWallUv.x-.5)*2.,2.)));
             float gilt = smoothstep(.03,.44,diffuseColor.r-diffuseColor.b);
             if (uFoilPhase.w >= 0.) {
               float x = vWallUv.x;
               float contact = smoothstep(.58,.76,x);
               float fault = contact * uFoilPhase.w;
               vec3 status = mix(vec3(.02,.82,.69),vec3(1.,.035,.009),fault);
               float scan = abs(vWallUv.y - uFoilPhase.z);
               float bar = (1.-smoothstep(.001,.032,scan))*(1.-gilt);
               outgoingLight = mix(outgoingLight, diffuseColor.rgb, .19);
               vec2 delta = (vWallUv - vec2(.73,.29))*vec2(4.4,3.4);
               vec2 adjacent = delta + vec2(1.62,0.);
               float spill = max(0.,1.-dot(delta,delta));
               float jadeSpill = max(0.,1.-dot(adjacent,adjacent));
               outgoingLight += (.32+diffuseColor.rgb)*(status*(.48+1.35*fault)*spill*spill
                 + vec3(.014,.20,.14)*jadeSpill*jadeSpill);
               outgoingLight += status*(bar*.105 + (1.-gilt)*.012);
               outgoingLight += vec3(1.,.64,.21)*(gilt*(.15+shine*.88)+crown*.51);
             } else {
               outgoingLight = mix(outgoingLight,diffuseColor.rgb,.22);
               outgoingLight += vec3(1.,.43,.14)*(crown*.47+gilt*shine*(.33+.25*uFoilPhase.y));
             }
             ` +
            "if (uWallFlyGlow > 0.005) {\n" +
            "  float radialCenter = 1.0 - smoothstep(0.18, 0.58, length((vWallUv - vec2(0.5, 0.48)) * vec2(1.0, 0.92)));\n" +
            "  outgoingLight += vec3(0.32, 0.23, 0.11) * radialCenter * uWallFlyGlow;\n" +
            "}\n" +
            "#include <output_fragment>"
          );
        transmitStock(shader, ".21");
        shader.fragmentShader = shader.fragmentShader.replace("#include <output_fragment>",
          "outgoingLight *= mix(.42,1.,smoothstep(0.,.085,vWallUv.y));\n#include <output_fragment>");
      };
      cardMat.customProgramCacheKey = () => priorKey() + "|halftone-solidify";
    }
    const depthMat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: tex,
      alphaTest: 0.48,
      side: THREE.DoubleSide
    });

    const group = new THREE.Group();
    const cardMesh = new THREE.Mesh(cardGeo, cardMat);
    cardMesh.castShadow = true;
    cardMesh.receiveShadow = true;
    cardMesh.customDepthMaterial = depthMat;
    engrave(THREE,cardMesh,plate);
    group.add(cardMesh);

    // Ultra-slim 3D edge thickness strip (0.008m) along the curved outer silhouette so oblique views feel tactile!
    const rimPts = [];
    const rimHalfD = 0.0045;
    const addRimSeg = (x0, y0, x1, y1) => {
      const a=bow(x0), b=bow(x1);
      rimPts.push(x0,y0,a-rimHalfD,x1,y1,b-rimHalfD,x1,y1,b+rimHalfD);
      rimPts.push(x0,y0,a-rimHalfD,x1,y1,b+rimHalfD,x0,y0,a+rimHalfD);
    };
    const outerLoop = Array.from({length:curveSteps+1},(_,i)=>[w*(i/curveSteps-.5),0]);
    for (let i = curveSteps; i >= 0; i--) {
      const x = -w * 0.5 + (i / curveSteps) * w;
      outerLoop.push([x, topYAt(x)]);
    }
    for (let i = 0; i < outerLoop.length; i++) {
      const [x0, y0] = outerLoop[i];
      const [x1, y1] = outerLoop[(i + 1) % outerLoop.length];
      addRimSeg(x0, y0, x1, y1);
    }
    const rimGeo = new THREE.BufferGeometry();
    rimGeo.setAttribute("position", new THREE.Float32BufferAttribute(rimPts, 3));
    rimGeo.computeVertexNormals();
    const rimMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: edgeHex, roughness: 0.68, metalness: 0.04, side: THREE.DoubleSide, emissive: 0x453520, emissiveIntensity: 0.012
    }));
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.receiveShadow = true;
    group.add(rimMesh);

    // 6. Synchronized Translucent Architectural Drafting Blueprint Wireframe (rises BEFORE solid card condenses — rise1_c_71!)
    const wireVerts = [];
    const pushSeg = (x0, y0, x1, y1) => wireVerts.push(x0, y0, 0.007, x1, y1, 0.007);
    const pushLoop = pts => {
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        pushSeg(a[0], a[1], b[0], b[1]);
      }
    };
    pushLoop(outerLoop);
    // Precision corner drafting crop brackets + horizontal fold hem & optical axis hairlines
    pushSeg(-w * 0.46, 0.05, w * 0.46, 0.05);
    pushSeg(-w * 0.46, 0.05, -w * 0.46, topYAt(-w * 0.46) - 0.04);
    pushSeg(w * 0.46, 0.05, w * 0.46, topYAt(w * 0.46) - 0.04);
    for (const sx of [-1, 1]) {
      pushSeg(sx * w * 0.48, 0.14, sx * w * 0.40, 0.14);
      pushSeg(sx * w * 0.48, h - 0.08, sx * w * 0.40, h - 0.08);
    }
    // Add inner aperture wireframe outline + outer concentric drafting ring / compass axes
    if (aperture.type === "circle") {
      const acx = aperture.cx || 0, acy = aperture.cy;
      for (const rad of [aperture.r, aperture.r + 0.065, aperture.r + 0.15]) {
        const cPts = [];
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * Math.PI * 2;
          cPts.push([acx + Math.cos(a) * rad, acy + Math.sin(a) * rad]);
        }
        pushLoop(cPts);
      }
      // Compass hairlines extending cleanly from aperture rim
      pushSeg(acx - aperture.r - 0.18, acy, acx - aperture.r, acy);
      pushSeg(acx + aperture.r, acy, acx + aperture.r + 0.18, acy);
      pushSeg(acx, acy + aperture.r, acx, Math.min(topYAt(acx) - 0.03, acy + aperture.r + 0.16));
      pushSeg(acx, Math.max(0.03, acy - aperture.r - 0.14), acx, acy - aperture.r);
    } else if (aperture.type === "arch") {
      const hw = aperture.w * 0.5, cx = aperture.cx || 0;
      const archCy = aperture.bottom + aperture.h - hw;
      for (const pad of [0, 0.055]) {
        const pw = hw + pad;
        const aPts = [[cx - pw, aperture.bottom - pad * 0.5], [cx + pw, aperture.bottom - pad * 0.5]];
        for (let i = 0; i <= 20; i++) {
          const a = (i / 20) * Math.PI;
          aPts.push([cx + Math.cos(a) * pw, archCy + Math.sin(a) * pw]);
        }
        pushLoop(aPts);
      }
      pushSeg(cx - hw - 0.14, archCy, cx - hw, archCy);
      pushSeg(cx + hw, archCy, cx + hw + 0.14, archCy);
      pushSeg(cx, archCy + hw, cx, topYAt(cx) - 0.03);
    } else if (aperture.type === "triple-arch") {
      for (const ox of [-aperture.span, 0, aperture.span]) {
        const hw = aperture.w * 0.5;
        const archCy = aperture.bottom + aperture.h - hw;
        const aPts = [[ox - hw, aperture.bottom], [ox + hw, aperture.bottom]];
        for (let i = 0; i <= 14; i++) {
          const a = (i / 14) * Math.PI;
          aPts.push([ox + Math.cos(a) * hw, archCy + Math.sin(a) * hw]);
        }
        pushLoop(aPts);
      }
      pushSeg(-w * 0.44, aperture.bottom + aperture.h + 0.06, w * 0.44, aperture.bottom + aperture.h + 0.06);
    } else {
      const hw = aperture.w * 0.5, hh = aperture.h * 0.5, cy = aperture.bottom + hh, cx = aperture.cx || 0;
      pushLoop([[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, cy + hh], [cx - hw, cy + hh]]);
      pushLoop([[cx - hw - 0.05, cy - hh - 0.05], [cx + hw + 0.05, cy - hh - 0.05], [cx + hw + 0.05, cy + hh + 0.05], [cx - hw - 0.05, cy + hh + 0.05]]);
    }
    const wireGeo = new THREE.BufferGeometry();
    wireGeo.setAttribute("position", new THREE.Float32BufferAttribute(wireVerts, 3));
    const wireMat = new THREE.LineBasicMaterial({
      color: 0xfbf0d8, transparent: true, opacity: 0, depthWrite: false, toneMapped: false
    });
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
    wireMesh.visible = false;
    group.add(wireMesh);

    return { group, cardMesh, rimMesh, wireMesh, wireMat, cardMat, tex, solidifyUniform, flyGlowUniform, foilPhase };
  }

  // V4 Upgraded Mechanism: Ultra-Sleek Paper Machines Recessed Pull-Tab Slider (`PULL ▸`)
  export function buildPageSliderTrack(THREE, { width = 1.54, stops = 4, label = "PULL", initial = 0 } = {}) {
    const group = new THREE.Group();
    group.name = "page-slider-" + label;
    group.visible = false;

    const trackHalfSpan = width * 0.5 - 0.14;
    // Crisp engraved recessed paper track + hairline ticks + vermilion "PULL ▸" callout
    const trackCanvas = document.createElement("canvas");
    trackCanvas.width = 768; trackCanvas.height = 128;
    const tctx = trackCanvas.getContext("2d", { willReadFrequently: true });
    tctx.clearRect(0, 0, 768, 128);
    // Hairline paper slit shadow + bevel highlight
    tctx.fillStyle = "rgba(86, 68, 48, 0.24)";
    tctx.fillRect(36, 56, 606, 16);
    tctx.fillStyle = "rgba(255, 252, 244, 0.72)";
    tctx.fillRect(36, 72, 606, 3);
    tctx.strokeStyle = "rgba(128, 102, 72, 0.36)";
    tctx.lineWidth = 1.5;
    tctx.strokeRect(36, 56, 606, 16);
    const count = Math.max(2, stops);
    for (let i = 0; i < count; i++) {
      const tx = 60 + (i / (count - 1)) * 558;
      tctx.fillStyle = "rgba(138, 106, 72, 0.55)";
      tctx.fillRect(tx - 1, 44, 2, 10);
      tctx.fillRect(tx - 1, 74, 2, 10);
    }
    tctx.fillStyle = "#9e2c1d";
    tctx.font = "700 22px ui-monospace, Consolas, monospace";
    tctx.textBaseline = "middle";
    tctx.fillText(label.includes("sundial") ? "SUN ▸" : "PULL ▸", 658, 64);
    const trackTex = configureTex(THREE, new THREE.CanvasTexture(trackCanvas), 4, true);

    const trackPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(width + 0.26, 0.28),
      new THREE.MeshBasicMaterial({ map: trackTex, transparent: true, depthWrite: false })
    );
    trackPlate.rotation.x = -Math.PI / 2;
    trackPlate.position.set(0.08, 0.004, 0);
    group.add(trackPlate);

    // Heirloom deep oxblood-cinnabar lacquer pull pill matching the silk ribbon & inkpad + turned brass stud
    const vermilionMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0x62130c, roughness: 0.56, metalness: 0.08, envMapIntensity: 0.34, emissive: 0x000000, emissiveIntensity: 0
    }));
    const dotMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xdcb05c, roughness: 0.24, metalness: 0.88, envMapIntensity: 1.25
    }));

    const handleGroup = new THREE.Group();
    const pillGeo = createRoundedRectGeo(THREE, 0.22, 0.095, 0.022, 0.028, 0.005);
    const handleBody = new THREE.Mesh(pillGeo, vermilionMat);
    handleBody.position.y = 0.014;
    handleBody.castShadow = handleBody.receiveShadow = true;
    handleGroup.add(handleBody);
    // Centered recessed grip dimple dot
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 16), dotMat);
    dot.position.y = 0.027;
    handleGroup.add(dot);
    group.add(handleGroup);

    // Generous invisible pointer hit target across the entire track
    const hitStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(width + 0.20, 0.24),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitStrip.rotation.x = -Math.PI / 2;
    hitStrip.position.y = 0.008;
    group.add(hitStrip);

    let value = THREE.MathUtils.clamp(initial, 0, 1);
    let displayValue = value;
    let hovered = false;
    let lift = 0;

    function syncPos() {
      handleGroup.position.x = THREE.MathUtils.lerp(-trackHalfSpan, trackHalfSpan, displayValue);
      handleGroup.position.y = lift;
    }
    syncPos();

    const hitTargets = [handleBody, dot, hitStrip];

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
        const targetLift = hovered ? 0.011 : 0;
        lift += (targetLift - lift) * step;
        if (Math.abs(displayValue - prevV) > 0.0004 || Math.abs(lift - prevL) > 0.0003) {
          syncPos();
          return true;
        }
        return false;
      }
    };
  }

  // V4 Masterpiece Chapter 1 Mechanism: Large Laser-Cut Snow-Ivory Celestial Astrolabe Volvelle (`光影星盘`, t_082 + ref_03!)
  // Pierced 4-point star cutouts + spiraling halftone constellations + crimson thumb pull-tab + turned brass center eyelet.
  export function buildCraftVolvelleDial(THREE) {
    const group = new THREE.Group();
    group.name = "craftsman-volvelle-dial";
    group.visible = false;

    const brassMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xc89642, roughness: 0.26, metalness: 0.86, envMapIntensity: 1.35
    }));
    const vermilionMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0x62130c, roughness: 0.56, metalness: 0.08, envMapIntensity: 0.34, emissive: 0x000000, emissiveIntensity: 0
    }));

    // Stationary outer azimuth compass ring + soft paper drop shadow + red index triangle printed cleanly on page
    const baseCanvas = document.createElement("canvas");
    baseCanvas.width = baseCanvas.height = 512;
    const bctx = baseCanvas.getContext("2d", { willReadFrequently: true });
    bctx.clearRect(0, 0, 512, 512);
    // Soft ambient shadow rim beneath the raised rotating volvelle card
    const shGrad = bctx.createRadialGradient(260, 260, 198, 260, 260, 232);
    shGrad.addColorStop(0, "rgba(42, 28, 16, 0.28)");
    shGrad.addColorStop(0.6, "rgba(42, 28, 16, 0.12)");
    shGrad.addColorStop(1, "rgba(42, 28, 16, 0)");
    bctx.fillStyle = shGrad;
    bctx.beginPath(); bctx.arc(260, 260, 232, 0, Math.PI * 2); bctx.fill();
    bctx.strokeStyle = "rgba(68, 48, 28, 0.72)";
    bctx.lineWidth = 2.4;
    bctx.setLineDash([7, 6]);
    bctx.beginPath(); bctx.arc(256, 256, 232, 0, Math.PI * 2); bctx.stroke();
    bctx.setLineDash([]);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      const r0 = major ? 214 : 224;
      bctx.strokeStyle = i % 18 === 0 ? "#c63218" : "rgba(62, 44, 26, 0.78)";
      bctx.lineWidth = major ? 3.2 : 1.5;
      bctx.beginPath();
      bctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
      bctx.lineTo(256 + Math.cos(a) * 234, 256 + Math.sin(a) * 234);
      bctx.stroke();
    }
    // Signature top vermilion alignment triangle (just like Tianwen t_082!)
    bctx.fillStyle = "#c63218";
    bctx.beginPath(); bctx.moveTo(256, 30); bctx.lineTo(240, 6); bctx.lineTo(272, 6); bctx.closePath(); bctx.fill();
    const baseTex = configureTex(THREE, new THREE.CanvasTexture(baseCanvas), 4, true);
    const baseRing = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 0.96),
      new THREE.MeshBasicMaterial({ map: baseTex, transparent: true, depthWrite: false })
    );
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.004;
    group.add(baseRing);

    // High-res laser-cut snow-ivory volvelle disc with pierced 4-point star windows + halftone starfield
    const wheelCanvas = document.createElement("canvas");
    wheelCanvas.width = wheelCanvas.height = 1024;
    const wctx = wheelCanvas.getContext("2d", { willReadFrequently: true });
    wctx.clearRect(0, 0, 1024, 1024);
    const grad = wctx.createRadialGradient(512, 512, 36, 512, 512, 498);
    grad.addColorStop(0, "#f5eee0");
    grad.addColorStop(0.76, "#e9dfc9");
    grad.addColorStop(1, "#d5c5a6");
    wctx.fillStyle = grad;
    wctx.beginPath(); wctx.arc(512, 512, 494, 0, Math.PI * 2); wctx.fill();

    // Precision astronomical rings, 24-petal imperial lotus heart & Big Dipper / Four-Symbols starlight threads
    wctx.strokeStyle = "rgba(44, 30, 18, 0.86)";
    wctx.lineWidth = 4.5;
    wctx.beginPath(); wctx.arc(512, 512, 480, 0, Math.PI * 2); wctx.stroke();
    wctx.strokeStyle = "rgba(168, 122, 48, 0.72)";
    wctx.lineWidth = 2.6;
    wctx.beginPath(); wctx.arc(512, 512, 466, 0, Math.PI * 2); wctx.stroke();
    wctx.lineWidth = 2.2;
    wctx.strokeStyle = "rgba(68, 48, 30, 0.66)";
    wctx.beginPath(); wctx.arc(512, 512, 420, 0, Math.PI * 2); wctx.stroke();
    wctx.beginPath(); wctx.arc(512, 512, 316, 0, Math.PI * 2); wctx.stroke();
    wctx.beginPath(); wctx.arc(512, 512, 184, 0, Math.PI * 2); wctx.stroke();
    // 24-ray precision astronomical compass graduation ringing the brass hub
    wctx.strokeStyle = "rgba(154, 108, 42, 0.66)";
    wctx.lineWidth = 2.0;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const major = i % 3 === 0;
      wctx.beginPath();
      wctx.moveTo(512 + Math.cos(a) * (major ? 78 : 96), 512 + Math.sin(a) * (major ? 78 : 96));
      wctx.lineTo(512 + Math.cos(a) * 168, 512 + Math.sin(a) * 168);
      wctx.stroke();
    }
    // Fine antique-gold Big Dipper (北斗七星) & 28-Mansion constellation connecting threads
    wctx.strokeStyle = "rgba(168, 118, 44, 0.58)";
    wctx.lineWidth = 2.0;
    const dipper = [[310, 345], [358, 326], [410, 342], [456, 370], [492, 412], [556, 400], [566, 338]];
    wctx.beginPath();
    dipper.forEach(([dx, dy], idx) => idx === 0 ? wctx.moveTo(dx, dy) : wctx.lineTo(dx, dy));
    wctx.stroke();
    wctx.fillStyle = "#b5301a";
    dipper.forEach(([dx, dy]) => { wctx.beginPath(); wctx.arc(dx, dy, 4.5, 0, Math.PI * 2); wctx.fill(); });
    // Gilded meridian pointer arrow toward 子 (North / top crimson index)
    wctx.fillStyle = "rgba(176, 128, 48, 0.78)";
    wctx.beginPath(); wctx.moveTo(512, 46); wctx.lineTo(498, 92); wctx.lineTo(526, 92); wctx.closePath(); wctx.fill();

    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      const term = i % 3 === 0;
      wctx.strokeStyle = i % 18 === 0 ? "#c63218" : (major ? "rgba(44, 30, 18, 0.84)" : "rgba(62, 44, 26, 0.58)");
      wctx.lineWidth = major ? 3.5 : (term ? 2.2 : 1.4);
      wctx.beginPath();
      wctx.moveTo(512 + Math.cos(a) * (major ? 436 : (term ? 448 : 458)), 512 + Math.sin(a) * (major ? 436 : (term ? 448 : 458)));
      wctx.lineTo(512 + Math.cos(a) * 478, 512 + Math.sin(a) * 478);
      wctx.stroke();
    }
    wctx.fillStyle = "#18100a";
    wctx.textAlign = "center";
    wctx.textBaseline = "middle";
    wctx.font = "700 30px ui-monospace, Consolas, monospace";
    wctx.fillText("TWENTY-EIGHT MANSIONS · LIGHT", 512, 232);
    wctx.font = "700 48px " + BOOK_SERIF;
    wctx.fillText("浑天光影盘", 512, 774);
    const marks = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 6);
      const cardinal = i % 3 === 0;
      wctx.fillStyle = i === 0 ? "#c63218" : (cardinal ? "#22160e" : "rgba(68, 48, 30, 0.72)");
      wctx.font = (cardinal ? "700 38px " : "600 24px ") + BOOK_SERIF;
      wctx.fillText(marks[i], 512 + Math.cos(a) * 394, 512 + Math.sin(a) * 394);
    }

    // Punch out 12 crisp laser-cut 8-point celestial stars + 12 carved lotus-petal windows + spiral halftone constellations
    wctx.save();
    wctx.globalCompositeOperation = "destination-out";
    wctx.fillStyle = "#000000";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
      const sx = 512 + Math.cos(a) * 356;
      const sy = 512 + Math.sin(a) * 356;
      const R = i % 3 === 0 ? 24 : 15, r = R * 0.28;
      wctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const ka = (k / 8) * Math.PI * 2;
        const rad = k % 2 === 0 ? R : r;
        const vx = sx + Math.cos(ka) * rad, vy = sy + Math.sin(ka) * rad;
        if (k === 0) wctx.moveTo(vx, vy); else wctx.lineTo(vx, vy);
      }
      wctx.closePath();
      wctx.fill();
      // Precision diamond sighting slit in inner orbital ring
      const lx = 512 + Math.cos(a) * 144;
      const ly = 512 + Math.sin(a) * 144;
      wctx.save();
      wctx.translate(lx, ly);
      wctx.rotate(a);
      wctx.beginPath();
      wctx.moveTo(-20, 0);
      wctx.lineTo(0, -8);
      wctx.lineTo(22, 0);
      wctx.lineTo(0, 8);
      wctx.closePath();
      wctx.fill();
      wctx.restore();
    }
    // Delicate spiral halftone constellation perforations
    for (let i = 0; i < 96; i++) {
      const t = i / 96;
      const a = t * Math.PI * 4.5;
      const rad = 198 + (i % 16) * 7.2;
      const pr = 2.4 + (1 - (i % 16) / 16) * 4.2;
      wctx.beginPath();
      wctx.arc(512 + Math.cos(a) * rad, 512 + Math.sin(a) * rad, pr, 0, Math.PI * 2);
      wctx.fill();
    }
    wctx.restore();

    // Twenty-eight mansions, longer cardinal marks and a pierced lunar sight.
    wctx.save();
    wctx.translate(512,512);
    for(let k=0;k<28;k++){
      wctx.rotate(2*Math.PI/28);
      wctx.fillStyle=k%7 ? "#925821":"#922b19";
      wctx.fillRect(-2,-443,4,k%7?19:35);
      wctx.beginPath();wctx.arc(0,-397,5,0,Math.PI*2);wctx.fill();
    }
    wctx.globalCompositeOperation="destination-out";
    wctx.beginPath();wctx.arc(0,-165,52,.63,Math.PI*2-.63);
    wctx.quadraticCurveTo(-37,-165,42,-134);wctx.fill();
    wctx.restore();
    const wheelTex = configureTex(THREE, new THREE.CanvasTexture(wheelCanvas), 8, true);
    const wheelMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      map: wheelTex, alphaTest: 0.48, roughness: 0.74, metalness: 0.02, envMapIntensity: 0.30,
      emissive: 0x3b2c1a, emissiveIntensity: 0.012, side: THREE.DoubleSide
    }));
    const wheelDepth = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking, map: wheelTex, alphaTest: 0.48, side: THREE.DoubleSide
    });

    const wheelGroup = new THREE.Group();
    const wheelFace = new THREE.Mesh(new THREE.CircleGeometry(0.41, 64), wheelMat);
    wheelFace.rotation.x = -Math.PI / 2;
    wheelFace.position.y = 0.018;
    wheelFace.castShadow = wheelFace.receiveShadow = true;
    wheelFace.customDepthMaterial = wheelDepth;
    wheelGroup.add(wheelFace);

    // Subtle ivory cardstock perimeter rim thickness
    const rimRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.412, 0.414, 0.012, 64, 1, true),
      useExteriorShadow(THREE, new THREE.MeshStandardMaterial({ color: 0xeae0ce, roughness: 0.72 }))
    );
    rimRing.position.y = 0.012;
    wheelGroup.add(rimRing);

    // Iconic crimson-vermilion scalloped thumb pull-tab sticking cleanly off bottom rim (t_082!)
    const lug = new THREE.Mesh(createRoundedRectGeo(THREE, 0.115, 0.14, 0.018, 0.032, 0.004), vermilionMat);
    lug.position.set(0, 0.014, 0.415);
    lug.castShadow = lug.receiveShadow = true;
    wheelGroup.add(lug);

    // Precision turned dark-brass center eyelet grommet
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.040, 0.026, 24), brassMat);
    rivet.position.y = 0.019;
    rivet.castShadow = rivet.receiveShadow = true;
    wheelGroup.add(rivet);
    const rivetHole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.017, 0.017, 0.028, 20),
      useExteriorShadow(THREE, new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.6 }))
    );
    rivetHole.position.y = 0.020;
    wheelGroup.add(rivetHole);
    group.add(wheelGroup);

    const hitTargets = [wheelFace, lug, rivet, baseRing];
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
        lift += ((hovered ? 0.010 : 0) - lift) * step;
        if (Math.abs(currentAngle - prevA) > 0.0005 || Math.abs(lift - prevL) > 0.0003) {
          wheelGroup.rotation.y = currentAngle;
          wheelGroup.position.y = lift;
          return true;
        }
        return false;
      }
    };
  }

  // V4 Masterpiece Chapter 3: 5-Layer Curved-Top Laser-Cut Halftone Arch Vault Isolation Chamber
  // Surpasses ILLUMINE + FX Foundry: 1,400+ real shadow-casting micro-perforations per wall, arched micro-niches,
  // triple-arch inner gallery, backlit luminous sandbox core + 3-stage Ghost Wireframe emergence + clickable portal!
  export function buildIsolationChamber(THREE, tooth, takeWall) {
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
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, 496, 112);
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 32px " + BOOK_SERIF;
      ctx.fillText(title, 256, 48);
      ctx.fillStyle = accent;
      ctx.font = "600 21px ui-monospace, Consolas, monospace";
      ctx.fillText(sub, 256, 88);
      return configureTex(THREE, new THREE.CanvasTexture(c), 4, true);
    };

    const brassMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xdcb162, roughness: 0.26, metalness: 0.84, envMapIntensity: 1.22, emissive: 0x3b270b, emissiveIntensity: 0.012
    }));
    const ivoryPodMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0x242a30, roughness: 0.44, metalness: 0.34, envMapIntensity: 0.65, emissive: 0x0e1216, emissiveIntensity: 0.02
    }));
    const deckMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0x20282c, roughness: 0.58, metalness: 0.24, envMapIntensity: 0.42
    }));

    // 5 Progressive Curved-Top National-Treasure Heritage Cloud-Scroll × Laser-Cut Halftone Arch Walls


    const walls = [];
    const hitTargets = [];
    const portalHitTargets = [];

    wallSpecs.forEach((sp, idx) => {
      const layer = takeWall(sp);
      layer.group.position.set(0, 0.008, sp.z);
      pivot.add(layer.group);
      walls.push({ ...layer, baseZ: sp.z, idx });
      hitTargets.push(layer.cardMesh);
    });

    // Crisp luminous backlit telemetry backdrop inside the deepest halftone vault (casts glow through the pinholes!)
    const backStage = new THREE.Group();
    backStage.position.set(0, 0.016, -0.64);
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = 512; glowCanvas.height = 384;
    const gctx = glowCanvas.getContext("2d", { willReadFrequently: true });
    const bgGrad = gctx.createRadialGradient(256, 178, 16, 256, 192, 240);
    bgGrad.addColorStop(0, "rgba(255, 248, 230, 0.96)");
    bgGrad.addColorStop(0.32, "rgba(248, 164, 99, 0.48)");
    bgGrad.addColorStop(0.45, "rgba(232, 166, 124, 0.32)");
    bgGrad.addColorStop(0.85, "rgba(156, 134, 108, 0.22)");
    bgGrad.addColorStop(1, "rgba(42, 34, 26, 0.0)");
    gctx.fillStyle = bgGrad;
    gctx.fillRect(0, 0, 512, 384);
    // Subtle schematic grid inside the luminous chamber
    gctx.strokeStyle = "rgba(84, 62, 42, 0.16)";
    gctx.lineWidth = 1;
    for (let x = 32; x < 512; x += 32) { gctx.beginPath(); gctx.moveTo(x, 0); gctx.lineTo(x, 384); gctx.stroke(); }
    for (let y = 32; y < 384; y += 32) { gctx.beginPath(); gctx.moveTo(0, y); gctx.lineTo(512, y); gctx.stroke(); }
    const coreGlowTex = configureTex(THREE, new THREE.CanvasTexture(glowCanvas), 4, true);

    const coreGlowMat = new THREE.MeshBasicMaterial({
      map: coreGlowTex, color: 0xffe4b8, transparent: true, opacity: 0.78, depthWrite: false, toneMapped: false
    });
    const coreGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.12), coreGlowMat);
    coreGlow.position.set(0, 0.62, 0);
    backStage.add(coreGlow);

    // Clickable portal glass plane + subtle backlit golden arch halo inside the chamber
    const portalHaloGeo = new THREE.RingGeometry(0.46, 0.50, 48, 1, 0, Math.PI * 2);
    const portalHaloMat = new THREE.MeshBasicMaterial({
      color: 0xf7d288, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending
    });
    const portalHalo = new THREE.Mesh(portalHaloGeo, portalHaloMat);
    portalHalo.position.set(0, 0.64, 0.04);
    backStage.add(portalHalo);

    const portalHit = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04, 0.88),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    portalHit.position.set(0, 0.62, 0.36);
    backStage.add(portalHit);
    portalHitTargets.push(portalHit);
    pivot.add(backStage);

    // L1 Inner Core: 3 Sleek Sculptural Ivory & Brass Process Sandbox Modules seated between L2 and L3
    const l1Group = new THREE.Group();
    l1Group.position.set(0, 0.018, -0.35);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.016, 0.36), deckMat);
    deck.position.set(0, 0.008, 0);
    deck.receiveShadow = true;
    l1Group.add(deck);

    // Golden snapshot-restore pulse wave ring expanding smoothly inside the chamber
    const restoreRingMat = new THREE.MeshBasicMaterial({
      color: 0xf6ca72, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const restoreRing = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.44, 48), restoreRingMat);
    restoreRing.position.set(0.36, 0.48, 0.08);
    l1Group.add(restoreRing);

    const healthyColor = new THREE.Color(0x1b7a68);
    const spill={value:0};
    const faultColor = new THREE.Color(0xc42818);
    const restoringColor = new THREE.Color(0xd9a442);
    const pods = [];
    const podGeo = createRoundedRectGeo(THREE, 0.25, 0.14, 0.50, 0.018, 0.005);
    const clampGeo = createRoundedRectGeo(THREE, 0.27, 0.16, 0.022, 0.020, 0.004);
    const winGeo = new THREE.PlaneGeometry(0.16, 0.075);
    // All three grilles are rigid. Bake the six slats into one shared mesh
    // so they use the same brass program as the clamp, even on a direct jump.
    const slat = new THREE.BoxGeometry(.167, .005, .009).toNonIndexed();
    const grille = new THREE.BufferGeometry();
    for (const key of ["position", "normal", "uv"]) {
      const src = slat.getAttribute(key);
      const data = new Float32Array(src.array.length * 6);
      for (let j = 0; j < 6; ++j) {
        const start = j * src.array.length;
        data.set(src.array, start);
        if (key === "position") {
          for (let i = start; i < start + src.array.length; i += 3) {
            data[i + 1] += .215 + j * .013;
            data[i + 2] += .077;
          }
        }
      }
      grille.setAttribute(key, new THREE.BufferAttribute(data, src.itemSize));
    }
    slat.dispose();

    ["env-01", "env-02", "env-03"].forEach((id, idx) => {
      const podPivot = new THREE.Group();
      podPivot.position.set((idx - 1) * 0.40, 0.016, 0.02);
      const body = new THREE.Mesh(podGeo, ivoryPodMat);
      body.position.y = 0.25;
      body.castShadow = body.receiveShadow = true;
      podPivot.add(body);
      const clamp = new THREE.Mesh(clampGeo, brassMat);
      clamp.position.y = 0.51;
      clamp.receiveShadow = true;
      podPivot.add(clamp);
      const ledMat = new THREE.MeshBasicMaterial({ color: healthyColor.clone(), toneMapped: false });
      const win = new THREE.Mesh(winGeo, ledMat);
      win.position.set(0, 0.35, 0.078);
      podPivot.add(win);
      podPivot.add(new THREE.Mesh(grille, brassMat));
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.22, 0.068),
        new THREE.MeshBasicMaterial({ map: makeLabelTex(id.replace("env-", "env-demo-"), idx === 2 ? "PULL / FAULT" : "SANDBOX", "#181d22", "#f3ead8", idx === 2 ? "#c8462c" : "#cfa24e") })
      );
      label.position.set(0, 0.16, 0.078);
      podPivot.add(label);
      l1Group.add(podPivot);
      pods.push({ id, pivot: podPivot, ledMat, targetTilt: 0, tilt: 0 });
      hitTargets.push(body, clamp, win, label);
    });

    // V7: Physical Cinnabar Fault-Containment Shutter (`隔离闸板`) between env-demo-02 & env-demo-03 — drops on fault to show 0 blast radius!
    const barrierCanvas = document.createElement("canvas");
    barrierCanvas.width = 128; barrierCanvas.height = 384;
    const bctx = barrierCanvas.getContext("2d");
    const bGrad = bctx.createLinearGradient(0, 0, 0, 384);
    bGrad.addColorStop(0, "rgba(218, 56, 30, 0.88)");
    bGrad.addColorStop(0.5, "rgba(196, 44, 22, 0.44)");
    bGrad.addColorStop(1, "rgba(218, 56, 30, 0.88)");
    bctx.fillStyle = bGrad;
    bctx.fillRect(0, 0, 128, 384);
    bctx.strokeStyle = "#ffd6a0";
    bctx.lineWidth = 6;
    bctx.strokeRect(6, 6, 116, 372);
    bctx.fillStyle = "rgba(255, 240, 210, 0.85)";
    for (let y = 32; y < 356; y += 28) bctx.fillRect(18, y, 92, 3);
    const barrierTex = configureTex(THREE, new THREE.CanvasTexture(barrierCanvas), 4, true);
    const barrierMat = new THREE.MeshBasicMaterial({
      map: barrierTex, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const barrierMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.62), barrierMat);
    barrierMesh.rotation.y = Math.PI / 2;
    barrierMesh.position.set(0.20, 0.34, 0.02);
    barrierMesh.visible = false;
    l1Group.add(barrierMesh);
    const barrierPillar = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.62, 0.022), brassMat);
    barrierPillar.position.set(0.20, 0.34, 0.16);
    barrierPillar.visible = false;
    l1Group.add(barrierPillar);
    let barrierLevel = 0;

    pivot.add(l1Group);

    let mode = "healthy";
    let restoreTimer = 0;
    let foldLevel = 0;
    let wireLevel = 0;
    let scrubProgress = 0;
    let layerSpread = 0;
    let portalHovered = false;
    let portalGlow = 0;
    let flySpread = 0;

    const wallArchCenters = [0.72, 0.68, 0.59, 0.60, 0.58];
    function applyDepthLayout() {
      const flyEase = THREE.MathUtils.smoothstep(flySpread, 0, 0.48);
      const spread = (1 + layerSpread * 0.26) * (1 + flySpread * 1.78);
      const openTilt = THREE.MathUtils.lerp(-0.24, 0.0, flyEase);
      const isFullRest = foldLevel >= 0.995 && wireLevel <= 0.005;
      for (let i = 0; i < walls.length; i++) {
        const wObj = walls[i];
        // Dramatic Back-to-Front 5-Layer Bronze Vault Cascade (L4 -> L3 -> L2 -> L1 -> L0)!
        const order = (walls.length - 1) - i;
        const delay = order * 0.105;
        const u = THREE.MathUtils.clamp((foldLevel - delay) / 0.40, 0, 1);
        const rise = u * u * u * (10 + u * (-15 + 6 * u));
        const tail = THREE.MathUtils.clamp((u - 0.60) / 0.40, 0, 1);
        const bounce = isFullRest ? 0 : Math.sin(Math.PI * 2.0 * tail) * (1 - tail) * (1 - tail) * 0.068;
        const wireDelay = order * 0.095;
        const wireU = THREE.MathUtils.clamp((wireLevel - wireDelay) / (1 - wireDelay * 0.72), 0, 1);
        const wireLift = wireU * wireU * (3 - 2 * wireU);
        const lift = Math.max(rise, wireLift);
        const accordion = isFullRest ? 0 : Math.sin(Math.PI * u) * 0.068 * i;
        wObj.group.rotation.x = FOLDED_ANGLE + lift * (openTilt - FOLDED_ANGLE) + bounce;
        const alignY = (0.62 - (wallArchCenters[i] || 0.62)) * flyEase * 0.92;
        wObj.group.position.set(0, 0.008 + alignY, (wObj.baseZ * lift - accordion) * spread);
        const flyScale = 1 + flySpread * (0.16 + i * 0.055);
        wObj.group.scale.setScalar(flyScale);
        const solidify = isFullRest ? 1 : THREE.MathUtils.smoothstep(u, 0.04, 0.88);
        wObj.solidifyUniform.value = solidify;
        wObj.flyGlowUniform.value = flySpread * (0.72 + 0.28 * (i / Math.max(1, walls.length - 1)));
        wObj.cardMesh.visible = solidify > 0.012;
        wObj.cardMesh.castShadow = solidify > 0.24;
        wObj.rimMesh.visible = solidify > 0.22;
        const wireOp = Math.max(0, (wireLift * 0.88 + (isFullRest ? 0 : Math.sin(Math.PI * u) * 0.24)) * (1 - THREE.MathUtils.smoothstep(solidify, 0.26, 0.90)));
        wObj.wireMesh.visible = wireOp > 0.012;
        wObj.wireMat.opacity = Math.min(0.88, wireOp);
      }
      const coreFade = THREE.MathUtils.smoothstep(foldLevel, 0.48, 0.86);
      const podClear = Math.max(0, 1 - flySpread * 2.8);
      l1Group.visible = coreFade > 0.01 && podClear > 0.02;
      backStage.visible = foldLevel > 0.16;
      l1Group.rotation.x = FOLDED_ANGLE + coreFade * (openTilt - FOLDED_ANGLE);
      backStage.rotation.x = FOLDED_ANGLE + foldLevel * (openTilt - FOLDED_ANGLE);
      l1Group.position.z = -0.35 * foldLevel * spread;
      l1Group.position.y = 0.018 - flySpread * 0.64;
      l1Group.scale.setScalar(0.35 + 0.65 * podClear);
      // Sequential 1 -> 2 -> 3 hydraulic obsidian rack unfolding right after the 5 bronze arches stand!
      for (let pIdx = 0; pIdx < pods.length; pIdx++) {
        const pu = THREE.MathUtils.smoothstep(foldLevel, 0.58 + pIdx * 0.11, 0.78 + pIdx * 0.11);
        const pe = pu * pu * (3 - 2 * pu);
        pods[pIdx].pivot.scale.set(1, Math.max(0.01, pe), 1);
      }
      backStage.position.z = -0.64 * foldLevel * spread;
      // Expand luminous vaulted backdrop smoothly during deep fly-through so 0px of book edge ever peeks underneath!
      coreGlow.scale.setScalar(1 + flySpread * 1.45);
      coreGlow.position.y = 0.62 - flySpread * 0.08;
      coreGlowMat.opacity = Math.min(1, 0.78 + flySpread * 0.22);
    }

    function setPortalHover(active) {
      portalHovered = Boolean(active);
    }

    function setFlySpread(ratio) {
      flySpread = THREE.MathUtils.clamp(ratio, 0, 1);
      if (pivot.visible) applyDepthLayout();
    }

    function setFold(ratio, wireRatio = 0) {
      foldLevel = THREE.MathUtils.clamp(ratio, 0, 1);
      wireLevel = THREE.MathUtils.clamp(wireRatio, 0, 1);
      pivot.visible = foldLevel > 0.002 || wireLevel > 0.002;
      if (!pivot.visible) return;
      pivot.rotation.x = 0;
      applyDepthLayout();
    }

    function injectFault() {
      mode = "fault";
      scrubProgress = 0.66;
      restoreTimer = 0;
      pods[2].targetTilt = -0.34;
      pods[2].ledMat.color.copy(faultColor);
      pods[0].targetTilt = pods[1].targetTilt = 0;
      pods[0].ledMat.color.copy(healthyColor);
      pods[1].ledMat.color.copy(healthyColor);
      coreGlowMat.color.setHex(0xff7252);
      coreGlowMat.opacity = 0.88;
      return getState();
    }

    function restoreSnapshot() {
      mode = "restoring";
      scrubProgress = 1.0;
      restoreTimer = 0.001;
      pods[2].targetTilt = 0;
      pods[2].ledMat.color.copy(restoringColor);
      coreGlowMat.color.setHex(0xffde98);
      coreGlowMat.opacity = 0.90;
      return getState();
    }

    function setProgress(v) {
      const prevMode = mode;
      scrubProgress = THREE.MathUtils.clamp(v, 0, 1);
      restoreTimer = 0;
      if (scrubProgress < 0.48) {
        mode = "healthy";
        pods[0].targetTilt = pods[1].targetTilt = pods[2].targetTilt = 0;
        pods.forEach(p => p.ledMat.color.copy(healthyColor));
        coreGlowMat.color.setHex(0xffe4b8);
        coreGlowMat.opacity = 0.72 + scrubProgress * 0.24;
      } else if (scrubProgress < 0.78) {
        mode = "fault";
        const f = THREE.MathUtils.smoothstep(scrubProgress, 0.48, 0.62);
        pods[2].targetTilt = -0.36 * f;
        pods[2].ledMat.color.copy(faultColor);
        pods[0].targetTilt = pods[1].targetTilt = 0;
        pods[0].ledMat.color.copy(healthyColor);
        pods[1].ledMat.color.copy(healthyColor);
        coreGlowMat.color.setHex(0xff7252);
        coreGlowMat.opacity = 0.88;
      } else {
        const u = THREE.MathUtils.smoothstep(scrubProgress, 0.78, 0.98);
        mode = u < 0.92 ? "restoring" : "healthy";
        pods[2].targetTilt = -0.36 * (1 - u);
        pods[2].ledMat.color.copy(restoringColor).lerp(healthyColor, u);
        restoreRing.scale.setScalar(0.55 + u * 1.25);
        restoreRingMat.opacity = Math.sin(u * Math.PI) * 0.85;
        coreGlowMat.color.setHex(0xffde98);
        coreGlowMat.opacity = 0.86;
      }
      return { ...getState(), modeChanged: prevMode !== mode };
    }

    function toggleFault() {
      if (mode === "restoring" && restoreTimer > 0) return getState();
      return mode === "healthy" ? injectFault() : restoreSnapshot();
    }

    function getState() {
      return {
        mode,
        lifecycle: mode === "healthy" ? (scrubProgress >= 0.78 ? "rolled_back" : "baseline") : mode,
        isAutoRestoring: mode === "restoring" && restoreTimer > 0,
        progress: Number(scrubProgress.toFixed(3)),
        fold: Number(foldLevel.toFixed(3)),
        traceId: "iso-03",
        affectedPods: mode === "fault" ? ["env-03"] : [],
        healthyPods: mode === "healthy" ? ["env-01", "env-02", "env-03"] : ["env-01", "env-02"]
      };
    }

    function update(dt, elapsed, onRestored) {
      if (!pivot.visible && !(mode === "restoring" && restoreTimer > 0)) return false;
      let dirty = false;
      const blend = 1 - Math.exp(-Math.min(dt, 0.05) * 10);
      for (const wall of walls) {
        wall.foilPhase.value.set(((elapsed*.45 + wall.idx*.11 + scrubProgress*.58) % 2.5)-.38,portalGlow,
          (elapsed*.39 + wall.idx*.115)%1.34-.17, mode==="fault"?1:mode==="restoring"?.45:0);
      }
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
        restoreRing.scale.setScalar(0.55 + u * 1.25);
        restoreRingMat.opacity = Math.sin(u * Math.PI) * 0.84;
        if (u >= 1) {
          mode = "healthy";
          restoreTimer = 0;
          restoreRingMat.opacity = 0;
          pods[2].ledMat.color.copy(healthyColor);
          coreGlowMat.color.setHex(0xffe4b8);
          coreGlowMat.opacity = 0.78;
          onRestored?.(getState());
        }
        dirty = true;
      }
      const targetBarrier = mode === "fault" ? 1 : 0;
      spill.value+=(targetBarrier-spill.value)*blend;
      if (Math.abs(barrierLevel - targetBarrier) > 0.002) {
        barrierLevel += (targetBarrier - barrierLevel) * blend;
        dirty = true;
      }
      const showBarrier = barrierLevel > 0.02 && foldLevel > 0.45;
      barrierMesh.visible = barrierPillar.visible = showBarrier;
      if (showBarrier) {
        barrierMesh.scale.y = Math.max(0.05, barrierLevel);
        barrierPillar.scale.y = Math.max(0.05, barrierLevel);
        barrierMesh.position.y = 0.65 - 0.31 * barrierLevel;
        barrierPillar.position.y = 0.65 - 0.31 * barrierLevel;
        barrierMat.opacity = barrierLevel * (0.76 + 0.14 * Math.sin(elapsed * 6.0));
      } else if (mode === "healthy") {
        restoreRingMat.opacity = 0;
      }
      const targetPortal = portalHovered ? 1 : 0;
      if (Math.abs(portalGlow - targetPortal) > 0.002) {
        portalGlow += (targetPortal - portalGlow) * blend;
        dirty = true;
      }
      portalHaloMat.opacity = (0.055 + 0.22 * portalGlow + 0.15 * flySpread) * (0.88 + 0.12 * Math.sin(elapsed * 3.0));
      portalHalo.scale.setScalar(1 + 0.08 * portalGlow + 0.22 * flySpread);
      return dirty;
    }

    return { group: pivot, hitTargets, portalHitTargets, spill, setFold, setProgress, setPortalHover, setFlySpread, injectFault, restoreSnapshot, toggleFault, getState, update };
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

  // V4 Masterpiece Chapter 4: 5-Layer Eccentric Concentric Laser-Cut Halftone Tunnel ("Shape of Learning" evolved!)
  // Curved-top snow-ivory cardstock with 1,500+ through-hole shadow pinholes, celestial backlit core + vermilion focal dot,
  // golden neural filament web, subtle floating folio cards + 3-stage Ghost Wireframe emergence + clickable portal!
  export function buildChapter4NotebookStand(THREE, takeWall) {
    const pivot = new THREE.Group();
    pivot.name = "chapter4-notebook-stand";
    pivot.visible = false;

    const ivoryCardMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xfaf6ee, roughness: 0.72, metalness: 0.03, envMapIntensity: 0.30, emissive: 0x3b2c1a, emissiveIntensity: 0.012
    }));
    const brassTabMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xd9ac5e, roughness: 0.28, metalness: 0.78, envMapIntensity: 1.05
    }));
    const vermilionMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xe0482b, roughness: 0.48, metalness: 0.05, envMapIntensity: 0.32, emissive: 0x450e05, emissiveIntensity: 0.012
    }));

    const makeCardFaceTex = (num, title, note, subline, tag, sketchKind) => {
      const c = document.createElement("canvas");
      c.width = 920; c.height = 560;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      const grad = ctx.createLinearGradient(0, 0, 920, 560);
      grad.addColorStop(0, "#fffdf8");
      grad.addColorStop(0.65, "#faf4e8");
      grad.addColorStop(1, "#f0e5d2");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 920, 560);

      // Bright hand-cut paper bevel rim + double museum archival frame + cinnabar top rule
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, 914, 554);
      ctx.strokeStyle = "rgba(182, 50, 26, 0.84)";
      ctx.lineWidth = 3.5;
      ctx.strokeRect(18, 18, 884, 524);
      ctx.strokeStyle = "rgba(136, 102, 62, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(28, 28, 864, 504);

      // Left hand-drawn notebook sketch box (256 × 336) with warm graph paper grid
      const sx = 46, sy = 154, sw = 248, sh = 322;
      ctx.fillStyle = "#f4ecdc";
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeStyle = "rgba(128, 96, 62, 0.16)";
      ctx.lineWidth = 1;
      for (let gx = sx + 22; gx < sx + sw; gx += 22) {
        ctx.beginPath(); ctx.moveTo(gx, sy); ctx.lineTo(gx, sy + sh); ctx.stroke();
      }
      for (let gy = sy + 22; gy < sy + sh; gy += 22) {
        ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(sx + sw, gy); ctx.stroke();
      }
      ctx.strokeStyle = "rgba(74, 52, 34, 0.52)";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, sw, sh);

      // Crisp architectural / engineering ink sketch tailored to each study notebook card
      ctx.save();
      ctx.strokeStyle = "#221810";
      ctx.fillStyle = "#221810";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (sketchKind === "pygame") {
        // Starship silhouette + twin laser dashes + window-blur PAUSE [ ‖ ] stamp
        const cx = sx + sw * 0.5, cy = sy + 216;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 66); ctx.lineTo(cx + 52, cy + 36); ctx.lineTo(cx + 16, cy + 20);
        ctx.lineTo(cx, cy + 44); ctx.lineTo(cx - 16, cy + 20); ctx.lineTo(cx - 52, cy + 36);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx, cy - 64); ctx.lineTo(cx, cy + 42);
        ctx.stroke();
        // Twin laser trajectories
        ctx.strokeStyle = "#c0321a";
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(cx - 34, cy - 28); ctx.lineTo(cx - 34, sy + 62);
        ctx.moveTo(cx + 34, cy - 28); ctx.lineTo(cx + 34, sy + 62);
        ctx.stroke();
        ctx.setLineDash([]);
        // Window blur Pause badge in upper sketch
        ctx.strokeStyle = "#b82d16";
        ctx.lineWidth = 2.6;
        ctx.strokeRect(sx + 56, sy + 26, 136, 48);
        ctx.fillStyle = "#b82d16";
        ctx.fillRect(sx + 74, sy + 38, 8, 24);
        ctx.fillRect(sx + 88, sy + 38, 8, 24);
        ctx.font = "700 20px ui-monospace, Consolas, monospace";
        ctx.fillText("BLUR", sx + 110, sy + 57);
      } else if (sketchKind === "workflow") {
        // 3 connected state-machine boxes: 对话 -> 异步 -> 多角色 + red checkpoint flag
        const nodes = [
          [sx + 34, sy + 34, "01 连续会话"],
          [sx + 34, sy + 132, "02 异步队列"],
          [sx + 34, sy + 230, "03 多角色边界"]
        ];
        nodes.forEach(([nx, ny, lbl], i) => {
          ctx.strokeStyle = i === 1 ? "#b82d16" : "#221810";
          ctx.lineWidth = i === 1 ? 3.2 : 2.4;
          ctx.strokeRect(nx, ny, 180, 56);
          ctx.fillStyle = i === 1 ? "#b82d16" : "#221810";
          ctx.font = "700 22px " + BOOK_SERIF;
          ctx.fillText(lbl, nx + 16, ny + 36);
          if (i < 2) {
            ctx.beginPath();
            ctx.moveTo(nx + 90, ny + 56); ctx.lineTo(nx + 90, ny + 96);
            ctx.lineTo(nx + 82, ny + 86); ctx.moveTo(nx + 90, ny + 96); ctx.lineTo(nx + 98, ny + 86);
            ctx.stroke();
          }
        });
      } else {
        // Local secrets vault + dashed isolation wall + 2 extracted MIT plug-in cards
        ctx.strokeStyle = "#221810";
        ctx.lineWidth = 2.6;
        ctx.strokeRect(sx + 26, sy + 30, 196, 86);
        ctx.fillStyle = "#221810";
        ctx.font = "700 21px ui-monospace, Consolas, monospace";
        ctx.fillText("LOCAL SECRETS", sx + 40, sy + 68);
        ctx.font = "600 18px " + BOOK_SERIF;
        ctx.fillStyle = "#624b36";
        ctx.fillText("严守本机 · 不入公仓", sx + 40, sy + 98);
        ctx.strokeStyle = "#b82d16";
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(sx + 22, sy + 146); ctx.lineTo(sx + 226, sy + 146); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#221810";
        ctx.strokeRect(sx + 26, sy + 174, 196, 52);
        ctx.strokeRect(sx + 26, sy + 242, 196, 52);
        ctx.fillStyle = "#b82d16";
        ctx.font = "700 19px ui-monospace, Consolas, monospace";
        ctx.fillText("MIT · qq-check", sx + 40, sy + 206);
        ctx.fillText("MIT · bili-inbox", sx + 40, sy + 274);
      }
      ctx.restore();

      // Header folio + oversized default-camera-readable card title
      ctx.fillStyle = "#b82d16";
      ctx.font = "700 26px ui-monospace, Consolas, monospace";
      ctx.fillText(num + "  ·  " + tag, 46, 66);
      ctx.fillStyle = "#120b06";
      ctx.font = "700 52px " + BOOK_SERIF;
      ctx.fillText(title, 46, 128);

      // Right column: lined notebook paper + handwritten vermilion dev reflection (`朱笔批注`)
      const rx = 324, rw = 548;
      ctx.strokeStyle = "rgba(138, 108, 72, 0.24)";
      ctx.lineWidth = 1.4;
      for (let ly = 214; ly <= 452; ly += 48) {
        ctx.beginPath(); ctx.moveTo(rx, ly); ctx.lineTo(rx + rw, ly); ctx.stroke();
      }
      // Subtle vermilion stamp chip: "手账批注"
      ctx.fillStyle = "rgba(184, 45, 22, 0.10)";
      ctx.fillRect(rx, 158, 134, 36);
      ctx.strokeStyle = "rgba(184, 45, 22, 0.65)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(rx, 158, 134, 36);
      ctx.fillStyle = "#a82410";
      ctx.font = "700 22px " + BOOK_SERIF;
      ctx.fillText("朱笔批注", rx + 22, 184);

      // Large, unmistakable handwritten-style vermilion dev question (wraps cleanly into 2 crisp lines)
      ctx.fillStyle = "#a82410";
      ctx.font = "700 34px " + BOOK_SERIF;
      const splitIdx = note.indexOf("，");
      if (splitIdx > 0 && note.length > 13) {
        ctx.fillText(note.slice(0, splitIdx + 1), rx, 252);
        ctx.fillText(note.slice(splitIdx + 1), rx + 18, 304);
      } else {
        ctx.fillText(note, rx, 266);
      }

      // Authentic outcome note underneath
      ctx.fillStyle = "#261a11";
      ctx.font = "600 26px " + BOOK_SERIF;
      ctx.fillText(subline, rx, 392);

      // Bottom registration line
      ctx.fillStyle = "rgba(110, 78, 44, 0.85)";
      ctx.font = "600 20px ui-monospace, Consolas, monospace";
      ctx.fillText("SLOT PULL-OUT · 拖拉红签沿纸槽抽出", rx, 496);
      return configureTex(THREE, new THREE.CanvasTexture(c), 8, true);
    };

    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(1.88, 0.16),
      new THREE.MeshBasicMaterial({ map: makeDieCutApronTex(THREE, "L0–L4 CONCENTRIC HALFTONE VORTEX"), transparent: true, depthWrite: false })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, 0.012, 0.06);
    pivot.add(apron);

    // V6: Tactile Recessed Paper Pull-Slot Rail (`纸槽`) mounted right across the foreground of L0
    const slotGroup = new THREE.Group();
    const slotBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.065, 0.022), ivoryCardMat);
    slotBack.position.set(0, 0.036, 0.032);
    slotBack.castShadow = slotBack.receiveShadow = true;
    const slotLip = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.032, 0.014), brassTabMat);
    slotLip.position.set(0, 0.022, 0.056);
    slotLip.castShadow = slotLip.receiveShadow = true;
    slotGroup.add(slotBack, slotLip);
    pivot.add(slotGroup);

    // Six offset ridges share a single 24-petal die.


    const tunnelLayers = [];
    const hitTargets = [];
    const portalHitTargets = [];

    archSpecs.forEach((sp, idx) => {
      const wall = takeWall(sp);
      wall.group.position.set(0, 0.008, sp.z);
      pivot.add(wall.group);
      tunnelLayers.push({ ...wall, baseZ: sp.z, baseX: sp.aperture.cx, baseCy: sp.aperture.cy, idx });
      hitTargets.push(wall.cardMesh);
    });

    // Radiant pearlescent-ivory backlit celestial core + iconic vermilion focal dot (ref_07 / ref_08!)
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(-0.05, 0.82, -0.72);
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = haloCanvas.height = 256;
    const hctx = haloCanvas.getContext("2d", { willReadFrequently: true });
    const hGrad = hctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    hGrad.addColorStop(0, "rgba(255, 253, 246, 1.0)");
    hGrad.addColorStop(0.45, "rgba(255, 246, 224, 0.86)");
    hGrad.addColorStop(0.78, "rgba(246, 226, 186, 0.34)");
    hGrad.addColorStop(1, "rgba(246, 226, 186, 0)");
    hctx.fillStyle = hGrad;
    hctx.fillRect(0, 0, 256, 256);
    const haloTex = configureTex(THREE, new THREE.CanvasTexture(haloCanvas), 4, true);

    const lanternBackMat = new THREE.MeshBasicMaterial({
      map: haloTex, color: 0xfff8ea, transparent: true, opacity: 0.94, depthWrite: false, toneMapped: false
    });
    const lanternBack = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.18), lanternBackMat);
    lanternGroup.add(lanternBack);

    // Subtle concentric golden thread ring + crisp pulsing vermilion focal dot in dead center
    const lanternRingMat = new THREE.MeshBasicMaterial({
      color: 0xe6be72, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    const lanternRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.252, 48), lanternRingMat);
    lanternRing.position.z = 0.02;
    lanternGroup.add(lanternRing);

    const focalDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.024, 24),
      new THREE.MeshBasicMaterial({ color: 0xe33a22, toneMapped: false })
    );
    focalDot.position.set(0.02, 0.08, 0.04);
    lanternGroup.add(focalDot);

    // Golden neural-web optical filament arcs radiating across the vortex (brighten as slider pulls!)
    const webPts = [];
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      const a1 = ((i + 3) / 12) * Math.PI * 2;
      webPts.push(Math.cos(a0) * 0.26, Math.sin(a0) * 0.26, 0.05, Math.cos(a1) * 0.44, Math.sin(a1) * 0.44, 0.32);
    }
    const webGeo = new THREE.BufferGeometry();
    webGeo.setAttribute("position", new THREE.Float32BufferAttribute(webPts, 3));
    const webMat = new THREE.LineBasicMaterial({
      color: 0xe5b864, transparent: true, opacity: 0.34, depthWrite: false, toneMapped: false
    });
    const neuralWeb = new THREE.LineSegments(webGeo, webMat);
    lanternGroup.add(neuralWeb);

    // Clickable circular portal zone inside the tunnel aperture
    const portalHit = new THREE.Mesh(
      new THREE.CircleGeometry(0.46, 32),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    portalHit.position.set(0.04, -0.06, 0.42);
    lanternGroup.add(portalHit);
    portalHitTargets.push(portalHit);
    pivot.add(lanternGroup);

    // V6: 3 Pull-Out Readable Sketchbook Cards sliding out along the paper slot into the foreground!
    const specs = [
      {
        num: "01",
        title: "星球大战入门练习",
        note: "「窗口失焦时，游戏为什么还在跑？」",
        subline: "补齐失焦自动暂停与 30 项本地回归测试",
        tag: "PYGAME · 手账",
        sketch: "pygame"
      },
      {
        num: "02",
        title: "AI 工具工作流笔记",
        note: "「任务断掉后，怎样沿检查点续跑？」",
        subline: "拆清连续会话、异步队列与多角色职责",
        tag: "WORKFLOW · 手账",
        sketch: "workflow"
      },
      {
        num: "03",
        title: "雨酱 DeepSeek 记录",
        note: "「哪些留本机，哪些能抽成 MIT 组件？」",
        subline: "剥离密钥，公开 2 项独立校验与读取组件",
        tag: "DEEPSEEK · 手账",
        sketch: "deploy"
      }
    ];

    const cards = [];
    const cardGeo = new THREE.BoxGeometry(1.16, 0.70, 0.016);
    const backingShadowGeo = new THREE.PlaneGeometry(1.22, 0.75);
    const backingShadowMat = new THREE.MeshBasicMaterial({
      color: 0x22170e, transparent: true, opacity: 0.28, depthWrite: false
    });
    const tabGeo = new THREE.BoxGeometry(0.24, 0.044, 0.018);
    const faceGeo = new THREE.PlaneGeometry(1.13, 0.68);

    specs.forEach((sp, idx) => {
      const holder = new THREE.Group();
      const shadowPlate = new THREE.Mesh(backingShadowGeo, backingShadowMat);
      shadowPlate.position.set(0.012, 0.34, -0.014);
      holder.add(shadowPlate);

      const board = new THREE.Mesh(cardGeo, ivoryCardMat);
      board.position.y = 0.35;
      board.castShadow = board.receiveShadow = true;
      holder.add(board);

      const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({
        map: makeCardFaceTex(sp.num, sp.title, sp.note, sp.subline, sp.tag, sp.sketch),
        toneMapped: false
      }));
      face.position.set(0, 0.35, 0.009);
      holder.add(face);

      const tab = new THREE.Mesh(tabGeo, idx === 0 ? vermilionMat : brassTabMat);
      tab.position.set((idx - 1) * 0.24, 0.72, 0);
      tab.castShadow = tab.receiveShadow = true;
      holder.add(tab);

      pivot.add(holder);
      cards.push({ id: sp.num, title: sp.title, note: sp.note, holder, shadowPlate });
      hitTargets.push(board, face, tab);
    });

    let activeIdx = 0;
    let scrubProgress = 0;
    let displayFocus = 0;
    let foldLevel = 0;
    let wireLevel = 0;
    let portalHovered = false;
    let portalGlow = 0;
    let flySpread = 0;

    function layoutTunnelAndCards() {
      const flyEase = THREE.MathUtils.smoothstep(flySpread, 0, 0.48);
      const spread = (1 + Math.sin(scrubProgress * Math.PI) * 0.22) * (1 + flySpread * 1.92);
      const openTilt = THREE.MathUtils.lerp(-0.24, 0.0, flyEase);
      const isFullRest = foldLevel >= 0.995 && wireLevel <= 0.005;
      for (let i = 0; i < tunnelLayers.length; i++) {
        const l = tunnelLayers[i];
        // Dramatic Back-to-Front 6-Layer Song Ink Mountain Cascade (L5 distant ridge -> L0 foreground)!
        const order = (tunnelLayers.length - 1) - i;
        l.iris.rotation.z = (i%2 ? -1:1)*(.11*displayFocus+.054*i+.26*flyEase);
        const delay = order * 0.096;
        const u = THREE.MathUtils.clamp((foldLevel - delay) / 0.36, 0, 1);
        const rise = u * u * u * (10 + u * (-15 + 6 * u));
        const tail = THREE.MathUtils.clamp((u - 0.60) / 0.40, 0, 1);
        const bounce = isFullRest ? 0 : Math.sin(Math.PI * 2.0 * tail) * (1 - tail) * (1 - tail) * 0.068;
        const wireDelay = order * 0.085;
        const wireU = THREE.MathUtils.clamp((wireLevel - wireDelay) / (1 - wireDelay * 0.72), 0, 1);
        const wireLift = wireU * wireU * (3 - 2 * wireU);
        const lift = Math.max(rise, wireLift);
        const accordion = isFullRest ? 0 : Math.sin(Math.PI * u) * 0.066 * i;
        l.group.rotation.x = FOLDED_ANGLE + lift * (openTilt - FOLDED_ANGLE) + bounce;
        // Align all 6 eccentric apertures dead-center onto pure vertical optical axis (0, 0.76) during fly-through!
        const restX = (displayFocus - 1) * -0.055 * i * lift;
        const centerX = -l.baseX * flyEase;
        const alignY = (0.76 - l.baseCy) * flyEase;
        l.group.position.set(
          THREE.MathUtils.lerp(restX, centerX, flyEase),
          0.008 + alignY,
          (l.baseZ * lift - accordion) * spread
        );
        const flyScale = 1 + flySpread * (0.16 + i * 0.055);
        l.group.scale.setScalar(flyScale);
        const solidify = isFullRest ? 1 : THREE.MathUtils.smoothstep(u, 0.04, 0.88);
        l.solidifyUniform.value = solidify;
        l.flyGlowUniform.value = flySpread * (0.74 + 0.26 * (i / Math.max(1, tunnelLayers.length - 1)));
        l.cardMesh.visible = solidify > 0.012;
        l.cardMesh.castShadow = solidify > 0.24;
        l.rimMesh.visible = solidify > 0.22;
        const wireOp = Math.max(0, (wireLift * 0.88 + (isFullRest ? 0 : Math.sin(Math.PI * u) * 0.24)) * (1 - THREE.MathUtils.smoothstep(solidify, 0.26, 0.90)));
        l.wireMesh.visible = wireOp > 0.012;
        l.wireMat.opacity = Math.min(0.88, wireOp);
      }
      const slotReveal = THREE.MathUtils.smoothstep(foldLevel, 0.60, 0.84);
      // Gracefully retract foreground card & brass slot during Act 1 hero alignment so the full 6-layer mountain flow shines unobstructed!
      const cardClear = Math.max(0, 1 - flySpread * 4.2);
      slotGroup.visible = slotReveal > 0.01 && cardClear > 0.02;
      slotGroup.scale.y = Math.max(0.01, slotReveal * cardClear);
      lanternGroup.visible = foldLevel > 0.16;
      lanternGroup.rotation.x = FOLDED_ANGLE + foldLevel * (openTilt - FOLDED_ANGLE);
      lanternGroup.position.set(
        THREE.MathUtils.lerp(-0.05, 0, flyEase),
        THREE.MathUtils.lerp(0.82, 0.76, flyEase),
        -0.58 * foldLevel * spread
      );
      lanternBack.scale.setScalar(1 + flySpread * 1.35);
      focalDot.position.set(0.02 * (1 - flyEase), 0.08 * (1 - flyEase), 0.04);
      webMat.opacity = (0.24 + scrubProgress * 0.44 + portalGlow * 0.38 + flySpread * 0.46) * THREE.MathUtils.smoothstep(foldLevel, 0.42, 0.94);
      // Theatrical 2nd-beat card emergence: active sketchbook card slides forward out of the brass slot AFTER the 6 mountain curtains stand!
      const cardSlide = isFullRest ? 1 : THREE.MathUtils.smoothstep(foldLevel, 0.68, 1.0);
      const cardSlideEase = cardSlide * cardSlide * (3 - 2 * cardSlide);
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        const offset = i - displayFocus;
        const abs = Math.abs(offset);
        const pullOut = Math.max(0, 1 - abs * 1.35);
        const smoothPull = pullOut * pullOut * (3 - 2 * pullOut);
        c.holder.visible = cardSlideEase > 0.02 && abs < 1.35 && cardClear > 0.02;
        const tx = THREE.MathUtils.clamp(offset * 0.44 * (1 - smoothPull * 0.55), -0.52, 0.52);
        const ty = THREE.MathUtils.lerp(0.06, THREE.MathUtils.lerp(0.15, 0.24, smoothPull), cardSlideEase) + 0.02 - flySpread * 0.95;
        const tz = THREE.MathUtils.lerp(-0.18, THREE.MathUtils.lerp(-0.22 - abs * 0.12, 0.21, smoothPull), cardSlideEase) + flySpread * 0.24;
        const sc = THREE.MathUtils.lerp(0.64, 1.0, smoothPull) * (0.45 + 0.55 * cardSlideEase) * (0.30 + 0.70 * cardClear);
        const rx = THREE.MathUtils.lerp(-0.92, THREE.MathUtils.lerp(openTilt, -0.52, smoothPull), cardSlideEase) - flySpread * 1.15;
        c.holder.position.set(tx, ty, tz);
        c.holder.rotation.set(rx, -offset * 0.18 * (1 - smoothPull * 0.75), 0);
        c.holder.scale.setScalar(sc);
        c.shadowPlate.visible = smoothPull > 0.2 && cardSlideEase > 0.65 && flySpread < 0.08;
      }
    }

    function setPortalHover(active) {
      portalHovered = Boolean(active);
    }

    function setFlySpread(ratio) {
      flySpread = THREE.MathUtils.clamp(ratio, 0, 1);
      if (pivot.visible) layoutTunnelAndCards();
    }

    function setFold(ratio, wireRatio = 0) {
      foldLevel = THREE.MathUtils.clamp(ratio, 0, 1);
      wireLevel = THREE.MathUtils.clamp(wireRatio, 0, 1);
      pivot.visible = foldLevel > 0.002 || wireLevel > 0.002;
      if (!pivot.visible) return;
      pivot.rotation.x = 0;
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

    let webAngle = 0;
    function update(dt, elapsed = 0) {
      if (!pivot.visible) return false;
      for (const wall of tunnelLayers) {
        wall.foilPhase.value.set(((elapsed*.51 - wall.idx*.09 + displayFocus*.27 + 2.3) % 2.3)-.38,portalGlow,0,-1);
      }
      const targetFocus = scrubProgress * (cards.length - 1);
      const blend = 1 - Math.exp(-Math.min(dt, 0.05) * 11);
      const prev = displayFocus;
      displayFocus += (targetFocus - displayFocus) * blend;
      const targetGlow = portalHovered ? 1 : 0;
      portalGlow += (targetGlow - portalGlow) * blend;
      const pulse = 0.88 + 0.09 * Math.sin(elapsed * 2.2) + 0.12 * portalGlow;
      lanternBackMat.opacity = Math.min(1, pulse);
      lanternRingMat.opacity = 0.52 + 0.36 * portalGlow + 0.18 * flySpread;
      lanternRing.scale.setScalar(1 + 0.03 * Math.sin(elapsed * 2.2) + 0.14 * portalGlow + 0.24 * flySpread);
      focalDot.scale.setScalar(1 + 0.12 * Math.sin(elapsed * 3.4) + 0.32 * portalGlow);
      webAngle += dt * (.12 + .29*portalGlow + .52*flySpread);
      neuralWeb.rotation.z = webAngle + displayFocus*.7;
      if (Math.abs(displayFocus - prev) > 0.0005 || Math.abs(portalGlow - targetGlow) > 0.002) {
        layoutTunnelAndCards();
        return true;
      }
      layoutTunnelAndCards();
      return false;
    }

    return { group: pivot, hitTargets, portalHitTargets, setFold, setProgress, setPortalHover, setFlySpread, selectCard, cycleCard, getState, update };
  }

  // V5 National-Treasure Heritage Chapter 5: "营造纸城 · Paper City" —
  // Five-tier octagonal tower and four folding pavilions.
  export function buildChapter5TimelineSteps(THREE, milestones = [], plate) {
    const pivot = new THREE.Group();
    pivot.name = "chapter5-timeline-steps";
    pivot.visible = false;

    // 1. High-Res Laser-Cut Heritage Lattice-Truss Texture (384px wide: Suzhou Bubujin fretwork + X-truss diagonal bracing!)
    function makeTrussWallTex(bays, accentTop = false) {
      const c = document.createElement("canvas");
      c.width = 384;
      c.height = Math.max(320, bays * 160);
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.clearRect(0, 0, c.width, c.height);

      // Aged dark walnut lacquer timber with warm mulberry paper screens & antique brass mullions.
      // Keep the octagon's backing continuous. Only the engraving die cuts
      // through it, so that the gold outline cannot sever a diagonal web.
      ctx.fillStyle = accentTop ? "#8c5c2a" : "rgba(226,210,180,.78)";
      if (accentTop) ctx.fillRect(0,0,c.width,c.height);
      else ctx.fillRect(48,0,c.width-96,c.height);
      ctx.fillStyle = "#3a2218";
      ctx.strokeStyle = "#4d2e20";
      const margin = 24;
      ctx.fillRect(0, 0, margin, c.height);
      ctx.fillRect(c.width - margin, 0, margin, c.height);
      const bayH = c.height / bays;
      for (let i = 0; i <= bays; i++) {
        const y = Math.round(i * bayH);
        ctx.fillRect(0, Math.max(0, y - 11), c.width, 22);
      }
      // Intricate double-cut heritage lattice: X-truss + fine vertical mullion + inner diamond Begonia mullion!
      ctx.lineCap = "square";
      for (let i = 0; i < bays; i++) {
        const y0 = i * bayH;
        const y1 = (i + 1) * bayH;
        const midY = (y0 + y1) * 0.5;
        const midX = c.width * 0.5;
        ctx.strokeStyle = "#2b1912";
        ctx.lineWidth = 15;
        ctx.beginPath();
        if (i % 2 === 0) {
          ctx.moveTo(margin * 0.6, y0 + 6); ctx.lineTo(c.width - margin * 0.6, y1 - 6);
          ctx.moveTo(c.width - margin * 0.6, y0 + 6); ctx.lineTo(margin * 0.6, y1 - 6);
        } else {
          // Carved Chinese diamond-fret (步步锦菱格) bay alternating with X-truss bay!
          ctx.moveTo(midX, y0 + 10); ctx.lineTo(c.width - margin, midY);
          ctx.lineTo(midX, y1 - 10); ctx.lineTo(margin, midY); ctx.closePath();
          ctx.moveTo(midX, y0 + 10); ctx.lineTo(midX, y1 - 10);
        }
        ctx.stroke();
        // Fine inner carved sub-mullions + antique-gold hairline architectural engraving
        ctx.strokeStyle = "#c89848";
        ctx.lineWidth = 7;
        ctx.strokeRect(margin + 22, y0 + 22, c.width - (margin + 22) * 2, bayH - 44);
        ctx.strokeStyle = "rgba(182, 138, 64, 0.48)";
        ctx.lineWidth = 2.0;
        ctx.strokeRect(margin + 1, y0 + 11, c.width - margin * 2 - 2, bayH - 22);
      }
      if (accentTop) {
        ctx.fillStyle = "#9e2c1d";
        ctx.fillRect(margin, 12, c.width - margin * 2, 10);
      }
      return configureTex(THREE, new THREE.CanvasTexture(c), 8, true);
    }

    const spireTex = makeTrussWallTex(5, true);
    const pavTex = makeTrussWallTex(2, false);

    // Ribbed-tile oxidized bronze-slate roof texture (氧化青铜黛绿瓦面 + 古金脊边)
    const roofCanvas = document.createElement("canvas");
    roofCanvas.width = 256; roofCanvas.height = 256;
    const rctx = roofCanvas.getContext("2d", { willReadFrequently: true });
    rctx.fillStyle = "#1c2e2c";
    rctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 14) {
      rctx.fillStyle = "rgba(24, 18, 12, 0.24)";
      rctx.fillRect(x, 0, 2.5, 256);
      rctx.fillStyle = "rgba(148, 164, 152, 0.22)";
      rctx.fillRect(x + 3, 0, 3, 256);
    }
    rctx.strokeStyle = "#cfa04c";
    rctx.lineWidth = 12;
    rctx.strokeRect(4, 4, 248, 248);
    const roofTex = configureTex(THREE, new THREE.CanvasTexture(roofCanvas), 4, true);

    const makeTrussMat = tex => useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      map: tex, alphaTest: 0.48, side: THREE.DoubleSide,
      roughness: 0.72, metalness: 0.02, envMapIntensity: 0.34,
      emissive: 0x3b2c1a, emissiveIntensity: 0.012
    }));
    const makeTrussDepth = tex => new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.48, side: THREE.DoubleSide
    });

    const spireMat = makeTrussMat(spireTex);
    const spireDepth = makeTrussDepth(spireTex);
    const pavMat = makeTrussMat(pavTex);
    const pavDepth = makeTrussDepth(pavTex);
    const brassMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      color: 0xd9ac5e, roughness: 0.26, metalness: 0.84, envMapIntensity: 1.25
    }));
    const roofMat = useExteriorShadow(THREE, new THREE.MeshStandardMaterial({
      map: roofTex, color: 0xfdf9f0, roughness: 0.72, metalness: 0.02, side: THREE.DoubleSide,
      emissive: 0x3b2c1a, emissiveIntensity: 0.012
    }));

    // Crisp architectural Paper City ground site plan with traditional compass rose
    const siteCanvas = document.createElement("canvas");
    siteCanvas.width = 1024; siteCanvas.height = 384;
    const sctx = siteCanvas.getContext("2d", { willReadFrequently: true });
    sctx.clearRect(0, 0, 1024, 384);
    // Faint architectural blueprint grid + dashed fold line
    sctx.strokeStyle = "rgba(116, 86, 54, 0.22)";
    sctx.lineWidth = 1.2;
    for (let x = 32; x < 1024; x += 48) { sctx.beginPath(); sctx.moveTo(x, 42); sctx.lineTo(x, 316); sctx.stroke(); }
    for (let y = 42; y <= 316; y += 48) { sctx.beginPath(); sctx.moveTo(32, y); sctx.lineTo(992, y); sctx.stroke(); }
    sctx.strokeStyle = "rgba(154, 110, 48, 0.56)";
    sctx.lineWidth = 2;
    sctx.setLineDash([12, 8]);
    sctx.beginPath(); sctx.moveTo(32, 316); sctx.lineTo(992, 316); sctx.stroke();
    sctx.setLineDash([]);
    // Mini architectural compass rose in top-right blueprint corner
    const rcx = 948, rcy = 72;
    sctx.strokeStyle = "rgba(154, 110, 48, 0.55)";
    sctx.lineWidth = 1.4;
    sctx.beginPath(); sctx.arc(rcx, rcy, 22, 0, Math.PI * 2); sctx.stroke();
    sctx.beginPath(); sctx.moveTo(rcx, rcy - 28); sctx.lineTo(rcx, rcy + 28); sctx.moveTo(rcx - 28, rcy); sctx.lineTo(rcx + 28, rcy); sctx.stroke();
    sctx.fillStyle = "rgba(116, 80, 42, 0.78)";
    sctx.font = "600 17px ui-monospace, Consolas, monospace";
    sctx.textAlign = "left";
    sctx.fillText("营造纸城 · PAPER CITY HERITAGE SKYLINE", 36, 24);
    // Tapered calligraphic gold-and-ink river (游龙鎏金河道) linking the four observatory stations smoothly
    const riverPts = [];
    for (let s = 0; s <= 48; s++) {
      const t = s / 48;
      const rx = 24 + t * 968;
      const ry = 166 + Math.sin(t * Math.PI * 2.5 - 0.5) * 76 + Math.cos(t * Math.PI * 5.0) * 14;
      const hw = 6 + 15 * Math.pow(Math.sin(t * Math.PI), 0.6) * (0.72 + 0.28 * Math.sin(t * Math.PI * 4));
      riverPts.push([rx, ry, hw]);
    }
    const fillRiver = (scaleW, fill) => {
      sctx.beginPath();
      riverPts.forEach(([x, y, hw], i) => i === 0 ? sctx.moveTo(x, y - hw * scaleW) : sctx.lineTo(x, y - hw * scaleW));
      for (let i = riverPts.length - 1; i >= 0; i--) sctx.lineTo(riverPts[i][0], riverPts[i][1] + riverPts[i][2] * scaleW);
      sctx.closePath();
      sctx.fillStyle = fill;
      sctx.fill();
    };
    fillRiver(1.12, "#c69648");
    fillRiver(0.84, "#243b39");
    fillRiver(0.32, "#5a867b");
    // Fine parallel gilded calligraphic tributary line tracing the outer flow
    sctx.beginPath();
    riverPts.forEach(([x, y, hw], i) => i === 0 ? sctx.moveTo(x, y - hw * 1.48 - 4) : sctx.lineTo(x, y - hw * 1.48 - 4));
    sctx.strokeStyle = "rgba(204, 158, 76, 0.62)";
    sctx.lineWidth = 2.2;
    sctx.stroke();
    const siteTex = configureTex(THREE, new THREE.CanvasTexture(siteCanvas), 4, true);
    sctx.save();
    sctx.translate(880,162);
    for(let k=0;k<96;k++){
      sctx.rotate(Math.PI/48);
      sctx.fillStyle="#836034";
      sctx.fillRect(0,-129,k%6?1:2,k%6?7:19);
    }
    sctx.restore();
    const sitePlan = new THREE.Mesh(
      new THREE.PlaneGeometry(2.14, 0.78),
      new THREE.MeshBasicMaterial({ map: siteTex, transparent: true, depthWrite: false })
    );
    sitePlan.rotation.x = -Math.PI / 2;
    sitePlan.position.set(0, 0.012, -0.06);
    pivot.add(sitePlan);

    // Helper: Build a crisp 4-sided open-truss heritage building + tiered flying eaves / pagoda finial + Ghost Wireframe
    // Hip roofs are four curved sheets. The pitch falls from the ridge,
    // then turns up at each corner. A separate UV strip picks up the gold hem.
    function curvedEaves(width,depth,peak,ridge) {
      const pos=[],uv=[],idx=[];
      for(let side=0;side<4;side++){
        const angle=side*Math.PI/2, c=Math.cos(angle),s=Math.sin(angle);
        for(let v=0;v<=7;v++) for(let u=0;u<=18;u++){
          const f=v/7, edge=u/9-1;
          const x=edge, z=1;
          const X=x*c-z*s, Z=x*s+z*c;
          const y=peak*((1-f)**2 + .34*(edge**4)*f*f);
          const k=pos.length/3;
          pos.push(X*(width*.5*f+(1-f)*ridge),y,Z*depth*.5*f);
          uv.push(u/18,1-f);
          if (u && v) idx.push(k-20,k-1,k,k-20,k,k-19);
        }
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    }

    function buildOpenTrussTower(w, d, h, mat, depthMat, withPitchedRoof = false, withFinial = false) {
      const grp = new THREE.Group();
      const solid = new THREE.Group();
      const panels = [
        [w, h, 0, h * 0.5, d * 0.5, 0],
        [w, h, 0, h * 0.5, -d * 0.5, Math.PI],
        [d, h, w * 0.5, h * 0.5, 0, Math.PI / 2],
        [d, h, -w * 0.5, h * 0.5, 0, -Math.PI / 2]
      ];
      const meshes = [];
      solid.add(brackets(THREE,w,d,h,withFinial));
      if(withFinial){
        const body=new THREE.CylinderGeometry(w*.5/Math.cos(Math.PI/8),w*.5/Math.cos(Math.PI/8),h,8,1,true,Math.PI/8);
        const u=body.attributes.uv;
        for(let i=0;i<u.count;i++) u.setX(i,u.getX(i)*8);
        // Eight panels repeat the same continuous die, with no corner seam.
        plate.wrapS=THREE.RepeatWrapping;
        plate.needsUpdate=true;
        mat.map.wrapS=THREE.RepeatWrapping;
        const tower=new THREE.Mesh(body,mat);
        tower.position.y=h/2;
        tower.customDepthMaterial=depthMat;
        solid.add(engrave(THREE,tower,plate));
        meshes.push(tower);
      }else for (const [pw, ph, px, py, pz, ry] of panels) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
        m.position.set(px, py, pz);
        m.rotation.y = ry;
        m.castShadow = m.receiveShadow = true;
        m.customDepthMaterial = depthMat;
        solid.add(m);
        meshes.push(m);
      }
      if (withPitchedRoof) {
        const roof = new THREE.Mesh(curvedEaves(w*1.52,d*1.52,.106,w*.28),roofMat);
        roof.position.y = h;
        roof.castShadow = roof.receiveShadow = true;
        solid.add(roof);
        meshes.push(roof);
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(w*.7,.014,.014),brassMat);
        ridge.position.y=h+.107;
        solid.add(ridge);
        meshes.push(ridge);
      }
      if (withFinial) {
        const fretwork=useExteriorShadow(THREE,roofMat.clone());
        let fretDepth;
        for (const [frac, flare] of [[.18,2.02],[.38,1.87],[.58,1.74],[.78,1.61],[.98,1.52]]) {
          const eave = new THREE.Mesh(curvedEaves(w*flare,d*flare,.067,0),fretwork);
          if (!fretDepth) {
            engrave(THREE,eave,plate);
            fretDepth=eave.customDepthMaterial;
          } else eave.customDepthMaterial=fretDepth;
          eave.position.y=h*frac;
          eave.castShadow=eave.receiveShadow=true;
          solid.add(eave);
          meshes.push(eave);
        }
        // Gilded multi-ring Xianglun spire needle
        const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.010, 0.19, 12), brassMat);
        needle.position.y = h + 0.16;
        needle.castShadow = true;
        solid.add(needle);
        meshes.push(needle);
        for (const [ry, rr] of [[0.11, 0.026], [0.145, 0.020], [0.18, 0.014]]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.004, 8, 18), brassMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = h + ry;
          ring.castShadow = true;
          solid.add(ring);
          meshes.push(ring);
        }
      }
      grp.add(solid);

      // Synchronized Ghost Wireframe silhouette for Stage-2 blueprint emergence!
      const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d));
      boxEdges.translate(0, h * 0.5, 0);
      const wireMat = new THREE.LineBasicMaterial({
        color: 0xfbf4e4, transparent: true, opacity: 0, depthWrite: false, toneMapped: false
      });
      const wire = new THREE.LineSegments(boxEdges, wireMat);
      wire.visible = false;
      grp.add(wire);

      return { grp, solid, wire, wireMat, meshes };
    }

    const makeGroundCaption = (date, label) => {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 96;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.clearRect(0, 0, 256, 96);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#18100a";
      ctx.font = "700 28px " + BOOK_SERIF;
      ctx.fillText(label, 128, 34, 248);
      ctx.fillStyle = "#c84424";
      ctx.font = "700 22px ui-monospace, Consolas, monospace";
      ctx.fillText(date, 128, 70);
      return configureTex(THREE, new THREE.CanvasTexture(c), 4, true);
    };

    const specs = [
      { date: "2026.09", label: "Python 启程", x: -.92, z: -.06, w: .208, d: .19, h: .21, spire: false },
      { date: "2026.11", label: "边缘产品线", x: -.52, z: -.19, w: .216, d: .19, h: .29, spire: false },
      { date: "2026.12", label: "隔离架构原型", x: -.10, z: -.012, w: .214, d: .2, h: .25, spire: false },
      { date: "V4.0", label: "造物典藏书", x: .33, z: -.16, w: .22, d: .19, h: .37, spire: false },
      {x:.82, z:.01, w:.18, d:.18, h:.87, spire:true}
    ];

    const steps = [];
    const hitTargets = [];
    specs.forEach((sp, idx) => {
      if (milestones[idx]) Object.assign(sp, milestones[idx]);
      const holder = new THREE.Group();
      holder.position.set(sp.x, 0, sp.z);
      // Bake the tiny contact into the already transparent site print.
      sctx.save();
      sctx.translate((.5+sp.x/2.14)*1024, (.5+(sp.z+.06)/.78)*384);
      sctx.scale(sp.w*370, sp.d*366);
      const shadow = sctx.createRadialGradient(0,0,.29,0,0,1.);
      shadow.addColorStop(0,"rgba(34,13,4,.69)");
      shadow.addColorStop(.62,"rgba(41,21,7,.30)");
      shadow.addColorStop(1,"rgba(41,21,7,0)");
      sctx.fillStyle=shadow;
      sctx.fillRect(-1,-1,2,2);
      sctx.restore();
      const windowGlow={value:0};
      const screens=sp.spire?spireMat:useExteriorShadow(THREE,pavMat.clone());
      if(!sp.spire){
        const prior=screens.onBeforeCompile;
        screens.customProgramCacheKey=()=>"lantern-paper";
        screens.onBeforeCompile=shader=>{
          prior.call(screens,shader);
          shader.uniforms.windowGlow=windowGlow;
          shader.fragmentShader="uniform float windowGlow;\n"+shader.fragmentShader.replace("#include <output_fragment>",`
            float pane = (1.-smoothstep(.76,.995,diffuseColor.a));
            outgoingLight*=1.-.78*pane*(1.-windowGlow);
            outgoingLight+=vec3(1.65,.46,.046)*windowGlow*pane;
            #include <output_fragment>`);
        };
      }
      const bld = buildOpenTrussTower(
        sp.w, sp.d, sp.h,
        screens,
        sp.spire ? spireDepth : pavDepth,
        !sp.spire,
        sp.spire
      );
      holder.add(bld.grp);
      if(sp.spire){
        pivot.add(holder);
        steps.push({holder,bld,liftY:0,idx});
        return;
      }

      const cap = new THREE.Mesh(
        new THREE.PlaneGeometry(0.36, 0.135),
        new THREE.MeshBasicMaterial({ map: makeGroundCaption(sp.date, sp.label), transparent: true, depthWrite: false })
      );
      cap.rotation.x = -Math.PI / 2;
      cap.position.set(0, .016, .21-sp.z);
      holder.add(cap);

      pivot.add(holder);
      steps.push({ date: sp.date, label: sp.label, holder, bld, windowGlow, liftY: 0, idx });
      hitTargets.push(...bld.meshes, cap);
    });

    // A moving constellation marks the selected pavilion. Its head follows the
    // sundial while the small stars approach from behind the roofline.
    const trailGeometry = new THREE.BufferGeometry();
    const trailCount = 84;
    const seeds = Array.from({length:trailCount}, (_,i)=>[i/trailCount, (i*37%83)/83, i%3]).flat();
    // Keep the lit windows in the same draw as the sundial's constellation.
    specs.forEach((sp,i)=>{
      const rows=sp.spire ? 5 : 1;
      if(sp.spire)seeds.push(sp.x,sp.h+.256,sp.z);
      for(let row=0;row<rows;row++) for (const side of [-1,1]) {
        seeds.push(sp.x+side*sp.w*.21,sp.h*(row+.41)/rows,sp.z+sp.d*.5+.008);
      }
    });
    trailGeometry.setAttribute("position",new THREE.Float32BufferAttribute(seeds,3));
    const lights=new Float32Array(seeds.length/3);
    let slot=trailCount;
    specs.forEach((sp,i)=>{
      const count=sp.spire ? 11 : 2;
      lights.fill(i+1,slot,slot+count);
      slot+=count;
    });
    trailGeometry.setAttribute("lantern",new THREE.BufferAttribute(lights,1));
    const illumination=new THREE.Vector4();
    const beacon = new THREE.Vector3();
    const orbit = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false,
      uniforms:{ clock:{value:0}, strength:{value:0}, finial:{value:0}, illumination:{value:illumination}, beacon:{value:beacon} },
      vertexShader:`
        attribute float lantern;
        uniform vec4 illumination;
        uniform vec3 beacon;
        uniform float clock, strength, finial;
        varying float intensity, rare;
        void main() {
          if(lantern>.5) {
            float glow=lantern<1.5 ? illumination.x : lantern<2.5 ? illumination.y : lantern<3.5 ? illumination.z : lantern<4.5 ? illumination.w : finial;
            rare=-1.;
            intensity=strength*(.13+.86*glow)*(.96+.04*sin(clock*5.+position.y*17.));
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,glow*.008,0.),1.);
            gl_PointSize=(9.+glow*12.)*strength;
            return;
          }
          float t = position.x, k = position.y;
          float a = t*6.2831853 + clock*1.32;
          float width = .19+.045*sin(a*3.+clock);
          vec3 pos = beacon + vec3(width*cos(a),.058*sin(2.*a+clock)+.024*position.z,width*sin(a));
          float head = pow(.5+.5*cos(t*12.56637-clock),4.);
          rare = step(.88,k);
          intensity = strength*(.23+.7*head+.2*k);
          gl_Position = projectionMatrix*modelViewMatrix*vec4(pos,1.);
          gl_PointSize = (2.+head*4.+rare*12.)*strength;
        }`,
      fragmentShader:`
        varying float intensity, rare;
        void main(){
          vec2 p = abs(gl_PointCoord*2.-1.);
          if(rare<0.){
            float lamp=1.-smoothstep(.15,.29,length(p*vec2(1.25,.81)));
            gl_FragColor=vec4(mix(vec3(1.,.34,.025),vec3(1.,.94,.51),lamp),
              intensity*(lamp+.38*smoothstep(.63,1.,intensity)*pow(max(0.,1.-length(p)),2.)));
            return;
          }
          float rays = max(0.,1.-min(p.x,p.y)*10.) * max(0.,1.-length(p));
          float core = 1.-smoothstep(.06,1.-rare*.67,length(p));
          gl_FragColor = vec4(mix(vec3(.93,.34,.04),vec3(1.,.95,.67),core),intensity*(core+rays*rare));
          #include <encodings_fragment>
        }`
    });
    const constellation = new THREE.Points(trailGeometry,orbit);
    constellation.frustumCulled = false;
    constellation.renderOrder = 5;
    pivot.add(constellation);
    const destination = new THREE.Vector3();
    let activeStep = 0;
    let foldLevel = 0;
    let wireLevel = 0;
    let sundialProgress = 0;

    function setFold(ratio, wireRatio = 0) {
      foldLevel = THREE.MathUtils.clamp(ratio, 0, 1);
      wireLevel = THREE.MathUtils.clamp(wireRatio, 0, 1);
      pivot.visible = foldLevel > 0.002 || wireLevel > 0.002;
      if (!pivot.visible) return;
      const isFullRest = foldLevel >= 0.995 && wireLevel <= 0.005;
      // Dramatic left-to-right musical wave across the 4 observatory stations, culminating in the grand 5-tier tower!
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        const delay = i < 4 ? i * 0.135 : 0.56;
        const span = i < 4 ? 0.36 : 0.42;
        const u = THREE.MathUtils.clamp((foldLevel - delay) / span, 0, 1);
        const rise = u * u * u * (10 + u * (-15 + 6 * u));
        const tail = THREE.MathUtils.clamp((u - 0.62) / 0.38, 0, 1);
        const bounce = isFullRest ? 0 : Math.sin(Math.PI * 2.0 * tail) * (1 - tail) * (1 - tail) * 0.064;
        const wireDelay = i * 0.09;
        const wireU = THREE.MathUtils.clamp((wireLevel - wireDelay) / (1 - wireDelay * 0.72), 0, 1);
        const wireLift = wireU * wireU * (3 - 2 * wireU);
        const lift = Math.max(rise, wireLift);
        s.bld.grp.rotation.x = FOLDED_ANGLE * (1 - lift) + bounce;
        s.bld.solid.visible = rise > 0.03;
        s.bld.solid.scale.set(1, Math.max(0.01, THREE.MathUtils.smoothstep(u, 0.02, 0.88)), 1);
        const wireOp = Math.max(0, (wireLift * 0.88 + (isFullRest ? 0 : Math.sin(Math.PI * u) * 0.25)) * (1 - THREE.MathUtils.smoothstep(rise, 0.32, 0.90)));
        s.bld.wire.visible = wireOp > 0.012;
        s.bld.wireMat.opacity = Math.min(0.88, wireOp);
      }
    }

    function setSundial(v) {
      sundialProgress = THREE.MathUtils.clamp(v, 0, 1);
      activeStep = Math.min(3, Math.floor(sundialProgress * 3.999));
      return sundialProgress;
    }

    function cycleStep() {
      activeStep = (activeStep + 1) % 4;
      sundialProgress = activeStep / 3;
      return getState();
    }

    function getState() {
      const s = steps[Math.min(steps.length - 1, activeStep)];
      return {
        activeIndex: activeStep,
        milestoneDate: s.date,
        date: s.date,
        label: s.label,
        sundial: Number(sundialProgress.toFixed(3)),
        fold: Number(foldLevel.toFixed(3))
      };
    }

    function update(dt) {
      if (!pivot.visible) return false;
      let dirty = false;
      const blend = 1 - Math.exp(-Math.min(dt, 0.05) * 10);
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        const target = i<=activeStep || (i===4 && sundialProgress>.93) ? .008 : 0;
        const prev = s.liftY;
        s.liftY += (target - s.liftY) * blend;
        if (Math.abs(s.liftY - prev) > 0.0005) dirty = true;
        s.holder.position.y = s.liftY;
        if(i<4){s.windowGlow.value=s.liftY/.008;illumination.setComponent(i,s.windowGlow.value);}
      }
      const chosen = specs[sundialProgress>.93 ? 4:activeStep];
      destination.set(chosen.x, chosen.h + steps[activeStep].liftY + (chosen.spire ? .25 : .14), chosen.z);
      const power = THREE.MathUtils.smoothstep(foldLevel,.84,1);
      if (orbit.uniforms.strength.value < .01) beacon.copy(destination);
      beacon.lerp(destination,blend);
      orbit.uniforms.clock.value += dt;
      orbit.uniforms.finial.value=steps[4].liftY/.008;
      orbit.uniforms.strength.value = power;
      constellation.visible = power > .01;
      return dirty;
    }

    return { group: pivot, hitTargets, beacon, illumination, setFold, setSundial, cycleStep, getState, update };
  }
