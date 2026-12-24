// Wayfarer: the long thread (Build 6.2). The one story that runs under every land. Three pieces so far, one in each:
//   the Vale: the Bonewright's coin die carries a mark, a ring of tally lines, that is not a summoner's mark;
//   the Salt Coast: Orvane the Gravelord kept a letter in his keep, written to "the Choir Below", asking for his war back;
//   the Red Reach: the Counting Engine under Deepcut, and Quartermaster Ell's word that the summoners dug toward it.
// Find any one and the journal starts "The Long Thread"; with all three, Harron Ashlar puts them together: the summoner
// wars were fought with power borrowed from machines buried under the world by someone else, long ago, to count it.
// He draws a chart of where the hum is loudest. Every land beyond the passes has one. That is the next chapter's door.
import { G, S, X, on } from './core.js';
import * as R from './rules.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';

const { topic, st, flag, setFlag, set, give, has, disp, QD } = Q;
const CLUES = [
  ['die', () => st('bones') === 100, 'There is a mark on the back of the Bonewright\'s die. It is a ring of tally lines, as if somebody had been counting. It is not a summoner\'s mark. I have not seen it anywhere else.'],
  ['letter', () => !!flag('gravelordDead') || !!S.world.darkEnd, 'I found a letter in the Gravelord\'s keep. Orvane wrote it himself, to "the Choir Below". He asks it to let him have his war back. "You gave us the dead once before. Give them to us again, and I will count for you."'],
  ['engine', () => st('west12') === 100 || !!flag('ellChoir'), 'The summoners were digging towards something, under the Red Reach. Whenever they called the dead, it answered. It counts. It is a machine, and it was there before there were any people.'],
];
const found = () => CLUES.filter(([k]) => S.world.thread?.[k]).length;
QD.thread = { name: 'The Long Thread', mark: () => null, stages: {
  10: () => `One thread runs under the Vale, the coast and the Reach. I have ${found()} of the pieces. ${CLUES.filter(([k]) => S.world.thread?.[k]).map(c => c[2]).join(' ')}`,
  20: () => 'I have three pieces of it now. Harron Ashlar, in his tower, knows more about the summoner wars than anybody else who is still alive. I ought to tell him about all three at once.',
  100: 'Harron has put the three pieces together. The summoners did not have any power of their own. They borrowed it, from machines that somebody had buried under the world a long time ago, in order to count it. He has drawn me a chart of where the hum is loudest. There is a place like that in every land beyond the passes.' } };
function check() {
  const t = S.world.thread = S.world.thread || {}; let any = false;
  for (const [k, ok, line] of CLUES) if (!t[k] && ok()) { t[k] = 1; any = true; R.journal(line); X.toast?.('A piece of the long thread.', 'quest'); }
  if (any) { if (!st('thread')) set('thread', 10); if (found() >= 3 && st('thread') < 20) set('thread', 20); }
}
let tT = 0; { const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tT -= dt) > 0 || !S.world || !G.player) return; tT = 3; check(); }; }
// the die: ask Harron about it once you have it
topic('corwin', 'The mark on the Bonewright\'s die', () => !!S.world.thread?.die && !flag('harronDie'), ['A ring of tally lines? Would you show me? ...No. No summoner ever used that. It is older than the Law is. It must be older than the wars.', 'It looks as though something had been keeping count. I would like to know what of. If you find anything else with that on it, would you bring it to me? Not to anybody else.'], () => setFlag('harronDie'));
// all three: the chart
topic('corwin', 'A drowned lich, a buried city, and bone coins', () => st('thread') === 20, ['Sit down. No. I am going to sit down. Tell me again. The die. Orvane\'s letter. The thing under the Reach that counts.', '...They taught us that the summoners were great men, and that they called up the dead by their own strength. It was not their own. They had borrowed it. There are machines under the ground, and somebody put them there to count the world, long before there was anybody in it. The summoners found them, and asked them for something, and it was given to them. And it was written down, every time.', 'We thought that we were fighting each other. I am only thinking about how it must have looked from below. I think that it must have looked like people paying.', 'Here. I am drawing where the hum is loudest. The Vale, the coast, the Reach. And here, and here, and here: every land past the passes. There is one under each. Somebody ought to go and look. I would have gone, forty years ago. I would have been so happy.'],
  () => { set('thread', 100); give('b_humchart'); R.journal('Harron says that the summoners borrowed their power, from machines that lie under the world and count it. There is one under every land. He has given me his chart.'); disp('corwin', 20); });
// others who have heard the hum say a word about it once you know
topic('ash', 'Harron says there is one under every land', () => st('thread') === 100 && !flag('ashThread'), ['Under every land. Yes. We have always known that there was more than one. When the night is quite still the hum comes back to us, a little later, from the north, and then from the south, and then from further away.', 'Go and listen to the others, child. I would like it to be somebody who does not hear ours all day long.'], () => setFlag('ashThread'));
topic('ell', 'Harron says there is one under every land', () => st('thread') === 100 && !flag('ellThread'), ['The Third Company had orders for another dig, in the south. I signed for the shovels. There were sixty of them. The orders were burned when the war was over, but nobody ever came to ask me about the shovels.'], () => setFlag('ellThread'));
X.threadTest = { check, found };
