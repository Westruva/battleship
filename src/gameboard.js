import Ship from "./ship.js";

class Gameboard {
	constructor() {
		this.board = Array(10)
			.fill(null)
			.map(() => Array(10).fill(null));
		this.ships = [];
	}

	placeShip(ship, x, y, isHorizontal) {
		if (this.canPlaceShip(ship.length, x, y, isHorizontal)) {
			for (let i = 0; i < ship.length; i++) {
				if (isHorizontal) {
					this.board[y][x + i] = ship;
				} else {
					this.board[y + i][x] = ship;
				}
			}
			this.ships.push(ship);
			return true;
		}
		return false;
	}

	canPlaceShip(length, x, y, isHorizontal) {
		if (isHorizontal) {
			if (x + length > 10) return false;
			for (let i = 0; i < length; i++) {
				if (this.board[y][x + i] !== null) return false;
			}
		} else {
			if (y + length > 10) return false;
			for (let i = 0; i < length; i++) {
				if (this.board[y + i][x] !== null) return false;
			}
		}
		return true;
	}

	receiveAttack(x, y) {
		const ship = this.board[y][x];
		if (ship) {
			ship.hit();
			this.board[y][x] = "hit";
			return "hit";
		} else {
			this.board[y][x] = "miss";
			return "miss";
		}
	}

	allShipsSunk() {
		return this.ships.every((ship) => ship.isSunk());
	}
}

export default Gameboard;
