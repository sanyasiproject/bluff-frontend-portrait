// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Raat Bazaar together. Look, it is a market at night. Each gold box is a shop, and right now all of them are shut.', 'नमस्ते! चलिए, रात का बाज़ार खेलना सीखते हैं। देखिए, हर सुनहरा डिब्बा एक दुकान है, और अभी सब बंद हैं।'],
    ['Your colour is red. You have two runners, and they set out from your gate. Asha has the blue colour.', 'आपका रंग लाल है। आपके दो धावक हैं, जो आपके फाटक से निकलते हैं। आशा का रंग नीला है।'],
    ['The market stays for twenty minutes. Keep an eye on the clock at the top, it tells how much time is left.', 'यह बाज़ार बीस मिनट चलता है। ऊपर की घड़ी पर नज़र रखिए, वह बताती है कि कितना समय बचा है।'],
    ['Your runner opens a seven shop in minute three. Seventeen minutes are left, so seven times seventeen gives you one hundred and nineteen.', 'आपका धावक तीसरे मिनट में सात वाली दुकान खोलता है। सत्रह मिनट बचे हैं, तो सात गुना सत्रह, यानी एक सौ उन्नीस पॉइंट।'],
    ['You get all of them right away, and the shop is now yours. At the end, whoever has the most points wins.', 'सारे पॉइंट उसी समय मिल जाते हैं, और दुकान आपकी हो गई। आख़िर में सबसे ज़्यादा पॉइंट वाला जीतता है।'],
  ],
  turn: [
    ['Now your turn. You tell both runners where to go. Start with runner one, whose strip below is shining gold.', 'अब आपकी बारी। दोनों धावकों को बताना है कि कहाँ जाना है। पहले धावक एक से शुरू कीजिए, नीचे उसकी पट्टी सुनहरी है।'],
    ['Touch any shop. The game shows the shortest road there, and tells you below when it will open and how much it gives.', 'किसी दुकान को छूइए। गेम वहाँ तक का सबसे छोटा रास्ता दिखाता है, और नीचे बताता है कि वह कब खुलेगी और कितना देगी।'],
    ['Next, pick a different shop for your second runner. Both know where to go, so you are all set.', 'अब दूसरे धावक के लिए कोई दूसरी दुकान छूइए। दोनों को पता है कि कहाँ जाना है, तो आप तैयार हैं।'],
    ['Asha also gives orders to her runners. But her plan is hidden from you, and yours is hidden from her.', 'आशा भी अपने धावकों को आदेश देती है। पर उसकी योजना आपको नहीं दिखती, और आपकी उसे नहीं।'],
    ['Once everybody is ready, the clock moves one minute, and all the runners walk together.', 'जब सब तैयार हो जाते हैं, तो घड़ी एक मिनट आगे बढ़ती है, और सारे धावक साथ-साथ चलते हैं।'],
  ],
  walk: [
    ['Now, how far is the seven shop? It is two lanes away, and a runner covers only one lane each minute.', 'अब देखिए, सात वाली दुकान कितनी दूर है? दो गलियाँ, और धावक एक मिनट में एक ही गली चलता है।'],
    ['In the first minute they go one lane. No need to touch again, they keep walking on their own.', 'पहले मिनट में वे एक गली चलते हैं। दोबारा छूने की ज़रूरत नहीं, वे खुद चलते रहते हैं।'],
    ['In the second minute they reach the shops. But reaching is not enough, the shops are still shut.', 'दूसरे मिनट में वे दुकानों पर पहुँच जाते हैं। पर पहुँचना काफ़ी नहीं है, दुकानें अभी बंद हैं।'],
    ['Opening also takes one minute, so they open in minute three. One hundred and nineteen and one hundred and two make two hundred twenty one.', 'खोलने में भी एक मिनट लगता है, तो तीसरे मिनट में खुलती हैं। एक सौ उन्नीस और एक सौ दो, दो सौ इक्कीस।'],
    ['Easy way to know: count the lanes and add one. Two lanes away means the shop opens in minute three.', 'आसान तरीका यह है, गलियाँ गिनिए और एक जोड़िए। दो गलियाँ दूर, तो दुकान तीसरे मिनट में खुलेगी।'],
  ],
  round: [
    ['See, you have two shops and Asha has two. Just one three shop is still shut.', 'देखिए, आपने दो दुकानें खोलीं और आशा ने भी दो। बस तीन वाली एक दुकान अभी बंद है।'],
    ['You open that last one too. Fifteen minutes are left, so you get forty five. No shop is shut now, so this market ends.', 'आप वह भी खोल लेते हैं। पंद्रह मिनट बचे हैं, तो पैंतालीस पॉइंट। अब कोई दुकान बंद नहीं, तो बाज़ार ख़त्म।'],
    ['But if even one shop stays shut, the market keeps running till the twentieth minute.', 'पर अगर एक भी दुकान बंद रह जाए, तो बाज़ार बीसवें मिनट तक चलता रहता है।'],
    ['After that comes a fresh market on a new map. Don’t worry, your points stay with you.', 'उसके बाद नए नक़्शे वाला नया बाज़ार आता है। चिंता मत कीजिए, आपके पॉइंट आपके ही रहते हैं।'],
    ['Three markets make one game. Add up all three, like your total of eight hundred and eleven. The biggest total wins.', 'तीन बाज़ारों का एक गेम होता है। तीनों के पॉइंट जोड़िए, जैसे आपके आठ सौ ग्यारह। सबसे बड़ा जोड़ जीतता है।'],
  ],
  early: [
    ['Now see why being early matters. Open this seven in minute three, and seventeen minutes are left. That gives one hundred and nineteen.', 'अब देखिए, जल्दी करना क्यों ज़रूरी है। सात वाली दुकान तीसरे मिनट में खोलिए, सत्रह मिनट बचे हैं, तो एक सौ उन्नीस।'],
    ['Be just one minute late, and you get seven less. So it is one hundred and twelve.', 'बस एक मिनट की देर हुई, तो सात पॉइंट कम। यानी एक सौ बारह।'],
    ['If you wait till minute ten, only ten minutes remain. So the same shop gives just seventy.', 'दसवें मिनट तक रुके, तो सिर्फ़ दस मिनट बचते हैं। वही दुकान बस सत्तर देती है।'],
    ['In minute nineteen only one minute is left, so you get only seven points.', 'उन्नीसवें मिनट में एक ही मिनट बचा है, तो सिर्फ़ सात पॉइंट।'],
    ['And in the last minute, nothing is left. The shop does open, but you get zero.', 'और बीसवें मिनट में कुछ नहीं बचता। दुकान खुलती तो है, पर पॉइंट शून्य।'],
  ],
  big: [
    ['Now a choice. A three shop and a seven shop are both one lane from your first runner. Which would you take first?', 'अब एक चुनाव। तीन वाली और सात वाली, दोनों दुकानें धावक एक से एक गली दूर हैं। पहले कौन सी लेंगे?'],
    ['Say you take the three first, in minute seven. The seven is then far, and opens in minute ten. Together you get one hundred and nine.', 'पहले तीन वाली ली, सातवें मिनट में। फिर सात वाली दूर पड़ती है और दसवें मिनट में खुलती है। कुल एक सौ नौ।'],
    ['Now the other way, seven first and three later. That gives one hundred and twenty one, which is better.', 'अब उलटा कीजिए, पहले सात वाली और बाद में तीन वाली। कुल एक सौ इक्कीस, यह ज़्यादा है।'],
    ['The reason is simple. Each minute of delay takes seven from the big shop, but only three from the small one.', 'वजह सीधी है। हर मिनट की देर बड़ी दुकान से सात पॉइंट घटाती है, और छोटी से सिर्फ़ तीन।'],
  ],
  way: [
    ['Your runner is going to the seven shop and is passing a three shop. It will walk past without opening it.', 'आपका धावक सात वाली दुकान जा रहा है और रास्ते में तीन वाली पड़ती है। वह उसे खोले बिना आगे बढ़ जाएगा।'],
    ['That is because a runner opens only the shop you chose. So you earn just the seven shop, one hundred and nineteen.', 'क्योंकि धावक वही दुकान खोलता है जो आपने चुनी है। तो आपको सिर्फ़ सात वाली के एक सौ उन्नीस मिलते हैं।'],
    ['So touch this three shop first. The runner is already standing there, so it opens next minute and gives fifty four.', 'तो पहले इस तीन वाली दुकान को छूइए। धावक वहीं खड़ा है, तो अगले मिनट खुल जाती है और चौवन देती है।'],
    ['After that, send it to the seven. You lose only seven by being a minute late, and your total becomes one hundred and sixty six.', 'फिर उसे सात वाली पर भेजिए। एक मिनट की देर से बस सात कम, और आपका जोड़ एक सौ छियासठ।'],
  ],
  split: [
    ['What if two want the same shop? You and Asha are both two lanes away from this six.', 'और अगर दो लोग एक ही दुकान चाहें? आप और आशा, दोनों इस छह वाली से दो गलियाँ दूर हैं।'],
    ['You both arrive in the second minute, so you both open it together in the third.', 'दोनों दूसरे मिनट में पहुँचते हैं, तो तीसरे मिनट में दोनों साथ खोलते हैं।'],
    ['The shop is worth one hundred and two. Since both opened it, each takes half, which is fifty one.', 'दुकान एक सौ दो पॉइंट की है। दोनों ने खोली, तो आधे-आधे, यानी हर एक को इक्यावन।'],
    ['And if Ravi also gets there in that minute, it is split three ways, thirty four each.', 'और अगर रवि भी उसी मिनट आ जाए, तो तीन हिस्से होंगे, हर एक को चौंतीस।'],
    ['This one gives one hundred and five, which does not split evenly. Each gets fifty two, and one point is wasted.', 'यह दुकान एक सौ पाँच देती है, जो बराबर नहीं बँटता। हर एक को बावन, और एक पॉइंट बेकार।'],
  ],
  late: [
    ['Here both of you want a seven shop. It is three lanes away for you, but just two for Asha.', 'यहाँ आप दोनों को सात वाली दुकान चाहिए। आपसे तीन गलियाँ दूर है, पर आशा से बस दो।'],
    ['By the second minute Asha has reached it, while your runner still has one lane to walk.', 'दूसरे मिनट में आशा पहुँच चुकी है, और आपके धावक की एक गली अभी बाकी है।'],
    ['In the third minute she opens it and takes all one hundred and nineteen. You were late, so you get nothing.', 'तीसरे मिनट में वह दुकान खोलकर पूरे एक सौ उन्नीस ले जाती है। आप देर से पहुँचे, तो कुछ नहीं मिला।'],
    ['Don’t feel bad. Your own points never go down, you only lost some time. Send your runner to another shop.', 'दुखी मत होइए। आपके पॉइंट कभी कम नहीं होते, सिर्फ़ समय गया। धावक को दूसरी दुकान पर भेज दीजिए।'],
  ],
  twice: [
    ['What if both your runners go to one shop? That is allowed, they never get in each other’s way.', 'और अगर आपके दोनों धावक एक ही दुकान पर जाएँ? जा सकते हैं, वे एक-दूसरे का रास्ता नहीं रोकते।'],
    ['They open it as a pair, but you do not get double. The shop pays just one time.', 'दोनों मिलकर खोलते हैं, पर पॉइंट दुगने नहीं मिलते। दुकान एक ही बार देती है।'],
    ['It is smarter to send them apart, one to the seven and the other to the six. You get two hundred and twenty one.', 'समझदारी यह है कि एक को सात वाली पर भेजें और दूसरे को छह वाली पर। तब दो सौ इक्कीस मिलते हैं।'],
  ],
  change: [
    ['Changed your mind? No problem. Even while the runners are walking, you can send them elsewhere in any minute.', 'मन बदल गया? कोई बात नहीं। धावक रास्ते में हों, तब भी किसी भी मिनट उन्हें कहीं और भेज सकते हैं।'],
    ['First touch that runner’s strip at the bottom. Here you have picked runner two.', 'पहले नीचे उस धावक की पट्टी छूइए। यहाँ आपने धावक दो को चुना है।'],
    ['Then just touch the new shop. The runner turns and heads for the other seven.', 'फिर नई दुकान को छूइए। धावक मुड़कर सात वाली दूसरी दुकान की ओर चल देता है।'],
    ['To cancel, touch that same shop once more, or press Stop. The runner then stands and waits.', 'आदेश हटाना हो, तो उसी दुकान को फिर छूइए, या रुको दबाइए। धावक वहीं रुककर इंतज़ार करता है।'],
    ['A small dot can also be chosen. No shop is there, so the runner simply goes and waits on it.', 'आप कोई छोटा गोला भी चुन सकते हैं। वहाँ दुकान नहीं है, तो धावक वहाँ जाकर बस रुकता है।'],
  ],
  time: [
    ['You get four seconds for each minute. If all are ready sooner, the game does not wait.', 'हर मिनट के लिए चार सेकंड मिलते हैं। सब पहले तैयार हो जाएँ, तो गेम रुकता नहीं।'],
    ['If you want your second runner to stay put, just press Done. With no order, it does not move.', 'दूसरे धावक को वहीं रखना है, तो बस हो गया दबाइए। बिना आदेश के वह नहीं हिलता।'],
    ['But if you give no order and do not press Done, the game picks a shop for that runner itself.', 'पर अगर न आदेश दिया और न हो गया दबाया, तो गेम खुद उस धावक को किसी दुकान पर भेज देता है।'],
    ['It can even send both runners to one shop, like here. So better decide on your own.', 'वह दोनों को एक ही दुकान पर भी भेज सकता है, जैसा यहाँ हुआ। इसलिए खुद ही चुनिए।'],
  ],
  end: [
    ['When twenty minutes are over, the market shuts. This three was never opened, so it gives points to no one.', 'बीस मिनट पूरे होते ही बाज़ार बंद। तीन वाली दुकान खुली ही नहीं, तो उसके पॉइंट किसी को नहीं।'],
    ['Usually one game has three markets. The room may also be set to play just one.', 'आम तौर पर एक गेम में तीन बाज़ार होते हैं। रूम में एक ही बाज़ार भी चुना जा सकता है।'],
  ],
  equal: [
    ['Now if points are equal. You and Asha both have six hundred and forty, so both of you are winners.', 'अब अगर पॉइंट बराबर हों। आपके और आशा के छह सौ चालीस हैं, तो आप दोनों जीते।'],
    ['Ravi scored less. Since two people share the top spot, he comes third, and nobody is second.', 'रवि के पॉइंट कम हैं। पहला स्थान दो लोगों का है, तो वह तीसरा है, दूसरा कोई नहीं।'],
  ],
  leave: [
    ['Now suppose someone goes away. Ravi, in green, has opened a seven shop and then quits.', 'अब मान लीजिए कोई बीच में चला जाए। हरे रंग वाला रवि सात वाली दुकान खोलकर गेम छोड़ देता है।'],
    ['His runners vanish from the map, but the shop he opened does not shut again.', 'उसके दोनों धावक नक़्शे से हट जाते हैं, पर उसकी खोली हुई दुकान खुली रहती है।'],
    ['His points remain, yet in the final ranking he is placed below everyone who stayed.', 'उसके पॉइंट बने रहते हैं, पर आख़िर में उसका नंबर रुकने वाले सब लोगों से नीचे होता है।'],
    ['And if Asha also quits, you are the only one left. The game stops right there and you win.', 'और अगर आशा भी चली जाए, तो सिर्फ़ आप बचे। गेम वहीं ख़त्म और आप जीत गए।'],
  ],
  players: [
    ['With two players there are ten shops. The map is equal for both, each gate has the same kind of roads.', 'दो खिलाड़ी हों तो दस दुकानें होती हैं। नक़्शा बराबरी का है, हर फाटक से एक जैसे रास्ते हैं।'],
    ['With three players there are twelve shops, and every player gets a gate and two runners.', 'तीन खिलाड़ी हों तो बारह दुकानें, और हर एक को एक फाटक और दो धावक।'],
    ['With four there are fourteen shops. That means each person has fewer to grab.', 'चार खिलाड़ी हों तो चौदह दुकानें। यानी हर एक के हिस्से में कम आती हैं।'],
    ['Even with five there are just fourteen, so the big number shops get taken very quickly.', 'पाँच खिलाड़ी हों तब भी चौदह ही, इसलिए बड़े नंबर वाली दुकानें झटपट चली जाती हैं।'],
  ],
  team: [
    ['Now team play. You and Ravi are one team in one colour, and your points are counted together.', 'अब टीम वाला खेल। आप और रवि एक टीम हैं, रंग भी एक, और दोनों के पॉइंट साथ जुड़ते हैं।'],
    ['If you both open the same shop, your team gets the full amount, but just once. Here it adds up to two hundred and twenty eight.', 'आप दोनों एक ही दुकान खोलें, तो पूरे पॉइंट टीम को, पर एक ही बार। यहाँ जोड़ दो सौ अट्ठाईस है।'],
    ['But if you and Asha open one together, you are rivals, so it is halved between the teams. Fifty one each.', 'पर आप और आशा साथ खोलें, तो दोनों टीमों में आधा-आधा बँटता है। हर टीम को इक्यावन।'],
    ['Ravi’s plans are hidden from you, so take care that you both do not rush to one shop.', 'रवि के आदेश आपको नहीं दिखते, इसलिए ध्यान रखिए कि दोनों एक ही दुकान पर न भागें।'],
    ['If Ravi quits, you carry on by yourself, and the points he earned still belong to your team.', 'रवि चला जाए, तो आप अकेले खेलते हैं, और उसके कमाए पॉइंट आपकी टीम में ही रहते हैं।'],
  ],
  setup: [
    ['There is also an option called Setup stalls. With it, nearly one shop in three is marked times two.', 'एक और विकल्प है, तैयारी वाली दुकानें। इसमें लगभग हर तीन में से एक दुकान पर दो गुना लिखा होता है।'],
    ['Such a shop needs two minutes of work instead of one. Your runner has done only the first.', 'ऐसी दुकान खोलने में एक नहीं, दो मिनट लगते हैं। आपके धावक ने अभी पहला मिनट पूरा किया है।'],
    ['One more minute and it opens, paying twice as much. So you get one hundred and ninety two.', 'एक मिनट और, और दुकान खुलकर दुगने पॉइंट देती है। यानी एक सौ बानवे।'],
  ],
  away: [
    ['Careful here. Your runner is halfway through a times two shop, with one minute still to go.', 'यहाँ सावधान रहिए। आपका धावक दो गुना वाली दुकान पर आधा काम कर चुका है, एक मिनट बाकी है।'],
    ['If you pull it away to the three shop now, the work already done is lost.', 'अभी उसे तीन वाली दुकान पर भेज दिया, तो किया हुआ काम बेकार हो जाता है।'],
    ['When it comes back, it has to start over and work the full two minutes.', 'वापस आने पर उसे शुरू से पूरे दो मिनट काम करना पड़ता है।'],
    ['So the shop opens late, in minute seven, and gives one hundred and fifty six instead of one hundred and ninety two.', 'तो दुकान देर से, सातवें मिनट में खुलती है, और एक सौ बानवे की जगह एक सौ छप्पन ही देती है।'],
  ],
  race: [
    ['Now a race. You have already worked one minute on this shop when Asha arrives and starts too.', 'अब एक दौड़। आप इस दुकान पर एक मिनट काम कर चुके हैं, तभी आशा आकर काम शुरू करती है।'],
    ['You finish before her, so all one hundred and ninety two are yours, and her effort goes to waste.', 'आपका काम पहले पूरा होता है, तो पूरे एक सौ बानवे आपके, और आशा की मेहनत बेकार।'],
    ['Had you both started together, you would finish together and get ninety six each.', 'अगर दोनों एक साथ शुरू करते, तो साथ पूरा करते और छियानवे-छियानवे पाते।'],
  ],
};
export default talk;
