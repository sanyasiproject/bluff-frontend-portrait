// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Crazy Seven together. Everybody gets seven cards. One card is put face up, and the rest form a face down deck.', 'नमस्ते! चलिए, क्रेज़ी सेवन खेलना सीखते हैं। सबको सात पत्ते मिलते हैं। एक पत्ता खुला रखा जाता है, बाक़ी उलटी गड्डी बनते हैं।'],
    ['Look next to each name. That number tells you how many cards that player is still holding.', 'हर नाम के पास देखिए। वहाँ लिखा नंबर बताता है कि उस खिलाड़ी के हाथ में कितने पत्ते बचे हैं।'],
    ['You put your cards on the open card, one at a time. Whoever empties their hand first is the winner!', 'आप खुले पत्ते पर अपने पत्ते एक-एक करके रखते हैं। जिसका हाथ सबसे पहले ख़ाली हो, वही जीतता है!'],
  ],
  turn: [
    ['Your turn now. The open card is the five of hearts, so you need a heart, or any other five.', 'अब आपकी बारी है। खुला पत्ता पान का पंजा है, तो आपको कोई पान या कोई दूसरा पंजा चाहिए।'],
    ['The two and nine of hearts match the suit. The five of clubs matches the number. The king of diamonds is red, but it won’t work.', 'पान की दुक्की और नहला रंग से मिलते हैं। चिड़ी का पंजा नंबर से। ईंट का बादशाह लाल है, पर नहीं चलेगा।'],
    ['Tap the nine of hearts and it goes on top. Only one card per turn, so your four cards become three.', 'पान के नहले पर टैप कीजिए, वह ऊपर पहुँच जाता है। एक बारी में एक ही पत्ता, तो चार से तीन पत्ते रह गए।'],
    ['Now a heart or a nine can be played. Asha puts the nine of clubs, same number with a different suit.', 'अब पान या नहला चल सकता है। आशा चिड़ी का नहला रखती है, नंबर वही पर रंग अलग।'],
    ['So Ravi now needs a club or a nine. The game keeps going round like this.', 'तो अब रवि को चिड़ी या नहला चाहिए। खेल इसी तरह घूमता रहता है।'],
  ],
  none: [
    ['What if nothing fits? The open card is the nine of spades, and you have no spade and no nine.', 'अगर कोई पत्ता न मिले तो? खुला पत्ता हुकुम का नहला है, और आपके पास न हुकुम है, न नहला।'],
    ['So the game draws one card from the deck for you. It is the four of spades, and now you hold four cards.', 'तब गेम गड्डी से आपके लिए एक पत्ता उठाता है। वह हुकुम का चौका है, और अब आपके पास चार पत्ते हैं।'],
    ['It matches! So you have to play it right now, and you are back to three cards.', 'यह मिल गया! तो इसे अभी चलना पड़ेगा, और आपके पत्ते फिर तीन रह गए।'],
    ['If the new card doesn’t match, it stays in your hand and your turn ends.', 'अगर उठाया हुआ पत्ता न मिले, तो वह आपके हाथ में रहता है और बारी ख़त्म।'],
  ],
  last: [
    ['Now remember this. You hold two cards, and after playing one you will be left with just one.', 'अब यह याद रखिए। आपके पास दो पत्ते हैं, और एक चलने के बाद बस एक बचेगा।'],
    ['So first press the Last card button. That way everyone knows you are down to one.', 'इसलिए पहले आख़िरी पत्ता वाला बटन दबाइए। इससे सबको पता चल जाता है।'],
    ['After that, play your card. Now you have only one left.', 'उसके बाद अपना पत्ता चलिए। अब आपके पास सिर्फ़ एक बचा।'],
    ['Asha and Ravi also play hearts. Your turn comes, and your two of hearts fits perfectly!', 'आशा और रवि भी पान ही चलते हैं। आपकी बारी आई, और आपकी पान की दुक्की बिल्कुल ठीक बैठती है!'],
    ['You play it, your hand is empty, and you have won!', 'आपने वह चल दिया, हाथ ख़ाली, और आप जीत गए!'],
  ],
  seven: [
    ['Now the special seven. Your seven of hearts fits on the five of hearts. A seven has to match like any other card.', 'अब ख़ास सत्ता। आपका पान का सत्ता पान के पंजे पर बैठता है। सत्ते को भी बाक़ी पत्तों की तरह मिलना पड़ता है।'],
    ['You play your seven, and now Asha is forced to pick up two cards.', 'आपने सत्ता चला, और अब आशा को मजबूरन दो पत्ते उठाने पड़ेंगे।'],
    ['She takes the two cards and also loses her turn, so she has five now. Ravi plays next.', 'वह दो पत्ते उठाती है और उसकी बारी भी जाती है। अब उसके पाँच हैं। अगली चाल रवि की।'],
    ['If a seven comes at you and you have none, tap the deck or Pick two. All the cards come together.', 'आप पर सत्ता आए और आपके पास सत्ता न हो, तो गड्डी या दो उठाएँ दबाइए। सारे पत्ते एक साथ आ जाते हैं।'],
    ['And if a seven is your very last card, you win immediately and nobody has to pick anything.', 'और अगर सत्ता ही आपका आख़िरी पत्ता है, तो आप उसी पल जीत जाते हैं, किसी को कुछ नहीं उठाना पड़ता।'],
  ],
  stack: [
    ['Now, Ravi plays a seven at you, so you should pick two. But wait, you have a seven too!', 'अब रवि ने आप पर सत्ता चला, तो आपको दो उठाने थे। पर रुकिए, आपके पास भी सत्ता है!'],
    ['Play it, any suit is fine. You pick nothing, and the burden grows. Asha now has to take four.', 'उसे चल दीजिए, रंग कोई भी हो। आपको कुछ नहीं उठाना, बोझ बढ़ जाता है। अब आशा को चार उठाने हैं।'],
    ['Asha has no seven, so she picks up all four cards, and her turn is gone. Now she holds seven.', 'आशा के पास सत्ता नहीं है, तो वह चारों पत्ते उठाती है और बारी भी गई। अब उसके सात पत्ते हैं।'],
    ['If Asha also had a seven, then Ravi would need to pick six. Each seven adds two more.', 'अगर आशा के पास भी सत्ता होता, तो रवि को छह उठाने पड़ते। हर सत्ता दो और जोड़ता है।'],
    ['The host can switch this off. Then your own seven can’t save you, and you pick two right away.', 'होस्ट इसे बंद कर सकता है। तब आपका सत्ता बचा नहीं पाता, और आपको तुरंत दो उठाने पड़ते हैं।'],
  ],
  forgot: [
    ['Oh, you are down to one card but forgot to say Last card. Press it quickly, before anyone else moves.', 'अरे, एक पत्ता बचा है पर आप आख़िरी पत्ता बोलना भूल गए। किसी के चलने से पहले जल्दी बटन दबाइए।'],
    ['Too late now. Asha has already played, so you are caught.', 'अब देर हो गई। आशा पत्ता चल चुकी है, तो आप पकड़े गए।'],
    ['As a penalty, in your next turn you pick one card and can’t play, so you hold two.', 'सज़ा में अपनी अगली बारी पर आप एक पत्ता उठाते हैं और कुछ नहीं चलते। अब आपके दो पत्ते।'],
    ['And if Ravi throws a seven before that, you pick three: one for forgetting and two for the seven.', 'और अगर उससे पहले रवि सत्ता चल दे, तो तीन उठाने होंगे। एक भूलने का और दो सत्ते के।'],
    ['You said it earlier, but then got a new card? Then you must say it again before playing.', 'पहले बोल चुके थे, पर फिर नया पत्ता आ गया? तो चलने से पहले दोबारा बोलना पड़ेगा।'],
  ],
  places: [
    ['Now let’s see the places. You play your final card, so you win and the game stops right there.', 'अब देखिए जगह कैसे तय होती है। आपने आख़िरी पत्ता चला, आप जीते, और गेम वहीं ख़त्म।'],
    ['The rest are ranked by their leftover cards. Asha holds a five, a two and a king, adding up to twenty.', 'बाक़ी की जगह बचे पत्तों से तय होती है। आशा के पास पंजा, दुक्की और बादशाह हैं, कुल बीस।'],
    ['A smaller total is better, so Asha comes second. Ravi’s queen and jack make twenty three, the highest, so he loses.', 'कम जोड़ अच्छा है, इसलिए आशा दूसरी रही। रवि की बेगम और गुलाम के तेईस, सबसे ज़्यादा, तो वह हारा।'],
    ['If two totals are equal, they share that place. But if it is the last place, both of them lose.', 'दो लोगों का जोड़ बराबर हो, तो जगह एक ही मिलती है। पर अगर वह आख़िरी जगह है, तो दोनों हारते हैं।'],
    ['So get rid of kings, queens and jacks early. They hurt you the most when someone else wins.', 'इसलिए बादशाह, बेगम और गुलाम जल्दी निकाल दीजिए। कोई और जीते तो यही सबसे भारी पड़ते हैं।'],
  ],
  picks: [
    ['The host may allow up to seven picks in one turn. Suppose it is set to three, and nothing you hold fits.', 'होस्ट एक बारी में सात तक पत्ते उठाने दे सकता है। मान लीजिए तीन रखे हैं, और आपका कोई पत्ता नहीं मिलता।'],
    ['The first card arrives on its own, the six of hearts. Now you can tap the deck again, or press Pass.', 'पहला पत्ता खुद आ जाता है, पान का छक्का। अब आप गड्डी पर फिर टैप कीजिए, या पास दबाइए।'],
    ['You tap again and get the ten of diamonds. That does not fit either, so now you hold five.', 'आपने फिर टैप किया, ईंट का दहला आया। यह भी नहीं मिलता, तो अब आपके पाँच पत्ते हैं।'],
    ['The third one is the four of spades, and it fits. Since this was your last pick, you must play it.', 'तीसरा पत्ता हुकुम का चौका है, और यह मिलता है। यह आख़िरी मौक़ा था, तो इसे चलना ही होगा।'],
    ['You are also allowed to draw even when you already hold a card that fits.', 'हाथ में चलने लायक पत्ता हो, तब भी आप चाहें तो गड्डी से उठा सकते हैं।'],
  ],
  deck: [
    ['What if the deck runs out? Asha has to draw, but there is nothing left to draw.', 'गड्डी ख़त्म हो जाए तो? आशा को पत्ता उठाना है, पर गड्डी में कुछ बचा नहीं।'],
    ['The top open card stays where it is. All the cards below it are shuffled into a fresh deck.', 'ऊपर वाला खुला पत्ता वहीं रहता है। उसके नीचे के सारे पत्ते मिलाकर नई गड्डी बन जाती है।'],
    ['Now Asha can draw her card, and the game simply carries on.', 'अब आशा अपना पत्ता उठा सकती है, और खेल आगे चलता रहता है।'],
    ['If nobody at all can play or draw, then whoever holds the fewest cards wins.', 'अगर कोई भी न पत्ता चल सके और न उठा सके, तो जिसके पास सबसे कम पत्ते हों, वह जीतता है।'],
  ],
  time: [
    ['The host can also start a clock of fifteen, thirty or forty five seconds per turn. With coins, it is always on.', 'होस्ट घड़ी भी लगा सकता है, हर बारी के पंद्रह, तीस या पैंतालीस सेकंड। सिक्कों वाले खेल में घड़ी हमेशा रहती है।'],
    ['If you don’t move in time, the computer plays a card for you, or draws one.', 'समय पर चाल न चलें, तो कंप्यूटर आपकी तरफ़ से पत्ता चलता है या उठा लेता है।'],
    ['Miss it two times in a row, and you get only eight seconds until you make a move yourself.', 'लगातार दो बार चूके, तो बस आठ सेकंड मिलेंगे, जब तक आप खुद चाल न चलें।'],
  ],
  leave: [
    ['Here you played a seven, so Asha should take two. But she walks out of the game!', 'यहाँ आपने सत्ता चला, तो आशा को दो उठाने थे। पर वह गेम ही छोड़ देती है!'],
    ['She is out and loses. Her three cards go under the deck, and nobody else picks up for your seven.', 'वह बाहर हो गई और हार गई। उसके तीन पत्ते गड्डी के नीचे जाते हैं, और आपके सत्ते के पत्ते कोई नहीं उठाता।'],
    ['If Ravi also leaves, you are the only player left, so you win.', 'अगर रवि भी चला जाए, तो सिर्फ़ आप बचते हैं, और जीत आपकी।'],
  ],
  players: [
    ['The host picks seven or five cards each. With three players getting seven, that is twenty one cards.', 'होस्ट तय करता है कि सबको सात पत्ते मिलें या पाँच। तीन खिलाड़ियों को सात-सात, यानी इक्कीस पत्ते।'],
    ['The game decides who goes first. The opening card is never a seven, nor a power card if those are on.', 'पहली चाल किसकी होगी, यह गेम तय करता है। पहला खुला पत्ता न सत्ता होता है, न कोई पावर पत्ता।'],
    ['With six or more players, two packs are used, one hundred and four cards. The host can use two for fewer players as well.', 'छह या ज़्यादा खिलाड़ी हों तो दो गड्डियाँ, यानी एक सौ चार पत्ते। कम लोगों में भी होस्ट दो रख सकता है।'],
    ['With Pair up on, you and Meera share a single hand. You both see it, and either of you can play.', 'जोड़ी बनाओ में आप और मीरा के पत्ते साझे होते हैं। दोनों देख सकते हैं और कोई भी चल सकता है।'],
  ],
  jack: [
    ['Now the power cards, which the host can switch on. Then a jack can go on any card.', 'अब पावर पत्ते, जिन्हें होस्ट चालू कर सकता है। तब गुलाम किसी भी पत्ते पर चल जाता है।'],
    ['Tap your jack and then choose a suit. You hold three diamonds, so picking diamonds helps you.', 'अपने गुलाम पर टैप कीजिए और रंग चुनिए। आपके पास तीन ईंट हैं, तो ईंट चुनना आपके काम का है।'],
    ['Now only a diamond can be played, or another jack.', 'अब या तो ईंट चलेगी, या फिर कोई दूसरा गुलाम।'],
    ['Asha has neither a diamond nor a jack. She draws one card, but that doesn’t fit either.', 'आशा के पास न ईंट है, न गुलाम। वह एक पत्ता उठाती है, पर वह भी नहीं मिलता।'],
    ['But remember, when you have to pick two or more cards, a jack can’t save you.', 'पर ध्यान रहे, जब दो या उससे ज़्यादा पत्ते उठाने हों, तब गुलाम नहीं बचा सकता।'],
  ],
  eight: [
    ['With power cards, the eight is special too. Yours can be played because it is a heart.', 'पावर पत्तों में अट्ठा भी ख़ास है। आपका अट्ठा पान का है, इसलिए चल सकता है।'],
    ['Once you play it, Asha is skipped and Ravi goes next.', 'जैसे ही आप इसे चलते हैं, आशा की बारी कट जाती है और रवि की बारी आती है।'],
    ['If only two are playing, skipping the other means you go again immediately.', 'अगर दो ही खेल रहे हों, तो सामने वाले की बारी कटी और आप तुरंत दोबारा चलते हैं।'],
  ],
  ace: [
    ['Normally the turns move round like this, you, then Asha, then Ravi.', 'आम तौर पर बारी ऐसे घूमती है, पहले आप, फिर आशा, फिर रवि।'],
    ['When you play an ace, the order flips. So Ravi goes next instead of Asha.', 'आपने इक्का चला, तो घूमने की दिशा पलट गई। अब आशा नहीं, रवि चलेगा।'],
    ['Then Ravi plays an ace as well. The direction flips back, and it is your turn.', 'फिर रवि भी इक्का चलता है। दिशा दोबारा पलटती है और बारी आपकी।'],
    ['In a two player game, playing an ace simply gives you one extra turn.', 'सिर्फ़ दो खिलाड़ी हों, तो इक्का चलने पर आपको एक बारी और मिल जाती है।'],
  ],
  deuce: [
    ['Ravi plays a two. It behaves just like a seven, so you have to take two cards.', 'रवि दुक्की चलता है। यह सत्ते जैसा काम करती है, यानी आपको दो पत्ते उठाने हैं।'],
    ['You can reply with a two or a seven. You play the seven of spades, and now Asha must take four.', 'जवाब में दुक्की या सत्ता चल सकते हैं। आपने हुकुम का सत्ता चला, और अब आशा को चार उठाने हैं।'],
    ['Asha has no two and no seven. So she takes four cards, misses her turn, and now holds seven.', 'आशा के पास न दुक्की है, न सत्ता। वह चार पत्ते उठाती है, बारी गँवाती है, और अब उसके सात हैं।'],
    ['If your last card is a power card, you win straight away and its power does nothing.', 'आख़िरी पत्ता पावर पत्ता हो, तो आप तुरंत जीत जाते हैं और उसकी ताक़त कुछ नहीं करती।'],
  ],
};
export default talk;
