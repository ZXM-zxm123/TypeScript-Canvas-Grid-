import { DifficultyLevel } from './types.js';
import { STORAGE_KEYS } from './constants.js';

export class Storage {
  static getBestScores() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BEST_SCORES);
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.warn('Failed to load best scores:', error);
    }
    
    return {
      [DifficultyLevel.Easy]: null,
      [DifficultyLevel.Medium]: null,
      [DifficultyLevel.Hard]: null,
      [DifficultyLevel.Custom]: null
    };
  }

  static saveBestScore(difficultyLevel, time) {
    try {
      const scores = this.getBestScores();
      const currentBest = scores[difficultyLevel];
      
      if (currentBest === null || time < currentBest) {
        scores[difficultyLevel] = time;
        localStorage.setItem(STORAGE_KEYS.BEST_SCORES, JSON.stringify(scores));
        return true;
      }
    } catch (error) {
      console.warn('Failed to save best score:', error);
    }
    
    return false;
  }

  static clearBestScores() {
    try {
      localStorage.removeItem(STORAGE_KEYS.BEST_SCORES);
    } catch (error) {
      console.warn('Failed to clear best scores:', error);
    }
  }

  static getSavedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME);
    } catch (error) {
      console.warn('Failed to load theme:', error);
      return null;
    }
  }

  static saveTheme(themeName) {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, themeName);
    } catch (error) {
      console.warn('Failed to save theme:', error);
    }
  }

  static getSavedCustomDifficulty() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOM_DIFFICULTY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.warn('Failed to load custom difficulty:', error);
    }
    return null;
  }

  static saveCustomDifficulty(difficulty) {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_DIFFICULTY, JSON.stringify(difficulty));
    } catch (error) {
      console.warn('Failed to save custom difficulty:', error);
    }
  }
}
