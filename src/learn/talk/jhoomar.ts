// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Jhoomar together. Beads hang on threads from the ceiling. Red ones are yours, blue are Asha’s, gold are no one’s.', 'नमस्ते! चलिए, झूमर खेलना सीखते हैं। मोती धागों से छत पर लटके हैं। लाल आपके, नीले आशा के, और सुनहरे किसी के नहीं।'],
    ['First way to score. Every bead of yours that stays hanging gives you one point, so four beads make four.', 'पॉइंट का पहला तरीक़ा। आपका हर मोती जो टँगा रहे, एक पॉइंट देता है, तो चार मोती यानी चार।'],
    ['Second way. You snip a thread, and other beads drop down into your basket.', 'दूसरा तरीक़ा। आप धागा काटते हैं, और दूसरों के मोती आपकी टोकरी में गिरते हैं।'],
    ['A blue bead gives you one and a gold bead two, so you reach seven. Asha also has one bead fewer.', 'नीले मोती का एक और सुनहरे के दो, तो आप सात पर पहुँचे। और आशा का एक मोती कम हो गया।'],
  ],
  turn: [
    ['On your turn you cut a single thread, and it has to touch one of your beads. Those threads glow.', 'अपनी बारी में आप एक ही धागा काटते हैं, और वह आपके किसी मोती को छूना चाहिए। ऐसे धागे चमकते हैं।'],
    ['These three threads don’t touch any bead of yours, so you aren’t allowed to cut them.', 'ये तीन धागे आपके किसी मोती को नहीं छूते, इसलिए इन्हें आप नहीं काट सकते।'],
    ['Tap a glowing thread first. A dashed ring shows which beads are going to fall.', 'पहले किसी चमकते धागे पर टैप कीजिए। टूटे घेरे बताते हैं कि कौन से मोती गिरेंगे।'],
    ['Now press Snip and down they go. After that Asha plays.', 'अब काटो दबाइए और वे गिर जाते हैं। उसके बाद आशा की बारी है।'],
  ],
  held: [
    ['So when does a bead fall? Picture a tiny bug. If it can crawl along threads up to the ceiling, the bead stays.', 'तो मोती गिरता कब है? एक नन्हा कीड़ा सोचिए। अगर वह धागों पर चढ़कर छत तक पहुँच सके, तो मोती टँगा रहेगा।'],
    ['Snip here and the bug has no road up. That is why everything underneath drops.', 'यहाँ काटा तो कीड़े का ऊपर का रास्ता टूट गया। इसीलिए नीचे का सब गिर जाता है।'],
    ['This bead of yours has two roads up, one straight and one through Asha’s bead.', 'आपके इस मोती के पास ऊपर के दो रास्ते हैं, एक सीधा और एक आशा के मोती से होकर।'],
    ['Break one road and the other still holds it, so nothing falls.', 'एक रास्ता काटिए, दूसरा उसे थामे रहता है, तो कुछ नहीं गिरता।'],
  ],
  count: [
    ['How do we count? Add your basket and your beads still hanging. Right now that is zero and four, so four.', 'गिनती कैसे होती है? टोकरी और टँगे हुए मोती जोड़िए। अभी टोकरी में ज़ीरो और टँगे चार, यानी चार।'],
    ['Your cut puts one point and two points in the basket. Three and four make seven.', 'आपके कट से एक और दो पॉइंट टोकरी में आए। तीन और चार मिलकर सात।'],
    ['Then Asha cuts and drops a bead of yours. Only three still hang, so you have six.', 'फिर आशा ने काटकर आपका एक मोती गिरा दिया। अब तीन ही टँगे हैं, तो आपके छह।'],
    ['You drop a gold bead, which adds two to your basket. Five and three make eight.', 'आपने एक सुनहरा मोती गिराया, टोकरी में दो और। पाँच और तीन मिलकर आठ।'],
    ['Asha cuts again, and you are at seven. After eight cuts each the game is over, and the higher score wins.', 'आशा फिर काटती है, और आप सात पर आ गए। हर एक के आठ कट के बाद गेम ख़त्म, ज़्यादा पॉइंट वाला जीता।'],
  ],
  blue: [
    ['Now a simple catch. Below this thread hangs just one bead, and it is Asha’s.', 'अब एक आसान शिकार। इस धागे के नीचे बस एक मोती है, और वह आशा का है।'],
    ['It drops into your basket, so you gain one and get to five. Asha is one bead short.', 'वह आपकी टोकरी में आ गिरा, तो आपको एक और मिला, कुल पाँच। आशा का एक मोती घट गया।'],
  ],
  gold: [
    ['Gold beads belong to nobody. Cut here and only the gold one drops.', 'सुनहरे मोती किसी के नहीं होते। यहाँ काटें तो सिर्फ़ सुनहरा गिरेगा।'],
    ['A gold bead is worth two, so you go up to six. Asha loses nothing from it.', 'सुनहरा मोती दो पॉइंट का है, तो आप छह पर पहुँचे। आशा का इसमें कुछ नहीं जाता।'],
  ],
  big: [
    ['Before cutting, tap a thread and see what would drop. This one brings down a blue bead, worth one.', 'काटने से पहले धागे पर टैप करके देखिए कि क्या गिरेगा। इससे एक नीला मोती गिरेगा, एक पॉइंट का।'],
    ['Try another. This thread drops a gold bead, which is worth two.', 'दूसरा देखिए। इस धागे से सुनहरा मोती गिरेगा, जो दो का है।'],
    ['This one drops both a blue and a gold bead, so three at once. Great, press Snip!', 'इससे नीला और सुनहरा दोनों गिरेंगे, यानी एक साथ तीन। बढ़िया, काटो दबाइए!'],
  ],
  own: [
    ['But be careful. Under this thread one of your own beads is hanging too.', 'पर ज़रा ध्यान से। इस धागे के नीचे आपका अपना मोती भी लटका है।'],
    ['You win one and two, but lose one for your own bead. So you end up with six.', 'एक और दो पॉइंट मिलते हैं, पर अपना मोती गिरने से एक घटता है। तो आप छह पर रह गए।'],
    ['Cut one thread further down and your bead survives. Then you get seven, one better.', 'एक धागा और नीचे काटें तो आपका मोती बच जाता है। तब सात मिलते हैं, एक ज़्यादा।'],
  ],
  raid: [
    ['Asha can do this to you. This bead of yours hangs from hers, and she can cut the thread in between.', 'आशा भी ऐसा कर सकती है। आपका यह मोती उसके मोती से लटका है, और वह बीच का धागा काट सकती है।'],
    ['Then it falls into her basket. You drop to three and she climbs to five.', 'तब वह उसकी टोकरी में गिरता है। आप तीन पर आ जाते हैं और वह पाँच पर।'],
    ['These two beads are safe, because Asha’s beads touch none of their threads to the ceiling.', 'ये दो मोती महफ़ूज़ हैं, क्योंकि इनके छत तक के धागे आशा के किसी मोती को नहीं छूते।'],
  ],
  quiet: [
    ['There is also a quiet cut. Your bead has two threads, and you snip the one going to Asha’s bead.', 'एक शांत कट भी होता है। आपके मोती के दो धागे हैं, और आप आशा के मोती वाला धागा काटते हैं।'],
    ['Nothing drops, so no points move at all. You stay on four.', 'कुछ नहीं गिरता, तो किसी के पॉइंट नहीं बदलते। आप चार पर ही हैं।'],
    ['The gain is safety. Asha can’t reach your bead or the gold one now, and you can take the gold later.', 'फ़ायदा है हिफ़ाज़त। अब आशा आपके मोती और सुनहरे तक नहीं पहुँच सकती, सुनहरा आप बाद में गिरा लीजिए।'],
  ],
  wrong: [
    ['A quiet cut can backfire. Same bead, but this time you snip the thread going to the ceiling.', 'शांत कट उल्टा भी पड़ सकता है। वही मोती, पर इस बार आप छत वाला धागा काटते हैं।'],
    ['Nothing falls yet. But now two beads rest on one thread, and that thread touches Asha’s bead.', 'अभी कुछ नहीं गिरा। पर अब दो मोती एक ही धागे पर हैं, और वह धागा आशा के मोती को छूता है।'],
    ['So Asha snips it and makes a big haul. Your bead is lost, and she jumps to seven.', 'तो आशा उसे काटकर बड़ी कमाई कर लेती है। आपका मोती गया, और वह सात पर पहुँच गई।'],
  ],
  must: [
    ['Skipping is not allowed, you have to cut. A quiet cut saves you here, since nothing drops.', 'बारी छोड़ी नहीं जा सकती, काटना ही पड़ता है। यहाँ शांत कट बचाता है, क्योंकि कुछ नहीं गिरता।'],
    ['Asha is forced to cut as well. But every thread she can use is holding one of her own beads.', 'आशा को भी काटना पड़ेगा। पर उसके हर धागे पर उसी का कोई मोती टँगा है।'],
    ['So she loses a bead of her own and drops to three. Save a quiet cut for moments like this.', 'तो उसका अपना मोती गिरता है और वह तीन पर आ जाती है। ऐसे वक़्त के लिए एक शांत कट बचाकर रखिए।'],
  ],
  skip: [
    ['Now Asha is down to a single bead. When her turn comes, she has to cut that one’s thread.', 'अब आशा के पास एक ही मोती बचा है। अपनी बारी में उसे उसी का धागा काटना पड़ेगा।'],
    ['With no beads left she has nothing to cut, so her turns are skipped from now on.', 'अब कोई मोती नहीं, तो काटने को धागा भी नहीं। इसलिए आगे उसकी बारी छोड़ दी जाती है।'],
    ['What is in her basket stays, one point. Everyone else keeps cutting.', 'उसकी टोकरी का एक पॉइंट बना रहता है। बाक़ी लोग काटते रहते हैं।'],
  ],
  cuts: [
    ['Who begins? The first game is by luck. On a replay, whoever finished last goes first.', 'शुरू कौन करे? पहली बार क़िस्मत तय करती है। दोबारा खेलें तो जो पिछली बार आख़िरी रहा, वह पहले।'],
    ['Two players get eight cuts each, three players get seven, and four or five players get six.', 'दो खिलाड़ी हों तो हर एक के आठ कट, तीन हों तो सात, और चार या पाँच हों तो छह।'],
    ['The number next to the scissors tells how many cuts you still have. After one out of eight, seven remain.', 'कैंची के पास वाला नंबर बताता है कि आपके कितने कट बाक़ी हैं। आठ में से एक गया, सात बचे।'],
    ['The game is over once all cuts are used up, or when no one has any thread to cut.', 'सारे कट ख़त्म होने पर गेम पूरा होता है, या जब किसी के पास काटने को धागा न रहे।'],
  ],
  level: [
    ['What about a tie? Three plus three makes six for both, so you are both first. There is no extra cutting.', 'बराबरी हो तो? तीन और तीन, दोनों के छह, तो दोनों पहले नंबर पर। कोई और कट नहीं होता।'],
  ],
  time: [
    ['Some tables time every turn. If your clock runs out, a cut gets made on your behalf.', 'कुछ टेबल पर हर बारी का समय तय होता है। समय निकल जाए तो आपकी तरफ़ से एक कट कर दिया जाता है।'],
  ],
  leave: [
    ['If Ravi walks out, his green beads stay up where they are.', 'रवि चला जाए, तो भी उसके हरे मोती वहीं टँगे रहते हैं।'],
    ['You can still score from them. Here his bead and Asha’s give one each, so you reach five.', 'उनसे अब भी पॉइंट मिलते हैं। यहाँ उसके और आशा के मोती से एक-एक मिला, तो आप पाँच पर।'],
    ['Ravi is placed last. If only two were playing, the one who stays wins right away.', 'रवि सबसे आख़िरी माना जाता है। अगर दो ही खेल रहे हों, तो रुकने वाला तुरंत जीत जाता है।'],
  ],
  more: [
    ['With a bigger group the idea is the same. Any bead that is not yours can earn you points.', 'ज़्यादा लोग हों तब भी बात वही है। जो मोती आपका नहीं, वह आपको पॉइंट दिला सकता है।'],
    ['Here Asha’s bead gives one and Ravi’s gives one, so you go from three to five.', 'यहाँ आशा के मोती से एक और रवि के मोती से एक मिला, तो तीन से पाँच।'],
    ['The real board is larger, with thirty beads, or forty two when four or five play.', 'असली बोर्ड बड़ा होता है, तीस मोती, और चार या पाँच खिलाड़ी हों तो बयालीस।'],
  ],
  teams: [
    ['In team play you partner with Ravi. All blue beads are shared by you two, and orange ones are the other team’s.', 'टीम वाले खेल में आप और रवि साथ हैं। सारे नीले मोती आप दोनों के, और नारंगी दूसरी टीम के।'],
    ['Either of you can cut at any blue bead. If a blue one drops, your team loses a point, no matter who cut.', 'आप में से कोई भी किसी नीले मोती पर काट सकता है। नीला गिरा तो टीम का एक पॉइंट गया, काटा चाहे किसी ने हो।'],
    ['A team adds both baskets and all blue beads still up. Three, two and two make seven.', 'टीम में दोनों टोकरियाँ और बचे हुए नीले मोती जुड़ते हैं। तीन, दो और दो मिलकर सात।'],
    ['Should your partner leave, you play on, and his basket still counts for you.', 'साथी चला जाए तो आप खेलते रहते हैं, और उसकी टोकरी अब भी गिनी जाती है।'],
  ],
  lastcut: [
    ['Now the other mode, Last cut. Just as before, you snip one glowing thread that touches your bead.', 'अब दूसरा खेल, आख़िरी कट। पहले की तरह अपने मोती को छूता एक चमकता धागा काटिए।'],
    ['This mode is for two players only. Each time you cut at your bead, you score one point.', 'यह सिर्फ़ दो खिलाड़ियों के लिए है। अपने मोती पर हर बार काटने का एक पॉइंट मिलता है।'],
    ['Two beads drop here, yet you get just one point, because the cut is what counts.', 'यहाँ दो मोती गिरे, फिर भी पॉइंट एक ही मिला, क्योंकि गिनती कट की होती है।'],
    ['Hanging beads earn nothing in this mode, and you are not limited to eight cuts.', 'इस खेल में टँगे मोतियों का कोई पॉइंट नहीं, और आठ कट की कोई सीमा भी नहीं।'],
  ],
  lastwin: [
    ['Here is the finish. Three threads remain, two of yours and one of Asha’s, and she plays now.', 'अब अंत देखिए। तीन धागे बचे हैं, दो आपके और एक आशा का, और बारी उसकी है।'],
    ['She snips her very last thread.', 'वह अपना आख़िरी धागा काट देती है।'],
    ['Then you cut. Asha is left with no thread, so the last cut is yours and you win!', 'फिर आप काटते हैं। आशा के पास कोई धागा नहीं बचा, आख़िरी कट आपका हुआ, आप जीत गए!'],
    ['Points don’t decide this, the last cut does. So knock down her beads and she will have fewer threads.', 'फ़ैसला पॉइंट से नहीं, आख़िरी कट से होता है। तो उसके मोती गिराइए, उसके धागे कम होते जाएँगे।'],
  ],
};
export default talk;
