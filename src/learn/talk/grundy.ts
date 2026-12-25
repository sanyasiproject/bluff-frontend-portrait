// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Grundy Split together. Here is one pile of five coins. You and Asha take turns splitting.', 'नमस्ते! चलिए, ग्रंडी स्प्लिट खेलना सीखते हैं। यह पाँच सिक्कों का ढेर है, आप और आशा बारी-बारी बाँटेंगे।'],
    ['You break it into one and four. The little scissors mark shows that the five was cut.', 'आपने इसे एक और चार में बाँटा। कैंची वाला निशान बताता है कि पाँच का ढेर कट गया।'],
    ['Now Asha cuts the four into one and three.', 'अब आशा ने चार को एक और तीन में बाँट दिया।'],
    ['You split the three, and nothing else can be split. You made the last cut, so you win!', 'आपने तीन को बाँटा, अब कुछ बाँटने लायक़ नहीं। आख़िरी बँटवारा आपका, तो आप जीते!'],
  ],
  turn: [
    ['On your turn, you cut one pile into two. Right now there is just one pile of seven.', 'अपनी बारी में एक ढेर के दो टुकड़े करने होते हैं। अभी सात सिक्कों का बस एक ढेर है।'],
    ['Tap that pile. It opens up to show the two pieces, one and six.', 'उस ढेर पर टैप कीजिए। वह खुलकर दो हिस्से दिखाता है, एक और छह।'],
    ['Use the minus and plus buttons to move the cut. Now you see two and five.', 'कहाँ से काटना है, यह माइनस और प्लस से चुनिए। अब दो और पाँच दिख रहे हैं।'],
    ['Press Split. Seven becomes two and five, as two separate piles.', 'अब बाँटो दबाइए। सात का ढेर दो और पाँच के अलग ढेरों में बँट गया।'],
    ['Asha now has to split a pile with three coins or more. Here that means the five.', 'अब आशा को तीन या ज़्यादा वाला ढेर बाँटना पड़ेगा। यहाँ वह पाँच वाला ही है।'],
  ],
  equal: [
    ['One rule to remember. A six can be split into one and five.', 'एक नियम याद रखिए। छह का ढेर एक और पाँच में बँट सकता है।'],
    ['It can also become two and four.', 'वह दो और चार भी बन सकता है।'],
    ['But never three and three, because the two parts must not be the same size.', 'पर तीन और तीन कभी नहीं, क्योंकि दोनों हिस्से एक जितने नहीं हो सकते।'],
    ['The buttons follow this rule too. At the moment they show two and four.', 'बटन भी यही नियम मानते हैं। अभी वे दो और चार दिखा रहे हैं।'],
    ['Press plus, and it skips three and three, jumping to four and two. That is just two and four again.', 'प्लस दबाइए, वह तीन-तीन छोड़कर सीधे चार और दो पर पहुँचता है। यह वही दो और चार है।'],
  ],
  small: [
    ['See those faded piles of one and two coins? They are done and cannot be split.', 'एक और दो सिक्कों के फीके ढेर दिख रहे हैं? इनका काम हो गया, ये नहीं बँटते।'],
    ['You pick from the rest, which here is the three or the four.', 'बाक़ी में से चुनिए, यानी यहाँ तीन वाला या चार वाला।'],
    ['Why is two stuck? Cutting it gives one and one, and matching parts are not allowed.', 'दो क्यों अटक गया? उसे काटें तो एक और एक बनेगा, और बराबर हिस्से मना हैं।'],
    ['A three has only one possible cut, into one and two.', 'तीन को काटने का बस एक तरीका है, एक और दो।'],
    ['A four also has just one, into one and three, since two and two would be equal.', 'चार का भी एक ही तरीका, एक और तीन, क्योंकि दो और दो बराबर हो जाते।'],
  ],
  start: [
    ['Who begins? A new game has one pile, and luck decides who cuts first.', 'शुरू कौन करता है? नए गेम में एक ढेर होता है, और पहला बँटवारा क़िस्मत से तय।'],
    ['On Play again, the last loser starts. Asha lost before, so she goes first now.', 'फिर से खेलें, तो पिछला हारने वाला पहले चलता है। आशा हारी थी, तो अब वही शुरू करेगी।'],
  ],
  win: [
    ['Now winning. Your turn, and only the three can still be split.', 'अब जीत की बात। बारी आपकी है, और सिर्फ़ तीन वाला ढेर बँट सकता है।'],
    ['You make that final cut. Asha has nothing left to split, so you win!', 'आपने वह आख़िरी बँटवारा कर दिया। आशा के लिए कुछ नहीं बचा, तो आप जीत गए!'],
    ['There are no points here and no tie, because somebody always makes the last cut.', 'यहाँ न पॉइंट हैं, न बराबरी, क्योंकि आख़िरी बँटवारा कोई एक ज़रूर करता है।'],
  ],
  lose: [
    ['And losing? You face one and four. You must cut the four, and only into one and three.', 'और हार? सामने एक और चार हैं। चार को बाँटना पड़ेगा, और सिर्फ़ एक और तीन में।'],
    ['That leaves a three waiting for Asha.', 'तो आशा के लिए तीन का ढेर छूट गया।'],
    ['She cuts it into one and two. Now you have no move, so you lose.', 'उसने उसे एक और दो में बाँट दिया। अब आपके पास कोई चाल नहीं, तो आप हारे।'],
  ],
  count: [
    ['Try counting cuts. A three has one left. A four has two, since it makes a three as well.', 'बँटवारे गिनकर देखिए। तीन में एक बचा है। चार में दो, क्योंकि उससे एक तीन भी बनता है।'],
    ['One and two make three cuts. You move, so the first and third are yours, and you win.', 'एक और दो मिलाकर तीन बँटवारे। बारी आपकी, तो पहला और तीसरा आपके, यानी जीत आपकी।'],
    ['You cut the four. Two cuts remain now, and Asha moves next.', 'आपने चार को बाँट दिया। अब दो बँटवारे बचे हैं, और चाल आशा की है।'],
    ['She uses one, you use the other, and none remain. You win!', 'एक उसने किया, दूसरा आपने, अब कुछ नहीं बचा। आप जीत गए!'],
    ['But with two or four cuts left on your turn, the final one falls to Asha.', 'पर अगर आपकी बारी पर दो या चार बचे हों, तो आख़िरी बँटवारा आशा के हिस्से आता है।'],
  ],
  trick: [
    ['Here is a clever trick. With piles of five and six, cut the six into one and five.', 'एक चतुर तरकीब सुनिए। पाँच और छह के ढेर हैं, तो छह को एक और पाँच में बाँटिए।'],
    ['Now there are two fives, a matching pair. From here, just copy Asha.', 'अब पाँच-पाँच की बराबर जोड़ी बन गई। आगे बस आशा की नक़ल कीजिए।'],
    ['Asha cuts one of the fives into two and three.', 'आशा ने एक पाँच को दो और तीन में बाँटा।'],
    ['You cut the other five in exactly the same way.', 'आपने दूसरे पाँच को ठीक वैसे ही बाँट दिया।'],
    ['She splits one three, you split the other. So the last cut is yours!', 'उसने एक तीन बाँटा, आपने दूसरा। तो आख़िरी बँटवारा आपका हुआ!'],
  ],
  three: [
    ['Now three players. Ravi joins, and the turns go you, Asha, Ravi, then you.', 'अब तीन खिलाड़ी। रवि भी आ गया, बारी आप, आशा, रवि, फिर आप।'],
    ['Everyone has made one cut. It is your turn again, and only the three can be split.', 'सबने एक-एक बँटवारा कर लिया। फिर आपकी बारी है, और बस तीन वाला बँट सकता है।'],
    ['You make the last cut, so round one is yours. You take first place and your game is complete.', 'आख़िरी बँटवारा आपने किया, पहला राउंड आपका। आप पहले नंबर पर, आपका खेल पूरा।'],
    ['Asha and Ravi continue with a fresh pile. Asha sits after you, so she starts.', 'आशा और रवि नए ढेर से आगे खेलते हैं। आशा आपके बाद है, तो वही शुरू करती है।'],
    ['She makes the last cut and comes second, leaving Ravi last. Four players need one more round.', 'आख़िरी बँटवारा आशा का, वह दूसरी, रवि आख़िरी। चार खिलाड़ी हों तो एक राउंड और।'],
  ],
  team: [
    ['With four players the host may choose teams. You and Ravi are blue, Asha and Meera orange.', 'चार खिलाड़ी हों तो होस्ट टीम चुन सकता है। आप और रवि नीले, आशा और मीरा नारंगी।'],
    ['Turns go you, Asha, Ravi, Meera. Now Ravi is up, and a three remains.', 'बारी आप, आशा, रवि, मीरा। अभी रवि की चाल है, और तीन वाला बचा है।'],
    ['Ravi makes the last cut, and that wins it for both of you!', 'रवि ने आख़िरी बँटवारा किया, और आप दोनों जीत गए!'],
    ['If Ravi quits, you handle his turns. If both of you quit, the other team wins.', 'रवि चला जाए, तो उसकी बारी आप सँभालिए। आप दोनों चले जाएँ, तो दूसरी टीम जीती।'],
  ],
  time: [
    ['Some rooms use a clock, giving fifteen, thirty or forty five seconds a turn.', 'कुछ रूम में घड़ी चलती है, हर बारी पर पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If it runs out, the game cuts a pile for you. This time it cut the five.', 'समय निकल जाए, तो गेम आपकी जगह बँटवारा करता है। इस बार उसने पाँच वाला काटा।'],
    ['Miss two turns in a row, and you get just eight seconds until you play on your own again.', 'लगातार दो बारी चूकें, तो आठ सेकंड ही मिलते हैं, जब तक आप ख़ुद न खेलें।'],
  ],
  leave: [
    ['In a two player game, if Asha leaves, you win at once, however big the piles are.', 'दो खिलाड़ियों में आशा चली जाए, तो आप तुरंत जीते, ढेर कितने भी बड़े बचे हों।'],
    ['But if the host removes her, the game just stops with no winner.', 'पर होस्ट उसे हटा दे, तो गेम वहीं रुक जाता है, कोई नहीं जीतता।'],
    ['With more players, the game goes on with the same piles, and whoever left is ranked last.', 'ज़्यादा खिलाड़ी हों तो उन्हीं ढेरों से खेल चलता है, और जाने वाला आख़िरी नंबर पर।'],
  ],
  room: [
    ['Usually a game opens with one pile of twelve to eighteen coins. This one has fifteen.', 'आम तौर पर गेम बारह से अठारह सिक्कों के एक ढेर से खुलता है। इसमें पंद्रह हैं।'],
    ['The host can pick Few, eight to twelve coins, or Many, eighteen to twenty five, as here.', 'होस्ट कम चुन सकता है, आठ से बारह, या बहुत, अठारह से पच्चीस, जैसा यहाँ है।'],
    ['Two or three piles are possible too, with the coins shared out by chance.', 'दो या तीन ढेर भी चुने जा सकते हैं, तब सिक्के क़िस्मत से बँटते हैं।'],
  ],
};
export default talk;
