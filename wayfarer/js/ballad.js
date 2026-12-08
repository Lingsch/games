// Wayfarer: the song about you. Jory the Fiddler, on Fair Day, will play the song he has been making about you, a
// verse for each thing you have done that a fair crowd would want to hear about (up to five, the newest last).
// Fewer than two and there is no song yet.
import { S, X } from './core.js';
import { Q } from './quests.js';

const { topic, st, flag } = Q;
const VERSES = [
  [() => st('b_greymane') >= 20, "Old Greymane's den is quiet, and the sheep are sleeping sound. / Somebody had a word with him. He won't be coming round."],
  [() => st('bones') >= 100, 'They went down to the Ossuary where the coin-press used to ring, / and came back up holding the die, which is a dangerous sort of thing.'],
  [() => !!flag('bellHung'), 'They raised the bell from Dunmere that drowned in sixty-one. / It rings a little flat these days, but still, it rings, and that is done.'],
  [() => !!flag('raceOpen'), "Down the race beneath the mill a boy was holding shut the gate. / The wheel is turning now. Old Haskett says it's turning late."],
  [() => !!flag('beatGilly'), 'They ran the walls of Halwick and they left young Gilly blown. / She says she let them do it. Gilly says that on her own.'],
  [() => !!S.world.dog, "They've got the miller's dog now, and the dog has got a stick. / He brings it back, eventually. He isn't very quick."],
  [() => (S.stats.brawlsWon || 0) >= 2, "They've knocked down Bram the tanner, and they knocked down others too. / I won't be fighting them myself. I'm only telling you."],
  [() => (S.stats.bakesWon || 0) >= 1, "They baked a thing for Mabel and it beat out Marta's pie. / Marta isn't speaking. Nobody will tell you why."],
  [() => (S.stats.glided || 0) >= 100, "They jumped off something high one day with a bedsheet and a hope. / Old Hobb says it's a glider. Hobb would say it was a rope."],
  [() => (S.stats.crowT || 0) > 20, "They had a word with Granny and they flew off as a crow. / Or so the crows are saying. Crows are liars, as you know."],
  [() => !!flag('buskFine'), "They play a little fiddle, and they don't play it too bad. / I've heard worse at a wedding. I was playing. I was sad."],
  [() => (S.stats.framed || 0) >= 1, "There's someone in the Watch-house who says it wasn't them. / The Warden says it was. I'm saying nothing. Ahem."],
];
const mine = () => VERSES.filter(([ok]) => ok()).map(([, v]) => v);
topic('fiddler', 'Is there a song about me?', () => true, () => {
  const v = mine(); if (v.length < 2) return ['A song about you? Do something first. Something with a rhyme in it.'];
  S.stats.ballads = (S.stats.ballads || 0) + 1; X.sfx?.('fiddle');
  return ['Right. This one is new. Mind your feet.', ...v.slice(-5).map(x => x.split(' / ').join('\n')), 'And that is the song. It wants a chorus. Go and do something with a chorus in it.'];
});
X.balladTest = { mine, VERSES };
