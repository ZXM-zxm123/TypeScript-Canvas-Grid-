import { Game } from './Game.js';
import { Renderer } from './Renderer.js';
import { Storage } from './Storage.js';
import { GameState, DifficultyLevel } from './types.js';
import { THEMES, DIFFICULTY_PRESETS, GAME_CONFIG } from './constants.js';

class MinesweeperApp {
  constructor() {
    console.log('🚀 MinesweeperApp constructor started');
    
    try {
      this._canvas = document.getElementById('game-canvas');
      if (!this._canvas) {
        console.error('❌ Canvas element not found!');
        alert('错误：无法找到 Canvas 元素');
        return;
      }
      console.log('✅ Canvas element found:', this._canvas);
      
      this._mineCountEl = document.getElementById('mine-count');
      this._timerEl = document.getElementById('timer');
      this._modal = document.getElementById('game-over-modal');
      this._modalTitle = document.getElementById('modal-title');
      this._modalMessage = document.getElementById('modal-message');
      this._customSettings = document.getElementById('custom-settings');
      this._scoreList = document.getElementById('score-list');
      
      console.log('✅ DOM elements loaded:', {
        canvas: !!this._canvas,
        mineCount: !!this._mineCountEl,
        timer: !!this._timerEl,
        modal: !!this._modal
      });
      
      this._renderer = new Renderer(this._canvas);
      this._currentTheme = 'classic';
      this._currentDifficulty = DifficultyLevel.Easy;
      this._customDifficulty = { ...DIFFICULTY_PRESETS[DifficultyLevel.Custom] };
      
      console.log('✅ Renderer initialized');
      
      this._game = new Game(DifficultyLevel.Easy);
      
      console.log('✅ Game initialized');
      
      this._game.onStateChange(() => this.updateUI());
      this._game.onTimeUpdate((time) => this.updateTimer(time));
      
      console.log('✅ Event callbacks set');
      
      this.initialize();
      console.log('🎉 MinesweeperApp initialization complete');
    } catch (error) {
      console.error('❌ Error in MinesweeperApp constructor:', error);
      alert('错误：游戏初始化失败 - ' + error.message);
    }
  }

  initialize() {
    console.log('📝 Initializing game...');
    try {
      this.loadSavedSettings();
      console.log('✅ Saved settings loaded');
      
      this.setupEventListeners();
      console.log('✅ Event listeners set up');
      
      this._renderer.resize(this._game.board);
      console.log('✅ Renderer resized');
      
      this.updateUI();
      console.log('✅ UI updated');
      
      this.renderGame();
      console.log('✅ Game rendered');
      
      console.log('🎮 Game initialization complete!');
    } catch (error) {
      console.error('❌ Error during initialization:', error);
      alert('错误：初始化失败 - ' + error.message);
    }
  }

  loadSavedSettings() {
    try {
      const savedTheme = Storage.getSavedTheme();
      if (savedTheme && THEMES[savedTheme]) {
        this._currentTheme = savedTheme;
        console.log('✅ Loaded saved theme:', savedTheme);
      }

      const savedCustom = Storage.getSavedCustomDifficulty();
      if (savedCustom) {
        this._customDifficulty = savedCustom;
        console.log('✅ Loaded saved custom difficulty:', savedCustom);
      }

      this.applyTheme(this._currentTheme);
      this.updateBestScores();
    } catch (error) {
      console.error('❌ Error loading saved settings:', error);
    }
  }

  setupEventListeners() {
    console.log('🔧 Setting up event listeners...');
    
    // Canvas events
    if (this._canvas) {
      this._canvas.addEventListener('click', (e) => {
        console.log('🖱️ Canvas click event triggered');
        this.handleCanvasClick(e);
      });
      
      this._canvas.addEventListener('contextmenu', (e) => {
        console.log('🖱️ Canvas right click event triggered');
        this.handleCanvasRightClick(e);
      });
      
      this._canvas.addEventListener('mousemove', (e) => {
        this.handleCanvasMouseMove(e);
      });
      
      this._canvas.addEventListener('mouseleave', () => {
        this.handleCanvasMouseLeave();
      });
      
      console.log('✅ Canvas event listeners added');
    } else {
      console.error('❌ Cannot add canvas listeners: canvas is null');
    }

    // Difficulty buttons
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.target;
        const difficulty = target.dataset.difficulty;
        if (difficulty) {
          console.log('🎯 Difficulty button clicked:', difficulty);
          this.setDifficulty(difficulty);
        }
      });
    });
    console.log('✅ Difficulty button listeners added');

    // Theme buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.target;
        const theme = target.dataset.theme;
        if (theme) {
          console.log('🎨 Theme button clicked:', theme);
          this.applyTheme(theme);
        }
      });
    });
    console.log('✅ Theme button listeners added');

    // Custom settings apply button
    const applyCustomBtn = document.getElementById('apply-custom');
    if (applyCustomBtn) {
      applyCustomBtn.addEventListener('click', () => {
        console.log('⚙️ Apply custom settings clicked');
        this.applyCustomSettings();
      });
    }

    // New game button
    const newGameBtn = document.getElementById('new-game-btn');
    if (newGameBtn) {
      newGameBtn.addEventListener('click', () => {
        console.log('🔄 New game button clicked');
        this.startNewGame();
      });
    }

    // Modal buttons
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        console.log('🔄 Restart button clicked');
        this.hideModal();
        this.startNewGame();
      });
    }

    const closeModalBtn = document.getElementById('close-modal-btn');
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        console.log('❌ Close modal button clicked');
        this.hideModal();
      });
    }

    // Modal background click
    if (this._modal) {
      this._modal.addEventListener('click', (e) => {
        if (e.target === this._modal) {
          console.log('🎭 Modal background clicked');
          this.hideModal();
        }
      });
    }

    console.log('🎉 All event listeners set up successfully!');
  }

  handleCanvasClick(e) {
    console.log('👆 handleCanvasClick called');
    if (!this._game) {
      console.error('❌ Game not initialized!');
      return;
    }
    
    try {
      const rect = this._canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      console.log('📍 Click position:', { x, y });
      
      const cell = this._renderer.getCellFromPosition(x, y);
      console.log('📍 Cell clicked:', cell);
      
      if (cell) {
        console.log('🎮 Calling handleLeftClick with:', cell.row, cell.col);
        this._game.handleLeftClick(cell.row, cell.col);
        console.log('✅ handleLeftClick completed');
        
        this.updateUI();
        this.renderGame();
        console.log('✅ UI updated and game rendered');
      } else {
        console.error('❌ Invalid cell position');
      }
    } catch (error) {
      console.error('❌ Error handling canvas click:', error);
    }
  }

  handleCanvasRightClick(e) {
    console.log('👉 handleCanvasRightClick called');
    e.preventDefault();
    
    if (!this._game) {
      console.error('❌ Game not initialized!');
      return;
    }
    
    try {
      const rect = this._canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      console.log('📍 Right click position:', { x, y });
      
      const cell = this._renderer.getCellFromPosition(x, y);
      console.log('📍 Cell right clicked:', cell);
      
      if (cell) {
        console.log('🎮 Calling handleRightClick with:', cell.row, cell.col);
        this._game.handleRightClick(cell.row, cell.col);
        console.log('✅ handleRightClick completed');
        
        this.updateUI();
        this.renderGame();
        console.log('✅ UI updated and game rendered');
      } else {
        console.error('❌ Invalid cell position');
      }
    } catch (error) {
      console.error('❌ Error handling canvas right click:', error);
    }
  }

  handleCanvasMouseMove(e) {
    try {
      const rect = this._canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cell = this._renderer.getCellFromPosition(x, y);
      
      if (cell) {
        this._renderer.setHoveredCell(cell.row, cell.col);
        this.renderGame();
      }
    } catch (error) {
      console.error('❌ Error handling mouse move:', error);
    }
  }

  handleCanvasMouseLeave() {
    try {
      this._renderer.clearHoveredCell();
      this.renderGame();
    } catch (error) {
      console.error('❌ Error handling mouse leave:', error);
    }
  }

  setDifficulty(difficulty) {
    console.log('⚙️ Setting difficulty:', difficulty);
    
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

    if (widthInput) widthInput.value = this._customDifficulty.width.toString();
    if (heightInput) heightInput.value = this._customDifficulty.height.toString();
    if (minesInput) minesInput.value = this._customDifficulty.mines.toString();
  }

  applyCustomSettings() {
    const widthInput = document.getElementById('width');
    const heightInput = document.getElementById('height');
    const minesInput = document.getElementById('mines');

    let width = widthInput ? parseInt(widthInput.value) || 9 : 9;
    let height = heightInput ? parseInt(heightInput.value) || 9 : 9;
    let mines = minesInput ? parseInt(minesInput.value) || 10 : 10;

    width = Math.max(9, Math.min(GAME_CONFIG.maxCustomWidth, width));
    height = Math.max(9, Math.min(GAME_CONFIG.maxCustomHeight, height));
    
    const maxMines = Math.floor(width * height * GAME_CONFIG.maxCustomMinesRatio);
    mines = Math.max(1, Math.min(maxMines, mines));

    this._customDifficulty = { width, height, mines };
    Storage.saveCustomDifficulty(this._customDifficulty);

    if (widthInput) widthInput.value = width.toString();
    if (heightInput) heightInput.value = height.toString();
    if (minesInput) minesInput.value = mines.toString();

    console.log('✅ Custom settings applied:', this._customDifficulty);
    this.startNewGame();
  }

  applyTheme(themeName) {
    console.log('🎨 Applying theme:', themeName);
    
    if (!THEMES[themeName]) {
      console.error('❌ Theme not found:', themeName);
      return;
    }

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
    
    console.log('✅ Theme applied successfully');
  }

  startNewGame() {
    console.log('🔄 Starting new game...');
    console.log('📊 Current difficulty:', this._currentDifficulty);
    console.log('📊 Custom difficulty:', this._customDifficulty);
    
    try {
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
      
      console.log('🎉 New game started successfully!');
    } catch (error) {
      console.error('❌ Error starting new game:', error);
      alert('错误：无法开始新游戏 - ' + error.message);
    }
  }

  updateUI() {
    console.log('🔄 Updating UI...');
    
    try {
      this.updateMineCount();
      this.updateTimer(this._game.elapsedTime);

      console.log('📊 Game state:', this._game.state);
      
      if (this._game.state === GameState.Won) {
        console.log('🎉 Game won!');
        this.handleWin();
      } else if (this._game.state === GameState.Lost) {
        console.log('💥 Game lost!');
        this.handleLoss();
      }
      
      console.log('✅ UI update complete');
    } catch (error) {
      console.error('❌ Error updating UI:', error);
    }
  }

  updateMineCount() {
    if (this._mineCountEl) {
      const remaining = this._game.remainingMines;
      this._mineCountEl.textContent = remaining.toString().padStart(3, '0');
      console.log('💣 Mine count updated:', remaining);
    }
  }

  updateTimer(time) {
    if (this._timerEl) {
      this._timerEl.textContent = Math.min(time, 999).toString().padStart(3, '0');
    }
  }

  handleWin() {
    const time = this._game.elapsedTime;
    const isNewRecord = Storage.saveBestScore(this._currentDifficulty, time);
    
    if (this._modalTitle) {
      this._modalTitle.textContent = '🎉 恭喜胜利！';
      this._modalTitle.style.color = THEMES[this._currentTheme].accentColor;
    }
    
    if (this._modalMessage) {
      if (isNewRecord) {
        this._modalMessage.innerHTML = `用时: <strong>${time}</strong> 秒<br><span style="color: ${THEMES[this._currentTheme].accentColor};">🏆 新纪录！</span>`;
      } else {
        this._modalMessage.innerHTML = `用时: <strong>${time}</strong> 秒`;
      }
    }
    
    this.showModal();
    this.updateBestScores();
  }

  handleLoss() {
    if (this._modalTitle) {
      this._modalTitle.textContent = '💥 游戏结束';
      this._modalTitle.style.color = '#ff0000';
    }
    
    if (this._modalMessage) {
      this._modalMessage.textContent = '很遗憾，你踩到了地雷。再试一次吧！';
    }
    
    this.showModal();
  }

  showModal() {
    if (this._modal) {
      this._modal.classList.add('visible');
      console.log('👀 Modal shown');
    }
  }

  hideModal() {
    if (this._modal) {
      this._modal.classList.remove('visible');
      console.log('👀 Modal hidden');
    }
  }

  updateBestScores() {
    try {
      const scores = Storage.getBestScores();
      const difficulties = [
        { level: DifficultyLevel.Easy, label: '初级' },
        { level: DifficultyLevel.Medium, label: '中级' },
        { level: DifficultyLevel.Hard, label: '高级' },
        { level: DifficultyLevel.Custom, label: '自定义' }
      ];

      if (this._scoreList) {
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
    } catch (error) {
      console.error('❌ Error updating best scores:', error);
    }
  }

  renderGame() {
    console.log('🖼️ Rendering game...');
    try {
      if (this._renderer && this._game && this._game.board) {
        this._renderer.render(this._game.board);
        console.log('✅ Game rendered successfully');
      } else {
        console.error('❌ Cannot render game: renderer or board is null');
      }
    } catch (error) {
      console.error('❌ Error rendering game:', error);
    }
  }
}

console.log('📜 main.js loaded');
console.log('⏳ Waiting for DOMContentLoaded...');

document.addEventListener('DOMContentLoaded', () => {
  console.log('✅ DOM fully loaded, creating MinesweeperApp');
  try {
    const app = new MinesweeperApp();
    console.log('🎉 MinesweeperApp created successfully');
    window.gameApp = app;
  } catch (error) {
    console.error('❌ Error creating MinesweeperApp:', error);
    alert('错误：无法创建游戏 - ' + error.message);
  }
});

console.log('📜 main.js execution complete');
