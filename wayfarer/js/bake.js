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
  f_ham: 'A whole smoked ham. Somebody has been busy.', f_stew: 'Tuskwood stew. The proper way, with the root. Good.', f_roastduck: 'Roast duck. Crisp. Somebody can cook.',
  f_smokedeel: 'Smoked eel. I do not like eel. This is good eel.', f_jam: 'Jam. Hollin berries. Sweet, and not too sweet.', f_pie: 'A turnip pie. Honest. A bit pale.',
  f_grilled: 'Grilled perch. Plain. Fine.', f_roast: 'Roast meat. It is meat, and it has been near a fire.', f_bread: 'Bread. You have brought bread. To a baker.',
  f_ration: 'A trail ration. You walked here with that. On purpose.', f_candyapple: 'That is one of Ma Pruett\'s. I would know that stick anywhere.',
  f_bun: 'That is my own bun. You are entering my own bun, in my own contest. Points for nerve. None for the bun.',
  f_ghostloaf: 'Haskett\'s loaf. Where did you... no. Do not tell me. It is cold, and it is perfect, and I hate it.',
};
const RIVALS = [['Marta', 'mutton pie', 8.1, .9], ['Goodwife Hartley', 'turnip bake', 7.3, .9], ['Ma Pruett', 'toffee', 6.4, 1.1]];
const open = () => dayOf() % 7 === 0 && hourOf() >= 10 && hourOf() < 16;
const dishes = () => Object.keys(DISH).filter(k => R.itemCount(k) > 0);
const { topic, pay, give } = Q;

function judge(k) {
  const day = dayOf(), rnd = mulberry32(day * 7919 + 13), rv = RIVALS.map(([who, what, b, v]) => ({ who, what, s: +(b + rnd() * v).toFixed(1) }));
  if (!R.removeItem(k, 1)) return { lines: ['You had it a moment ago.'] };
  S.world.flags.bakeDay = day; R.gain('cooking', 6);
  const mine = +(DISH[k] + (BOUGHT[k] ? 0 : Math.min(4, R.sk('cooking') / 25)) + Math.random() * 1.2).toFixed(1);
  const place = 1 + rv.filter(r => r.s >= mine).length, S2 = S.stats;
  S2.bakes = (S2.bakes || 0) + 1; if (place === 1) S2.bakesWon = (S2.bakesWon || 0) + 1;
  const lines = [SAY[k] || 'Hm.', `${rv[0].who}'s ${rv[0].what}, ${rv[0].s}. ${rv[1].who}'s ${rv[1].what}, ${rv[1].s}. ${rv[2].who}'s ${rv[2].what}, ${rv[2].s}, and it is still not a dish. Yours, ${mine}.`];
  if (place === 1) { lines.push('First. The blue ribbon, and thirty coin. Marta will not speak to either of us for a week.'); give('x_ribbon'); pay(30);
    if (!S.world.flags.bakeBook) { S.world.flags.bakeBook = 1; give('b_mabel'); lines.push('And take these. My rules for bread. I have never shown anyone. Do not show anyone.'); } }
  else if (place === 2) { lines.push('Second. Ten coin, and next time, more salt.'); pay(10); }
  else if (place === 3) lines.push('Third. Ahead of the toffee, which is something.');
  else lines.push('Last. Behind the toffee. I am so sorry.');
  window.__bake = { k, mine, place, rv: rv.map(r => r.s) };
  return { lines };
}
topic('mabel', 'The Fair Bake', () => open() && S.world.flags.bakeDay !== dayOf(),
  () => dishes().length ? ['Best dish wins. One dish each.', 'Marta is in, and Goodwife Hartley, and Ma Pruett, who enters toffee every year, and every year I tell her toffee is not a dish. What have you brought?'] : ['Best dish wins. One dish each. You have not brought a dish. You have brought yourself, which is not the same thing.'],
  null, () => dishes().slice(0, 5).map(k => ({ t: ITEMS[k].name, then: () => judge(k) })).concat([{ t: 'Not today.', then: () => null }]));
X.bakeTest = { judge, open, dishes, DISH };
