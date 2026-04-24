import { Game } from './Game';
import { Renderer } from './Renderer';
import { Storage } from './Storage';
import { GameState, DifficultyLevel } from './types';
import { THEMES, DIFFICULTY_PRESETS, GAME_CONFIG } from './constants';

class MinesweeperApp {
  private _game: Game;
  private _renderer: Renderer;
  private _canvas: HTMLCanvasElement;
  private _mineCountEl: HTMLElement;
  private _timerEl: HTMLElement;
  private _modal: HTMLElement;
  private _modalTitle: HTMLElement;
  private _modalMessage: HTMLElement;
  private _customSettings: HTMLElement;
  private _scoreList: HTMLElement;
  private _currentTheme: string;
  private _currentDifficulty: DifficultyLevel;
  private _customDifficulty: { width: number; height: number; mines: number };

  constructor() {
    this._canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this._mineCountEl = document.getElementById('mine-count') as HTMLElement;
    this._timerEl = document.getElementById('timer') as HTMLElement;
    this._modal = document.getElementById('game-over-modal') as HTMLElement;
    this._modalTitle = document.getElementById('modal-title') as HTMLElement;
    this._modalMessage = document.getElementById('modal-message') as HTMLElement;
    this._customSettings = document.getElementById('custom-settings') as HTMLElement;
    this._scoreList = document.getElementById('score-list') as HTMLElement;

    this._renderer = new Renderer(this._canvas);
    this._currentTheme = 'classic';
    this._currentDifficulty = DifficultyLevel.Easy;
    this._customDifficulty = { ...DIFFICULTY_PRESETS[DifficultyLevel.Custom] };

    this._game = new Game(DifficultyLevel.Easy);

    this.initialize();
  }

  private initialize(): void {
    this.loadSavedSettings();
    this.setupEventListeners();
    this.updateUI();
    this.renderGame();
  }

  private loadSavedSettings(): void {
    const savedTheme = Storage.getSavedTheme();
    if (savedTheme && THEMES[savedTheme]) {
      this._currentTheme = savedTheme;
    }

    const savedCustom = Storage.getSavedCustomDifficulty();
    if (savedCustom) {
      this._customDifficulty = savedCustom;
    }

    this.applyTheme(this._currentTheme);
    this.updateBestScores();
  }

  private setupEventListeners(): void {
    this._canvas.addEventListener('click', this.handleCanvasClick.bind(this));
    this._canvas.addEventListener('contextmenu', this.handleCanvasRightClick.bind(this));
    this._canvas.addEventListener('mousemove', this.handleCanvasMouseMove.bind(this));
    this._canvas.addEventListener('mouseleave', this.handleCanvasMouseLeave.bind(this));

    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const difficulty = target.dataset.difficulty as DifficultyLevel;
        if (difficulty) {
          this.setDifficulty(difficulty);
        }
      });
    });

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const theme = target.dataset.theme;
        if (theme) {
          this.applyTheme(theme);
        }
      });
    });

    document.getElementById('apply-custom')?.addEventListener('click', () => {
      this.applyCustomSettings();
    });

    document.getElementById('new-game-btn')?.addEventListener('click', () => {
      this.startNewGame();
    });

    document.getElementById('restart-btn')?.addEventListener('click', () => {
      this.hideModal();
      this.startNewGame();
    });

    document.getElementById('close-modal-btn')?.addEventListener('click', () => {
      this.hideModal();
    });

    this._modal.addEventListener('click', (e) => {
      if (e.target === this._modal) {
        this.hideModal();
      }
    });
  }

  private handleCanvasClick(e: MouseEvent): void {
    const rect = this._canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cell = this._renderer.getCellFromPosition(x, y);
    
    if (cell) {
      this._game.handleLeftClick(cell.row, cell.col);
      this.renderGame();
    }
  }

  private handleCanvasRightClick(e: MouseEvent): void {
    e.preventDefault();
    const rect = this._canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cell = this._renderer.getCellFromPosition(x, y);
    
    if (cell) {
      this._game.handleRightClick(cell.row, cell.col);
      this.renderGame();
    }
  }

  private handleCanvasMouseMove(e: MouseEvent): void {
    const rect = this._canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cell = this._renderer.getCellFromPosition(x, y);
    
    if (cell) {
      this._renderer.setHoveredCell(cell.row, cell.col);
      this.renderGame();
    }
  }

  private handleCanvasMouseLeave(): void {
    this._renderer.clearHoveredCell();
    this.renderGame();
  }

  private setDifficulty(difficulty: DifficultyLevel): void {
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.classList.remove('active');
      if ((btn as HTMLElement).dataset.difficulty === difficulty) {
        btn.classList.add('active');
      }
    });

    if (difficulty === DifficultyLevel.Custom) {
      this._customSettings.classList.add('visible');
      this.loadCustomSettingsToForm();
    } else {
      this._customSettings.classList.remove('visible');
    }

    this._currentDifficulty = difficulty;
    this.startNewGame();
  }

  private loadCustomSettingsToForm(): void {
    const widthInput = document.getElementById('width') as HTMLInputElement;
    const heightInput = document.getElementById('height') as HTMLInputElement;
    const minesInput = document.getElementById('mines') as HTMLInputElement;

    widthInput.value = this._customDifficulty.width.toString();
    heightInput.value = this._customDifficulty.height.toString();
    minesInput.value = this._customDifficulty.mines.toString();
  }

  private applyCustomSettings(): void {
    const widthInput = document.getElementById('width') as HTMLInputElement;
    const heightInput = document.getElementById('height') as HTMLInputElement;
    const minesInput = document.getElementById('mines') as HTMLInputElement;

    let width = parseInt(widthInput.value) || 9;
    let height = parseInt(heightInput.value) || 9;
    let mines = parseInt(minesInput.value) || 10;

    width = Math.max(9, Math.min(GAME_CONFIG.maxCustomWidth, width));
    height = Math.max(9, Math.min(GAME_CONFIG.maxCustomHeight, height));
    
    const maxMines = Math.floor(width * height * GAME_CONFIG.maxCustomMinesRatio);
    mines = Math.max(1, Math.min(maxMines, mines));

    this._customDifficulty = { width, height, mines };
    Storage.saveCustomDifficulty(this._customDifficulty);

    widthInput.value = width.toString();
    heightInput.value = height.toString();
    minesInput.value = mines.toString();

    this.startNewGame();
  }

  private applyTheme(themeName: string): void {
    if (!THEMES[themeName]) return;

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.classList.remove('active');
      if ((btn as HTMLElement).dataset.theme === themeName) {
        btn.classList.add('active');
      }
    });

    document.body.classList.remove('theme-dark', 'theme-high-contrast');
    if (themeName === 'dark') {
      document.body.classList.add('theme-dark');
    } else if (themeName === 'high-contrast') {
      document.body.classList.add('theme-high-contrast');
    }

    this._currentTheme = themeName;
    this._renderer.setTheme(THEMES[themeName]);
    Storage.saveTheme(themeName);
    this.renderGame();
  }

  private startNewGame(): void {
    if (this._currentDifficulty === DifficultyLevel.Custom) {
      this._game.startNewGame(this._currentDifficulty, this._customDifficulty);
    } else {
      this._game.startNewGame(this._currentDifficulty);
    }
    
    this._game.onStateChange(() => this.updateUI());
    this._game.onTimeUpdate((time) => this.updateTimer(time));
    
    this._renderer.resize(this._game.board);
    this.updateUI();
    this.renderGame();
    this.hideModal();
  }

  private updateUI(): void {
    this.updateMineCount();
    this.updateTimer(this._game.elapsedTime);

    if (this._game.state === GameState.Won) {
      this.handleWin();
    } else if (this._game.state === GameState.Lost) {
      this.handleLoss();
    }
  }

  private updateMineCount(): void {
    this._mineCountEl.textContent = this._game.remainingMines.toString().padStart(3, '0');
  }

  private updateTimer(time: number): void {
    this._timerEl.textContent = Math.min(time, 999).toString().padStart(3, '0');
  }

  private handleWin(): void {
    const time = this._game.elapsedTime;
    const isNewRecord = Storage.saveBestScore(this._currentDifficulty, time);
    
    this._modalTitle.textContent = '🎉 恭喜胜利！';
    this._modalTitle.style.color = THEMES[this._currentTheme].accentColor;
    
    if (isNewRecord) {
      this._modalMessage.innerHTML = `用时: <strong>${time}</strong> 秒<br><span style="color: ${THEMES[this._currentTheme].accentColor};">🏆 新纪录！</span>`;
    } else {
      this._modalMessage.innerHTML = `用时: <strong>${time}</strong> 秒`;
    }
    
    this.showModal();
    this.updateBestScores();
  }

  private handleLoss(): void {
    this._modalTitle.textContent = '💥 游戏结束';
    this._modalTitle.style.color = '#ff0000';
    this._modalMessage.textContent = '很遗憾，你踩到了地雷。再试一次吧！';
    this.showModal();
  }

  private showModal(): void {
    this._modal.classList.add('visible');
  }

  private hideModal(): void {
    this._modal.classList.remove('visible');
  }

  private updateBestScores(): void {
    const scores = Storage.getBestScores();
    const difficulties: { level: DifficultyLevel; label: string }[] = [
      { level: DifficultyLevel.Easy, label: '初级' },
      { level: DifficultyLevel.Medium, label: '中级' },
      { level: DifficultyLevel.Hard, label: '高级' },
      { level: DifficultyLevel.Custom, label: '自定义' }
    ];

    this._scoreList.innerHTML = difficulties.map(({ level, label }) => {
      const score = scores[level];
      const scoreText = score !== null ? `${score}秒` : '--';
      return `
        <div class="score-item">
          <div class="score-label">${label}</div>
          <div class="score-value">${scoreText}</div>
        </div>
      `;
    }).join('');
  }

  private renderGame(): void {
    this._renderer.render(this._game.board);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new MinesweeperApp();
});
