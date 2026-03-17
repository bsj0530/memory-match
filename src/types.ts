export type Difficulty = 'easy' | 'normal' | 'hard';
export type GamePhase = 'setup' | 'playing';

export interface CardData {
  id: number;
  imageId: number;
  imageSrc: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface Player {
  name: string;
  score: number;
}

export interface GameConfig {
  images: string[];
  difficulty: Difficulty;
  players: string[];
  gifts: string[]; // same count as players
}
