import type { Dict, Pattern } from './types';

// small fixes: log in / out while in a room, stake funnelling alerts
export const D: Dict = {
  'Your favourite': 'आपका पसंदीदा',
  Popular: 'लोकप्रिय',
  'Try this': 'यह आज़माएँ',
  'New game': 'नया गेम',
  'Leave the room first': 'पहले रूम छोड़ें',
  'Leave the room first to log out': 'लॉग आउट के लिए पहले रूम छोड़ें',
  'Stake funnelling': 'दाँव से सिक्के जमा करना',
  'via staked games': 'दाँव वाले गेम से',
};

export const P: Pattern[] = [
  [/^Won 🪙 ([\d,]+) from (\d+) new accounts$/, '$2 नए अकाउंट से 🪙 $1 जीते'],
  [
    /^Stake funnelling: (\d+)\+ accounts up to (\d+) days old, (\d+%)\+ of their staked losses to one account$/,
    'दाँव से सिक्के जमा करना: $2 दिन तक पुराने $1+ अकाउंट, उनकी दाँव की हार का $3+ एक ही अकाउंट को',
  ],
  // the in-game 📘 How to play title, with the game's Hindi name (before the games list's English-name pattern)
  [/^How to play (.+)$/, (m, tr) => `${tr(m[1])} कैसे खेलें`],
];
