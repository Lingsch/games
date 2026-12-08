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
  ['die', () => st('bones') === 100, 'The Bonewright\'s coin die had a mark cut into its back: a ring of tally lines, like somebody counting. Not a summoner\'s mark. Not anybody\'s I know.'],
  ['letter', () => !!flag('gravelordDead') || !!S.world.darkEnd, 'In the Gravelord\'s keep: a letter in Orvane\'s hand, to "the Choir Below". He begs it for his war back. "You gave us the dead once. Give them again and I will count for you."'],
  ['engine', () => st('west12') === 100 || !!flag('ellChoir'), 'Under the Red Reach: the summoners dug toward something that answered when they called the dead. It counts. It is a machine, and it was here before any of us.'],
];
const found = () => CLUES.filter(([k]) => S.world.thread?.[k]).length;
QD.thread = { name: 'The Long Thread', mark: () => null, stages: {
  10: () => `One thread runs under the Vale, the coast and the Reach. I have ${found()} of the pieces. ${CLUES.filter(([k]) => S.world.thread?.[k]).map(c => c[2]).join(' ')}`,
  20: () => 'I have all three pieces. Harron Ashlar, in his tower, knows more about the summoner wars than anyone alive. He should hear them together.',
  100: 'Harron put the pieces together: the summoner wars were fought with power borrowed from machines buried under the world long ago, by someone else, to count it. He drew me a chart of where the hum is loudest. Every land beyond the passes has one.' } };
function check() {
  const t = S.world.thread = S.world.thread || {}; let any = false;
  for (const [k, ok, line] of CLUES) if (!t[k] && ok()) { t[k] = 1; any = true; R.journal(line); X.toast?.('A piece of the long thread.', 'quest'); }
  if (any) { if (!st('thread')) set('thread', 10); if (found() >= 3 && st('thread') < 20) set('thread', 20); }
}
let tT = 0; { const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tT -= dt) > 0 || !S.world || !G.player) return; tT = 3; check(); }; }
// the die: ask Harron about it once you have it
topic('corwin', 'The mark on the Bonewright\'s die', () => !!S.world.thread?.die && !flag('harronDie'), ['A ring of tally lines? Show me. ...No. No summoner used this. It is older than the Fourfold Law, older than the wars.', 'It looks like something keeping count. I do not like things that keep count of us. Bring me anything else like it.'], () => setFlag('harronDie'));
// all three: the chart
topic('corwin', 'A drowned lich, a buried city, and bone coins', () => st('thread') === 20, ['Sit down. No, I will sit down. Tell me again. The die. Orvane\'s letter. The thing under the Reach that counts.', '...We were taught the summoners were great. That they called the dead by their own strength. They did not. They borrowed it. From machines under the ground that someone else put there, long before people, to count the world. The summoners found them and asked for power, and the machines gave it, and counted the price.', 'The wars were not a war between summoners. They were a ledger.', 'Here. I am drawing where the hum is loudest. The Vale, the coast, the Reach. And here, and here, and here: every land past the passes. There is one under each. Somebody should go and look. Not me. My knees.'],
  () => { set('thread', 100); give('b_humchart'); R.journal('Harron says the summoners borrowed their power from counting-machines buried under the world. There is one under every land. He gave me his chart.'); disp('corwin', 20); });
// others who have heard the hum say a word about it once you know
topic('ash', 'Harron says there is one under every land', () => st('thread') === 100 && !flag('ashThread'), ['Under every land. Yes. We have always known there was more than one. The hum has an echo, on still nights. From the north, and the south, and further.', 'Go and listen to the echoes, child. Somebody has to, who is not already listening.'], () => setFlag('ashThread'));
topic('ell', 'Harron says there is one under every land', () => st('thread') === 100 && !flag('ellThread'), ['The Third Company had orders for a second dig, in the south. Signed for the shovels myself. The orders were burned when the war ended. I do not know why I remember that.'], () => setFlag('ellThread'));
X.threadTest = { check, found };
