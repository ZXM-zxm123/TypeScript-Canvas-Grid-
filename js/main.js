import { Game } from './Game.js';
import { Renderer } from './Renderer.js';
import { Storage } from './Storage.js';
import { GameState, DifficultyLevel } from './types.js';
import { THEMES, DIFFICULTY_PRESETS, GAME_CONFIG } from './constants.js';

class MinesweeperApp {
  constructor() {
    this._canvas = document.getElementById('game-canvas');
    this._mineCountEl = document.getElementById('mine-count');
    this._timerEl = document.getElementById('timer');
    this._modal = document.getElementById('game-over-modal');
    this._modalTitle = document.getElementById('modal-title');
    this._modalMessage = document.getElementById('modal-message');
    this._customSettings = document.getElementById('custom-settings');
    this._scoreList = document.getElementById('score-list');

    this._renderer = new Renderer(this._canvas);
    this._currentTheme = 'classic';
    this._currentDifficulty = DifficultyLevel.Easy;
    this._customDifficulty = { ...DIFFICULTY_PRESETS[DifficultyLevel.Custom] };

    this._game = new Game(DifficultyLevel.Easy);

    this.initialize();
  }

  initialize() {
    this.loadSavedSettings();
    this.setupEventListeners();
    this.updateUI();
    this.renderGame();
  }

  loadSavedSettings() {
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

  setupEventListeners() {
    this._canvas.addEventListener('click', this.handleCanvasClick.bind(this));
    this._canvas.addEventListener('contextmenu', this.handleCanvasRightClick.bind(this));
    this._canvas.addEventListener('mousemove', this.handleCanvasMouseMove.bind(this));
    this._canvas.addEventListener('mouseleave', this.handleCanvasMouseLeave.bind(this));

    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.target;
        const difficulty = target.dataset.difficulty;
        if (difficulty) {
          this.setDifficulty(difficulty);
        }
      });
    });

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.target;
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

  handleCanvasClick(e) {
    const rect = this._canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cell = this._renderer.getCellFromPosition(x, y);
    
    if (cell) {
      this._game.handleLeftClick(cell.row, cell.col);
      this.renderGame();
    }
  }

  handleCanvasRightClick(e) {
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

  handleCanvasMouseMove(e) {
    const rect = this._canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cell = this._renderer.getCellFromPosition(x, y);
    
    if (cell) {
      this._renderer.setHoveredCell(cell.row, cell.col);
      this.renderGame();
    }
  }

  handleCanvasMouseLeave() {
    this._renderer.clearHoveredCell();
    this.renderGame();
  }

  setDifficulty(difficulty) {
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.difficulty === difficulty) {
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

  loadCustomSettingsToForm() {
    const widthInput = document.getElementById('width');
    const heightInput = document.getElementById('height');
    const minesInput = document.getElementById('mines');

    widthInput.value = this._customDifficulty.width.toString();
    heightInput.value = this._customDifficulty.height.toString();
    minesInput.value = this._customDifficulty.mines.toString();
  }

  applyCustomSettings() {
    const widthInput = document.getElementById('width');
    const heightInput = document.getElementById('height');
    const minesInput = document.getElementById('mines');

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

  applyTheme(themeName) {
    if (!THEMES[themeName]) return;

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.theme === themeName) {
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

  startNewGame() {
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

  updateUI() {
    this.updateMineCount();
    this.updateTimer(this._game.elapsedTime);

    if (this._game.state === GameState.Won) {
      this.handleWin();
    } else if (this._game.state === GameState.Lost) {
      this.handleLoss();
    }
  }

  updateMineCount() {
    this._mineCountEl.textContent = this._game.remainingMines.toString().padStart(3, '0');
  }

  updateTimer(time) {
    this._timerEl.textContent = Math.min(time, 999).toString().padStart(3, '0');
  }

  handleWin() {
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

  handleLoss() {
    this._modalTitle.textContent = '💥 游戏结束';
    this._modalTitle.style.color = '#ff0000';
    this._modalMessage.textContent = '很遗憾，你踩到了地雷。再试一次吧！';
    this.showModal();
  }

  showModal() {
    this._modal.classList.add('visible');
  }

  hideModal() {
    this._modal.classList.remove('visible');
  }

  updateBestScores() {
    const scores = Storage.getBestScores();
    const difficulties = [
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

  renderGame() {
    this._renderer.render(this._game.board);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new MinesweeperApp();
});
