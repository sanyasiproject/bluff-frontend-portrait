import type { Dict, Pattern } from './types';

// FibNim: catalog, lobby options, table, rules, announcer, server errors
export const D: Dict = {
  'Fibonacci Nim': 'फ़िबोनाची निम',
  'Take up to twice what they just took': 'उन्होंने जितने उठाए, उसके दुगने तक उठाओ',
  Few: 'कम',
  Many: 'बहुत',
  // table
  'Take up to twice the last take · the first take leaves at least one · last coin wins': 'पिछली बार के दुगने तक उठाओ · पहली बार में कम से कम एक छोड़ो · आख़िरी सिक्का जीतता है',
  'Take up to twice the last take': 'पिछली बार के दुगने तक उठाओ',
  'the first take leaves at least one': 'पहली बार में कम से कम एक छोड़ो',
  'Last take': 'पिछली बार',
  'First take': 'पहली बार',
  'Take up to': 'इतने तक उठाओ',
  'coins left': 'सिक्के बचे',
  'coin left': 'सिक्का बचा',
  'Taking a lot lets them take up to twice as much': 'ज़्यादा उठाओगे तो वो उसके दुगने तक उठा सकेंगे',
  'Never leave them a pile they can clear in one go': 'उनके लिए ऐसा ढेर मत छोड़ो जो वो एक बार में ख़त्म कर दें',
  'Fibonacci numbers matter: 1, 2, 3, 5, 8, 13, 21, 34, 55': 'फ़िबोनाची संख्याएँ अहम हैं: 1, 2, 3, 5, 8, 13, 21, 34, 55',
  // rules
  '1 · First take': '1 · पहली बार',
  'Anything but the whole pile': 'पूरे ढेर के सिवा कितने भी',
  '2 · Up to twice': '2 · दुगने तक',
  'They took 3, so up to 6': 'उन्होंने 3 उठाए, तो 6 तक',
  'There is one pile of coins. Two players take turns.': 'सिक्कों का एक ढेर है। दो खिलाड़ी बारी-बारी खेलते हैं।',
  'The first take can be any number, but not the whole pile.': 'पहली बार कितने भी उठा सकते हो, पर पूरा ढेर नहीं।',
  'After that, take at least 1 and at most twice what the other player just took.': 'उसके बाद कम से कम 1 उठाओ, और ज़्यादा से ज़्यादा दूसरे खिलाड़ी के अभी उठाए सिक्कों के दुगने।',
  'Coins: Few is 15 to 25 coins, Medium 25 to 40, Many 40 to 60.': 'सिक्के: कम में 15 से 25, मध्यम में 25 से 40, बहुत में 40 से 60।',
  'The felt shows the last take and the most you may take now.': 'टेबल पर पिछली बार के सिक्के और अभी उठाने की सीमा दिखती है।',
  // server errors
  'Fibonacci Nim needs 2 players': 'फ़िबोनाची निम के लिए 2 खिलाड़ी चाहिए',
};

export const P: Pattern[] = [
  [/^(.+) took 1 coin$/, '$1 ने 1 सिक्का उठाया'],
  [/^(.+) took (\d+) coins$/, '$1 ने $2 सिक्के उठाए'],
  [/^(.+) took 1 coin, (\d+) left$/, '$1 ने 1 सिक्का उठाया, $2 बचे'],
  [/^(.+) took (\d+) coins, (\d+) left$/, '$1 ने $2 सिक्के उठाए, $3 बचे'],
  [/^🪙 (\d+) coins in the pile$/, '🪙 ढेर में $1 सिक्के'],
  [/^(\d+) coins in the pile$/, 'ढेर में $1 सिक्के'],
  [/^1 coin in the pile$/, 'ढेर में 1 सिक्का'],
];
