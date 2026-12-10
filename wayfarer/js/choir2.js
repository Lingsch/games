// Wayfarer: more ways through the six quests of the Choir line (Build 10.9). Until now most steps had one way
// through, and the two that did not were a choice of three people to hand a thing to. These are the other things
// a person could do: learn the hymn instead of leaving it in one man's head, tell Brother Ansel the truth about
// his brother or not, close the crypt after the Deacon is dead and choose who closes it, decide what becomes of
// the six Ned wanted put down, have Old Wenlock pass on what he knows, give the map to the gravedigger or burn
// it, break the die at the smith's or carry it north yourself. None of them is a fork that decides the ending.
// Each one moves one or two of the twenty-five holds in choir.js, and the four proper endings are made of them.
import { S, X, dayOf } from './core.js';
import * as R from './rules.js';
import { NPCS, npcAlive } from './people.js';
import { Q } from './quests.js';
const { topic, st, flag, setFlag, set, pay, has, disp, QD } = Q;
const jailed = k => (S.npc[k]?.jail || 0) > dayOf(), about = k => npcAlive(k) && !jailed(k);
const dispOf = k => R.dispOf(NPCS[k]);

// ---------- Brother Ansel: the hymn ----------
topic('ansel', 'The hymn that closes it', () => st('graves') >= 20 && !flag('hymnKnown'),
  ['There is a hymn that opens the ground and there is a hymn that closes it. The Deacon only ever taught us the first.', 'I learned the second by listening at the crypt door when he thought we had all gone up. I have never sung it aloud to anyone.'], null, () => [
    { t: `Teach it to me. (Speech ${R.sk('speech')})`, then: () => { if (R.sk('speech') >= 20 || dispOf('ansel') >= 60 || st('graves') >= 50 || flag('anselBro') === 'truth') { setFlag('hymnKnown'); R.gain('speech', 5); R.journal('Brother Ansel taught me the hymn that closes the crypt. It is eight lines, and it is sung with the door shut.'); return { lines: ['Listen, then. It is eight lines, and the tune falls in the places where you expect it to rise.', 'Sing it at the crypt door with the door shut. If you sing it with the door open it does nothing at all.', 'Now there are two of us who know it. I have wanted that for longer than I knew.'] }; }
      R.gain('speech', 1.5); return { lines: ['I cannot. If he heard that I had passed it on, he would sing me down there with the rest of them.', 'Ask me again when he is no longer under our feet.'] }; } },
    { t: 'Not now.', then: () => null }]);

// ---------- Brother Ansel: his brother ----------
topic('ansel', 'Your brother', () => st('graves') >= 50 && !flag('anselBro'),
  ['You have been down there, and you came back up, so you saw all of them.', 'My brother is Edric. He is taller than I am, and he has a split in his left eyebrow from a fall when he was nine. Was he there?'], null, () => [
    { t: 'He was there. I put him down.', then: () => { setFlag('anselBro', 'truth'); if (dispOf('ansel') >= 40) { setFlag('anselOut', dayOf()); disp('ansel', 10); R.journal('I told Brother Ansel that his brother Edric was among the dead in the crypt, and that I put him down. He has taken off the grey.'); return { lines: ['Then he is lying still, which is more than the Choir ever gave him.', 'I dug for them for a year to get him back. I would have dug for another year. Thank you for saying it to my face.', 'I am taking off the grey. I do not know yet what I am without it.'] }; }
      disp('ansel', -15); R.journal('I told Brother Ansel that I put his brother down in the crypt. He did not thank me for it.'); return { lines: ['You put him down. You say it the way a man says he has drowned a dog.', 'I asked and you answered. I will not thank you for the answer.'] }; } },
    { t: 'He was not there.', then: () => { setFlag('anselBro', 'lie'); R.journal('I told Brother Ansel that his brother was not in the crypt. That was not true.'); return { lines: ['Not there. Then he is still walking somewhere, and the Deacon never had him.', 'I will keep looking. The map showed other places besides this one.'] }; } },
    { t: 'I did not look at their faces.', then: () => { setFlag('anselBro', 'none'); return { lines: ['No. I do not suppose anyone does look.', 'Then I still do not know, and I will go on as I was until I do.'] }; } }]);
topic('ansel', 'The others in grey', () => !!flag('anselOut') && !flag('anselLeads') && st('bones') >= 30 && dispOf('ansel') >= 70,
  ['There are about thirty of us in the grey between here and the pass. Most of them are there for one grave, the same as I was.', 'They will not listen to the Warden and they will not listen to the temple. They might listen to one of their own who has stopped digging.', 'I will go to them and tell them what was in the crypt, and who is paid for it. If I do not come back, then it did not work.'],
  () => { setFlag('anselLeads', dayOf()); R.journal('Brother Ansel has gone to the rest of the Pale Choir in the Vale, to tell them what he saw and ask them to stop.'); });

// ---------- closing the crypt, once the Deacon is dead ----------
const cryptOpen = () => st('graves') >= 50 && !flag('cryptShut');
topic('ansel', 'Sing the crypt shut', () => cryptOpen() && (!!flag('anselOut') || dispOf('ansel') >= 65),
  ['I have never sung it aloud. I will do it tonight, with the door shut, the way it is meant to be done.', 'If it works you will hear nothing at all afterwards. That is how you will know it has worked.'],
  () => { setFlag('cryptShut', 'ansel'); R.journal('Brother Ansel sang the crypt under the graveyard shut.'); });
topic('wick', 'Help me close the crypt', () => cryptOpen() && !!flag('hymnKnown'),
  ['You know the words to it? Then I will hold the door and you sing, and I will try not to hear a line of it.', 'It is shut. I felt it go through the door and into my hands. I will mortar the frame in the morning, and that will be the end of it.'],
  () => { setFlag('cryptShut', 'self'); R.gain('speech', 6); R.journal('I sang the crypt under the graveyard shut myself, with the hymn Brother Ansel taught me. Wick Tallow held the door.'); });
topic('maren', 'The crypt is still open', cryptOpen,
  ['An open crypt is the temple\'s business, whatever the Watch may say about it. I will say the rite of closing over it at dawn.', 'It is an old rite and a long one. It holds for as long as the one who said it meant what she said.'],
  () => { setFlag('cryptShut', 'maren'); R.journal('Sister Maren said the rite of closing over the crypt under the graveyard.'); });

// ---------- the Choir's map: two more hands for it ----------
const hasMap = () => st('graves') >= 50 && st('graves') < 100 && has('x_map_choir');
topic('wick', "The Choir's map", hasMap,
  ['Every one of mine is on here. Every grave I ever dug, and my father\'s before me, each with a red mark beside it.', 'Give it to me. It goes into the ground with the next one I bury, under the box, where nobody ever digs twice.'],
  () => { R.removeItem('x_map_choir'); pay(60); disp('wick', 15); setFlag('gravesEnd', 'wick'); set('graves', 100); R.journal('I gave the Choir\'s map to Wick Tallow, to bury under the next coffin. Someone called the Gravelord is buying the war dead.'); });
topic('ned', "Burn the Choir's map", hasMap,
  ['A list of where everybody is lying. No good ever came of keeping a list like that.', 'Put it on the brazier. I will stand here until it is ash, and then I will rake the ash into the path.'],
  () => { R.removeItem('x_map_choir'); disp('ned', 10); setFlag('gravesEnd', 'burned'); set('graves', 100); R.journal('I burned the Choir\'s map at Ned Gravel\'s brazier. Nobody will dig by it again. Nobody in the Vale has read the part marked in red, either.'); });
{ const s0 = QD.graves.stages[100]; QD.graves.stages[100] = () => flag('gravesEnd') === 'wick' ? 'Wick Tallow has the Choir\'s map, to bury under the next coffin. The Ossuary was next on it, in red.' : flag('gravesEnd') === 'burned' ? 'I burned the Choir\'s map. The Ossuary was next on it, in red, and I am the only one who saw that.' : s0(); }

// ---------- Ned Gravel: what becomes of the six ----------
topic('ned', 'What becomes of the six', () => st('ned') >= 20 && !flag('nedEnd'),
  ['Six of them are lying in the grass where they dropped. They cannot stay there, whatever else happens.', 'Wick can put them back properly, each one in their own place, but it is three days of digging and he will want paying for it. Or there is the brazier. Or we leave them where they are and hope.'], null, () => [
    { t: 'Pay Wick to rebury them. (40)', then: () => { if (!about('wick')) return { lines: ['Wick is not here to do it. It will have to be one of the other two ways.'] }; if (S.gold < 40) return { lines: ['He will not dig for three days on a promise. Come back when you have the forty.'] }; S.gold -= 40; setFlag('nedEnd', 'rebury'); disp('ned', 10); disp('wick', 5); R.journal('I paid Wick Tallow to rebury the six that Ned Gravel wanted put down, each in their own grave.'); return { lines: ['That is the right way to do it. Each of them had a name, and I can still tell you all six.', 'I will stand by him while he does it, and say them as they go down.'] }; } },
    { t: 'Burn them.', then: () => { setFlag('nedEnd', 'burn'); disp('ned', -15); R.journal('I had the six that Ned Gravel wanted put down burned, so that they would stay down.'); return { lines: ['It will keep them down. It is not how any one of them asked to go.', 'I will do it myself. Do not ask me to be glad about it.'] }; } },
    { t: 'Leave them.', then: () => { setFlag('nedEnd', 'left'); return { lines: ['Then we hope. I have not had much luck with hoping this year.'] }; } }]);

// ---------- Old Wenlock: which lamps matter ----------
topic('wenlock', 'Which lamps matter', () => st('lamps') === 100 && !flag('lampsTaught'),
  ['Most of them are only lamps. Seven of them are not, and those seven were set where they stand for a reason that is older than the road.', 'I am the last one who knows which seven. I have been meaning to tell somebody for ten years, and I have kept putting it off.'], null, () => [
    { t: 'Teach me.', then: () => { setFlag('lampsTaught', 'me'); R.gain('lamp', 15); R.journal('Old Wenlock taught me which seven lamps on the Shrine Road matter, and why they stand where they do.'); return { lines: ['Then walk the road with me in your head. The one at the west gate. The one at the split oak. The one where the road dips and you cannot see either end of it.', 'Seven. Say them back to me. Good. Now there are two of us, and I can stop lying awake over it.'] }; } },
    { t: 'Teach someone who will still be here in forty years.', then: () => { if (!about('tam')) return { lines: ['I had thought of Tam Reed, in Hollin. He is not there to be taught. It will have to be you, or nobody.'] }; setFlag('lampsTaught', 'tam'); R.journal('Old Wenlock is going to teach Tam Reed of Little Hollin which seven lamps on the Shrine Road matter.'); return { lines: ['Tam Reed, in Hollin. He has carried oil for me for years and has never once asked what it was for. That is the right sort of person.', 'I will have him walk the road with me this week, while my knees still allow it.'] }; } },
    { t: 'Another time.', then: () => null }]);

// ---------- the die: two more ends for it ----------
const hasDie = () => st('bones') === 30 && has('x_die');
const quiet = (f, ...ids) => { setFlag(f); for (const k of ids) S.world.dead[k] = dayOf() + 9999; };
topic('brann', 'Break this on your anvil', hasDie,
  ['I do not like the look of that. I do not like the weight of it either. It is heavier than a thing that size should be.', 'Stand back from the anvil. If it is going to be broken, it will be broken once, and all the way through.', 'There. Four pieces. They are going into the quench and then into the river, and I would thank you never to bring me another one.'],
  () => { R.removeItem('x_die'); disp('ilse', -8); disp('brann', 8); setFlag('bonesEnd', 'broken'); quiet('wasteQuiet', 'oss1', 'oss2', 'wasterisen', 'wraith1'); set('bones', 100); R.journal('Brann Coldiron broke the coin die into four pieces on his anvil and put them in the river. Nobody paid me for it. Someone called the Gravelord, north of the pass, is still owed his tithe.'); });
topic('maren', 'I will carry the die north myself', hasDie,
  ['Over the pass, to the one who is owed. You mean to put it into his hands, or to break it in front of him.', 'Then it is not buried and it is not broken. It is only carried, and everything depends on the one who carries it.', 'Do not sleep with it under your head. Do not let anyone strike a coin with it, least of all to see whether it still works.'],
  () => { setFlag('bonesEnd', 'kept'); set('bones', 100); R.journal('I have kept the coin die. I mean to carry it north over the pass myself, to the one called the Gravelord, and end it where it starts.'); });
{ const s0 = QD.bones.stages[100]; QD.bones.stages[100] = () => flag('bonesEnd') === 'broken' ? 'Brann Coldiron broke the die on his anvil and put the pieces in the river. The pass stays shut. Whoever is north of it is still owed.' : flag('bonesEnd') === 'kept' ? (has('x_die') ? 'I have kept the die, and I am carrying it north myself. Whoever is north of the pass is still owed.' : 'I kept the die to carry north. I no longer have it.') : s0(); }
X.choir2Test = { hasMap, hasDie, cryptOpen };
