// "Your cup" on the Ready step: trophy and name, the way to the trophy as steps (from the engine's shape), about how many matches, the games
import { useMemo, type CSSProperties } from 'react';
import { GameArt } from '../../art/GameArt';
import { cx } from '../../lib/cards';
import { gameInfo, type CupSettings } from '../../types';
import { cupShape } from '../engine';
import { entryOf } from '../entry/amounts';
import { ENTRY_UI } from '../entry/text';
import { useServerNow } from '../kit';
import { Trophy } from '../Trophy';
import { settingsArt } from '../trophyArt';
import { whenText } from '../when';
import { MODE_INFO, bestOfText, joinText, sidesText } from './presets';
import { StyleFlow } from './StyleStep';

export function CupSummary({ s, className }: { s: CupSettings; className?: string }) {
  const shape = useMemo(() => cupShape(s, s.maxSides), [s]);
  const art = useMemo(() => settingsArt(s), [s]);
  const list = s.games.list;
  const now = useServerNow(60_000);
  const open = s.format === 'open';
  return (
    <section className={cx('ccr-sum', className)} aria-label="Your cup">
      <header className="ccr-sum-head">
        <Trophy {...art} size={46} />
        <span className="ccr-sum-title">
          <b data-no-translate>{s.name.trim() || 'Your cup'}</b>
          <StyleFlow s={s} />
        </span>
      </header>
      <ol className="ccr-flow" aria-label="The way to the trophy">
        {shape.steps.map((st, i) => (
          <li key={st.key} className="ccr-flow-step" style={{ '--i': i } as CSSProperties}>
            <b>{st.name}</b>
            <small>{st.detail}</small>
          </li>
        ))}
        <li className="ccr-flow-cup" aria-label="Trophy">
          <Trophy {...art} size={30} glow={false} shine={false} />
        </li>
      </ol>
      <p className="ccr-sum-line">
        <span>{`With ${sidesText(s)}`}</span>
        {!open && <span>{shape.matches === 1 ? 'about 1 match' : `about ${shape.matches} matches`}</span>}
        {open && s.closeAt && <span>{`open till ${whenText(s.closeAt, now)}`}</span>}
      </p>
      <div className="ccr-sum-chips">
        <span className="ccr-chip ccr-chip-games">
          <span className="ccr-chip-arts" aria-hidden>
            {list.slice(0, 4).map((p) => (
              <i key={p.game}>
                <GameArt kind={p.game} />
              </i>
            ))}
          </span>
          {list.length === 1 ? gameInfo(list[0].game).name : `${list.length} games · ${MODE_INFO[s.games.mode].name}`}
        </span>
        {entryOf(s) > 0 && <span className="ccr-chip">{ENTRY_UI.chip(entryOf(s))}</span>}
        {!!s.startAt && <span className="ccr-chip">⏰ {open ? `Meet at ${whenText(s.startAt, now)}` : `Starts ${whenText(s.startAt, now)}`}</span>}
        <span className="ccr-chip">⏱ {joinText(s.turnUpMin)}</span>
        {(s.bestOf > 1 || s.finalBestOf > 1) && <span className="ccr-chip">🔁 {bestOfText(s)}</span>}
        {s.teams && <span className="ccr-chip">{s.pairs ? '👥 Teams of 2 · Pair up' : '👥 Teams of 2'}</span>}
      </div>
    </section>
  );
}
