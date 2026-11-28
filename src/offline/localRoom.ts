import type { PluggedMove, PublicPlayer, RoomView } from '../types';
import type { LocalEngine } from './engineApi';
import type { OfflineSetup } from './setupTypes';

// The local "room": wraps one local game in a RoomView, so the online tables draw it unchanged

const player = (s: OfflineSetup['seats'][number], place: number | null): PublicPlayer =>
  ({
    id: s.id,
    name: s.name,
    avatar: null,
    back: 'classic',
    table: 'classic',
    cardCount: 0,
    handValue: null,
    connected: true,
    place,
    registered: false,
    coins: null,
    username: null,
    level: null,
    bot: s.bot !== undefined,
    ready: true,
    saza: null,
  }) as PublicPlayer;

let roomSeq = 0;
/** who looks at the table once it is over: no seat, so no one is "You" */
const OFFLINE_VIEWER = 'offline-viewer';

export class LocalRoom {
  /** a new one for every game, so the table starts fresh */
  readonly key = ++roomSeq;
  /** the person the table faces: whoever's turn it is, else the last person who moved */
  meId: string;
  stopped = false;

  constructor(
    readonly setup: OfflineSetup,
    readonly engine: LocalEngine,
  ) {
    this.meId = this.people()[0]?.id ?? setup.seats[0].id;
    this.face();
  }

  people() {
    return this.setup.seats.filter((s) => s.bot === undefined);
  }
  isPerson(id: string | null): id is string {
    return !!id && this.people().some((s) => s.id === id);
  }
  nameOf(id: string): string {
    return this.setup.seats.find((s) => s.id === id)?.name ?? '';
  }

  /** turns the table to the person whose turn it is; returns true when it changed hands */
  face(): boolean {
    const turn = this.engine.over() ? null : this.engine.turnId();
    if (!this.isPerson(turn) || turn === this.meId) return false;
    this.meId = turn;
    return true;
  }

  over(): boolean {
    return this.stopped || this.engine.over();
  }

  /** plays a move for the person facing the table; throws the game's refusal */
  move(m: PluggedMove): void {
    if (this.over()) throw new Error('The game is over');
    this.engine.move(this.meId, m);
  }

  view(): RoomView {
    const { setup, engine } = this;
    const ended = this.over();
    const final = ended && !this.stopped;
    const res = new Map(final ? engine.results().map((r) => [r.id, r]) : []);
    // after the game nobody is "You": each person by name, computers with a 🤖
    const players = setup.seats.map((s) => {
      const p = player(s, res.get(s.id)?.place ?? null);
      if (ended && s.bot !== undefined) p.name = `🤖 ${s.name}`;
      return p;
    });
    const winnerIds = final ? setup.seats.filter((s) => res.get(s.id)?.won || res.get(s.id)?.place === 1).map((s) => s.id) : [];
    // only seats with no place (out of the game) count as lost; the rest show their place
    const loserIds = final ? setup.seats.filter((s) => !winnerIds.includes(s.id) && res.get(s.id)?.place == null).map((s) => s.id) : [];
    const ids = setup.seats.map((s) => s.id);
    const teams: [string[], string[]] | null = setup.teams && ids.length === 4 ? [[ids[0], ids[2]], [ids[1], ids[3]]] : null;
    const meId = ended ? OFFLINE_VIEWER : this.meId;
    return {
      code: 'OFFLINE',
      meId,
      hostId: meId,
      phase: ended ? 'over' : 'playing',
      config: { game: setup.game, opts: setup.opts, stake: 0, turnTimer: false, turnSec: 20, voice: false, teams: !!teams, botLevel: 'hard' },
      players,
      watchers: [],
      turnId: ended ? null : engine.turnId(),
      turnMsLeft: null,
      now: Date.now(),
      roundRank: null,
      kismat: null,
      pileCount: 0,
      pileTopBy: [],
      lastPlay: null,
      passedIds: [],
      reveal: null,
      hand: [],
      loserId: null,
      loserIds,
      endedEarly: false,
      awards: [],
      watch: null,
      coinResults: null,
      stopped: this.stopped,
      bluffCallsLeft: 0,
      peeksLeft: 0,
      shieldsLeft: 0,
      betLimit: 0,
      teams,
      winnerIds,
      slots: teams ? ids : null,
      swapAsks: [],
      partnerHand: null,
      watchRequests: [],
      leftPlayers: [],
      crazy7: null,
      rang: null,
      plugged: engine.view(meId),
      sazaPick: null,
      lieRecap: null,
      secret: null,
      secrets: [],
      locked: false,
      vote: null,
    } as unknown as RoomView;
  }
}
