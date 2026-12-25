// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Khazana Khoj together. A treasure hides under one of these cells. Dig it up before Asha and you win.', 'नमस्ते! चलिए, ख़ज़ाना खोज खेलना सीखते हैं। इनमें से एक खाने के नीचे ख़ज़ाना छिपा है। आशा से पहले खोद लिया, तो आप जीते।'],
    ['You get one secret tip, and it never lies. Yours says forest, and only five cells match it.', 'आपको एक गुप्त सुराग मिलता है, जो कभी झूठ नहीं बोलता। आपका सुराग जंगल है, और सिर्फ़ पाँच खाने उस पर फ़िट हैं।'],
    ['Asha’s tip is different. It says within one step of a fort, so the fort and six cells around it match.', 'आशा का सुराग अलग है, क़िले से एक कदम के अंदर। यानी क़िला और उसके आसपास के छह खाने।'],
    ['Just one cell matches both tips, so that is where the treasure is. All tips together always point to one cell.', 'दोनों सुराग सिर्फ़ एक खाने पर मिलते हैं, तो ख़ज़ाना वहीं है। हर गेम में सारे सुराग मिलकर एक ही खाना बताते हैं।'],
    ['The catch is that you can’t see Asha’s tip. You work it out by asking questions.', 'दिक़्क़त यह है कि आशा का सुराग आपको दिखता नहीं। सवाल पूछ-पूछकर आप उसे पहचानते हैं।'],
  ],
  turn: [
    ['Now your turn. The red jeep is yours. You may drive it up to two steps, even across water, or stay put.', 'अब आपकी बारी। लाल जीप आपकी है। चाहें तो उसे दो कदम तक चलाइए, पानी पर भी, या वहीं रहिए।'],
    ['To move, tap Drive first and then a dashed cell. Your jeep rolls over there.', 'चलाने के लिए पहले ड्राइव करो दबाइए, फिर डैश वाला खाना। जीप वहाँ पहुँच जाती है।'],
    ['Next, tap a cell no more than two steps from the jeep. You can ask Asha about it, or dig.', 'अब जीप से दो कदम के अंदर कोई खाना टैप कीजिए। उसके बारे में आशा से पूछिए, या खोदिए।'],
    ['Here you ask her. Asha’s answer is yes, so she drops a blue disc on that cell.', 'यहाँ आप पूछते हैं। आशा का जवाब हाँ है, तो वह उस खाने पर नीली गोटी रख देती है।'],
    ['Then Asha plays, and turns go on like this until somebody digs up the treasure.', 'फिर आशा की बारी आती है, और ऐसे ही चलता है जब तक कोई ख़ज़ाना न खोद ले।'],
  ],
  ask: [
    ['What does asking do? You check whether Asha’s tip matches this cell, and she has to be honest.', 'पूछने से क्या होता है? आप जानते हैं कि आशा का सुराग इस खाने पर फ़िट है या नहीं, और उसे सच ही बताना है।'],
    ['A yes puts a disc down. Her tip matches, so the treasure could be right here.', 'हाँ पर गोटी रखी जाती है। उसका सुराग यहाँ फ़िट है, तो ख़ज़ाना यहाँ हो सकता है।'],
    ['A no puts a cube down. Her tip does not match, so there is no treasure on this cell.', 'ना पर क्यूब रखा जाता है। उसका सुराग यहाँ फ़िट नहीं, तो इस खाने में ख़ज़ाना नहीं है।'],
    ['A no has a price. You must tap a red cell, one where your own tip does not match.', 'ना की एक क़ीमत है। आपको कोई लाल खाना टैप करना होता है, जहाँ आपका अपना सुराग फ़िट नहीं।'],
    ['Then tap Place my no cube here. Everyone sees your cube, and your turn ends.', 'फिर मेरा ना-क्यूब यहाँ रखो दबाइए। आपका क्यूब सबको दिखता है, और आपकी बारी ख़त्म।'],
  ],
  think: [
    ['Let’s find Asha’s tip. She has one of these three, and each touches just one of your forest cells. Check the numbers.', 'चलिए आशा का सुराग ढूँढते हैं। उसके पास इन तीन में से एक है, और हर एक आपके एक ही जंगल पर बैठता है। नंबर देखिए।'],
    ['Ask about this cell. Tips one and two match it, tip three does not. She says yes, so tip three is gone.', 'इस खाने के बारे में पूछिए। सुराग एक और दो यहाँ फ़िट हैं, तीन नहीं। वह हाँ कहती है, तो तीसरा बाहर।'],
    ['Now ask here, where tip one matches and tip two does not. Another yes, so tip two is gone as well.', 'अब यहाँ पूछिए, जहाँ पहला सुराग फ़िट है, दूसरा नहीं। फिर हाँ, तो दूसरा भी बाहर।'],
    ['Just tip one remains. That means the treasure has to be in this cell.', 'बस पहला सुराग बचा। इसका मतलब ख़ज़ाना इसी खाने में है।'],
    ['So dig there, and the game is yours!', 'तो वहीं खोदिए, और जीत आपकी!'],
  ],
  no: [
    ['Now what a no teaches you. Same start with three tips, and you ask Asha about this cell.', 'अब देखिए ना से क्या पता चलता है। वही तीन सुराग, और आप आशा से इस खाने के बारे में पूछते हैं।'],
    ['Her answer is no. Tips one and two would match here, so neither of them can be hers.', 'जवाब है ना। पहला और दूसरा सुराग यहाँ फ़िट होते, तो इनमें से कोई भी उसके पास नहीं है।'],
    ['The no costs you one cube. But now you know she has tip three, so the treasure is here.', 'इस ना के बदले आपको एक क्यूब देना पड़ा। पर अब पता है कि उसका सुराग तीसरा है, तो ख़ज़ाना यहाँ है।'],
  ],
  good: [
    ['What makes a good question? Here none of the three tips fits. You already know it will be a no, and you pay for it.', 'अच्छा सवाल कौन सा है? यहाँ तीनों में से कोई सुराग फ़िट नहीं। पता है जवाब ना होगा, फिर भी क़ीमत देनी पड़ेगी।'],
    ['This one is clever. Two tips fit and one does not, so either answer knocks some tips out.', 'यह सवाल समझदारी का है। दो सुराग फ़िट हैं, एक नहीं, तो जवाब कुछ भी हो, कुछ सुराग बाहर होंगे।'],
    ['This cell is grass, so your forest tip does not fit. You are still allowed to ask about it.', 'यह खाना घास का है, तो आपका जंगल वाला सुराग फ़िट नहीं। फिर भी आप इसके बारे में पूछ सकते हैं।'],
  ],
  cube: [
    ['Where should your cube go? Everyone sees it and learns that your tip does not fit that cell.', 'क्यूब कहाँ रखें? उसे सब देखते हैं और जान जाते हैं कि आपका सुराग उस खाने पर फ़िट नहीं।'],
    ['Only red cells are allowed. Those are cells your tip does not fit, with no mark of yours yet.', 'सिर्फ़ लाल खाने चलते हैं। यानी जहाँ आपका सुराग फ़िट नहीं और आपका कोई निशान भी नहीं।'],
    ['The smart spot is a cell that already has a cube. The others learn very little from it.', 'सबसे अच्छी जगह वह खाना है जहाँ पहले से क्यूब है। उससे दूसरों को बहुत कम पता चलता है।'],
  ],
  watch: [
    ['Keep an eye on others too. Ravi is also playing, and on his turn he asks Asha about this cell.', 'दूसरों पर भी नज़र रखिए। रवि भी खेल रहा है, और अपनी बारी में वह आशा से इस खाने के बारे में पूछता है।'],
    ['Her answer is open to all. So you learn for free that tip three is out.', 'उसका जवाब सबके सामने होता है। तो आपको मुफ़्त में पता चल गया कि तीसरा सुराग बाहर है।'],
  ],
  helper: [
    ['There is a helper too. When it is on, gold rings mark the cells where the treasure could still be.', 'एक मदद भी है। वह चालू हो तो सुनहरे घेरे वे खाने दिखाते हैं जहाँ ख़ज़ाना अब भी हो सकता है।'],
    ['Asha says yes here. That rules out her third tip, so one ring vanishes and two cells are left.', 'आशा यहाँ हाँ कहती है। इससे उसका तीसरा सुराग बाहर हुआ, तो एक घेरा हट गया और दो खाने बचे।'],
    ['When the helper is off, there are no rings. The host decides this before the game starts.', 'मदद बंद हो तो घेरे नहीं दिखते। यह फ़ैसला होस्ट गेम शुरू होने से पहले करता है।'],
  ],
  list: [
    ['Want to see every tip? Tap All tips during the game. There are about thirty, and here are five of them.', 'सारे सुराग देखने हैं? गेम में सारे सुराग दबाइए। लगभग तीस सुराग हो सकते हैं, यहाँ उनमें से पाँच हैं।'],
    ['The dots help you. A blue dot means Asha could have that tip, and a green dot means Ravi could.', 'बिंदु आपकी मदद करते हैं। नीला बिंदु यानी यह सुराग आशा का हो सकता है, और हरा यानी रवि का।'],
    ['Their answers have removed some dots. A grey tip can belong to neither of them now.', 'उनके जवाबों से कुछ बिंदु हट चुके हैं। धुँधला सुराग अब दोनों में से किसी का नहीं हो सकता।'],
  ],
  kinds: [
    ['What can a tip say? It may name one or two kinds of land, like forest or desert here. Bright cells match.', 'सुराग क्या कह सकता है? वह एक या दो तरह की ज़मीन बता सकता है, जैसे यहाँ जंगल या रेगिस्तान। चमकीले खाने फ़िट हैं।'],
    ['It may say near some land, by one or two steps. The water cells count as matching too.', 'वह कह सकता है कि किसी ज़मीन के पास, एक या दो कदम पर। पानी वाले खाने भी इसमें गिने जाते हैं।'],
    ['It may say near a fort, by one, two or three steps. A step means moving to the next cell.', 'वह क़िले के पास भी कह सकता है, एक, दो या तीन कदम पर। कदम का मतलब है अगले खाने तक जाना।'],
    ['It can be about the rail line, on it or near it. Or near a rail halt, the little house on the track.', 'सुराग रेल लाइन का भी हो सकता है, उस पर या उसके पास। या रेल हॉल्ट के पास, यानी लाइन पर बने छोटे घर के पास।'],
    ['Or it points to one half of the map, north, south, west or east.', 'या वह नक़्शे का आधा हिस्सा बता सकता है, उत्तर, दक्षिण, पश्चिम या पूर्व।'],
  ],
  win: [
    ['Now winning. You are certain the treasure is here. Tap that cell and then tap Dig here.', 'अब जीत की बात। आपको यक़ीन है कि ख़ज़ाना यहीं है। खाना टैप कीजिए, फिर यहाँ खोदो दबाइए।'],
    ['Asha and Ravi check the cell against their tips. Neither says no, so the treasure is yours!', 'आशा और रवि अपने सुराग से खाना जाँचते हैं। कोई ना नहीं कहता, तो ख़ज़ाना आपका!'],
    ['The game ends right there. You take first place, and everyone else is second together.', 'गेम वहीं ख़त्म हो जाता है। आप पहले नंबर पर, और बाक़ी सब एक साथ दूसरे नंबर पर।'],
  ],
  wrong: [
    ['What if you dig on a guess? You pick this cell, and your own tip does match it.', 'अंदाज़े से खोदें तो? आपने यह खाना चुना, और आपका अपना सुराग यहाँ फ़िट है।'],
    ['Your disc lands there. But Asha’s tip does not match, so she puts a cube. No treasure here!', 'आपकी गोटी वहाँ रखी जाती है। पर आशा का सुराग फ़िट नहीं, तो वह क्यूब रखती है। यहाँ ख़ज़ाना नहीं!'],
    ['One no settles it, so Ravi does not even need to answer.', 'एक ही ना से फ़ैसला हो गया, तो रवि को जवाब देने की ज़रूरत नहीं।'],
    ['A wrong dig costs you twice. First, place a cube on a cell your own tip does not fit.', 'ग़लत खोदने की दो क़ीमतें हैं। पहली, अपना क्यूब ऐसे खाने पर रखिए जहाँ आपका सुराग फ़िट नहीं।'],
    ['And second, your jeep gets stuck in the sand, so you sit out your next turn.', 'और दूसरी, आपकी जीप रेत में फँस जाती है, तो अगली बारी छूट जाती है।'],
  ],
  race: [
    ['Dig now or ask again? Two cells are left. Dig right away and you are right only half the time.', 'अभी खोदें या एक बार और पूछें? दो खाने बचे हैं। अभी खोदें तो सही होने का मौक़ा आधा है।'],
    ['You decide to ask once more, to be sure. It works, and only cell one remains.', 'आप पक्का करने के लिए एक और सवाल पूछते हैं। काम बन गया, बस पहला खाना बचा।'],
    ['But your turn is over now. Asha digs there first and she wins.', 'पर अब आपकी बारी निकल गई। आशा आपसे पहले वहाँ खोद लेती है और जीत जाती है।'],
    ['So ask while many cells remain. Once only one or two are left, dig before someone else does.', 'तो जब तक खाने ज़्यादा हों, पूछिए। एक या दो ही बचें, तो दूसरों से पहले खोद लीजिए।'],
  ],
  nodig: [
    ['Some cells you can’t dig. This one has a cube, and a single no closes it for everyone.', 'कुछ खाने खोदे नहीं जा सकते। इस पर क्यूब है, और एक ही ना से यह सबके लिए बंद है।'],
    ['Your own tip does not fit this cell, so digging here is not allowed for you either.', 'इस खाने पर आपका अपना सुराग फ़िट नहीं, तो आप भी यहाँ नहीं खोद सकते।'],
    ['Asha’s disc is already on this cell. So you can’t ask her about it again, only Ravi.', 'यहाँ आशा की गोटी पहले से रखी है। तो इस खाने के बारे में अब उससे नहीं, सिर्फ़ रवि से पूछ सकते हैं।'],
  ],
  nobody: [
    ['What if no one finds it? A game lasts at most forty rounds, with one turn for each player per round.', 'किसी को न मिले तो? गेम ज़्यादा से ज़्यादा चालीस राउंड चलता है, और हर राउंड में सबकी एक-एक बारी।'],
    ['Then the chest opens to show the spot, and all players share first place.', 'तब संदूक खुलकर जगह दिखा देता है, और सारे खिलाड़ी पहले नंबर पर रहते हैं।'],
  ],
  far: [
    ['This cell is too far, more than two steps from your jeep. So move closer first.', 'यह खाना दूर है, आपकी जीप से दो कदम से ज़्यादा। तो पहले पास पहुँचिए।'],
    ['Tap a glowing jeep and yours drives there. Now you can ask or dig, up to four steps away in all.', 'चमकती जीप पर टैप कीजिए, आपकी जीप वहाँ चली जाती है। अब आप पूछ सकते हैं या खोद सकते हैं।'],
    ['The cube after a no is another matter. It can go on any red cell, near or far.', 'ना के बाद वाला क्यूब अलग बात है। उसे किसी भी लाल खाने पर रख सकते हैं, पास हो या दूर।'],
  ],
  hard: [
    ['The host may choose hard tips. Those can also tell you where the treasure is not.', 'होस्ट मुश्किल सुराग भी चुन सकता है। वे यह भी बता सकते हैं कि ख़ज़ाना कहाँ नहीं है।'],
    ['Here it is not within one step of water. So cells by the water drop out, and the bright ones remain.', 'यहाँ सुराग है, पानी से एक कदम के अंदर नहीं। तो पानी के पास वाले खाने बाहर, चमकीले बचे।'],
  ],
  time: [
    ['If the room uses a clock, a turn lasts fifteen, thirty or forty five seconds, as the host chooses.', 'रूम में घड़ी हो तो एक बारी पंद्रह, तीस या पैंतालीस सेकंड की होती है, जो होस्ट चुनता है।'],
    ['When time is up, the game plays your turn. It may ask someone, or even dig.', 'समय निकल जाए तो गेम आपकी बारी खेल देता है। वह किसी से पूछ सकता है, या खोद भी सकता है।'],
    ['You get fresh time to place a cube after a no. Run late again and the game places it.', 'ना के बाद क्यूब रखने के लिए नया समय मिलता है। फिर भी देर हो, तो गेम ख़ुद रख देता है।'],
    ['Miss two turns in a row and each turn shrinks to eight seconds, until you play again yourself.', 'लगातार दो बारी चूकें, तो हर बारी सिर्फ़ आठ सेकंड की, जब तक आप ख़ुद दोबारा न खेलें।'],
  ],
  leave: [
    ['Suppose Ravi leaves. His jeep disappears, and his tip is now shown to everyone.', 'मान लीजिए रवि चला जाता है। उसकी जीप हट जाती है, और उसका सुराग अब सबको दिखता है।'],
    ['No more asking him. His tip still counts, though, so the treasure does fit it.', 'अब उससे सवाल नहीं पूछ सकते। पर उसका सुराग अब भी लागू है, ख़ज़ाना उस पर फ़िट बैठता है।'],
    ['You dig and win, and Asha is second. Ravi quit, so he ranks below her.', 'आप खोदकर जीत जाते हैं और आशा दूसरी रहती है। रवि गेम छोड़ गया था, तो वह उससे नीचे।'],
    ['If Asha quits as well, only you remain. You win immediately without digging.', 'आशा भी चली जाए तो सिर्फ़ आप बचते हैं। फिर बिना खोदे आप तुरंत जीत जाते हैं।'],
  ],
  players: [
    ['From two to eight people can play. The real map is larger than this one, eighty cells, and new each game.', 'दो से आठ लोग खेल सकते हैं। असली नक़्शा इससे बड़ा है, अस्सी खाने, और हर गेम में नया।'],
    ['Eight players means eight tips, one each. You may put your question to any of the other seven.', 'आठ खिलाड़ी हों तो आठ सुराग, हर एक के पास एक। आप बाक़ी सात में से किसी से भी पूछ सकते हैं।'],
    ['Luck chooses who begins the first game. Later, one of those who lost the last game begins.', 'पहला गेम कौन शुरू करेगा, यह क़िस्मत बताती है। आगे वह शुरू करता है जो पिछला गेम हारा था।'],
  ],
};
export default talk;
