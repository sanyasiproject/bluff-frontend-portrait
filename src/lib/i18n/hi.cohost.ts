import type { Dict, Pattern } from './types';

// 🎮 The co-host: the lobby's lines and the server's (COHOST_TEXT)

export const D: Dict = {
  'The co-host can only change between games': 'को-होस्ट सिर्फ़ दो गेम के बीच बदला जा सकता है',
  '🎮 Co-host': '🎮 को-होस्ट',
  '🎮 Make co-host': '🎮 को-होस्ट बनाएँ',
  'Can pick the game and its rules': 'गेम और उसके नियम चुन सकते हैं',
  'Take co-host back': 'को-होस्ट वापस लें',
  'Stop being co-host': 'को-होस्ट रहना छोड़ें',
  '🎮 You are the co-host: you can pick the game and its rules': '🎮 आप को-होस्ट हैं: आप गेम और उसके नियम चुन सकते हैं',
  // the game list, as players read it while the room has a co-host
  'The host or the co-host picks. Tap a game to suggest it.': 'खेल होस्ट या को-होस्ट चुनते हैं। सुझाने के लिए किसी खेल पर टैप करो।',
  'The host or the co-host picks the game.': 'खेल होस्ट या को-होस्ट चुनते हैं।',
  'Tap a player to pass co-host on, or yourself to stop': 'को-होस्ट किसी और को देने के लिए उस खिलाड़ी पर टैप करें, छोड़ने के लिए अपने नाम पर',
  // the server's answers
  'Only the host can do this': 'यह सिर्फ़ होस्ट कर सकता है',
  'Only the host can change the stake, bets, bots and voice': 'दांव, शर्त, बॉट और आवाज़ सिर्फ़ होस्ट बदल सकता है',
  'Only the host or the co-host can change the game and its rules': 'गेम और उसके नियम सिर्फ़ होस्ट या को-होस्ट बदल सकते हैं',
  'Pick a person in this room': 'इस रूम के किसी व्यक्ति को चुनें',
  'A cup match has no co-host': 'कप मैच में को-होस्ट नहीं होता',
  'The settings just changed. Look again, then tap once more': 'सेटिंग्स अभी बदली हैं। फिर से देखें, फिर एक बार और टैप करें',
  'The settings just changed. Check them, then tap Start again': 'सेटिंग्स अभी बदली हैं। उन्हें देख लें, फिर से शुरू दबाएँ',
};

export const P: Pattern[] = [
  [/^Pass co-host to (.+)$/, 'को-होस्ट $1 को दें'],
  [/^🎮 (.+) is the co-host now: they can pick the game and its rules$/, '🎮 अब $1 को-होस्ट हैं: वे गेम और उसके नियम चुन सकते हैं'],
  [/^(.+) is no longer the co-host$/, '$1 अब को-होस्ट नहीं हैं'],
];
