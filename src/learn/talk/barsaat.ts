// Barsaat: what the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Barsaat together. This is an island. The number on a square tells you how high it is. Nine is a tall hill. One is low ground.', 'नमस्ते! चलिए, बरसात खेलना सीखते हैं। यह एक टापू है। हर ख़ाने का नंबर बताता है कि वह कितना ऊँचा है। नौ मतलब ऊँची पहाड़ी। एक मतलब नीची ज़मीन।'],
    ['All around it is the sea. The red side is your sea. The blue side belongs to Asha.', 'चारों तरफ़ समुद्र है। लाल वाला समुद्र आपका है, और नीला वाला आशा का।'],
    ['After every round it rains on the whole island. Water always runs down, to the lowest square beside it. It keeps going until it falls into a sea.', 'हर राउंड के बाद पूरे टापू पर बारिश होती है। पानी हमेशा नीचे बहता है, पास के सबसे नीचे ख़ाने में। और बहते-बहते किसी समुद्र में गिर जाता है।'],
    ['Now let’s count. Every square whose water ends in your sea gives you one point. Here it is eleven squares, so eleven points. That is the whole game: bring more water to your side.', 'अब गिनते हैं। जिस ख़ाने का पानी आपके समुद्र में गिरा, उसका एक पॉइंट आपका। यहाँ ग्यारह ख़ाने हैं, तो ग्यारह पॉइंट। बस यही खेल है, ज़्यादा से ज़्यादा पानी अपनी तरफ़ लाना।'],
  ],
  move: [
    ['So what do you do in a round? You pick one square, and one action for it. Everyone picks secretly, so nobody knows your plan.', 'तो एक राउंड में करना क्या है? एक ख़ाना चुनिए, और उसके लिए एक काम। सब लोग चुपके से चुनते हैं, तो आपकी चाल किसी को पता नहीं चलती।'],
    ['The first action is Khodo. That means dig. The square goes one lower. This one was four, now it is three.', 'पहला काम है, खोदो। इससे ख़ाना एक नीचे हो जाता है। यह चार था, अब तीन हो गया।'],
    ['The second is Mitti daalo. That means put mud. The square goes one higher. Four becomes five.', 'दूसरा काम है, मिट्टी डालो। इससे ख़ाना एक ऊँचा हो जाता है। चार से पाँच।'],
    ['The third is Baandh, a dam. It lifts the square by three at once. But you get only one dam in the whole game, so think before you use it.', 'तीसरा काम है, बाँध। इससे ख़ाना एक ही बार में तीन ऊँचा हो जाता है। लेकिन पूरे गेम में बाँध सिर्फ़ एक बार मिलता है, तो सोच-समझकर लगाइए।'],
    ['When you are sure, press Lock in. Once everybody is ready, all the actions happen together. And then comes the rain.', 'जब पक्का हो जाए, तो लॉक करो दबाइए। सब तैयार हो जाएँ, तो सबके काम एक साथ होते हैं। और फिर आती है बारिश।'],
  ],
  total: [
    ['Now let’s see how the points add up. In round one, eleven squares run to you, and fourteen run to Asha. She is a little ahead.', 'अब देखते हैं कि पॉइंट कैसे जुड़ते हैं। पहले राउंड में ग्यारह ख़ानों का पानी आपको मिला, और चौदह का आशा को। आशा थोड़ी आगे है।'],
    ['In round two you dug this square, so now thirteen squares run to you. Eleven and thirteen make twenty four. You are catching up.', 'दूसरे राउंड में आपने यह ख़ाना खोदा, तो अब तेरह ख़ाने आपके हैं। ग्यारह और तेरह, हो गए चौबीस। आप पास आ रहे हैं।'],
    ['In round three you dug it again. Now fifteen squares are yours. That makes thirty nine, and you have passed Asha!', 'तीसरे राउंड में आपने फिर खोदा। अब पंद्रह ख़ाने आपके। कुल हुए उनतालीस, और आप आशा से आगे निकल गए!'],
    ['This goes on for ten rounds. With four or five players it is eight rounds. At the end, the most points wins.', 'ऐसे दस राउंड चलते हैं। चार या पाँच खिलाड़ी हों, तो आठ राउंड। आख़िर में जिसके पॉइंट सबसे ज़्यादा, वही जीतेगा।'],
  ],
  dig: [
    ['Look at this river. It can go out on two sides. Asha’s side is three, and your side is four. Water takes the lower way, so right now all of it goes to Asha.', 'इस नदी को देखिए। यह दो तरफ़ जा सकती है। आशा की तरफ़ तीन है, और आपकी तरफ़ चार। पानी नीचे वाला रास्ता लेता है, तो अभी पूरी नदी आशा के पास जा रही है।'],
    ['So dig your side. Four becomes three. Now both sides are equal, and you share the river. It has four squares, so half of it is two more points for you.', 'तो अपनी तरफ़ खोदिए। चार से तीन। अब दोनों तरफ़ बराबर हैं, तो नदी आधी-आधी बँट गई। नदी में चार ख़ाने हैं, तो आधे यानी दो पॉइंट और आपके।'],
    ['Dig once more. Three becomes two. Now your side is lower, so the whole river comes to you. You had eleven points. Now you get fifteen in every rain, until someone turns it back.', 'एक बार और खोदिए। तीन से दो। अब आपकी तरफ़ नीची है, तो पूरी नदी आपकी। पहले ग्यारह मिलते थे। अब हर बारिश में पंद्रह मिलेंगे, जब तक कोई इसे वापस न मोड़ दे।'],
  ],
  pile: [
    ['There is a second way to win a river. Here both sides are three, so you and Asha get half each.', 'नदी जीतने का एक और तरीक़ा है। यहाँ दोनों तरफ़ तीन है, तो आपको और आशा को आधी-आधी मिल रही है।'],
    ['This time don’t dig. Put mud on Asha’s side. Three becomes four. Her side is higher now, so all the water turns to you. That is fifteen points.', 'इस बार खोदना नहीं है। आशा की तरफ़ मिट्टी डालिए। तीन से चार। अब उसकी तरफ़ ऊँची हो गई, तो सारा पानी आपकी तरफ़ मुड़ गया। पूरे पंद्रह पॉइंट।'],
    ['So remember the two ways. Make your own side lower, or make the other side higher.', 'तो दो तरीक़े याद रखिए। या तो अपनी तरफ़ नीची कीजिए, या सामने वाली तरफ़ ऊँची।'],
  ],
  dam: [
    ['Here is the same river again. Asha’s side is three, and yours is four. If you dig once, you get only half of it.', 'फिर वही नदी। आशा की तरफ़ तीन है, आपकी तरफ़ चार। एक बार खोदेंगे, तो सिर्फ़ आधी मिलेगी।'],
    ['Now use your dam on her side. Three becomes six. That is a high wall, and the whole river turns to you in just one move.', 'अब आशा की तरफ़ अपना बाँध लगाइए। तीन से सीधे छह। इतनी ऊँची दीवार, कि पूरी नदी एक ही चाल में आपकी तरफ़ मुड़ गई।'],
    ['But remember, you have only one dam in the whole game. So keep it for a big river.', 'लेकिन याद रहे, पूरे गेम में बाँध एक ही है। इसलिए उसे किसी बड़ी नदी के लिए बचाकर रखिए।'],
  ],
  lose: [
    ['Others can take your river too. Right now it is yours, and every rain gives you fifteen points.', 'दूसरे भी आपकी नदी छीन सकते हैं। अभी यह आपकी है, और हर बारिश में पंद्रह पॉइंट मिल रहे हैं।'],
    ['Then Asha builds a dam on your side. Two becomes five. The river turns away and goes to her. Now you get only eleven.', 'तभी आशा आपकी तरफ़ बाँध बना देती है। दो से पाँच। नदी मुड़कर उसके पास चली गई। अब आपको सिर्फ़ ग्यारह मिलेंगे।'],
    ['Don’t worry. The points you already have are safe. You only get fewer in the next rains, until you turn the river back.', 'घबराइए मत। जो पॉइंट मिल चुके हैं, वे आपके ही रहेंगे। बस अगली बारिशों में कम मिलेंगे, जब तक आप नदी वापस न मोड़ लें।'],
  ],
  waste: [
    ['Some moves give you nothing. Look at the squares at the edge. Their water always falls straight into the sea beside them.', 'कुछ चालों से कुछ नहीं मिलता। किनारे के ख़ाने देखिए। उनका पानी हमेशा सीधे पास वाले समुद्र में गिरता है।'],
    ['So if you dig here, six becomes five, but no water turns. You got eleven points before, and you still get eleven. That move was wasted.', 'तो यहाँ खोदने पर छह से पाँच तो हो गया, लेकिन पानी नहीं मुड़ा। पहले भी ग्यारह मिलते थे, अब भी ग्यारह। यानी चाल बेकार गई।'],
    ['The game helps you here. Before you lock in, it shows the points you would get. The squares with a white ring are the ones that change sides.', 'इसमें गेम आपकी मदद करता है। लॉक करने से पहले ही दिखा देता है कि कितने पॉइंट मिलेंगे। जिन ख़ानों पर सफ़ेद घेरा है, वे पाला बदलेंगे।'],
  ],
  half: [
    ['Sometimes you will see half points. Here is why. Both sides are equal, so the water of these four squares splits in two. Half goes to you, and half to Asha.', 'कभी-कभी आधे पॉइंट दिखेंगे। वजह यह है। दोनों तरफ़ बराबर हैं, तो इन चार ख़ानों का पानी दो हिस्सों में बँट जाता है। आधा आपका, आधा आशा का।'],
    ['So each square gives half a point to you, and half a point to her. Four halves make two. Two points for each of you.', 'यानी हर ख़ाना आधा पॉइंट आपको देता है, और आधा आशा को। चार आधे मिलकर हुए दो। दोनों को दो-दो पॉइंट।'],
    ['If three ways are equal, each way gets one third. That is why you may see a number like twenty eight point three.', 'अगर तीन रास्ते बराबर हों, तो हर रास्ते को एक तिहाई मिलता है। इसीलिए कभी अट्ठाईस दशमलव तीन जैसा नंबर भी दिख सकता है।'],
  ],
  lake: [
    ['Now a special case. This square is three, and everything around it is higher. The water cannot get out, so it becomes a lake.', 'अब एक ख़ास बात। यह ख़ाना तीन है, और इसके चारों तरफ़ सब ऊँचा है। पानी बाहर नहीं निकल सकता, तो यहाँ तालाब बन गया।'],
    ['The lake fills up like a cup. When it is full, it runs over on its lowest side. Here that is the five just below it.', 'तालाब कप की तरह भरता है। भर जाने पर सबसे नीची तरफ़ से बाहर बहता है। यहाँ वह नीचे वाला पाँच है।'],
    ['So a lake counts for the sea where its water ends. Here the water goes to Asha, so the points are hers.', 'तो तालाब उसी के नाम गिना जाता है, जिसके समुद्र में उसका पानी पहुँचे। यहाँ पानी आशा के पास जाता है, तो पॉइंट भी आशा के।'],
  ],
  same: [
    ['What if two players pick the same square? Say you dig here, and Asha puts mud on the very same square.', 'अगर दो लोग एक ही ख़ाना चुन लें, तो? मान लीजिए आप यहाँ खोदते हैं, और आशा इसी ख़ाने पर मिट्टी डालती है।'],
    ['Then both count. One down and one up, so it stays at four.', 'तो दोनों काम गिने जाते हैं। एक नीचे, एक ऊपर। यानी ख़ाना चार ही रहा।'],
    ['And if you both dig it, it goes down by two. Four becomes two.', 'और अगर दोनों ने खोदा, तो ख़ाना दो नीचे जाएगा। चार से दो।'],
  ],
  rock: [
    ['Do you see the small dots on this square? They show how many times it was changed. This one was changed two times.', 'इस ख़ाने पर छोटे बिंदु दिख रहे हैं? ये बताते हैं कि यह कितनी बार बदला है। यह दो बार बदल चुका है।'],
    ['At the third change it turns to rock. After that, nobody can change it any more.', 'तीसरी बार बदलते ही यह पत्थर बन जाता है। इसके बाद इसे कोई नहीं बदल सकता।'],
    ['So here is a trick. On your river, make the third change yourself. Then nobody can block it there.', 'तो एक काम की चाल। अपनी नदी पर तीसरा बदलाव ख़ुद कीजिए। फिर वहाँ उसे कोई नहीं रोक सकता।'],
  ],
  limits: [['The lowest a square can go is zero, and the highest is nine. So if you put mud on a nine, nothing happens.', 'कोई ख़ाना शून्य से नीचे नहीं जाता, और नौ से ऊपर नहीं जाता। तो नौ वाले ख़ाने पर मिट्टी डालने से कुछ नहीं होगा।']],
  time: [['You get twenty seconds in every round. If you do not lock in, the game makes a simple move for you. So don’t wait too long.', 'हर राउंड में बीस सेकंड मिलते हैं। अगर आपने लॉक नहीं किया, तो गेम आपके लिए एक सीधी-सी चाल चल देता है। तो ज़्यादा देर मत कीजिए।']],
  seas: [
    ['With two players, each of you has two seas. Both of yours count.', 'दो खिलाड़ी हों, तो हर एक के दो समुद्र होते हैं। आपके दोनों समुद्र गिने जाते हैं।'],
    ['With three, four or five players, everyone has one sea, and the island is bigger.', 'तीन, चार या पाँच खिलाड़ी हों, तो हर एक का एक समुद्र होता है। और टापू भी बड़ा हो जाता है।'],
    ['When you play two against two, partners have the same colour, and their points are added together.', 'दो बनाम दो खेलें, तो पार्टनर का रंग एक ही होता है, और दोनों के पॉइंट जुड़ते हैं।'],
  ],
  end: [
    ['After the last rain, the most points wins. Here you have one hundred and thirty two, and Asha has one hundred and eighteen. You win!', 'आख़िरी बारिश के बाद जिसके पॉइंट सबसे ज़्यादा, वही जीतता है। यहाँ आपके एक सौ बत्तीस हैं, और आशा के एक सौ अठारह। आप जीत गए!'],
    ['If the points are equal, you share the place.', 'पॉइंट बराबर हों, तो दोनों की जगह भी बराबर।'],
    ['And if a player leaves, their sea stays on the board, but they get no more points.', 'और अगर कोई बीच में चला जाए, तो उसका समुद्र बोर्ड पर रहता है, लेकिन उसे और पॉइंट नहीं मिलते।'],
  ],
  farm: [
    ['This game has a second mode, called Baandh. Here the red squares are your fields, and the blue ones are Asha’s.', 'इस गेम का एक दूसरा मोड भी है, बाँध। इसमें लाल ख़ाने आपके खेत हैं, और नीले ख़ाने आशा के।'],
    ['Now you want to keep the water. It runs off at the edge, and stays only where everything around it is higher. Look, your water is running out here.', 'यहाँ पानी को रोकना है। पानी किनारे से बह जाता है। वह वहीं रुकता है, जहाँ चारों तरफ़ ऊँचा हो। देखिए, आपका पानी यहाँ से निकल रहा है।'],
    ['Your lowest wall is two, and your fields are one. So the water is one deep on each field. Three fields with one each make three.', 'आपकी सबसे नीची दीवार दो है, और खेत एक पर हैं। तो हर खेत में एक जितना पानी रुकता है। तीन खेत, एक-एक पानी, कुल तीन।'],
    ['Drop a mud block on that low wall. Two becomes three. Now the water is two deep on every field. Three fields with two each make six.', 'उस नीची दीवार पर मिट्टी का एक ब्लॉक डालिए। दो से तीन। अब हर खेत में पानी दो गहरा है। तीन खेत, दो-दो पानी, कुल छह।'],
  ],
  spoil: [
    ['But others can spoil your water. Right now your three fields hold six.', 'लेकिन दूसरे आपका पानी घटा भी सकते हैं। अभी आपके तीन खेतों में छह पानी है।'],
    ['Asha drops a block on your field. The ground goes up from one to two, so there is less room for water. Now you have only five.', 'आशा आपके खेत पर ही एक ब्लॉक डाल देती है। ज़मीन एक से दो हो गई, तो पानी की जगह कम बची। अब सिर्फ़ पाँच।'],
  ],
  monsoon: [
    ['In this mode points come only three times. After round three, the first monsoon counts the water on your fields. You hold six, so you get six points.', 'इस मोड में पॉइंट सिर्फ़ तीन बार मिलते हैं। तीसरे राउंड के बाद पहली बारिश आपके खेतों का पानी गिनती है। छह पानी, तो छह पॉइंट।'],
    ['After round six it counts double. Two times six is twelve. Together you now have eighteen.', 'छठे राउंड के बाद यह दोगुना गिना जाता है। छह का दोगुना बारह। मिलाकर अब हुए अठारह।'],
    ['After round eight, the last one, it counts three times. That is eighteen more, so you have thirty six. The most points wins.', 'आठवें राउंड के बाद, आख़िरी बार, यह तीन गुना गिना जाता है। अठारह और मिले, कुल छत्तीस। जिसके पॉइंट सबसे ज़्यादा, वही जीता।'],
  ],
  fields: [
    ['At the start everyone picks fields, one by one. Three each, or two each with five players. Low squares are good, because they hold more water.', 'शुरू में सब बारी-बारी अपने खेत चुनते हैं। तीन-तीन, या पाँच खिलाड़ी हों तो दो-दो। नीचे वाले ख़ाने अच्छे हैं, उनमें ज़्यादा पानी रुकता है।'],
    ['Then in every round you secretly drop two mud blocks. You can even put both on the same square.', 'फिर हर राउंड में आप चुपके से मिट्टी के दो ब्लॉक डालते हैं। चाहें तो दोनों एक ही ख़ाने पर डाल दीजिए।'],
    ['The player in last place drops three blocks. So nobody is out of the game early.', 'जो सबसे पीछे है, वह तीन ब्लॉक डालता है। ताकि कोई जल्दी बाहर न हो जाए।'],
  ],
};
export default talk;
