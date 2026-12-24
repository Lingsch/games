// Wayfarer: the song about you. Jory the Fiddler, on Fair Day, will play the song he has been making about you, a
// verse for each thing you have done that a fair crowd would want to hear about (up to five, the newest last).
// Fewer than two and there is no song yet.
import { S, X } from './core.js';
import { Q } from './quests.js';

const { topic, st, flag } = Q;
const VERSES = [
  [() => st('b_greymane') >= 20, "The old grey wolf is in the ground, and the fold is shut at night, / and Colm has left the lantern out, for he's used to having the light."],
  [() => st('bones') >= 100, 'They went in at the bone-house door, where the coin was struck by night, / and forty voices that were sold went home when it was light.'],
  [() => !!flag('bellHung'), 'They raised the bell from Dunmere bed that drowned in sixty-one, / and an old man took his hat off then, and so did everyone.'],
  [() => !!flag('raceOpen'), 'There was a boy beneath the mill who was told to hold the gate, / and somebody went down to him, though it was sixty years too late.'],
  [() => !!flag('beatGilly'), 'They ran the walls of Halwick round, and Gilly could not stay, / and she is up there every night, to see how they got away.'],
  [() => !!S.world.dog, "The miller's dog lay by the door from April into May, / till somebody picked up a stick, and threw it a long way."],
  [() => (S.stats.brawlsWon || 0) >= 2, 'They fought with Bram the tanner once, and laid him on the floor, / and picked him up, and dusted him, and walked him to his door.'],
  [() => (S.stats.bakesWon || 0) >= 1, 'They baked a pie on market day, and Mabel broke the crust, / and she was quiet for a while, and said, "That\'s one of us."'],
  [() => (S.stats.glided || 0) >= 100, 'They stepped off from a high, high place, with a sheet and a bit of twine, / and Hobb was standing underneath, and he counted up to nine.'],
  [() => (S.stats.crowT || 0) > 20, 'There were eleven crows that day that sat along the wall, / and then there were eleven and one, and nobody at all.'],
  [() => !!flag('buskFine'), "They play the fiddle in the square, and they don't play long or loud, / but I saw an old man dance to it, by himself, behind the crowd."],
  [() => (S.stats.framed || 0) >= 1, "There's one sits in the Watch-house cell for a thing he never did, / and somebody is walking free, and knows where it was hid."],
];
const mine = () => VERSES.filter(([ok]) => ok()).map(([, v]) => v);
topic('fiddler', 'Is there a song about me?', () => true, () => {
  const v = mine(); if (v.length < 2) return ['About you? There is not one yet. I would like to make one. Go and do something that you would want people to be singing when you are old, and then come and tell me about it.'];
  S.stats.ballads = (S.stats.ballads || 0) + 1; X.sfx?.('fiddle');
  return ['There is one now. I have only ever played it to the horse. Wait a moment. ...All right.', ...v.slice(-5).map(x => x.split(' / ').join('\n')), 'That is as far as I have got. I have left the end of it open. You are not at the end.'];
});
X.balladTest = { mine, VERSES };
