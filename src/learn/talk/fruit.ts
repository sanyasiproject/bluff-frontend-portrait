// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  fast: [
    ['Hi! Let’s learn Fruit Slice Duel together. Red sword is yours, blue is Asha’s. You both play at once, after three, two, one.', 'नमस्ते! चलिए, फ्रूट स्लाइस डुएल खेलना सीखते हैं। लाल तलवार आपकी, नीली आशा की। तीन, दो, एक के बाद दोनों साथ खेलते हैं।'],
    ['An apple appears on the plate. Press Strike as fast as you can!', 'थाली पर सेब आ गया। जितनी जल्दी हो सके, वार दबाइए!'],
    ['Your time is thirty one, Asha’s is forty two, in hundredths of a second. You were quicker, so one point!', 'आपका समय इकतीस और आशा का बयालीस, सेकंड के सौवें हिस्सों में। आप तेज़ थे, तो सेब और एक पॉइंट आपका!'],
    ['Then the next item comes. After the last one, whoever has the most points wins.', 'फिर अगली चीज़ आती है। आख़िरी चीज़ के बाद जिसके सबसे ज़्यादा पॉइंट, वह जीतता है।'],
  ],
  wait: [
    ['The plate is empty, so wait. The waiting time is different every time.', 'थाली ख़ाली है, तो रुकिए। इंतज़ार हर बार अलग होता है।'],
    ['Did you tap now? That is too early. Nothing happens and you lose nothing.', 'अभी दबा दिया? बहुत जल्दी कर दी। कुछ नहीं होता और आपका कुछ नहीं जाता।'],
    ['Here comes the banana. Now tap!', 'लीजिए, केला आ गया। अब दबाइए!'],
    ['Your time was thirty four, quicker than Asha, so the banana is yours.', 'आपका समय चौंतीस रहा, आशा से तेज़, तो केला आपका।'],
    ['Do not try to guess. A tap in the very first moment after the fruit shows is not counted.', 'अंदाज़ा मत लगाइए। फल दिखते ही बिल्कुल पहले पल में किया टैप नहीं गिना जाता।'],
  ],
  magnet: [
    ['Watch out, sometimes a magnet comes instead of a fruit. Do not tap it!', 'सावधान, कभी फल की जगह चुंबक आ जाता है। उसे मत दबाइए!'],
    ['If nobody taps, it leaves after two and a half seconds, and nothing happens.', 'कोई न दबाए तो वह ढाई सेकंड बाद चला जाता है, और कुछ नहीं होता।'],
    ['But if Asha taps it, the magnet sticks to her sword. She is slow for the next two items.', 'पर आशा ने दबा दिया, तो चुंबक उसकी तलवार से चिपक जाता है। अगली दो चीज़ों तक वह धीमी।'],
    ['About one in every four is a magnet. Never two in a row, after a magnet comes a fruit.', 'लगभग हर चार में एक चुंबक होता है। दो लगातार कभी नहीं, चुंबक के बाद फल ही आता है।'],
  ],
  fruits: [
    ['Now what is each fruit worth? Apple, orange and banana give one point each.', 'अब किस फल के कितने? सेब, संतरा और केला, हर एक का एक पॉइंट।'],
    ['Grapes and mango are bigger, two points each.', 'अंगूर और आम बड़े हैं, हर एक के दो पॉइंट।'],
    ['The melon is the best of all, three points.', 'तरबूज़ सबसे बढ़िया है, पूरे तीन पॉइंट।'],
    ['You got a banana, a mango and a melon. One, two and three make six points.', 'आपको केला, आम और तरबूज़ मिले। एक, दो और तीन मिलकर छह पॉइंट।'],
  ],
  slow: [
    ['A magnet is here! Keep your finger away.', 'चुंबक आया है! उँगली दूर रखिए।'],
    ['You tapped it by mistake. No points are lost, but your sword is slow for two items.', 'ग़लती से दब गया। पॉइंट नहीं घटते, पर आपकी तलवार दो चीज़ों तक धीमी है।'],
    ['Now grapes. Being slow means extra time, thirty five hundredths of a second, gets added to yours.', 'अब अंगूर। धीमी होने का मतलब, आपके समय में सेकंड के पैंतीस सौवें हिस्से और जुड़ जाते हैं।'],
    ['You tapped at thirty, but it counts as sixty five. Asha has fifty, so the grapes are hers.', 'आपने तीस पर दबाया, पर गिना गया पैंसठ। आशा का पचास है, तो अंगूर उसके।'],
    ['Still slow, you get sixty three. Asha has seventy, so the apple is yours. Now you are fast again.', 'अब भी धीमी, आपका तिरसठ हुआ। आशा का सत्तर है, तो सेब आपका। अब आप फिर तेज़ हैं।'],
  ],
  over: [
    ['When does an item end? No one taps for two and a half seconds, so the orange goes, with no points.', 'कोई चीज़ कब ख़त्म होती है? ढाई सेकंड किसी ने नहीं दबाया, तो संतरा गया, पॉइंट किसी को नहीं।'],
    ['Asha has tapped, but you cannot see it. Now you have just seven tenths of a second left.', 'आशा दबा चुकी है, पर आपको दिखता नहीं। अब आपके पास बस सेकंड के सात दसवें हिस्से हैं।'],
    ['You missed that time. So the mango is hers, even though she was slow.', 'आप समय पर नहीं दबा पाए। तो आम उसका, चाहे वह धीमी ही रही।'],
    ['Everyone gets just one tap for each item. Once all have tapped, it ends right away.', 'हर चीज़ पर हर किसी को एक ही टैप मिलता है। सबने दबा दिया तो वह तुरंत ख़त्म।'],
  ],
  tie: [
    ['What if you both take exactly the same time? Still, only one can get the mango.', 'अगर दोनों का समय बिल्कुल बराबर हो तो? आम फिर भी एक को ही मिलेगा।'],
    ['Then the tap that reached first counts. Here it was yours, so two points to you.', 'तब जिसका टैप पहले पहुँचा, वह जीतता है। यहाँ आपका पहुँचा, तो दो पॉइंट आपके।'],
  ],
  net: [
    ['Slow internet? Do not worry. Your own phone times you, from seeing the fruit to your tap.', 'इंटरनेट धीमा है? चिंता मत कीजिए। आपका फ़ोन ख़ुद समय गिनता है, फल दिखने से आपके टैप तक।'],
    ['Asha’s tap arrived first, with a time of forty. Yours arrived later, with thirty two.', 'आशा का टैप पहले पहुँचा, समय चालीस। आपका बाद में पहुँचा, समय बत्तीस।'],
    ['Your time is better, so the melon is yours. Your tap just has to arrive within seven tenths of a second.', 'आपका समय बेहतर है, तो तरबूज़ आपका। बस टैप सेकंड के सात दसवें हिस्से के अंदर पहुँचना चाहिए।'],
  ],
  again: [
    ['Your sword is still slow for one more item, and now a magnet comes.', 'आपकी तलवार एक और चीज़ तक धीमी है, और अब चुंबक आ गया।'],
    ['Do not tap! The magnet counts as that one item, so after it you are fast again.', 'मत दबाइए! चुंबक ही वह एक चीज़ गिना जाता है, तो अब आप फिर तेज़ हैं।'],
    ['But if you cut it, you are slow for two items again. It never goes above two.', 'पर काट दिया तो फिर दो चीज़ों तक धीमे। दो से ज़्यादा कभी नहीं होता।'],
    ['If both cut it, both are slow. The quicker one still wins the fruit.', 'दोनों ने काट दिया तो दोनों धीमे। फल फिर भी उसी का जो तेज़ हो।'],
  ],
  end: [
    ['The fifteenth item is the last. You have eleven points and Asha has twelve.', 'पंद्रहवीं चीज़ आख़िरी है। आपके ग्यारह पॉइंट हैं, आशा के बारह।'],
    ['You get the melon, eleven and three make fourteen. That beats Asha, so you win!', 'तरबूज़ आपको मिला, ग्यारह और तीन हुए चौदह। आशा से ज़्यादा, तो आप जीत गए!'],
  ],
  equal: [
    ['Now imagine the last item again, but you have ten points and Asha twelve.', 'अब सोचिए वही आख़िरी चीज़, पर आपके दस पॉइंट हैं और आशा के बारह।'],
    ['The mango gives two, so both reach twelve. You share the win.', 'आम से दो मिले, तो दोनों के बारह। जीत दोनों की।'],
  ],
  players: [
    ['Three or four can play too. There are four swords, but still only one fruit.', 'तीन या चार लोग भी खेल सकते हैं। तलवारें चार हैं, पर फल फिर भी एक।'],
    ['Asha is the quickest, so she alone gets two points. The others get nothing.', 'आशा सबसे तेज़ रही, तो दो पॉइंट बस उसे। बाक़ियों को कुछ नहीं।'],
    ['There are no teams, everyone plays alone. Asha wins, and you and Ravi share second place.', 'टीम नहीं होती, सब अपने लिए खेलते हैं। आशा जीती, और आप और रवि दूसरे नंबर पर साथ।'],
  ],
  settings: [
    ['The host decides how long the game is. Usually it is fifteen items, magnets included.', 'खेल कितना लंबा हो, यह होस्ट तय करता है। आम तौर पर पंद्रह चीज़ें, चुंबक भी उनमें।'],
    ['It can also be twenty five items for a longer game. The other rules do not change.', 'लंबा खेल चाहिए तो पच्चीस चीज़ें भी हो सकती हैं। बाक़ी नियम वही रहते हैं।'],
  ],
  leave: [
    ['If someone leaves, they lose. Ravi had the most points, but he left. You and Asha play on.', 'जो छोड़कर जाए, वह हारता है। रवि के पॉइंट सबसे ज़्यादा थे, पर वह चला गया। आप और आशा खेलते हैं।'],
    ['Now Asha leaves as well. Only you are left, so you win straight away!', 'अब आशा भी चली गई। सिर्फ़ आप बचे, तो आप तुरंत जीत गए!'],
    ['But if the host removes Asha and only you remain, the game stops and nobody wins.', 'पर होस्ट आशा को निकाल दे और बस आप बचें, तो खेल रुक जाता है और कोई नहीं जीतता।'],
    ['No internet? You miss fruits until you return. After ninety seconds you are out, sixty in a coins game.', 'इंटरनेट चला गया? लौटने तक फल छूटेंगे। नब्बे सेकंड बाद आप बाहर, सिक्कों वाले खेल में साठ।'],
    ['If only computer players are left, the game ends and no one wins.', 'अगर सिर्फ़ कंप्यूटर खिलाड़ी बचें, तो खेल ख़त्म और कोई नहीं जीतता।'],
  ],
  trick: [
    ['A small trick. A magnet just came, so next is surely a fruit. Be ready to tap!', 'एक छोटी तरकीब। अभी चुंबक आया था, तो अगली बार पक्का फल आएगा। दबाने को तैयार रहिए!'],
    ['After a fruit, look first, it might be a magnet. A little late is better than slow for two items.', 'फल के बाद पहले देखिए, चुंबक हो सकता है। थोड़ी देर होना दो चीज़ों तक धीमे रहने से अच्छा है।'],
  ],
};
export default talk;
