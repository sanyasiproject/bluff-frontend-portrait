import type { Dict, Pattern } from './types';

// every game is ranked: the lobby strip, game over, the Stop and Leave confirms, the guide and the server's lines
export const D: Dict = {
  'RANKED GAME': 'रैंक्ड गेम',
  "Rank points move when 2 logged-in people play. Bots don't count": 'रैंक पॉइंट तब बदलते हैं जब 2 लॉग इन लोग खेलें। बॉट नहीं गिने जाते',
  'Log in to earn rank points': 'रैंक पॉइंट पाने के लिए लॉग इन करें',
  'Watching a ranked game': 'रैंक्ड गेम देख रहे हैं',
  'Your place decides your rank points': 'आपका नंबर आपके रैंक पॉइंट तय करता है',
  'Every game is ranked: your place moves your rank points': 'हर गेम रैंक्ड है: आपके नंबर से रैंक पॉइंट बदलते हैं',
  'No rank points: only bots or guests to beat': 'रैंक पॉइंट नहीं: सामने सिर्फ़ बॉट या मेहमान थे',
  // Stop and Leave
  'Stop the game for everyone?': 'सबके लिए गेम रोकें?',
  "You come last and lose rank points. The others don't lose any.": 'आप आख़िरी आएँगे और रैंक पॉइंट खोएँगे। बाकी लोगों के पॉइंट नहीं कटेंगे।',
  'You come last and lose rank points': 'आप आख़िरी आएँगे और रैंक पॉइंट खोएँगे',
  "The others don't lose any": 'बाकी लोगों के पॉइंट नहीं कटेंगे',
  'You come last in rank': 'रैंक में आप आख़िरी आएँगे',
  'You come last in rank.': 'रैंक में आप आख़िरी आएँगे।',
  'You also come last in rank': 'रैंक में भी आप आख़िरी आएँगे',
  // the guide's list
  'Finish 1st': 'पहले नंबर पर आएँ',
  'most points up': 'सबसे ज़्यादा पॉइंट ऊपर',
  'Finish near the top': 'ऊपर के नंबरों पर आएँ',
  'Finish near the bottom': 'नीचे के नंबरों पर आएँ',
  'Stop or leave a game': 'गेम रोकें या छोड़ें',
  'counts as last': 'आख़िरी गिना जाएगा',
  'points up': 'पॉइंट ऊपर',
  'fewer points down': 'कम पॉइंट नीचे',
  'more points': 'ज़्यादा पॉइंट',
  // chess: its own rating, no choice any more
  'Chess rating': 'शतरंज रेटिंग',
  '📈 Chess rating': '📈 शतरंज रेटिंग',
  'Stays the same without a clock': 'बिना घड़ी के नहीं बदलती',
  'Stays the same against a bot': 'बॉट के साथ नहीं बदलती',
  // the server's lines
  'This game counts for rank. You can remove a player only when nobody has moved for 2 minutes. Someone offline is out after 90 seconds':
    'यह गेम रैंक में गिना जाता है। खिलाड़ी को तभी हटा सकते हैं जब 2 मिनट से किसी ने चाल न चली हो। ऑफ़लाइन खिलाड़ी 90 सेकंड बाद खुद बाहर हो जाता है',
  "The host can't remove a player from this game while it runs": 'गेम चलते समय होस्ट इस गेम से किसी खिलाड़ी को नहीं हटा सकता',
  'This game plays to the end': 'यह गेम आख़िर तक चलता है',
  'With a stake or in a cup, stopping counts as your forfeit: you lose and the others play on': 'दांव वाले गेम या कप में रोकना आपकी हार गिना जाता है: आप हारते हैं और बाकी खेलते रहते हैं',
};

export const P: Pattern[] = [
  [/^You: (.+) · win to climb$/, 'आप: $1 · ऊपर जाने के लिए जीतें'],
  [/^🏅 No rank points: the game was under (\d+) seconds$/, '🏅 रैंक पॉइंट नहीं: गेम $1 सेकंड से कम चला'],
  [/^🏅 Rank points: (.+)$/, '🏅 रैंक पॉइंट: $1'],
  // "7th · 25 value" splits at the dot; the first five places have their own line
  [/^(\d+) value$/, 'वैल्यू $1'],
  // the Leave confirm; the Stop ones split at each sentence and find their parts above
  [/^(.+ it counts as a loss.*\.) You come last in rank\.$/, (m, tr) => `${tr(m[1])} रैंक में आप आख़िरी आएँगे।`],
  [
    /^Every game counts, cups too\. The higher you finish, the more you gain; the lowest places lose\. Beating stronger players gives more\. If you stop or leave a game, you come last\. Bots, guests and games under (\d+) seconds don't count\. No daily limit\. Points never go below 0\.$/,
    'हर गेम गिना जाता है, कप भी। जितना ऊपर आएँगे, उतने ज़्यादा पॉइंट; सबसे नीचे के नंबरों पर पॉइंट कटते हैं। तगड़े खिलाड़ियों को हराने पर ज़्यादा मिलते हैं। गेम रोकने या छोड़ने पर आप आख़िरी आते हैं। बॉट, मेहमान और $1 सेकंड से छोटे गेम नहीं गिने जाते। रोज़ की कोई सीमा नहीं। पॉइंट कभी 0 से नीचे नहीं जाते।',
  ],
];
