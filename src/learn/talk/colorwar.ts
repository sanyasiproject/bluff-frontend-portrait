// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Colour Wars together. The red boxes are yours and the blue ones are Asha’s. Each box holds up to three dots.', 'नमस्ते! चलिए, कलर वॉर्स खेलना सीखते हैं। लाल खाने आपके हैं, नीले आशा के। एक खाने में एक से तीन बिंदु होते हैं।'],
    ['When a box reaches four dots, it bursts. Its dots fly out and grab the boxes next to it.', 'खाने में चार बिंदु होते ही वह फूटता है। उसके बिंदु उड़कर बगल के खाने अपने कर लेते हैं।'],
    ['If Asha has no box left, she is out. The colour that survives wins!', 'आशा के पास कोई खाना न बचे, तो वह बाहर। जो रंग आख़िर तक बचे, वही जीतता है!'],
  ],
  first: [
    ['The board starts empty. On your first turn, you can tap any empty box.', 'शुरू में पूरा बोर्ड खाली है। पहली बारी में किसी भी खाली खाने पर टैप कीजिए।'],
    ['That box turns yours and instantly gets three dots.', 'वह खाना आपका हो जाता है और उसमें फ़ौरन तीन बिंदु आ जाते हैं।'],
    ['Asha does the same on her first turn. So everyone begins with one box and three dots.', 'आशा भी अपनी पहली बारी में यही करती है। यानी सब एक खाने और तीन बिंदु से शुरू करते हैं।'],
  ],
  turn: [
    ['After that, you tap only your own boxes. They have a white ring around them.', 'इसके बाद सिर्फ़ अपने खाने पर टैप कीजिए। उनके चारों ओर सफ़ेद घेरा दिखता है।'],
    ['The box gets one more dot, so one and one make two. Then Asha plays.', 'उस खाने में एक बिंदु बढ़ता है, एक और एक, दो। फिर आशा की बारी।'],
    ['Empty boxes and Asha’s boxes cannot be tapped, and you are not allowed to skip.', 'खाली खाने या आशा के खाने पर टैप नहीं होता, और बारी छोड़ भी नहीं सकते।'],
  ],
  burst: [
    ['Look, your box has three dots and it glows. One more dot and it bursts.', 'देखिए, आपके खाने में तीन बिंदु हैं और वह चमक रहा है। एक और आया तो फूटेगा।'],
    ['So tap it. Three plus one makes four dots.', 'तो उस पर टैप कीजिए। तीन और एक, चार बिंदु।'],
    ['Boom! One dot goes up, down, left and right. Those four boxes are now yours.', 'धमाका! एक-एक बिंदु ऊपर, नीचे, बाएँ और दाएँ गया। वे चारों खाने अब आपके हैं।'],
    ['The corner boxes around it get no dot, and the box that burst is left empty.', 'कोनों वाले खानों में कोई बिंदु नहीं जाता, और जो खाना फूटा वह खाली रह जाता है।'],
  ],
  take: [
    ['Asha’s box with two dots sits next to your box with three. It is your turn.', 'आशा का दो बिंदु वाला खाना आपके तीन बिंदु वाले खाने के पास है। बारी आपकी है।'],
    ['Tap your box, and it reaches four dots.', 'अपने खाने पर टैप कीजिए, उसमें चार बिंदु हो जाएँगे।'],
    ['It bursts and a dot lands in Asha’s box. That box becomes yours, so now you have four boxes.', 'वह फूटता है और एक बिंदु आशा के खाने में गिरता है। अब वह खाना आपका, आपके चार खाने हो गए।'],
    ['Her two dots stay there and yours joins them. So you again have a box with three dots!', 'उसके दो बिंदु वहीं रहते हैं और आपका एक जुड़ता है। आपके पास फिर तीन बिंदु वाला खाना है!'],
  ],
  chain: [
    ['Now a chain. Three boxes in a row hold three dots each, and the left one is yours.', 'अब चेन देखिए। एक लाइन में तीन खाने हैं, हर एक में तीन बिंदु, और बाएँ वाला आपका है।'],
    ['Tap it to make four dots.', 'उस पर टैप करके चार बिंदु कीजिए।'],
    ['It bursts. The box beside it turns red and receives its fourth dot.', 'वह फूटता है। बगल का खाना लाल होता है और उसे चौथा बिंदु मिलता है।'],
    ['So that box bursts on its own, and the third box now reaches four dots.', 'तो वह खाना अपने आप फूटता है, और तीसरे खाने में भी चार बिंदु हो जाते हैं।'],
    ['It bursts too. One tap made three bursts, and your one box became nine!', 'वह भी फूटता है। एक ही टैप से तीन धमाके, और आपका एक खाना नौ बन गया!'],
  ],
  places: [
    ['Every box bursts at four dots, whether it is in the middle, on the edge or in a corner.', 'हर खाना चार बिंदु पर ही फूटता है, चाहे बीच में हो, किनारे पर या कोने में।'],
    ['A middle box has four neighbours, so all four dots land somewhere and none is wasted.', 'बीच वाले के चारों तरफ़ खाने हैं, तो चारों बिंदु कहीं पहुँचते हैं, कोई बेकार नहीं।'],
    ['An edge box has only three neighbours. Three dots fly out and one is lost.', 'किनारे वाले के बस तीन पड़ोसी हैं। तीन बिंदु उड़ते हैं और एक बेकार जाता है।'],
    ['A corner box has just two neighbours. Two dots fly out and two are lost.', 'कोने वाले के सिर्फ़ दो पड़ोसी हैं। दो बिंदु उड़ते हैं और दो बेकार जाते हैं।'],
  ],
  less: [
    ['Now be careful. It is Asha’s turn, and two of your boxes touch her box with three dots.', 'अब सावधान। बारी आशा की है, और आपके दो खाने उसके तीन बिंदु वाले खाने से लगे हैं।'],
    ['She taps it, and it reaches four dots.', 'वह उस पर टैप करती है, और चार बिंदु हो जाते हैं।'],
    ['It bursts and takes both your boxes. Their colour changes to hers, and you are left with one.', 'वह फूटता है और आपके दोनों खाने ले लेता है। रंग बदलकर उसका, आपके पास बस एक बचा।'],
    ['So keep an eye on boxes with three dots. Your boxes beside them can be taken.', 'इसलिए तीन बिंदु वाले खानों पर नज़र रखिए। उनके पास वाले आपके खाने छिन सकते हैं।'],
  ],
  win: [
    ['This is how you win. Asha has one box left, beside your box with three dots.', 'ऐसे जीतते हैं। आशा के पास एक ही खाना बचा है, आपके तीन बिंदु वाले खाने के पास।'],
    ['Tap your box to make four dots.', 'अपने खाने पर टैप करके चार बिंदु कीजिए।'],
    ['It bursts and takes her last box. She has none left, so she is out and you win!', 'वह फूटकर उसका आख़िरी खाना ले लेता है। उसके पास कुछ नहीं बचा, वह बाहर और आप जीते!'],
    ['The game stops right there. This box has four dots, but it will not burst now.', 'गेम वहीं रुक जाता है। इस खाने में चार बिंदु हैं, पर अब यह नहीं फूटेगा।'],
  ],
  lose: [
    ['Here is how you can lose. You have just one box, next to Asha’s box with three dots.', 'ऐसे हार भी सकते हैं। आपके पास बस एक खाना है, आशा के तीन बिंदु वाले खाने के पास।'],
    ['She taps, her box bursts and grabs your last one.', 'वह टैप करती है, उसका खाना फूटता है और आपका आख़िरी खाना छीन लेता है।'],
    ['With no box left, you are out and Asha wins.', 'कोई खाना नहीं बचा, तो आप बाहर और आशा जीत गई।'],
  ],
  both: [
    ['Now something special. Four boxes hold three dots each, and the top two are yours.', 'अब एक ख़ास बात। चार खानों में तीन-तीन बिंदु हैं, और ऊपर वाले दो आपके हैं।'],
    ['Tap the left one to make four dots.', 'बाएँ वाले पर टैप करके चार बिंदु कीजिए।'],
    ['It bursts, and now two boxes have four dots. They will burst together.', 'वह फूटता है, और अब दो खानों में चार बिंदु हैं। दोनों साथ में फूटेंगे।'],
    ['Both send a dot into the same box, so it gets two at once. Three and two make five.', 'दोनों एक ही खाने में एक-एक बिंदु भेजते हैं, तो उसे एक साथ दो मिलते हैं। तीन और दो, पाँच।'],
    ['It bursts too, sending just one dot each way. So four fly out and one is lost.', 'वह भी फूटता है और हर तरफ़ एक ही बिंदु भेजता है। चार उड़े, एक बेकार गया।'],
  ],
  double: [
    ['Ravi is playing too. He and Asha have one box each, both next to yours.', 'रवि भी खेल रहा है। उसके और आशा के पास एक-एक खाना है, दोनों आपके खाने के पास।'],
    ['Tap your box to reach four dots.', 'अपने खाने पर टैप करके चार बिंदु कीजिए।'],
    ['One burst takes both boxes. Asha and Ravi are out, and you win!', 'एक धमाका दोनों खाने ले लेता है। आशा और रवि बाहर, आप जीत गए!'],
    ['Asha’s turn comes right after yours, so she counts as out first, in third place. Ravi is second.', 'आपके बाद पहले आशा की बारी थी, तो वह पहले बाहर गिनी जाती है, तीसरे नंबर पर। रवि दूसरे पर।'],
    ['That is the rule every time. Whoever goes out later ranks higher, and there is never a draw.', 'हर बार यही होता है। जो बाद में बाहर हो, वह ऊपर रहता है, और बराबरी कभी नहीं होती।'],
  ],
  time: [
    ['The host may turn on a timer, giving fifteen, thirty or forty five seconds per turn.', 'होस्ट घड़ी चालू कर सकते हैं, हर बारी के पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If your time runs out, the game taps a box for you.', 'आपका समय ख़त्म हो जाए, तो गेम आपकी जगह किसी खाने पर टैप कर देता है।'],
    ['Miss two turns in a row, and you get only eight seconds until you play yourself again.', 'लगातार दो बारी छूटें, तो सिर्फ़ आठ सेकंड मिलते हैं, जब तक आप ख़ुद न खेलें।'],
  ],
  leave: [
    ['Ravi is playing too, with two boxes. Then he leaves the game.', 'रवि भी खेल रहा है और उसके दो खाने हैं। अब वह गेम छोड़ देता है।'],
    ['His boxes become empty, the dots vanish, and he has lost.', 'उसके खाने खाली हो जाते हैं, बिंदु हट जाते हैं, और वह हार जाता है।'],
    ['You and Asha continue. If she also leaves, only your colour remains, so you win.', 'आप और आशा खेलते रहते हैं। वह भी चली जाए, तो सिर्फ़ आपका रंग बचा और आप जीते।'],
    ['But if the host removes Asha, the game stops and there is no winner.', 'पर होस्ट आशा को निकाल दें, तो गेम रुक जाता है और कोई नहीं जीतता।'],
  ],
  players: [
    ['Anywhere from two to eight people can play. Each has a colour and plays alone, no teams.', 'दो से आठ लोग खेल सकते हैं। सबका अपना रंग है और सब अकेले खेलते हैं, टीम नहीं।'],
    ['The game chooses who begins. Then turns go round, you, Asha, Ravi, and back to you.', 'पहले कौन खेले, यह गेम चुनता है। फिर बारी घूमती है, आप, आशा, रवि, और फिर आप।'],
    ['Players who are out get no more turns. The rest play until only one colour remains.', 'जो बाहर हो गया, उसकी बारी नहीं आती। बाकी तब तक खेलते हैं जब तक एक रंग न बचे।'],
  ],
  settings: [
    ['The normal board is eight by eight, which means sixty four boxes.', 'आम बोर्ड आठ गुणा आठ का होता है, यानी चौंसठ खाने।'],
    ['For a quick game the host can choose five by five, which is twenty five boxes, or seven by seven.', 'जल्दी वाले गेम के लिए होस्ट पाँच गुणा पाँच, यानी पच्चीस खाने, या सात गुणा सात चुन सकते हैं।'],
    ['There is also ten by ten, a hundred boxes, which suits a big group.', 'दस गुणा दस भी है, यानी सौ खाने, जो ज़्यादा लोगों के लिए अच्छा है।'],
  ],
  trick: [
    ['Now a tip. It is your first turn and Asha already owns a box. Do not start next to it!', 'अब एक तरकीब। आपकी पहली बारी है और आशा का खाना पहले से है। उसके पास से शुरू मत कीजिए!'],
    ['See why. You start right here, and now Asha gets to play.', 'वजह देखिए। आपने यहीं से शुरू किया, और अब आशा की बारी है।'],
    ['She taps, her box bursts and takes your only one. You are already out!', 'वह टैप करती है, उसका खाना फूटता है और आपका इकलौता खाना ले लेता है। आप बाहर!'],
    ['So begin somewhere far from everyone else.', 'इसलिए बाकियों से दूर जाकर शुरू कीजिए।'],
  ],
};
export default talk;
