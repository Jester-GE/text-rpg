// Classic Tetris implementation - vanilla JS + canvas
(() => {
  const COLS = 10;
  const ROWS = 20;
  const CELL = 24;

  const boardCanvas = document.getElementById('board');
  const ctx = boardCanvas.getContext('2d');
  const nextCanvas = document.getElementById('next');
  const nctx = nextCanvas.getContext('2d');

  const scoreEl = document.getElementById('score');
  const linesEl = document.getElementById('lines');
  const levelEl = document.getElementById('level');
  const msgEl = document.getElementById('msg');
  const pauseBtn = document.getElementById('pauseBtn');

  const COLORS = {
    I: '#5eead4',
    O: '#facc15',
    T: '#c084fc',
    S: '#4ade80',
    Z: '#f87171',
    J: '#60a5fa',
    L: '#fb923c'
  };

  const SHAPES = {
    I: [
      [[0,1],[1,1],[2,1],[3,1]],
      [[2,0],[2,1],[2,2],[2,3]],
      [[0,2],[1,2],[2,2],[3,2]],
      [[1,0],[1,1],[1,2],[1,3]]
    ],
    O: [
      [[1,0],[2,0],[1,1],[2,1]],
      [[1,0],[2,0],[1,1],[2,1]],
      [[1,0],[2,0],[1,1],[2,1]],
      [[1,0],[2,0],[1,1],[2,1]]
    ],
    T: [
      [[1,0],[0,1],[1,1],[2,1]],
      [[1,0],[1,1],[2,1],[1,2]],
      [[0,1],[1,1],[2,1],[1,2]],
      [[1,0],[0,1],[1,1],[1,2]]
    ],
    S: [
      [[1,0],[2,0],[0,1],[1,1]],
      [[1,0],[1,1],[2,1],[2,2]],
      [[1,1],[2,1],[0,2],[1,2]],
      [[0,0],[0,1],[1,1],[1,2]]
    ],
    Z: [
      [[0,0],[1,0],[1,1],[2,1]],
      [[2,0],[1,1],[2,1],[1,2]],
      [[0,1],[1,1],[1,2],[2,2]],
      [[1,0],[0,1],[1,1],[0,2]]
    ],
    J: [
      [[0,0],[0,1],[1,1],[2,1]],
      [[1,0],[2,0],[1,1],[1,2]],
      [[0,1],[1,1],[2,1],[2,2]],
      [[1,0],[1,1],[0,2],[1,2]]
    ],
    L: [
      [[2,0],[0,1],[1,1],[2,1]],
      [[1,0],[1,1],[1,2],[2,2]],
      [[0,1],[1,1],[2,1],[0,2]],
      [[0,0],[1,0],[1,1],[1,2]]
    ]
  };

  const TYPES = Object.keys(SHAPES);

  let grid, current, next, score, lines, level, dropInterval, dropTimer;
  let gameOver, paused, rafId, lastTime;

  function newGrid() {
    return Array.from({length: ROWS}, () => Array(COLS).fill(null));
  }

  function randomPiece() {
    const type = TYPES[Math.floor(Math.random() * TYPES.length)];
    return { type, rotation: 0, x: 3, y: -1 };
  }

  function cells(piece) {
    return SHAPES[piece.type][piece.rotation].map(([cx, cy]) => [piece.x + cx, piece.y + cy]);
  }

  function collides(piece) {
    for (const [x, y] of cells(piece)) {
      if (x < 0 || x >= COLS || y >= ROWS) return true;
      if (y >= 0 && grid[y][x]) return true;
    }
    return false;
  }

  function merge(piece) {
    for (const [x, y] of cells(piece)) {
      if (y >= 0) grid[y][x] = piece.type;
    }
  }

  function rotate(piece, dir) {
    const r = { ...piece, rotation: (piece.rotation + dir + 4) % 4 };
    if (!collides(r)) return r;
    // wall kicks
    for (const dx of [-1, 1, -2, 2]) {
      const kicked = { ...r, x: r.x + dx };
      if (!collides(kicked)) return kicked;
    }
    return piece;
  }

  function clearLines() {
    let cleared = 0;
    outer:
    for (let y = ROWS - 1; y >= 0; y--) {
      for (let x = 0; x < COLS; x++) {
        if (!grid[y][x]) continue outer;
      }
      grid.splice(y, 1);
      grid.unshift(Array(COLS).fill(null));
      cleared++;
      y++;
    }
    if (cleared > 0) {
      const points = [0, 100, 300, 500, 800][cleared] * level;
      score += points;
      lines += cleared;
      level = 1 + Math.floor(lines / 10);
      dropInterval = Math.max(100, 800 - (level - 1) * 60);
      updateHUD();
    }
  }

  function updateHUD() {
    scoreEl.textContent = score;
    linesEl.textContent = lines;
    levelEl.textContent = level;
  }

  function spawn() {
    current = next || randomPiece();
    next = randomPiece();
    drawNext();
    if (collides(current)) {
      endGame();
    }
  }

  function endGame() {
    gameOver = true;
    msgEl.textContent = 'Game Over — press R to restart';
    cancelAnimationFrame(rafId);
  }

  function hardDrop() {
    while (!collides({ ...current, y: current.y + 1 })) current.y++;
    lockPiece();
  }

  function lockPiece() {
    merge(current);
    clearLines();
    spawn();
  }

  function tick(time) {
    if (paused || gameOver) return;
    if (lastTime === undefined) lastTime = time;
    const delta = time - lastTime;
    if (delta > dropInterval) {
      lastTime = time;
      const moved = { ...current, y: current.y + 1 };
      if (!collides(moved)) {
        current = moved;
      } else {
        lockPiece();
      }
    }
    render();
    rafId = requestAnimationFrame(tick);
  }

  function drawCell(c, x, y, color) {
    c.fillStyle = color;
    c.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1);
    c.fillStyle = 'rgba(255,255,255,0.15)';
    c.fillRect(x * CELL, y * CELL, CELL - 1, 3);
  }

  function render() {
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, boardCanvas.width, boardCanvas.height);

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (grid[y][x]) drawCell(ctx, x, y, COLORS[grid[y][x]]);
      }
    }

    // ghost piece
    let ghost = { ...current };
    while (!collides({ ...ghost, y: ghost.y + 1 })) ghost.y++;
    ctx.globalAlpha = 0.25;
    for (const [x, y] of cells(ghost)) {
      if (y >= 0) drawCell(ctx, x, y, COLORS[current.type]);
    }
    ctx.globalAlpha = 1;

    for (const [x, y] of cells(current)) {
      if (y >= 0) drawCell(ctx, x, y, COLORS[current.type]);
    }
  }

  function drawNext() {
    nctx.fillStyle = '#05060a';
    nctx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    const shape = SHAPES[next.type][0];
    const size = 20;
    const offsetX = next.type === 'I' ? 8 : 20;
    const offsetY = next.type === 'I' ? 20 : 8;
    for (const [cx, cy] of shape) {
      nctx.fillStyle = COLORS[next.type];
      nctx.fillRect(offsetX + cx * size, offsetY + cy * size, size - 1, size - 1);
    }
  }

  function restart() {
    grid = newGrid();
    score = 0; lines = 0; level = 1;
    dropInterval = 800;
    gameOver = false; paused = false;
    lastTime = undefined;
    msgEl.textContent = '';
    next = randomPiece();
    spawn();
    updateHUD();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('keydown', (e) => {
    if (gameOver) {
      if (e.key.toLowerCase() === 'r') restart();
      return;
    }
    if (e.key.toLowerCase() === 'p') {
      togglePause();
      return;
    }
    if (paused) return;

    switch (e.key) {
      case 'ArrowLeft': {
        const moved = { ...current, x: current.x - 1 };
        if (!collides(moved)) current = moved;
        e.preventDefault();
        break;
      }
      case 'ArrowRight': {
        const moved = { ...current, x: current.x + 1 };
        if (!collides(moved)) current = moved;
        e.preventDefault();
        break;
      }
      case 'ArrowDown': {
        const moved = { ...current, y: current.y + 1 };
        if (!collides(moved)) { current = moved; score += 1; updateHUD(); }
        e.preventDefault();
        break;
      }
      case 'ArrowUp':
      case 'x':
      case 'X':
        current = rotate(current, 1);
        e.preventDefault();
        break;
      case 'z':
      case 'Z':
        current = rotate(current, -1);
        e.preventDefault();
        break;
      case ' ':
        hardDrop();
        e.preventDefault();
        break;
    }
    render();
  });

  function togglePause() {
    if (gameOver) return;
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    msgEl.textContent = paused ? 'Paused' : '';
    if (!paused) {
      lastTime = undefined;
      rafId = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(rafId);
    }
  }

  pauseBtn.addEventListener('click', togglePause);

  restart();
})();
