// Tic-Tac-Toe - vanilla JS, 2 player or vs simple unbeatable-ish computer
(() => {
  const boardEl = document.getElementById('board');
  const msgEl = document.getElementById('msg');
  const resetBtn = document.getElementById('resetBtn');
  const mode2pBtn = document.getElementById('mode2p');
  const modeCPUBtn = document.getElementById('modeCPU');
  const xWinsEl = document.getElementById('xWins');
  const oWinsEl = document.getElementById('oWins');
  const drawsEl = document.getElementById('draws');

  const WIN_LINES = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  let board, current, finished, vsCPU;
  let xWins = 0, oWins = 0, draws = 0;

  function init() {
    board = Array(9).fill(null);
    current = 'X';
    finished = false;
    render();
    msgEl.textContent = "X's turn";
  }

  function render() {
    boardEl.innerHTML = '';
    board.forEach((val, i) => {
      const cell = document.createElement('div');
      cell.className = 'ttt-cell' + (val ? ' ' + val.toLowerCase() : '');
      cell.textContent = val || '';
      cell.addEventListener('click', () => handleMove(i));
      boardEl.appendChild(cell);
    });
  }

  function checkWinner(b) {
    for (const [a, c, d] of WIN_LINES) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    if (b.every(v => v)) return 'draw';
    return null;
  }

  function handleMove(i) {
    if (finished || board[i]) return;
    if (vsCPU && current === 'O') return; // block manual O clicks in CPU mode
    place(i, current);
  }

  function place(i, mark) {
    board[i] = mark;
    render();
    const result = checkWinner(board);
    if (result) {
      finish(result);
      return;
    }
    current = current === 'X' ? 'O' : 'X';
    msgEl.textContent = current + "'s turn";
    if (vsCPU && current === 'O' && !finished) {
      setTimeout(cpuMove, 400);
    }
  }

  function finish(result) {
    finished = true;
    if (result === 'draw') {
      msgEl.textContent = "It's a draw!";
      draws++;
      drawsEl.textContent = draws;
    } else {
      msgEl.textContent = result + ' wins!';
      if (result === 'X') { xWins++; xWinsEl.textContent = xWins; }
      else { oWins++; oWinsEl.textContent = oWins; }
    }
  }

  // Simple AI: win if possible, block if needed, else take center/corner/random
  function cpuMove() {
    if (finished) return;
    const empty = board.map((v, i) => v ? null : i).filter(v => v !== null);

    function tryFind(mark) {
      for (const i of empty) {
        const copy = [...board];
        copy[i] = mark;
        if (checkWinner(copy) === mark) return i;
      }
      return null;
    }

    let move = tryFind('O');
    if (move === null) move = tryFind('X');
    if (move === null && board[4] === null) move = 4;
    if (move === null) {
      const corners = [0, 2, 6, 8].filter(i => board[i] === null);
      if (corners.length) move = corners[Math.floor(Math.random() * corners.length)];
    }
    if (move === null) {
      move = empty[Math.floor(Math.random() * empty.length)];
    }
    place(move, 'O');
  }

  resetBtn.addEventListener('click', init);

  mode2pBtn.addEventListener('click', () => {
    vsCPU = false;
    mode2pBtn.classList.add('active');
    modeCPUBtn.classList.remove('active');
    init();
  });

  modeCPUBtn.addEventListener('click', () => {
    vsCPU = true;
    modeCPUBtn.classList.add('active');
    mode2pBtn.classList.remove('active');
    init();
  });

  vsCPU = false;
  init();
})();
