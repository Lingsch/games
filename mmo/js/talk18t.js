// Build 18d: conversations for the side quests that share a shape (cages, lamps, tracks, deliveries...).
// One conversation per shape, two or three variants for the common ones, spread across the quests by id.
import { C } from './convo18.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const HEAL = ['cleric', 'aegis', 'lifebinder', 'druid'], FIGHT = ['bulwark', 'wardancer', 'bladewarden', 'monk'], ROGUE = ['longwatch', 'knifeshade', 'blightblade', 'bard'], MAGE = ['elementalist', 'warlock', 'binder', 'illusionist'];
const gold = n => ({ fx: { gold: n } }), xp = n => ({ fx: { xp: n } }), pot = n => ({ fx: { now: { pot: n } } });
const rg = (n, g) => ({ fx: { regard: n, ...(g ? { gold: g } : {}) } });
export const TDEFS = new Set();
const T = (ids, ...defs) => { defs.forEach(d => TDEFS.add(d)); ids.forEach((id, i) => C(id, defs[i % defs.length])); };
export const G1 = ['tw12c','b3','g6','c1a','cq1_illusionist','yrq1','yw11','yw34','ym2','ym11','ym26','ym36','yf8','yf11','yf12','yf32','yt17','yt19','yt26','yt42','zrw5','zrg4','zrr6','zhc1','zsc5','zsf3','zsp1','zsp2','zsx12','zfh3','zfh5','zfg4','zfa7','zfx11','zgf4','zgf8','zgs6','zch5','zcw1','zcx1','zeh6','zex2','znd1','zpc2','zpr4','zol3','zoh1','zvw1','zvh5','ztc6','ztp3','ztx4','zmw3','zwl7','sb_bulwark2','sb_bard2','sb_elementalist2'];
export const G2 = ['b4','g2','c3a','yw6','yw35','ym6','ym31','yf20','zrc1','zrw2','zrg5','zrr1','zhw2','zhw5','zhc7','zhx7','zsc7','zsx7','zfd3','zgw1','zgf9','zch1','zeh7','zex6','zex9','zpc3','zoh3','zvh2','ztx2','zmx1','zmr1','zmr2','zmw8','zme6','zkh2','zwx3','zwf5'];
export const G3 = ['vs2','tw12a','tw12d','hss1','q2','c1c','cq1_aegis','df1','ws1','ws4','dds1','ysq2','yw10','yw38','ym3','ym39','zsc1','zsx3','zch4','zcw2','zcx9','znr2','zog2','zol7','zvx5','ztp6','zmx2','zkx8','w_lifebinder'];
export const G4 = ['c2a','yw31','ym15','yf1','yf28','yf39','yt28','zrg1','zhb1','zsf8','zfg7','zfd2','zgk3','zch3','zek9','zex1','znm7','znr1','znh1','zol1','zol8','zol2','ztc2','zmf8','zks4'];
export const G5 = ['tk12c','vc2','tv3','cq1_bulwark','ds1','kt1','xwx2','yw27','yw40','ym1','yt6','yt33','zrg12','zhb9','zsf6','zgf2','zvx1','ztx1','zkf6','w_longwatch'];
export const G6 = ['q1','g1','g7','c2c','vc1','nq3','yw12','yt34','yt40','yt43','zsx2','zeh4','zex3','zpc5','zkf1','zwf2','zwx5','zwx8','w_knifeshade','w_elementalist'];
export const G7 = ['tw12f','hss5','ym4','ym41','yf4','yf14','yt5','yt36','yt39','zrw11','zet7','zox3','zme1','zkh5','zwf4','w_illusionist','sb_monk2'];
export const G8 = ['tk12f','cq1_warlock','dr1','yw44','yf3','yf38','zhc6','zsx5','zfg2','zcw4','zek4','znh3','znx9','zox6','ztc3','w_monk'];
export const G9 = ['th12a','h8','cq1_bladewarden','cq3','yf34','yt16','zrr2','zhb2','zgx8','znm1','znh2','zpx2','zoh9','zty5','zty9','zkx5'];
export const G10 = ['h2','tv1','cq1_lifebinder','cq1_bard','ws3','yw14','ym8','xtx2','zhx2','zgx1','zek8','zet8','zpx6','zvw2','ztp9','zkx3'];
export const G11 = ['sum_bulwark','sum_wardancer','sum_bladewarden','sum_monk','sum_cleric','sum_aegis','sum_lifebinder','sum_druid','sum_longwatch','sum_knifeshade','sum_blightblade','sum_bard','sum_elementalist','sum_warlock','sum_binder','sum_illusionist'];
export const G12 = ['g8','c3c','cq1_longwatch','cq1_blightblade','dw1','yf15','zrg10','zgx7','zcx5','zog7','zvf3','zvk10','ztc5','w_cleric'];
export const G13 = ['kgs1','tk12d','g3','cq1_cleric','cq1_druid','kr3','ycq1','yw20','xfx2','zrc5','zrw3','zrw9','zhw10'];
export const G14 = ['vs4','q5','dk2','tv7','yf35','yt30','zhw8','zsx9','zfg1','zcl4','zoh4','zty4'];
export const G15 = ['vh1','c1','kb1','ns3','yrq3','ym32','ym45','yt13','zrr7','zgf3','zmr4','zkx1'];
export const G16 = ['dt1','dg71','yw23','zhw1','zet11','zpr1','ztn3','zmr6','zmx3','zkf3','zks1','w_bulwark'];
export const G17 = ['tk12b','cq1_wardancer','cq1_binder','kt3','yw42','yf7','zfx4','zgw5','zgs7','zcl9','zme5'];
export const G18 = ['th12f','q3','yt29','zfr7','zgw2','zes2','zol4','zox5','zks6','zwc1'];
export const G19 = ['th12g','cq1_elementalist','yw22','ym14','ym40','yf17','zrc2','zch2','zcm5','zme3'];
export const G20 = ['tw12b','cq1_knifeshade','yw30','zox7','zvw8','ztp2','zwc3','sb_cleric2'];
export const G21 = ['tk12a','g9','c6','yw18','yf29','yt14','zhr7','zek3'];
export const G22 = ['dds4','cs3','yw45','zrc6','zes3','zvx3','w_aegis','w_bard'];
export const G23 = ['h6','cq1_monk','yt24','zhw6','zek5','znm2','sb_lifebinder2'];
export const G24 = ['sb_wardancer2','sb_bladewarden2','sb_druid2','sb_longwatch2','sb_blightblade2','sb_warlock2','sb_binder2'];
export const G25 = ['kgs2','zhx1','zhx4','zty8','zmf7','zme4'];
export const G26 = ['th12c','ym35','yf2','zrg8','zvf6','w_wardancer'];
export const G27 = ['q6','c9','yw43','zcx3','znm6','w_warlock'];
export const G28 = ['yw25','ym43','zhx3','zgs4','zme2','zwc5'];
export const G29 = ['yw37','yt23','zrc3','zsf4','zpr2','zps10'];
export const G31 = ['b2','ws2','yw15','zrw1','zsp3'];
export const G32 = ['c7','yf5','zsp4','zog5','ztc1'];
export const G33 = ['w_bladewarden','w_druid','w_blightblade','w_binder'];
export const G34 = ['xmx2','zcw7','sb_illusionist2'];
export const G35 = ['ym7','zfd1','zws3'];
export const G36 = ['znd3','znr9','znh7'];
export const G37 = ['ym33','zcw8'];
export const G38 = ['zsf5','sb_knifeshade2'];

// ---- "Everyone says it was..." investigations
T(G1, { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll look.", "I'll look for myself.", "That's all I ask."), q('Why not them?', "Why don't you think it was them?", "Because it's too easy. Easy answers are usually somebody's idea."), f("It's always the obvious one.", "It's always the obvious one.", "Then prove it. I'll buy you a drink.")],
  ["Talk to people. Look at what's left lying about. Then tell me a name, not a guess.", b("A name.", "A name. Not a guess.", "Good."), k("Nobody gets hurt for nothing.", "Nobody gets blamed for nothing, then.", "That's the idea.", rg(1)), ['b', '[Rogue] I know how liars talk.', "I know how liars talk. I used to be one.", "Then you'll be quick.", { need: { cls: ROGUE }, fx: { gold: 4 } }]],
], done: [
  [null, b("It wasn't them.", "It wasn't who everyone said.", "No. It never is."), k("Go easy on them.", "Go easy on whoever it was. Find out why first.", "...Fair. I'll ask why.", rg(2, 3)), h("Make an example.", "Make an example of them.", "I'll make a point. Not an example.")],
] }, { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll find out.", "I'll find out who.", "Thank you."), q('Who says it?', "Who's saying it was them?", "Everybody. That's what bothers me."), h("Somebody's lying.", "Then somebody's lying.", "Somebody usually is.")],
  ["If it turns out to be one of ours... I'd still rather know.", k("You'll know.", "You'll know either way.", "Good."), b("Either way.", "Either way, I'll tell you straight.", "That's what I want.", gold(3))],
], done: [
  [null, q('Surprised?', "Surprised?", "Less than I should be."), b("Now you know.", "Now you know.", "Now I know.", rg(1, 3)), f("Told you so.", "Told you it wasn't them.", "You didn't. I did. You checked.")],
] }, { likes: 'h', dislikes: 'k', offer: [
  [null, h("I'll find them.", "Whoever did it, I'll find them.", "Good."), q('What was taken?', "What actually happened?", "Things gone. Things broken. And everyone pointing the same way."), f("Blame the weather.", "Have you tried blaming the weather?", "I tried. It didn't confess.")],
  ["Ask, look, listen. Don't hit anyone until you know who to hit.", h("Then I hit them.", "And then I hit them.", "...Then you tell me first."), b("Ask, look, listen.", "Ask, look, listen.", "In that order.", gold(3))],
], done: [
  [null, b("There's your name.", "There's your name.", "There it is."), h("Deal with it.", "Deal with it before it happens again.", "Oh, I will.", rg(2, 3))],
] });

// ---- old stones to light in order
T(G2, { likes: 'k', dislikes: 'h', offer: [
  [null, b("I'll read the first one.", "I'll read the first stone.", "Read it twice."), q('What do they do?', "What do the stones do when they're lit?", "Light the way. Keep things off it. Make it look like someone cares."), f("And the wrong way?", "What happens the wrong way?", "Bang. Smaller than you'd think. Bigger than you'd like.")],
  ["My mother lit them every winter. I never learned. I always meant to.", k("I'll show you after.", "I'll show you how, after.", "...I'd like that.", rg(2)), b("I'll learn it now.", "Then I'll learn it now.", "Somebody should.")],
], done: [
  [null, k("Your mother would like it.", "Your mother would like that.", "She would. She'd say it's crooked.", rg(2, 3)), b("All lit.", "All lit.", "All lit. Look at that.")],
] }, { likes: 'b', dislikes: 'f', offer: [
  [null, b("In order. Got it.", "In order. Got it.", "Don't guess."), q('Who put them there?', "Who put the stones there?", "Nobody remembers. That's how you know they were important."), ['b', '[Mage] I can feel the pattern.', "I can feel the pattern from here.", "Then you'll be quick about it.", { need: { cls: MAGE }, fx: { gold: 4 } }]],
  ["If one goes dark while you're lighting the next, start again. Don't argue with them.", b("Start again.", "Start again. Don't argue.", "Good."), f("I argue with everything.", "I argue with everything.", "Not with these.")],
], done: [
  [null, b("Keep them lit.", "Keep them lit this time.", "We will.", rg(1, 3)), f("Mostly no bangs.", "Mostly no bangs.", "Mostly. I heard one.")],
] });

// ---- two people in cages
T(G3, { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll get them.", "I'll get them out.", "Thank you."), q('Who are they?', "Who's in the cages?", "Ours. That's all you need to know. And it's all they'd want you to know."), h("And the ones who caged them?", "And whoever put them there?", "Them too. If they're in the way.")],
  ["They'll be frightened. Tell them who sent you. Use my name.", k("I'll use your name.", "I'll tell them you sent me.", "They'll come quicker.", rg(2)), b("Out first, talk later.", "Out first. Talk later.", "Fair.")],
], done: [
  [null, k("They were brave.", "They were braver than they looked.", "They always are.", rg(2, 3)), b("Home.", "Two home.", "Two home.")],
] }, { likes: 'b', dislikes: 'k', offer: [
  [null, b("Enough.", "It's enough.", "It is."), q('Why take them?', "Why take people? Why not kill them?", "I don't know. I don't want to know."), f("Two cages. Easy.", "Two cages. Easy.", "Say that after.")],
  ["Locks are cheap out there. The thing guarding them isn't.", h("Then it goes first.", "Then the guard goes first.", "Good."), b("Lock, then guard.", "Lock first. Then the guard.", "Whatever works.", gold(3))],
], done: [
  [null, b("Good day.", "A good day's work.", "It is.", rg(1, 3)), q('Will they be all right?', "Will they be all right?", "Ask me in a week.")],
] });

// ---- mend the old posts
T(G4, { likes: 'k', dislikes: 'f', offer: [
  [null, b("I'll mend them.", "I'll mend them.", "Properly."), q('What did they know?', "What did your grandparents know?", "Things we've forgotten. That's the trouble with knowing things."), f("Posts. Exciting.", "Posts. How exciting.", "It's not the posts. It's what they keep out.")],
  ["Take your time with each one. A post done badly is worse than none.", k("I'll take my time.", "I'll take my time.", "Thank you.", rg(2)), b("Done well.", "Done well, then.", "Good.")],
], done: [
  [null, k("Sleep well.", "Sleep well tonight.", "I will. First time in a while.", rg(2, 3)), b("Mended.", "All mended.", "All mended.")],
] }, { likes: 'b', dislikes: 'h', offer: [
  [null, b("Which ones?", "Which posts?", "All of them. The ones that lean."), q('Who broke them?', "Who's been breaking them?", "Weather. Time. Things that don't like posts.")],
  ["You'll know when one's right. It goes quiet.", b("Quiet. Got it.", "Quiet means right.", "That's it."), f("Everything goes quiet near me.", "Everything goes quiet when I turn up.", "Then you'll be good at this.", gold(3))],
], done: [
  [null, b("Easier.", "Easier now?", "A bit. Thank you.", rg(1, 3)), k("Teach someone.", "Teach someone how. Before you forget too.", "...I'll teach my boy.")],
] });

// ---- "one of them got away" tracking
T(G5, { likes: 'h', dislikes: 'f', offer: [
  [null, h("Find it. Finish it.", "Find it, follow it, finish it.", "That's the job."), q('Why that one?', "Why does that one matter?", "It's the clever one. The rest follow it."), f("Good name.", "Good name.", "We're not poets out here.")],
  ["It'll double back. They always do. Don't let it get behind you.", b("I'll watch my back.", "I'll watch my back.", "Watch it twice."), h("Let it try.", "Let it try.", "Ha. Go on, then.", gold(3))],
], done: [
  [null, b("Done.", "It's done.", "Then the rest calm down.", rg(1, 3)), k("It was clever.", "It was clever. You were right.", "I usually am. Don't tell anyone.")],
] }, { likes: 'b', dislikes: 'k', offer: [
  [null, b("Trail first.", "Trail first.", "Good."), q('How do I know it?', "How will I know it's the one?", "It'll be the one looking back at you.")],
  ["It's been running from people for a while. It's good at it.", ['b', '[Longwatch] So am I.', "So am I. Tracking's my trade.", "Then this'll be quick.", { need: { cls: ['longwatch'] }, fx: { gold: 5 } }], b("I'm better.", "I'm better at finding.", "Prove it."), h("It stops running today.", "It stops running today.", "Good.")],
], done: [
  [null, b("Calm now.", "The rest'll calm down.", "They already have.", rg(1, 3)), f("It looked surprised.", "It looked surprised.", "They always do.")],
] });

// ---- "took two of ours"
T(G6, { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll bring them out.", "I'll bring them out.", "Both of them."), q('Took them where?', "Took them where?", "Cages. Out past the edge of the map I trust."), h("Not killed. Good.", "Not killed. Then there's time.", "That's what I keep telling myself.")],
  ["They'll complain the whole way back. Let them. It means they're well.", f("I'll complain back.", "I'll complain back.", "Ha. Good.", rg(1)), k("Let them complain.", "Let them complain.", "It's a good sign.", gold(3))],
], done: [
  [null, f("Very complaining.", "They did a lot of complaining.", "That's my people.", rg(2, 3)), b("Both out.", "Both out.", "Both out.")],
] }, { likes: 'b', dislikes: 'f', offer: [
  [null, b("Open them.", "I'll open the cages.", "And bring them home."), q('Why take them?', "Why take people alive?", "Workers. Food. Bait. I don't care which."), h("And the takers?", "And the ones who took them?", "Teach them not to.")],
  ["If one of them is hurt, carry them. I'll pay for the bother.", k("No bother.", "It's no bother.", "It's bother. I'll pay.", rg(2)), b("I'll carry them.", "I'll carry them if I have to.", "Good.", gold(4))],
], done: [
  [null, b("Out.", "Out.", "And complaining."), k("Feed them.", "Feed them something hot.", "First thing.", rg(2, 3))],
] });

// ---- "ten of them or one bad one"
T(G7, { likes: 'b', dislikes: 'k', offer: [
  [null, b("The bad one.", "The bad one, then.", "Follow the marks."), q('Why the name?', "Why's it called that?", "Ask it. Politely. Then kill it."), f("I'd take the ten.", "I'd rather the ten.", "Liar.")],
  ["Marks on trees, marks on stones. It isn't careful. It doesn't have to be.", b("It'll have to be.", "It'll have to be now.", "Good."), h("Not for long.", "Not for long.", "Ha.", gold(3))],
], done: [
  [null, b("Better than yours?", "Better than yours?", "Don't push it.", rg(1, 3)), k("You taught me.", "You told me where to look.", "I told you. You looked.")],
] }, { likes: 'f', dislikes: 'b', offer: [
  [null, f("I'll bring you its name tag.", "I'll bring you its name tag.", "It doesn't have one. Bring an ear."), b("Follow the marks.", "Follow the marks.", "To the end."), q('Ten or one?', "Would you really take the ten?", "Every time. Ten's just counting.")],
  ["If you lose the trail, sit down and listen. It's noisy when it eats.", k("I'll listen.", "I'll listen.", "Good."), f("So am I.", "So am I.", "Then you'll get along.", gold(3))],
], done: [
  [null, f("Ear.", "Ear, as promised.", "Lovely. Don't put it there.", rg(2, 3)), b("Tracked.", "Tracked and done.", "Good work.")],
] });

// ---- two named people missing by cages
T(G8, { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll go now.", "I'll go now.", "Thank you."), q('You saw the cages?', "You've seen the cages?", "From the hill. Couldn't go closer. Didn't dare."), b("Good that you didn't.", "Good that you didn't go.", "I know. Doesn't feel good.")],
  ["They're young. They'll want to run the second the door's open. Don't let them.", k("I'll keep them close.", "I'll keep them close.", "Please.", rg(2)), h("They'll walk.", "They'll walk. Behind me.", "That works too.", gold(3))],
], done: [
  [null, f("Sit on them.", "Sit on them, then.", "If I have to.", rg(1, 3)), k("They were brave.", "They were brave.", "Don't tell them. They'll do it again.")],
] }, { likes: 'h', dislikes: 'f', offer: [
  [null, h("Open them.", "I'll open them.", "Good."), q('Missing how long?', "How long have they been gone?", "Two nights. Feels like ten."), k("They'll be all right.", "They'll be all right.", "Don't promise that. Just go.")],
  ["Whatever's guarding them, it's not big. It's mean.", h("So am I.", "So am I.", "Good."), b("Mean I can do.", "Mean I can handle.", "Then go.", gold(3))],
], done: [
  [null, b("Safe.", "Safe.", "Safe. Thank you.", rg(1, 3)), f("Tomorrow's grounding.", "Enjoy grounding them.", "Oh, I will.")],
] });

// ---- run it through
T(G9, { likes: 'b', dislikes: 'f', offer: [
  [null, b("Running.", "I'll run.", "Then go!"), q('Why the rush?', "Why the rush?", "Some things don't keep. Neither do some people."), f("Fighting's faster.", "Fighting's faster.", "It's not. Run.")],
  ["They'll come at you on the road. Don't stop. Every time you stop, it gets later.", b("No stopping.", "No stopping.", "Good."), ['b', '[Bard] I know a shortcut.', "I know a shortcut. Bards always do.", "Then use it.", { need: { cls: ['bard'] }, fx: { gold: 4 } }]],
], done: [
  [null, b("In time.", "In time.", "Just.", rg(1, 3)), f("Out of breath.", "I'm out of breath.", "Sit. You've earned it.")],
] }, { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll get it there.", "I'll get it there.", "Thank you."), q("What happens if I'm late?", "What happens if I'm late?", "Don't be late."), h("Anything in the way dies.", "Anything in the way dies.", "Anything in the way is behind you. Run.")],
  ["They're waiting at the other end. They'll have the door open.", k("Tell them I'm coming.", "Tell them I'm coming.", "They know.", rg(2)), b("Door open.", "Door open. Got it.", "Go.", gold(3))],
], done: [
  [null, b("Done.", "Delivered.", "In time.", rg(1, 3)), f("Never again.", "Never ask me to run again.", "I'll ask. You'll run.")],
] });

// ---- catch four to study
T(G10, { likes: 'b', dislikes: 'h', offer: [
  [null, b("Four. Alive.", "Four, alive.", "Alive. Not mostly alive."), q('What will you learn?', "What do you want to learn?", "Why they're here. Why now. Why so many."), h("Easier dead.", "They'd be easier dead.", "And useless. Alive.")],
  ["Don't hurt them more than you have to. Hurt ones lie.", k("Gently.", "Gently, then.", "Good.", rg(2)), f("They lie?", "Animals lie?", "Hurt things lie about everything.")],
], done: [
  [null, b("Study well.", "Study them well.", "They'll hate it."), q('What did you learn?', "Learned anything yet?", "They bite. That's day one.", rg(1, 3))],
] }, { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll be careful.", "I'll be careful with them.", "Thank you."), q('Pens?', "You've got pens for them?", "I've got pens. I've got patience. I've got bandages."), b("Four.", "Four.", "Four.")],
  ["If one gets out of the net, let it go. Don't chase it into its friends.", b("Let it go.", "Let it go.", "Good."), f("I'll ask it nicely.", "I'll ask it nicely to come back.", "Do. Tell me how that goes.", gold(3))],
], done: [
  [null, k("Be kind to them.", "Be kind to them.", "As kind as I can.", rg(2, 3)), b("In the pens.", "In the pens.", "In the pens.")],
] });

// ---- summons from the armory (any class)
T(G11, { likes: 'f', dislikes: 'h', offer: [
  [null, b("Coming.", "I'm coming.", "Good."), q('Another weapon?', "Another weapon?", "You'll see. They don't tell runners anything."), f("Who's the runner?", "Who's the runner?", "Pim. He's twelve. He's very proud.")],
], done: [
  [null, f("Only twice?", "Only twice?", "Twice is good for Pim.", rg(2, 3)), k("Thank Pim.", "Thank Pim for me.", "He'll be unbearable."), b("Show me.", "Show me the rack.", "This way.")],
] });

// ---- you can kill every one and miss the one that matters
T(G12, { likes: 'b', dislikes: 'f', offer: [
  [null, b("The one that matters.", "The one that matters.", "That's the one."), q('How will I know?', "How will I know which one?", "Bigger. Older. It won't run like the others."), h("All of them, then.", "Why not all of them?", "Because you'd die tired.")],
  ["Find the tracks. They'll be deeper than the rest.", b("Deeper.", "Deeper tracks.", "Good."), ['b', "[Druid] I'll ask the ground.", "I'll ask the ground where it went.", "Ask nicely.", { need: { cls: ['druid'] }, fx: { gold: 4 } }], f("I'll look for the grumpy one.", "I'll look for the grumpy one.", "They're all grumpy.")],
], done: [
  [null, b("Found. Finished.", "Found and finished.", "That's how it's done.", rg(1, 3)), k("It was old.", "It was very old.", "Then it had a good run.")],
] }, { likes: 'h', dislikes: 'k', offer: [
  [null, h("To the end.", "To the end.", "Good."), q('Why that one?', "What makes it the one?", "The others follow it. Kill it and they scatter.")],
  ["It's been seen near the road. Twice. Not three times, if you're quick.", h("Not three.", "Not three times.", "Good."), b("I'll be quick.", "I'll be quick.", "Be right, too.", gold(3))],
], done: [
  [null, b("Scattered.", "They'll scatter now.", "Already are.", rg(1, 3)), f("Easy.", "Easy.", "Liar. Look at you.")],
] });

// ---- become one to find out
T(G13, { likes: 'f', dislikes: 'h', offer: [
  [null, b("No sword. Fine.", "No sword. Fine.", "You'll thank me."), q('What happens to me?', "What does it do to me?", "Makes you one of them. For a while. Mostly."), f("Mostly?", "Mostly?", "You'll be fine. Probably.")],
  ["Listen to them. Walk where they walk. Don't eat anything.", f("Not even a little?", "Not even a little?", "Especially not a little."), b("Listen. Walk. Don't eat.", "Listen, walk, don't eat.", "Good.", gold(3))],
], done: [
  [null, f("Bath first.", "Bath first. Then report.", "Bath first. Please.", rg(2, 3)), b("Now you know.", "Now you know.", "Now I know.")],
] }, { likes: 'b', dislikes: 'k', offer: [
  [null, b("Where they go. Why.", "Where they go and why.", "That's all."), q('Does it wear off?', "Does it wear off?", "By morning. Or when you sneeze."), ['b', '[Illusionist] I do this for a living.', "I do this sort of thing for a living.", "Then you'll smell less after.", { need: { cls: ['illusionist'] }, fx: { gold: 4 } }]],
], done: [
  [null, b("There's your answer.", "There's your answer.", "Go and have a bath.", rg(1, 3)), k("They're not so bad.", "They're not so bad, from inside.", "Don't tell me that.")],
] });

// ---- use the turret
T(G14, { likes: 'f', dislikes: 'k', offer: [
  [null, b("I'll use it.", "I'll use the bolt-thrower.", "That's what it's for."), q('Does it work?', "Does it work?", "It worked last year. Mostly."), f("Die tired? Me?", "Die tired? Me?", "Everyone does. Sit down and shoot.")],
], done: [
  [null, f("You saw none of it.", "You saw none of it.", "Not a bit. Good shooting.", rg(2, 3)), b("It works.", "It still works.", "Oil it, next time.")],
] }, { likes: 'b', dislikes: 'h', offer: [
  [null, b("Point and crank.", "Point and crank.", "That's all."), q('Who built it?', "Who built it?", "Someone smarter than us. Long ago."), h("I'd rather go out.", "I'd rather go out to them.", "You'd rather be dead? Sit down.")],
], done: [
  [null, b("Good machine.", "Good machine.", "Good shooting.", rg(1, 3)), f("I want one.", "I want one at home.", "Get in line.")],
] });
T(G15, { likes: 'b', dislikes: 'f', offer: [
  [null, b("I know.", "I know how.", "Then show me."), q('Forgot how?', "How do you forget a crossbow?", "Nobody needed it. Then everybody did."), f("Point the pointy end.", "You point the pointy end at them.", "I knew that. Mostly.")],
  ["Watch the crank. It sticks on the third turn.", b("Third turn.", "Third turn. Got it.", "Good.", gold(3)), k("Watch me, then learn.", "Watch me. Then you'll know.", "I'll watch.", rg(2))],
], done: [
  [null, b("Off the road.", "Off the road a while.", "A while's enough."), k("You learned?", "Did you learn?", "Third turn. Sticks.", rg(2, 3))],
] });

// ---- be where they're going
T(G16, { likes: 'h', dislikes: 'f', offer: [
  [null, h("I'll be there.", "I'll be there.", "Good."), q('Why them?', "Why's that place getting hit?", "Because it's there. Because they're stubborn. Pick one."), b("Better than chasing.", "Better than chasing.", "Much better.")],
  ["It'll go on all night. Don't spend everything at the start.", b("Pace it.", "I'll pace it.", "Good.", gold(3)), h("I'll spend it all.", "I'll spend it all and borrow more.", "Ha. Go on.")],
], done: [
  [null, b("Not tonight.", "Not tonight.", "Not tonight.", rg(1, 3)), k("Rest.", "Get some sleep.", "You first.")],
] }, { likes: 'b', dislikes: 'k', offer: [
  [null, b("Where they're going.", "Where they're going, then.", "Right."), q("Will they keep coming?", "Will they keep coming?", "Until they don't. That's how it works.")],
  ["There'll be a big one at the end. There's always a big one at the end.", h("Then it's mine.", "Then it's mine.", "Good."), f("Always?", "Always a big one?", "Always. It's tradition.", gold(3))],
], done: [
  [null, b("They stopped.", "They stopped.", "For now.", rg(1, 3)), f("Start again tomorrow?", "They'll start again tomorrow?", "Probably. So will you.")],
] });

// ---- put the weapon away and catch four
T(G17, { likes: 'b', dislikes: 'h', offer: [
  [null, b("Four.", "Four, then.", "Four."), q("What's wrong with them?", "What's wrong with them?", "That's what I want to find out."), h("I like my weapon.", "I like my weapon.", "Then hold it in your other hand.")],
  ["They're sick, or angry, or both. Don't get bitten.", b("No bites.", "No bites.", "Good."), k("Poor things.", "Poor things.", "Yes. Help me help them.", rg(2))],
], done: [
  [null, b("Find out.", "Find out what's wrong.", "I will.", rg(1, 3)), q('Can you fix it?', "Can you fix it?", "Ask me in a week. Ask me nicely.")],
] });

// ---- get them back, I don't need the others dead
T(G18, { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll bring them back.", "I'll bring them back.", "That's all."), q('Stuck how?', "Stuck how?", "Too many things between us. Too few of us."), h("Some will die anyway.", "Some of them'll die anyway.", "Fine. Just bring them back.")],
  ["Walk at their pace. Not yours. They're not a soldier.", k("Their pace.", "Their pace.", "Thank you.", rg(2)), b("Slow, then.", "Slow and steady.", "Good.", gold(3))],
], done: [
  [null, k("Good day.", "A good day, then.", "Better than most.", rg(2, 3)), b("One piece.", "One piece.", "One piece.")],
] });

// ---- something's not right out by...
T(G19, { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll look around.", "I'll look around.", "And tell me who."), q('What\'s missing?', "What's missing?", "Little things. Then bigger things."), f("Ghosts.", "Ghosts.", "Ghosts don't move barrels.")],
  ["Don't make a fuss. If it's who I think, they'll run.", b("Quiet.", "Quiet, then.", "Quiet.", gold(3)), h("Let them run.", "Let them run. I'm quicker.", "Don't.")],
], done: [
  [null, b("So that's who.", "So that's who.", "So that's who.", rg(1, 3)), k("Just a word.", "Just a word, though.", "...Just a word.")],
] });

// ---- four alive, quietly
T(G20, { likes: 'f', dislikes: 'k', offer: [
  [null, b("Four, quietly.", "Four, quietly.", "Quietly."), q('Plenty of dead ones?', "You've got plenty of dead ones?", "A shed full. Don't open the shed."), f("I'll open the shed.", "I'm opening the shed.", "Don't open the shed.")],
], done: [
  [null, f("Furious.", "Furious is right.", "Perfect.", rg(2, 3)), b("Four.", "Four.", "Four. Alive.")],
] });

// ---- plant charges in their stores
T(G21, { likes: 'h', dislikes: 'k', offer: [
  [null, h("Hungry. Good.", "Hungry. Good.", "Hungry people leave."), q('Three?', "Three charges?", "Three. Four if you're feeling generous."), f("I love a loud plan.", "I love a loud plan.", "So do I.")],
  ["Light it and walk. Don't run. Running looks guilty.", b("Walk.", "Walk away. Don't run.", "Good.", gold(3)), f("And then run.", "Walk, then run.", "Then run.")],
], done: [
  [null, f("Good loud.", "Good loud.", "Very good loud.", rg(2, 3)), b("Hungry now.", "They're hungry now.", "And leaving.")],
] });
T(G22, { likes: 'b', dislikes: 'f', offer: [
  [null, b("Take it away.", "Take the pile away.", "All of it."), q('Same pile?', "They all eat from one pile?", "Lazy. Lucky for us.")],
  ["Burn it, scatter it, I don't care. Just make it gone.", h("Burn it.", "Burn it.", "Good.", gold(3)), k("Somebody hungry might want it.", "Somebody hungry might want it.", "...Then scatter it toward them.", rg(2))],
], done: [
  [null, b("No reason to stay.", "No reason to stay.", "None.", rg(1, 3)), f("They'll miss lunch.", "They'll miss lunch.", "They'll miss lots of lunches.")],
] });

// ---- give me a name
T(G23, { likes: 'b', dislikes: 'k', offer: [
  [null, b("A name.", "You'll get a name.", "Good."), q('Your guess?', "What's your guess?", "I'm not telling. I'd only make you look for it.")],
  ["Bring me something I can hold up. People believe things they can hold.", b("Proof.", "Proof, then.", "Proof.", gold(3)), h("And if they won't believe?", "And if they still won't believe?", "Then I'll hold it up higher.")],
], done: [
  [null, b("Half of it.", "Knowing's half of it.", "The other half's mine.", rg(1, 3)), q('What now?', "What's the other half?", "Doing something about it. Leave that with me.")],
] });

// ---- soulbound: give it a body
T(G24, { likes: 'b', dislikes: 'f', offer: [
  [null, b("Five measures.", "Five measures.", "Five."), q('Persuaded?', "How do you persuade a weapon?", "You give it reasons. A memory. A body. A soul."), f("I'll ask it nicely.", "I'll ask it nicely.", "It isn't listening yet.")],
  ["Whatever carries it doesn't know what it is. Don't tell them.", b("I won't.", "I won't tell them.", "Good.", gold(4)), k("Tell me, then.", "Tell me what it is.", "Later. When it can hear you.", rg(2))],
], done: [
  [null, b("And the soul?", "And the soul?", "That's yours to find."), k("I'll look after it.", "I'll look after it.", "It knows.", rg(2, 4))],
] });

// ---- the solution, not the hobby
T(G25, { likes: 'b', dislikes: 'h', offer: [
  [null, b("A solution.", "I like solutions.", "Good. Hold this."), q('Will it help?', "Will it really help?", "Better than you killing things all day."), h("Killing's a fine hobby.", "Killing's a fine hobby.", "It's a tiring one.")],
], done: [
  [null, b("Still standing.", "Still standing.", "Look at that.", rg(1, 3)), k("Built together.", "We built that together.", "We did.")],
] });
T(G26, { likes: 'h', dislikes: 'f', offer: [
  [null, b("Put it back.", "I'll put it back.", "And stand by it."), q('Pulled it down?', "They pulled it down?", "Of course they did. That's how you know it worked."), h("They'll try again.", "They'll try again.", "Let them.")],
], done: [
  [null, f("Not pretty?", "Not pretty?", "Not pretty. Good.", rg(2, 3)), b("Good.", "Good.", "Good.")],
] });

// ---- blow up the stash
T(G27, { likes: 'f', dislikes: 'k', offer: [
  [null, b("Blow it up.", "Blow it up.", "Then walk away fast."), q('What\'s in it?', "What's in the stash?", "Everything they've taken from us. Gone either way."), k("Some of it's yours.", "Some of that's yours, though.", "It's theirs now. Blow it up.")],
], done: [
  [null, f("You heard?", "You heard it?", "Everybody heard it.", rg(2, 3)), b("Moving on.", "They'll be moving on.", "I expect so.")],
] });

// ---- slower than you
T(G28, { likes: 'b', dislikes: 'f', offer: [
  [null, b("No dawdling.", "No dawdling.", "None."), q('Why me?', "Why me?", "You're fast. You're here. You're not complaining yet."), f("I dawdle beautifully.", "I dawdle beautifully.", "Not today.")],
], done: [
  [null, b("Breathe.", "I can breathe now?", "You can breathe.", rg(1, 3)), k("Faster than I thought.", "That was further than I thought.", "It always is.")],
] });

// ---- too frightened to move
T(G29, { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll walk with them.", "I'll walk with them.", "Stay close."), q('Frightened of what?', "What frightened them?", "Everything. They've been out there two days."), h("They'll move when I say.", "They'll move when I tell them.", "Be gentle. They're not a soldier.")],
  ["Tell them their name. People like hearing their own name when they're scared.", k("I'll say their name.", "I'll say their name.", "Good.", rg(2)), b("Name, then walk.", "Name, then walk.", "That's it.", gold(3))],
], done: [
  [null, k("Stop pacing.", "You can stop pacing.", "I'm stopping. Look.", rg(2, 3)), b("Made it.", "They made it.", "They made it.")],
] });

// ---- up by them, build it anyway
T(G31, { likes: 'b', dislikes: 'k', offer: [
  [null, b("Build it anyway.", "Build it anyway.", "That's the spirit."), q('They\'ll knock it down?', "They'll try to knock it down?", "They'll try. You'll stop them.")],
], done: [
  [null, b("Keep an eye.", "Keep an eye on it.", "Somebody will.", rg(1, 3)), k("It's a good one.", "It's a good one.", "It is.")],
] });

// ---- staying put out of stubbornness
T(G32, { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll stand with them.", "I'll stand with them.", "Thank you."), q('Why won\'t they leave?', "Why won't they leave?", "Their place. Their dad's place. You know."), b("Stubborn gets you killed.", "Stubborn gets you killed.", "Not if you go.")],
], done: [
  [null, k("Both of us.", "Both of us standing.", "Good.", rg(2, 3)), f("They're still stubborn.", "They're still stubborn.", "They'll always be stubborn.")],
] });

// ---- the armory trial: ten of them
T(G33, { likes: 'f', dislikes: 'b', offer: [
  [null, b("Ten. Level nine.", "Ten enemies, level nine or higher.", "Ten."), q('Most give up at four?', "Most people give up at four?", "Usually because something ate them."), f("I'm hard to eat.", "I'm very hard to eat.", "That's what I like to hear.")],
], done: [
  [null, f("Exaggerated?", "Only some of them?", "Most of them, really.", rg(2, 3)), b("The rack.", "The rack, then.", "This way.")],
] });

// ---- take it quickly, things go off
T([...G34, ...G38], { likes: 'b', dislikes: 'f', offer: [
  [null, b("Quickly.", "Quickly. Got it.", "Then go."), q('Go off?', "Things go off?", "Food goes off. People go off. Go."), f("People go off?", "People go off?", "Go.")],
], done: [
  [null, b("Ran well.", "I ran well?", "You ran well.", rg(1, 3)), f("Nothing went off.", "Nothing went off.", "Nothing went off.")],
] });

// ---- dress like one of them
T(G35, { likes: 'f', dislikes: 'h', offer: [
  [null, b("Dress like them.", "I'll dress like one of them.", "And find out."), q('No fight?', "No fight at all?", "If you fight, you've failed. Remember that."), f("I look good in anything.", "I look good in anything.", "You'll look like them. Nobody looks good like them.")],
], done: [
  [null, f("Nerves of steel.", "Nerves of steel.", "Mad, I'd call it.", rg(2, 3)), b("In and out.", "In and out.", "In and out.")],
] });
T(G36, { likes: 'f', dislikes: 'k', offer: [
  [null, b("Walk in like I belong.", "I'll walk in like I belong.", "And walk out."), q('If they ask?', "And if they ask who I am?", "Tell them. Wrongly."), f("I'll be the tall one.", "I'll be the tall one.", "They're all the tall one.")],
], done: [
  [null, f("Lovely.", "Lovely.", "Lovely.", rg(2, 3)), b("Use it.", "Use it before they work it out.", "Already am.")],
] });

// ---- gran knew the order
T(G37, { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll work it out.", "I'll work it out.", "Somebody has to."), q('She never wrote it?', "She never wrote it down?", "She said if you needed it written, you didn't deserve it."), f("I'll blow myself up.", "I might blow myself up.", "Try not to.")],
], done: [
  [null, f("Not blown up.", "Not blown up.", "I'm amazed.", rg(2, 3)), k("Your gran would be proud.", "Your gran would be proud.", "She'd say you were slow.")],
] });
