import { useMemo } from 'react';
import { cx } from '../../lib/cards';
import { KancheTray } from './Tray';
import { DIR_ARROW, ruleDiagrams, workedExample, type TiltPreview } from './lib';
import '../../styles/kanche.css';
import '../../styles/kanche-over.css';

// Kanche Jhatka's rules: four pictured steps, the short version, then sections and a worked example drawn on small trays by the shared simulator

const SECTIONS: [string, string[]][] = [
  ['🟫 Tray and pillars', ['The tray is 6 × 6, 7 × 7 or 8 × 8. With Pillars on, 4 stone pillars stand inside it; marbles stop at them.']],
  [
    '👆 A turn',
    [
      'Place: drop one marble on any empty edge square. Tap another edge square (or Undo place) to move it before you tilt.',
      'Tilt: swipe the tray, or tap an arrow to see where everything rolls, then tap the big Tilt button. Every loose marble rolls as far as it can.',
      'Lock: 3 of your colour touching side by side (4 with 2 players) lock for good, 1 point each. Locks only happen after a tilt.',
      'No empty edge square? You just tilt, and that marble is lost.',
    ],
  ],
  ['🎁 Gifts', ['If your tilt locks someone else’s marbles, the points go to them. With Tilt preview on, the Tilt button turns red and their marbles glow red before you tilt.']],
  ['🟠 Khatra glow', ['With Khatra glow on, loose marbles that one tilt would lock glow orange at the start of each turn.']],
  ['🌱 Grow rule', ['Touch: one loose marble touching your locked group locks and joins it.', 'Pair: it takes 2 loose marbles touching your locked group together.']],
  [
    '🏁 Game end and ties',
    [
      'Everyone has the same number of marbles: one per round (Chakkar). The last round is Aakhri Chakkar.',
      'Most locked marbles wins. Ties: the bigger locked group, then more locked by yourself, then fewer lost, then the later seat.',
    ],
  ],
  ['🚪 Leaving', ['If a player leaves, their marbles turn grey: they still roll and block but never lock or score.']],
];

const noop = () => undefined;

/** a small still tray for the sheet */
function MiniTray({ size, cells, locked, marks, ghost, fresh, khatra = [] }: { size: number; cells: number[]; locked: boolean[]; marks: number[]; ghost: TiltPreview | null; fresh: number[]; khatra?: number[] }) {
  return (
    <KancheTray
      mini
      size={size}
      cells={cells}
      locked={locked}
      khatra={new Set(khatra)}
      placed={null}
      edges={new Set()}
      roll={{ seq: 1, moves: [], locked: fresh }}
      ghost={ghost}
      lean={null}
      over={false}
      canSwipe={false}
      onTapCell={noop}
      onLean={noop}
      onSwipe={noop}
      mine={0}
      marks={marks}
    />
  );
}

/** Kanche Jhatka's rules; shown in the lobby and as the How to play sheet */
export function KancheRules() {
  const diagrams = useMemo(ruleDiagrams, []);
  const steps = useMemo(workedExample, []);
  return (
    <div className="kc-rules">
      <ol className="kc-steps">
        {diagrams.map((d, k) => (
          <li key={d.title} className={cx('kc-step', d.title === 'Gift warning' && 'gift')}>
            <div className="kc-step-tray">
              <MiniTray size={5} cells={d.cells} locked={d.locked} marks={d.marks} ghost={d.ghost} fresh={d.fresh} />
              {d.dir && <b className="kc-ex-dir">{DIR_ARROW[d.dir]}</b>}
            </div>
            <div>
              <h5>
                <i>{k + 1}</i>
                {d.title}
              </h5>
              <p>{d.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <ul className="ludo-rules">
        <li>🔮 On your turn, drop one marble on any empty edge square, then tilt the tray up, down, left or right.</li>
        <li>🎳 Every loose marble rolls until it hits a wall, a pillar or another marble.</li>
        <li>🔒 When 3 of your marbles touch side by side (4 with 2 players) they lock for good and score a point each. Locked marbles are walls for everyone.</li>
        <li>🎁 Careful: your tilt can lock other players’ marbles too, and those points go to them (a gift!).</li>
        <li>🏆 When all marbles are used, most locked marbles wins.</li>
      </ul>
      {SECTIONS.map(([title, lines]) => (
        <section key={title} className="kc-rules-sec">
          <h4>{title}</h4>
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </section>
      ))}
      <section className="kc-rules-sec">
        <h4>📖 Worked example</h4>
        <p>Classic 7 × 7 tray, 2 players: Red and Blue, 4 touching lock, Touch.</p>
        <ol className="kc-example">
          {steps.map((s, k) => (
            <li key={k}>
              <div className="kc-ex-tray">
                <MiniTray size={7} cells={s.cells} locked={s.locked} marks={s.placed !== null ? [s.placed] : []} ghost={null} fresh={s.fresh} khatra={s.khatra} />
                {s.dir && <b className="kc-ex-dir">{DIR_ARROW[s.dir]}</b>}
              </div>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
