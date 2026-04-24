import { Cell, CellState, Difficulty } from './types';

export class Board {
  private _cells: Cell[][];
  private _width: number;
  private _height: number;
  private _mines: number;
  private _revealedCount: number;
  private _flaggedCount: number;
  private _initialized: boolean;

  constructor(difficulty: Difficulty) {
    this._width = difficulty.width;
    this._height = difficulty.height;
    this._mines = difficulty.mines;
    this._revealedCount = 0;
    this._flaggedCount = 0;
    this._initialized = false;
    this._cells = this.createEmptyBoard();
  }

  private createEmptyBoard(): Cell[][] {
    const board: Cell[][] = [];
    for (let row = 0; row < this._height; row++) {
      const rowCells: Cell[] = [];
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

  private placeMines(excludeRow: number, excludeCol: number): void {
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

  private calculateAdjacentMines(): void {
    for (let row = 0; row < this._height; row++) {
      for (let col = 0; col < this._width; col++) {
        if (!this._cells[row][col].isMine) {
          this._cells[row][col].adjacentMines = this.countAdjacentMines(row, col);
        }
      }
    }
  }

  private countAdjacentMines(row: number, col: number): number {
    let count = 0;
    this.forEachNeighbor(row, col, (neighborRow, neighborCol) => {
      if (this._cells[neighborRow][neighborCol].isMine) {
        count++;
      }
    });
    return count;
  }

  private forEachNeighbor(row: number, col: number, callback: (r: number, c: number) => void): void {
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

  private isValidCell(row: number, col: number): boolean {
    return row >= 0 && row < this._height && col >= 0 && col < this._width;
  }

  public initialize(excludeRow: number, excludeCol: number): void {
    if (this._initialized) return;
    this.placeMines(excludeRow, excludeCol);
    this._initialized = true;
  }

  public revealCell(row: number, col: number): boolean {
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

  private revealEmptyRegion(startRow: number, startCol: number): void {
    const queue: [number, number][] = [[startRow, startCol]];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const [row, col] = queue.shift()!;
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

  public toggleFlag(row: number, col: number): void {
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

  public revealAllMines(): void {
    for (let row = 0; row < this._height; row++) {
      for (let col = 0; col < this._width; col++) {
        if (this._cells[row][col].isMine) {
          this._cells[row][col].state = CellState.Revealed;
        }
      }
    }
  }

  public revealAllSafe(): void {
    for (let row = 0; row < this._height; row++) {
      for (let col = 0; col < this._width; col++) {
        if (!this._cells[row][col].isMine) {
          this._cells[row][col].state = CellState.Revealed;
        }
      }
    }
  }

  public isWin(): boolean {
    const totalSafeCells = this._width * this._height - this._mines;
    return this._revealedCount === totalSafeCells;
  }

  public getCell(row: number, col: number): Cell | null {
    if (!this.isValidCell(row, col)) return null;
    return this._cells[row][col];
  }

  public getCells(): Cell[][] {
    return this._cells;
  }

  public get width(): number {
    return this._width;
  }

  public get height(): number {
    return this._height;
  }

  public get mines(): number {
    return this._mines;
  }

  public get flaggedCount(): number {
    return this._flaggedCount;
  }

  public get revealedCount(): number {
    return this._revealedCount;
  }

  public get initialized(): boolean {
    return this._initialized;
  }
}
