import type { Dict, Pattern } from './types';

// Home's game filter and sorting. The same file in both apps.
export const D: Dict = {
  Filter: 'फ़िल्टर',
  'Filter and sort games': 'गेम छाँटें और क्रम बदलें',
  'How many players?': 'कितने खिलाड़ी?',
  'Kind of game': 'कैसा गेम',
  '🤝 2 vs 2 teams': '🤝 2 बनाम 2 टीम',
  '⚡ Fast games': '⚡ तेज़ गेम',
  '🍵 No hurry': '🍵 आराम वाले',
  '📴 Works offline': '📴 बिना इंटरनेट वाले',
  '🆓 Free games': '🆓 मुफ़्त गेम',
  '🎁 Gives coins': '🎁 सिक्के देने वाले',
  '🪙 I have enough coins': '🪙 मेरे सिक्के काफ़ी हैं',
  'My games': 'मेरे गेम',
  '⭐ My favourites': '⭐ मेरे पसंदीदा',
  '✅ Played before': '✅ पहले खेले हुए',
  '✨ Never played': '✨ कभी नहीं खेले',
  'Sort by': 'क्रम',
  'Usual order': 'आम क्रम',
  '🔥 Most played': '🔥 सबसे ज़्यादा खेले गए',
  '❤️ I play most': '❤️ जो मैं ज़्यादा खेलूँ',
  '🔤 Name': '🔤 नाम से',
  '👥 Most players': '👥 ज़्यादा खिलाड़ी पहले',
  '👤 Fewest players': '👤 कम खिलाड़ी पहले',
  '🪙 Lowest price': '🪙 सस्ते पहले',
  '💰 Highest price': '💰 महंगे पहले',
  'Clear all': 'सब हटाएँ',
  'No game fits': 'कोई गेम नहीं मिला',
  'No game fits all of this': 'इन सब से मेल खाता कोई गेम नहीं है',
  'Show all games': 'सारे गेम दिखाएँ',
};

export const P: Pattern[] = [
  [/^Show (\d+) games?$/, '$1 गेम दिखाएँ'],
  [/^👥 (\d+) players$/, '👥 $1 खिलाड़ी'],
];
