import { Board } from './Board';
import { GameState, Difficulty, DifficultyLevel } from './types';
import { DIFFICULTY_PRESETS } from './constants';

export class Game {
  private _board: Board;
  private _difficulty: Difficulty;
  private _state: GameState;
  private _startTime: number | null;
  private _elapsedTime: number;
  private _onStateChange: (() => void) | null;
  private _onTimeUpdate: ((time: number) => void) | null;

  constructor(difficultyLevel: DifficultyLevel = DifficultyLevel.Easy, customDifficulty?: Omit<Difficulty, 'level'>) {
    this._difficulty = this.createDifficulty(difficultyLevel, customDifficulty);
    this._board = new Board(this._difficulty);
    this._state = GameState.Ready;
    this._startTime = null;
    this._elapsedTime = 0;
    this._onStateChange = null;
    this._onTimeUpdate = null;
  }

  private createDifficulty(level: DifficultyLevel, customDifficulty?: Omit<Difficulty, 'level'>): Difficulty {
    if (level === DifficultyLevel.Custom && customDifficulty) {
      return { level, ...customDifficulty };
    }
    return { level, ...DIFFICULTY_PRESETS[level] };
  }

  public startNewGame(difficultyLevel?: DifficultyLevel, customDifficulty?: Omit<Difficulty, 'level'>): void {
    if (difficultyLevel) {
      this._difficulty = this.createDifficulty(difficultyLevel, customDifficulty);
    }
    this._board = new Board(this._difficulty);
    this._state = GameState.Ready;
    this._startTime = null;
    this._elapsedTime = 0;
    this.notifyStateChange();
  }

  private notifyStateChange(): void {
    if (this._onStateChange) {
      this._onStateChange();
    }
  }

  private notifyTimeUpdate(): void {
    if (this._onTimeUpdate) {
      this._onTimeUpdate(this._elapsedTime);
    }
  }

  public handleLeftClick(row: number, col: number): void {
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

  public handleRightClick(row: number, col: number): void {
    if (this._state !== GameState.Ready && this._state !== GameState.Playing) {
      return;
    }

    this._board.toggleFlag(row, col);
    this.notifyStateChange();
  }

  private startTimer(): void {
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

  private stopTimer(): void {
    // Timer will stop naturally in startTimer when state changes
  }

  public onStateChange(callback: () => void): void {
    this._onStateChange = callback;
  }

  public onTimeUpdate(callback: (time: number) => void): void {
    this._onTimeUpdate = callback;
  }

  public get board(): Board {
    return this._board;
  }

  public get difficulty(): Difficulty {
    return this._difficulty;
  }

  public get state(): GameState {
    return this._state;
  }

  public get elapsedTime(): number {
    return this._elapsedTime;
  }

  public get remainingMines(): number {
    return this._board.mines - this._board.flaggedCount;
  }
}
