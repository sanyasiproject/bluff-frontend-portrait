import * as cards from './hi.cards';
import * as common from './hi.common';
import * as crazy7 from './hi.crazy7';
import * as rang from './hi.rang';
import * as errors from './hi.errors';
import * as extra from './hi.extra';
import * as home from './hi.home';
import * as league from './hi.league';
import * as lobby1 from './hi.lobby1';
import * as lobby2 from './hi.lobby2';
import * as missions from './hi.missions';
import * as over from './hi.over';
import * as profile from './hi.profile';
import * as server from './hi.server';
import * as shop from './hi.shop';
import * as social from './hi.social';
import * as table from './hi.table';
import * as titles from './hi.titles';
import * as hub from './hi.hub';
import * as gamesinfo from './hi.gamesinfo';
import * as ludo from './hi.ludo';
import * as snakes from './hi.snakes';
import * as rmcs from './hi.rmcs';
import * as darts from './hi.darts';
import * as dots from './hi.dots';
import * as colorwar from './hi.colorwar';
import * as fruit from './hi.fruit';
import * as spikes from './hi.spikes';
import * as chess from './hi.chess';
import * as chessrules from './hi.chessrules';
import * as carrom from './hi.carrom';
import * as bomb from './hi.bomb';
import * as seabattle from './hi.seabattle';
import * as gomoku from './hi.gomoku';
import * as sikka from './hi.sikka';
import * as uttt from './hi.uttt';
import * as wordhunt from './hi.wordhunt';
import * as goti from './hi.goti';
import * as kanche from './hi.kanche';
import * as bingo from './hi.bingo';
import * as nava from './hi.nava';
import * as rasta from './hi.rasta';
import * as ank from './hi.ank';
import * as tapu from './hi.tapu';
import * as sprint from './hi.sprint';
import * as nimHi from './hi.nim';
import * as wythoffHi from './hi.wythoff';
import * as fibnimHi from './hi.fibnim';
import * as grundyHi from './hi.grundy';
import * as staircaseHi from './hi.staircase';
import * as coinrowHi from './hi.coinrow';
import * as stonerowHi from './hi.stonerow';
import * as chompHi from './hi.chomp';
import * as domineeringHi from './hi.domineering';
import * as aainaHi from './hi.aaina';
import * as khazanaHi from './hi.khazana';
import * as barsaatHi from './hi.barsaat';
import * as haddHi from './hi.hadd';
import * as hawaHi from './hi.hawa';
import * as jhoomarHi from './hi.jhoomar';
import * as khotasikkaHi from './hi.khotasikka';
import * as bandarHi from './hi.bandar';
import * as mirchiHi from './hi.mirchi';
import * as raatbazaarHi from './hi.raatbazaar';
import * as hissaHi from './hi.hissa';
import * as imliHi from './hi.imli';
import * as dhoopHi from './hi.dhoop';
import * as melaHi from './hi.mela';
import * as looks from './hi.looks';
import * as support from './hi.support';
import * as queries from './hi.queries';
import * as fairplay from './hi.fairplay';
import * as adminstats from './hi.adminstats';
import * as adminops from './hi.adminops';
import * as adminrooms from './hi.adminrooms';
import * as offline from './hi.offline';
import * as priv from './hi.private';
import * as cohost from './hi.cohost';
import * as adminwatch from './hi.adminwatch';
import * as bring from './hi.bring';
import * as coins from './hi.coins';
import * as fun from './hi.fun';
import * as funLayer from './hi.funLayer';
import * as funOffer from './hi.funOffer';
import * as funHard from './hi.funHard';
import * as funDice from './hi.funDice';
import * as handoff from './hi.handoff';
import * as hubFilter from './hi.hubfilter';
import * as usage from './hi.usage';
import * as rank from './hi.rank';
import * as learn from './hi.learn';
import * as cups from './hi.cups';
import * as cupsCreate from './hi.cupsCreate';
import * as cupsHub from './hi.cupsHub';
import * as cupsEntry from './hi.cupsEntry';
import * as cupsOpen from './hi.cupsOpen';
import * as cupsBracket from './hi.cupsBracket';
import * as cupsCase from './hi.cupsCase';
import * as cupsPrize from './hi.cupsPrize';
import * as cupsSample from './hi.cupsSample';
import * as cupsVoice from './hi.cupsVoice';
import * as gifts from './hi.gifts';
import * as history from './hi.history';
import * as uprightFix from './hi.uprightFix';
import * as account from './hi.account';
import * as legal from './hi.legal';
import * as pairs from './hi.pairs';
import * as eight from './hi.eight';
import * as eight1 from './hi.eight1';
import * as eight2 from './hi.eight2';
import * as eight3 from './hi.eight3';
import * as eight4 from './hi.eight4';
import type { Dict, Pattern } from './types';

// later files win on the same exact line
const dicts: Dict[] = [eight.D, eight1.D, eight2.D, eight3.D, eight4.D, looks.D, history.D, gifts.D, common.D, cards.D, titles.D, home.D, lobby1.D, lobby2.D, table.D, over.D, crazy7.D, rang.D, profile.D, social.D, missions.D, shop.D, league.D, hub.D, gamesinfo.D, ludo.D, snakes.D, rmcs.D, darts.D, dots.D, colorwar.D, fruit.D, spikes.D, chess.D, chessrules.D, carrom.D, bomb.D, seabattle.D, gomoku.D, sikka.D, uttt.D, wordhunt.D, goti.D, kanche.D, bingo.D, nava.D, rasta.D, ank.D, tapu.D, sprint.D, extra.D, errors.D, fairplay.D, adminstats.D, adminops.D, adminrooms.D, offline.D, priv.D, cohost.D, adminwatch.D, uprightFix.D, account.D, legal.D, support.D, queries.D, bring.D, cups.D, cupsCreate.D, cupsHub.D, cupsOpen.D, cupsBracket.D, cupsCase.D, cupsPrize.D, cupsSample.D, cupsVoice.D, nimHi.D, wythoffHi.D, fibnimHi.D, grundyHi.D, staircaseHi.D, coinrowHi.D, stonerowHi.D, chompHi.D, domineeringHi.D, aainaHi.D, khazanaHi.D, barsaatHi.D, haddHi.D, hawaHi.D, jhoomarHi.D, khotasikkaHi.D, bandarHi.D, mirchiHi.D, raatbazaarHi.D, hissaHi.D, imliHi.D, dhoopHi.D, melaHi.D, pairs.D, coins.D, cupsEntry.D, fun.D, funLayer.D, funOffer.D, funHard.D, funDice.D, handoff.D, hubFilter.D, usage.D, rank.D, learn.D];

export const HI_DICT = new Map<string, string>(dicts.flatMap((d) => Object.entries(d)));

// specific screens first, the server's broad lines last
export const HI_PATTERNS: Pattern[] = [
  // prices, before the lobby's broad "Start · …" and coin lines
  ...coins.P,
  ...fun.P,
  ...funLayer.P,
  ...funOffer.P,
  ...funHard.P,
  ...funDice.P,
  ...handoff.P,
  ...hubFilter.P,
  ...usage.P,
  ...rank.P,
  ...learn.P,
  ...cupsEntry.P,
  // whole forfeit lines, before any broader "left the game" pattern
  ...fairplay.P,
  // My looks lines, before the profile's broad "Level n · …"
  ...looks.P,
  // shared seats: "Side 2", "You & Asha"
  ...pairs.P,
  // offline screens, before the broad lines
  ...offline.P,
  // the co-host's lines, before any broad name line
  ...cohost.P,
  // the hidden admin's and the Stop lines, before the broad "stopped the game" lines
  ...adminwatch.P,
  ...priv.P,
  // cups: the wizard's and the hub's own lines before the shared cup lines
  ...bring.P,
  ...cupsOpen.P,
  ...cupsCreate.P,
  ...cupsHub.P,
  ...cupsBracket.P,
  ...cupsCase.P,
  ...cupsPrize.P,
  ...cupsSample.P,
  ...cupsVoice.P,
  ...cups.P,
  ...adminstats.P,
  ...history.P,
  ...uprightFix.P,
  ...gifts.P,
  ...adminops.P,
  // before lobby2's broad "Remove …?"
  ...adminrooms.P,
  ...account.P,
  // the day's count and limit of messages to the admins, the Queries tab
  ...queries.P,
  ...support.P,
  ...cards.P,
  ...table.P,
  // before Crazy 7's, whose card patterns would match Rang's lines first
  ...rang.P,
  ...ludo.P,
  ...snakes.P,
  ...rmcs.P,
  ...darts.P,
  ...dots.P,
  ...colorwar.P,
  ...fruit.P,
  ...spikes.P,
  ...chess.P,
  ...carrom.P,
  // rasta before bomb: bomb's '(.+) left' would catch 'has no walls left'
  ...rasta.P,
  ...bomb.P,
  ...seabattle.P,
  ...gomoku.P,
  ...sikka.P,
  ...uttt.P,
  ...wordhunt.P,
  ...goti.P,
  ...kanche.P,
  ...bingo.P,
  ...nava.P,
  ...ank.P,
  ...tapu.P,
  ...sprint.P,
  ...nimHi.P,
  ...wythoffHi.P,
  ...fibnimHi.P,
  ...grundyHi.P,
  ...staircaseHi.P,
  ...coinrowHi.P,
  ...stonerowHi.P,
  ...chompHi.P,
  ...domineeringHi.P,
  ...aainaHi.P,
  ...khazanaHi.P,
  ...barsaatHi.P,
  ...haddHi.P,
  ...hawaHi.P,
  ...jhoomarHi.P,
  ...khotasikkaHi.P,
  ...bandarHi.P,
  ...mirchiHi.P,
  ...raatbazaarHi.P,
  ...hissaHi.P,
  ...imliHi.P,
  ...dhoopHi.P,
  ...melaHi.P,
  ...crazy7.P,
  ...over.P,
  ...lobby2.P,
  ...profile.P,
  ...social.P,
  ...missions.P,
  ...shop.P,
  ...league.P,
  ...home.P,
  ...hub.P,
  ...gamesinfo.P,
  ...titles.P,
  ...extra.P,
  ...errors.P,
  ...server.P,
  ...eight.P,
  ...eight1.P,
  ...eight2.P,
  ...eight3.P,
  ...eight4.P,
];
