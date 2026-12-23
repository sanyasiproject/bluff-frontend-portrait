// A match up close (tap a card or a bracket node): sides, games so far, boards, what it waits for; and the two-board chooser for Watch
import { useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { cx } from '../../lib/cards';
import type { CupMatchView, CupTable, CupView } from '../../types';
import { Countdown, GameBadge, StatusPill } from '../bits';
import { CupModal } from '../kit';
import type { CupsSource } from '../source';
import { HostTools } from './HostTools';
import { MatchAction, MatchSides, MatchStatus, resultNote } from './MatchCard';
import { gameOf, isBoards, matchName, plain, sidesText, waitsFor, type MeInCup } from './util';

/** "Aarav won", "Draw", "1st Aarav · 2nd Ravi" */
function gameLine(cup: CupView, places: string[][]): string {
  if (places.length === 1 && places[0].length > 1) return 'Draw';
  if (places.flat().length <= 2) return `Won by ${sidesText(cup, places[0] ?? [])}`;
  let at = 1;
  return places
    .map((g) => {
      const text = `${at === 1 ? '1st' : at === 2 ? '2nd' : at === 3 ? '3rd' : `${at}th`} place: ${sidesText(cup, g)}`;
      at += g.length;
      return text;
    })
    .join(' · ');
}

const boardName = (t: CupTable) => (t.board === 3 ? 'Decider' : `Board ${t.board}`);

/** a table's players as faces */
function TableFaces({ cup, t }: { cup: CupView; t: CupTable }) {
  return (
    <span className="cup-board-faces">
      {t.players.map((id, i) => {
        const e = cup.entrants.find((x) => x.id === id);
        return (
          <span key={id} className="cup-board-face">
            {i === 1 && <i className="cup-mc-v">v</i>}
            <Avatar name={e?.name ?? '?'} avatar={e?.avatar ?? null} size="sm" />
            <b data-no-translate>{e?.name ?? 'Player'}</b>
          </span>
        );
      })}
    </span>
  );
}

/** Watch on a team match played on two boards: pick the board, with its faces */
export function BoardChooser({ cup, m, source, onClose }: { cup: CupView; m: CupMatchView; source: CupsSource; onClose: () => void }) {
  const [busy, setBusy] = useState<number | null>(null);
  const watch = async (board: number) => {
    setBusy(board);
    const ok = await source.watch(cup.id, m.id, board);
    if (ok) onClose();
    else setBusy(null);
  };
  const tables = m.tables.filter((t) => t.board > 0);
  return (
    <CupModal onClose={onClose}>
      <div className="cup-boards">
        <header className="cup-how-head">
          <h3>Which board?</h3>
          <button type="button" className="cup-x" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </header>
        <p className="cup-tools-match">{`${matchName(m)} · two games at once`}</p>
        <ul className="cup-tools-list">
          {tables.map((t) => (
            <li key={t.board}>
              <button type="button" className={cx('cup-tools-row cup-board-row', `is-${t.status}`)} disabled={t.status !== 'live' || busy !== null} onClick={() => void watch(t.board)}>
                <span className="cup-board-name">
                  <b>{boardName(t)}</b>
                  <StatusPill status={t.status === 'live' ? 'live' : t.status === 'done' ? 'done' : 'waiting'} />
                </span>
                <TableFaces cup={cup} t={t} />
                <em>{busy === t.board ? '…' : t.status === 'live' ? '👀 Watch' : t.status === 'done' ? 'Over' : 'Not yet'}</em>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </CupModal>
  );
}

/** a match's details: game, sides and score, games played, boards, its clock, and what I (or the host) can do */
export function MatchSheet({ cup, m, mine, source, onClose }: { cup: CupView; m: CupMatchView; mine: MeInCup; source: CupsSource; onClose: () => void }) {
  const note = resultNote(cup, m);
  const after = m.status === 'waiting' ? waitsFor(cup, m) : null;
  return (
    <CupModal onClose={onClose} wide>
      <div className="cup-ms">
        <header className="cup-how-head">
          <h3>{matchName(m)}</h3>
          <MatchStatus cup={cup} m={m} />
          <button type="button" className="cup-x" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </header>
        <div className="cup-ms-game">
          <GameBadge game={gameOf(m)} size="md" />
          {m.bestOf > 1 && <span className="cup-ms-chip">{`Best of ${m.bestOf}`}</span>}
          {m.status === 'ready' && m.deadline && <Countdown to={m.deadline} label="to join" />}
          {m.status === 'ready' && !m.deadline && <span className="cup-ms-chip">No time limit</span>}
        </div>
        <MatchSides cup={cup} m={m} meId={mine.id} big />
        {(note || after || m.hold) && <p className="cup-ms-note">{m.hold ? plain(m.hold) : note ?? `Waits for ${after}`}</p>}
        {m.games.length > 0 && (
          <ol className="cup-ms-games">
            {m.games.map((g, i) => (
              <li key={g.gameId}>
                <i>{`Game ${i + 1}`}</i>
                <span>{gameLine(cup, g.places)}</span>
              </li>
            ))}
          </ol>
        )}
        {isBoards(m) && (
          <ul className="cup-ms-boards">
            {m.tables
              .filter((t) => t.board > 0)
              .map((t) => (
                <li key={t.board} className={cx('cup-ms-board', `is-${t.status}`)}>
                  <b>{boardName(t)}</b>
                  <TableFaces cup={cup} t={t} />
                  <small>{t.status === 'live' ? 'Playing' : t.status === 'done' && t.places ? gameLine(cup, t.places) : 'Not yet'}</small>
                </li>
              ))}
          </ul>
        )}
        <div className="cup-ms-acts">
          <MatchAction cup={cup} m={m} mine={mine} source={source} className="block" />
          {mine.host && cup.settings.format !== 'open' && (m.status === 'ready' || m.status === 'live') && <HostTools cup={cup} m={m} mine={mine} source={source} label="⚙️ Host tools" className="cup-tools-wide" />}
        </div>
      </div>
    </CupModal>
  );
}
