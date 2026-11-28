import type { EngineReply, EngineRequest } from '../games/chess/engine/protocol';
import type { ChessThink } from './engineApi';

// Offline chess computers think in the app's chess Web Worker, never on the screen's thread

let worker: Worker | null = null;
let seq = 0;
const spawn = () => new Worker(new URL('../games/chess/engine/worker.ts', import.meta.url), { type: 'module' });

/** the computer's move in UCI; a crashed worker is replaced on the next think */
export function thinkChess(job: ChessThink): Promise<string> {
  return new Promise((resolve, reject) => {
    let w: Worker;
    try {
      w = worker ??= spawn();
    } catch (err) {
      reject(err instanceof Error ? err : new Error('The chess engine could not start'));
      return;
    }
    const id = ++seq;
    const done = () => {
      w.removeEventListener('message', onMessage);
      w.removeEventListener('error', onError);
    };
    const onMessage = (e: MessageEvent<EngineReply>) => {
      const r = e.data;
      if (r.id !== id) return;
      done();
      if (r.type === 'bot') resolve(r.uci);
      else if (r.type === 'error') reject(new Error(r.message));
    };
    const onError = () => {
      done();
      w.terminate();
      if (worker === w) worker = null;
      reject(new Error('The chess engine stopped'));
    };
    w.addEventListener('message', onMessage);
    w.addEventListener('error', onError);
    const req: EngineRequest = { type: 'bot', id, variant: job.variant as never, initialFen: job.initialFen, moves: job.moves, level: job.level, maxMs: job.maxMs, seed: job.seed };
    w.postMessage(req);
  });
}

/** ends the worker when the offline screen closes */
export function stopChessBots(): void {
  worker?.terminate();
  worker = null;
}
