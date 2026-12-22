import type { Dict, Pattern } from './types';

// cups: the coins the top three win (the pot, the calculator, the Home banner, the podium and what I won)
export const D: Dict = {
  // the pot in a lobby
  'Prize pot': 'इनाम',
  Prizes: 'इनाम',
  '1st prize right now': 'अभी पहला इनाम',
  '1st prize can reach': 'पहला इनाम यहाँ तक जा सकता है',
  'Free entry': 'एंट्री मुफ़्त',
  'All prizes': 'सारे इनाम',
  '1 more player': '1 और खिलाड़ी',
  '1 more player opens the prize': '1 और खिलाड़ी आते ही इनाम खुलेगा',
  'and a 3rd prize opens': 'और तीसरा इनाम भी खुलेगा',
  Raise: 'बढ़ाएँ',
  'The biggest prize a cup can have!': 'किसी कप का सबसे बड़ा इनाम!',
  // while it is on
  'No coins: too few people played': 'सिक्के नहीं: बहुत कम लोग खेले',
  "1 player didn't play, so the prize is lower": '1 खिलाड़ी नहीं खेला, इसलिए इनाम कम हुआ',
  'Winner takes': 'जीतने वाले को',
  // the end
  each: 'हर एक को',
  'You won': 'आपने जीते',
  'Added to your coins': 'आपके सिक्कों में जुड़ गए',
  'Your coins are on the way': 'आपके सिक्के आ रहे हैं',
  'Come back tomorrow to win more coins': 'और सिक्के जीतने कल फिर आएँ',
  "You've reached today's cup prizes. Come back tomorrow": 'आज के कप इनाम पूरे हो गए। कल फिर आएँ',
  // the calculator
  'Prize calculator': 'इनाम कैलकुलेटर',
  '🧮 Prize calculator': '🧮 इनाम कैलकुलेटर',
  '🧮 Calculator': '🧮 कैलकुलेटर',
  '1st place wins': 'पहले नंबर को',
  '1st prize by number of players': 'खिलाड़ियों के हिसाब से पहला इनाम',
  '1st prize by number of teams': 'टीमों के हिसाब से पहला इनाम',
  'The biggest cup, the biggest prize!': 'सबसे बड़ा कप, सबसे बड़ा इनाम!',
  'Free entry: coins are only added, never taken': 'एंट्री मुफ़्त: सिक्के सिर्फ़ मिलते हैं, कटते नहीं',
  'Players count once they finish a game. No-shows lower the prize': 'एक गेम पूरा करने पर ही खिलाड़ी गिना जाता है। जो नहीं आते, उनसे इनाम कम होता है',
  'Players who share a place split its prize. Partners split theirs': 'एक ही नंबर पर आए खिलाड़ी इनाम बाँटते हैं। पार्टनर भी अपना इनाम बाँटते हैं',
  'A cup that ends early gives no coins': 'बीच में ख़त्म हुए कप में सिक्के नहीं मिलते',
  // Home, Cups home, How it works
  'Free cup, win up to': 'मुफ़्त कप, यहाँ तक जीतें',
  'More players, bigger prize': 'ज़्यादा खिलाड़ी, बड़ा इनाम',
  'Win up to': 'यहाँ तक जीतें',
  'Free entry. More players, bigger prize': 'एंट्री मुफ़्त। ज़्यादा खिलाड़ी, बड़ा इनाम',
  'Cup prizes': 'कप के इनाम',
};

const who = (word: string) => (word.startsWith('team') ? 'टीमों' : 'खिलाड़ियों');
const PLACE: Record<string, string> = { '1st': 'पहला', '2nd': 'दूसरा', '3rd': 'तीसरा', Prize: 'इनाम' };

export const P: Pattern[] = [
  [/^(\d+) more players$/, '$1 और खिलाड़ी'],
  [/^(\d+) more players open the prize$/, '$1 और खिलाड़ी आते ही इनाम खुलेगा'],
  [/^Full! Make room for (\d+) (teams|players)$/, (m) => `कप भर गया! ${m[1]} ${who(m[2])} की जगह बनाएँ`],
  [/^Full! The host can make room for (\d+) (teams|players)$/, (m) => `कप भर गया! होस्ट ${m[1]} ${who(m[2])} की जगह बना सकते हैं`],
  [/^(\d+) players didn't play, so the prize is lower$/, '$1 खिलाड़ी नहीं खेले, इसलिए इनाम कम हुआ'],
  [/^([\d,]+) each$/, 'हर एक को $1'],
  [/^One more (team|player) adds ([\d,]+) to 1st$/, (m) => `1 और ${m[1] === 'team' ? 'टीम' : 'खिलाड़ी'} से पहला इनाम ${m[2]} बढ़ेगा`],
  [/^You can win (\d+) cup prizes a day$/, 'एक दिन में $1 कप इनाम जीत सकते हैं'],
  [/^At least (\d+) people must play$/, 'कम से कम $1 लोगों का खेलना ज़रूरी है'],
  [/^You've already won (\d+) cup prizes today$/, 'आज आप $1 कप इनाम जीत चुके हैं'],
  [/^(\d+)\/(\d+) prizes won today$/, 'आज $2 में से $1 इनाम जीते'],
  [/^Prizes with (\d+) (teams|players)$/, (m) => `${m[1]} ${who(m[2])} पर इनाम`],
  [/^Make room for (\d+) (teams|players)$/, (m) => `${m[1]} ${who(m[2])} की जगह बनाएँ`],
  [/^1st wins up to ([\d,]+)$/, 'पहले को $1 तक'],
  [/^Free entry\. 1st wins up to ([\d,]+) coins$/, 'एंट्री मुफ़्त। पहले को $1 तक सिक्के'],
  [/^More players, bigger prize: up to ([\d,]+) coins$/, 'ज़्यादा खिलाड़ी, बड़ा इनाम: $1 तक सिक्के'],
  [/^(🔒 )?Win up to ([\d,]+) coins$/, (m) => `${m[1] ?? ''}${m[2]} तक सिक्के जीतें`],
  [/^🪙 \+([\d,]+) coins · (1st|2nd|3rd|Prize) in (.+)$/, (m) => `🪙 +${m[1]} सिक्के · ${m[3]} में ${PLACE[m[2]]}${m[2] === 'Prize' ? '' : ' नंबर'}`],
];
