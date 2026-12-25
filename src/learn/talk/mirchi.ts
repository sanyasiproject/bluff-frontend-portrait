// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Mirchi Maidan together. Crop hides under the green squares, but so do some chillies. Your red digger goes digging for the crop.', 'नमस्ते! चलिए, मिर्ची मैदान खेलना सीखते हैं। हरे ख़ानों के नीचे फ़सल है, पर कुछ में मिर्ची भी। आपका लाल खुदाईवाला फ़सल खोदने जाता है।'],
    ['Dig here. There is no chilli, so your digger picks up one basket of crop. No points yet, though.', 'यहाँ खोदिए। मिर्ची नहीं निकली, तो आपके खुदाईवाले को एक टोकरी फ़सल मिल गई। पर पॉइंट अभी नहीं मिले।'],
    ['First way to score: carry the crop home to the bottom row. Every basket you bring home is worth one point.', 'पॉइंट का पहला तरीक़ा, फ़सल को घर यानी सबसे नीचे की कतार तक लाइए। घर पहुँची हर टोकरी का एक पॉइंट।'],
    ['Second way: you had hidden a chilli here. Asha dug it up and got burnt, so you get two points. One and two make three.', 'दूसरा तरीक़ा, यहाँ आपने मिर्ची छिपाई थी। आशा ने खोदा और जल गई, तो आपको दो पॉइंट। एक और दो, तीन।'],
    ['The game lasts twenty five rounds. Whoever has the most points at the end wins.', 'गेम पच्चीस राउंड चलता है। आख़िर में जिसके पॉइंट सबसे ज़्यादा हों, वही जीतता है।'],
  ],
  hide: [
    ['Now the start of a new game. Every square is closed. Before any digging, everyone hides chillies. You get five to hide.', 'अब नए गेम की शुरुआत। सारे ख़ाने बंद हैं। खुदाई से पहले सब मिर्चियाँ छिपाते हैं। आपको पाँच छिपानी हैं।'],
    ['Tap green squares to hide them. Dark squares are not allowed, so leave the gold, the middle and the bottom row.', 'मिर्ची छिपाने के लिए हरे ख़ाने दबाइए। गहरे रंग वालों में नहीं छिपा सकते, यानी सोना, बीच और सबसे नीचे की कतार।'],
    ['Once all five are picked, press Plant. Only you know where your chillies are.', 'पाँचों चुन लीं तो छिपाओ दबाइए। आपकी मिर्चियाँ कहाँ हैं, यह सिर्फ़ आपको पता है।'],
    ['Asha hides five as well, and the game adds three wild ones. So eight chillies out there are unknown to you.', 'आशा भी पाँच छिपाती है, और गेम तीन जंगली मिर्चियाँ डालता है। तो आठ मिर्चियाँ ऐसी हैं जो आपको नहीं पता।'],
    ['Now the bottom row and the middle open up, and the digging begins!', 'अब सबसे नीचे की कतार और बीच का हिस्सा खुल जाता है, और खुदाई शुरू!'],
  ],
  round: [
    ['Now, one round. The red one and two are your two diggers. Each of them gets one job every round.', 'अब एक राउंड देखिए। लाल एक और दो आपके दो खुदाईवाले हैं। हर राउंड में दोनों को एक-एक काम देना है।'],
    ['For digger one, tap a green square with a gold line next to it. That is where it will dig.', 'खुदाईवाले एक के लिए उसके पास सुनहरी लाइन वाला हरा ख़ाना दबाइए। वह वहीं खोदेगा।'],
    ['For digger two, tap an open square with a dashed line. It will walk over to that spot.', 'खुदाईवाले दो के लिए टूटी लाइन वाला खुला ख़ाना दबाइए। वह चलकर वहाँ जाएगा।'],
    ['Now press Lock in. Asha chooses her jobs too, and nobody can see what the others chose.', 'अब पक्का करो दबाइए। आशा भी अपने काम चुनती है, और कोई दूसरों के काम नहीं देख सकता।'],
    ['Once everyone has locked in, everything happens together, and then the next round starts. Two and one more basket make three.', 'सबके पक्का करते ही सारे काम एक साथ होते हैं, फिर अगला राउंड। दो टोकरी और एक, तीन।'],
  ],
  move: [
    ['Walking first. A digger can move one or two steps across open squares, even slanting from corner to corner.', 'पहले चलना। खुदाईवाला खुले ख़ानों पर एक या दो क़दम चल सकता है, कोने से तिरछा भी।'],
    ['It walked here, and that was its whole job for this round. It can dig in the next one.', 'वह चलकर यहाँ आ गया, और इस राउंड का उसका काम इतना ही था। खोदना अगले राउंड में।'],
    ['A digger can dig any green square touching the one it stands on. Even touching at a corner is enough.', 'खुदाईवाला अपने ख़ाने को छूता कोई भी हरा ख़ाना खोद सकता है। सिर्फ़ कोना छूता हो तो भी।'],
    ['Dig here. No chilli, so the digger now holds one basket. The little brown sign shows it.', 'यहाँ खोदिए। मिर्ची नहीं है, तो खुदाईवाले के पास एक टोकरी आ गई। छोटा भूरा निशान यही बताता है।'],
    ['Green squares and burnt chillies block the way like walls. Other diggers do not, so you can walk right past them.', 'हरे ख़ाने और जली मिर्ची दीवार की तरह रास्ता रोकते हैं। दूसरे खुदाईवाले नहीं रोकते, उनके ऊपर से निकल सकते हैं।'],
  ],
  number: [
    ['Now the numbers. A number tells you how many chillies touch that square, corners included. This one says two.', 'अब नंबर समझिए। नंबर बताता है कि उस ख़ाने को कितनी मिर्चियाँ छूती हैं, कोने वाली भी। यहाँ दो है।'],
    ['Peek under the green and you see it: yes, two chillies are touching this square.', 'हरे के नीचे झाँककर देखिए। हाँ, इस ख़ाने को दो मिर्चियाँ छू रही हैं।'],
    ['This one is touching only one green square. So the chilli has to be right there!', 'इस एक को बस एक ही हरा ख़ाना छूता है। तो मिर्ची ज़रूर उसी में है!'],
    ['This other one touches that same chilli and one more green square. Its one chilli is found, so the other square is safe. Dig it!', 'यह दूसरा एक उसी मिर्ची को और एक हरे ख़ाने को छूता है। उसकी मिर्ची मिल चुकी, तो वह ख़ाना सुरक्षित है। खोदिए!'],
    ['An open square with no number means zero. No chilli is touching it at all.', 'जिस खुले ख़ाने पर कोई नंबर नहीं, वहाँ शून्य समझिए। उसे एक भी मिर्ची नहीं छूती।'],
  ],
  home: [
    ['Now scoring. Your digger two is holding three baskets. While it is out on the field, they are not points yet.', 'अब पॉइंट की बात। आपके खुदाईवाले दो के पास तीन टोकरियाँ हैं। जब तक वह खेत में है, ये पॉइंट नहीं बनतीं।'],
    ['It walks home to the bottom row, and now each basket counts. Three baskets give three points.', 'वह चलकर घर यानी नीचे की कतार में आ गया, और अब टोकरियाँ गिनी गईं। तीन टोकरी, तीन पॉइंट।'],
    ['Digger one is already at home, and it can dig right from there too.', 'खुदाईवाला एक पहले से घर पर खड़ा है, और वहीं से खोद भी सकता है।'],
    ['No chilli! Since it is already home, the basket counts at once. One point for you.', 'मिर्ची नहीं निकली! वह घर पर ही है, इसलिए टोकरी तुरंत गिनी गई। आपको एक पॉइंट।'],
  ],
  gold: [
    ['Now the gold square. It gives three baskets in one go, and it is safe, because a chilli never hides under gold.', 'अब सुनहरा ख़ाना। यह एक साथ तीन टोकरियाँ देता है, और सुरक्षित है, क्योंकि सोने के नीचे मिर्ची कभी नहीं होती।'],
    ['You dug it and got three baskets. A digger cannot carry more than three, so now it is full.', 'आपने खोदा और तीन टोकरियाँ मिलीं। खुदाईवाला तीन से ज़्यादा नहीं उठा सकता, तो अब वह भरा हुआ है।'],
    ['If it digs again now, the square opens, but the fourth basket is wasted because only three fit.', 'अब वह फिर खोदे तो ख़ाना खुल जाएगा, पर चौथी टोकरी बेकार जाएगी, क्योंकि जगह तीन की ही है।'],
    ['What if the digger already has two baskets? How much would the gold give it then?', 'अगर खुदाईवाले के पास पहले से दो टोकरियाँ हों, तो सोने से कितनी मिलेंगी? ज़रा सोचिए।'],
    ['Only one more, since three is the limit. So take your baskets home before you dig gold.', 'सिर्फ़ एक और, क्योंकि हद तीन की है। इसलिए सोना खोदने से पहले टोकरियाँ घर पहुँचा दीजिए।'],
  ],
  burn: [
    ['Careful now. Your digger is holding two baskets, wants one more, and digs right here.', 'अब ज़रा सावधान। आपके खुदाईवाले के पास दो टोकरियाँ हैं, एक और के लालच में वह यहाँ खोदता है।'],
    ['A chilli! Your digger is burnt. Asha had hidden it, so she gets two points. One and two make three.', 'मिर्ची! आपका खुदाईवाला जल गया। यह आशा ने छिपाई थी, तो उसे दो पॉइंट मिले। एक और दो, तीन।'],
    ['The burnt digger goes back to where it started, and its two baskets drop where it was standing.', 'जला हुआ खुदाईवाला अपने शुरू वाले ख़ाने पर लौट जाता है, और दोनों टोकरियाँ वहीं गिर जाती हैं।'],
    ['That burnt square is now closed for walking, but the numbers around it still count its chilli.', 'जले ख़ाने पर अब कोई चल नहीं सकता, पर आसपास के नंबर उसकी मिर्ची को अभी भी गिनते हैं।'],
  ],
  drop: [
    ['What happens to dropped baskets? A burnt digger lost these two, and now anyone can grab them.', 'गिरी हुई टोकरियों का क्या? जले खुदाईवाले की ये दो टोकरियाँ पड़ी हैं, अब कोई भी उठा सकता है।'],
    ['Asha gets there first. She already has two and can hold only three, so she picks up just one.', 'आशा पहले पहुँच गई। उसके पास दो पहले से हैं और जगह तीन की है, तो उसने सिर्फ़ एक उठाई।'],
    ['You walk over and take the last basket. Asha takes her three home, and three and three make six.', 'आप जाकर आख़िरी टोकरी उठा लेते हैं। आशा अपनी तीन घर ले गई, तीन और तीन, छह पॉइंट।'],
    ['Then you carry yours home too and get one point. Three and one make four.', 'फिर आप भी अपनी टोकरी घर लाते हैं और एक पॉइंट पाते हैं। तीन और एक, चार।'],
  ],
  whose: [
    ['Whose chilli matters. The square with the dashed line is yours, seen only by you. And Asha is about to dig there!', 'मिर्ची किसकी है, इससे फ़र्क पड़ता है। टूटी लाइन वाली आपकी है, सिर्फ़ आपको दिखती है। और आशा वहीं खोदने वाली है!'],
    ['Asha gets burnt on your chilli, so you earn two points. Three and two make five.', 'आशा आपकी मिर्ची से जल गई, तो आपको दो पॉइंट मिले। तीन और दो, पाँच।'],
    ['But if you dig up your own chilli, your digger burns too, and no one gets any points.', 'पर अगर आप अपनी ही मिर्ची खोद दें, तो आपका खुदाईवाला भी जलेगा, और किसी को पॉइंट नहीं।'],
    ['This one was a wild chilli put there by the game. It burns you, but nobody earns anything from it.', 'यह गेम की छिपाई जंगली मिर्ची थी। आप जल तो गए, पर इससे किसी को कुछ नहीं मिलता।'],
  ],
  zero: [
    ['Now a lucky dig. Your digger digs here.', 'अब एक क़िस्मत वाली खुदाई। आपका खुदाईवाला यहाँ खोदता है।'],
    ['It is a zero, with no chilli touching it. So the green squares around it are all safe and open on their own.', 'यहाँ शून्य निकला, यानी कोई मिर्ची नहीं छूती। तो आसपास के हरे ख़ाने सब सुरक्षित हैं और अपने आप खुल गए।'],
    ['Many squares opened, but you dug only one, so you get only one basket.', 'ख़ाने तो कई खुले, पर खोदा आपने एक ही, इसलिए टोकरी भी एक ही मिली।'],
    ['Gold does not open this way. A digger has to go and dig it.', 'सोना इस तरह अपने आप नहीं खुलता। उसे खुदाईवाले को ख़ुद खोदना पड़ता है।'],
  ],
  spare: [
    ['Now, spare chillies. You have two extra in every game, and a digger standing at home can pick one up.', 'अब अतिरिक्त मिर्ची की बात। हर गेम में आपके पास दो और होती हैं, और घर पर खड़ा खुदाईवाला एक उठा सकता है।'],
    ['Your digger now has a chilli in hand. Others cannot tell, they just see it waiting.', 'अब आपके खुदाईवाले के हाथ में मिर्ची है। दूसरों को पता नहीं, उन्हें बस वह रुका हुआ दिखता है।'],
    ['In the next round it walks up. From there you can press Plant.', 'अगले राउंड में वह ऊपर की तरफ़ चलता है। वहाँ से आप छिपाओ दबा सकते हैं।'],
    ['Done, it is hidden! The old numbers stay as they were, so this two does not turn into three.', 'लीजिए, छिप गई! पुराने नंबर वैसे ही रहते हैं, तो यह दो, तीन नहीं बनेगा।'],
    ['Asha trusts that old number and digs there. She gets burnt, and you get two points. Three and two make five.', 'आशा उसी पुराने नंबर के भरोसे वहाँ खोदती है। वह जल गई, और आपको दो पॉइंट। तीन और दो, पाँच।'],
  ],
  stuck: [
    ['What if a chilli is already there? Your digger holds a chilli, and you try to hide it here.', 'अगर वहाँ पहले से मिर्ची हो तो? आपके खुदाईवाले के हाथ में मिर्ची है, और आप उसे यहाँ छिपाते हैं।'],
    ['It is still in your hand! That tells you another chilli is already hiding under this square.', 'मिर्ची अब भी हाथ में है! इससे पता चलता है कि इस ख़ाने के नीचे पहले से एक मिर्ची छिपी है।'],
    ['Now another case. In the next round you try to plant here, while Asha digs the very same square.', 'अब एक और बात। अगले राउंड में आप यहाँ छिपाने जाते हैं, और आशा ठीक यही ख़ाना खोदती है।'],
    ['Here the digging wins. Asha gets the basket, and your chilli stays with you.', 'ऐसे में खुदाई पहले मानी जाती है। आशा को टोकरी मिल गई, और आपकी मिर्ची आपके पास रही।'],
  ],
  sniff: [
    ['Not sure which squares are safe? Once in a game, one of your diggers can sniff around.', 'कौन सा ख़ाना सुरक्षित है, समझ नहीं आ रहा? पूरे गेम में एक बार आपका एक खुदाईवाला सूँघ सकता है।'],
    ['Now every green square around it is known. The exclamation sign means chilli, and the tick means safe.', 'अब उसके आसपास के सारे हरे ख़ाने पता चल गए। विस्मय निशान यानी मिर्ची, सही का निशान यानी सुरक्षित।'],
    ['Only you can see these signs. Sniffing used up this digger’s job for the round.', 'ये निशान सिर्फ़ आपको दिखते हैं। इस राउंड में इस खुदाईवाले का काम सूँघने में ही चला गया।'],
    ['So in the next round, send it to dig one of the safe squares.', 'अब अगले राउंड में उससे कोई सुरक्षित ख़ाना खुदवाइए।'],
  ],
  same: [
    ['What if two dig one square? You and Asha both dig the same one in the same round.', 'अगर दो लोग एक ही ख़ाना खोदें तो? आप और आशा एक ही राउंड में एक ही ख़ाना खोदते हैं।'],
    ['No chilli, so you both get one basket each. Had it been gold, you would each get three.', 'मिर्ची नहीं थी, तो दोनों को एक-एक टोकरी मिली। सोना होता तो दोनों को तीन-तीन मिलतीं।'],
    ['Next round you both dig here again. But Ravi had hidden a chilli right there!', 'अगले राउंड में आप दोनों यहाँ खोदते हैं। पर वहाँ तो रवि ने मिर्ची छिपा रखी है!'],
    ['Both diggers burn, and Ravi gets two points for each one. That is four points for him.', 'दोनों खुदाईवाले जल गए, और रवि को हर एक के दो पॉइंट मिले। यानी कुल चार पॉइंट।'],
  ],
  clash: [
    ['And hiding in the same spot? At the start you and Asha both chose this square, without knowing.', 'और एक ही जगह छिपाएँ तो? शुरू में आप और आशा ने अनजाने में यही ख़ाना चुन लिया।'],
    ['Then both chillies are moved. The game puts each one on a new empty square.', 'तब दोनों मिर्चियाँ वहाँ से हटा दी जाती हैं। गेम हर एक को किसी नए ख़ाली ख़ाने में रख देता है।'],
  ],
  time: [
    ['There is a clock too. You get fifteen seconds in each round, and twenty to hide your chillies at the start.', 'घड़ी भी चलती है। हर राउंड में पंद्रह सेकंड, और शुरू में मिर्चियाँ छिपाने के लिए बीस।'],
    ['You tapped a square but forgot to press Lock in, and the time ran out.', 'आपने ख़ाना तो दबाया, पर पक्का करो दबाना भूल गए, और समय निकल गया।'],
    ['Then your taps are ignored, and the game picks jobs for your diggers. At the start, it hides your chillies too.', 'तब आपका चुनाव नहीं गिना जाता, गेम ख़ुद काम दे देता है। शुरू में वह आपकी मिर्चियाँ भी छिपा देता है।'],
    ['If everyone has locked in early, the round begins right away. No need to wait for the clock.', 'अगर सबने पहले ही पक्का कर दिया, तो राउंड तुरंत चल पड़ता है। घड़ी का इंतज़ार नहीं करना पड़ता।'],
  ],
  leave: [
    ['What if someone leaves? Ravi is leading with six points, and now he quits the game.', 'कोई बीच में चला जाए तो? रवि छह पॉइंट के साथ सबसे आगे है, और अब वह गेम छोड़ देता है।'],
    ['His points stay, but he is ranked below everyone still playing. His digger just stands there.', 'उसके पॉइंट बने रहते हैं, पर उसकी जगह बाक़ी सब खिलाड़ियों के नीचे होती है। उसका खुदाईवाला खड़ा रह जाता है।'],
    ['His hidden chillies stay as well. You can still get burnt on one, but he earns nothing for it.', 'उसकी छिपाई मिर्चियाँ भी वहीं रहती हैं। आप उनसे जल सकते हैं, पर उसे पॉइंट नहीं मिलता।'],
    ['If Asha leaves too, the game is over right then, and the one who stayed wins.', 'आशा भी चली जाए, तो गेम वहीं ख़त्म, और जो टिका रहा वही जीतता है।'],
  ],
  players: [
    ['How big is the field? With two players it is eight by eight, with three diggers and five chillies each, plus three wild ones.', 'मैदान कितना बड़ा? दो खिलाड़ी हों तो आठ गुणा आठ ख़ाने, सबके तीन खुदाईवाले, पाँच मिर्चियाँ, और तीन जंगली।'],
    ['With three players it is nine by nine. Each gets two diggers and four chillies, and four are wild.', 'तीन खिलाड़ी हों तो नौ गुणा नौ ख़ाने। सबको दो खुदाईवाले, चार मिर्चियाँ, और चार जंगली।'],
    ['With four players it grows to ten by ten, still two diggers and four chillies each, with four wild.', 'चार खिलाड़ी हों तो दस गुणा दस ख़ाने, सबके फिर दो खुदाईवाले और चार मिर्चियाँ, साथ में चार जंगली।'],
    ['With five players it is ten by ten, two diggers and three chillies each, and five wild. It is always twenty five rounds.', 'पाँच हों तो दस गुणा दस ख़ाने, दो खुदाईवाले, तीन मिर्चियाँ, और पाँच जंगली। राउंड हमेशा पच्चीस ही।'],
  ],
  end: [
    ['Now the finish. It is round twenty five, the last one. You hold three baskets, but home is three steps away.', 'अब आख़िरी पड़ाव। यह पच्चीसवाँ राउंड है। आपके पास तीन टोकरियाँ हैं, पर घर तीन क़दम दूर।'],
    ['You manage only two steps and the game ends. Baskets still out on the field count for nothing, so you stay at eight.', 'आप दो ही क़दम चल पाए और गेम ख़त्म। खेत में रह गई टोकरियों का कुछ नहीं, तो आपके आठ ही रहे।'],
    ['Asha reached home in time with two baskets. Seven and two make nine, the most, so she wins.', 'आशा दो टोकरियाँ लेकर समय पर घर पहुँच गई। सात और दो, नौ। सबसे ज़्यादा, तो वह जीती।'],
    ['And if you had one more point? Then you would both have nine and share first place.', 'और अगर आपका एक पॉइंट ज़्यादा होता? तब दोनों के नौ होते, और पहला स्थान आप दोनों का होता।'],
  ],
  team: [
    ['Team play now. You and Ravi are one team with one colour. Your own digger is the one with a white ring.', 'अब टीम वाला खेल। आप और रवि एक टीम हैं, एक ही रंग। सफ़ेद घेरे वाला खुदाईवाला आपका अपना है।'],
    ['Your points are added together. You have three and Ravi has four, so your team has seven. More points wins.', 'आप दोनों के पॉइंट जुड़ते हैं। आपके तीन और रवि के चार, यानी सात। ज़्यादा पॉइंट वाली टीम जीतती है।'],
    ['The light coloured chillies are where Ravi hid his. You can see them, and he can see yours.', 'हल्के रंग वाली मिर्चियाँ रवि की छिपाई हुई हैं। आपको वे दिखती हैं, और उसे आपकी दिखती हैं।'],
    ['So keep away from them, or you burn. The good part is that the other team gets no points from it.', 'इसलिए उन्हें मत खोदिए, वरना जल जाएँगे। हाँ, इससे दूसरी टीम को पॉइंट नहीं मिलता।'],
    ['If Ravi leaves, you carry on and his points still count. If you both leave, the other team wins.', 'रवि चला जाए तो आप खेलते रहिए, उसके पॉइंट गिने जाते रहेंगे। दोनों चले जाएँ तो दूसरी टीम जीती।'],
  ],
};
export default talk;
