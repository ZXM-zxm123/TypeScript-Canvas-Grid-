export enum GameState {
  Ready = 'ready',
  Playing = 'playing',
  Won = 'won',
  Lost = 'lost'
}

export enum CellState {
  Hidden = 'hidden',
  Revealed = 'revealed',
  Flagged = 'flagged',
  Questioned = 'questioned'
}

export enum DifficultyLevel {
  Easy = 'easy',
  Medium = 'medium',
  Hard = 'hard',
  Custom = 'custom'
}

export interface Difficulty {
  level: DifficultyLevel;
  width: number;
  height: number;
  mines: number;
}

export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  adjacentMines: number;
  state: CellState;
}

export interface GameStats {
  difficulty: DifficultyLevel;
  time: number;
  date: string;
}

export interface Theme {
  name: string;
  bgPrimary: string;
  bgSecondary: string;
  bgButton: string;
  bgButtonHover: string;
  bgButtonActive: string;
  textPrimary: string;
  textSecondary: string;
  borderColor: string;
  accentColor: string;
  cellHidden: string;
  cellRevealed: string;
  cellBorderLight: string;
  cellBorderDark: string;
  textColors: string[];
}

export interface GameConfig {
  cellSize: number;
  maxCustomWidth: number;
  maxCustomHeight: number;
  maxCustomMinesRatio: number;
}
