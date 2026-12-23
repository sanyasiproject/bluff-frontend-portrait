// A place for a small card over a game's table: the top centre when it's free, else the nearest place off the board. The same file in both apps.

/** never covered: pop-ups, the hand and every button that plays */
const NEVER = 1_000;
const BOARD = 20;
const CHROME = 2;
const SEAT = 1;
/** the screen is looked at in squares of this size (px) */
const CELL = 16;
const EDGE = 6;

const POPUP = '[role="dialog"], .backdrop';
const HAND = '.hand, .hand-area, [class*="fan-hand"], .nv-hand';
const HEADER = '.topbar, .icon-btn, .tinfo-btn';
const TAPPED = 'button, a, input, [role="button"]';

/** a board, or a part that takes fingers itself; one as big as the screen has no "beside it", so it doesn't count */
function isBoard(e: Element): boolean {
  if (!e.matches('canvas, [class*="board"]') && getComputedStyle(e).touchAction !== 'none') return false;
  const r = e.getBoundingClientRect();
  return r.width * r.height < window.innerWidth * window.innerHeight * 0.8;
}

/** how bad it is to cover this part of the table; 0: empty felt */
function weigh(el: Element): number {
  if (el.closest(POPUP) || el.closest(HAND)) return NEVER;
  if (el.closest('[data-member], .seat')) return SEAT;
  if (el.closest(HEADER)) return CHROME;
  const tap = el.closest(TAPPED);
  if (tap) return (tap as HTMLButtonElement).disabled ? BOARD : NEVER;
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) if (isBoard(e)) return BOARD;
  return 0;
}

/** weighs the squares under a rectangle; the card itself is looked through */
function scan(card: HTMLElement, x0: number, y0: number, x1: number, y1: number): number[][] {
  const seen = new Map<Element, number>();
  const rows: number[][] = [];
  const was = card.style.pointerEvents;
  card.style.pointerEvents = 'none';
  for (let y = y0; y < y1; y += CELL) {
    const row: number[] = [];
    for (let x = x0; x < x1; x += CELL) {
      const el = document.elementFromPoint(Math.min(x + CELL / 2, x1 - 1), Math.min(y + CELL / 2, y1 - 1));
      let w = 0;
      if (el) {
        w = seen.get(el) ?? weigh(el);
        seen.set(el, w);
      }
      row.push(w);
    }
    rows.push(row);
  }
  card.style.pointerEvents = was;
  return rows;
}

const worst = (rows: number[][]): number => Math.max(0, ...rows.map((r) => Math.max(0, ...r)));

/** what the card covers where it is now: ok, the board, or something it must never cover */
export function coverOf(card: HTMLElement): 'ok' | 'board' | 'never' {
  // not getBoundingClientRect: the card may still be sliding in
  const { offsetLeft: x, offsetTop: y } = card;
  const w = worst(scan(card, x, y, x + card.offsetWidth, y + card.offsetHeight));
  return w >= NEVER ? 'never' : w >= BOARD ? 'board' : 'ok';
}

/** the best place for a card this big: off the board and near the top centre; null when every place covers something it must not */
export function freeSpot(card: HTMLElement, w: number, h: number): { left: number; top: number } | null {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const rows = scan(card, 0, 0, W, H);
  const cols = Math.ceil(w / CELL);
  const lines = Math.ceil(h / CELL);
  let best: { left: number; top: number } | null = null;
  let least = NEVER;
  const xs = [EDGE, W - w - EDGE];
  for (let x = CELL; x + w <= W - EDGE; x += CELL) xs.push(x);
  for (let top = EDGE; top + h <= H - EDGE; top += CELL) {
    for (const left of xs) {
      if (left < 0) continue;
      let sum = Math.hypot(left + w / 2 - W / 2, top - EDGE) * 0.1;
      const c = Math.floor(left / CELL);
      const l = Math.floor(top / CELL);
      for (let i = l; i <= l + lines && sum < least; i++) for (let j = c; j <= c + cols; j++) sum += rows[i]?.[j] ?? 0;
      if (sum < least) {
        least = sum;
        best = { left, top };
      }
    }
  }
  return best;
}
