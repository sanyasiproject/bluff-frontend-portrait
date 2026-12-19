import type { Dict, Pattern } from './types';

// StoneRow: catalog, lobby options, table, rules, announcer, server errors (Row of Piles)
export const D: Dict = {
  'Row of Piles': 'ढेरों की कतार',
  'Take the first piles: up to twice the biggest take so far': 'शुरू के ढेर लो: अब तक के सबसे बड़े दाँव के दुगने तक',
  'Take the first piles, up to twice the biggest take': 'शुरू के ढेर लो, सबसे बड़े दाँव के दुगने तक',
  // cup places
  'The most coins taken': 'सबसे ज़्यादा सिक्के लिए',
  // table
  'Stacking the piles…': 'ढेर लगाए जा रहे हैं…',
  "⏰ Time's up: piles were taken for you": '⏰ समय ख़त्म: आपके लिए ढेर ले लिए गए',
  'Take the first pile': 'पहला ढेर लो',
  'Your turn: take the first pile': 'आपकी बारी: पहला ढेर लो',
  'A big take doubles the next limit': 'बड़ा दाँव अगली सीमा दुगनी कर देता है',
  'Take a little when a big pile is just out of reach': 'जब बड़ा ढेर पहुँच से थोड़ा दूर हो, तो कम लो',
  'Count what the next player could reach after your take': 'गिनो कि आपके बाद अगला खिलाड़ी कहाँ तक पहुँच सकता है',
  'The most coins wins, not the most piles': 'जीत सबसे ज़्यादा सिक्कों की है, सबसे ज़्यादा ढेरों की नहीं',
  // the piles
  'Limit: 1 pile': 'सीमा: 1 ढेर',
  'All the piles that are left': 'जितने ढेर बचे हैं, सब',
  'Tap the first pile': 'पहला ढेर दबाओ',
  'Tap a numbered pile: take that many': 'नंबर वाला ढेर दबाओ: उतने ढेर लो',
  // rules
  'The piles stand in one row. Each pile shows how many coins it holds.': 'ढेर एक कतार में खड़े हैं। हर ढेर पर लिखा है कि उसमें कितने सिक्के हैं।',
  'On your turn, take the first piles from the left: one pile, or more up to the limit.': 'अपनी बारी पर बाईं ओर से शुरू के ढेर लो: एक ढेर, या सीमा तक ज़्यादा।',
  'The limit is twice the biggest take so far, so it starts at 2.': 'सीमा अब तक के सबसे बड़े दाँव की दुगनी है, इसलिए शुरू में 2 है।',
  'Turns go round the table until every pile is taken.': 'सारे ढेर लिए जाने तक बारी घूमती रहती है।',
  'The most coins wins. Equal totals share the place.': 'सबसे ज़्यादा सिक्के वाला जीतता है। बराबर जोड़ वाले स्थान बाँटते हैं।',
  'Piles: 8, 10 or 12 piles in the row.': 'ढेर: कतार में 8, 10 या 12 ढेर।',
  'Values: piles of 1 to 9 coins, or 1 to 20.': 'मूल्य: 1 से 9 सिक्कों के ढेर, या 1 से 20 के।',
  'Tap the pile with the number you want: that many piles from the left light up. Then press Take or tap it again.': 'जितने चाहिए उस नंबर वाला ढेर दबाओ: बाईं ओर से उतने ढेर चमकेंगे। फिर लो दबाओ या दोबारा दबाओ।',
  'Tap the pile with the number you want: that many piles from the left light up. Then press Take.': 'जितने चाहिए उस नंबर वाला ढेर दबाओ: बाईं ओर से उतने ढेर चमकेंगे। फिर लो दबाओ।',
  'The glowing bracket under the piles shows how far you may take.': 'ढेरों के नीचे चमकती पट्टी बताती है कि आप कहाँ तक ले सकते हो।',
  'First turn: up to 2': 'पहली बारी: 2 तक',
  'take the 5, or the 5 and the 8': '5 लो, या 5 और 8',
  'Took 2? Now up to 4': '2 लिए? अब 4 तक',
  'twice the biggest take so far': 'अब तक के सबसे बड़े दाँव का दुगना',
  // server errors
  'Row of Piles needs 2 to 4 players': 'ढेरों की कतार के लिए 2 से 4 खिलाड़ी चाहिए',
  'Take 1 pile': '1 ढेर लो',
  'Say how many piles to take': 'बताओ कि कितने ढेर लेने हैं',
  // Upright
  'the limit is twice that': 'सीमा उसकी दुगनी है',
};

export const P: Pattern[] = [
  [/^(.+) takes (\d+) piles\. Next can take up to (\d+) 🪨$/, '$1 ने $2 ढेर लिए। अगला $3 तक ले सकता है 🪨'],
  [/^Take 1 to (\d+) piles$/, '1 से $1 ढेर लो'],
  [/^Take the first 1 to (\d+) piles$/, 'शुरू के 1 से $1 ढेर लो'],
  [/^Your turn: take 1 to (\d+) piles$/, 'आपकी बारी: 1 से $1 ढेर लो'],
  [/^Limit is now (\d+) piles 📈$/, 'अब सीमा $1 ढेर है 📈'],
  [/^(.+) took (\d+)$/, '$1 ने $2 लिए'],
  [/^🪙 (\d+) left in (\d+) piles?$/, '🪙 $2 ढेरों में $1 बचे'],
  [/^🪨 (\d+) piles left, worth (\d+)$/, '🪨 $1 ढेर बचे, कुल $2'],
  [/^📈 Biggest take so far: (\d+)$/, '📈 अब तक का सबसे बड़ा दाँव: $1'],
  [/^💰 (\d+) coins in the piles · (\d+) takes · biggest take (\d+)$/, '💰 ढेरों में $1 सिक्के · $2 बार लिया · सबसे बड़ा दाँव $3'],
  [/^Limit: up to (\d+) piles$/, 'सीमा: $1 ढेर तक'],
  [/^Twice the biggest take so far \((\d+)\)$/, 'अब तक के सबसे बड़े दाँव ($1) का दुगना'],
  [/^Take 1 pile · \+(\d+)$/, '1 ढेर लो · +$1'],
  [/^Take (\d+) piles · \+(\d+)$/, '$1 ढेर लो · +$2'],
  [/^Pile of (\d+)$/, '$1 का ढेर'],
  [/^Limit is now (\d+) piles$/, 'अब सीमा $1 ढेर है'],
  [/^Limit (\d+)$/, 'सीमा $1'],
  [/^(\d+) piles to take$/, 'लेने को $1 ढेर'],
];
