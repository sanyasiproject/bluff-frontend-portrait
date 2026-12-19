import { lazy, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { lazyRetry, retryOnce } from '../lib/lazyRetry';
import type { PluggedKind, RoomView } from '../types';
import type { Auth } from '../useAuth';
import type { Actions, ChatBubble } from '../useBluff';

export type PluggedTableProps = { view: RoomView; actions: Actions; bubbles: ChatBubble[]; auth: Auth };

/** one registry game on this side: its table, and its rules sheet */
export interface GameUi {
  Table: ComponentType<PluggedTableProps>;
  Rules: LazyExoticComponent<ComponentType<object>>;
}

/** each table's chunk loader: the lazy Table and the prefetch use the same import, so the chunk downloads once */
export const TABLE_LOAD = {
  ludo: () => import('./ludo/LudoTable').then((m) => ({ default: m.LudoTable })),
  snakes: () => import('./snakes/SnakesTable').then((m) => ({ default: m.SnakesTable })),
  rmcs: () => import('./rmcs/RmcsTable').then((m) => ({ default: m.RmcsTable })),
  darts: () => import('./darts/DartsTable').then((m) => ({ default: m.DartsTable })),
  dots: () => import('./dots/DotsTable').then((m) => ({ default: m.DotsTable })),
  colorwar: () => import('./colorwar/ColorWarTable').then((m) => ({ default: m.ColorWarTable })),
  fruit: () => import('./fruit/FruitTable').then((m) => ({ default: m.FruitTable })),
  spikes: () => import('./spikes/SpikesTable').then((m) => ({ default: m.SpikesTable })),
  chess: () => import('./chess/ChessTable').then((m) => ({ default: m.ChessTable })),
  carrom: () => import('./carrom/CarromTable').then((m) => ({ default: m.CarromTable })),
  bomb: () => import('./bomb/BombTable').then((m) => ({ default: m.BombTable })),
  seabattle: () => import('./seabattle/SeaTable').then((m) => ({ default: m.SeaTable })),
  gomoku: () => import('./gomoku/GomokuTable').then((m) => ({ default: m.GomokuTable })),
  uttt: () => import('./uttt/UtttTable').then((m) => ({ default: m.UtttTable })),
  wordhunt: () => import('./wordhunt/WordHuntTable').then((m) => ({ default: m.WordHuntTable })),
  sikka: () => import('./sikka/SikkaTable').then((m) => ({ default: m.SikkaTable })),
  goti: () => import('./goti/GotiTable').then((m) => ({ default: m.GotiTable })),
  kanche: () => import('./kanche/KancheTable').then((m) => ({ default: m.KancheTable })),
  bingo: () => import('./bingo/BingoTable').then((m) => ({ default: m.BingoTable })),
  nava: () => import('./nava/NavaTable').then((m) => ({ default: m.NavaTable })),
  rasta: () => import('./rasta/RastaTable').then((m) => ({ default: m.RastaTable })),
  ank: () => import('./ank/AnkTable').then((m) => ({ default: m.AnkTable })),
  tapu: () => import('./tapu/TapuTable').then((m) => ({ default: m.TapuTable })),
  sprint: () => import('./sprint/SprintTable').then((m) => ({ default: m.SprintTable })),
  nim: () => import('./nim/NimTable').then((m) => ({ default: m.NimTable })),
  wythoff: () => import('./wythoff/WythoffTable').then((m) => ({ default: m.WythoffTable })),
  fibnim: () => import('./fibnim/FibNimTable').then((m) => ({ default: m.FibNimTable })),
  grundy: () => import('./grundy/GrundyTable').then((m) => ({ default: m.GrundyTable })),
  staircase: () => import('./staircase/StaircaseTable').then((m) => ({ default: m.StaircaseTable })),
  coinrow: () => import('./coinrow/CoinRowTable').then((m) => ({ default: m.CoinRowTable })),
  stonerow: () => import('./stonerow/StoneRowTable').then((m) => ({ default: m.StoneRowTable })),
  chomp: () => import('./chomp/ChompTable').then((m) => ({ default: m.ChompTable })),
  domineering: () => import('./domineering/DomineeringTable').then((m) => ({ default: m.DomineeringTable })),
  aaina: () => import('./aaina/AainaTable').then((m) => ({ default: m.AainaTable })),
  khazana: () => import('./khazana/KhazanaTable').then((m) => ({ default: m.KhazanaTable })),
  barsaat: () => import('./barsaat/BarsaatTable').then((m) => ({ default: m.BarsaatTable })),
  hadd: () => import('./hadd/HaddTable').then((m) => ({ default: m.HaddTable })),
  hawa: () => import('./hawa/HawaTable').then((m) => ({ default: m.HawaTable })),
  jhoomar: () => import('./jhoomar/JhoomarTable').then((m) => ({ default: m.JhoomarTable })),
  khotasikka: () => import('./khotasikka/KhotaSikkaTable').then((m) => ({ default: m.KhotaSikkaTable })),
  bandar: () => import('./bandar/BandarTable').then((m) => ({ default: m.BandarTable })),
  mirchi: () => import('./mirchi/MirchiTable').then((m) => ({ default: m.MirchiTable })),
  raatbazaar: () => import('./raatbazaar/RaatBazaarTable').then((m) => ({ default: m.RaatBazaarTable })),
  hissa: () => import('./hissa/HissaTable').then((m) => ({ default: m.HissaTable })),
  imli: () => import('./imli/ImliTable').then((m) => ({ default: m.ImliTable })),
  dhoop: () => import('./dhoop/DhoopTable').then((m) => ({ default: m.DhoopTable })),
  mela: () => import('./mela/MelaTable').then((m) => ({ default: m.MelaTable })),
} satisfies Record<PluggedKind, () => Promise<{ default: ComponentType<PluggedTableProps> }>>;

/** tables whose chunk already arrived (prefetched in the lobby or at home) */
const ready: Partial<Record<PluggedKind, ComponentType<PluggedTableProps>>> = {};
/** downloads a table's chunk and remembers it, so the table can draw on its first frame */
export const loadTable = (kind: PluggedKind) =>
  retryOnce(TABLE_LOAD[kind]).then((m) => {
    ready[kind] = m.default;
    return m;
  });

/** the table for a game: drawn at once when its chunk is already here, else lazily (picked once per mount, so it never remounts) */
function tableFor(kind: PluggedKind): ComponentType<PluggedTableProps> {
  const Lazy: LazyExoticComponent<ComponentType<PluggedTableProps>> = lazy(() => loadTable(kind));
  return function GameTable(props: PluggedTableProps) {
    const [Now] = useState(() => ready[kind] ?? null);
    return Now ? <Now {...props} /> : <Lazy {...props} />;
  };
}

// every registry game adds one line here and one in TABLE_LOAD (see CLAUDE.md "How to add a new game")
export const GAME_UI: Record<PluggedKind, GameUi> = {
  ludo: {
    Table: tableFor('ludo'),
    Rules: lazyRetry(() => import('./ludo/Rules').then((m) => ({ default: m.LudoRules }))),
  },
  snakes: {
    Table: tableFor('snakes'),
    Rules: lazyRetry(() => import('./snakes/Rules').then((m) => ({ default: m.SnakesRules }))),
  },
  rmcs: {
    Table: tableFor('rmcs'),
    Rules: lazyRetry(() => import('./rmcs/Rules').then((m) => ({ default: m.RmcsRules }))),
  },
  darts: {
    Table: tableFor('darts'),
    Rules: lazyRetry(() => import('./darts/Rules').then((m) => ({ default: m.DartsRules }))),
  },
  dots: {
    Table: tableFor('dots'),
    Rules: lazyRetry(() => import('./dots/Rules').then((m) => ({ default: m.DotsRules }))),
  },
  colorwar: {
    Table: tableFor('colorwar'),
    Rules: lazyRetry(() => import('./colorwar/Rules').then((m) => ({ default: m.ColorWarRules }))),
  },
  fruit: {
    Table: tableFor('fruit'),
    Rules: lazyRetry(() => import('./fruit/Rules').then((m) => ({ default: m.FruitRules }))),
  },
  spikes: {
    Table: tableFor('spikes'),
    Rules: lazyRetry(() => import('./spikes/Rules').then((m) => ({ default: m.SpikesRules }))),
  },
  chess: {
    Table: tableFor('chess'),
    Rules: lazyRetry(() => import('./chess/Rules').then((m) => ({ default: m.ChessRules }))),
  },
  carrom: {
    Table: tableFor('carrom'),
    Rules: lazyRetry(() => import('./carrom/Rules').then((m) => ({ default: m.CarromRules }))),
  },
  bomb: {
    Table: tableFor('bomb'),
    Rules: lazyRetry(() => import('./bomb/Rules').then((m) => ({ default: m.BombRules }))),
  },
  seabattle: {
    Table: tableFor('seabattle'),
    Rules: lazyRetry(() => import('./seabattle/Rules').then((m) => ({ default: m.SeaRules }))),
  },
  gomoku: {
    Table: tableFor('gomoku'),
    Rules: lazyRetry(() => import('./gomoku/Rules').then((m) => ({ default: m.GomokuRules }))),
  },
  uttt: {
    Table: tableFor('uttt'),
    Rules: lazyRetry(() => import('./uttt/Rules').then((m) => ({ default: m.UtttRules }))),
  },
  wordhunt: {
    Table: tableFor('wordhunt'),
    Rules: lazyRetry(() => import('./wordhunt/Rules').then((m) => ({ default: m.WordHuntRules }))),
  },
  sikka: {
    Table: tableFor('sikka'),
    Rules: lazyRetry(() => import('./sikka/Rules').then((m) => ({ default: m.SikkaRules }))),
  },
  goti: {
    Table: tableFor('goti'),
    Rules: lazyRetry(() => import('./goti/Rules').then((m) => ({ default: m.GotiRules }))),
  },
  kanche: {
    Table: tableFor('kanche'),
    Rules: lazyRetry(() => import('./kanche/Rules').then((m) => ({ default: m.KancheRules }))),
  },
  bingo: {
    Table: tableFor('bingo'),
    Rules: lazyRetry(() => import('./bingo/Rules').then((m) => ({ default: m.BingoRules }))),
  },
  nava: {
    Table: tableFor('nava'),
    Rules: lazyRetry(() => import('./nava/Rules').then((m) => ({ default: m.NavaRules }))),
  },
  rasta: {
    Table: tableFor('rasta'),
    Rules: lazyRetry(() => import('./rasta/Rules').then((m) => ({ default: m.RastaRules }))),
  },
  ank: {
    Table: tableFor('ank'),
    Rules: lazyRetry(() => import('./ank/Rules').then((m) => ({ default: m.AnkRules }))),
  },
  tapu: {
    Table: tableFor('tapu'),
    Rules: lazyRetry(() => import('./tapu/Rules').then((m) => ({ default: m.TapuRules }))),
  },
  sprint: {
    Table: tableFor('sprint'),
    Rules: lazyRetry(() => import('./sprint/Rules').then((m) => ({ default: m.SprintRules }))),
  },
  nim: {
    Table: tableFor('nim'),
    Rules: lazyRetry(() => import('./nim/Rules').then((m) => ({ default: m.NimRules }))),
  },
  wythoff: {
    Table: tableFor('wythoff'),
    Rules: lazyRetry(() => import('./wythoff/Rules').then((m) => ({ default: m.WythoffRules }))),
  },
  fibnim: {
    Table: tableFor('fibnim'),
    Rules: lazyRetry(() => import('./fibnim/Rules').then((m) => ({ default: m.FibNimRules }))),
  },
  grundy: {
    Table: tableFor('grundy'),
    Rules: lazyRetry(() => import('./grundy/Rules').then((m) => ({ default: m.GrundyRules }))),
  },
  staircase: {
    Table: tableFor('staircase'),
    Rules: lazyRetry(() => import('./staircase/Rules').then((m) => ({ default: m.StaircaseRules }))),
  },
  coinrow: {
    Table: tableFor('coinrow'),
    Rules: lazyRetry(() => import('./coinrow/Rules').then((m) => ({ default: m.CoinRowRules }))),
  },
  stonerow: {
    Table: tableFor('stonerow'),
    Rules: lazyRetry(() => import('./stonerow/Rules').then((m) => ({ default: m.StoneRowRules }))),
  },
  chomp: {
    Table: tableFor('chomp'),
    Rules: lazyRetry(() => import('./chomp/Rules').then((m) => ({ default: m.ChompRules }))),
  },
  domineering: {
    Table: tableFor('domineering'),
    Rules: lazyRetry(() => import('./domineering/Rules').then((m) => ({ default: m.DomineeringRules }))),
  },
  aaina: {
    Table: tableFor('aaina'),
    Rules: lazyRetry(() => import('./aaina/Rules').then((m) => ({ default: m.AainaRules }))),
  },
  khazana: {
    Table: tableFor('khazana'),
    Rules: lazyRetry(() => import('./khazana/Rules').then((m) => ({ default: m.KhazanaRules }))),
  },
  barsaat: {
    Table: tableFor('barsaat'),
    Rules: lazyRetry(() => import('./barsaat/Rules').then((m) => ({ default: m.BarsaatRules }))),
  },
  hadd: {
    Table: tableFor('hadd'),
    Rules: lazyRetry(() => import('./hadd/Rules').then((m) => ({ default: m.HaddRules }))),
  },
  hawa: {
    Table: tableFor('hawa'),
    Rules: lazyRetry(() => import('./hawa/Rules').then((m) => ({ default: m.HawaRules }))),
  },
  jhoomar: {
    Table: tableFor('jhoomar'),
    Rules: lazyRetry(() => import('./jhoomar/Rules').then((m) => ({ default: m.JhoomarRules }))),
  },
  khotasikka: {
    Table: tableFor('khotasikka'),
    Rules: lazyRetry(() => import('./khotasikka/Rules').then((m) => ({ default: m.KhotaSikkaRules }))),
  },
  bandar: {
    Table: tableFor('bandar'),
    Rules: lazyRetry(() => import('./bandar/Rules').then((m) => ({ default: m.BandarRules }))),
  },
  mirchi: {
    Table: tableFor('mirchi'),
    Rules: lazyRetry(() => import('./mirchi/Rules').then((m) => ({ default: m.MirchiRules }))),
  },
  raatbazaar: {
    Table: tableFor('raatbazaar'),
    Rules: lazyRetry(() => import('./raatbazaar/Rules').then((m) => ({ default: m.RaatBazaarRules }))),
  },
  hissa: {
    Table: tableFor('hissa'),
    Rules: lazyRetry(() => import('./hissa/Rules').then((m) => ({ default: m.HissaRules }))),
  },
  imli: {
    Table: tableFor('imli'),
    Rules: lazyRetry(() => import('./imli/Rules').then((m) => ({ default: m.ImliRules }))),
  },
  dhoop: {
    Table: tableFor('dhoop'),
    Rules: lazyRetry(() => import('./dhoop/Rules').then((m) => ({ default: m.DhoopRules }))),
  },
  mela: {
    Table: tableFor('mela'),
    Rules: lazyRetry(() => import('./mela/Rules').then((m) => ({ default: m.MelaRules }))),
  },
};
