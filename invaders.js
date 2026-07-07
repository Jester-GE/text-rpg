// Classic Space Invaders implementation - vanilla JS + canvas
(() => {
  const canvas = document.getElementById('board');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  const scoreEl = document.getElementById('score');
  const livesEl = document.getElementById('lives');
  const waveEl = document.getElementById('wave');
  const msgEl = document.getElementById('msg');

  const PLAYER_W = 34, PLAYER_H = 16;
  const BULLET_W = 3, BULLET_H = 10;
  const ALIEN_W = 28, ALIEN_H = 18;
  const ALIEN_ROWS = 4, ALIEN_COLS = 8;
  const ALIEN_H_GAP = 12, ALIEN_V_GAP = 14;

  let player, playerBullets, alienBullets, aliens, alienDir, alienStepTimer, alienStepInterval;
  let score, lives, wave, keys, gameOver, paused, rafId;

  const ALIEN_COLORS = ['#f87171', '#facc15', '#5eead4', '#c084fc'];

  function resetPlayer() {
    player = { x: W / 2 - PLAYER_W / 2, y: H - 34, w: PLAYER_W, h: PLAYER_H, speed: 4, cooldown: 0 };
  }

  function buildAliens() {
    aliens = [];
    const totalWidth = ALIEN_COLS * (ALIEN_W + ALIEN_H_GAP) - ALIEN_H_GAP;
    const startX = (W - totalWidth) / 2;
    const startY = 40;
    for (let r = 0; r < ALIEN_ROWS; r++) {
      for (let c = 0; c < ALIEN_COLS; c++) {
        aliens.push({
          x: startX + c * (ALIEN_W + ALIEN_H_GAP),
          y: startY + r * (ALIEN_H + ALIEN_V_GAP),
          w: ALIEN_W, h: ALIEN_H,
          alive: true,
          color: ALIEN_COLORS[r % ALIEN_COLORS.length],
          row: r
        });
      }
    }
    alienDir = 1;
    alienStepInterval = Math.max(120, 700 - (wave - 1) * 80);
    alienStepTimer = 0;
  }

  function restart() {
    score = 0; lives = 3; wave = 1;
    keys = {};
    gameOver = false; paused = false;
    playerBullets = [];
    alienBullets = [];
    resetPlayer();
    buildAliens();
    updateHUD();
    msgEl.textContent = '';
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function updateHUD() {
    scoreEl.textContent = score;
    livesEl.textContent = lives;
    waveEl.textContent = wave;
  }

  function nextWave() {
    wave++;
    playerBullets = [];
    alienBullets = [];
    buildAliens();
    updateHUD();
  }

  function aliveAliens() {
    return aliens.filter(a => a.alive);
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function update(dt) {
    // player movement
    if (keys['ArrowLeft']) player.x -= player.speed;
    if (keys['ArrowRight']) player.x += player.speed;
    player.x = Math.max(0, Math.min(W - player.w, player.x));

    if (player.cooldown > 0) player.cooldown -= dt;
    if (keys[' '] && player.cooldown <= 0) {
      playerBullets.push({ x: player.x + player.w / 2 - BULLET_W / 2, y: player.y, w: BULLET_W, h: BULLET_H, speed: 7 });
      player.cooldown = 350;
    }

    // bullets
    playerBullets.forEach(b => b.y -= b.speed);
    playerBullets = playerBullets.filter(b => b.y + b.h > 0);

    alienBullets.forEach(b => b.y += b.speed);
    alienBullets = alienBullets.filter(b => b.y < H);

    // alien step movement
    alienStepTimer += dt;
    if (alienStepTimer > alienStepInterval) {
      alienStepTimer = 0;
      const living = aliveAliens();
      let hitEdge = false;
      for (const a of living) {
        if (a.x + a.w + alienDir * 12 > W || a.x + alienDir * 12 < 0) { hitEdge = true; break; }
      }
      if (hitEdge) {
        alienDir *= -1;
        for (const a of living) a.y += 14;
      } else {
        for (const a of living) a.x += alienDir * 12;
      }
      // random alien shoots
      if (living.length && Math.random() < 0.9) {
        const shooter = living[Math.floor(Math.random() * living.length)];
        alienBullets.push({ x: shooter.x + shooter.w / 2 - BULLET_W / 2, y: shooter.y + shooter.h, w: BULLET_W, h: BULLET_H, speed: 4 + wave * 0.4 });
      }
    }

    // collisions: player bullets vs aliens
    for (const b of playerBullets) {
      for (const a of aliens) {
        if (a.alive && rectsOverlap(b, a)) {
          a.alive = false;
          b.hit = true;
          score += (ALIEN_ROWS - a.row) * 10;
          updateHUD();
        }
      }
    }
    playerBullets = playerBullets.filter(b => !b.hit);

    // collisions: alien bullets vs player
    for (const b of alienBullets) {
      if (rectsOverlap(b, player)) {
        b.hit = true;
        lives--;
        updateHUD();
        if (lives <= 0) {
          endGame(false);
          return;
        }
      }
    }
    alienBullets = alienBullets.filter(b => !b.hit);

    // aliens reaching bottom
    for (const a of aliveAliens()) {
      if (a.y + a.h >= player.y) {
        endGame(false);
        return;
      }
    }

    // wave clear
    if (aliveAliens().length === 0) {
      nextWave();
    }
  }

  function endGame(won) {
    gameOver = true;
    msgEl.textContent = (won ? 'You win! ' : 'Game Over — ') + 'Press R to restart';
    cancelAnimationFrame(rafId);
  }

  function draw() {
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, W, H);

    // stars
    ctx.fillStyle = '#1c2030';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 37) % W;
      const sy = (i * 91) % H;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // player
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.fillRect(player.x + player.w / 2 - 3, player.y - 8, 6, 8);

    // aliens
    for (const a of aliens) {
      if (!a.alive) continue;
      ctx.fillStyle = a.color;
      ctx.fillRect(a.x, a.y, a.w, a.h);
      ctx.fillStyle = '#05060a';
      ctx.fillRect(a.x + 6, a.y + 5, 4, 4);
      ctx.fillRect(a.x + a.w - 10, a.y + 5, 4, 4);
    }

    // bullets
    ctx.fillStyle = '#facc15';
    playerBullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));
    ctx.fillStyle = '#f472b6';
    alienBullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));
  }

  let lastTime;
  function loop(time) {
    if (gameOver || paused) return;
    if (lastTime === undefined) lastTime = time;
    const dt = time - lastTime;
    lastTime = time;
    update(dt);
    if (!gameOver) {
      draw();
      rafId = requestAnimationFrame(loop);
    }
  }

  document.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (gameOver && e.key.toLowerCase() === 'r') { restart(); return; }
    if (e.key.toLowerCase() === 'p' && !gameOver) {
      paused = !paused;
      msgEl.textContent = paused ? 'Paused' : '';
      if (!paused) { lastTime = undefined; rafId = requestAnimationFrame(loop); }
      return;
    }
    keys[e.key] = true;
  });

  document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
  });

  restart();
})();
