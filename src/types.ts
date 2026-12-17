export type ScreenState = 'title' | 'playing' | 'gameover';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type SolStandard = '6.CE.2' | '6.NS.2' | '6.MG.3';

export interface GridPos {
  col: number;
  row: number;
}

export interface MathProblem {
  sol: SolStandard;
  prompt: string;
  answer: string;
  numericValue: number | null;
  distractors: string[];
  hint: string;
  difficulty: 1 | 2 | 3;
}

export interface TokenEntity {
  id: number;
  col: number;
  row: number;
  label: string;
  numericValue: number | null;
  isCorrect: boolean;
  container: Phaser.GameObjects.Container;
  badge: Phaser.GameObjects.Image;
  text: Phaser.GameObjects.Text;
  bobPhase: number;
}

export interface HazardEntity {
  id: number;
  col: number;
  row: number;
  prevCol: number;
  prevRow: number;
  dCol: number;
  dRow: number;
  sprite: Phaser.GameObjects.Image;
  moveAccum: number;
  spinSpeed: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  highScore: number;
  lives: number;
  streak: number;
  bestStreak: number;
  equationsSolved: number;
  level: number;
  muted: boolean;
  currentEquation: string;
  currentAnswer: string;
  currentSol: SolStandard;
  player: {
    col: number;
    row: number;
    x: number;
    y: number;
    length: number;
    direction: Direction;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setDirection(dir: Direction): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls(controls: Record<string, unknown> | null): void;
      };
    };
  }
}
