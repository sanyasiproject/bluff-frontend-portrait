import type { Dict, Pattern } from './types';

// cups: the trophy case on profiles and the 📌 pins on my shelf
export const D: Dict = {
  'Trophy case': 'ट्रॉफ़ी केस',
  '📌 Show on profile': '📌 प्रोफ़ाइल पर दिखाएँ',
  '✓ On profile': '✓ प्रोफ़ाइल पर',
  'Pin up to 3 · until then your best trophy shows': '3 तक पिन करें · तब तक आपकी सबसे अच्छी ट्रॉफ़ी दिखेगी',
  'Up to 3: unpin one first': '3 तक ही: पहले एक हटाएँ',
  // the server's refusals
  'Pick cups from your shelf': 'अपनी शेल्फ़ से कप चुनें',
  'Pin a cup you have won': 'वही कप पिन करें जो आपने जीता है',
};

const TIER_HI: Record<string, string> = { Bronze: 'ब्रॉन्ज़', Silver: 'सिल्वर', Gold: 'गोल्ड', Legend: 'लेजेंड' };

export const P: Pattern[] = [
  [/^Shown on your profile: (\d+) of (\d+)$/, 'आपकी प्रोफ़ाइल पर: $2 में से $1'],
  [/^(Bronze|Silver|Gold|Legend) · (.+) · won ×(\d+)$/, (m, tr) => `${TIER_HI[m[1]]} · ${tr(m[2])} · ${m[3]} बार जीता`],
];
