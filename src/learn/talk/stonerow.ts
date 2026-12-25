// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Row of Piles together. Coins are stacked in piles along one row, and each number tells how many coins are there.', 'नमस्ते! चलिए, सिक्कों के ढेर वाला खेल सीखते हैं। सिक्कों के ढेर एक कतार में लगे हैं, और हर नंबर बताता है कि उसमें कितने सिक्के हैं।'],
    ['You and Asha take turns picking piles. You always pick from the left end of the row.', 'आप और आशा बारी-बारी से ढेर उठाते हैं। उठाना हमेशा कतार की बाईं तरफ़ से होता है।'],
    ['When every pile is gone, count your coins. You have seventeen and Asha has sixteen, so you win.', 'जब सारे ढेर उठ जाएँ, तो सिक्के गिनिए। आपके सत्रह और आशा के सोलह, इसलिए आप जीते।'],
  ],
  turn: [
    ['It is your turn. The red bar shows your reach. You can take just the first pile, or the first two.', 'आपकी बारी है। लाल पट्टी बताती है कि आप कहाँ तक ले सकते हैं। बस पहला ढेर, या पहले दो।'],
    ['Tap the second pile, and both get selected. The button shows five and eight, which is thirteen coins.', 'दूसरे ढेर को दबाइए, तो दोनों चुन लिए जाते हैं। बटन दिखाता है, पाँच और आठ, कुल तेरह सिक्के।'],
    ['Press Take, and those thirteen coins are yours. Now Asha plays.', 'लो वाला बटन दबाइए, और तेरह सिक्के आपके। अब आशा की बारी है।'],
  ],
  limit: [
    ['Now the limit. It says how many piles you are allowed to take. When the game begins, it is two.', 'अब सीमा समझिए। यह बताती है कि आप कितने ढेर ले सकते हैं। खेल की शुरुआत में सीमा दो है।'],
    ['You take two piles, so two is now the biggest take. The limit is always double that, so it becomes four.', 'आपने दो ढेर लिए, तो अब तक का सबसे बड़ा दाँव दो हुआ। सीमा हमेशा उसकी दुगनी होती है, यानी चार।'],
    ['Asha takes only one pile. The limit still stays at four, because it never goes down.', 'आशा बस एक ढेर लेती है। फिर भी सीमा चार ही रहती है, क्योंकि वह कभी घटती नहीं।'],
    ['And the limit applies to everyone. So now you can take one, two, three or four piles.', 'और यह सीमा सब पर लागू है। तो अब आप एक, दो, तीन या चार ढेर ले सकते हैं।'],
  ],
  game: [
    ['Let’s play a small game of six piles. You go first, and the limit is two.', 'चलिए, छह ढेरों वाला छोटा खेल देखते हैं। पहले आपकी बारी है, और सीमा दो है।'],
    ['You take just one pile, worth five. Your biggest take is only one, so the limit stays two.', 'आपने बस एक ढेर लिया, पाँच सिक्के। दाँव एक ही था, इसलिए सीमा दो ही रही।'],
    ['Asha takes two piles and gets eleven. The limit grows, so you can now take all three that remain.', 'आशा दो ढेर लेकर ग्यारह पाती है। सीमा बढ़ गई, तो अब आप बचे हुए तीनों ले सकते हैं।'],
    ['You grab all three. Four, two and five give you eleven more.', 'आपने तीनों उठा लिए। चार, दो और पाँच, यानी ग्यारह और मिल गए।'],
    ['No piles remain, so the game ends. You have sixteen, the most, and you win!', 'कोई ढेर नहीं बचा, तो खेल ख़त्म। आपके सोलह सिक्के सबसे ज़्यादा हैं, आप जीत गए!'],
  ],
  gain: [
    ['Points are easy. Each coin you pick is one point. See, the first pile holds seven.', 'पॉइंट बहुत आसान हैं। जो भी सिक्का आप लें, वह एक पॉइंट। देखिए, पहले ढेर में सात हैं।'],
    ['You take that pile, and you get seven points.', 'आपने वह ढेर लिया, और आपको सात पॉइंट मिले।'],
    ['Asha takes two piles in the same turn. Both count, so four and nine give her thirteen.', 'आशा एक ही बारी में दो ढेर लेती है। दोनों गिने जाते हैं, चार और नौ, तेरह।'],
    ['You take the last three piles. Seven, three, two and six make eighteen in all.', 'आप आख़िरी तीन ढेर लेते हैं। सात, तीन, दो और छह, कुल अठारह।'],
    ['Nobody can ever steal your coins. Your total can only go up.', 'आपके सिक्के कोई नहीं छीन सकता। आपका जोड़ बस बढ़ता ही है।'],
  ],
  rich: [
    ['You take only two piles, but both are big ones. Eight and nine make seventeen.', 'आपने बस दो ढेर लिए, पर दोनों भारी। आठ और नौ, सत्रह।'],
    ['Asha takes four piles, but they are tiny. One, two, three and three make just nine.', 'आशा चार ढेर लेती है, पर सब छोटे। एक, दो, तीन और तीन, बस नौ।'],
    ['She has more piles, but you have more coins. Coins are what count, so you win!', 'ढेर उसके पास ज़्यादा हैं, पर सिक्के आपके ज़्यादा। गिनती सिक्कों की होती है, इसलिए आप जीते!'],
  ],
  greedy: [
    ['Careful now. You take two piles and get thirteen coins. It seems nice, but the limit jumps to four.', 'अब सावधान रहिए। आपने दो ढेर लेकर तेरह सिक्के पाए। अच्छा लगा, पर सीमा उछलकर चार हो गई।'],
    ['Because of that, Asha can sweep all four piles left, and collect twenty coins.', 'इसी वजह से आशा बचे हुए चारों ढेर समेट सकती है, और बीस सिक्के ले जाती है।'],
    ['So you lose. Had you taken only one pile, her limit would have stayed at two.', 'तो आप हार गए। अगर आपने एक ही ढेर लिया होता, तो आशा की सीमा दो ही रहती।'],
  ],
  equal: [
    ['You take two piles for twelve coins, and four piles are still left.', 'आप दो ढेर लेकर बारह सिक्के पाते हैं, और चार ढेर बाक़ी हैं।'],
    ['Asha takes all four of them, and she gets twelve as well.', 'आशा वे चारों ले लेती है, और उसके भी बारह होते हैं।'],
    ['You both have twelve, so you both come first. Nobody loses.', 'दोनों के बारह हैं, तो पहला नंबर दोनों का। कोई नहीं हारता।'],
  ],
  not: [
    ['Some things are not allowed. You can’t pick only the second pile. You must begin with the first one on the left.', 'कुछ चीज़ें मना हैं। सिर्फ़ दूसरा ढेर नहीं उठा सकते। शुरुआत सबसे बाएँ वाले ढेर से ही होगी।'],
    ['You also can’t take three right now. The limit is two, so the third pile is out of reach.', 'अभी तीन ढेर भी नहीं ले सकते। सीमा दो है, इसलिए तीसरा ढेर पहुँच से बाहर है।'],
    ['And you can’t skip your turn. You must take at least one pile, however small.', 'और बारी छोड़ी भी नहीं जा सकती। कम से कम एक ढेर लेना ही होगा, चाहे कितना भी छोटा हो।'],
  ],
  end: [
    ['Let’s see the ending. The biggest take was two, so your limit is four, but only three piles remain.', 'अब अंत देखिए। सबसे बड़ा दाँव दो था, तो सीमा चार बनती है, पर ढेर बस तीन बचे हैं।'],
    ['You take all three and reach twenty three. The row is empty, so the game ends right away.', 'आपने तीनों ले लिए और तेईस पर पहुँचे। कतार ख़ाली हो गई, तो खेल उसी पल ख़त्म।'],
    ['A game is just one row, with no more rounds. Whoever has the most coins wins.', 'एक कतार ही पूरा खेल है, आगे कोई राउंड नहीं। जिसके सिक्के ज़्यादा, वही जीता।'],
  ],
  trick: [
    ['Here is a smart trick. Behind two small piles sit two rich ones, nine and eight. One pile or two?', 'एक समझदारी की तरकीब देखिए। दो छोटे ढेरों के पीछे नौ और आठ वाले दो बड़े ढेर हैं। एक लें या दो?'],
    ['Take just one. Then the limit stays two, and Asha can’t reach the eight.', 'बस एक लीजिए। तब सीमा दो ही रहेगी, और आशा आठ वाले तक नहीं पहुँच पाएगी।'],
    ['Asha takes two piles and gets ten. Only two are left now, and you can take both.', 'आशा दो ढेर लेकर दस पाती है। अब दो ही बचे हैं, और आप दोनों ले सकते हैं।'],
    ['You take both of them, the eight included. That adds thirteen.', 'आपने दोनों उठा लिए, आठ वाला भी। तेरह और जुड़ गए।'],
    ['You win fifteen to ten. Had you taken two first, Asha would have got nine, eight and five, that is twenty two.', 'आप पंद्रह और दस से जीते। पहले दो लेते, तो आशा को नौ, आठ और पाँच, यानी बाईस मिलते।'],
  ],
  start: [
    ['Who goes first? In the very first game it is pure luck. The game chooses, and here it picked Asha.', 'पहले कौन चलेगा? पहले खेल में यह क़िस्मत पर है। गेम चुनता है, और यहाँ उसने आशा को चुना।'],
    ['When you play again, whoever had the fewest coins last time gets to start.', 'दोबारा खेलने पर, पिछली बार जिसके सिक्के सबसे कम थे, वह शुरू करता है।'],
  ],
  time: [
    ['A room may run a clock, giving fifteen, thirty or forty five seconds per turn.', 'रूम में घड़ी चल सकती है, हर बारी के पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If you don’t take in time, the game takes piles on your behalf, and the coins are still yours.', 'समय पर ढेर न लें, तो गेम आपकी तरफ़ से उठा लेता है, और सिक्के फिर भी आपके ही होते हैं।'],
    ['Miss two turns in a row, and you get only eight seconds until you play yourself again.', 'लगातार दो बारियाँ छूटीं, तो बस आठ सेकंड मिलेंगे, जब तक आप खुद न खेलें।'],
  ],
  leave: [
    ['In a two player game, if Asha leaves, you win at once, even if you have fewer coins.', 'दो खिलाड़ियों के खेल में आशा चली जाए, तो सिक्के कम होने पर भी आप तुरंत जीत जाते हैं।'],
    ['But if it is the host who removes Asha, the game just stops and there is no winner.', 'पर अगर होस्ट आशा को हटाए, तो खेल रुक जाता है और कोई विजेता नहीं होता।'],
    ['With three players, if Asha leaves, you and Ravi continue on the same row.', 'तीन खिलाड़ी हों और आशा चली जाए, तो आप और रवि उसी कतार पर खेल जारी रखते हैं।'],
    ['In the end Asha still has the most coins. But because she left, she is placed last.', 'आख़िर में सिक्के अब भी आशा के सबसे ज़्यादा हैं। पर वह खेल छोड़ गई, इसलिए सबसे पीछे रही।'],
  ],
  three: [
    ['With three players the turns go you, then Asha, then Ravi, and back to you.', 'तीन खिलाड़ी हों तो बारी आपकी, फिर आशा की, फिर रवि की, और फिर आपकी।'],
    ['You took one pile and Asha took two. Double that is four, so Ravi may take four.', 'आपने एक ढेर लिया और आशा ने दो। दो की दुगनी चार, तो रवि चार ढेर ले सकता है।'],
    ['Ravi takes four piles and gets fifteen. Just one pile is left for you.', 'रवि चार ढेर लेकर पंद्रह पाता है। आपके लिए बस एक ढेर बचा।'],
    ['Ravi comes first with fifteen. You and Asha have fourteen each, so you both share second place.', 'रवि पंद्रह सिक्कों से पहले नंबर पर। आपके और आशा के चौदह-चौदह, तो दूसरा नंबर दोनों का।'],
    ['With four players, Meera plays after Ravi. The row empties quickly, so each gets only a few turns.', 'चार खिलाड़ी हों तो रवि के बाद मीरा खेलती है। कतार जल्दी ख़ाली होती है, इसलिए बारियाँ थोड़ी ही मिलती हैं।'],
  ],
  room: [
    ['A row can hold eight, ten or twelve piles, mostly ten. On a small screen it continues onto a second line.', 'कतार में आठ, दस या बारह ढेर हो सकते हैं, ज़्यादातर दस। छोटी स्क्रीन पर कतार अगली लाइन में चली जाती है।'],
    ['Piles hold one to nine coins. Or choose big piles with one to twenty coins, like the ones here.', 'ढेर में एक से नौ सिक्के होते हैं। या बड़े ढेर चुनिए, एक से बीस सिक्कों वाले, जैसे यहाँ हैं।'],
  ],
};
export default talk;
