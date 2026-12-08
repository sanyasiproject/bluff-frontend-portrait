import { cx } from '../../lib/cards';
import '../../styles/ank.css';

// Ank Nishana's rules: chalk pictures with short captions, a worked example, the scoring bullseye; shown in the lobby and as the How to play sheet

const NUMS = [75, 50, 2, 3, 8, 7];
const BIG = [25, 50, 75, 100];
const kind = (n: number, made?: boolean) => (made ? 'made' : BIG.includes(n) ? 'big' : '');

/** a worked step as tiles: 50 + 8 = 58 (am / bm mark made tiles used again) */
function Step({ a, am, sign, b, bm, r, hit }: { a: number; am?: boolean; sign: string; b: number; bm?: boolean; r: number; hit?: boolean }) {
  return (
    <span className="an-rl-step" data-no-translate>
      <i className={kind(a, am)}>{a}</i>
      <em>{sign}</em>
      <i className={kind(b, bm)}>{b}</i>
      <em>=</em>
      <i className={cx('made', hit && 'hit')}>{r}</i>
    </span>
  );
}

/** chalk rings: exact 10 in the middle, within 5 → 7, within 10 → 5, an arrow in the middle */
function Bullseye() {
  return (
    <svg className="an-eye" viewBox="0 0 120 120" width="92" height="92" aria-hidden>
      <circle cx="60" cy="60" r="56" className="r3" />
      <circle cx="60" cy="60" r="38" className="r2" />
      <circle cx="60" cy="60" r="19" className="r1" />
      <text x="60" y="66" className="t1">
        10
      </text>
      <text x="60" y="34">
        7
      </text>
      <text x="60" y="15.5">
        5
      </text>
      <g className="arrow">
        <line x1="64" y1="56" x2="104" y2="16" />
        <path d="M104 16 l-10 1 l3 3 z M104 16 l-1 10 l-3 -3 z" />
      </g>
    </svg>
  );
}

export function AnkRules() {
  return (
    <div className="an-rules">
      <section className="an-rl">
        <div className="an-rl-pic">
          <span className="an-rl-tgt">
            <small>Target</small>
            <b data-no-translate>812</b>
          </span>
          <span className="an-rl-tiles" data-no-translate>
            {NUMS.map((n) => (
              <i key={n} className={kind(n)}>
                {n}
              </i>
            ))}
          </span>
        </div>
        <p>
          <b>Same numbers for everyone</b>
          <span>Everyone gets the same 6 numbers and a target. All of you play at once, 5 rounds.</span>
        </p>
      </section>
      <section className="an-rl">
        <div className="an-rl-pic an-rl-work">
          <Step a={50} sign="+" b={8} r={58} />
          <Step a={2} sign="×" b={7} r={14} />
          <Step a={58} am sign="×" b={14} bm r={812} hit />
        </div>
        <p>
          <b>Worked example</b>
          <span>Tap a number, a sign, a number. The answer becomes a new tile you can use again. 58 × 14 hits 812!</span>
        </p>
      </section>
      <section className="an-rl">
        <div className="an-rl-pic">
          <Bullseye />
        </div>
        <div className="an-rl-score">
          <b>Points each round</b>
          <span className="an-rl-row">
            <i className="an-badge b-exact">10</i>
            <small>Exact</small>
          </span>
          <span className="an-rl-row">
            <i className="an-badge b-near">7</i>
            <small>Within 5</small>
          </span>
          <span className="an-rl-row">
            <i className="an-badge b-close">5</i>
            <small>Within 10</small>
          </span>
          <span className="an-rl-row">
            <i className="an-badge b-exact">+1</i>
            <small>First exact</small>
          </span>
        </div>
      </section>
      <section className="an-rl">
        <div className="an-rl-pic">
          <span className="an-rl-stick" aria-hidden>
            <i />
          </span>
          <span className="an-rl-lockbtn">🔒 Lock answer</span>
        </div>
        <p>
          <b>Lock in time</b>
          <span>Lock before the chalk runs out. Lock gives your last result; hold a tile to give that number instead.</span>
        </p>
      </section>
      <ul className="ludo-rules">
        <li>➕ Each number once, whole numbers only, never below zero.</li>
        <li>🏆 After 5 rounds the most points wins. Ties go to more exact answers, then the faster total time.</li>
      </ul>
    </div>
  );
}
