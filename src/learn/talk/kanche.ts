// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Kanche Jhatka together. Red marbles are yours and blue ones are Asha’s. Tilt the tray and they roll.', 'नमस्ते! चलिए, कंचे झटका खेलना सीखते हैं। लाल कंचे आपके हैं, नीले आशा के। ट्रे झुकाओ तो ये लुढ़कते हैं।'],
    ['Put four of your colour side by side, or three with more players. Then they lock, with a gold rim.', 'अपने रंग के चार कंचे साथ लाइए, ज़्यादा खिलाड़ी हों तो तीन। फिर वे जम जाते हैं, सुनहरे घेरे के साथ।'],
    ['Every locked marble is one point. Here four of yours are locked, so you have four points.', 'हर जमा कंचा एक पॉइंट है। यहाँ आपके चार जमे हैं, तो आपके चार पॉइंट।'],
    ['Loose marbles give no points. These three blue ones are not locked yet, so Asha gets nothing.', 'खुले कंचों का कुछ नहीं मिलता। ये तीन नीले अभी जमे नहीं, तो आशा को कुछ नहीं।'],
    ['When the game is over, whoever has the most locked marbles is the winner.', 'खेल ख़त्म होने पर जिसके सबसे ज़्यादा कंचे जमे हों, वही जीतता है।'],
  ],
  turn: [
    ['Now your turn. First put one marble on an empty square at the edge. Not in the middle, only the edge.', 'अब आपकी बारी। पहले किनारे के किसी ख़ाली ख़ाने पर एक कंचा रखिए। बीच में नहीं, बस किनारे पर।'],
    ['You tap this square, and your marble sits there.', 'आप इस ख़ाने पर टैप करते हैं, और आपका कंचा वहाँ आ जाता है।'],
    ['Now tap an arrow once. The game shows where it will roll. Gold rings show which marbles would lock.', 'अब एक तीर पर टैप कीजिए। खेल दिखाता है कि कंचा कहाँ जाएगा। सुनहरे घेरे वाले जम जाएँगे।'],
    ['Tap the same arrow again. The tray tilts, your marble rolls down and four lock. Four points!', 'उसी तीर पर दोबारा टैप कीजिए। ट्रे झुकी, कंचा नीचे लुढ़का और चार जम गए। चार पॉइंट!'],
    ['Next Asha drops a marble and tilts, then you again. You can also swipe the tray to tilt it.', 'फिर आशा कंचा रखकर झुकाती है, उसके बाद आप। ट्रे पर उँगली फेरकर भी झुका सकते हैं।'],
  ],
  roll: [
    ['Watch how they roll. You put a marble on the left. See every marble when you tilt.', 'अब देखिए कंचे कैसे लुढ़कते हैं। आपने बाईं तरफ़ कंचा रखा। झुकाने पर सब कंचों को देखिए।'],
    ['Tilt right and all loose marbles move right, yours and Asha’s. The wall stops them.', 'दाएँ झुकाइए तो सब खुले कंचे दाएँ जाते हैं, आपके भी, आशा के भी। दीवार उन्हें रोकती है।'],
    ['Asha puts one and tilts down. A marble also stops when it bumps into another marble.', 'आशा एक रखकर नीचे झुकाती है। कंचा दूसरे कंचे से टकराकर भी रुक जाता है।'],
    ['You put one and tilt down. Four reds meet, so they lock. Now they will never move again.', 'आप एक रखकर नीचे झुकाते हैं। चार लाल साथ आ गए, तो जम गए। अब वे कभी नहीं हिलेंगे।'],
    ['Asha tilts right, and her marble stops at your locked ones. Locked marbles are a wall for everyone.', 'आशा दाएँ झुकाती है और उसका कंचा आपके जमे कंचों पर रुक जाता है। जमे कंचे सबके लिए दीवार हैं।'],
  ],
  round: [
    ['The real tray is bigger, seven by seven squares, with four stone pillars. You put a marble at the top.', 'असली ट्रे बड़ी है, सात गुणा सात ख़ाने और पत्थर के चार खंभे। आपने ऊपर एक कंचा रखा।'],
    ['Tilt down and your marble stops at a pillar. The pillars never move.', 'नीचे झुकाया तो कंचा खंभे पर रुक गया। खंभे कभी नहीं हिलते।'],
    ['Asha puts one and tilts up. Now everyone has had one turn, and that makes one round, a chakkar.', 'आशा एक रखकर ऊपर झुकाती है। अब सबकी एक बारी हो गई, यही एक चक्कर है।'],
    ['After fourteen rounds all marbles are used and the game ends. Most locked marbles wins.', 'चौदह चक्कर के बाद सारे कंचे लग जाते हैं और खेल ख़त्म। सबसे ज़्यादा जमे कंचे वाला जीतता है।'],
  ],
  shape: [
    ['What counts as a group? Four or more touching side by side, in any shape, corner, square or line.', 'ग्रुप किसे कहते हैं? चार या ज़्यादा कंचे साथ-साथ हों, आकार मोड़, चौकोर या लाइन कुछ भी हो।'],
    ['Here two and two touch only at a corner. That is not side by side, so nothing locks.', 'यहाँ दो और दो बस कोने से छूते हैं। यह साथ-साथ नहीं है, इसलिए कुछ नहीं जमता।'],
    ['You have two reds, a gap, then two more reds. You put a marble just above the gap.', 'आपके दो लाल, बीच में ख़ाली जगह, फिर दो लाल। आपने उस जगह के ऊपर एक कंचा रखा।'],
    ['It rolls into the gap, so five are together. All five lock and you get five points.', 'वह लुढ़ककर ख़ाली जगह भर देता है, पाँच साथ हो गए। पाँचों जम गए और पाँच पॉइंट मिले।'],
  ],
  grow: [
    ['Your four reds are already locked. Now you put one more red above them.', 'आपके चार लाल पहले से जमे हैं। अब आपने उनके ऊपर एक और लाल रखा।'],
    ['It touches your locked group, so it locks too. Here even one marble is enough, now you have five.', 'वह आपके जमे ग्रुप को छूता है, तो वह भी जम गया। यहाँ एक कंचा भी काफ़ी है, अब पाँच पॉइंट।'],
    ['Later, two of your loose reds sit at the top. You put a third one next to them.', 'बाद में आपके दो खुले लाल ऊपर पड़े हैं। आप उनके पास तीसरा रखते हैं।'],
    ['All three roll down and join the group. Everything touching it locks, so you now have eight.', 'तीनों लुढ़ककर ग्रुप से जुड़ गए। उससे जुड़ा हर कंचा जम जाता है, अब आपके आठ।'],
  ],
  gift: [
    ['Watch out for this. Asha has three blue marbles together and one at the top. You put a red one.', 'इससे सावधान रहिए। आशा के तीन नीले साथ हैं और एक ऊपर। आपने एक लाल रखा।'],
    ['Tap the down arrow and look. Red rings and a gift sign mean you would lock marbles for Asha.', 'नीचे वाले तीर पर टैप करके देखिए। लाल घेरे और तोहफ़े का निशान मतलब आशा के कंचे जम जाएँगे।'],
    ['You tilt anyway, and her four lock. The points go to Asha, because those marbles are hers.', 'आप फिर भी झुका देते हैं और उसके चार जम गए। कंचे उसके हैं, तो चार पॉइंट आशा को।'],
    ['It is better to try another arrow. Tilting left shows no red rings, so Asha gets nothing.', 'बेहतर है दूसरा तीर देखें। बाएँ झुकाने पर लाल घेरे नहीं, तो आशा को कुछ नहीं।'],
  ],
  hers: [
    ['Now it is Asha’s turn. She puts a blue marble on the right and wants to tilt down.', 'अब आशा की बारी है। उसने दाईं तरफ़ नीला कंचा रखा और नीचे झुकाने वाली है।'],
    ['Her four lock. But your loose red also rolls to your group and locks, so you get one more point.', 'उसके चार जम गए। पर आपका खुला लाल भी ग्रुप तक पहुँचकर जम गया, आपको एक और पॉइंट।'],
    ['So it does not matter who tilts. The points go to whichever colour locks.', 'तो झुकाने वाला कोई भी हो, फ़र्क़ नहीं। जिस रंग के कंचे जमें, पॉइंट उसी के।'],
  ],
  best: [
    ['How to pick an arrow? Before tilting, tap each arrow one by one and see what happens.', 'कौन सा तीर चुनें? झुकाने से पहले एक-एक तीर पर टैप करके देखिए कि क्या होगा।'],
    ['Tilting right would lock five of yours, but it would also lock four of Asha’s.', 'दाएँ झुकाने से आपके पाँच जमेंगे, पर आशा के भी चार जम जाएँगे।'],
    ['Tilting up locks five of yours and none of Asha’s. So this one is better.', 'ऊपर झुकाने से आपके पाँच जमेंगे और आशा का एक भी नहीं। तो यह बेहतर है।'],
    ['So tap the up arrow once more to tilt, and you get five points.', 'तो झुकाने के लिए ऊपर वाले तीर पर दोबारा टैप कीजिए, और पाँच पॉइंट आपके।'],
  ],
  loose: [
    ['Loose marbles are not safe. You have three reds together, one more would lock them.', 'खुले कंचे सुरक्षित नहीं होते। आपके तीन लाल साथ हैं, एक और आए तो जम जाएँ।'],
    ['But Asha puts one and tilts right, and your three roll apart. You lose no points, only the group.', 'पर आशा ने एक रखकर दाएँ झुकाया और आपके तीन बिखर गए। पॉइंट नहीं घटे, बस ग्रुप टूटा।'],
    ['Locked marbles stay locked until the end. So your points never go down.', 'जमे हुए कंचे आख़िर तक जमे रहते हैं। इसलिए आपके पॉइंट कभी कम नहीं होते।'],
  ],
  after: [
    ['Now a special case. You put a red right beside your group. It is not locked yet, you must tilt first.', 'अब एक ख़ास बात। आपने ग्रुप के बिल्कुल पास लाल रखा। वह अभी जमा नहीं, पहले झुकाना पड़ेगा।'],
    ['If you tilt up, it rolls away from your group. So it does not lock and you get nothing.', 'ऊपर झुकाया तो वह ग्रुप से दूर चला जाता है। न जमा, न पॉइंट।'],
    ['Tilt down instead and it stays beside the group. Now it locks, and you have five.', 'इसकी जगह नीचे झुकाइए तो वह पास ही रहता है। अब जम गया, और आपके पाँच हो गए।'],
  ],
  undo: [
    ['Changed your mind? You put a marble, but now you spot a better square, the glowing one.', 'मन बदल गया? आपने कंचा रख दिया, पर अब एक बेहतर ख़ाना दिखा, जो चमक रहा है।'],
    ['You have not tilted yet, so you can change it. Tap Undo.', 'अभी झुकाया नहीं है, तो बदल सकते हैं। वापस पर टैप कीजिए।'],
    ['Then tap the better square and your marble goes there. After you tilt, you cannot change it.', 'फिर बेहतर ख़ाने पर टैप कीजिए, कंचा वहाँ पहुँच जाएगा। झुकाने के बाद बदलाव नहीं होता।'],
  ],
  khatra: [
    ['See the orange glow? It means one tilt can lock these. Asha only needs to tilt left or right.', 'नारंगी चमक देखिए। मतलब एक झुकाव में ये जम सकते हैं। आशा को बस बाएँ या दाएँ झुकाना है।'],
    ['To stop her, put your marble in the gap between them.', 'उसे रोकने के लिए अपना कंचा इनके बीच की ख़ाली जगह में रख दीजिए।'],
    ['Then tilt down. Your marble stays in the gap and the glow is gone.', 'फिर नीचे झुकाइए। आपका कंचा वहीं टिका रहता है और चमक चली जाती है।'],
    ['If your own marbles glow, that is good news. Tilt the right way and collect the points.', 'अगर आपके अपने कंचे चमकें, तो बढ़िया है। सही तरफ़ झुकाइए और पॉइंट ले लीजिए।'],
  ],
  full: [
    ['What if the edge is full? There is no empty square, so you cannot put a marble this turn.', 'किनारा भर जाए तो? कोई ख़ाली ख़ाना नहीं, इसलिए इस बारी में कंचा नहीं रख सकते।'],
    ['So you just tilt. A red joins your group, one more point. The marble you could not put is lost.', 'तो बस झुकाइए। एक लाल ग्रुप से जुड़ा, एक पॉइंट और। जो कंचा नहीं रख पाए, वह गया।'],
  ],
  time: [
    ['Some rooms have a clock. Each turn then gets fifteen, thirty or forty five seconds.', 'कुछ रूम में घड़ी होती है। तब हर बारी के पंद्रह, तीस या पैंतालीस सेकंड मिलते हैं।'],
    ['If your time runs out, the game puts and tilts for you, and it picks a good move.', 'समय निकल गया तो खेल आपकी जगह कंचा रखकर झुका देता है, और अच्छी चाल चलता है।'],
    ['Miss two turns in a row and you get only eight seconds, until you play yourself again.', 'लगातार दो बारी छूट जाएँ तो बस आठ सेकंड मिलते हैं, जब तक आप ख़ुद फिर न खेलें।'],
  ],
  leave: [
    ['Now if someone leaves. Ravi plays green and has three locked marbles. Then he leaves the game.', 'अगर कोई चला जाए तो? रवि के हरे कंचे हैं, तीन जमे हुए। फिर वह खेल छोड़ देता है।'],
    ['His marbles turn grey and his points do not count. He is placed below everyone who stays.', 'उसके कंचे स्लेटी हो जाते हैं और पॉइंट नहीं गिने जाते। उसकी जगह बाक़ी सबसे नीचे।'],
    ['Grey marbles still roll and can block others. But they can never lock again.', 'स्लेटी कंचे अब भी लुढ़कते हैं और रास्ता रोकते हैं। पर वे फिर कभी नहीं जमते।'],
    ['If Asha leaves too, only you remain, so you win. But if the host removed her, nobody wins.', 'आशा भी चली जाए तो सिर्फ़ आप बचे, आप जीत गए। पर होस्ट ने उसे हटाया हो, तो कोई नहीं जीतता।'],
  ],
  equal: [
    ['What if points are equal? Both have eight. Then the biggest group counts, yours is eight, so you win.', 'पॉइंट बराबर हों तो? दोनों के आठ। तब सबसे बड़ा ग्रुप देखते हैं, आपका आठ का है, आप जीते।'],
    ['Groups are equal too, four each. Then gift marbles do not count. Asha got two as gifts, so you win.', 'ग्रुप भी बराबर, चार-चार। तब तोहफ़े वाले नहीं गिनते। आशा को दो तोहफ़े में मिले, तो आप जीते।'],
    ['Still equal? Then fewer lost marbles wins. After that, the player who comes later in the round.', 'अब भी बराबर? तो कम कंचे खोने वाला जीतता है। फिर वह, जिसकी बारी चक्कर में बाद में आती है।'],
  ],
  players: [
    ['With two players, four side by side will lock. Each player has fourteen marbles.', 'दो खिलाड़ी हों तो चार साथ-साथ जमते हैं। हर एक के पास चौदह कंचे।'],
    ['With three players, just three side by side are enough. Each one has eleven marbles.', 'तीन खिलाड़ी हों तो तीन साथ-साथ ही काफ़ी हैं। हर एक के पास ग्यारह कंचे।'],
    ['With four players, it is three side by side too, and each one has nine marbles.', 'चार खिलाड़ी हों तो भी तीन साथ-साथ, और हर एक के पास नौ कंचे।'],
    ['Who goes first? The first game is luck. Next game, whoever came last starts.', 'पहले कौन? पहले खेल में क़िस्मत से। अगले खेल में पिछली बार सबसे आख़िर वाला शुरू करता है।'],
  ],
  pair: [
    ['A room can also use the Pair rule. You put one red above your locked group.', 'रूम में जोड़ी वाला नियम भी चुन सकते हैं। आपने जमे ग्रुप के ऊपर एक लाल रखा।'],
    ['It touches the group but does not lock, because in Pair one marble alone cannot join.', 'वह ग्रुप को छूता है पर जमता नहीं, क्योंकि जोड़ी में अकेला कंचा नहीं जुड़ सकता।'],
    ['So in your next turn, you put a second red there.', 'तो अगली बारी में आप दूसरा लाल भी रखते हैं।'],
    ['Now two loose reds touch the group, so both lock together. You have six.', 'अब दो खुले लाल ग्रुप को छूते हैं, तो दोनों साथ जम गए। आपके छह।'],
  ],
  settings: [
    ['There is a small tray too, six by six, with pillars close together. Two players get ten marbles each.', 'छोटी ट्रे भी है, छह गुणा छह, खंभे पास-पास। दो खिलाड़ी हों तो हर एक के दस कंचे।'],
    ['The big tray is eight by eight. With two players, each one gets eighteen marbles.', 'बड़ी ट्रे आठ गुणा आठ की है। दो खिलाड़ी हों तो हर एक को अठारह कंचे।'],
    ['Turn pillars off and the middle is clear, so marbles roll much further.', 'खंभे बंद कर दें तो बीच में कुछ नहीं, इसलिए कंचे दूर तक जाते हैं।'],
    ['In Marbles, Fewer gives everyone two less and More gives two extra. Lock size can stay three or four.', 'कंचे में, कम से हर एक को दो कम, ज़्यादा से दो ज़्यादा। जमने का साइज़ हमेशा तीन या चार रख सकते हैं।'],
    ['Preview off hides the rings before tilting. Khatra glow off hides the orange glow.', 'झुकाव झलक बंद हो तो पहले घेरे नहीं दिखते। ख़तरा चमक बंद हो तो नारंगी चमक नहीं।'],
  ],
};
export default talk;
