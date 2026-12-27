// Wayfarer: more ways through the six quests of the Choir line (Build 10.9). Until now most steps had one way
// through, and the two that did not were a choice of three people to hand a thing to. These are the other things
// a person could do: learn the hymn instead of leaving it in one man's head, tell Brother Ansel the truth about
// his brother or not, close the crypt after the Deacon is dead and choose who closes it, decide what becomes of
// the six Ned wanted put down, have Old Wenlock pass on what he knows, give the map to the gravedigger or burn
// it, break the die at the smith's or carry it north yourself. None of them is a fork that decides the ending.
// Each one moves one or two of the twenty-five holds in choir.js, and the four proper endings are made of them.
import { S, X, dayOf, hourOf } from './core.js';
import * as R from './rules.js';
import { NPCS, npcAlive, whereIs } from './people.js';
import { Q } from './quests.js';
const { topic, st, flag, setFlag, set, pay, has, disp, QD } = Q;
const jailed = k => (S.npc[k]?.jail || 0) > dayOf(), about = k => npcAlive(k) && !jailed(k);
const dispOf = k => R.dispOf(NPCS[k]);

// Failed or retired quest stage 99 is not a completed quest.
const reached = (id, n) => !S.world.vfall?.fall && st(id) !== 99 && st(id) >= n;

// ---------- Brother Ansel: the hymn ----------
topic('ansel', 'The hymn that closes it', () => reached('graves', 20) && !flag('hymnKnown'),
  () => [st('graves') >= 50 ? "He’d do it every time he went away, even if he was only going as far as the hut. I’d sit with my back against the other side of the door and move my mouth along with him till I could do it too." : "If you’d been up here a bit earlier you might have heard the other one. I came with the idea I’d try it on my own. I got down as far as the door and I could hear him clearing his throat on the other side."], null, () => [
    { t: `Teach it to me. (Speech ${R.sk('speech')})`, then: () => { if (R.sk('speech') >= 20 || dispOf('ansel') >= 60 || st('graves') >= 50 || flag('anselBro') === 'truth') { setFlag('hymnKnown'); R.gain('speech', 5); R.journal('Brother Ansel taught me the hymn that closes the crypt. It is eight lines, and it is sung with the door shut.'); return { lines: ["Eight lines to it. Take a good breath after the fourth. Where you’d go up in the one they do out here you go down in this one. Have the door shut before you start or we could be here all night."] }; }
      R.gain('speech', 1.5); return { lines: ["When he’s away I’ll do it. Please don’t ask me again while he’s downstairs. He was showing us last night how much he could hear through the stone and I’d been talking to a man about going home."] }; } },
    { t: 'Not now.', then: () => null }]);

// ---------- Brother Ansel: his brother ----------
topic('ansel', 'Your brother', () => reached('graves', 50) && !flag('anselBro'),
  ["Edric. He’s a little taller than me now. There’s a place in his left eyebrow where the hair won’t grow. He fell when he was nine and we got told off for putting butter on it. Was he down there?"], null, () => [
    { t: 'He was there. I put him down.', then: () => { setFlag('anselBro', 'truth'); if (dispOf('ansel') >= 40) { setFlag('anselOut', dayOf()); disp('ansel', 10); R.journal('I told Brother Ansel that his brother Edric was among the dead in the crypt, and that I put him down. He has taken off the grey.'); return { lines: ["I used to think about what he’d want for his supper when I got him home. Lately I’ve been thinking if I could just find him a place to lie down. I’m glad you told me. Will you give me a hand getting this thing over my head?"] }; }
      disp('ansel', -15); R.journal('I told Brother Ansel that I put his brother down in the crypt. He did not thank me for it.'); return { lines: ["Is that all you’ve got to say about him? I’ve told you where he fell when he was nine and what we put on the cut and you come back and tell me you put him down. You can go now."] }; } },
    { t: 'He was not there.', then: () => { setFlag('anselBro', 'lie'); R.journal('I told Brother Ansel that his brother was not in the crypt. That was not true.'); return { lines: ["Well, that’s all right, then. There’s places on that map they haven’t been to yet. If you’d said he was there I don’t think I could have gone down for a look. Will you stay a bit?"] }; } },
    { t: 'I did not look at their faces.', then: () => { setFlag('anselBro', 'none'); return { lines: ["I asked you because I thought you might have had to get close. It’s funny, you can have somebody come right up to you in that dark and it’s their feet you find yourself looking at."] }; } }]);
topic('ansel', 'The others in grey', () => !!flag('anselOut') && !flag('anselLeads') && reached('bones', 30) && dispOf('ansel') >= 70,
  ["There’s about thirty between here and the pass. I know who nearly every one of them’s been looking for. If I start with that I think they’ll stay long enough to hear where the money comes from. Give me a chance to go on my own."],
  () => { setFlag('anselLeads', dayOf()); R.journal('Brother Ansel has gone to the rest of the Pale Choir in the Vale, to tell them what he saw and ask them to stop.'); });

// ---------- closing the crypt, once the Deacon is dead ----------
const cryptOpen = () => reached('graves', 50) && !flag('cryptShut');
topic('ansel', 'Sing the crypt shut', () => cryptOpen() && (!!flag('anselOut') || dispOf('ansel') >= 65),
  ["Come round here a moment. I’ve only ever done it facing out and I’d feel a good deal better with somebody between me and those steps.", "Oh, I’d forgotten you get that little bit back at the end. As a boy I’d go down a step at a time singing the same word to see where I sounded best."],
  () => { setFlag('cryptShut', 'ansel'); R.journal('Brother Ansel sang the crypt under the graveyard shut.'); });
topic('wick', 'Help me close the crypt', () => cryptOpen() && !!flag('hymnKnown'),
  ["I’ll hold the door to. I’ll go as far as that with you. I’ll wait if you run out of wind. Sal says I put her off even when I’m only mouthing the words.", "Where you had to take a breath, somebody tried the door. I felt it here, look. There’s the shape of the latch in my hand."],
  () => { setFlag('cryptShut', 'self'); R.gain('speech', 6); R.journal('I sang the crypt under the graveyard shut myself, with the hymn Brother Ansel taught me. Wick Tallow held the door.'); });
topic('maren', 'The crypt is still open', cryptOpen,
  ["Yes, I can close it. Keep this open for me. I need the name they gave the place at the dedication and somebody’s put all the old names in the back under the new ones.", "I’ve signed for it there, just below today’s date. If ever you come in here and find somebody else using this book would you ask them to look at that page? I’d like them to know what I’ve undertaken."],
  () => { setFlag('cryptShut', 'maren'); R.journal('Sister Maren said the rite of closing over the crypt under the graveyard.'); });

// ---------- the Choir's map: two more hands for it ----------
const hasMap = () => reached('graves', 50) && st('graves') < 100 && has('x_map_choir');
topic('wick', "The Choir's map", hasMap,
  ["I’ll have that under the next coffin before anybody comes up for the service. Here’s sixty of my own for letting me see to it. I’d rather not have somebody coming up here with a list of names for me to dig round."],
  () => { if (!hasMap() || !R.removeItem('x_map_choir')) return; pay(60); disp('wick', 15); setFlag('gravesEnd', 'wick'); set('graves', 100); R.journal('I gave the Choir\'s map to Wick Tallow, to bury under the next coffin. Someone called the Gravelord is buying the war dead.'); });
topic('ned', "Burn the Choir's map", hasMap,
  ["I’ve got a good fire for it. Are you sure you’ve read all you mean to read? If there’s anything there you want to ask somebody about you’ll have to do it from memory afterwards.", "That red bit held on quite a while. I had a mind to get the poker and turn it over and see what was on the back. I let it go. Here, you can have the pleasure of emptying it out."],
  () => { if (!hasMap() || !R.removeItem('x_map_choir')) return; disp('ned', 10); setFlag('gravesEnd', 'burned'); set('graves', 100); R.journal('I burned the Choir\'s map at Ned Gravel\'s brazier. Nobody will dig by it again. Nobody in the Vale has read the part marked in red, either.'); });
{ const s0 = QD.graves.stages[100]; QD.graves.stages[100] = () => flag('gravesEnd') === 'wick' ? 'Wick Tallow has the Choir\'s map, to bury under the next coffin. The Ossuary was next on it, in red.' : flag('gravesEnd') === 'burned' ? 'I burned the Choir\'s map. The Ossuary was next on it, in red, and I am the only one who saw that.' : s0(); }

// ---------- Ned Gravel: what becomes of the six ----------
topic('ned', 'What becomes of the six', () => st('ned') >= 20 && st('ned') !== 99 && !S.world.vfall?.fall && !flag('nedEnd'),
  ["I’ve got all six names and where they go. Forty’ll get Wick to put them back. If you want them burnt, look at me and say so. We can always leave them lying here and take our chances."], null, () => [
    { t: 'Pay Wick to rebury them. (40)', then: () => { if (!about('wick')) return { lines: ["There was a time I could’ve done it for you. Watch me try and get off this wall. Well? Do I burn them or do we go home and leave them out?"] }; if (S.gold < 40) return { lines: ["What do I do with that, pay him for one and let you pick a favourite? Come back when you’ve got the forty."] }; S.gold -= 40; setFlag('nedEnd', 'rebury'); disp('ned', 10); disp('wick', 5); R.journal('I paid Wick Tallow to rebury the six that Ned Gravel wanted put down, each in their own grave.'); return { lines: ["I’ll take the list up with him. Some of these go in together. I want to be certain he stops long enough over each to give them their own names."] }; } },
    { t: 'Burn them.', then: () => { setFlag('nedEnd', 'burn'); disp('ned', -15); R.journal('I had the six that Ned Gravel wanted put down burned, so that they would stay down.'); return { lines: ["Go on home. I’ve had money off all six families to bury their people once already. I’d as soon be by myself while I do this."] }; } },
    { t: 'Leave them.', then: () => { setFlag('nedEnd', 'left'); return { lines: ["Tell anybody who asks I’ll be here first thing tomorrow. Please don’t put any words of your own in after that."] }; } }]);

// ---------- Old Wenlock: which lamps matter ----------
topic('wenlock', 'Which lamps matter', () => st('lamps') === 100 && !S.world.vfall?.fall && !flag('lampsTaught'),
  ['Most of them are only lamps. Seven of them are not, and those seven were set where they stand for a reason that is older than the road.', 'I am the last one who knows which seven. I have been meaning to tell somebody for ten years, and I have kept putting it off.'], null, () => [
    { t: 'Teach me.', then: () => { setFlag('lampsTaught', 'me'); R.gain('lamp', 15); R.journal('Old Wenlock taught me which seven lamps on the Shrine Road matter, and why they stand where they do.'); return { lines: ['Then walk the road with me in your head. The one at the west gate. The one at the split oak. The one where the road dips and you cannot see either end of it.', 'Seven. Say them back to me. Good. Now there are two of us, and I can stop lying awake over it.'] }; } },
    { t: 'Teach someone who will still be here in forty years.', then: () => { if (!about('tam')) return { lines: ['I had thought of Tam Reed, in Hollin. He is not there to be taught. It will have to be you, or nobody.'] }; setFlag('lampsTaught', 'tam'); S.world.lampLesson = { promised: dayOf() }; R.journal('Old Wenlock is going to teach Tam Reed of Little Hollin which seven lamps on the Shrine Road matter.'); return { lines: ['Tam Reed, in Hollin. He has carried oil for me for years and has never once asked what it was for. That is the right sort of person.', 'I will have him walk the road with me this week, while my knees still allow it.'] }; } },
    { t: 'Another time.', then: () => null }]);

// Wenlock can remember his own promise. Only a later working day records the walk.
const lessonTick = X.questTick;
X.questTick = dt => {
  lessonTick?.(dt);
  const lesson = S.world?.lampLesson;
  if (!lesson || lesson.taught || S.world.vfall?.fall || dayOf() <= lesson.promised) return;
  const hour = hourOf();
  if (hour < 8 || hour >= 18) return;
  const free = key => about(key) && !S.world.moved?.[key] && !S.followers?.includes(key)
    && whereIs(NPCS[key], hour)?.cell === 'vale';
  if (free('tam') && free('wenlock')) lesson.taught = dayOf();
};
topic('wenlock', 'Who learned the seven lamps?', () => !!flag('lampsTaught'), () => {
  if (flag('lampsTaught') === 'me') return ['You did. The one at the west gate first.'];
  return [S.world.lampLesson?.taught ? 'Tam Reed. We walked the road together.' : 'I promised to show Tam Reed.'];
});
topic('tam', 'Which lamps did Wenlock show you?', () => !!S.world.lampLesson?.taught,
  ['We started at the west gate. He had me count all seven on the way back.']);

// ---------- the die: two more ends for it ----------
const hasDie = () => st('bones') === 30 && has('x_die');
const quiet = (f, ...ids) => { setFlag(f); for (const k of ids) S.world.dead[k] = dayOf() + 9999; };
topic('brann', 'Break this on your anvil', hasDie,
  ['I do not like the look of that. I do not like the weight of it either. It is heavier than a thing that size should be.', 'Stand back from the anvil. If it is going to be broken, it will be broken once, and all the way through.', 'There. Four pieces. They are going into the quench and then into the river, and I would thank you never to bring me another one.'],
  () => { if (!hasDie() || !R.removeItem('x_die')) return; disp('ilse', -8); disp('brann', 8); setFlag('bonesEnd', 'broken'); quiet('wasteQuiet', 'oss1', 'oss2', 'wasterisen', 'wraith1'); set('bones', 100); R.journal('Brann Coldiron broke the coin die into four pieces on his anvil and put them in the river. Nobody paid me for it. Someone called the Gravelord, north of the pass, is still owed his tithe.'); });
topic('maren', 'I will carry the die north myself', hasDie,
  ['Over the pass, to the one who is owed. You mean to put it into his hands, or to break it in front of him.', 'Then it is not buried and it is not broken. It is only carried, and everything depends on the one who carries it.', 'Do not sleep with it under your head. Do not let anyone strike a coin with it, least of all to see whether it still works.'],
  () => { if (!hasDie()) return; setFlag('bonesEnd', 'kept'); set('bones', 100); R.journal('I have kept the coin die. I mean to carry it north over the pass myself, to the one called the Gravelord, and end it where it starts.'); });
{ const s0 = QD.bones.stages[100]; QD.bones.stages[100] = () => flag('bonesEnd') === 'broken' ? 'Brann Coldiron broke the die on his anvil and put the pieces in the river. The pass stays shut. Whoever is north of it is still owed.' : flag('bonesEnd') === 'kept' ? (has('x_die') ? 'I have kept the die, and I am carrying it north myself. Whoever is north of the pass is still owed.' : 'I kept the die to carry north. I no longer have it.') : s0(); }
const gravesGoal = QD.graves.localGoal, bonesGoal = QD.bones.localGoal;
QD.graves.localGoal = c => gravesGoal(c) || (hasMap() && Q.speakTo('wick', 'ned'));
QD.bones.localGoal = c => bonesGoal(c) || (hasDie() && Q.speakTo('brann'));
X.choir2Test = { hasMap, hasDie, cryptOpen };
