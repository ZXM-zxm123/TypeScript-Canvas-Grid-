import { CellState } from './types.js';

export class Board {
  constructor(difficulty) {
    this._width = difficulty.width;
    this._height = difficulty.height;
    this._mines = difficulty.mines;
    this._revealedCount = 0;
    this._flaggedCount = 0;
    this._initialized = false;
    this._cells = this.createEmptyBoard();
  }

  createEmptyBoard() {
    const board = [];
    for (let row = 0; row < this._height; row++) {
      const rowCells = [];
      for (let col = 0; col < this._width; col++) {
        rowCells.push({
          row,
          col,
          isMine: false,
          adjacentMines: 0,
          state: CellState.Hidden
        });
      }
      board.push(rowCells);
    }
    return board;
  }

  placeMines(excludeRow, excludeCol) {
    let minesPlaced = 0;
    const totalCells = this._width * this._height;
    const maxAttempts = totalCells * 10;
    let attempts = 0;

    while (minesPlaced < this._mines && attempts < maxAttempts) {
      const row = Math.floor(Math.random() * this._height);
      const col = Math.floor(Math.random() * this._width);

      if (this.isValidCell(row, col) && 
          !this._cells[row][col].isMine && 
          !(row === excludeRow && col === excludeCol)) {
        this._cells[row][col].isMine = true;
        minesPlaced++;
      }
      attempts++;
    }

    this.calculateAdjacentMines();
  }

  calculateAdjacentMines() {
    for (let row = 0; row < this._height; row++) {
      for (let col = 0; col < this._width; col++) {
        if (!this._cells[row][col].isMine) {
          this._cells[row][col].adjacentMines = this.countAdjacentMines(row, col);
        }
      }
    }
  }

  countAdjacentMines(row, col) {
    let count = 0;
    this.forEachNeighbor(row, col, (neighborRow, neighborCol) => {
      if (this._cells[neighborRow][neighborCol].isMine) {
        count++;
      }
    });
    return count;
  }

  forEachNeighbor(row, col, callback) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const newRow = row + dr;
        const newCol = col + dc;
        if (this.isValidCell(newRow, newCol)) {
          callback(newRow, newCol);
        }
      }
    }
  }

  isValidCell(row, col) {
    return row >= 0 && row < this._height && col >= 0 && col < this._width;
  }

  initialize(excludeRow, excludeCol) {
    if (this._initialized) return;
    this.placeMines(excludeRow, excludeCol);
    this._initialized = true;
  }

  revealCell(row, col) {
    if (!this.isValidCell(row, col)) return false;
    
    const cell = this._cells[row][col];
    if (cell.state !== CellState.Hidden) return false;

    cell.state = CellState.Revealed;
    this._revealedCount++;

    if (cell.isMine) {
      return true;
    }

    if (cell.adjacentMines === 0) {
      this.revealEmptyRegion(row, col);
    }

    return false;
  }

  revealEmptyRegion(startRow, startCol) {
    const queue = [[startRow, startCol]];
    const visited = new Set();

    while (queue.length > 0) {
      const [row, col] = queue.shift();
      const key = `${row},${col}`;
      
      if (visited.has(key)) continue;
      visited.add(key);

      this.forEachNeighbor(row, col, (neighborRow, neighborCol) => {
        const neighbor = this._cells[neighborRow][neighborCol];
        if (neighbor.state === CellState.Hidden) {
          neighbor.state = CellState.Revealed;
          this._revealedCount++;
          
          if (neighbor.adjacentMines === 0) {
            queue.push([neighborRow, neighborCol]);
          }
        }
      });
    }
  }

  toggleFlag(row, col) {
    if (!this.isValidCell(row, col)) return;
    
    const cell = this._cells[row][col];
    if (cell.state === CellState.Revealed) return;

    if (cell.state === CellState.Flagged) {
      cell.state = CellState.Hidden;
      this._flaggedCount--;
    } else if (cell.state === CellState.Hidden) {
      cell.state = CellState.Flagged;
      this._flaggedCount++;
    }
  }

  revealAllMines() {
    for (let row = 0; row < this._height; row++) {
      for (let col = 0; col < this._width; col++) {
        if (this._cells[row][col].isMine) {
          this._cells[row][col].state = CellState.Revealed;
        }
      }
    }
  }

  revealAllSafe() {
    for (let row = 0; row < this._height; row++) {
      for (let col = 0; col < this._width; col++) {
        if (!this._cells[row][col].isMine) {
          this._cells[row][col].state = CellState.Revealed;
        }
      }
    }
  }

  isWin() {
    const totalSafeCells = this._width * this._height - this._mines;
    return this._revealedCount === totalSafeCells;
  }

  getCell(row, col) {
    if (!this.isValidCell(row, col)) return null;
    return this._cells[row][col];
  }

  getCells() {
    return this._cells;
  }

  get width() {
    return this._width;
  }

  get height() {
    return this._height;
  }

  get mines() {
    return this._mines;
  }

  get flaggedCount() {
    return this._flaggedCount;
  }

  get revealedCount() {
    return this._revealedCount;
  }

  get initialized() {
    return this._initialized;
  }
}
