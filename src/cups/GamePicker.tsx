// The cup's games: category chips, a picture tile per game (tick and order when picked, how it fits the cup, greyed with why when it can't),
// and a settings sheet per picked game from its catalog options
import { useState, type CSSProperties } from 'react';
import { GameArt } from '../art/GameArt';
import { LearnButton } from '../learn/LearnButton';
import { Icon } from '../art/icons';
import { freeChoices } from '../fun/prices';
import { cx } from '../lib/cards';
import { GAME_CATALOG, GAME_CATEGORIES, type CupGamePick, type GameCategory, type GameInfo, type GameKind, type GameOptionSpec } from '../types';
import { cupGameSizes, cupTeamPlay } from './engine';
import { gameFit } from './create/presets';
import { CupModal } from './kit';
import '../styles/cups-create.css';

export interface GamePickerProps {
  /** the games picked, in play order */
  list: CupGamePick[];
  onChange: (list: CupGamePick[]) => void;
  /** games the cup may play (listed and switched on) */
  games: GameInfo[];
  /** the match sizes this cup plays (solo); a game that fits none is greyed */
  sizes: number[];
  /** open cups: a game that fits any of the sizes is fine */
  anySize?: boolean;
  teams: boolean;
  /** a team cup with Pair up: games for 2 that can be shared show it (settings.teams && settings.pairs) */
  pairs?: boolean;
  /** show each picked game's place in the list (games taking turns); otherwise a tick */
  numbered?: boolean;
  className?: string;
}

/** options that don't apply in a cup: the host's colour, bot level, rated (cups are never rated) */
const HIDDEN = new Set(['color', 'level']);

const infoOf = (k: GameKind): GameInfo | undefined => GAME_CATALOG.find((g) => g.kind === k);

/** a game's options a cup can set, given what's picked so far (never a choice that costs coins) */
function cupOptions(info: GameInfo, opts: Record<string, string> | undefined): GameOptionSpec[] {
  const valueOf = (o: GameOptionSpec) => opts?.[o.id] ?? String(o.default);
  const all = info.options.filter((o) => !HIDDEN.has(o.id) && freeChoices(o).length > 1);
  return all.filter((o) => {
    const dep = o.when && all.find((x) => x.id === o.when?.id);
    return !o.when || !dep || valueOf(dep) === String(o.when.value);
  });
}

/** the picked options that differ from the game's defaults: "Quick · Joda on" */
export function optionsText(pick: CupGamePick): string {
  const info = infoOf(pick.game);
  if (!info || !pick.opts) return '';
  return cupOptions(info, pick.opts)
    .filter((o) => pick.opts?.[o.id] !== undefined && pick.opts[o.id] !== String(o.default))
    .map((o) => o.choices.find((c) => String(c.value) === pick.opts?.[o.id])?.label ?? '')
    .filter(Boolean)
    .join(' · ');
}

/** how a team match plays a game: one 2v2 game, both pairs in one game of 4, or two boards at once (Pair up: one game for 2, each team on one seat) */
export const TEAM_PLAY = {
  pairs: { badge: 'Pair up', hint: 'Each team shares one seat' },
  duo: { badge: '2v2', hint: 'Partners play one 2v2 game' },
  four: { badge: '4 in one game', hint: 'Both pairs in one game, places add up' },
  boards: { badge: '2 boards', hint: 'Two 1v1 games at once' },
} as const;

/** "2–4", "4", "2 or 4" players a cup match of this game can have */
function sizesText(pick: CupGamePick): string {
  const s = cupGameSizes(pick);
  if (s.length === 0) return '';
  if (s.length === 1) return String(s[0]);
  return s[s.length - 1] - s[0] === s.length - 1 ? `${s[0]}–${s[s.length - 1]}` : s.join(' or ');
}

type Cat = 'all' | GameCategory;

export function GamePicker({ list, onChange, games, sizes, anySize = false, teams, pairs = false, numbered = list.length > 1, className }: GamePickerProps) {
  const [cat, setCat] = useState<Cat>('all');
  // dev previews: &opts=<game> opens that game's settings
  const [sheet, setSheet] = useState<GameKind | null>(() => (import.meta.env.DEV ? (new URLSearchParams(location.search).get('opts') as GameKind | null) : null));
  const count = (c: GameCategory) => games.filter((g) => g.category === c).length;
  // picked games the cup can't play now (switched off) stay visible so they can be taken out
  const gone = list.filter((p) => !games.some((g) => g.kind === p.game)).map((p) => infoOf(p.game)).filter((g): g is GameInfo => !!g);
  const shown = [...gone, ...games.filter((g) => cat === 'all' || g.category === cat)];
  const at = (k: GameKind) => list.findIndex((p) => p.game === k);
  const toggle = (k: GameKind) => {
    const i = at(k);
    onChange(i >= 0 ? list.filter((_, j) => j !== i) : [...list, { game: k }]);
  };
  const setOpts = (k: GameKind, opts: Record<string, string>) =>
    onChange(list.map((p) => (p.game === k ? (Object.keys(opts).length ? { game: k, opts } : { game: k }) : p)));
  const sheetPick = sheet ? list.find((p) => p.game === sheet) : undefined;
  return (
    <div className={cx('ccx-picker', className)}>
      <nav className="ccx-cats" role="tablist" aria-label="Game types">
        <button type="button" role="tab" aria-selected={cat === 'all'} className={cx('nt-chip', cat === 'all' && 'on')} onClick={() => setCat('all')}>
          ✨ All <small>{games.length}</small>
        </button>
        {GAME_CATEGORIES.filter((c) => count(c.id) > 0).map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={cx('nt-chip', cat === c.id && 'on')} onClick={() => setCat(c.id)}>
            {c.emoji} {c.name} <small>{count(c.id)}</small>
          </button>
        ))}
      </nav>
      <ul className="ccx-tiles" aria-label="Games">
        {shown.map((g, i) => {
          const idx = at(g.kind);
          const pick = idx >= 0 ? list[idx] : { game: g.kind };
          const off = gone.includes(g);
          const fit = teams ? { fit: 'all' as const, why: '' } : gameFit(pick, sizes, anySize);
          const blocked = idx < 0 && (off || fit.fit === 'none');
          const hasOpts = !off && cupOptions(g, pick.opts).length > 0;
          const extra = idx >= 0 ? optionsText(pick) : '';
          return (
            <li key={g.kind} className={cx('ccx-tile', idx >= 0 && 'on', blocked && 'blocked', fit.fit === 'some' && 'part')} style={{ '--c1': g.colors[0], '--c2': g.colors[1], '--i': i } as CSSProperties}>
              <button type="button" className="ccx-tile-btn" aria-pressed={idx >= 0} disabled={blocked} onClick={() => toggle(g.kind)}>
                <span className="ccx-tile-art" aria-hidden>
                  <GameArt kind={g.kind} />
                  {idx >= 0 && <b className="ccx-tile-tick">{numbered && list.length > 1 ? idx + 1 : '✓'}</b>}
                </span>
                <span className="ccx-tile-body">
                  <b className="ccx-tile-name">{g.name}</b>
                  {off ? (
                    <small className="ccx-tile-why">Switched off</small>
                  ) : fit.fit === 'none' ? (
                    <small className="ccx-tile-why">{fit.why}</small>
                  ) : teams ? (
                    <small className="ccx-tile-meta" title={TEAM_PLAY[cupTeamPlay(pick, teams && pairs)].hint}>
                      👥 {TEAM_PLAY[cupTeamPlay(pick, teams && pairs)].badge}
                    </small>
                  ) : (
                    <small className="ccx-tile-meta">
                      <Icon name="friends" size={13} /> {sizesText(pick)}
                      {fit.fit === 'some' && <em className="ccx-tile-warn">{fit.why}</em>}
                    </small>
                  )}
                  {extra && <small className="ccx-tile-opts">{extra}</small>}
                </span>
              </button>
              <LearnButton kind={g.kind} className="small" />
              {idx >= 0 && hasOpts && (
                <button type="button" className="ccx-tile-gear" aria-label={`${g.name} settings`} onClick={() => setSheet(g.kind)}>
                  ⚙️
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {sheet && sheetPick && <OptionsSheet pick={sheetPick} onChange={(opts) => setOpts(sheet, opts)} onClose={() => setSheet(null)} />}
    </div>
  );
}

/** one picked game's settings: a row of choices per option; the game's own defaults stay out of the cup's rules */
function OptionsSheet({ pick, onChange, onClose }: { pick: CupGamePick; onChange: (opts: Record<string, string>) => void; onClose: () => void }) {
  const info = infoOf(pick.game);
  if (!info) return null;
  const opts = pick.opts ?? {};
  const set = (o: GameOptionSpec, value: string) => {
    const next = { ...opts };
    if (value === String(o.default)) delete next[o.id];
    else next[o.id] = value;
    // an option that no longer shows (its "when" changed) drops out
    const shown = cupOptions(info, next).map((x) => x.id);
    for (const id of Object.keys(next)) if (!shown.includes(id)) delete next[id];
    onChange(next);
  };
  return (
    <CupModal onClose={onClose}>
      <div className="ccx-opts">
        <header className="ccx-opts-head">
          <span className="ccx-opts-art" aria-hidden>
            <GameArt kind={info.kind} />
          </span>
          <h3>{info.name}</h3>
        </header>
        {cupOptions(info, opts).map((o) => {
          const now = opts[o.id] ?? String(o.default);
          const hint = o.choices.find((c) => String(c.value) === now)?.hint ?? o.hint;
          return (
            <section key={o.id} className="ccx-opt">
              <b className="ccx-opt-label">{o.label}</b>
              <div className="ccx-opt-chips" role="radiogroup" aria-label={o.label}>
                {freeChoices(o).map((c) => (
                  <button key={String(c.value)} type="button" role="radio" aria-checked={now === String(c.value)} className={cx('nt-chip', now === String(c.value) && 'on')} onClick={() => set(o, String(c.value))}>
                    {c.label}
                  </button>
                ))}
              </div>
              {hint && <small className="ccx-opt-hint">{hint}</small>}
            </section>
          );
        })}
        <button type="button" className="btn primary" onClick={onClose}>
          Done
        </button>
      </div>
    </CupModal>
  );
}
