import type { Dict, Pattern } from './types';

// paid extras: extras inside Bomb Pass, Darts and Sea Battle. The same file in both apps.
export const D: Dict = {
  'Come back with ❤️': '❤️ के साथ वापस आएँ',
  'Throw that dart again': 'वही डार्ट फिर से फेंकें',
  'Buy a radar 📡': 'रडार ख़रीदें 📡',
  "You're out!": 'आप बाहर हो गए!',
  'Once a game': 'गेम में एक बार',
  'No thanks': 'नहीं, धन्यवाद',
  'Back in the game!': 'गेम में वापसी!',
  // rules pages
  'Out? Once a game you can pay coins to come back with one heart, while two others are still in. Not in cups or games with a stake':
    'बाहर हो गए? गेम में एक बार सिक्के देकर एक दिल के साथ वापस आ सकते हैं, अगर दो और खिलाड़ी अभी खेल रहे हों। कप और दांव वाले गेम में नहीं',
  'Once a game you can pay coins to throw your last dart again. Not in cups or games with a stake':
    'गेम में एक बार सिक्के देकर अपना आख़िरी डार्ट फिर से फेंक सकते हैं। कप और दांव वाले गेम में नहीं',
  'Once a game, on your turn, you can buy a radar with coins. Not in cups or games with a stake':
    'गेम में एक बार, अपनी बारी पर, सिक्कों से रडार ख़रीद सकते हैं। कप और दांव वाले गेम में नहीं',
};

export const P: Pattern[] = [
  [/^(.+) can still come back$/, '$1 अभी भी वापस आ सकते हैं'],
  // the announcer's lines (EXTRA_NOTES)
  [/^❤️ (.+) is back with one heart$/, '❤️ $1 एक दिल के साथ वापस आ गए'],
  [/^🎯 (.+) throws that dart again$/, '🎯 $1 वही डार्ट फिर से फेंकेंगे'],
  [/^📡 (.+) bought a radar$/, '📡 $1 ने रडार ख़रीदा'],
];
