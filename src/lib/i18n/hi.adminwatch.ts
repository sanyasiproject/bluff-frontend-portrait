import type { Dict, Pattern } from './types';

// 🕵️ the hidden admin's bar (ADMIN_WATCH_TEXT), Stop with the host away (STOP_TEXT) and the ranked turn timer line

export const D: Dict = {
  '🕵️ You are hidden. Nobody in this room can see you': '🕵️ आप छिपे हुए हैं। इस रूम में कोई आपको नहीं देख सकता',
  '👀 Everyone can see you are watching': '👀 सब देख सकते हैं कि आप देख रहे हैं',
  'Show me to everyone': 'मुझे सबको दिखाएँ',
  'Hide me again': 'मुझे फिर छिपाएँ',
  'You are hidden here. Turn on "Show me to everyone" first': 'आप यहाँ छिपे हुए हैं। पहले "मुझे सबको दिखाएँ" चालू करें',
  // the server's answers to Stop
  'Only someone playing can end the game': 'सिर्फ़ खेल रहा कोई खिलाड़ी गेम ख़त्म कर सकता है',
  // the end of a stop line, when it comes after the reason
  'No coins moved': 'सिक्के नहीं कटे',
  // the lobby, under the turn timer
  'This game counts for rank, so every turn has a timer': 'यह गेम रैंक में गिना जाता है, इसलिए हर बारी पर टाइमर रहता है',
};

export const P: Pattern[] = [
  [/^The host is away\. You can end the game in (\d+)s$/, 'होस्ट अभी नहीं है। आप $1 सेकंड में गेम ख़त्म कर सकते हैं'],
  // the room line; anything the server adds after it is translated by itself
  [/^(.+) stopped the game: the host was away(?:\. (.+))?$/, (m, tr) => `${m[1]} ने गेम रोका: होस्ट नहीं था${m[2] ? `। ${tr(m[2])}` : ''}`],
];
