// Build 18d: side-quest conversations, levels 1-20, plus the armory, soul-weapon masters, festivals and friends' quests.
import { C } from './convo18.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const HEAL = ['cleric', 'aegis', 'lifebinder', 'druid'], FIGHT = ['bulwark', 'wardancer', 'bladewarden', 'monk'], ROGUE = ['longwatch', 'knifeshade', 'blightblade', 'bard'], MAGE = ['elementalist', 'warlock', 'binder', 'illusionist'];
const gold = n => ({ fx: { gold: n } }), pot = n => ({ fx: { now: { pot: n } } }), flag = (k2, v, more) => ({ fx: { flag: ['t18_' + k2, v], ...(more || {}) } });
const fl = (k2, v) => ['t18_' + k2, v];
const rg = (n, g) => ({ fx: { regard: n, ...(g ? { gold: g } : {}) } });

// ======================= the starting lands =======================
C('vs1', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Eight.", "Eight wasps.", "Eight. Then the blinds are ours."), q('Twelve stings?', "You've had twelve stings?", "Thirteen. I stopped counting out loud."), f("I'll wear a pot.", "I'll wear a pot on my head.", "Wear two.")],
  ["Smoke them first. Wasps hate smoke. So do I, but I'm not the one being smoked.", b("Smoke first.", "Smoke first.", "Good."), f("You smell of smoke.", "You smell of smoke already.", "That's the blinds, cub.", gold(3))],
], done: [
  [null, f("Perfect?", "Smoke and dead wasp is perfect?", "To a hunter? Perfume.", rg(2, 3)), b("Blinds are yours.", "The blinds are yours.", "Ours. Yours too.")],
] });
C('vs3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("I'll take it back.", "I'll take your ear back.", "Figuratively."), q('He took your ear?', "He took your actual ear?", "Most of it. I've the rest. Want to see?"), f("Figuratively?", "Figuratively, you said?", "I don't want the ear. It's been a long time.")],
  ["He won't come at you head-on. He'll send the pack, then come from behind while you're busy.", b("Watch my back.", "Then I watch my back.", "Watch it twice."), h("Let him come.", "Let him come from behind. I'll turn round.", "Ha! Good.", gold(3))],
], done: [
  [null, k("Tell them you did it.", "Tell them you did it. I don't mind.", "You're a good cub.", rg(3, 3)), f("I'll tell them the truth.", "I'll tell them the truth, though.", "Nobody'll believe you. I'm much more believable.")],
] });
C('vs5', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Every one.", "Every one of them.", "Every one."), q('Why me?', "Why do you want me to do it?", "Because you're young. Because you'll remember. Because the Varr should pull them down, not a stranger.")],
  ["A hundred years we lived with them standing. A hundred years too long.", k("Not one more night.", "Not one more night, then.", "Not one more.", rg(2)), b("Down they come.", "Down they come.", "Good.", gold(3))],
], done: [
  [null, b("About time.", "About time.", "A hundred years about time.", rg(2, 3)), q('What now?', "What do you put there instead?", "Nothing. Grass. Let the grass have them.")],
] });
C('tw12e', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll finish it.", "I'll finish it for you.", "Thank you."), q('Twenty years?', "Twenty years hunting one boar?", "He's worth twenty years. You'll see."), h("He's just a boar.", "He's just a boar.", "Say that to him. I'll wait.")],
  ["He's an old devil. But he's my old devil. Kill him clean.", k("Clean.", "Clean. I promise.", "Good.", rg(2)), b("One blow if I can.", "One blow, if I can.", "If you can.")],
], done: [
  [null, k("I'll bury the tusks.", "I'll bury the tusks at the graves.", "Thank you. He'd like that.", rg(3, 3)), b("He fought well.", "He fought well.", "He always did.")],
] });
C('tw12g', { likes: 'f', dislikes: 'b', offer: [
  [null, k("I'll listen.", "I'll go and listen.", "Properly! Very still!"), q('Have you tried?', "Have you tried listening yourself?", "I can't stand still. Everyone says so."), b("They won't whisper.", "They won't whisper.", "Then lie! That's the second part!")],
  ["Stand in the middle. Close your eyes. Don't scratch.", f("What if I itch?", "What if I itch?", "Don't itch!"), k("Still as a stone.", "Still as a stone.", "Stiller.", gold(2))],
], done: [
  [null, k("They whispered.", "They whispered.", "They DID?", rg(3, 3)), f("They said your name.", "They said your name, Brin.", "...You're making that up. I'm telling everyone anyway."), b("Nothing.", "Nothing. Wind.", "...I'm telling everyone anyway.")],
] });
C('tw12h', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Kill her. Venom sac.", "Kill her and bring the sac.", "Carefully."), q('Blood to sap?', "Her bite turns blood to sap?", "Slowly. You'd have time to regret it."), ['b', '[Healer] I can make use of that.', "I could make something useful with that venom.", "So can I. Get in line.", { need: { cls: HEAL }, fx: { gold: 4 } }]],
  ["Don't puncture the sac. If it bursts, run. Don't stop to think. Run.", b("Run.", "If it bursts, run.", "Fast."), f("I always run.", "I always run.", "Good habit.")],
], done: [
  [null, k("Medicine.", "Medicine, right?", "Medicine. Definitely.", rg(2, 3)), f("Or a village?", "Or a village?", "Medicine. Stop asking.")],
] });
C('kgs3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Gently.", "Gently. Then I'll sit.", "Good."), q('Older than you?', "He's older than you?", "Much. He was old when I was a pebble."), h("Back to sleep hard.", "I'll put him to sleep hard.", "Hm. Gently. He's family.")],
  ["Sing if you can. He liked singing. Hm. Before.", k("I'll hum.", "I'll hum for him.", "Good.", rg(2)), f("I sing badly.", "I sing very badly.", "He's deaf. Hm. Mostly.", gold(2))],
], done: [
  [null, k("I'll sit.", "Sit with me, then.", "Hm. Good.", rg(3, 3)), b("Cranky, asleep.", "Cranky even asleep.", "He was always like that.")],
] });
C('kgs4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll look.", "I'll go and look.", "Just look."), q('A year?', "Tumble sat in front of it for a year?", "He says it was a week. It was a year."), f("Just look? Nothing to kill?", "Nothing to kill? Just looking?", "Try it. It's harder than killing.")],
], done: [
  [null, k("Beautiful.", "Beautiful.", "Isn't it?", rg(3, 3)), b("I see why.", "I see why he sat.", "Everyone does, eventually.")],
] });
C('kgs5', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Eight.", "Eight bats.", "Eight. Please."), q('You don\'t mind them?', "You don't mind bats in your chimney?", "Hm. They're warm. They squeak. I'm old. Company is company."), f("I'll mind them for you.", "I'll mind them very much for you.", "Hm. Good.")],
], done: [
  [null, f("Miss them?", "You'll miss them?", "Hm. No. A bit. No.", rg(2, 3)), k("Get a cat.", "Get a cat.", "A glass cat. Hm. Maybe.")],
] });
C('tk12e', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Break it.", "I'll break it.", "GOOD."), q('The foreman?', "What happened to the foreman?", "IT SPAT HIM OUT. HE SMELLED OF IRON FOR A MONTH."), f("Three pickaxes?", "It ate three pickaxes?", "AND HIS LUNCH. THE FOREMAN'S LUNCH.")],
  ["HIT IT WHERE THE PLATES MEET. THE PLATES ARE THE PROBLEM. THE GAPS ARE THE ANSWER.", b("The gaps.", "The gaps.", "THE GAPS."), h("Every gap.", "Every gap it has.", "EVERY GAP. GOOD.", gold(3))],
], done: [
  [null, f("Several?", "Several drinks?", "SEVERAL. I HAVE DECIDED.", rg(3, 3)), b("Broken.", "Broken.", "BROKEN!")],
] });
C('tk12g', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll go for you.", "I'll go for you.", "Thank you."), q('Too busy?', "Too busy for your own pilgrimage?", "Every year I say next year. It's been eleven."), f("I'll steal the anvil.", "I'll bring you the anvil.", "You won't lift it. Nobody lifts it.")],
], done: [
  [null, k("Go next year.", "Go yourself next year.", "...Maybe I will.", rg(3, 3)), b("Still there.", "Still there.", "Of course it is.")],
] });
C('tk12h', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Hunt it.", "I'll hunt it.", "Good."), q('With his feet in?', "His feet were in the boots?", "He was wearing them. He's fine. Mostly. He limps."), f("Lovely to watch?", "It's lovely to watch?", "Very. Right up until it eats you.")],
  ["It's fast and it's hot. Don't wear anything you'd miss.", f("Not my boots.", "Not my boots, then.", "Especially not your boots.", gold(3)), b("Fast and hot.", "Fast and hot.", "Very.")],
], done: [
  [null, k("For the apprentice.", "Tell your apprentice it's done.", "He'll be glad. He'll still limp.", rg(2, 3)), f("You'll miss the light.", "You'll miss the light.", "Tonight I won't.")],
] });
C('hss2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Eight.", "Eight biters.", "Eight."), q('Not warm enough?', "You're not warm enough to bite?", "Sallow run cold. Biters know."), f("Visitors complain?", "Your visitors complain?", "Constantly. About everything. Biters first.")],
], done: [
  [null, b("Fewer complaints.", "Fewer complaints.", "Good.", rg(2, 3)), f("They'll find something else.", "They'll find something else to complain about.", "They always do, soldier.")],
] });
C('hss3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll give her peace.", "I'll give her peace.", "Thank you, friend."), q('The first thrall?', "The first thrall in the Hushmoor?", "So they say. The first to be raised. The last to rest."), h("She'll go quiet.", "She'll go quiet.", "Peace, friend. Not quiet.")],
  ["She only walks at night. Don't go out there with a lamp. She hates them.", b("No lamp.", "No lamp.", "Not until she's at rest."), k("Poor thing.", "Poor thing. She just wants dark.", "She just wants it to stop.", rg(2))],
], done: [
  [null, k("She's resting.", "She's resting now.", "All the way to the reeds.", rg(3, 3)), b("Lamps lit.", "Lamps lit.", "Every one.")],
] });
C('hss4', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll find it.", "I'll find it, and tell you true.", "Thank you."), q('You remember it?', "You remember the sound?", "Every morning. I hear it every morning. It doesn't ring."), b("And if I feel something?", "And if I feel something?", "Then tell me that too.")],
], done: [
  [null, k("Nothing.", "Nothing. It's just a bell.", "Good. That means you're free.", rg(3, 3)), q('And you?', "And you? Are you free?", "...Getting there.")],
] });
C('th12b', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll take it.", "I'll take it out for you.", "Thank you, child."), q('Who did the fen take?', "Who did the fen take?", "My sister. My husband. Some others. It keeps a long list."), b("Where in the reeds?", "Where should I leave it?", "Wherever it looks lonely.")],
  ["Light it before you set it down. Say a name if you like. Any name.", k("I'll say your sister's.", "I'll say your sister's name.", "...Thank you.", rg(3)), b("Lit and set.", "Lit and set down.", "Good.")],
], done: [
  [null, k("They'll see it.", "They'll see it.", "They will.", rg(2, 3)), b("It's burning.", "It's burning.", "Good.")],
] });
C('th12d', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Nice coat.", "Nice coat.", "It's not. Wear it anyway."), q('Only coats?', "They only look at coats?", "Coats and boots. Keep your boots muddy."), b("In and out.", "In and out.", "Quietly.")],
], done: [
  [null, b("A hundred?", "Worth a hundred dead?", "More.", rg(2, 3)), f("Can I keep the coat?", "Can I keep the coat?", "Burn it. It smells of them.")],
] });
C('th12e', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Kill it.", "I'll kill it.", "Please."), q('Four times?', "You've fallen in four times?", "Five. One was my own fault."), f("A lot of arms?", "How many arms?", "Enough. More than I'd like.")],
  ["It hides under the ferry. Stand on the ferry and stamp. It hates stamping.", f("I'm a great stamper.", "I'm a great stamper.", "Good. Stamp."), b("Stamp.", "Stamp, then strike.", "Exactly.", gold(3))],
], done: [
  [null, f("Don't kiss me.", "Please don't kiss me.", "I said I wouldn't! I could, though.", rg(3, 3)), b("Really dead.", "Really dead.", "Really dead!")],
] });
C('th12h', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll put it out.", "I'll put it out for good.", "Good child."), q('Who made it?', "What is it? Who made it?", "Somebody who drowned with a lamp, they say. Still looking for a way out."), h("Out for good.", "Out for good.", "For good.")],
  ["Don't follow it. Make it follow you. It's lonely. It'll come.", k("Lonely?", "It's lonely?", "Everything in the fen is lonely, child.", rg(2)), b("Make it follow.", "Make it follow.", "Good.", gold(3))],
], done: [
  [null, k("Only your lights.", "Only your lights now.", "That's how it should be.", rg(3, 3)), b("Out.", "Out.", "Out.")],
] });

// ======================= the Vale =======================
C('q4', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Crew first. Then him.", "Crew first. Then him.", "That's the way."), q('He hides?', "He lets his crew die for him?", "Every time. That's how he's still alive."), f("A captain of what?", "Captain of what, exactly?", "Cutthroats. He made the title up. Most captains do.")],
  ["Bring something I can show the magistrate. A ring, a scar, a head. I'm not fussy.", b("Proof.", "Proof. Got it.", "Good."), h("A head, then.", "A head, then.", "I said I'm not fussy.", gold(4))],
], done: [
  [null, b("Every copper?", "Every copper?", "Every one.", rg(2, 4)), k("Close the bounty.", "Close it. The road's yours again.", "Ours. Thanks to you.")],
] });
C('q7', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Full group, good healer.", "A full group and a good healer.", "Don't go without."), q('How many hunters?', "How many hunters did you send?", "Five. Over three years. I knew all of them."), h("Then he dies.", "Then he dies for them.", "For them. Yes.")],
  ["If you find anything of theirs out there... I'd like to give it back to their families.", k("I'll look.", "I'll look for their things.", "Thank you.", rg(3)), b("If I find it.", "If I find it, you'll have it.", "That's all I ask.", gold(3))],
], done: [
  [null, k("Tell the families.", "Tell the families.", "I will. Today.", rg(3, 4)), b("Certain.", "I'm certain.", "Then they can stop waiting.")],
] });
C('h1', { likes: 'f', dislikes: 'b', offer: [
  [null, b("I'll aim it.", "I'll aim it.", "Thank the Four."), q('Nobody can aim it?', "Nobody in the village can aim it?", "Gubbins tried. We're rebuilding his shed."), f("How hard can it be?", "How hard can it be?", "Ask Gubbins's shed.")],
], done: [
  [null, f("Fencepost-sized.", "Fencepost-sized, you said.", "I measured. It's bigger.", rg(2, 3)), b("They broke.", "They broke.", "Lovely.")],
] });
C('h3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll talk to him.", "I'll talk to him. Gently.", "Thank you."), q('Since spring?', "He's been milling since spring?", "Every night. The bread's very good. That's part of the problem."), f("Pay your flour bill.", "Maybe pay your flour bill first.", "...I'll think about it.")],
  ["Be kind. He was a good man. Grumpy. But good.", k("I'll be kind.", "I'll be kind.", "Good.", rg(2)), b("I'll be honest.", "I'll be honest with him.", "That too.")],
], done: [
  [null, b("He knows.", "He knows he's dead.", "He does? Then why..."), f("Pay him.", "He says pay for the flour.", "...Fine. Fine!", rg(2, 3))],
] });
C('h4', { likes: 'f', dislikes: 'k', offer: [
  [null, b("His tusk.", "I'll bring the tusk.", "Good."), q('The day you died?', "That's how you died?", "Chasing a boar out of my turnips. Not how I'd have picked."), f("Revenge from the grave.", "Revenge from beyond the grave, then.", "Ha! Something like that.")],
], done: [
  [null, f("No more turnips.", "No more turnips for him.", "Not one. Ha!", rg(3, 3)), k("Rest easy.", "Rest easier now?", "A bit. Set it where I can see it.")],
] });
C('h5', { likes: 'k', dislikes: 'h', offer: [
  [null, k("What do you want?", "What do you want, Haskett?", "That's the trouble. Both."), q('Long nights?', "What are the nights like?", "Long. Quiet. I mill. I don't need to sleep. I'd like to."), b("Hollin needs bread.", "Hollin does need bread.", "That's what I keep thinking.", rg(2))],
], done: [] });
C('h7', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Clear it.", "I'll clear the chapel.", "Thank you."), q('You hear them?', "You hear them from your bedroom?", "Every night. They're not even in tune."), f("Bad singers?", "Bad singers, too?", "Terrible. That's almost the worst part.")],
], done: [
  [null, k("Marry someone.", "Marry somebody there soon.", "Gubbins has asked. I said I'd think.", rg(3, 3)), b("Yours again.", "The chapel's yours again.", "Ours again.")],
] });
C('h9', { likes: 'h', dislikes: 'f', offer: [
  [null, h("I'll stop him.", "I'll stop him.", "Please."), q('Every night?', "They come every night?", "Every night since harvest. We've stopped counting."), k("You've held well.", "You've held up well.", "We've held up. Not well.")],
  ["Venn was a good man once. I knew him. I don't know what he is now.", h("Now he's done.", "Now he's done.", "...Yes."), k("I'm sorry.", "I'm sorry. That's hard.", "It is. Thank you.", rg(2, 3))],
], done: [
  [null, b("It's over.", "It's over.", "It's really over.", rg(3, 4)), f("Sleep in.", "Sleep in tomorrow.", "I might sleep all week.")],
] });
C('b1', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll come.", "I'll come with you.", "Thank you."), q('412 stairs?', "Four hundred and twelve stairs?", "I count them. Twice a day. It helps."), h("If you turn, I stop you.", "If you turn on me, I'll stop you.", "...Good. That's fair.")],
  ["Some of them will know my face. They'll call me a traitor.", k("You're not.", "You're not a traitor. You walked out.", "...Thank you.", rg(3)), b("Let them talk.", "Let them talk.", "I'll try.")],
], done: [
  [null, k("You faced them.", "You faced them. That counts.", "It doesn't feel like it.", rg(3, 3)), b("Sweep stairs.", "Go sweep your stairs.", "I will. Four hundred and twelve.")],
] });
C('t1', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Clear the nests.", "I'll clear the nests.", "Good."), q('Only right socks?', "They only took the left ones?", "They took the lefts. Don't ask me why. I've asked them."), f("Wear two rights.", "Just wear two right socks.", "I have been. My left foot is furious.")],
], done: [
  [null, f("Hand you the basket.", "Here's your basket.", "A month's washing. Bless you.", rg(3, 3)), b("Done.", "Done.", "Done.")],
] });
C('t2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Get it back.", "I'll get it back.", "Intact, please."), q('While you looked through it?', "She took it while you were using it?", "Right out of my hands. I saw her coming. Through the telescope."), f("Hold it tighter.", "Hold it tighter next time.", "Hmph.")],
], done: [
  [null, f("She cleaned it.", "She cleaned it for you.", "Hmph. Better than I do.", rg(2, 3)), b("Intact.", "Intact.", "Intact.")],
] });
C('t3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Destroy him.", "I'll destroy him.", "Before he gets anywhere."), q('Made from giants?', "Made from other giants?", "Many giants. All the bad parts."), b("Where's he walking?", "Where's he heading?", "Somewhere that matters. They always do.")],
], done: [
  [null, f("Keep your stairs.", "Your stairs are fine this time.", "Small mercies.", rg(2, 3)), b("Down.", "Down for good.", "Good.")],
] });
C('g4', { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll stand with Wyn.", "I'll stand with Wyn.", "Good."), q('Why won\'t Wyn leave?', "Why won't Wyn leave?", "Traps. Furs. Stubbornness. Mostly stubbornness."), b("Wyn should leave.", "Wyn should leave.", "Tell Wyn. I'll watch.")],
], done: [
  [null, k("Supper, then.", "Supper, then.", "Wyn's stew. Brave of you.", rg(3, 3)), f("High honour?", "A high honour?", "Wyn hasn't asked me in nine years.")],
] });
C('g5', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Eight strands.", "Eight good strands.", "Good ones."), q('A small fortune?', "How small a fortune?", "Small enough to keep the shop open. Big enough to brag."), f("Gloves for me?", "Do I get gloves?", "One day. Hold your breath.")],
], done: [
  [null, f("Holding my breath.", "Holding my breath.", "Good for the lungs.", rg(3, 3)), b("Fine silk.", "Fine silk.", "Very fine.")],
] });
C('dk1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Find Dace.", "I'll find Dace.", "Far west."), q('A Bandit King?', "He calls himself a king?", "Kings are just bandits who stayed put long enough."), h("Then I'll unking him.", "Then I'll take his crown.", "Find Dace first.")],
], done: [
  [null, f("One adventurer.", "One adventurer instead of twenty.", "Might be better. Might.", rg(2, 3)), b("Give me what I need.", "Ilse says give me what I need.", "Then you'll need a lot.")],
] });
C('dk3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("All four.", "All four.", "Good."), q('Poisons complainers?', "Old Moll poisons people who complain?", "Kitchen staff never complain at Varro's Keep. You can see why."), f("I won't eat anything.", "I won't eat anything.", "Smart.")],
  ["The dogs are the worst bit. Dregg starves them so they're keen.", k("Poor dogs.", "Poor dogs.", "Feed them after, if you like.", rg(2)), h("Dregg first.", "Dregg first, then.", "Good idea.", gold(3))],
], done: [
  [null, b("Quiet.", "Quiet.", "Quiet's either good or bad.", rg(2, 3)), f("Dogs are fine.", "The dogs are fine. I fed them.", "...Of course you did.")],
] });
C('dk4', { likes: 'h', dislikes: 'f', offer: [
  [null, h("He falls.", "He falls.", "Then search him."), q('Church plate?', "His crown's made from church plate?", "Melted down. The Four will want a word."), b("Who pays him?", "Somebody pays him?", "That's what I want to know.")],
], done: [
  [null, b("A shop.", "He was a shop.", "And somebody else is the customer.", rg(2, 4)), h("Then the customer.", "Then we find the customer.", "We do.")],
] });
C('dg1', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll find Fenna.", "I'll find Fenna. With a scone.", "Don't eat it on the way, dear."), q('Black charm bags?', "What does black mean?", "Rot, dear. Something rotting that shouldn't be."), f("She won't eat it?", "She won't eat the scone?", "She doesn't eat. She appreciates. There's a difference.")],
], done: [
  [null, k("Treasure it.", "Wenlow said you'd treasure it.", "Wenlow knows me too well.", rg(3, 3)), b("The wood's dying?", "Tell me about the wood.", "Listen closely.")],
] });
C('dg2', { likes: 'k', dislikes: 'f', offer: [
  [null, k("A mercy.", "A mercy, then.", "A mercy."), q('Grey-eyed?', "Grey-eyed and hungry?", "Their eyes go grey. Then they stop being them."), b("Twelve.", "Twelve.", "Twelve.")],
  ["Be quick with them. They feel it, still. A little.", k("Quick.", "Quick and clean.", "Thank you.", rg(2)), h("Quick.", "Quick it is.", "Good.", gold(3))],
], done: [
  [null, k("A good sigh.", "A good sigh?", "I think so.", rg(2, 3)), b("Twelve.", "Twelve.", "Twelve fewer.")],
] });
C('dg3', { likes: 'h', dislikes: 'f', offer: [
  [null, h("All three.", "All three.", "All three."), q('Mostly moss?', "Mossgut's mostly moss?", "He ate until he was. Don't let him hug you."), b("Then Syra.", "Then Syra alone.", "Then Syra.")],
], done: [
  [null, b("Only her.", "Only her left.", "Only her.", rg(2, 3)), k("Are you ready?", "Are you ready for that?", "No. Go anyway.")],
] });
C('dg4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("For her sake.", "For her sake, then.", "Thank you."), q('Your apprentice?', "She was your apprentice?", "Six years. She cried at the roses."), h("It's too late for her.", "It's too late for her.", "I know. End it.")],
  ["If she's still in there at all... tell her I'm not angry.", k("I'll tell her.", "I'll tell her.", "Thank you.", rg(3)), b("If she's there.", "If she's there, I'll tell her.", "That's all.")],
], done: [
  [null, k("Read her notes.", "Read her notes. Remember her.", "I will.", rg(3, 4)), b("It's draining.", "The grey's draining out.", "Already.")],
] });
C('dc1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("More friends.", "More friends than I think.", "More than that."), q('Older than the Watch?', "Catacombs older than the Watch?", "Older than the war. The war just filled them."), f("I have lots of friends.", "I have lots of friends.", "Take them all.")],
], done: [
  [null, k("Lock it after me.", "Lock it after me.", "I'll try. My hands shake.", rg(3, 3)), b("From inside?", "Unlocked from the inside?", "From the inside.")],
] });
C('dc2', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Fifteen.", "Fifteen.", "Fifteen."), q('Like a garden?', "They tend the dead like a garden?", "Watering them. Singing to them. It's horrible."), k("You need sleep.", "You need sleep.", "I need a lot of things.")],
], done: [
  [null, b("The wind.", "You can hear the wind?", "Almost.", rg(2, 3)), f("Sleep well.", "Sleep well.", "I'll try.")],
] });
C('dc3', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Four keepers.", "Four keepers.", "Four."), q('Never stops?', "Sister Wail never stops singing?", "Not for breath. Not for anything."), b("Then the Archcantor.", "Then the Archcantor.", "Alone.")],
], done: [
  [null, b("A hole.", "A hole in the song.", "I can hear it.", rg(2, 3)), k("Almost done.", "Almost done.", "Almost.")],
] });
C('dc4', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Whatever it costs.", "Whatever it costs.", "Whatever it costs."), q('Since the war?', "A hymn from the last night of the war?", "Unfinished. Waiting. Somebody wants to finish it."), b("Stop the song.", "I'll stop the song.", "Before the last verse.")],
], done: [
  [null, b("How many?", "How many are alive because of it?", "More than you'd believe.", rg(3, 4)), k("All at once.", "He wants them all at once.", "Then we stop him all at once.")],
] });
C('dm1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Ask Hobb.", "I'll ask Hobb why.", "Good."), q('Digging?', "Something's digging?", "Deep. Old. My wards hum about it every night."), f("Maybe it's moles.", "Maybe it's moles.", "Very large, very old moles.")],
], done: [
  [null, b("He's sure.", "He's sure.", "Then maybe I'll go down.", rg(2, 3)), q('Why won\'t you?', "Why won't you go down?", "Ask what's down there.")],
] });
C('dm2', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Fifteen.", "Fifteen.", "Fifteen."), q('Your old crew?', "Your old crew's down there?", "Still working. Dead men work hard."), k("I'll be kind.", "I'll be kind to the miners.", "Thank you. They were good men.", rg(2))],
], done: [
  [null, f("Jory owed you?", "How much did Jory owe you?", "Three silver. I'll call it even.", rg(2, 3)), k("Good men.", "They were good men.", "They were.")],
] });
C('dm3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("All three.", "All three.", "Good."), q('The slag moves?', "The slag pit moves on its own?", "Slowly. Then quickly. Don't stand near it."), f("Bigger than your hut?", "The spider's bigger than your hut?", "My hut is very small. It's still big.")],
], done: [
  [null, b("Nobody living.", "Nobody living, since the war.", "Nobody living.", rg(2, 3)), q('And dead?', "And nobody dead?", "Go and see.")],
] });
C('dm4', { likes: 'b', dislikes: 'f', offer: [
  [null, b("End it.", "I'll end it.", "Then take it to the hermit."), q('A story?', "You thought it was a story?", "Most things are, until they eat your crew.")],
], done: [
  [null, b("A navy.", "A navy of the dead.", "To the sea.", rg(2, 4)), h("Then the sea.", "Then we go to the sea.", "We do.")],
] });
C('c1b', { likes: 'b', dislikes: 'f', offer: [
  [null, b("All three.", "I'll talk to all three.", "Listen to what they don't say."), q('Who do you suspect?', "Who do you think did it?", "I'm not telling you. You'd only listen for it."), ['b', '[Rogue] I know when people lie.', "I know when people lie.", "Then this is your kind of job.", { need: { cls: ROGUE }, fx: { gold: 4 } }]],
], done: [
  [null, b("One's lying.", "One of them's lying.", "I'd bet my badge.", rg(2, 3)), q('Which?', "Which one?", "You tell me. That's the job.")],
] });
C('c1d', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll be sure.", "I'll be sure.", "Be sure."), q('Cold?', "The cells are cold?", "And the gallows are colder."), k("Nobody innocent hangs.", "Nobody innocent hangs. I promise.", "Good.", rg(2))],
], done: [] });
C('c2b', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Both of them.", "I'll ask them both.", "Good."), q('Who was she?', "Who was Marta?", "Pellam's sister. Pleasant. Nosy. Very rich, recently."), f("Garrow talks a lot?", "Garrow talks a lot?", "Bring a chair. And lunch.")],
], done: [
  [null, b("A lot to think.", "A lot to think about.", "Hm! Yes.", rg(2, 3)), f("Hm.", "Hm.", "Hm!")],
] });
C('c2d', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I know who.", "I know who.", "Then tell me."), q('Spoke to the dead?', "Most mayors don't speak to the dead?", "Most mayors don't have to."), k("For Marta.", "For Marta.", "For Marta.", rg(2))],
], done: [] });
C('c3b', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Who's lying.", "I'll find who's lying.", "In my own town."), q('Fretting?', "Edwin was fretting about a deposit book?", "All week. He wouldn't say why."), h("Nobody's safe.", "Nobody's safe from it, then.", "Nobody inside my walls.")],
], done: [
  [null, b("Perfect rolls.", "Perfect rolls.", "Nobody's rolls are perfect.", rg(2, 3)), q('Suspicious?', "That makes you suspicious?", "It makes me very suspicious.")],
] });
C('c3d', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll get it right.", "I'll get it right.", "Please."), q('A neighbour?', "If I'm wrong, it's a neighbour?", "If you're wrong, it's somebody I wave to."), k("I won't be wrong.", "I won't be wrong.", "I believe you.", rg(2))],
], done: [] });
C('vh2', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Six turnips.", "Six turnips.", "Six."), q('You count them?', "You count your turnips every morning?", "Twice. Dead men have time."), f("Turnip thieves.", "Turnip thieves. Again.", "It's a family business, apparently.")],
], done: [
  [null, f("Duchess isn't proud.", "Duchess isn't proud?", "Duchess is a pig. She's never been proud.", rg(3, 3)), b("Only chewed.", "Only slightly chewed.", "Slightly.")],
] });
C('vh3', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Deal with her.", "I'll deal with her.", "Please."), q('His mother?', "Grumblesnout's mother?", "So they say. Bigger. Angrier. Understandably."), k("I'm sorry, Duchess.", "Don't worry, Duchess.", "She's hiding. She'll come out.")],
], done: [
  [null, f("She's eating.", "She's eating?", "She's always eating. That's fine.", rg(3, 3)), k("Out you come.", "You can come out, Duchess.", "She's not listening. She's eating.")],
] });
C('vw1', { likes: 'f', dislikes: 'b', offer: [
  [null, b("I'll aim it.", "I'll aim it.", "Bless you, dear."), q('Nobody?', "Nobody in Hollin can aim it?", "Old Joss could. He's a Risen Villager now."), f("A crossbow, Granny?", "A wall crossbow, Granny?", "I'm old, dear. Not useless.")],
], done: [
  [null, f("Fencepost.", "A fencepost, eh?", "Bigger, dear.", rg(2, 3)), b("Broke.", "They broke.", "They broke.")],
] });
C('vw2', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Five stubs.", "Five stubs.", "At night, dear."), q('From their wakes?', "Candles from their own wakes?", "They carry them. They don't know why. Neither do I."), k("One for every house.", "One for every house.", "Every one.", rg(2))],
], done: [
  [null, k("For my door?", "A charm for my door?", "Wherever it may be.", rg(3, 3)), b("Enough wax.", "Enough wax.", "Plenty.")],
] });
C('vw3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll give her rest.", "I'll give her rest.", "Thank you, dear."), q('What name?', "What name is she calling?", "Tam. He was a cooper. Short. Very funny."), h("She's scaring children.", "She's scaring children.", "Don't be hard on her.")],
  ["Speak to her first. If she'll listen. Then do what you must.", k("I'll speak first.", "I'll speak to her first.", "Good.", rg(3)), b("If she listens.", "If she'll listen.", "She might.")],
], done: [
  [null, k("She didn't find him.", "She didn't find him.", "No. She's resting, though.", rg(3, 4)), b("Resting.", "Resting.", "That'll have to do.")],
] });
C('vc3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Destroy it.", "Destroy it. Bring back pages.", "Anything legible."), q('Ate it?', "It ate the chapter?", "Not a metaphor. Chewed it. Swallowed."), f("Overdue book?", "Was it an overdue book?", "...Hmph. Two hundred years.")],
], done: [
  [null, k("Go and read.", "Go and sit somewhere quiet.", "I'm going.", rg(3, 4)), b("Chapter twelve.", "Chapter twelve.", "Perfect.")],
] });
C('vb1', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Burn it.", "Find it and burn it.", "Good."), q('At the window?', "It ends up at the window?", "Three farms. Three windows. Same buttons."), f("A tidy scarecrow.", "At least it's tidy.", "Don't joke. Burn it.")],
], done: [
  [null, b("Straw.", "Straw and buttons.", "Nothing else.", rg(2, 3)), f("Kept a button.", "I kept a button.", "Throw it away.")],
] });
C('vb2', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Hunt him.", "I'll hunt him.", "Take friends."), q('More than the Choir?', "More sheep than the Choir's taken graves?", "Close. The shepherds counted."), b("Never alone?", "He never runs alone?", "Never. That's how he's lived so long.")],
], done: [
  [null, f("Several drinks.", "Several drinks.", "Pace yourself.", rg(2, 3)), b("At last.", "At last.", "At last.")],
] });
C('tv2', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Six sacks.", "Six sacks.", "Six."), q("Don't like bread?", "They don't even like bread?", "They just like stopping carts. Some people are like that."), f("Flour face.", "I'll look for the flour face.", "He ate my cake. I want justice.")],
], done: [
  [null, f("Cake justice?", "Did you get cake justice?", "I've decided I have.", rg(3, 3)), b("Every sack.", "Every sack.", "Every sack.")],
] });
C('tv4', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Delegating.", "That's delegating.", "That's what Dad says."), q('Not scared?', "You're not scared?", "I'm NOT. I just don't want to."), k("I'll do it.", "I'll do it for you.", "You're the best.")],
], done: [
  [null, f("A ghost came out.", "A ghost came out.", "NO. Did it? Don't tell me.", rg(3, 3)), k("Nothing happened.", "Nothing happened. It's just a tree.", "...Oh. I could've done it, then."), b("It was cold.", "It was cold. That's all.", "Cold! I knew it.")],
] });
C('tv5', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Ten.", "Ten brigands.", "Ten, dear."), q('Bad for gossip?', "Brigands are bad for gossip?", "Nobody comes to town. Nobody new. Nothing to talk about."), f("I'll be the gossip.", "I'll give them something to talk about.", "You already have, dear.")],
], done: [
  [null, f("Three rumours?", "Three new rumours already?", "One's about you.", rg(3, 3)), b("Carts back.", "Carts back.", "Carts back.")],
] });
C('tv6', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Hunt him.", "I'll hunt him.", "West of the tower."), q('The tinker deserved it?', "The tinker deserved it?", "He sold me a bad kettle, dear."), f("Mostly deserved.", "Mostly deserved?", "The kettle leaked.")],
], done: [
  [null, f("Make it bigger.", "Make it bigger each time.", "The bear, dear. Only the bear.", rg(3, 3)), b("He's dead.", "He's dead.", "He's dead.")],
] });
C('tv8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll bring it back.", "I'll bring it back.", "My GOOD spade."), q('Forty years?', "Forty years with one spade?", "New handle twice. New blade three times. Same spade."), f("Digging all wrong.", "It's digging all wrong.", "I know! I can feel it.")],
], done: [
  [null, k("There she is.", "There she is.", "There she is.", rg(3, 3)), f("Bit of ghoul.", "Bit of ghoul on it.", "I'll scrub it.")],
] });
C('tv9', { likes: 'f', dislikes: 'b', offer: [
  [null, f("For justice.", "For justice.", "FOR JUSTICE."), q('Your sword?', "He took your sword?", "My wooden one. I was fighting him with it."), k("For you.", "For you, Pip.", "Thanks!")],
], done: [
  [null, f("You helped.", "Say you helped. You did.", "I DID.", rg(3, 3)), b("Justice.", "Justice.", "JUSTICE.")],
] });

// ======================= the Saltreach Coast =======================
C('c2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Break their hold.", "I'll break their hold on the beaches.", "Good."), q('A free port?', "Halyard's a free port?", "By the Fourfold Law. Free to land. Free to leave. Free to pay me, not him."), h("Twelve's a start.", "Twelve's a start.", "It's the start.")],
], done: [
  [null, b("Wait for Redwake.", "Now we wait for Redwake.", "He'll come. They always come.", rg(2, 4)), f("Free landing.", "Free landing for everyone.", "Except him.")],
] });
C('c3', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Be ready.", "I'll be ready.", "Good."), q('The hat?', "Why the hat?", "Everybody on the coast knows that hat. Nobody else would wear it."), f("Feather and all.", "Feather and all.", "Especially the feather.")],
], done: [
  [null, f("You keep the hat?", "You're keeping the hat?", "On a hook. Where everybody can see it.", rg(3, 4)), b("Bounty.", "The bounty, then.", "Here.")],
] });
C('c4', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Six crates.", "Six sealed crates.", "Sealed."), q('Not rum?', "If it isn't rum, what is it?", "My business, darling. Not yours. Not yet."), f("I'm very available.", "I'm very available.", "I could tell. It's your best quality.")],
  ["Don't open them. I'll know. I always know.", b("I won't.", "I won't open them.", "Good."), f("Not even a peek?", "Not even a peek?", "Especially not a peek.", gold(3))],
], done: [
  [null, f("I look trustworthy?", "I look trustworthy?", "Very. It's suspicious.", rg(3, 4)), q('What\'s inside?', "Now will you tell me what's inside?", "No, darling.")],
] });
C('c5', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Collect.", "I'll collect.", "Take a group."), q('How much?', "How much does she owe?", "More than she'll admit. Less than she'll fight for. Always fights, though."), f("Inconvenient?", "Inconvenient how?", "Caves. Water. Mother Brine. In that order.")],
], done: [
  [null, f("Another brandy man.", "You'll need someone else for brandy?", "She had the best. Pity.", rg(3, 4)), b("Settled.", "Settled.", "Settled.")],
] });
C('c8', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Kill it.", "I'll kill it.", "Take a group."), q('It knows where the ships are?', "A storm that knows where the ships are?", "The men swear it. I've stopped telling them not to."), h("It won't stop me.", "It won't stop me climbing.", "It'll try.")],
], done: [
  [null, b("Blue sky.", "Blue sky.", "Blue sky over the Rock.", rg(2, 4)), k("For Halyard.", "For Halyard.", "From all of us.")],
] });
C('c10', { likes: 'f', dislikes: 'h', offer: [
  [null, b("His claw.", "I'll bring his claw.", "Good."), q('Older than you?', "He's older than you?", "And I'm older than Gullwick. Mostly."), f("A warning?", "A warning to the other crabs?", "Crabs read, dear. They read claws.")],
], done: [
  [null, f("Very fine.", "Very fine over the door.", "Very fine.", rg(3, 3)), k("Your boats are safe.", "Your boats are safe now.", "And the fishermen. Thank you.")],
] });
C('c11', { likes: 'k', dislikes: 'h', offer: [
  [null, k("For the children.", "For the children.", "Thank you, dear."), q('A lean season?', "How lean has it been?", "Lean. The boats came back light all summer."), b("Five fins.", "Five fins.", "Five. Stay out of deep water.")],
  ["They come for swimmers. Stand in the shallows and let them come to you.", b("Shallows.", "The shallows.", "Good.", gold(3)), k("I'll be careful.", "I'll be careful.", "Please.", rg(2))],
], done: [
  [null, k("Feed them well.", "Feed them well.", "Tonight and all week.", rg(3, 4)), f("Save me a bowl.", "Save me a bowl.", "Two bowls.")],
] });
C('c12', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Twelve.", "Twelve.", "Twelve."), q('A Bard?', "Why a Bard?", "Breath songs. You'll be under the water a long time."), ['b', '[Bard] I am a Bard.', "I'm a Bard. I'll sing.", "Then sing loud.", { need: { cls: ['bard'] }, fx: { gold: 4 } }]],
], done: [
  [null, b("Something else?", "Something else under the reef?", "Catch your breath first.", rg(2, 3)), k("Ask.", "Ask, then.", "I will.")],
] });
C('c13', { likes: 'b', dislikes: 'f', offer: [
  [null, b("A full six.", "A full group of six.", "Your best."), q('A hundred years?', "He's been down there a hundred years?", "And his crew keeps growing. Every sailor we lose."), h("He stays dead this time.", "He stays dead this time.", "Make sure.")],
], done: [
  [null, b("Gone.", "He's gone.", "I saw you come back up.", rg(3, 5)), k("The coast's safe.", "The coast's safe.", "The coast owes you.")],
] });
C('c14', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Kill it.", "I'll go back down.", "Before it comes up."), q('No clause?', "The Law doesn't have a clause for it?", "It has one for nearly everything. Not this."), f("Introduce itself?", "Introduce itself?", "Politely, I hope. I doubt it.")],
], done: [
  [null, f("A clause for me?", "A clause named after me?", "The Hero Clause. I'll write it tonight.", rg(3, 5)), b("Dead.", "Really dead.", "Really dead.")],
] });
// the rival: one for every class
for (const cl of ['bulwark', 'cleric', 'longwatch', 'elementalist', 'wardancer', 'bladewarden', 'monk', 'aegis', 'lifebinder', 'druid', 'knifeshade', 'blightblade', 'bard', 'warlock', 'binder', 'illusionist']) C('cq2_' + cl, { likes: 'h', dislikes: 'k', offer: [
  [null, h("I'll beat them.", "I'll beat them.", "Fair or unfair."), q('Selling secrets?', "What secrets are they selling?", "How we train. What we fear. Where we're weak."), b("Fair.", "Fair, if they let me.", "They won't.")],
  ["They'll know your moves. They learned them where you did.", h("Then I'll be better.", "Then I'll be better at them.", "Good."), f("I've got new moves.", "I've got new moves.", "Show them.", gold(5))],
], done: [
  [null, b("Earned.", "Earned it.", "Carry it well.", rg(2, 5)), k("I'll carry it well.", "I'll carry it well.", "I know.")],
] });
C('dt2', { likes: 'b', dislikes: 'k', offer: [
  [null, b("All three.", "All three.", "Salt first."), q('Everyone owes her?', "Everybody owes Grandmother Salt?", "Everybody. Even Morrigan, I'd bet."), f("I owe nobody.", "I don't owe her anything.", "Give it a week.")],
], done: [
  [null, f("At each other's throats.", "At each other's throats by morning.", "Lovely.", rg(2, 4)), b("Then Morrigan.", "Then Morrigan.", "Then Morrigan.")],
] });
C('dt3', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Bring her down.", "I'll bring her down.", "And her books."), q('She laughs?', "She laughs when they break?", "Every time. I've heard it from the cliff.")],
], done: [
  [null, b("A crown a body.", "A crown a body.", "Paid by the Hierophant.", rg(2, 4)), k("Sit down.", "Sit down first.", "I'm sitting.")],
] });
C('ds2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Undertow first.", "Undertow first.", "Fast."), q('Size of a boat?', "A crab the size of a boat?", "A small boat. Still a boat.")],
], done: [
  [null, b("Only him.", "Only him now.", "Only him.", rg(2, 4)), f("Quiet serpent.", "Even the serpent's quiet.", "Even the serpent.")],
] });
C('ds3', { likes: 'k', dislikes: 'h', offer: [
  [null, b("End it.", "I'll end it.", "And bring what he wrote."), q('A fisherman?', "He was a fisherman?", "From a drowned village. He wants them home. I understand him. I hate that."), h("He doesn't get them back.", "He doesn't get them back.", "No. Nobody does.")],
], done: [
  [null, b("Take it to Hale.", "I'll take it to Hale.", "She'll want it.", rg(2, 4)), k("He wanted them home.", "He only wanted them home.", "So do we all.")],
] });
C('dv1', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Fifteen.", "Fifteen.", "Fifteen."), q('The war\'s still on?', "They think the war's still on?", "They never got the letter. Nobody posts letters underwater."), b("Hold the door.", "Hold the door behind me.", "We'll hold.")],
], done: [
  [null, f("Woke them up.", "You woke them up.", "Sorry. The lads got excited.", rg(2, 4)), b("Good lads.", "Good lads.", "They are.")],
] });
C('dv2', { likes: 'f', dislikes: 'b', offer: [
  [null, b("All four.", "All four.", "Then Vey."), q('A hundred years of powder?', "Still dry after a hundred years?", "She kept it dry. That's her whole job. She's very good at it."), f("Refuses every requisition?", "Rusk refuses every requisition?", "Even dead, he's a quartermaster.")],
], done: [
  [null, f("As a poem?", "A poem?", "Four for four. It rhymes, sort of.", rg(3, 4)), b("Then Vey.", "Then Vey.", "Then Vey.")],
] });
C('dv3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Bring the orders.", "I'll bring the orders.", "Sealed, if you can."), q('Forty years?', "She kept them forty years?", "Alive. And now dead. Loyal to the end. Wrong end.")],
], done: [
  [null, b("The Leviathan.", "Await the Leviathan.", "Await the Leviathan.", rg(2, 4)), q('What is it?', "What's the Leviathan?", "I don't know. I don't want to.")],
] });
C('dw2', { likes: 'h', dislikes: 'k', offer: [
  [null, h("All three.", "All three.", "Then the whale."), q('Eats lightning?', "Vashh eats lightning?", "Sleeps in the pool. Eats the storms. Wakes up angry.")],
], done: [
  [null, b("The whale.", "The whale, then.", "The whale.", rg(2, 4)), k("You're ready?", "Are you ready?", "Twenty years ready.")],
] });
C('dw3', { likes: 'k', dislikes: 'f', offer: [
  [null, k("For the Constance.", "For the Constance.", "For the Constance."), q('Eleven friends?', "Eleven of your friends?", "Eleven. I remember every name. I say them every morning.")],
], done: [
  [null, k("Sit as long as you like.", "Sit as long as you need.", "Thank you.", rg(3, 5)), b("Properly done.", "Properly done.", "Properly done.")],
] });
C('kh1', { likes: 'k', dislikes: 'h', offer: [
  [null, k("As gentle as I can.", "As gentle as I can be.", "Thank you."), q('Your great-grandfather?', "Your great-grandfather?", "His portrait's on the stairs. Good coat. Bad temper."), b("After dark.", "After dark.", "After dark.")],
  ["Tell him the light's still lit. If he can hear you. He'd want to know.", k("I'll tell him.", "I'll tell him it's still lit.", "Thank you.", rg(3)), b("If he hears.", "If he hears.", "He might.")],
], done: [
  [null, k("He heard.", "He heard me.", "...Thank you.", rg(3, 4)), b("He's home.", "He's home.", "Under the portrait.")],
] });
C('kt2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll bring them home.", "I'll bring them home.", "Thank you."), q('Ours?', "Some of them are from your villages?", "Some. You can tell by the boats they carved."), b("Six.", "Six.", "Six.")],
], done: [
  [null, k("For his mother.", "For his mother.", "She'll want it.", rg(3, 4)), b("Six.", "Six home.", "Six.")],
] });
C('ka1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Proof.", "I'll bring proof.", "His lamp."), q('Nine ships?', "Nine ships by your count?", "My count's always right. I count twice."), f("Easy to find.", "He carries a lamp? Easy.", "Easy to find. Hard to sneak up on.")],
], done: [
  [null, f("Sharpest pencil?", "Your sharpest pencil?", "Reserved for special occasions.", rg(3, 4)), b("Crossed out.", "Crossed out.", "Crossed out.")],
] });
C('ka2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Fifteen.", "Fifteen.", "Fifteen."), q('Four or five laws?', "Each one's breaking four or five laws?", "Minimum. I've a list."), h("Fifteen's not enough.", "Fifteen's not enough.", "It's a good month.")],
], done: [
  [null, b("A good month.", "A good month.", "A good month.", rg(2, 3)), f("Small debts?", "Even the small ones?", "Especially the small ones.")],
] });
C('ka3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("At night.", "At night, then.", "And stay out of the water."), q('Drowns in bed?', "People drown in their beds?", "With the windows shut. Mouth full of seawater."), h("Justice.", "She gets justice.", "Fourfold.")],
], done: [
  [null, b("Crossed out.", "Cross her out.", "With pleasure.", rg(3, 4)), k("Remembers?", "The Law remembers?", "The Law never forgets. Neither do I.")],
] });
C('kr1', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Eight gulls.", "Eight gulls.", "Eight."), q('A week?', "A week in the stable from one gull?", "Horses don't forget. Neither do gulls. It's a feud."), f("Gulls remember?", "Gulls remember things?", "Grudges. Mostly grudges.")],
], done: [
  [null, k("She's prancing.", "She's prancing.", "Look at her.", rg(3, 3)), b("No gulls.", "No gulls.", "None.")],
] });
C('kr2', { likes: 'k', dislikes: 'f', offer: [
  [null, k("For the mare.", "For the mare.", "For her."), q('Right out of the paddock?', "Right out of the paddock?", "In daylight. She screamed for a day."), h("It dies.", "It dies.", "Thank you.")],
], done: [
  [null, k("Tell her.", "Tell her.", "I will. She'll understand.", rg(3, 4)), b("Never again.", "Never again.", "Never again.")],
] });
C('kp1', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Teach me.", "Teach me to read the wood.", "Sit."), q('A confused parrot?', "A confused parrot?", "He said 'abandon ship' for a year. In a shop."), f("I'll find the parrot.", "I'll look for the parrot.", "He's mine. Find your own.")],
], done: [
  [null, f("The eye or luck?", "The eye, or the luck?", "Same thing, in this trade.", rg(3, 3)), b("Margarethe.", "The Margarethe.", "And the Pell.")],
] });
C('kp2', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Teach me.", "Teach me.", "Sit down."), q('A nice boot?', "What makes a nice boot?", "Leather. Laces. Good sole. Don't ask."), f("Ripples.", "Look for ripples.", "Ripples.")],
], done: [
  [null, f("Supper.", "Supper.", "Supper. Natural or stupid fish.", rg(3, 3)), b("No boots.", "No boots.", "Shame. I like boots.")],
] });

// ======================= the Blighted Wastes =======================
C('db1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Let them rest.", "Let them rest.", "They earned it."), q('In formation?', "Walking in formation?", "Still drilling. A hundred years and they still drill."), h("Twelve.", "Twelve.", "Twelve.")],
], done: [
  [null, k("Better than yours?", "Better than some of yours?", "Don't tell my lads.", rg(3, 4)), b("Resting.", "Resting.", "Resting.")],
] });
C('db2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("All three.", "All three.", "Then Aldous."), q('Never stopped mourning?', "The widow never stopped?", "A hundred years of crying. You'll hear her before you see her.")],
], done: [
  [null, k("Miss her?", "You miss her singing?", "Almost.", rg(2, 4)), b("Aldous.", "Then Aldous.", "Then Aldous.")],
] });
C('db3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("His crown.", "I'll bring his crown.", "Kings always write something."), q('Still ruling?', "He thinks he still rules?", "He was a king when it fell. Nobody told him to stop.")],
], done: [
  [null, b("Mother Hesper.", "To Mother Hesper, then.", "In the west.", rg(2, 4)), q('The One Beneath?', "The One Beneath?", "I don't know. I don't like it.")],
] });
C('df2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Give them rest.", "I'll give them rest.", "Thank you, friend."), q('Twenty years?', "Twenty years with Mistress Anvil?", "She sang at the forge. Badly. Every day."), b("Anvil especially.", "Mistress Anvil especially.", "Please.")],
], done: [
  [null, k("She meant it kindly.", "She meant it kindly.", "...I hope so.", rg(3, 4)), b("Rest.", "Resting now.", "Resting.")],
] });
C('df3', { likes: 'k', dislikes: 'f', offer: [
  [null, b("The order book.", "I'll bring the order book.", "He always keeps one."), k("And goodbye.", "I'll tell him you said goodbye.", "If he lets you.", rg(2)), q('Never ask why?', "He never asked why?", "Never. I did. That's why I left.")],
], done: [
  [null, b("An army.", "An army for someone else.", "For the One Beneath.", rg(2, 4)), k("Go and pray.", "Go and pray.", "I will.")],
] });
C('dr2', { likes: 'k', dislikes: 'f', offer: [
  [null, b("All three.", "All three.", "The smiling one worst."), q('Why the smile?', "Why is the smiling one the worst?", "I don't know. I just know."), k("I'll take the smile.", "I'll take the smile first.", "Thank you.")],
], done: [
  [null, k("Sleep tonight.", "Sleep tonight.", "Probably.", rg(3, 4)), b("No smile.", "No more smile.", "Gone.")],
] });
C('dr3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Fell her.", "I'll fell her.", "And read the carving."), q('A village?', "She was a tree when Vharos was a village?", "Old. Very old. Very thirsty.")],
], done: [
  [null, b("A garden.", "We will be its garden.", "Like a field.", rg(2, 4)), k("Long walk.", "Take a long walk.", "A very long one.")],
] });
C('dc71', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Fifteen.", "Fifteen.", "With friends, child."), q('The greatest cathedral?', "The greatest in the eight kingdoms?", "I prayed there once. Before."), h("Rot goes out.", "We'll cut the rot out.", "How deep, first.")],
], done: [
  [null, k("Quiet now.", "It's quiet now.", "I didn't know how loud it was.", rg(3, 4)), b("Stopped.", "Stopped.", "Stopped.")],
] });
C('dc72', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Marrow last.", "Marrow last, and quick.", "Quick."), q('Your ordination?', "He preached at your ordination?", "He was kind. He held my hand. I was so nervous.")],
], done: [
  [null, k("A prayer for the man.", "Pray for the man he was.", "I will.", rg(3, 4)), b("Gone.", "Gone.", "Gone.")],
] });
C('dc73', { likes: 'k', dislikes: 'f', offer: [
  [null, h("Prove him wrong.", "I'll prove him wrong.", "Bring the hymnal."), q('The Four are dead?', "He says the Four are dead?", "He says. He's wrong. I'll prove it the long way.")],
], done: [
  [null, k("Two chairs.", "Two chairs.", "Two. Thank you.", rg(3, 4)), b("A herald.", "Only a herald.", "Only a herald.")],
] });
C('dg72', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Four.", "Four.", "Four."), q('Kings in prison?', "Kings as prisoners?", "And wardens. Terrible at both.")],
], done: [
  [null, f("Out of royalty.", "Vharos is out of royalty.", "Properly out.", rg(2, 4)), b("Misrule's gone.", "Misrule's gone.", "The last one.")],
] });
C('dg73', { likes: 'b', dislikes: 'f', offer: [
  [null, b("His keys.", "I'll bring his keys.", "Every one."), q('A key for everyone?', "A key for every prisoner?", "Every one he ever took.")],
], done: [
  [null, q('No lock?', "A key with no name and no lock?", "I don't like it.", rg(2, 4)), b("The Marshal.", "To the Marshal.", "Break the road.")],
] });
C('do1', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Fifteen.", "Fifteen.", "Then his front hall."), q('His Hand?', "Who's his Hand?", "His eyes while he's away. Ugly eyes.")],
], done: [
  [null, b("Running out.", "They're running out.", "Good.", rg(2, 4)), h("Keep going.", "Keep going.", "We will.")],
] });
C('do2', { likes: 'h', dislikes: 'k', offer: [
  [null, h("All four.", "All four.", "Then the Hand."), q('The Twins?', "What are the Twins?", "Nobody describes them twice the same way. That's all I know.")],
], done: [
  [null, b("Winning.", "Emberwatch is winning.", "Eleven years.", rg(3, 4)), h("Keep winning.", "Keep winning.", "We will.")],
] });
C('do3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Let him know.", "Let him know who.", "Good."), q('Sees through his eyes?', "The Gravelord sees through the Hand?", "Both ways. Wave, when you kill him.")],
], done: [
  [null, b("It remembers.", "It remembers.", "Whatever it is.", rg(2, 4)), h("Into the rift.", "Into the rift, then.", "Soon.")],
] });
C('wb1', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Bring him down.", "I'll bring him down.", "Good."), q('Souvenirs?', "He keeps your arrows?", "Seven. In his hide. He's proud of them."), f("Eight's lucky.", "I'll make it eight.", "Make it the last.")],
], done: [
  [null, f("Your arrows back.", "Your arrows back.", "Thank you. Bit bloody.", rg(3, 3)), b("Scattered.", "Packs scattered.", "Good.")],
] });
C('wb2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Give it rest.", "I'll give it rest.", "Thank you, child."), q('What did it lose?', "What light did it lose?", "Nobody knows. It's been looking a very long time.")],
], done: [
  [null, k("I hope so.", "I hope it found it.", "So do I.", rg(3, 3)), b("All night.", "Burned all night.", "All night.")],
] });
C('wb3', { likes: 'f', dislikes: 'k', offer: [
  [null, b("A tooth.", "I'll bring a tooth.", "Good."), q('Iron teeth?', "Somebody made him iron teeth?", "Foundry work. He's been grateful ever since. Hungry grateful."), f("Dental work.", "Good dental work.", "Too good.")],
], done: [
  [null, f("Over the gate.", "Over the gate.", "Over the gate.", rg(3, 3)), b("Big tooth.", "Big tooth.", "Very big.")],
] });
C('wb4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Gently.", "I'll tell her gently.", "Thank you."), q('On a progress?', "She thinks she's on a progress?", "Visiting her lands. Waving to empty fields.")],
], done: [
  [null, k("Sadder.", "A little sadder.", "A little.", rg(3, 3)), b("At rest.", "At rest.", "At rest.")],
] });

// ======================= the soul-weapon masters =======================
// the calling and the proving, one for every class (the master and the hero's first-of-kind change; the talk doesn't need to)
for (const cl of ['bulwark', 'wardancer', 'bladewarden', 'monk', 'cleric', 'aegis', 'lifebinder', 'druid', 'longwatch', 'knifeshade', 'blightblade', 'bard', 'elementalist', 'warlock', 'binder', 'illusionist']) {
  C('sb_' + cl + '1', { likes: 'k', dislikes: 'f', offer: [
    [null, b("Tell me about them.", "Tell me about them.", "Sit. It's a long story. I'll make it short."), q('The first of my kind?', "The first of my kind?", "Somebody had to be. Every class starts with one stubborn person."), f("Do I get a cape?", "Does it come with a cape?", "It comes with a weight. Capes are extra.")],
    ["The relic remembers the weapon. The weapon remembers its owner. You'll have to be worth remembering.", k("I'll try.", "I'll try to be worth it.", "Trying is the start.", rg(2)), h("I will be.", "I will be.", "Good. Arrogance helps, a little.", { fx: { gold: 5 } }), b("Get the relic first.", "Relic first. The rest after.", "Sensible.")],
  ], done: [
    [null, k("It's humming.", "I can feel it humming too.", "Then it knows you.", rg(3, 5)), b("What next?", "What next?", "A body for it. Then a soul.")],
  ] });
  C('sb_' + cl + '3', { likes: 'b', dislikes: 'f', offer: [
    [null, b("I'll show them.", "I'll show them I deserve it.", "Show, don't tell."), q('Will they fight me?', "Will they fight me?", "They'll test you. Same thing, from the outside."), f("Alone? Or not?", "Alone, or not?", "They won't care. I might.")],
    ["Whatever they ask you, answer honestly. The first of anything can smell a lie.", k("Honestly.", "Honestly, then.", "Good.", rg(2)), h("I'll answer with steel.", "I'll answer with steel.", "That's an answer, too.", { fx: { gold: 5 } })],
  ], done: [
    [null, k("I'll use it well.", "I'll use it well.", "It'll hold you to that.", rg(3, 6)), b("Bound.", "Bound to me.", "To you and no one else.")],
  ] });
}
C('sb_aegis2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Quickly.", "Quickly.", "Then go."), q('Ward-ash goes off?', "Ward-ash goes off?", "Everything does. Go.")],
], done: [
  [null, b("Ran well.", "I ran well?", "You ran well.", rg(2, 3)), f("Nothing went off.", "Nothing went off.", "Not this time.")],
] });

// ======================= festivals =======================
C('fest_midsummer1', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Every post.", "Every post round the square.", "Every one!"), q('Who stole them?', "Who stole the old ribbons?", "Never mind who. Goblins. Never mind."), f("Off I go.", "Off I go.", "Off you go!")],
], done: [
  [null, f("Your fair.", "It looks like your fair.", "My fair! Look at it!", rg(3, 3)), k("Enjoy it.", "Enjoy it.", "Dance with me later.")],
] });
C('fest_midsummer2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("For Pell.", "A cake for Pell.", "He never eats at the fair."), f("Mandatory cake?", "Is the cake mandatory?", "Very. Tell him so.")],
], done: [
  [null, f("Mandatory.", "It's mandatory, Pell.", "...If it's mandatory.", rg(3, 3)), k("Enjoy it.", "Enjoy it.", "Mm.")],
] });
C('fest_dead1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll light them.", "I'll light every one.", "Thank you, dear."), q('Any name?', "Any name, if I don't know one?", "They won't mind. They've been nobody for a long time.")],
], done: [
  [null, k("Somebody did.", "Somebody remembered them.", "That was you.", rg(3, 3)), b("All lit.", "All lit.", "All lit.")],
] });
C('fest_dead2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("For Pell.", "For Pell.", "Be gentle with him."), q('Why gentle?', "Why gentle?", "Ask him who used to make them. Or don't.")],
], done: [
  [null, k("She'd be glad.", "She'd be glad you kept one.", "...Thank you.", rg(3, 3)), b("Here.", "Here.", "Thank you.")],
] });
C('fest_harvest1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Glean it.", "I'll glean it.", "Every stalk."), q('Half standing?', "They left half of it?", "Every year. Reapers are lazy. Gleaners aren't.")],
], done: [
  [null, b("Good sacks.", "Good sacks.", "Ovens all night.", rg(2, 3)), f("Save me a loaf.", "Save me a loaf.", "Save you two.")],
] });
C('fest_harvest2', { likes: 'f', dislikes: 'h', offer: [
  [null, f("Pie for Pell.", "Pie for Pell.", "He says he doesn't like pie."), q("Doesn't like pie?", "Who doesn't like pie?", "Pell. For forty years. Let's fix that.")],
], done: [
  [null, f("Wrong about pies.", "Wrong about pies?", "Forty years wrong.", rg(3, 3)), b("Notes?", "You're taking notes?", "Excellent. Excellent.")],
] });
C('fest_wintereve1', { likes: 'k', dislikes: 'f', offer: [
  [null, b("High up.", "High up.", "Where little hands can't reach."), q('A third lot?', "You won't pay for a third lot?", "I paid for two. That's charity enough for goblins.")],
], done: [
  [null, k("Wintereve.", "It sounds like Wintereve.", "It does.", rg(3, 3)), f("Ring them.", "Ring one for me.", "I'll ring them all.")],
] });
C('fest_wintereve2', { likes: 'k', dislikes: 'b', offer: [
  [null, k("For Pell.", "Spiced wine for Pell.", "He works too hard."), q('Eleven years?', "How long since he took a night off?", "Eleven years. Tell him I said go home.")],
], done: [
  [null, k("Go home, Pell.", "Go home, Pell.", "...I think I will.", rg(3, 3)), f("Early!", "Going home early?", "Don't tell anyone.")],
] });

// ======================= friends' quests =======================
// Friends' stories are made for each friend, so these are kept by story kind (see convoOf in convo18.js).
// Parts 3 and 5 are the friend's own choice scenes and stay as they were. The friend answers.
const FS = (kind, step, def) => C('fs:' + kind + ':' + step, def);
const fx = (r, g) => ({ fx: { regard: r, gold: g } });
// --- a sister with the sellswords
FS('sibling', 1, { likes: 'b', dislikes: 'f', offer: [
  [null, b("Of course.", "Of course I'll help.", "Thank you."), q('What kind of trouble?', "What kind of trouble is Wenna in?", "The kind where the company owns you. She signed. They won't let her unsign."), k("It's my problem now.", "It's my problem now.", "...Thank you. I mean it.")],
  ["She was always braver than me. Stupider, but braver.", f("Runs in the family.", "Runs in the family, then.", "Which half?"), k("She'll be fine.", "We'll get her out.", "We will.", fx(2, 4))],
], done: [
  [null, b("Let's go.", "Let's go get her.", "Let's go.", fx(3, 5)), k("Anytime.", "I'll always listen.", "I know. That's why I asked.")],
] });
FS('sibling', 2, { likes: 'h', dislikes: 'k', offer: [
  [null, h("He goes down.", "Drace goes down.", "And Wenna walks."), q('Does she know?', "Does Wenna know we're coming?", "She will. When it gets loud."), b("Together.", "Together.", "Together.")],
], done: [
  [null, k("Go to her.", "Go to her.", "In a minute. Let me breathe.", fx(3, 5)), f("She'll complain.", "She'll complain we were slow.", "She will. She'll be right.")],
] });
FS('sibling', 4, { likes: 'b', dislikes: 'f', offer: [
  [null, b("We go now.", "We go now.", "Now."), q('Three lines?', "Three lines long?", "And the third one's 'please'. She never says please."), k("Not your fault.", "It's not your fault.", "Later. Come on.")],
], done: [
  [null, k("She's alive.", "She's alive.", "She's alive.", fx(4, 6)), b("You couldn't alone.", "You didn't have to do it alone.", "I know. I'm glad I didn't.")],
] });
// --- an old rival
FS('rival', 1, { likes: 'b', dislikes: 'k', offer: [
  [null, b("He's wrong.", "He's wrong.", "Is he?"), k("You got here yourself.", "You got here yourself. I just walked beside you.", "...Thank you.", fx(2, 4)), f("Is he handsome?", "Is he at least handsome?", "Very. That's the problem.")],
], done: [
  [null, b("Then show him.", "Then show him.", "I will.", fx(3, 5)), k("He's not right.", "He's not right. Not even slightly.", "Thank you for saying it.")],
] });
FS('rival', 2, { likes: 'h', dislikes: 'f', offer: [
  [null, h("If they jump, so do I.", "If they jump in, so do I.", "Good."), q('Duelling rules?', "What are the rules?", "First blood. Then whatever Osric can get away with."), b("I'm your second.", "I'm your second.", "I know. I asked.")],
], done: [
  [null, b("You won.", "You won. Not me. You.", "...I did, didn't I.", fx(3, 5)), f("He'll sulk.", "He'll sulk for a year.", "Two.")],
] });
FS('rival', 4, { likes: 'h', dislikes: 'k', offer: [
  [null, h("Your idiot.", "Your idiot. Your call.", "My call."), q('Not himself?', "Something's wearing his armour?", "It moves like him. That's the worst of it."), k("I'm sorry.", "I'm sorry. Truly.", "Don't be. Not yet.")],
], done: [
  [null, k("He'd have hated losing.", "He'd have hated losing to you.", "He'd have hated it. Good.", fx(4, 6)), b("Done.", "It's done.", "It's done.")],
] });
// --- a debt
FS('debt', 1, { likes: 'f', dislikes: 'h', offer: [
  [null, f("Knuckles?", "His name is actually Knuckles?", "On his birth certificate. His mother knew."), b("How much?", "How much do you owe?", "Don't ask. A lot. Less than last year."), k("We'll sort it.", "We'll sort it out.", "Thank you.", fx(2, 4))],
], done: [
  [null, b("Let's go.", "Let's go meet Knuckles.", "Bring your knees.", fx(3, 5)), f("Charming man.", "He sounds charming.", "He's not.")],
] });
FS('debt', 2, { likes: 'f', dislikes: 'b', offer: [
  [null, f("Keep your knees.", "Keep your knees. You use them constantly.", "I do!"), h("He doesn't get either.", "He gets neither.", "I like that plan."), q('And his friends?', "How many friends has he brought?", "Enough. He's popular, for a leg-breaker.")],
], done: [
  [null, f("Knees intact.", "Knees intact.", "Both of them!", fx(3, 5)), b("Pay her anyway.", "Pay her what's fair, though.", "...Fair. I will.")],
] });
FS('debt', 4, { likes: 'f', dislikes: 'k', offer: [
  [null, f("Flattered?", "You're flattered?", "Almost. It's in red."), h("Burn the ledger.", "We burn the ledger.", "Every page."), q('Your name in red?', "In red?", "Red means overdue. Even the dead have filing.")],
], done: [
  [null, f("Paid in full.", "Paid in full.", "Finally.", fx(4, 6)), k("You're free.", "You're free of her.", "I'm free.")],
] });
// --- letters from home
FS('home', 1, { likes: 'k', dislikes: 'h', offer: [
  [null, k("We go now.", "We go now.", "Thank you."), q('Four farmers and a dog?', "That's the whole militia?", "And the dog's the best of them."), b("Tell me on the way.", "Tell me everything on the way.", "On the way.", fx(2, 4))],
], done: [
  [null, k("You said you would.", "You said you'd go back. So we go back.", "We go back.", fx(3, 5)), b("Let's move.", "Let's move.", "Let's move.")],
] });
FS('home', 2, { likes: 'b', dislikes: 'f', offer: [
  [null, b("Before nightfall.", "Before nightfall.", "Before nightfall."), q('The dog?', "Is the dog all right?", "It was very brave. It isn't anymore. It's resting."), k("For the dog.", "For the dog.", "For the dog.")],
], done: [
  [null, k("We did it.", "We did it.", "We did.", fx(3, 5)), f("Good dog.", "Tell the dog we got it.", "I'll tell the dog first.")],
] });
FS('home', 4, { likes: 'h', dislikes: 'f', offer: [
  [null, h("The hound first.", "The hound first.", "Then they scatter."), q('A new dog?', "There's a new dog?", "The old one's pup. Same nerve."), k("We'll make it.", "We'll make it in time.", "We have to.")],
], done: [
  [null, k("Not alone.", "You didn't have to do it alone.", "I know.", fx(4, 6)), b("The bridge holds.", "The bridge holds.", "It holds.")],
] });
// --- a teacher's grave
FS('past', 1, { likes: 'k', dislikes: 'f', offer: [
  [null, k("It's not stupid.", "It's not stupid. I'll come.", "...Thank you."), q('Who was she?', "Tell me about Aedre.", "Kind. Strict. She made terrible tea and wouldn't let anyone else make it."), b("When?", "When do we go?", "Now. Before I talk myself out of it.", fx(2, 4))],
], done: [
  [null, k("She called you.", "She called. You came.", "I came.", fx(3, 5)), b("Let's go.", "Let's go.", "Let's go.")],
] });
FS('past', 2, { likes: 'k', dislikes: 'h', offer: [
  [null, k("Gently.", "Gently, if we can.", "Thank you."), q("She doesn't know you?", "She doesn't recognise you?", "She looks right through me. That's worse than anything."), h("If we can't?", "And if we can't be gentle?", "Then quickly.")],
], done: [
  [null, k("She's resting.", "She's resting now.", "She smiled. At the end. I saw it.", fx(3, 5)), b("Done.", "It's done.", "It's done.")],
] });
FS('past', 4, { likes: 'k', dislikes: 'f', offer: [
  [null, k("We'll get it back.", "We'll get it back. And light it.", "Lit. She'd want it lit."), q('The Lantern Compact?', "She was with the Lantern Compact?", "I never knew. She never said. That's her all over.")],
], done: [
  [null, k("It's lit.", "It's lit again.", "It's lit.", fx(4, 6)), b("Keep it.", "Keep it. Carry it.", "Every day.")],
] });
// --- your mother or father
FS('parent', 1, { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'm listening.", "I'm listening. Take your time.", "I've got time now. That's new."), q('Pebbles?', "What games did you play with pebbles?", "Counting games. Ten years of counting. I'm very good at counting."), b("You're out.", "You're out now. That's what matters.", "That's what matters.", fx(3, 4))],
], done: [
  [null, k("I missed you.", "I missed you. Every day.", "I know. I could tell.", fx(3, 5)), b("Rest.", "Rest now.", "In a minute.")],
] });
FS('parent', 2, { likes: 'h', dislikes: 'f', offer: [
  [null, h("Beside you.", "Beside you, this time.", "This time."), q('Vell?', "Who's Vell?", "The one who brought me north. In chains. He talked the whole way."), k("You're not alone now.", "You're not alone now.", "No. I'm not.")],
], done: [
  [null, k("It's over.", "It's over.", "It's over.", fx(4, 6)), b("He's done.", "He's done.", "He's done. Thank you.")],
] });
FS('parent', 4, { likes: 'k', dislikes: 'f', offer: [
  [null, k("Not afraid.", "You're not afraid anymore.", "No. Not of her."), q('She wanted me?', "She wanted me?", "Always. That's why I went. That's why I stayed."), h("Then her shadow ends.", "Then her shadow ends here.", "Here.")],
], done: [
  [null, k("Family.", "Family.", "Family.", fx(4, 6)), b("Home.", "Let's go home.", "Home.")],
] });
