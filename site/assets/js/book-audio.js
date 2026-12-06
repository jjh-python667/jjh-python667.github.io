// Chapter replay remains silent in both editions.
export function createBookVideoTexture(THREE, video) {
  const texture = new THREE.Texture(video);
  texture.isVideoTexture = true;
  texture.encoding = THREE.sRGBEncoding;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  let frame = null;
  let lastTime = -1;
  let disposed = false;
  const observesFrames = typeof video.requestVideoFrameCallback === "function" &&
    typeof video.cancelVideoFrameCallback === "function";
  const onVideoFrame = () => {
    if (disposed) return;
    lastTime = video.currentTime;
    texture.needsUpdate = true;
    frame = video.requestVideoFrameCallback(onVideoFrame);
  };
  if (observesFrames) frame = video.requestVideoFrameCallback(onVideoFrame);
  texture.update = () => {
    if (disposed || video.readyState < video.HAVE_CURRENT_DATA) return;
    if (lastTime === -1 || (!observesFrames && video.currentTime !== lastTime)) {
      lastTime = video.currentTime;
      texture.needsUpdate = true;
    }
  };
  // Three r149's VideoTexture leaves its recurring video callback attached after dispose.
  function stopVideoFrames() {
    disposed = true;
    if (frame !== null) video.cancelVideoFrameCallback(frame);
    texture.removeEventListener("dispose", stopVideoFrames);
  }
  texture.addEventListener("dispose", stopVideoFrames);
  return texture;
}

  export function syncChapter2Media(edition, ui, chIdx, ensureChapter2VideoTexture) {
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

  // X14: 0 KB physics-modeled Web Audio foley synthesizer (strictly muted until user enables).
  export function createCraftsmanAudio() {
    let ctx = null;
    let noiseBuffer = null;
    let enabled = false;
    let lastRustleAt = 0;

    function ensureContext() {
      if (!enabled) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try {
          ctx = new AC();
        } catch {
          return null;
        }
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      if (!noiseBuffer && ctx) {
        const len = Math.floor(ctx.sampleRate * 0.65);
        noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        // Pink-weighted cotton-paper noise via Paul Kellet's 3-pole approximation.
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.14;
        }
      }
      return ctx;
    }

    function setEnabled(next) {
      enabled = Boolean(next);
      if (enabled) {
        const ac = ensureContext();
        if (ac) playLampClick(0);
      }
      return enabled;
    }

    function playLampClick(moodIdx = 0) {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      // Two-stage brass micro-switch click (detent + release)
      const freqs = [2450 + moodIdx * 240, 3900 + moodIdx * 180];
      freqs.forEach((freq, i) => {
        const t = now + i * 0.022;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.35, t + 0.018);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.055, t + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
        osc.connect(gain).connect(ac.destination);
        osc.start(t);
        osc.stop(t + 0.025);
      });
    }

    function playPageRustle(speed = 1) {
      const ac = ensureContext();
      if (!ac || !noiseBuffer) return;
      const nowMs = performance.now();
      if (nowMs - lastRustleAt < 85) return;
      lastRustleAt = nowMs;
      const now = ac.currentTime;
      const spd = Math.min(2.2, Math.max(0.45, speed));
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(680 + spd * 540, now);
      filter.frequency.exponentialRampToValueAtTime(420 + spd * 240, now + 0.28);
      filter.Q.value = 1.4;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.052 * Math.min(1.3, spd), now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
      src.connect(filter).connect(gain).connect(ac.destination);
      src.start(now, Math.random() * 0.12, 0.32);
    }

    function playOrigamiSnap() {
      const ac = ensureContext();
      if (!ac || !noiseBuffer) return;
      const now = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1280, now);
      bp.Q.value = 2.6;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.06, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      src.connect(bp).connect(g).connect(ac.destination);
      src.start(now, 0, 0.08);
    }

    function playSealStamp() {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      // Soft wooden seal cushion thud on layered rag paper
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(128, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.11);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(g).connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    }

    function playRouteTick(stage = 0) {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const pitch = [520, 620, 880, 1046][stage % 4];
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(pitch, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.042, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      osc.connect(g).connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    function playIsolationAlert(mode = "healthy") {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const notes = mode === "fault" ? [330, 262] : [523.25, 783.99];
      notes.forEach((hz, idx) => {
        const t = now + idx * 0.075;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = mode === "fault" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(hz, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.048, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
        osc.connect(g).connect(ac.destination);
        osc.start(t);
        osc.stop(t + 0.14);
      });
    }

    function playAtelierChime(kind = "enter") {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const seq = kind === "pulse"
        ? [[659.25, 0, 0.42, 0.045], [987.77, 0.045, 0.55, 0.032]]
        : kind === "morph"
          ? [[587.33, 0, 0.36, 0.038], [880.0, 0.06, 0.48, 0.036], [1174.66, 0.13, 0.62, 0.026]]
          : [[523.25, 0, 0.55, 0.042], [783.99, 0.085, 0.65, 0.038], [1046.5, 0.18, 0.82, 0.032], [1318.51, 0.29, 0.96, 0.024]];
      for (const [hz, delay, dur, peak] of seq) {
        const t = now + delay;
        const osc = ac.createOscillator();
        const over = ac.createOscillator();
        const g = ac.createGain();
        const og = ac.createGain();
        osc.type = "sine";
        over.type = "triangle";
        osc.frequency.setValueAtTime(hz, t);
        over.frequency.setValueAtTime(hz * 2, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.linearRampToValueAtTime(peak * 0.22, t + 0.01);
        og.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.65);
        osc.connect(g).connect(ac.destination);
        over.connect(og).connect(ac.destination);
        osc.start(t);
        over.start(t);
        osc.stop(t + dur + 0.03);
        over.stop(t + dur * 0.7);
      }
    }

    function dispose() {
      enabled = false;
      if (ctx) {
        try { ctx.close?.()?.catch?.(() => {}); } catch {}
        ctx = null;
      }
      noiseBuffer = null;
    }

    return {
      get enabled() { return enabled; },
      setEnabled,
      toggle: () => setEnabled(!enabled),
      playLampClick,
      playPageRustle,
      playOrigamiSnap,
      playSealStamp,
      playRouteTick,
      playIsolationAlert,
      playAtelierChime,
      dispose
    };
  }
