// Wayfarer: Brin's Beast-Book. Brin Quickhand, eleven, teller of stories, is writing down every kind of beast in the
// Vale so that the stories have the right number of legs. Bring her pictures (the Picture Box): every kind she has not
// got is written in, at four coin a kind (Old Tusk pays; cheaper than a tutor), with gifts at 5, 12, 24 and 30 kinds.
// The kinds come from the pictures' own tags (creature keys, the birds, and the thing in the lake).
import { S, X, dayOf, pick } from './core.js';
import { Q } from './quests.js';

export const BEASTS = {
  wolf: 'A wolf. Four legs, as reported.', greymane: 'Old Greymane. Grey, with a mane. Whoever named him was not trying.', grimtooth: 'Grimtooth. He had Pip\'s sword. Pip says it was a fair fight. It was not.',
  boar: 'A tusker. Tusk says they are clever. Tusk says that about everything with tusks.', bristle: 'Old Mother Bristle! She is bigger than the cart.', bear: 'A cave bear. I am writing BIG, in capitals.',
  redeye: 'Old Redeye. I am not putting in what he ate.', spider: 'A cellar spider. Eight legs. I counted twice.', bigspider: 'The Web-Mother. I am not drawing that one. I am pasting your picture in.',
  stinger: 'A meadow stinger. Nettle wants their sacs. I do not want to know why.', angryhen: 'A hen with a grievance. What did you DO?', rat: 'A rat. Ordinary. Good. A book needs some ordinary.',
  ratking: 'The Rat King. Is that a crown? That is a tin.', deer: 'A deer. Pretty. Runs off. Like most pretty things, Tusk says.', rabbit: 'A rabbit. I have drawn a rabbit before. Now it is official.',
  chicken: 'A chicken. Not angry. Yet.', sheep: 'A sheep. Colm counts them. I counted them once and that was enough.', dog: 'A dog. Good dog. Probably.',
  muddle: 'Muddle! He goes in twice, because he is good.', pony: 'Thursday. He looks as if he knows something.', greasepig: 'The greased piglet. Did you catch him? Do not tell me. I want it to be a mystery.',
  gilthound: 'Gilt, Thorne\'s hound. He has nicer teeth than Thorne.', drowned: 'A drowned dead. Wet. Wrong. I am writing it fast.', risen: 'A risen villager. Somebody\'s uncle, probably.',
  skeleton: 'War-dead. Tusk says they were people once. I say they were people a long time ago.', skelarcher: 'War-dead with a bow. Worse.', wraith: 'A wraith. You cannot see through the picture, but nearly.',
  widow: 'The Lantern Widow. She looks sad. I am giving her a nice page.', inkwraith: 'The Inkwraith. It looks like a spill.', tatters: 'Mister Tatters. A scarecrow that WALKS. Hartley should have used more nails.',
  sapling: 'A walking sapling. Nettle says they are angry about the oak. Fair.', oldtom: 'Old Tom with the spade. Ned says hello. Not to Tom. To you.', firespirit: 'A fire spirit. Hot. That is all I have.',
  bird_crow: 'Crows. Granny Wenlow wants their feathers. The crows want to keep them.', bird_sparrow: 'Sparrows. They are in every picture anyway.', bird_duck: 'Ducks! Tusk says a duck is a fish that gave up.',
  thing: 'THAT IS AN EYE. I am going to need a bigger page.',
};
const N = Object.keys(BEASTS).length, ALIAS = { muddlef: 'muddle' };
const book = () => S.world.beasts || (S.world.beasts = {});
const have = () => Object.keys(book()).length;
const kindsIn = () => { const out = new Set(); for (const pic of S.pics || []) for (const t0 of pic.tags || []) { const t = ALIAS[t0] || t0; if (BEASTS[t]) out.add(t); } return [...out]; };
const fresh = () => kindsIn().filter(k => !book()[k]);
const GIFTS = [[5, 'b_brinbeasts', 'Here. I wrote a book. It is not finished, but books never are, Tusk says.'], [12, 'a_bark_vest', 'Tusk says to give you this. He says it was his. It was not. It was his brother\'s.'], [24, 'x_woodmuddle', 'I made you a Muddle. Out of wood. It is a dog. Do not say loaf.']];
const { topic, st, set, pay, give, QD } = Q;

QD.beasts = { name: "Brin's Beast-Book", mark: () => null, stages: { 10: () => `Brin Quickhand, at the Varr camp, is writing down every kind of beast in the Vale. She wants a picture of each. ${have()} kinds so far.`, 100: () => `${have()} kinds in Brin's book. She says the rest are hiding, and that it counts as finished.` } };
topic('brin', 'Pictures of beasts?', () => st('beasts') === 0 && R_hasBox(), ['I am writing down every kind of beast in the Vale. All of them. So the stories have the right number of legs.', 'You have the picture box. Bring me pictures. Every kind I have not got, I write in, and Tusk pays four coin a kind. He says it is cheaper than a tutor.'], () => set('beasts', 10));
topic('brin', 'Pictures for the book', () => st('beasts') === 10 && fresh().length > 0, () => {
  const ks = fresh(), n0 = have(), n1 = n0 + ks.length, lines = ks.slice(0, 3).map(k => BEASTS[k]);
  if (ks.length > 3) lines.push(`And ${ks.length - 3} more. I am writing as fast as I can.`);
  for (const [at, , say] of GIFTS) if (n0 < at && n1 >= at) lines.push(say);
  lines.push(n1 >= 30 ? `That is ${n1}. Thirty! The rest are hiding. That counts.` : `That is ${n1}.`); return lines;
}, () => {
  const ks = fresh(), n0 = have(); for (const k of ks) book()[k] = dayOf(); const n1 = have(); pay(ks.length * 4);
  for (const [at, id] of GIFTS) if (n0 < at && n1 >= at) give(id);
  if (n1 >= 30) { pay(60); set('beasts', 100); }
});
topic('brin', 'How is the book?', () => st('beasts') === 10 && !fresh().length, () => {
  const miss = Object.keys(BEASTS).filter(k => !book()[k] && k !== 'thing');
  return [`${have()} kinds. There are more than that. There are always more than that.`, miss.length ? `I have not got ${hint(pick(miss))} yet.` : 'I have nearly everything. Except the thing in the lake. Everybody has seen it except me.'];
});
const HINT = { wolf: 'a wolf', greymane: 'Old Greymane', grimtooth: 'Grimtooth', boar: 'a tusker', bristle: 'Old Mother Bristle', bear: 'a cave bear', redeye: 'Old Redeye', spider: 'a cellar spider', bigspider: 'the Web-Mother', stinger: 'a stinger',
  angryhen: 'an angry hen. Do not ask me how you get one of those', rat: 'a rat', ratking: 'the Rat King', deer: 'a deer', rabbit: 'a rabbit', chicken: 'a chicken', sheep: 'a sheep', dog: 'a dog', muddle: 'Muddle', pony: 'Thursday', greasepig: 'the greased piglet',
  gilthound: 'Thorne\'s hound', drowned: 'a drowned dead', risen: 'a risen villager', skeleton: 'any war-dead', skelarcher: 'a war-dead archer', wraith: 'a wraith', widow: 'the Lantern Widow', inkwraith: 'the Inkwraith', tatters: 'Mister Tatters', sapling: 'a walking sapling',
  oldtom: 'Old Tom', firespirit: 'a fire spirit', bird_crow: 'crows', bird_sparrow: 'sparrows', bird_duck: 'ducks' };
const hint = k => HINT[k] || 'that one';
const R_hasBox = () => (S.inv || []).some(e => e.id === 'x_picto') || (S.pics || []).length > 0;
X.beastTest = { BEASTS, N, have, fresh, kindsIn, book };
