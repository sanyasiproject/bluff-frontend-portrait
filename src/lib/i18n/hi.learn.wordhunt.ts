import type { Dict, Pattern } from './types';

// Word Grid Hunt's samples. The English words on the letters stay English
export const D: Dict = {
  'Find English words. After 3 rounds the most points win.': 'अंग्रेज़ी शब्द ढूँढिए। 3 राउंड के बाद सबसे ज़्यादा पॉइंट वाला जीतता है।',
  'Letter blocks': 'अक्षरों की टाइलें',
  // on the board
  'not a word': 'शब्द नहीं है',
  '3+ letters': '3+ अक्षर',
  '4+ letters': '4+ अक्षर',
  'already found': 'पहले ही मिल गया',
  'time’s up': 'समय ख़त्म',
  Letters: 'अक्षर',
  Round: 'राउंड',
  'Missed:': 'छूट गए:',
  'Points of this round': 'इस राउंड के पॉइंट',
  // titles
  'Which letters you can join': 'कौन से अक्षर जुड़ते हैं',
  'Longer words, more points': 'लंबा शब्द, ज़्यादा पॉइंट',
  'Words only you have: × 2': 'सिर्फ़ आपका शब्द: × 2',
  'Words that give nothing': 'जिन शब्दों से कुछ नहीं मिलता',
  'Q and U on one tile': 'Q और U एक टाइल पर',
  // what gives you points
  'Everyone gets the same letters. Look for English words in them.': 'सबको एक जैसे अक्षर मिलते हैं। उनमें अंग्रेज़ी शब्द ढूँढिए।',
  'Put your finger on the C. Slide to the A and on to the T.': 'C पर उँगली रखिए। फिर A पर और आगे T पर सरकाइए।',
  'Lift your finger. CAT is a word with 3 letters, so you get 1 point.': 'उँगली उठाइए। यह 3 अक्षर का सही शब्द है, इसलिए आपको 1 पॉइंट मिला।',
  'Longer words give more. CHAIR has 5 letters: 2 points.': 'लंबे शब्द ज़्यादा देते हैं। इस शब्द में 5 अक्षर हैं: 2 पॉइंट।',
  // joining letters
  'From the A you can go to every letter that touches it, at the sides and at the corners.': 'A से आप हर सटे हुए अक्षर पर जा सकते हैं, बगल वाले पर भी और कोने वाले पर भी।',
  'So RACE is possible: every letter touches the one before.': 'इसलिए यह शब्द बन सकता है: हर अक्षर पिछले अक्षर से सटा है।',
  'You cannot jump. The S and the U do not touch, so you cannot make SUN here.': 'बीच में कूदना नहीं है। S और U सटे हुए नहीं हैं, इसलिए यहाँ S, U, N नहीं जुड़ सकते।',
  'Each letter only once in a word. NINE needs two N, but here is only one.': 'एक शब्द में हर टाइल बस एक बार। N, I, N, E में दो N चाहिए, पर यहाँ एक ही है।',
  'You wanted CAT but went to the R? Slide back to the A, and the R is out again.': 'C, A, T बनाना था पर R पर चले गए? वापस A पर सरकाइए, R हट जाएगा।',
  // a round
  '3, 2, 1: the letters are still covered. Then all players start together.': '3, 2, 1: अक्षर अभी ढके हैं। फिर सब एक साथ शुरू करते हैं।',
  'A round has 2 minutes. There are no turns: everyone finds words at the same time.': 'एक राउंड 2 मिनट का है। बारी नहीं होती: सब एक ही समय पर शब्द ढूँढते हैं।',
  'You see how many words the others have, but not which words.': 'दूसरों के पास कितने शब्द हैं, यह दिखता है। कौन से शब्द हैं, यह नहीं दिखता।',
  'Time over: now you see everyone’s words, and the points are counted.': 'समय ख़त्म: अब सबके शब्द दिखते हैं और पॉइंट गिने जाते हैं।',
  'Then new letters come. After 3 rounds the most points win.': 'फिर नए अक्षर आते हैं। 3 राउंड के बाद सबसे ज़्यादा पॉइंट वाला जीतता है।',
  // points by length
  'RAIN has 4 letters. A word with 3 or 4 letters gives 1 point.': 'इस शब्द में 4 अक्षर हैं। 3 या 4 अक्षर के शब्द का 1 पॉइंट मिलता है।',
  'Put a T in front: TRAIN has 5 letters and gives 2 points.': 'शुरू में T जोड़ा: अब शब्द 5 अक्षर का है और 2 पॉइंट देता है।',
  'Add an S: TRAINS has 6 letters and gives 3 points.': 'आख़िर में S जोड़ा: अब शब्द 6 अक्षर का है और 3 पॉइंट देता है।',
  'With E and R at the end: TRAINER has 7 letters and gives 5 points.': 'आख़िर में E और R हों तो शब्द 7 अक्षर का है और 5 पॉइंट देता है।',
  'TRAINERS has 8 letters: 11 points! Even longer words give 11 too.': 'यह 8 अक्षर का शब्द है: 11 पॉइंट! इससे भी लंबे शब्द के भी 11 मिलते हैं।',
};

Object.assign(D, {
  // words only you have
  'The round is over. These are your words and Asha’s words.': 'राउंड ख़त्म। ये आपके शब्द हैं और ये आशा के।',
  'Both of you have CAT and TRAIN. Then both get the normal points: 1 and 2.': 'चमकते हुए शब्द आप दोनों को मिले। ऐसे शब्दों के सामान्य पॉइंट मिलते हैं: 1 और 2।',
  'Only you have CHAIR, so it counts double. Only Asha has HAT: double too.': '★ वाला शब्द सिर्फ़ एक खिलाड़ी को मिला, इसलिए पॉइंट दोगुने: आपके 4 और आशा के 2।',
  'So this round gives you 1 for CAT, 2 for TRAIN and 4 for CHAIR.': 'यानी इस राउंड में आपके तीन शब्दों से 1, 2 और 4 पॉइंट मिले।',
  // words that give nothing
  'RITA is a name. Names are not in the game’s word list, so you get nothing.': 'यह एक नाम है। नाम गेम की शब्द सूची में नहीं हैं, इसलिए कुछ नहीं मिला।',
  'AT is too short. Here a word needs 3 letters or more.': 'यह बहुत छोटा है। यहाँ शब्द में कम से कम 3 अक्षर चाहिए।',
  'You have CAT already. The same word counts only one time.': 'यह शब्द आपको पहले ही मिल चुका है। एक शब्द बस एक बार गिना जाता है।',
  'A wrong word costs nothing, so just try. NITRATE is a word: 5 points!': 'ग़लत शब्द से कुछ नहीं कटता, तो बस आज़माइए। यह शब्द सही निकला: 5 पॉइंट!',
  // the total
  'Round 1 is over: 7 points for you and 5 for Asha.': 'राउंड 1 ख़त्म: आपके 7 पॉइंट और आशा के 5।',
  'In round 2 Asha finds more: 9 points. They go on top of her 5.': 'राउंड 2 में आशा को ज़्यादा मिले: 9 पॉइंट। ये उसके पुराने 5 में जुड़ गए।',
  'Round 3 is the last one. You have 19 in all and Asha has 17, so you win.': 'राउंड 3 आख़िरी है। कुल मिलाकर आपके 19 और आशा के 17 हैं, इसलिए आप जीते।',
  // Qu
  'Q and U are together on one tile. This tile counts as 2 letters.': 'Q और U एक ही टाइल पर साथ हैं। यह टाइल 2 अक्षर गिनी जाती है।',
  'QUICK needs only 4 tiles, but it has 5 letters. So it gives 2 points.': 'यहाँ बस 4 टाइलें लगीं, पर शब्द में 5 अक्षर हैं। इसलिए 2 पॉइंट मिले।',
  // settings
  'The host can choose 5 × 5 letters. In 25 letters there are more words.': 'होस्ट 5\u00a0×\u00a05 अक्षर चुन सकता है। 25 अक्षरों में ज़्यादा शब्द होते हैं।',
  'But on 5 × 5 a word needs 4 letters or more. CAT is too short here.': 'पर 5\u00a0×\u00a05 में शब्द कम से कम 4 अक्षर का हो। 3 अक्षर का शब्द यहाँ नहीं चलता।',
  'HOME has 4 letters, so it counts: 1 point.': 'इस शब्द में 4 अक्षर हैं, इसलिए गिना गया: 1 पॉइंट।',
  'The host also chooses the time of a round: 1.5, 2 or 3 minutes.': 'एक राउंड का समय भी होस्ट चुनता है: 1.5, 2 या 3 मिनट।',
  // the clock
  'In the last 10 seconds the clock is red. A short word is still possible: TEA.': 'आख़िरी 10 सेकंड में घड़ी लाल होती है। एक छोटा शब्द अब भी बन सकता है।',
  'The time ended before you lifted your finger. So TRAIN does not count.': 'उँगली उठाने से पहले ही समय ख़त्म हो गया। इसलिए यह शब्द नहीं गिना गया।',
  // the end and leaving
  'You and Asha both have 19 points. Both of you win and share place 1. Ravi is third.': 'आपके और आशा के 19 पॉइंट हैं। दोनों जीते और दोनों पहले नंबर पर हैं। रवि तीसरा है।',
  'Ravi leaves in round 2. He is out, his points are lost and he gets no place.': 'रवि राउंड 2 में गेम छोड़ देता है। वह बाहर है, उसके पॉइंट गए और उसे कोई नंबर नहीं मिलता।',
  'But his words still count as found. Ravi had CHAIR too, so it is not double for you.': 'पर उसके शब्द गिनती में रहते हैं। चमकता शब्द रवि को भी मिला था, इसलिए आपके दोगुने नहीं।',
  'Asha leaves too. Only you are left, so you win at once.': 'आशा भी चली जाती है। सिर्फ़ आप बचे, इसलिए आप तुरंत जीत गए।',
  'But if the host removes Asha, the game stops and nobody wins.': 'पर अगर होस्ट आशा को हटा दे, तो गेम रुक जाता है और कोई नहीं जीतता।',
  // players
  '2 to 8 can play. All have the same letters, and everyone plays alone, not in teams.': '2 से 8 लोग खेल सकते हैं। सबके अक्षर एक जैसे हैं और हर कोई अकेला खेलता है, टीम नहीं बनती।',
  // tricks
  'You found TEN? Now slide the other way: NET. Two words from the same letters.': 'T, E, N मिला? अब उल्टी तरफ़ सरकाइए: N, E, T। उन्हीं अक्षरों से दो शब्द।',
  'Look for an S that touches. You have CAR already, and CARS gives 1 more point.': 'पास में S ढूँढिए। पुराने शब्द के आख़िर में S जोड़ा, तो 1 पॉइंट और मिला।',
  'Long words are worth it. The others often miss them, and then they count double.': 'लंबे शब्द फ़ायदे के हैं। दूसरों से वे अक्सर छूट जाते हैं, और तब पॉइंट दोगुने मिलते हैं।',
});

export const P: Pattern[] = [
  [/^For (\d+) seconds you see all words, and words that nobody found\. Then the next round starts\.$/, '$1 सेकंड तक सारे शब्द दिखते हैं, और वे भी जो किसी को नहीं मिले। फिर अगला राउंड।'],
];
