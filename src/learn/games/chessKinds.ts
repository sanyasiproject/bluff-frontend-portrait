// Chess's other 8 kinds, one short case each
import { sq, type ChessScene } from '../boards/chess';
import type { ChessVariant } from '../../types';
import type { LearnCase } from '../types';

const KINDS = 'Other kinds of chess';

/** the case of a room's kind of chess */
export const KIND_CASE: Partial<Record<ChessVariant, string>> = {
  chess960: 'c960',
  crazyhouse: 'crazy',
  kingOfTheHill: 'hill',
  threeCheck: 'three',
  antichess: 'anti',
  atomic: 'atomic',
  horde: 'horde',
  racingKings: 'race',
};

export const CHESS_KINDS: LearnCase<ChessScene>[] = [
  {
    id: 'c960',
    icon: '🔀',
    title: 'Chess960',
    group: KINDS,
    steps: [{ say: 'The back row is mixed, the same way for both. Everything else is normal chess.', scene: { variant: 'chess960', fen: 'nrkbbnrq/pppppppp/8/8/8/8/PPPPPPPP/NRKBBNRQ w KQkq - 0 1' }, glow: ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1'].map(sq) }],
  },
  {
    id: 'crazy',
    icon: '🪂',
    title: 'Crazyhouse',
    group: KINDS,
    steps: [
      { say: 'Every piece you take goes to your pocket, in your colour.', scene: { variant: 'crazyhouse', fen: '6k1/3n1ppp/8/8/8/8/5PPP/3R2K1[] w - - 0 1', play: ['d1d7'] }, tap: sq('d7'), glow: ['.lxc-pocket'] },
      { say: 'Later you can put it on any empty square instead of a move. A pawn not on the first or last row.', scene: { variant: 'crazyhouse', fen: '6k1/3R1ppp/8/8/8/8/5PPP/6K1[N] w - - 0 1', play: ['N@f6'] }, tap: sq('f6') },
    ],
  },
  {
    id: 'hill',
    icon: '⛰️',
    title: 'King of the Hill',
    group: KINDS,
    steps: [
      { say: 'You also win if your king reaches one of these 4 squares in the middle.', scene: { variant: 'kingOfTheHill', fen: '4k3/pp3ppp/8/8/8/3K4/PP3PPP/8 w - - 0 1' }, glow: ['d4', 'e4', 'd5', 'e5'].map(sq) },
      { say: 'He is there: you win at once.', scene: { variant: 'kingOfTheHill', fen: '4k3/pp3ppp/8/8/8/3K4/PP3PPP/8 w - - 0 1', play: ['d3e4'] }, tap: sq('e4'), tone: 'good' },
    ],
  },
  {
    id: 'three',
    icon: '3️⃣',
    title: 'Three-check',
    group: KINDS,
    steps: [{ say: 'You also win if you give check 3 times. The marks beside each player count them.', scene: { variant: 'threeCheck', fen: '4k3/pppp1ppp/8/8/8/8/PPPP1PPP/3QK3 w - - 1+3 0 1', play: ['d1e2'] }, tap: sq('e2'), sum: '1 + 1 = 2 checks' }],
  },
  {
    id: 'anti',
    icon: '🔄',
    title: 'Antichess',
    group: KINDS,
    steps: [
      { say: 'Everything is the other way round: whoever loses all their pieces wins.', scene: { variant: 'antichess', fen: '8/8/8/3p4/8/8/4P3/8 w - - 0 1' } },
      { say: 'If you can take, you must take. So you offer your last pawn.', scene: { variant: 'antichess', fen: '8/8/8/3p4/8/8/4P3/8 w - - 0 1', play: ['e2e4'] }, tap: sq('e4') },
      { say: 'Asha has to take it. You have no pieces left: you win!', scene: { variant: 'antichess', fen: '8/8/8/3p4/8/8/4P3/8 w - - 0 1', play: ['e2e4', 'd5e4'] }, tone: 'good' },
    ],
  },
  {
    id: 'atomic',
    icon: '💥',
    title: 'Atomic',
    group: KINDS,
    steps: [
      { say: 'Every take explodes. All pieces around it go too, but not the pawns.', scene: { variant: 'atomic', fen: '4k3/3p4/8/8/8/8/8/3QK3 w - - 0 1', show: 'd1' }, tap: sq('d1') },
      {
        say: 'Your queen takes right beside her king: he is blown up too. You win!',
        scene: { variant: 'atomic', fen: '4k3/3p4/8/8/8/8/8/3QK3 w - - 0 1', play: ['d1d7'] },
        tap: sq('d7'),
        pops: ['d7', 'e8'].map((n) => ({ at: sq(n), text: '💥' })),
        tone: 'good',
      },
    ],
  },
  {
    id: 'horde',
    icon: '🌊',
    title: 'Horde',
    group: KINDS,
    steps: [{ say: 'White has 36 pawns and no king. Black wins by taking them all, White wins by checkmate.', scene: { variant: 'horde', fen: 'rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1' } }],
  },
  {
    id: 'race',
    icon: '🏁',
    title: 'Racing Kings',
    group: KINDS,
    steps: [
      { say: 'A race: bring your king to the last row first. Nobody may ever give check.', scene: { variant: 'racingKings', fen: '8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1' }, glow: ['a8', 'b8', 'c8', 'd8', 'e8', 'f8', 'g8', 'h8'].map(sq) },
      { say: 'If Black can get there in the very next move too, it is a draw.', scene: { variant: 'racingKings', fen: '8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1' } },
    ],
  },
];
