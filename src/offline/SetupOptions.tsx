import { freeChoices } from '../fun/prices';
import { cx } from '../lib/cards';
import { gameInfo, type GameOptionSpec } from '../types';
import type { OfflineSetup } from './setupTypes';

// The game's own settings from its catalog entry, as in the lobby (chess: no rated, the bot level is per seat)

type Val = string | number | boolean;
/** options that mean nothing on one phone */
const SKIP: Record<string, string[]> = { chess: ['rated', 'level'] };

const valueOf = (setup: OfflineSetup, o: GameOptionSpec): Val => {
  const v = setup.opts[o.id];
  return freeChoices(o).some((c) => c.value === v) ? (v as Val) : o.default;
};

export function SetupOptions({ setup, onPick }: { setup: OfflineSetup; onPick: (id: string, value: Val) => void }) {
  const info = gameInfo(setup.game);
  const shown = info.options.filter((o) => !(SKIP[setup.game] ?? []).includes(o.id) && freeChoices(o).length > 1 && (!o.when || setup.opts[o.when.id] === o.when.value));
  if (!shown.length) return <p className="muted small">No extra settings for this game.</p>;
  return (
    <>
      {shown.map((o) => {
        const value = valueOf(setup, o);
        const choices = freeChoices(o);
        const picked = choices.find((c) => c.value === value);
        // a few choices with hints show as big options; long lists as wrapped chips with the hint below
        if (choices.some((c) => c.hint) && choices.length <= 4) {
          return (
            <div key={o.id} className="off-opt">
              <p className="label">{o.label}</p>
              <div className="seg">
                {choices.map((c) => (
                  <button key={String(c.value)} type="button" className={cx('option', c.value === value && 'on')} aria-pressed={c.value === value} onClick={() => onPick(o.id, c.value)}>
                    <b>{c.label}</b>
                    <span>{c.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        }
        return (
          <div key={o.id} className="off-opt">
            <p className="label">{setup.game === 'chess' && o.id === 'color' ? 'Seat 1 plays' : o.label}</p>
            <div className="mini-seg off-wrap" role="group" aria-label={o.label}>
              {choices.map((c) => (
                <button key={String(c.value)} type="button" className={cx(c.value === value && 'on')} aria-pressed={c.value === value} onClick={() => onPick(o.id, c.value)}>
                  {c.label}
                </button>
              ))}
            </div>
            {picked?.hint && <p className="muted small off-hint">{picked.hint}</p>}
          </div>
        );
      })}
    </>
  );
}
