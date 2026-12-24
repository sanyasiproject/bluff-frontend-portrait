// Raja Mantri Chor Sipahi's sample board: a small wooden table with a rangoli and four paper chits, and the paper the points are written on. Who sees which chit and every point follow the server's rules
import '../../styles/learn-rmcs.css';
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { RMCS_EMOJI, RMCS_NAMES, RMCS_POINTS, RMCS_ROLES, type RmcsRole } from '../../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];
export const COLORS = ['#ffb300', '#26c6b4', '#b55bff', '#ff5f5f'];

/** a finished round on the paper: everyone's chit, and if the Mantri found the Chor */
export interface RmcsLine {
  roles: RmcsRole[];
  right: boolean;
}

export interface RmcsScene {
  view?: 'table' | 'paper';
  /** the chits of You, Asha, Ravi and Meera */
  roles: RmcsRole[];
  /** still in the middle, being mixed */
  mixed?: boolean;
  /** all four turned up, to show what each one gives */
  faces?: boolean;
  /** who has opened his chit */
  opened: number[];
  /** the seat the Mantri tapped; null: no tap in time */
  guess?: number | null;
  /** the points of the round are on the chits */
  paid?: boolean;
  round?: number;
  rounds?: number;
  /** seconds left */
  sec?: number;
  left?: number[];
  /** the host took this player out */
  removed?: number;
  bots?: number[];
  /** what these players say */
  says?: Record<number, string>;
  lines?: RmcsLine[];
  /** the rounds this picture is about */
  fresh?: number[];
  /** the game is over: the winners get a cup */
  done?: boolean;
}

/* ---------- playing ---------- */

const LETTER: Record<string, RmcsRole> = { R: 'raja', M: 'mantri', C: 'chor', S: 'sipahi' };
function read(chits: string): RmcsRole[] {
  const roles = [...chits].map((c) => LETTER[c]);
  if ([...roles].sort().join() !== [...RMCS_ROLES].sort().join()) throw new Error(`not the four chits: ${chits}`);
  return roles;
}

/** "MRCS": the chits of You, Asha, Ravi and Meera, all still shut */
export const deal = (chits: string, more: Partial<RmcsScene> = {}): RmcsScene => ({ roles: read(chits), opened: [], ...more });
/** these players open their chits */
export const open = (s: RmcsScene, seats: number[], more: Partial<RmcsScene> = {}): RmcsScene => ({ ...s, opened: [...s.opened, ...seats], ...more });
/** all four are open: the Mantri has to guess */
export const ready = (chits: string, more: Partial<RmcsScene> = {}): RmcsScene => deal(chits, { opened: [0, 1, 2, 3], ...more });

export const seatOf = (s: RmcsScene, role: RmcsRole): number => s.roles.indexOf(role);
/** the two players the Mantri may tap */
export const suspects = (s: RmcsScene): number[] => [0, 1, 2, 3].filter((i) => s.roles[i] === 'chor' || s.roles[i] === 'sipahi');
const phaseOf = (s: RmcsScene): 'open' | 'guess' | 'result' => (s.guess !== undefined ? 'result' : s.opened.length === s.roles.length ? 'guess' : 'open');
const rightOf = (s: RmcsScene): boolean => s.guess === seatOf(s, 'chor');

/** the Mantri taps this player (null: too late) */
export function guess(s: RmcsScene, seat: number | null, more: Partial<RmcsScene> = {}): RmcsScene {
  if (phaseOf(s) !== 'guess') throw new Error('the Mantri cannot guess now');
  if (seat !== null && !suspects(s).includes(seat)) throw new Error(`${NAMES[seat]} cannot be tapped`);
  return { ...s, guess: seat, sec: undefined, ...more };
}

/** a round's points: after a wrong guess the Mantri and the Chor swap theirs */
const pointsOf = (roles: RmcsRole[], right: boolean): number[] =>
  roles.map((r) => RMCS_POINTS[right ? r : r === 'mantri' ? 'chor' : r === 'chor' ? 'mantri' : r]);
export const points = (s: RmcsScene): number[] => pointsOf(s.roles, rightOf(s));

/** the paper after these rounds: "MRCS+" the Mantri was right, "SMRC-" wrong */
export const paper = (rounds: string[], more: Partial<RmcsScene> = {}): RmcsScene => ({
  view: 'paper',
  roles: [],
  opened: [],
  lines: rounds.map((r) => ({ roles: read(r.slice(0, 4)), right: r[4] === '+' })),
  ...more,
});
/** what each player got in this round of the paper (from 1) */
export const got = (s: RmcsScene, round: number): number[] => pointsOf(s.lines![round - 1].roles, s.lines![round - 1].right);
export const totals = (s: RmcsScene): number[] => NAMES.map((_, i) => (s.lines ?? []).reduce((a, _l, r) => a + got(s, r + 1)[i], 0));
/** the most points among those who stayed; equal points share it */
export function winners(s: RmcsScene): number[] {
  const sum = totals(s);
  const in_ = [0, 1, 2, 3].filter((i) => !s.left?.includes(i));
  const best = Math.max(...in_.map((i) => sum[i]));
  return in_.filter((i) => sum[i] === best);
}

/* ---------- where to point ---------- */

/** the selectors of a player's chit, name and points; a round of a player on the paper, a total */
export const at = (what: 'chit' | 'name' | 'pts' | 'tick' | 'says' | 'cell' | 'total', i: number | string): string => `[data-${what}="${i}"]`;
export const PLAQUE = '[data-plaque]';
export const CLOCK = '[data-sec]';

/* ---------- drawing ---------- */

const color = (i: number) => ({ '--pc': COLORS[i] }) as CSSProperties;

function Chit({ s, i }: { s: RmcsScene; i: number }) {
  const phase = phaseOf(s);
  const role = s.roles[i];
  const isOpen = s.opened.includes(i);
  // what everyone sees: the Raja once he opens, the Mantri from the guess on, all chits at the end of the round
  const all = s.faces || phase === 'result' || (role === 'raja' && isOpen) || (role === 'mantri' && phase === 'guess');
  const face = all || (i === 0 && isOpen);
  const got = s.paid ? points(s)[i] : RMCS_POINTS[role];
  const mine = i === 0 && !s.mixed && !isOpen;
  return (
    <div className={cx('lxrm-spot', `at-${i}`, all && !s.faces && phase !== 'result' && 'known')}>
      {face ? (
        <span key="face" className={cx('lxrm-face', `r-${role}`)} data-chit={i}>
          <i>{RMCS_EMOJI[role]}</i>
          <b>{RMCS_NAMES[role]}</b>
          <small className={cx('lxrm-pts', s.paid && (got ? 'up' : 'none'))} data-pts={i}>
            {got}
          </small>
          {!all && <em className="lxrm-badge hush">🤫</em>}
          {s.guess === i && <em className="lxrm-badge pick">🔍</em>}
        </span>
      ) : (
        <span key="back" className={cx('lxrm-back', mine && 'mine', (mine || phase === 'guess') && 'tagged')} data-chit={i}>
          <i>?</i>
          {isOpen && (
            <em className="lxrm-badge tick" data-tick={i}>
              ✓
            </em>
          )}
          {mine && <small className="lxrm-tag">Tap!</small>}
          {phase === 'guess' && <small className="lxrm-tag red">Chor?</small>}
        </span>
      )}
    </div>
  );
}

function Plaque({ s }: { s: RmcsScene }) {
  const phase = phaseOf(s);
  const right = rightOf(s);
  const text = phase === 'guess' ? 'Who is the Chor?' : phase === 'open' || s.faces ? `Round ${s.round ?? 1}/${s.rounds ?? 5}` : right ? 'Pakda gaya!' : s.guess === null ? 'Time ran out' : 'Chor bach gaya!';
  return (
    <div className={cx('lxrm-plaque', phase === 'guess' && 'hot', phase === 'result' && (right ? 'good' : 'bad'))} data-plaque="">
      {phase !== 'open' && !s.faces && <i>{phase === 'guess' ? '🔍' : right ? '🦹' : '😈'}</i>}
      <b>{text}</b>
      {s.sec !== undefined && (
        <span className={cx('lxrm-sec', s.sec <= 3 && 'late')} data-sec="">
          ⏱ {s.sec}
        </span>
      )}
    </div>
  );
}

function Table({ s }: { s: RmcsScene }) {
  return (
    <div className={cx('lxrm-table', s.mixed && 'mixed')}>
      <div className="lxrm-wood">
        <i className="lxrm-rangoli" />
      </div>
      {!s.says && <Plaque s={s} />}
      {NAMES.map((name, i) => (
        <span key={name} className={cx('lxrm-name', `at-${i}`, i === 0 && 'me', (s.left?.includes(i) || s.removed === i) && 'gone')} style={color(i)} data-name={i}>
          {s.bots?.includes(i) && <i>🤖</i>}
          {s.left?.includes(i) && <i>🚪</i>}
          {s.removed === i && <i>🚫</i>}
          <b>{name}</b>
        </span>
      ))}
      {s.roles.map((_, i) => (
        <Chit key={i} s={s} i={i} />
      ))}
      {Object.entries(s.says ?? {}).map(([i, text]) => (
        <span key={i} className={cx('lxrm-says', `at-${i}`)} data-says={i}>
          {text}
        </span>
      ))}
    </div>
  );
}

function Paper({ s }: { s: RmcsScene }) {
  const lines = s.lines ?? [];
  const sum = totals(s);
  const won = s.done ? winners(s) : [];
  const gone = (i: number) => s.left?.includes(i) && 'gone';
  return (
    <div className="lxrm-table">
      <div className="lxrm-wood" />
      <div className="lxrm-paper">
        <table>
          <thead>
            <tr>
              <th />
              {NAMES.map((name, i) => (
                <th key={name} className={cx('who', gone(i))} style={color(i)} data-name={i}>
                  <b>{name}</b>
                  {gone(i) && <i>🚪</i>}
                </th>
              ))}
              <th>🧐</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: s.rounds ?? 5 }, (_, r) => (
              <tr key={r} className={cx(s.fresh?.includes(r + 1) && 'fresh')}>
                <th>{r + 1}</th>
                {NAMES.map((name, i) => (
                  <td key={name} className={cx(gone(i), i === 0 && 'me')} data-cell={`${i}-${r + 1}`}>
                    {lines[r] && (
                      <>
                        <i>{RMCS_EMOJI[lines[r].roles[i]]}</i>
                        <span>{got(s, r + 1)[i]}</span>
                      </>
                    )}
                  </td>
                ))}
                <td className="lxrm-mark">{lines[r] ? (lines[r].right ? '✅' : '❌') : ''}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th>=</th>
              {NAMES.map((name, i) => (
                <td key={name} className={cx(gone(i), i === 0 && 'me', won.includes(i) && 'won')}>
                  <b data-total={i}>{sum[i]}</b>
                  {won.includes(i) && <i>🏆</i>}
                </td>
              ))}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export function RmcsScenes({ scene }: { scene: RmcsScene }) {
  return (
    <div className="lxrm">
      <div className="lxrm-in">{scene.view === 'paper' ? <Paper s={scene} /> : <Table s={scene} />}</div>
    </div>
  );
}
