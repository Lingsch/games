// Wayfarer: the Fair Bake. On Fair Day, from ten until four, Mabel Thatch judges one dish from anyone who brings one,
// against Marta Vane's mutton pie, Goodwife Hartley's turnip bake and Ma Pruett's toffee (which is not a dish). The
// richer the dish and the better the cook, the better it scores. First place is a blue ribbon and thirty coin, and
// the first time, Mabel's own rules for bread (a Cooking book); second is ten coin. One dish a fair.
import { S, X, dayOf, hourOf, mulberry32 } from './core.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';
import { Q } from './quests.js';

const DISH = { f_ham: 9, f_stew: 8, f_roastduck: 7.4, f_smokedeel: 7.2, f_jam: 7, f_pie: 6.6, f_grilled: 5.2, f_roast: 4.8, f_bread: 4.4, f_ration: 3, f_candyapple: 3, f_bun: 0, f_ghostloaf: 9.6 };
const BOUGHT = { f_bun: 1, f_candyapple: 1, f_ghostloaf: 1 };      // nobody's cooking but somebody else's
const SAY = {
  f_ham: 'A whole ham, and you have smoked it yourself. How long did that take you? Three days? It tastes as if somebody had sat up with it.', f_stew: 'That is Tuskwood stew. You have put the root in. Hardly anybody does. My grandmother would have married you.', f_roastduck: 'Roast duck. Listen to that, when I put the knife in. Somebody has shown you how to do that.',
  f_smokedeel: 'Smoked eel. I have never cared for it. I am going to have a little more, to be sure.', f_jam: 'It is jam, from Hollin berries. That is September, in a jar. You stopped it at just the right moment.', f_pie: 'A turnip pie. It is a little pale. But it is an honest pie, and there is a good deal of turnip in it, and somebody would be glad of it on a cold night.',
  f_grilled: 'Grilled perch. It is quite plain. You did not try to make it into something else, and I like that.', f_roast: 'It is roast meat. You were in a hurry, I think. It is not burned.', f_bread: 'You have brought me some bread. I am a baker, my dear. It is good bread. It is mine.',
  f_ration: 'It is a trail ration. Have you been living on these? Have you had anything hot this week? Come and see me afterwards.', f_candyapple: 'This is one of Ma Pruett\'s. It has got her thumb on the end of the stick, she does that to all of them. I will give it back to her. I will not say anything.',
  f_bun: 'This is one of my own buns. I made that at five o\'clock this morning. I cannot give you a prize for it. I can tell you that it is a little too brown.',
  f_ghostloaf: 'Where did you get this? That is Haskett\'s. My grandmother used to tell us about that loaf. ...It is quite cold. It is just as she said. I have been trying to make this for thirty years, and I had only got her word to go by. I am sorry. I will be all right in a minute.',
};
const RIVALS = [['Marta', 'mutton pie', 8.1, .9], ['Goodwife Hartley', 'turnip bake', 7.3, .9], ['Ma Pruett', 'toffee', 6.4, 1.1]];
const open = () => dayOf() % 7 === 0 && hourOf() >= 10 && hourOf() < 16;
const dishes = () => Object.keys(DISH).filter(k => R.itemCount(k) > 0);
const { topic, pay, give } = Q;

function judge(k) {
  const day = dayOf(), rnd = mulberry32(day * 7919 + 13), rv = RIVALS.map(([who, what, b, v]) => ({ who, what, s: +(b + rnd() * v).toFixed(1) }));
  if (!R.removeItem(k, 1)) return { lines: ['You had it here a moment ago. Where has it gone?'] };
  S.world.flags.bakeDay = day; R.gain('cooking', 6);
  const mine = +(DISH[k] + (BOUGHT[k] ? 0 : Math.min(4, R.sk('cooking') / 25)) + Math.random() * 1.2).toFixed(1);
  const place = 1 + rv.filter(r => r.s >= mine).length, S2 = S.stats;
  S2.bakes = (S2.bakes || 0) + 1; if (place === 1) S2.bakesWon = (S2.bakesWon || 0) + 1;
  const lines = [SAY[k] || 'Hm.', `${rv[0].who}'s ${rv[0].what} got ${rv[0].s}. ${rv[1].who}'s ${rv[1].what} got ${rv[1].s}. ${rv[2].who}'s ${rv[2].what} got ${rv[2].s}. I have told her that it is not a dish. And yours got ${mine}.`];
  if (place === 1) { lines.push('That is the best of them. You have won it. There is a blue ribbon, and thirty coin. Marta has won it for six years running, and she is going to be very nice about it, and you must be careful of her until about Friday.'); give('x_ribbon'); pay(30);
    if (!S.world.flags.bakeBook) { S.world.flags.bakeBook = 1; give('b_mabel'); lines.push('I would like you to have these. They are my rules for making bread. I have written them all down. I had not got anybody to give them to.'); } }
  else if (place === 2) { lines.push('You are second. That is ten coin. It only wanted a little more salt. I said that about my own, for years.'); pay(10); }
  else if (place === 3) lines.push('You are third. That is one ahead of the toffee, and she has been making that for forty years.');
  else lines.push('You are last, I am afraid. I am so sorry. Somebody has to be. I was, the first time, and I went home and cried, and then I made another one.');
  window.__bake = { k, mine, place, rv: rv.map(r => r.s) };
  return { lines };
}
topic('mabel', 'The Fair Bake', () => open() && S.world.flags.bakeDay !== dayOf(),
  () => dishes().length ? ['The best dish is the one that wins. You can bring one.', 'Marta has brought something, and so has Goodwife Hartley. And there is Ma Pruett, who always brings toffee. I tell her every year that toffee is not a dish, and she says, "Then you had better taste it, to be sure." What have you brought?'] : ['The best dish is the one that wins, and you can bring one. But you have not got anything with you. There is still time. I could find you a bowl.'],
  null, () => dishes().slice(0, 5).map(k => ({ t: ITEMS[k].name, then: () => judge(k) })).concat([{ t: 'Not today.', then: () => null }]));
X.bakeTest = { judge, open, dishes, DISH };
