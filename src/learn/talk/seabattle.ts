// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Sea Battle together. This is your own sea with your five ships. Asha has no way to see them.', 'नमस्ते! चलिए, सी बैटल खेलना सीखते हैं। यह आपका समुद्र है, आपके पाँच जहाज़ों के साथ। आशा इन्हें देख नहीं सकती।'],
    ['Over here is Asha’s sea. She also hid five ships, but to you it looks like plain water.', 'यह आशा का समुद्र है। उसने भी पाँच जहाज़ छिपाए हैं, पर आपको बस पानी दिखता है।'],
    ['So you shoot into her water to find them. A ship sinks once every square of it is hit.', 'इसलिए उन्हें ढूँढने के लिए उसके पानी में वार कीजिए। जहाज़ का हर खाना लग जाए, तो वह डूब जाता है।'],
    ['Asha is shooting at you too. The first one to sink all five enemy ships is the winner.', 'आशा भी आप पर वार करती है। जो पहले सामने वाले के पाँचों जहाज़ डुबा दे, वही जीतता है।'],
  ],
  place: [
    ['First, set up your fleet. The ships are five, four, three, three and two squares long, and you get sixty seconds.', 'सबसे पहले जहाज़ सजाइए। वे पाँच, चार, तीन, तीन और दो खाने लंबे हैं, और आपके पास साठ सेकंड हैं।'],
    ['Want a ship to face the other way? Just tap it and it turns.', 'जहाज़ को घुमाना है? बस उस पर टैप कीजिए, वह घूम जाएगा।'],
    ['To shift a ship somewhere else, hold it and drag it there.', 'जहाज़ को कहीं और रखना हो, तो उसे पकड़कर वहाँ खींच लीजिए।'],
    ['Red means something is wrong. Ships must not touch, even at corners, so move one apart.', 'लाल रंग यानी कुछ गड़बड़ है। जहाज़ कोने से भी सटने नहीं चाहिए, इसलिए एक को दूर कीजिए।'],
    ['Lazy to arrange them? Press Shuffle. Then press Ready, and the game begins once everyone is ready.', 'ख़ुद नहीं सजाना? फेंटो दबाइए। फिर तैयार दबाइए, सब तैयार होते ही गेम शुरू।'],
  ],
  turn: [
    ['Now a turn. Luck decides who goes first, and it chose you. Shoot one square, like this corner of Asha’s sea.', 'अब बारी की बात। पहले कौन खेलेगा, यह क़िस्मत तय करती है, और आप चुने गए। आशा के समुद्र के इस कोने जैसा कोई खाना मारिए।'],
    ['Flames show that you hit part of a ship. Your reward is one more shot.', 'आग दिखने का मतलब है कि जहाज़ के एक हिस्से पर निशाना लगा। इनाम में एक और वार मिलता है।'],
    ['A white circle means there was only water. That is a miss, and your turn ends.', 'सफ़ेद गोला यानी वहाँ सिर्फ़ पानी था। निशाना चूका, और आपकी बारी ख़त्म।'],
    ['It is Asha’s go. She hits one of your ships, so she gets to shoot again.', 'अब आशा की बारी है। उसका निशाना आपके जहाज़ पर लगता है, तो वह दोबारा वार करती है।'],
    ['Now she hits only water. So the turn comes back to you.', 'इस बार उसका वार पानी में जाता है। तो बारी फिर आपके पास आ गई।'],
  ],
  hunt: [
    ['You hit this square. A ship is always straight, so it must continue above, below, left or right.', 'इस खाने पर आपका निशाना लगा। जहाज़ सीधा होता है, तो वह ऊपर, नीचे, बाएँ या दाएँ ही आगे जाएगा।'],
    ['The square beside it is a hit too. So the ship runs sideways. Keep shooting along that line.', 'बगल वाले खाने पर भी निशाना लगा। तो जहाज़ आड़ा लेटा है। इसी लाइन में वार करते जाइए।'],
    ['All three parts are hit, and down it goes. A sunk ship is shown to everyone.', 'तीनों हिस्से लग गए, और जहाज़ डूब गया। डूबा हुआ जहाज़ सबको दिखाया जाता है।'],
    ['Since ships never touch, the squares around it must be water. Do not waste shots there.', 'जहाज़ आपस में सटते नहीं, इसलिए इसके आसपास पानी ही है। वहाँ वार बेकार मत कीजिए।'],
  ],
  left: [
    ['There are no points in this game. These numbers simply tell how many ships each player still has.', 'इस गेम में पॉइंट नहीं होते। ये नंबर बस बताते हैं कि हर खिलाड़ी के कितने जहाज़ बचे हैं।'],
    ['This ship takes three squares and only two are hit. It is still afloat, so Asha still has five.', 'यह जहाज़ तीन खानों का है और अभी दो ही लगे हैं। वह तैर रहा है, तो आशा के पाँच ही हैं।'],
    ['Now you hit the last part and it sinks. Asha goes from five ships to four.', 'अब आख़िरी हिस्से पर निशाना लगा और वह डूब गया। आशा के पाँच से चार जहाज़ रह गए।'],
    ['Later Asha hits both squares of your little ship. It sinks, so you are down to four too.', 'बाद में आशा आपके छोटे जहाज़ के दोनों खाने मार देती है। वह डूब गया, तो आपके भी चार रह गए।'],
  ],
  win: [
    ['How do you win? Asha is down to one ship, and just one square of it is left untouched.', 'जीत कैसे होती है? आशा का एक ही जहाज़ बचा है, और उसका बस एक खाना सलामत है।'],
    ['You shoot right there. Now she has no ship at all, and the game is yours.', 'आपका वार ठीक वहीं पड़ा। अब उसके पास कोई जहाज़ नहीं, और गेम आपका हुआ।'],
    ['You lost three ships along the way, but that is fine. Being the last one with a ship is what counts.', 'आपके भी तीन जहाज़ डूबे, पर कोई बात नहीं। आख़िर तक जिसका जहाज़ बचे, वही जीतता है।'],
  ],
  lose: [
    ['And how can you lose? This time you have a single ship, with a single square still safe.', 'और हार कैसे होती है? इस बार आपका एक ही जहाज़ बचा है, और उसका एक ही खाना सलामत है।'],
    ['Asha finds that square. With no ships left you are out, and Asha is the winner.', 'आशा वह खाना ढूँढ लेती है। कोई जहाज़ नहीं बचा, तो आप बाहर, और आशा जीत गई।'],
  ],
  places: [
    ['With three players there are places. Ravi loses his last ship first, so he goes out and comes third.', 'तीन खिलाड़ी हों तो स्थान तय होते हैं। रवि का आख़िरी जहाज़ सबसे पहले डूबा, तो वह बाहर और तीसरे स्थान पर।'],
    ['Ravi may stay on and watch. Next, Asha’s final ship goes down, which makes her second.', 'रवि रुककर खेल देख सकता है। फिर आशा का आख़िरी जहाज़ डूबता है, तो वह दूसरे स्थान पर।'],
    ['Only your ships are still floating. So you finish first and win.', 'अब सिर्फ़ आपके जहाज़ तैर रहे हैं। तो आप पहले स्थान पर, और जीत आपकी।'],
  ],
  earn: [
    ['Now powers. You have none yet, but this ship needs just one more hit to sink.', 'अब शक्तियों की बात। अभी आपके पास कोई नहीं, पर यह जहाज़ बस एक और निशाने से डूबेगा।'],
    ['You sank it, and that earns you a power. Luck chooses which, and this time it is Radar.', 'आपने उसे डुबा दिया, तो एक शक्ति मिली। कौन सी मिलेगी यह क़िस्मत तय करती है, इस बार रडार।'],
    ['Two powers is the limit. If you already hold two, sinking a ship brings nothing new.', 'ज़्यादा से ज़्यादा दो शक्तियाँ रख सकते हैं। दो पहले से हों, तो जहाज़ डुबाने पर नई नहीं मिलती।'],
    ['On your turn, tap the power and then the sea. It works just once, and everyone can see which powers you hold.', 'अपनी बारी में शक्ति पर टैप कीजिए, फिर समुद्र पर। वह एक बार चलती है, और आपकी शक्तियाँ सबको दिखती हैं।'],
  ],
  radar: [
    ['Radar checks nine squares together: the one you tap and every square around it.', 'रडार नौ खाने एक साथ जाँचता है। जिस पर आप टैप करें, वह और उसके आसपास के सारे।'],
    ['You tap this square and see two. So two ship squares are hiding in that patch, but not where.', 'आपने इस खाने पर टैप किया और दो दिखा। यानी उस हिस्से में जहाज़ के दो खाने हैं, पर कहाँ, यह पता नहीं।'],
    ['The number is shown to you alone. Radar does not count as a shot, so now take your shot.', 'यह नंबर सिर्फ़ आपको दिखता है। रडार वार नहीं गिना जाता, तो अब अपना वार कीजिए।'],
    ['Squares already hit are left out. Use Radar on this spot again, and it will show one.', 'जिन खानों पर निशाना लग चुका, वे नहीं गिने जाते। यहाँ रडार दोबारा चलाएँ, तो एक दिखेगा।'],
    ['Tapping in a corner is fine. The nine squares are still kept inside the sea.', 'कोने में टैप करना भी ठीक है। नौ के नौ खाने फिर भी समुद्र के अंदर ही रहते हैं।'],
  ],
  salvo: [
    ['Salvo gives three shots together. Tap it, then pick any three squares of one sea, even far apart.', 'सैल्वो से तीन वार एक साथ होते हैं। उसे टैप करके एक समुद्र के कोई भी तीन खाने चुनिए, दूर-दूर भी।'],
    ['The three land at once, with one hit and two misses. Even one hit lets you shoot again.', 'तीनों एक साथ गिरते हैं, एक लगा और दो चूके। एक भी लग जाए, तो आप फिर वार करते हैं।'],
    ['Only when all three hit water does your turn end.', 'बारी तभी ख़त्म होती है जब तीनों वार पानी में जाएँ।'],
  ],
  torpedo: [
    ['Torpedo travels along a row. Tap it, then choose the row, and it swims from left to right.', 'टॉरपीडो एक पंक्ति में चलता है। उसे टैप करके पंक्ति चुनिए, वह बाएँ से दाएँ तैरता है।'],
    ['The first ship in its path gets hit, right here. That hit means you shoot again.', 'रास्ते का पहला जहाज़ ही चोट खाता है, ठीक यहाँ। निशाना लगा, तो आप फिर वार करते हैं।'],
    ['It also teaches you something: all the squares before this one are just water.', 'इससे एक बात और पता चली। इस खाने से पहले के सारे खाने सिर्फ़ पानी हैं।'],
    ['A square that was already hit does not stop it. Here it glides past one and strikes the next.', 'पहले से लगा हुआ खाना उसे नहीं रोकता। यहाँ वह एक को पार करके अगले पर लगता है।'],
    ['Row six has no ship, so it leaves from the right side. That ends your turn.', 'पंक्ति छह में कोई जहाज़ नहीं, तो वह दाईं तरफ़ से निकल जाता है। आपकी बारी ख़त्म।'],
  ],
  cannot: [
    ['Where is firing not allowed? On a marked square, because somebody has already shot there.', 'वार कहाँ नहीं कर सकते? निशान वाले खाने पर, क्योंकि वहाँ पहले कोई वार कर चुका है।'],
    ['You also cannot shoot your own sea, or a player whose ships are all gone.', 'अपने समुद्र पर भी नहीं, और उस खिलाड़ी पर भी नहीं जिसके सारे जहाज़ डूब चुके।'],
  ],
  many: [
    ['More people can join, anywhere from two to eight. Each one gets a sea and five ships.', 'और लोग भी खेल सकते हैं, दो से आठ तक। हर किसी का अपना समुद्र और पाँच जहाज़ होते हैं।'],
    ['When it is your turn, pick your target by tapping that player’s small sea.', 'अपनी बारी में जिसे निशाना बनाना हो, उसके छोटे समुद्र पर टैप कीजिए।'],
    ['Your shot struck Ravi’s ship. For the next one you may stay on Ravi or switch to someone else.', 'आपका वार रवि के जहाज़ पर लगा। अगला वार रवि पर करें या किसी और पर, आपकी मर्ज़ी।'],
    ['This one misses. So the next player takes over, and turns keep going round the table.', 'यह वार चूक गया। अब अगला खिलाड़ी खेलेगा, और बारी टेबल पर घूमती रहती है।'],
  ],
  finish: [
    ['Shots are public. Asha hits Ravi and then misses, and all of you see both. Ravi goes next.', 'वार सबके सामने होते हैं। आशा का एक वार रवि को लगा, फिर एक चूका, दोनों सबने देखे। अब रवि की बारी।'],
    ['On your turn you hit the last square and sink the ship. You did it, so the power is yours, not Asha’s.', 'अपनी बारी में आपने आख़िरी खाना मारकर जहाज़ डुबाया। काम आपका, तो शक्ति भी आपकी, आशा की नहीं।'],
  ],
  time: [
    ['Watch the clock. Every shot has twenty seconds, and after a hit you get a fresh twenty.', 'घड़ी का ध्यान रखिए। हर वार के बीस सेकंड हैं, और निशाना लगने पर फिर से बीस मिलते हैं।'],
    ['If you take too long, the game shoots for you, choosing the player and the square by luck.', 'देर करेंगे, तो गेम आपकी जगह वार करेगा। खिलाड़ी और खाना क़िस्मत से चुनेगा।'],
    ['That shot counts as yours. So if it hits, you still have the turn.', 'वह वार आपका ही गिना जाता है। इसलिए लग गया, तो बारी आपकी ही रहती है।'],
    ['While placing ships, the game starts on its own after sixty seconds, with your ships as they are.', 'जहाज़ सजाते समय साठ सेकंड बाद गेम ख़ुद शुरू हो जाता है, जहाज़ जहाँ हैं वहीं रहते हैं।'],
  ],
  leave: [
    ['What if Ravi walks out? He loses, nobody can shoot at his sea, and you and Asha carry on.', 'रवि बीच में चला जाए तो? वह हार जाता है, उसके समुद्र पर वार बंद, और आप और आशा खेलते रहते हैं।'],
    ['If he left during his own turn, it simply passes to the next player.', 'अगर वह अपनी बारी में गया, तो बारी अगले खिलाड़ी को मिल जाती है।'],
    ['And if Asha goes too, you are the only one left, so you win.', 'और आशा भी चली जाए, तो बस आप बचे, इसलिए आप जीत गए।'],
  ],
  settings: [
    ['The room can turn powers On. Then each sunk ship brings you Radar, Salvo or Torpedo.', 'रूम में शक्तियाँ चालू रख सकते हैं। तब हर डुबाए जहाज़ पर रडार, सैल्वो या टॉरपीडो मिलता है।'],
    ['With powers Off there are only ordinary shots. A hit still earns you another one.', 'शक्तियाँ बंद हों, तो सिर्फ़ सादे वार होते हैं। निशाना लगने पर अगला वार तब भी मिलता है।'],
    ['Coins can also buy one Radar in a game. This is not allowed in cups or games played for coins.', 'सिक्कों से एक गेम में एक रडार ख़रीद भी सकते हैं। कप और दांव वाले गेम में यह नहीं चलता।'],
  ],
  trick: [
    ['Here is a clever idea. No ship is shorter than two squares, so shoot every other square.', 'एक चालाक तरीका सुनिए। कोई जहाज़ दो खाने से छोटा नहीं, इसलिए एक खाना छोड़कर वार कीजिए।'],
    ['No ship can slip through those gaps, so every one of Asha’s ships will get hit.', 'उन खाली जगहों में कोई जहाज़ पूरा नहीं छिप सकता, तो आशा के हर जहाज़ पर निशाना लगेगा।'],
  ],
};
export default talk;
