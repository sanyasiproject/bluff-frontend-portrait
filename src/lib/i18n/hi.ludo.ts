import type { Dict, Pattern } from './types';
import { who } from './translate';

// Ludo table, podium and looks
const MODES: Record<string, string> = { Classic: 'क्लासिक', Quick: 'क्विक', Timed: 'टाइम्ड', Master: 'मास्टर' };

export const D: Dict = {
  Ludo: 'लूडो',
  'Setting up the board…': 'बोर्ड लग रहा है…',
  'Tap the dice to roll': 'पासा फेंकने के लिए टैप करें',
  'Tap to roll': 'टैप करके फेंकें',
  'Tap a glowing goti': 'चमकती गोटी पर टैप करें',
  'Moving…': 'चल रही है…',
  'No move': 'कोई चाल नहीं',
  '👀 Watching': '👀 देख रहे हैं',
  '🎲 Six! Bonus roll': '🎲 छक्का! एक और बारी',
  '🏠 Home! Bonus roll': '🏠 घर पहुँची! एक और बारी',
  '🏠 Home!': '🏠 घर पहुँची!',
  'three 6s lose the turn': 'तीन छक्के पर बारी गई',
  '🏁 Game over': '🏁 गेम ख़त्म',
  '💥 Kill recap': '💥 किसने किसे काटा',
  'No goti was knocked off. A peaceful game!': 'कोई गोटी नहीं कटी। शांत गेम!',
  'knocked off': 'ने काटा',
  'See results': 'नतीजे देखें',
  '🎲 Ludo looks': '🎲 लूडो लुक',
  Board: 'बोर्ड',
  Gotis: 'गोटियाँ',
  Dice: 'पासा',
  Using: 'लगा है',
  Use: 'लगाएँ',
  Done: 'हो गया',
  'Your gotis leave the board and it counts as a loss': 'आपकी गोटियाँ बोर्ड से हट जाएँगी और यह हार गिनी जाएगी',
  "Their gotis leave the board and they won't pay or win coins. With only one player left the game stops.":
    'उनकी गोटियाँ बोर्ड से हट जाएँगी और वे न सिक्के देंगे न जीतेंगे। एक ही खिलाड़ी बचे तो गेम रुक जाएगा।',
  // joda house rule: the lobby option and the rules sheet
  Joda: 'जोड़ा',
  'Two gotis on one square can still be cut': 'एक खाने पर दो गोटियाँ भी कट सकती हैं',
  "Two of one colour on a square can't be cut": 'एक खाने पर एक ही रंग की दो गोटियाँ नहीं कटतीं',
  "Joda (host option): two or more gotis of one colour on one square make a joda. A single goti that lands on it can't cut it and just shares the square: that is not a kill, so no extra roll.":
    'जोड़ा (होस्ट का विकल्प): एक ही रंग की दो या ज़्यादा गोटियाँ एक खाने पर हों तो जोड़ा बनता है। उस पर उतरने वाली अकेली गोटी उसे काट नहीं सकती, बस उसी खाने पर साथ रहती है: यह गोटी काटना नहीं गिना जाता, इसलिए एक और बारी नहीं मिलती।',
  "Gotis can still move past a joda. It ends as soon as one of its gotis moves away. Your goti and your partner's goti together are not a joda.":
    'गोटियाँ जोड़े को पार कर सकती हैं। उसकी एक भी गोटी हटते ही जोड़ा टूट जाता है। आपकी और आपके साथी की गोटी मिलकर जोड़ा नहीं बनातीं।',
  // two dice at the table
  'Pick a goti': 'गोटी चुनें',
  'No goti can move': 'कोई गोटी नहीं चल सकती',
  "The other die can't move any goti": 'दूसरे पासे से कोई गोटी नहीं चल सकती',
  'Your turn: roll both dice': 'आपकी बारी: दोनों पासे फेंकें',
  'Three doubles! You lose the turn': 'लगातार तीन डबल! आपकी बारी गई',
};

export const P: Pattern[] = [
  [/^Ludo · (Classic|Quick|Timed|Master)$/, (m) => `लूडो · ${MODES[m[1]]}`],
  [/^(.+) is rolling…$/, '$1 पासा फेंक रहे हैं…'],
  [/^(.+) is moving…$/, '$1 गोटी चल रहे हैं…'],
  [/^💥 Kill! (.+) knocked off (.+)$/, (m) => `💥 कट गई! ${who(m[1])} ने ${who(m[2])} की गोटी काटी`],
  [/^Three 6s! (.+) loses? the turn$/, (m) => `तीन छक्के! ${who(m[1])} की बारी गई`],
  [/^🤝 (.+) moves? for (.+)$/, (m) => `🤝 ${who(m[1])} ${m[2]} की गोटियाँ चला रहे हैं`],
  [/^Double! (.+) rolls again$/, (m) => `डबल! ${who(m[1])} फिर से पासे फेंकेंगे`],
  [/^Three doubles! (.+) loses? the turn$/, (m) => `लगातार तीन डबल! ${who(m[1])} की बारी गई`],
  [/^🎲 Doubles in a row: (\d+) · three lose the turn$/, '🎲 लगातार डबल: $1 · तीन पर बारी गई'],
  [/^(\d+) pts$/, '$1 अंक'],
  [/^🔒 Level (\d+)$/, '🔒 लेवल $1'],
  // the non-host lobby chip for the joda option
  [/^Joda: (.+)$/, (m, tr) => `जोड़ा: ${tr(m[1])}`],
  // the leave confirm on a staked table
  [/^(.+ and it counts as a loss); you still pay your 🪙 (.+) stake\.$/, (m, tr) => `${tr(m[1])}, फिर भी आपको 🪙 ${m[2]} का दांव देना होगा।`],
];
