export const SIZE = 10;
export const FLEET = [5, 4, 3, 3, 2];

export function createBoard() {
  return { ships: [], shots: new Map() };
}

function cellsFor(row, column, length, horizontal) {
  return Array.from({ length }, (_, i) => [row + (horizontal ? 0 : i), column + (horizontal ? i : 0)]);
}

export function placeFleet(board, random = Math.random) {
  for (const length of FLEET) {
    let cells;
    do {
      const row = Math.floor(random() * SIZE);
      const column = Math.floor(random() * SIZE);
      cells = cellsFor(row, column, length, random() < .5);
    } while (cells.some(([r, c]) => r >= SIZE || c >= SIZE ||
      board.ships.some(ship => ship.cells.some(([sr, sc]) => sr === r && sc === c))));
    board.ships.push({ cells, hits: new Set() });
  }
  return board;
}

export function fire(board, row, column) {
  const key = `${row},${column}`;
  if (board.shots.has(key)) return 'already-shot';
  const ship = board.ships.find(candidate => candidate.cells.some(([r, c]) => r === row && c === column));
  board.shots.set(key, Boolean(ship));
  if (!ship) return 'miss';
  ship.hits.add(key);
  return ship.hits.size === ship.cells.length ? 'sunk' : 'hit';
}

export function hasWon(board) {
  return board.ships.length > 0 && board.ships.every(ship => ship.hits.size === ship.cells.length);
}

let player;
let computer;
let gameOver = false;
const status = typeof document === 'undefined' ? null : document.querySelector('#status');

function renderBoard(element, board, hidden = false) {
  element.replaceChildren();
  for (let row = 0; row < SIZE; row++) for (let column = 0; column < SIZE; column++) {
    const key = `${row},${column}`;
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.setAttribute('aria-label', `${String.fromCharCode(65 + column)}${row + 1}`);
    const ship = board.ships.some(candidate => candidate.cells.some(([r, c]) => r === row && c === column));
    if (ship && !hidden) cell.classList.add('ship');
    if (board.shots.has(key)) cell.classList.add(board.shots.get(key) ? 'hit' : 'miss');
    if (hidden && !board.shots.has(key) || gameOver) cell.disabled = true;
    if (hidden && !gameOver) cell.addEventListener('click', () => takeTurn(row, column));
    element.appendChild(cell);
  }
}

function takeTurn(row, column) {
  const result = fire(computer, row, column);
  if (result === 'already-shot') return;
  if (hasWon(computer)) {
    gameOver = true;
      status.textContent = 'You win! All enemy ships have sunk.';
  } else {
    const open = Array.from({ length: SIZE * SIZE }, (_, i) => [Math.floor(i / SIZE), i % SIZE])
      .filter(([r, c]) => !player.shots.has(`${r},${c}`));
    fire(player, ...open[Math.floor(Math.random() * open.length)]);
      status.textContent = `${result === 'sunk' ? 'Ship sunk!' : result === 'hit' ? 'Hit!' : 'Miss.'} The computer has fired.`;
  }
  render();
}

function render() {
  renderBoard(document.querySelector('#player-board'), player);
  renderBoard(document.querySelector('#computer-board'), computer, true);
}

function newGame() {
  player = placeFleet(createBoard());
  computer = placeFleet(createBoard());
  gameOver = false;
  status.textContent = 'Your fleet is ready. Fire at the enemy fleet.';
  render();
}

if (typeof document !== 'undefined') {
  document.querySelector('#new-game').addEventListener('click', newGame);
  newGame();
}
