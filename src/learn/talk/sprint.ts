// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Sadak Sprint together. The red car is yours. After a count of three, two, one, everyone starts.', 'नमस्ते! चलिए, सड़क स्प्रिंट खेलना सीखते हैं। लाल गाड़ी आपकी है। तीन, दो, एक के बाद सब चल पड़ते हैं।'],
    ['There are no turns here. Everybody drives on one road at the same time.', 'यहाँ बारी नहीं होती। सब एक ही सड़क पर, एक ही समय पर गाड़ी चलाते हैं।'],
    ['Each car carries a number that shows its place. Yours says you are second right now.', 'हर गाड़ी पर एक नंबर है जो उसकी जगह बताता है। अभी आप दूसरे नंबर पर हैं।'],
    ['This long line shows the whole race, from start to finish. The mark with the gold ring is you.', 'यह लंबी लाइन पूरी रेस दिखाती है, शुरू से अंत तक। सुनहरे घेरे वाला निशान आप हैं।'],
    ['Whoever crosses the finish line first wins. That is you here!', 'जो सबसे पहले आख़िरी लाइन पार करे, वही जीतता है। यहाँ वह आप हैं!'],
  ],
  lane: [
    ['Now steering. The road has three lanes, and a cone is sitting in yours. Move away from it!', 'अब गाड़ी मोड़ना। सड़क पर तीन लेन हैं, और आपकी लेन में एक कोन है। उससे हट जाइए!'],
    ['Just tap the side of the road you want to go to. The car shifts one lane that way.', 'सड़क पर जिस तरफ़ जाना हो, उधर टैप कीजिए। गाड़ी एक लेन उधर खिसक जाती है।'],
    ['Need to cross two lanes? Then tap two times.', 'दो लेन पार जाना है? तो दो बार टैप कीजिए।'],
    ['Every row leaves at least one lane open. So look ahead and get there in good time.', 'हर कतार में कम से कम एक लेन खुली रहती है। इसलिए आगे देखिए और समय पर वहाँ पहुँच जाइए।'],
  ],
  gas: [
    ['Now speed. The car moves on its own at one hundred fifteen, without you pressing anything.', 'अब रफ़्तार। गाड़ी बिना कुछ दबाए, अपने आप एक सौ पंद्रह की रफ़्तार से चलती है।'],
    ['Keep Gas held down and it speeds up. In two seconds you reach one hundred seventy three.', 'गैस दबाकर रखिए, गाड़ी तेज़ होती जाती है। दो सेकंड में आप एक सौ तिहत्तर पर पहुँच जाते हैं।'],
    ['Each second you now cover forty eight metres and Asha only thirty two. So you leave her behind.', 'अब हर सेकंड में आप अड़तालीस मीटर चलते हैं और आशा बस बत्तीस। इसलिए आप उससे आगे निकल जाते हैं।'],
    ['Take your finger off Gas, and one second later you are down to one hundred fifteen again.', 'गैस से उँगली हटाइए, और एक सेकंड बाद रफ़्तार फिर एक सौ पंद्रह हो जाती है।'],
  ],
  cone: [
    ['What happens in a crash? You and Asha are both doing one hundred seventy three, and a cone is in your lane.', 'टक्कर हो तो क्या होता है? आप और आशा एक सौ तिहत्तर पर हैं, और आपकी लेन में कोन है।'],
    ['You hit it, and only three parts in ten of your speed stay. Now you are at just fifty two.', 'आप उससे टकरा गए, और रफ़्तार के दस में से तीन हिस्से ही बचे। अब आप बस बावन पर हैं।'],
    ['Hold Gas and in three seconds you are fast again. But by then Asha is forty two metres ahead.', 'गैस दबाइए, तो तीन सेकंड में रफ़्तार लौट आती है। पर तब तक आशा बयालीस मीटर आगे होती है।'],
  ],
  pit: [
    ['A hole is even worse than a cone. Here is one on the road.', 'कोन से भी बुरा है गड्ढा। देखिए, सड़क पर यह रहा।'],
    ['You drive into it, and just two parts in ten of your speed stay. You drop to thirty five.', 'आप गड्ढे में जाते हैं, और रफ़्तार के दस में से दो हिस्से ही बचते हैं। आप पैंतीस पर आ गए।'],
    ['By the time you are fast again, Asha leads by fifty three metres. A cone only costs forty two.', 'जब तक रफ़्तार लौटे, आशा तिरपन मीटर आगे होती है। कोन से बयालीस मीटर का ही नुकसान होता।'],
    ['Say a hole is right ahead, and the empty lane is too far to reach. What would you do?', 'मान लीजिए सामने गड्ढा है, और ख़ाली लेन तक पहुँच नहीं सकते। तब क्या करेंगे?'],
    ['Choose the cone. It takes away less speed than the hole does.', 'कोन को चुनिए। उसमें गड्ढे से कम रफ़्तार जाती है।'],
  ],
  oil: [
    ['Next is oil. There is oil in your lane, with a cone just behind it.', 'अब तेल की बात। आपकी लेन में तेल फैला है, और उसके ठीक बाद एक कोन है।'],
    ['Four parts in ten of your speed stay, and on top of that your car spins for a second.', 'रफ़्तार के दस में से चार हिस्से बचते हैं, और ऊपर से गाड़ी एक सेकंड तक घूमती है।'],
    ['While spinning, tapping will not change lanes and Gas will not work. The car just picks up slowly by itself.', 'घूमते समय टैप से लेन नहीं बदलती और गैस काम नहीं करती। गाड़ी बस धीरे-धीरे अपने आप तेज़ होती है।'],
    ['So you crash into the cone as well. That is why oil is nasty when something follows it.', 'इसलिए आप कोन से भी टकरा जाते हैं। तभी तो तेल के पीछे कुछ हो, तो तेल बहुत भारी पड़ता है।'],
  ],
  late: [
    ['When should you move? The cone is still far off, so this is a good moment.', 'लेन कब बदलें? कोन अभी दूर है, तो यही सही समय है।'],
    ['You tap in good time, slide past the cone, and keep all your speed.', 'आप समय रहते टैप करते हैं, कोन से बच निकलते हैं, और पूरी रफ़्तार बनी रहती है।'],
    ['Now the cone is almost touching you, and only now do you tap.', 'अब कोन बिल्कुल सामने आ चुका है, और आप अभी जाकर टैप करते हैं।'],
    ['Changing lanes takes a moment. Part of your car is still in the old lane, so you hit it.', 'लेन बदलने में थोड़ा समय लगता है। गाड़ी का आधा हिस्सा पुरानी लेन में रह गया, तो टक्कर हो गई।'],
  ],
  ghost: [
    ['What about other cars? Asha is ahead of you in your lane, and you are faster than her.', 'दूसरी गाड़ियों का क्या? आशा आपकी ही लेन में आगे है, और आप उससे तेज़ हैं।'],
    ['You simply pass through her car. No player can bump you or stand in your way.', 'आप उसकी गाड़ी के आर-पार निकल जाते हैं। कोई खिलाड़ी न धक्का दे सकता है, न रास्ता रोक सकता है।'],
    ['No speed is lost here. Only cones, holes and oil can slow you down.', 'इसमें किसी की रफ़्तार नहीं घटती। धीमा सिर्फ़ कोन, गड्ढे और तेल करते हैं।'],
  ],
  start: [
    ['Where does everyone begin? With two players, one car starts on each side of the road.', 'शुरू में कौन कहाँ होता है? दो खिलाड़ी हों, तो सड़क के दोनों किनारों पर एक-एक गाड़ी।'],
    ['With three players, each lane gets one car.', 'तीन खिलाड़ी हों, तो हर लेन में एक गाड़ी।'],
    ['With four, two cars sit together in the middle lane. No worry, cars never crash into each other.', 'चार हों, तो बीच की लेन में दो गाड़ियाँ साथ रहती हैं। चिंता नहीं, गाड़ियाँ आपस में नहीं टकरातीं।'],
    ['Everyone waits on the same start line, and nobody can sneak off early.', 'सब एक ही शुरुआती लाइन पर खड़े होते हैं, और कोई पहले नहीं निकल सकता।'],
  ],
  end: [
    ['How does a race close? Asha reaches the line first and wins. The others now get fifteen seconds.', 'रेस कैसे ख़त्म होती है? आशा पहले लाइन पर पहुँचकर जीत गई। अब बाकी सबको पंद्रह सेकंड मिलते हैं।'],
    ['You make it across within that time, so you take second place.', 'आप उस समय के अंदर पार कर लेते हैं, तो आप दूसरे नंबर पर आए।'],
    ['After you have crossed, you are free to leave. Your place stays yours.', 'लाइन पार करने के बाद आप जा सकते हैं। आपकी जगह आपकी ही रहती है।'],
    ['Time is up, and Ravi and Meera never reached the line. Whoever drove farther is ranked higher.', 'समय पूरा हो गया, और रवि और मीरा लाइन तक नहीं पहुँचे। जो ज़्यादा दूर गया, वह ऊपर गिना जाता है।'],
    ['If the only cars left driving are computer players, the race closes immediately.', 'अगर सिर्फ़ कंप्यूटर वाले खिलाड़ी ही चला रहे हों, तो रेस उसी वक़्त ख़त्म हो जाती है।'],
  ],
  tie: [
    ['Now a photo finish. You and Asha reach the line at exactly the same moment.', 'अब बराबरी वाला मामला। आप और आशा ठीक एक ही पल में लाइन पर पहुँचते हैं।'],
    ['Equal time means equal place. You are both first, and you both win.', 'समय बराबर तो जगह भी बराबर। दोनों पहले नंबर पर, और दोनों जीते।'],
    ['Ravi arrives next. Two cars beat him, so he is third, not second.', 'उसके बाद रवि आता है। दो गाड़ियाँ उससे आगे थीं, इसलिए वह तीसरा है, दूसरा नहीं।'],
    ['The same goes if time runs out: cars that covered equal metres share a place.', 'समय ख़त्म होने पर भी यही बात है। बराबर मीटर चलने वालों की जगह भी बराबर।'],
  ],
  leave: [
    ['What if someone quits? Ravi leaves, his car halts right there, and the rest keep driving.', 'कोई रेस छोड़ दे तो? रवि चला जाता है, उसकी गाड़ी वहीं रुक जाती है, और बाकी चलते रहते हैं।'],
    ['Quitters are placed last. Meera quit after Ravi did, so she ranks above him.', 'छोड़ने वाले सबसे पीछे गिने जाते हैं। मीरा ने रवि के बाद छोड़ा, इसलिए वह उससे ऊपर है।'],
    ['If all the others walk out, the race stops at once and you are the winner.', 'अगर बाकी सब चले जाएँ, तो रेस तुरंत रुक जाती है और आप जीत जाते हैं।'],
    ['But when the host throws out the last other player, there is no winner.', 'पर अगर होस्ट आख़िरी दूसरे खिलाड़ी को निकाल दे, तो कोई विजेता नहीं होता।'],
    ['Lost your internet? The car drives itself till you return. After ninety seconds, or sixty in coin games, you are out.', 'इंटरनेट गया? लौटने तक गाड़ी ख़ुद चलती है। नब्बे सेकंड, या सिक्कों वाले गेम में साठ सेकंड बाद आप बाहर।'],
  ],
  room: [
    ['The room has settings. A Short race lasts around forty five seconds, Normal one minute, and Long ninety seconds.', 'रूम में कुछ सेटिंग हैं। छोटी रेस करीब पैंतालीस सेकंड, नॉर्मल एक मिनट, और लंबी नब्बे सेकंड चलती है।'],
    ['On a Busy road the rows come closer together, so you get less time to get out of the way.', 'भीड़ वाली सड़क पर कतारें पास-पास आती हैं, इसलिए हटने के लिए कम समय मिलता है।'],
    ['You can also pick the race type. Super powers puts cans on the road and gives you extra buttons.', 'रेस का तरीका भी चुनते हैं। सुपर पावर में सड़क पर कैन आते हैं और कुछ बटन ज़्यादा मिलते हैं।'],
  ],
  cans: [
    ['Now the Super power race. Here there are cans on the road, which a Normal race never has.', 'अब सुपर पावर वाली रेस। इसमें सड़क पर कैन पड़े होते हैं, जो नॉर्मल रेस में नहीं होते।'],
    ['Just drive over a can to collect it. This one is a Shield, and it sits on your power button.', 'कैन लेने के लिए बस उसके ऊपर से गाड़ी निकालिए। यह शील्ड है, जो आपके पावर बटन पर आ जाती है।'],
    ['Shield, Jump and Turbo wait on the power button till you use them. Nitro fills your tank instead.', 'शील्ड, जंप और टर्बो इस्तेमाल तक पावर बटन पर रहते हैं। नाइट्रो सीधा टैंक में जाता है।'],
  ],
  nitro: [
    ['Let us look at Nitro. You begin with thirty in the tank, shown by the blue line.', 'अब नाइट्रो देखते हैं। शुरू में आपके टैंक में तीस होता है, जो नीली पट्टी दिखाती है।'],
    ['Each Nitro can adds forty. Thirty and forty make seventy.', 'हर नाइट्रो कैन चालीस जोड़ता है। तीस और चालीस हुए सत्तर।'],
    ['The tank stops at one hundred. So from the next can only thirty goes in.', 'टैंक में सौ से ज़्यादा नहीं आता। इसलिए अगले कैन से सिर्फ़ तीस ही भरता है।'],
    ['Hold Nitro and you hit two hundred two, the top speed. Each second of it uses forty.', 'नाइट्रो दबाए रखिए, तो दो सौ दो की सबसे तेज़ रफ़्तार मिलती है। हर सेकंड में चालीस ख़र्च होता है।'],
    ['Once the tank is empty the Nitro button does nothing, and you slow to one hundred fifteen. Find another can.', 'टैंक ख़ाली होने पर नाइट्रो काम नहीं करता, और रफ़्तार एक सौ पंद्रह पर आ जाती है। अगला कैन ढूँढिए।'],
  ],
  shield: [
    ['Next, the Shield. You are holding one, and there is a cone ahead.', 'अब शील्ड। आपके पास एक शील्ड है, और आगे एक कोन आ रहा है।'],
    ['Press the power button, and the Shield protects you for four seconds.', 'पावर बटन दबाइए, और शील्ड चार सेकंड तक आपको बचाती है।'],
    ['You run into the cone and keep your full speed. After that one hit the Shield is finished.', 'आप कोन से टकराते हैं, पर रफ़्तार पूरी रहती है। एक टक्कर के बाद शील्ड ख़त्म।'],
    ['If nothing hits you in those four seconds, the Shield is wasted. So do not press it too soon.', 'उन चार सेकंड में कोई टक्कर न हो, तो शील्ड बेकार गई। इसलिए बहुत जल्दी मत दबाइए।'],
  ],
  jump: [
    ['Now the Jump. A hole is very close, and you have a Jump ready.', 'अब जंप। गड्ढा बिल्कुल पास है, और आपके पास जंप तैयार है।'],
    ['Press the power button and the car flies for a second, safe from cones, holes and oil.', 'पावर बटन दबाइए, गाड़ी एक सेकंड के लिए उड़ती है। कोन, गड्ढे और तेल से बची रहती है।'],
    ['The catch is that you also sail over cans. So this Turbo is not picked up.', 'पर ध्यान रहे, आप कैन के ऊपर से भी उड़ जाते हैं। इसलिए यह टर्बो हाथ से निकल गया।'],
  ],
  turbo: [
    ['Turbo is next. You have one, and it is best used when the road ahead is clear.', 'अब टर्बो। आपके पास एक है, और इसे तब चलाना अच्छा है जब आगे सड़क ख़ाली हो।'],
    ['One press on the power button gives two seconds of top speed, and uses nothing from your tank.', 'पावर बटन दबाते ही दो सेकंड की पूरी रफ़्तार मिलती है, और टैंक से कुछ नहीं घटता।'],
  ],
  swap: [
    ['You can carry just one power. You hold a Shield, and a Jump is lying ahead.', 'पावर एक ही रख सकते हैं। आपके पास शील्ड है, और आगे सड़क पर जंप पड़ा है।'],
    ['If you drive over it, the Jump replaces your Shield. The newest one is always the one you keep.', 'आप उस पर से निकले, तो शील्ड की जगह जंप आ गया। हमेशा नई वाली पावर ही रहती है।'],
    ['Nitro does not count here. It goes into the tank, so your Jump stays with you.', 'नाइट्रो की बात अलग है। वह टैंक में जाता है, इसलिए आपका जंप साथ रहता है।'],
    ['Smart idea: use your Shield first and only then pick up the Jump. That way you enjoy both.', 'समझदारी यह है कि पहले शील्ड चलाइए, फिर जंप उठाइए। इस तरह दोनों काम आती हैं।'],
  ],
};
export default talk;
