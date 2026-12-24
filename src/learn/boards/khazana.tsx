// Khazana's sample map: a small piece of a map (a1 to e4) or a whole real one, drawn by the game's own map. What a tip fits, what a jeep reaches, where a cube may go,
// the cells still possible and the tips a player can still have come from the game's own rules (games/khazana/hex)
import '../../styles/learn-khazana.css';
import type { CSSProperties } from 'react';
import { JeepIcon, TipsList } from '../../games/khazana/bits';
import { CELLS, centre, digBlock, dist, driveCells, hasNo, hexPoints, leakCells, makeAllows, markOf, optionsOf, reachCells, spotsFor, type KhazanaMapData } from '../../games/khazana/hex';
import { KhazanaMap } from '../../games/khazana/KhazanaMap';
import { cx } from '../../lib/cards';
import { useLang } from '../../lib/i18n/lang';
import { KHAZANA_COLS, KHAZANA_REACH, PARTY_COLORS_8, type KhazanaMark, type KhazanaTerrain, type KhazanaView } from '../../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
/** the game's tips list never translates players' names, so it gets these in Hindi */
const HINDI = ['आप', 'आशा', 'रवि'];
const LETTERS = 'YARMK';
const LAND: Record<string, KhazanaTerrain> = { g: 'grass', f: 'forest', w: 'water', d: 'desert', h: 'hills' };

/** the sample's piece: 5 cells across, 4 rows, somewhere in the middle of a map */
const ROWS = ['ffgdd', 'fgghd', 'wwgff', 'gwggh'];
const [TOP, LEFT] = [2, 3];
const at = (name: string): number => (TOP + Number(name[1]) - 1) * KHAZANA_COLS + LEFT + name.charCodeAt(0) - 97;
const CROP = ROWS.flatMap((row, r) => [...row].map((_, c) => (TOP + r) * KHAZANA_COLS + LEFT + c));
const nameOf = (cell: number): string => `${String.fromCharCode(97 + (cell % KHAZANA_COLS) - LEFT)}${Math.floor(cell / KHAZANA_COLS) - TOP + 1}`;
const SMALL: KhazanaMapData = {
  terrain: Array.from({ length: CELLS }, (_, i) => LAND[CROP.includes(i) ? ROWS[Math.floor(i / KHAZANA_COLS) - TOP][(i % KHAZANA_COLS) - LEFT] : 'g']),
  forts: [at('c2')],
  halts: [],
  rail: [],
};
/** a whole map as the server made it */
const REAL: KhazanaMapData = {
  terrain: [...'ddddwfffghggdgwffghhggggwgfwghgffgwgwwhggffgwggwhhgggwgffghhgggwggffdgggwggfdddd'].map((t) => LAND[t]),
  forts: [42, 26, 64, 69],
  halts: [45, 67],
  rail: [30, 21, 22, 32, 33, 44, 45, 55, 56, 67, 68, 58, 59],
};

/** the tips as the server words them (tips.ts tipText) */
const TIPS: Record<string, string> = {
  'on:forest': 'On forest',
  'on:forest:desert': 'On forest or desert',
  'near:water:1': 'Within 1 step of water',
  'near:desert:1': 'Within 1 step of desert',
  'near:hills:1': 'Within 1 step of hills',
  'fort:1': 'Within 1 step of a fort',
  'fort:2': 'Within 2 steps of a fort',
  'halt:2': 'Within 2 steps of a rail halt',
  'rail:0': 'On the rail line',
  'half:north': 'In the north half of the map',
  'not-near:water:1': 'Not within 1 step of water',
};

export interface KhazanaScene {
  /** a whole real map, not the small piece; its jeeps stand on these cell numbers */
  real?: boolean;
  starts?: number[];
  /** where the jeeps stand, by seat ('' gone) */
  jeeps?: string[];
  /** "Ac3+" is Asha's yes disc on c3, "Yb4-" your no cube on b4 (Y A R M K) */
  marks?: string[];
  /** your secret tip */
  tip?: string;
  /** another player's tip under yours; '?' is still secret */
  other?: [seat: number, tip: string][];
  /** the cells that fit all these tips stay bright, the others go dark; the rings have this player's colour (0: gold) */
  fits?: string[];
  ring?: number;
  /** the tips Asha can have, numbered; her marks cross some out. On the map a number stands where that tip and yours fit */
  maybe?: string[];
  /** the room's helper: gold rings and how many cells are still possible */
  helper?: boolean;
  /** your turn: how far you drive, what you reach, or where your cube may go */
  now?: 'drive' | 'reach' | 'leak';
  /** glowing jeeps where you could drive to reach the picked cell */
  spots?: boolean;
  sel?: string;
  /** the buttons under the map ('place': your cube, after a no); [] keeps their place */
  keys?: ('drive' | 'ask' | 'dig' | 'place')[];
  /** keeps the place of this many tip rows */
  rows?: number;
  turn?: number;
  stuck?: number[];
  treasure?: string;
  /** a question mark on every cell */
  quiz?: boolean;
  /** the list of all tips instead of the map */
  list?: boolean;
  /** the case it belongs to: a new case starts with its pieces in place */
  key?: string;
}

/** the selector of a cell ("c3") and of a button */
export const cell = (name: string): string => `[data-c="${name}"]`;
export const key = (name: string): string => `[data-k="${name}"]`;

/** held upright the whole map is turned, as in the Upright app */
const upright = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const colorOf = (id: string): string => PARTY_COLORS_8[Number(id)];
const seatName = (id: string): string => NAMES[Number(id)];

/** a scene as the server would send it */
function viewOf(s: KhazanaScene) {
  const map = s.real ? REAL : SMALL;
  const count = Math.max(s.jeeps?.length ?? 0, s.starts?.length ?? 0, 2);
  const seats = Array.from({ length: count }, (_, i) => String(i));
  const marks = (s.marks ?? []).map((m): KhazanaMark => ({ playerId: String(LETTERS.indexOf(m[0])), cell: at(m.slice(1, 3)), kind: m[3] === '+' ? 'yes' : 'no' }));
  const jeeps: Record<string, number> = {};
  seats.forEach((id, i) => {
    if (s.starts) jeeps[id] = s.starts[i];
    else if (s.jeeps?.[i]) jeeps[id] = at(s.jeeps[i]);
  });
  const tip = (id: string) => ({ id, text: TIPS[id] });
  const known = (s.other ?? []).filter(([, id]) => id !== '?');
  const v = {
    ...map,
    seats,
    marks,
    jeeps,
    myTip: s.tip ? tip(s.tip) : null,
    tips: s.maybe && known.length ? Object.fromEntries(known.map(([seat, id]) => [String(seat), tip(id)])) : null,
    tipPool: [...(s.tip ? [s.tip] : []), ...(s.maybe ?? [])].map(tip),
  };
  return { map, v, allows: makeAllows(map) };
}

/** the helper's cells, as the server counts them: my tip fits, no cube there, and every other player still has a tip that fits */
export function possible(s: KhazanaScene): number[] {
  const { v, allows } = viewOf(s);
  const rivals = v.seats.slice(1).map((id) => optionsOf(v, allows, id));
  return Array.from({ length: CELLS }, (_, c) => c).filter((c) => (!s.tip || allows(s.tip, c)) && !hasNo(v, c) && rivals.every((tips) => tips.some((t) => allows(t, c))));
}

/** a row with a player's tip */
function TipRow({ seat, tip }: { seat: number; tip: string }) {
  return (
    <div className={cx('lxkz-tip', seat === 0 && 'mine')} style={{ '--pc': PARTY_COLORS_8[seat] } as CSSProperties} data-k={`tip${seat}`}>
      <small>
        <span aria-hidden>🤫</span> <span>{seat === 0 ? 'Your tip' : `${NAMES[seat]}’s tip`}</span>
      </small>
      <b>{tip === '?' ? '? ? ?' : TIPS[tip]}</b>
    </div>
  );
}

export function KhazanaScenes({ scene: s }: { scene: KhazanaScene }) {
  const names = useLang() === 'hi' ? HINDI : NAMES;
  const { map, v, allows } = viewOf(s);
  const tall = !!s.real && upright();
  const cells = s.real ? undefined : CROP;
  const me = v.jeeps['0'];
  const sel = s.sel ? at(s.sel) : null;
  const left = s.maybe ? optionsOf(v, allows, '1') : [];
  const gold = s.helper ? possible(s) : null;
  const near = sel !== null && me !== undefined && dist(me, sel) <= KHAZANA_REACH;
  const why = sel === null || !s.keys?.includes('dig') ? null : digBlock(v, allows, sel);
  const all = cells ?? map.terrain.map((_, c) => c);
  const bright = s.fits && new Set(all.filter((c) => s.fits!.every((t) => allows(t, c))));

  if (s.list)
    return (
      <div className="lxkz lxkz-list">
        <TipsList v={v as unknown as KhazanaView} allows={allows} me="0" colorOf={colorOf} nameOf={(id) => names[Number(id)]} />
      </div>
    );
  return (
    <div className="lxkz">
      {Array.from({ length: s.rows ?? 0 }, (_, i) => <div key={`r${i}`} className="lxkz-tip none" />)}
      {s.tip && <TipRow seat={0} tip={s.tip} />}
      {s.other?.map(([seat, tip]) => <TipRow key={seat} seat={seat} tip={tip} />)}
      {gold && (
        <p className="lxkz-count" data-k="count">
          <b>{gold.length}</b> <span>{gold.length === 1 ? 'cell still possible' : 'cells still possible'}</span>
        </p>
      )}
      <div className={cx('lxkz-map', tall && 'tall', s.now === 'leak' && 'leak')}>
        <KhazanaMap
          key={s.key}
          map={map}
          seats={v.seats}
          colorOf={colorOf}
          me="0"
          marks={v.marks}
          jeeps={v.jeeps}
          stuck={(s.stuck ?? []).map(String)}
          turnId={s.turn === undefined ? null : String(s.turn)}
          tall={tall}
          crop={cells}
          reach={s.now === 'reach' ? new Set(reachCells(me)) : undefined}
          drive={s.now === 'drive' ? new Set(driveCells(me)) : undefined}
          spots={s.spots && sel !== null ? new Set(spotsFor(me, sel)) : undefined}
          possible={gold && new Set(gold)}
          leak={s.now === 'leak' ? new Set(leakCells(v, allows, '0')) : undefined}
          sel={sel}
          treasure={s.treasure ? at(s.treasure) : null}
          burst={!!s.treasure}
          label="Example map"
        >
          {bright && all.map((c) => (bright.has(c) ? <polygon key={c} className="lxkz-fit" points={hexPoints(c, tall, 0.85)} stroke={s.ring ? PARTY_COLORS_8[s.ring] : '#ffd24a'} /> : <polygon key={c} className="lxkz-dark" points={hexPoints(c, tall)} />))}
          {s.fits?.[0].startsWith('half') && (
            <text className="lxkz-north" x={tall ? centre(4, true)[0] + 4 : centre(5)[0]} y={tall ? centre(4, true)[1] : 12} transform={tall ? `rotate(90 ${centre(4, true)[0] + 4} ${centre(4, true)[1]})` : undefined}>
              North
            </text>
          )}
          {s.quiz && CROP.map((c) => <text key={c} className="lxkz-quiz" x={centre(c)[0]} y={centre(c)[1] - 2}>?</text>)}
          {s.tip &&
            s.maybe?.map((id, i) =>
              CROP.filter((c) => allows(s.tip!, c) && allows(id, c) && (!s.treasure || c !== at(s.treasure))).map((c) => (
                <g key={`${id}${c}`} className={cx('lxkz-n', !left.includes(id) && 'out')} transform={`translate(${centre(c)[0]} ${centre(c)[1] - 3})`}>
                  <circle r="8.4" />
                  <text>{i + 1}</text>
                </g>
              )),
            )}
          {!s.real &&
            CROP.map((c) => (
              <g key={c} fill="none" pointerEvents="none">
                <polygon data-c={nameOf(c)} points={hexPoints(c, false, 0.94)} />
              </g>
            ))}
        </KhazanaMap>
      </div>
      {s.maybe && !s.helper && (
        <ol className="lxkz-maybe" style={{ '--pc': PARTY_COLORS_8[1] } as CSSProperties}>
          {s.maybe.map((id, i) => (
            <li key={id} className={cx(!left.includes(id) ? 'out' : left.length === 1 && 'only')}>
              <i>{i + 1}</i>
              <span>{TIPS[id]}</span>
            </li>
          ))}
        </ol>
      )}
      {s.keys && (
        <div className="lxkz-keys">
          {s.keys.includes('drive') && <span className="lxkz-key drive" data-k="drive"><i aria-hidden>🚙</i> <b>{sel !== null && !near ? 'Drive closer' : 'Drive first'}</b></span>}
          {s.keys.includes('place') && <span className={cx('lxkz-key dig', sel === null && 'off')} data-k="place"><b>Place my no cube here</b></span>}
          {s.keys.includes('ask') &&
            v.seats.slice(1).filter((id) => v.jeeps[id] !== undefined).map((id) => {
              const done = sel !== null && !!markOf(v, id, sel);
              return (
                <span key={id} className={cx('lxkz-key', done && 'off')} style={{ '--pc': colorOf(id) } as CSSProperties} data-k={`ask${id}`}>
                  <small>{done ? 'Answered' : 'Ask'}</small>
                  <span>
                    <JeepIcon color={colorOf(id)} size={18} />
                    <b>{seatName(id)}</b>
                  </span>
                </span>
              );
            })}
          {s.keys.includes('dig') && <span className={cx('lxkz-key dig', (why || (sel !== null && !near)) && 'off')} data-k="dig"><i aria-hidden>⛏️</i> <b>Dig here</b></span>}
          {why && <em>{why}</em>}
        </div>
      )}
    </div>
  );
}
