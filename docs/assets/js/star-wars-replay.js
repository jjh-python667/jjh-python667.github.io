(function () {
  "use strict";
  var host = document.querySelector("[data-swm-replay]");
  if (!host) return;
  var canvas = host.querySelector("[data-swm-canvas]");
  var toggleBtn = host.querySelector("[data-swm-toggle]");
  var blurBtn = host.querySelector("[data-swm-blur]");
  var hitBtn = host.querySelector("[data-swm-hit]");
  var statusEl = host.querySelector("[data-swm-status]");
  var timeEl = host.querySelector("[data-swm-time]");
  var phaseBtns = Array.prototype.slice.call(host.querySelectorAll("[data-swm-phase]"));
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var W = 960;
  var H = 540;
  var DURATION = 9.6;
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
  var manualHitTimer = 0;
  var manualMode = false;
  var timelineT = 0; // 0 .. DURATION
  var lastNow = 0;
  var rafId = 0;

  // Compute deterministic simulation state at scripted time `t` so scrubbing/jumping to any phase is 100% reproducible!
  // Phases:
  //   0.0 - 2.8s : RUNNING (ship moves & fires, destroys 2 aliens, gameTick = t)
  //   2.8 - 5.6s : WINDOW BLUR (OS window switch overlay -> AUTO-PAUSED, gameTick FROZEN at 2.80s!)
  //   5.6 - 7.4s : WINDOW FOCUS RESUMED (continues cleanly from exact pre-blur coords, gameTick = 2.8 + (t - 5.6))
  //   7.4 - 9.6s : NON-BLOCKING HIT RECOVERY (alien bolt hits ship at 7.5s, lives 3->2, ship blinks invulnerable while STILL moving!)
  function computeState(t) {
    var phase = 0;
    var isBlurred = manualBlur;
    var gameTick = t;
    var focusToast = "";
    var invuln = manualHitTimer > 0 ? manualHitTimer : 0;
    var lives = 3;

    if (!manualMode) {
      if (t < 2.8) {
        phase = 0;
        gameTick = t;
      } else if (t < 5.6) {
        phase = 1;
        isBlurred = true;
        gameTick = 2.8;
      } else if (t < 7.4) {
        phase = 2;
        gameTick = 2.8 + (t - 5.6);
        if (t < 6.45) focusToast = "WINDOW FOCUS · 切回窗口，从 02.80s 原位继续（零跳帧）";
      } else {
        phase = 3;
        gameTick = 4.6 + (t - 7.4);
        if (t >= 7.55) {
          lives = 2;
          invuln = Math.max(0, 1.35 - (t - 7.55));
        }
      }
    } else {
      phase = isBlurred ? 1 : (invuln > 0 ? 3 : 0);
      if (invuln > 0) lives = 2;
    }

    if (realBlurPaused) {
      isBlurred = true;
      phase = 1;
    }

    // Ship X position based strictly on `gameTick` so it freezes dead-still during blur!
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
        // Two aliens cleanly destroyed at gameTick 1.35s and 3.45s (after resume!)
        var deadAt = id === 9 ? 1.35 : (id === 8 ? 3.55 : 999);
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
    var shotTimes = [0.55, 1.05, 1.95, 2.55, 3.22, 4.15, 5.15, 5.90];
    for (var s = 0; s < shotTimes.length; s++) {
      var st = shotTimes[s];
      if (gameTick >= st && gameTick < st + 1.05) {
        var age = gameTick - st;
        var sx = W * 0.5 + Math.sin(st * 1.45) * 235 + Math.cos(st * 0.72) * 58;
        bullets.push({ x: sx, y: shipY - 26 - age * 430 });
      }
    }

    // Incoming enemy bolt triggering non-blocking hit at t = 7.55s (gameTick = 4.75s)
    var enemyBolt = null;
    if (!manualMode && gameTick >= 4.05 && gameTick < 4.78) {
      var progress = (gameTick - 4.05) / 0.73;
      var targetShipX = W * 0.5 + Math.sin(4.75 * 1.45) * 235 + Math.cos(4.75 * 0.72) * 58;
      enemyBolt = {
        x: targetShipX,
        y: 192 + progress * (shipY - 196)
      };
    }

    return {
      phase: phase,
      isBlurred: isBlurred,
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

  function renderFrame(nowMs) {
    var st = computeState(timelineT);
    var nowSec = nowMs * 0.001;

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
    drawShip(st.shipX, st.shipY, st.invuln, nowSec);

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
    ctx.fillStyle = st.isBlurred ? "#ffb566" : (st.invuln > 0 ? "#ffd479" : "#9bd9ff");
    var stateLabel = st.isBlurred
      ? "PAUSED · 窗口失焦保护（帧冻结）"
      : (st.invuln > 0 ? "RUNNING · 非阻塞受击无敌帧（仍可移动）" : "RUNNING · 正常主循环（60 FPS）");
    ctx.fillText(stateLabel, W * 0.54, 22);

    ctx.textAlign = "right";
    ctx.fillStyle = st.isBlurred ? "#ff9768" : "#c7d4e4";
    ctx.fillText("TICK 00:0" + st.gameTick.toFixed(2) + (st.isBlurred ? " [FROZEN]" : ""), W - 20, 22);

    // Simulated OS window blur overlay when paused by blur!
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
      ctx.roundRect(W / 2 - 250, H / 2 - 58, 500, 122, 14);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffe5b0";
      ctx.font = "700 24px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.fillText(realBlurPaused ? "检测到真实窗口失焦 · 已自动暂停" : "PAUSED · 窗口失焦已自动暂停", W / 2, H / 2 - 14);
      ctx.fillStyle = "#c8d5e4";
      ctx.font = "500 15px system-ui, -apple-system, 'PingFang SC', sans-serif";
      ctx.fillText("飞船、外星人与 TICK 计时全部停在 00:0" + st.gameTick.toFixed(2) + "，不会后台偷跑掉命", W / 2, H / 2 + 24);
      ctx.restore();
    } else if (st.focusToast) {
      ctx.save();
      ctx.fillStyle = "rgba(18, 54, 42, 0.92)";
      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 245, 62, 490, 40, 999);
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
      statusEl.textContent = realBlurPaused
        ? "真实失焦已暂停（点继续恢复）"
        : (st.isBlurred ? "窗口失焦 · 自动暂停中" : (st.invuln > 0 ? "非阻塞受击恢复中" : (playing ? "运行演示中 · 4 阶段循环" : "已暂停")));
    }
    if (timeEl) {
      timeEl.textContent = timelineT.toFixed(1) + "s / " + DURATION.toFixed(1) + "s";
    }
    phaseBtns.forEach(function (btn) {
      var p = Number(btn.getAttribute("data-swm-phase"));
      btn.classList.toggle("is-active", p === st.phase);
      btn.setAttribute("aria-pressed", p === st.phase ? "true" : "false");
    });
    if (toggleBtn) {
      toggleBtn.textContent = playing && !realBlurPaused ? "⏸ 暂停演示" : "▶ 播放演示";
      toggleBtn.setAttribute("aria-pressed", String(playing && !realBlurPaused));
    }
    if (blurBtn) {
      blurBtn.textContent = manualBlur ? "切回窗口 (Focus)" : "模拟切出窗口 (Blur)";
      blurBtn.setAttribute("aria-pressed", String(manualBlur));
    }
  }

  function tick(now) {
    rafId = requestAnimationFrame(tick);
    if (!lastNow) lastNow = now;
    var dt = Math.min(0.05, Math.max(0, (now - lastNow) * 0.001));
    lastNow = now;
    if (playing && !realBlurPaused) {
      if (manualMode) {
        if (!manualBlur) timelineT = (timelineT + dt) % 2.6;
        if (manualHitTimer > 0) manualHitTimer = Math.max(0, manualHitTimer - dt);
      } else {
        timelineT = (timelineT + dt) % DURATION;
      }
    }
    renderFrame(now);
  }

  toggleBtn?.addEventListener("click", function () {
    if (realBlurPaused) {
      realBlurPaused = false;
      playing = true;
    } else {
      playing = !playing;
    }
    renderFrame(performance.now());
  });

  blurBtn?.addEventListener("click", function () {
    manualMode = true;
    realBlurPaused = false;
    manualBlur = !manualBlur;
    playing = true;
    renderFrame(performance.now());
  });

  hitBtn?.addEventListener("click", function () {
    manualMode = true;
    realBlurPaused = false;
    manualBlur = false;
    manualHitTimer = 1.6;
    playing = true;
    renderFrame(performance.now());
  });

  var PHASE_STARTS = [0.4, 3.3, 5.75, 7.65];
  phaseBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var p = Number(btn.getAttribute("data-swm-phase"));
      manualMode = false;
      manualBlur = false;
      realBlurPaused = false;
      manualHitTimer = 0;
      timelineT = PHASE_STARTS[p] || 0;
      renderFrame(performance.now());
    });
  });

  // Real browser blur protection: if visitor leaves this tab/window while running, genuinely pause!
  window.addEventListener("blur", function () {
    if (playing && !manualBlur) {
      realBlurPaused = true;
      renderFrame(performance.now());
    }
  });
  document.addEventListener("jjh:motionchange", function (ev) {
    if (ev.detail && ev.detail.reduced) playing = false;
  });

  renderFrame(performance.now());
  rafId = requestAnimationFrame(tick);
})();
