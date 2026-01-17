
export enum GameStatus {
  SETUP = 'SETUP',
  STARTING = 'STARTING',
  EXPLORING = 'EXPLORING',
  ANSWERING = 'ANSWERING',
  LEVEL_UP = 'LEVEL_UP',
  GAME_OVER = 'GAME_OVER',
  LOADING = 'LOADING',
  SCOREBOARD = 'SCOREBOARD'
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  conceptEmoji: string;
}

export interface SolvedTarget {
  id: number;
  x: number; // World coordinates (pixels)
  y: number; // World coordinates (pixels)
  emoji: string;
}

export interface ScoreEntry {
  playerName: string;
  subject: string;
  xp: number;
  level: number;
  date: string;
}

export interface GameState {
  playerName: string;
  level: number;
  xp: number;
  lives: number;
  subject: string;
  age: number;
  currentQuestion: Question | null;
  history: string[];
  playerEmoji: string;
  solvedTargets: SolvedTarget[];
}

export interface MissionConfig {
  playerName: string;
  subject: string;
  age: number;
}
