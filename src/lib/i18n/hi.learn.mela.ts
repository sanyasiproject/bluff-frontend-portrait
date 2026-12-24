import type { Dict, Pattern } from './types';

// Mela Maidan's samples
export const D: Dict = {
  'Open stalls on plots with coins. The most coins under your stalls wins.': 'सिक्कों वाले प्लॉट पर दुकान खोलो। जिसकी दुकानों के सिक्के सबसे ज़्यादा, वह जीता।',
  'Coins under the stalls': 'दुकानों के सिक्के',
  Coins: 'सिक्के',
  'Own coins': 'हर एक के सिक्के',
  'Other rules the host can pick': 'होस्ट के चुने दूसरे नियम',
  // under the map
  'Touches 2 plots': '2 प्लॉट से सटा है',
  'Touches 8 plots': '8 प्लॉट से सटा है',
  'No path': 'कोई रास्ता नहीं',
  'Your turn': 'आपकी बारी',
  'Game over': 'गेम ख़त्म',
  '🪙 Start coins': '🪙 शुरू के सिक्के',
  '⏭️ No open plot for you': '⏭️ आपके लिए कोई खुला प्लॉट नहीं',
  '⏱️ 1 second left': '⏱️ 1 सेकंड बचा',
  '👋 Ravi left': '👋 रवि गया',
  '4 coins = 4 points': '4 सिक्के = 4 पॉइंट',
  'Asha’s turn': 'आशा की बारी',
  'Ravi’s turn': 'रवि की बारी',
  'Meera’s turn': 'मीरा की बारी',
  // the most coins wins
  'The most coins wins': 'सबसे ज़्यादा सिक्के वाला जीतता है',
  'This is a fair. Every circle is a plot. Its number says how many coins are there.': 'यह मेला है। हर गोला एक प्लॉट है। उसका नंबर बताता है कि वहाँ कितने सिक्के हैं।',
  'You open a stall on a plot. Now its 4 coins are yours. Every coin is 1 point.': 'आप एक प्लॉट पर दुकान खोलते हैं। अब उसके 4 सिक्के आपके। हर सिक्का 1 पॉइंट है।',
  'Asha opens a stall too. A plot can have only 1 stall.': 'आशा भी दुकान खोलती है। एक प्लॉट पर एक ही दुकान हो सकती है।',
  'At the end the coins under your stalls are added. The most coins wins. Here that is you.': 'आख़िर में आपकी दुकानों के सिक्के जुड़ते हैं। जिसके सबसे ज़्यादा, वह जीता। यहाँ आप जीते।',
  // touch
  'Plots that touch': 'सटे हुए प्लॉट',
  'The lines are paths. Two plots touch when a path joins them. This plot touches 2 others.': 'लाइनें रास्ते हैं। रास्ते से जुड़े दो प्लॉट सटे हुए कहलाते हैं। यह प्लॉट 2 प्लॉट से सटा है।',
  'This one has 8 paths, so it touches 8 plots.': 'इसके 8 रास्ते हैं, तो यह 8 प्लॉट से सटा है।',
  'These two are close, but no path joins them. So they do not touch.': 'ये दोनों पास हैं, पर बीच में रास्ता नहीं है। तो ये सटे हुए नहीं हैं।',
  // closed
  'Never next to a rival’s stall': 'विरोधी की दुकान से सटकर नहीं',
  'The main rule: you may not open a stall on a plot that touches a rival’s stall.': 'सबसे ज़रूरी नियम: जो प्लॉट विरोधी की दुकान से सटा है, वहाँ आप दुकान नहीं खोल सकते।',
  'So the 4 plots with ✕ are closed for you. The plots with a gold ring are open.': 'तो ✕ वाले 4 प्लॉट आपके लिए बंद हैं। सुनहरे घेरे वाले प्लॉट खुले हैं।',
  'Your own stalls may touch each other. You get the coins, but nothing extra for touching.': 'आपकी अपनी दुकानें सट सकती हैं। सिक्के मिलते हैं, पर सटने का कुछ अलग से नहीं।',
  'It is the same for Asha: plots that touch your stalls are closed for her.': 'आशा के लिए भी यही है: आपकी दुकानों से सटे प्लॉट उसके लिए बंद हैं।',
  // a turn
  'It is your turn: you must open one stall. The plots with a gold ring are open for you.': 'आपकी बारी: एक दुकान खोलनी ही है। सुनहरे घेरे वाले प्लॉट आपके लिए खुले हैं।',
  'Tap one. Below you see its coins. ✕ marks the plots it closes for Asha.': 'एक पर टैप करो। नीचे उसके सिक्के दिखते हैं। ✕ उन प्लॉट पर, जो आशा के लिए बंद होंगे।',
  'You may tap other plots too, to compare. This one has 4 coins: better!': 'दूसरे प्लॉट भी टैप करके देखो। इसमें 4 सिक्के हैं: ज़्यादा अच्छा!',
  'Press “Open stall”, or tap the plot again. The 4 coins are yours.': '“दुकान खोलो” दबाओ, या प्लॉट पर फिर से टैप करो। 4 सिक्के आपके।',
  'Then Asha opens one. Everyone opens 1 stall in a turn, and stalls never move.': 'फिर आशा एक खोलती है। एक बारी में 1 ही दुकान खुलती है, और दुकान कभी हटती नहीं।',
  // points
  'Only coins give points. You open a stall on 2 coins.': 'पॉइंट सिर्फ़ सिक्कों से मिलते हैं। आप 2 सिक्कों पर दुकान खोलते हैं।',
  'Asha opens one on 3 coins: 3 points for her.': 'आशा 3 सिक्कों पर खोलती है: उसे 3 पॉइंट।',
  'Your next stall has 4 coins. The coins of all your stalls are added.': 'आपकी अगली दुकान में 4 सिक्के हैं। आपकी सब दुकानों के सिक्के जुड़ते हैं।',
  'Empty plots give points to nobody. So look for many coins, and for many stalls.': 'ख़ाली प्लॉट से किसी को पॉइंट नहीं। तो ज़्यादा सिक्के देखो, और ज़्यादा दुकानें खोलो।',
  // close plots
  'Close plots for your rival': 'विरोधी के लिए प्लॉट बंद करो',
  'This plot has only 2 coins, but it touches 8 plots. It closes all 8 for Asha.': 'इस प्लॉट में सिर्फ़ 2 सिक्के हैं, पर यह 8 प्लॉट से सटा है। आशा के लिए सब 8 बंद!',
  'You open a stall there. Now Asha can open one only on these 3 plots.': 'आप वहाँ दुकान खोलते हैं। अब आशा सिर्फ़ इन 3 प्लॉट पर खोल सकती है।',
  'Asha takes the 4 coins.': 'आशा 4 सिक्के लेती है।',
  'These 5 plots are safe. Asha can never open there, and they wait for you with 10 coins.': 'ये 5 प्लॉट पक्के आपके हैं। आशा यहाँ कभी नहीं खोल सकती, और इनमें 10 सिक्के हैं।',
  // the swap
  '2 players: the swap': '2 खिलाड़ी: अदला-बदली',
  'With 2 players the first stall can be too good. Asha starts, and hers closes 8 plots for you.': '2 खिलाड़ी हों तो पहली दुकान बहुत अच्छी हो सकती है। आशा की दुकान आपके 8 प्लॉट बंद करती है।',
  'Only now, in your first turn, you may press “Swap”. Asha’s stall and coins are yours!': 'सिर्फ़ अभी, अपनी पहली बारी में, आप “अदला-बदली” दबा सकते हैं। आशा की दुकान और सिक्के आपके!',
  'That was your turn. Now Asha opens a new stall. There is no second swap.': 'यह आपकी बारी थी। अब आशा नई दुकान खोलती है। दूसरी अदला-बदली नहीं होती।',
  'If you start, Asha may swap too. That is the only way to lose coins.': 'आप शुरू करें तो आशा भी अदला-बदली कर सकती है। सिक्के सिर्फ़ ऐसे ही घटते हैं।',
  'So start with a plot that is not too good. Then Asha will not want to swap.': 'तो ऐसे प्लॉट से शुरू करो जो बहुत अच्छा न हो। तब आशा अदला-बदली नहीं चाहेगी।',
  // the best plot
  'Which plot is the best?': 'सबसे अच्छा प्लॉट कौन सा?',
  'You have 6 coins each. You can take 3 here, or only 1 there. What is better?': 'दोनों के पास 6 सिक्के हैं। आप यहाँ 3 ले सकते हैं, या वहाँ सिर्फ़ 1। क्या ज़्यादा अच्छा है?',
  'With the 3 first, Asha still gets 2, 1 and 1. You get nothing more and lose 9 to 10.': 'पहले 3 लिए, तो आशा को अब भी 2, 1 और 1 मिलते हैं। आपको और कुछ नहीं। आपके 9, आशा के 10: आप हारे।',
  'So take the 1 first. It touches the plot with 2 coins: now that one is closed for Asha.': 'तो पहले 1 लो। यह 2 सिक्कों वाले प्लॉट से सटा है: अब वह आशा के लिए बंद है।',
  'The 3 coins can wait. They touch your stall, so Asha can’t take them.': '3 सिक्के रुक सकते हैं। वे आपकी दुकान से सटे हैं, तो आशा उन्हें नहीं ले सकती।',
  'Now you take the 3, and you win 10 to 7.': 'अब आप 3 लेते हैं। आपके 10, आशा के 7: आप जीते।',
  // start coins
  '3 or more players: start coins': '3 या ज़्यादा खिलाड़ी: शुरू के सिक्के',
  'With 3 or more players there is no swap. The one who starts can pick the best plot.': '3 या ज़्यादा खिलाड़ी हों तो अदला-बदली नहीं होती। शुरू करने वाला सबसे अच्छा प्लॉट चुन सकता है।',
  'So the others get coins at the start: 1 for the second player, 2 for the third.': 'तो बाक़ी को शुरू में सिक्के मिलते हैं: दूसरे खिलाड़ी को 1, तीसरे को 2।',
  'These coins count until the end. You start and open a stall on 4 coins.': 'ये सिक्के आख़िर तक गिने जाते हैं। आप शुरू करते हैं और 4 सिक्कों पर दुकान खोलते हैं।',
  'Asha and Ravi take 3 coins each. Their start coins are added.': 'आशा और रवि, दोनों 3 सिक्के लेते हैं। उनके शुरू के सिक्के भी जुड़ते हैं।',
  'With 4 or 5 players and in 2 vs 2: 1 coin for the second, 2 for everyone after.': '4 या 5 खिलाड़ी हों, या 2 बनाम 2: दूसरे को 1 सिक्का, उसके बाद सबको 2।',
  // skipped
  'No open plot for you': 'आपके लिए कोई खुला प्लॉट नहीं',
  'Your turn, but every empty plot touches a stall of Asha. No plot is open for you.': 'आपकी बारी है, पर हर ख़ाली प्लॉट आशा की दुकान से सटा है। आपके लिए कुछ खुला नहीं।',
  'Then your turn is skipped. Asha opens one more stall.': 'तब आपकी बारी छूट जाती है। आशा एक और दुकान खोलती है।',
  'You are skipped again. Stalls never go away, so a closed plot never opens again.': 'आपकी बारी फिर छूटी। दुकानें हटती नहीं, तो बंद प्लॉट फिर कभी नहीं खुलता।',
  // the end
  'This plot touches your stall and Asha’s stall. It is closed for both, so it is dark.': 'यह प्लॉट आपकी और आशा की दुकान से सटा है। दोनों के लिए बंद है, इसलिए गहरा है।',
  'You take the last open plot.': 'आप आख़िरी खुला प्लॉट लेते हैं।',
  'Now nobody can open a stall: the game ends. Dark plots count for nobody. You win 10 to 7.': 'अब कोई दुकान नहीं खोल सकता: गेम ख़त्म। गहरे प्लॉट किसी के नहीं। आपके 10, आशा के 7: आप जीते।',
  'The game is over and you both have 8 coins. Then you both win and share the first place.': 'गेम ख़त्म, और दोनों के पास 8 सिक्के हैं। तो दोनों जीते, दोनों पहले नंबर पर।',
  // time, leaving
  'You did not open a stall in time. Then the game opens one for you, here on 4 coins.': 'आपने समय पर दुकान नहीं खोली। तो गेम आपके लिए एक खोल देता है, यहाँ 4 सिक्कों पर।',
  '3 people play. Ravi has the most coins, but now he leaves.': '3 लोग खेल रहे हैं। रवि के सिक्के सबसे ज़्यादा हैं, पर अब वह चला जाता है।',
  'Ravi’s stall stays and still closes plots. But he opens no more and ends behind all who stay.': 'रवि की दुकान रहती है और प्लॉट बंद रखती है। पर वह और नहीं खोलता, और रुकने वालों से पीछे रहता है।',
  'You and Asha play on.': 'आप और आशा खेलते रहते हैं।',
  'If Asha leaves too, the game ends at once. The last one who stays wins.': 'आशा भी चली जाए तो गेम तुरंत ख़त्म। जो आख़िर तक रुका, वह जीता।',
  // 2 to 5 players
  'Every game has a new fair. With 2 players it has 16 plots.': 'हर गेम में नया मेला होता है। 2 खिलाड़ी हों तो 16 प्लॉट होते हैं।',
  'With 3 players it is bigger: 21 plots. Now the stalls of 2 rivals close plots for you.': '3 खिलाड़ी हों तो मेला बड़ा है: 21 प्लॉट। अब 2 विरोधियों की दुकानें आपके प्लॉट बंद करती हैं।',
  'With 4 players it has 28 plots.': '4 खिलाड़ी हों तो 28 प्लॉट।',
  'With 5 players it has 35 plots. You play one after the other, round and round.': '5 खिलाड़ी हों तो 35 प्लॉट। सब बारी बारी से खेलते हैं, और फिर शुरू से।',
  'Luck picks who starts. If you play again, the one who was last starts.': 'कौन शुरू करेगा, यह क़िस्मत से तय होता है। दोबारा खेलें तो जो सबसे पीछे था, वह शुरू करता है।',
  // teams
  'You and Ravi are a team, Asha and Meera the other. A team’s coins are added, start coins too.': 'आप और रवि एक टीम हैं, आशा और मीरा दूसरी। टीम के सिक्के जुड़ते हैं, शुरू वाले भी।',
  'Ravi’s stall never closes a plot for you. You open one right beside his.': 'रवि की दुकान आपका कोई प्लॉट बंद नहीं करती। आप उससे सटकर दुकान खोलते हैं।',
  'In the game both partners have one colour. Your own stalls have a white dot.': 'गेम में दोनों साथियों का एक ही रंग होता है। आपकी अपनी दुकानों पर सफ़ेद बिंदी होती है।',
  'The team with more coins wins. With equal coins both teams share the first place.': 'जिस टीम के सिक्के ज़्यादा, वह जीती। बराबर हों तो दोनों टीमें पहले नंबर पर।',
  'If Ravi leaves, you play on alone and his stalls stay. If you leave too, your team loses.': 'रवि चला जाए तो आप अकेले खेलते हैं और उसकी दुकानें रहती हैं। आप भी चले जाएँ तो टीम हार जाती है।',
  // Bikhre, Ek Rang
  'Bikhre: your own stalls apart': 'बिखरे: अपनी दुकानें दूर दूर',
  'The rule of the room can be Bikhre. Then your own stalls may not touch each other.': 'रूम का नियम बिखरे हो सकता है। तब आपकी अपनी दुकानें आपस में सटी नहीं हो सकतीं।',
  'But stalls of two players may touch. Asha opens one right beside yours.': 'पर दो खिलाड़ियों की दुकानें सट सकती हैं। आशा आपकी दुकान से सटकर खोलती है।',
  'So your stall closes plots only for you. The red ✕ marks them: here 7. Not good!': 'तो आपकी दुकान सिर्फ़ आपके प्लॉट बंद करती है। लाल ✕ उन पर है: यहाँ 7। अच्छा नहीं!',
  'Better take a plot that touches few others. This one has 3 coins and closes only 2.': 'ऐसा प्लॉट लो जो कम प्लॉट से सटा हो। इसमें 3 सिक्के हैं और यह सिर्फ़ 2 बंद करता है।',
  'Ek Rang: no stalls touch': 'एक रंग: कोई दुकान सटी नहीं',
  'With the rule Ek Rang no two stalls may touch, not even your own.': 'एक रंग नियम में कोई दो दुकानें सटी नहीं हो सकतीं, आपकी अपनी भी नहीं।',
  'Every stall closes all plots round it, for everyone. They are dark at once.': 'हर दुकान अपने आसपास के सब प्लॉट सबके लिए बंद करती है। वे तुरंत गहरे हो जाते हैं।',
  'You take 3 coins, then Asha takes 3 too.': 'आप 3 सिक्के लेते हैं, फिर आशा भी 3 लेती है।',
  'You take the last open plot. All others are dark: the end. You win 8 to 6.': 'आप आख़िरी खुला प्लॉट लेते हैं। बाक़ी सब गहरे हैं: गेम ख़त्म। आपके 8, आशा के 6: आप जीते।',
};

export const P: Pattern[] = [
  // sums only: digits and signs
  [/^Asha: ([\d +−=]+)$/, 'आशा: $1'],
  [/^Ravi: ([\d +−=]+)$/, 'रवि: $1'],
  [/^You and Ravi: ([\d +−=]+)$/, 'आप और रवि: $1'],
  [/^Asha and Meera: ([\d +−=]+)$/, 'आशा और मीरा: $1'],
  [/^🎪 (\d+) plots$/, '🎪 $1 प्लॉट'],
  [/^The room can have a clock for every turn: (\d+), (\d+) or (\d+) seconds\.$/, 'रूम में हर बारी के लिए घड़ी हो सकती है: $1, $2 या $3 सेकंड।'],
  [/^Late (\d+) times in a row\? Then you get only (\d+) seconds, until you play again\.$/, 'लगातार $1 बार देर? तो आपको सिर्फ़ $2 सेकंड मिलते हैं, जब तक आप फिर से नहीं खेलते।'],
];
