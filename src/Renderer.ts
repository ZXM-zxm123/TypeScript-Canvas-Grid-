import { Board } from './Board';
import { Cell, CellState, Theme } from './types';
import { GAME_CONFIG } from './constants';

export class Renderer {
  private _canvas: HTMLCanvasElement;
  private _ctx: CanvasRenderingContext2D;
  private _cellSize: number;
  private _theme: Theme;
  private _hoveredCell: { row: number; col: number } | null;

  constructor(canvas: HTMLCanvasElement) {
    this._canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to get 2D rendering context');
    }
    this._ctx = ctx;
    this._cellSize = GAME_CONFIG.cellSize;
    this._hoveredCell = null;
    this._theme = {
      name: 'classic',
      bgPrimary: '#f0f0f0',
      bgSecondary: '#ffffff',
      bgButton: '#e0e0e0',
      bgButtonHover: '#d0d0d0',
      bgButtonActive: '#c0c0c0',
      textPrimary: '#333333',
      textSecondary: '#666666',
      borderColor: '#999999',
      accentColor: '#4a90d9',
      cellHidden: '#c0c0c0',
      cellRevealed: '#e0e0e0',
      cellBorderLight: '#ffffff',
      cellBorderDark: '#808080',
      textColors: ['#0000ff', '#008000', '#ff0000', '#000080', '#800000', '#008080', '#000000', '#808080']
    };
  }

  public setTheme(theme: Theme): void {
    this._theme = theme;
  }

  public setCellSize(size: number): void {
    this._cellSize = size;
  }

  public resize(board: Board): void {
    this._canvas.width = board.width * this._cellSize;
    this._canvas.height = board.height * this._cellSize;
  }

  public getCellFromPosition(x: number, y: number): { row: number; col: number } | null {
    const col = Math.floor(x / this._cellSize);
    const row = Math.floor(y / this._cellSize);
    return { row, col };
  }

  public setHoveredCell(row: number, col: number): void {
    this._hoveredCell = { row, col };
  }

  public clearHoveredCell(): void {
    this._hoveredCell = null;
  }

  public render(board: Board): void {
    this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);
    
    const cells = board.getCells();
    for (let row = 0; row < cells.length; row++) {
      for (let col = 0; col < cells[row].length; col++) {
        this.drawCell(cells[row][col]);
      }
    }
  }

  private drawCell(cell: Cell): void {
    const x = cell.col * this._cellSize;
    const y = cell.row * this._cellSize;
    const isHovered = this._hoveredCell?.row === cell.row && this._hoveredCell?.col === cell.col;

    if (cell.state === CellState.Revealed) {
      this._ctx.fillStyle = this._theme.cellRevealed;
      this._ctx.fillRect(x, y, this._cellSize, this._cellSize);
      
      this._ctx.strokeStyle = this._theme.cellBorderDark;
      this._ctx.lineWidth = 1;
      this._ctx.strokeRect(x, y, this._cellSize, this._cellSize);

      if (cell.isMine) {
        this.drawMine(x, y);
      } else if (cell.adjacentMines > 0) {
        this.drawNumber(x, y, cell.adjacentMines);
      }
    } else {
      const bgColor = isHovered ? this._theme.cellRevealed : this._theme.cellHidden;
      this._ctx.fillStyle = bgColor;
      this._ctx.fillRect(x, y, this._cellSize, this._cellSize);

      this._ctx.fillStyle = this._theme.cellBorderLight;
      this._ctx.fillRect(x, y, this._cellSize, 2);
      this._ctx.fillRect(x, y, 2, this._cellSize);
      
      this._ctx.fillStyle = this._theme.cellBorderDark;
      this._ctx.fillRect(x, y + this._cellSize - 2, this._cellSize, 2);
      this._ctx.fillRect(x + this._cellSize - 2, y, 2, this._cellSize);

      if (cell.state === CellState.Flagged) {
        this.drawFlag(x, y);
      }
    }
  }

  private drawMine(x: number, y: number): void {
    const centerX = x + this._cellSize / 2;
    const centerY = y + this._cellSize / 2;
    const radius = this._cellSize * 0.3;

    this._ctx.fillStyle = '#000000';
    this._ctx.beginPath();
    this._ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this._ctx.fill();

    this._ctx.fillStyle = '#ffffff';
    this._ctx.beginPath();
    this._ctx.arc(centerX - radius * 0.3, centerY - radius * 0.3, radius * 0.2, 0, Math.PI * 2);
    this._ctx.fill();
  }

  private drawFlag(x: number, y: number): void {
    const centerX = x + this._cellSize / 2;
    const centerY = y + this._cellSize / 2;

    this._ctx.fillStyle = '#000000';
    this._ctx.fillRect(centerX - 1, y + 4, 2, this._cellSize - 8);

    this._ctx.fillStyle = '#ff0000';
    this._ctx.beginPath();
    this._ctx.moveTo(centerX, y + 4);
    this._ctx.lineTo(centerX + 8, y + 10);
    this._ctx.lineTo(centerX, y + 16);
    this._ctx.closePath();
    this._ctx.fill();
  }

  private drawNumber(x: number, y: number, count: number): void {
    const centerX = x + this._cellSize / 2;
    const centerY = y + this._cellSize / 2;

    this._ctx.fillStyle = this._theme.textColors[count - 1] || '#000000';
    this._ctx.font = `bold ${this._cellSize * 0.6}px Arial`;
    this._ctx.textAlign = 'center';
    this._ctx.textBaseline = 'middle';
    this._ctx.fillText(count.toString(), centerX, centerY + 1);
  }
}
