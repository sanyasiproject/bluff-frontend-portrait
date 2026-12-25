// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  words: [
    ['Hi! Let’s learn Word Grid Hunt together. Every player sees the same letters, and you hunt for English words inside them.', 'नमस्ते! चलिए, शब्द ढूँढने वाला खेल सीखते हैं। सब खिलाड़ियों को एक जैसे अक्षर दिखते हैं, और उनमें अंग्रेज़ी शब्द ढूँढने होते हैं।'],
    ['Let’s make the word cat. Touch the letter C, slide to A, and then on to T.', 'चलिए, कैट शब्द बनाते हैं। सी पर उँगली रखिए, ए पर सरकाइए, और फिर टी पर।'],
    ['Now lift your finger. Cat is a real word of three letters, so you earn one point.', 'अब उँगली उठा लीजिए। कैट तीन अक्षर का सही शब्द है, इसलिए आपको एक पॉइंट मिला।'],
    ['Bigger words earn more. Chair has five letters, so it gives two points, and you now have three.', 'लंबे शब्द पर ज़्यादा मिलता है। चेयर में पाँच अक्षर हैं, तो दो पॉइंट। अब आपके तीन हो गए।'],
  ],
  join: [
    ['Which letters can be joined? From A you can move to any letter touching it, sideways or at a corner.', 'कौन से अक्षर जुड़ते हैं? ए से आप हर सटे हुए अक्षर पर जा सकते हैं, बगल वाले पर भी और कोने वाले पर भी।'],
    ['That is why the word race works, since each letter touches the one before it.', 'इसीलिए रेस शब्द बन जाता है, क्योंकि हर अक्षर अपने पिछले अक्षर से सटा है।'],
    ['But no jumping. S and U don’t touch each other, so the word sun can’t be made here.', 'पर कूदना मना है। एस और यू आपस में सटे नहीं हैं, इसलिए यहाँ सन नहीं बन सकता।'],
    ['Use each tile only once in a word. Nine needs two letter Ns, and there is only one here.', 'एक शब्द में हर टाइल एक ही बार। नाइन में दो एन चाहिए, पर यहाँ एन एक ही है।'],
    ['Wanted cat, but slipped onto R? Just slide back to A, and the R drops off.', 'कैट बनाना था पर उँगली आर पर चली गई? वापस ए पर सरका लीजिए, आर अपने आप हट जाएगा।'],
  ],
  round: [
    ['Now a round. After three, two, one, the letters open up, and everyone starts at the same moment.', 'अब राउंड देखिए। तीन, दो, एक, तब तक अक्षर ढके रहते हैं। फिर सब एक साथ शुरू करते हैं।'],
    ['Each round lasts two minutes. Nobody waits for a turn, all of you search at once.', 'हर राउंड दो मिनट का है। यहाँ बारी का इंतज़ार नहीं, सब एक साथ शब्द ढूँढते हैं।'],
    ['You can see how many words others have found, but not what those words are.', 'दूसरों ने कितने शब्द पाए, यह दिखता है। पर कौन से शब्द पाए, यह नहीं दिखता।'],
    ['When time is up, everyone’s words are shown and the points are added.', 'समय ख़त्म होते ही सबके शब्द सामने आ जाते हैं और पॉइंट गिने जाते हैं।'],
    ['Then fresh letters appear. After three rounds, the player with the most points wins.', 'फिर नए अक्षर आते हैं। तीन राउंड के बाद सबसे ज़्यादा पॉइंट वाला जीतता है।'],
  ],
  length: [
    ['Longer means more. Rain has four letters. Words of three or four letters give just one point.', 'जितना लंबा शब्द, उतने ज़्यादा पॉइंट। रेन में चार अक्षर हैं। तीन या चार अक्षर वाले शब्द का एक पॉइंट।'],
    ['Add a T in front and you get train. It has five letters, so it gives two points.', 'आगे टी जोड़िए तो ट्रेन बन गया। पाँच अक्षर, इसलिए दो पॉइंट।'],
    ['Put an S at the end, trains. Six letters give three points.', 'आख़िर में एस लगाइए, ट्रेन्स। छह अक्षर के तीन पॉइंट।'],
    ['Add E and R instead, and you have trainer. Seven letters give five points.', 'आख़िर में ई और आर लगाइए, तो ट्रेनर। सात अक्षर के पाँच पॉइंट।'],
    ['Trainers has eight letters and gives eleven points! Words even longer also give eleven.', 'ट्रेनर्स में आठ अक्षर हैं, ग्यारह पॉइंट! इससे लंबे शब्दों के भी ग्यारह ही मिलते हैं।'],
  ],
  only: [
    ['The round has ended. Here are your words, side by side with Asha’s words.', 'राउंड ख़त्म हुआ। एक तरफ़ आपके शब्द हैं और एक तरफ़ आशा के।'],
    ['Cat and train are in both lists. So each of you gets the normal points, one and two.', 'कैट और ट्रेन दोनों के पास हैं। इसलिए दोनों को सामान्य पॉइंट, एक और दो।'],
    ['Chair is only yours, so it counts double. Hat is only Asha’s, so hers is doubled too.', 'चेयर सिर्फ़ आपने पाया, तो पॉइंट दोगुने। हैट सिर्फ़ आशा ने, तो उसके भी दोगुने।'],
    ['So this round you get one for cat, two for train and four for chair. That is seven.', 'तो इस राउंड में कैट का एक, ट्रेन के दो और चेयर के चार। कुल सात।'],
  ],
  none: [
    ['Some words earn nothing. Rita is a person’s name, and names are not in the game’s list.', 'कुछ शब्दों पर कुछ नहीं मिलता। रीटा एक नाम है, और नाम गेम की सूची में नहीं होते।'],
    ['At is too short. Here a word must have three letters or more.', 'ऐट बहुत छोटा है। यहाँ शब्द में कम से कम तीन अक्षर होने चाहिए।'],
    ['You already found cat. Finding the same word again adds nothing.', 'कैट आप पहले ही बना चुके हैं। वही शब्द दोबारा नहीं गिना जाता।'],
    ['A wrong word takes nothing away, so keep trying. Nitrate turned out right, worth five points!', 'ग़लत शब्द से कुछ नहीं कटता, तो आज़माते रहिए। नाइट्रेट सही निकला, पूरे पाँच पॉइंट!'],
  ],
  total: [
    ['Points keep adding up. After the first round you have seven, and Asha has five.', 'पॉइंट हर राउंड में जुड़ते जाते हैं। पहले राउंड के बाद आपके सात और आशा के पाँच।'],
    ['In round two Asha does better and gets nine. With her earlier five, she has fourteen.', 'दूसरे राउंड में आशा आगे रही, उसे नौ मिले। पहले के पाँच मिलाकर चौदह।'],
    ['Round three is the final one. You total nineteen and Asha seventeen, so you win.', 'तीसरा राउंड आख़िरी है। आपके कुल उन्नीस और आशा के सत्रह, तो आप जीते।'],
  ],
  qu: [
    ['Here is a special tile with Q and U together. It counts as two letters.', 'यह एक ख़ास टाइल है, जिस पर क्यू और यू साथ हैं। इसे दो अक्षर गिना जाता है।'],
    ['The word quick uses just four tiles but has five letters. So you get two points.', 'क्विक में बस चार टाइलें लगीं, पर अक्षर पाँच हैं। इसलिए दो पॉइंट मिले।'],
  ],
  settings: [
    ['The host may pick a bigger board, five by five. With twenty five letters, there are more words to find.', 'होस्ट बड़ा बोर्ड भी चुन सकता है, पाँच गुणा पाँच। पच्चीस अक्षरों में ज़्यादा शब्द मिलते हैं।'],
    ['But on that big board a word needs at least four letters. So cat is too short there.', 'पर बड़े बोर्ड पर शब्द में कम से कम चार अक्षर चाहिए। इसलिए कैट वहाँ छोटा पड़ता है।'],
    ['Home has four letters, so it is accepted and gives one point.', 'होम में चार अक्षर हैं, इसलिए गिना गया और एक पॉइंट मिला।'],
    ['The host also decides how long a round is, one and a half, two or three minutes.', 'राउंड कितना लंबा हो, यह भी होस्ट तय करता है। डेढ़, दो या तीन मिनट।'],
  ],
  time: [
    ['In the final ten seconds the clock turns red. You can still squeeze in a short word, like tea.', 'आख़िरी दस सेकंड में घड़ी लाल हो जाती है। तब भी टी जैसा छोटा शब्द बन सकता है।'],
    ['Time ran out before you lifted your finger, so the word train is not counted.', 'उँगली उठाने से पहले ही समय निकल गया, इसलिए ट्रेन नहीं गिना गया।'],
    ['Then for twelve seconds you see every word, even ones nobody found. After that the next round begins.', 'फिर बारह सेकंड तक सारे शब्द दिखते हैं, वे भी जो किसी को नहीं मिले। उसके बाद अगला राउंड।'],
  ],
  equal: [
    ['You and Asha both finish with nineteen. So you both win and share first place, and Ravi is third.', 'आपके और आशा के उन्नीस-उन्नीस पॉइंट हुए। दोनों जीते और पहले नंबर पर रहे, रवि तीसरा।'],
  ],
  leave: [
    ['If Ravi quits during round two, he is out. His points are gone and he gets no place.', 'रवि दूसरे राउंड में छोड़ दे तो वह बाहर। उसके पॉइंट गए और उसे कोई नंबर नहीं मिलता।'],
    ['Still, the words he found stay counted. He had found chair too, so yours is not doubled.', 'फिर भी उसके पाए शब्द गिनती में रहते हैं। चेयर उसने भी बनाया था, इसलिए आपके पॉइंट दोगुने नहीं हुए।'],
    ['Then Asha leaves as well. You are the only one remaining, so you win immediately.', 'फिर आशा भी चली जाती है। अब सिर्फ़ आप बचे, तो आप तुरंत जीत गए।'],
    ['But if the host removes Asha, the game is stopped and nobody wins.', 'पर अगर होस्ट आशा को हटा दे, तो खेल रुक जाता है और कोई नहीं जीतता।'],
  ],
  players: [
    ['Anywhere from two to eight people can play. All see the same letters, and each plays alone, with no teams.', 'दो से आठ लोग खेल सकते हैं। सबके अक्षर एक जैसे हैं, और हर कोई अपने लिए खेलता है, टीम नहीं।'],
  ],
  trick: [
    ['A handy trick. Found ten? Now trace it backwards and you get net. Two words from the same letters.', 'एक काम की तरकीब। टेन मिल गया? अब उलटी तरफ़ सरकाइए, नेट बन गया। उन्हीं अक्षरों से दो शब्द।'],
    ['Look for an S next door. You already have car, and cars gives you one more point.', 'पास में एस ढूँढिए। कार पहले से है, और कार्स बनाने से एक पॉइंट और मिलता है।'],
    ['Long words pay off. Others often miss them, and then they count double.', 'लंबे शब्द फ़ायदेमंद हैं। दूसरों से अक्सर छूट जाते हैं, और तब पॉइंट दोगुने मिलते हैं।'],
  ],
};
export default talk;
