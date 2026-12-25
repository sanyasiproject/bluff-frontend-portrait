// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Mela Maidan together. This is a fairground. Each circle is a spot, and the number on it tells how many coins it holds.', 'नमस्ते! चलिए, मेला मैदान खेलना सीखते हैं। हर गोला एक प्लॉट है, और उस पर लिखा नंबर बताता है कि वहाँ कितने सिक्के हैं।'],
    ['You set up your shop on a spot, and its four coins become yours. Each coin counts as one point, so you have four.', 'आपने एक प्लॉट पर दुकान लगाई, तो उसके चार सिक्के आपके। हर सिक्का एक पॉइंट है, तो चार पॉइंट।'],
    ['Now Asha sets up hers. A spot can hold just one shop, so nobody can take yours.', 'अब आशा भी दुकान लगाती है। एक प्लॉट पर एक ही दुकान आती है, दूसरी नहीं।'],
    ['When it is over, each player adds the coins under their shops. You got ten and she got seven, so you win.', 'आख़िर में सब अपनी दुकानों के सिक्के जोड़ते हैं। आपके दस और आशा के सात, तो आप जीते।'],
  ],
  touch: [
    ['See these lines? They are paths. Spots joined by a path are neighbours, and this spot has two of them.', 'ये लाइनें रास्ते हैं। रास्ते से जुड़े प्लॉट एक-दूसरे से सटे माने जाते हैं। इस प्लॉट के ऐसे दो पड़ोसी हैं।'],
    ['Eight paths go out from this spot, so it has eight neighbours.', 'इस प्लॉट से आठ रास्ते निकलते हैं, तो आठ प्लॉट इससे सटे हैं।'],
    ['These two look near each other, but no path links them. So they are not counted as touching.', 'ये दोनों देखने में पास हैं, पर इन्हें कोई रास्ता नहीं जोड़ता। इसलिए ये सटे हुए नहीं हैं।'],
  ],
  closed: [
    ['Here is the most important rule. You cannot set up right next to a shop of your rival.', 'अब सबसे ज़रूरी नियम। विरोधी की दुकान से सटे प्लॉट पर आप दुकान नहीं लगा सकते।'],
    ['That is why the four crossed spots are shut for you. You can choose from the ones with a gold ring.', 'इसीलिए निशान वाले चार प्लॉट आपके लिए बंद हैं। सुनहरे घेरे वालों में से चुनिए।'],
    ['Your own shops can stand side by side. You get their coins, five here, but no bonus for touching.', 'आपकी अपनी दुकानें पास-पास हो सकती हैं। उनके सिक्के मिलते हैं, यहाँ पाँच, पर सटने का कोई इनाम नहीं।'],
    ['The rule works both ways. Asha cannot set up on any spot that touches your shop.', 'यह नियम दोनों पर लागू है। आपकी दुकान से सटे प्लॉट पर आशा भी दुकान नहीं लगा सकती।'],
  ],
  turn: [
    ['Now it is you to play, and you have to open one shop. Look for the gold rings, those spots are free for you.', 'अब आपकी बारी है, और एक दुकान लगानी ही पड़ेगी। सुनहरे घेरे देखिए, वे प्लॉट आपके लिए खुले हैं।'],
    ['Touch any one of them. Its coins are shown below, and crosses show which spots Asha would lose.', 'उनमें से किसी को छूइए। नीचे उसके सिक्के दिखते हैं, और निशान बताते हैं कि आशा के कौन से प्लॉट बंद होंगे।'],
    ['Feel free to touch others and compare. This one holds four coins, so it is better!', 'दूसरे प्लॉट भी छूकर मिलाइए। इसमें चार सिक्के हैं, यानी यह बेहतर है!'],
    ['To confirm, press Open stall, or touch the spot again. You get four more coins, six in all.', 'पक्का करने के लिए दुकान खोलो दबाइए, या प्लॉट को दोबारा छूइए। चार सिक्के और, कुल छह।'],
    ['Then it is Asha’s go. Each turn means just one shop, and once placed, it never moves.', 'फिर आशा की बारी। हर बारी में एक ही दुकान लगती है, और लगी हुई दुकान कभी हटती नहीं।'],
  ],
  coins: [
    ['Points come from coins and nothing else. You open on a spot with two coins and get two points.', 'पॉइंट सिर्फ़ सिक्कों से आते हैं। आप दो सिक्कों वाली जगह पर दुकान लगाते हैं, तो दो पॉइंट।'],
    ['Asha picks a spot with three coins, so she gets three points.', 'आशा तीन सिक्कों वाली जगह लेती है, तो उसके तीन पॉइंट।'],
    ['Your second shop brings four coins. Add them to your two, and you now have six.', 'आपकी अगली दुकान चार सिक्के लाती है। पहले के दो मिलाकर अब छह।'],
    ['An empty spot helps no one. So try to get spots with many coins, and as many shops as you can.', 'ख़ाली प्लॉट से किसी का फ़ायदा नहीं। तो ज़्यादा सिक्कों वाले प्लॉट पकड़िए, और ज़्यादा दुकानें लगाइए।'],
  ],
  close: [
    ['This spot has just two coins, but eight neighbours. A shop here shuts all eight of them for Asha.', 'इस प्लॉट में बस दो सिक्के हैं, पर आठ पड़ोसी हैं। यहाँ दुकान लगी, तो आठों आशा के लिए बंद।'],
    ['So you take it. After that, Asha is left with only three spots where she can open.', 'आप इसे ले लेते हैं। अब आशा के पास दुकान लगाने को सिर्फ़ तीन प्लॉट बचे हैं।'],
    ['Asha picks one of them and gets four coins.', 'आशा उनमें से एक लेकर चार सिक्के पाती है।'],
    ['Now these five spots are only for you. Asha cannot ever use them, and they hold ten coins in all.', 'अब ये पाँच प्लॉट सिर्फ़ आपके लिए हैं। आशा यहाँ कभी नहीं आ सकती, और इनमें कुल दस सिक्के हैं।'],
  ],
  swap: [
    ['In a two player game, going first is a big edge. Asha begins, and her shop blocks eight spots for you.', 'दो लोगों के खेल में पहली चाल बड़ा फ़ायदा देती है। आशा शुरू करती है और आपके आठ प्लॉट बंद हो जाते हैं।'],
    ['So in your very first turn, and only then, you may press Swap. Her shop and its coins become yours!', 'इसलिए सिर्फ़ अपनी पहली बारी में आप अदला-बदली दबा सकते हैं। उसकी दुकान और उसके सिक्के आपके हो जाते हैं!'],
    ['The swap counts as your move. So Asha now opens a fresh shop, and no one can swap again.', 'अदला-बदली ही आपकी चाल थी। अब आशा नई दुकान लगाती है, और दोबारा अदला-बदली नहीं होगी।'],
    ['When you go first, Asha gets the same choice. That is the only way your coins can ever go down.', 'जब आप शुरू करें, तो यही मौक़ा आशा को मिलता है। सिक्के घटने का बस यही एक तरीका है।'],
    ['So do not open with a very rich spot. Then Asha has no reason to grab it from you.', 'इसलिए शुरुआत बहुत बढ़िया प्लॉट से मत कीजिए। तब आशा के पास उसे छीनने की वजह नहीं रहेगी।'],
  ],
  best: [
    ['Scores are six all. One spot gives you three coins and another just one. Which should you take?', 'दोनों के छह-छह सिक्के हैं। एक प्लॉट पर तीन मिलेंगे और दूसरे पर बस एक। कौन सा लेंगे?'],
    ['If you grab the three now, Asha still collects two, one and one. You end with nine, she gets ten, and you lose.', 'अभी तीन वाला लिया, तो आशा को फिर भी दो, एक और एक मिलेंगे। आपके नौ, आशा के दस, आप हारे।'],
    ['Take the small one first. It sits next to the two coin spot, so Asha can no longer use that.', 'पहले छोटा वाला लीजिए। वह दो सिक्कों वाले प्लॉट से सटा है, तो अब आशा उसे नहीं ले सकती।'],
    ['There is no hurry for the three. That spot touches your own shop, so it is safe from Asha.', 'तीन सिक्कों की कोई जल्दी नहीं। वह प्लॉट आपकी दुकान से सटा है, तो आशा से बचा हुआ है।'],
    ['Now you collect those three and finish with ten against seven. You win!', 'अब वे तीन सिक्के भी लीजिए। आपके दस, आशा के सात, आप जीत गए!'],
  ],
  bonus: [
    ['With three or more people, swapping is not there. So the first player can simply grab the richest spot.', 'तीन या ज़्यादा लोग हों तो अदला-बदली नहीं होती। तो पहले वाला सीधे सबसे अच्छा प्लॉट ले सकता है।'],
    ['To keep it fair, the others begin with some coins. The second gets one, and the third gets two.', 'बराबरी रखने के लिए बाकी को शुरू में सिक्के मिलते हैं। दूसरे को एक और तीसरे को दो।'],
    ['Those gifts stay in your total till the end. You go first and pick a four coin spot.', 'ये सिक्के आख़िर तक जोड़ में रहते हैं। आप पहले चलते हैं और चार सिक्कों वाला प्लॉट लेते हैं।'],
    ['Asha and Ravi each collect three. With their gift coins, Asha has four and Ravi has five.', 'आशा और रवि तीन-तीन सिक्के लेते हैं। शुरू वाले जोड़कर आशा के चार और रवि के पाँच।'],
    ['When four or five play, or in two against two, the second gets one coin and all the rest get two.', 'चार या पाँच लोग हों, या दो बनाम दो, तो दूसरे को एक सिक्का और बाकी सबको दो।'],
  ],
  skip: [
    ['Your turn has come, but every free spot is next to one of Asha’s shops. You have nowhere to go.', 'आपकी बारी आई, पर हर ख़ाली प्लॉट आशा की किसी दुकान से सटा है। आपके लिए कोई जगह नहीं।'],
    ['So you miss this turn, and Asha gets to open another shop.', 'तो आपकी बारी निकल जाती है, और आशा एक और दुकान लगा लेती है।'],
    ['You miss out again. Since shops are never removed, a blocked spot stays blocked. Asha reaches ten.', 'आपकी बारी फिर निकल गई। दुकानें हटती नहीं, तो बंद प्लॉट बंद ही रहता है। आशा के दस हो गए।'],
  ],
  end: [
    ['This spot is beside your shop and hers too. Neither can use it, so it turns dark.', 'यह प्लॉट आपकी और आशा की, दोनों की दुकान से सटा है। कोई नहीं ले सकता, इसलिए गहरा हो गया।'],
    ['You pick up the final free spot and reach ten.', 'आप आख़िरी खुला प्लॉट लेते हैं और आपके दस हो जाते हैं।'],
    ['No place is left for any shop, so it is over. Dark spots go to no one, and you win, ten to seven.', 'अब कहीं दुकान नहीं लग सकती, तो गेम ख़त्म। गहरे प्लॉट किसी के नहीं। दस बनाम सात, आप जीते।'],
  ],
  equal: [
    ['And if it ends level, eight coins each, then both of you are winners and share the top place.', 'और आख़िर में आठ-आठ सिक्के हों, तो आप दोनों जीतते हैं और पहला स्थान दोनों का।'],
  ],
  time: [
    ['A room may set a timer for turns, fifteen, thirty or forty five seconds.', 'रूम में हर बारी की घड़ी लग सकती है, पंद्रह, तीस या पैंतालीस सेकंड की।'],
    ['If your time runs out, the game places a shop for you. Here it took four coins, so you have six.', 'समय पर दुकान नहीं लगाई, तो गेम आपकी तरफ़ से लगा देता है। यहाँ चार सिक्के मिले, कुल छह।'],
    ['If you are late twice back to back, you get only eight seconds until you play on your own again.', 'लगातार दो बार देर हुई, तो सिर्फ़ आठ सेकंड मिलेंगे, जब तक आप खुद चाल न चलें।'],
  ],
  leave: [
    ['Three are playing and Ravi is ahead on coins. Then he decides to quit.', 'तीन लोग खेल रहे हैं और सिक्कों में रवि आगे है। तभी वह गेम छोड़ देता है।'],
    ['His shop stays put and still blocks its neighbours. But he places no more and ranks below those who stay.', 'उसकी दुकान वहीं रहती है और पड़ोसी प्लॉट बंद रखती है। पर वह अब नहीं खेलता, और रुकने वालों से नीचे रहता है।'],
    ['The game goes on between you and Asha.', 'आप और आशा के बीच खेल चलता रहता है।'],
    ['Should Asha also leave, the game is over right away, and the one who remained is the winner.', 'आशा भी छोड़ दे, तो गेम फ़ौरन ख़त्म, और जो बचा वही जीता।'],
  ],
  players: [
    ['The fair is new every game. For two people it has sixteen spots.', 'हर गेम में मेला नया बनता है। दो लोगों के लिए सोलह प्लॉट होते हैं।'],
    ['For three it grows to twenty one spots. Now two rivals can block places for you.', 'तीन लोगों के लिए इक्कीस प्लॉट। अब दो-दो विरोधी आपकी जगह रोक सकते हैं।'],
    ['For four people there are twenty eight spots.', 'चार लोगों के लिए अट्ठाईस प्लॉट।'],
    ['For five there are thirty five. Everyone takes a turn one by one, and then it goes round again.', 'पाँच लोगों के लिए पैंतीस। सब एक-एक करके चलते हैं, और फिर बारी दोबारा घूमती है।'],
    ['The first player is chosen by luck. In a rematch, whoever finished last gets to start.', 'पहला खिलाड़ी किस्मत से चुना जाता है। दोबारा खेलने पर पिछली बार सबसे पीछे वाला शुरू करता है।'],
  ],
  team: [
    ['Now pairs. You and Ravi play against Asha and Meera. Partners add their coins together, starting coins included.', 'अब जोड़ी का खेल। आप और रवि, आशा और मीरा के ख़िलाफ़। साथियों के सिक्के जुड़ते हैं, शुरू वाले भी।'],
    ['Your partner’s shop never blocks you. So you can open right next to Ravi, and your team reaches ten.', 'साथी की दुकान आपको नहीं रोकती। आप रवि के बिल्कुल बगल में दुकान लगा सकते हैं, और टीम के दस।'],
    ['Both partners use the same colour. A white dot helps you spot your own shops.', 'दोनों साथियों का रंग एक होता है। सफ़ेद बिंदी से आप अपनी दुकानें पहचानते हैं।'],
    ['The pair with the bigger total wins. If the totals match, both pairs share the first place.', 'जिस टीम का जोड़ बड़ा, वह जीती। जोड़ बराबर हो, तो दोनों टीमें पहले स्थान पर।'],
    ['If Ravi quits, you continue by yourself and his shops remain. But if you quit too, your team is beaten.', 'रवि छोड़ दे, तो आप अकेले खेलते हैं और उसकी दुकानें रहती हैं। आप भी छोड़ दें, तो टीम हार गई।'],
  ],
  bikhre: [
    ['The host may choose the Bikhre rule. With it, even your own shops must stay away from each other.', 'होस्ट बिखरे नियम चुन सकता है। इसमें आपकी अपनी दुकानें भी एक-दूसरे से सटी नहीं हो सकतीं।'],
    ['Different players, though, can be neighbours. So Asha is free to open just beside you.', 'पर अलग-अलग खिलाड़ी पड़ोसी बन सकते हैं। इसलिए आशा आपके ठीक बगल में दुकान लगा सकती है।'],
    ['That means your shop blocks only you. The red crosses show seven spots gone for you. That is bad!', 'यानी आपकी दुकान सिर्फ़ आपको रोकती है। लाल निशान बताते हैं कि आपके सात प्लॉट गए। यह घाटा है!'],
    ['Choose a spot with few neighbours instead. This one gives three coins and blocks just two, so you reach seven.', 'इसके बदले कम पड़ोसी वाला प्लॉट लीजिए। इसमें तीन सिक्के हैं और यह बस दो रोकता है, कुल सात।'],
  ],
  ekrang: [
    ['Another rule is called Ek Rang. No shop may sit next to another, even if both are yours.', 'एक और नियम है, एक रंग। इसमें कोई भी दो दुकानें पास-पास नहीं लग सकतीं, आपकी अपनी भी नहीं।'],
    ['So each new shop shuts every spot around it for all players, and those turn dark immediately.', 'हर नई दुकान अपने चारों ओर के प्लॉट सबके लिए बंद करती है, और वे तुरंत गहरे पड़ जाते हैं।'],
    ['You pick up three coins, and Asha also picks up three.', 'आप तीन सिक्के लेते हैं, और आशा भी तीन लेती है।'],
    ['You claim the last free spot and the rest are dark, so it ends. You have eight, she has six, you win.', 'आपने आख़िरी खुला प्लॉट लिया, बाकी गहरे हैं, तो गेम ख़त्म। आपके आठ, आशा के छह, आप जीते।'],
  ],
};
export default talk;
