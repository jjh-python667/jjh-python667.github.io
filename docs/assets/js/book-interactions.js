// Book canvas interaction bindings are scoped to a single renderer.
export function bindBookPointerEvents(canvas, listeners) {
  const controller = new AbortController();
  for (const [event, listener] of Object.entries(listeners)) {
    canvas.addEventListener(event, listener, { signal: controller.signal });
  }
  return () => controller.abort();
}

export function updateBookPointer(pointer, canvas, event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

// X1: Detect whether the pointer is over a grabbable outer fore-edge corner of the open spread.
export function detectPageCornerGrab(raycaster, pointer, camera, leftPageTop, rightPageTop, chapter, maxChapter) {
  raycaster.setFromCamera(pointer, camera);
  if (chapter < maxChapter && rightPageTop?.visible) {
    const hits = raycaster.intersectObject(rightPageTop, false);
    if (hits.length && hits[0].uv) {
      const { x: u, y: v } = hits[0].uv;
      // Outer right fore-edge strip (u >= 0.72) or bottom/top right corner (u >= 0.58 & outer vertical quarter)
      if (u >= 0.72 || (u >= 0.58 && (v <= 0.28 || v >= 0.72))) {
        return { side: "right", forward: true, u, cornerBias: (0.5 - v) * 2 };
      }
    }
  }
  if (chapter > 1 && leftPageTop?.visible) {
    const hits = raycaster.intersectObject(leftPageTop, false);
    if (hits.length && hits[0].uv) {
      const { x: u, y: v } = hits[0].uv;
      // Outer left fore-edge strip (u <= 0.28) or left corners (u <= 0.42 & outer vertical quarter)
      if (u <= 0.28 || (u <= 0.42 && (v <= 0.28 || v >= 0.72))) {
        return { side: "left", forward: false, u, cornerBias: (0.5 - v) * 2 };
      }
    }
  }
  return null;
}

// Track smoothed normalized horizontal flick velocity during interactive corner-curl drags.
export function createDragVelocityTracker() {
  let lastVal = 0;
  let lastTime = 0;
  let velocity = 0;
  return {
    reset(val, now) {
      lastVal = val;
      lastTime = now;
      velocity = 0;
    },
    sample(val, now) {
      const dt = (now - lastTime) * 0.001;
      if (dt > 0.002) {
        const inst = (val - lastVal) / dt;
        velocity = velocity * 0.55 + inst * 0.45;
        lastVal = val;
        lastTime = now;
      }
      return velocity;
    },
    get value() {
      return (performance.now() - lastTime) > 85 ? 0 : velocity;
    }
  };
}
