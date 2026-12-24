// Imli Daana's sample ring, drawn by the game's own ring; every sow and every seed won comes from the game's own rules (imliTrace, which asks imliSow)
import '../../styles/learn-imli.css';
import { imliColor, imliTrace, pitBadge, ringLayout, type ImliPlan } from '../../games/imli/logic';
import { ImliRing } from '../../games/imli/Ring';
import type { ImliView } from '../../types';
import type { LearnPop, LearnRun } from '../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];

/** a sow that was just played, or played up to its seed number `upTo` */
interface Sown {
  seat: number;
  from: number;
  plan: ImliPlan;
  upTo?: number;
}

export interface ImliScene {
  /** seeds in every pit, clockwise from the top */
  pits: number[];
  /** seeds each player has won: the points */
  banks: number[];
  /** the pot in the middle (3 or more players) */
  kitty: number;
  /** pits you may pick have a gold edge */
  live?: boolean;
  /** a picked pit: dots show its way, a white ring where the last seed falls */
  pick?: number;
  /** what every pit would give now */
  hints?: boolean;
  last?: Sown;
  /** words in the middle instead of the count */
  middle?: [big: string, small: string];
}

/** selectors: a pit; the free place in it above its number (for signs) and beside it; its right side (for the finger); the way past it, and from it to the middle */
export const pit = (i: number): string => `.im-ring > g:nth-of-type(${i + 2}) .im-hole`;
const spot = (n: number) => `.lxim-spots > :nth-child(${n})`;
const over = (i: number) => spot(5 * i + 3);
export const beside = (i: number): string => spot(5 * i + 4);
export const tap = (i: number): string => spot(5 * i + 5);
const lane = (i: number) => spot(5 * i + 6);
const near = (i: number) => spot(5 * i + 7);
/** the kitty, and the Sow button */
export const KITTY = spot(1);
export const SOW = spot(2);

/** a ring "3 2 3 4 2 3 3", what each player has won and what the kitty holds */
export const ring = (seeds: string, banks: number[], kitty = 0, more: Partial<ImliScene> = {}): ImliScene => ({ pits: seeds.trim().split(/\s+/).map(Number), banks, kitty, ...more });

function trace(s: ImliScene, from: number): ImliPlan {
  if (!s.pits[from]) throw new Error(`pit ${from} is empty`);
  return imliTrace(s.pits, from, s.banks.length, s.kitty);
}

/** a whole turn: this player sows this pit */
export function sow(s: ImliScene, seat: number, from: number): ImliScene {
  const plan = trace(s, from);
  const banks = s.banks.map((b, i) => b + (i === seat ? plan.toMover : 0) + (plan.toRival && i === 1 - seat ? plan.toRival : 0));
  return { pits: plan.pits, banks, kitty: plan.kitty, last: { seat, from, plan } };
}

/** the same turn, seed by seed: this many seeds have dropped, the rest are in the hand */
export function drop(s: ImliScene, seat: number, from: number, upTo: number): ImliScene {
  const plan = trace(s, from);
  const pits = s.pits.slice();
  pits[from] = 0;
  const done = plan.steps.slice(0, upTo);
  for (const d of done) if (!d.toll) pits[d.pit]++;
  const banks = s.banks.map((b, i) => b + (i === seat ? done.filter((d) => d.toll).length : 0));
  return { pits, banks, kitty: s.kitty, last: { seat, from, plan, upTo } };
}

/** what the last sow gave, flying to the points: tolls, the pit won, the kitty, a lost seed */
export function signs(s: ImliScene): LearnPop[] {
  if (!s.last) return [];
  const { seat, plan, upTo } = s.last;
  const seen = upTo === undefined ? plan.steps : plan.steps.slice(Math.max(0, upTo - 1), upTo);
  const out: LearnPop[] = seen.filter((d) => d.toll).map((d) => ({ at: over(d.pit), text: '+1', seat }));
  if (upTo !== undefined) return out;
  if (plan.capture) out.push({ at: over(plan.land), text: `+${plan.capture}`, seat });
  if (plan.kittyWon) out.push({ at: KITTY, text: `+${plan.kittyWon}`, seat });
  if (plan.toRival) out.push({ at: over(plan.land), text: '+1', seat: 1 - seat });
  return out;
}

/** the way the seeds just went; a lost seed goes on into the kitty */
export function way(s: ImliScene): LearnRun[] {
  if (!s.last) return [];
  const { seat, from, plan, upTo } = s.last;
  const color = imliColor(seat);
  if (upTo !== undefined) return upTo ? [{ path: [near(plan.steps[upTo - 1].pit), lane(plan.steps[upTo - 1].pit)], icon: '🫘', color }] : [];
  const runs: LearnRun[] = [{ path: [lane(from), ...plan.steps.map((d) => lane(d.pit))], icon: '🫘', color }];
  if (plan.stray && s.banks.length > 2) runs.push({ path: [lane(plan.land), near(plan.land)], icon: '🫘', color: '#d7c9a3' });
  return runs;
}

const seedsOf = (k: number) => `${k} ${k === 1 ? 'seed' : 'seeds'}`;
type Spot = { x: number; y: number };
/** a place of the 108 wide picture, in per cent */
const place = ({ x, y }: Spot) => ({ left: `${((x + 4) / 108) * 100}%`, top: `${((y + 4) / 108) * 100}%` });
/** from the middle toward a pit, this far out */
const toward = (p: Spot, far: number): Spot => ({ x: 50 + ((p.x - 50) * far) / 37, y: 50 + ((p.y - 50) * far) / 37 });

export function ImliScenes({ scene: s }: { scene: ImliScene }) {
  const at = ringLayout(s.pits.length);
  const picked = s.pick === undefined ? null : trace(s, s.pick);
  const last = s.last;
  const half = last?.upTo !== undefined;
  const hand = half ? last.plan.seeds - last.upTo! : 0;
  const onRing = s.pits.reduce((a, b) => a + b, 0);
  const view = { pits: s.pits, seats: s.banks, kitty: s.kitty } as unknown as ImliView;
  const [big, small] = picked
    ? ['', '']
    : (s.middle ?? (half ? [`✋ ${hand}`, last.seat ? `in ${NAMES[last.seat]}’s hand` : 'in your hand'] : s.banks.length > 2 ? [`🏺 ${s.kitty}`, 'in the kitty'] : [String(onRing), onRing === 1 ? 'seed left' : 'seeds left']));
  return (
    <div className="lxim">
      <ImliRing
        pits={s.pits}
        live={!!s.live}
        picked={s.pick ?? null}
        path={picked ? picked.steps : null}
        lastFrom={last && !picked ? last.from : null}
        lastLand={last && !picked && !half ? last.plan.land : null}
        lastColor={imliColor(last?.seat ?? 0)}
        replay={last && !half ? { seq: onRing * 100 + last.from * 5 + last.seat, from: last.from, steps: last.plan.steps, color: imliColor(last.seat), capture: last.plan.capture > 0 } : null}
        pops={[]}
        badges={s.hints ? s.pits.map((_, i) => pitBadge(view, i)) : null}
        centerBig={big}
        centerSmall={small}
        onPick={() => {}}
      />
      {picked && <span className="lxim-sow">{`Sow ${seedsOf(picked.seeds)}`}</span>}
      <div className="lxim-spots" aria-hidden>
        {[{ x: 50, y: 34 }, { x: 67, y: 54 }, ...at.flatMap((p) => [{ x: p.x, y: p.y - 4.8 }, toward(p, 20.5), { x: p.x + 7, y: p.y - 1 }, toward(p, 24.5), toward(p, 17)])].map((p, i) => (
          <i key={i} style={place(p)} />
        ))}
      </div>
    </div>
  );
}
