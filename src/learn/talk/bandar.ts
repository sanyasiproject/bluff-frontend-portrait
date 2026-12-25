// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Bandar Aaya together. You are the red kid and Asha is the other one. Your four mangoes are four points.', 'नमस्ते! चलिए, बंदर आया खेलना सीखते हैं। आप लाल बच्चा हैं और आशा दूसरी। आपके चार आम यानी चार पॉइंट।'],
    ['Walk onto a mango and it becomes yours. Four and one make five.', 'आम वाले खाने पर जाइए, वह आपका हो जाता है। चार और एक, पाँच।'],
    ['But watch out! If a monkey catches you, three mangoes are gone. Five minus three leaves two.', 'पर सावधान! बंदर पकड़ ले तो तीन आम चले जाते हैं। पाँच में से तीन गए, दो बचे।'],
    ['After twenty rounds, the one with the most mangoes wins. Asha has more here, so she wins.', 'बीस राउंड के बाद सबसे ज़्यादा आम वाला जीतता है। यहाँ आशा के ज़्यादा हैं, तो वह जीती।'],
  ],
  turn: [
    ['Each round you move one square, any way you like, or stay put. Trees are blocked.', 'हर राउंड में आप एक खाना किसी भी तरफ़ चलिए, या वहीं रुकिए। पेड़ पर नहीं जा सकते।'],
    ['Now tap the square you want to go to. Here you want that mango.', 'अब जिस खाने पर जाना है, उस पर टैप कीजिए। यहाँ आपको वह आम चाहिए।'],
    ['The dashed ring shows where the monkey will go if Asha stays still. So you are safe.', 'टूटी लाइन वाला घेरा बताता है कि आशा न हिले तो बंदर कहाँ जाएगा। तो आप सुरक्षित हैं।'],
    ['Press Lock in. Your choice is now fixed, and it stays secret from the others.', 'लॉक करो दबाइए। अब चुनाव पक्का है, और दूसरों को नहीं दिखता।'],
    ['When everyone has locked, all kids move together. You reach the mango and it is yours!', 'सबके लॉक करते ही सब बच्चे एक साथ चलते हैं। आप आम तक पहुँच गए, आम आपका!'],
  ],
  monkey: [
    ['Now the monkeys. After the kids, each monkey takes one step, only up, down or sideways, never slanting.', 'अब बंदर की बात। बच्चों के बाद हर बंदर एक क़दम चलता है, ऊपर, नीचे या बगल में, तिरछा कभी नहीं।'],
    ['It chases whoever is closest. You are nearer than Asha, so it comes for you.', 'वह सबसे पास वाले के पीछे भागता है। आप आशा से पास हैं, तो वह आपकी तरफ़ आता है।'],
    ['You stayed still, so it stepped one square down, right beside you.', 'आप रुके रहे, तो वह एक खाना नीचे उतरकर आपके बिलकुल पास आ गया।'],
    ['Next round you slip to its corner. It cannot jump slantwise to reach you.', 'अगले राउंड में आप उसके कोने पर खिसक जाइए। वह तिरछा चलकर आप तक नहीं आ सकता।'],
    ['It would need two steps to get there, so at its corner you are safe for now.', 'वहाँ पहुँचने के लिए उसे दो क़दम चाहिए, इसलिए कोने पर आप अभी सुरक्षित हैं।'],
  ],
  round: [
    ['See how one round goes. You and Asha chose secretly, and now both choices are shown.', 'देखिए एक राउंड कैसे चलता है। आपने और आशा ने छिपकर चुना था, अब दोनों की चाल दिखती है।'],
    ['First, all the kids move at the very same moment.', 'पहले, सारे बच्चे एक ही पल में चलते हैं।'],
    ['Second, every monkey steps one square toward its closest kid. Here both come your way.', 'दूसरा, हर बंदर अपने सबसे पास वाले बच्चे की तरफ़ एक खाना चलता है। यहाँ दोनों आपकी तरफ़ आते हैं।'],
    ['Third, nobody got caught. So you and Asha each pick up the mango on your own square.', 'तीसरा, कोई नहीं पकड़ा गया। तो आप और आशा अपने-अपने खाने का आम ले लेते हैं।'],
    ['Fourth, fresh mangoes appear on empty squares, and a new round begins.', 'चौथा, ख़ाली खानों पर नए आम आ जाते हैं, और नया राउंड शुरू होता है।'],
  ],
  caught: [
    ['Now danger. A monkey is right beside you. Stay here and it lands on you, shown by red.', 'अब ख़तरा। बंदर आपके बिलकुल पास है। यहीं रुके तो वह आप पर आ जाएगा, लाल रंग यही बताता है।'],
    ['You stayed, so you are caught! Three mangoes go, and five becomes two.', 'आप रुके रहे, तो पकड़े गए! तीन आम गए, और पाँच से दो रह गए।'],
    ['The lost mangoes drop nearby. You restart at your gate, and the monkey goes back home.', 'गिरे हुए आम पास में ही पड़ जाते हैं। आप अपने फाटक से फिर शुरू करते हैं, और बंदर घर लौटता है।'],
    ['Anyone can grab those fallen mangoes. Asha is close, so she picks up one.', 'अब वे आम कोई भी उठा सकता है। आशा पास है, तो वह एक उठा लेती है।'],
  ],
  few: [
    ['What if you have few? You hold only two mangoes, and the monkey is right next to you.', 'आम कम हों तो? आपके पास सिर्फ़ दो आम हैं, और बंदर बिलकुल पास है।'],
    ['Caught! You can only lose the two you have. The count never drops below zero.', 'पकड़े गए! जो दो थे, वही गए। गिनती शून्य से नीचे कभी नहीं जाती।'],
    ['If you have no mangoes and get caught, nothing is lost, but you go back to your gate.', 'आम हों ही नहीं और पकड़े जाएँ, तो कुछ नहीं कटता, पर आपको फाटक से फिर शुरू करना पड़ता है।'],
  ],
  into: [
    ['A monkey is above you. You guess it will come down, so you plan to go up.', 'बंदर आपके ऊपर वाले खाने में है। आप सोचते हैं वह नीचे आएगा, तो मैं ऊपर निकल जाऊँ।'],
    ['That is a mistake! Kids move first, so you walk straight into the monkey and get caught.', 'यह ग़लती है! पहले बच्चे चलते हैं, तो आप सीधे बंदर पर चढ़ गए और पकड़े गए।'],
    ['It is smarter to go to its corner. It cannot reach you there this round.', 'समझदारी है उसके कोने पर जाना। वहाँ वह इस राउंड में आप तक नहीं पहुँच सकता।'],
  ],
  beside: [
    ['This mango sits right next to a monkey. The red square warns that the monkey will come there.', 'यह आम बंदर के ठीक पास रखा है। लाल खाना चेतावनी है कि बंदर वहीं आएगा।'],
    ['You went anyway and got caught! You lose three, and you do not even get the mango.', 'आप फिर भी गए और पकड़े गए! तीन आम गए, और वह आम भी हाथ नहीं आया।'],
  ],
  two: [
    ['Now you and Asha both want the same mango.', 'अब आप और आशा, दोनों को एक ही आम चाहिए।'],
    ['You both land on it, so neither gets it. The mango stays where it is.', 'दोनों उस पर पहुँच गए, इसलिए किसी को नहीं मिलता। आम वहीं पड़ा रहता है।'],
    ['Next round Asha walks off and you stay. Now you get it, and two becomes three.', 'अगले राउंड में आशा हट जाती है और आप रुकते हैं। अब आम आपका, दो से तीन हो गए।'],
  ],
  both: [
    ['Here you and Asha share one square, with a monkey right beside you.', 'यहाँ आप और आशा एक ही खाने पर हैं, और बंदर बिलकुल पास है।'],
    ['Neither of you moves, so it catches both. Each of you loses three mangoes.', 'दोनों में से कोई नहीं हिला, तो वह दोनों को पकड़ता है। हर एक के तीन आम गए।'],
  ],
  near: [
    ['Which kid gets chased? The closest one. But here you and Asha are the same distance away.', 'बंदर किसके पीछे जाता है? सबसे पास वाले के। पर यहाँ आप और आशा बराबर दूर हैं।'],
    ['Then it picks the kid holding more mangoes. Asha has four, so the monkey goes up to her.', 'तब वह ज़्यादा आम वाले को चुनता है। आशा के पास चार हैं, तो वह ऊपर उसकी तरफ़ जाता है।'],
    ['If both have four, it chases whoever sits first. Here that is you.', 'दोनों के पास चार-चार हों, तो वह पहली सीट वाले के पीछे जाता है, यहाँ आप।'],
  ],
  trick: [
    ['Here is a clever trick. A monkey is beside you both, and you have more mangoes, so it wants you.', 'अब एक चालाकी। बंदर आप दोनों के पास है, और आम आपके ज़्यादा हैं, तो उसे आप चाहिए।'],
    ['Run! Once you move away, Asha is the closest kid.', 'भागिए! आपके दूर जाते ही आशा सबसे पास हो जाती है।'],
    ['So the monkey catches Asha instead of you, and she loses three mangoes.', 'तो बंदर आपकी जगह आशा को पकड़ता है, और उसके तीन आम जाते हैं।'],
  ],
  tree: [
    ['Trees block the way. No kid and no monkey can step onto a tree square.', 'पेड़ रास्ता रोकते हैं। पेड़ वाले खाने पर न बच्चा जा सकता है, न बंदर।'],
    ['This monkey wants to come straight at you, but the tree is in the way, so it stands still.', 'यह बंदर सीधा आपकी तरफ़ आना चाहता है, पर बीच में पेड़ है, तो वह वहीं खड़ा रहता है।'],
    ['It never goes around a tree. So hiding behind one, in a straight line, keeps you safe from it.', 'वह पेड़ घूमकर नहीं आता। इसलिए सीधी लाइन में पेड़ के पीछे रहें, तो उससे बचे रहते हैं।'],
  ],
  fight: [
    ['Now two monkeys are chasing you, and both want to step onto the same square.', 'अब दो बंदर आपके पीछे हैं, और दोनों एक ही खाने पर आना चाहते हैं।'],
    ['They bump into each other there and fight. Only one of them can stay.', 'वहाँ दोनों भिड़कर झगड़ते हैं। उनमें से एक ही रुक सकता है।'],
    ['The loser goes back home to the dashed circle. So try to make monkeys crash together!', 'हारने वाला टूटी लाइन वाले गोले यानी अपने घर लौटता है। तो बंदरों को आपस में भिड़ाइए!'],
    ['Do not linger on a dashed circle. A monkey coming home lands there and catches Asha.', 'टूटी लाइन वाले गोले पर कभी मत रुकिए। यहाँ घर लौटता बंदर आशा को पकड़ लेता है।'],
  ],
  banana: [
    ['Every kid gets one banana for the whole game. Two monkeys are closing in on you.', 'हर बच्चे के पास पूरे गेम में एक ही केला होता है। दो बंदर आपके पास आ गए हैं।'],
    ['Press Banana, then choose your square. It can reach any yellow square, up to four away.', 'केला दबाइए, फिर अपना खाना चुनिए। केला चार खाने दूर तक, सारे पीले खानों में पहुँचता है।'],
    ['Now lock in! The two monkeys on yellow eat and sit quietly, this round and the next.', 'अब लॉक करो दबाइए! पीले खानों के दो बंदर केला खाते हैं और इस राउंड और अगले में बैठे रहते हैं।'],
    ['The third monkey was too far for the banana, so it keeps running.', 'तीसरा बंदर बहुत दूर था, तो वह भागता ही रहता है।'],
    ['Careful, even an eating monkey will catch you if you walk onto it.', 'ध्यान रखिए, केला खाते बंदर पर चले गए तो वह तब भी पकड़ लेगा।'],
  ],
  end: [
    ['Round twenty is the last one. After it, the most mangoes wins.', 'बीसवाँ राउंड आख़िरी है। उसके बाद सबसे ज़्यादा आम वाला जीतता है।'],
    ['Asha and Ravi have eight each, so they share first place, and you come third.', 'आशा और रवि के आठ-आठ आम हैं, तो दोनों पहले नंबर पर, और आप तीसरे।'],
  ],
  time: [
    ['Each round gives you twelve seconds. If you do not lock in, the game moves for you.', 'हर राउंड में बारह सेकंड मिलते हैं। लॉक न करें, तो गेम आपकी जगह चल देता है।'],
    ['Mostly it heads for a nearby mango. If a monkey is beside you, it may even throw your banana.', 'वह अक्सर पास के आम की तरफ़ जाता है। बंदर पास हो तो आपका केला भी फेंक सकता है।'],
  ],
  leave: [
    ['Asha leads with seven mangoes, but then she leaves the game.', 'आशा सात आम के साथ सबसे आगे है, पर अब वह गेम छोड़ देती है।'],
    ['Her kid disappears, so now the monkeys chase the ones still playing.', 'उसका बच्चा हट जाता है, तो अब बंदर बाक़ी बच्चों के पीछे भागते हैं।'],
    ['Even with more mangoes, she is ranked below everyone who stayed.', 'आम ज़्यादा होने पर भी वह रुकने वालों से नीचे रहती है।'],
    ['And if you are the only one left, the game ends right away and you win.', 'और अगर सिर्फ़ आप बचें, तो गेम तुरंत ख़त्म और जीत आपकी।'],
  ],
  players: [
    ['The board grows with players. Two play on nine by nine squares with nine mangoes. Monkeys go from three to four.', 'खिलाड़ियों से बोर्ड बदलता है। दो के लिए नौ गुणा नौ खाने और नौ आम। बंदर पहले तीन, बाद में चार तक।'],
    ['Three players get nine by nine squares and eleven mangoes. Four monkeys at first, later up to six.', 'तीन खिलाड़ी हों तो नौ गुणा नौ खाने और ग्यारह आम। पहले चार बंदर, बाद में छह तक।'],
    ['Four players get eleven by eleven squares and thirteen mangoes. Five monkeys at first, later up to eight.', 'चार खिलाड़ी हों तो ग्यारह गुणा ग्यारह खाने और तेरह आम। पहले पाँच बंदर, बाद में आठ तक।'],
    ['Five players get eleven by eleven squares and fifteen mangoes. Six monkeys at first, later up to ten.', 'पाँच खिलाड़ी हों तो ग्यारह गुणा ग्यारह खाने और पंद्रह आम। पहले छह बंदर, बाद में दस तक।'],
    ['One more monkey joins after rounds four, eight, twelve and sixteen, until there are two per player.', 'चौथे, आठवें, बारहवें और सोलहवें राउंड के बाद एक बंदर और आता है, जब तक हर खिलाड़ी पर दो न हों।'],
  ],
  team: [
    ['In teams, you and Ravi are both blue. Your mangoes are added, so four and three make seven.', 'टीम में आप और रवि दोनों नीले हैं। आपके आम जुड़ते हैं, चार और तीन, सात।'],
    ['Do not both go to one mango. Two kids on it get nothing, even if they are partners.', 'दोनों एक ही आम पर मत जाइए। दो बच्चे पहुँचें तो किसी को नहीं मिलता, साथी हों तब भी।'],
    ['After twenty rounds the bigger team total wins. Here seven and five make twelve. A tie means both are first.', 'बीस राउंड बाद ज़्यादा आम वाली टीम जीतती है। यहाँ सात और पाँच, बारह। बराबर हों तो दोनों पहले।'],
    ['If Ravi leaves, you carry on alone, and the mangoes he got still count.', 'रवि चला जाए तो आप अकेले खेलते हैं, और उसके आम अब भी गिने जाते हैं।'],
    ['If a whole team leaves, the game ends at once and the other team wins.', 'पूरी टीम चली जाए, तो गेम तुरंत ख़त्म और दूसरी टीम जीतती है।'],
  ],
};
export default talk;
