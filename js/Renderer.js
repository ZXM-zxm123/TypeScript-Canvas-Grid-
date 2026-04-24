import { CellState } from './types.js';
import { GAME_CONFIG } from './constants.js';

export class Renderer {
  constructor(canvas) {
    console.log('Renderer constructor called with canvas:', canvas);
    
    this._canvas = canvas;
    
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Unable to get 2D rendering context');
      }
      this._ctx = ctx;
      console.log('2D context obtained successfully');
    } catch (error) {
      console.error('Error getting canvas context:', error);
      throw error;
    }
    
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
    
    console.log('Renderer initialized successfully');
  }

  setTheme(theme) {
    console.log('Setting theme:', theme.name);
    this._theme = theme;
  }

  setCellSize(size) {
    this._cellSize = size;
  }

  resize(board) {
    console.log('Resizing renderer for board:', board.width, 'x', board.height);
    console.log('Cell size:', this._cellSize);
    
    const width = board.width * this._cellSize;
    const height = board.height * this._cellSize;
    
    console.log('Canvas dimensions:', width, 'x', height);
    
    this._canvas.width = width;
    this._canvas.height = height;
    
    console.log('Canvas resized successfully');
    console.log('Canvas actual width:', this._canvas.width, 'height:', this._canvas.height);
  }

  getCellFromPosition(x, y) {
    const col = Math.floor(x / this._cellSize);
    const row = Math.floor(y / this._cellSize);
    return { row, col };
  }

  setHoveredCell(row, col) {
    this._hoveredCell = { row, col };
  }

  clearHoveredCell() {
    this._hoveredCell = null;
  }

  render(board) {
    console.log('Rendering board...');
    
    try {
      if (!this._ctx) {
        console.error('Canvas context is null, cannot render');
        return;
      }
      
      this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);
      
      const cells = board.getCells();
      console.log('Board cells:', cells.length, 'rows,', cells[0]?.length || 0, 'columns');
      
      let renderedCount = 0;
      for (let row = 0; row < cells.length; row++) {
        for (let col = 0; col < cells[row].length; col++) {
          this.drawCell(cells[row][col]);
          renderedCount++;
        }
      }
      
      console.log('Total cells rendered:', renderedCount);
      console.log('Rendering complete!');
    } catch (error) {
      console.error('Error during rendering:', error);
    }
  }

  drawCell(cell) {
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

  drawMine(x, y) {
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

  drawFlag(x, y) {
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

  drawNumber(x, y, count) {
    const centerX = x + this._cellSize / 2;
    const centerY = y + this._cellSize / 2;

    this._ctx.fillStyle = this._theme.textColors[count - 1] || '#000000';
    this._ctx.font = `bold ${this._cellSize * 0.6}px Arial`;
    this._ctx.textAlign = 'center';
    this._ctx.textBaseline = 'middle';
    this._ctx.fillText(count.toString(), centerX, centerY + 1);
  }
}
