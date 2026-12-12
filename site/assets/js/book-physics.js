  export const WINDOW_WIDTH = 1.55;
  export const WINDOW_CENTER = 1.12;
  export const WINDOW_PREVIEW_DEPTH = -.176;
  export const FRAME_WIDTH = 2.53;
  export const FRAME_HEIGHT = 2.26;
  export const WINDOW_TILT = -0.49;
  export const ARCHIVE_REGISTER_DEPTH = .038;
  export const FOLDED_ANGLE = -Math.PI / 2;
  export const WINDOW_BASE_Z = 0.90;
  export const PAGE_WIDTH = 2.95;
  export const PAGE_HEIGHT = 3.82;
  export const REPLAY_ASPECT = 16 / 9;
  export const PORTFOLIO_PAPER_LAYERS = 23;

  export function createBeveledBoardGeo(THREE, width, depth, thickness, cornerR, bevel) {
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

  export function createRoundedRectGeo(THREE, width, depth, thickness, cornerR, bevel) {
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

  export function pageCrown(u) {
    return .002 + Math.sin(Math.pow(u, .78) * Math.PI) * .044;
  }

  /* Fine rounded cut edges of the bound signatures, following the saddle of the top sheet. */
  export function createPageBlockGeo(THREE, width, height, thickness, side, portfolio) {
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
    const profile = [[0, .009]];
    const leaves = portfolio ? PORTFOLIO_PAPER_LAYERS : 19;
    for (let i=0;i<leaves;i++) {
      const runout = portfolio ? .12*Math.sin(i*2.17) : 0;
      const unevenCut = portfolio ? .0024 + .0013*Math.sin(i*1.9) + .0010*Math.sin(i*.73) : .0019+.0009*Math.sin(i*2.4);
      profile.push([(i+.22+runout)/leaves,unevenCut],[(i+.76+runout)/leaves,unevenCut]);
      profile.push([(i+.96)/leaves,portfolio ? unevenCut+.0026 : .0065]);
    }
    profile.push([1, .0012]);

    const positions = [], uv = [], triangles = [];
    const stride = perimeter.length;
    for (const [level, inset] of profile) {
      for (let i = 0; i < stride; i++) {
        const [x,z] = perimeter[i];
        const u = side === "right" ? (x + hw) / width : (hw - x) / width;
        const crown = pageCrown(u);
        const fiber = portfolio ? .00095*Math.sin(level*111+x*9.3+z*5.9) +
          .0007*Math.sin(level*69-x*3.1+z*2.7) * Math.sin(Math.PI*level) : 0;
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
  export function createArchedPageGeo(THREE, pageW, pageH, side) {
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

  export function createFlatRibbonGeo(THREE, curve, segs, halfW, swallowtail, opts = {}) {
      const cols = 6;
      const miter = Boolean(opts.miter);
      const twistAmp = opts.twist || 0;
      const notchDepth = opts.notchDepth || 0.088;
      const positions = [], uvs = [], indices = [];
      const pt = new THREE.Vector3(), tan = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), bi = new THREE.Vector3();
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        curve.getPoint(t, pt);
        curve.getTangent(t, tan).normalize();
        right.crossVectors(up, tan);
        if (right.lengthSq() < 1e-5) right.set(1, 0, 0);
        else right.normalize();
        bi.crossVectors(tan, right).normalize();
        // Subtle silk roll along the hanging desk drape so raking lamplight catches an authentic satin sheen ribbon wave
        if (twistAmp) {
          const roll = Math.sin(Math.max(0, t - 0.55) * Math.PI * 2.1) * twistAmp;
          const cr = Math.cos(roll), sr = Math.sin(roll);
          const rx = right.x * cr + bi.x * sr, ry = right.y * cr + bi.y * sr, rz = right.z * cr + bi.z * sr;
          const bx = bi.x * cr - right.x * sr, by = bi.y * cr - right.y * sr, bz = bi.z * cr - right.z * sr;
          right.set(rx, ry, rz);
          bi.set(bx, by, bz);
        }
        const wave = Math.sin(t * Math.PI * 2.6) * 0.0038 * t * t;
        for (let c = 0; c <= cols; c++) {
          const s = (c / cols) * 2 - 1; // -1..1 across ribbon width
          // Soft woven-silk transverse camber (subtle raised crown in center, curled selvedge edges)
          const crease = (1 - s * s) * 0.0034;
          // Crisp V-notch swallowtail cut (燕尾剪口) OR tailored oblique miter cut at tail tip
          let tipCut = 0;
          if (swallowtail && t > 0.85) {
            const k = (t - 0.85) / 0.15;
            tipCut = -(1 - Math.abs(s)) * k * notchDepth;
          } else if (miter && t > 0.86) {
            const k = (t - 0.86) / 0.14;
            tipCut = -((s + 1) * 0.5) * k * (notchDepth * 0.65);
          }
          positions.push(
            pt.x + right.x * s * halfW + bi.x * (crease + wave) + tan.x * tipCut,
            pt.y + right.y * s * halfW + bi.y * (crease + wave) + tan.y * tipCut,
            pt.z + right.z * s * halfW + bi.z * (crease + wave) + tan.z * tipCut
          );
          uvs.push(c / cols, 1 - t);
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
      const tipPoint = curve.getPoint(1).clone();
      const tipTangent = curve.getTangent(1).normalize().clone();
      g.userData.tipPoint = tipPoint;
      g.userData.tipTangent = tipTangent;
      return g;
    }

  export function weightedCoverCurve(u) {
      var x = Math.max(0, Math.min(1, u));
      if (x < 0.46) {
        var a = x / 0.46;
        return 0.52 * Math.pow(a, 2.04);
      }
      var b = (x - 0.46) / 0.54;
      return 0.52 + 0.48 * (1 - Math.pow(1 - b, 2.6));
    }

export function createAdaptiveResolution(opts = {}) {
  const minRatio = typeof opts.minRatio === "number" ? opts.minRatio : 0.85;
  const floorRatio = typeof opts.floorRatio === "number" ? opts.floorRatio : 0.72;
  const slowMs = typeof opts.slowMs === "number" ? opts.slowMs : 36;
  const severeMs = typeof opts.severeMs === "number" ? opts.severeMs : 60;
  const minResizeGap = typeof opts.minResizeGap === "number" ? opts.minResizeGap : 1200;
  const downStep = typeof opts.downStep === "number" ? opts.downStep : 0.2;
  const gaps = new Float32Array(6);
  let index = 0;
  let lastFrame = null;
  let lastResize = -Infinity;
  let smoothSince = -Infinity;
  let emaGap = 16.7;
  let slowStreak = 0;
  let severeStreak = 0;
  let fastStreak = 0;
  let struggling = false;
  let ratio = 0;
  let native = 0;

  function reset() {
    gaps.fill(0);
    index = 0;
    lastFrame = null;
    lastResize = -Infinity;
    smoothSince = -Infinity;
    emaGap = 16.7;
    slowStreak = 0;
    severeStreak = 0;
    fastStreak = 0;
    struggling = false;
    ratio = native;
  }

  return {
    reset,
    getEmaGap() { return emaGap; },
    isStruggling() {
      return struggling;
    },
    sample(now, moving, nativeRatio) {
      if (native !== nativeRatio) {
        native = nativeRatio;
        ratio = native;
        reset();
      }
      const rawGap = lastFrame === null ? 0 : now - lastFrame;
      lastFrame = now;
      if (rawGap <= 0 || rawGap > 6000) return ratio;
      const gap = Math.min(rawGap, 110);
      emaGap = emaGap * 0.84 + gap * 0.16;
      gaps[index] = gap;
      index = (index + 1) % gaps.length;

      if (gap > slowMs) {
        slowStreak++;
        fastStreak = 0;
        if (gap > severeMs) severeStreak++;
        else severeStreak = Math.max(0, severeStreak - 1);
        if (slowStreak >= 6 && emaGap > slowMs + 4) struggling = true;
      } else if (gap < Math.min(24, slowMs * 0.75)) {
        fastStreak++;
        slowStreak = 0;
        severeStreak = 0;
        if (fastStreak >= 5 && emaGap < Math.min(26, slowMs * 0.82)) struggling = false;
      } else {
        slowStreak = 0;
        severeStreak = 0;
      }

      const targetFloor = severeStreak >= 6 || emaGap > severeMs - 4 ? floorRatio : minRatio;
      const floor = Math.min(native, targetFloor);
      // Only resize WebGL swapchain on genuinely sustained low FPS to avoid D3D11 SwapChain reallocation hitches.
      if ((severeStreak >= 6 || (slowStreak >= 8 && emaGap > slowMs + 4)) && now - lastResize >= minResizeGap && ratio > floor + 0.01) {
        const step = severeStreak >= 6 || emaGap > severeMs + 2 ? Math.max(downStep, 0.22) : downStep;
        ratio = Math.max(floor, Math.round((ratio - step) * 100) / 100);
        lastResize = now;
        smoothSince = -Infinity;
        slowStreak = 0;
        severeStreak = 0;
        gaps.fill(0);
      } else if (emaGap < 18 && gap < 22 && !moving) {
        if (smoothSince < 0) smoothSince = now;
        if (ratio < native && now - smoothSince >= 4000 && now - lastResize >= 6000) {
          ratio = Math.min(native, Math.round((ratio + 0.25) * 100) / 100);
          lastResize = now;
          smoothSince = now;
        }
      } else {
        smoothSince = -Infinity;
      }
      return ratio;
    },
  };
}

export function keepRibbonAboveBoard(geometry, board) {
  const position = geometry.attributes.position;
  const triangles = geometry.index.array;
  const floor = board.max.y + .002;
  let changed = false;
  for (let i = 0; i < triangles.length; i += 3) {
    const a = triangles[i], b = triangles[i + 1], c = triangles[i + 2];
    const ax = position.getX(a), bx = position.getX(b), cx = position.getX(c);
    const az = position.getZ(a), bz = position.getZ(b), cz = position.getZ(c);
    if (Math.max(ax, bx, cx) < board.min.x || Math.min(ax, bx, cx) > board.max.x ||
        Math.max(az, bz, cz) < board.min.z || Math.min(az, bz, cz) > board.max.z) continue;
    // Keep the whole face above the board, including spans across its front edge.
    for (let j = i; j < i + 3; j++) {
      const vertex = triangles[j];
      if (position.getY(vertex) >= floor) continue;
      position.setY(vertex, floor);
      changed = true;
    }
  }
  if (changed) {
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    if (geometry.boundingSphere) geometry.computeBoundingSphere();
  }
}

export function createRibbonFlex(geometry, onTipOffset = null) {
  const position = geometry.attributes.position;
  const uvs = geometry.attributes.uv;
  const base = new Float32Array(position.array);
  const N = 12;
  const offsetsY = new Float32Array(N);
  const prevY = new Float32Array(N);
  const nextY = new Float32Array(N);
  const paintedY = new Float32Array(N);
  const offsetsX = new Float32Array(N);
  const prevX = new Float32Array(N);
  const nextX = new Float32Array(N);
  const paintedX = new Float32Array(N);
  const weightsY = new Float32Array(N);
  const weightsX = new Float32Array(N);
  const vertexNodes = new Uint8Array(position.count);
  const vertexWeights = new Float32Array(position.count);
  let carry = 0;
  let lastWash = 0;
  let still = true;
  let revision = 0;
  let hoverPhase = 0;
  let hoverBlend = 0;
  let hovering = false;
  const step = 1 / 120;
  const last = N - 1;
  for (let i = 0; i < N; i++) {
    const u = i / last;
    // Vertical wave peaks along mid-gutter and flows softly into tail; lateral S-wave grows gracefully toward free hanging tail!
    weightsY[i] = Math.sin(u * Math.PI * .86);
    weightsX[i] = Math.pow(u, 1.55) * (0.45 + 0.55 * Math.sin(u * Math.PI * 1.15));
  }
  for (let i = 0; i < position.count; i++) {
    const row = uvs.getY(i) * last;
    vertexNodes[i] = Math.min(last - 1, Math.floor(row));
    vertexWeights[i] = row - vertexNodes[i];
  }

  function flick(strength = 1.0, lateralDir = 1) {
    still = false;
    const s = Math.max(0.2, Math.min(2.2, strength));
    for (let i = 1; i <= last; i++) {
      const u = i / last;
      prevY[i] -= s * (0.011 * weightsY[i] + 0.008 * Math.sin(u * Math.PI * 2.0));
      prevX[i] -= s * lateralDir * 0.016 * weightsX[i];
    }
  }

  function setHover(active) {
    const next = Boolean(active);
    if (next && !hovering) flick(0.36, 1);
    hovering = next;
    if (hovering) still = false;
  }

  function update(dt, wash, lateralWind = 0) {
    if (still && wash === 0 && !hovering && hoverBlend < 0.001) return 0;
    still = false;
    hoverBlend += ((hovering ? 1 : 0) - hoverBlend) * (1 - Math.exp(-Math.min(dt, 0.05) * 8));
    hoverPhase += Math.min(dt, 0.05) * 4.2;
    const impulse = Math.max(0, wash - lastWash);
    lastWash = wash;
    carry = Math.min(carry + dt, step * 4);
    for (let i = 1; i <= last; i++) {
      prevY[i] -= impulse * weightsY[i] * .018;
      prevX[i] -= (impulse * (lateralWind || 0.7) * weightsX[i] * .015);
    }
    while (carry >= step) {
      carry -= step;
      for (let i = 1; i <= last; i++) {
        const y = offsetsY[i];
        const followY = i < last ? offsetsY[i + 1] : y;
        const velY = (y - prevY[i]) * .925;
        const hoverY = hoverBlend > 0.002 ? Math.sin(hoverPhase - i * 0.55) * 0.00018 * hoverBlend * weightsY[i] : 0;
        const dispY = y + velY + (offsetsY[i - 1] + followY - 2 * y) * .17 - y * .048 + hoverY;
        nextY[i] = Math.max(0, Math.min(.042, dispY));

        const x = offsetsX[i];
        const followX = i < last ? offsetsX[i + 1] : x;
        const velX = (x - prevX[i]) * .935;
        const hoverX = hoverBlend > 0.002 ? Math.cos(hoverPhase * 0.85 - i * 0.48) * 0.00024 * hoverBlend * weightsX[i] : 0;
        const dispX = x + velX + (offsetsX[i - 1] + followX - 2 * x) * .16 - x * .042 + hoverX;
        nextX[i] = Math.max(-.055, Math.min(.055, dispX));
      }
      prevY.set(offsetsY);
      offsetsY.set(nextY);
      prevX.set(offsetsX);
      offsetsX.set(nextX);
    }
    let amplitude = 0;
    let velocity = 0;
    for (let i = 1; i <= last; i++) {
      amplitude = Math.max(amplitude, offsetsY[i], Math.abs(offsetsX[i]));
      velocity = Math.max(velocity, Math.abs(offsetsY[i] - prevY[i]), Math.abs(offsetsX[i] - prevX[i]));
    }
    still = wash === 0 && !hovering && hoverBlend < 0.002 && amplitude < .00018 && velocity < .00018;
    if (still) {
      offsetsY.fill(0); prevY.fill(0);
      offsetsX.fill(0); prevX.fill(0);
      carry = 0;
      amplitude = 0;
    }
    let changed = false;
    for (let i = 1; i <= last; i++) {
      if (offsetsY[i] !== paintedY[i] || offsetsX[i] !== paintedX[i]) { changed = true; break; }
    }
    if (!changed) return amplitude;
    paintedY.set(offsetsY);
    paintedX.set(offsetsX);
    for (let i = 0; i < position.count; i++) {
      const j = vertexNodes[i];
      const w = vertexWeights[i];
      const dy = offsetsY[j] + (offsetsY[j + 1] - offsetsY[j]) * w;
      const dx = offsetsX[j] + (offsetsX[j + 1] - offsetsX[j]) * w;
      position.setXYZ(i, base[i * 3] + dx, base[i * 3 + 1] + dy, base[i * 3 + 2]);
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    if (onTipOffset) onTipOffset(offsetsX[last], offsetsY[last]);
    revision++;
    return amplitude;
  }

  return { update, flick, setHover, get revision() { return revision; } };
}
