import type { AnnounceKind, PluggedMove, PluggedView } from '../types';

// What the offline screen needs from one local game; engineBridge.ts fits the synced runner to it

export interface LocalEngine {
  /** the seat whose move it is, or null (between steps, game over) */
  turnId(): string | null;
  /** the table as this seat sees it: the same PluggedView the server sends */
  view(seatId: string): PluggedView;
  /** plays a person's move; throws an Error with a readable message when it is refused */
  move(seatId: string, move: PluggedMove): void;
  /** runs due automatic steps, clocks and computer turns; true when the table changed */
  tick(now: number): boolean;
  over(): boolean;
  /** each seat's place (shared places repeat) and whether it won or lost; final once over */
  results(): { id: string; place: number | null; won: boolean; lost: boolean }[];
  /** what the table heard since the last call (moves, captures, wins), for the toasts */
  drainLines(): { kind: AnnounceKind; text: string }[];
  /** the game's state to keep on the phone, or null when it can't be saved */
  save(): unknown;
}

/** one chess computer think: the game so far and the level; resolves with a UCI move */
export interface ChessThink {
  variant: string;
  initialFen: string;
  moves: string[];
  level: number;
  maxMs: number;
  seed: number;
}
