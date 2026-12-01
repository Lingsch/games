// Build 18i: the lengthening pass, part 4. The hand-written side quests (talk18d/e/f1-f3): one more exchange when the
// quest is offered and one more at hand-in, picked from a pool that fits the job (hunt, boss, gather, errand), with the
// quest's own numbers and items filled in. Only talks still at one exchange get one; the shared shapes are left alone.
import { CONVO } from './convo18.js';
import { QUESTS } from './data.js';
import { TDEFS } from './talk18t.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const rg = n => ({ fx: { regard: n } });

const kindOf = o => {
  if (!o) return 'errand';
  if (o.named || o.bosses || o.leader) return 'boss';
  if (o.collect || o.gather || o.item) return 'gather';
  if (o.kill || o.mobs) return 'hunt';
  return 'errand';
};

// offer: [npc line, replies...]; o is the quest's objective, n its count
const OFFER = {
  hunt: [
    o => [`${o.n || 'A dozen'}. That's what it'll take before the rest think twice. Fewer and they'll just be annoyed.`, q('Why that many?', "Why that many?", "Because I counted the last time someone did fewer."), h("Then more.", "Then I'll do more.", "I won't stop you.")],
    o => ["They hunt in threes. Two in front where you can see them. One behind where you can't.", b("Watch behind.", "I'll watch behind.", "Good."), f("I'll spin a lot.", "I'll just spin round a lot.", "That works too.")],
    o => ["Don't chase the ones that run. They run to where the others are waiting. Every time.", b("No chasing.", "No chasing.", "No chasing."), h("Let them wait.", "Let them wait for me.", "Your funeral.")],
    o => ["People here have stopped going out after dark. I'd like them to start again. That's all this is.", k("They will.", "They will.", "Thank you."), b("After dark.", "After dark, then.", "After dark.")],
    o => ["Some of them used to be ordinary. Something got into them. It doesn't matter now. It mattered before.", k("I'm sorry.", "I'm sorry.", "So am I."), q('What got into them?', "What got into them?", "If I knew that I'd be fixing it, not paying you.")],
    o => ["Count them as you go. Out loud, if it helps. It helps me.", f("Out loud.", "One. Two.", "Like that. Keep going."), b("I'll count.", "I'll count.", "Good.")],
  ],
  boss: [
    o => ["Others have tried. They came back slower. Some didn't come back. I'm telling you so you can't say I didn't.", b("Noted.", "Noted.", "Good."), h("They weren't me.", "They weren't me.", "No. They weren't.")],
    o => ["The rest will break when the leader falls. They always do. Nothing holds a rabble together like one big bully.", q('And if not?', "And if the leader doesn't fall?", "Then you'll find out how fast you can run."), h("It'll fall.", "The leader falls.", "Then go.")],
    o => ["Take a friend. Take two. Nobody will think less of you. I'll think more of you, if you come back.", k("I'll take friends.", "I'll take friends.", "Good."), f("I'm my own friend.", "I'm my own best friend.", "Then take both of you.")],
    o => ["This one's clever. Cleverer than you'd think. Expect a trick halfway through. Don't be surprised. Be ready.", b("Ready.", "I'll be ready.", "Good."), q('What trick?', "What sort of trick?", "If I knew, I'd tell you. It's always something.")],
    o => ["When it's done, bring proof. People here won't sleep on a rumour. They'll sleep on proof.", b("Proof.", "Proof, then.", "Proof."), k("They'll sleep.", "They'll sleep tonight.", "I hope so.")],
    o => ["I've thought about doing it myself. Every night. Then I look at my hands and I think about paying someone.", f("Good thinking.", "Good thinking.", "I'm full of it."), k("Leave it to me.", "Leave it to me.", "Gladly.")],
  ],
  gather: [
    o => [`${o.n || 'A handful'}${o.item ? ` ${o.item}` : ''}. Not all of them will have it. Don't be gentle with the ones that do.`, q('Not all of them?', "Why don't they all have it?", "Same reason not every apple has a worm."), b("I'll find enough.", "I'll find enough.", "Good.")],
    o => ["Whole ones, if you can. Broken ones I can use. Whole ones I can sell. I like selling.", f("Whole ones.", "Whole ones, for profit.", "For profit."), b("Whole.", "Whole, if I can.", "Thank you.")],
    o => ["Put them somewhere dry. Not your pockets. Everyone puts them in their pockets.", f("Not my pockets.", "Not my pockets.", "Never your pockets."), k("Somewhere dry.", "Somewhere dry.", "Thank you.")],
    o => ["It's not much to ask. That's what everyone says before they go and find out it is.", b("I'll find out.", "I'll find out.", "You will."), h("It's not much.", "It's not much.", "We'll see.")],
    o => ["I'd go myself. My knees say no. My knees have been saying no since spring.", k("Rest your knees.", "Rest your knees.", "They thank you."), f("Tell your knees.", "Tell your knees I'm coming.", "They're relieved.")],
  ],
  errand: [
    o => ["They'll want to talk. Let them. People out there don't get many visitors. You might learn something.", k("I'll listen.", "I'll listen.", "Good."), q('Learn what?', "Learn what?", "Whatever they say twice. That's the true bit.")],
    o => ["Go straight there. Don't wander. People who wander out here come back with stories, or don't come back.", b("Straight there.", "Straight there.", "Straight there."), f("I like stories.", "I like stories.", "Then wander after.")],
    o => ["It's a small thing. Small things matter more than people think. Ask anyone who's lost a small thing.", k("I'll do it.", "I'll do it.", "Thank you."), b("Small things.", "Small things matter.", "They do.")],
    o => ["Look properly. Not a glance. People glance and miss everything. I've been glancing for weeks.", b("Properly.", "Properly.", "Properly."), q('What am I looking for?', "What am I looking for?", "Whatever doesn't belong. You'll know.")],
    o => ["Come back and tell me. Even if it's nothing. Especially if it's nothing. I'll sleep better.", k("I'll tell you.", "I'll tell you either way.", "Thank you."), b("Even nothing.", "Even if it's nothing.", "Especially then.")],
  ],
};
const DONE = {
  hunt: [
    ["It's quieter. You can hear birds again. I'd forgotten we had birds.", k("Good birds.", "Good birds.", "Good birds.", rg(1)), b("Quieter.", "Quieter.", "Quieter.")],
    ["They'll come back. They always do. But fewer, and slower, and that's the job.", b("Fewer.", "Fewer's the job.", "Exactly.", rg(1)), h("I'll come back too.", "So will I.", "I'm counting on it.")],
    ["Somebody went out after dark last night. Came home fine. First time in a month.", k("Good.", "Good.", "Very good.", rg(1)), f("Brave somebody.", "Brave somebody.", "Brave and lucky.")],
    ["You look tired. Sit. Have something to drink. You've earned that and the money both.", k("Thank you.", "Thank you.", "Sit.", rg(1)), f("Just the money.", "Just the money, thanks.", "Suit yourself.")],
  ],
  boss: [
    ["I'll tell people. They won't believe me. Then they'll see for themselves and buy you a drink.", f("Several drinks.", "Several drinks.", "Several.", rg(1)), k("No need.", "No need to tell them.", "I'll tell them anyway.")],
    ["Everyone's been holding their breath for a month. You can hear them letting it out.", k("Let them.", "Let them breathe.", "They are.", rg(1)), b("Done.", "Done.", "Done.")],
    ["I didn't think you'd come back. I'm glad I was wrong. I'm not often glad to be wrong.", f("Get used to it.", "Get used to it.", "I'll try.", rg(1)), k("Glad too.", "So am I.", "Good.")],
    ["That one's been trouble since before I was born. Now it's nothing. Strange, how fast that happens.", b("Fast.", "Fast, at the end.", "Always is.", rg(1)), h("Next one.", "Who's next?", "Ask me tomorrow.")],
  ],
  gather: [
    ["Good ones. Better than I hoped. I'll put them to use before the day's out.", k("Use them well.", "Use them well.", "I will.", rg(1)), b("Good.", "Good.", "Good.")],
    ["You didn't put them in your pockets. I can tell. Thank you. Nobody listens about pockets.", f("I listened.", "I listened.", "You did.", rg(1)), k("Welcome.", "You're welcome.", "Thank you.")],
    ["That'll last us a while. A season, maybe. Then I'll come looking for you again.", b("Come looking.", "Come looking.", "I will.", rg(1)), f("I'll hide.", "I'll hide.", "I'll find you.")],
  ],
  visit: [
    ["Somebody sent you? Good. Nobody sends anyone out here. I'd started to think they'd forgotten.", k("Not forgotten.", "Not forgotten.", "Good.", rg(1)), b("Sent.", "Sent, and here.", "Here.")],
    ["Sit a moment. You came a long way. The least I can do is a chair.", k("Thank you.", "Thank you.", "Sit.", rg(1)), b("Can't stay.", "I can't stay.", "Nobody can.")],
    ["Tell them I'm well. Tell them I said so. Don't tell them how I looked.", k("I'll tell them.", "I'll tell them you're well.", "Thank you.", rg(1)), f("You look fine.", "You look fine.", "Liar. Thank you.")],
  ],
  errand: [
    ["That's what I needed to know. Not what I wanted to know. Needed.", b("Needed.", "Needed's better.", "Usually.", rg(1)), k("Sorry.", "I'm sorry it's not better.", "Don't be.")],
    ["You were quick. Quicker than the last person. The last person isn't asked any more.", f("I'm asked now.", "So I'm asked now?", "You're asked now.", rg(1)), b("Quick.", "Quick's good.", "Very.")],
    ["Thank you for going. It's easier to hear it from someone who's been. Even when it's bad.", k("Any time.", "Any time.", "I'll hold you to that.", rg(1)), b("Easier.", "Easier, then.", "A bit.")],
  ],
};
const hashOf = s => { let x = 0; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };

let n18L4 = 0;
for (const qd of QUESTS) {
  const c = CONVO[qd.id];
  if (!c || TDEFS.has(c) || c.offer?.length !== 1 || (c.done?.length || 0) > 1 || qd.story) continue;
  const kd = kindOf(qd.obj), hs = hashOf(qd.id);
  const op = OFFER[kd], dp = DONE[kd];
  c.offer.push(op[hs % op.length](qd.obj || {}));
  const dq = kd === 'errand' && qd.turnTo && qd.turnTo !== qd.giver ? DONE.visit : dp;
  if (c.done?.length) c.done.push(dq[(hs >>> 4) % dq.length]);
  n18L4++;
}
export { n18L4 };
