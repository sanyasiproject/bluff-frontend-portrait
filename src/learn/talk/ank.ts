// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Ank Nishana together. Everyone gets the same six numbers and one target. Here it is three hundred twelve.', 'नमस्ते! चलिए, अंक निशाना खेलना सीखते हैं। सबको वही छह नंबर और एक टारगेट मिलता है। यहाँ तीन सौ बारह है।'],
    ['You add, subtract, multiply or divide to make new numbers, and try to get close to the target.', 'आप जोड़, घटा, गुणा या भाग करके नए नंबर बनाते हैं, और टारगेट के जितना पास हो सके पहुँचते हैं।'],
    ['You made three hundred eight. That is just four short of the target.', 'आपने तीन सौ आठ बनाया। यह टारगेट से बस चार कम है।'],
    ['The closer you get, the more points you earn. Hitting it exactly gives the most.', 'आप जितना पास पहुँचेंगे, उतने ज़्यादा पॉइंट। बिल्कुल सही बनाने पर सबसे ज़्यादा।'],
  ],
  build: [
    ['How do you make a number? Tap one number, then a sign, then another number.', 'नंबर बनाते कैसे हैं? पहले एक नंबर टैप कीजिए, फिर चिह्न, फिर दूसरा नंबर।'],
    ['Start by tapping the hundred.', 'शुरू में सौ पर टैप कीजिए।'],
    ['Now tap the multiply sign.', 'अब गुणा वाले चिह्न पर टैप कीजिए।'],
    ['Then tap the three. A hundred times three gives a new number, three hundred.', 'फिर तीन पर टैप कीजिए। सौ गुणा तीन से नया नंबर बना, तीन सौ।'],
    ['Use that three hundred in your next step. The hundred and the three are now used up.', 'अब तीन सौ को अगले हिसाब में लगाइए। सौ और तीन इस्तेमाल हो चुके।'],
  ],
  round: [
    ['A round begins with a count, three, two, one. Numbers stay hidden so nobody gets a head start.', 'राउंड तीन, दो, एक की गिनती से शुरू होता है। तब तक नंबर छिपे रहते हैं ताकि कोई पहले शुरू न करे।'],
    ['Then everyone plays at once. You have sixty seconds, and here thirty two are left.', 'फिर सब एक साथ खेलते हैं। साठ सेकंड मिलते हैं, और यहाँ बत्तीस बचे हैं।'],
    ['Happy with three hundred eight? Press Lock answer. After that you cannot change it.', 'तीन सौ आठ ठीक लगा? जवाब लॉक करो दबाइए। उसके बाद बदल नहीं सकते।'],
    ['Once everyone has locked, all answers are shown and points are given.', 'सब लॉक कर लें, तो सबके जवाब दिखते हैं और पॉइंट बँट जाते हैं।'],
    ['Then fresh numbers arrive. There are five rounds altogether.', 'फिर नए नंबर आते हैं। कुल पाँच राउंड होते हैं।'],
  ],
  not: [
    ['Some things are not allowed. A new number cannot go below zero, like two minus three.', 'कुछ चीज़ें नहीं चलतीं। नया नंबर शून्य से नीचे नहीं जा सकता, जैसे दो में से तीन घटाना।'],
    ['That will not work. But three minus two is fine, it gives one.', 'वह नहीं चलेगा। पर तीन में से दो घटाना ठीक है, बचता है एक।'],
    ['Dividing must come out whole. Eight by three fails, but eight by four gives two.', 'भाग पूरा-पूरा होना चाहिए। आठ को तीन से भाग नहीं चलेगा, पर चार से भाग दो देता है।'],
    ['Each number can be used only once. The used ones get crossed out.', 'हर नंबर एक ही बार लगता है। जो लग गया, वह कट जाता है।'],
    ['And you do not need to use all six numbers.', 'और सारे छह नंबर लगाना ज़रूरी भी नहीं।'],
  ],
  exact: [
    ['Now points. You and Asha both made exactly three hundred twelve, but you locked first.', 'अब पॉइंट की बात। आपने और आशा, दोनों ने ठीक तीन सौ बारह बनाया, पर पहले आपने लॉक किया।'],
    ['An exact answer earns ten points, so both of you get ten.', 'बिल्कुल सही जवाब के दस पॉइंट हैं, तो आप दोनों को दस-दस।'],
    ['The first exact answer gets one extra, so you have eleven. Being quick helps!', 'सबसे पहले सही जवाब को एक पॉइंट और, तो आपके ग्यारह। जल्दी करना फ़ायदेमंद है!'],
  ],
  near: [
    ['Missed it? Within one to five you get seven points. Six to ten away gets five.', 'बिल्कुल सही नहीं बना? एक से पाँच दूर हो तो सात पॉइंट। छह से दस दूर हो तो पाँच।'],
    ['You made three hundred seven. That is only five short, so you still get seven points.', 'आपका तीन सौ सात है। बस पाँच कम, तो फिर भी सात पॉइंट मिले।'],
    ['Asha made three hundred two. She is ten short, so she still gets five points.', 'आशा का तीन सौ दो है। वह दस कम है, तो उसे भी पाँच पॉइंट मिले।'],
    ['Ravi made three hundred twenty three. That is eleven over, too far, so no points.', 'रवि का तीन सौ तेईस है। यह ग्यारह ज़्यादा है, बहुत दूर, तो उसे कुछ नहीं।'],
  ],
  alike: [
    ['You made three hundred eight and Asha three hundred sixteen. One is under, the other over.', 'आपका तीन सौ आठ है और आशा का तीन सौ सोलह। एक कम है, एक ज़्यादा।'],
    ['Both are four away, so both get seven. Over or under does not matter, only the distance.', 'दोनों चार दूर हैं, तो दोनों को सात। कम हो या ज़्यादा, बस दूरी मायने रखती है।'],
    ['Ravi made three hundred eight too. Same number is fine, everyone still gets the full seven.', 'रवि ने भी तीन सौ आठ बनाया। एक जैसा नंबर हो, तब भी सबको पूरे सात।'],
  ],
  add: [
    ['Points add up over rounds. In round one you were exact and first, Asha was three away.', 'पॉइंट हर राउंड में जुड़ते हैं। पहले राउंड में आप बिल्कुल सही और सबसे पहले थे, आशा तीन दूर।'],
    ['In round two you get seven more. Eleven and seven make eighteen.', 'दूसरे राउंड में सात और मिले। ग्यारह और सात हुए अठारह।'],
    ['Round three you were too far, so nothing added. But points are never taken away.', 'तीसरे राउंड में आप बहुत दूर रहे, तो कुछ नहीं जुड़ा। पर पॉइंट कभी घटते नहीं।'],
    ['After round five the game ends. You have thirty four, more than Asha, so you win.', 'पाँच राउंड के बाद खेल ख़त्म। आपके चौंतीस हैं, आशा से ज़्यादा, तो आप जीते।'],
  ],
  nobody: [
    ['What if nobody hits it exactly? Then nobody gets the one extra point.', 'अगर कोई भी ठीक तीन सौ बारह न बनाए तो? तब वह एक पॉइंट किसी को नहीं मिलता।'],
    ['Being close still counts. You get seven and Asha gets five.', 'पास होने का फ़ायदा फिर भी है। आपको सात और आशा को पाँच।'],
    ['The game then shows how it could be made. Every target can be reached exactly.', 'फिर खेल दिखाता है कि वह कैसे बन सकता था। हर टारगेट बिल्कुल सही बन सकता है।'],
  ],
  give: [
    ['Careful here. Lock sends your last number. Right now that is three, not three hundred eight!', 'यहाँ सावधान रहिए। लॉक आख़िरी बनाया नंबर भेजता है। अभी वह तीन है, तीन सौ आठ नहीं!'],
    ['Press and hold three hundred eight until a gold ring appears. Now Lock will send that one.', 'तीन सौ आठ को दबाकर रखिए, जब तक सुनहरा घेरा न आए। अब लॉक वही भेजेगा।'],
    ['You can also send one of the six numbers as it is. Here a hundred is just eight away.', 'छह में से कोई नंबर सीधे भी दे सकते हैं। यहाँ सौ बस आठ ही दूर है।'],
  ],
  undo: [
    ['Made a mistake? You wanted to add eight, but you multiplied by eight instead.', 'ग़लती हो गई? आप आठ जोड़ना चाहते थे, पर आठ से गुणा हो गया।'],
    ['The undo arrow takes back your last step. Then both numbers are free again.', 'वापस वाले तीर का बटन आख़िरी हिसाब हटा देता है। फिर दोनों नंबर दोबारा लगा सकते हैं।'],
    ['Clear removes everything, and you begin again with your six numbers.', 'हटाओ दबाने पर सब कुछ हट जाता है, और आप छह नंबरों से फिर शुरू करते हैं।'],
  ],
  time: [
    ['About time. You made three hundred twelve but did not lock it, and two seconds are left.', 'अब समय की बात। आपने तीन सौ बारह बना लिया पर लॉक नहीं किया, और बस दो सेकंड बचे हैं।'],
    ['Time runs out. An answer that is not locked does not count, so you get nothing.', 'समय ख़त्म। जो जवाब लॉक नहीं हुआ, वह नहीं गिना जाता, तो आपको कुछ नहीं।'],
    ['So lock in time. Even a close number is better than sending nothing.', 'इसलिए समय रहते लॉक कीजिए। कुछ न देने से पास वाला नंबर भी अच्छा है।'],
  ],
  leave: [
    ['Now if someone leaves. Ravi has the most points, but then he leaves the game.', 'कोई चला जाए तो? रवि के सबसे ज़्यादा पॉइंट थे, पर फिर वह खेल छोड़ देता है।'],
    ['You and Asha carry on. At the end Ravi is placed below you both, even with thirty two points.', 'आप और आशा खेलते रहते हैं। आख़िर में बत्तीस पॉइंट के बाद भी रवि आप दोनों से नीचे रहता है।'],
    ['If Asha also leaves, the game ends right away, and whoever stayed wins.', 'आशा भी चली जाए तो खेल तुरंत ख़त्म, और जो रुका रहा वही जीतता है।'],
  ],
  tie: [
    ['What if points are equal, thirty four each? More exact answers wins. You have two, Asha one.', 'दोनों के चौंतीस पॉइंट हों तो? ज़्यादा बिल्कुल सही जवाब वाला जीतता है। आपके दो हैं, आशा का एक।'],
    ['Here even exact answers are equal. Then the one who used less time wins, and that is Asha.', 'यहाँ सही जवाब भी बराबर हैं। तब कम समय लेने वाला जीतता है, यानी आशा।'],
    ['So lock as soon as you are happy. A round with no answer counts as the full time.', 'इसलिए नंबर पसंद आते ही लॉक कीजिए। बिना जवाब वाले राउंड में पूरा समय गिना जाता है।'],
  ],
  players: [
    ['Two to eight people can play. There are no turns, everyone plays together.', 'दो से आठ लोग खेल सकते हैं। बारी नहीं होती, सब साथ में खेलते हैं।'],
    ['As soon as everyone locks, the round ends. No need to wait for the clock.', 'सबके लॉक करते ही राउंड ख़त्म हो जाता है। घड़ी का इंतज़ार नहीं करना पड़ता।'],
  ],
  settings: [
    ['The host chooses how long a round lasts, forty five, sixty or ninety seconds.', 'राउंड कितना लंबा हो, यह होस्ट चुनता है, पैंतालीस, साठ या नब्बे सेकंड।'],
    ['The big numbers are twenty five, fifty, seventy five and hundred. The host picks one, two or a mix.', 'बड़े नंबर पच्चीस, पचास, पचहत्तर और सौ हैं। होस्ट चुनता है, एक आए, दो आएँ या मिला-जुला।'],
    ['The rest are from one to ten, and the same number may appear twice.', 'बाक़ी नंबर एक से दस तक होते हैं, और कोई नंबर दो बार भी आ सकता है।'],
  ],
  trick: [
    ['A handy trick. Start with a big number. What can you multiply it by to get near four hundred fifty six?', 'एक काम की तरकीब। बड़े नंबर से शुरू कीजिए। किससे गुणा करें कि चार सौ छप्पन के पास पहुँचें?'],
    ['Seventy five times six is four hundred fifty. Now you are only six short.', 'पचहत्तर गुणा छह हुए चार सौ पचास। अब बस छह की कमी है।'],
    ['Use small numbers for the rest, add four and then two. That hits it exactly!', 'बाक़ी के लिए छोटे नंबर, पहले चार जोड़िए, फिर दो। बिल्कुल सही!'],
    ['Lock it right away. If you are the first exact one, you get eleven points.', 'तुरंत लॉक कीजिए। सबसे पहले सही जवाब आपका हुआ, तो ग्यारह पॉइंट।'],
  ],
};
export default talk;
