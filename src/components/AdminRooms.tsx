// Admin 🚪 Rooms: every room open on the server now; watch one, close it or remove a player (both confirmed)
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, errorText } from "../lib/api";
import { cx } from "../lib/cards";
import { formatCoins } from "../lib/coins";
import { timeAgo } from "../lib/dates";
import {
  ADMIN_ROOMS_REFRESH_MS,
  gameInfo,
  type AdminRoomRow,
  type AdminRoomSeat,
  type AdminRoomsResponse,
  type Phase,
} from "../types";
import type { Auth } from "../useAuth";
import { ConfirmBox } from "./ConfirmBox";
import "../styles/admin-rooms.css";

/** the admin left a room they watched from here: the panel opens on Rooms again */
let backToRooms = false;
export const takeBackToRooms = () => {
  const was = backToRooms;
  backToRooms = false;
  return was;
};

const PHASE: Record<Phase, string> = { playing: "Playing", lobby: "Lobby", over: "Game over" };

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

type Ask =
  | { kind: "close"; room: AdminRoomRow }
  | { kind: "remove"; room: AdminRoomRow; seat: Pick<AdminRoomSeat, "id" | "name">; watcher?: boolean };

/** a seat's state word: people are online, away (turns running out) or offline */
const seatState = (s: AdminRoomSeat) => (!s.connected ? "offline" : s.away ? "away" : "online");

export function AdminRooms({ auth, onWatch }: { auth: Auth; onWatch?: (code: string) => Promise<boolean> }) {
  const [data, setData] = useState<AdminRoomsResponse | null>(null);
  /** the server has no Rooms list yet (404) */
  const [old, setOld] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  const token = useRef(auth.token);
  token.current = auth.token;

  const load = useCallback(async () => {
    try {
      setData(await api<AdminRoomsResponse>("/admin/rooms", { token: token.current }));
      setError("");
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) setOld(true);
      else setError(errorText(err));
    }
  }, []);

  // every 10 s while the screen is showing; at once when it shows again
  useEffect(() => {
    void load();
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (timer === null) timer = setInterval(() => void load(), ADMIN_ROOMS_REFRESH_MS);
    };
    const stop = () => {
      if (timer !== null) clearInterval(timer);
      timer = null;
    };
    const onVis = () => {
      if (document.hidden) stop();
      else {
        void load();
        start();
      }
    };
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [load]);

  /** close or remove, then the list again either way */
  const act = async (a: Ask) => {
    setBusy(true);
    try {
      if (a.kind === "close") await api(`/admin/rooms/${a.room.code}/close`, { method: "POST", token: token.current });
      else await api(`/admin/rooms/${a.room.code}/remove`, { body: { playerId: a.seat.id }, token: token.current });
      setError("");
    } catch (err) {
      setError(errorText(err));
    } finally {
      await load();
      setBusy(false);
    }
  };

  const watch = async (code: string) => {
    if (!onWatch) return;
    setBusy(true);
    backToRooms = true;
    // on success the room screen takes over; otherwise the reason shows as a note
    if (!(await onWatch(code))) backToRooms = false;
    setBusy(false);
  };

  if (old) return <p className="muted center-text ar-old">Needs a newer server</p>;
  const rooms = data?.rooms ?? [];
  return (
    <div className="ar-wrap">
      <div className="as-bar-row">
        <span className="muted small grow">
          <b>{rooms.length === 1 ? "1 room open" : `${rooms.length} rooms open`}</b>
          {" · "}
          {data ? (
            <>
              <span>Updated</span> <span data-no-translate>{clock(data.at)}</span>
            </>
          ) : (
            <span>Loading…</span>
          )}
        </span>
        <button className="btn small ghost" disabled={busy} onClick={() => void load()}>
          ↻ Refresh
        </button>
      </div>
      {error && <p className="form-error">{error}</p>}
      {data && rooms.length === 0 && <p className="muted center-text">No rooms open</p>}

      <ul className="ar-list">
        {rooms.map((r) => {
          const g = gameInfo(r.game);
          const since = r.phase === "playing" && r.startedAt ? r.startedAt : r.openedAt;
          return (
            <li key={r.code} className={cx("ar-room", r.phase)}>
              <div className="ar-top">
                <span className="ar-game">
                  <span aria-hidden>{g.emoji}</span> <span>{g.name}</span>
                </span>
                <b className="ar-code" data-no-translate>
                  {r.code}
                </b>
                <span className={cx("ar-phase", r.phase)}>{PHASE[r.phase]}</span>
              </div>
              <div className="ar-tags">
                <span className="coin-chip">{r.stake > 0 ? `🪙 ${formatCoins(r.stake)}` : "Free"}</span>
                {r.locked && <span className="tag">🔒 Locked</span>}
                {r.ranked && <span className="tag">🏅 Ranked</span>}
                <span className="muted small">{`👀 ${r.watchers} watching`}</span>
              </div>
              {since && (
                <p className="muted small ar-sub">
                  <span>{r.phase === "playing" && r.startedAt ? "Started" : "Opened"}</span> <span>{timeAgo(since)}</span>
                </p>
              )}
              <ul className="ar-seats">
                {r.seats.map((s) => (
                  <li key={s.id} className="ar-seat">
                    <span className={cx("ar-dot", s.bot ? "bot" : seatState(s))} aria-hidden />
                    <span className="ar-name grow" data-no-translate>
                      {s.name}
                    </span>
                    {s.host && <span className="tag">Host</span>}
                    {s.bot ? <span className="tag dim">🤖 Bot</span> : !s.accountId && <span className="tag dim">Guest</span>}
                    {!s.bot && <span className="muted small">{seatState(s)}</span>}
                    <button
                      className="btn small ghost ar-remove"
                      disabled={busy}
                      aria-label={`Remove ${s.name}`}
                      onClick={() => setAsk({ kind: "remove", room: r, seat: s })}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
              {r.seats.length === 0 && <p className="muted small">No one seated</p>}
              {/* who is watching: each can be removed like a seat */}
              {(r.watcherList?.length ?? 0) > 0 && (
                <>
                  <p className="muted small ar-watch-h">👀 Watching</p>
                  <ul className="ar-seats ar-watchers">
                    {r.watcherList!.map((w) => (
                      <li key={w.id} className="ar-seat">
                        <span className={cx("ar-dot", w.connected ? "online" : "offline")} aria-hidden />
                        <span className="ar-name grow" data-no-translate>
                          {w.name}
                        </span>
                        {!w.accountId && <span className="tag dim">Guest</span>}
                        {!w.byChoice && <span className="tag dim">Waiting for a seat</span>}
                        <span className="muted small">{w.connected ? "online" : "offline"}</span>
                        <button
                          className="btn small ghost ar-remove"
                          disabled={busy}
                          aria-label={`Remove ${w.name}`}
                          onClick={() => setAsk({ kind: "remove", room: r, seat: w, watcher: true })}
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="ar-actions">
                {onWatch && (
                  <button className="btn small primary" disabled={busy} onClick={() => void watch(r.code)}>
                    👀 Watch
                  </button>
                )}
                <button className="btn small danger" disabled={busy} onClick={() => setAsk({ kind: "close", room: r })}>
                  ✖ Close room
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {ask && (
        <ConfirmBox
          title={ask.kind === "close" ? `Close room ${ask.room.code}?` : `Remove ${ask.seat.name} from room ${ask.room.code}?`}
          body={
            ask.kind === "close"
              ? ask.room.phase === "playing"
                ? "Everyone in it goes back to Home. The game stops and nobody wins or loses coins."
                : "Everyone in it goes back to Home."
              : ask.watcher
                ? "They stop watching and go back to Home at once."
                : "They go back to Home at once and pay nothing."
          }
          action={ask.kind === "close" ? "Close room" : "Remove"}
          onCancel={() => setAsk(null)}
          onConfirm={() => {
            const a = ask;
            setAsk(null);
            void act(a);
          }}
        />
      )}
    </div>
  );
}
