import Gameboard from "./gameboard.js";
import Ship from "./ship.js";

describe("Gameboard public methods", () => {
	test("placeShip places a ship on the board and stores it in ships", () => {
		const board = new Gameboard();
		const ship = new Ship(3);

		const result = board.placeShip(ship, 0, 0, true);

		expect(result).toBe(true);
		expect(board.board[0][0]).toBe(ship);
		expect(board.board[0][1]).toBe(ship);
		expect(board.board[0][2]).toBe(ship);
		expect(board.ships).toContain(ship);
	});

	test("canPlaceShip rejects out-of-bounds and overlapping placements", () => {
		const board = new Gameboard();
		const firstShip = new Ship(2);
		const secondShip = new Ship(2);
		const thirdShip = new Ship(2);

		board.placeShip(firstShip, 0, 0, true);

		expect(board.canPlaceShip(2, 0, 0, true)).toBe(false);
		expect(board.canPlaceShip(2, 9, 0, true)).toBe(false);
		expect(board.canPlaceShip(2, 1, 0, true)).toBe(false);
		expect(board.canPlaceShip(2, 0, 1, false)).toBe(true);
		expect(board.placeShip(secondShip, 0, 1, false)).toBe(true);
		expect(board.placeShip(thirdShip, 3, 3, true)).toBe(true);
	});

	test("receiveAttack marks a hit on a ship and a miss on empty water", () => {
		const board = new Gameboard();
		const ship = new Ship(2);

		board.placeShip(ship, 2, 3, true);

		expect(board.receiveAttack(2, 3)).toBe("hit");
		expect(board.board[3][2]).toBe("hit");
		expect(ship.hits).toBe(1);

		expect(board.receiveAttack(0, 0)).toBe("miss");
		expect(board.board[0][0]).toBe("miss");
	});

	test("allShipsSunk returns false until every ship is sunk", () => {
		const board = new Gameboard();
		const firstShip = new Ship(2);
		const secondShip = new Ship(1);

		board.placeShip(firstShip, 0, 0, true);
		board.placeShip(secondShip, 3, 3, false);

		expect(board.allShipsSunk()).toBe(false);

		firstShip.hit();
		firstShip.hit();
		secondShip.hit();

		expect(board.allShipsSunk()).toBe(true);
	});
});
