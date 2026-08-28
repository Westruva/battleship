import "./styles.css";
import Gameboard from "./gameboard.js";
import Ship from "./ship.js";

const app = document.getElementById("app");

if (!app) {
	throw new Error("App root element not found");
}

const BOARD_SIZE = 10;
const SHIP_LENGTHS = [5, 4, 3, 3, 2];

function randomInt(max) {
	return Math.floor(Math.random() * max);
}

function createShip(length) {
	return new Ship(length);
}

function randomizeBoard(board) {
	for (const length of SHIP_LENGTHS) {
		const ship = createShip(length);
		let placed = false;

		while (!placed) {
			const x = randomInt(BOARD_SIZE);
			const y = randomInt(BOARD_SIZE);
			const isHorizontal = Math.random() < 0.5;

			if (board.canPlaceShip(length, x, y, isHorizontal)) {
				board.placeShip(ship, x, y, isHorizontal);
				placed = true;
			}
		}
	}
}

function getCellState(board, x, y) {
	const cell = board.board[y][x];
	if (cell === "hit") return "hit";
	if (cell === "miss") return "miss";
	if (cell && cell !== null) return "ship";
	return "empty";
}

function buildBoardMarkup(board, isEnemyBoard = false, onCellClick = null) {
	const boardElement = document.createElement("div");
	boardElement.className = `board ${isEnemyBoard ? "enemy-board" : "player-board"}`;

	for (let y = 0; y < BOARD_SIZE; y++) {
		for (let x = 0; x < BOARD_SIZE; x++) {
			const cell = document.createElement("button");
			cell.type = "button";
			cell.className = "cell";
			cell.dataset.x = x;
			cell.dataset.y = y;
			const state = getCellState(board, x, y);
			cell.classList.add(state);

			if (isEnemyBoard && state !== "hit" && state !== "miss") {
				cell.addEventListener("click", () => onCellClick?.(x, y));
			} else if (isEnemyBoard) {
				cell.disabled = true;
			}

			boardElement.appendChild(cell);
		}
	}

	return boardElement;
}

function buildUI() {
	const wrapper = document.createElement("div");
	wrapper.className = "game-shell";

	const title = document.createElement("h1");
	title.textContent = "Battleship";
	wrapper.appendChild(title);

	const status = document.createElement("p");
	status.className = "status";
	status.textContent = "Your move. Pick a target on the enemy board.";
	wrapper.appendChild(status);

	const boards = document.createElement("div");
	boards.className = "boards";
	wrapper.appendChild(boards);

	const playerPanel = document.createElement("section");
	playerPanel.className = "panel";
	const playerLabel = document.createElement("h2");
	playerLabel.textContent = "Your fleet";
	playerPanel.appendChild(playerLabel);
	boards.appendChild(playerPanel);

	const enemyPanel = document.createElement("section");
	enemyPanel.className = "panel";
	const enemyLabel = document.createElement("h2");
	enemyLabel.textContent = "Enemy waters";
	enemyPanel.appendChild(enemyLabel);
	boards.appendChild(enemyPanel);

	const controls = document.createElement("div");
	controls.className = "controls";
	const restartButton = document.createElement("button");
	restartButton.type = "button";
	restartButton.className = "primary-button";
	restartButton.textContent = "Restart game";
	controls.appendChild(restartButton);
	wrapper.appendChild(controls);

	app.appendChild(wrapper);

	return { status, playerPanel, enemyPanel, restartButton };
}

function initGame() {
	const { status, playerPanel, enemyPanel, restartButton } = buildUI();

	const state = {
		playerBoard: new Gameboard(),
		enemyBoard: new Gameboard(),
		gameOver: false,
		playerTurn: true,
		aiTargets: [],
		aiTargetLine: [],
	};

	const getValidMoves = () => {
		const moves = [];
		for (let y = 0; y < BOARD_SIZE; y++) {
			for (let x = 0; x < BOARD_SIZE; x++) {
				const cell = state.playerBoard.board[y][x];
				if (cell !== "hit" && cell !== "miss") {
					moves.push({ x, y });
				}
			}
		}
		return moves;
	};

	const getAdjacentTargets = (x, y) => {
		const neighbors = [
			{ x: x + 1, y },
			{ x: x - 1, y },
			{ x, y: y + 1 },
			{ x, y: y - 1 },
		];

		return neighbors.filter(
			({ x: nx, y: ny }) =>
				nx >= 0 &&
				nx < BOARD_SIZE &&
				ny >= 0 &&
				ny < BOARD_SIZE &&
				state.playerBoard.board[ny][nx] !== "hit" &&
				state.playerBoard.board[ny][nx] !== "miss",
		);
	};

	const chooseAiTarget = () => {
		const hitCells = [];
		for (let y = 0; y < BOARD_SIZE; y++) {
			for (let x = 0; x < BOARD_SIZE; x++) {
				if (state.playerBoard.board[y][x] === "hit") {
					hitCells.push({ x, y });
				}
			}
		}

		if (hitCells.length > 0) {
			const activeTarget = hitCells.find(({ x, y }) => {
				const neighbors = getAdjacentTargets(x, y);
				return neighbors.length > 0;
			});

			if (activeTarget) {
				const adjacent = getAdjacentTargets(
					activeTarget.x,
					activeTarget.y,
				);
				if (adjacent.length > 0) {
					return adjacent[randomInt(adjacent.length)];
				}
			}
		}

		if (state.aiTargetLine.length > 0) {
			const nextTarget = state.aiTargetLine.shift();
			if (
				nextTarget &&
				state.playerBoard.board[nextTarget.y][nextTarget.x] !== "hit" &&
				state.playerBoard.board[nextTarget.y][nextTarget.x] !== "miss"
			) {
				return nextTarget;
			}
		}

		const moves = getValidMoves();
		if (moves.length === 0) {
			return null;
		}
		return moves[randomInt(moves.length)];
	};

	const refreshBoards = () => {
		playerPanel.querySelector(".board")?.remove();
		enemyPanel.querySelector(".board")?.remove();

		playerPanel.appendChild(buildBoardMarkup(state.playerBoard, false));

		enemyPanel.appendChild(
			buildBoardMarkup(state.enemyBoard, true, (x, y) => {
				if (!state.playerTurn || state.gameOver) return;
				if (
					state.enemyBoard.board[y][x] === "hit" ||
					state.enemyBoard.board[y][x] === "miss"
				) {
					return;
				}

				const result = state.enemyBoard.receiveAttack(x, y);
				status.textContent =
					result === "hit"
						? `Direct hit at ${x + 1},${y + 1}!`
						: `Miss at ${x + 1},${y + 1}.`;

				if (state.enemyBoard.allShipsSunk()) {
					state.gameOver = true;
					status.textContent = "You won!";
					refreshBoards();
					return;
				}

				state.playerTurn = false;
				refreshBoards();
				setTimeout(aiTurn, 400);
			}),
		);
	};

	const aiTurn = () => {
		if (state.gameOver) return;

		const target = chooseAiTarget();
		if (!target) {
			state.gameOver = true;
			status.textContent = "No valid targets remain.";
			return;
		}

		const result = state.playerBoard.receiveAttack(target.x, target.y);
		if (result === "hit") {
			state.aiTargets.push(target);
			const neighbors = getAdjacentTargets(target.x, target.y);
			state.aiTargetLine = neighbors;
			status.textContent = `Enemy hit your fleet at ${target.x + 1},${target.y + 1}!`;
		} else {
			status.textContent = `Enemy missed at ${target.x + 1},${target.y + 1}.`;
		}

		if (state.playerBoard.allShipsSunk()) {
			state.gameOver = true;
			status.textContent = "Computer won this round.";
			refreshBoards();
			return;
		}

		state.playerTurn = true;
		refreshBoards();
	};

	restartButton.addEventListener("click", () => {
		app.innerHTML = "";
		initGame();
	});

	randomizeBoard(state.playerBoard);
	randomizeBoard(state.enemyBoard);
	refreshBoards();
}

initGame();
