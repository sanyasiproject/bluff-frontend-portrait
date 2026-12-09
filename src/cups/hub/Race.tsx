// The table as a race: faces on tracks, moved along by points toward a chequered line ("Top 2 → Final").
// Shared byte-identical in both apps. Transform only; they stand still under reduced motion.
import { Fragment, useEffect, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import type { CupView } from '../../types';
import { SideAvatars, sideLabel, sideMembers, teamOf } from '../bits';
import { nextText, stageRows } from './Standings';
import '../../styles/cups.css';
import '../../styles/cups-bracket.css';

export interface RaceProps {
  cup: CupView;
  stage: string;
  meSide: string | null;
}

/** the finish: the most points a side can make in this stage (3 a game, games still to come included) */
function finishPoints(cup: CupView, stage: string, sides: string[]): number {
  const ms = cup.matches.filter((m) => m.stage === stage && m.result?.how !== 'void');
  const games = Math.max(1, ...sides.map((s) => ms.filter((m) => m.slots.some((x) => x.side === s)).length));
  return 3 * games;
}

const pts = (n: number) => (n === 1 ? '1 pt' : `${Number.isInteger(n) ? n : n.toFixed(1)} pts`);

/** a lane per side, best first; once the table is done, those going on cross the line */
export function Race({ cup, stage, meSide }: RaceProps) {
  const st = cup.stages.find((s) => s.id === stage);
  const rows = st ? stageRows(cup, stage) : [];
  // the runners start at the line and run to their places a moment after showing
  const [go, setGo] = useState(reducedMotion);
  useEffect(() => {
    if (go) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => (inner = requestAnimationFrame(() => setGo(true))));
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [go]);
  if (!st || !rows.length) return <p className="cup-st-empty">The race starts with the cup</p>;
  const finish = finishPoints(
    cup,
    stage,
    rows.map((r) => r.side),
  );
  const next = nextText(cup, stage);
  const top = Math.max(0, ...rows.map((r) => r.points));
  const cut = st.cut > 0 && rows.some((r) => r.played > 0) ? st.cut : 0;
  return (
    <div className={cx('cup-race', st.done && 'done')}>
      <div className="cup-race-cap">
        <b className="cup-race-title">{st.kind === 'group' ? `${st.name} race` : 'Points race'}</b>
        <span className="cup-race-goal">{next ?? 'Top of the table wins'}</span>
      </div>
      <div className="cup-race-field">
        <i className="cup-race-flag" aria-hidden />
        {rows.map((r, i) => {
          const team = teamOf(cup, r.side);
          const gone = cup.gone.includes(r.side) || sideMembers(cup, r.side).every((p) => p.left);
          const through = st.done && r.goesOn;
          const f = through ? 1 : Math.min(0.94, r.points / finish);
          const style = { '--f': go ? f : 0, '--d': `${i * 90}ms`, ...(team && { '--team': team.color }) } as CSSProperties;
          return (
            <Fragment key={r.side}>
              <div
                className={cx(
                  'cup-race-lane',
                  r.goesOn && 'goes',
                  r.side === meSide && 'me',
                  gone && 'gone',
                  through && 'through',
                  f > 0.55 && 'flip',
                  team && 'team',
                )}
                style={style}
              >
                <span className="cup-race-rank">{r.rank}</span>
                <div className="cup-race-track">
                  <div className="cup-race-slide">
                    <span className="cup-race-runner">
                      {r.rank === 1 && top > 0 && !gone && (
                        <i className="cup-race-crown" aria-hidden>
                          👑
                        </i>
                      )}
                      <SideAvatars cup={cup} side={r.side} size="sm" />
                      <span className="cup-race-tag">
                        <b data-no-translate>{sideLabel(cup, r.side)}</b>
                        <em>{through ? '✓' : pts(r.points)}</em>
                      </span>
                    </span>
                  </div>
                </div>
              </div>
              {cut > 0 && i === cut - 1 && i < rows.length - 1 && <div className="cup-race-cut" aria-hidden />}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
