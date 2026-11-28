import type { Dict, Pattern } from './types';

// 📴 Offline pass-and-play: Home entries, setup, the pass-the-phone banner, game over

export const D: Dict = {
  '📴 Play offline': '📴 ऑफ़लाइन खेलो',
  'Play offline (one phone)': 'ऑफ़लाइन खेलो (एक फ़ोन)',
  'No internet': 'बिना इंटरनेट',
  Resume: 'फिर शुरू',
  'No internet? Play offline': 'इंटरनेट नहीं? ऑफ़लाइन खेलो',
  'Resume your offline game': 'अपना ऑफ़लाइन खेल फिर शुरू करो',
  'One phone · Ludo, Chess, Carrom and more · pass and play': 'एक फ़ोन · लूडो, शतरंज, कैरम और भी · फ़ोन आगे बढ़ाओ',
  'One phone · no internet needed · no coins, XP or ratings': 'एक फ़ोन · इंटरनेट नहीं चाहिए · कोई सिक्के, XP या रेटिंग नहीं',
  Game: 'खेल',
  Players: 'खिलाड़ी',
  Settings: 'सेटिंग्स',
  'No extra settings for this game.': 'इस खेल की कोई और सेटिंग नहीं।',
  '🙂 Person': '🙂 इंसान',
  '🤖 Computer': '🤖 कंप्यूटर',
  '＋ Add a seat': '＋ सीट जोड़ो',
  'Seat 1 plays': 'सीट 1 खेलती है',
  '👥 Teams': '👥 टीमें',
  '2 vs 2: partners sit opposite (seats 1 & 3, 2 & 4)': '2 बनाम 2: साथी आमने-सामने (सीट 1 और 3, 2 और 4)',
  '🔄 Turn the board': '🔄 बोर्ड घुमाओ',
  'Each person sees the board from their side': 'हर कोई बोर्ड अपनी तरफ़ से देखे',
  'Add at least one person': 'कम से कम एक इंसान जोड़ो',
  'Give each person a different name': 'हर इंसान का अलग नाम रखो',
  'Tap to start': 'शुरू करने के लिए टैप करो',
  Hard: 'मुश्किल',
  Expert: 'एक्सपर्ट',
  '📴 Offline game · no coins, XP or ratings': '📴 ऑफ़लाइन खेल · कोई सिक्के, XP या रेटिंग नहीं',
  '📴 Offline game on this phone': '📴 इस फ़ोन पर ऑफ़लाइन खेल',
  '👥 Change players': '👥 खिलाड़ी बदलो',
  'This game could not start': 'यह खेल शुरू नहीं हो सका',
  'The chess engine stopped': 'शतरंज इंजन रुक गया',
  'The chess engine could not start': 'शतरंज इंजन शुरू नहीं हो सका',
};

export const P: Pattern[] = [
  [/^(.+)'s turn: pass the phone$/, '$1 की बारी: फ़ोन आगे दो'],
  [/^(\S+) Start (Ludo|Saanp Seedhi|Chess|Five in a Row|Ultimate Tic-Tac-Toe|Dots and Boxes|Colour Wars|Carrom|Darts)$/, (m, tr) => `${m[1]} ${tr(m[2])} शुरू करो`],
  [/^▶️ Resume (\S+) (.+)$/, (m, tr) => `▶️ ${m[1]} ${tr(m[2])} फिर शुरू करो`],
  [/^Seat (\d) (name|colour|level)$/, (m) => `सीट ${m[1]} ${m[2] === 'name' ? 'नाम' : m[2] === 'colour' ? 'रंग' : 'लेवल'}`],
  [/^Remove seat (\d)$/, 'सीट $1 हटाओ'],
  [/^Player (\d)$/, 'खिलाड़ी $1'],
  [/^Computer (\d)$/, 'कंप्यूटर $1'],
  [/^Lv (\d)$/, 'लेवल $1'],
];
