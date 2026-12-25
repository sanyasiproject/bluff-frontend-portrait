// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Hawa Ka Rukh together. The circles are villages. Each number says how many points that village gives.', 'नमस्ते! चलिए, हवा का रुख़ खेलना सीखते हैं। ये गोले गाँव हैं। नंबर बताता है कि वह गाँव कितने पॉइंट देता है।'],
    ['The red balloon is you. See the dashed box? It is how far you reach, two squares on every side.', 'लाल गुब्बारा आपका है। टूटी लाइन का डिब्बा देखिए। यही आपकी पहुँच है, हर तरफ़ दो ख़ाने।'],
    ['This village is inside your box, and no one is closer. So the ring turns red and you get three points.', 'यह गाँव आपके डिब्बे में है और कोई ज़्यादा पास नहीं। इसलिए घेरा लाल हो गया और आपको तीन पॉइंट मिले।'],
    ['Points come after every round. You moved, but you are still close. So three more, and three and three make six.', 'पॉइंट हर राउंड के बाद मिलते हैं। आप आगे उड़े, पर अब भी पास हैं। तो तीन और, तीन और तीन हुए छह।'],
  ],
  winds: [
    ['Now, the wind. You cannot steer a balloon, the wind carries it. There are three heights, and each has its own wind.', 'अब हवा की बात। गुब्बारा आप मोड़ नहीं सकते, हवा ही ले जाती है। तीन ऊँचाइयाँ हैं, और हर एक की अपनी हवा है।'],
    ['Up high the wind is fast. It pushes to the right, one or two squares. A long arrow means two.', 'ऊपर हवा तेज़ है। वह दाईं तरफ़ एक या दो ख़ाने ले जाती है। लंबा तीर मतलब दो ख़ाने।'],
    ['The middle wind goes slanting. It takes you one square sideways and one square up or down.', 'बीच की हवा तिरछी चलती है। वह एक ख़ाना बग़ल में और एक ख़ाना ऊपर या नीचे ले जाती है।'],
    ['The low wind is slow, just one square. It circles around a village, so you can stay close to it.', 'नीची हवा धीमी है, बस एक ख़ाना। वह गाँव के चारों ओर घूमती है, तो आप गाँव के पास बने रहते हैं।'],
    ['The letter on a balloon tells its height. Aitch means high, em means middle, and el means low.', 'गुब्बारे पर लिखा अक्षर उसकी ऊँचाई बताता है। एच मतलब ऊँची, एम मतलब बीच, और एल मतलब नीची।'],
  ],
  move: [
    ['What do you do in a round? Your balloon is in the middle. You choose Up, Hold or Down.', 'राउंड में करना क्या है? आपका गुब्बारा बीच में है। आप चुनते हैं, ऊपर, वहीं या नीचे।'],
    ['Change height and you get a different wind. The gold marks show where each choice will take you.', 'ऊँचाई बदलिए तो हवा भी बदल जाती है। सुनहरे निशान बताते हैं कि हर चुनाव आपको कहाँ ले जाएगा।'],
    ['Say you tap Up, into the high wind. The full gold mark shows the spot where you will land.', 'मान लीजिए आपने ऊपर टैप किया, यानी ऊँची हवा। भरा हुआ सुनहरा निशान वह जगह है जहाँ आप पहुँचेंगे।'],
    ['Then tap Lock in. When everyone is ready, all the balloons fly together.', 'फिर लॉक करो पर टैप कीजिए। जब सब तैयार हो जाते हैं, तो सारे गुब्बारे एक साथ उड़ते हैं।'],
    ['Now you are near the village, so three points. After twelve rounds, whoever has the most points wins.', 'अब आप गाँव के पास हैं, तो तीन पॉइंट। बारह राउंड के बाद जिसके सबसे ज़्यादा पॉइंट, वह जीतता है।'],
  ],
  balloons: [
    ['What if you have more balloons? You get two or three, and you pick a height for each one.', 'अगर गुब्बारे ज़्यादा हों तो? आपके पास दो या तीन गुब्बारे हैं, और हर एक की ऊँचाई आप चुनते हैं।'],
    ['The white ring shows which balloon you are choosing for. This one is going Up.', 'सफ़ेद घेरा बताता है कि अभी किस गुब्बारे के लिए चुन रहे हैं। यह वाला ऊपर जाएगा।'],
    ['Now tap your other balloon. The buttons now work for this one.', 'अब अपने दूसरे गुब्बारे पर टैप कीजिए। अब बटन इसी के लिए काम करेंगे।'],
    ['This one goes Down. The low wind will carry it closer to the village worth two points.', 'इसे नीचे भेजिए। नीची हवा इसे दो पॉइंट वाले गाँव के और पास ले जाएगी।'],
    ['Tap Lock in and both fly. Both villages pay you, three and two make five.', 'लॉक करो पर टैप करते ही दोनों उड़े। दोनों गाँवों ने पॉइंट दिए, तीन और दो हुए पाँच।'],
  ],
  total: [
    ['Now the points. They keep adding up. You and Asha both begin at zero. Let us watch three rounds.', 'अब पॉइंट देखें। वे जुड़ते जाते हैं। आप और आशा दोनों ज़ीरो से शुरू करते हैं। चलिए, तीन राउंड देखते हैं।'],
    ['In round one, you land near the village worth three, so you get three. Asha is near the two.', 'पहले राउंड में आप तीन वाले गाँव के पास पहुँचे, तो तीन पॉइंट। आशा दो वाले के पास है।'],
    ['Round two. You both moved but stayed near the same villages. So the same points again, you have six and she has four.', 'दूसरा राउंड। दोनों उड़े पर उन्हीं गाँवों के पास रहे। तो फिर उतने ही पॉइंट, आपके छह और उसके चार।'],
    ['Round three. The wind took you to the two, so you reach eight. Asha is at the three now, and reaches seven.', 'तीसरा राउंड। हवा आपको दो वाले गाँव ले गई, तो आपके आठ। आशा अब तीन वाले पर है, उसके सात।'],
    ['The game has twelve rounds. At the end, the one with the most points wins.', 'खेल में बारह राउंड हैं। आख़िर में जिसके सबसे ज़्यादा पॉइंट, वही जीतता है।'],
  ],
  more: [
    ['Can one round pay more? Yes. Two villages inside one box both pay you, three and two make five.', 'एक राउंड में ज़्यादा पॉइंट? हाँ। एक डिब्बे में दो गाँव हों तो दोनों देते हैं, तीन और दो पाँच।'],
    ['Or two balloons can each sit near a different village. Then three and one make four.', 'या आपके दो गुब्बारे अलग-अलग गाँव के पास हों। तब तीन और एक हुए चार।'],
    ['But if both your balloons are near the same village, it pays just once. You get three, not three twice.', 'पर अगर आपके दोनों गुब्बारे एक ही गाँव के पास हैं, तो वह एक ही बार देता है। तीन ही, दो बार तीन नहीं।'],
  ],
  stay: [
    ['Found a good village? To stay near it, go Down into the low wind.', 'अच्छा गाँव मिल गया? उसके पास टिकना है तो नीचे जाइए, नीची हवा में।'],
    ['The low wind is slow and circles the village. So you stay close and get three points.', 'नीची हवा धीमी है और गाँव के चारों ओर घूमती है। तो आप पास रहे और तीन पॉइंट मिले।'],
    ['Now just choose Hold. The wind turns you around the village, and you get three more, making six.', 'अब बस वहीं चुनिए। हवा आपको गाँव के आसपास घुमाती है, और तीन और मिलकर छह हो गए।'],
    ['Three again, so now nine. Rush there with the high wind, then stay with the low wind.', 'फिर तीन, अब नौ। तो ऊँची हवा से जल्दी पहुँचिए, फिर नीची हवा में टिके रहिए।'],
  ],
  near: [
    ['What if Asha is near too? Only the closest balloon gets the village’s points.', 'अगर आशा भी पास हो तो? गाँव के पॉइंट सिर्फ़ सबसे पास वाले गुब्बारे को मिलते हैं।'],
    ['You are one square away and Asha is two. You are closer, so the three points are yours.', 'आप एक ख़ाना दूर हैं और आशा दो। आप ज़्यादा पास हैं, इसलिए तीन पॉइंट आपके।'],
    ['Next round, you are both one square away. But Asha is straight, and you are at a slant.', 'अगले राउंड में दोनों एक ख़ाना दूर हैं। पर आशा सीधी तरफ़ है, और आप तिरछे।'],
    ['A slant is a bit longer than straight. So Asha is closer, the ring turns blue and she gets three.', 'तिरछा रास्ता सीधे से थोड़ा लंबा होता है। तो आशा ज़्यादा पास है, घेरा नीला हुआ और उसे तीन पॉइंट।'],
  ],
  jam: [
    ['And if it is a tie? Here you are two squares away, and so is Asha.', 'और बराबरी हो जाए तो? यहाँ आप दो ख़ाने दूर हैं, और आशा भी।'],
    ['When two are equally close, the village is blocked. The ring turns white and no one gets the three.', 'दोनों बराबर पास हों तो गाँव जाम हो जाता है। घेरा सफ़ेद हुआ और तीन पॉइंट किसी को नहीं मिले।'],
    ['Ravi is close too, but a bit farther than you two. So he gets nothing either.', 'रवि भी पास है, पर आप दोनों से थोड़ा दूर। इसलिए उसे भी कुछ नहीं मिलता।'],
    ['Even if you both sit on the same square, it is a tie. So nobody gets the points.', 'आप दोनों एक ही ख़ाने पर हों, तब भी बराबरी ही है। इसलिए किसी को पॉइंट नहीं।'],
    ['Here is a trick. If you cannot get closer than Asha, get just as close. Then she gets nothing.', 'एक तरकीब सुनिए। आशा से ज़्यादा पास न जा सकें, तो बराबर पास हो जाइए। फिर उसे कुछ नहीं मिलेगा।'],
  ],
  lose: [
    ['When do you get nothing? Right now you are high, one square from the village, so three points.', 'कुछ कब नहीं मिलता? अभी आप ऊँचाई पर हैं, गाँव से एक ख़ाना दूर, तो तीन पॉइंट।'],
    ['You stayed high and the fast wind carried you past. Three squares is too far, so nothing this round.', 'आप ऊँचे ही रहे और तेज़ हवा आगे ले गई। तीन ख़ाने बहुत दूर है, तो इस बार कुछ नहीं।'],
    ['Do not worry, your points are safe. They never go down. You just miss new ones.', 'घबराइए मत, मिले हुए पॉइंट आपके ही हैं। वे घटते नहीं। बस नए नहीं मिलते।'],
  ],
  pick: [
    ['See the number on a button? It is what you would get this round if everyone else holds.', 'बटन पर नंबर देखिए। बाक़ी सब वहीं रहें, तो इस राउंड में आपको इतने पॉइंट मिलेंगे।'],
    ['Up shows plus three, the biggest one. So you tap Up and then lock in.', 'ऊपर वाले बटन पर तीन लिखा है, जो सबसे ज़्यादा है। तो आप ऊपर चुनकर लॉक करते हैं।'],
    ['Everyone flies. But Asha did not hold. She went Down, and now she is closer than you.', 'सब उड़े। पर आशा वहीं नहीं रही। वह नीचे गई, और अब आपसे ज़्यादा पास है।'],
    ['Everyone chooses secretly. So that number is only a guess, because others can get closer.', 'सब चुपके से चुनते हैं। इसलिए वह नंबर बस अंदाज़ा है, क्योंकि कोई और पास आ सकता है।'],
  ],
  hold: [
    ['Careful with Hold. It means keep the same height. It does not mean stop moving.', 'वहीं से धोखा मत खाइए। इसका मतलब है उसी ऊँचाई पर रहना। रुक जाना नहीं।'],
    ['The wind at your height still pushes you. Here it is the middle wind, one square at a slant.', 'आपकी ऊँचाई की हवा आपको ले ही जाती है। यहाँ बीच की हवा है, एक ख़ाना तिरछा।'],
    ['Already high? Then Up and Hold do the same thing, because there is nowhere higher.', 'पहले से ऊँचाई पर हैं? तब ऊपर और वहीं एक ही बात है, क्योंकि इससे ऊँचा कुछ नहीं।'],
    ['Already low? Then Down and Hold do the same thing, because there is nowhere lower.', 'पहले से नीचे हैं? तब नीचे और वहीं एक ही बात है, क्योंकि इससे नीचा कुछ नहीं।'],
  ],
  edge: [
    ['Now the edge. You are at the top, and the middle wind here blows upward. The red cross means off the map!', 'अब किनारे की बात। आप सबसे ऊपर हैं, और यहाँ बीच की हवा ऊपर की ओर है। लाल क्रॉस मतलब नक़्शे से बाहर!'],
    ['You chose Hold, so the wind blew you off the map. That balloon gets nothing this round.', 'आपने वहीं चुना, तो हवा गुब्बारे को नक़्शे से बाहर उड़ा ले गई। इस राउंड उसे कुछ नहीं।'],
    ['Next round it comes back to its starting spot, in the middle height. Your choice does not count then.', 'अगले राउंड वह शुरू वाली जगह पर, बीच की ऊँचाई में लौटता है। उस बार आपका चुनाव नहीं गिना जाता।'],
    ['If a village is near that spot, it pays right away, so you have four. After that round you choose again.', 'वहाँ पास में गाँव हो तो तुरंत पॉइंट मिलते हैं, अब आपके चार। उसके बाद आप फिर चुनते हैं।'],
    ['The bottom edge works the same way. The high and low winds never push you off the map.', 'नीचे का किनारा भी ऐसे ही चलता है। ऊँची और नीची हवा कभी नक़्शे से बाहर नहीं करतीं।'],
  ],
  ring: [
    ['The map is round like a ring. The right side is joined to the left side.', 'नक़्शा छल्ले की तरह गोल है। दायाँ किनारा बाएँ किनारे से जुड़ा हुआ है।'],
    ['So if you fly out on the right, you simply come back in on the left.', 'तो आप दाईं तरफ़ से बाहर गए, तो बाईं तरफ़ से अंदर आ जाते हैं।'],
    ['Closeness also works across the edge. So the village worth two is near you, and you now have three.', 'पास होना किनारे के पार भी गिना जाता है। तो दो वाला गाँव भी पास है, और अब आपके तीन।'],
  ],
  shift: [
    ['Something changes later. From round one to six, the high wind blows to the right.', 'आगे चलकर कुछ बदलता है। पहले से छठे राउंड तक ऊँची हवा दाईं तरफ़ बहती है।'],
    ['From round seven till the end, it blows to the left. A sign in the game shows you this.', 'सातवें राउंड से आख़िर तक वह बाईं तरफ़ बहती है। खेल में एक निशान यह दिखाता है।'],
    ['So now going Up takes you left. The middle and low winds do not change.', 'तो अब ऊपर जाने से आप बाईं तरफ़ जाएँगे। बीच की और नीची हवा वैसी ही रहती है।'],
  ],
  time: [
    ['What about time? You get fifteen seconds each round. If everyone locks early, all fly at once.', 'और समय? हर राउंड में पंद्रह सेकंड मिलते हैं। सब पहले लॉक कर दें तो सब तुरंत उड़ते हैं।'],
    ['Tapped Up but forgot Lock in? No problem, Up still counts.', 'ऊपर चुना पर लॉक करना भूल गए? कोई बात नहीं, ऊपर फिर भी गिना जाएगा।'],
    ['And if you tap nothing at all, the game makes a simple choice for you.', 'और कुछ भी टैप न किया हो, तो आपके लिए एक सीधा-सा चुनाव कर दिया जाता है।'],
    ['Once you press Lock in, you cannot change your choice for this round.', 'एक बार लॉक कर दिया, तो इस राउंड में चुनाव बदल नहीं सकते।'],
  ],
  players: [
    ['With two players, each has three balloons. The red line marks your part, the blue line Asha’s.', 'दो खिलाड़ी हों तो हर एक के तीन गुब्बारे हैं। लाल लाइन आपका हिस्सा है, नीली आशा का।'],
    ['Both parts have the same villages and winds. You can fly anywhere and take any village.', 'दोनों हिस्सों में गाँव और हवाएँ एक जैसी हैं। आप कहीं भी उड़कर कोई भी गाँव ले सकते हैं।'],
    ['With three, four or five players, everyone has two balloons. With five, the map is longer.', 'तीन, चार या पाँच खिलाड़ी हों तो हर एक के दो गुब्बारे। पाँच हों तो नक़्शा लंबा होता है।'],
  ],
  team: [
    ['Four players can also play two against two. You and Ravi are blue, Asha and Meera are orange.', 'चार खिलाड़ी दो बनाम दो भी खेल सकते हैं। आप और रवि नीले, आशा और मीरा नारंगी।'],
    ['Partners add their points together. The team with more points wins.', 'साथियों के पॉइंट आपस में जुड़ते हैं। जिस टीम के ज़्यादा पॉइंट, वह जीतती है।'],
    ['Partners never block each other. Even if you are both equally close, your team still gets three.', 'साथी एक-दूसरे को जाम नहीं करते। दोनों बराबर पास हों, तो भी टीम को तीन पॉइंट मिलते हैं।'],
    ['You cannot see your partner’s choice until all the balloons fly.', 'साथी ने क्या चुना, यह आप सबके उड़ने से पहले नहीं देख सकते।'],
    ['If Ravi leaves, you carry on alone, and his points stay with your team.', 'अगर रवि चला जाए, तो आप अकेले खेलते रहते हैं, और उसके पॉइंट टीम में ही रहते हैं।'],
  ],
  end: [
    ['So who wins? After round twelve, the player with the most points.', 'तो जीतता कौन है? बारहवें राउंड के बाद जिसके सबसे ज़्यादा पॉइंट हों।'],
    ['If points are equal, the place is shared. Here you and Asha are both winners.', 'पॉइंट बराबर हों तो जगह भी बाँटी जाती है। यहाँ आप और आशा दोनों जीते।'],
    ['If Asha leaves, her balloons vanish. Her points stay, but she is placed last.', 'आशा बीच में चली जाए तो उसके गुब्बारे हट जाते हैं। पॉइंट रहते हैं, पर जगह आख़िरी।'],
    ['And if only you are left, the game ends and you are the winner.', 'और अगर सिर्फ़ आप बचे, तो खेल ख़त्म और जीत आपकी।'],
  ],
};
export default talk;
