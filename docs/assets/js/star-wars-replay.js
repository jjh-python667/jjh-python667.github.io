(function () {
  "use strict";
  var host = document.querySelector("[data-swm-replay]");
  if (!host) return;
  var canvas = host.querySelector("[data-swm-canvas]");
  var resumeBtn = host.querySelector("[data-swm-resume]");
  var toggleBtn = host.querySelector("[data-swm-toggle]");
  var blurBtn = host.querySelector("[data-swm-blur]");
  var hitBtn = host.querySelector("[data-swm-hit]");
  var statusEl = host.querySelector("[data-swm-status]");
  var timeEl = host.querySelector("[data-swm-time]");
  var phaseBtns = Array.prototype.slice.call(host.querySelectorAll("[data-swm-phase]"));
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  var W = 960;
  var H = 540;
  var DURATION = 10.4;
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");

  function motionPaused() {
    return reduceMQ.matches || document.documentElement.dataset.motion === "paused";
  }

  // Deterministic starfield
  var seed = 19770525;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  var stars = Array.from({ length: 78 }, function () {
    return { x: rand() * W, y: rand() * H, r: 0.9 + rand() * 1.6, s: 18 + rand() * 44, a: 0.35 + rand() * 0.55 };
  });

  var playing = !motionPaused();
  var realBlurPaused = false;
  var manualBlur = false;
  var awaitingManualResume = false;
  var resumeToastTimer = 0;
  var manualHitTimer = 0;
  var manualLives = 3;
  var manualMode = false;
  var timelineT = 0; // 0 .. DURATION
  var lastNow = 0;
  var rafId = 0;
  var replayInView = !("IntersectionObserver" in window);

  // Compute deterministic simulation state at scripted time `t`:
  //   0.0 - 2.6s  : Phase 0 — RUNNING (ship moves & fires, destroys 1st alien, gameTick = t)
  //   2.6 - 5.0s  : Phase 1 — WINDOW BLUR (OS window switch overlay -> AUTO-PAUSED, gameTick FROZEN at 2.60s)
  //   5.0 - 7.4s  : Phase 2 — WINDOW FOCUS STILL PAUSED (focus returned, game STILL paused until player presses P / Esc!)
  //   7.4 - 10.4s : Phase 3 — RESUMED BY P/ESC + NON-BLOCKING HIT RECOVERY (continues from 2.60s, hit at 8.75s, ship blinks while moving)
  function computeState(t) {
    var phase = 0;
    var isBlurred = manualBlur;
    var isFocusPaused = awaitingManualResume;
    var gameTick = t;
    var focusToast = "";
    var invuln = manualHitTimer > 0 ? manualHitTimer : 0;
    var lives = 3;

    if (!manualMode) {
      if (t < 2.6) {
        phase = 0;
        gameTick = t;
      } else if (t < 5.0) {
        phase = 1;
        isBlurred = true;
        gameTick = 2.6;
      } else if (t < 7.4) {
        phase = 2;
        isFocusPaused = true;
        gameTick = 2.6;
      } else {
        phase = 3;
        gameTick = 2.6 + (t - 7.4);
        if (t < 8.45) focusToast = "KEY [P / ESC] · 玩家手动确认继续，从 02.60s 原位续跑";
        if (t >= 8.75) {
          lives = 2;
          invuln = Math.max(0, 1.35 - (t - 8.75));
        }
      }
    } else {
      phase = isBlurred ? 1 : (isFocusPaused ? 2 : (invuln > 0 ? 3 : 0));
      lives = manualLives;
      if (resumeToastTimer > 0 && !isBlurred && !isFocusPaused) {
        focusToast = "KEY [P / ESC] · 玩家手动确认继续，从 " + String(gameTick.toFixed(2)).padStart(5, "0") + "s 原位续跑";
      }
    }

    if (realBlurPaused) {
      isBlurred = true;
      isFocusPaused = false;
      phase = 1;
    }

    var isPaused = isBlurred || isFocusPaused;

    // Ship X position based strictly on `gameTick` so it freezes dead-still during blur & focus-pause!
    var shipX = W * 0.5 + Math.sin(gameTick * 1.45) * 235 + Math.cos(gameTick * 0.72) * 58;
    var shipY = H - 68;

    // 2 rows x 6 aliens marching smoothly along `gameTick`
    var fleetShift = Math.sin(gameTick * 0.95) * 98;
    var fleetDrop = gameTick * 7.5;
    var aliens = [];
    var score = 0;
    for (var row = 0; row < 2; row++) {
      for (var col = 0; col < 6; col++) {
        var id = row * 6 + col;
        var deadAt = id === 9 ? 1.35 : (id === 8 ? 3.25 : 999);
        if (gameTick >= deadAt) {
          score += 150;
          if (gameTick < deadAt + 0.35) {
            aliens.push({
              x: 195 + col * 112 + fleetShift,
              y: 108 + row * 64 + fleetDrop,
              boom: (gameTick - deadAt) / 0.35
            });
          }
          continue;
        }
        aliens.push({
          x: 195 + col * 112 + fleetShift,
          y: 108 + row * 64 + fleetDrop,
          boom: 0
        });
      }
    }

    // Active player bolts (strict max 3 bullets, frozen when gameTick freezes!)
    var bullets = [];
    var shotTimes = [0.55, 1.05, 1.95, 2.45, 2.92, 3.65, 4.45, 5.20];
    for (var s = 0; s < shotTimes.length; s++) {
      var st = shotTimes[s];
      if (gameTick >= st && gameTick < st + 1.05) {
        var age = gameTick - st;
        var sx = W * 0.5 + Math.sin(st * 1.45) * 235 + Math.cos(st * 0.72) * 58;
        bullets.push({ x: sx, y: shipY - 26 - age * 430 });
      }
    }

    // Incoming enemy bolt triggering non-blocking hit at t = 8.75s (gameTick = 3.95s)
    var enemyBolt = null;
    if (gameTick >= 3.25 && gameTick < 3.98 && !invuln) {
      var progress = (gameTick - 3.25) / 0.73;
      var targetShipX = W * 0.5 + Math.sin(3.95 * 1.45) * 235 + Math.cos(3.95 * 0.72) * 58;
      enemyBolt = {
        x: targetShipX,
        y: 192 + progress * (shipY - 196)
      };
    }

    return {
      phase: phase,
      isBlurred: isBlurred,
      isFocusPaused: isFocusPaused,
      isPaused: isPaused,
      gameTick: gameTick,
      shipX: shipX,
      shipY: shipY,
      aliens: aliens,
      bullets: bullets,
      enemyBolt: enemyBolt,
      score: score,
      lives: lives,
      invuln: invuln,
      focusToast: focusToast
    };
  }

  function drawShip(x, y, invuln, nowSec) {
    ctx.save();
    if (invuln > 0 && Math.floor(nowSec * 14) % 2 === 0) ctx.globalAlpha = 0.36;
    ctx.translate(x, y);
    // Thruster glow
    var glow = ctx.createRadialGradient(0, 22, 2, 0, 24, 24);
    glow.addColorStop(0, invuln > 0 ? "rgba(255, 212, 118, 0.95)" : "rgba(96, 222, 255, 0.9)");
    glow.addColorStop(1, "rgba(96, 222, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 24, 24, 0, Math.PI * 2);
    ctx.fill();

    // Retro crisp pixel starfighter silhouette
    ctx.fillStyle = invuln > 0 ? "#ffd479" : "#f2efe6";
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(10, -4);
    ctx.lineTo(28, 12);
    ctx.lineTo(28, 18);
    ctx.lineTo(9, 14);
    ctx.lineTo(6, 20);
    ctx.lineTo(-6, 20);
    ctx.lineTo(-9, 14);
    ctx.lineTo(-28, 18);
    ctx.lineTo(-28, 12);
    ctx.lineTo(-10, -4);
    ctx.closePath();
    ctx.fill();

    // Cockpit canopy & wing accents
    ctx.fillStyle = invuln > 0 ? "#d9502b" : "#56ccf2";
    ctx.fillRect(-4, -8, 8, 13);
    ctx.fillStyle = "#d9502b";
    ctx.fillRect(-22, 11, 7, 4);
    ctx.fillRect(15, 11, 7, 4);

    if (invuln > 0) {
      ctx.strokeStyle = "rgba(255, 212, 118, 0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawAlien(a) {
    ctx.save();
    ctx.translate(a.x, a.y);
    if (a.boom > 0) {
      ctx.strokeStyle = "rgba(255, 188, 102, " + (1 - a.boom).toFixed(2) + ")";
      ctx.lineWidth = 2.5;
      var rad = 10 + a.boom * 26;
      for (var i = 0; i < 8; i++) {
        var ang = (Math.PI * 2 * i) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * rad * 0.45, Math.sin(ang) * rad * 0.45);
        ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    ctx.fillStyle = "#5ed9a8";
    ctx.fillRect(-16, -10, 32, 14);
    ctx.fillRect(-22, -2, 6, 10);
    ctx.fillRect(16, -2, 6, 10);
    ctx.fillRect(-12, -16, 6, 6);
    ctx.fillRect(6, -16, 6, 6);
    ctx.fillRect(-14, 4, 7, 6);
    ctx.fillRect(7, 4, 7, 6);
    ctx.fillStyle = "#0b141a";
    ctx.fillRect(-9, -6, 5, 5);
    ctx.fillRect(4, -6, 5, 5);
    ctx.restore();
  }

  function renderFrame() {
    var st = computeState(timelineT);

    // Deep space background
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#090d14");
    bg.addColorStop(1, "#111926");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Stars scroll strictly with gameTick (frozen during blur!)
    for (var i = 0; i < stars.length; i++) {
      var star = stars[i];
      var sy = (star.y + st.gameTick * star.s) % H;
      ctx.fillStyle = "rgba(232, 240, 252, " + star.a.toFixed(2) + ")";
      ctx.fillRect(star.x, sy, star.r, star.r);
    }

    // Aliens
    for (var a = 0; a < st.aliens.length; a++) drawAlien(st.aliens[a]);

    // Player bullets
    ctx.fillStyle = "#ffd984";
    for (var b = 0; b < st.bullets.length; b++) {
      ctx.fillRect(st.bullets[b].x - 2.5, st.bullets[b].y - 12, 5, 18);
    }

    // Enemy bolt
    if (st.enemyBolt) {
      ctx.fillStyle = "#ff6d52";
      ctx.beginPath();
      ctx.arc(st.enemyBolt.x, st.enemyBolt.y, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ship
    drawShip(st.shipX, st.shipY, st.invuln, st.gameTick);

    // Top Pygame-style HUD bar
    ctx.fillStyle = "rgba(8, 12, 18, 0.78)";
    ctx.fillRect(0, 0, W, 44);
    ctx.strokeStyle = "rgba(182, 206, 232, 0.16)";
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(W, 44); ctx.stroke();

    ctx.font = "700 16px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillStyle = "#f2e8d4";
    ctx.fillText("SCORE " + String(st.score).padStart(4, "0"), 20, 22);
    ctx.fillStyle = "#8ce4c2";
    ctx.fillText("LIVES " + "♥".repeat(st.lives) + "♡".repeat(3 - st.lives), 178, 22);

    ctx.textAlign = "center";
    ctx.fillStyle = st.isBlurred ? "#ffb566" : (st.isFocusPaused ? "#fde68a" : (st.invuln > 0 ? "#ffd479" : "#9bd9ff"));
    var stateLabel = st.isBlurred
      ? "PAUSED · 窗口失焦保护（帧冻结）"
      : (st.isFocusPaused
          ? "PAUSED · 切回后仍保持暂停（按 P / Esc 继续）"
          : (st.invuln > 0 ? "RUNNING · 非阻塞受击无敌帧（仍可移动）" : "RUNNING · 正常主循环（60 FPS）"));
    ctx.fillText(stateLabel, W * 0.54, 22);

    ctx.textAlign = "right";
    ctx.fillStyle = st.isPaused ? "#ff9768" : "#c7d4e4";
    ctx.fillText("TICK 00:" + String(st.gameTick.toFixed(2)).padStart(5, "0") + (st.isPaused ? " [FROZEN]" : ""), W - 20, 22);

    // Simulated OS window blur overlay OR post-refocus safety pause overlay!
    if (st.isBlurred) {
      ctx.fillStyle = "rgba(6, 9, 14, 0.56)";
      ctx.fillRect(0, 44, W, H - 44);

      // Mock external OS window floating card on top right showing focus moved outside Pygame
      ctx.save();
      ctx.fillStyle = "rgba(22, 28, 38, 0.94)";
      ctx.strokeStyle = "rgba(255, 178, 102, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(W - 392, 62, 372, 74, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffb566";
      ctx.font = "700 13px ui-monospace, Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText("OS FOCUS → 外部窗口（Pygame 失去焦点）", W - 374, 86);
      ctx.fillStyle = "#dbe5f0";
      ctx.font = "500 13px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.fillText("事件队列捕获 ACTIVEEVENT / WINDOWFOCUSLOST", W - 374, 112);
      ctx.restore();

      // Center pause plaque
      ctx.save();
      ctx.fillStyle = "rgba(12, 16, 24, 0.92)";
      ctx.strokeStyle = "rgba(244, 198, 118, 0.78)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 260, H / 2 - 58, 520, 122, 14);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffe5b0";
      ctx.font = "700 24px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.fillText(realBlurPaused ? "检测到真实窗口失焦 · 已自动暂停" : "PAUSED · 窗口失焦已自动暂停", W / 2, H / 2 - 14);
      ctx.fillStyle = "#c8d5e4";
      ctx.font = "500 15px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.fillText("飞船、外星人与 TICK 计时全部停在 00:" + String(st.gameTick.toFixed(2)).padStart(5, "0") + "，不会后台偷跑掉命", W / 2, H / 2 + 24);
      ctx.restore();
    } else if (st.isFocusPaused) {
      ctx.fillStyle = "rgba(6, 11, 18, 0.46)";
      ctx.fillRect(0, 44, W, H - 44);

      // Top badge showing focus has genuinely returned to Pygame, yet game stays safely paused
      ctx.save();
      ctx.fillStyle = "rgba(16, 44, 38, 0.94)";
      ctx.strokeStyle = "rgba(110, 231, 183, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 236, 62, 472, 38, 999);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#a7f3d0";
      ctx.font = "700 13.5px ui-monospace, Consolas, system-ui, sans-serif";
      ctx.fillText("WINDOW FOCUS · 已切回游戏窗口（未自动开跑，防误死）", W / 2, 81);
      ctx.restore();

      // Center manual-resume plaque mirroring real Pygame design
      ctx.save();
      ctx.fillStyle = "rgba(12, 18, 28, 0.94)";
      ctx.strokeStyle = "rgba(253, 230, 138, 0.84)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 274, H / 2 - 64, 548, 134, 14);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#fef08a";
      ctx.font = "700 23px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.fillText("切回后仍保持暂停 · 等待玩家确认", W / 2, H / 2 - 20);
      ctx.fillStyle = "#e2ebf5";
      ctx.font = "600 15px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.fillText("按键盘 P / Esc 或点下方「继续游戏演示」从 00:" + String(st.gameTick.toFixed(2)).padStart(5, "0") + " 续跑", W / 2, H / 2 + 16);
      ctx.fillStyle = "#94a9c2";
      ctx.font = "500 13px ui-monospace, Consolas, sans-serif";
      var holdHint = awaitingManualResume
        ? "WAITING FOR PLAYER INPUT · [P] / [ESC]"
        : (timelineT > 6.8 ? "AUTO DEMO · SIMULATING KEY [P] → RESUMING…" : "TICK 00:" + String(st.gameTick.toFixed(2)).padStart(5, "0") + " [PAUSED] · 随时可按 P / Esc 亲手继续");
      ctx.fillText(holdHint, W / 2, H / 2 + 46);
      ctx.restore();
    } else if (st.focusToast) {
      ctx.save();
      ctx.fillStyle = "rgba(18, 54, 42, 0.92)";
      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 260, 62, 520, 40, 999);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#d1fae5";
      ctx.font = "700 14px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.fillText(st.focusToast, W / 2, 82);
      ctx.restore();
    } else if (st.invuln > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(62, 34, 14, 0.90)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 235, 62, 470, 40, 999);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#fef3c7";
      ctx.font = "700 14px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.fillText("非阻塞受击恢复：无敌闪烁中，无 time.sleep() 卡死，飞船继续闪避", W / 2, 82);
      ctx.restore();
    }

    // Sync HUD controls outside canvas
    if (statusEl) {
      var status = realBlurPaused
        ? "真实失焦已暂停 · 切回后请按 P / Esc 继续"
        : (st.isBlurred
            ? "窗口失焦 · 自动暂停中"
            : (st.isFocusPaused
                ? "已切回窗口 · 仍保持暂停（请按 P / Esc 继续）"
                : (st.invuln > 0 ? "非阻塞受击恢复中" : (playing ? (manualMode ? "运行演示中" : "运行演示中 · 4 阶段循环") : "已暂停"))));
      if (statusEl.textContent !== status) statusEl.textContent = status;
    }
    if (timeEl) {
      timeEl.textContent = timelineT.toFixed(1) + "s / " + DURATION.toFixed(1) + "s";
    }
    phaseBtns.forEach(function (btn) {
      var p = Number(btn.getAttribute("data-swm-phase"));
      btn.classList.toggle("is-active", p === st.phase);
      btn.setAttribute("aria-pressed", p === st.phase ? "true" : "false");
    });
    if (resumeBtn) {
      resumeBtn.hidden = !st.isFocusPaused;
    }
    if (toggleBtn) {
      toggleBtn.hidden = st.isFocusPaused;
      toggleBtn.disabled = manualBlur || realBlurPaused;
      toggleBtn.textContent = playing && !realBlurPaused && !awaitingManualResume ? "⏸ 暂停演示" : "▶ 播放演示";
      toggleBtn.setAttribute("aria-pressed", String(playing && !realBlurPaused && !awaitingManualResume));
    }
    if (blurBtn) {
      blurBtn.disabled = realBlurPaused;
      blurBtn.textContent = manualBlur ? "切回窗口 (Focus → 仍暂停)" : "模拟切出窗口 (Blur)";
      blurBtn.setAttribute("aria-pressed", String(manualBlur));
    }
    if (hitBtn) hitBtn.disabled = !playing || st.isPaused || manualBlur || realBlurPaused || awaitingManualResume;
  }

  function beginManualMode() {
    if (manualMode) return;
    var current = computeState(timelineT);
    timelineT = current.gameTick;
    manualHitTimer = current.invuln;
    manualLives = current.lives;
    manualMode = true;
  }

  function resumeFromPause() {
    var st = computeState(timelineT);
    if (realBlurPaused || manualBlur || !st.isFocusPaused) return false;
    var focusWasOnResume = document.activeElement === resumeBtn;
    beginManualMode();
    awaitingManualResume = false;
    playing = true;
    resumeToastTimer = 1.15;
    drawAndSchedule();
    if (focusWasOnResume) toggleBtn?.focus({ preventScroll: true });
    return true;
  }

  function shouldAnimate() {
    return playing && replayInView && !document.hidden && !manualBlur && !realBlurPaused && !awaitingManualResume;
  }

  function drawAndSchedule() {
    renderFrame();
    if (shouldAnimate()) {
      if (!rafId) rafId = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastNow = 0;
    }
  }

  function tick(now) {
    rafId = 0;
    if (!lastNow) lastNow = now;
    var dt = Math.min(0.05, Math.max(0, (now - lastNow) * 0.001));
    lastNow = now;
    if (resumeToastTimer > 0) resumeToastTimer = Math.max(0, resumeToastTimer - dt);
    if (shouldAnimate()) {
      if (manualMode) {
        timelineT += dt;
        if (timelineT >= DURATION) {
          timelineT = 0;
          manualLives = 3;
        }
        if (manualHitTimer > 0) manualHitTimer = Math.max(0, manualHitTimer - dt);
      } else {
        timelineT = (timelineT + dt) % DURATION;
      }
    }
    drawAndSchedule();
  }

  resumeBtn?.addEventListener("click", function () {
    resumeFromPause();
  });

  toggleBtn?.addEventListener("click", function () {
    if (realBlurPaused || awaitingManualResume) {
      resumeFromPause();
    } else {
      playing = !playing;
    }
    drawAndSchedule();
  });

  blurBtn?.addEventListener("click", function () {
    beginManualMode();
    if (manualBlur) {
      // Returning focus from blur STILL stays paused until player presses P / Esc!
      manualBlur = false;
      awaitingManualResume = true;
    } else {
      manualBlur = true;
      awaitingManualResume = false;
    }
    playing = true;
    drawAndSchedule();
  });

  hitBtn?.addEventListener("click", function () {
    var st = computeState(timelineT);
    if (!playing || st.isPaused || manualBlur || realBlurPaused || awaitingManualResume) return;
    beginManualMode();
    manualHitTimer = 1.6;
    manualLives = 2;
    playing = true;
    drawAndSchedule();
  });

  var PHASE_STARTS = [0.4, 3.2, 5.6, 7.65];
  phaseBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var p = Number(btn.getAttribute("data-swm-phase"));
      manualMode = false;
      manualBlur = false;
      realBlurPaused = false;
      manualHitTimer = 0;
      timelineT = PHASE_STARTS[p] || 0;
      // Clicking Phase 3 ("切回后仍暂停") holds cleanly in pause so visitor can press P / Esc!
      awaitingManualResume = (p === 2);
      drawAndSchedule();
    });
  });

  // Keyboard P / Esc resumes when paused after window focus (matching alien_invasion.py!)
  document.addEventListener("keydown", function (ev) {
    if (ev.defaultPrevented || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (document.querySelector('dialog[open], #cmdk-backdrop:not([hidden])')) return;
    var tag = ev.target && ev.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (ev.key === "p" || ev.key === "P" || ev.key === "Escape") {
      if (resumeFromPause()) {
        ev.preventDefault();
      }
    }
  });

  function pauseForFocusLoss() {
    if (!playing || manualBlur || realBlurPaused || awaitingManualResume) return;
    beginManualMode();
    realBlurPaused = true;
    drawAndSchedule();
  }

  function waitForManualResume() {
    if (realBlurPaused) {
      realBlurPaused = false;
      awaitingManualResume = true;
      drawAndSchedule();
    }
  }

  window.addEventListener("blur", pauseForFocusLoss);
  window.addEventListener("focus", waitForManualResume);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pauseForFocusLoss();
    else if (document.hasFocus()) waitForManualResume();
  });
  document.addEventListener("jjh:motionchange", function (ev) {
    if (ev.detail && ev.detail.reduced) playing = false;
    drawAndSchedule();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      replayInView = entries.some(function (e) { return e.isIntersecting; });
      drawAndSchedule();
    }, { threshold: 0.02 }).observe(canvas);
  }
  drawAndSchedule();
})();
