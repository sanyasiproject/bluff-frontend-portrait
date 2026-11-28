import type { AnnounceKind, PluggedMove } from '../types';
import { createLocalGame, restoreLocalGame, type LocalRunner, type LocalSave, type LocalSettings } from './engine/local/runner';
import { thinkChess } from './chessBot';
import type { LocalEngine } from './engineApi';
import type { OfflineSetup } from './setupTypes';

// Fits the synced local runner to the offline screen; saving and resuming use the runner's own save/restore

class Engine implements LocalEngine {
  readonly runner: LocalRunner;
  private dirty = false;
  private lines: { kind: AnnounceKind; text: string }[] = [];

  constructor(make: (settings: LocalSettings) => LocalRunner) {
    this.runner = make({ chessBot: thinkChess, onUpdate: () => void (this.dirty = true) });
  }

  turnId() {
    return this.runner.over ? null : this.runner.turnId;
  }
  view(seatId: string) {
    return this.runner.view(seatId);
  }
  move(seatId: string, m: PluggedMove) {
    this.lines.push(...this.runner.describe(this.runner.move(seatId, m)));
  }
  tick(now: number) {
    const events = this.runner.tick(now);
    if (events.length) this.lines.push(...this.runner.describe(events));
    const changed = events.length > 0 || this.dirty;
    this.dirty = false;
    return changed;
  }
  over() {
    return this.runner.over;
  }
  results() {
    return this.runner.results();
  }
  drainLines() {
    return this.lines.splice(0);
  }
  save(): string {
    return this.runner.save();
  }
}

/** a new game for this setup; throws the runner's reason when it can't start */
export function createEngine(setup: OfflineSetup): LocalEngine {
  const seats = setup.seats.map((s) => ({ id: s.id, name: s.name, ...(s.bot !== undefined && { bot: s.bot }) }));
  return new Engine((settings) => createLocalGame(setup.game, setup.opts, seats, { ...settings, teams: setup.teams }));
}

/** a saved game back in play; throws when the save no longer fits */
export async function restoreEngine(_setup: OfflineSetup, state: unknown): Promise<LocalEngine> {
  return new Engine((settings) => restoreLocalGame(state as string | LocalSave, settings));
}
