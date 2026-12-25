// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Saanp Seedhi together. The red piece is yours. You start at square one and try to reach square one hundred.', 'नमस्ते! चलिए, साँप सीढ़ी खेलना सीखते हैं। लाल गोटी आपकी है। शुरुआत एक नंबर से, और पहुँचना है सौ पर।'],
    ['The numbers show your road. Go right, climb one row, come back left, then climb again.', 'रास्ता नंबर ही बताते हैं। दाईं तरफ़ चलिए, एक लाइन ऊपर, फिर बाईं तरफ़, और फिर ऊपर।'],
    ['On the way, ladders help you by lifting you up, and snakes spoil things by pulling you down.', 'रास्ते में सीढ़ी मदद करती है और ऊपर ले जाती है, और साँप खेल बिगाड़कर नीचे ले आता है।'],
    ['Whoever steps onto one hundred before anyone else wins the game.', 'जो सबसे पहले सौ पर पहुँच गया, गेम उसी का।'],
  ],
  turn: [
    ['Right now your piece is waiting outside. Only a six can bring it in, so touch the dice.', 'अभी आपकी गोटी बाहर इंतज़ार कर रही है। उसे अंदर सिर्फ़ छक्का लाता है, तो पासा छूइए।'],
    ['It shows three. No six, no entry, so your chance passes.', 'आया तीन। छक्का नहीं, तो एंट्री नहीं, और आपकी बारी निकल गई।'],
    ['Next time you get a six! Your piece walks in and stands on square one.', 'अगली बार छक्का आ गया! आपकी गोटी अंदर आकर एक नंबर पर खड़ी हो गई।'],
    ['Six gives a bonus roll. This time it is five, and your piece moves on its own, from one to six.', 'छक्के पर एक बारी और मिलती है। इस बार पाँच आया, और गोटी ख़ुद चलकर एक से छह पर पहुँची।'],
    ['So your only job is rolling, the game moves the piece for you. Asha is next.', 'यानी आपका काम बस पासा फेंकना है, गोटी गेम ख़ुद चलाता है। अब आशा।'],
  ],
  ladder: [
    ['You were sitting on one, and you rolled three. That takes you to four, where a ladder begins.', 'आप एक पर थे और तीन आया। इससे आप चार पर पहुँचे, जहाँ से सीढ़ी शुरू होती है।'],
    ['Up you go, straight to fourteen. Ten whole squares without any effort!', 'और सीधे ऊपर, चौदह पर। पूरे दस घर बिना मेहनत के!'],
    ['Remember, the ladder works only if you stop at its bottom. Passing it, or sitting at its top, does nothing.', 'याद रखिए, सीढ़ी तभी चढ़ते हैं जब रुकें उसके निचले घर पर। आगे निकल जाएँ या ऊपर वाले घर पर हों, तो कुछ नहीं।'],
  ],
  snake: [
    ['Now the bad luck. From fourteen you roll three, and reach seventeen, right on a snake’s mouth.', 'अब बदक़िस्मती। चौदह से तीन आया, और आप सत्रह पर पहुँचे, ठीक साँप के मुँह पर।'],
    ['Down you slip to the tail at seven. That is ten squares lost.', 'आप फिसलकर पूँछ पर, सात पर जा गिरे। दस घर का नुक़सान।'],
    ['Only the mouth bites. Going past it, or standing on the tail, is perfectly safe.', 'डसता सिर्फ़ मुँह है। आगे निकल जाएँ या पूँछ पर खड़े हों, तो कोई डर नहीं।'],
  ],
  six: [
    ['A six! Move six squares, fourteen to twenty, and you get to roll once more.', 'छक्का आया! छह घर चलिए, चौदह से बीस, और एक बार और फेंकने को मिलेगा।'],
    ['Another six, how lucky! Twenty becomes twenty six, and you roll yet again.', 'एक और छक्का, क्या क़िस्मत! बीस से छब्बीस, और फिर से पासा।'],
    ['But a third six in a row is cancelled. You do not move, and your turn ends.', 'पर लगातार तीसरा छक्का रद्द हो जाता है। गोटी नहीं चलती, और बारी ख़त्म।'],
    ['The earlier moves are not taken back, you stay on twenty six. Now Asha gets the dice.', 'पहले वाली चालें वापस नहीं होतीं, आप छब्बीस पर ही रहते हैं। अब पासा आशा के पास।'],
  ],
  exact: [
    ['You are very close, on ninety seven. The finish is three squares away, so you want exactly three.', 'आप बहुत पास हैं, सत्तानवे पर। मंज़िल तीन घर दूर है, तो ठीक तीन चाहिए।'],
    ['But six comes, which is too big. You touch one hundred and bounce three back, to ninety seven again.', 'पर आ गया छह, जो ज़्यादा है। आप सौ को छूकर तीन घर लौटे, और फिर सत्तानवे पर।'],
    ['The six earns another roll, and it is five. Two extra, so you come back to ninety eight.', 'छक्के की वजह से फिर फेंका, आया पाँच। दो ज़्यादा थे, तो लौटकर अट्ठानवे पर आए।'],
    ['And a snake sits on ninety eight! Bouncing back onto it still counts, so you slide to seventy nine.', 'और अट्ठानवे पर साँप बैठा है! लौटकर आने पर भी वह डसता है, तो आप उन्यासी पर।'],
    ['From ninety seven, a three would have put you exactly on one hundred, and the game was yours!', 'सत्तानवे से अगर तीन आता, तो आप ठीक सौ पर पहुँचते और जीत आपकी होती!'],
  ],
  bite: [
    ['Now something fun. From twenty you roll four and reach twenty four, where Asha is resting.', 'अब एक मज़ेदार बात। बीस से चार आया और आप चौबीस पर पहुँचे, जहाँ आशा बैठी है।'],
    ['That is a bite! Asha is pushed five squares back, to nineteen.', 'इसे कहते हैं काटना! आशा पाँच घर पीछे धकेल दी गई, उन्नीस पर।'],
    ['But now Asha rolls five and comes onto your square. So she bites you, and you drop to nineteen.', 'पर अब आशा का पाँच आया और वह आपके घर पर आ गई। तो उसने आपको काटा, और आप उन्नीस पर।'],
  ],
  biteMore: [
    ['A ladder can lead to a bite too. You climb to forty two, where Asha is, and she falls back to thirty seven.', 'सीढ़ी के रास्ते भी काट सकते हैं। आप चढ़कर बयालीस पर पहुँचे, और वहाँ बैठी आशा सैंतीस पर गई।'],
    ['If two pieces are sitting there, you send both of them five squares back.', 'वहाँ दो गोटियाँ बैठी हों, तो दोनों को पाँच घर पीछे जाना पड़ता है।'],
    ['There is nothing behind square one. So from three, Asha only goes to one.', 'एक नंबर के पीछे कुछ नहीं है। तो तीन पर बैठी आशा बस एक तक जाती है।'],
    ['Asha lands back on seventeen, a snake’s mouth, yet nothing happens, because her own dice did not bring her.', 'आशा पीछे होकर सत्रह पर आई, जहाँ साँप का मुँह है, फिर भी कुछ नहीं, क्योंकि वह अपने पासे से नहीं आई।'],
  ],
  straight: [
    ['The host can change the rules of entry. With Go straight, you can start without waiting for a six.', 'शुरू करने का नियम होस्ट बदल सकता है। सीधे चलो चालू हो, तो छक्के का इंतज़ार नहीं करना पड़ता।'],
    ['So a five is enough, and your piece goes directly to square five.', 'तो पाँच आना भी काफ़ी है, और गोटी सीधे पाँच नंबर पर पहुँच जाती है।'],
  ],
  any: [
    ['There is also Any roll. You need not hit the exact number, three or anything bigger will finish.', 'एक सेटिंग है, कोई भी गिनती। ठीक गिनती ज़रूरी नहीं, तीन या उससे बड़ा कुछ भी काम कर देगा।'],
    ['You roll five, stop at one hundred, and you have won!', 'आपका पाँच आया, आप सौ पर रुक गए, और जीत आपकी!'],
  ],
  one: [
    ['With One roll, each player throws just once per turn. Even a six gets no bonus.', 'एक पासा वाली सेटिंग में हर कोई अपनी बारी में बस एक बार पासा फेंकता है। छक्के पर भी दोबारा नहीं।'],
    ['You get a six, move from fourteen to twenty, and you are done.', 'आपका छक्का आया, चौदह से बीस पर पहुँचे, और बस, हो गया।'],
    ['Now the dice goes to Asha.', 'अब पासा आशा के हाथ में।'],
  ],
  share: [
    ['If Bite is switched off, nobody gets pushed back. Look, Asha is on twenty four.', 'काट बंद हो, तो कोई पीछे नहीं धकेला जाता। देखिए, आशा चौबीस पर है।'],
    ['You roll four and arrive there as well. Both pieces simply share the square.', 'आपका चार आया और आप भी वहीं पहुँच गए। दोनों गोटियाँ आराम से एक ही घर में रहती हैं।'],
  ],
  end: [
    ['You reached one hundred first, so you win! The rest keep playing for second place and below.', 'आप सबसे पहले सौ पर पहुँचे, तो आप जीते! बाक़ी लोग अगली जगहों के लिए खेलते रहते हैं।'],
    ['Asha rolls three from ninety seven and also reaches the end. She takes second place.', 'आशा सत्तानवे से तीन लाकर वह भी मंज़िल पर पहुँची। दूसरा नंबर उसका।'],
    ['Ravi comes third. With only Meera still on the way, the game stops, and she is last.', 'रवि तीसरा आया। रास्ते में सिर्फ़ मीरा बची, तो गेम रुक गया, और वह आख़िरी रही।'],
    ['And with just two players, the game is over the moment one reaches one hundred.', 'और खिलाड़ी दो ही हों, तो किसी एक के सौ पर पहुँचते ही खेल पूरा।'],
  ],
  time: [
    ['A host may add a clock to every turn, say thirty seconds.', 'होस्ट चाहे तो हर बारी पर घड़ी लगा सकता है, जैसे तीस सेकंड।'],
    ['If you take too long, the game throws the dice on your behalf.', 'आप ज़्यादा देर लगाएँ, तो गेम आपकी जगह पासा फेंक देता है।'],
    ['Be late twice running, and your time becomes just eight seconds, till you throw on your own again.', 'लगातार दो बार चूके, तो समय बस आठ सेकंड रह जाता है, जब तक आप फिर ख़ुद न फेंकें।'],
  ],
  leave: [
    ['Suppose three are playing, and Ravi walks away from the game.', 'मान लीजिए तीन लोग खेल रहे हैं, और रवि गेम से चला जाता है।'],
    ['His game counts as lost and his piece is removed. The rest continue.', 'उसकी हार गिनी जाती है और गोटी हटा दी जाती है। बाक़ी खेल चलता रहता है।'],
    ['If everyone else goes and you alone remain, you are the winner right away.', 'अगर बाक़ी सब चले जाएँ और आप अकेले बचें, तो आप तुरंत विजेता।'],
    ['But when the host removes the only other player left, the game has no winner.', 'पर आख़िरी बचे दूसरे खिलाड़ी को होस्ट निकाले, तो गेम में कोई विजेता नहीं।'],
  ],
  players: [
    ['Two to eight friends can join. Each one gets a single piece of a different colour.', 'दो से आठ लोग साथ खेल सकते हैं। हर एक को अपने अलग रंग की एक गोटी।'],
    ['The game chooses who goes first, and then the dice moves from one to the next. Everyone plays alone.', 'पहले कौन, यह गेम तय करता है, फिर पासा बारी-बारी घूमता है। हर कोई अपने लिए खेलता है।'],
  ],
};
export default talk;
