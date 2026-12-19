import type { Dict, Pattern } from './types';

// 👥 Pair up (shared seats): the lobby setting, the sides, the game's tag and the server's errors
export const D: Dict = {
  'Pair up': 'जोड़ी बनाओ',
  '2 per side': 'हर तरफ़ 2',
  'Pair up · 2 per side': 'जोड़ी बनाओ · हर तरफ़ 2',
  'Two people share a side; either one can play its move': 'दो लोग एक तरफ़ से खेलते हैं; दोनों में से कोई भी उस तरफ़ की चाल चल सकता है',
  'Not in cup matches': 'कप मैच में नहीं',
  'Not for real-time games': 'रियल-टाइम गेम में नहीं',
  'Not on ranked tables': 'रैंक्ड टेबल पर नहीं',
  'Off while 2 vs 2 teams is on': '2 बनाम 2 टीमें चालू हों तो बंद',
  'Move here': 'यहाँ आएँ',
  'Room for 1 more': '1 और की जगह',
  'Tap ＋ Move here to switch sides': 'तरफ़ बदलने के लिए ＋ यहाँ आएँ दबाएँ',
  'Shuffle pairs': 'जोड़ियाँ मिलाएँ',
  'Shared side': 'साझा तरफ़',
  'either of you can move': 'आप दोनों में से कोई भी चाल चल सकता है',
  'Too many players for 2 per side': 'हर तरफ़ 2 के हिसाब से खिलाड़ी ज़्यादा हैं',
  'Update the app to play shared seats': 'साझा सीट पर खेलने के लिए ऐप अपडेट करें',
  // the server's lines about sides (same Hindi as Wide)
  'Invalid side': 'ग़लत पक्ष',
  'Pairs need at least 3 players': 'जोड़ियों के लिए कम से कम 3 खिलाड़ी चाहिए',
  'Sides can only change in the lobby': 'पक्ष सिर्फ़ लॉबी में बदल सकते हैं',
  'That side is full': 'वह पक्ष भरा है',
  'Turn on Pair up first': 'पहले "जोड़ी बनाओ" चालू करें',
  'Your side would be left empty': 'आपका पक्ष खाली रह जाएगा',
  "You're already on the same side": 'आप पहले से एक ही पक्ष में हैं',
  'You’re already on the same side': 'आप पहले से एक ही पक्ष में हैं',
  // asking someone on another side to swap sides
  'Tap 🔄 Swap to ask someone to trade sides': 'किसी से तरफ़ बदलने के लिए 🔄 अदला-बदली दबाएँ',
};

export const P: Pattern[] = [
  [/^Side (\d+)$/, 'तरफ़ $1'],
  // "👥 You & Asha": the people who share my seat (never past a " · ")
  [/^You & ([^·]+)$/, 'आप और $1'],
  [/^(.+) must update the app \(reload it\) to play shared seats$/, '$1 को साझा सीट पर खेलने के लिए ऐप अपडेट (रीलोड) करना होगा'],
  [/^(.+) shuffled the pairs$/, '$1 ने जोड़ियाँ मिलाईं'],
  [/^⏰ (.+) played for (.+)$/, '⏰ $1 ने $2 की ओर से चाल चली'],
  // "Asha left the game. Ravi plays on": each part on its own
  [/^([^.]+) plays on$/, '$1 खेल जारी रखेंगे'],
  [/^(.+) is for (\d+) to (\d+) players$/, '$1 $2 से $3 खिलाड़ियों के लिए है'],
  [/^Move (\d+) to watching first$/, 'पहले $1 को देखने वालों में भेजें'],
  // swapping sides: the button, my ask, the ask to me
  [/^Swap sides with (.+)$/, '$1 के साथ तरफ़ बदलें'],
  [/^Asked (.+) to swap sides$/, '$1 से तरफ़ बदलने को कहा'],
  [/^(.+) wants to swap sides with you$/, '$1 आपसे तरफ़ बदलना चाहते हैं'],
  [/^You['’]d join Side (\d+) with ([^.]+)$/, 'आप $2 के साथ तरफ़ $1 में जाएँगे'],
  [/^You['’]d move to Side (\d+)$/, 'आप तरफ़ $1 में जाएँगे'],
  // the server's lines about swapping (same Hindi as Wide)
  [/^(.+) and (.+) swapped sides$/, '$1 और $2 ने पक्ष बदले'],
  [/^(.+) asked (.+) to swap sides$/, '$1 ने $2 से पक्ष बदलने को कहा'],
  [/^(.+) said no to swapping$/, '$1 ने पक्ष बदलने से मना किया'],
];
