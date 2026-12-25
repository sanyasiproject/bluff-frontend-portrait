// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Spike Attack together. The red one is you and the blue one is Asha. There are no turns, all of you run at once.', 'नमस्ते! चलिए, स्पाइक अटैक खेलना सीखते हैं। लाल वाले आप हैं और नीली आशा। यहाँ बारी नहीं होती, सब एक साथ भागते हैं।'],
    ['Each player gets three hearts. Look above the head and you will find them.', 'हर खिलाड़ी को तीन दिल मिलते हैं। सिर के ऊपर देखिए, वहीं दिखेंगे।'],
    ['Sharp spikes fly out from the walls. Asha got hit, so she drops from three hearts to two.', 'दीवारों से नुकीले काँटे निकलते हैं। आशा को लग गया, तो उसके तीन में से दो दिल बचे।'],
    ['Get hit three times and you are gone. She is out, you are still standing, so the win is yours!', 'तीन बार चोट लगी तो खेल से बाहर। वह गई, आप अभी खड़े हैं, तो जीत आपकी!'],
  ],
  move: [
    ['Now let’s learn to run. This is you, and you can go anywhere on the floor, in any direction.', 'अब भागना सीखते हैं। यह आप हैं, और फ़र्श पर किसी भी तरफ़, कहीं भी जा सकते हैं।'],
    ['Rest your thumb anywhere on the screen, and a joystick appears right below it.', 'स्क्रीन पर कहीं भी अंगूठा टिकाइए, उसके नीचे ही जॉयस्टिक निकल आएगा।'],
    ['Drag it to the right and off you go. Lift your thumb to stop. On a computer, use the arrow keys.', 'दाईं तरफ़ खींचिए, आप उधर भागेंगे। अंगूठा हटाइए, रुक जाएँगे। कंप्यूटर पर तीर वाले बटन हैं।'],
    ['A small pull means a slow walk, a long pull means a fast run.', 'हल्का सा खींचेंगे तो धीरे चलेंगे, दूर तक खींचेंगे तो तेज़ दौड़ेंगे।'],
    ['Boxes block your way, so go around them. Other players do not, you can pass straight through.', 'बक्से रास्ता रोकते हैं, तो घूमकर जाइए। खिलाड़ी नहीं रोकते, उनके बीच से सीधे निकल जाइए।'],
  ],
  wall: [
    ['Watch the walls. One full side turns red and counts three, two, one. Then spikes burst out from there.', 'दीवारों पर नज़र रखिए। एक पूरी तरफ़ लाल होकर तीन, दो, एक गिनती है। फिर वहीं से काँटे छूटते हैं।'],
    ['Every red square is in danger. But a box blocks the spikes, so the squares behind it stay green.', 'हर लाल खाना ख़तरे में है। पर बक्सा काँटों को रोक देता है, इसलिए उसके पीछे के खाने हरे रहते हैं।'],
    ['Right now you are on red. Follow the dots and reach a green square before the count ends.', 'अभी आप लाल खाने पर हैं। बिंदुओं के पीछे चलकर, गिनती ख़त्म होने से पहले हरे खाने पर पहुँचिए।'],
    ['Time up! The box took all the spikes, so your hearts are all safe.', 'गिनती ख़त्म! बक्से ने सारे काँटे झेल लिए, तो आपके सब दिल सही सलामत।'],
    ['It does not stop there. Roughly two seconds later another wall lights up, again and again, till one player remains.', 'यह यहीं नहीं रुकता। क़रीब दो सेकंड बाद दूसरी दीवार चमकती है, बार-बार, जब तक एक खिलाड़ी न बचे।'],
  ],
  again: [
    ['Careful now. This spot saved you from the top, but the left side is glowing, and here it is red.', 'अब सावधान। यह जगह ऊपर के काँटों से बचा गई थी, पर अब बाईं तरफ़ चमकी है, और यही खाना लाल है।'],
    ['So get behind a box, one that stands between you and the glowing wall.', 'तो किसी बक्से के पीछे जाइए, ऐसा जो आपके और चमकती दीवार के बीच में हो।'],
    ['There, the box caught them. You are safe once more.', 'लीजिए, बक्से ने रोक लिए। आप एक बार फिर बच गए।'],
    ['No spot protects you from all four walls. This one fails against the top, so never stay put.', 'कोई जगह चारों दीवारों से नहीं बचाती। यहाँ ऊपर से लग जाएगा, इसलिए एक जगह मत टिकिए।'],
  ],
  hit: [
    ['Now see what happens if you are late. One second is left, and you are still on red.', 'अब देखिए देर हुई तो क्या होता है। एक सेकंड बाक़ी है, और आप अब भी लाल पर हैं।'],
    ['Ouch! You lose one heart, three becomes two. Asha hid behind a box, so she is fine.', 'ओह! आपका एक दिल गया, तीन से दो। आशा बक्से के पीछे छिपी थी, तो वह ठीक है।'],
    ['Now the left wall glows. You are only half on green, with the other half still on red.', 'अब बाईं दीवार चमकती है। आप आधे ही हरे पर हैं, बाक़ी आधे अब भी लाल पर।'],
    ['Half is not enough, it counts as a hit. Two becomes one.', 'आधा काफ़ी नहीं, यह भी चोट गिनी जाती है। दो से एक रह गया।'],
    ['A heart once lost is gone for good. So stand right in the middle of a green square.', 'एक बार गया दिल लौटता नहीं। इसलिए हरे खाने के ठीक बीच में खड़े होइए।'],
  ],
  out: [
    ['Three are playing now. Ravi is down to his last heart, and he is on a red square.', 'अब तीन खेल रहे हैं। रवि के पास आख़िरी दिल बचा है, और वह लाल खाने पर है।'],
    ['The spikes get him, and that last heart is gone. Ravi is out.', 'काँटे उसे लग गए, और आख़िरी दिल भी गया। रवि बाहर।'],
    ['He turns into a ghost and just watches. Since he fell first, he comes third out of three.', 'वह भूत बनकर बस देखता रहता है। सबसे पहले गिरा, इसलिए तीन में तीसरा।'],
  ],
  win: [
    ['It is very tight. You and Asha are on one heart each, the right wall glows, and both of you are on red.', 'मुक़ाबला कड़ा है। आपका और आशा का एक-एक दिल बचा है, दाईं दीवार चमकी, और दोनों लाल पर।'],
    ['You dash behind a box, but Asha runs onto another red square.', 'आप झट से बक्से के पीछे भागते हैं, पर आशा दूसरे लाल खाने पर जा पहुँचती है।'],
    ['Her last heart is gone. You are the only one standing, so you win!', 'उसका आख़िरी दिल गया। खड़े सिर्फ़ आप हैं, तो आप जीत गए!'],
    ['One heart is plenty. What matters is being the one still standing at the end.', 'एक दिल भी बहुत है। असली बात यह है कि आख़िर में खड़ा कौन रहता है।'],
  ],
  two: [
    ['Once forty five seconds have passed, it gets tougher. Two walls can light up together.', 'पैंतालीस सेकंड निकलते ही खेल कठिन हो जाता है। दो दीवारें एक साथ चमक सकती हैं।'],
    ['Green now means safe from both walls. Don’t worry, there is always at least one such spot.', 'अब हरा वही है जो दोनों दीवारों से बचाए। घबराइए नहीं, कम से कम एक ऐसा खाना हमेशा रहता है।'],
    ['You reach it. Asha stays in a place where both walls can reach her.', 'आप वहाँ पहुँच जाते हैं। आशा ऐसी जगह रह जाती है जहाँ दोनों तरफ़ से लगेगा।'],
    ['Both sides hit her, yet only one heart goes, three to two, because a hit keeps you safe for a second.', 'दोनों तरफ़ से लगा, फिर भी एक ही दिल गया, तीन से दो, क्योंकि चोट के बाद एक सेकंड तक बचाव रहता है।'],
  ],
  same: [
    ['What if you both have one heart, and both are caught on red?', 'अगर दोनों के पास एक-एक दिल हो, और दोनों लाल पर फँस जाएँ तो?'],
    ['You fall together, at the very same instant. So the win is shared, and you are both first.', 'दोनों एक ही पल में गिरे। तो जीत बाँटी जाती है, और दोनों पहले नंबर पर।'],
    ['But with Ravi still on his feet, he takes the win, and you and Asha are both second.', 'पर रवि अभी खड़ा हो, तो जीत उसकी, और आप और आशा दोनों दूसरे नंबर पर।'],
  ],
  time: [
    ['No game runs beyond three minutes. Here the clock has one second to go, and you are both alive.', 'कोई गेम तीन मिनट से लंबा नहीं चलता। यहाँ घड़ी में एक सेकंड है, और दोनों अभी खेल में हैं।'],
    ['The clock stops, and hearts decide. You hold two, Asha only one, so you win!', 'घड़ी रुकी, अब दिल गिने जाएँगे। आपके दो, आशा का एक, तो आप जीते!'],
    ['And if you each had two hearts? Then you both win together.', 'और दोनों के दो-दो होते? तो दोनों साथ जीतते।'],
  ],
  faster: [
    ['In the beginning you get three seconds to reach safety.', 'शुरुआत में बचने की जगह पहुँचने को तीन सेकंड मिलते हैं।'],
    ['Bit by bit this gets shorter. After ninety seconds you have just half of that time.', 'धीरे-धीरे यह वक़्त घटता है। नब्बे सेकंड के बाद बस उसका आधा बचता है।'],
    ['The rest between attacks shrinks too. It starts near two seconds and ends at only one.', 'दो हमलों के बीच का आराम भी घटता है। पहले क़रीब दो सेकंड, बाद में बस एक।'],
  ],
  crates: [
    ['On the eight by eight and ten by ten floors, the boxes shift to new places every forty seconds.', 'आठ गुणा आठ और दस गुणा दस के मैदान में बक्से हर चालीस सेकंड पर अपनी जगह बदलते हैं।'],
    ['You get a warning two seconds ahead, dashed outlines showing the new spots. Spikes pause during this.', 'दो सेकंड पहले धारीदार निशान नई जगह बता देते हैं। इस दौरान काँटे रुके रहते हैं।'],
    ['The boxes have moved. So look around again for your hiding places.', 'बक्से अब नई जगह पर हैं। तो छिपने की जगह दोबारा ढूँढिए।'],
    ['If someone is standing on a dashed mark, the boxes simply choose different squares.', 'अगर कोई धारीदार निशान पर खड़ा हो, तो बक्से कोई और खाना चुन लेते हैं।'],
  ],
  players: [
    ['With two players, you begin in opposite corners and start running after the count of three, two, one.', 'दो खिलाड़ी हों तो आमने-सामने के कोनों से शुरू होता है, और तीन, दो, एक के बाद दौड़ते हैं।'],
    ['With three or four, each takes a corner. It is everyone for themselves, no teams.', 'तीन या चार हों तो हर एक को एक कोना। सब अपने लिए खेलते हैं, कोई टीम नहीं।'],
    ['The first wall lights up about a second after the start.', 'शुरू होते ही लगभग एक सेकंड में पहली दीवार चमक उठती है।'],
  ],
  settings: [
    ['The host chooses the floor size. The tiniest is five by five, with four boxes.', 'मैदान होस्ट चुनता है। सबसे छोटा पाँच गुणा पाँच का है, चार बक्सों के साथ।'],
    ['Normally it is eight by eight with ten boxes. A six by six floor with six boxes is also there.', 'आम तौर पर आठ गुणा आठ और दस बक्से। छह गुणा छह वाला भी है, छह बक्सों के साथ।'],
    ['The largest, ten by ten with fourteen boxes, gives you half a second extra.', 'सबसे बड़ा दस गुणा दस का है, चौदह बक्से, और वहाँ आधा सेकंड ज़्यादा।'],
    ['On Fast speed the count begins from two instead of three, and the game turns hard earlier.', 'तेज़ रफ़्तार में गिनती तीन की जगह दो से शुरू होती है, और खेल जल्दी कठिन हो जाता है।'],
  ],
  leave: [
    ['If Ravi quits midway, it counts as a loss for him. You and Asha carry on.', 'रवि बीच में छोड़ दे तो उसकी हार मानी जाती है। आप और आशा खेलते रहते हैं।'],
    ['Then Asha quits as well. With nobody else left, you win straight away.', 'फिर आशा भी चली जाती है। कोई और बचा ही नहीं, तो आप फ़ौरन जीत गए।'],
    ['It is different if the host removes her and you are alone. The game just stops, with no winner.', 'होस्ट उसे निकाले और आप अकेले रह जाएँ, तो बात अलग है। गेम रुक जाता है, कोई विजेता नहीं।'],
    ['Lose your internet and you freeze, open to spikes. After ninety seconds you are out, or sixty when playing for coins.', 'नेट गया तो आप वहीं खड़े रह जाते हैं और काँटे लग सकते हैं। नब्बे सेकंड बाद बाहर, सिक्कों वाले गेम में साठ।'],
    ['If only computer players remain, the game ends right there, and whoever has most hearts wins.', 'अगर बस कंप्यूटर वाले खिलाड़ी बचें, तो गेम वहीं ख़त्म, और ज़्यादा दिल वाला जीतता है।'],
  ],
  trick: [
    ['Here is a smart move. Stand between two boxes, and nothing can reach you from left or right.', 'एक होशियारी की चाल। दो बक्सों के बीच खड़े हो जाइए, तो बाएँ-दाएँ से कुछ नहीं लगेगा।'],
    ['If the top wall lights up, just step around the box. A green square is only two steps away.', 'ऊपर की दीवार चमके तो बक्से के बग़ल से निकल जाइए। हरा खाना बस दो क़दम पर है।'],
    ['The next wall is often the one that can catch the most people. So avoid standing in open space.', 'अगली बार अक्सर वही दीवार चमकती है जो सबसे ज़्यादा लोगों को पकड़ सके। तो खुली जगह में मत रुकिए।'],
  ],
};
export default talk;
