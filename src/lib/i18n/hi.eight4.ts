import type { Dict, Pattern } from './types';

// up to 8 seats, builder 4's games: new lines from their 6–8 player tables
// (Sikka Line, Five in a Row, Dots and Boxes, Tapu); the same file in both apps

/** a captured name: You and Someone in Hindi, others as they are */
const who = (name: string) => (name === 'You' ? 'आप' : name === 'Someone' ? 'कोई' : name);

export const D: Dict = {
  // lobby option hint (Dots and Boxes board)
  '6 × 6 with 6 or more players': '6 या ज़्यादा खिलाड़ियों में 6 × 6',
  // Five in a Row with 6 or more players: four wins
  'Three in a row!': 'तीन एक लाइन में!',
  'Four in a row wins: across, down or diagonal': 'चार एक लाइन में जीत: आड़ी, खड़ी या तिरछी',
  'With 6 or more players four wins, not five': '6 या ज़्यादा खिलाड़ियों में पाँच नहीं, चार से जीत',
  '⚫ Four in a row': '⚫ चार एक लाइन में',
  '🏆 Four in a row:': '🏆 चार एक लाइन में:',
  // rules
  '2 to 8 players, one stone colour each. 2 players play on a 15 × 15 board; 3 or more on 19 × 19.':
    '2 से 8 खिलाड़ी, हर एक का एक पत्थर का रंग। 2 खिलाड़ी 15 × 15 बोर्ड पर खेलते हैं; 3 या ज़्यादा 19 × 19 पर।',
  'With 3 or more players the first five wins; the others are placed by their longest line, then by seat.':
    '3 या ज़्यादा खिलाड़ियों में पहले पाँच वाला जीतता है; बाक़ी का स्थान सबसे लंबी लाइन से, फिर सीट के क्रम से।',
  'With 6 or more players the board gets crowded, so four in a row wins instead of five.':
    '6 या ज़्यादा खिलाड़ियों में बोर्ड भर जाता है, इसलिए पाँच की जगह चार एक लाइन में जीतते हैं।',
  '👥 With 6 or more players the board gets crowded, so four in a row wins instead of five.':
    '👥 6 या ज़्यादा खिलाड़ियों में बोर्ड भर जाता है, इसलिए पाँच की जगह चार एक लाइन में जीतते हैं।',
  '2–8 players. Two play on a 15 × 15 board; three or more play on 19 × 19. Everyone has their own stone colour.':
    '2–8 खिलाड़ी। दो हों तो 15 × 15 बोर्ड, तीन या ज़्यादा हों तो 19 × 19। हर किसी की गोटी का अपना रंग।',
  'With 3 or more players the first five wins; everyone else is placed by their longest line. A full board is a draw.':
    '3 या ज़्यादा खिलाड़ियों में पहले पाँच वाला जीतता है; बाक़ी अपनी सबसे लंबी लाइन से रैंक होते हैं। बोर्ड भरा तो ड्रॉ।',
  '2 to 8 players. The board is a grid of dots: 4 × 4, 5 × 5, 6 × 6, 8 × 8 or 10 × 10 boxes (host picks).':
    '2 से 8 खिलाड़ी। बोर्ड बिंदुओं का जाल है: 4 × 4, 5 × 5, 6 × 6, 8 × 8 या 10 × 10 डिब्बे (होस्ट चुनें)।',
  "2–8 players on a grid of dots (4×4, 5×5, 6×6, 8×8 or 10×10 boxes, host's choice). Turns go round the table.":
    '2–8 खिलाड़ी, बिंदुओं का जाल (4×4, 5×5, 6×6, 8×8 या 10×10 बॉक्स, होस्ट की पसंद)। बारी गोल घूमती है।',
  'With 6 or more players the board is at least 6 × 6.': '6 या ज़्यादा खिलाड़ियों में बोर्ड कम से कम 6 × 6 होता है।',
  '👥 With 6 or more players the board is at least 6 × 6.': '👥 6 या ज़्यादा खिलाड़ियों में बोर्ड कम से कम 6 × 6 होता है।',
  'A full board is a draw with 2 players; with 3 or more the longest line wins.':
    '2 खिलाड़ियों में भरा बोर्ड ड्रॉ है; 3 या ज़्यादा में सबसे लंबी लाइन जीतती है।',
  'With 6 or more players the island is 2 tiles bigger each way.': '6 या ज़्यादा खिलाड़ियों में टापू हर तरफ़ 2 टाइल बड़ा होता है।',
  '👥 With 6 or more players the island is 2 tiles bigger each way.': '👥 6 या ज़्यादा खिलाड़ियों में टापू हर तरफ़ 2 टाइल बड़ा होता है।',
};

export const P: Pattern[] = [
  [/^(.+): four in a row!$/, (m) => `${who(m[1])}: चार एक लाइन में!`],
  [/^(.+) has three!$/, (m) => `${who(m[1])} के तीन हो गए!`],
  [/^🏆 (.+) made four!$/, (m) => `🏆 ${who(m[1])} ने चार बनाए!`],
  [/^(\d+) in a line wins · row, column or diagonal$/, 'एक लाइन में $1 जीतते हैं · पंक्ति, कॉलम या तिरछा'],
  [/^(\d+) in a line wins · row, column or diagonal · pinch or double-tap to zoom$/, 'एक लाइन में $1 जीतते हैं · पंक्ति, कॉलम या तिरछा · ज़ूम के लिए पिंच या डबल-टैप'],
  [/^2 to 8 players\. The board is a grid of dots: (\d+) × (\d+) boxes\.$/, '2 से 8 खिलाड़ी। बोर्ड बिंदुओं का जाल है: $1 × $2 डिब्बे।'],
  // the server's line when a big table wins with four (Wide had no Hindi for it)
  [/^(.+) makes (\d+) in a row and wins 🎉$/, (m) => `${who(m[1])} ने एक लाइन में ${m[2]} बनाए और जीते 🎉`],
];
