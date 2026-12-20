// A drawn illustration per game, filling a tile's art area (16:10, cropped to fit); unknown kinds get an emoji scene
import { GAME_CATALOG, type GameKind } from '../types';
import { useArtIds } from './scenes/common';
import { NimScene } from './scenes/NimScene';
import { WythoffScene } from './scenes/WythoffScene';
import { FibNimScene } from './scenes/FibNimScene';
import { GrundyScene } from './scenes/GrundyScene';
import { StaircaseScene } from './scenes/StaircaseScene';
import { CoinRowScene } from './scenes/CoinRowScene';
import { StoneRowScene } from './scenes/StoneRowScene';
import { ChompScene } from './scenes/ChompScene';
import { DomineeringScene } from './scenes/DomineeringScene';
import { AainaScene } from './scenes/AainaScene';
import { KhazanaScene } from './scenes/KhazanaScene';
import { BarsaatScene } from './scenes/BarsaatScene';
import { HaddScene } from './scenes/HaddScene';
import { HawaScene } from './scenes/HawaScene';
import { JhoomarScene } from './scenes/JhoomarScene';
import { KhotaSikkaScene } from './scenes/KhotaSikkaScene';
import { BandarScene } from './scenes/BandarScene';
import { MirchiScene } from './scenes/MirchiScene';
import { RaatBazaarScene } from './scenes/RaatBazaarScene';
import { HissaScene } from './scenes/HissaScene';
import { ImliScene } from './scenes/ImliScene';
import { DhoopScene } from './scenes/DhoopScene';
import { MelaScene } from './scenes/MelaScene';
import { AnkScene } from './scenes/AnkScene';
import { BingoScene } from './scenes/BingoScene';
import { BluffScene } from './scenes/BluffScene';
import { BombScene } from './scenes/BombScene';
import { CarromScene } from './scenes/CarromScene';
import { ChessScene } from './scenes/ChessScene';
import { ColorWarScene } from './scenes/ColorWarScene';
import { Crazy7Scene } from './scenes/Crazy7Scene';
import { DartsScene } from './scenes/DartsScene';
import { DotsScene } from './scenes/DotsScene';
import { FallbackScene } from './scenes/FallbackScene';
import { FruitScene } from './scenes/FruitScene';
import { GomokuScene } from './scenes/GomokuScene';
import { GotiScene } from './scenes/GotiScene';
import { KancheScene } from './scenes/KancheScene';
import { LudoScene } from './scenes/LudoScene';
import { NavaScene } from './scenes/NavaScene';
import { RangScene } from './scenes/RangScene';
import { RastaScene } from './scenes/RastaScene';
import { RmcsScene } from './scenes/RmcsScene';
import { SeaBattleScene } from './scenes/SeaBattleScene';
import { SikkaScene } from './scenes/SikkaScene';
import { SnakesScene } from './scenes/SnakesScene';
import { SpikesScene } from './scenes/SpikesScene';
import { SprintScene } from './scenes/SprintScene';
import { TapuScene } from './scenes/TapuScene';
import { UtttScene } from './scenes/UtttScene';
import { WordHuntScene } from './scenes/WordHuntScene';

export interface GameArtProps {
  /** a GameKind, or any future kind (drawn as its emoji) */
  kind: GameKind | (string & {});
  className?: string;
  /** override the catalog's tile colours */
  colors?: [string, string];
  /** fallback emoji when the kind has no drawing (default: the catalog emoji, else 🎮) */
  emoji?: string;
  /** 'slice' fills the box and crops (default); 'meet' shows the whole drawing */
  fit?: 'slice' | 'meet';
  /** accessible name; omitted = decorative */
  title?: string;
}

const DRAWN = { ludo: LudoScene, bluff: BluffScene, crazy7: Crazy7Scene, rang: RangScene, snakes: SnakesScene, rmcs: RmcsScene,
  darts: DartsScene, dots: DotsScene, colorwar: ColorWarScene, fruit: FruitScene, spikes: SpikesScene, chess: ChessScene,
  carrom: CarromScene, bomb: BombScene, seabattle: SeaBattleScene, gomoku: GomokuScene, uttt: UtttScene, wordhunt: WordHuntScene,
  sikka: SikkaScene, goti: GotiScene, kanche: KancheScene, bingo: BingoScene, nava: NavaScene, rasta: RastaScene, ank: AnkScene, tapu: TapuScene, sprint: SprintScene,
  nim: NimScene, wythoff: WythoffScene, fibnim: FibNimScene, grundy: GrundyScene, staircase: StaircaseScene, coinrow: CoinRowScene, stonerow: StoneRowScene, chomp: ChompScene, domineering: DomineeringScene, aaina: AainaScene, khazana: KhazanaScene,
  barsaat: BarsaatScene, hadd: HaddScene, hawa: HawaScene, jhoomar: JhoomarScene, khotasikka: KhotaSikkaScene, bandar: BandarScene, mirchi: MirchiScene, raatbazaar: RaatBazaarScene, hissa: HissaScene, imli: ImliScene, dhoop: DhoopScene, mela: MelaScene } as const;

export function GameArt({ kind, className, colors, emoji, fit = 'slice', title }: GameArtProps) {
  const id = useArtIds();
  const info = GAME_CATALOG.find((g) => g.kind === kind);
  const tones: [string, string] = colors ?? info?.colors ?? ['#8b5cff', '#ff4fa3'];
  const Scene = (DRAWN as Record<string, (typeof DRAWN)[keyof typeof DRAWN]>)[kind];
  return (
    <svg
      className={className ? `nt-art ${className}` : 'nt-art'}
      viewBox="0 0 320 200"
      preserveAspectRatio={`xMidYMid ${fit}`}
      width="100%"
      height="100%"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      {Scene ? <Scene id={id} colors={tones} /> : <FallbackScene id={id} colors={tones} emoji={emoji ?? info?.emoji ?? '🎮'} />}
    </svg>
  );
}
