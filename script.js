const boardElement = document.getElementById('board');
const statusElement = document.getElementById('status');
const resetButton = document.getElementById('resetButton');
const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let gameState = Array(9).fill(null);
let gameActive = true;
const humanPlayer = 'X';
const aiPlayer = 'O';
const difficultySelect = document.getElementById('difficultySelect');
let difficulty = difficultySelect ? difficultySelect.value : 'normal';
const modeSelector = document.querySelector('.mode-selector');

function handleCellClick(event) {
  const cell = event.target;
  const index = Number(cell.dataset.index);
  if (!gameActive || gameState[index] !== null) {
    return;
  }

  makeMove(cell, index, humanPlayer);

  if (gameActive) {
    window.setTimeout(aiTurn, 240);
  }
}

function makeMove(cell, index, player) {
  gameState[index] = player;
  cell.textContent = player;
  cell.disabled = true;
  const result = checkWinner(gameState);
  if (result) {
    endGame(result);
  } else if (gameState.every((square) => square !== null)) {
    endGame({ winner: null, line: null });
  } else {
    statusElement.textContent = player === humanPlayer ? 'AI is thinking…' : 'Your turn: X';
  }
}

function aiTurn() {
  if (!gameActive) return;
  let bestMove;
  if (difficulty === 'easy') {
    bestMove = chooseRandomMove(gameState);
  } else if (difficulty === 'normal') {
    bestMove = Math.random() < 0.5 ? chooseRandomMove(gameState) : minimax(gameState, aiPlayer).index;
  } else {
    bestMove = minimax(gameState, aiPlayer).index;
  }
  const cell = boardElement.querySelector(`[data-index='${bestMove}']`);
  makeMove(cell, bestMove, aiPlayer);
}

function chooseRandomMove(board) {
  const availableIndices = board
    .map((value, index) => (value === null ? index : null))
    .filter((value) => value !== null);
  return availableIndices[Math.floor(Math.random() * availableIndices.length)];
}

function updateDifficultyTheme() {
  if (!modeSelector) return;
  modeSelector.classList.remove('easy', 'normal', 'hard');
  modeSelector.classList.add(difficulty);
}

function checkWinner(board) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return null;
}

function endGame(result) {
  gameActive = false;
  if (result.winner === humanPlayer) {
    statusElement.textContent = 'You win! 🎉';
  } else if (result.winner === aiPlayer) {
    statusElement.textContent = 'AI wins. Try again!';
  } else {
    statusElement.textContent = 'Draw. Nice game!';
  }
  if (result.line) {
    highlightWinningLine(result.line);
  }
}

function highlightWinningLine(line) {
  line.forEach((index) => {
    const cell = boardElement.querySelector(`[data-index='${index}']`);
    if (cell) {
      cell.style.background = '#22c55e33';
    }
  });
}

function minimax(board, player) {
  const availableIndices = board
    .map((value, index) => (value === null ? index : null))
    .filter((value) => value !== null);

  const winner = checkWinner(board);
  if (winner && winner.winner === humanPlayer) {
    return { score: -10 };
  }
  if (winner && winner.winner === aiPlayer) {
    return { score: 10 };
  }
  if (availableIndices.length === 0) {
    return { score: 0 };
  }

  const moves = [];

  for (const index of availableIndices) {
    const move = { index };
    board[index] = player;

    const result = minimax(board, player === aiPlayer ? humanPlayer : aiPlayer);
    move.score = result.score;

    board[index] = null;
    moves.push(move);
  }

  let bestMove;
  if (player === aiPlayer) {
    let bestScore = -Infinity;
    for (const move of moves) {
      if (move.score > bestScore) {
        bestScore = move.score;
        bestMove = move;
      }
    }
  } else {
    let bestScore = Infinity;
    for (const move of moves) {
      if (move.score < bestScore) {
        bestScore = move.score;
        bestMove = move;
      }
    }
  }

  return bestMove;
}

function resetGame() {
  gameState = Array(9).fill(null);
  gameActive = true;
  statusElement.textContent = 'Your turn: X';
  boardElement.querySelectorAll('.cell').forEach((cell) => {
    cell.textContent = '';
    cell.disabled = false;
    cell.style.background = '';
  });
}

boardElement.querySelectorAll('.cell').forEach((cell) => {
  cell.addEventListener('click', handleCellClick);
});
resetButton.addEventListener('click', resetGame);
if (difficultySelect) {
  difficultySelect.addEventListener('change', (event) => {
    difficulty = event.target.value;
    updateDifficultyTheme();
  });
}
updateDifficultyTheme();
