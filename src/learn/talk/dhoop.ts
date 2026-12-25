// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Dhoop Chhaon together. The red pieces are yours. The number tells how tall a piece is. A three is a tower.', 'नमस्ते! चलिए, धूप छाँव खेलना सीखते हैं। लाल टुकड़े आपके हैं। नंबर ऊँचाई बताता है। तीन वाला टुकड़ा टावर है।'],
    ['Now you sell your tower. You get twenty points, and the tower leaves the board.', 'अब आप अपना टावर बेचते हैं। आपको बीस पॉइंट मिलते हैं, और टावर बोर्ड से हट जाता है।'],
    ['Every sale makes the next one one point cheaper. So when Asha sells now, she gets only nineteen.', 'हर बिक्री के बाद अगली एक पॉइंट सस्ती हो जाती है। इसलिए अब आशा बेचती है, तो उसे उन्नीस ही मिलते हैं।'],
    ['The game goes on for four days. At the end, whoever has the most points wins.', 'गेम चार दिन चलता है। आख़िर में जिसके सबसे ज़्यादा पॉइंट हों, वह जीतता है।'],
  ],
  grow: [
    ['Now see how a tower is made. This is a pole. Its height is zero, so it still has to grow.', 'अब देखिए टावर कैसे बनता है। यह खंभा है। इसकी ऊँचाई शून्य है, तो इसे अभी बढ़ना है।'],
    ['You give it sunshine, and it grows one step. Now it is a panel, and its height is one.', 'आप इसे धूप देते हैं, और यह एक कदम बढ़ता है। अब यह पैनल है, ऊँचाई एक।'],
    ['In the next phase you let it grow again. Now it is an array, with height two.', 'अगले पहर में आप इसे फिर बढ़ाते हैं। अब यह ऐरे है, ऊँचाई दो।'],
    ['One more step and it is a tower, height three. Only a tower can be sold for points.', 'एक कदम और, और यह टावर है, ऊँचाई तीन। पॉइंट के लिए सिर्फ़ टावर ही बिकता है।'],
    ['A piece can climb only one step in each phase. That takes time, so start early.', 'हर पहर में टुकड़ा सिर्फ़ एक कदम चढ़ता है। इसमें समय लगता है, इसलिए जल्दी शुरू कीजिए।'],
  ],
  turn: [
    ['Now your turn. A day has morning, noon and evening. In each of them you may do two things.', 'अब आपकी चाल। एक दिन में सुबह, दोपहर और शाम होती है। हर पहर में आप दो काम कर सकते हैं।'],
    ['First thing: tap your own pole. It will grow, and that costs you one sunshine.', 'पहला काम, अपने खंभे पर टैप कीजिए। वह बढ़ेगा, और इसमें आपकी एक धूप लगेगी।'],
    ['Second thing: tap an empty square near your pieces to plant a pole. Changed your mind? Tap it again.', 'दूसरा काम, अपने टुकड़ों के पास किसी ख़ाली खाने पर टैप करके खंभा लगाइए। मन बदला? फिर टैप कीजिए।'],
    ['Then press Lock in. Asha is choosing too, but nobody can see what the others picked.', 'फिर लॉक करो दबाइए। आशा भी चुन रही है, पर किसी को नहीं दिखता कि दूसरों ने क्या चुना।'],
    ['Once everyone has locked in, all the moves happen together. Then the next phase begins.', 'जब सब लॉक कर देते हैं, तो सारी चालें एक साथ होती हैं। फिर अगला पहर शुरू होता है।'],
  ],
  income: [
    ['How do you get sunshine? After the moves the sun shines, and each piece gives as much as its height.', 'धूप कैसे मिलती है? चालों के बाद सूरज चमकता है, और हर टुकड़ा अपनी ऊँचाई जितनी धूप देता है।'],
    ['Your one gives one and your two gives two, so three in all. Asha gets three as well.', 'आपका एक वाला एक देता है और दो वाला दो, कुल तीन। आशा को भी तीन मिलती हैं।'],
    ['A pole has no height yet. So it gives you no sunshine for now.', 'खंभे की अभी कोई ऊँचाई नहीं है। इसलिए वह अभी धूप नहीं देता।'],
    ['Sunshine is like your money. You spend it to plant, to grow and to sell. Everyone starts with four.', 'धूप आपके पैसे जैसी है। लगाने, बढ़ाने और बेचने में यही लगती है। सब चार से शुरू करते हैं।'],
  ],
  shade: [
    ['Now the shadows. In the morning the sun is on the right, so every shadow falls to the left.', 'अब परछाईं की बात। सुबह सूरज दाईं ओर होता है, इसलिए हर परछाईं बाईं ओर पड़ती है।'],
    ['A taller piece makes a longer shadow. A three covers three squares, a one covers just one.', 'टुकड़ा जितना ऊँचा, परछाईं उतनी लंबी। तीन वाला तीन खाने ढकता है, एक वाला बस एक।'],
    ['At noon the sun moves below, so the shadows point upward.', 'दोपहर में सूरज नीचे आ जाता है, इसलिए परछाइयाँ ऊपर की ओर पड़ती हैं।'],
    ['In the evening the sun is on the left, so now the shadows fall to the right.', 'शाम को सूरज बाईं ओर होता है, इसलिए अब परछाइयाँ दाईं ओर पड़ती हैं।'],
    ['After that a new morning starts. There are four days, which makes twelve phases.', 'उसके बाद नई सुबह आती है। गेम में चार दिन हैं, यानी कुल बारह पहर।'],
  ],
  dark: [
    ['Why do shadows matter? This morning your tower shades three squares on the left, and Asha’s two is there.', 'परछाईं क्यों ज़रूरी है? इस सुबह आपका टावर बाईं ओर तीन खानों पर छाँव करता है, और आशा का दो वाला वहीं है।'],
    ['A shaded piece gives nothing. So Asha gets just one, while you get three and two, that is five.', 'छाँव वाला टुकड़ा कुछ नहीं देता। इसलिए आशा को बस एक मिलती है, और आपको तीन और दो, यानी पाँच।'],
    ['At noon the shadows turn upward. Now none of the pieces is in the shade.', 'दोपहर में परछाइयाँ ऊपर मुड़ जाती हैं। अब कोई टुकड़ा छाँव में नहीं है।'],
    ['So Asha’s two earns sunshine again. Always think where the shadows will fall next.', 'इसलिए आशा का दो वाला फिर धूप देता है। हमेशा सोचिए कि अगली बार छाँव कहाँ पड़ेगी।'],
  ],
  price: [
    ['Taller pieces cost more. Growing to one costs one, to two costs three, and to three costs seven.', 'ऊँचा टुकड़ा महँगा पड़ता है। एक तक बढ़ाने की कीमत एक, दो तक तीन, और तीन तक सात धूप।'],
    ['You also pay one extra for every piece you already own at that height. And you own two twos.', 'उस ऊँचाई का हर टुकड़ा जो पहले से आपके पास है, उसका एक और लगता है। आपके पास दो वाले दो हैं।'],
    ['So three and two make five. That is what your next two will cost you.', 'तो तीन और दो हुए पाँच। आपके अगले दो वाले की कीमत यही है।'],
    ['Then the sun comes out. You now have three twos, and together they give you six.', 'फिर सूरज निकलता है। अब आपके पास दो वाले तीन हैं, और मिलकर वे छह धूप देते हैं।'],
    ['Growing two poles in one phase? The first costs one and the second two, so three in all.', 'एक पहर में दो खंभे बढ़ाने हैं? पहले का एक और दूसरे का दो, कुल तीन।'],
  ],
  plant: [
    ['Where can you plant? Up to two steps from your own pieces, and slanting steps count too.', 'खंभा कहाँ लगा सकते हैं? अपने टुकड़ों से दो कदम दूर तक, तिरछे कदम भी चलते हैं।'],
    ['Each pole you already have adds one to the price. You have no pole, so this one is free.', 'पहले से जितने खंभे हैं, कीमत उतनी धूप होती है। आपके पास कोई खंभा नहीं, तो यह मुफ़्त है।'],
    ['The sun shines now. Your two gives two sunshine, but the new pole gives nothing yet.', 'अब सूरज चमकता है। आपका दो वाला दो धूप देता है, पर नया खंभा अभी कुछ नहीं देता।'],
    ['Next phase you plant two more. One costs one, the other costs two, so you pay three.', 'अगले पहर आप दो और लगाते हैं। पहले का एक, दूसरे का दो, तो आप तीन धूप देते हैं।'],
  ],
  sell: [
    ['Now let us sell. You have two towers and nine sunshine. Selling a tower costs four sunshine.', 'चलिए, अब बेचते हैं। आपके पास दो टावर और नौ धूप हैं। एक टावर बेचने में चार धूप लगती हैं।'],
    ['The tower goes and you get twenty points, which is the tariff. You still have five sunshine.', 'टावर हटता है और आपको टैरिफ़ के बीस पॉइंट मिलते हैं। आपके पास पाँच धूप बची हैं।'],
    ['See the gold line in the middle? A tower standing there earns two extra points.', 'बीच की सुनहरी लाइन देखिए। वहाँ खड़े टावर पर दो पॉइंट ज़्यादा मिलते हैं।'],
    ['The tariff has dropped to nineteen. This tower is on the gold line, so you get twenty one.', 'टैरिफ़ अब उन्नीस है। यह टावर सुनहरी लाइन पर है, तो आपको इक्कीस पॉइंट मिलते हैं।'],
    ['Remember, a sold tower is gone. No more sunshine from it and no shadow, so do not rush to sell.', 'याद रखिए, बिका टावर चला गया। न उससे धूप मिलेगी, न छाँव पड़ेगी, इसलिए बेचने की जल्दी मत कीजिए।'],
  ],
  tariff: [
    ['The tariff is what one tower sells for. It is the same for all players, and begins at twenty.', 'टैरिफ़ का मतलब है एक टावर का दाम। यह सबके लिए एक जैसा है, और बीस से शुरू होता है।'],
    ['You and Asha sell in the very same phase, so you both get the full twenty.', 'आप और आशा एक ही पहर में बेचते हैं, तो दोनों को पूरे बीस मिलते हैं।'],
    ['Then it drops one for every sale. There were two sales, so it is eighteen now.', 'फिर हर बिक्री पर यह एक घटता है। दो टावर बिके, तो अब दाम अठारह है।'],
    ['Ravi sells a phase later. He was late, so he gets eighteen only.', 'रवि एक पहर बाद बेचता है। देर हो गई, तो उसे अठारह ही मिलते हैं।'],
    ['The price never climbs back. The later you sell, the less you get.', 'दाम कभी वापस नहीं बढ़ता। जितनी देर से बेचेंगे, उतना कम मिलेगा।'],
  ],
  left: [
    ['What about spare sunshine? The last evening is done, and you still hold eight.', 'बची हुई धूप का क्या होगा? आख़िरी शाम ख़त्म हो गई, और आपके पास आठ धूप बची हैं।'],
    ['Each three sunshine turn into one point. So you get two points, and the other two are wasted.', 'हर तीन धूप का एक पॉइंट बनता है। तो आपको दो पॉइंट मिले, और बाकी दो धूप बेकार गईं।'],
    ['Asha has just two left. That is less than three, so she gets no point.', 'आशा के पास बस दो बची हैं। यह तीन से कम है, तो उसे कोई पॉइंट नहीं।'],
    ['Asha still has a tower standing. She did not sell it, so it brings her nothing.', 'आशा का एक टावर अब भी खड़ा है। उसने बेचा नहीं, तो उसका कुछ नहीं मिलता।'],
  ],
  tall: [
    ['What if pieces differ in height? A shadow cannot cover a taller piece, so Asha’s three stays sunny behind your two.', 'ऊँचाई अलग हो तो? ऊँचे टुकड़े पर छाँव नहीं पड़ती, इसलिए आपके दो वाले के पीछे आशा का तीन वाला धूप में है।'],
    ['Equal height is enough to shade. Your two covers Asha’s two.', 'बराबर ऊँचाई भी छाँव के लिए काफ़ी है। आपका दो वाला आशा के दो वाले को ढक देता है।'],
    ['Careful, your pieces can shade each other as well. Right now your one is in the dark.', 'ध्यान रहे, आपके अपने टुकड़े भी एक-दूसरे को ढकते हैं। अभी आपका एक वाला छाँव में है।'],
    ['That means your one and Asha’s two earn no sunshine this phase.', 'यानी इस पहर में आपके एक वाले और आशा के दो वाले को धूप नहीं मिलती।'],
  ],
  trick: [
    ['Here is a trick. It is evening, Asha’s two is two squares away, and your one casts too short a shadow.', 'एक तरकीब देखिए। शाम है, आशा का दो वाला दो खाने दूर है, और आपके एक वाले की परछाईं छोटी पड़ती है।'],
    ['So grow it to two. The longer shadow now reaches Asha’s piece and leaves it dark.', 'तो उसे दो तक बढ़ाइए। अब लंबी परछाईं आशा के टुकड़े तक पहुँचती है और उसे ढक देती है।'],
    ['You collect four sunshine, and Asha collects nothing at all.', 'आपको चार धूप मिलती हैं, और आशा को कुछ भी नहीं।'],
  ],
  clash: [
    ['Now, what if you and Asha both plant on the same square in the same phase?', 'अब सोचिए, आप और आशा एक ही पहर में एक ही खाने पर खंभा लगाएँ तो?'],
    ['Then neither pole goes up. The square stays empty, and neither of you pays for it.', 'तब किसी का खंभा नहीं लगता। खाना ख़ाली रहता है, और दोनों की धूप बची रहती है।'],
  ],
  time: [
    ['There is a clock too. You get twenty seconds in every phase.', 'यहाँ घड़ी भी चलती है। हर पहर में आपको बीस सेकंड मिलते हैं।'],
    ['Suppose you tapped your pole but did not press Lock in, and the time ran out.', 'मान लीजिए आपने खंभा टैप किया, पर लॉक करो नहीं दबाया, और समय निकल गया।'],
    ['Then your taps are thrown away, and the game plays a simple move in your place.', 'तब आपके टैप नहीं गिने जाते, और गेम आपकी जगह एक सीधी चाल चल देता है।'],
    ['When everyone has locked in, the game moves on right away without waiting for the clock.', 'जब सब लॉक कर देते हैं, तो गेम घड़ी का इंतज़ार किए बिना तुरंत आगे बढ़ता है।'],
    ['Short of sunshine? Tap nothing and press Lock in a wait. That way you save it.', 'धूप कम है? कुछ टैप मत कीजिए और रुकना लॉक करो दबाइए। इससे धूप बची रहती है।'],
  ],
  leave: [
    ['What if someone quits? Ravi is leading with twenty one points, and now he leaves.', 'कोई बीच में चला जाए तो? रवि इक्कीस पॉइंट के साथ सबसे आगे है, और अब वह चला जाता है।'],
    ['His points stay with him, but he is ranked below everyone who keeps playing.', 'उसके पॉइंट रहते हैं, पर आख़िर में वह खेलते रहने वालों से नीचे गिना जाता है।'],
    ['His pieces remain on the board. They earn nothing, yet their shadows can still cover yours.', 'उसके टुकड़े बोर्ड पर रहते हैं। वे कुछ नहीं कमाते, पर उनकी छाँव आपके टुकड़ों पर पड़ती रहती है।'],
    ['And if Asha also leaves, the game stops there. The one who stayed is the winner.', 'और आशा भी चली जाए, तो गेम वहीं रुक जाता है। जो टिका रहा, वही जीतता है।'],
  ],
  players: [
    ['How big is the board? For two players it is seven by seven, and each starts with a two, a pole and four sunshine.', 'बोर्ड कितना बड़ा है? दो खिलाड़ियों में सात गुणा सात, और हर कोई एक दो वाला, एक खंभा और चार धूप से शुरू करता है।'],
    ['With three players the board stays seven by seven.', 'तीन खिलाड़ी हों, तो भी बोर्ड सात गुणा सात ही रहता है।'],
    ['With four it grows to eight by eight, and the gold middle part gets bigger too.', 'चार खिलाड़ी हों, तो आठ गुणा आठ, और बीच का सुनहरा हिस्सा भी बड़ा हो जाता है।'],
    ['Five players also get eight by eight. The game is always four days, or twelve phases.', 'पाँच खिलाड़ियों के लिए भी आठ गुणा आठ। गेम हमेशा चार दिन का होता है, यानी बारह पहर।'],
  ],
  end: [
    ['Now the finish. It is the evening of day four. You have six sunshine left and Asha has one.', 'अब अंत देखिए। चौथे दिन की शाम है। आपके पास छह धूप बची हैं और आशा के पास एक।'],
    ['Your six sunshine become two points. Forty two and two make forty four.', 'आपकी छह धूप के दो पॉइंट बनते हैं। बयालीस और दो हुए चवालीस।'],
    ['The highest points wins. You both have forty four, so you share first place.', 'सबसे ज़्यादा पॉइंट वाला जीतता है। दोनों के चवालीस हैं, तो पहली जगह दोनों की।'],
  ],
  team: [
    ['You can also play in teams. You and Ravi share one colour, against Asha and Meera.', 'टीम बनाकर भी खेल सकते हैं। आप और रवि का एक रंग है, सामने आशा और मीरा हैं।'],
    ['A team adds its points together. The higher total wins, and if both are equal, both teams win.', 'टीम के दोनों के पॉइंट जुड़ते हैं। बड़ा जोड़ जीतता है, और बराबर हो तो दोनों टीमें जीतती हैं।'],
    ['Your shadow does no harm to Ravi’s two. It passes on and covers Asha’s two.', 'आपकी छाँव रवि के दो वाले का कुछ नहीं बिगाड़ती। वह आगे जाकर आशा के दो वाले को ढकती है।'],
    ['Sunshine and pieces stay separate, though. You cannot grow Ravi’s piece or spend Ravi’s sunshine.', 'पर धूप और टुकड़े अलग-अलग रहते हैं। आप रवि का टुकड़ा नहीं बढ़ा सकते, न उसकी धूप ले सकते हैं।'],
    ['If Ravi leaves, you play alone and Ravi’s points still count. If you both leave, the team loses.', 'रवि चला जाए, तो आप अकेले खेलते हैं और उसके पॉइंट गिने जाते हैं। दोनों चले जाएँ, तो टीम हारती है।'],
  ],
};
export default talk;
