// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Tapu together. This is a small island in the sea. You have the red goti, Asha has the blue.', 'नमस्ते! चलिए, टापू खेलना सीखते हैं। यह समुद्र में एक छोटा टापू है। लाल गोटी आपकी, नीली आशा की।'],
    ['Every turn, one tile goes under water. So the island keeps getting smaller.', 'हर बारी में एक टाइल पानी में डूब जाती है। इसलिए टापू छोटा होता जाता है।'],
    ['Now it is Asha’s turn, but she has nowhere to step. So she is out.', 'अब आशा की बारी है, पर उसके पास कदम रखने की कोई जगह नहीं। इसलिए वह बाहर।'],
    ['You can still move. The last player who can still step wins the game.', 'आप अब भी चल सकते हैं। जो आख़िर तक चल पाए, वही जीतता है।'],
  ],
  turn: [
    ['Every turn has two parts. First, step once. The footprints show where you can go.', 'हर बारी के दो हिस्से हैं। पहले एक कदम चलिए। पैरों के निशान बताते हैं कि कहाँ जा सकते हैं।'],
    ['Tap any tile with footprints, and your goti moves there.', 'पैरों के निशान वाली किसी टाइल पर टैप कीजिए, आपकी गोटी वहाँ चली जाएगी।'],
    ['Now the second part, sink a tile. Any empty tile with a blue edge can sink.', 'अब दूसरा काम, एक टाइल डुबाइए। नीले किनारे वाली कोई भी खाली टाइल डूब सकती है।'],
    ['Tap one and it sinks for good. Now it is Asha’s turn.', 'एक पर टैप कीजिए, वह हमेशा के लिए डूब गई। अब आशा की बारी।'],
    ['You have to do both every time. Skipping a turn is not allowed.', 'हर बारी में दोनों काम करने पड़ते हैं। बारी छोड़ नहीं सकते।'],
  ],
  where: [
    ['Where can you go? One tile any way, straight or cornerwise. Here eight tiles are open.', 'कहाँ जा सकते हैं? किसी भी तरफ़ एक टाइल, सीधे या तिरछे। यहाँ आठ टाइलें खुली हैं।'],
    ['You cannot step into water or onto another goti. So here only five tiles are left.', 'पानी में या दूसरी गोटी पर कदम नहीं रख सकते। तो यहाँ सिर्फ़ पाँच टाइलें बचीं।'],
    ['You also cannot jump across water to reach the other side.', 'पानी के ऊपर से कूदकर दूसरी तरफ़ भी नहीं जा सकते।'],
    ['But you can slip cornerwise between two water tiles.', 'पर पानी की दो टाइलों के बीच से तिरछे निकल सकते हैं।'],
    ['Just tap this tile, and your goti goes there.', 'बस इस टाइल पर टैप कीजिए, गोटी वहाँ पहुँच जाएगी।'],
  ],
  sink: [
    ['Which tile can you sink? Any empty one, near you, near Asha or far away.', 'कौन सी टाइल डुबा सकते हैं? कोई भी खाली टाइल, आपके पास, आशा के पास या दूर।'],
    ['Only not a tile where a goti is standing.', 'बस वह नहीं जिस पर कोई गोटी खड़ी है।'],
    ['The tile you just left is empty now, so you can sink that one too.', 'जिस टाइल से आप अभी हटे, वह खाली है, तो उसे भी डुबा सकते हैं।'],
  ],
  number: [
    ['Look at the number on a goti. It says how many tiles it can step to. At the edge you have five.', 'गोटी का नंबर देखिए। वह बताता है कि गोटी कितनी टाइलों पर जा सकती है। किनारे पर आपके पाँच हैं।'],
    ['In a corner there is very little room, you get only three.', 'कोने में जगह बहुत कम होती है, वहाँ बस तीन ही रहते हैं।'],
    ['In the middle you get eight. So try to stay in the middle as long as you can.', 'बीच में आठ मिलते हैं। इसलिए जितनी देर हो सके, बीच में रहिए।'],
    ['Water and other gotis lower the number. At two or less it turns red, that means danger!', 'पानी और दूसरी गोटियों से नंबर घटता है। दो या कम हो तो लाल हो जाता है, मतलब ख़तरा!'],
  ],
  less: [
    ['Now squeeze Asha. She can step to seven tiles, and in one turn you can take away two.', 'अब आशा को घेरिए। वह सात टाइलों पर जा सकती है, और एक बारी में आप दो घटा सकते हैं।'],
    ['Step next to her. She cannot come onto your tile, so she now has six.', 'उसके बगल में कदम रखिए। वह आपकी टाइल पर नहीं आ सकती, तो अब उसके छह।'],
    ['Then sink a tile next to her. One more gone, so she has only five.', 'फिर उसके पास की एक टाइल डुबा दीजिए। एक और घटी, अब उसके बस पाँच।'],
  ],
  win: [
    ['This is how you win. It is your turn, and Asha has only one tile to step to.', 'जीतते ऐसे हैं। अब आपकी बारी है, और आशा के पास कदम के लिए बस एक टाइल है।'],
    ['First take your step, like in every turn.', 'पहले अपना कदम चलिए, हर बारी की तरह।'],
    ['Then sink that last tile of hers. Now she has zero.', 'फिर उसकी वही आख़िरी टाइल डुबा दीजिए। अब उसके पास ज़ीरो।'],
    ['Her turn starts and she cannot move. She is out, and you win!', 'उसकी बारी आई और वह चल नहीं सकती। वह बाहर, और आप जीत गए!'],
  ],
  lose: [
    ['Now how you can lose. You went into a corner, one tile is left, and it is Asha’s turn.', 'अब देखिए हार कैसे होती है। आप कोने में गए, पास बस एक टाइल है, और बारी आशा की।'],
    ['Asha steps and then sinks that very tile. Now you have zero.', 'आशा एक कदम चलती है और वही टाइल डुबा देती है। अब आपके पास ज़ीरो।'],
    ['Your turn starts but you cannot step. So you are out and Asha wins.', 'आपकी बारी आई पर आप चल नहीं सकते। आप बाहर और आशा जीती।'],
  ],
  wait: [
    ['Zero does not always mean out. Ravi blocks your last tile, but it is Asha’s turn now.', 'ज़ीरो का मतलब हमेशा बाहर नहीं। रवि आपकी आख़िरी टाइल पर है, पर अभी बारी आशा की है।'],
    ['Asha moves and sinks the last tile beside Ravi. Now Ravi has zero too.', 'आशा चलती है और रवि के पास की आख़िरी टाइल डुबा देती है। अब रवि के पास भी ज़ीरो।'],
    ['Ravi’s turn comes and he cannot step, so he is out. His tile stays on the island.', 'रवि की बारी आई और वह चल नहीं सकता, तो वह बाहर। पर उसकी टाइल टापू पर रहती है।'],
    ['Now your turn starts and that tile is free, so you have one. You are still playing!', 'अब आपकी बारी आई और वह टाइल खाली है, तो आपके पास एक। आप अभी खेल में हैं!'],
  ],
  both: [
    ['What if nobody can move? Only three tiles are left, and it is your turn.', 'कोई भी न चल सके तो? सिर्फ़ तीन टाइलें बची हैं, और बारी आपकी है।'],
    ['You must step, so you move to the middle one.', 'कदम तो रखना ही है, तो आप बीच वाली पर जाते हैं।'],
    ['You must sink a tile too. Only the one you left is empty.', 'एक टाइल डुबानी भी है। खाली बस वही है जिससे आप अभी हटे।'],
    ['Now no one can step. But Asha’s turn comes next, so she goes out first.', 'अब कोई नहीं चल सकता। पर अगली बारी आशा की है, तो पहले वही बाहर होती है।'],
    ['You are the last one left, so you win. There is always a winner, never a draw.', 'आप आख़िर में बचे, तो आप जीते। हमेशा कोई एक जीतता है, बराबरी कभी नहीं।'],
  ],
  double: [
    ['Now two can go out together. Asha and Ravi share one last tile, and it is your turn.', 'अब एक साथ दो बाहर हो सकते हैं। आशा और रवि की एक ही आख़िरी टाइल है, और बारी आपकी।'],
    ['First take your step, as always.', 'पहले अपना कदम चलिए, हमेशा की तरह।'],
    ['Then sink that tile. Now both of them have zero.', 'फिर वही टाइल डुबा दीजिए। अब दोनों के पास ज़ीरो।'],
    ['Asha’s turn comes first, so she ends third. Then Ravi goes out and is second. You win!', 'पहले आशा की बारी, तो वह तीसरे पर। फिर रवि बाहर, वह दूसरे पर। और आप जीते!'],
    ['So the later someone goes out, the better their place.', 'यानी जो जितनी देर से बाहर हो, उसका स्थान उतना अच्छा।'],
  ],
  time: [
    ['The host can turn on a clock. Then a full turn gets fifteen, thirty or forty five seconds.', 'होस्ट घड़ी चालू कर सकते हैं। तब पूरी बारी के पंद्रह, तीस या पैंतालीस सेकंड मिलते हैं।'],
    ['If time runs out, the game takes your step and sinks a tile for you.', 'समय निकल गया तो खेल आपकी जगह कदम चलता है और टाइल डुबा देता है।'],
    ['If you already stepped, the game only sinks a tile for you.', 'अगर आप कदम चल चुके थे, तो खेल बस टाइल डुबाता है।'],
    ['Miss two turns in a row and you get only eight seconds, until you play yourself again.', 'लगातार दो बारी छूटें तो बस आठ सेकंड मिलते हैं, जब तक आप ख़ुद फिर न खेलें।'],
  ],
  leave: [
    ['What if someone leaves? Ravi is playing with you, and now he leaves the game.', 'कोई चला जाए तो? रवि भी साथ खेल रहा था, और अब वह खेल छोड़ देता है।'],
    ['His goti is removed but the tile stays. So you can step there, and you now have seven.', 'उसकी गोटी हट जाती है पर टाइल रहती है। तो आप वहाँ जा सकते हैं, अब आपके सात।'],
    ['Ravi takes third place. You and Asha carry on playing.', 'रवि तीसरे स्थान पर रहा। आप और आशा खेलते रहते हैं।'],
    ['If Asha also leaves, you are the only one left, so you win.', 'आशा भी चली जाए, तो बस आप बचे, और आप जीत गए।'],
    ['But if the host removes Asha, the game simply stops and nobody wins.', 'पर अगर होस्ट आशा को हटाए, तो खेल रुक जाता है और कोई नहीं जीतता।'],
  ],
  start: [
    ['Who goes first? The game picks. Then turns go around, you, Asha, Ravi, and you again.', 'पहले कौन? खेल ख़ुद चुनता है। फिर बारी घूमती है, आप, आशा, रवि, और फिर आप।'],
    ['In the next game, the one who came last starts. Here that is Asha.', 'अगले खेल में पिछली बार सबसे आख़िर वाला शुरू करता है। यहाँ वह आशा है।'],
  ],
  players: [
    ['With two players, one starts in the middle of the top, one at the bottom. The island is seven by seven.', 'दो खिलाड़ी हों तो एक ऊपर के बीच से, एक नीचे के बीच से शुरू करता है। टापू सात गुणा सात का है।'],
    ['With three players, two start in the top corners and one in the middle of the bottom.', 'तीन खिलाड़ी हों तो दो ऊपर के कोनों से शुरू करते हैं और एक नीचे के बीच से।'],
    ['With four players, each one starts in a corner.', 'चार खिलाड़ी हों तो हर कोने से एक शुरू करता है।'],
    ['With five players, they start one tile inside from the edge.', 'पाँच खिलाड़ी हों तो सब किनारे से एक टाइल अंदर से शुरू करते हैं।'],
    ['Six, seven or eight players get a bigger island, nine by nine. Everyone plays for themselves.', 'छह, सात या आठ खिलाड़ियों को बड़ा टापू मिलता है, नौ गुणा नौ। हर कोई अपने लिए खेलता है।'],
  ],
  settings: [
    ['Usually the island is seven by seven, that is forty nine tiles. The host can change the size.', 'आम तौर पर टापू सात गुणा सात का है, यानी उनचास टाइलें। होस्ट आकार बदल सकते हैं।'],
    ['Eight by eight has sixty four tiles, so the game lasts longer. With six or more it is ten by ten.', 'आठ गुणा आठ में चौंसठ टाइलें, तो खेल लंबा चलता है। छह या ज़्यादा खिलाड़ी हों तो दस गुणा दस।'],
  ],
  trick: [
    ['Here is a smart trick. After your step, notice that just one tile connects your side to Asha’s.', 'एक बढ़िया तरकीब सुनिए। कदम के बाद देखिए, आपकी और आशा की तरफ़ को बस एक टाइल जोड़ती है।'],
    ['Sink that one! The island splits in two, and nobody can cross the water.', 'उसे डुबा दीजिए! टापू दो हिस्सों में बँट गया, और पानी कोई पार नहीं कर सकता।'],
    ['You have thirteen tiles and Asha only four. So she will get stuck first.', 'आपके पास तेरह टाइलें हैं और आशा के पास बस चार। तो पहले वही फँसेगी।'],
  ],
};
export default talk;
