// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Bomb Pass together. Everyone has three hearts. A lit bomb is going around, and right now Asha holds it.', 'नमस्ते! चलिए, बम पास खेलना सीखते हैं। सबके पास तीन दिल हैं। एक जलता बम घूम रहा है, और अभी वह आशा के पास है।'],
    ['Boom! It blew up while Asha had it, so she loses a heart and has two left.', 'धमाका! बम आशा के हाथ में फटा, तो उसका एक दिल गया और दो बचे।'],
    ['Lose all your hearts and you are out. Whoever survives to the end is the winner.', 'सारे दिल गए तो आप बाहर। जो आख़िर तक टिका रहे, वही जीतता है।'],
  ],
  turn: [
    ['When the bomb reaches you, the card shows a little task. Solve it.', 'बम आप तक पहुँचे तो कार्ड पर एक छोटा सवाल आता है। उसे हल कीजिए।'],
    ['Seven and eight make fifteen, and that is correct. So the bomb jumps straight to Asha.', 'सात और आठ पंद्रह, जवाब सही है। तो बम फ़ौरन आशा के पास पहुँच जाता है।'],
    ['Now Asha has a fresh task. All of you can read it, but only she can answer.', 'अब आशा के सामने नया सवाल है। पढ़ सब सकते हैं, पर जवाब वही दे सकती है।'],
    ['It always travels in the same order, you, Asha, Ravi, Meera, and then you again.', 'बम हमेशा एक ही क्रम में घूमता है, आप, आशा, रवि, मीरा, और फिर आप।'],
  ],
  round: [
    ['A round starts like this. Three, two, one, and luck hands the bomb to Ravi. A hidden timer begins.', 'राउंड ऐसे शुरू होता है। तीन, दो, एक, और क़िस्मत से बम रवि को मिलता है। छिपा हुआ टाइमर चालू।'],
    ['Ravi and Meera answer correctly, so now it is in your hands. Passing it never stops the timer.', 'रवि और मीरा के सही जवाब के बाद बम आपके पास है। आगे बढ़ाने से टाइमर रुकता नहीं।'],
    ['You send it to Asha, and boom! Time ran out on her, so she loses a heart.', 'आपने उसे आशा को भेजा, और धमाका! समय उसके पास ख़त्म हुआ, तो आशा का एक दिल गया।'],
    ['Three seconds later the next round begins. Ravi is next to start, with a new timer.', 'तीन सेकंड बाद नया राउंड। अब शुरू करने की बारी रवि की, और टाइमर भी नया।'],
  ],
  timer: [
    ['When will it burst? No one can tell. The timer lasts between twelve and thirty seconds, different each round.', 'बम फटेगा कब? कोई नहीं बता सकता। टाइमर बारह से तीस सेकंड का होता है, हर राउंड अलग।'],
    ['Watch the bomb for clues. While it is black and quiet, you still have time.', 'इशारे के लिए बम को देखिए। जब तक वह काला और शांत है, समय बाक़ी है।'],
    ['Once it glows and ticks faster, there are under ten seconds left.', 'वह चमकने लगे और टिक-टिक तेज़ हो, तो दस सेकंड से भी कम बचे हैं।'],
    ['Red with very fast ticking means just a second or two remain. Hurry!', 'लाल होकर बहुत तेज़ टिक-टिक करे, तो बस एक या दो सेकंड बचे हैं। जल्दी कीजिए!'],
  ],
  boom: [
    ['How do you lose a heart? You hold the bomb and take too long. The task waits, but the timer does not.', 'दिल कैसे जाता है? बम आपके पास है और आप देर कर रहे हैं। सवाल रुका रहता है, पर टाइमर नहीं।'],
    ['Boom! It was still with you, so one of your hearts is gone. Nobody else is hurt.', 'धमाका! बम आपके पास ही था, तो आपका एक दिल गया। बाक़ी किसी का कुछ नहीं बिगड़ा।'],
    ['Answering right earns no heart and no points. Its only job is to get the bomb away from you.', 'सही जवाब से न दिल मिलता है, न पॉइंट। उसका काम बस बम को आपसे दूर करना है।'],
  ],
  wrong: [
    ['What if you answer wrong? You have the bomb, and the card asks nine plus six.', 'ग़लत जवाब दें तो? बम आपके पास है, और सवाल है नौ और छह का जोड़।'],
    ['You tap fourteen, but it should be fifteen. The bomb shakes and does not leave you.', 'आपने चौदह दबाया, पर सही जवाब पंद्रह है। बम हिलता है और आपके पास ही टिका रहता है।'],
    ['A new task appears. Your hearts are safe, but precious time is lost, since the timer keeps running.', 'अब नया सवाल आता है। दिल तो बच गया, पर क़ीमती समय गया, क्योंकि टाइमर चल रहा है।'],
    ['It can even explode while it is shaking, and then you lose a heart.', 'बम हिलते-हिलते भी फट सकता है, और तब आपका एक दिल चला जाता है।'],
  ],
  win: [
    ['Now the winning part. Ravi is on his last heart, and the bomb is with him.', 'अब जीत की बात। रवि का आख़िरी दिल बचा है, और बम उसी के पास है।'],
    ['Boom! Ravi has no hearts and is out. The first one out finishes last, which here is fourth place.', 'धमाका! रवि के दिल ख़त्म, वह बाहर। सबसे पहले बाहर होने वाला सबसे पीछे रहता है, यहाँ चौथे नंबर पर।'],
    ['From now the bomb jumps over Ravi and goes from Asha directly to Meera.', 'अब बम रवि को छोड़कर आशा से सीधा मीरा के पास जाता है।'],
    ['Asha drops out third, then Meera second. You alone are left, so you win!', 'पहले आशा बाहर होकर तीसरी, फिर मीरा दूसरी। अकेले आप बचे, तो जीत आपकी!'],
    ['A draw can’t happen, because each blast takes a heart from one person only.', 'बराबरी हो ही नहीं सकती, क्योंकि हर धमाका सिर्फ़ एक खिलाड़ी का दिल लेता है।'],
  ],
  sum: [
    ['Now the six kinds of task. In Sum, add the numbers and tap the right answer.', 'अब छह तरह के सवाल। जोड़ वाले में हिसाब लगाइए और सही संख्या पर टैप कीजिए।'],
    ['Five and six make eleven. Correct, so the bomb moves along.', 'पाँच और छह ग्यारह। सही जवाब, तो बम आगे निकल गया।'],
    ['In Bigger number you get two numbers. Just tap the larger one.', 'बड़ी संख्या वाले में दो संख्याएँ मिलती हैं। बस बड़ी वाली पर टैप कीजिए।'],
    ['Forty one is more than twenty three, so forty one is the one to tap.', 'इकतालीस, तेईस से बड़ी है, तो इकतालीस ही दबानी है।'],
  ],
  colour: [
    ['Colour can trick you. The word reads red, yet it is painted blue. Tap the colour your eyes see.', 'रंग वाला सवाल धोखा दे सकता है। शब्द लाल है, पर लिखा नीले रंग में है। जो रंग दिखे, वही दबाइए।'],
    ['So blue is the correct one. The meaning of the word does not matter.', 'तो सही जवाब नीला है। शब्द क्या कहता है, इससे कोई मतलब नहीं।'],
    ['In Odd one out, three things go together and one does not. Spot that one.', 'अलग वाला सवाल में तीन चीज़ें एक जैसी होती हैं और एक अलग। उसे पकड़िए।'],
    ['Three of these are fruits and one is a dog. The dog is not a fruit, so tap the dog.', 'इनमें तीन फल हैं और एक कुत्ता। कुत्ता फल नहीं है, तो कुत्ते पर टैप कीजिए।'],
  ],
  dots: [
    ['With Dots, you count them and tap that number.', 'बिंदु वाले सवाल में बिंदु गिनिए और वही संख्या दबाइए।'],
    ['Here are five dots, so tap five.', 'यहाँ पाँच बिंदु हैं, तो पाँच पर टैप कीजिए।'],
    ['With Arrow, see where it points. This one points left, so swipe left or tap the same arrow.', 'तीर वाले में देखिए वह किधर है। यह बाईं तरफ़ है, तो बाईं ओर स्वाइप करें या वैसा ही तीर दबाएँ।'],
    ['You picked the matching arrow, so the bomb is on its way.', 'आपने मिलता हुआ तीर चुना, तो बम आगे बढ़ गया।'],
  ],
  harder: [
    ['The tasks grow tougher. In rounds one and two they are easy, like four plus seven.', 'सवाल धीरे-धीरे मुश्किल होते हैं। राउंड एक और दो आसान हैं, जैसे चार और सात का जोड़।'],
    ['From round three you get larger numbers, and taking away as well.', 'राउंड तीन से संख्याएँ बड़ी हो जाती हैं, और घटाने के सवाल भी आते हैं।'],
    ['They step up again at rounds five and seven, and then stay at that level.', 'राउंड पाँच और सात में फिर कठिन होते हैं, उसके बाद उतने ही रहते हैं।'],
  ],
  players: [
    ['With just two players the bomb goes to Asha and comes right back to you.', 'सिर्फ़ दो खिलाड़ी हों तो बम आशा के पास जाकर सीधा आपके पास लौट आता है।'],
    ['As many as eight can join. Your turn comes later, but the timer is the same one for all.', 'आठ लोग तक खेल सकते हैं। आपकी बारी देर से आती है, पर टाइमर सबका एक ही है।'],
    ['There are no teams here. Each person plays for themselves.', 'यहाँ टीम नहीं होती। हर खिलाड़ी अपने लिए खेलता है।'],
  ],
  leave: [
    ['Asha walks out while holding the bomb. That is a loss for her, even with all three hearts.', 'आशा बम पकड़े-पकड़े गेम छोड़ देती है। तीनों दिल बचे हों, फिर भी वह हार गई।'],
    ['Ravi, who is next, receives the bomb with a new task, and the old timer keeps going.', 'अगले खिलाड़ी रवि को बम मिलता है, नए सवाल के साथ, और वही टाइमर चलता रहता है।'],
    ['If Ravi and Meera leave too, you are alone and you win. But had the host removed them, no one would win.', 'रवि और मीरा भी निकल जाएँ, तो अकेले आप जीतते हैं। पर अगर होस्ट ने उन्हें हटाया हो, तो कोई नहीं जीतता।'],
    ['Already out? You may stay and watch or go. Your finishing place does not change.', 'आप बाहर हो चुके हैं? रुककर देखिए या चले जाइए, आपका नंबर वही रहेगा।'],
    ['Losing internet does not protect you. The bomb keeps coming, and after ninety seconds you are out, sixty with coins.', 'इंटरनेट जाने से बचाव नहीं होता। बम आता रहता है, और नब्बे सेकंड बाद आप बाहर, सिक्कों वाले गेम में साठ।'],
  ],
  settings: [
    ['The room can set hearts. Start with three, or with two if you want a short game.', 'रूम में दिल तय होते हैं। तीन से शुरू कीजिए, या छोटा गेम चाहिए तो दो से।'],
    ['On the Normal fuse, the bomb explodes somewhere between twelve and thirty seconds.', 'सामान्य फ़्यूज़ पर बम बारह से तीस सेकंड के बीच फटता है।'],
    ['On Fast it goes off sooner, between eight and twenty seconds.', 'तेज़ फ़्यूज़ पर वह जल्दी फटता है, आठ से बीस सेकंड के बीच।'],
  ],
  back: [
    ['Knocked out? Coins can bring you back, and you have five seconds to make up your mind.', 'बाहर हो गए? सिक्के देकर लौट सकते हैं, और फ़ैसले के लिए पाँच सेकंड मिलते हैं।'],
    ['You pay, and you return with a single heart.', 'आपने सिक्के दिए, और एक दिल के साथ वापस आ गए।'],
    ['If that heart goes too, you are out for real. Coming back works only once in a game.', 'वह दिल भी चला गया, तो अब पूरी तरह बाहर। वापसी एक गेम में एक ही बार होती है।'],
    ['There is no coming back in cups, in coin games, or when only one other player remains.', 'कप में, सिक्कों के दांव वाले गेम में, या जब सामने एक ही खिलाड़ी बचा हो, वापसी नहीं होती।'],
  ],
  trick: [
    ['Here is a handy trick. Meera has the bomb, so you are next. Be ready, your own task will appear at once.', 'एक काम की तरकीब। बम मीरा के पास है, तो अगला नंबर आपका। तैयार रहिए, आपका सवाल तुरंत आएगा।'],
    ['Don’t guess. A wrong tap wastes time and leaves you with a new task to solve.', 'तुक्का मत लगाइए। ग़लत जवाब से समय बर्बाद होता है और नया सवाल हल करना पड़ता है।'],
    ['If the bomb is red, answer right away, so that it bursts with the next player.', 'बम लाल हो तो झट से जवाब दीजिए, ताकि वह अगले खिलाड़ी के पास फटे।'],
  ],
};
export default talk;
