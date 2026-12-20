import type { Dict, Pattern } from './types';

// up to 8 seats: ranked tables' limit, seat colours 5 to 8, places after 5th, player counts, one-phone limits
export const D: Dict = {
  Pink: 'गुलाबी',
  '6th': 'छठा',
  '7th': 'सातवाँ',
  '8th': 'आठवाँ',
};

// broad lines: listed last
export const P: Pattern[] = [
  [/^Ranked tables are for (\d+) to (\d+) players$/, 'रैंक्ड टेबल $1 से $2 खिलाड़ियों के लिए हैं'],
  [/^Ranked tables are for up to (\d+) players$/, 'रैंक्ड टेबल ज़्यादा से ज़्यादा $1 खिलाड़ियों के लिए हैं'],
  [/^all (\d+) seats taken$/, 'सारी $1 सीटें भरी हैं'],
  [/^Bots must be 0 to (\d+)$/, 'बॉट 0 से $1 तक हो सकते हैं'],
  [/^(\d+)–(\d+) players$/, '$1–$2 खिलाड़ी'],
  [/^(.+) needs (\d+) to (\d+) players$/, (m, tr) => `${tr(m[1])} के लिए ${m[2]} से ${m[3]} खिलाड़ी चाहिए`],
];
