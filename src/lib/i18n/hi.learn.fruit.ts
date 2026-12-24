import type { Dict, Pattern } from './types';

// Fruit Slice Duel's samples
export const D: Dict = {
  'Strike faster than the others. The most points at the end win.': 'दूसरों से तेज़ वार करें। आख़िर में सबसे ज़्यादा पॉइंट वाला जीतता है।',
  // on the board
  'Don’t cut!': 'मत काटो!',
  'Nobody!': 'किसी ने नहीं!',
  // the fastest
  'The fastest takes the fruit': 'जो सबसे तेज़, फल उसका',
  'The red sword is yours, the blue one is Asha’s. Both play at the same time, after 3, 2, 1.': 'लाल तलवार आपकी है, नीली आशा की। 3, 2, 1 के बाद दोनों एक साथ खेलते हैं।',
  'An apple comes up on the plate. Tap Strike as fast as you can!': 'थाली पर सेब आया। जितनी जल्दी हो सके, वार दबाएँ!',
  'You need 0.31 seconds, Asha 0.42. You are faster: the apple is yours, 1 point.': 'आपको 0.31 सेकंड लगे, आशा को 0.42। आप तेज़ थे: सेब आपका, 1 पॉइंट।',
  'Then the next item comes. The most points after the last item win.': 'फिर अगली चीज़ आती है। आख़िरी चीज़ के बाद जिसके पॉइंट सबसे ज़्यादा, वह जीतता है।',
  // waiting
  'Wait for the fruit': 'फल का इंतज़ार करें',
  'The plate is empty: wait. How long it takes is different every time.': 'थाली ख़ाली है: रुकें। हर बार अलग समय लगता है।',
  'You tap now? Too early! Nothing happens, and you lose nothing.': 'अभी दबाया? बहुत जल्दी! कुछ नहीं होता, और आपका कुछ नहीं जाता।',
  'The banana is there. Now tap!': 'केला आ गया। अब दबाएँ!',
  '0.34 seconds, faster than Asha: the banana is yours.': '0.34 सेकंड, आशा से तेज़: केला आपका।',
  'Do not guess: a tap in the first 0.11 seconds does not count.': 'अंदाज़े से न दबाएँ: पहले 0.11 सेकंड के अंदर किया टैप नहीं गिना जाता।',
  // the magnet
  'Never cut the magnet': 'चुंबक कभी न काटें',
  'Sometimes a magnet comes up, not a fruit. Do not tap!': 'कभी फल की जगह चुंबक आता है। तब न दबाएँ!',
  'Nobody taps: after 2.5 seconds it goes away, and nothing happens.': 'कोई नहीं दबाता: 2.5 सेकंड बाद वह चला जाता है और कुछ नहीं होता।',
  'But if Asha taps, it sticks to her sword: she is slow for the next 2 items.': 'पर अगर आशा दबा दे, तो वह उसकी तलवार से चिपक जाता है: अगली 2 चीज़ों तक वह धीमी है।',
  'About 1 item in 4 is a magnet. Never 2 in a row: after a magnet a fruit comes.': 'क़रीब 4 में से 1 चीज़ चुंबक होती है। 2 चुंबक लगातार नहीं आते: चुंबक के बाद फल ही आता है।',
  // points
  'What each fruit gives': 'किस फल के कितने पॉइंट',
  'Apple, orange and banana: 1 point each.': 'सेब, संतरा और केला: हर एक का 1 पॉइंट।',
  'Grapes and mango: 2 points each.': 'अंगूर और आम: हर एक के 2 पॉइंट।',
  'The melon gives the most: 3 points.': 'तरबूज़ के सबसे ज़्यादा: 3 पॉइंट।',
  'You get a banana, a mango and a melon: 6 points.': 'आपको केला, आम और तरबूज़ मिले: 6 पॉइंट।',
  // slow
  'If you cut the magnet': 'चुंबक काट दिया तो',
  'A magnet! Keep your finger away.': 'चुंबक! उँगली दूर रखें।',
  'You tap it by mistake. You lose no points, but your sword is slow for 2 items.': 'ग़लती से दबा दिया। पॉइंट नहीं घटते, पर आपकी तलवार 2 चीज़ों तक धीमी है।',
  'Now the grapes. Slow means: 0.35 seconds are added to your time.': 'अब अंगूर आए। धीमी यानी: आपके समय में 0.35 सेकंड जुड़ जाते हैं।',
  'You tap after 0.30, but it counts as 0.65. Asha has 0.50: the grapes are hers.': 'आपने 0.30 में दबाया, पर 0.65 गिना गया। आशा के 0.50 हैं: अंगूर उसके।',
  'Still slow: 0.63. Asha has 0.70, so the apple is yours. Now you are fast again.': 'अभी भी धीमी: 0.63। आशा के 0.70 हैं, तो सेब आपका। अब आप फिर तेज़ हैं।',
  // when an item is over
  'When an item is over': 'एक चीज़ कब ख़त्म होती है',
  'Nobody taps for 2.5 seconds: the orange is gone, and nobody gets a point.': '2.5 सेकंड तक कोई नहीं दबाता: संतरा गया, किसी को पॉइंट नहीं।',
  'Asha has tapped. You do not see that. But now you have only 0.7 seconds left.': 'आशा ने दबा दिया। आपको यह नहीं दिखता। पर अब आपके पास बस 0.7 सेकंड हैं।',
  'You did not tap in time. So the mango is hers, even with a slow 0.75.': 'आपने समय पर नहीं दबाया। इसलिए आम उसका, चाहे 0.75 धीमा हो।',
  'Each one can tap once per item. If all have tapped, it is over at once.': 'हर चीज़ पर हर कोई 1 ही बार दबा सकता है। सबने दबा दिया, तो वह तुरंत ख़त्म।',
  // the same time
  'Exactly the same time': 'दोनों का समय बिल्कुल बराबर',
  'You and Asha both have 0.36 seconds. But only one can get the mango.': 'आपके और आशा के, दोनों के 0.36 सेकंड हैं। पर आम एक को ही मिलेगा।',
  'Then it counts whose tap came in first. Here it was yours: 2 points.': 'तब देखा जाता है कि किसका टैप पहले पहुँचा। यहाँ आपका: 2 पॉइंट।',
  // slow internet
  'With slow internet': 'इंटरनेट धीमा हो तो',
  'Your own phone measures your time: from when you see the fruit to your tap.': 'आपका अपना फ़ोन समय गिनता है: फल दिखने से लेकर आपके दबाने तक।',
  'Asha’s tap came in first, with 0.40 seconds. Yours came in later, with 0.32.': 'आशा का टैप पहले पहुँचा, 0.40 सेकंड वाला। आपका बाद में, 0.32 वाला।',
  'Your time is better, so the melon is yours. It only has to come in within 0.7 seconds.': 'आपका समय बेहतर है, तो तरबूज़ आपका। बस वह 0.7 सेकंड के अंदर पहुँचना चाहिए।',
  // a magnet again
  'Slow, and a magnet again': 'धीमी तलवार, और फिर चुंबक',
  'Your sword is slow for 1 more item. Now a magnet comes.': 'आपकी तलवार 1 और चीज़ तक धीमी है। अब चुंबक आया।',
  'Do not tap! The magnet counts as that 1 item, so now you are fast again.': 'न दबाएँ! चुंबक भी 1 चीज़ गिना जाता है, तो अब आप फिर तेज़ हैं।',
  'But if you cut it, you are slow for 2 items again. It is never more than 2.': 'पर काट दिया, तो फिर से 2 चीज़ों तक धीमी। 2 से ज़्यादा कभी नहीं।',
  'Did both cut it? Then both are slow, and the faster one still gets the fruit.': 'दोनों ने काट दिया? तो दोनों धीमे, और फल फिर भी तेज़ वाले का।',
  // the end
  'Item 15 is the last one. You have 11 points, Asha has 12.': '15वीं चीज़ आख़िरी है। आपके 11 पॉइंट हैं, आशा के 12।',
  'You get the melon: 14 points. That is more than Asha has, so you win!': 'तरबूज़ आपको मिला: 14 पॉइंट। आशा से ज़्यादा, तो आप जीत गए!',
  'The last item again. But here you have only 10 points, Asha has 12.': 'फिर आख़िरी चीज़। पर यहाँ आपके सिर्फ़ 10 पॉइंट हैं, आशा के 12।',
  'The mango gives you 2, so both have 12 points. You share the win.': 'आम से 2 मिले, तो दोनों के 12 पॉइंट। जीत दोनों की।',
  // players and settings
  '3 or 4 can play too: 4 swords, but still only one fruit.': '3 या 4 भी खेल सकते हैं: तलवारें 4, पर फल फिर भी एक।',
  'Asha is the fastest with 0.38: 2 points for her, nothing for the others.': 'आशा 0.38 के साथ सबसे तेज़: उसे 2 पॉइंट, बाक़ियों को कुछ नहीं।',
  'No teams, all play alone. Asha wins. You and Ravi both have 6: you share 2nd place.': 'टीम नहीं, सब अकेले खेलते हैं। आशा जीती। आपके और रवि के 6-6: दोनों दूसरे नंबर पर।',
  'The host picks how long you play. Usually 15 items, and magnets count too.': 'होस्ट चुनता है कि गेम कितना लंबा हो। आम तौर पर 15 चीज़ें, चुंबक भी गिने जाते हैं।',
  'Or 25 items: a longer game. All other rules stay the same.': 'या 25 चीज़ें: लंबा गेम। बाक़ी सारे नियम वही रहते हैं।',
  // leaving
  'Ravi has the most points, but he leaves. So he has lost. You and Asha play on.': 'रवि के पॉइंट सबसे ज़्यादा हैं, पर वह गेम छोड़ता है। तो वह हार गया। आप और आशा खेलते रहते हैं।',
  'Asha leaves too. Now only you are left, and you win at once!': 'आशा भी चली जाती है। अब सिर्फ़ आप बचे हैं और तुरंत जीत जाते हैं!',
  'But if the host removes Asha and only you are left, the game stops. Nobody wins.': 'पर अगर होस्ट आशा को निकाल दे और सिर्फ़ आप बचें, तो गेम रुक जाता है। कोई नहीं जीतता।',
  'No internet? You miss the fruits until you are back. After 90 seconds (60 if you play for coins) you are out.': 'इंटरनेट चला गया? लौटने तक फल छूटते रहेंगे। 90 सेकंड बाद (सिक्कों वाले गेम में 60) आप बाहर।',
  'Are only computer players left? Then the game ends, and nobody wins.': 'सिर्फ़ कंप्यूटर खिलाड़ी बचे? तो गेम ख़त्म, और कोई नहीं जीतता।',
  // a trick
  'A magnet was just here. So the next item is always a fruit: get ready to tap!': 'अभी चुंबक आया था। तो अगली चीज़ फल ही होगी: दबाने के लिए तैयार रहें!',
  'After a fruit look first: it can be a magnet. Better a bit later than slow for 2 items.': 'फल के बाद पहले देखें: चुंबक हो सकता है। थोड़ी देर करना 2 चीज़ों तक धीमे रहने से बेहतर है।',
};

export const P: Pattern[] = [[/^Item (\d+) \/ (\d+)$/, 'चीज़ $1 / $2']];
