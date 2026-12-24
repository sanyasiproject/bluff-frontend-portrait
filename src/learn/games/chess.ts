// Chess, case by case: you are White at the bottom. Every shown move is played through the game's own rule code (boards/chess.tsx)
import { ChessScenes, sq, type ChessScene } from '../boards/chess';
import { GROUPS, type LearnCase, type LearnGame } from '../types';
import { gameOpt, type ChessVariant } from '../../types';
import { CHESS_KINDS, KIND_CASE } from './chessKinds';

const PIECES = 'How each piece moves';
const TAKEN = 'Value of the pieces taken';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const MATE = '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1';
const TAKE = '6k1/3n4/8/8/8/8/8/3RK3 w - - 0 1';
const CHECK = 'R3r3/6k1/8/8/8/3B4/8/4K3 w - - 0 1';
const TRADE = '6k1/2p5/3r4/8/4N3/8/8/6K1 w - - 0 1';
const CASTLE = '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1';
const LONG = '4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1';
const RUN = '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1';
const PROMO = '8/P5k1/8/8/8/8/8/4K3 w - - 0 1';
const PIN = '4r1k1/8/8/8/8/8/4N3/4K3 w - - 0 1';

/** one white piece on d4, alone */
const alone = (p: string): string => `4k3/8/8/8/3${p}4/8/8/${p === 'K' ? '8' : '4K3'} w - - 0 1`;

const basics: LearnCase<ChessScene>[] = [
  {
    id: 'goal',
    icon: '🏁',
    title: 'Trap the king and win',
    group: GROUPS.basic,
    steps: [
      { say: 'You play White, Asha plays Black. This is her king. Trap it and you win.', scene: { fen: MATE }, glow: [sq('g8')] },
      { say: 'Your rook goes to the last row and attacks the king. An attack on the king is called check.', scene: { fen: MATE, play: ['e1e8'] }, tap: sq('e8') },
      { say: 'The king cannot go anywhere and nobody can help. This is checkmate: you win!', scene: { fen: MATE, play: ['e1e8'], show: 'g8' }, tone: 'good' },
    ],
  },
  {
    id: 'turn',
    icon: '👆',
    title: 'How to make a move',
    group: GROUPS.basic,
    steps: [
      { say: 'White starts. Then each player makes one move, again and again.', scene: { fen: START } },
      { say: 'Tap one of your pieces. The dots show where it can go.', scene: { fen: START, show: 'g1' }, tap: sq('g1') },
      { say: 'Tap a dot and the piece goes there.', scene: { fen: START, play: ['g1f3'] }, tap: sq('f3') },
      { say: 'Now it is Asha’s turn.', scene: { fen: START, play: ['g1f3', 'e7e5'] } },
    ],
  },
  {
    id: 'take',
    icon: '⚔️',
    title: 'Take a piece',
    group: GROUPS.basic,
    steps: [
      { say: 'A red ring means: you can take that piece.', scene: { fen: TAKE, show: 'd1' }, tap: sq('d1') },
      { say: 'Go to its square and it leaves the board for good.', scene: { fen: TAKE, play: ['d1d7'] }, tap: sq('d7'), tone: 'good' },
      { say: 'You never have to take, and you cannot take your own pieces.', scene: { fen: TAKE, play: ['d1d7'] } },
    ],
  },
];

const pieces: LearnCase<ChessScene>[] = [
  {
    id: 'pawn',
    icon: '♟️',
    title: 'The pawn',
    group: PIECES,
    steps: [
      { say: 'The pawn goes one square ahead. Only its first move may be two squares.', scene: { fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', show: 'e2' } },
      { say: 'After that it goes one by one. It never goes back.', scene: { fen: '4k3/8/8/8/4P3/8/8/4K3 w - - 0 1', show: 'e4' } },
      { say: 'But it takes only diagonally: ahead left or ahead right. A piece right in front blocks it.', scene: { fen: '4k3/8/8/3ppp2/4P3/8/8/4K3 w - - 0 1', show: 'e4' } },
    ],
  },
  {
    id: 'knight',
    icon: '🐴',
    title: 'The knight',
    group: PIECES,
    steps: [
      { say: 'The knight goes two squares straight and one to the side, like the letter L.', scene: { fen: alone('N'), show: 'd4' } },
      { say: 'It is the only piece that jumps over others.', scene: { fen: '4k3/8/8/2PPP3/2PNP3/2PPP3/8/4K3 w - - 0 1', show: 'd4' } },
    ],
  },
  {
    id: 'bishop',
    icon: '🔷',
    title: 'The bishop',
    group: PIECES,
    steps: [
      { say: 'The bishop goes diagonally, from corner to corner, as far as it likes. It stays on one colour.', scene: { fen: alone('B'), show: 'd4' } },
      { say: 'It cannot jump. It stops before your own piece and can take the first rival piece on its way.', scene: { fen: '4k3/8/1n3P2/8/3B4/8/8/4K3 w - - 0 1', show: 'd4' } },
    ],
  },
  { id: 'rook', icon: '🏰', title: 'The rook', group: PIECES, steps: [{ say: 'The rook goes straight: ahead, back, left or right, as far as it likes.', scene: { fen: alone('R'), show: 'd4' } }] },
  { id: 'queen', icon: '👸', title: 'The queen', group: PIECES, steps: [{ say: 'The queen is the strongest. She goes like the rook and like the bishop.', scene: { fen: alone('Q'), show: 'd4' } }] },
  {
    id: 'king',
    icon: '🤴',
    title: 'The king',
    group: PIECES,
    steps: [
      { say: 'The king goes one square in any direction.', scene: { fen: alone('K'), show: 'd4' } },
      { say: 'But never to a square where a rival piece could take him. Here the rook guards this line.', scene: { fen: '2r1k3/8/8/8/3K4/8/8/8 w - - 0 1', show: 'd4' } },
    ],
  },
];

const points: LearnCase<ChessScene>[] = [
  {
    id: 'value',
    icon: '💰',
    title: 'What each piece is worth',
    group: GROUPS.points,
    steps: [
      {
        say: 'Pawn 1, knight 3, bishop 3, rook 5, queen 9. The king has no price: without him the game is over.',
        scene: { fen: '6k1/8/8/PNBRQ3/8/8/8/6K1 w - - 0 1' },
        pops: ['1', '3', '3', '5', '9'].map((text, i) => ({ at: sq(`${'abcde'[i]}6`), text })),
      },
    ],
  },
  {
    id: 'trade',
    icon: '⚖️',
    title: 'A good trade, a bad trade',
    group: GROUPS.points,
    count: TAKEN,
    steps: [
      { say: 'Your knight (3) can take this rook (5). But a pawn guards the rook.', scene: { fen: TRADE, show: 'e4' }, score: [0, 0] },
      { say: 'You take the rook: 5 for you.', scene: { fen: TRADE, play: ['e4d6'] }, tap: sq('d6'), pops: [{ at: sq('d6'), text: '+5', seat: 0 }], score: [5, 0], tone: 'good' },
      { say: 'Her pawn takes your knight: 3 for her.', scene: { fen: TRADE, play: ['e4d6', 'c7d6'] }, pops: [{ at: sq('d6'), text: '+3', seat: 1 }], score: [5, 3] },
      { say: 'You are 2 ahead: a good trade. The other way round it would be a bad one.', scene: { fen: TRADE, play: ['e4d6', 'c7d6'] }, score: [5, 3], sum: '5 − 3 = 2', tone: 'good' },
      { say: 'These numbers only show who is stronger. The game is won only by checkmate, time or giving up.', scene: { fen: TRADE, play: ['e4d6', 'c7d6'] }, score: [5, 3] },
    ],
  },
  {
    id: 'rating',
    icon: '📈',
    title: 'Your chess rating',
    group: GROUPS.points,
    steps: [
      { say: 'Everyone starts at 800. Win and your rating goes up. Lose and it goes down.', scene: { fen: MATE, play: ['e1e8'] } },
      { say: 'Beat a stronger player and you get more. It needs a clock and two players who are logged in.', scene: { fen: MATE, play: ['e1e8'] } },
    ],
  },
];

const special: LearnCase<ChessScene>[] = [
  {
    id: 'check',
    icon: '🚨',
    title: 'Check: 3 ways to save the king',
    group: GROUPS.special,
    steps: [
      { say: 'Asha’s rook attacks your king. That is check. You must save him in this move.', scene: { fen: CHECK }, glow: [sq('e8')], tone: 'bad' },
      { say: 'Way 1: the king steps away. The crosses are not safe.', scene: { fen: CHECK, show: 'e1' }, tap: sq('e1') },
      { say: 'Way 2: put a piece in between. In check, the dots show only moves that help.', scene: { fen: CHECK, show: 'd3' }, tap: sq('d3') },
      { say: 'Way 3: take the attacker. Here this is the best move.', scene: { fen: CHECK, play: ['a8e8'] }, tap: sq('e8'), tone: 'good' },
    ],
  },
  {
    id: 'stale',
    icon: '😐',
    title: 'Stalemate: only a draw',
    group: GROUPS.special,
    steps: [
      { say: 'You are far ahead. Be careful now!', scene: { fen: 'k7/8/8/8/8/1Q6/8/6K1 w - - 0 1' } },
      { say: 'Your queen comes too close. The king is not attacked, but he cannot move anywhere.', scene: { fen: 'k7/8/8/8/8/1Q6/8/6K1 w - - 0 1', play: ['b3b6'], show: 'a8' }, tap: sq('b6'), tone: 'bad' },
      { say: 'No move and no check = stalemate. Nobody wins. Always leave him a move until you can mate.', scene: { fen: 'k7/8/8/8/8/1Q6/8/6K1 w - - 0 1', play: ['b3b6'] } },
    ],
  },
  {
    id: 'castle',
    icon: '🏯',
    title: 'Castling: king and rook together',
    group: GROUPS.special,
    steps: [
      { say: 'Once in a game the king may go 2 squares towards a rook.', scene: { fen: CASTLE, show: 'e1' }, tap: sq('e1') },
      { say: 'The rook jumps to his other side in the same move. Now the king is safe.', scene: { fen: CASTLE, play: ['e1g1'] }, tap: sq('g1'), tone: 'good' },
      { say: 'It works on the long side too.', scene: { fen: LONG, play: ['e1c1'] } },
    ],
  },
  {
    id: 'nocastle',
    icon: '🚫',
    title: 'When you cannot castle',
    group: GROUPS.special,
    steps: [
      { say: 'Not if the king or this rook has already moved, even if they came back.', scene: { fen: CASTLE.replace(' K ', ' - '), show: 'e1' } },
      { say: 'Not if a piece stands between them.', scene: { fen: '4k3/8/8/8/8/8/5PPP/4KB1R w K - 0 1', show: 'e1' }, glow: [sq('f1')] },
      { say: 'Not in check, and not if he would cross or land on an attacked square.', scene: { fen: '4kr2/8/8/8/8/8/6PP/4K2R w K - 0 1', show: 'e1' }, glow: [sq('f8')] },
    ],
  },
  {
    id: 'passant',
    icon: '🥷',
    title: 'En passant: taking in passing',
    group: GROUPS.special,
    steps: [
      { say: 'Asha’s pawn goes 2 squares and stops right beside yours.', scene: { fen: RUN, play: ['d7d5'] } },
      { say: 'You may take it as if it had gone only 1. But only in your very next move.', scene: { fen: RUN, play: ['d7d5'], show: 'e5' }, tap: sq('e5') },
      { say: 'Your pawn goes to the empty square behind it, and her pawn is gone.', scene: { fen: RUN, play: ['d7d5', 'e5d6'] }, tap: sq('d6'), tone: 'good' },
    ],
  },
  {
    id: 'promo',
    icon: '👑',
    title: 'A pawn becomes a queen',
    group: GROUPS.special,
    steps: [
      { say: 'Your pawn is one step from the last row.', scene: { fen: PROMO, show: 'a7' }, tap: sq('a7') },
      { say: 'There it becomes a queen, rook, bishop or knight. You choose. Mostly the queen.', scene: { fen: PROMO, play: ['a7a8q'] }, tap: sq('a8'), sum: '9 − 1 = 8 more', tone: 'good' },
    ],
  },
  {
    id: 'pin',
    icon: '📌',
    title: 'A piece that cannot move',
    group: GROUPS.special,
    steps: [
      { say: 'You tap your knight and see no dots. Why?', scene: { fen: PIN, show: 'e2' }, tap: sq('e2') },
      { say: 'It stands between the rook and your king. If it moved, the king could be taken.', scene: { fen: PIN, show: 'e2' }, glow: [sq('e8'), sq('e1')] },
    ],
  },
  {
    id: 'draw',
    icon: '🤝',
    title: 'Other ways to a draw',
    group: GROUPS.special,
    steps: [
      { say: 'Too few pieces: a king and a bishop can never mate a king.', scene: { fen: '4k3/8/8/8/8/8/8/2B1K3 w - - 0 1' } },
      { say: 'The same position comes 3 times. Or 50 moves each without a take or a pawn move.', scene: { fen: '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1' } },
      { say: 'Or you both agree: one offers a draw and the other says yes.', scene: { fen: '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1' } },
    ],
  },
  {
    id: 'clock',
    icon: '⏱️',
    title: 'The clock',
    group: GROUPS.special,
    steps: [
      { say: 'Your clock runs only in your turn. 5+3 means 5 minutes, plus 3 seconds after every move.', scene: { fen: START, play: ['e2e4'] } },
      { say: 'Time over: you lose, even if you have more pieces.', scene: { fen: '6k1/8/8/8/8/8/PP3PPP/3QR1K1 w - - 0 1' }, tone: 'bad' },
      { say: 'Only if the other side could never mate you, it is a draw.', scene: { fen: '6k1/8/8/8/8/8/PP3PPP/3QR1K1 w - - 0 1' } },
    ],
  },
  {
    id: 'stop',
    icon: '🏳️',
    title: 'Give up, leave, take back',
    group: GROUPS.special,
    steps: [
      { say: 'If you give up or leave, the other player wins.', scene: { fen: START, play: ['e2e4', 'e7e5'] }, tone: 'bad' },
      { say: 'Before both have moved, either player can stop the game: nobody wins.', scene: { fen: START, play: ['e2e4'] } },
      { say: 'You can ask to take a move back, but not in a game that counts for the chess rating.', scene: { fen: START, play: ['e2e4', 'e7e5'] } },
    ],
  },
];

const game: LearnGame<ChessScene> = {
  kind: 'chess',
  goal: 'Attack the other king so that he cannot get away: checkmate.',
  seats: [
    { name: 'You', color: '#ffffff' },
    { name: 'Asha', color: '#9aa3bd' },
  ],
  cases: [...basics, ...pieces, ...points, ...special, ...CHESS_KINDS],
  first: (config) => KIND_CASE[gameOpt<ChessVariant>(config, 'variant')],
  Board: ChessScenes,
};
export default game;
