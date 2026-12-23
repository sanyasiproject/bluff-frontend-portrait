import type { Dict, Pattern } from './types';

// small fixes: log in / out while in a room, stake funnelling alerts
export const D: Dict = {
  'Your favourite': 'आपका पसंदीदा',
  Popular: 'लोकप्रिय',
  'Try this': 'यह आज़माएँ',
  'New game': 'नया गेम',
  'Leave the room first to log out': 'लॉग आउट के लिए पहले रूम छोड़ें',
  'Stake funnelling': 'दाँव से सिक्के जमा करना',
  'via staked games': 'दाँव वाले गेम से',
  // a game that costs coins: these lines say nothing about coins (its price stays paid)
  "The game server restarted and that game couldn't be recovered.": 'गेम सर्वर फिर से शुरू हुआ और वह गेम वापस नहीं आ सका।',
  'Their cards leave the game.': 'इनके पत्ते गेम से हट जाएँगे।',
  'Their cards leave the game. With only one player left the game stops.': 'इनके पत्ते गेम से हट जाएँगे। एक ही खिलाड़ी बचा तो गेम रुक जाएगा।',
  'Their gotis leave the board': 'उनकी गोटियाँ बोर्ड से हट जाएँगी',
  'Their chit plays by itself': 'उनकी पर्ची अपने आप खेलेगी',
  'With only one player left the game stops.': 'एक ही खिलाड़ी बचे तो गेम रुक जाएगा।',
};

export const P: Pattern[] = [
  [/^Won 🪙 ([\d,]+) from (\d+) new accounts$/, '$2 नए अकाउंट से 🪙 $1 जीते'],
  [
    /^Stake funnelling: (\d+)\+ accounts up to (\d+) days old, (\d+%)\+ of their staked losses to one account$/,
    'दाँव से सिक्के जमा करना: $2 दिन तक पुराने $1+ अकाउंट, उनकी दाँव की हार का $3+ एक ही अकाउंट को',
  ],
  // the in-game 📘 How to play title, with the game's Hindi name (before the games list's English-name pattern)
  [/^How to play (.+)$/, (m, tr) => `${tr(m[1])} कैसे खेलें`],
  // the remove question, in each game's own words
  [
    /^(.+) and they won't pay or win coins$/,
    (m, tr) => {
      const what = tr(m[1]);
      return what === m[1] ? m[0] : `${what} और वे न सिक्के देंगे न जीतेंगे`;
    },
  ],
  // the lobby's stake box while the game itself costs coins
  [/^(.+) play only without a stake$/, (m, tr) => `${tr(m[1])} सिर्फ़ बिना दांव के खेलते हैं`],
];
