import { DifficultyLevel, Difficulty, Theme, GameConfig } from './types';

export const DIFFICULTY_PRESETS: Record<DifficultyLevel, Omit<Difficulty, 'level'>> = {
  [DifficultyLevel.Easy]: { width: 9, height: 9, mines: 10 },
  [DifficultyLevel.Medium]: { width: 16, height: 16, mines: 40 },
  [DifficultyLevel.Hard]: { width: 30, height: 16, mines: 99 },
  [DifficultyLevel.Custom]: { width: 9, height: 9, mines: 10 }
};

export const GAME_CONFIG: GameConfig = {
  cellSize: 20,
  maxCustomWidth: 30,
  maxCustomHeight: 24,
  maxCustomMinesRatio: 0.85
};

export const THEMES: Record<string, Theme> = {
  classic: {
    name: '经典',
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
  },
  dark: {
    name: '暗黑',
    bgPrimary: '#1a1a1a',
    bgSecondary: '#2d2d2d',
    bgButton: '#3d3d3d',
    bgButtonHover: '#4d4d4d',
    bgButtonActive: '#5d5d5d',
    textPrimary: '#e0e0e0',
    textSecondary: '#a0a0a0',
    borderColor: '#555555',
    accentColor: '#61afef',
    cellHidden: '#3d3d3d',
    cellRevealed: '#2d2d2d',
    cellBorderLight: '#5d5d5d',
    cellBorderDark: '#1a1a1a',
    textColors: ['#61afef', '#98c379', '#e06c75', '#c678dd', '#d19a66', '#56b6c2', '#abb2bf', '#5c6370']
  },
  'high-contrast': {
    name: '高对比',
    bgPrimary: '#000000',
    bgSecondary: '#1a1a1a',
    bgButton: '#ffff00',
    bgButtonHover: '#ffcc00',
    bgButtonActive: '#ff9900',
    textPrimary: '#ffffff',
    textSecondary: '#cccccc',
    borderColor: '#ffffff',
    accentColor: '#00ff00',
    cellHidden: '#0000ff',
    cellRevealed: '#000000',
    cellBorderLight: '#ffffff',
    cellBorderDark: '#ff0000',
    textColors: ['#00ffff', '#ff00ff', '#ffff00', '#00ff00', '#ff0000', '#0000ff', '#ffffff', '#808080']
  }
};

export const STORAGE_KEYS = {
  BEST_SCORES: 'minesweeper_best_scores',
  THEME: 'minesweeper_theme',
  CUSTOM_DIFFICULTY: 'minesweeper_custom_difficulty'
};
