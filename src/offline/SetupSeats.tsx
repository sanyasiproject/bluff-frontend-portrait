import { cx } from '../lib/cards';
import { BOT_LEVEL_NAMES, BOT_LEVELS, CHESS_BOT_LEVELS, gameInfo, seatLimitOf } from '../types';
import { SEAT_COLORS, type OfflineSeat, type OfflineSetup, type SeatLevel } from './setupTypes';

// The seats: each one a person on this phone (name, colour) or a computer (level)

const levelsFor = (game: string): { value: SeatLevel; label: string }[] =>
  game === 'chess' ? CHESS_BOT_LEVELS.map((l) => ({ value: l.level, label: String(l.level) })) : BOT_LEVELS.map((l) => ({ value: l, label: BOT_LEVEL_NAMES[l] }));

const defaultLevel = (game: string): SeatLevel => (game === 'chess' ? 3 : 'hard');

export function SetupSeats({ setup, onChange }: { setup: OfflineSetup; onChange: (seats: OfflineSeat[]) => void }) {
  const info = gameInfo(setup.game);
  const { seats } = setup;
  const set = (i: number, patch: Partial<OfflineSeat>) => onChange(seats.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const freeColor = () => SEAT_COLORS.find((c) => !seats.some((s) => s.color === c)) ?? SEAT_COLORS[0];
  const add = () => {
    const n = seats.length + 1;
    const id = `p${Math.max(0, ...seats.map((s) => Number(s.id.slice(1)) || 0)) + 1}`;
    onChange([...seats, { id, name: `Player ${n}`, color: freeColor() }]);
  };
  const levels = levelsFor(setup.game);

  return (
    <div className="off-seats">
      {seats.map((s, i) => (
        <div key={s.id} className={cx('off-seat', s.bot !== undefined && 'is-bot')}>
          <div className="off-seat-top">
            <span className="off-seat-no" style={{ background: s.bot !== undefined ? undefined : s.color }} aria-hidden>
              {s.bot !== undefined ? '🤖' : i + 1}
            </span>
            {s.bot === undefined ? (
              <input
                className="input off-name"
                value={s.name}
                maxLength={14}
                aria-label={`Seat ${i + 1} name`}
                enterKeyHint="done"
                onChange={(e) => set(i, { name: e.target.value })}
                onBlur={() => !s.name.trim() && set(i, { name: `Player ${i + 1}` })}
              />
            ) : (
              <b className="grow off-bot-name" data-no-translate>
                {s.name}
              </b>
            )}
            {seats.length > info.minPlayers && (
              <button type="button" className="icon-btn off-remove" aria-label={`Remove seat ${i + 1}`} onClick={() => onChange(seats.filter((_, j) => j !== i))}>
                ✕
              </button>
            )}
          </div>
          <div className="mini-seg off-kind" role="group" aria-label={`Seat ${i + 1}`}>
            <button type="button" className={cx(s.bot === undefined && 'on')} aria-pressed={s.bot === undefined} onClick={() => s.bot !== undefined && set(i, { bot: undefined, name: `Player ${i + 1}` })}>
              🙂 Person
            </button>
            <button type="button" className={cx(s.bot !== undefined && 'on')} aria-pressed={s.bot !== undefined} onClick={() => s.bot === undefined && set(i, { bot: defaultLevel(setup.game), name: `Computer ${i + 1}` })}>
              🤖 Computer
            </button>
          </div>
          {s.bot === undefined ? (
            <div className="off-colors" role="group" aria-label={`Seat ${i + 1} colour`}>
              {SEAT_COLORS.map((c) => (
                <button key={c} type="button" className={cx('off-swatch', c === s.color && 'on')} style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={c === s.color} onClick={() => set(i, { color: c })} />
              ))}
            </div>
          ) : (
            <div className="mini-seg off-wrap off-levels" role="group" aria-label={`Seat ${i + 1} level`}>
              {levels.map((l) => (
                <button key={String(l.value)} type="button" className={cx(l.value === s.bot && 'on')} aria-pressed={l.value === s.bot} onClick={() => set(i, { bot: l.value })}>
                  {setup.game === 'chess' ? `Lv ${l.label}` : l.label}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      {seats.length < seatLimitOf(setup.game, { offline: true }) && (
        <button type="button" className="btn ghost block off-add" onClick={add}>
          ＋ Add a seat
        </button>
      )}
    </div>
  );
}

/** seats fitted to a game: within its player count (one phone: at most 5, seatLimitOf), chess levels 1–8, others Normal/Hard/Expert */
export function fitSeats(game: string, seats: OfflineSeat[]): OfflineSeat[] {
  const info = gameInfo(game as never);
  const fixLevel = (s: OfflineSeat): OfflineSeat => {
    if (s.bot === undefined) return s;
    const chess = game === 'chess';
    const ok = chess ? typeof s.bot === 'number' : typeof s.bot === 'string';
    return ok ? s : { ...s, bot: defaultLevel(game) };
  };
  const out = seats.slice(0, seatLimitOf(game as never, { offline: true })).map(fixLevel);
  while (out.length < Math.max(2, info.minPlayers)) out.push({ id: `p${out.length + 1}x`, name: `Player ${out.length + 1}`, color: SEAT_COLORS[out.length] });
  return out;
}
