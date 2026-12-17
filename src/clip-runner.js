// ClipStudio Clip Runner — Playable Black & White Scissors Runner
export function mountClipRunner(container) {
  if (!container) return () => {};
  const HI_KEY = 'clipstudio_clip_runner_hi_v1';
  let hiScore = Number(localStorage.getItem(HI_KEY) || '0') || 0;
  let score = 0;
  let running = false;
  let gameOver = false;
  let speed = 5.4;
  let frame = 0;
  let ducking = false;
  let invertTheme = false;
  let rafId = 0;

  container.innerHTML = `
    <div class="cs-runner-wrap" id="cs-runner-box" role="region" aria-label="Jeu Clip Runner">
      <div class="cs-runner-hud">
        <span class="cs-runner-brand">CLIP RUNNER</span>
        <span class="cs-runner-counters" id="cs-runner-counters">HI ${String(hiScore).padStart(5, '0')} &nbsp; SCORE ${String(score).padStart(5, '0')}</span>
      </div>
      <canvas id="cs-runner-canvas" width="780" height="240" aria-label="Zone de jeu Clip Runner"></canvas>
      <div class="cs-runner-controls">
        <button type="button" id="cs-runner-start" class="cs-runner-btn cs-runner-btn-primary">Démarrer / Rejouer</button>
        <button type="button" id="cs-runner-jump" class="cs-runner-btn">Sauter (Espace / ↑)</button>
        <button type="button" id="cs-runner-duck" class="cs-runner-btn">S’accroupir (↓)</button>
      </div>
    </div>
  `;

  const box = container.querySelector('#cs-runner-box');
  const canvas = container.querySelector('#cs-runner-canvas');
  const ctx = canvas.getContext('2d');
  const countersEl = container.querySelector('#cs-runner-counters');

  const groundY = 204;
  const player = { x: 64, y: groundY - 28, w: 28, h: 28, vy: 0, grounded: true };
  const obstacles = [];
  const clouds = [
    { x: 130, y: 38, w: 48, speed: 0.45 },
    { x: 410, y: 28, w: 60, speed: 0.35 },
    { x: 650, y: 46, w: 42, speed: 0.55 }
  ];

  function renderHud() {
    if (countersEl) {
      countersEl.textContent = `HI ${String(hiScore).padStart(5, '0')}   SCORE ${String(score).padStart(5, '0')}`;
    }
  }

  function startOrRestart() {
    score = 0;
    speed = 5.4;
    frame = 0;
    ducking = false;
    invertTheme = false;
    obstacles.length = 0;
    player.y = groundY - player.h;
    player.vy = 0;
    player.grounded = true;
    running = true;
    gameOver = false;
    box.classList.remove('is-inverted');
    renderHud();
  }

  function triggerJump() {
    if (!running || gameOver) {
      startOrRestart();
      return;
    }
    if (player.grounded) {
      player.vy = -11.4;
      player.grounded = false;
    }
  }

  function setDuckState(active) {
    ducking = Boolean(active);
  }

  function spawnObstacle() {
    // Progressive birds and ground animals unlocked after 400 points
    if (score >= 400) {
      const roll = Math.random();
      if (roll < 0.22) {
        const high = Math.random() < 0.5;
        obstacles.push({
          kind: 'bird',
          x: canvas.width + 20,
          y: high ? groundY - 58 : groundY - 30,
          w: 28,
          h: 16
        });
        return;
      }
      if (roll < 0.36) {
        obstacles.push({
          kind: 'animal',
          x: canvas.width + 20,
          y: groundY - 18,
          w: 26,
          h: 18
        });
        return;
      }
    }

    // Minimalist houses, buildings, and skyscrapers with windows
    const variants = [
      { kind: 'house', w: 28, h: 30, cols: 2, rows: 2 },
      { kind: 'building', w: 38, h: 50, cols: 3, rows: 3 },
      { kind: 'building', w: 46, h: 72, cols: 3, rows: 5 },
      { kind: 'skyscraper', w: 52, h: 96, cols: 4, rows: 7 }
    ];
    const maxIdx = score < 150 ? 2 : score < 350 ? 3 : variants.length;
    const chosen = variants[Math.floor(Math.random() * maxIdx)];
    obstacles.push({
      kind: chosen.kind,
      x: canvas.width + 20,
      y: groundY - chosen.h,
      w: chosen.w,
      h: chosen.h,
      cols: chosen.cols,
      rows: chosen.rows
    });
  }

  function drawScissorsMascot(fg, bg) {
    const h = ducking && player.grounded ? 18 : player.h;
    const y = player.grounded ? groundY - h : player.y;
    ctx.save();
    ctx.strokeStyle = fg;
    ctx.fillStyle = bg;
    ctx.lineWidth = 2.4;

    // Crossed blades
    ctx.beginPath();
    ctx.moveTo(player.x + 7, y + 5);
    ctx.lineTo(player.x + player.w - 2, y + h - 4);
    ctx.moveTo(player.x + 7, y + h - 5);
    ctx.lineTo(player.x + player.w - 2, y + 4);
    ctx.stroke();

    // Pivot pin
    ctx.beginPath();
    ctx.arc(player.x + 15, y + h / 2, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = fg;
    ctx.fill();

    // Finger loops
    ctx.beginPath();
    ctx.arc(player.x + 5, y + 5, 4, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(player.x + 5, y + h - 5, 4, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawSkyAndGround(fg) {
    ctx.strokeStyle = fg;
    ctx.lineWidth = 1.5;

    for (const c of clouds) {
      if (running && !gameOver) {
        c.x -= c.speed;
        if (c.x + c.w < -12) c.x = canvas.width + 20;
      }
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + c.w, c.y);
      ctx.moveTo(c.x + 8, c.y - 5);
      ctx.lineTo(c.x + c.w - 10, c.y - 5);
      ctx.stroke();
    }

    // Simple uneven ground line
    ctx.beginPath();
    for (let x = 0; x <= canvas.width; x += 12) {
      const wave = Math.sin((x + frame * speed * 0.4) * 0.04) * 2.2 + Math.cos((x + frame * 2) * 0.09) * 1.1;
      const py = groundY + wave;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();
  }

  function loop() {
    const bg = invertTheme ? '#000000' : '#ffffff';
    const fg = invertTheme ? '#ffffff' : '#000000';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawSkyAndGround(fg);

    if (running && !gameOver) {
      frame += 1;
      speed = Math.min(12.5, 5.4 + frame * 0.0018);

      if (frame % 4 === 0) {
        score += 1;
        if (score > hiScore) {
          hiScore = score;
          try {
            localStorage.setItem(HI_KEY, String(hiScore));
          } catch (_) {}
        }
        if (score > 0 && score % 500 === 0) {
          invertTheme = !invertTheme;
          box.classList.toggle('is-inverted', invertTheme);
        }
        renderHud();
      }

      if (!player.grounded) {
        player.vy += 0.56;
        player.y += player.vy;
        if (player.y >= groundY - player.h) {
          player.y = groundY - player.h;
          player.vy = 0;
          player.grounded = true;
        }
      }

      const lastObs = obstacles[obstacles.length - 1];
      const minGap = Math.max(185, 255 - speed * 5);
      if (!lastObs || (canvas.width - lastObs.x) >= minGap + Math.random() * 115) {
        spawnObstacle();
      }

      const pHeight = ducking && player.grounded ? 18 : player.h;
      const pTop = (player.grounded ? groundY - pHeight : player.y) + 3;
      const pBot = (player.grounded ? groundY : player.y + player.h) - 2;
      const pLeft = player.x + 3;
      const pRight = player.x + player.w - 3;

      for (let i = obstacles.length - 1; i >= 0; i--) {
        const ob = obstacles[i];
        ob.x -= speed;
        if (ob.x + ob.w < -24) {
          obstacles.splice(i, 1);
          continue;
        }
        if (pRight > ob.x + 3 && pLeft < ob.x + ob.w - 3 && pBot > ob.y + 3 && pTop < ob.y + ob.h - 3) {
          gameOver = true;
          running = false;
        }
      }
    }

    for (const ob of obstacles) {
      if (ob.kind === 'bird') {
        ctx.strokeStyle = fg;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ob.x, ob.y + 8);
        ctx.lineTo(ob.x + 9, ob.y + (frame % 12 < 6 ? 1 : 12));
        ctx.lineTo(ob.x + 18, ob.y + 8);
        ctx.lineTo(ob.x + 28, ob.y + 6);
        ctx.stroke();
      } else if (ob.kind === 'animal') {
        ctx.fillStyle = fg;
        ctx.fillRect(ob.x, ob.y + 6, ob.w - 6, 9);
        ctx.fillRect(ob.x + ob.w - 9, ob.y, 9, 9);
        const legOff = frame % 10 < 5 ? 0 : 3;
        ctx.fillRect(ob.x + 2 + legOff, ob.y + 15, 3, 4);
        ctx.fillRect(ob.x + ob.w - 11 - legOff, ob.y + 15, 3, 4);
      } else {
        ctx.fillStyle = fg;
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        if (ob.kind === 'house') {
          ctx.beginPath();
          ctx.moveTo(ob.x - 3, ob.y);
          ctx.lineTo(ob.x + ob.w / 2, ob.y - 10);
          ctx.lineTo(ob.x + ob.w + 3, ob.y);
          ctx.closePath();
          ctx.fill();
        }
        // White windows
        ctx.fillStyle = bg;
        const padX = 5;
        const padY = 6;
        const stepX = (ob.w - padX * 2) / Math.max(1, ob.cols);
        const stepY = (ob.h - padY * 2) / Math.max(1, ob.rows);
        for (let r = 0; r < ob.rows; r++) {
          for (let c = 0; c < ob.cols; c++) {
            ctx.fillRect(
              ob.x + padX + c * stepX + 1,
              ob.y + padY + r * stepY + 1,
              Math.max(2, stepX - 3),
              Math.max(2, stepY - 3)
            );
          }
        }
      }
    }

    drawScissorsMascot(fg, bg);

    if (!running && !gameOver) {
      ctx.fillStyle = fg;
      ctx.font = 'bold 14px monospace';
      ctx.fillText('Espace / ↑ ou toucher pour démarrer', canvas.width / 2 - 145, 110);
    } else if (gameOver) {
      ctx.fillStyle = fg;
      ctx.font = 'bold 15px monospace';
      ctx.fillText('GAME OVER — Espace ou Rejouer', canvas.width / 2 - 135, 110);
    }

    rafId = requestAnimationFrame(loop);
  }

  const onKeyDown = (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      triggerJump();
    } else if (e.code === 'ArrowDown') {
      e.preventDefault();
      setDuckState(true);
    }
  };
  const onKeyUp = (e) => {
    if (e.code === 'ArrowDown') setDuckState(false);
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  container.querySelector('#cs-runner-start').onclick = startOrRestart;
  container.querySelector('#cs-runner-jump').onclick = triggerJump;
  const duckBtn = container.querySelector('#cs-runner-duck');
  duckBtn.onpointerdown = () => setDuckState(true);
  duckBtn.onpointerup = () => setDuckState(false);
  duckBtn.onpointerleave = () => setDuckState(false);
  canvas.addEventListener('pointerdown', triggerJump);

  renderHud();
  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}
