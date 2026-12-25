// Admin ⚙️ Switches: 🪙 what games, messages, extras and cup entries cost, with every game's price worked out live. The page's own Save saves it. The same file in both apps.
import { useEffect, useId, useState } from 'react';
import { Coin } from '../cups/prize/Coin';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import { getLang } from '../lib/i18n/lang';
import { EXTRA_KINDS, type AppSettings, type GameKind } from '../types';
import {
  ADMIN_COINS as T,
  ALWAYS_FREE,
  coinProblems,
  coinsChanged,
  EXTRA_HINTS,
  GIVES,
  isUsual,
  priceRows,
  rulesOf,
  usualCoins,
  type CoinDraft,
  type CoinNumber,
  type CoinProblems,
  type GamesOn,
  type PriceRow,
} from './adminPrices';
import { COIN_UI } from './text';
import '../styles/coin-prices.css';

/** games shown before "Show all", and the most a list has without a search box */
const SHOW = 12;

/** small choices side by side */
function Choices<V extends string>({ label, value, options, onPick }: { label: string; value: V; options: [V, string][]; onPick: (v: V) => void }) {
  return (
    <div className="mini-seg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" className={cx(v === value && 'on')} aria-pressed={v === value} onClick={() => v !== value && onPick(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

/** an On / Off switch and what it does */
function Switch({ title, note, on, big, onPick }: { title: string; note: string; on: boolean; big?: boolean; onPick: (on: boolean) => void }) {
  return (
    <div className={cx('cna-row', big && 'big', big && on && 'on')}>
      <span className="cna-text">
        <b>{title}</b>
        <small>{note}</small>
      </span>
      <Choices label={title} value={on ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onPick={(v) => onPick(v === 'on')} />
    </div>
  );
}

/** a number to type; when it's wrong, why, right under it */
function NumberBox({ label, note, value, problem, percent, onChange }: { label: string; note?: string; value: string; problem?: string; percent?: boolean; onChange: (text: string) => void }) {
  const id = useId();
  return (
    <div className={cx('cna-row', problem && 'bad')}>
      <label className="cna-text" htmlFor={id}>
        <b>{label}</b>
        {note && <small>{note}</small>}
      </label>
      <span className="cna-box">
        {!percent && <Coin size={16} />}
        <input
          id={id}
          className="input"
          type="text"
          inputMode="numeric"
          enterKeyHint="done"
          autoComplete="off"
          maxLength={10}
          value={value}
          aria-invalid={!!problem}
          aria-describedby={problem ? `${id}-problem` : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
        {percent && <b>%</b>}
      </span>
      {problem && (
        <small id={`${id}-problem`} className="cna-bad">
          {problem}
        </small>
      )}
    </div>
  );
}

/** one game: its place, name and price; a tap opens automatic, own price, gives coins or always free */
function GameRow({
  row,
  own,
  problem,
  allFree,
  start,
  giveStart,
  open,
  onOpen,
  onOwn,
}: {
  row: PriceRow;
  /** its own price as typed, or ALWAYS_FREE; missing: automatic */
  own: string | undefined;
  problem?: string;
  allFree: boolean;
  /** an own price starts here for a game that is free now */
  start: number;
  /** ... and what a game gives that gives nothing now */
  giveStart: number;
  open: boolean;
  onOpen: () => void;
  onOwn: (text: string | undefined) => void;
}) {
  const { g, place, price, now } = row;
  const mode = own === undefined ? 'auto' : own === ALWAYS_FREE ? 'free' : own.startsWith(GIVES) ? 'gives' : 'own';
  const why = mode === 'gives' ? T.gift : allFree ? '' : mode === 'own' ? T.own : mode === 'free' ? T.alwaysFree : place ? '' : T.notPlayed;
  const note = [why, now !== undefined && now !== price ? T.now(now) : ''].filter(Boolean).join(' · ');
  return (
    <li className={cx('cna-game', open && 'open', problem && 'bad')}>
      <button type="button" className="cna-game-btn" aria-expanded={open} onClick={onOpen}>
        <span className="cna-place">{place ?? ''}</span>
        <span aria-hidden>{g.emoji}</span>
        <span className="cna-text">
          <b>{g.name}</b>
          {note && <small>{note}</small>}
        </span>
        {/* keyed by the price, so a change pops once */}
        <span key={price} className={cx('cn-tag', price === 0 && 'is-free', price < 0 && 'is-give')}>
          {price !== 0 && <Coin size={13} />}
          {price > 0 ? <b>{formatCoins(price)}</b> : price < 0 ? <b>+{formatCoins(-price)}</b> : COIN_UI.free}
        </span>
      </button>
      {open && (
        <div className="cna-edit">
          <Choices
            label={g.name}
            value={mode}
            options={[['auto', T.auto], ['own', T.own], ['gives', T.gift], ['free', T.alwaysFree]]}
            onPick={(v) => onOwn(v === 'auto' ? undefined : v === 'free' ? ALWAYS_FREE : v === 'gives' ? GIVES + formatCoins(price < 0 ? -price : giveStart) : formatCoins(price > 0 ? price : start))}
          />
          {mode === 'own' && <NumberBox label={T.topNote} value={own ?? ''} problem={problem} onChange={onOwn} />}
          {mode === 'gives' && <NumberBox label={T.getNote} value={own!.slice(GIVES.length)} problem={problem} onChange={(text) => onOwn(GIVES + text)} />}
        </div>
      )}
    </li>
  );
}

interface Props {
  /** as the server has them */
  saved: AppSettings;
  draft: CoinDraft;
  /** the page's own game switches, so a game switched off here leaves the list at once */
  games: GamesOn;
  /** games by plays, most first (PublicSettings.popular) */
  popular: GameKind[] | undefined;
  onChange: (draft: CoinDraft) => void;
  className?: string;
}

/** every game switched on, most played first, with the price this draft gives it */
function PriceList({ saved, draft, games, popular, problems, onChange }: Omit<Props, 'className'> & { problems: CoinProblems }) {
  const [open, setOpen] = useState<GameKind[]>([]);
  const [all, setAll] = useState(false);
  const [find, setFind] = useState('');
  const [hindi, setHindi] = useState<((name: string) => string) | null>(null);
  // the Hindi names too, so a search finds a game by the name on screen
  useEffect(() => {
    if (getLang() === 'hi') void import('../lib/i18n/translate').then((m) => setHindi(() => m.tr), () => undefined);
  }, []);

  const rules = rulesOf(draft, saved);
  const rows = priceRows(rules, saved, games, popular);
  const paid = rows.filter((r) => r.price > 0);
  const giving = rows.filter((r) => r.price < 0);
  const averageOf = (list: PriceRow[]) => Math.round(list.reduce((sum, r) => sum + Math.abs(r.price), 0) / Math.max(1, list.length));
  const unsure = (['top', 'low', 'share', 'giveTop', 'giveLow', 'giveShare'] as const).some((f) => problems.numbers[f]);
  const q = find.trim().toLowerCase();
  const found = (name: string) => name.toLowerCase().includes(q) || !!hindi?.(name).includes(q);
  // a game with its own price stays in sight, and one whose box is wrong always shows, so it can be put right
  const shown = rows.filter((r, i) => problems.games[r.g.kind] || (q ? found(r.g.name) : all || i < SHOW || draft.fixed[r.g.kind] !== undefined));
  // one game open at a time, but a wrong box stays open until it's right
  const toggle = (kind: GameKind) => setOpen([...open.filter((k) => problems.games[k]), ...(open.includes(kind) ? [] : [kind])]);
  const setOwn = (kind: GameKind, text: string | undefined) => {
    const fixed = { ...draft.fixed };
    if (text === undefined) delete fixed[kind];
    else fixed[kind] = text;
    onChange({ ...draft, fixed });
  };

  return (
    <>
      <h4>{T.list}</h4>
      <p className="cna-lead">{T.listNote}</p>
      {unsure ? <p className="cna-bad">{T.fixList}</p> : <p className="cna-sum">{T.sum(paid.length, averageOf(paid), rows.length - paid.length - giving.length, giving.length)}</p>}
      {!unsure && giving.length > 0 && <p className="cna-sum">{T.sumGives(giving.length, averageOf(giving))}</p>}
      {rows.length > SHOW && (
        <input className="input cna-search" type="search" placeholder={T.search} aria-label={T.search} autoCapitalize="none" autoComplete="off" value={find} onChange={(e) => setFind(e.target.value)} />
      )}
      {shown.length === 0 && <p className="cna-lead">{T.none}</p>}
      <ul className={cx('cna-list', unsure && 'cn-off')}>
        {shown.map((r) => (
          <GameRow
            key={r.g.kind}
            row={r}
            own={draft.fixed[r.g.kind]}
            problem={problems.games[r.g.kind]}
            allFree={draft.allFree}
            start={rules.low}
            giveStart={rules.giveLow}
            open={open.includes(r.g.kind)}
            onOpen={() => toggle(r.g.kind)}
            onOwn={(text) => setOwn(r.g.kind, text)}
          />
        ))}
      </ul>
      {!q && rows.length > SHOW && (
        <button type="button" className="btn small ghost" onClick={() => setAll(!all)}>
          {all ? T.showFewer : T.showAll(rows.length)}
        </button>
      )}
    </>
  );
}

export function AdminCoinPrices({ saved, draft, games, popular, onChange, className }: Props) {
  const problems = coinProblems(draft);
  const box = (f: CoinNumber, note?: string, percent?: boolean) => (
    <NumberBox key={f} label={T[f]} note={note} value={draft[f]} problem={problems.numbers[f]} percent={percent} onChange={(text) => onChange({ ...draft, [f]: text })} />
  );
  return (
    <section className={cx('panel cna', className)}>
      <div className="cna-head">
        <h3>{T.title}</h3>
        {coinsChanged(saved, draft) && <span className="cna-chip">{T.notSaved}</span>}
      </div>
      <p className="cna-lead">{T.untilSave}</p>
      <Switch big title={T.allFree} note={draft.allFree ? T.allFreeOn : T.allFreeOff} on={draft.allFree} onPick={(allFree) => onChange({ ...draft, allFree })} />

      <h4>{T.games}</h4>
      <div className="cna-nums">
        {box('top', T.topNote)}
        {box('low', T.lowNote)}
        {box('share', T.shareNote, true)}
      </div>

      <h4>{T.gives}</h4>
      <p className="cna-lead">{T.givesNote}</p>
      <div className="cna-nums">
        {box('giveTop', T.giveTopNote)}
        {box('giveLow', T.lowNote)}
        {box('giveShare', T.giveShareNote, true)}
      </div>
      <PriceList saved={saved} draft={draft} games={games} popular={popular} problems={problems} onChange={onChange} />

      <h4>{T.messages}</h4>
      <p className="cna-lead">{T.messagesNote}</p>
      <div className="cna-nums">
        {box('emoji')}
        {box('ready')}
        {box('typed', T.typedNote)}
      </div>

      <h4>{T.extras}</h4>
      <p className="cna-lead">{T.extrasNote}</p>
      <div className="cna-nums">{EXTRA_KINDS.map((k) => box(k, EXTRA_HINTS[k]))}</div>

      <h4>{T.cups}</h4>
      {box('cupEntryMax', T.cupEntryMaxNote)}
      <Switch title={T.guests} note={T.guestsNote} on={draft.guestsFree} onPick={(guestsFree) => onChange({ ...draft, guestsFree })} />

      <button type="button" className="btn small ghost" disabled={isUsual(draft)} onClick={() => onChange(usualCoins())}>
        {T.usual}
      </button>
      <p className="cna-lead">{T.usualNote}</p>
    </section>
  );
}
