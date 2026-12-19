// The weighing history and the last claims (byte-identical in both apps), newest first
import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import type { KhotaClaim, KhotaWeighing } from '../../types';
import { dirWord, PAN_NAMES, panText, plus, resultWord } from './logic';

interface Props {
  history: KhotaWeighing[];
  lastClaims: KhotaClaim[] | null;
  nameOf: (id: string) => string;
  colorOf: (id: string) => string;
  /** rows shown (the rest scroll) */
  max?: number;
}

/** the pans of a weighing in short: "1 · 2 v 3 · 4" or "A 1 · B 2 · C 3" */
export function pansLine(h: Pick<KhotaWeighing, 'pans'>): string {
  return h.pans.length === 2 ? `${panText(h.pans[0])} v ${panText(h.pans[1])}` : h.pans.map((p, i) => `${PAN_NAMES[i]} ${panText(p)}`).join('  ');
}

export function Notebook({ history, lastClaims, nameOf, colorOf, max = 12 }: Props) {
  const rows = history.map((h, i) => ({ h, i })).reverse().slice(0, max);
  return (
    <div className="ks-book">
      {lastClaims && (
        <div className="ks-claims" aria-label="Last claims">
          {lastClaims.length === 0 ? (
            <span className="ks-claim none">No claims last window</span>
          ) : (
            lastClaims.map((c, k) => (
              <span key={k} className={cx('ks-claim', c.right ? 'right' : 'wrong')} style={{ '--pc': colorOf(c.by) } as CSSProperties}>
                <b data-no-translate={nameOf(c.by) === 'You' ? undefined : true}>{nameOf(c.by)}</b>
                <span>{`${c.right ? '✓' : '✗'} coin ${c.coin} ${dirWord(c.dir)} ${plus(c.points)}`}</span>
              </span>
            ))
          )}
        </div>
      )}
      <ol className="ks-hist" aria-label="Weighings so far">
        {rows.length === 0 && <li className="ks-hist-none">No weighings yet</li>}
        {rows.map(({ h, i }) => (
          <li key={i} className={cx(i === history.length - 1 && 'new')} style={{ '--pc': colorOf(h.by) } as CSSProperties}>
            <i className="ks-dot" aria-hidden />
            <b data-no-translate={nameOf(h.by) === 'You' ? undefined : true}>{nameOf(h.by)}</b>
            <span className="ks-hp">{pansLine(h)}</span>
            <span className="ks-hr">{resultWord(h)}</span>
            {h.flipped && h.flipped.length > 0 && (
              <span className="ks-flip" title="Jugaad flipped this weighing" data-no-translate>
                {`🪄 ${h.flipped.map(nameOf).join(', ')}`}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
