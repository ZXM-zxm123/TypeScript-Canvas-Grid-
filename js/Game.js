import { Board } from './Board.js';
import { GameState, DifficultyLevel } from './types.js';
import { DIFFICULTY_PRESETS } from './constants.js';

export class Game {
  constructor(difficultyLevel = DifficultyLevel.Easy, customDifficulty) {
    this._difficulty = this.createDifficulty(difficultyLevel, customDifficulty);
    this._board = new Board(this._difficulty);
    this._state = GameState.Ready;
    this._startTime = null;
    this._elapsedTime = 0;
    this._onStateChange = null;
    this._onTimeUpdate = null;
  }

  createDifficulty(level, customDifficulty) {
    if (level === DifficultyLevel.Custom && customDifficulty) {
      return { level, ...customDifficulty };
    }
    return { level, ...DIFFICULTY_PRESETS[level] };
  }

  startNewGame(difficultyLevel, customDifficulty) {
    if (difficultyLevel) {
      this._difficulty = this.createDifficulty(difficultyLevel, customDifficulty);
    }
    this._board = new Board(this._difficulty);
    this._state = GameState.Ready;
    this._startTime = null;
    this._elapsedTime = 0;
    this.notifyStateChange();
  }

  notifyStateChange() {
    if (this._onStateChange) {
      this._onStateChange();
    }
  }

  notifyTimeUpdate() {
    if (this._onTimeUpdate) {
      this._onTimeUpdate(this._elapsedTime);
    }
  }

  handleLeftClick(row, col) {
    if (this._state !== GameState.Ready && this._state !== GameState.Playing) {
      return;
    }

    const cell = this._board.getCell(row, col);
    if (!cell) return;

    if (cell.state !== 'hidden') return;

    if (!this._board.initialized) {
      this._board.initialize(row, col);
      this._state = GameState.Playing;
      this._startTime = Date.now();
      this.startTimer();
      this.notifyStateChange();
    }

    const isMine = this._board.revealCell(row, col);
    
    if (isMine) {
      this._board.revealAllMines();
      this._state = GameState.Lost;
      this.stopTimer();
      this.notifyStateChange();
    } else if (this._board.isWin()) {
      this._board.revealAllSafe();
      this._state = GameState.Won;
      this.stopTimer();
      this.notifyStateChange();
    } else {
      this.notifyStateChange();
    }
  }

  handleRightClick(row, col) {
    if (this._state !== GameState.Ready && this._state !== GameState.Playing) {
      return;
    }

    this._board.toggleFlag(row, col);
    this.notifyStateChange();
  }

  startTimer() {
    const updateTimer = () => {
      if (this._state === GameState.Playing && this._startTime !== null) {
        this._elapsedTime = Math.floor((Date.now() - this._startTime) / 1000);
        this.notifyTimeUpdate();
      }
    };

    updateTimer();
    const intervalId = setInterval(() => {
      if (this._state !== GameState.Playing) {
        clearInterval(intervalId);
        return;
      }
      updateTimer();
    }, 1000);
  }

  stopTimer() {
    // Timer will stop naturally in startTimer when state changes
  }

  onStateChange(callback) {
    this._onStateChange = callback;
  }

  onTimeUpdate(callback) {
    this._onTimeUpdate = callback;
  }

  get board() {
    return this._board;
  }

  get difficulty() {
    return this._difficulty;
  }

  get state() {
    return this._state;
  }

  get elapsedTime() {
    return this._elapsedTime;
  }

  get remainingMines() {
    return this._board.mines - this._board.flaggedCount;
  }
}
