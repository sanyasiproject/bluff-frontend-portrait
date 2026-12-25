// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Rasta Rok together. The red piece at the bottom is you, and the blue one at the top is Asha.', 'नमस्ते! चलिए, रास्ता रोक खेलना सीखते हैं। नीचे वाली लाल गोटी आप हैं, और ऊपर वाली नीली आशा है।'],
    ['Your job is to get across to the red edge. Landing on any square of that last row is enough.', 'आपका काम है सामने लाल किनारे तक पहुँचना। उस आख़िरी लाइन के किसी भी खाने पर पहुँचना काफ़ी है।'],
    ['These dots show your shortest road, eight steps. Asha has to reach the blue edge, and she also needs eight.', 'ये बिंदु आपका सबसे छोटा रास्ता दिखाते हैं, आठ कदम। आशा को नीले किनारे तक जाना है, उसे भी आठ कदम।'],
    ['Whoever gets to their far side before the other is the winner.', 'जो अपने सामने वाले किनारे पर पहले पहुँच जाए, वही जीतता है।'],
  ],
  turn: [
    ['On your turn you pick only one thing. Either move your piece a step, or place a wall.', 'अपनी बारी में सिर्फ़ एक काम चुनिए। या तो गोटी एक कदम चलाइए, या एक दीवार लगाइए।'],
    ['To move, touch a glowing square. Your road gets shorter, from five steps to four.', 'चलने के लिए चमकते खाने को छूइए। आपका रास्ता छोटा हो जाता है, पाँच की जगह चार कदम।'],
    ['Then Asha blocks you with a wall. Now you must walk around it, so you need five steps again.', 'फिर आशा आपके आगे दीवार लगा देती है। अब घूमकर जाना होगा, तो फिर से पाँच कदम।'],
    ['It is your turn once more. Remember, you can walk or build, but not both at once.', 'फिर आपकी बारी है। याद रखिए, या चलिए या दीवार लगाइए, दोनों साथ नहीं।'],
  ],
  walk: [
    ['Now see how your piece moves. One square at a time, up, down, left or right.', 'अब देखिए गोटी कैसे चलती है। एक बार में एक खाना, ऊपर, नीचे, बाएँ या दाएँ।'],
    ['It cannot move slantwise to a corner.', 'वह कोने की तरफ़ तिरछी नहीं जा सकती।'],
    ['A wall stops everyone, nobody can cross it. So from here you cannot move upward.', 'दीवार के पार कोई नहीं जा सकता। इसलिए यहाँ से आप ऊपर नहीं जा सकते।'],
    ['You take the way around instead. Step to the left first, and then go up.', 'तब घूमकर जाइए। पहले बाएँ हटिए, फिर ऊपर चढ़िए।'],
  ],
  build: [
    ['Now let’s build a wall. The blue dots are the road Asha will take, and you want to spoil it.', 'अब दीवार लगाना सीखते हैं। नीले बिंदु आशा का रास्ता हैं, और आपको वही बिगाड़ना है।'],
    ['First press the Wall button. Little dots appear, showing the places where a wall can go.', 'पहले दीवार वाला बटन दबाइए। छोटे बिंदु आ जाते हैं, जो बताते हैं कि दीवार कहाँ लग सकती है।'],
    ['Now touch a line between squares. A green wall appears, but lying this way it does not block her.', 'अब खानों के बीच की लाइन छूइए। हरी दीवार दिखती है, पर ऐसे पड़ी हुई वह आशा को नहीं रोकती।'],
    ['Touch the same wall once more and it turns. Plus one means her road just got one step longer.', 'उसी दीवार को फिर छूइए, वह घूम जाती है। प्लस एक का मतलब, आशा का रास्ता एक कदम लंबा हुआ।'],
    ['Happy with it? Press Place. The wall covers two squares and stays there till the game ends.', 'ठीक लगे, तो लगाओ दबाइए। दीवार दो खानों जितनी लंबी है और गेम के आख़िर तक रहती है।'],
  ],
  plus: [
    ['Let’s see what walls do. Count the dots, Asha needs just four steps to reach her edge.', 'देखते हैं दीवारें क्या करती हैं। बिंदु गिनिए, आशा को अपने किनारे तक बस चार कदम चाहिए।'],
    ['You drop one wall in her path. She has to move one square aside, so now she needs five.', 'आपने उसके रास्ते में एक दीवार लगाई। उसे एक खाना बगल में हटना होगा, तो अब पाँच कदम।'],
    ['Join a second wall in the same line. The open end moves farther, and she needs six.', 'उसी लाइन में दूसरी दीवार जोड़िए। खुला सिरा और दूर हो गया, अब उसे छह कदम।'],
    ['With a third wall in that line, she must go three squares sideways. That makes seven steps.', 'उसी लाइन में तीसरी दीवार, तो उसे तीन खाने बगल में जाना होगा। यानी सात कदम।'],
  ],
  worth: [
    ['Both of you need four steps. So on your turn, should you walk or build?', 'आप दोनों के चार-चार कदम बाकी हैं। तो अपनी बारी में चलें या दीवार लगाएँ?'],
    ['Walking one step cuts your road from four to three. So a step always helps you by one.', 'एक कदम चलने से आपका रास्ता चार से तीन हो जाता है। यानी हर कदम से एक का फ़ायदा।'],
    ['This wall adds only one step for her. The gain is the same as walking, and you lose a wall too.', 'यह दीवार उसका सिर्फ़ एक कदम बढ़ाती है। फ़ायदा चलने जितना ही, और ऊपर से एक दीवार ख़र्च।'],
    ['But this one shuts the gap and gives her three extra steps. Build only when a wall adds two or more.', 'पर यह दीवार खुली जगह बंद करके उसके तीन कदम बढ़ाती है। दीवार तब लगाइए जब दो या ज़्यादा कदम बढ़ें।'],
    ['See the result. You have four steps left and she has seven, so you lead by three.', 'नतीजा देखिए। आपके चार कदम बाकी हैं और आशा के सात, यानी आप तीन कदम आगे।'],
  ],
  own: [
    ['Careful, you go up and she goes down, but a wall does not care. It stops you as well.', 'ध्यान दीजिए, आप ऊपर जाते हैं और वह नीचे, पर दीवार सबको रोकती है। आपको भी।'],
    ['This wall sits on both roads. She gets one more step, but so do you, so you gain nothing.', 'यह दीवार दोनों के रास्ते में पड़ती है। उसका एक कदम बढ़ा, पर आपका भी, तो फ़ायदा कुछ नहीं।'],
    ['Shift it one square to the left. Now it troubles only Asha.', 'इसे एक खाना बाएँ खिसकाइए। अब परेशानी सिर्फ़ आशा को है।'],
    ['Well done. So always check both roads before placing a wall.', 'शाबाश। इसलिए दीवार लगाने से पहले हमेशा दोनों रास्ते देख लीजिए।'],
  ],
  win: [
    ['Both of you are just one step away. The good news is that you move first!', 'आप दोनों बस एक कदम दूर हैं। अच्छी बात यह है कि बारी आपकी है!'],
    ['You take that step, reach the far side and win right there. Asha does not get another turn.', 'आप वह कदम चलते हैं, उस पार पहुँचते हैं और वहीं जीत जाते हैं। आशा को और बारी नहीं मिलती।'],
  ],
  lose: [
    ['Now the same picture, but it is Asha who moves. Each of you still needs one step.', 'अब वही हालत, पर इस बार बारी आशा की है। दोनों का एक-एक कदम बाकी है।'],
    ['She walks in first, so the game is over. You lose, though you were only one step short.', 'वह पहले पहुँच जाती है और गेम ख़त्म। आप हार गए, भले ही बस एक कदम बाकी था।'],
    ['So count ahead of time. If both need the same steps, the one who has the turn wins the race.', 'इसलिए पहले से गिन लीजिए। कदम बराबर हों, तो जिसकी बारी है, वही पहले पहुँचता है।'],
  ],
  jump: [
    ['Here Asha is standing right before you. You can leap over her to the glowing square behind.', 'यहाँ आशा ठीक आपके सामने है। आप उसे लाँघकर पीछे वाले चमकते खाने पर कूद सकते हैं।'],
    ['That is two squares in a single turn, so only one step is left. Asha is not harmed, and she can jump you too.', 'एक ही बारी में दो खाने, तो बस एक कदम बचा। आशा का कोई नुकसान नहीं, वह भी आपके ऊपर कूद सकती है।'],
    ['But if a wall stands between the two of you, no jumping. You have to go around.', 'पर अगर आप दोनों के बीच दीवार हो, तो कूद नहीं सकते। घूमकर जाना पड़ेगा।'],
  ],
  aside: [
    ['What if there is a wall behind Asha? You cannot land there, so you move to a square next to her.', 'अगर आशा के पीछे दीवार हो तो? वहाँ उतर नहीं सकते, इसलिए उसके बगल वाले खाने में जाइए।'],
    ['Only in this case can your piece move slantwise.', 'सिर्फ़ इसी हालत में गोटी तिरछी चल सकती है।'],
    ['The same happens if another piece is behind her. Here it is Ravi standing there.', 'उसके पीछे कोई और गोटी खड़ी हो, तब भी यही होता है। यहाँ रवि खड़ा है।'],
    ['A wall on her side blocks that square too. So the only jump left for you is to the right.', 'उसके बगल में दीवार हो, तो वह तरफ़ भी बंद। अब आप सिर्फ़ दाईं तरफ़ कूद सकते हैं।'],
    ['And if the board ends behind her, you again go to her side. That square is your far side, so you win!', 'और उसके पीछे बोर्ड का किनारा हो, तब भी बगल में जाइए। यहाँ वह खाना उस पार ही है, तो आप जीत गए!'],
  ],
  cross: [
    ['Some places are not allowed. A wall cannot sit on another wall, not even halfway. The red cross warns you.', 'कुछ जगह मना है। दीवार दूसरी दीवार के ऊपर नहीं रख सकते, आधी भी नहीं। लाल निशान यही बताता है।'],
    ['It also cannot cut across a wall that is already there.', 'पहले से लगी दीवार को बीच से काटकर भी नहीं लगा सकते।'],
    ['Touching end to end is all right. The green tick means you can place it.', 'सिरे से सिरा जोड़ सकते हैं। हरा निशान बताता है कि यह लग जाएगी।'],
  ],
  shut: [
    ['Your wall is already below Asha, so her only road out is on the right side.', 'आशा के नीचे आपकी दीवार पहले से है, तो उसके लिए बस दाईं तरफ़ का रास्ता बचा है।'],
    ['This new wall would shut that last road completely. That is why the game shows a red cross.', 'यह नई दीवार वह आख़िरी रास्ता भी बंद कर देगी। इसलिए गेम लाल निशान दिखाकर रोकता है।'],
    ['Put it one square lower and she can still escape from the top. Making her road longer is fine.', 'इसे एक खाना नीचे लगाइए, तो वह ऊपर से निकल सकती है। रास्ता लंबा करने में कोई रोक नहीं।'],
    ['Every player must always have some way through, you too. It can be a very long one.', 'हर खिलाड़ी के लिए, आपके लिए भी, कोई एक रास्ता खुला रहना ज़रूरी है। चाहे वह बहुत लंबा हो।'],
  ],
  out: [
    ['It is late in the game and all ten of your walls are gone. Now walking is your only choice.', 'गेम काफ़ी आगे बढ़ चुका है और आपकी दसों दीवारें लग गईं। अब सिर्फ़ चलना बचा है।'],
    ['But here you are stuck, with walls above and below, and two pieces lined up beside you.', 'पर यहाँ आप फँसे हैं, ऊपर और नीचे दीवार, और बगल में एक के पीछे एक दो गोटियाँ।'],
    ['In that case you would have to build. With no wall left either, you miss your turn.', 'ऐसे में दीवार लगानी पड़ती है। पर दीवार भी ख़त्म हो, तो आपकी बारी निकल जाती है।'],
  ],
  players: [
    ['When two people play, each one gets ten walls.', 'दो लोग खेलें, तो हर एक को दस दीवारें मिलती हैं।'],
    ['With three people each gets seven walls. Ravi joins too, going from the left edge to the right.', 'तीन लोग हों तो सात-सात दीवारें। रवि भी आता है, और वह बाएँ से दाएँ किनारे की ओर जाता है।'],
    ['No one comes at Ravi from the right, so he has it easier. So he gets only six walls and never moves first.', 'रवि के सामने से कोई नहीं आता, तो उसका रास्ता आसान है। इसलिए उसे छह ही दीवारें और पहली बारी कभी नहीं।'],
    ['With four people, each has five walls, and everyone heads to the edge facing them.', 'चार लोग हों तो पाँच-पाँच दीवारें, और हर कोई अपने सामने वाले किनारे की ओर जाता है।'],
    ['Luck decides who opens the first game. In the next one, whoever finished last gets to start.', 'पहले गेम में किस्मत तय करती है कि कौन शुरू करे। अगले गेम में पिछली बार सबसे पीछे रहने वाला शुरू करता है।'],
  ],
  end: [
    ['Once you reach the far side, the game stops for everybody. The numbers show how far the others still were.', 'आपके उस पार पहुँचते ही गेम सबके लिए रुक जाता है। नंबर बताते हैं कि बाकी लोग कितने दूर थे।'],
    ['The others are ranked by who was nearer. Asha had the fewest steps left, so she is second.', 'बाकी का नंबर इससे तय होता है कि कौन ज़्यादा पास था। आशा के सबसे कम कदम बचे, तो वह दूसरी।'],
    ['Ravi and Meera are tied at five steps. Ravi’s turn comes sooner after yours, so he ranks higher.', 'रवि और मीरा, दोनों के पाँच कदम। आपके बाद रवि की बारी पहले आती है, तो वह ऊपर।'],
    ['If four hundred turns pass and nobody arrives, play ends. The one closest to the goal wins.', 'चार सौ बारियाँ बीत जाएँ और कोई न पहुँचे, तो गेम रुकता है। मंज़िल के सबसे पास वाला जीतता है।'],
    ['If even that is a tie, the player who began the game takes the win. A draw never happens.', 'उसमें भी बराबरी हो, तो जिसने गेम शुरू किया था वही जीतता है। ड्रॉ कभी नहीं होता।'],
  ],
  time: [
    ['The room may have a timer, giving fifteen, thirty or forty five seconds for every turn.', 'रूम में घड़ी लगाई जा सकती है, हर बारी के लिए पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If you do not move in time, the game plays for you, either a step or a wall.', 'समय पर चाल नहीं चली, तो गेम आपकी तरफ़ से चल देता है, कदम या दीवार।'],
    ['Miss like that twice back to back, and your time drops to eight seconds till you play on your own again.', 'लगातार दो बार ऐसा हुआ, तो सिर्फ़ आठ सेकंड मिलेंगे, जब तक आप खुद चाल न चलें।'],
  ],
  leave: [
    ['Suppose Ravi quits halfway. He is then placed last.', 'मान लीजिए रवि बीच में छोड़ देता है। तब उसका नंबर सबसे आख़िर में आता है।'],
    ['His piece is removed from the board, but the walls remain, including the green ones he built.', 'उसकी गोटी बोर्ड से हट जाती है, पर दीवारें वहीं रहती हैं, उसकी हरी वाली भी।'],
    ['You and Asha carry on. Should she quit as well, you are the only one left, so you win.', 'आप और आशा खेलते रहते हैं। वह भी छोड़ दे, तो सिर्फ़ आप बचे, और जीत आपकी।'],
    ['However, if the host throws Asha out, the game just stops and there is no winner.', 'लेकिन अगर होस्ट आशा को निकाल दे, तो गेम वहीं रुक जाता है और कोई विजेता नहीं होता।'],
  ],
  trick: [
    ['Here is a clever move. Asha is walking round your long wall, heading for its left end.', 'एक चतुर चाल देखिए। आशा आपकी लंबी दीवार के बाएँ सिरे की तरफ़ घूमकर जा रही है।'],
    ['Be patient and let her get there first.', 'थोड़ा सब्र रखिए और उसे वहाँ पहुँचने दीजिए।'],
    ['Now shut that end. She has to walk all the way back, so one wall gives her five extra steps!', 'अब वह सिरा बंद कर दीजिए। उसे पूरा रास्ता लौटना होगा, सिर्फ़ एक दीवार से पाँच कदम ज़्यादा!'],
  ],
};
export default talk;
