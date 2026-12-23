// How a cup runs, in plain words with its picture: the steps for its format, then the rules worth knowing; also the 3-step intro to cups
import { useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import { CUP_FINISH_PRIZE, CUPS, type CupSettings } from '../types';
import { MODE_INFO, joinText, roundsText, styleOf } from './create/presets';
import { StyleArt } from './create/StyleArt';
import { StyleFlow } from './create/StyleStep';
import { entryOf, topWith } from './entry/amounts';
import { ENTRY_UI } from './entry/text';
import { CupModal } from './kit';
import { Coin } from './prize/Coin';
import { TOP_PRIZE, topOf } from './prize/money';
import { SampleCup, type SampleTab } from './SampleCup';
import '../styles/cups-create.css';

export interface HowItWorksProps {
  /** the cup's rules (format, players per game, playoffs, teams, time to join) */
  settings: CupSettings;
  /** shown as a popup with a close button; without it the steps sit in place */
  onClose?: () => void;
  className?: string;
}

interface Line {
  icon: ReactNode;
  text: string;
}

/** points for each place in a game of k (classic: 3 for 1st down to 0 for last; a 1v1 draw is 1 each) */
const placePoints = (k: number, p: number) => Math.round((3 * (k - p)) / (k - 1));

/** "1st 3 · 2nd 2 · 3rd 1" for a game of k */
function pointsLine(k: number): string {
  const parts: string[] = [];
  for (let p = 1; p < k; p++) {
    const pts = placePoints(k, p);
    if (pts > 0) parts.push(`${['1st', '2nd', '3rd', '4th'][p - 1]} ${pts}`);
  }
  return parts.join(' · ');
}

/** what a playoff means, in one line */
const PLAYOFF_LINE: Record<CupSettings['playoff'], string> = {
  none: 'Top of the table lifts the cup',
  final: 'Top 2 play the final',
  ladder3: '2nd plays 3rd. The winner plays 1st in the final',
  semis4: 'Top 4 play semi-finals, then the final',
  ipl4: 'Top 2 get two chances to reach the final, like the IPL',
  table3: 'Top 3 play one final game',
  table4: 'Top 4 play one final game',
};

/** the cup's steps from start to trophy */
function stepsOf(s: CupSettings): Line[] {
  const who = s.teams ? 'Teams' : 'Players';
  const lift: Line = { icon: '🏆', text: 'Win the final to lift the cup' };
  if (s.format === 'knockout') {
    if (s.teams || s.koSize === 2)
      return [
        { icon: '⚔️', text: s.teams ? 'Team v team matches' : 'One v one matches' },
        { icon: '⬆️', text: "Win and go on. Lose and you're out" },
        { icon: '🎟️', text: 'Odd numbers? Some get a free pass' },
        lift,
      ];
    return [
      { icon: '🎲', text: `Tables of ${s.koSize} play at the same time` },
      { icon: '⬆️', text: s.koAdvance === 1 ? 'The winner of each table goes on' : `Top ${s.koAdvance} of each table go on` },
      { icon: '⚔️', text: s.koDuelFinals ? 'The last 4 play one v one semi-finals' : 'The last ones play one final game' },
      lift,
    ];
  }
  if (s.format === 'open')
    return [
      { icon: '🌙', text: 'Open all evening. Friends join any time' },
      { icon: '▶', text: 'Tap Play now and sit with whoever is free' },
      s.points === 'winner'
        ? { icon: '⭐', text: 'Only the winner of a game scores: 3 points' }
        : s.leagueSize === 2
          ? { icon: '⭐', text: 'Win 3 points · draw 1 · lose 0' }
          : { icon: '⭐', text: `Points by place: ${pointsLine(s.leagueSize || 5)}` },
      { icon: '📊', text: `Your best ${CUPS.openBest} games count, so late is fine` },
      { icon: '🏆', text: 'Most points when it closes lifts the cup' },
    ];
  const size = s.teams ? 2 : s.leagueSize;
  const play: Line =
    size === 0
      ? { icon: '🎲', text: 'Everyone plays together each round' }
      : size === 2
        ? { icon: '⚔️', text: s.teams ? 'Team v team, one round at a time' : 'Everyone plays everyone, one round at a time' }
        : { icon: '🎲', text: `Games of ${size}, a new mix each round` };
  const points: Line =
    s.points === 'winner'
      ? { icon: '⭐', text: 'Only the winner of a game scores: 3 points' }
      : size === 2
        ? { icon: '⭐', text: 'Win 3 points · draw 1 · lose 0' }
        : { icon: '⭐', text: `Points by place: ${pointsLine(size === 0 ? Math.min(s.maxSides, 5) : size)}` };
  if (s.format === 'groups')
    return [
      { icon: '🧩', text: `${who} split into ${s.groupCount} groups` },
      { ...play, text: 'Each group is a small points table' },
      points,
      { icon: '⬆️', text: s.groupAdvance === 1 ? 'The top of each group goes on' : `Top ${s.groupAdvance} of each group go on` },
      { icon: '⚔️', text: 'Then a knockout to the final' },
      lift,
    ];
  return [play, points, { icon: '📊', text: 'The points table shows who leads' }, { icon: s.playoff === 'none' ? '🏆' : '⬆️', text: PLAYOFF_LINE[s.playoff] }, ...(s.playoff === 'none' || s.playoff === 'table3' || s.playoff === 'table4' ? [] : [lift])];
}

/** the rules worth knowing besides the steps */
function goodToKnow(s: CupSettings): Line[] {
  const out: Line[] = [{ icon: '⏱', text: s.turnUpMin > 0 ? `${joinText(s.turnUpMin)} a ready match` : 'No time limit to join a match' }];
  const entry = entryOf(s);
  out.push({ icon: <Coin size={15} />, text: entry > 0 ? ENTRY_UI.how(entry, topWith(s)) : `Free entry. 1st wins up to ${formatCoins(topOf(s))} coins` });
  if (entry > 0) out.push({ icon: '↩️', text: s.format === 'open' ? ENTRY_UI.ruleLeaveOpen : ENTRY_UI.ruleLeave });
  if (s.format === 'open') {
    out.push({ icon: '🎁', text: `Play ${CUPS.openMin} games to win coins. Everyone else who does gets ${formatCoins(CUP_FINISH_PRIZE)}` });
    out.push({ icon: '🤝', text: 'Same points: more wins goes first' });
    if (s.startAt) out.push({ icon: '⏰', text: `Everyone gets a reminder ${CUPS.remindMin} minutes before the meeting time` });
    if (s.games.list.length > 1) out.push({ icon: MODE_INFO[s.games.mode].icon, text: `${MODE_INFO[s.games.mode].name}: ${MODE_INFO[s.games.mode].hint.toLowerCase()}` });
    return out;
  }
  out.push({ icon: '🎁', text: `Everyone else who plays to the end gets ${formatCoins(CUP_FINISH_PRIZE)} coins` });
  if (s.teams) out.push({ icon: '👥', text: 'Teams of 2: partners win together' });
  if (s.teams && s.pairs) out.push({ icon: '🪑', text: 'Pair up: each team shares one seat; either partner can play. Real-time games play the usual way.' });
  if (s.games.list.length > 1) out.push({ icon: MODE_INFO[s.games.mode].icon, text: `${MODE_INFO[s.games.mode].name}: ${MODE_INFO[s.games.mode].hint.toLowerCase()}` });
  if (s.bestOf > 1 || s.finalBestOf > 1) out.push({ icon: '🔁', text: s.bestOf === s.finalBestOf ? `Matches are best of ${s.bestOf}` : `Best of ${s.bestOf}, the final best of ${s.finalBestOf}` });
  if (s.thirdPlace) out.push({ icon: '🥉', text: 'Semi-final losers play for 3rd' });
  if (s.format !== 'knockout') out.push({ icon: '📅', text: s.rounds === 0 ? 'Rounds: Auto, everyone meets about once' : `${roundsText(s.rounds)} in the table` });
  out.push({ icon: '🤝', text: 'A tie is played again, then a coin decides' });
  return out;
}

/** the steps and rules as a picture and two short lists, and a sample cup of this style to play through */
function HowBody({ settings: s }: { settings: CupSettings }) {
  const [sample, setSample] = useState<SampleTab | null>(null);
  return (
    <div className="ccx-how">
      <figure className="ccx-how-art">
        <StyleArt settings={s} />
        <figcaption>
          <StyleFlow s={s} />
        </figcaption>
      </figure>
      <ol className="ccx-how-steps">
        {stepsOf(s).map((l, i) => (
          <li key={i} style={{ '--i': i } as CSSProperties}>
            <span className="ccx-how-icon" aria-hidden>
              {l.icon}
            </span>
            <span>{l.text}</span>
          </li>
        ))}
      </ol>
      <ul className="ccx-how-know" aria-label="Good to know">
        {goodToKnow(s).map((l, i) => (
          <li key={i}>
            <span aria-hidden>{l.icon}</span> {l.text}
          </li>
        ))}
      </ul>
      <div className="csx-opens">
        <button type="button" className="btn ghost small csx-open" onClick={() => setSample(styleOf(s))}>
          {s.format === 'open' ? '▶ See an example evening' : '▶ See an example with 8 players'}
        </button>
        <button type="button" className="btn ghost small csx-open" onClick={() => setSample('games')}>
          🎮 Points per game
        </button>
      </div>
      {sample && <SampleCup start={sample} kinds={[...new Set(s.games.list.map((g) => g.game))]} rule={s.points} onClose={() => setSample(null)} />}
    </div>
  );
}

/** how this cup runs; as a popup when onClose is given */
export function HowItWorks({ settings, onClose, className }: HowItWorksProps) {
  if (!onClose)
    return (
      <section className={cx('ccx-how-wrap', className)} aria-label="How it works">
        <HowBody settings={settings} />
      </section>
    );
  return (
    <CupModal onClose={onClose} wide>
      <div className={cx('ccx-how-pop', className)}>
        <h3 className="ccx-how-title">How it works</h3>
        <HowBody settings={settings} />
        <button type="button" className="btn primary ccx-how-ok" onClick={onClose}>
          Got it
        </button>
      </div>
    </CupModal>
  );
}

const INTRO: Line[] = [
  { icon: '🏆', text: 'Make a cup. Friends join with a code' },
  { icon: '▶', text: 'Your match glows when it is ready' },
  { icon: <Coin size={24} />, text: `More players, bigger prize: up to ${formatCoins(TOP_PRIZE)} coins` },
];

/** cups in three picture steps (an empty Cups home) */
export function CupsIntro({ className }: { className?: string }) {
  return (
    <ol className={cx('ccx-intro', className)} aria-label="How cups work">
      {INTRO.map((l, i) => (
        <li key={i} style={{ '--i': i } as CSSProperties}>
          <b className="ccx-intro-no" aria-hidden>
            {i + 1}
          </b>
          <span className="ccx-intro-icon" aria-hidden>
            {l.icon}
          </span>
          <span className="ccx-intro-text">{l.text}</span>
        </li>
      ))}
    </ol>
  );
}
