// Bomb Pass's sample board: a small round table with 2 to 8 players, the bomb beside its holder and the task card under it
import type { CSSProperties } from 'react';
import '../../styles/learn-bomb.css';
import { BOMB_ARROWS, BOMB_INK_HEX, PARTY_COLORS_8, type BombArrow, type BombInk, type BombTask } from '../../types';

export interface BombScene {
  /** hearts by seat, clockwise from you; 0 = out */
  hearts: number[];
  /** hearts at the start */
  max?: 2 | 3;
  /** the seat with the bomb, and the seat it just came from */
  holder?: number;
  from?: number;
  /** 0 calm … 3 nearly over */
  heat?: 0 | 1 | 2 | 3;
  /** a big bomb in the middle, to look at */
  big?: boolean;
  /** the seat where it bursts */
  boom?: number;
  task?: BombTask;
  /** the tapped button; no: a wrong answer, the bomb shakes */
  picked?: number;
  no?: boolean;
  /** in the card's place: the hidden timer (how much of it is left, 0 to 1), the offer to come back, or a few words */
  fuse?: number;
  fuseNote?: string;
  offer?: boolean;
  note?: string;
  round?: number;
  /** arrows on the table: this way round */
  ring?: boolean;
  /** a sign on a seat: 🥇, 🚪; gone: that player left */
  signs?: string[];
  gone?: number[];
}

const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];

/** a seat, the free place beside it for a sign, the bomb's place at it, the free corner of an answer button */
export const seat = (i: number) => `[data-seat="${i}"]`;
export const at = (i: number) => `[data-at="${i}"]`;
export const rest = (i: number) => `[data-rest="${i}"]`;
export const pick = (i: number) => `[data-pick="${i}"]`;

export const sumTask = (prompt: string, ...choices: number[]): BombTask => ({ id: 1, kind: 'sum', prompt, choices: choices.map(String) });
export const biggerTask = (a: number, b: number): BombTask => ({ id: 2, kind: 'bigger', prompt: 'Tap the bigger number', choices: [String(a), String(b)] });
export const colourTask = (word: BombInk, ink: BombInk, ...choices: BombInk[]): BombTask => ({ id: 3, kind: 'colour', prompt: 'Tap the colour of the ink', word: word.toUpperCase(), ink, choices });
export const oddTask = (...choices: string[]): BombTask => ({ id: 4, kind: 'odd', prompt: 'Tap the odd one out', choices });
export const countTask = (dots: [number, number][], ...choices: number[]): BombTask => ({ id: 5, kind: 'count', prompt: 'How many dots?', dots, choices: choices.map(String) });
export const arrowTask = (arrow: BombArrow): BombTask => ({ id: 6, kind: 'arrow', prompt: 'Swipe the way it points', arrow, choices: [...BOMB_ARROWS] });

/** seats in % of the table, you at the bottom, then clockwise */
const SPOTS: Record<number, [number, number][]> = {
  2: [[50, 87], [50, 13]],
  3: [[50, 87], [16, 32], [84, 32]],
  4: [[50, 87], [15.5, 48], [50, 13], [84.5, 48]],
  8: [[50, 85], [23, 76], [9, 49], [23, 22], [50, 13], [77, 22], [91, 49], [77, 76]],
};
/** where the bomb lies: between its holder and the middle */
const restOf = ([x, y]: [number, number]): [number, number] => [50 + (x - 50) * 0.38, 50 + (y - 50) * 0.26];
/** the blast stays off the names */
const blastOf = ([x, y]: [number, number]): [number, number] => [50 + (x - 50) * 0.24, 50 + (y - 50) * 0.18];
const place = ([x, y]: [number, number]): CSSProperties => ({ left: `${x}%`, top: `${y}%` });

type Mood = 'ok' | 'afraid' | 'soot' | 'out' | 'won';

function Face({ mood }: { mood: Mood }) {
  const eyes = { ok: 2.4, afraid: 3.2, soot: 2.4, out: 0, won: 0 }[mood];
  return (
    <svg className="lxbm-face" viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="15" />
      <g fill="#1d1233">
        {eyes > 0 && <path d={`M11 ${13 - eyes}a${eyes * 0.75} ${eyes} 0 1 0 .1 0zM21 ${13 - eyes}a${eyes * 0.75} ${eyes} 0 1 0 .1 0z`} />}
      </g>
      <g fill="none" stroke="#1d1233" strokeWidth="2.2" strokeLinecap="round">
        {mood === 'ok' && <path d="M10 20q6 5 12 0" />}
        {mood === 'won' && <path d="M8 13q3-4 6 0M18 13q3-4 6 0M9 19q7 8 14 0" />}
        {mood === 'out' && <path d="M8.5 10.500l5 5M13.5 10.500l-5 5M18.5 10.500l5 5M23.5 10.500l-5 5M11 23q5-4 10 0" />}
        {mood === 'soot' && <path d="M10 22l2.5-2 2.5 2 2.5-2 2.5 2 2-1.5" />}
      </g>
      {mood === 'afraid' && <ellipse cx="16" cy="22" rx="3.6" ry="3.9" fill="#1d1233" />}
      {mood === 'soot' && <path d="M3 9q4-6 9-5-1 6-9 5zM22 4q6 2 7 8-6 1-7-8zM3 22q5 0 6 6-6-1-6-6z" fill="#1d1233" opacity="0.75" />}
    </svg>
  );
}

function Bomb({ heat }: { heat: number }) {
  return (
    <svg className={`lxbm-ball heat-${heat}`} viewBox="-62 -86 124 146" aria-hidden>
      <defs>
        <radialGradient id="lxbm-body" cx="0.34" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#6c7488" />
          <stop offset="0.35" stopColor="#2c3140" />
          <stop offset="1" stopColor="#07080c" />
        </radialGradient>
        <radialGradient id="lxbm-hot" cx="0.5" cy="0.6" r="0.62">
          <stop offset="0" stopColor="#ff5a1f" />
          <stop offset="0.6" stopColor="#ff3d00" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ff3d00" stopOpacity="0.1" />
        </radialGradient>
      </defs>
      <circle cy="8" r="44" fill="url(#lxbm-body)" />
      {heat > 0 && <circle cy="8" r="44" fill="url(#lxbm-hot)" opacity={[0, 0.5, 0.75, 1][heat]} />}
      <rect x="-12" y="-45" width="24" height="14" rx="4" fill="#3a4050" />
      <rect x="-12" y="-45" width="24" height="4.5" rx="2.2" fill="#8b93a6" />
      <ellipse cx="-17" cy="-12" rx="12" ry="7" fill="#fff" opacity="0.35" transform="rotate(-35 -17 -12)" />
      <g className="lxbm-smile">
        <ellipse cx="-11" cy="10" rx="5" ry={heat > 1 ? 8 : 7} fill="#fff" />
        <ellipse cx="11" cy="10" rx="5" ry={heat > 1 ? 8 : 7} fill="#fff" />
        <circle cx="-10" cy={heat > 1 ? 8 : 12} r="2.8" fill="#111" />
        <circle cx="12" cy={heat > 1 ? 8 : 12} r="2.8" fill="#111" />
        {heat > 1 ? <ellipse cx="1" cy="29" rx="6" ry="4.5" fill="#111" stroke="#fff" strokeWidth="2" /> : <path d="M-9 26q10 7 20 0" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />}
      </g>
      <path d="M0 -45c2 -14 18 -20 26 -12" stroke="#c8a165" strokeWidth="4" strokeLinecap="round" fill="none" />
      <Spark x={27} y={-58} />
      {/* it ticks: more lines, faster */}
      <g className="lxbm-ticks">
        {[1, 2, 3].slice(0, heat).map((k) => (
          <path key={k} d={`M${-46 - k * 6} ${-6 - k * 5}q${-6 - k} ${14 + k * 5} 0 ${28 + k * 10}M${46 + k * 6} ${-6 - k * 5}q${6 + k} ${14 + k * 5} 0 ${28 + k * 10}`} />
        ))}
      </g>
    </svg>
  );
}

function Spark({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="lxbm-spark">
        <path d="M0 -13L3 -4 12 -7 5 0 12 7 3 4 0 13 -3 4 -12 7 -5 0 -12 -7 -3 -4Z" fill="#ffb300" />
        <circle r="5" fill="#fffde7" />
      </g>
    </g>
  );
}

const ARROW_PATH = 'M12 3L21 13H15.500V21H8.500V13H3Z';
const TURN: Record<BombArrow, number> = { up: 0, right: 90, down: 180, left: 270 };
const Arrow = ({ way }: { way: BombArrow }) => (
  <svg className="lxbm-arrow" viewBox="0 0 24 24" aria-hidden>
    <path d={ARROW_PATH} transform={`rotate(${TURN[way]} 12 12)`} fill="currentColor" />
  </svg>
);

/** the holder's task; the others see it too, but cannot answer */
function Card({ task, who, picked, no }: { task: BombTask; who: number; picked?: number; no?: boolean }) {
  const title = picked !== undefined ? (no ? 'Wrong!' : 'Right!') : who > 0 ? `${NAMES[who]} must solve` : task.kind === 'sum' ? 'Quick sum!' : task.prompt;
  const wide = task.kind === 'bigger' || task.kind === 'odd';
  return (
    <div className={`lxbm-card k-${task.kind}${who > 0 ? ' theirs' : ''}${no ? ' no' : ''}`}>
      <small>{title}</small>
      <div className={`lxbm-task${wide ? ' wide' : ''}`}>
        {task.kind === 'sum' && <b className="lxbm-sum">{task.prompt}</b>}
        {task.kind === 'colour' && (
          <b className="lxbm-word" style={{ color: task.ink && BOMB_INK_HEX[task.ink] }}>
            {task.word}
          </b>
        )}
        {task.kind === 'count' && (
          <span className="lxbm-dots">
            {(task.dots ?? []).map(([x, y], i) => (
              <i key={i} style={place([x * 100, y * 100])} />
            ))}
          </span>
        )}
        {task.kind === 'arrow' && task.arrow && (
          <b className="lxbm-way">
            <Arrow way={task.arrow} />
          </b>
        )}
        <div className={`lxbm-picks n${task.choices.length}`}>
          {task.choices.map((c, i) => (
            <span key={i} className={`lxbm-pick${picked === i ? (no ? ' bad' : ' good') : ''}`}>
              {task.kind === 'arrow' ? <Arrow way={c as BombArrow} /> : <b>{task.kind === 'colour' ? c.toUpperCase() : c}</b>}
              {picked === i && <em>{no ? '✗' : '✓'}</em>}
              <i data-pick={i} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** the hidden timer drawn as a burning cord: only here, never in the game */
function Cord({ left, note }: { left: number; note?: string }) {
  const end = 26 + left * 166;
  return (
    <div className="lxbm-card dark">
      <small>The secret timer</small>
      <svg className="lxbm-cord" viewBox="0 0 200 44" aria-hidden>
        <path d="M30 24H194" className="ash" />
        {left > 0 && <path d={`M26 24H${end}`} className="cord" />}
        {left > 0 && <path d={`M26 24H${end}`} className="twist" />}
        <circle cx="16" cy="24" r="13" fill="#1b1e28" stroke="#6c7488" strokeWidth="1.5" />
        <ellipse cx="11" cy="18" rx="4" ry="2.5" fill="#fff" opacity="0.4" transform="rotate(-35 11 18)" />
        <Spark x={left > 0 ? end : 27} y={24} />
      </svg>
      <small className="lxbm-hint">{note ?? '🙈 Nobody can see it'}</small>
    </div>
  );
}

function Seat({ i, s }: { i: number; s: BombScene }) {
  const n = s.hearts.length;
  const h = s.hearts[i];
  const max = s.max ?? 3;
  const gone = !!s.gone?.includes(i);
  const won = s.signs?.[i] === '🥇';
  const mood: Mood = won ? 'won' : s.boom === i ? 'soot' : h === 0 || gone ? 'out' : s.holder === i ? 'afraid' : 'ok';
  const [x, y] = SPOTS[n][i];
  const cls = ['lxbm-seat', n > 4 && 'mini', s.holder === i && 'holds', (h === 0 || gone) && s.boom !== i && 'out', y > 80 || y < 20 ? 'end' : 'side'];
  return (
    <div className={cls.filter(Boolean).join(' ')} data-seat={i} style={{ ...place([x, y]), ['--pc' as string]: PARTY_COLORS_8[i] }}>
      <Face mood={mood} />
      <span className="lxbm-who">
        {n <= 4 && <b>{NAMES[i]}</b>}
        <span className="lxbm-hearts">
          {Array.from({ length: max }, (_, k) => (
            <i key={k} className={k < h ? '' : 'lost'}>
              ❤️
            </i>
          ))}
        </span>
      </span>
      {s.signs?.[i] && <em className={`lxbm-sign${/[a-z]/.test(s.signs[i]) ? ' word' : ''}`}>{s.signs[i]}</em>}
      <i className="lxbm-at" data-at={i} />
    </div>
  );
}

export function BombScenes({ scene: s }: { scene: BombScene }) {
  const spots = SPOTS[s.hearts.length];
  const to = s.big ? ([50, 53] as [number, number]) : s.holder === undefined ? null : restOf(spots[s.holder]);
  const fly = to && s.from !== undefined ? restOf(spots[s.from]) : null;
  return (
    <div className="lxbm">
      <div className="lxbm-table">
        <div className="lxbm-felt" />
        {s.round && <span className="lxbm-round">{`Round ${s.round}`}</span>}
        {s.ring && (
          <svg className="lxbm-ring" viewBox="-50 -50 100 100" aria-hidden>
            {[0, 90, 180, 270].map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <path d="M-8 38A39 39 0 0 1 -37 11" />
                <path d="M-42 17L-38 9 -31 14" />
              </g>
            ))}
          </svg>
        )}
        {s.hearts.map((_, i) => (
          <Seat key={i} i={i} s={s} />
        ))}
        {spots.map((p, i) => (
          <i key={i} className="lxbm-rest" data-rest={i} style={place(restOf(p))} />
        ))}
        {to && (
          <div key={`${s.from}-${s.holder}`} className={`lxbm-bomb${s.big ? ' big' : ''}${fly ? ' fly' : ''}${s.no ? ' shakes' : ''}`} style={{ ...place(to), ...(fly && { ['--fx' as string]: `${fly[0]}%`, ['--fy' as string]: `${fly[1]}%` }) }}>
            <Bomb heat={s.heat ?? 0} />
            {s.no && <em>❌</em>}
          </div>
        )}
        {s.boom !== undefined && (
          <div className="lxbm-blast" style={place(blastOf(spots[s.boom]))}>
            <svg viewBox="-60 -60 120 120" aria-hidden>
              <path d="M0 -56L12 -26 42 -40 29 -11 58 0 29 12 44 40 12 27 0 56 -12 27 -42 42 -28 12 -58 0 -28 -11 -40 -40 -12 -26Z" fill="#ff6d00" stroke="#ffd54a" strokeWidth="4" strokeLinejoin="round" />
              <ellipse rx="39" ry="17" fill="#ffe082" />
            </svg>
            <b>BOOM!</b>
          </div>
        )}
      </div>
      {s.task && <Card task={s.task} who={(s.picked === undefined || s.no ? s.holder : s.from) ?? 0} picked={s.picked} no={s.no} />}
      {s.fuse !== undefined && <Cord left={s.fuse} note={s.fuseNote} />}
      {s.offer && (
        <div className="lxbm-card dark offer">
          <small>{s.picked === 0 ? 'Back in the game!' : 'Come back with ❤️'}</small>
          <span className="lxbm-pick good">
            <b>🪙 Pay coins</b>
            {s.picked === 0 && <em>✓</em>}
            <i data-pick={0} />
          </span>
        </div>
      )}
      {s.note && (
        <div className="lxbm-card dark">
          <b className="lxbm-note">{s.note}</b>
        </div>
      )}
    </div>
  );
}
