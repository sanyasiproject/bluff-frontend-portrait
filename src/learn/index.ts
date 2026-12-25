// which games have a "See how to play" sample; each one, and its Hindi, downloads only when it is opened
import { getLang } from '../lib/i18n/lang';
import type { Dict, Pattern } from '../lib/i18n/types';
import type { GameKind } from '../types';
import type { LearnGame, Talk } from './types';

type Load = [game: () => Promise<{ default: LearnGame }>, hindi: () => Promise<{ D: Dict; P: Pattern[] }>];

const LOAD: Partial<Record<GameKind, Load>> = {
  barsaat: [() => import('./games/barsaat'), () => import('../lib/i18n/hi.learn.barsaat')],
  chess: [() => import('./games/chess'), () => import('../lib/i18n/hi.learn.chess')],
  hadd: [() => import('./games/hadd'), () => import('../lib/i18n/hi.learn.hadd')],
  hawa: [() => import('./games/hawa'), () => import('../lib/i18n/hi.learn.hawa')],
  jhoomar: [() => import('./games/jhoomar'), () => import('../lib/i18n/hi.learn.jhoomar')],
  khotasikka: [() => import('./games/khotasikka'), () => import('../lib/i18n/hi.learn.khotasikka')],
  bandar: [() => import('./games/bandar'), () => import('../lib/i18n/hi.learn.bandar')],
  mirchi: [() => import('./games/mirchi'), () => import('../lib/i18n/hi.learn.mirchi')],
  raatbazaar: [() => import('./games/raatbazaar'), () => import('../lib/i18n/hi.learn.raatbazaar')],
  hissa: [() => import('./games/hissa'), () => import('../lib/i18n/hi.learn.hissa')],
  imli: [() => import('./games/imli'), () => import('../lib/i18n/hi.learn.imli')],
  dhoop: [() => import('./games/dhoop'), () => import('../lib/i18n/hi.learn.dhoop')],
  mela: [() => import('./games/mela'), () => import('../lib/i18n/hi.learn.mela')],
  aaina: [() => import('./games/aaina'), () => import('../lib/i18n/hi.learn.aaina')],
  khazana: [() => import('./games/khazana'), () => import('../lib/i18n/hi.learn.khazana')],
  nim: [() => import('./games/nim'), () => import('../lib/i18n/hi.learn.nim')],
  wythoff: [() => import('./games/wythoff'), () => import('../lib/i18n/hi.learn.wythoff')],
  fibnim: [() => import('./games/fibnim'), () => import('../lib/i18n/hi.learn.fibnim')],
  grundy: [() => import('./games/grundy'), () => import('../lib/i18n/hi.learn.grundy')],
  staircase: [() => import('./games/staircase'), () => import('../lib/i18n/hi.learn.staircase')],
  coinrow: [() => import('./games/coinrow'), () => import('../lib/i18n/hi.learn.coinrow')],
  stonerow: [() => import('./games/stonerow'), () => import('../lib/i18n/hi.learn.stonerow')],
  chomp: [() => import('./games/chomp'), () => import('../lib/i18n/hi.learn.chomp')],
  domineering: [() => import('./games/domineering'), () => import('../lib/i18n/hi.learn.domineering')],
  ludo: [() => import('./games/ludo'), () => import('../lib/i18n/hi.learn.ludo')],
  sikka: [() => import('./games/sikka'), () => import('../lib/i18n/hi.learn.sikka')],
  goti: [() => import('./games/goti'), () => import('../lib/i18n/hi.learn.goti')],
  kanche: [() => import('./games/kanche'), () => import('../lib/i18n/hi.learn.kanche')],
  bingo: [() => import('./games/bingo'), () => import('../lib/i18n/hi.learn.bingo')],
  nava: [() => import('./games/nava'), () => import('../lib/i18n/hi.learn.nava')],
  rasta: [() => import('./games/rasta'), () => import('../lib/i18n/hi.learn.rasta')],
  ank: [() => import('./games/ank'), () => import('../lib/i18n/hi.learn.ank')],
  tapu: [() => import('./games/tapu'), () => import('../lib/i18n/hi.learn.tapu')],
  snakes: [() => import('./games/snakes'), () => import('../lib/i18n/hi.learn.snakes')],
  rmcs: [() => import('./games/rmcs'), () => import('../lib/i18n/hi.learn.rmcs')],
  spikes: [() => import('./games/spikes'), () => import('../lib/i18n/hi.learn.spikes')],
  sprint: [() => import('./games/sprint'), () => import('../lib/i18n/hi.learn.sprint')],
  fruit: [() => import('./games/fruit'), () => import('../lib/i18n/hi.learn.fruit')],
  darts: [() => import('./games/darts'), () => import('../lib/i18n/hi.learn.darts')],
  colorwar: [() => import('./games/colorwar'), () => import('../lib/i18n/hi.learn.colorwar')],
  dots: [() => import('./games/dots'), () => import('../lib/i18n/hi.learn.dots')],
  carrom: [() => import('./games/carrom'), () => import('../lib/i18n/hi.learn.carrom')],
  seabattle: [() => import('./games/seabattle'), () => import('../lib/i18n/hi.learn.seabattle')],
  bomb: [() => import('./games/bomb'), () => import('../lib/i18n/hi.learn.bomb')],
  gomoku: [() => import('./games/gomoku'), () => import('../lib/i18n/hi.learn.gomoku')],
  uttt: [() => import('./games/uttt'), () => import('../lib/i18n/hi.learn.uttt')],
  wordhunt: [() => import('./games/wordhunt'), () => import('../lib/i18n/hi.learn.wordhunt')],
  bluff: [() => import('./games/bluff'), () => import('../lib/i18n/hi.learn.bluff')],
  crazy7: [() => import('./games/crazy7'), () => import('../lib/i18n/hi.learn.crazy7')],
  rang: [() => import('./games/rang'), () => import('../lib/i18n/hi.learn.rang')],
};

/** what the voice says in each game */
const TALK: Partial<Record<GameKind, () => Promise<{ default: Talk }>>> = {
  barsaat: () => import('./talk/barsaat'),
  chess: () => import('./talk/chess'),
  hadd: () => import('./talk/hadd'),
  hawa: () => import('./talk/hawa'),
  jhoomar: () => import('./talk/jhoomar'),
  khotasikka: () => import('./talk/khotasikka'),
  bandar: () => import('./talk/bandar'),
  mirchi: () => import('./talk/mirchi'),
  raatbazaar: () => import('./talk/raatbazaar'),
  hissa: () => import('./talk/hissa'),
  imli: () => import('./talk/imli'),
  dhoop: () => import('./talk/dhoop'),
  mela: () => import('./talk/mela'),
  aaina: () => import('./talk/aaina'),
  khazana: () => import('./talk/khazana'),
  nim: () => import('./talk/nim'),
  wythoff: () => import('./talk/wythoff'),
  fibnim: () => import('./talk/fibnim'),
  grundy: () => import('./talk/grundy'),
  staircase: () => import('./talk/staircase'),
  coinrow: () => import('./talk/coinrow'),
  stonerow: () => import('./talk/stonerow'),
  chomp: () => import('./talk/chomp'),
  domineering: () => import('./talk/domineering'),
  ludo: () => import('./talk/ludo'),
  sikka: () => import('./talk/sikka'),
  goti: () => import('./talk/goti'),
  kanche: () => import('./talk/kanche'),
  bingo: () => import('./talk/bingo'),
  nava: () => import('./talk/nava'),
  rasta: () => import('./talk/rasta'),
  ank: () => import('./talk/ank'),
  tapu: () => import('./talk/tapu'),
  snakes: () => import('./talk/snakes'),
  rmcs: () => import('./talk/rmcs'),
  spikes: () => import('./talk/spikes'),
  sprint: () => import('./talk/sprint'),
  fruit: () => import('./talk/fruit'),
  darts: () => import('./talk/darts'),
  colorwar: () => import('./talk/colorwar'),
  dots: () => import('./talk/dots'),
  carrom: () => import('./talk/carrom'),
  seabattle: () => import('./talk/seabattle'),
  bomb: () => import('./talk/bomb'),
  gomoku: () => import('./talk/gomoku'),
  uttt: () => import('./talk/uttt'),
  wordhunt: () => import('./talk/wordhunt'),
  bluff: () => import('./talk/bluff'),
  crazy7: () => import('./talk/crazy7'),
  rang: () => import('./talk/rang'),
};

/** without internet just now the sample still plays, silently */
export const loadTalk = (kind: GameKind): Promise<Talk | null> =>
  TALK[kind]?.().then(
    (m) => m.default,
    () => null,
  ) ?? Promise.resolve(null);

export const hasLearn = (kind: GameKind): boolean => kind in LOAD;

/** the sample's Hindi joins the app's before the page shows; without it the page still opens, in English */
async function addHindi(load: Load[1]): Promise<void> {
  try {
    const [t, more] = await Promise.all([import('../lib/i18n/translate'), load()]);
    t.addHindi(more.D, more.P);
  } catch {
    // no internet just now: the next opening tries again
  }
}

export async function loadLearn(kind: GameKind): Promise<{ default: LearnGame }> {
  const load = LOAD[kind];
  if (!load) throw new Error(`no sample for ${kind}`);
  const [game] = await Promise.all([load[0](), getLang() === 'hi' && addHindi(load[1])]);
  return game;
}
