import type { Dict, Pattern } from './types';

// Navakankari's sample of play (learn/games/nava.ts)
export const D: Dict = {
  'Make lines of 3 and take gotis, until the other player has only 2.': '3 की लाइन बनाओ और गोटियाँ उठाओ, जब तक सामने वाले के पास सिर्फ़ 2 न रह जाएँ।',
  'Gotis left': 'बची गोटियाँ',
  'Gotis to put': 'रखने को बाकी गोटियाँ',
  // words on the board
  'Place\u200b': 'रखो',
  Slide: 'खिसकाओ',
  Fly: 'उड़ो',
  Take: 'उठाओ',
  // 3 in a line
  '3 in a line takes a goti': '3 की लाइन से 1 गोटी उठाओ',
  'You have the light gotis, Asha has the dark ones. Each has 9: 3 on the board, 6 still to put.': 'आपकी गोटियाँ हल्के रंग की हैं, आशा की गहरे रंग की। हर एक की 9 हैं: 3 बोर्ड पर, 6 अभी रखनी हैं।',
  'You bring 3 of yours into a line. Now you may take 1 of Asha’s gotis.': 'आपने अपनी 3 गोटियाँ एक लाइन में कर दीं। अब आप आशा की 1 गोटी उठा सकते हैं।',
  'Tap a red one. It is out of the game and never comes back.': 'किसी लाल घेरे वाली गोटी पर टैप करो। वह खेल से बाहर हो गई और कभी वापस नहीं आएगी।',
  'Go on like this. When Asha has only 2 gotis left, you win.': 'ऐसे ही खेलते रहो। जब आशा की सिर्फ़ 2 गोटियाँ बचेंगी, तब आप जीत जाएँगे।',
  // put
  'First: put your 9 gotis': 'पहले: अपनी 9 गोटियाँ रखो',
  'The board has 24 points: the small holes. In your turn put 1 goti on a free one.': 'बोर्ड पर 24 जगहें हैं: ये छोटे गड्ढे। अपनी बारी में किसी खाली जगह पर 1 गोटी रखो।',
  'Tap a point. Now you have 8 more to put.': 'एक जगह पर टैप करो। अब आपको 8 और रखनी हैं।',
  'Then Asha puts one, and so on until all are on the board. Lines count here too.': 'फिर आशा रखती है, और ऐसे ही सारी गोटियाँ रखी जाती हैं। लाइन यहाँ भी गिनी जाती है।',
  // line
  'What is a line?': 'लाइन क्या होती है?',
  'A line is 3 points next to each other on one straight line of the board.': 'बोर्ड की एक ही सीधी लाइन पर, पास-पास की 3 जगहें मिलकर लाइन बनाती हैं।',
  'No line: cornerwise, round a corner, or across the empty middle.': 'ये लाइन नहीं हैं: तिरछी, कोने पर मुड़ी हुई, या बीच की खाली जगह के पार।',
  // move
  'Then: move your gotis': 'फिर: गोटियाँ खिसकाओ',
  'All gotis are on the board. Now you move 1 in every turn. The green ones can go.': 'सारी गोटियाँ बोर्ड पर हैं। अब हर बारी में 1 खिसकाओ। हरे घेरे वाली चल सकती हैं।',
  'This one cannot go: both points next to it are full.': 'यह नहीं चल सकती: इसके पास की दोनों जगहें भरी हैं।',
  'Tap one. It goes 1 step along a line, to a free point next to it.': 'एक पर टैप करो। वह लाइन पर 1 कदम, पास की खाली जगह तक जाती है।',
  'Tap the point. Never cornerwise and never over another goti.': 'उस जगह पर टैप करो। तिरछा कभी नहीं, और किसी गोटी के ऊपर से भी नहीं।',
  // which one
  'Which goti you may take': 'कौन सी गोटी उठा सकते हैं',
  'You can make a line now. But 3 of Asha’s gotis stand in a line too.': 'आप अब लाइन बना सकते हैं। पर आशा की 3 गोटियाँ भी एक लाइन में हैं।',
  'Gotis in a line are safe: they have a shield. You may only take the red one.': 'लाइन वाली गोटियाँ सुरक्षित हैं: उन पर ढाल है। आप सिर्फ़ लाल घेरे वाली उठा सकते हैं।',
  'Take it. Asha has 1 goti less.': 'उसे उठाओ। आशा की 1 गोटी कम हो गई।',
  'Here all of Asha’s gotis are in a line. Then none is safe: you may take any.': 'यहाँ आशा की सारी गोटियाँ लाइन में हैं। तब कोई सुरक्षित नहीं: कोई भी उठा लो।',
  // open and close
  'Open and close your line': 'लाइन खोलो और बंद करो',
  'You have a line. It counts only when you make it. Now it just stands there.': 'आपकी एक लाइन है। लाइन सिर्फ़ बनते समय गिनी जाती है। अभी वह बस खड़ी है।',
  'So open it: move 1 goti out.': 'तो उसे खोलो: 1 गोटी बाहर खिसकाओ।',
  'Asha makes her move.': 'आशा अपनी चाल चलती है।',
  'Move it back: that is a new line! Take 1 more goti.': 'गोटी वापस लाओ: नई लाइन बन गई! 1 और गोटी उठाओ।',
  'You can do this again and again.': 'आप ऐसा बार-बार कर सकते हैं।',
  // two lines
  '2 lines with 1 goti': '1 गोटी से 2 लाइन',
  'This free point is part of 2 lines. Both wait for your goti.': 'यह खाली जगह 2 लाइनों में आती है। दोनों को आपकी गोटी चाहिए।',
  '2 lines at once! In most rooms you still take only 1 goti.': 'एक साथ 2 लाइन! ज़्यादातर रूम में तब भी 1 ही गोटी उठती है।',
  'You take 1.': 'आप 1 उठाते हैं।',
  'If the room is set to “Take 2”, you take one more in the same turn.': 'अगर रूम में “2 उठाओ” चुना है, तो उसी बारी में एक और उठाओ।',
  // her line
  'Asha can take yours too': 'आशा भी आपकी गोटी उठा सकती है',
  'Look out: Asha has 2 in a line, and the third point is free. It is your turn.': 'ध्यान दो: आशा की 2 गोटियाँ एक लाइन में हैं और तीसरी जगह खाली है। आपकी बारी है।',
  'You put your goti somewhere else. That is a mistake!': 'आप अपनी गोटी कहीं और रख देते हैं। यह ग़लती है!',
  'Asha fills her line. Now she may take 1 of yours.': 'आशा अपनी लाइन पूरी कर लेती है। अब वह आपकी 1 गोटी उठा सकती है।',
  'You have 1 goti less.': 'आपकी 1 गोटी कम हो गई।',
  'Better: put your own goti on that point first. Then Asha gets no line.': 'बेहतर यह है: उस जगह पर पहले अपनी गोटी रखो। तब आशा की लाइन नहीं बनेगी।',
  // win, lose
  'Asha has only 3 gotis left, and you can make a line.': 'आशा की सिर्फ़ 3 गोटियाँ बची हैं, और आप लाइन बना सकते हैं।',
  'Your line is full. Take 1 more goti.': 'आपकी लाइन पूरी हो गई। 1 और गोटी उठाओ।',
  'Now Asha has 2. With 2 gotis nobody can make a line, so you win!': 'अब आशा की 2 बचीं। 2 गोटियों से लाइन नहीं बन सकती, तो आप जीत गए!',
  'No way to go: you win too': 'चाल न बचे: तब भी जीत',
  'Asha still has 4 gotis. Only one free point is next to them.': 'आशा की अभी 4 गोटियाँ हैं। उनके पास सिर्फ़ एक खाली जगह है।',
  'You go there. Now every way of every goti of Asha is closed.': 'आप वहाँ चले जाते हैं। अब आशा की हर गोटी का हर रास्ता बंद है।',
  'It is Asha’s turn and she cannot move: you win at once.': 'आशा की बारी है और वह चल नहीं सकती: आप तुरंत जीत गए।',
  'You have only 3 gotis left. Asha makes a line.': 'आपकी सिर्फ़ 3 गोटियाँ बची हैं। आशा लाइन बनाती है।',
  'She takes 1. You have 2 left, so you lose.': 'वह 1 उठाती है। आपकी 2 बचीं, तो आप हार गए।',
  'You also lose when it is your turn and none of your gotis can move.': 'आप तब भी हारते हैं जब आपकी बारी हो और आपकी कोई गोटी चल न सके।',
  // fly
  'With 3 left your gotis fly': '3 बचें तो गोटियाँ उड़ती हैं',
  'All gotis are on the board and you have only 3 left. Now yours can fly!': 'सारी गोटियाँ बोर्ड पर हैं और आपकी सिर्फ़ 3 बची हैं। अब आपकी गोटियाँ उड़ सकती हैं!',
  'Tap one. It may go to any free point, also far away.': 'एक पर टैप करो। वह किसी भी खाली जगह जा सकती है, दूर भी।',
  'It flies into a line, over all the others. Take 1 goti.': 'वह सबके ऊपर से उड़कर लाइन पूरी करती है। 1 गोटी उठाओ।',
  'You take 1. Asha still has 4, so her gotis cannot fly: they go only 1 step.': 'आप 1 उठाते हैं। आशा की अभी 4 बची हैं, तो उसकी गोटियाँ उड़ नहीं सकतीं: वे 1 ही कदम चलती हैं।',
  'A room can switch flying off. Then you go 1 step, also with only 3 left.': 'रूम में उड़ान बंद हो सकती है। तब सिर्फ़ 3 बचने पर भी 1 ही कदम चलो।',
  // draw
  'When it is a draw': 'बराबरी कब होती है',
  'If nobody takes a goti for 50 moves, it is a draw. The moves of both players count.': '50 चालों तक कोई गोटी न उठाए तो बराबरी। दोनों खिलाड़ियों की चालें गिनी जाती हैं।',
  'Here you go 1 step and Asha goes 1 step.': 'यहाँ आप 1 कदम चलते हैं और आशा भी 1 कदम चलती है।',
  'Then you both go back. The same board is there again.': 'फिर दोनों वापस आ जाते हैं। बोर्ड फिर से वैसा ही हो गया।',
  'If the same board comes 3 times, it is a draw too.': 'अगर वही बोर्ड 3 बार आए, तब भी बराबरी होती है।',
  // start, time, leave
  'Always 2 players: one has the light gotis, the other has the dark ones.': 'हमेशा 2 खिलाड़ी: एक की गोटियाँ हल्की, दूसरे की गहरी।',
  'In the first game it is by chance who puts the first goti.': 'पहले गेम में पहली गोटी कौन रखेगा, यह किस्मत से तय होता है।',
  'If you play again, the one who lost starts: here Asha. After a draw it is by chance again.': 'दोबारा खेलो तो जो हारा था, वह शुरू करता है: यहाँ आशा। बराबरी के बाद फिर किस्मत से तय होता है।',
  'Some tables have a clock for each turn. You do nothing until the time is over?': 'कुछ टेबल पर हर बारी की घड़ी होती है। आपने समय ख़त्म होने तक कुछ नहीं किया?',
  'Then the game does it for you: it puts, moves or takes a goti.': 'तब गेम आपके लिए खेलता है: गोटी रखता है, खिसकाता है या उठाता है।',
  'If that happens 2 times in a row, you get only 8 seconds, until you move yourself again.': 'लगातार 2 बार ऐसा हो तो सिर्फ़ 8 सेकंड मिलते हैं, जब तक आप खुद न चलें।',
  'Asha leaves in the middle of the game? Then you win at once.': 'आशा बीच में गेम छोड़ दे? तब आप तुरंत जीत जाते हैं।',
  'But if the host removes Asha, the game stops and nobody wins.': 'पर अगर होस्ट आशा को हटा दे, तो गेम रुक जाता है और कोई नहीं जीतता।',
  'You want to give up? Tap 🏳️ Resign, also when it is not your turn. Then Asha wins.': 'हार माननी है? 🏳️ हार मानें पर टैप करो, अपनी बारी न हो तब भी। तब आशा जीतती है।',
  // trick
  'You have a line at the top. Right under it, 2 gotis wait for the third.': 'ऊपर आपकी एक लाइन है। उसके ठीक नीचे 2 गोटियाँ तीसरी की राह देख रही हैं।',
  'Move the middle goti down: now the lower line is full. Take 1.': 'बीच वाली गोटी नीचे लाओ: अब नीचे की लाइन पूरी है। 1 उठाओ।',
  'Asha has 1 goti less.': 'आशा की 1 गोटी कम हो गई।',
  'Asha moves. None of her gotis can reach your free point.': 'आशा चलती है। उसकी कोई गोटी आपकी खाली जगह तक नहीं पहुँच सकती।',
  'Move it up again: the upper line is full. So you take 1 goti in every turn!': 'उसे फिर ऊपर लाओ: ऊपर की लाइन पूरी है। ऐसे आप हर बारी 1 गोटी उठाते हैं!',
};

export const P: Pattern[] = [];
