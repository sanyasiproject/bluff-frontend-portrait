import type { Dict, Pattern } from './types';

// Saanp Seedhi's samples
export const D: Dict = {
  'Be the first on square 100.': 'सबसे पहले 100 पर पहुँचें।',
  'Square now': 'अभी किस घर पर',
  // how you win
  'You are the red goti. Go from square 1 up to square 100.': 'लाल गोटी आपकी है। 1 नंबर के घर से चलकर 100 नंबर के घर तक पहुँचें।',
  'Just follow the numbers: to the right, up one row, to the left, up again.': 'बस नंबरों के पीछे चलें: दाईं तरफ़, एक लाइन ऊपर, बाईं तरफ़, फिर ऊपर।',
  'A ladder takes you up, a snake brings you down.': 'सीढ़ी ऊपर ले जाती है, साँप नीचे लाता है।',
  'The first player on square 100 wins!': 'जो सबसे पहले 100 पर पहुँचे, वह जीता!',
  // a turn
  'Your goti waits beside the board. It needs a 6 to come in. Tap the dice.': 'आपकी गोटी बोर्ड के बाहर रुकी है। अंदर आने के लिए 6 चाहिए। पासे पर टैप करें।',
  'You got 3. That is not a 6, so your goti stays and your turn is over.': '3 आया। 6 नहीं आया, इसलिए गोटी वहीं रही और आपकी बारी गई।',
  'Next turn: a 6! Your goti comes to square 1.': 'अगली बारी में 6 आया! आपकी गोटी 1 नंबर के घर पर आ गई।',
  'A 6 also gives one more roll. You got 5: your goti walks 5 squares by itself.': '6 पर एक बार और फेंकने को मिलता है। 5 आया: गोटी अपने आप 5 घर चली।',
  'So you only roll, the game moves your goti. Now it is Asha’s turn.': 'यानी आप सिर्फ़ पासा फेंकते हैं, गोटी गेम चलाता है। अब आशा की बारी है।',
  // ladders
  'Ladders take you up': 'सीढ़ी ऊपर ले जाती है',
  'You were on 1 and got 3. You land on 4, at the foot of a ladder.': 'आप 1 पर थे और 3 आया। आप 4 पर पहुँचे, जहाँ सीढ़ी शुरू होती है।',
  'So you climb up to 14 at once. That is 10 squares for free!': 'तो आप उसी वक़्त 14 पर चढ़ गए। 10 घर मुफ़्त में!',
  'You must land on the foot. If you walk past it or stand on the top, nothing happens.': 'सीढ़ी के नीचे वाले घर पर ही रुकना होगा। आगे निकल गए या ऊपर वाले घर पर हैं, तो कुछ नहीं होता।',
  // snakes
  'Snakes bring you down': 'साँप नीचे लाता है',
  'You were on 14 and got 3. You land on 17, on the head of a snake.': 'आप 14 पर थे और 3 आया। आप 17 पर पहुँचे, साँप के मुँह पर।',
  'So you slide down to its tail, on 7. You lose 10 squares.': 'तो आप फिसलकर उसकी पूँछ पर, 7 पर आ गए। आप 10 घर पीछे हो गए।',
  'Only the head is bad. If you walk past it or stand on the tail, nothing happens.': 'ख़तरा सिर्फ़ मुँह पर है। आगे निकल गए या पूँछ पर हैं, तो कुछ नहीं होता।',
  // sixes
  'A 6 rolls again, but not 3 times': '6 पर एक और पासा, तीसरे 6 पर नहीं',
  'You got a 6. You go 6 squares and roll again.': '6 आया। आप 6 घर चलते हैं और फिर से पासा फेंकते हैं।',
  'A second 6! Again 6 squares, and you roll again.': 'दूसरा 6 भी आया! आप फिर 6 घर चलते हैं और फिर से पासा फेंकते हैं।',
  'A third 6 in the same turn does not count. Your goti stays and your turn is over.': 'उसी बारी में तीसरा 6 नहीं गिना जाता। गोटी वहीं रहती है और बारी चली जाती है।',
  'What you walked before stays: you are still on 26. Now Asha rolls.': 'पहले जो चले, वह बना रहता है: आप अब भी 26 पर हैं। अब आशा पासा फेंकेगी।',
  // exactly 100
  'You are on 97. Only 3 squares are left, so you need a 3.': 'आप 97 पर हैं। सिर्फ़ 3 घर बचे हैं, तो आपको 3 चाहिए।',
  'You got 6: 3 too many. You go up to 100 and then 3 back. You are on 97 again.': '6 आया: 3 ज़्यादा। आप 100 तक जाते हैं, फिर 3 घर पीछे। आप फिर 97 पर ही हैं।',
  'After a 6 you roll again: a 5. That is 2 too many, so you go back to 98.': '6 के बाद फिर फेंका: 5 आया। यह 2 ज़्यादा है, इसलिए आप 100 से लौटकर 98 पर आए।',
  'On 98 is a snake. It counts here too: you slide down to 79!': '98 पर साँप है। वह यहाँ भी नीचे लाता है: आप फिसलकर 79 पर आ गए!',
  'With a 3 on 97 you are exactly on 100, and you win!': '97 पर 3 आए, तो आप ठीक 100 पर पहुँचते हैं और जीत जाते हैं!',
  // bites
  'You were on 20 and got 4. You land on 24, and Asha is standing there.': 'आप 20 पर थे और 4 आया। आप 24 पर पहुँचे, जहाँ आशा खड़ी है।',
  'You bite her! Asha must go back 5 squares, to 19.': 'आपने आशा को काटा! उसे 5 घर पीछे जाना होगा, 19 पर।',
  'Now Asha got 5 and lands on your square. She bites you: you go back 5.': 'अब आशा का 5 आया और वह वहीं उतरी जहाँ आप हैं। उसने आपको काटा: आप 5 घर पीछे गए।',
  'It works after a ladder too. You climb up to 42, and Asha goes back to 37.': 'सीढ़ी चढ़कर भी आप काट सकते हैं। आप 42 पर चढ़े और आशा पीछे 37 पर गई।',
  'If two players stand there, both go back 5.': 'वहाँ दो खिलाड़ी खड़े हों, तो दोनों 5 घर पीछे जाते हैं।',
  'Nobody goes back below square 1. Asha was on 3, now she is on 1.': '1 से पीछे कोई नहीं जाता। आशा 3 पर थी, अब 1 पर है।',
  'Asha goes back from 22 to 17. The snake there does nothing: only her own roll counts.': 'आशा 22 से पीछे 17 पर गई। वहाँ का साँप कुछ नहीं करता, क्योंकि वह अपने पासे से नहीं आई।',
  // settings
  'Go straight: no 6 to start': 'सीधे चलो: शुरू में 6 नहीं चाहिए',
  'The host picks the settings. With “Go straight” you need no 6 to start.': 'सेटिंग होस्ट चुनता है। “सीधे चलो” हो, तो शुरू करने के लिए 6 नहीं चाहिए।',
  'You got 5. Your goti goes to square 5 at once.': '5 आया। आपकी गोटी सीधे 5 नंबर के घर पर पहुँची।',
  'You got 5. You stop on 100 and win!': '5 आया। आप 100 पर रुके और जीते!',
  'You got a 6 and go 6 squares. That was your turn.': '6 आया और आप 6 घर चले। आपकी बारी पूरी हुई।',
  'Now Asha rolls.': 'अब आशा पासा फेंकेगी।',
  'You got 4 and land on 24 too. You both stay there.': '4 आया और आप भी 24 पर पहुँचे। दोनों वहीं रहते हैं।',
  // the end, time, leaving, players
  'You are the first on 100: you win! The others play on for the next places.': 'आप सबसे पहले 100 पर पहुँचे: आप जीते! बाक़ी अगले नंबरों के लिए खेलते हैं।',
  'Asha got 3 and is on 100 too. She is 2nd.': 'आशा का 3 आया और वह भी 100 पर पहुँची। वह दूसरे नंबर पर है।',
  'Ravi is 3rd. Only Meera is left now, so the game ends and she is last.': 'रवि तीसरे नंबर पर। अब सिर्फ़ मीरा बची है, तो गेम ख़त्म और वह आख़िरी है।',
  'With 2 players the game ends as soon as one is on 100.': '2 खिलाड़ी हों, तो एक के 100 पर पहुँचते ही गेम ख़त्म।',
  'The host can put a turn clock on, for example 30 seconds.': 'होस्ट हर बारी की घड़ी लगा सकता है, जैसे 30 सेकंड।',
  'Too slow? Then the game rolls the dice for you.': 'देर हो गई? तो गेम आपके लिए पासा फेंक देता है।',
  'Too slow 2 times in a row? Then you get only 8 seconds, until you roll yourself again.': 'लगातार 2 बार देर हुई? तो आपको सिर्फ़ 8 सेकंड मिलते हैं, जब तक आप ख़ुद न फेंकें।',
  'There are 3 players. Ravi leaves the game.': '3 खिलाड़ी खेल रहे हैं। रवि गेम छोड़ देता है।',
  'He loses and his goti goes away. The others play on.': 'वह हार जाता है और उसकी गोटी हट जाती है। बाक़ी खेलते रहते हैं।',
  'If all the others leave and only you are left, you win at once.': 'बाक़ी सब छोड़ दें और सिर्फ़ आप बचें, तो आप उसी वक़्त जीत जाते हैं।',
  'But if the host removes the last other player, nobody wins.': 'पर अगर होस्ट आख़िरी बचे दूसरे खिलाड़ी को हटा दे, तो कोई नहीं जीतता।',
  'With 2 to 8 players': '2 से 8 खिलाड़ी',
  '2 to 8 people can play. Everyone has one goti in their own colour.': '2 से 8 लोग खेल सकते हैं। सबकी अपने रंग की एक गोटी होती है।',
  'The game picks who starts. Then you roll one after the other. There are no teams.': 'कौन शुरू करेगा, यह गेम चुनता है। फिर सब बारी-बारी फेंकते हैं। टीमें नहीं होतीं।',
};

// the two apps name the settings differently in Hindi: these lines take each app's own word
export const P: Pattern[] = [
  [/^Sixes, 100 and bites$/, (_, tr) => `छक्के, 100 और ${tr('Bite')}`],
  [/^100 needs the exact number$/, (_, tr) => `100 के लिए ${tr('Exact roll')} चाहिए`],
  [/^Bite: send them back 5$/, (_, tr) => `${tr('Bite')}: उसे 5 घर पीछे भेजें`],
  [/^Bite: 4 things to know$/, (_, tr) => `${tr('Bite')}: जानने की 4 बातें`],
  [/^Any roll: past 100 is fine$/, (_, tr) => `${tr('Any roll')}: 100 से ज़्यादा भी चलेगा`],
  [/^With “Any roll” you do not need the exact number\. 3 or more is enough here\.$/, (_, tr) => `“${tr('Any roll')}” हो, तो ठीक 100 पर रुकना ज़रूरी नहीं। यहाँ 3 या उससे ज़्यादा काफ़ी है।`],
  [/^One roll: a 6 is not special$/, (_, tr) => `${tr('One roll')}: 6 ख़ास नहीं है`],
  [/^With “One roll” everyone rolls only once in a turn, even with a 6\.$/, (_, tr) => `“${tr('One roll')}” हो, तो सब अपनी बारी में एक ही बार पासा फेंकते हैं, 6 आए तब भी।`],
  [/^Bite off: share a square$/, (_, tr) => `${tr('Bite')} बंद: एक घर पर साथ`],
  [/^If “Bite” is off, nobody is sent back\. Asha stands on 24\.$/, (_, tr) => `“${tr('Bite')}” बंद हो, तो किसी को पीछे नहीं भेजा जाता। आशा 24 पर है।`],
];
