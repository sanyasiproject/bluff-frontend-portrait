// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Imli Daana together. These round holes are pits, and each number tells how many tamarind seeds lie inside.', 'नमस्ते! चलिए, इमली दाना खेलना सीखते हैं। ये गोल खाने गड्ढे हैं, और हर नंबर बताता है कि उसमें इमली के कितने दाने हैं।'],
    ['Nobody owns a pit here. You and Asha take turns, and both of you use every one of them.', 'यहाँ कोई गड्ढा किसी एक का नहीं है। आप और आशा बारी-बारी खेलते हैं, और सारे गड्ढे दोनों के हैं।'],
    ['On your turn you try to win seeds. Each seed you collect gives you one point, so five seeds mean five points.', 'अपनी बारी में आप दाने जीतने की कोशिश करते हैं। हर दाना एक पॉइंट है, तो पाँच दाने यानी पाँच पॉइंट।'],
    ['When every pit is empty, the game is over. Whoever has collected more wins, and here that is you, twelve to eight.', 'सब गड्ढे ख़ाली हुए तो गेम पूरा। जिसने ज़्यादा बटोरे वह जीता, और यहाँ बारह के साथ आप, आशा के आठ।'],
  ],
  sow: [
    ['Now, what is sowing? You pick up everything from one pit, and put them into the following pits, one seed in each.', 'अब बोना क्या है? एक गड्ढे के सारे दाने उठाइए, और आगे के गड्ढों में एक-एक करके डालते जाइए।'],
    ['Pick up these three seeds. Now the pit they came from has nothing left.', 'ये तीन दाने उठा लीजिए। जिस गड्ढे से उठाए, वह अब ख़ाली है।'],
    ['One seed goes into the next pit, moving like a clock hand. Two becomes three.', 'एक दाना अगले गड्ढे में, घड़ी की सुई वाली दिशा में। दो के तीन हो गए।'],
    ['One more into the pit after that. Three becomes four.', 'एक और उसके आगे वाले गड्ढे में। तीन के चार हो गए।'],
    ['Here comes the last one. It lands where four are lying, so all five are yours!', 'अब आया आख़िरी दाना। यह चार दानों वाले गड्ढे में गिरा, तो पाँचों आपके!'],
  ],
  turn: [
    ['When it is your turn, choose any pit that is not empty. You may sow just that one.', 'आपकी बारी आए तो कोई भी भरा हुआ गड्ढा चुनिए। बोना बस वही एक है।'],
    ['Touch a pit and see. The dots show where the seeds will travel, and the dashed ring shows where the last one lands.', 'किसी गड्ढे को छूकर देखिए। बिंदियाँ दानों का रास्ता बताती हैं, और डैश वाला घेरा आख़िरी दाने का ठिकाना।'],
    ['Try the other pits as well. With this one the last seed reaches four seeds, which is better!', 'बाक़ी गड्ढे भी आज़माइए। इसमें आख़िरी दाना चार दानों पर पहुँचता है, यह बढ़िया है!'],
    ['Happy with it? Press Sow, and five seeds are yours.', 'पसंद आया? बोएँ दबाइए, और पाँच दाने आपके।'],
    ['Now Asha gets a go on the very same pits, and she collects five as well. So you are level.', 'अब उन्हीं गड्ढों पर आशा की बारी, और वह भी पाँच बटोर लेती है। तो हिसाब बराबर।'],
  ],
  last: [
    ['Look at the end of a game. Just four seeds remain, and you choose the pit holding two.', 'अब गेम का आख़िरी हिस्सा देखिए। बस चार दाने बचे हैं, और आप दो वाला गड्ढा उठाते हैं।'],
    ['The last one drops where a single seed sits. Both are yours, taking you to twelve.', 'आख़िरी दाना एक दाने वाले गड्ढे में पड़ा। दोनों आपके, और आप बारह पर।'],
    ['Asha has to sow, she has no choice. Her last seed finds an empty pit, so she gets nothing and it comes to you.', 'आशा को बोना ही पड़ेगा। उसका आख़िरी दाना ख़ाली गड्ढे में गया, तो उसे कुछ नहीं, वह दाना आपका।'],
    ['Now you must sow the only pit left. The one ahead is empty, so your seed goes to Asha.', 'अब आपको बचा हुआ गड्ढा बोना ही है। आगे वाला ख़ाली है, तो आपका दाना आशा को जाता है।'],
    ['Nothing is left, so the game ends. You have thirteen, Asha has seven, and you win!', 'कुछ नहीं बचा, तो गेम पूरा। आपके तेरह, आशा के सात, और आप जीत गए!'],
  ],
  capture: [
    ['Here is how you win a pit. It must hold one to four seeds when your last one arrives. Then you take everything.', 'गड्ढा ऐसे जीतते हैं। आपका आख़िरी दाना पहुँचे, तब उसमें एक से चार दाने हों। फिर सब आपके।'],
    ['See, this time the last seed is going to land on two.', 'देखिए, इस बार आख़िरी दाना दो दानों पर उतरने वाला है।'],
    ['So you get those two and your own one. Two and one make three.', 'तो वे दो भी आपके और आपका वाला भी। दो और एक तीन।'],
    ['Asha picks a pit with only one seed. It is also her last, and it wins the next pit, four seeds.', 'आशा एक दाने वाला गड्ढा चुनती है। वही उसका आख़िरी दाना है, और अगला गड्ढा जीतकर चार ले जाती है।'],
    ['Do not worry, what you have won stays with you. Nobody can snatch it, so your points never drop.', 'चिंता मत कीजिए, जीते हुए दाने आपके ही रहते हैं। कोई छीन नहीं सकता, तो पॉइंट कभी घटते नहीं।'],
  ],
  toll: [
    ['A pit holding five is full. You can tell by its thick golden edge. It takes in no more.', 'पाँच दानों वाला गड्ढा भर चुका है। उसका मोटा सुनहरा किनारा यही बताता है। वह और दाना नहीं लेता।'],
    ['You sow four. The very first reaches a full pit, cannot get in, so you keep it as your win.', 'आप चार दाने बोते हैं। पहला ही भरे गड्ढे पर पहुँचा, अंदर नहीं जा सका, तो वह आपकी कमाई।'],
    ['The following pit is also full, so that seed is yours too.', 'उसके आगे वाला गड्ढा भी भरा है, तो वह दाना भी आपका।'],
    ['The remaining two go in normally. The last wins a pit that had two, and your total reaches six.', 'बचे दो दाने आम तरह से पड़ते हैं। आख़िरी दो दानों वाला गड्ढा जीतता है, और आपके कुल छह।'],
    ['You can also pick up a full pit on some other turn. Then you get five seeds to sow.', 'किसी दूसरी बारी में भरा गड्ढा भी उठा सकते हैं। तब बोने को पाँच दाने मिलते हैं।'],
  ],
  stray: [
    ['Be careful and check first. If you sow this pit, the last seed ends up in an empty one.', 'ज़रा संभलकर, पहले देख लीजिए। यह गड्ढा बोया तो आख़िरी दाना ख़ाली गड्ढे में जाएगा।'],
    ['So you earn nothing, and that last seed is handed to Asha. She gains one point.', 'तो आपको कुछ नहीं मिलता, और वह दाना आशा को दे दिया जाता है। उसे एक पॉइंट।'],
    ['Now try this. You have two seeds to sow, and both pits ahead are already full.', 'अब यह देखिए। आपके पास बोने को दो दाने हैं, और आगे के दोनों गड्ढे भरे हैं।'],
    ['The first one earns you a point. But a last seed reaching a full pit is wasted, so Asha takes it.', 'पहले दाने से आपको एक पॉइंट मिला। पर भरे गड्ढे पर पहुँचा आख़िरी दाना बेकार, वह आशा ले गई।'],
  ],
  kitty: [
    ['With three or more people it is different. A wasted last seed is not given to any player.', 'तीन या ज़्यादा लोग हों तो बात अलग है। बेकार गया आख़िरी दाना किसी खिलाड़ी को नहीं मिलता।'],
    ['Instead it drops into the kitty, that pot in the middle.', 'वह बीच में रखी थैली में चला जाता है।'],
    ['Asha also wastes her last seed. So two seeds are sitting in the kitty now.', 'आशा का आख़िरी दाना भी बेकार गया। तो थैली में अब दो दाने जमा हैं।'],
    ['Then Ravi wins a pit with his last seed, and as a bonus he scoops up the whole kitty!', 'फिर रवि आख़िरी दाने से गड्ढा जीतता है, और साथ में पूरी थैली भी बटोर लेता है!'],
    ['Remember, a full pit may give you one seed, but never the kitty. You get the kitty only by winning a pit.', 'याद रखिए, भरा गड्ढा एक दाना दे सकता है, पर थैली नहीं। थैली सिर्फ़ गड्ढा जीतने पर मिलती है।'],
  ],
  best: [
    ['Want help choosing? Switch on the target hints. Each pit shows what it will give, and a cross means a wasted seed.', 'चुनने में मदद चाहिए? निशाने वाले संकेत चालू कीजिए। हर गड्ढा बताएगा कि क्या मिलेगा, क्रॉस मतलब दाना बेकार।'],
    ['This five looks tempting. But grab it, and Asha gets five right after, so you gain nothing over her.', 'यह पाँच वाला लुभाता है। पर इसे लिया तो आशा भी पाँच ले सकती है, तो आप आगे नहीं निकलते।'],
    ['Choose this other one. It gives you only four, but think about what remains for Asha.', 'यह दूसरा वाला चुनिए। इससे चार ही मिलते हैं, पर सोचिए कि आशा के लिए क्या बचेगा।'],
    ['You take your four. Every pit left is bad for Asha, and still she has to sow one.', 'आपने अपने चार ले लिए। आशा के लिए बचा हर गड्ढा ख़राब है, फिर भी उसे एक बोना पड़ेगा।'],
    ['Her last seed goes to waste and lands with you. Five for you, nothing for her. Much better!', 'उसका आख़िरी दाना बेकार होकर आपके पास आया। आपके पाँच, उसके शून्य। यह कहीं अच्छा रहा!'],
  ],
  must: [
    ['Sometimes all pits look bad. Even then you cannot skip your turn, and you cannot choose an empty one.', 'कभी-कभी सारे गड्ढे ख़राब होते हैं। तब भी बारी नहीं छोड़ सकते, और ख़ाली गड्ढा नहीं चुन सकते।'],
    ['So one seed will reach Asha. Choose the move that leaves her with nothing useful.', 'तो एक दाना आशा के पास जाएगा ही। ऐसी चाल चुनिए कि उसके हाथ कुछ काम का न बचे।'],
    ['And it worked! Now she is stuck with bad pits too, and has to give a seed back to you.', 'और काम बन गया! अब वह भी ख़राब गड्ढों में फँसी है, और उसे एक दाना आपको लौटाना पड़ता है।'],
  ],
  end: [
    ['The game stops only when all pits are empty. Right now one seed is left, with two resting in the kitty.', 'गेम तभी रुकता है जब सब गड्ढे ख़ाली हों। अभी एक दाना बाक़ी है, और थैली में दो पड़े हैं।'],
    ['Asha is forced to sow that one. It gets wasted, so it joins the kitty.', 'आशा को वही आख़िरी दाना बोना पड़ता है। वह बेकार गया, तो थैली में जा पहुँचा।'],
    ['Now everything is empty and the game is finished. Those three in the kitty belong to no one.', 'अब सब ख़ाली है और गेम पूरा। थैली के वे तीन दाने किसी के नहीं।'],
  ],
  equal: [
    ['What if you and Asha end with ten each? Then you are both first.', 'अगर आख़िर में आपके और आशा के दस-दस निकलें? तो दोनों ही पहले नंबर पर।'],
  ],
  match: [
    ['Now a whole match. For the first game, luck chooses the opener. On a replay, whoever came last starts.', 'अब पूरा मैच। पहले गेम में शुरुआत क़िस्मत तय करती है। दोबारा खेलें तो सबसे पीछे वाला शुरू करता है।'],
    ['The first game is done, with twelve seeds for you and eight for Asha.', 'पहला गेम हो गया, आपके बारह दाने और आशा के आठ।'],
    ['Two players means two games. The pits are filled again, and this time Asha goes first.', 'दो खिलाड़ी हों तो दो गेम। गड्ढे फिर से भरते हैं, और इस बार पहले आशा चलती है।'],
    ['You collect nine in the second one. Add that to twelve, and you have twenty one in all.', 'दूसरे गेम में आपने नौ बटोरे। बारह में जोड़िए, तो कुल इक्कीस।'],
    ['Similarly three people play three games, and four play four. Choose One game, and there is just one.', 'ऐसे ही तीन लोग तीन गेम खेलते हैं, चार लोग चार। एक गेम वाली सेटिंग चुनें, तो बस एक।'],
  ],
  time: [
    ['A room can put a clock on each turn, giving fifteen, thirty or forty five seconds.', 'रूम में हर बारी पर घड़ी लग सकती है, पंद्रह, तीस या पैंतालीस सेकंड की।'],
    ['If you are too late, the game chooses a pit and sows it for you. That was your turn.', 'आप देर कर दें तो गेम ख़ुद एक गड्ढा बो देता है। वही आपकी बारी मानी जाती है।'],
    ['Run late twice back to back, and you have only eight seconds, until you sow on your own again.', 'लगातार दो बार देर हुई, तो सिर्फ़ आठ सेकंड मिलेंगे, जब तक आप फिर ख़ुद न बोएँ।'],
  ],
  leave: [
    ['Three are playing, and Ravi is ahead on seeds. But suddenly he quits.', 'तीन लोग खेल रहे हैं, और दानों में रवि आगे है। पर अचानक वह छोड़कर चला जाता है।'],
    ['Even with the biggest pile, he is ranked below everyone who stays. You and Asha carry on.', 'सबसे ज़्यादा दाने होकर भी वह रुकने वालों से नीचे रहता है। आप और आशा खेल जारी रखते हैं।'],
    ['Wasted seeds keep going to the kitty, not to you, since the game began with three.', 'बेकार दाने अब भी थैली में ही जाते हैं, आपको नहीं, क्योंकि गेम तीन लोगों से शुरू हुआ था।'],
    ['Should Asha quit as well, the game is over right away, and the one remaining wins.', 'आशा भी छोड़ दे तो गेम फ़ौरन ख़त्म, और जो बचा वही जीता।'],
  ],
  players: [
    ['For two people there are seven pits and twenty seeds. Each pit begins with two, three or four.', 'दो लोगों के लिए सात गड्ढे और बीस दाने। शुरू में हर गड्ढे में दो, तीन या चार होते हैं।'],
    ['For three, you get nine pits and twenty seven seeds, with the kitty in the centre.', 'तीन लोग हों तो नौ गड्ढे और सत्ताईस दाने, और थैली बीच में।'],
    ['With four players, there are ten pits and thirty two seeds.', 'चार खिलाड़ियों में दस गड्ढे और बत्तीस दाने होते हैं।'],
    ['Five players get twelve pits and forty seeds, and turns keep circling one after another.', 'पाँच खिलाड़ियों को बारह गड्ढे और चालीस दाने, और बारी एक के बाद एक घूमती रहती है।'],
  ],
  team: [
    ['In teams, you pair with Ravi, against Asha and Meera. Partners pool their seeds, so six and five make eleven.', 'टीम में आप और रवि साथ हैं, सामने आशा और मीरा। साथियों के दाने जुड़ते हैं, तो छह और पाँच ग्यारह।'],
    ['Ravi wins four, and your team gains them. Six and nine now make fifteen.', 'रवि ने चार जीते, तो फ़ायदा पूरी टीम का। अब छह और नौ पंद्रह।'],
    ['The order is you, Asha, Ravi, Meera. That way an opponent always moves just after you.', 'क्रम है आप, आशा, रवि, मीरा। इसलिए आपके ठीक बाद हमेशा सामने वाली टीम चलती है।'],
    ['The bigger team total wins. Here the others have twelve. If both totals match, both teams come first.', 'जिस टीम का जोड़ बड़ा, वही जीती। यहाँ सामने वालों के बारह हैं। जोड़ बराबर हो तो दोनों टीमें पहली।'],
    ['If Ravi quits, you continue alone and his seeds still count. If you quit too, your team is beaten.', 'रवि चला जाए तो आप अकेले खेलते हैं और उसके दाने बने रहते हैं। आप भी गए तो टीम हार गई।'],
  ],
};
export default talk;
