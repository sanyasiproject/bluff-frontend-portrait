// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Hadd together. The big number on a square tells how many grain sacks are there, one to five.', 'नमस्ते! चलिए, हद खेलना सीखते हैं। ख़ाने का बड़ा नंबर बताता है कि वहाँ अनाज की कितनी बोरियाँ हैं, एक से पाँच।'],
    ['In this picture you are red and Asha is blue. The rest of the squares belong to no one yet.', 'इस तस्वीर में आप लाल हैं और आशा नीली। बाक़ी ख़ाने अभी किसी के भी नहीं हैं।'],
    ['See the little bars? That is the level, one, two or three. Sacks are counted that many times.', 'ये छोटी पट्टियाँ देखिए। यह स्तर है, एक, दो या तीन। बोरियाँ उतनी ही बार गिनी जाती हैं।'],
    ['Five sacks at level two count twice, so this square is worth ten points to you.', 'पाँच बोरियाँ, स्तर दो, यानी दो बार गिनती। तो यह ख़ाना आपको दस पॉइंट देता है।'],
    ['Add all your squares. Ten, three and six make nineteen. Whoever has most at the end wins.', 'अपने सारे ख़ाने जोड़िए। दस, तीन और छह, कुल उन्नीस। आख़िर में सबसे ज़्यादा वाला जीतता है।'],
  ],
  turn: [
    ['You have one piece, the round one marked Y. Each turn you choose one golden square for it.', 'आपका एक मोहरा है, वह गोल वाई वाला। हर बारी में उसके लिए एक सुनहरा ख़ाना चुनिए।'],
    ['Tap a square, then press Lock in. Asha chooses as well, and neither can see the other’s choice.', 'ख़ाना टैप कीजिए, फिर लॉक करो दबाइए। आशा भी चुनती है, और कोई दूसरे की चाल नहीं देख पाता।'],
    ['When everyone is ready, all the choices happen together, at the same moment.', 'जब सब तैयार हो जाते हैं, तो सबकी चालें एक साथ, एक ही पल में चलती हैं।'],
    ['Then comes the next turn. After twenty four turns, the highest points win.', 'फिर अगली बारी। चौबीस बारियाँ पूरी होने पर सबसे ज़्यादा पॉइंट वाला जीतता है।'],
  ],
  moves: [
    ['What a choice does depends on the owner. Is the square free, yours, or Asha’s?', 'चाल का असर इस पर है कि ख़ाना किसका है। खाली है, आपका है, या आशा का?'],
    ['If it is free, your piece walks there and it becomes yours at level one. Four points for you.', 'खाली हो तो आपका मोहरा वहाँ जाता है और ख़ाना स्तर एक पर आपका। आपको चार पॉइंट।'],
    ['If it is already yours, your piece goes there and it climbs one level, up to three.', 'अगर वह पहले से आपका है, तो मोहरा वहाँ जाता है और स्तर एक बढ़ता है, ज़्यादा से ज़्यादा तीन।'],
    ['If it is Asha’s, it drops one level and she loses points. Your piece does not move.', 'अगर आशा का है, तो उसका स्तर एक घटता है और उसके पॉइंट कम होते हैं। आपका मोहरा नहीं हिलता।'],
    ['At level one, one more choice takes it over. Your piece moves in, and the square is yours.', 'स्तर एक पर एक और चाल से वह आपका हो जाता है। मोहरा वहाँ पहुँचता है, और ख़ाना आपका।'],
  ],
  reach: [
    ['Where can you go? To any of your own squares that connect to your piece, close or far.', 'आप कहाँ जा सकते हैं? अपने किसी भी ख़ाने पर, जो मोहरे से जुड़ा हो, पास या दूर।'],
    ['Or one step beyond your land, going up, down, left or right.', 'या अपनी ज़मीन से एक क़दम बाहर, ऊपर, नीचे, बाएँ या दाएँ।'],
    ['Slanting steps do not count. This five only touches your corner, so it is not golden.', 'तिरछा क़दम नहीं चलता। यह पाँच सिर्फ़ कोने से लगा है, इसलिए सुनहरा नहीं है।'],
    ['So first take the square in between. After that the five turns golden too.', 'तो पहले बीच वाला ख़ाना ले लीजिए। उसके बाद पाँच भी सुनहरा हो जाता है।'],
  ],
  claim: [
    ['Now claiming. A free square is worth its sacks once. So which looks best here?', 'अब ख़ाली ख़ाना लेना। ख़ाली ख़ाना बोरियों जितने पॉइंट देता है। तो यहाँ सबसे अच्छा कौन सा है?'],
    ['The four, of course. It becomes yours at level one, and nineteen grows to twenty three.', 'चार वाला। वह स्तर एक पर आपका हुआ, और उन्नीस से तेईस पॉइंट हो गए।'],
    ['Your land has grown, so now new squares are within your reach.', 'आपकी ज़मीन बढ़ गई, तो अब नए ख़ाने भी आपकी पहुँच में हैं।'],
  ],
  fortify: [
    ['Now making a square stronger. Your five sits at level one, so it gives just five points.', 'अब ख़ाने को पक्का करना। आपका पाँच स्तर एक पर है, तो वह बस पाँच पॉइंट देता है।'],
    ['Choose it, and it goes to level two. Five counted twice gives ten points.', 'उसे चुनिए, वह स्तर दो पर आ गया। पाँच दो बार गिने, तो दस पॉइंट।'],
    ['Choose it once more for level three. Five counted three times gives fifteen.', 'एक बार और चुनिए, स्तर तीन। पाँच तीन बार गिने, तो पंद्रह पॉइंट।'],
    ['Three is the top level. Choosing it again adds nothing, you stay at the same points.', 'तीन से ऊपर कोई स्तर नहीं। दोबारा चुनने से कुछ नहीं मिलता, पॉइंट वही रहते हैं।'],
  ],
  chip: [
    ['Now breaking a rival’s square. Asha’s five is at level three, giving her fifteen points.', 'अब सामने वाले का ख़ाना तोड़ना। आशा का पाँच स्तर तीन पर है, जो उसे पंद्रह पॉइंट देता है।'],
    ['Hit it once. It falls to level two, she loses five, and your piece stays put.', 'एक बार वार कीजिए। वह स्तर दो पर आ गया, आशा के पाँच घटे, और आपका मोहरा वहीं रहा।'],
    ['Hit it again. It drops to level one and she loses five more. You gain nothing yet.', 'फिर वार कीजिए। स्तर एक रह गया और आशा के पाँच और घटे। आपको अभी कुछ नहीं मिला।'],
    ['The third hit captures it. Now it is yours at level one, worth five points.', 'तीसरी चाल में वह आपने छीन लिया। अब स्तर एक पर आपका है, पाँच पॉइंट वाला।'],
    ['So a level three square takes three turns, level two takes two, and level one just one.', 'यानी स्तर तीन के लिए तीन चालें, स्तर दो के लिए दो, और स्तर एक के लिए बस एक।'],
  ],
  best: [
    ['Which choice is best? Count first. The free four gives four, but your five going up gives five.', 'सबसे अच्छी चाल कौन सी? पहले गिनिए। ख़ाली चार से चार, और अपना पाँच ऊपर करने से पाँच।'],
    ['Asha’s four is at level one. Taking it gives you four and costs her four, a swing of eight.', 'आशा का चार स्तर एक पर है। छीनिए तो आपके चार बढ़े और उसके चार घटे, कुल आठ का फ़र्क़।'],
    ['So taking Asha’s square is the winning choice here.', 'इसलिए यहाँ आशा का ख़ाना छीनना ही सबसे बढ़िया चाल है।'],
    ['Good news, when you tap a square, the game shows what you would get before you lock in.', 'अच्छी बात यह है कि ख़ाना टैप करते ही गेम लॉक से पहले पॉइंट दिखा देता है।'],
  ],
  lose: [
    ['You can lose points too. Your best is this five at level two, and Asha’s piece is next to it.', 'पॉइंट घट भी सकते हैं। स्तर दो वाला पाँच आपका सबसे अच्छा ख़ाना है, और आशा का मोहरा पास है।'],
    ['She chooses it, so it falls to level one. You are down five points.', 'उसने इसे चुना, तो यह स्तर एक पर आ गया। आपके पाँच पॉइंट कम हो गए।'],
    ['She chooses it again and takes it away. You lose five more, and she gains five.', 'उसने फिर चुना और ख़ाना छीन लिया। आपके पाँच और गए, और उसे पाँच मिल गए।'],
    ['Points are not saved up. Only the squares you hold right now are counted.', 'पॉइंट जमा करके नहीं रखे जाते। सिर्फ़ वही ख़ाने गिने जाते हैं जो इस वक़्त आपके पास हैं।'],
  ],
  same: [
    ['What if two players want the same thing? You and Asha both lock in this free five.', 'अगर दो लोग एक ही चीज़ चाहें तो? आप और आशा दोनों यह ख़ाली पाँच लॉक करते हैं।'],
    ['You bump into each other and both go back. No one gets it, and the turn is wasted.', 'दोनों टकराते हैं और वापस लौट जाते हैं। किसी को नहीं मिलता, और बारी बेकार गई।'],
    ['Same thing if you both pick Ravi’s square. You both bounce, and Ravi loses nothing.', 'दोनों रवि का ख़ाना चुनें, तो भी ऐसा ही। दोनों लौटते हैं, और रवि का कुछ नहीं जाता।'],
  ],
  own: [
    ['Here Asha is trying to grab your five, but in that same turn you pick it as well.', 'यहाँ आशा आपका पाँच छीनना चाहती है, पर उसी बारी में आप भी उसे चुन लेते हैं।'],
    ['It belongs to you, so only she bounces back. Your piece goes in and it gains one level.', 'ख़ाना आपका है, तो सिर्फ़ आशा लौटती है। आपका मोहरा पहुँचता है और स्तर एक बढ़ जाता है।'],
    ['Next turn, you both pick Asha’s three, the one where her own piece is standing.', 'अगली बारी में आप दोनों आशा का तीन चुनते हैं, जिस पर उसका अपना मोहरा खड़ा है।'],
    ['Now you are the one who bounces back, and her square moves up one level.', 'अब लौटने की बारी आपकी है, और आशा का ख़ाना एक स्तर ऊपर चढ़ गया।'],
  ],
  guard: [
    ['A piece protects the square it stands on. Asha’s piece is on this four, so it cannot be harmed.', 'मोहरा अपने ख़ाने की रक्षा करता है। इस चार पर आशा का मोहरा है, तो इसका कुछ नहीं बिगड़ सकता।'],
    ['You picked it while she was leaving. Still no luck, because she was there as the turn began.', 'आपने चुना और वह हट भी गई। फिर भी बात नहीं बनी, क्योंकि बारी शुरू होते वक़्त वह वहीं थी।'],
    ['Now the square is unguarded. Pick it again, and this time her square does get weaker.', 'अब वहाँ कोई पहरा नहीं। फिर से चुनिए, इस बार उसका ख़ाना सच में कमज़ोर हो गया।'],
    ['Your piece protects you in the same way, so keep it on your most valuable square.', 'आपका मोहरा भी इसी तरह बचाता है, तो उसे अपने सबसे क़ीमती ख़ाने पर रखिए।'],
  ],
  both: [
    ['What if you both attack together? You go for Asha’s four, while she goes for your one.', 'अगर दोनों एक साथ हमला करें तो? आप आशा का चार चुनते हैं, और वह आपका एक।'],
    ['Both happen, nobody goes first. You gain four and lose one, so you reach twenty one.', 'दोनों चालें होती हैं, कोई पहले नहीं। आपको चार मिले और एक गया, तो हुए इक्कीस।'],
  ],
  cut: [
    ['Asha has taken the middle square, and that splits your land into two pieces.', 'आशा ने बीच वाला ख़ाना ले लिया, और आपकी ज़मीन के दो टुकड़े हो गए।'],
    ['Your piece cannot cross to the other side, but those squares still earn you points.', 'मोहरा दूसरी तरफ़ नहीं जा सकता, पर वहाँ के ख़ाने आपको पॉइंट देते रहते हैं।'],
    ['Win the middle back, and your land joins up again. Now you can move anywhere in it.', 'बीच वाला वापस जीत लीजिए, ज़मीन फिर जुड़ गई। अब आप उसमें कहीं भी जा सकते हैं।'],
  ],
  time: [
    ['About time. Every turn gives twelve seconds, but once everyone locks in, there is no waiting.', 'अब समय की बात। हर बारी में बारह सेकंड हैं, पर सब लॉक कर दें तो इंतज़ार नहीं होता।'],
    ['If you do not choose in time, the game makes an easy choice for you. Here it takes the free four.', 'समय पर न चुनें, तो गेम आपके लिए आसान चाल चल देता है। यहाँ उसने ख़ाली चार ले लिया।'],
    ['Once you have locked in, your choice is final.', 'एक बार लॉक कर दिया, तो चाल बदली नहीं जा सकती।'],
  ],
  leave: [
    ['Now suppose Ravi, who has eleven points, decides to leave the game.', 'अब मान लीजिए रवि, जिसके ग्यारह पॉइंट हैं, गेम छोड़ देता है।'],
    ['His piece vanishes. His squares remain, but with no piece there to protect them.', 'उसका मोहरा हट जाता है। उसके ख़ाने रह जाते हैं, पर उन्हें बचाने वाला कोई नहीं।'],
    ['So you can break and take them. And Ravi is ranked below everyone who stayed.', 'तो आप उन्हें तोड़कर ले सकते हैं। और रवि आख़िर में खेलते रहने वालों से नीचे गिना जाता है।'],
    ['If Asha also leaves, the game stops at once, and the one still playing wins.', 'अगर आशा भी चली जाए, तो गेम तुरंत रुक जाता है, और बचा हुआ खिलाड़ी जीत जाता है।'],
  ],
  players: [
    ['With two players, the board is eight by eight for twenty four turns. Each starts with one square.', 'दो खिलाड़ी हों, तो आठ गुणा आठ का बोर्ड और चौबीस बारियाँ। हर एक के पास एक ख़ाना।'],
    ['Three players get the same size and twenty eight turns, with matching numbers around every start.', 'तीन खिलाड़ी हों, तो वही बोर्ड, अट्ठाईस बारियाँ, और हर शुरुआत के आसपास एक जैसे नंबर।'],
    ['For four players, the board grows to nine by nine, with thirty turns.', 'चार खिलाड़ी हों, तो बोर्ड नौ गुणा नौ का हो जाता है, और बारियाँ तीस।'],
    ['With five it is the same, but one starts in the middle, where squares hold just one sack.', 'पाँच हों तो भी यही, पर एक खिलाड़ी बीच से शुरू करता है, जहाँ हर ख़ाने में बस एक बोरी है।'],
  ],
  end: [
    ['Both of you have eighteen. Then squares decide, you have four and Asha three, so you win.', 'दोनों के अठारह पॉइंट हैं। तब ख़ाने गिने जाते हैं, आपके चार, आशा के तीन, तो आप जीते।'],
    ['This time eighteen points and three squares each. So you both share first place.', 'इस बार दोनों के अठारह पॉइंट और तीन तीन ख़ाने। तो पहली जगह दोनों की।'],
  ],
  team: [
    ['In team play, you and Ravi share one colour, and your points are added together.', 'टीम वाले खेल में आप और रवि का रंग एक है, और दोनों के पॉइंट जुड़ते हैं।'],
    ['His land counts as yours. Walk through it, or take one step beyond it.', 'उसकी ज़मीन आपकी भी है। उसमें से गुज़रिए, या उससे एक क़दम बाहर जाइए।'],
    ['You can even strengthen his square, and the points go to your team.', 'आप उसका ख़ाना पक्का भी कर सकते हैं, पॉइंट आपकी टीम को ही मिलते हैं।'],
    ['Just do not both pick the same free square, because even partners bounce back.', 'बस दोनों एक ही ख़ाली ख़ाना मत चुनिए, क्योंकि साथी भी टकराकर लौट आते हैं।'],
    ['If Ravi leaves, you carry on by yourself, and you can still use his land.', 'रवि चला जाए, तो आप अकेले खेलिए, उसकी ज़मीन फिर भी आपके काम आती है।'],
  ],
};
export default talk;
