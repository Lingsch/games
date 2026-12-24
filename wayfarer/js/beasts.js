// Wayfarer: Brin's Beast-Book. Brin Quickhand, eleven, teller of stories, is writing down every kind of beast in the
// Vale so that the stories have the right number of legs. Bring her pictures (the Picture Box): every kind she has not
// got is written in, at four coin a kind (Old Tusk pays; cheaper than a tutor), with gifts at 5, 12, 24 and 30 kinds.
// The kinds come from the pictures' own tags (creature keys, the birds, and the thing in the lake).
import { S, X, dayOf, pick } from './core.js';
import { Q } from './quests.js';

export const BEASTS = {
  wolf: 'That is a wolf. You were quite close to it. Did it see you? I think that it did, look at its ears.', greymane: 'That is Greymane. He is so much older than I had thought. I had drawn him with his head up.', grimtooth: 'That is Grimtooth. He has got something in his mouth. Is that Pip\'s sword? I will not put that in. I will only write that he was very big.',
  boar: 'A tusker. Old Tusk says that they always know which one of you is afraid. I am going to write that underneath.', bristle: 'That is Old Mother Bristle. She is looking straight at you. She does not look as if she was angry. I am going to give her two pages.', bear: 'A cave bear. I did not know that they had such small eyes.',
  redeye: 'That is Old Redeye. I do not want to look at it for very long. I will write it down quickly, and then I will turn over.', spider: 'A cellar spider. I am going to count the legs. Yes. I always hope that somebody will find one with nine.', bigspider: 'That is the mother of all of the spiders. I am not going to draw her. I will paste in your picture, and I will put a piece of paper over it, so that people can choose.',
  stinger: 'A stinger, from the meadow. Nettle gets her medicine from them. It is so odd, that it can be the same thing.', angryhen: 'It is a hen, but look at how it is standing. What had happened? Had somebody been unkind to it?', rat: 'A rat. It is only an ordinary one. I am glad. Nobody ever puts in the ordinary ones.',
  ratking: 'That is the Rat King. He has got a crown on. He looks so small, underneath it. Do they really all do what he says?', deer: 'A deer. You must have stood so still. You can see right into its eye, and there you are.', rabbit: 'A rabbit. I used to have one. I am going to write her name under it, although this is not her.',
  chicken: 'A chicken. Somebody ought to put them in. People have them all their lives, and then they cannot tell you what colour their feet are.', sheep: 'A sheep. Colm says that he knows every one of his by its face. I looked, and I looked, and in the end I found one that I would know again.', dog: 'A dog. He is waiting for somebody. You can tell, can you not, from the back of his head?',
  muddle: 'That is Muddle! He has got flour on his nose. I am going to put him on the first page, where people will see him.', pony: 'That is Thursday. He does not look like the others. He looks as if he had been told something, and had promised not to say.', greasepig: 'That is the piglet from the Fair. He is running. He is so happy! Nobody told me that he liked it.',
  gilthound: 'Gharro\'s hound. He has got a gold collar on. I wonder if he has ever been in a river.', drowned: 'That is one of the drowned. I will write it down quickly. Did it have a name? I will leave a space for it.', risen: 'It is one of the risen. That is somebody\'s coat. Somebody chose those buttons.',
  skeleton: 'One of the war-dead. He has got his charm on, look, there on the string. I know what that one says. I have read it out.', skelarcher: 'One of the war-dead, with a bow. My uncle could do that. He could hold it like that until you had counted to sixty.', wraith: 'A wraith. You can nearly see through the picture. There is a tree behind it, and then there is only the tree.',
  widow: 'That is the Lantern Widow. She is looking for somebody. I am going to give her a page with nothing else on it, so that she can see all the way round.', inkwraith: 'It is made of ink. It must have been a story once, and then somebody spilled it.', tatters: 'That is Mister Tatters. He used to only stand there. I waved to him once, when I was small, and I have always been a little bit afraid that he saw me.',
  sapling: 'It is a young tree, and it is walking. Nettle says that they are angry about the big oak. I would be.', oldtom: 'That is Old Tom, with the spade. Ned told me about him. They used to have their dinner together, on the wall.', firespirit: 'A fire spirit. It has got a face. I had thought that it would look fierce, and it only looks surprised.',
  bird_crow: 'They are crows. There are seven of them. That is a good number, or it is a very bad one. I shall have to ask Granny Wenlow.', bird_sparrow: 'They are sparrows. They got into all of your other pictures as well. I think that they were following you.', bird_duck: 'Ducks! They always look as if they had just said something. I am going to leave some room for what it was.',
  thing: 'Is that its eye? Is that only its eye? I shall have to sew another page on.',
};
const N = Object.keys(BEASTS).length, ALIAS = { muddlef: 'muddle' };
const book = () => S.world.beasts || (S.world.beasts = {});
const have = () => Object.keys(book()).length;
const kindsIn = () => { const out = new Set(); for (const pic of S.pics || []) for (const t0 of pic.tags || []) { const t = ALIAS[t0] || t0; if (BEASTS[t]) out.add(t); } return [...out]; };
const fresh = () => kindsIn().filter(k => !book()[k]);
const GIFTS = [[5, 'b_brinbeasts', 'This is for you. It is a copy, I did it all again by hand. It is not finished. I asked Old Tusk when a book was finished, and he said that it was when you gave it to somebody.'], [12, 'a_bark_vest', 'Tusk said to give you this. He has had it for sixty years. It was his brother\'s. He does not talk about his brother, and he told me the whole of it last night, and then he said to give it to you.'], [24, 'x_woodmuddle', 'I made this for you. It is Muddle. I did the feet first, and then I had not left enough wood for the rest of him. He does not seem to mind.']];
const { topic, st, set, pay, give, QD } = Q;

QD.beasts = { name: "Brin's Beast-Book", mark: () => null, stages: { 10: () => `Brin Quickhand, at the Varr camp, is writing down every kind of beast that there is in the Vale. She would like a picture of each of them. She has ${have()} kinds, so far.`, 100: () => `There are ${have()} kinds in Brin's book. She says that the others will have to come and find her.` } };
topic('brin', 'Pictures of beasts?', () => st('beasts') === 0 && R_hasBox(), ['I am writing down all the beasts that there are in the Vale. Nobody has done it. In the stories the wolf is always as big as a house, and I want somebody to know what it was really like.', 'You have got a picture box. I saw it. Would you bring me one of each kind? If it is one that I have not got, then Old Tusk will give you four coin. He says that he does not care about the book. He asks me about it every night.'], () => set('beasts', 10));
topic('brin', 'Pictures for the book', () => st('beasts') === 10 && fresh().length > 0, () => {
  const ks = fresh(), n0 = have(), n1 = n0 + ks.length, lines = ks.slice(0, 3).map(k => BEASTS[k]);
  if (ks.length > 3) lines.push(`And there are ${ks.length - 3} more! Wait, wait, I cannot write as fast as this.`);
  for (const [at, , say] of GIFTS) if (n0 < at && n1 >= at) lines.push(say);
  lines.push(n1 >= 30 ? `That is ${n1}. That is thirty! I am going to go and tell Tusk. I think that is all of them. I think that I have done it.` : `That is ${n1} now.`); return lines;
}, () => {
  const ks = fresh(), n0 = have(); for (const k of ks) book()[k] = dayOf(); const n1 = have(); pay(ks.length * 4);
  for (const [at, id] of GIFTS) if (n0 < at && n1 >= at) give(id);
  if (n1 >= 30) { pay(60); set('beasts', 100); }
});
topic('brin', 'How is the book?', () => st('beasts') === 10 && !fresh().length, () => {
  const miss = Object.keys(BEASTS).filter(k => !book()[k] && k !== 'thing');
  return [`I have got ${have()} kinds. At night I think of ones that I have not got, and then I cannot sleep.`, miss.length ? `I have not got ${hint(pick(miss))} yet.` : 'I have nearly all of them. There is only the thing in the lake. Everybody has seen that but me. I go down there, and I sit, and I am very quiet.'];
});
const HINT = { wolf: 'a wolf', greymane: 'Old Greymane', grimtooth: 'Grimtooth', boar: 'a tusker', bristle: 'Old Mother Bristle', bear: 'a cave bear', redeye: 'Old Redeye', spider: 'a cellar spider', bigspider: 'the Web-Mother', stinger: 'a stinger',
  angryhen: 'a hen, when it is angry. I do not know how you would get one to do it', rat: 'a rat', ratking: 'the Rat King', deer: 'a deer', rabbit: 'a rabbit', chicken: 'a chicken', sheep: 'a sheep', dog: 'a dog', muddle: 'Muddle', pony: 'Thursday', greasepig: 'the greased piglet',
  gilthound: 'Gharro\'s hound', drowned: 'a drowned dead', risen: 'a risen villager', skeleton: 'any war-dead', skelarcher: 'a war-dead archer', wraith: 'a wraith', widow: 'the Lantern Widow', inkwraith: 'the Inkwraith', tatters: 'Mister Tatters', sapling: 'a walking sapling',
  oldtom: 'Old Tom', firespirit: 'a fire spirit', bird_crow: 'crows', bird_sparrow: 'sparrows', bird_duck: 'ducks' };
const hint = k => HINT[k] || 'that one';
const R_hasBox = () => (S.inv || []).some(e => e.id === 'x_picto') || (S.pics || []).length > 0;
X.beastTest = { BEASTS, N, have, fresh, kindsIn, book };
