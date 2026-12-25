// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Bluff together. Everyone is dealt some cards. You can see only your own, and nobody else’s.', 'नमस्ते! चलिए, ब्लफ़ खेलना सीखते हैं। सबको पत्ते बाँटे जाते हैं। आपको सिर्फ़ अपने पत्ते दिखते हैं, किसी और के नहीं।'],
    ['See the number next to each name? It tells you how many cards that player is still holding.', 'हर नाम के पास लिखा नंबर देखिए। उससे पता चलता है कि उस खिलाड़ी के हाथ में कितने पत्ते बाक़ी हैं।'],
    ['Your aim is to get rid of every card. Whoever empties their hand first is the winner!', 'आपको अपने सारे पत्ते निकालने हैं। जिसका हाथ सबसे पहले ख़ाली होगा, वही जीतेगा!'],
  ],
  turn: [
    ['Now your turn. You are opening a round, so put down one card or more. Here, your two Kings.', 'अब आपकी बारी। राउंड आप शुरू कर रहे हैं, तो एक या ज़्यादा पत्ते रखिए। जैसे यहाँ अपने दो बादशाह।'],
    ['First, touch each card that you want to put down. It gets picked.', 'सबसे पहले जो पत्ते रखने हैं, उन पर उँगली से टैप कीजिए। वे चुन लिए जाते हैं।'],
    ['Press Put down. Then you tell everyone what these cards are. You have Kings, so touch the K.', 'दो रखें दबाइए। फिर सबको बताना है कि ये क्या पत्ते हैं। आपके पास बादशाह हैं, तो के पर टैप कीजिए।'],
    ['The cards go face down. Everyone hears two Kings, but nobody sees them. You had five, now you have three.', 'पत्ते उलटे रखे जाते हैं। सब दो बादशाह सुनते हैं, पर देख कोई नहीं पाता। आपके पाँच पत्ते थे, अब तीन बचे।'],
  ],
  lie: [
    ['Now it is a King round. So everybody has to say Kings as well, or else pass.', 'अब यह बादशाह का राउंड चल रहा है। तो हर किसी को बादशाह ही बोलना होगा, नहीं तो पास करना होगा।'],
    ['Asha puts one card down and says one King. It really is one card. But nobody knows if it is a King.', 'आशा एक पत्ता रखकर एक बादशाह बोलती है। पत्ता सच में एक ही है। पर वह बादशाह है या नहीं, कोई नहीं जानता।'],
    ['Ravi passes. You have no King at all. No problem, because you are allowed to lie!', 'रवि पास कर देता है। आपके पास एक भी बादशाह नहीं। कोई बात नहीं, क्योंकि आप झूठ बोल सकते हैं!'],
    ['So pick any card you would like to throw away. Here, touch the nine.', 'तो जिस पत्ते को निकालना चाहें, उसे चुनिए। जैसे यहाँ नौ पर टैप कीजिए।'],
    ['You put the nine down and call it one King. That trick is the bluff! Three cards became two.', 'आपने नौ रखा और उसे एक बादशाह बता दिया। यही चाल ब्लफ़ कहलाती है! तीन पत्तों में से अब दो बचे।'],
  ],
  call: [
    ['Asha claims three Kings. But two Kings are the ones you put down, and there are only four altogether! Two and three would make five.', 'आशा कहती है तीन बादशाह। पर दो तो आपने रखे थे, और कुल बादशाह सिर्फ़ चार होते हैं! दो और तीन पाँच हो जाएँगे।'],
    ['So she must be lying. Press the Bluff! button, then pick one of her three cards.', 'मतलब वह पक्का झूठ बोल रही है। लाल ब्लफ़! बटन दबाइए, फिर उसके तीन पत्तों में से एक चुनिए।'],
    ['Touch one card and it flips over. It is a six, not a King. You caught her!', 'एक पत्ते पर टैप कीजिए, वह पलट जाता है। निकला छक्का, बादशाह नहीं। आपने आशा को पकड़ लिया!'],
    ['Whoever got caught lying picks up the whole pile. Asha had two, plus five more, makes seven cards.', 'जो झूठ बोलते पकड़ा जाए, पूरा ढेर उसे उठाना पड़ता है। आशा के पास दो थे, पाँच और आए, कुल सात पत्ते।'],
    ['Your guess was right, so the new round is yours. You may call any card you like.', 'आपका अंदाज़ा सही निकला, तो नया राउंड आप शुरू करेंगे। कोई भी पत्ता बोल सकते हैं।'],
  ],
  round: [
    ['Let’s see a full round. Ravi says one King. You think it is true, and you don’t feel like lying.', 'चलिए, एक पूरा राउंड देखते हैं। रवि एक बादशाह बोलता है। आपको यह सच लगता है, और आपका झूठ बोलने का मन नहीं।'],
    ['So simply press Pass. None of your cards go out, and Asha gets the turn.', 'तो बस पास दबा दीजिए। आपके पत्ते आपके पास ही रहेंगे, और बारी आशा की हो जाएगी।'],
    ['Asha passes as well. Now everyone after Ravi has passed, so this round ends.', 'आशा भी पास कर देती है। अब बाक़ी सबने पास कर दिया, इसलिए यह राउंड यहीं ख़त्म हो जाता है।'],
    ['The pile is set aside and nobody has to take it. Ravi played last, so he opens the next round.', 'ढेर किनारे हटा दिया जाता है, किसी को उठाना नहीं पड़ता। आख़िरी पत्ता रवि का था, तो अगला राउंड वही खोलेगा।'],
    ['But if Asha had played a card, the round would carry on, and you would get another turn.', 'पर अगर आशा पास करने के बजाय पत्ता रखती, तो राउंड चलता रहता और आपकी बारी दोबारा आती।'],
  ],
  caught: [
    ['Now what if you get caught? You put down a nine but called it one King. Four cards are lying there.', 'अब अगर आप पकड़े गए तो? आपने नौ रखा और एक बादशाह बोला। ढेर में चार पत्ते पड़े हैं।'],
    ['Ravi shouts Bluff! Your card is flipped, and everyone sees a nine. You are caught!', 'रवि ब्लफ़! बोल देता है। आपका पत्ता पलटा जाता है और सबको नौ दिखता है। आप पकड़े गए!'],
    ['So all four cards come to you. You had two, now you have six. Ravi opens the next round.', 'तो चारों पत्ते आपको उठाने पड़ते हैं। आपके पास दो थे, अब छह हो गए। अगला राउंड रवि शुरू करेगा।'],
  ],
  wrong: [
    ['What if your guess is wrong? Asha says one King, and you feel sure she is lying.', 'और अगर आपका अंदाज़ा ग़लत हो तो? आशा एक बादशाह बोलती है, और आपको लगता है कि वह झूठ बोल रही है।'],
    ['You press Bluff! and her card is turned up. Oh, it really is a King!', 'आप ब्लफ़! दबाते हैं और उसका पत्ता पलटा जाता है। अरे, यह तो सच में बादशाह निकला!'],
    ['She told the truth, so the pile is yours. Three cards you had, and three more, makes six.', 'उसने सच कहा था, तो ढेर आपको लेना होगा। आपके पास तीन थे, तीन और आए, कुल छह।'],
    ['And because Asha was right, she is the one who opens the next round.', 'और आशा सही निकली, इसलिए अगला राउंड वही शुरू करती है।'],
  ],
  one: [
    ['Now more than one card. Ravi says three Queens. Only he knows that two are Queens and one is a six.', 'अब एक से ज़्यादा पत्तों वाली बात। रवि तीन बेगम बोलता है। सिर्फ़ उसे पता है कि दो बेगम हैं और एक छक्का।'],
    ['You shout Bluff! but happen to touch a real Queen. So you lose the call. Your three cards become six.', 'आप ब्लफ़! बोलते हैं, पर टैप असली बेगम पर हो जाता है। आप हार गए। आपके तीन पत्ते बढ़कर छह हो गए।'],
    ['Had you touched the six, Ravi would be caught. He would take the pile and hold four cards.', 'अगर आप छक्के पर टैप करते, तो रवि पकड़ा जाता। ढेर वह उठाता और उसके पास चार पत्ते हो जाते।'],
    ['The host can also pick Show all. Then all three flip, and even one wrong card means caught.', 'होस्ट सब दिखाएँ भी चुन सकता है। तब तीनों पत्ते पलटते हैं, और एक भी ग़लत निकला तो पकड़े गए।'],
  ],
  last: [
    ['Now the last card. You have just one left, a nine. You put it down and call it one King.', 'अब आख़िरी पत्ते की बात। आपके पास बस एक नौ बचा है। आप उसे रखकर एक बादशाह बोलते हैं।'],
    ['Your hand is empty, but wait, you have not won yet! Others still get a chance to shout Bluff!', 'हाथ तो ख़ाली हो गया, पर रुकिए, आप अभी जीते नहीं! दूसरों के पास अब भी ब्लफ़! बोलने का मौक़ा है।'],
    ['Asha shouts it. You had lied, so you pick up the pile, three cards, and keep playing.', 'आशा बोल देती है। आपने झूठ कहा था, तो तीन पत्तों का ढेर आप उठाते हैं और खेल जारी रखते हैं।'],
    ['If that card had truly been a King, you would win. Then Asha would take the pile and have five.', 'अगर वह सच में बादशाह होता, तो आप जीत जाते। फिर ढेर आशा उठाती और उसके पाँच पत्ते होते।'],
    ['And if nobody shouts, and Asha plays her card or everyone passes, you are safely out and you win.', 'और अगर कोई न बोले, और आशा अपना पत्ता रख दे या सब पास कर दें, तो भी आप जीत गए।'],
  ],
  places: [
    ['Now, places. Your cards are gone first, so you win. The others keep playing for the other places.', 'अब नंबर की बात। आपके पत्ते सबसे पहले ख़त्म हुए, तो आप जीते। बाक़ी लोग अगली जगहों के लिए खेलते रहते हैं।'],
    ['Next Asha gets rid of her last cards, so she comes second.', 'फिर आशा भी अपने आख़िरी पत्ते निकाल देती है, तो वह दूसरे नंबर पर आई।'],
    ['Ravi is the only one still holding cards at the end, so he is the loser.', 'आख़िर में पत्ते सिर्फ़ रवि के हाथ में रह गए, इसलिए वह हार गया।'],
  ],
  when: [
    ['When can you shout? Asha put one card down. The turn is Ravi’s, but you can shout Bluff! right away.', 'ब्लफ़! कब बोल सकते हैं? आशा ने एक पत्ता रखा। बारी रवि की है, पर आप अभी तुरंत बोल सकते हैं।'],
    ['Anybody holding cards can shout, even if they passed. Whoever says it first is the one that counts.', 'जिसके हाथ में पत्ते हैं, वह बोल सकता है, चाहे पास कर चुका हो। जो सबसे पहले बोले, उसी की गिनती होती है।'],
    ['But once Ravi puts his cards down, Asha’s card is safe. It is too late to question it.', 'पर जैसे ही रवि ने पत्ता रख दिया, आशा का पत्ता बच जाता है। अब उस पर बोलने का वक़्त निकल गया।'],
    ['Now only Ravi’s cards can be challenged. It is always the latest cards that count.', 'अब सिर्फ़ रवि के पत्तों पर शक जता सकते हैं। हमेशा सबसे ताज़ा पत्ते ही पकड़े जा सकते हैं।'],
  ],
  two: [
    ['There is a limit too. You shouted Bluff! two times back to back, so your button gets locked.', 'एक रोक भी है। आपने लगातार दो बार ब्लफ़! बोला, इसलिए अब आपका बटन लॉक हो गया।'],
    ['When your turn comes, play or pass once. Then the button opens again.', 'अपनी बारी आने पर एक बार पत्ता चलिए या पास कीजिए। उसके बाद बटन फिर खुल जाता है।'],
    ['But when only two players still hold cards, there is no limit on shouting.', 'पर जब पत्ते सिर्फ़ दो खिलाड़ियों के पास बचे हों, तो जितनी बार चाहें ब्लफ़! बोल सकते हैं।'],
    ['Also, when somebody puts down their very last card, you can always shout.', 'और हाँ, जब कोई अपना बिल्कुल आख़िरी पत्ता रखे, तब आप हमेशा बोल सकते हैं।'],
  ],
  stop: [
    ['What if the host stops early? You are already out, so End game can be pressed, and you have won.', 'होस्ट बीच में गेम रोके तो? आपके पत्ते ख़त्म हो चुके हैं, तो होस्ट गेम ख़त्म करें दबा सकता है। आप जीत चुके।'],
    ['Others are ranked by what their cards are worth. Ace is one, Jack eleven, Queen twelve, King thirteen.', 'बाक़ी का नंबर बचे पत्तों की क़ीमत से तय होता है। इक्का एक, ग़ुलाम ग्यारह, बेगम बारह, बादशाह तेरह।'],
    ['A smaller total is better. Asha has twenty, so she is second. Ravi has twenty three, so he is last.', 'जिसका जोड़ कम, वह आगे। आशा के बीस हैं, तो वह दूसरी। रवि के तेईस हैं, तो वह आख़िरी।'],
    ['Same total means same place. The game also ends this way when only computer players have cards left.', 'जोड़ बराबर हो तो जगह भी एक ही। जब पत्ते सिर्फ़ कंप्यूटर खिलाड़ियों के पास बचें, तब भी गेम ऐसे ही ख़त्म होता है।'],
  ],
  time: [
    ['There can be a clock too. The host may give fifteen, thirty or forty five seconds a turn. With coins, it is always on.', 'घड़ी भी लग सकती है। होस्ट हर बारी के पंद्रह, तीस या पैंतालीस सेकंड रख सकता है। सिक्कों वाले गेम में घड़ी हमेशा चलती है।'],
    ['If you don’t move in time, the computer moves for you. Here it simply passes your turn.', 'अगर आपने समय पर चाल नहीं चली, तो कंप्यूटर आपकी तरफ़ से चलता है। यहाँ वह पास कर देता है।'],
    ['Miss it two times in a row, and you get just eight seconds, until you make a move yourself.', 'लगातार दो बार चूके, तो सिर्फ़ आठ सेकंड मिलेंगे, जब तक आप ख़ुद चाल न चलें।'],
  ],
  leave: [
    ['What if someone walks out? Asha has put down one card, holds two more, and then leaves.', 'कोई बीच में चला जाए तो? आशा ने एक पत्ता रखा, दो उसके हाथ में हैं, और वह गेम छोड़ देती है।'],
    ['Leaving means she loses. Her two cards are removed, and nobody can challenge her last card now.', 'छोड़ने का मतलब उसकी हार। उसके दो पत्ते भी हट जाते हैं, और उसके आख़िरी पत्ते पर अब कोई नहीं बोल सकता।'],
    ['The round does not stop. Ravi now has to put down cards and call them Kings.', 'राउंड रुकता नहीं। अब रवि को पत्ते रखकर उन्हें बादशाह ही बोलना होगा।'],
    ['And if Ravi leaves as well, you are the only one left with cards, so you win.', 'और अगर रवि भी चला जाए, तो पत्तों वाले सिर्फ़ आप बचे, इसलिए आप जीत गए।'],
  ],
  players: [
    ['How many can play? From two to eight. All fifty two cards are dealt, so four players get thirteen each. With three, one gets eighteen and two get seventeen.', 'दो से आठ लोग खेलते हैं। सारे बावन पत्ते बँटते हैं, तो चार खिलाड़ियों को तेरह-तेरह। तीन हों तो एक को अठारह और दो को सत्रह।'],
    ['The game itself chooses who begins. After that, turns go around the table.', 'पहले कौन चलेगा, यह गेम ख़ुद चुनता है। उसके बाद बारी टेबल पर घूमती जाती है।'],
    ['With six or more players, two packs are used, a hundred and four cards. The host may use two even with fewer people.', 'छह या ज़्यादा खिलाड़ी हों तो दो गड्डियाँ लगती हैं, यानी एक सौ चार पत्ते। कम लोगों में भी होस्ट दो रख सकता है।'],
    ['Remember, two packs means eight Kings instead of four. Think about that before shouting!', 'याद रखिए, दो गड्डियों में चार की जगह आठ बादशाह होते हैं। ब्लफ़! बोलने से पहले यह सोच लीजिए!'],
    ['There is also Pair up. Two people share a single hand. Both can see the cards, and either one can play.', 'जोड़ी बनाओ भी है। इसमें दो लोग एक ही हाथ से खेलते हैं। दोनों को पत्ते दिखते हैं और कोई भी चल सकता है।'],
  ],
  peek: [
    ['Now a secret look. The host can give each player one to three peeks. Asha says two Kings, and you are curious.', 'अब चुपके से झाँकने की बात। होस्ट सबको एक से तीन बार झाँकने दे सकता है। आशा ने दो बादशाह बोला, और आप जानना चाहते हैं।'],
    ['Press Peek and touch one of her cards. Only you can see it. It is an eight, so she is lying!', 'झाँकें दबाइए और उसके एक पत्ते पर टैप कीजिए। वह सिर्फ़ आपको दिखता है। निकला आठ, यानी वह झूठ बोल रही है!'],
    ['Now shout Bluff! and pick that very card. Asha is caught for sure.', 'अब ब्लफ़! बोलिए और वही पत्ता चुनिए। आशा पक्का पकड़ी जाएगी।'],
    ['But careful. If the card you peek at is a King, the other one may still be fake.', 'पर ध्यान रहे। झाँके हुए पत्ते में बादशाह दिखे, तब भी दूसरा पत्ता झूठा हो सकता है।'],
  ],
  shield: [
    ['Next, the shield. The host can give each player one to three. You want to lie safely with this nine.', 'अब शील्ड। होस्ट सबको एक से तीन शील्ड दे सकता है। आप इस नौ से बेफ़िक्र होकर झूठ बोलना चाहते हैं।'],
    ['Switch the shield on and then play the card. Now no one can shout Bluff! or peek at it.', 'पहले शील्ड चालू कीजिए, फिर पत्ता चलिए। अब इस पर कोई न ब्लफ़! बोल सकता है, न झाँक सकता है।'],
    ['A shield covers only one or two cards, and it can’t be used on your final cards.', 'शील्ड सिर्फ़ एक या दो पत्तों पर लगती है, और अपने आख़िरी पत्तों पर नहीं लग सकती।'],
  ],
  bet: [
    ['Now betting. In a coin game, the host can allow it. You bet a hundred coins that Asha is lying.', 'अब शर्त लगाने की बात। सिक्कों वाले गेम में होस्ट इसे चालू कर सकता है। आप सौ सिक्के लगाते हैं कि आशा झूठ बोल रही है।'],
    ['You guessed right, so Asha pays you a hundred. You now have six hundred, and she also takes the pile.', 'आप सही निकले, तो आशा आपको सौ सिक्के देती है। आपके हो गए छह सौ, और ढेर भी आशा ही उठाती है।'],
    ['Later you bet a hundred again, but this time her King is real. You pay her, and you are back to five hundred.', 'बाद में आप फिर सौ लगाते हैं, पर इस बार उसका बादशाह असली है। आप उसे सौ देते हैं और वापस पाँच सौ पर।'],
    ['A bet can’t be bigger than the stake. All the bet coins are settled together when the game is over.', 'शर्त दांव से बड़ी नहीं हो सकती। सारी शर्तों का हिसाब गेम ख़त्म होने पर एक साथ होता है।'],
  ],
  kismat: [
    ['Now Kismat. The game picks one lucky rank for the whole game. This time it is the seven.', 'अब क़िस्मत वाला नियम। गेम पूरे खेल के लिए एक लकी पत्ता चुनता है। इस बार वह सत्ता है।'],
    ['A seven can stand for any card. So a King with a seven makes two true Kings. That is honest!', 'सत्ता किसी भी पत्ते की जगह ले सकता है। तो एक बादशाह और एक सत्ता, दो सच्चे बादशाह हुए। यह झूठ नहीं है!'],
    ['Asha shouts Bluff! and turns up the seven. It counts as a King, so she takes the pile and has five cards.', 'आशा ब्लफ़! बोलती है और सत्ता पलटता है। वह बादशाह गिना जाता है, तो ढेर आशा लेती है और उसके पाँच पत्ते हो जाते हैं।'],
    ['That means eight cards can now work as a King, the four Kings and the four sevens.', 'मतलब अब आठ पत्ते बादशाह का काम कर सकते हैं, चार बादशाह और चार सत्ते।'],
  ],
  seedhi: [
    ['Now Seedhi, the stairs. Ravi said seven. You can say one step lower, the same, or one higher: six, seven or eight.', 'अब सीढ़ी वाला खेल। रवि ने सात बोला। आप एक नीचे, वही, या एक ऊपर बोल सकते हैं, यानी छह, सात या आठ।'],
    ['You hold an eight, so just say eight. No lie needed.', 'आपके पास अट्ठा है, तो आराम से आठ बोलिए। झूठ की ज़रूरत ही नहीं।'],
    ['The next count starts from your eight. So Asha can say seven, eight or nine.', 'अब गिनती आपके आठ से आगे चलती है। तो आशा सात, आठ या नौ बोल सकती है।'],
    ['The Ace comes right after the King. So once someone says King, you can say Queen, King or Ace.', 'बादशाह के ठीक बाद इक्का आता है। तो किसी के बादशाह बोलने पर आप बेगम, बादशाह या इक्का बोल सकते हैं।'],
  ],
  teams: [
    ['Now playing as teams, two against two. You and Ravi are the blue side, Asha and Meera the orange side.', 'अब टीम बनाकर, दो बनाम दो। आप और रवि नीली टीम में हैं, आशा और मीरा नारंगी टीम में।'],
    ['You and Ravi can see each other’s cards. The other side can’t see them.', 'आप और रवि एक दूसरे के पत्ते देख सकते हैं। सामने वाली टीम को वे नहीं दिखते।'],
    ['You can’t challenge your own partner. That is why the Bluff! button is missing right now.', 'अपने साथी के पत्ते पर आप ब्लफ़! नहीं बोल सकते। इसीलिए अभी वह बटन दिखाई नहीं दे रहा।'],
    ['A team wins when both of its players run out of cards first. Here you and Ravi are out, so you win!', 'जिस टीम के दोनों खिलाड़ियों के पत्ते पहले ख़त्म हों, वह जीतती है। यहाँ आप और रवि निपट गए, तो आप जीते!'],
    ['And if anyone leaves the game, their team loses straight away.', 'और अगर कोई खिलाड़ी गेम छोड़ दे, तो उसकी टीम उसी वक़्त हार जाती है।'],
  ],
  after: [
    ['After the game, everyone gets to see the lies that slipped through, like your nine called a King! The host can switch this off.', 'गेम के बाद सबको वे झूठ दिखते हैं जो पकड़े नहीं गए, जैसे आपका नौ, जिसे आपने बादशाह बताया था! होस्ट इसे बंद भी कर सकता है।'],
    ['The host can also switch on Saza. The player who came last gets a funny badge. This time it’s Ravi.', 'होस्ट सज़ा भी चालू कर सकता है। आख़िर में रहने वाले को एक मज़ेदार बैज मिलता है। इस बार रवि को।'],
    ['Since you won, you can change his badge. He has to wear it until he wins a game in this room.', 'आप जीते हैं, तो उसका बैज बदल सकते हैं। जब तक वह इस रूम में कोई गेम न जीते, उसे वह पहनना पड़ेगा।'],
  ],
};
export default talk;
