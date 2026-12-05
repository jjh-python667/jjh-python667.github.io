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

  export function createFlatRibbonGeo(THREE, curve, segs, halfW, swallowtail) {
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

  export function weightedCoverCurve(u) {
      var x = Math.max(0, Math.min(1, u));
      if (x < 0.46) {
        var a = x / 0.46;
        return 0.52 * Math.pow(a, 2.04);
      }
      var b = (x - 0.46) / 0.54;
      return 0.52 + 0.48 * (1 - Math.pow(1 - b, 2.6));
    }

export function createAdaptiveResolution() {
  const gaps = new Float32Array(5);
  let index = 0;
  let lastFrame = null;
  let lastMotion = -Infinity;
  let lastResize = -Infinity;
  let ratio = 0;
  let native = 0;

  function reset() {
    gaps.fill(0);
    index = 0;
    lastFrame = null;
    lastMotion = -Infinity;
    lastResize = -Infinity;
    ratio = native;
  }

  return {
    reset,
    sample(now, moving, nativeRatio) {
      if (native !== nativeRatio) {
        native = nativeRatio;
        ratio = native;
        reset();
      }
      const gap = lastFrame === null ? 0 : now - lastFrame;
      lastFrame = now;
      gaps[index] = gap;
      index = (index + 1) % gaps.length;
      if (moving) {
        lastMotion = now;
        let slow = 0;
        while (slow < gaps.length && gaps[(index + gaps.length - 1 - slow) % gaps.length] > 20) slow++;
        if (slow >= 3 && now - lastResize >= 100 && ratio > 1.65) {
          ratio = Math.max(1.65, Math.round((ratio - .18) * 100) / 100);
          lastResize = now;
          gaps.fill(0);
        }
      } else {
        gaps.fill(0);
        if (now - lastMotion >= 180 && ratio < native) {
          ratio = native;
          lastResize = now;
        }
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

export function createRibbonFlex(geometry) {
  const position = geometry.attributes.position;
  const uvs = geometry.attributes.uv;
  const base = new Float32Array(position.array);
  const offsets = new Float32Array(8);
  const previous = new Float32Array(8);
  const next = new Float32Array(8);
  const painted = new Float32Array(8);
  const weights = new Float32Array(8);
  const vertexNodes = new Uint8Array(position.count);
  const vertexWeights = new Float32Array(position.count);
  let carry = 0;
  let lastWash = 0;
  let still = true;
  let revision = 0;
  const step = 1 / 120;
  const last = offsets.length - 1;
  for (let i = 0; i < offsets.length; i++) weights[i] = Math.sin(i / last * Math.PI * .76);
  for (let i = 0; i < position.count; i++) {
    const row = uvs.getY(i) * last;
    vertexNodes[i] = Math.min(last - 1, Math.floor(row));
    vertexWeights[i] = row - vertexNodes[i];
  }

  function update(dt, wash) {
    if (still && wash === 0) return 0;
    still = false;
    const impulse = Math.max(0, wash - lastWash);
    lastWash = wash;
    carry = Math.min(carry + dt, step * 4);
    for (let i = 1; i <= last; i++) previous[i] -= impulse * weights[i] * .017;
    while (carry >= step) {
      carry -= step;
      for (let i = 1; i <= last; i++) {
        const y = offsets[i];
        const following = i < last ? offsets[i + 1] : y;
        const velocity = (y - previous[i]) * .91;
        const displacement = y + velocity + (offsets[i - 1] + following - 2 * y) * .15 - y * .055;
        next[i] = Math.max(0, Math.min(.033, displacement));
      }
      previous.set(offsets);
      offsets.set(next);
    }
    let amplitude = 0;
    let velocity = 0;
    for (let i = 1; i <= last; i++) {
      amplitude = Math.max(amplitude, offsets[i]);
      velocity = Math.max(velocity, Math.abs(offsets[i] - previous[i]));
    }
    still = wash === 0 && amplitude < .0002 && velocity < .0002;
    if (still) {
      offsets.fill(0);
      previous.fill(0);
      carry = 0;
      amplitude = 0;
    }
    let changed = false;
    for (let i = 1; i <= last; i++) changed ||= offsets[i] !== painted[i];
    if (!changed) return amplitude;
    painted.set(offsets);
    for (let i = 0; i < position.count; i++) {
      const j = vertexNodes[i];
      const y = offsets[j] + (offsets[j + 1] - offsets[j]) * vertexWeights[i];
      position.setY(i, base[i * 3 + 1] + y);
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    revision++;
    return amplitude;
  }

  return { update, get revision() { return revision; } };
}
