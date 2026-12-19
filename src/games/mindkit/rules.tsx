// Rules-sheet parts for the mind games: small felt pictures of coin piles and the sheet's sections
import '../../styles/mind-coins.css';
import '../../styles/mind-rules.css';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { PARTY_COLORS } from '../../types';
import { CoinPile } from './coins';

/** one rule as a little picture on felt, a title and a short line */
export function RulePic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="mk-rule-pic">
      <div className="mk-rule-felt" aria-hidden>
        {children}
      </div>
      <figcaption>
        {title}
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

/** a row of still piles: counts under them, picked coins lifted, a tag over any pile */
export function MiniPiles({ piles, cw = 18, cap = 10, picks = [], tags = [], dim = [] }: { piles: number[]; cw?: number; cap?: number; picks?: number[]; tags?: (string | null)[]; dim?: number[] }) {
  return (
    <div className="mk-mini" style={{ '--cw': `${cw}px` } as CSSProperties}>
      {piles.map((n, i) => (
        <span key={i} className={cx('mk-mini-pile', dim.includes(i) && 'dim')}>
          {tags[i] && <em>{tags[i]}</em>}
          <CoinPile n={n} cw={cw} cap={cap} pick={picks[i] ?? 0} />
          <b>{n}</b>
        </span>
      ))}
    </div>
  );
}

/** how the 3–4 player formats end for a game: the team that loses (default: can't move); knockout's round win (default: the last move), or misère's out */
export interface MindFormatLines {
  teamLose?: string;
  koWin?: string;
  /** misère Nim: the last coin knocks you out instead of winning the round */
  koOut?: string;
}

/** the "3–4 players" section: Teams (2 vs 2) and Knockout (the last move wins each round; misère: the last coin is out) */
export function MindFormatsRules({ teamLose = "The team that can't move on its turn loses.", koWin = 'Make the last move of a round and you win the round.', koOut }: MindFormatLines) {
  return (
    <section className="mk-rules-sec mk-rules-formats">
      <h4>3–4 players</h4>
      <p className="mk-fmt-head">🔵 Teams · 2 vs 2</p>
      <p>Partners sit opposite: 🔵 against 🟠.</p>
      <p>The teams take turns in turn: a 🔵 player, then a 🟠 player, round the table.</p>
      <p>{teamLose}</p>
      <p>If a partner leaves, the other plays on alone.</p>
      {koOut ? (
        <>
          <p className="mk-fmt-head">❌ Knockout · 3 or 4 players</p>
          <p>{koOut}</p>
          <p>You finish in the worst place still open.</p>
          <p>The rest get a fresh deal and play on.</p>
          <p>The last one in wins.</p>
        </>
      ) : (
        <>
          <p className="mk-fmt-head">🏆 Knockout · 3 or 4 players</p>
          <p>{koWin}</p>
          <p>You finish in the best place still open: 1st, then 2nd, and so on.</p>
          <p>The rest get a fresh deal and play on.</p>
          <p>The one left at the end finishes last.</p>
        </>
      )}
    </section>
  );
}

/** the sheet: pictures, the rules in short lines, options, and how to play on the phone */
export function MindRulesSheet({ pics, lines, options, controls, formats = {} }: { pics: ReactNode; lines: string[]; options?: string[]; controls: string[]; formats?: MindFormatLines }) {
  return (
    <div className="mk-rules" style={{ '--me': PARTY_COLORS[0] } as CSSProperties}>
      <div className="mk-rules-pics">{pics}</div>
      <ul>
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      {options && options.length > 0 && (
        <section className="mk-rules-sec">
          <h4>Lobby options</h4>
          {options.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </section>
      )}
      <MindFormatsRules {...formats} />
      <section className="mk-rules-sec">
        <h4>Controls</h4>
        {controls.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </section>
    </div>
  );
}

/** little stairs rising to the right: coins on each step, the ground on the left */
export function MiniStairs({ steps, ground = 0, hot = -1, pick = 0, cw = 15, tag }: { steps: number[]; ground?: number; hot?: number; pick?: number; cw?: number; tag?: string }) {
  return (
    <div className="mk-mini-stairs" style={{ '--cw': `${cw}px` } as CSSProperties}>
      <span className="mk-mini-col">
        <CoinPile n={ground} cw={cw} cap={6} />
        <span className="mk-mini-step ground" />
      </span>
      {steps.map((n, i) => (
        <span key={i} className={cx('mk-mini-col', i === hot && 'hot')}>
          {i === hot && tag && <em>{tag}</em>}
          <CoinPile n={n} cw={cw} cap={6} pick={i === hot ? pick : 0} />
          <span className="mk-mini-step" style={{ height: 18 + i * 12 }}>
            <b>{n}</b>
          </span>
        </span>
      ))}
    </div>
  );
}
