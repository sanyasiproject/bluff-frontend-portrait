// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Bingo together. This square chart is yours. Every number from one to twenty five is on it, just once.', 'नमस्ते! चलिए, बिंगो खेलना सीखते हैं। यह आपकी ग्रिड है। इसमें एक से पच्चीस तक हर नंबर बस एक बार है।'],
    ['Players say numbers aloud, one at a time. When a number is said, it gets a pink mark, so it is crossed out.', 'खिलाड़ी एक-एक करके नंबर बोलते हैं। जो नंबर बोला गया, उस पर गुलाबी निशान लग जाता है, यानी वह कट गया।'],
    ['See this row, all five are crossed. That is one complete line, and the letter B lights up.', 'इस पंक्ति को देखिए, पाँचों कट गए। यह हुई एक पूरी लाइन, और बी अक्षर जल उठा।'],
    ['Three complete lines give you B, I and N. It does not matter which lines you finish.', 'तीन पूरी लाइनें, तो बी, आई और एन जलते हैं। कौन सी लाइन पूरी हुई, इससे फ़र्क नहीं पड़ता।'],
    ['Five lines light the whole word. That is Bingo! Whoever gets five lines first is the winner.', 'पाँच लाइनें, तो पूरा शब्द जल गया। यही है बिंगो! जिसकी पाँच लाइनें पहले बनें, वही जीता।'],
  ],
  fill: [
    ['Before playing, everyone fills an empty chart. The ball tells you which number to place, beginning with one.', 'खेल से पहले सब अपनी ख़ाली ग्रिड भरते हैं। गेंद बताती है कि कौन सा नंबर रखना है, शुरुआत एक से।'],
    ['Touch whichever box you like and one sits there. The ball then moves on to two.', 'जिस खाने को चाहें छूइए, एक वहाँ बैठ जाता है। अब गेंद दो दिखाती है।'],
    ['Keep placing till twenty five, wherever you wish. In a hurry? Press the Auto-fill button and the rest fill by luck.', 'पच्चीस तक अपनी पसंद से रखते जाइए। जल्दी हो तो पासे वाला बटन दबाइए, बाकी नंबर किस्मत से भर जाते हैं।'],
    ['Put one in the wrong box? Touch it to lift it off, then touch the box you want.', 'कोई नंबर ग़लत खाने में चला गया? उसे छूकर हटाइए, फिर सही खाना छूइए।'],
    ['Press Ready and your chart is fixed, with blank boxes filled by luck. Calling begins once everyone is ready.', 'तैयार दबाते ही ग्रिड पक्की हो जाती है, बचे खाने अपने आप भरते हैं। सब तैयार हों, तब नंबर बोलना शुरू।'],
  ],
  turn: [
    ['A gold ring around your chart means it is your turn. Say any number that is not crossed yet.', 'ग्रिड के चारों ओर सुनहरा घेरा यानी आपकी बारी। कोई भी नंबर बोलिए जो अभी कटा नहीं है।'],
    ['To call seventeen, just touch it on your own chart. It gets crossed at once.', 'सत्रह बोलना है, तो अपनी ग्रिड पर उसे छूइए। वह फ़ौरन कट जाता है।'],
    ['A number you call works for everybody. Seventeen is crossed for Asha too, wherever she had put it.', 'आपका बोला नंबर सब पर लागू होता है। आशा ने सत्रह जहाँ भी रखा था, वहाँ भी कट गया।'],
    ['Next Asha says two, and it is crossed for both of you. The turns keep going like that.', 'फिर आशा दो बोलती है, और वह दोनों के यहाँ कट जाता है। ऐसे ही बारी घूमती रहती है।'],
    ['You cannot peep at Asha’s chart while playing. All you can see is how many of her letters are lit.', 'खेलते समय आशा की ग्रिड आप नहीं देख सकते। बस उसके जले हुए अक्षर दिखते हैं।'],
  ],
  lines: [
    ['So what counts as a line? Five crossed numbers going across make one.', 'तो लाइन किसे कहते हैं? बाएँ से दाएँ पाँच कटे नंबर, यह एक लाइन।'],
    ['Five crossed numbers going down make a line as well.', 'ऊपर से नीचे पाँच कटे नंबर, यह भी लाइन है।'],
    ['Slanting from one corner to the opposite one also counts. Both such lines are shown here.', 'एक कोने से सामने के कोने तक तिरछी लाइन भी गिनी जाती है। यहाँ ऐसी दोनों दिख रही हैं।'],
    ['Careful, this is not a line. The top row still misses three, and the other five crosses are not in a straight row.', 'ध्यान दीजिए, यह लाइन नहीं है। ऊपर की पंक्ति में तीन बाकी है, और बाकी पाँच कटे नंबर सीध में नहीं हैं।'],
    ['In all there are twelve lines, five across, five down and two slanting. Any five of them are enough.', 'कुल बारह लाइनें हैं, पाँच आड़ी, पाँच खड़ी और दो तिरछी। इनमें से कोई भी पाँच काफ़ी हैं।'],
  ],
  two: [
    ['Watch the number five. This row is waiting only for it, and so is this column.', 'पाँच नंबर को देखिए। इस पंक्ति को भी बस वही चाहिए, और इस कॉलम को भी।'],
    ['So when you call five, both get completed together, and two letters light up in one go.', 'तो पाँच बोलते ही दोनों एक साथ पूरी हो जाती हैं, और एक झटके में दो अक्षर जलते हैं।'],
  ],
  help: [
    ['Now it is Asha who calls. One of your rows is waiting just for seventeen.', 'अब बोलने की बारी आशा की है। आपकी एक पंक्ति को बस सत्रह चाहिए।'],
    ['She happens to say seventeen. Your row gets done too, so you gain a line even on her turn.', 'वह सत्रह ही बोल देती है। आपकी पंक्ति भी पूरी, यानी उसकी बारी पर भी आपका फ़ायदा।'],
    ['It works the other way also. You say twenty, and that completes a line for Asha.', 'उलटा भी हो सकता है। आप बीस बोलते हैं, और आशा की एक लाइन पूरी हो जाती है।'],
  ],
  win: [
    ['You already have four lines, so just one more will do. This row only needs six.', 'आपकी चार लाइनें हो चुकी हैं, बस एक और चाहिए। इस पंक्ति को सिर्फ़ छह का इंतज़ार है।'],
    ['You say six, and there is your fifth line. Bingo! You win and the game stops right there.', 'आप छह बोलते हैं और पाँचवीं लाइन बन गई। बिंगो! आप जीते और गेम वहीं ख़त्म।'],
  ],
  lose: [
    ['You have three lines, but Asha has four letters lit. She is just one line away.', 'आपकी तीन लाइनें हैं, पर आशा के चार अक्षर जल चुके हैं। वह बस एक लाइन दूर है।'],
    ['You say six to make your fourth line. But Asha was also waiting for six, so she gets five and wins.', 'अपनी चौथी लाइन के लिए आप छह बोलते हैं। पर आशा को भी छह चाहिए था, उसकी पाँच हुईं और वह जीत गई।'],
    ['So remember, your own call can hand Asha the game. When it ends, everyone’s chart is revealed.', 'यानी आपके बोले नंबर से भी आशा जीत सकती है। गेम के आख़िर में सबकी ग्रिड खुल जाती है।'],
  ],
  both: [
    ['Here you and Asha both have four lines, and both are waiting for six.', 'यहाँ आपकी भी चार लाइनें हैं और आशा की भी, और दोनों को छह चाहिए।'],
    ['You call it, so both reach five together. The tie goes to the caller, which means you win.', 'आप छह बोलते हैं, तो दोनों की पाँच हो जाती हैं। ऐसे में बोलने वाला जीतता है, यानी आप।'],
    ['If the turn were Asha’s, she would call six and take the win. So say such a number quickly.', 'अगर बारी आशा की होती, तो वह छह बोलकर जीत जाती। इसलिए ऐसा नंबर झट से बोल दीजिए।'],
    ['Now Ravi calls six but still has no Bingo. Then the player coming after Ravi gets it, and that is you.', 'अब रवि छह बोलता है, पर उसका बिंगो नहीं बनता। तब रवि के बाद जिसकी बारी है, वह जीतता है, यानी आप।'],
  ],
  places: [
    ['You are the winner. The rest are ranked by their lines, so Ravi with four comes above Asha with three.', 'आप जीत गए। बाकी का स्थान लाइनों से तय होता है, तो चार लाइन वाला रवि, तीन वाली आशा से ऊपर।'],
    ['What if both have three lines? You called the last number, and Asha’s turn is next, so she is second.', 'अगर दोनों की तीन-तीन हों? आख़िरी नंबर आपने बोला था और अगली बारी आशा की है, तो वह दूसरी।'],
  ],
  start: [
    ['Luck decides who calls first in the opening game. Here it has picked Asha.', 'पहले गेम में किस्मत तय करती है कि सबसे पहले कौन बोलेगा। यहाँ आशा चुनी गई।'],
    ['The turn then moves in a circle, from Asha to Ravi, then to you, and back to Asha.', 'फिर बारी गोल घूमती है, आशा से रवि, रवि से आप, और फिर आशा।'],
    ['In the next game, the one who finished at the bottom starts. Here that is Ravi.', 'अगले गेम में पिछली बार सबसे पीछे रहने वाला शुरू करता है। यहाँ वह रवि है।'],
  ],
  players: [
    ['From two up to eight people can join, each with a separate chart. With Pair up, two friends share one.', 'दो से आठ लोग खेल सकते हैं, सबकी अलग ग्रिड। जोड़ी बनाओ चुनने पर दो लोग एक ग्रिड साझा करते हैं।'],
    ['In a two player game you call every second number, with five players every fifth. But every call helps you.', 'दो लोग हों तो हर दूसरा नंबर आप बोलते हैं, पाँच हों तो हर पाँचवाँ। पर हर बोला नंबर आपके काम आता है।'],
  ],
  time: [
    ['Filling your chart has a time limit of sixty seconds. The host may change it to thirty or ninety.', 'ग्रिड भरने के लिए साठ सेकंड मिलते हैं। होस्ट इसे तीस या नब्बे भी कर सकता है।'],
    ['If time runs out, the blank boxes are filled by luck, and that is the chart you play with.', 'समय निकल जाए, तो ख़ाली खाने किस्मत से भर दिए जाते हैं, और आप उसी ग्रिड से खेलते हैं।'],
    ['For calling a number you get twenty seconds. The host can make it fifteen, thirty or forty five.', 'नंबर बोलने के लिए बीस सेकंड हैं। होस्ट पंद्रह, तीस या पैंतालीस भी रख सकता है।'],
    ['If you are too slow, the game calls for you, and chooses a number that suits your chart, like five.', 'आपने देर कर दी, तो गेम खुद नंबर बोल देता है, और आपके काम का नंबर चुनता है, जैसे पाँच।'],
  ],
  leave: [
    ['Suppose Ravi quits. He is out of the race and gets no more turns, while you carry on.', 'मान लीजिए रवि छोड़ देता है। वह दौड़ से बाहर, उसकी बारी नहीं आती, और आप खेलते रहते हैं।'],
    ['Then Asha quits as well. Only you remain, so you win immediately, even with just two lines.', 'फिर आशा भी चली जाती है। सिर्फ़ आप बचे, तो दो लाइनों पर भी आप फ़ौरन जीत गए।'],
  ],
  trick: [
    ['Here is a tip. The centre number sits on four lines, more than any other box, so call it early.', 'एक काम की बात। बीच वाला नंबर चार लाइनों का हिस्सा है, किसी और खाने से ज़्यादा, इसलिए उसे जल्दी बोलिए।'],
    ['Later, hunt for lines already holding four crosses. Here four finishes one line, but twenty five finishes two.', 'बाद में वे लाइनें ढूँढिए जिनमें चार नंबर कट चुके हैं। यहाँ चार से एक लाइन बनती है, पर पच्चीस से दो।'],
  ],
};
export default talk;
