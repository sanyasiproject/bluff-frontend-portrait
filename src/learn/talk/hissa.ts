// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Hissa together. There are five goods, mango, chilli, onion, coconut and banana. This tile holds three baskets of mango.', 'नमस्ते! चलिए, हिस्सा खेलना सीखते हैं। पाँच सामान हैं, आम, मिर्च, प्याज़, नारियल और केला। इस टाइल में आम की तीन टोकरियाँ हैं।'],
    ['Round by round you collect baskets. Now you have four of mango, one of chilli and three of onion.', 'राउंड दर राउंड आप टोकरियाँ जमा करते हैं। अब आपके पास आम की चार, मिर्च की एक और प्याज़ की तीन टोकरियाँ हैं।'],
    ['Look at mango first. You have more baskets than anyone, so you get six points. Asha comes second and gets three.', 'पहले आम देखिए। आपके पास सबसे ज़्यादा टोकरियाँ हैं, तो आपको छह पॉइंट। आशा दूसरे नंबर पर है, उसे तीन।'],
    ['Now chilli. Here Asha has the most, so she gets six points and you get three.', 'अब मिर्च। इसमें आशा सबसे आगे है, तो उसे छह पॉइंट और आपको तीन।'],
    ['Only you have onion, so six points come to you. Six, three and six make fifteen.', 'प्याज़ सिर्फ़ आपके पास है, तो छह पॉइंट आपके। छह, तीन और छह मिलकर पंद्रह।'],
  ],
  turn: [
    ['Now a turn. Each round brings a new strip of tiles. This time you cut it, with your one knife.', 'अब बारी की बात। हर राउंड में टाइलों की नई पट्टी आती है। इस बार आप अपने एक चाकू से उसे काटते हैं।'],
    ['Tap the gap between two tiles and the knife sits there. Tap again and it lifts off.', 'दो टाइलों के बीच की जगह पर टैप कीजिए, चाकू वहाँ लग जाता है। फिर टैप कीजिए, तो हट जाता है।'],
    ['Press Cut. The strip breaks into two pieces, one for you and one for Asha.', 'काटो दबाइए। पट्टी के दो टुकड़े हो जाते हैं, एक आपके लिए, एक आशा के लिए।'],
    ['You cut, so Asha picks first. She takes the right piece with onion and banana, and gets twelve points.', 'आपने काटा, तो पहले आशा चुनती है। वह प्याज़ और केले वाला दायाँ टुकड़ा लेती है, और बारह पॉइंट पाती है।'],
    ['The piece left over is for the cutter. So mango and chilli come to you, and that is twelve points.', 'बचा हुआ टुकड़ा काटने वाले का होता है। तो आम और मिर्च आपके, यानी बारह पॉइंट।'],
  ],
  choose: [
    ['Next round it turns around. Asha cuts, so you get to choose first.', 'अगले राउंड में उल्टा होता है। आशा काटती है, तो पहले चुनने का मौक़ा आपका।'],
    ['Tap a piece to see what it gives. Here just three, for banana, because you already lead in mango.', 'टुकड़े पर टैप करके देखिए कि क्या मिलेगा। यहाँ सिर्फ़ केले के तीन, क्योंकि आम में आप पहले से आगे हैं।'],
    ['The other piece is better. Six for coconut and three for onion make nine.', 'दूसरा टुकड़ा बेहतर है। नारियल के छह और प्याज़ के तीन, कुल नौ।'],
    ['So press Take. Those baskets are now yours.', 'तो उठाओ दबाइए। वे टोकरियाँ अब आपकी हैं।'],
    ['Asha cut, so the last piece stays with her. That makes her second in mango, worth three points.', 'आशा ने काटा था, तो आख़िरी टुकड़ा उसका। इससे वह आम में दूसरे नंबर पर आ गई, तीन पॉइंट।'],
  ],
  round: [
    ['Here is how the game goes on. The cutting changes hands every round. Asha cut last, so now you cut.', 'गेम ऐसे चलता है। काटने वाला हर राउंड बदलता है। पिछली बार आशा ने काटा, तो अब आप काटते हैं।'],
    ['Nothing is thrown away. New baskets join the old ones, and points are worked out again after every piece.', 'कुछ भी हटता नहीं। नई टोकरियाँ पुरानी में जुड़ती हैं, और हर टुकड़े के बाद पॉइंट दोबारा गिने जाते हैं।'],
    ['With two players there are six rounds. When the last one ends, whoever has more points wins.', 'दो खिलाड़ी हों तो छह राउंड होते हैं। आख़िरी राउंड के बाद जिसके पॉइंट ज़्यादा, वह जीतता है।'],
  ],
  three: [
    ['Now three players have chilli. Asha holds five baskets, you hold three and Ravi just one.', 'अब तीन खिलाड़ियों के पास मिर्च है। आशा के पास पाँच टोकरियाँ, आपके पास तीन और रवि के पास एक।'],
    ['Only two places get points. Asha gets six, you get three, and Ravi in third place gets nothing.', 'पॉइंट सिर्फ़ पहले दो को मिलते हैं। आशा को छह, आपको तीन, और तीसरे नंबर के रवि को कुछ नहीं।'],
    ['Even with four baskets you would get the same. To come first you need just one more than the others.', 'चार टोकरियाँ होतीं तब भी यही मिलता। आगे रहने के लिए दूसरों से बस एक टोकरी ज़्यादा काफ़ी है।'],
  ],
  one: [
    ['A small surprise now. You choose between one basket of coconut on the left and five of mango on the right.', 'अब एक मज़ेदार बात। आपको चुनना है, बाएँ नारियल की एक टोकरी या दाएँ आम की पाँच।'],
    ['Five mangoes look tempting. But you already lead in mango, so more of it adds no points at all.', 'पाँच आम लुभाते हैं। पर आम में आप पहले से आगे हैं, तो और आम से कोई पॉइंट नहीं बढ़ता।'],
    ['The single coconut is worth six, because no one else has any coconut yet.', 'अकेला नारियल छह पॉइंट देता है, क्योंकि अभी और किसी के पास नारियल नहीं है।'],
    ['So do not go by the big numbers. Trust the points the game shows you.', 'तो बड़े नंबर देखकर मत चुनिए। गेम जो पॉइंट दिखाता है, उन पर भरोसा कीजिए।'],
  ],
  pass: [
    ['Points can move back and forth. Asha has three onion baskets and you have two, so she gets six and you three.', 'पॉइंट ऊपर नीचे होते हैं। प्याज़ की आशा के पास तीन टोकरियाँ हैं और आपके पास दो, तो उसे छह, आपको तीन।'],
    ['You pick up two more and go ahead. You gain three points and Asha loses three.', 'आप दो और लेकर आगे निकल जाते हैं। आपके तीन पॉइंट बढ़ते हैं और आशा के तीन घटते हैं।'],
    ['Then Asha grabs two more. She has five against your four, so you drop three points.', 'फिर आशा दो और ले लेती है। अब उसके पाँच और आपके चार, तो आपके तीन पॉइंट घट गए।'],
    ['Your baskets never leave you, but their points can keep changing until the last round.', 'टोकरियाँ आपके पास ही रहती हैं, पर उनके पॉइंट आख़िरी राउंड तक बदल सकते हैं।'],
  ],
  same: [
    ['What if two are level? You and Asha both have two banana baskets, so you each get the full six.', 'अगर दो बराबर हों तो? आपके और आशा के पास केले की दो-दो टोकरियाँ हैं, तो दोनों को पूरे छह।'],
    ['Ravi has one basket. He is the next one down, so he still earns three.', 'रवि के पास एक टोकरी है। वह आप दोनों के ठीक बाद है, तो उसे फिर भी तीन मिलते हैं।'],
    ['Asha adds two and Ravi adds one. Now you and Ravi are tied for second, with three each.', 'आशा दो और रवि एक टोकरी जोड़ता है। अब आप और रवि दूसरे नंबर पर बराबर हैं, दोनों को तीन-तीन।'],
  ],
  spoiled: [
    ['Watch out for spoiled tiles. Each one you pick up takes away two points.', 'सड़ी टाइलों से बचकर रहिए। हर सड़ी टाइल उठाने पर आपके दो पॉइंट कटते हैं।'],
    ['Still, this piece is the best one. Coconut gives six, the spoiled tile takes two, so you gain four.', 'फिर भी यही टुकड़ा सबसे अच्छा है। नारियल के छह मिले, सड़ी टाइल के दो कटे, तो चार का फ़ायदा।'],
    ['So you take it. That bad tile stays with you right to the end, and you now have ten points.', 'तो आप इसे ले लेते हैं। वह सड़ी टाइल आख़िर तक आपके पास रहेगी, और अब आपके दस पॉइंट हैं।'],
    ['Two spoiled tiles cost four points. So your score can even drop below zero.', 'दो सड़ी टाइलें चार पॉइंट काटती हैं। इसलिए आपके पॉइंट ज़ीरो से भी नीचे जा सकते हैं।'],
  ],
  where: [
    ['Now, where should you cut? Nobody owns a basket yet, so every good here is worth six points.', 'अब सवाल है, काटें कहाँ? अभी किसी के पास टोकरी नहीं है, तो यहाँ हर सामान छह पॉइंट का है।'],
    ['Say you put the knife here, leaving one tile on the left and three on the right.', 'मान लीजिए आपने चाकू यहाँ रखा, बाईं तरफ़ एक टाइल और दाईं तरफ़ तीन।'],
    ['Asha picks first and grabs the big piece worth eighteen. You are left with only six.', 'आशा पहले चुनती है और अठारह वाला बड़ा टुकड़ा ले जाती है। आपके हिस्से सिर्फ़ छह।'],
    ['A smarter way is to cut so that both pieces are worth having.', 'समझदारी इसमें है कि ऐसे काटिए कि दोनों टुकड़े अच्छे हों।'],
    ['Now whichever one Asha takes, you still get twelve points.', 'अब आशा कोई भी टुकड़ा ले, आपको बारह पॉइंट तो मिलेंगे ही।'],
  ],
  order: [
    ['Who picks first with three players? You need three pieces, so there are two knives, and you cut.', 'तीन खिलाड़ी हों तो पहले कौन चुने? तीन टुकड़े चाहिए, तो दो चाकू हैं, और इस बार काटते आप हैं।'],
    ['The player after the cutter goes first. That is Asha.', 'काटने वाले के बाद जिसकी बारी है, वह पहले चुनता है। यानी आशा।'],
    ['Next comes Ravi, who picks from the two pieces still there.', 'उसके बाद रवि, बचे हुए दो टुकड़ों में से चुनता है।'],
    ['Ravi takes the middle piece. The one remaining is yours, because you did the cutting.', 'रवि बीच वाला ले लेता है। जो बचा वह आपका, क्योंकि काटा आपने था।'],
    ['In the next round Asha cuts. So Ravi picks first, then you, and Asha takes what is left.', 'अगले राउंड में आशा काटती है। तो पहले रवि चुनता है, फिर आप, और आख़िर में आशा।'],
  ],
  start: [
    ['Who cuts first? Luck decides. Here it lands on Asha, and after her the turn moves around.', 'पहले कौन काटेगा? यह क़िस्मत तय करती है। यहाँ आशा चुनी गई, फिर बारी आगे घूमती है।'],
    ['Play again and whoever finished last cuts first. Here that is Ravi.', 'दोबारा खेलें तो जो पिछली बार आख़िरी रहा, वह पहले काटता है। यहाँ वह रवि है।'],
  ],
  time: [
    ['What about the clock? You get forty five seconds to make your cut.', 'घड़ी का क्या? काटने के लिए आपके पास पैंतालीस सेकंड होते हैं।'],
    ['If time runs out, the game cuts for you, into pieces of nearly equal length.', 'समय निकल जाए तो गेम ख़ुद काट देता है, लगभग बराबर लंबाई के टुकड़े।'],
    ['A room may time the choosing as well. If you are too slow, the game picks a piece for you.', 'कुछ रूम में चुनने का भी टाइमर होता है। देर हुई तो गेम आपके लिए टुकड़ा चुन लेता है।'],
    ['But it goes for more baskets, not more points. This piece got you nothing, so choose in time yourself.', 'पर वह टोकरियों की गिनती देखता है, पॉइंट नहीं। इस टुकड़े से कुछ नहीं मिला, इसलिए समय पर ख़ुद चुनिए।'],
  ],
  leave: [
    ['Suppose Ravi quits the game. From now on he picks up no more pieces.', 'मान लीजिए रवि गेम छोड़ देता है। अब वह कोई टुकड़ा नहीं उठाएगा।'],
    ['His baskets are still counted, though. He leads in onion, so you remain second with three points.', 'पर उसकी टोकरियाँ गिनी जाती रहती हैं। प्याज़ में वही आगे है, तो आप दूसरे ही रहते हैं, तीन पॉइंट।'],
    ['With two players left, you only need two pieces. So you cut with a single knife.', 'अब दो ही खिलाड़ी बचे हैं, तो दो टुकड़े काफ़ी हैं। आप एक ही चाकू से काटते हैं।'],
    ['In the final list Ravi sits below everyone who stayed, even if his points are higher.', 'आख़िरी नतीजे में रवि रुकने वाले सब खिलाड़ियों से नीचे रहता है, चाहे उसके पॉइंट ज़्यादा हों।'],
    ['And if Asha also leaves, the game stops right away and you are the winner.', 'और आशा भी चली जाए, तो गेम वहीं ख़त्म हो जाता है और जीत आपकी।'],
  ],
  middle: [
    ['What if someone quits midway? It was Ravi’s turn to cut, and he leaves.', 'कोई बीच में चला जाए तो? काटने की बारी रवि की थी, और वह चला गया।'],
    ['Then the next player cuts that very strip, and that means you.', 'तब अगला खिलाड़ी वही पट्टी काटता है, यानी आप।'],
    ['Another case. You made three pieces and Asha has taken one, and then Ravi leaves.', 'एक और हालत। आपने तीन टुकड़े किए, आशा एक ले चुकी है, और तभी रवि चला जाता है।'],
    ['Since you were the cutter, you can pick either of the two pieces that remain.', 'काटा आपने था, तो बचे हुए दो टुकड़ों में से कोई भी आप चुन सकते हैं।'],
    ['The leftover piece goes to no one. The same happens when the cutter is the one who leaves.', 'जो टुकड़ा बच गया, वह किसी को नहीं मिलता। काटने वाला चला जाए तब भी ऐसा ही होता है।'],
  ],
  equal: [
    ['How about a tie at the end? You and Asha both finish on eighteen, so you share first place and both win.', 'आख़िर में बराबरी हो जाए तो? आपके और आशा के अठारह-अठारह पॉइंट हैं, तो दोनों पहले नंबर पर, दोनों जीते।'],
    ['Ravi has less, so he counts as third. No one gets second place.', 'रवि के पॉइंट कम हैं, तो वह तीसरे नंबर पर है। दूसरा नंबर किसी को नहीं मिलता।'],
  ],
  players: [
    ['The strip grows with the group. Two players get seven tiles, one knife and six rounds, cutting three times each.', 'खिलाड़ियों के साथ पट्टी बदलती है। दो खिलाड़ी हों तो सात टाइलें, एक चाकू, छह राउंड, और हर कोई तीन बार काटता है।'],
    ['For three players it is nine tiles, two knives and six rounds, so everyone cuts twice.', 'तीन खिलाड़ी हों तो नौ टाइलें, दो चाकू और छह राउंड, और हर कोई दो बार काटता है।'],
    ['Four players get twelve tiles, three knives and four rounds. Each one cuts a single time.', 'चार खिलाड़ी हों तो बारह टाइलें, तीन चाकू और चार राउंड। हर कोई एक बार काटता है।'],
    ['Five players get fifteen tiles, four knives and five rounds. Again each one cuts only once.', 'पाँच खिलाड़ी हों तो पंद्रह टाइलें, चार चाकू और पाँच राउंड। यहाँ भी हर कोई एक ही बार काटता है।'],
  ],
  team: [
    ['Now team play. You pair with Ravi, and Asha pairs with Meera. You have two mango baskets and so does Ravi.', 'अब टीम वाला खेल। आप और रवि साथ हैं, आशा और मीरा साथ। आम की दो टोकरियाँ आपके पास हैं और दो रवि के पास।'],
    ['A team’s baskets are added up. Two and two make four, which beats three, so your team leads in mango.', 'टीम की टोकरियाँ जोड़ी जाती हैं। दो और दो चार, जो तीन से ज़्यादा है, तो आम में आपकी टीम आगे।'],
    ['Points belong to the whole team. Six for mango, three for chilli and six for coconut make fifteen.', 'पॉइंट पूरी टीम के होते हैं। आम के छह, मिर्च के तीन और नारियल के छह, कुल पंद्रह।'],
    ['Your team already leads in mango. So pick up something the team is missing, like banana.', 'आम में आपकी टीम पहले ही आगे है। तो वह लीजिए जो टीम के पास नहीं है, जैसे केला।'],
    ['The team with the bigger total wins, here fifteen against nine. If the totals match, both teams win.', 'जिस टीम का जोड़ बड़ा, वह जीतती है, यहाँ नौ के सामने पंद्रह। बराबर हो तो दोनों टीमें जीतती हैं।'],
    ['If Ravi quits, you carry on alone and his baskets stay with you. If you quit as well, your team loses.', 'रवि चला जाए तो आप अकेले खेलते रहते हैं और उसकी टोकरियाँ बनी रहती हैं। आप भी चले जाएँ, तो टीम हार जाती है।'],
  ],
  free: [
    ['There is one more way to play, called Free split. No knife here. You sort the tiles into piles A and B.', 'खेलने का एक और तरीक़ा है, खुला बँटवारा। इसमें चाकू नहीं होता। आप टाइलों के दो ढेर बनाते हैं, ए और बी।'],
    ['Pile A is switched on. Tap the tiles you want in it, even if they are not next to each other.', 'अभी ढेर ए चुना हुआ है। जो टाइलें उसमें चाहिए, उन पर टैप कीजिए, चाहे वे साथ-साथ न हों।'],
    ['Now tap B and then all the other tiles. Neither pile can be left empty.', 'अब बी पर टैप कीजिए, फिर बाक़ी सारी टाइलों पर। कोई भी ढेर ख़ाली नहीं रह सकता।'],
    ['Press Cut, and just like before, Asha gets the first pick.', 'काटो दबाइए, और पहले की तरह पहला चुनाव आशा का।'],
    ['She takes the left pile, so the other is yours. Six and six, minus two for the spoiled tile, give you ten.', 'वह बायाँ ढेर लेती है, तो दूसरा आपका। छह और छह, उसमें से सड़ी टाइल के दो कम, यानी दस।'],
  ],
};
export default talk;
