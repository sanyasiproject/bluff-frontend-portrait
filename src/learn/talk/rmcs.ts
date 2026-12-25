// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Raja Mantri Chor Sipahi together. Four secret slips are shuffled, one for each player, each with a role.', 'नमस्ते! चलिए, राजा मंत्री चोर सिपाही खेलना सीखते हैं। चार पर्चियाँ मिलाई जाती हैं, हर एक को एक, और उस पर रोल लिखा है।'],
    ['The king, called Raja, earns a thousand points, and the minister, called Mantri, earns eight hundred.', 'राजा को एक हज़ार पॉइंट मिलते हैं, और मंत्री को आठ सौ।'],
    ['The policeman, Sipahi, earns five hundred, while the thief, Chor, earns zero.', 'सिपाही को पाँच सौ मिलते हैं, और चोर को कुछ नहीं।'],
    ['But the Mantri must catch the Chor. If he picks the wrong person, the Chor takes those eight hundred.', 'पर मंत्री को चोर पकड़ना होता है। ग़लत आदमी चुना, तो उसके आठ सौ चोर को चले जाते हैं।'],
    ['Then fresh slips come for the next round. After five rounds, the highest score wins.', 'फिर नई पर्चियों से अगला राउंड। पाँच राउंड के बाद सबसे ज़्यादा पॉइंट वाला जीतता है।'],
  ],
  open: [
    ['Now everyone holds one slip. Tap your own slip to open it.', 'अब सबके पास एक-एक पर्ची है। अपनी पर्ची खोलने के लिए उस पर टैप कीजिए।'],
    ['You got Sipahi, and only you can see that.', 'आपको सिपाही मिला है, और यह सिर्फ़ आपको दिखता है।'],
    ['Ravi opens his slip too. You just see a tick, not what he got.', 'रवि भी अपनी पर्ची खोलता है। आपको बस सही का निशान दिखता है, उसका रोल नहीं।'],
    ['Only the Raja is not secret. Asha opens hers, and everyone learns she is the Raja.', 'बस राजा छिपा नहीं रहता। आशा पर्ची खोलती है और सबको पता चल जाता है कि वह राजा है।'],
    ['Once all four are open, everyone also sees who the Mantri is. Here it is Ravi.', 'चारों पर्चियाँ खुलते ही सबको मंत्री भी दिख जाता है। यहाँ रवि मंत्री है।'],
  ],
  find: [
    ['Now imagine you are the Mantri. Asha is Raja, so the thief is either Ravi or Meera.', 'अब सोचिए आप मंत्री हैं। आशा राजा है, तो चोर रवि है या मीरा।'],
    ['You cannot know which one. You get twenty seconds and just one tap.', 'कौन है, आप नहीं जानते। आपके पास बीस सेकंड हैं और सिर्फ़ एक टैप।'],
    ['You tap Ravi, and he really is the Chor! So you keep your eight hundred points.', 'आपने रवि पर टैप किया, और वही चोर निकला! तो आपके आठ सौ पॉइंट आपके पास रहे।'],
  ],
  next: [
    ['When a round ends, every slip is shown, and the next round begins on its own.', 'राउंड ख़त्म होने पर सारी पर्चियाँ खुल जाती हैं, और अगला राउंड अपने आप शुरू होता है।'],
    ['The slips get shuffled again, so everyone receives a new one.', 'पर्चियाँ दोबारा मिलाई जाती हैं और हर किसी को नई पर्ची मिलती है।'],
    ['This time you are the Raja! Who was the thief earlier no longer matters.', 'इस बार आप राजा हैं! पहले कौन चोर था, उससे अब कोई मतलब नहीं।'],
  ],
  right: [
    ['Let us count points. You were the Mantri and caught the thief, so everyone gets what their slip says.', 'अब पॉइंट गिनते हैं। आप मंत्री थे और चोर पकड़ा गया, तो सबको अपनी पर्ची के पॉइंट मिलेंगे।'],
    ['Asha is the Raja, so she gets a thousand. You, the Mantri, get eight hundred.', 'आशा राजा है, तो उसे एक हज़ार। आप मंत्री हैं, आपको आठ सौ।'],
    ['Meera the Sipahi gets five hundred, and Ravi the thief gets nothing.', 'सिपाही मीरा को पाँच सौ मिलते हैं, और चोर रवि को कुछ नहीं।'],
  ],
  wrong: [
    ['Now you are the Mantri again, and this time you suspect Meera.', 'अब आप फिर मंत्री हैं, और इस बार आपको मीरा पर शक है।'],
    ['But Meera is the Sipahi! The real thief is Ravi, and he escaped.', 'पर मीरा तो सिपाही निकली! असली चोर रवि है, और वह बच निकला।'],
    ['So your points swap. Ravi takes your eight hundred, and you get zero.', 'तो पॉइंट बदल जाते हैं। आपके आठ सौ रवि को, और आपको शून्य।'],
    ['The Raja still gets a thousand, and the Sipahi still gets five hundred.', 'राजा को फिर भी एक हज़ार मिलते हैं, और सिपाही को पाँच सौ।'],
  ],
  add: [
    ['Points keep adding up. In round one you were the Mantri, caught the thief, and earned eight hundred.', 'पॉइंट जुड़ते जाते हैं। पहले राउंड में आप मंत्री थे, चोर पकड़ा और आठ सौ कमाए।'],
    ['Round two, you are the Sipahi and get five hundred more. Eight hundred and five hundred make thirteen hundred.', 'दूसरे राउंड में आप सिपाही हैं, पाँच सौ और। आठ सौ और पाँच सौ, तेरह सौ।'],
    ['Round three, you are the thief and get caught. You get zero but lose nothing, so it stays thirteen hundred.', 'तीसरे राउंड में आप चोर थे और पकड़े गए। कुछ मिला नहीं, घटा भी नहीं, तेरह सौ ही रहे।'],
    ['In rounds four and five you are Raja twice. Now you have thirty three hundred, the most, so you win!', 'चौथे और पाँचवें में आप दो बार राजा बने। अब तैंतीस सौ हो गए, सबसे ज़्यादा, तो आप जीते!'],
  ],
  quiet: [
    ['When you draw the Raja, the best slip, everyone sees it, and a thousand points are surely yours.', 'जब आपको सबसे अच्छी पर्ची राजा की मिले, तो वह सबको दिखती है, और एक हज़ार पॉइंट पक्के हैं।'],
    ['Say you are the Sipahi, Asha the Raja and Ravi the Mantri. Then you know Meera is the thief!', 'मान लीजिए आप सिपाही, आशा राजा और रवि मंत्री है। तो आप जान जाते हैं कि चोर मीरा है!'],
    ['But only the Mantri can tap. Ravi picks you, which is wrong, yet you still get your five hundred.', 'पर टैप सिर्फ़ मंत्री कर सकता है। रवि आपको चुनता है, जो ग़लत है, फिर भी आपको पाँच सौ मिलते हैं।'],
  ],
  chor: [
    ['Now you are the thief, and nobody else knows. Asha is the Mantri. Will she pick you or Ravi?', 'अब आप चोर हैं, और किसी को पता नहीं। आशा मंत्री है। वह आपको चुनेगी या रवि को?'],
    ['Asha picks Ravi. Wrong guess, so you escape and grab her eight hundred points!', 'आशा ने रवि को चुना। अंदाज़ा ग़लत, आप बच गए और उसके आठ सौ पॉइंट आपके!'],
    ['But if she taps you, you are caught. You get zero, and she keeps her eight hundred.', 'पर अगर वह आप पर टैप करे, तो आप पकड़े गए। आपको शून्य, और उसके आठ सौ उसी के पास।'],
  ],
  late: [
    ['There is a timer. You get eight seconds to open your slip, and here just one is left.', 'घड़ी भी चलती है। पर्ची खोलने को आठ सेकंड हैं, और यहाँ बस एक बचा है।'],
    ['If you do not tap, the slip opens by itself, and it costs you nothing.', 'आप टैप न करें, तो पर्ची अपने आप खुल जाती है, और आपका कुछ नहीं जाता।'],
    ['The Mantri, though, must tap before time ends. Out of twenty seconds, only one remains here.', 'पर मंत्री को समय रहते टैप करना ही पड़ता है। बीस सेकंड में से यहाँ सिर्फ़ एक बचा है।'],
    ['Time is up! It counts as a wrong guess, so thief Asha gets eight hundred and you get zero.', 'समय ख़त्म! इसे ग़लत अंदाज़ा माना जाता है, तो चोर आशा को आठ सौ और आपको शून्य।'],
  ],
  leave: [
    ['Suppose Meera leaves in round three. Her slip stays on the table and opens on its own.', 'मान लीजिए मीरा तीसरे राउंड में चली जाए। उसकी पर्ची टेबल पर रहती है और अपने आप खुल जाती है।'],
    ['Here she was the Mantri, so the game guesses for her. Right or wrong is pure luck.', 'यहाँ वह मंत्री थी, तो उसकी जगह गेम अंदाज़ा लगाता है। सही होगा या ग़लत, यह किस्मत है।'],
    ['Even with the top score, Meera cannot win after leaving. So here you win.', 'सबसे ज़्यादा पॉइंट हों, तब भी छोड़ने के बाद मीरा नहीं जीत सकती। तो यहाँ आप जीते।'],
    ['And if all the others leave, the game ends right away and you are the winner.', 'और अगर बाक़ी सब चले जाएँ, तो गेम तुरंत ख़त्म और जीत आपकी।'],
    ['But if the host removes the last other player, the game halts and no one wins.', 'पर अगर होस्ट आख़िरी दूसरे खिलाड़ी को निकाल दे, तो गेम रुक जाता है और कोई नहीं जीतता।'],
  ],
  tie: [
    ['What if scores match? You and Asha both have thirty three hundred, so you both win.', 'पॉइंट बराबर हों तो? आप और आशा, दोनों के तैंतीस सौ हैं, तो दोनों जीतते हैं।'],
    ['Two people share first place, so there is no second. Meera is third and Ravi fourth.', 'दो लोग पहले नंबर पर हैं, तो दूसरा कोई नहीं। मीरा तीसरी और रवि चौथा।'],
  ],
  players: [
    ['This game needs exactly four players, one per slip. Everyone plays for themselves, no teams.', 'इस गेम में ठीक चार खिलाड़ी चाहिए, हर पर्ची के लिए एक। सब अपने लिए खेलते हैं, टीम नहीं।'],
    ['Short of people? The host can add bots, and they get slips like anyone else.', 'लोग कम पड़ें? होस्ट बॉट जोड़ सकता है, और उन्हें भी सबकी तरह पर्ची मिलती है।'],
    ['A bot knows no secrets. When it is the Mantri, it just picks one of the two by luck.', 'बॉट कोई राज़ नहीं जानता। मंत्री बने तो दो में से एक को बस किस्मत से चुनता है।'],
  ],
  settings: [
    ['The host decides how many rounds, five or ten. Usually it is five.', 'राउंड कितने होंगे, पाँच या दस, यह होस्ट चुनता है। आम तौर पर पाँच होते हैं।'],
    ['Ten rounds make a longer game, so everyone has more chances to be the Raja.', 'दस राउंड में गेम लंबा चलता है, तो सबको राजा बनने के ज़्यादा मौक़े मिलते हैं।'],
  ],
  trick: [
    ['Here is a tip. As the Mantri, ask in the chat who the thief is before you tap.', 'अब एक तरकीब। आप मंत्री हों, तो टैप करने से पहले चैट में पूछिए कि चोर कौन है।'],
    ['Ravi and Meera both say it is not them. That means one of them is lying.', 'रवि और मीरा दोनों कहते हैं कि मैं नहीं। यानी दोनों में से एक झूठ बोल रहा है।'],
    ['Watch how they answer, then tap. And when you are the thief, stay calm and look innocent!', 'उनके जवाब का तरीक़ा देखिए, फिर टैप कीजिए। और जब आप चोर हों, तो शांत और भोले बने रहिए!'],
  ],
};
export default talk;
