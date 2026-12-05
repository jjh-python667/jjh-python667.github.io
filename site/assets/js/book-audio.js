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
