import type { Dict, Pattern } from './types';

// Grundy: catalog, lobby options, table, rules, announcer, server errors
export const D: Dict = {
  'Grundy Split': 'ग्रंडी बँटवारा',
  'Split a pile into two unequal piles. No split left, you lose': 'एक ढेर को दो अलग-अलग साइज़ के ढेरों में बाँटो। बाँटने को कुछ न बचे, तो आप हारे',
  'One pile': 'एक ढेर',
  '2 or 3 piles': '2 या 3 ढेर',
  // table
  'Split one pile into two unequal piles': 'एक ढेर को दो असमान ढेरों में बाँटो',
  'no split left, you lose': 'बाँटने को कुछ न बचे, तो आप हारे',
  "Piles of 1 or 2 can't be split": '1 या 2 सिक्कों के ढेर बाँटे नहीं जा सकते',
  'Tap a pile of 3 or more coins': '3 या ज़्यादा सिक्कों वाला ढेर टैप करो',
  'Pick a pile of 3+, then where to split': '3+ का ढेर चुनो, फिर कहाँ से बाँटना है',
  "Can't split equally": 'बराबर नहीं बाँट सकते',
  "Piles of 1 and 2 can't be split": '1 और 2 के ढेर बाँटे नहीं जा सकते',
  'A pile of 3 has one split: 1 and 2': '3 के ढेर का एक ही बँटवारा है: 1 और 2',
  'A pile of 4 can only become 1 and 3': '4 का ढेर सिर्फ़ 1 और 3 बन सकता है',
  'Count the splits left before you move': 'चाल से पहले बचे हुए बँटवारे गिनो',
  'Made the last split': 'आख़िरी बँटवारा किया',
  'No split left': 'बाँटने को कुछ नहीं बचा',
  // rules
  '1 · Split': '1 · बाँटो',
  '7 becomes 2 + 5': '7 बनता है 2 + 5',
  'No equal halves': 'बराबर आधे नहीं',
  "6 can't be 3 + 3": '6 को 3 + 3 नहीं कर सकते',
  'No split left?': 'बाँटने को कुछ नहीं बचा?',
  'Only 1s and 2s: you lose': 'सिर्फ़ 1 और 2 बचे: आप हारे',
  'The game starts with one pile of coins (or 2 or 3 piles).': 'गेम सिक्कों के एक ढेर से शुरू होता है (या 2-3 ढेरों से)।',
  'On your turn, split one pile into two piles of different sizes.': 'अपनी बारी पर एक ढेर को दो अलग-अलग साइज़ के ढेरों में बाँटो।',
  'Equal halves are not allowed: 6 can become 1 + 5 or 2 + 4, never 3 + 3.': 'बराबर आधे नहीं चलेंगे: 6 बन सकता है 1 + 5 या 2 + 4, पर 3 + 3 कभी नहीं।',
  "Piles of 1 or 2 can't be split. If no pile can be split on your turn, you lose.": '1 या 2 के ढेर बाँटे नहीं जा सकते। आपकी बारी पर कोई ढेर बाँटने लायक न हो, तो आप हारे।',
  'Start: One pile, or 2 or 3 piles.': 'शुरुआत: एक ढेर, या 2-3 ढेर।',
  'Coins: Few is 8 to 12 coins, Medium 12 to 18, Many 18 to 25.': 'सिक्के: कम में 8 से 12, मध्यम में 12 से 18, बहुत में 18 से 25।',
  'Tap a pile of 3 or more coins.': '3 या ज़्यादा सिक्कों वाला ढेर टैप करो।',
  'Move the split point with − and +: the pile shows how it will part.': '− और + से बाँटने की जगह बदलो: ढेर दिखाएगा कि वो कैसे बँटेगा।',
  'Then tap Split.': 'फिर "बाँटो" टैप करो।',
  // server errors
  'Pick a pile of 3 or more coins': '3 या ज़्यादा सिक्कों वाला ढेर चुनो',
  'Split it into two unequal piles': 'इसे दो असमान ढेरों में बाँटो',
  'Grundy Split needs 2 players': 'ग्रंडी बँटवारा के लिए 2 खिलाड़ी चाहिए',
};

export const P: Pattern[] = [
  [/^and (\d+)$/, 'और $1'],
  [/^Split (\d+) \+ (\d+)$/, '$1 + $2 में बाँटो'],
  [/^(.+) split (\d+) into (\d+) and (\d+)$/, '$1 ने $2 को $3 और $4 में बाँटा'],
  [/^🪙 (\d+) piles$/, '🪙 $1 ढेर'],
  [/^(\d+) can still split$/, '$1 अब भी बँट सकते हैं'],
  [/^1 pile$/, '1 ढेर'],
  [/^(.+) has no split left\. (.+) wins 🎉$/, '$1 के पास बाँटने को कुछ नहीं बचा। $2 जीते 🎉'],
];
