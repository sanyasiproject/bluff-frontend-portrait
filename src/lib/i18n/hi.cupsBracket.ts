import type { Dict, Pattern } from './types';

// cups: the bracket, the points table and the race (cups/hub/Bracket, Standings, Race)

/** 1st, 2nd, 3rd … as Hindi words ("7th" → "7वाँ") */
const ORD = ['', 'पहला', 'दूसरा', 'तीसरा', 'चौथा', 'पाँचवाँ', 'छठा'];
const ordHi = (n: string) => ORD[Number(n)] ?? `${n}वाँ`;

export const D: Dict = {
  // boxes and spots
  'Free pass': 'फ़्री पास',
  "didn't come": 'नहीं आए',
  'Nobody came': 'कोई नहीं आया',
  'Points table': 'अंक तालिका',
  'Semi-final': 'सेमीफ़ाइनल',
  'Final table': 'फ़ाइनल टेबल',
  'Cup ended': 'कप ख़त्म हुआ',
  // the bar, full screen, empty states
  'Full screen': 'पूरी स्क्रीन',
  Bracket: 'ब्रैकेट',
  'Tap two players to swap them': 'जगह बदलने के लिए दो खिलाड़ियों पर टैप करें',
  'Tap two teams to swap them': 'जगह बदलने के लिए दो टीमों पर टैप करें',
  'Tap a player to see their path': 'रास्ता देखने के लिए किसी खिलाड़ी पर टैप करें',
  'Who plays whom shows once 2 have joined': '2 लोग जुड़ते ही दिखेगा कौन किससे खेलेगा',
  'Make 2 teams to see who plays whom': 'कौन किससे खेलेगा, यह देखने के लिए 2 टीमें बनाएँ',
  'No knockout in this cup': 'इस कप में नॉकआउट नहीं है',
  // the table: one-letter heads carry a zero-width mark (Standings.tsx)
  'P​': 'मैच',
  'W​': 'जीत',
  'D​': 'ड्रॉ',
  'L​': 'हार',
  Pts: 'अंक',
  Avg: 'औसत',
  Form: 'फ़ॉर्म',
  '1st places': 'पहले नंबर',
  '2nd places': 'दूसरे नंबर',
  'Points per game': 'हर गेम के औसत अंक',
  'Last 5 games': 'पिछले 5 गेम',
  'Playing now': 'अभी खेल रहे हैं',
  'Ready to play': 'खेलने को तैयार',
  'Placed by a coin toss': 'सिक्का उछालकर जगह तय हुई',
  'The table fills in once the cup starts': 'कप शुरू होते ही तालिका भरेगी',
  'Ranked by points per game: some played fewer games': 'हर गेम के औसत अंकों से रैंक: कुछ ने कम गेम खेले',
  'Level on everything: a coin toss placed them': 'सब कुछ बराबर था: सिक्के से जगह तय हुई',
  // the race
  'Points race': 'अंकों की रेस',
  '1 pt': '1 अंक',
  'The race starts with the cup': 'रेस कप के साथ शुरू होगी',
  'Top of the table wins': 'तालिका में सबसे ऊपर वाला जीतेगा',
};

export const P: Pattern[] = [
  [/^Match (\d+)$/, 'मैच $1'],
  [/^Table (\d+)$/, 'टेबल $1'],
  [/^\+(\d+) more$/, '+$1 और'],
  [/^Table · (\d+)(?:st|nd|rd|th)$/, (m) => `तालिका में ${ordHi(m[1])}`],
  [/^Winner of (.+)$/, (m, tr) => `${tr(m[1])} का विजेता`],
  [/^Loser of (.+)$/, (m, tr) => `${tr(m[1])} में हारने वाला`],
  [/^(\d+)(?:st|nd|rd|th) of (.+)$/, (m, tr) => `${tr(m[2])} में ${ordHi(m[1])}`],
  [/^Top (\d+) → (.+)$/, (m, tr) => `टॉप ${m[1]} → ${tr(m[2])}`],
  [/^1st → (.+)$/, (m, tr) => `पहला → ${tr(m[1])}`],
  [/^Win (\d+)$/, 'जीत $1'],
  [/^Draw (\d+)$/, 'ड्रॉ $1'],
  [/^Loss (\d+)$/, 'हार $1'],
  [/^(\d)(?:st|nd|rd|th) (\d+)$/, (m) => `${ordHi(m[1])} ${m[2]}`],
  [/^(\d+(?:\.\d)?) pts$/, '$1 अंक'],
  [/^Group ([A-D]) race$/, 'ग्रुप $1 की रेस'],
];
