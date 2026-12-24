import type { Dict, Pattern } from './types';
import { who } from './translate';

// Darts table, chalkboard, pop-ups, podium, rules and catalog lines
const PLACE: Record<string, string> = {
  '1st': 'पहला',
  '2nd': 'दूसरा',
  '3rd': 'तीसरा',
  '4th': 'चौथा',
};

export const D: Dict = {
  'Tap to stop each line, the dart flies': 'हर लाइन को टैप करके रोको, डार्ट उड़ेगा',
  '↔ Now tap to set left–right': '↔ अब टैप करके दाएँ–बाएँ रोको',
  'Treble ring ×3, outer ring ×2': 'ट्रेबल रिंग ×3, बाहरी रिंग ×2',
  'Below 0 is a bust': '0 से नीचे = बस्ट',
  'Land exactly on 0 to win': 'ठीक 0 पर पहुँचकर जीतो',
  'Exactly 0 wins · ties: bull-off': 'ठीक 0 पर जीत · बराबरी पर बुल-ऑफ़',
  // lobby option: darts a turn
  'Darts a turn': 'हर बारी डार्ट',
  'One dart, then the next player': 'एक डार्ट, फिर अगला खिलाड़ी',
  'Classic: three darts a turn': 'क्लासिक: हर बारी तीन डार्ट',
  // fair turns and the bull-off
  'Your turn! ↕ Tap to set height': 'आपकी बारी! ↕ टैप करके ऊँचाई रोको',
  '🎯 Bull': '🎯 बुल',
  'In the bull-off: closest to the centre wins': 'बुल-ऑफ़ में: बीच के सबसे पास वाला जीतेगा',
  'Hit zero, waiting for the round': 'शून्य पर पहुँचे, राउंड पूरा होने का इंतज़ार',
  '🎯 Bull-off': '🎯 बुल-ऑफ़',
  'Closest to the centre wins': 'बीच के सबसे पास वाला जीतेगा',
  'Throw again: closest wins': 'फिर से फेंको: सबसे पास वाला जीतेगा',
  'Exact tie: throw again': 'बिल्कुल बराबर: फिर से फेंको',
  '🎯 Bull-off: closest to the centre wins': '🎯 बुल-ऑफ़: बीच के सबसे पास वाला जीतेगा',
  '🎯 Bull-off! Aim at the bull · ↕ tap to set height': '🎯 बुल-ऑफ़! बुल पर निशाना लगाओ · ↕ टैप करके ऊँचाई रोको',
  '180s': '180',
  bulls: 'बुल',
  checkouts: 'चेकआउट',
  Darts: 'डार्ट्स',
  Arcade: 'आर्केड',
  'Count down from 301, land exactly on zero': '301 से नीचे गिनो, ठीक शून्य पर पहुँचो',
  'Start at': 'शुरुआत',
  'Throwing…': 'फेंक रहे हैं…',
  'Turn over': 'बारी ख़त्म',
  '💥 Bust!': '💥 बस्ट!',
  'ONE HUNDRED AND EIGHTY! 🔥': 'एक सौ अस्सी! 🔥',
  '🐂 BULL!': '🐂 बुल!',
  'Treble 20! 🔥': 'ट्रेबल 20! 🔥',
  'Outer bull 25': 'आउटर बुल 25',
  Miss: 'चूक गए',
  BUST: 'बस्ट',
  'Need 50: Bull': '50 चाहिए: बुल',
  '🎯 Checked out': '🎯 ख़त्म किया',
  '🎯 Game recap': '🎯 खेल का सार',
  '🏆 First out:': '🏆 सबसे पहले ख़त्म:',
  'You drop out of the game': 'आप खेल से बाहर हो जाएँगे',
  'They drop out of the game': 'वो खेल से बाहर हो जाएँगे',
  'You drop out of the game and it counts as a loss': 'आप खेल से बाहर हो जाएँगे और यह हार गिनी जाएगी',
  "2–8 players. Everyone starts at 301 (or 501, host's choice) and counts down to exactly 0.": '2–8 खिलाड़ी। सब 301 (या 501, होस्ट की पसंद) से शुरू करके ठीक 0 तक नीचे गिनते हैं।',
  '🎯 The host picks 1, 2 or 3 darts a turn. A line sweeps up and down: tap to stop it at the height you want. Then a line sweeps left and right: tap again and the dart flies where they cross.':
    '🎯 होस्ट हर बारी 1, 2 या 3 डार्ट चुनता है। एक लाइन ऊपर-नीचे चलती है: जिस ऊँचाई पर चाहो टैप करके रोको। फिर एक लाइन दाएँ-बाएँ चलती है: फिर टैप करो, डार्ट वहीं उड़ेगा जहाँ दोनों मिलती हैं।',
  '⚖️ Fair turns: everyone throws once a round, always starting from the same player. Hit 0 and you wait while the rest finish the round, so everyone gets the same number of turns.':
    '⚖️ बराबर बारी: हर राउंड में सब एक बार फेंकते हैं, हमेशा उसी खिलाड़ी से शुरू करके। 0 पर पहुँचे तो बाकी के राउंड पूरा करने तक रुको, ताकि सबको बराबर बारियाँ मिलें।',
  '🎯 Bull-off: when two or more players hit 0 in the same round, each throws one dart at the bull. Closest to the centre places higher; an exact tie throws again.':
    '🎯 बुल-ऑफ़: एक ही राउंड में दो या ज़्यादा खिलाड़ी 0 पर पहुँचें तो हर कोई बुल पर एक डार्ट फेंकता है। बीच के सबसे पास वाला ऊपर; बिल्कुल बराबर हो तो फिर से।',
  '🔥 With 3 darts a turn, 180 (three treble 20s) gets the big cheer.': '🔥 हर बारी 3 डार्ट हों तो 180 (तीन ट्रेबल 20) पर ज़ोरदार तालियाँ।',
  'The board scores like a real one: the number you hit, ×2 in the outer double ring, ×3 in the thin treble ring, 25 for the outer bull, 50 for the bull.':
    'बोर्ड असली जैसा गिनता है: जिस नंबर पर लगे वही, बाहरी डबल रिंग में ×2, पतली ट्रेबल रिंग में ×3, आउटर बुल 25, बुल 50।',
  "💥 Bust: go below 0 and that turn's darts don't count; your turn ends.": '💥 बस्ट: 0 से नीचे गए तो उस बारी के डार्ट नहीं गिने जाते; बारी ख़त्म।',
  'Land exactly on 0 to finish. Play goes on until every place is decided.': 'ठीक 0 पर पहुँचकर ख़त्म करें। सबका स्थान तय होने तक खेल चलता रहता है।',
  '⏰ With the turn timer on, time up throws for you. Leaving mid-game counts as a loss.': '⏰ टर्न टाइमर चालू हो तो समय ख़त्म होने पर डार्ट अपने आप जाता है। बीच में छोड़ना हार है।',
};

export const P: Pattern[] = [
  // fair turns and the bull-off, before the broad "is throwing" line
  [/^🎯 Bull-off: (.+) (?:is|are) throwing…$/, (m) => `🎯 बुल-ऑफ़: ${who(m[1])} फेंक रहे हैं…`],
  [/^🎯 Bull-off for (1st|2nd|3rd|4th) place · exact ties throw again$/, (m) => `🎯 ${PLACE[m[1]]} स्थान के लिए बुल-ऑफ़ · बिल्कुल बराबर पर फिर से`],
  [/^🎯 (.+): hit zero, waiting for the round$/, (m) => `🎯 ${who(m[1])}: शून्य पर पहुँचे, राउंड पूरा होने का इंतज़ार`],
  [/^🎯 Checkout! (.+) hit zero · the rest finish the round$/, (m) => `🎯 चेकआउट! ${who(m[1])} शून्य पर पहुँचे · बाकी राउंड पूरा करेंगे`],
  [/^🎯 Checkout! (.+) hit zero$/, (m) => `🎯 चेकआउट! ${who(m[1])} शून्य पर पहुँचे`],
  [/^Start (\d+) · ([123]) darts? a turn · exactly 0 to finish · below 0 is a bust$/, 'शुरुआत $1 · हर बारी $2 डार्ट · ठीक 0 पर ख़त्म · 0 से नीचे = बस्ट'],
  [/^Round (\d+)$/, 'राउंड $1'],
  [/^(\d+) mm$/, '$1 मि.मी.'],
  [/^Darts (301|501)$/, 'डार्ट्स $1'],
  [/^🎯 Your throw · dart (\d) of (\d)$/, '🎯 आपकी बारी · डार्ट $1 / $2'],
  [/^Your turn! ↕ Tap to set height · dart (\d) of (\d)$/, 'आपकी बारी! ↕ टैप करके ऊँचाई रोको · डार्ट $1 / $2'],
  [/^(.+) (?:is|are) throwing…$/, (m) => `${who(m[1])} फेंक रहे हैं…`],
  [/^Start (\d+) · land exactly on 0 · going below 0 is a bust$/, 'शुरुआत $1 · ठीक 0 पर पहुँचो · 0 से नीचे = बस्ट'],
  [/^🎯 Checkout! (.+) finish(?:es)?$/, (m) => `🎯 चेकआउट! ${who(m[1])} ने ख़त्म किया`],
  [/^Treble (\d+)!$/, 'ट्रेबल $1!'],
  [/^Double (\d+)$/, 'डबल $1'],
  [/^Need (\d+): (.+)$/, '$1 चाहिए: $2'],
  [/^(\d+) left$/, '$1 बाक़ी'],
  [/^✅ (1st|2nd|3rd|4th)$/, (m) => `✅ ${PLACE[m[1]]}`],
  [/^Started at (\d+); land exactly on 0 to finish\.$/, '$1 से शुरुआत; ठीक 0 पर ख़त्म करना है।'],
];
