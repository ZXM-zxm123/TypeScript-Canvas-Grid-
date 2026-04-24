import { GameStats, DifficultyLevel, Difficulty } from './types';
import { STORAGE_KEYS } from './constants';

export class Storage {
  public static getBestScores(): Record<DifficultyLevel, number | null> {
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

  public static saveBestScore(difficultyLevel: DifficultyLevel, time: number): boolean {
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

  public static clearBestScores(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.BEST_SCORES);
    } catch (error) {
      console.warn('Failed to clear best scores:', error);
    }
  }

  public static getSavedTheme(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME);
    } catch (error) {
      console.warn('Failed to load theme:', error);
      return null;
    }
  }

  public static saveTheme(themeName: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, themeName);
    } catch (error) {
      console.warn('Failed to save theme:', error);
    }
  }

  public static getSavedCustomDifficulty(): Omit<Difficulty, 'level'> | null {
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

  public static saveCustomDifficulty(difficulty: Omit<Difficulty, 'level'>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_DIFFICULTY, JSON.stringify(difficulty));
    } catch (error) {
      console.warn('Failed to save custom difficulty:', error);
    }
  }
}
