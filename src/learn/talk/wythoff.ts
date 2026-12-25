// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Wythoff together. There are two piles of coins, and you and Asha take turns. You go first now.', 'नमस्ते! चलिए, वाइथॉफ़ खेलना सीखते हैं। सिक्कों के दो ढेर हैं, आप और आशा बारी-बारी उठाते हैं। अभी आपकी बारी है।'],
    ['You pick one coin from pile B. Three minus one leaves two.', 'आपने ढेर बी से एक सिक्का उठाया। तीन में से एक गया, दो बचे।'],
    ['Asha has to take something too, so she takes the single coin in pile A.', 'आशा को भी कुछ उठाना ही है, तो वह ढेर ए वाला सिक्का उठाती है।'],
    ['Now you grab the last two coins. Nothing remains, so you win!', 'अब आपने आख़िरी दो सिक्के उठा लिए। कुछ नहीं बचा, आप जीत गए!'],
  ],
  turn: [
    ['On your turn you have three choices, take from pile A, from pile B, or from both.', 'आपकी बारी में तीन रास्ते हैं, ढेर ए से उठाइए, ढेर बी से, या दोनों से।'],
    ['Tap the pile you like. The chosen coins lift up, here just one.', 'अपने पसंद के ढेर पर टैप कीजिए। चुने हुए सिक्के ऊपर उठते हैं, यहाँ एक।'],
    ['Press the plus button to choose one more coin.', 'एक सिक्का और चुनने के लिए जमा वाला बटन दबाइए।'],
    ['You can also tap a coin. It and every coin above it get picked, so now three are picked.', 'किसी सिक्के पर भी टैप कर सकते हैं। वह और उसके ऊपर वाले चुन लिए जाते हैं, अब तीन हो गए।'],
    ['Press Take. Those three coins leave, one stays, and now Asha plays.', 'तीन उठाओ दबाइए। तीन सिक्के चले गए, एक बचा, और अब आशा की बारी।'],
  ],
  both: [
    ['There is a special move. You can take from both piles in one turn with the Both button.', 'एक ख़ास चाल भी है। दोनों बटन से एक ही बारी में दोनों ढेरों से उठा सकते हैं।'],
    ['Tap Both, and one coin gets picked from each pile.', 'दोनों पर टैप कीजिए, हर ढेर से एक सिक्का चुन जाता है।'],
    ['Press plus, and each pile has two picked. Both piles always give the same number.', 'जमा दबाइए, अब हर ढेर से दो चुने हैं। दोनों ढेरों से हमेशा बराबर उठते हैं।'],
    ['Press Take. Two from A and two from B leave together, so four coins in one turn.', 'दो जमा दो उठाओ दबाइए। ए से दो और बी से दो साथ उठे, यानी एक बारी में चार।'],
  ],
  may: [
    ['This is not allowed, three from pile A but one from pile B. From both, take equal numbers.', 'यह नहीं चलता, ए से तीन और बी से एक। दोनों से उठाएँ तो बराबर उठाना होगा।'],
    ['The smaller pile sets the limit for Both. Pile B has two, so take one or two from each.', 'दोनों वाली चाल की हद छोटा ढेर तय करता है। बी में दो हैं, तो हर ढेर से एक या दो।'],
    ['If pile B is empty, Both will not work. Just take from pile A.', 'ढेर बी खाली हो, तो दोनों वाली चाल नहीं चलती। बस ए से उठाइए।'],
    ['And you cannot pass. You must take at least one coin.', 'और बारी छोड़ नहीं सकते। कम से कम एक सिक्का उठाना ही होगा।'],
  ],
  win: [
    ['Now, how to win. Only one pile still has coins, and it is your turn.', 'अब देखिए जीतना कैसे है। सिर्फ़ एक ढेर में सिक्के बचे हैं, और बारी आपकी है।'],
    ['Take that whole pile. The final coin is yours, so you win!', 'वह पूरा ढेर उठा लीजिए। आख़िरी सिक्का आपका, तो जीत आपकी!'],
    ['Here is another game. Both piles are the same size, and you play now.', 'एक और गेम देखिए। दोनों ढेर बराबर हैं, और बारी आपकी है।'],
    ['Use Both to take every coin. The table is empty, so you win!', 'दोनों वाली चाल से सारे सिक्के उठा लीजिए। कुछ नहीं बचा, आप जीते!'],
    ['What matters is only the last coin, not how many you took. A draw can never happen.', 'मायने बस आख़िरी सिक्का रखता है, गिनती नहीं कि कितने उठाए। बराबरी कभी नहीं होती।'],
  ],
  lose: [
    ['Now a losing case. Pile A has two coins, pile B has four, and you play.', 'अब हारने वाला हाल। ढेर ए में दो, बी में चार सिक्के, और बारी आपकी।'],
    ['You take two from B. That is a mistake, because both piles become equal.', 'आपने बी से दो उठाए। यह ग़लती है, क्योंकि दोनों ढेर बराबर हो गए।'],
    ['Asha uses Both and clears everything. The last coin is hers, so you lose.', 'आशा दोनों वाली चाल से सब उठा लेती है। आख़िरी सिक्का उसका, तो आप हारे।'],
    ['It was better to take three from B, leaving two and one. The next example shows why.', 'बेहतर था बी से तीन उठाना, ताकि दो और एक बचें। क्यों, यह अगले उदाहरण में देखिए।'],
  ],
  trick: [
    ['Here is a smart trick. You left Asha two coins and one coin. Whatever she does, you win.', 'अब एक होशियार चाल। आपने आशा के लिए दो और एक सिक्के छोड़े। वह कुछ भी करे, जीत आपकी।'],
    ['If she takes one from A, the piles become equal. Then clear them all with Both.', 'वह ए से एक उठाए, तो ढेर बराबर हो जाते हैं। आप दोनों वाली चाल से सब उठा लीजिए।'],
    ['If she empties pile A, you take everything in pile B.', 'वह पूरा ढेर ए उठा ले, तो आप पूरा ढेर बी उठा लीजिए।'],
    ['If she empties pile B, you take everything in pile A.', 'वह पूरा ढेर बी उठा ले, तो आप पूरा ढेर ए उठा लीजिए।'],
    ['If she takes one from each, one coin is left for you. You win every time!', 'वह हर ढेर से एक उठाए, तो आख़िरी सिक्का आप उठा लीजिए। हर बार आप ही जीतेंगे!'],
  ],
  pairs: [
    ['There are more good pairs. Three and five is one. The piles now show three and seven, and you play.', 'और भी अच्छी जोड़ियाँ हैं, जैसे तीन और पाँच। अभी ढेरों में तीन और सात हैं, बारी आपकी।'],
    ['Take two from pile B. Seven becomes five, so Asha is left with three and five.', 'ढेर बी से दो उठाइए। सात के पाँच रह गए, तो आशा को तीन और पाँच मिले।'],
    ['Asha takes one from each pile, leaving two and four.', 'आशा हर ढेर से एक उठाती है, बचे दो और चार।'],
    ['Now take three from pile B. You leave two and one again, so you will win!', 'अब ढेर बी से तीन उठाइए। फिर दो और एक बचे, तो आप ही जीतेंगे!'],
    ['Pairs worth leaving are one and two, three and five, four and seven, six and ten.', 'सामने वाले के लिए ये जोड़ियाँ अच्छी हैं, एक-दो, तीन-पाँच, चार-सात और छह-दस।'],
  ],
  start: [
    ['A game always has two piles, A and B. Usually each starts with one to sixteen coins.', 'गेम में हमेशा दो ढेर होते हैं, ए और बी। आम तौर पर हर ढेर में एक से सोलह सिक्के।'],
    ['The game decides who goes first, here it is Asha. After that you alternate.', 'पहले कौन, यह गेम तय करता है, यहाँ आशा। उसके बाद बारी-बारी।'],
    ['On a replay the piles are new, and whoever lost last time starts.', 'दोबारा खेलने पर नए ढेर आते हैं, और पिछली बार हारने वाला शुरू करता है।'],
  ],
  players: [
    ['With more players, everyone plays for themselves, going you, Asha, Ravi, then you again.', 'ज़्यादा खिलाड़ी हों तो सब अपने लिए खेलते हैं, आप, आशा, रवि, फिर आप।'],
    ['You take one coin. Asha takes the last two, so she wins this round and finishes first.', 'आपने एक सिक्का उठाया। आशा ने आख़िरी दो, तो वह यह राउंड जीतकर पहले नंबर पर रही।'],
    ['Asha is done now. You and Ravi get fresh piles, and Ravi starts since he sits after Asha.', 'आशा का खेल पूरा। आपको और रवि को नए ढेर मिलते हैं, और आशा के बाद बैठा रवि शुरू करता है।'],
    ['Ravi takes one, and you take the last two. So you come second and Ravi third.', 'रवि ने एक उठाया, आख़िरी दो आपने। तो आप दूसरे और रवि तीसरे।'],
    ['Four players play the same way, with one extra round. The one left at the end is last.', 'चार खिलाड़ी भी ऐसे ही खेलते हैं, बस एक राउंड ज़्यादा। जो अंत में बचे, वह आख़िरी।'],
  ],
  team: [
    ['In teams, you and Ravi face Asha and Meera. Turns go you, Asha, Ravi, then Meera.', 'टीम में आप और रवि के सामने आशा और मीरा। बारी चलती है आप, आशा, रवि, मीरा।'],
    ['You take one coin from each pile, and Asha plays next.', 'आपने हर ढेर से एक सिक्का उठाया, अब आशा की बारी।'],
    ['Asha clears all of pile B, and now it is Ravi’s turn.', 'आशा पूरा ढेर बी उठा लेती है, अब रवि की बारी।'],
    ['Ravi takes the last coin. That counts for you too, so your team wins!', 'रवि आख़िरी सिक्का उठाता है। यह आपकी भी जीत है, आपकी टीम जीत गई!'],
  ],
  time: [
    ['A room may have a timer of fifteen, thirty or forty five seconds per turn.', 'रूम में घड़ी लगी हो सकती है, हर बारी के पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If you do not move in time, the game takes coins for you, then Asha plays.', 'समय पर न खेलें, तो गेम आपकी तरफ़ से सिक्के उठा देता है, फिर आशा की बारी।'],
    ['Miss two turns in a row, and you get only eight seconds until you play yourself again.', 'लगातार दो बारी चूकें, तो सिर्फ़ आठ सेकंड मिलते हैं, जब तक आप ख़ुद न खेलें।'],
  ],
  leave: [
    ['With two players, if Asha leaves, you win right away, even with coins still left.', 'दो खिलाड़ियों में आशा गेम छोड़ दे, तो आप तुरंत जीते, चाहे सिक्के बचे हों।'],
    ['But if the host removes Asha, the game stops and there is no winner.', 'पर होस्ट आशा को हटा दे, तो गेम रुक जाता है और कोई नहीं जीतता।'],
    ['With three or four players, if Ravi leaves he ranks last, and the rest keep playing the same piles.', 'तीन या चार खिलाड़ियों में रवि जाए, तो वह आख़िरी नंबर पर, और बाक़ी उन्हीं ढेरों से खेलते हैं।'],
    ['In two against two, if Ravi leaves, you play his turns too. If you leave as well, the others win.', 'दो बनाम दो में रवि जाए, तो उसकी बारी भी आप खेलते हैं। आप भी चले जाएँ, तो दूसरी टीम जीतती है।'],
  ],
  settings: [
    ['The host sets the pile size. Small means up to ten coins in a pile.', 'ढेर का साइज़ होस्ट चुनता है। छोटे में एक ढेर में दस तक सिक्के।'],
    ['Medium goes up to sixteen coins in a pile, and most games use it.', 'मध्यम में सोलह तक सिक्के, और ज़्यादातर गेम यही रखते हैं।'],
    ['Big goes up to twenty five coins in a pile.', 'बड़े में एक ढेर में पच्चीस तक सिक्के होते हैं।'],
  ],
};
export default talk;
