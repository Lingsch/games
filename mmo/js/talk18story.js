// Build 18a: the story's conversations, levels 1-20. Each story quest is offered and handed in as a real back-and-forth.
// [null, ...] = the quest's own lines open that exchange. Replies: k kind, b blunt, f funny, h hard, q a question.
// Every conversation has at least one reply that changes something: a bonus, a flag a later talk remembers, a potion, a shortcut.
import { C, CONVO } from './convo18.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const HEAL = ['cleric', 'aegis', 'lifebinder', 'druid'], FIGHT = ['bulwark', 'wardancer', 'bladewarden', 'monk'], ROGUE = ['longwatch', 'knifeshade', 'blightblade', 'bard'], MAGE = ['elementalist', 'warlock', 'binder', 'illusionist'];
const DARK = ['warlock', 'blightblade', 'binder'];
const gold = n => ({ fx: { gold: n } }), pot = n => ({ fx: { now: { pot: n } } }), flag = (k2, v, more) => ({ fx: { flag: [k2, v], ...(more || {}) } });

// ======================= the Ironbark Weald (Varr start) =======================
C('rv1', { likes: 'b', dislikes: 'f', offer: [
  [null, b('Show me.', "Show me, then.", 'Good. Less talk is a good start.'), f('Is the spear optional?', "Is the spear optional, or…", "The spear is optional. Coming home isn't."), q('Who was Yrsa to you?', 'Who is Yrsa to you?', "My sister. She sends me her strays. Most of them run.")],
  ['There is an old tusker in these woods. Two hunters went after him this year. One came back.', k('What happened to the other?', 'What happened to the other one?', "We buried him under the oaks. Properly. That's what we do."), b("Then I'll be the second.", "Then I'll be the one who comes back.", "Everyone says that. Say it after."), h("Two hunters. I'm not them.", "I'm not your two hunters.", "No. You're greener.")],
  ['Rule one: you don\'t look him in the eye until you mean it. Rule two: when you mean it, you don\'t stop.', b('Understood.', 'Understood. Eyes down, then all in.', "Good. Now the ground."), f('What\'s rule three?', "And rule three?", "Rule three is don't die. It's implied.", gold(4)), k('Thank you for taking me.', "Thank you for taking me out.", "Thank me after. Walk.")],
], done: [
  [null, k('He fought well.', 'He fought well. He deserved better than me.', "He got you. That's not nothing, for a boar."), b('What now?', "What now?", "Now you're a hunter. Yrsa will want you."), h('He was slow.', "He was slow at the end.", "He was old at the end. So will you be, if you're lucky.")],
  ['Yrsa will hear about this before you reach her. News runs faster than cubs.', b("Good. Saves me telling her.", "Good. Saves me the telling.", "It won't. She'll want it from you."), f('Make me sound taller.', "Make me sound taller.", "I'll make you sound alive. That's tall enough.", flag('garrow18', 'joke'))],
] });
C('rv2', { likes: 'k', dislikes: 'h', offer: [
  [null, k('Who would dig up a war-beast?', "Who would dig up a war-beast?", "Someone who wants it for something. Nobody wants a dead beast for itself."), b('North-west. Got it.', "North-west, under the oaks. Got it.", "And look. Don't just glance."), q('What are the collars?', "The druids' collars. What were they?", "Bronze. They bound the beasts to the druids' will. We bury them with the collars so the beasts know they're free now.")],
  ['The graves are marked with stones, one for each beast. The big one in the middle was Ironhide. He carried my grandmother.', k("I'll treat it with care.", "I'll treat Ironhide's grave with care.", "I know you will. That's why I'm asking you.", flag('t18_rv2', 'care')), f('Big beast, big hole.', "Big beast, big hole. Easy to find.", "...Yes. Thank you for that.", { fx: { regard: -1 } }), b("And if they're still there?", "And if whoever did it is still there?", "Then you come back and tell me who. You don't fight Choir in the dark on your own.")],
  ['Take a torch. They dig at night.', b('Fine.', "Fine. Torch.", "And your eyes open."), k("You'll hear from me.", "You'll hear from me before dark.", "I'll be at the fire.")],
], done: [
  [null, k("I'm sorry. They took them all.", "I'm sorry. They took every bone.", "Not all of them. They left Ironhide. Too heavy, I'd guess."), b("Pale cloth. Here.", "I found pale cloth. Here.", "Singers' cloth. I've seen it in the human towns."), q('Why leave the bronze?', "Why take the bones and leave the bronze?", "Because they don't want riches. They want the dead.")],
  ['My grandmother would have torn the whole Weald up looking. I\'m slower than she was.', k("You're not alone in it.", "You're not doing this alone.", "No. I've got a cub with a torch.", gold(5)), h("Then let me be fast for you.", "Then let me be fast for you.", "Fast and careful. Both.")],
] });
C('rv3', { likes: 'b', dislikes: 'k', offer: [
  [null, b('Map. Unseen. Fine.', "Get the map, don't get seen. Fine.", "Good. You've been listening."), q('Why not fight them?', "Why not just fight them?", "Because then they know we know. A frightened enemy runs. A puzzled one stays and makes mistakes."), f('I can be very quiet.', "I can be very quiet. Mostly.", "Mostly is how cubs die.")],
  ['They sing while they dig. When the singing stops, they\'re listening. Move when they sing.', b('Move on the song.', "Move on the song, freeze on the quiet.", "Exactly that."), k('What if one of them is just a child?', "What if one of them is a child?", "Then you leave the child alone and take the map. We're not them.", flag('t18_rv3', 'mercy'))],
  ['If they see you, don\'t run home. Run sideways. They\'ll follow you to us otherwise.', h("If they see me, they won't sing again.", "If they see me, they won't sing again.", "Hm. Try not to need that."), b('Sideways. Understood.', "Sideways. Got it.", "Go, then. Bring me the map.", pot(1))],
], done: [
  [null, b("They know where everything is.", "They know where everything's buried.", "Every grave. Every name."), k("I'm sorry. That's a lot of graves.", "I'm sorry. That's a lot of graves.", "It's a lot of family.")],
  ['Did they see you?', b('No.', "No. Not a hair.", "Good. Let them wonder who took it.", gold(5)), f('One of them sang off-key.', "No. One of them sang off-key, though. Badly.", "Then they're human after all.")],
] });
C('rv4', { likes: 'b', dislikes: 'f', offer: [
  [null, q('Bone coins?', "Money made out of bone? Why?", "Because bone doesn't rust and nobody steals it. Except them."), b("Coins, questions, a name.", "Look at the coins, ask around, bring you a name.", "In that order."), h("Then I'll make someone talk.", "Then someone's going to talk.", "Someone's going to talk because you asked well. Not because you hit them.", { fx: { regard: -1 } })],
  ['Three people have been near the seekers this month: a human trader, one of the seekers himself, and Mossjaw. Mossjaw was one of ours, once.', k("Why was Mossjaw cast out?", "Why was Mossjaw cast out?", "He sold a war-beast's tusk. To a human. I'd like it not to be him, and I don't trust myself to look."), b("I'll look at all three.", "I'll look at all three the same.", "That's why I'm sending you."), q('The trader?', "And the trader?", "Tarn. Sells salt and gossip. Mostly gossip.")],
  ['Be fair, cub. A wrong name gets someone hurt.', b("I'll be sure.", "I won't name anyone till I'm sure.", "Good."), k('Even Mossjaw gets fair.', "Even Mossjaw gets a fair look.", "Especially Mossjaw.", flag('t18_rv4', 'fair'))],
], done: [
  [null, b('Selk. The seeker.', "It was Selk. The seeker.", "Not Mossjaw."), k("It wasn't Mossjaw.", "It wasn't Mossjaw. You can stop holding your breath.", "...Thank you. I wasn't holding it. I was. Thank you.", { fx: { regard: 2 } })],
  ['A name is a rope. Now we pull.', h('Pull hard.', "Pull hard.", "We'll pull hard enough."), b("Where does it go?", "Where does the rope go?", "East. Everything's going east.", gold(5))],
] });
C('rv5', { likes: 'h', dislikes: 'k', offer: [
  [null, h("I'll bring them home. The poachers stay.", "I'll bring them home. The poachers can stay where they fall.", "That's the right answer."), q('How many poachers?', "How many poachers?", "Too many for me to send my hunters without losing some. Not too many for you, I hope."), k('Are the cubs hurt?', "Are the cubs hurt?", "Not yet. Poachers keep their goods healthy.")],
  ['The young one is Brannet. My nephew. Don\'t tell him I said that, he\'ll get ideas.', f("He'll find out.", "He'll find out. They always do.", "Then he'll find out after I've had my supper."), b("Two cubs, home.", "Two cubs, home, both breathing.", "Good."), ['h', "[Varr] He's blood. That's enough.", "He's Varr blood. That's all I need to know.", "Hm. Then you know what it means. Here, take my horn. Sound it if it goes wrong.", { need: { race: 'varr' }, fx: { now: { pot: 2 } } }]],
  ['Open the cages fast. They\'ll come running when the locks go.', h("Let them come.", "Let them come.", "I like you."), b("Fast. Then home.", "Fast, then home.", "Go.")],
], done: [
  [null, k("Both safe. Brannet's brave.", "Both safe. Brannet was brave.", "Brannet was loud. Brave as well."), h("The poachers won't come back.", "The poachers won't be back.", "Some will. They always do.")],
  ['Their master won\'t like it. He likes his cages full.', b('Who\'s their master?', "Who runs them?", "Orrick. The Chain-Master. You'll meet him."), f('He can buy new cages.', "He can buy new cages. He'll need them.", "Ha. Yes.", gold(6))],
] });
C('rv6', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Then I'll make it.", "Then I'll make it. Loudly.", "Good."), q('What point?', "What point is he making?", "That the druids are gone and he's the new man with the leash."), k("Are any Varr chained there now?", "Are there any Varr chained there now?", "Two. Old ones. Too slow to run.")],
  ['Orrick fights with a chain. Long reach. He likes to wrap your legs.', b('Stay out of reach.', "Then I stay out of reach.", "Or inside it. Never at the end of it."), f("I'll wear long trousers.", "I'll wear long trousers.", "Wear thick ones."), ['b', '[Fighter] Step inside the chain.', "A chain's no good up close. I'll step inside.", "You've done this before. Take this.", { need: { cls: FIGHT }, fx: { now: { pot: 1 }, gold: 4 } }]],
  ['Bring the old ones home after.', k("I'll carry them if I have to.", "I'll carry them if I have to.", "You might.", flag('t18_rv6', 'carry')), b("They'll come home.", "They'll come home.", "Go.")],
], done: [
  [null, h("He won't chain anyone again.", "He won't chain anyone again.", "No."), b("The Elder needs me?", "The Elder needs me?", "She does. Something's wrong at the Heartwood.")],
  ['You\'ve done more for this Weald in a week than my warband in a year. Don\'t let it go to your head.', f("Too late.", "Too late. It's gone straight there.", "Then let it come back down before you see the Elder."), k("It was for them.", "It was for them, not for me.", "I know. That's why I'm saying it.", gold(6))],
] });
C('rv7', { likes: 'k', dislikes: 'h', offer: [
  [null, q('Who was Ysk?', "Who was Ysk?", "A druid. The kindest of them. His beasts loved him. That's rarer than you'd think."), b("I'll go now.", "I'll go now.", "Go carefully. A singing grove sings to you as well."), k("You sound frightened.", "You sound frightened.", "I am. The Heartwood was the one place the war didn't reach.")],
  ['If you hear singing in your own head, stop and come back. Don\'t follow it.', b("I won't follow it.", "I won't follow it.", "Good."), f("I've got a terrible singing voice. I'm safe.", "I can't sing. I'm probably safe.", "It doesn't need you to sing. It needs you to listen."), k('[Healer] I can ward myself.', "I can keep a ward on myself while I'm in there.", "Then ward yourself well, and come back.", { need: { cls: HEAL }, fx: { now: { pot: 1 }, flag: ['t18_rv7', 'ward'] } })],
], done: [
  [null, k("The stag's suffering.", "The stag's suffering in there. I could feel it.", "Then we end it. Gently, if we can."), b("They've woken it.", "They've woken Ysk's stag.", "I know. I felt the Weald flinch.")],
  ['I need you to do something terrible. I need you to put it back to sleep.', k("I'll be gentle.", "I'll be as gentle as it lets me.", "It won't let you. Be quick, then."), h("Terrible's fine.", "Terrible's fine. Tell me where.", "The Heartwood. You know where.", gold(6))],
] });
C('rv8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("It'll rest. I promise.", "It'll rest. I promise.", "Don't promise. Do."), b('Friends, and the sigil.', "Bring friends, break whatever's waking the dead.", "Yes."), q('What is the Choir using?', "What are they using to wake it?", "A bone-singer. One of their priests. He'll be near it, singing.")],
  ['When it falls, put your hand on its neck. Ysk always did. It\'ll know.', k("I'll do that.", "I'll do that.", "Thank you.", flag('t18_rv8', 'hand')), f("Will it bite?", "Will it bite?", "It's been dead for a hundred years. Probably not. Probably."), b("And the singer?", "And the bone-singer?", "The singer doesn't get a hand on the neck.")],
], done: [
  [null, k("I put my hand on its neck.", "I put my hand on its neck, like you said.", "Then it knew. Thank you.", { need: { flag: ['t18_rv8', 'hand'] }, fx: { regard: 2, gold: 6 } }), b("It's resting.", "It's resting. The singer isn't.", "Good."), q('The letter?', "What does the letter say?", "It's addressed to 'the Choir-Mother in the Vale'. East.")],
  ['Everything leads east, to the human lands. I don\'t like sending you there.', b("I'll go.", "I'll go anyway.", "I know you will."), f("They'll love me.", "Humans love Varr. Everyone says so.", "Nobody says so.")],
] });
C('rv9', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Walk tall. Find it.", "Walk tall, find whatever's buying our dead.", "That's all of it."), k("Will you be all right here?", "Will the Weald be all right without me?", "The Weald was fine for a thousand years before you. Mostly."), q('Who is Sister Maren?', "Who is Sister Maren?", "A human priest who answers letters from Varr. That alone makes her strange.")],
  ['Take this. It\'s a Varr token. Humans who know anything will know what it means: that you\'re under the Elder\'s word.', k("I'll wear it.", "I'll wear it.", "Wear it where they can see it.", gold(8)), h("I don't need a token.", "I don't need their permission.", "No. But it saves you a fight. Take it.")],
], done: [
  [null, b("The Weald's dead are being sold.", "Someone's buying our dead. The letter says the Vale.", "Then someone's buying ours, too."), k("Thank you for sitting me down.", "Thank you. Most people reached for something.", "Most people are frightened. I'm too old for it."), f("I'm smaller than I look.", "Don't worry. I'm smaller than I look.", "You're exactly as big as you look. Sit.")],
] });

// ======================= the Kilnlands (Grael start) =======================
C('kg1', { likes: 'b', dislikes: 'k', offer: [
  [null, q("Newly cracked?", "What do you mean, newly cracked?", "Out of the field. Woken. You were a golem a week ago. Now you're you."), b("Vent. Clear it.", "Clear the vent. Prop it open.", "You'll do."), f("Is the noise always this loud?", "Is it always this loud?", "Louder. You'll stop hearing it in a month.")],
  ['Cinderlings eat heat. They\'ll go for you because you\'re warm. That\'s a compliment, by the way.', f("I'll take it.", "I'll take it. Nobody's complimented me before.", "You were a rock until Tuesday."), b("How many?", "How many cinderlings?", "Enough. Keep swinging till the vent's clear."), k("Do they mean harm?", "Do they mean any harm?", "They're hungry. Hungry isn't evil. Still in the way.", flag('t18_kg1', 'kind'))],
], done: [
  [null, b("Feels good.", "Feels good. Cool.", "That's the first thing you'll ever feel that's yours."), k("Thank you for waiting for me.", "Thank you for waiting while I woke.", "Somebody waited for me. That's how it goes.", gold(4))],
  ['Go see the Forge-Mother. She\'ll want to look at you.', b("Look at me how?", "Look at me how?", "Like a mother. Don't panic."), f("Do I need to polish anything?", "Should I polish something first?", "Your manners.")],
] });
C('kg2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Then I'll find them.", "If any are waking, I'll find them.", "Bring them home if they're ours."), q('How do you know they\'re not ours?', "How will I know if they're ours?", "Our eyes have light in them. Theirs won't, if they're not."), h("And if they're not?", "And if they're not ours?", "Then they're nobody's. Break them.")],
  ['Speak to them first, little stone. Every one of us was standing in that field, once, not knowing who we were.', k("I'll speak first.", "I'll speak to them first.", "Good. That's all I ask.", flag('t18_kg2', 'speak')), b("And swing second.", "And swing second, if I have to.", "Yes."), ['k', '[Grael] I remember the field.', "I remember the field. The quiet.", "So do I. Go gently.", { need: { race: 'grael' }, fx: { regard: 2, gold: 4 } }]],
], done: [
  [null, b("Bone sigils. Dead eyes.", "Bone sigils on their chests. Nothing in their eyes.", "Then they're not waking."), k("I spoke to them first.", "I spoke to them first. Nothing answered.", "You did right.", { need: { flag: ['t18_kg2', 'speak'] }, fx: { regard: 1, gold: 4 } })],
  ['Somebody is wearing our bodies. I want to know who.', h("So do I.", "So do I.", "Then we want the same thing."), b("Where do I start?", "Where do I start?", "Here. They're coming here.")],
] });
C('kg3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll be at the gate.", "I'll be at the gate.", "Behind me. Not in front."), f("Iron beats rust. Usually.", "Iron beats rust. Usually.", "Usually. Today, definitely."), q('How many?', "How many are coming?", "Enough to need both of us.")],
  ['If I go down, don\'t stop to pick me up. Keep the gate.', k("I'll pick you up anyway.", "I'll pick you up anyway.", "You'll do what I say. ...Thank you.", flag('t18_kg3', 'loyal')), b("Gate first.", "Gate first. Understood.", "Good.")],
], done: [
  [null, b("Every one of them had a sigil.", "Every one had a bone sigil.", "Every one."), k("Are you hurt?", "Are you hurt?", "Dented. It'll beat out.", { fx: { regard: 2 } })],
  ['Somebody made those sigils. Somebody with a forge.', h("Then we find the forge.", "Then we find the forge.", "We do.", gold(6)), q('Kesh can read them?', "Can Kesh read the sigils?", "Kesh can read anything.")],
] });
C('kg4', { likes: 'f', dislikes: 'h', offer: [
  [null, f("I've always wanted an apron.", "I've always wanted an apron.", "It suits you. Don't get attached."), b("Apron, mould, out.", "Apron on, mould out, me out.", "That's the plan."), q('Who works there?', "Who works in the smithy?", "Scavengers mostly. A few human smiths. They don't look up from the anvil.")],
  ['Walk slow. Carry something heavy. Nobody stops a man carrying something heavy.', f("I am something heavy.", "I am something heavy.", "Then you're halfway there."), b("Walk slow. Carry.", "Walk slow, carry something.", "And don't hit anyone."), ['b', '[Rogue] I know how to walk into places.', "I know how to walk into places I shouldn't be.", "So I hear. Take some coin. Bribes are faster than walking.", { need: { cls: ROGUE }, fx: { now: { gold: 10 } } }]],
], done: [
  [null, b("Mould.", "The mould.", "Good."), f("They offered me a job.", "They offered me a job. Good wages.", "Take it. We'll have a spy.", flag('t18_kg4', 'job'))],
  ['Somebody very old taught them this. Somebody who was there when the Grael were made.', k("That's frightening.", "That's frightening.", "It is."), b("Then they'll know how to unmake us.", "Then they'll know how to unmake us.", "Yes. That's the frightening part.", gold(6))],
] });
C('kg5', { likes: 'h', dislikes: 'k', offer: [
  [null, h("All of it.", "All of it. Nothing left.", "You understand."), q('Who\'s buying?', "Who's buying the cores?", "Someone who pays in bone. That's who's buying."), k("The scavengers have families.", "The scavengers have families.", "So did the golems they cracked open.")],
  ['The cores are our unborn, little stone. Every core in those crates could have woken up one day.', k("Then we'll take some home.", "Can I bring some home instead?", "...If you can carry them. Yes.", flag('t18_kg5', 'saved', { gold: 6 })), h("Then they'll burn clean.", "Then they'll burn clean, not sold.", "Yes. Better that.")],
], done: [
  [null, h("Done.", "Done. Nothing to sell.", "Good."), k("I brought some cores home.", "I brought some of the cores home.", "...Thank you. We'll keep them warm.", { need: { flag: ['t18_kg5', 'saved'] }, fx: { regard: 3 } })],
] });
C('kg6', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Knocked down.", "He'll be knocked down.", "Good."), q('How many has he cracked?', "How many has he cracked open?", "Forty. That we know of."), f("You were built for walls. I was built for…?", "You were built for walls. What was I built for?", "Doors, probably. Smaller.")],
  ['Dask wears a core on a chain round his neck. Bring it back.', h("And his neck?", "And his neck?", "Leave his neck."), k("I'll bring it home.", "I'll bring it home.", "Thank you.", flag('t18_kg6', 'core', { gold: 6 }))],
], done: [
  [null, b("The letter.", "There's a letter. 'The Heart.'", "The Forge-Heart."), k("The core from his neck.", "Here's the core from his neck.", "...Thank you. We'll bury it with the others.", { need: { flag: ['t18_kg6', 'core'] }, fx: { regard: 2 } })],
  ['The Forge-Heart. If they wake it with a sigil, I don\'t know what happens to us.', h("Then they don't wake it.", "Then they don't wake it.", "No."), b("Tell the Forge-Mother.", "The Forge-Mother needs to know.", "Go.")],
] });
C('kg7', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Then it's family.", "Then it's family.", "Yes. All of us."), q('Will it remember us?', "Will it remember us?", "I don't know. I hope not. I hope it's asleep and dreaming of nothing."), b("I'll see what they're doing.", "I'll go and look.", "Look. Don't touch.")],
  ['If you feel a pull, like a hand on your chest, come back.', ['k', "[Grael] I'll feel it too.", "I'll feel it too, won't I.", "Every one of us will. Be brave anyway.", { need: { race: 'grael' }, fx: { regard: 2, gold: 4 } }], b("I'll come back.", "I'll come back.", "Thank you."), f("I'll tie a rope to my belt.", "I'll tie a rope to my belt.", "Tie a strong one.")],
], done: [
  [null, b("They've started.", "They've started. I saw the sigil.", "I felt it."), k("Are you all right?", "Are you all right?", "No. Ask me after.", { fx: { regard: 2 } })],
] });
C('kg8', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll be gentle if it lets me.", "I'll be gentle if it lets me.", "It won't. Be gentle anyway, in your head."), b("Friends. The sigil.", "Every friend. Break the sigil.", "Yes."), q('What happens to us if it wakes?', "What happens to us if it wakes properly?", "Nobody knows. Nobody's asked it.")],
  ['Talk to it when it falls. Say it\'s all right. I don\'t know if it can hear. Say it anyway.', k("I'll say it.", "I'll tell it it's all right.", "Thank you.", flag('t18_kg8', 'told')), h("It can hear the hammer.", "It'll hear the hammer.", "...It will.")],
], done: [
  [null, k("I told it it was all right.", "I told it it was all right.", "Then it heard you.", { need: { flag: ['t18_kg8', 'told'] }, fx: { regard: 2, gold: 8 } }), b("Sleeping. Sigil's broken.", "It's sleeping. The sigil's broken.", "I can breathe again."), q('The map?', "What's on the map?", "The Vale. A town. A name: Sister Maren.")],
] });
C('kg9', { likes: 'b', dislikes: 'f', offer: [
  [null, b("East, then.", "East, then.", "East."), q('A target or a warning?', "Is she a target or a warning?", "Find out before they do."), f("I'll practise standing still.", "I'll practise standing still.", "You've had a century.")],
  ['Take this coal. Grael carry a coal from home. It\'s the only warm thing in a cold place.', k("I'll keep it lit.", "I'll keep it lit.", "Good.", gold(8)), b("Thank you.", "Thank you.", "Go on.")],
], done: [
  [null, f("The books undersell us.", "The books undersold me, then.", "They always do."), b("Your name's on their map.", "Your name was on their map.", "So I gather. Sit down.")],
] });

// ======================= the Hushmoor (Sallow start) =======================
C('hs1', { likes: 'k', dislikes: 'h', offer: [
  [null, q('Awake?', "What do you mean, awake?", "You were lost. Now you're not. Mostly."), k("I'll light them.", "I'll light them.", "Good. Stay in the light while you do."), f("Are bogwights friendly?", "Are bogwights friendly?", "To each other.")],
  ['The lamps are why we\'re still us. In the dark, the song gets louder.', k("Then I'll keep them lit.", "Then I'll keep them lit.", "Thank you.", flag('t18_hs1', 'kind')), b("What song?", "What song?", "You'll hear it. Don't follow it.")],
], done: [
  [null, b("Four.", "Four lamps.", "Four lamps."), k("I'm less frightened now.", "I'm less frightened now.", "That's the lamps. And you.", gold(4))],
] });
C('hs2', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll find them.", "I'll find where they went.", "Thank you."), q('Eyes shut?', "Eyes shut? Asleep?", "Not asleep. Listening."), b("West, by the causeway.", "West, along the causeway.", "Stay within the lamps.")],
  ['One of them was my nephew Brin. He has a red scarf.', k("I'll look for the scarf.", "I'll look for the red scarf.", "Thank you, love.", flag('t18_hs2', 'scarf')), b("Understood.", "Understood.", "Go on, then.")],
], done: [
  [null, b("Toward the old camp.", "Toward the old camp.", "The Thrall-Pits."), k("I saw a red scarf.", "I saw a red scarf on the path.", "He's alive, then. Walking.", { need: { flag: ['t18_hs2', 'scarf'] }, fx: { regard: 2, gold: 4 } })],
  ['Why would anyone go back there?', ['k', '[Sallow] Because something calls.', "Because something's calling. I can hear it too.", "...So can I, love. So can I.", { need: { race: 'sallow' }, fx: { regard: 2 } }], b("Someone's calling them.", "Someone's calling them back.", "Then someone's going to stop calling.")],
] });
C('hs3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll keep you safe.", "I'll keep you safe.", "And them."), h("If they attack you, they go down.", "If they attack you, they go down.", "Down, not dead. Please."), q('Will they know you?', "Will they know you?", "Some. The ones who still have a bit left.")],
  ['Walk behind me. They hate sudden things.', b("Behind you.", "Behind you.", "And quiet."), f("I'm very un-sudden.", "I'm very un-sudden.", "We'll see.")],
], done: [
  [null, k("Some of them looked up.", "Some of them looked up.", "That's more than last week."), b("It's slow.", "It's slow.", "It is.", gold(4))],
] });
C('hs4', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Show me.", "Show me.", "Quietly."), q('Humans?', "Humans, in the bog?", "In pale robes."), k("You haven't slept, have you?", "You haven't slept.", "Not in weeks.")],
  ['If the song gets into your head, think of a lamp. One lamp. Hold it.', k("One lamp.", "One lamp. Got it.", "Good.", pot(1)), f("Can I think of soup?", "Can I think of soup instead?", "...If soup keeps you here, think of soup.")],
], done: [
  [null, b("No more song.", "No more song.", "No more song."), k("Sleep. I'll watch.", "Get some sleep. I'll watch the lamps.", "...Thank you.", { fx: { regard: 3, gold: 4 } })],
] });
C('hs5', { likes: 'b', dislikes: 'h', offer: [
  [null, b("Talk first.", "I'll talk to them first.", "Talk first, and last, if you can."), q('Witchfinders?', "What are witchfinders?", "Men who burn things they don't like the look of. We don't look nice."), h("And if talking fails?", "And if talking fails?", "Then don't let it fail.")],
  ['Their sergeant is Pryce. He\'s not the worst of them. He\'s just obeying the worst of them.', k("Then he can be reached.", "Then he can be reached.", "Maybe."), b("Who's the worst?", "Who's the worst of them?", "Their captain. Vane.")],
], done: [
  [null, b("They've gone.", "They've gone.", "They have."), k("Nobody burned.", "Nobody burned.", "Nobody burned. Thank you.", gold(5))],
] });
C('hs6', { likes: 'h', dislikes: 'k', offer: [
  [null, h("I'll teach her.", "I'll teach her.", "Good."), q('Four?', "Four of you? Burned?", "On the causeway. In front of everyone."), k("Is there any way to reason with her?", "Can she be reasoned with?", "Pryce could. Vane can't.")],
  ['She wears a ring of keys. One of them opens the cages she keeps us in. Bring it back.', h("I'll bring the key.", "I'll bring the key.", "Good.", flag('t18_hs6', 'key', { gold: 6 })), b("Cages?", "Cages?", "She takes us alive, sometimes. For the trial.")],
], done: [
  [null, b("Orders.", "Her orders were on her.", "I read them."), k("I brought the key.", "I brought the key to her cages.", "We'll open them tonight.", { need: { flag: ['t18_hs6', 'key'] }, fx: { regard: 2 } })],
  ['She wasn\'t entirely wrong. That\'s the worst part.', k("You're not what she thinks.", "You're not what she thinks.", "I hope not."), h("Wrong enough.", "She was wrong enough.", "Yes.")],
] });
C('hs7', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll write it down.", "I'll write it all down for you.", "Thank you."), q('The Book?', "What's the Book?", "Where I write down everything I remember. It's thin."), b("What's waiting?", "What's waiting there?", "I don't know. That's why I'm asking.")],
  ['I don\'t remember my name. I\'d like to. If you find a name on a wall there, any name, write it down.', k("I'll look for names.", "I'll look for names.", "Thank you, friend.", flag('t18_hs7', 'names')), b("I'll look.", "I'll look.", "Go.")],
], done: [
  [null, b("The overseer.", "I saw the overseer.", "Grisk."), k("I wrote down every name.", "I wrote down every name on the walls.", "...Let me see. Let me see.", { need: { flag: ['t18_hs7', 'names'] }, fx: { regard: 3, gold: 6 } })],
] });
C('hs8', { likes: 'h', dislikes: 'k', offer: [
  [null, h("He's fired.", "He's done. Fired.", "Ha. Yes. Fired."), q('He knew you?', "He knew you?", "He knew all of us. By number."), b("Friends. Everyone.", "I'll bring everyone.", "Good.")],
  ['When he falls, the Lost might stop. Or they might not. I need to know which.', b("I'll tell you.", "I'll tell you either way.", "Thank you."), k("They will.", "They'll stop.", "I hope so.")],
], done: [
  [null, b("A letter.", "There's a letter.", "In a woman's hand."), k("The singing stopped.", "The singing's stopped.", "For us. For now.", gold(8))],
] });
C('hs9', { likes: 'k', dislikes: 'h', offer: [
  [null, b("North.", "North, then.", "North."), q('She doesn\'t spit?', "She doesn't spit at Sallow?", "So they say. She buried one, once. Properly."), h("Let them reach for torches.", "Let them reach for torches.", "Don't. Walk past them.")],
  ['Take this lamp. Keep it lit. People are kinder to someone carrying a light.', k("I'll keep it lit.", "I'll keep it lit.", "Thank you, friend.", gold(8)), f("And if they're not?", "And if they're not kinder?", "Then hit them with the lamp.")],
], done: [
  [null, k("Thank you for the chair.", "Thank you. Nobody's offered me a chair before.", "Then it's overdue."), b("Same hand on both.", "It's the same hand on both.", "Then let's find out whose.")],
] });

// ======================= the Vale (levels 1-10) =======================
C('m1', { likes: 'b', dislikes: 'h', offer: [
  [null, b("Show me the grave.", "Show me the grave.", "Over here. Mind the hole. Obviously."), f("Did they at least fill it in?", "Did they at least fill it back in?", "No! That's the rudest part."), q('Whose grave?', "Whose grave was it?", "Old Haskett. Farmer. Died in spring. Nobody hated him. Nobody loved him much either.")],
  ['Everyone says it was the dead climbing out. I dig graves. I know how a grave looks from the inside. That isn\'t it.', b("Then someone dug down.", "Then someone dug down to him.", "That's what I think. Nobody listens to me."), k("I'm listening.", "I'm listening.", "...Oh. Good. Right. Thank you.", { fx: { regard: 2 } }), h("Or you missed something.", "Or you missed something.", "I didn't. I don't. Look for yourself.")],
  ['If it was a person, I\'d like to know which. I\'ve got shovels to protect.', b("I'll find who.", "I'll find out who.", "Look properly. Not just at the hole."), ['b', '[Rogue] I know a robber\'s dig.', "I know what a robber's dig looks like.", "Do you now. Then you'll see it faster than me.", { need: { cls: ROGUE }, fx: { gold: 4 } }], f("Protect them from what?", "Protect your shovels from what, exactly?", "From being used for this.")],
], done: [
  [null, b("Dace Morrow.", "It was Dace Morrow, from Little Hollin.", "A gravedigger. Of course it was. We're all a bit strange."), k("You were right.", "You were right. It wasn't the dead.", "I was right. Nobody tells me that.", { fx: { regard: 2, gold: 3 } })],
  ['A cart and a shovel. Where do you take a body in a cart?', b("Let's find out.", "Let's find out.", "There are tracks. North. I'll show you."), f("Somewhere with a lot of room.", "Somewhere with a lot of room.", "Don't say that. I'll think about it all night.")],
] });
C('m2', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll follow them.", "I'll follow them.", "Thank you. I'll stand here. Bravely."), q('Heavy how?', "How heavy?", "Body heavy. You know. A body."), f("Could be a very big turnip.", "Could be a very big turnip.", "It's not a turnip.")],
  ['If it goes somewhere bad, don\'t go in. Come back and tell someone who isn\'t me.', b("I'll come back.", "I'll come back first.", "Good."), k("You'll be fine here.", "You'll be fine here.", "I'll be fine. I have a shovel.", pot(1))],
], done: [
  [null, b("The Ossuary.", "The tracks go to the Ossuary.", "Of course they do."), k("Don't go near it.", "Don't go near the Ossuary.", "I wasn't going to. I'm not now. Definitely.")],
  ['Somebody should tell somebody.', b("I'll tell the Watch.", "I'll tell the Watch.", "Would you? They like you better."), f("You're somebody.", "You're somebody.", "I'm Wick. I'm not somebody to the Watch.")],
] });
C('m3', { likes: 'k', dislikes: 'h', offer: [
  [null, f("The cat came back?", "The cat came back the next morning?", "Very much alive. Very cross with me."), k("I'll tell her.", "I'll tell her. And put in a word.", "Would you? A good one?", flag('t18_m3', 'word')), b("Warden Ilse. Got it.", "Warden Ilse. Got it.", "She's at the Watch house. You can't miss the frown.")],
], done: [
  [null, b("I saw it myself.", "I saw it myself. All of it.", "Good."), ['k', 'Wick did good work.', "Wick did good work. He saw it first.", "Hm. Noted.", { need: { flag: ['t18_m3', 'word'] }, fx: { regard: 1 } }], h("Your Watch missed it.", "Your Watch missed it.", "My Watch missed it. I know. I'll deal with my Watch.")],
] });
C('m4', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Coat on. Shovel out.", "Coat on, find the shovel, out.", "That's all of it."), q('Odd jobs?', "What sort of odd jobs?", "Digging. Carrying. The kind nobody asks about."), f("Do I get to keep the coat?", "Do I get to keep the coat?", "It smells of road. You'll want to burn it.")],
  ['If they rumble you, don\'t wait for them to get organised. They\'re brigands. They never get organised.', h("Then I'll make it quick.", "Then I'll make it quick.", "Make it quick and bring back the shovel."), b("Understood.", "Understood.", "Good."), ['b', '[Lv +5] They won\'t try me.', "They won't try anything with me. Look at me.", "...No, they won't. Fine. Walk straight in.", { need: { over: 5 }, fx: { gold: 5 } }]],
], done: [
  [null, b("The shovel.", "The shovel. Grave mud on the blade.", "Good. Evidence."), h("They know nothing now.", "They won't say they don't know anything now.", "They'll say it. They'll just be lying.")],
  ['Someone paid them. Brigands don\'t dig for free.', b("Then I find the money.", "Then I follow the money.", "Yes.", gold(4)), q('Paid how?', "Paid in what?", "Find out.")],
] });
C('m5', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Find his path.", "Find his path, find him.", "Good."), q('A bagman?', "A bagman?", "The one who carries the money. Never the one who earns it."), h("And then he talks.", "And then he talks.", "He talks. He doesn't have to walk after.", { fx: { regard: -1 } })],
  ['Bagmen are careful. He\'ll walk the same path, because the path is safe. Find where it isn\'t.', b("Understood.", "Understood.", "Go."), k("He's probably just poor.", "He's probably just someone poor.", "Probably. Poor men still carry other men's money.")],
], done: [
  [null, b("Bone coins.", "Bone coins. Stamped with a skull.", "Bone coins."), q('Who mints bone?', "Who mints coins out of bone?", "Someone with a lot of bone. Ask Maren. She'll know what the skull means.")],
] });
C('m6', { likes: 'k', dislikes: 'h', offer: [
  [null, b("I'm coming.", "I'm coming with you.", "Good."), k("You shouldn't go alone.", "You shouldn't go alone.", "No. That's why I asked."), f("Singing? I'll bring earplugs.", "Singing? I'll bring earplugs.", "Bring a sword.")],
  ['If they\'re what I think, they\'re not singing for fun. Be ready for anything.', b("Ready.", "Ready.", "Then come."), q('What do you think they are?', "What do you think they are?", "Something the Fourfold Law was written to stop.")],
], done: [
  [null, b("The Pale Choir.", "The Pale Choir.", "A name."), ['k', 'We let them go.', "We let the initiates go. I hope that was right.", "So do I. Brave, possibly stupid. We'll see.", { need: { flag: ['m6_pick', 'free'] }, fx: { regard: 2 } }], ['b', 'The Watch has them.', "The Watch has the initiates.", "And they'll talk. Eventually.", { need: { flag: ['m6_pick', 'watch'] }, fx: { gold: 4 } }]],
] });
C('m7', { likes: 'k', dislikes: 'f', offer: [
  [null, b("West. Mayor Pell.", "West to Little Hollin. Mayor Pell.", "Yes."), q('His letters?', "His letters?", "Twelve. All begging. I should have answered sooner."), f("Turnips. Can't miss them.", "Turnips. Can't miss them.", "You genuinely can't.")],
  ['Tell him I\'m sorry. I mean it. I was busy being frightened of the wrong things.', k("I'll tell him.", "I'll tell him you meant it.", "Thank you.", flag('t18_m7', 'sorry')), b("Busy with what?", "Busy with what?", "Graves. Mine. Not his.")],
], done: [
  [null, k("Maren says she's sorry.", "Maren says she's sorry it took this long.", "...Does she. Well. Well, that's something.", { need: { flag: ['t18_m7', 'sorry'] }, fx: { regard: 2, gold: 3 } }), f("Yes, that's a ghost.", "Yes. I noticed the ghost.", "Everyone does. We've given up pretending."), b("What's happening here?", "What's happening here?", "Everything. Sit down.")],
] });
C('m8', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll persuade him.", "I'll persuade him.", "Thank you!"), q('Voices in the graves?', "What do the voices say?", "Names. Old names. My grandmother's, once."), f("Hissed? Like a cat?", "Hissed at you? Like a cat?", "Like a very angry cat. In a cassock.")],
  ['He\'s not a fighter. I don\'t think. He might yield if you scare him enough.', k("I'll give him the chance.", "I'll give him the chance to yield.", "Good. I'd rather not have to bury anyone else.", flag('t18_m8', 'chance')), h("I'll scare him enough.", "I'll scare him enough.", "Not too much. He's got a mother.")],
], done: [
  [null, b("Mortlake. The Waste.", "His name's Mortlake, in the Grey Waste.", "And Ansel?")],
] });
C('m9', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll tell Maren.", "I'll go straight to Maren.", "Thank you."), k("Bolting doors is something.", "Bolting doors is something. It helps.", "...It helps me. Thank you."), q('What did the songs say?', "What did your mother's songs say?", "That he'd come back for the children who stayed up late. So go to bed.")],
], done: [
  [null, b("Who found the body?", "Who found his body?", "Nobody says. That's the problem."), k("Are you all right?", "Are you all right?", "No. Ask me later. Corwin first."), q('Corwin?', "Who's Corwin?", "Corwin Ashlar. He fought the Gravelord. He's still alive. Barely, he'd say.")],
] });
C('m10', { likes: 'b', dislikes: 'k', offer: [
  [null, q('Jam?', "Jam?", "Strawberry. It's the only thing he's ever thanked me for."), b("Past the crag.", "Past the harpy crag. Got it.", "Good."), f("What's he usually holding?", "What's he usually holding when people knock?", "Last time, a poker. The time before, a crossbow.")],
  ['Take him this. It\'s jam. Don\'t eat it.', f("No promises.", "No promises.", "{hero}.", flag('t18_m10', 'jam')), k("I'll give it to him.", "I'll give it to him.", "Good.", flag('t18_m10', 'jam'))],
], done: [
  [null, ['f', 'She sent jam.', "She did send jam. Strawberry.", "...Hmph. Come in, then. Quickly.", { need: { flag: ['t18_m10', 'jam'] }, fx: { regard: 3, gold: 3 } }], b("I won't waste it.", "I won't waste your afternoon.", "Good. Boots."), h("Then don't waste mine.", "Then don't waste mine either.", "Ha. Fine. Boots on the mat.")],
] });
C('m11', { likes: 'h', dislikes: 'k', offer: [
  [null, h("They won't get in.", "They won't get in.", "That's the idea."), q('Why you?', "Why come for you?", "Because I know things they'd rather nobody knew."), f("Old and not deaf. And armed?", "Old, not deaf, and armed?", "Very.")],
  ['Stand by the door. When the leader comes, he\'s mine first. Then yours.', b("Yours first.", "Yours first. Then mine.", "Good."), k("Let me take him.", "Let me take him. You've done enough.", "I've done a hundred years of nothing. Let me do this.", { fx: { regard: 1 } })],
], done: [
  [null, b("Not tonight.", "Not tonight.", "Not tonight."), k("You fought well.", "You fought well.", "I fought old. It's different.", { fx: { regard: 2, gold: 4 } })],
] });
C('m12', { likes: 'b', dislikes: 'f', offer: [
  [null, f("Postscripts on postscripts?", "Postscripts on postscripts?", "Seven, once. I counted."), b("Bring the letter.", "Bring you whatever Mortlake's carrying.", "Yes."), q('You knew him?', "You knew the Gravelord? Personally?", "...Get the letter. Then ask me.")],
  ['Mortlake\'s a priest who found out he liked power. He\'ll have guards. He\'ll hide behind them.', h("Then I'll go through them.", "Then I'll go through them.", "Yes."), b("I'll bring friends.", "I'll bring friends.", "Bring a healer. Mortlake curses.", pot(2))],
], done: [
  [null, b("Here.", "Here's the letter.", "Hold the lamp closer."), q('You know the handwriting?', "You know the handwriting?", "I know it very well.")],
  ['He\'s alive. And I\'ve been sitting here.', k("You couldn't have known.", "You couldn't have known.", "I could have looked.", { fx: { regard: 2 } }), h("Then stop sitting.", "Then stop sitting.", "...Yes. Yes, all right.", gold(4))],
] });
C('m13', { likes: 'b', dislikes: 'k', offer: [
  [null, b("I'm listening.", "I'm sitting. I'm listening.", "Good."), q('His rituals?', "How do you know his rituals?", "That's what I'm about to tell you.")],
] , done: [
  [null, b("I need to think.", "I need to think about it.", "Think, then.")],
] });
C('m16', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll take Wick.", "I'll take Wick. Gladly.", "He'll be thrilled. He's been packed since Tuesday.", flag('t18_m16', 'wick')), b("Saltmarrow. Quell.", "Saltmarrow. Harbormaster Quell.", "Yes."), f("Three shovels is fine.", "Three shovels is fine, Wick.", [['wick', "Is it? Oh, good. I'll bring four."]])],
  ['Be careful on the coast. The sea\'s dead are worse than ours. Ours stay where they\'re put, mostly.', b("Mostly.", "Mostly.", "Go on."), k("Take care of the Vale.", "Take care of the Vale.", "I will. Take care of yourself.", pot(1))],
], done: [
  [null, b("The Ossuary.", "Start with the Ossuary.", "Start there."), ['k', "Wick's with me.", "Wick came too. He's brought shovels.", "...Of course he has. Good. We'll need them.", { need: { flag: ['t18_m16', 'wick'] }, fx: { regard: 2, gold: 4 } }]],
] });
C('q8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("You won't go alone.", "You won't go alone.", "Thank you."), b("When?", "When do we go?", "Now. Before I talk myself out of it."), f("If you start singing, I'll hit you.", "If you start singing, I'll hit you.", "...Please do.")],
], done: [
  [null, b("You should sleep too.", "You should sleep too.", "I'll pray. Then sleep."), ['b', 'I took the ledger.', "I took the Warden's ledger.", "Names and numbers. We'll read it together.", { need: { flag: ['q8_pick', 'ledger'] }, fx: { gold: 4 } }], ['k', 'We let them rest.', "We let them rest.", "Good. The Law would say the same.", { need: { flag: ['q8_pick', 'rest'] }, fx: { regard: 2 } }]],
] });
C('q9', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Grathul. Down.", "Grathul goes down.", "Take a healer you trust."), q('Stitched from soldiers?', "Stitched from soldiers?", "Dozens. Some of them had families in the Vale."), h("It won't stand up again.", "It won't stand up again.", "Make sure of it.")],
  ['Corwin fought things like it, once. He says it\'s slow, and it hits like a cart.', b("Don't get hit.", "Then don't get hit.", "That's his advice too."), ['k', '[Healer] I\'ll keep them standing.', "I'll keep everyone standing.", "Then you're the healer I trust.", { need: { cls: HEAL }, fx: { now: { pot: 2 } } }]],
], done: [
  [null, b("I saw him.", "I saw the Gravelord. After Grathul fell.", "Tell me. Exactly."), k("Take your moment.", "Take your moment.", "...Thank you.", { fx: { regard: 3 } })],
] });
C('k1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Greywatch Light.", "The Greywatch Light. Mariel Hale.", "Yes."), q('An old order?', "What sort of order?", "Keepers. They keep the lamps lit. The dead hate light."), k("The Vale will be all right?", "Will the Vale be all right while I'm gone?", "It was fine before you. Mostly.")],
  ['Tell her the Vale sends its help, such as it is. You\'re the help.', f("Such as I am.", "Such as I am.", "You're plenty."), b("I'll tell her.", "I'll tell her.", "Go on.", gold(4))],
], done: [
  [null, b("I can climb stairs.", "I can climb stairs.", "Good. There are three hundred."), k("Sorry about the letter.", "I'm sorry nobody answered your letter.", "You're the answer. Better late.", { fx: { regard: 2 } })],
] });
C('w1', { likes: 'b', dislikes: 'k', offer: [
  [null, b("North. Vael.", "North to Emberwatch. Marshal Vael.", "Yes."), q('Eleven years?', "She's been asking for eleven years?", "Every season. A letter to the King, a letter to me. I'm the only one who writes back."), f("Help, in person. Novel.", "Help, in person. How novel.", "She'll faint.")],
  ['The Wastes eat the careless. Drink when you can. Rest when you\'re told.', b("Understood.", "Understood.", "Go."), k("Thank you, Maren.", "Thank you, Maren. For everything.", "Come back. That's thanks enough.", pot(1))],
], done: [
  [null, f("The Fiction drawer?", "The Fiction drawer?", "Where I keep the court's promises."), b("Food, sleep. Then work.", "Food, then sleep. Then work.", "In that order.")],
] });
const P12A = { likes: 'k', dislikes: 'f', offer: [
  [null, k("Thank you, Dapple.", "Thank you, Dapple.", "Don't thank me. I lost it for ten years."), b("Give it here.", "Give it here.", "Here. Gently."), q('Ten years?', "Ten years late?", "The sorting-house burned. Then the other one. Then there was a horse.")],
], done: [
  [null, k("{She} knew I'd come.", "{She} knew I'd come looking.", "Of course {she} did. You're {her} child."), b("Wenlock, then.", "Wenlock, then.", "When you're ready."), h("{She} left me.", "{She} left me.", "{She} went to keep you safe. That's not leaving.")],
] };
const P12B = { likes: 'b', dislikes: 'f', offer: [
  [null, h("He'll give it back.", "He'll give it back.", "That's the spirit."), b("Where's he camped?", "Where's he camped?", "Out past the road. You'll hear him. He talks."), q('A hero for hire?', "A hero for hire?", "Thorne. The Gilded Hand. Signs autographs. Charges for them.")],
], done: [
  [null, k("That's {her}.", "That's {her}. And me.", "You've got {her} chin."), b("Wenlock. {town}.", "Wenlock, in {town}.", "Go when you're ready."), q('Thorne knew my name?', "Thorne knew my name?", "Thorne knows everyone's name. It's his job.")],
] };
for (const z of ['vale', 'weald', 'kiln', 'hush']) { C('p12a_' + z, P12A); C('p12b_' + z, P12B); }
C('p12c', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Get them out.", "Get the copyists out.", "Gently. They're not soldiers."), q("They don't read?", "The Choir can't read?", "The Choir doesn't. Reading makes you ask questions."), k("{She} wrote it all down?", "{She} wrote it all down?", "Every day. Small and cross.")],
  ['When they\'re out, they\'ll be frightened. Tell them Wenlock sent you. They\'ll know the name.', k("I'll tell them.", "I'll tell them Wenlock sent me.", "Good.", flag('t18_p12c', 'name')), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, k("Small and cross.", "Small and cross. That's {her}.", "That's {her}."), b("What did it say?", "What did the pages say?", "Enough to know {she} was afraid of Thorne.", gold(4))],
] });
C('p12d', { likes: 'h', dislikes: 'f', offer: [
  [null, h("He won't burn them.", "He won't burn a page.", "Run."), b("Running.", "Running.", "Go!")],
], done: [
  [null, b("{She} knew about him.", "{She} knew about Thorne ten years ago.", "{She} did."), h("Then he ends.", "Then it ends at his Folly.", "When you're strong enough.", gold(5))],
] });
C('p12e', { likes: 'h', dislikes: 'k', offer: [
  [null, h("He comes down.", "He comes down.", "And bring me what he carries."), q('Vesper?', "Who's Vesper?", "His partner. Smarter than him. Worse, too."), b("Friends.", "I'll bring friends.", "Every one.")],
  ['He knows where {name} is. Don\'t kill him before he tells you.', b("He'll talk first.", "He'll talk first.", "Good."), h("He'll talk or he won't.", "He'll talk or he won't.", "...He'd better.")],
], done: [
  [null, b("Saint Brine's.", "Saint Brine's Undercroft.", "On the coast."), k("I'll tell {her} you're sorry.", "If I find {her}, I'll tell {her} you're sorry.", "...Thank you.", { fx: { regard: 3, gold: 6 }, react: { newbie: "Who's Wenlock to {her}?", chill: 'That was kind.' } })],
] });
C('p12f', { likes: 'k', dislikes: 'f', offer: [
  [null, b("I'll find out.", "I'll find out.", "Go."), k("Your knees are fine.", "Your knees are fine. It's all right to be scared.", "...It is, isn't it.", { fx: { regard: 2 } })],
], done: [
  [null, k("{She}'s alive.", "{She}'s alive.", "{She}'s alive."), b("North, then.", "North. The Frost-King's halls.", "A long way. You'll get there.")],
] });

// ======================= the Saltreach Coast =======================
C('k2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I can aim it.", "I can aim it.", "Good. The last one who said that hit the moon."), q('Every night?', "Every night?", "Every night for a year. They climb, we shoot, they fall. Then they climb again."), f("Is the moon all right?", "Is the moon all right?", "The moon's fine. The keeper was fired.")],
  ['There\'s an officer among them. Lieutenant Corve. Drowned, but still giving orders. Take him first.', h("He goes first.", "He goes first.", "Good."), ['b', '[Longwatch] Range is my job.', "Range is what I do.", "Then do it. Here, extra bolts.", { need: { cls: ['longwatch', 'bard'] }, fx: { gold: 5 } }], k("Was he one of yours?", "Was he one of yours?", "Navy. Drowned off this headland forty years ago. My father knew him.", { fx: { regard: 2 } })],
], done: [
  [null, b("The lamp's lit.", "The lamp's lit.", "That's the whole job."), k("Your father's friend can rest.", "Corve can rest now.", "...Thank you. I'll tell my father's grave.", { fx: { regard: 2, gold: 4 } })],
] });
C('k3', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Drips and the limp.", "Follow the drips and the limp.", "That's how you find a wrecker."), q('False lamps?', "False lamps?", "Lamps on the rocks. Ships steer for them, think it's harbour, and break."), h("Then I break him first.", "Then I break him first.", "Bring back the oil.")],
  ['The limper is Jessop. He\'s not clever. He\'s just mean.', f("Mean, I can do.", "Mean, I can handle.", "So I hear."), b("Oil comes back.", "The oil comes back.", "Good.")],
], done: [
  [null, b("Oil's back.", "Oil's back in the tank.", "Good."), q('He sold it twice?', "He says he sold it twice.", "Then somebody's paying twice. That's worth knowing.", gold(4))],
] });
C('k4', { likes: 'f', dislikes: 'h', offer: [
  [null, q("Doesn't exist?", "Crookwater doesn't exist?", "Officially. Unofficially, it's the only honest market on the coast."), f("An honest rogue. A rare bird.", "An honest rogue. Rare bird.", "Rarer than you'd think. Don't tell him I said honest."), b("Silas Ketch.", "Silas Ketch. Crookwater.", "South-west. Follow the smell of soup.")],
  ['Don\'t mention the Light. Not at first. They have history with us.', b("Understood.", "I won't mention you first.", "Good."), h("I'll mention what I like.", "I'll mention what I like.", "Then you'll be leaving faster than you arrived.")],
], done: [
  [null, f("I'll mind the soup.", "I'll mind the soup.", "Good. It bites."), k("I'm glad she escaped.", "I'm glad your mother escaped.", "So is she. Every day.", { fx: { regard: 2, gold: 3 } })],
] });
C('k5', { likes: 'f', dislikes: 'b', offer: [
  [null, f("All ten fingers.", "I'll come back with all ten fingers.", "Nine's acceptable. Eight's a conversation."), q('Wreck-Queen?', "She calls herself the Wreck-Queen?", "She had a crown made. Out of a ship's bell."), b("Count fires, guards.", "Count the fires. Count the guards.", "And the boats.")],
  ['Get close enough to count. Not close enough to be counted.', f("Poetic.", "That's poetic.", "I've had a lot of practice not being counted.", { fx: { regard: 1 } }), ['b', '[Rogue] Counting is easy.', "Counting is easy. Not being seen is the job.", "Then do the job. And take these, for luck.", { need: { cls: ROGUE }, fx: { now: { pot: 1 }, gold: 4 } }], b("Understood.", "Understood.", "Go.")],
], done: [
  [null, b("Four fires. Lots of guards.", "Four fires. A camp full of cutthroats.", "Twice last spring's."), f("And a crown made of a bell.", "And a very ugly crown.", "I told you.")],
  ['Somebody\'s paying her very well. I want to know who.', h("Then I'll take her books.", "Then I'll take her books.", "That's what I was going to ask.", gold(4)), b("Her ledger.", "She'll have a ledger.", "Every queen has one.")],
] });
C('k6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Brannagh. The Light.", "Take it to Brannagh at the Light.", "Quick as you can."), q('Hierophant?', "Who is the Hierophant?", "Don't know. Don't want to. Brannagh will."), f("Thirty years and an accounts book scares you?", "Thirty years and an accounts book scares you?", "This one does. Read it.")],
], done: [
  [null, h("Then let's hit something.", "Then let's go and hit something.", "That's what I said."), b("Collecting the dead.", "He's collecting the dead. Whole.", "That's what scares me.", gold(4))],
] });
C('k7', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Let's stop the singing.", "Let's stop the singing.", "Good."), q('Tide-Sworn?', "Tide-Sworn?", "The Hierophant's faithful. They think the sea owes them something."), f("Does the sea owe anyone?", "Does the sea owe anyone anything?", "The sea owes me a boat.")],
], done: [
  [null, b("Give it a week.", "Give it a week.", "I'll give it a week."), ['h', 'We broke the circle.', "We broke the circle.", "Kicked it into the sea. Best part of my month.", { need: { flag: ['k7_pick', 'break'] }, fx: { regard: 2 } }], ['b', 'Who tends the circle?', "Has anyone come to tend the circle?", "Not yet. My keeper's watching.", { need: { flag: ['k7_pick', 'watch'] }, fx: { gold: 4 } }]],
] });
C('k8', { likes: 'b', dislikes: 'f', offer: [
  [null, b("To Hale.", "To Hale, with the sermon.", "And the map."), k("They believed it.", "They believed the sea would give them back their dead.", "Wouldn't you?"), q('Where does the map point?', "Where does the map point?", "Somewhere old and navy. Hale will know.")],
], done: [
  [null, b("Cannon, powder, crews.", "Cannon, powder and crews.", "And a hundred years to wait."), h("Then the vaults are a target.", "Then the vaults are where we fight.", "Yes.", gold(4))],
] });
C('k9', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Vance. The bastion.", "Lieutenant Vance, at the bastion.", "Yes."), f("Not a nice time?", "She's not having a nice time?", "Her last letter was mostly swearing."), q('Keeping an army in?', "The vaults are keeping an army in?", "The drowned crews. They're behind the doors, waiting for orders.")],
  ['Fort Halyard won\'t send more men. They say the vaults are a keeper problem.', h("Then it's my problem.", "Then it's my problem.", "It's everyone's problem. Only you're listening."), b("Friends, then.", "I'll bring friends.", "And their friends.", pot(1))],
], done: [
  [null, f("No poems.", "I promise. No poems.", "Thank the Four."), b("What do you need?", "What do you need?", "Everything. Start with orders off a dead commodore.")],
] });
C('k10', { likes: 'b', dislikes: 'f', offer: [
  [null, b("To Hale. Quickly.", "To Hale. Quickly.", "Run."), q('Leviathan?', "What's the Leviathan?", "Something big enough to lead a fleet. That's all I know.")],
], done: [
  [null, b("Every lamp at once.", "Every lamp on the coast at once.", "Yes."), h("Then we stop it in the grotto.", "Then we stop it in the grotto.", "Before it rises.", gold(4))],
] });
C('k11', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Find Dunn.", "Find Harpooner Dunn.", "At the grotto's mouth."), q('From the Constance?', "The Constance?", "A whaler. Lost with all hands. All but one.")],
  ['They call him mad. Don\'t. He\'s the only one who\'s been in there.', k("I won't.", "I won't call him mad.", "Good. Listen to him.", flag('t18_k11', 'listen')), f("Mad's useful.", "Mad's sometimes useful.", "Not this kind. This kind's just tired.")],
], done: [
  [null, ['k', 'I believe you.', "I believe you, Dunn.", "...Do you. Well. Well. Thank you.", { need: { flag: ['t18_k11', 'listen'] }, fx: { regard: 3 } }], b("What's inside?", "What's inside?", "Bones. Big ones. Moving.")],
] });
C('k12', { likes: 'k', dislikes: 'h', offer: [
  [null, k("You helped, Dunn.", "You helped, Dunn. You know that.", "Did I? I hid behind a rib.", { fx: { regard: 2 } }), b("I'll tell her.", "I'll go and tell her.", "And look at the view.")],
], done: [
  [null, b("The fleet's still out there.", "The fleet's still out there.", "It is. Not tonight's problem."), k("Thank your keepers.", "Thank your keepers. They held.", "They held because you came.", gold(6))],
] });

// ======================= the Blighted Wastes =======================
C('w2', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Until dawn.", "Until dawn.", "Until dawn."), q('Why the standard?', "Why does the standard matter?", "Because the men look up at it when it's bad. If it's there, they stay."), f("A flag that holds a march.", "A flag that holds a march.", "It's not a flag. It's a promise.")],
  ['Krell leads the last wave. He\'s been trying for that banner for ten years.', h("Then he dies trying.", "Then he dies trying.", "Good."), b("I'll be by the bearer.", "I'll stand by the bearer.", "Good. Don't let him fall.", pot(1))],
], done: [
  [null, b("Still up.", "Still up.", "Still up."), h("Krell's done.", "Krell's done.", "Ten years. Done.", gold(5))],
] });
C('w3', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Scout. Find Wren.", "Scout the barrows. Find Wren.", "And tell her supper."), q('Kings?', "Kings, in the barrows?", "Old Vharosi kings. Buried before anyone remembers."), f("Supper. She won't come?", "She won't come for supper?", "She hasn't in four years.")],
], done: [
  [null, b("Aldous. Awake.", "Aldous is awake.", "The old king."), f("She said not for a while.", "She says not for a while.", "She always says that.", { fx: { regard: 1, gold: 3 } })],
] });
C('w4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll keep her safe.", "I'll keep her safe. And her lamp.", "Thank you."), q('A child?', "You're sending a child?", "The shades won't follow a soldier. They follow someone they'd trust.")],
  ['Ottie is nine. She thinks she\'s brave. She is. Don\'t tell her.', k("I won't tell her.", "I won't tell her.", "Good. She'll get ideas."), f("Brave and nine. Dangerous.", "Brave and nine. Dangerous combination.", "The worst.")],
], done: [
  [null, k("I'll buy her a cake.", "I'll buy her a cake.", "Get her the big one.", { fx: { now: { gold: -2 }, regard: 3 } }), b("Twelve.", "Twelve shades. Home.", "Twelve.")],
] });
C('w5', { likes: 'b', dislikes: 'f', offer: [
  [null, b("To Wren.", "To Wren, in the Witchroot.", "Carefully."), q('Opinions?', "The trees have opinions?", "They grab. Then they decide whether to let go.")],
], done: [
  [null, b("The old tree's drinking.", "The old tree at the heart is doing the drinking.", "Yes."), h("Then we fell it.", "Then we cut it down.", "With an army.", gold(4))],
] });
C('w6', { likes: 'h', dislikes: 'k', offer: [
  [null, h("At your side.", "At your side.", "Good."), q('In the open?', "You're meeting them in the open?", "I'm tired of walls."), k("This is brave.", "This is brave.", "This is late. Brave was ten years ago.")],
], done: [
  [null, b("Write him anyway.", "Write to the King anyway.", "I will."), ['h', 'We burned them.', "We burned the dead.", "The Law says they stay dead. They will.", { need: { flag: ['w6_pick', 'burn'] }, fx: { regard: 1 } }], ['k', 'We buried them with names.', "We buried them, with names where we found them.", "...Eleven names. I'll put them on the wall.", { need: { flag: ['w6_pick', 'bury'] }, fx: { regard: 2 } }]],
] });
C('w7', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Look. Don't step.", "Look. Don't step through.", "Yes."), q('Twelve?', "Twelve people?", "At least. He's waiting with everything he's got.")],
], done: [
  [null, b("Green. Cold. Breathing.", "Green, cold, and breathing.", "Between Worlds."), h("I'll be ready.", "I'll be ready.", "Gather your twelve.", gold(5))],
] });
C('w8', { likes: 'h', dislikes: 'f', offer: [
  [null, h("He comes down.", "He comes down.", "For the Vale. For the coast."), b("Twelve. Through.", "Twelve of us. Through the rift.", "And back."), k("Hold the rift for us.", "Hold the rift for us.", "Until you're back. All of you.")],
], done: [
  [null, b("Someone else's war.", "So it was somebody else's war.", "Not today's problem."), k("Thank you, Marshal.", "Thank you, Marshal.", "Go and listen to the bells.", gold(10))],
] });
C('dd1', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Down. Mira Holt.", "Down the chasm. Mira Holt, in Lowmarket.", "Yes."), q('The oldest light?', "The oldest light in the world?", "So they say. It's never gone out."), k("You're worried.", "You're worried about the lamp.", "I'm worried about what's pulling it.")],
], done: [
  [null, b("Show me.", "Show me.", "Come."), k("Hesper sends her regards.", "Hesper sends her regards.", "Hesper sends regards and nothing else. Typical.", { fx: { regard: 2 } })],
] });
C('nn1', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Find Sigrun.", "Find Jarl Sigrun, in Hearthfrost.", "Yes."), q('Bare feet?', "Bare feet in the snow?", "Thousands. Going north. Nobody alive walks like that.")],
], done: [
  [null, b("Tell me the rest.", "Tell me the rest.", "Sit. The fire first."), f("I'll close the door.", "Door closed.", "Good. Now the other one.")],
] });
C('cc1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Carrow. Why.", "Find Lord-Marshal Carrow. Ask why.", "Yes."), q('The Fiction Drawer?', "What's the Fiction Drawer?", "Where I keep the court's replies. It's empty."), h("Someone made them forget.", "Someone made them forget you.", "That's what I want to know.")],
], done: [
  [null, b("Who stopped them?", "Who stopped the letters?", "Sit down. It's a long answer."), k("She'll be glad you tried.", "She'll be glad you tried.", "She'll be furious I didn't try harder. She's right.", gold(4))],
] });

// ======================= longer talks (Rod: longer) =======================
// more(id, offer exchanges, hand-in exchanges): slots them in before the last exchange (or after the opening when there's only one)
function more(id, off = [], don = []) {
  const d = CONVO[id]; if (!d) return;
  if (off.length) d.offer.splice(Math.max(1, d.offer.length - 1), 0, ...off);
  if (don.length) d.done.splice(Math.max(1, d.done.length - 1), 0, ...don);
}
// ---- the Weald ----
more('rv1', [], [['The old ones say a hunter keeps something from the first kill. Not a trophy. A promise.', k("What do I promise?", "What do I promise?", "That you'll only take what you need."), b("Then I promise.", "Then I promise.", "Good. Say it again when it's hard.", flag('t18_rv1', 'promise'))]]);
more('rv2', [['The Choir came through here in the spring, selling candles. We bought some. I keep thinking about that.', k("You couldn't have known.", "You couldn't have known what they were.", "I'm the Elder. I'm meant to know."), q('Selling candles?', "Selling candles?", "Pale ones. They smelled of nothing at all. That should have told me."), h("Next time, run them off.", "Next time, run them off.", "Next time, I will.")]], [['Ironhide was the gentlest beast in the Weald. Children rode him. He let them.', k("Then we'll find who did it.", "Then we'll find out who did this.", "We will."), f("He sounds better than most people.", "He sounds better company than most people.", "He was.")]]);
more('rv3', [['If you get the map, look at it before you bring it. I want to know what they marked first.', b("I'll look.", "I'll look first.", "Good."), q('Why first?', "Why does first matter?", "Because the first one they marked is the one they want most.")]], [['Where did they mark first?', b("The Heartwood.", "The Heartwood. Circled twice.", "...The Heartwood. Ysk's grove."), k("Somewhere you love, I think.", "Somewhere you love. I'm sorry.", "The Heartwood. Yes.", { fx: { regard: 2 } })]]);
more('rv4', [['Ask Tarn first. He\'ll lie, but he lies badly, and the lies tell you things.', f("A useful liar.", "A useful liar. My favourite kind.", "He's everyone's favourite. That's the trouble."), b("Tarn first.", "Tarn first.", "Then the seeker. Then Mossjaw, if you must.")]], [['Selk will run once he knows we know. Let him. A running man leads you home.', b("Let him run.", "Let him run.", "Let him run east."), h("Or I catch him.", "Or I catch him now.", "Patience, cub.")]]);
more('rv5', [['Their camp has dogs. Varr dogs. They stole those too.', k("I'll free the dogs too.", "I'll free the dogs as well.", "If they'll come. They're frightened.", flag('t18_rv5', 'dogs', { gold: 3 })), h("Dogs bite both ways.", "Dogs bite both ways.", "So do cubs.")]], [['Brannet says you carried him the last stretch. He\'ll never admit it, so I\'m telling you.', k("He was tired.", "He was tired. He did well.", "He was terrified. He did well."), f("He's heavy for a cub.", "He's heavy for a cub.", "He eats like a bear.")]]);
more('rv6', [['When the druids left, they left the leash-posts standing. We never pulled them down. Maybe we should have.', b("Pull them down after.", "Then we pull them down after.", "After. Yes.", flag('t18_rv6', 'posts')), k("Leave one. As a reminder.", "Leave one standing. So nobody forgets.", "...That's wiser than pulling them all.")]], [['The two old ones you brought home. They asked your name. I told them.', k("I'm glad they're home.", "I'm glad they're home.", "So are they."), b("Good.", "Good.", "Go and see the Elder.")]]);
more('rv7', [['Ysk planted the first oak himself. With his hands. No magic. He said magic made trees that didn\'t know they were trees.', k("He sounds wise.", "He sounds like he was wise.", "He was kind. That's rarer."), f("And the second oak?", "And the second oak?", "Magic. He was in a hurry.")], ['Go in from the south. The north path is where they\'ll be watching.', b("South.", "From the south.", "Quietly."), h("Let them watch.", "Let them watch the north.", "Let them.")]], [['I could feel it from here, you know. The Weald flinches when something old is woken.', k("It'll rest soon.", "It'll rest soon.", "Soon."), b("Then let's be quick.", "Then let's be quick.", "Yes.")]]);
more('rv8', [['Ysk\'s stag was called Hollow because it stood so still you could see through the gaps in the trees behind it. Not because it was empty.', k("I'll remember that.", "I'll remember the name properly.", "Thank you."), q('Is there anything left of it?', "Is there anything of the stag left in it?", "I hope not. For its sake.")], ['When it\'s done, the Choir will know. They\'ll come looking for whoever did it.', h("Let them.", "Let them come.", "They will."), b("Then I'll be gone east.", "Then I'll be east by then.", "That's what worries me.")]], [['You put a sleeping thing back to sleep. That\'s a kindness, even when it takes an axe.', k("It didn't feel kind.", "It didn't feel kind.", "Kindness often doesn't."), b("It's done.", "It's done.", "It's done.")]]);
more('rv9', [['Humans think we\'re beasts. Some of them will say it to your face.', h("They can try.", "They can try saying it twice.", "Don't start a war in the first hour."), k("Then they'll meet a polite one.", "Then they'll meet a very polite beast.", "Good. Confuse them.", { fx: { regard: 1 } }), ['b', "[Varr] I'll walk tall.", "I'll walk tall. Like you said.", "Taller.", { need: { race: 'varr' }, fx: { gold: 4 } }]], ['If Maren is what the letter says, she\'s worth trusting. If not, come home.', b("I'll know quickly.", "I'll know quickly.", "You will."), k("I'll write.", "I'll write to you.", "Varr don't write. Write anyway.", flag('t18_rv9', 'write'))]], [['You\'re the first Varr to sit in this chapel. Hm. I like the way you\'ve made the chair look small.', f("It's a small chair.", "It's a small chair.", "It's a normal chair, dear."), b("Shall we begin?", "Shall we begin?", "Let's.")]]);
// ---- the Kilnlands ----
more('kg1', [['The first thing every new Grael does is look at their hands. Go on. Everyone does.', k("They're mine.", "They're mine, aren't they.", "They are now."), f("Bigger than I expected.", "Bigger than I expected.", "They always are."), b("Later. Vent first.", "Later. Vent first.", "Ha. You'll do.")], ['The vent keeps Cinderhall from cooking. Without it, we\'re a kiln with people in it.', q('Who built it?', "Who built the vent?", "The elementalists. For the golems. We just live here now."), b("Then it opens.", "Then it opens today.", "Good.")]], [['You did well. Most new ones stand there shaking for a day.', f("I'm shaking inside.", "I'm shaking on the inside.", "So's everyone. Inside's private."), b("What's next?", "What's next?", "The Forge-Mother.")]]);
more('kg2', [['The field is quiet. A thousand of us, standing where the war left us. Most will never wake. Some do.', k("How did you wake?", "How did you wake?", "Somebody spoke my name. I didn't know it was mine."), q('What wakes them?', "What wakes a golem?", "Nobody knows. Time. Luck. A name.")], ['If you see one with light in its eyes, say a name. Any name. It helps.', k("I'll give them a name.", "I'll give them a name.", "Good.", flag('t18_kg2b', 'name')), f("What if I pick a silly one?", "What if I pick a silly name?", "Then they'll have a silly name. They'll be alive.")]], [['Somebody is wearing them like coats. Our sleeping people.', h("Then we take the coats back.", "Then we take them back.", "Yes."), k("I'm sorry.", "I'm sorry.", "So am I.")]]);
more('kg3', [['Kesh is building a second gate. It won\'t be ready. This one has to hold.', b("It'll hold.", "It'll hold.", "It'll hold because we're standing in it."), f("A gate made of us.", "So we're the gate.", "We're the gate.")], ['Whoever woke them is close. You can\'t point a golem from far away.', h("Then I'll find them after.", "Then I'll find them after.", "After."), q('Could it be Grael?', "Could it be one of us doing it?", "...I hope not.")]], [['You stood where I told you. Not in front. Thank you.', f("You're very wide.", "You're very wide. It was easy.", "I'm a door with arms."), k("You held it.", "You held it. I helped.", "We held it.", { fx: { regard: 1 } })]]);
more('kg4', [['The smiths hum while they work. Hum along. Nobody hums along with a spy.', f("I'm an excellent hummer.", "I'm an excellent hummer.", "Prove it quietly."), b("Hum. Mould. Out.", "Hum, mould, out.", "Exactly.")], ['If they ask who you are, say you\'re new. Everyone in the slag is new. They don\'t last.', b("I'm new.", "I'm new.", "You are."), k("That's sad.", "That's sad.", "It's the slag.")]], [['Keep the apron. You might need to be new again.', f("It's growing on me.", "It's growing on me.", "Don't let it.", { fx: { now: { gold: 4 } } }), b("I'll keep it.", "I'll keep it.", "Good.")]]);
more('kg5', [['There\'s a guard who sleeps. They call him Pebble. He\'s a Grael. He works for them.', k("I'll talk to Pebble.", "I'll talk to Pebble.", "Talk. He was a good stone once.", flag('t18_kg5b', 'pebble')), h("Then he sleeps through it.", "Then he sleeps through the bang.", "Hm. That's one way.")], ['Plant the charges and walk. Don\'t run. Running looks like running.', b("Walk.", "Walk, don't run.", "That's it."), f("What does walking look like?", "What does walking look like?", "Like you've got somewhere to be. Which you have.")]], [['The ridge is going to stink of smoke for a week.', f("Smells like justice.", "Smells like justice.", "Smells like scorched cores. Same thing, today."), b("Dask?", "What about Dask?", "Dask is next.")]]);
more('kg6', [['He keeps the ridge because the glass there shows anyone coming. He\'ll see you.', b("Let him see.", "Let him see me coming.", "He'll run."), ['b', '[Rogue] Not if I come from the shadow side.', "Not if I come from the shadow side.", "...There is a shadow side. Good eye.", { need: { cls: ROGUE }, fx: { gold: 4 } }], k("I'll be careful.", "I'll be careful.", "Be quick, too.")]], [['There\'s nothing left on that ridge but glass. Good. Let it stay empty.', b("Empty's fine.", "Empty's fine.", "Empty's better.")]]);
more('kg7', [['Ashka won\'t say it, so I will. She\'s frightened. I\'ve never seen her frightened.', k("I'll be quick.", "Then I'll be quick.", "Thank you."), b("Of the pull?", "Frightened of the pull?", "Of losing all of us at once.")], ['Take the long way. The short way goes past the scavengers\' old camp, and it\'s still trapped.', b("Long way.", "Long way.", "Good."), h("I'll clear the traps.", "I'll go through and clear the traps.", "...Fine. Clear them. Carefully.", { fx: { gold: 4 } })]], [['Every Grael in Cinderhall felt it at once. Like being called in for supper by someone you don\'t know.', f("Did anyone go?", "Did anyone go?", "Two. We sat on them."), b("Then hurry.", "Then we hurry.", "We hurry.")]]);
more('kg8', [['If the Heart wakes properly, it might call all of us at once. You too.', ['k', '[Grael] Then I go now, while I can.', "Then I go now, while I still can.", "Yes. Go now.", { need: { race: 'grael' }, fx: { regard: 2 } }], b("Then it doesn't wake.", "Then it doesn't wake.", "No."), q('Can it be stopped without breaking it?', "Can it be stopped without breaking it?", "Break the sigil. Not the Heart.")], ['Bring everyone. The Heart is bigger than the Forge it sleeps in.', b("Everyone.", "Everyone.", "Good."), f("Bigger than a building?", "Bigger than a building?", "It is a building.")]], [['I felt it go quiet. Like a hand letting go.', k("It's resting.", "It's resting.", "Thank you."), b("And Maren?", "And the name on the map?", "Maren. In the Vale.")]]);
more('kg9', [['The Vale is soft ground. You\'ll sink in the mud. Walk on the road.', f("Road. Got it.", "Road. Got it.", "And don't stand still on the grass."), b("Thank you.", "Thank you.", "Go.")], ['If the sister is a target, protect her. If she\'s a warning, listen to her.', k("Both, probably.", "Both, probably.", "Both, probably."), h("And if she's with them?", "And if she's with them?", "Then come home and tell me.")]], [['You came all this way to tell me my name\'s on a map. That\'s more than most would do.', k("You'd have done the same.", "You'd have done the same.", "I'd like to think so."), b("Let's start.", "Let's start.", "Let's.")]]);
// ---- the Hushmoor ----
more('hs1', [['We\'re Sallow. We were the Gravelord\'s servants. Now we\'re nobody\'s. Some days that\'s worse.', k("It's better.", "It's better. Even on bad days.", "...Maybe."), q('Servants?', "Servants how?", "Raised. Used. Put away. We don't remember most of it.")], ['The lamps burn bog-oil. It stinks. You\'ll stop noticing.', f("I've stopped already.", "I've stopped already. Mostly.", "Liar."), b("Four lamps.", "Four lamps.", "Four.")]], [['Mother Noll will want to meet you. She meets everyone. Be nice to her.', b("I'll be nice.", "I'll be nice.", "Good."), f("Am I usually not?", "Am I usually not nice?", "You've been awake a day. We'll see.")]]);
more('hs2', [['They don\'t answer when you call them. They just walk. Like someone\'s pulling a thread.', k("I'll find the end of the thread.", "I'll find the end of the thread.", "Thank you, love."), h("Then I'll cut it.", "Then I'll cut the thread.", "Find it first.")], ['If you find Brin, don\'t wake him roughly. The last one we woke roughly never woke at all.', k("Gently.", "Gently, then.", "Gently."), b("Understood.", "Understood.", "Go on.")]], [['I used to be frightened of the Pits. Now I\'m frightened of what\'s waiting there. That\'s different.', k("You're not alone.", "You're not alone with it.", "No. Not any more.")]]);
more('hs3', [['Some of them were my children. Not born. Raised with me. We were put in the Pits together.', k("Then they'll know your voice.", "Then they'll know your voice.", "I hope so."), q('How many?', "How many have you lost?", "Nine. Three came back.")], ['If I fall behind, wait. If I stop, don\'t hurry me. Sometimes the names take a while.', k("I'll wait.", "I'll wait as long as it takes.", "Thank you.", flag('t18_hs3', 'patient')), b("I'll keep watch.", "I'll keep watch while you call.", "Good.")]], [['You waited. Most people hurry.', k("They're worth waiting for.", "They're worth waiting for.", "They are.", { need: { flag: ['t18_hs3', 'patient'] }, fx: { regard: 2, gold: 3 } }), b("Next time, more.", "Next time, we bring more home.", "Next time.")]]);
more('hs4', [['I don\'t sleep because of the song. When I close my eyes, it\'s louder.', k("Then let's stop it.", "Then let's stop it tonight.", "Tonight."), q('What does it sound like?', "What does it sound like?", "Like your mother calling you in. If your mother was dead.")], ['Bring a lamp. They sing in the dark.', b("Lamp.", "I'll bring a lamp.", "Good."), f("Bring two.", "I'll bring two. Spare.", "Bring three.")]], [['I heard it stop. All the way from here. Just... stop.', k("Rest now.", "Rest now.", "I'll try."), b("Will it start again?", "Will it start again?", "Somewhere. Not here.")]]);
more('hs5', [['The kingdoms think we\'re monsters because the songs say so. The songs were written by people who ran away from us.', k("They'll learn.", "They'll learn.", "Slowly."), h("Then they can run again.", "Then they can run again.", "Don't. We need them not to be afraid.")], ['Pryce likes coin, rules and his dinner. In that order.', ['b', '[Pay 20g] Coin first, then.', "Then coin first.", "Ha. Here, bribe him with this instead of yours.", { need: { gold: 20 }, fx: { now: { gold: 20 } } }], b("Rules, then.", "I'll talk rules.", "He likes those."), f("I'll offer him dinner.", "I'll offer him dinner.", "He'd take it.")]], [['They didn\'t burn anyone. That\'s the first time in a year.', k("It won't be the last.", "It won't be the last time.", "I hope not."), b("And Vane?", "And their captain?", "Vane. Next.")]]);
more('hs6', [['Pryce wrote to her. Said the Sallow aren\'t what she thinks. She burned his letter.', b("Then she's beyond talking.", "Then she's beyond talking.", "She is."), k("Pryce tried.", "Pryce tried, at least.", "He did. Good for Pryce.")], ['She fights with fire and a torch-pike. Keep your distance or keep moving.', b("Keep moving.", "Keep moving.", "Good."), ['h', '[Fighter] Up close she\'s just a torch.', "Up close she's just a woman with a torch.", "...Fair. Here, this helps against burns.", { need: { cls: FIGHT }, fx: { now: { pot: 1 } } }]]], [['We\'ll open the cages tonight. Some of them have been in there since spring.', k("Let me help.", "Let me help open them.", "You've helped.", { fx: { regard: 1 } }), b("Good.", "Good.", "Good.")]]);
more('hs7', [['The Pits are deep. The bottom is where they kept the ones who didn\'t obey.', q('Were you at the bottom?', "Were you at the bottom?", "I think so. I remember the cold."), k("I'll go carefully.", "I'll go carefully.", "Thank you, friend.")], ['If you find a book there, a ledger, a list, anything with writing, bring it.', b("Anything written.", "Anything with writing.", "Anything."), f("Even bad poetry?", "Even bad poetry?", "Especially that. Necromancers wrote awful poetry.")]], [['You came back. People don\'t always, from the Pits.', b("I came back.", "I came back.", "You did."), k("You're braver than you think.", "You're braver than you think, asking.", "I'm just curious. It looks like brave from outside.")]]);
more('hs8', [['When I was in the Pits, he\'d walk the rows at night and count us. I count things now. I can\'t stop.', k("Then I'll end his counting.", "Then I'll end his counting.", "...Thank you."), b("He's done counting.", "He's done counting.", "Yes.")], ['He carries a key ring. Every key is a cell. I want them.', b("I'll bring the keys.", "I'll bring the keys.", "Thank you.", flag('t18_hs8', 'keys', { gold: 4 })), h("I'll melt them.", "I'll melt them instead.", "No. I want to open the doors myself.")]], [['The keys. I\'ll open the doors myself. Every one. Then I\'ll throw the ring in the bog.', k("Do it.", "Do it.", "I will.", { need: { flag: ['t18_hs8', 'keys'] }, fx: { regard: 3 } }), b("And the letter?", "And the letter on him?", "A woman's hand. The Vale.")]]);
more('hs9', [['You\'ve been awake a few weeks and you\'re already going further than any of us has gone. That\'s strange to me.', k("You could come.", "You could come.", "Somebody has to keep the lamps."), f("I'm a fast learner.", "I'm a fast learner.", "You are a fast walker. Learning, we'll see.")], ['If they ask what you are, say Sallow. Don\'t say dead. We\'re not dead.', ['b', '[Sallow] Sallow. Not dead.', "Sallow. Not dead.", "Good. Say it like that.", { need: { race: 'sallow' }, fx: { regard: 2, gold: 4 } }], b("Sallow.", "I'll say Sallow.", "Good.")]], [['You said Sallow, not dead. People will remember that.', b("Good.", "Good.", "Good."), k("Thank you for not fetching a torch.", "Thank you for not fetching a torch.", "I keep them for candles.")]]);
// ---- the Vale ----
more('m2', [['I followed them a bit, last night. Not far. Then I heard something and came home. Very fast.', k("That was sensible.", "That was sensible.", "Was it? It felt like running."), f("Fast is a good speed.", "Fast is a good speed.", "It's my best one."), q('Heard what?', "What did you hear?", "Something counting. Out loud. In the dark.")]]);
more('m3', [['Ilse\'s fair. She just doesn\'t like me. Nobody likes the gravedigger. We\'re what happens to people.', k("I like you.", "I like you, Wick.", "...Oh. Well. That's. Thank you.", { fx: { regard: 3 } }), b("She'll listen to evidence.", "She'll listen to evidence.", "That's why I'm sending you. You're evidence with legs."), f("You're what happens eventually.", "You're what happens eventually. Not the same.", "That's the nicest thing anyone's said about my job.")], ['Tell her about the drag marks first. She likes things in order.', b("In order.", "In order.", "She does like order.")]]);
more('m4', [['The brigands were farmers before the harvest failed. Some of them still are, on Sundays.', k("Then I'll try not to hurt them.", "Then I'll try not to hurt anyone.", "Try. They won't try for you.", flag('t18_m4', 'gentle')), h("Today's not Sunday.", "Today isn't Sunday.", "No.")]]);
more('m5', [['He\'ll stop at the Crooked Stile to drink. Every bagman does. It\'s the only inn that doesn\'t ask.', b("The Stile.", "The Crooked Stile.", "Start there."), f("Should I order something?", "Should I order something?", "Order the stew. Don't eat it.")]], [['Bone coin. I\'ll lock it in the Watch house. Somebody will want it back, and I want to see who.', b("Bait.", "Bait.", "Bait."), k("Clever.", "Clever.", "Occasionally.")]]);
more('m6', [['If it goes wrong, get behind me. I can pray loudly. It sometimes works.', f("Sometimes?", "Sometimes?", "Often enough to keep doing it."), k("I'll keep you safe.", "I'll keep you safe.", "We'll keep each other safe.", { fx: { regard: 1 } })]], [['I\'ve been the Vale\'s priest for twenty years. I\'ve never seen anyone sing to a grave before.', k("You stood your ground.", "You stood your ground.", "I hid behind you, mostly."), b("Now we know.", "Now we know what we're facing.", "Now we know.")]]);
more('m7', [['Pell writes long letters. Mostly about turnips. The last one wasn\'t about turnips.', q('What was it about?', "What was the last one about?", "Ghosts. In the chapel yard. Every night."), f("Turnips can be gripping.", "Turnips can be gripping.", "Not the way he writes them.")]], [['We\'ve had a ghost in the chapel yard, a bell at midnight, and a goat that won\'t stop staring at the wall.', f("The goat worries me most.", "The goat worries me most.", "Me too, honestly."), b("Start with the bell.", "Start with the bell.", "Yes. The bell.")]]);
more('m8', [['Mrs. Gubbins says Ansel was kind once. Taught the children their letters. Then his brother died.', k("Grief does strange things.", "Grief does strange things to people.", "It does. Be kind if you can.", flag('t18_m8b', 'kind')), h("Lots of people's brothers die.", "Lots of people lose brothers.", "They do. Most of them don't ring bells.")]]);
more('m9', [['My mother sang them to frighten us. I think now she was frightened too.', k("She probably was.", "She probably was.", "I'll bolt the doors. For her as well.")], ['Ride hard. I\'ve got a horse called Biscuit. She won\'t go fast, but she won\'t stop.', f("Biscuit.", "Biscuit.", "She came with the name.", { fx: { now: { gold: 3 } } }), b("I'll walk. Faster.", "I'll walk. It's faster.", "Probably.")]], [['I always told the children the Gravelord was a story. I\'ll have to stop.', k("You weren't lying. You didn't know.", "You weren't lying. You didn't know.", "That's what I'll tell them.", { fx: { regard: 2 } })]]);
more('m10', [['He was nineteen when the war ended. He watched his friends go into the Ossuary and come out wrong.', k("No wonder he's tired.", "No wonder he's tired of questions.", "Yes. Be patient."), q('Come out wrong?', "What do you mean, wrong?", "Walking. After.")]], [['You came all this way. Fine. One question, then tea. Then maybe another question.', b("One question.", "One question, then.", "Ask it."), f("And the jam?", "And then the jam?", "The jam is mine.")]]);
more('m11', [['They wear little bells. You\'ll hear them before you see them.', b("Listen for bells.", "I'll listen for bells.", "Good."), f("Festive.", "How festive.", "Not the way they use them.")]], [['I haven\'t lifted a sword in fifty years. My arm\'s going to hate me in the morning.', k("You did well.", "You did well, Corwin.", "I did adequately. You did well.", { fx: { regard: 1 } }), f("So will your back.", "So will your back.", "My back already hates me.")]]);
more('m12', [['Mortlake used to be a priest of the Four. I met him once, at a funeral. He wept. I believed him.', q('What changed?', "What changed him?", "Someone offered him what the Four never would. Certainty."), b("He's not weeping now.", "He's not weeping now.", "No.")]]);
more('m13', [['I was his apprentice. Before the war. I mixed his inks and carried his books.', b("Go on.", "Go on.", "I left. Too late. I left when I saw what the books were for."), k("You left. That matters.", "You left. That matters.", "Not as much as staying would have.")], ['Everyone who knew died in the war. Except me. And now you.', h("Why tell me?", "Why tell me now?", "Because he's alive, and you'll find out anyway. Better from me."), k("I'll keep it.", "I'll keep it to myself, if you want.", "No. Do what you think is right with it. ...Thank you.", { fx: { regard: 2, flag: ['t18_m13', 'kept'] } })]]);
more('m16', [['Quell runs the harbour. She hates surprises and bad news. You\'re bringing both.', f("I'll bring a gift as well.", "I'll bring her a gift as well.", "Bring her good news. There isn't any."), b("She'll listen.", "She'll listen.", "She'll listen. Then she'll shout.")]], [['Wick, put the shovels down. No, not on the fish.', f("He's excited.", "He's excited. He's never seen the sea.", [['wick', "It's very wet."]]), b("Start with the Ossuary.", "Start with the Ossuary, then.", "Start there.")]]);
more('q8', [['The Ossuary was a church once. Before the war. They buried the honoured dead there.', q('Who built it?', "Who built it?", "The four courts, together. The only thing they ever agreed on."), k("We'll bring them peace.", "We'll bring them peace.", "If we can.")], ['If something speaks to you down there, don\'t answer.', b("I won't answer.", "I won't answer.", "Good."), f("Even if it's polite?", "Even if it's polite?", "Especially if it's polite.")]], [['Fifteen hundred and seven. It was counting the dead it had collected. I can\'t stop hearing it.', k("You'll stop hearing it.", "You'll stop hearing it. Give it time.", "Will I?"), b("Then we stop the collecting.", "Then we stop the collecting.", "Yes.")]]);
more('q9', [['Grathul has a voice. Many voices. Don\'t listen to the ones that sound like people you know.', b("I won't.", "I won't listen.", "Good."), k("Will you be all right?", "Will you be all right, waiting here?", "I'll pray. It's what I'm for.")]], [['I\'ll write to the courts. They won\'t believe me. I\'ll write anyway.', b("Write.", "Write.", "I will."), h("Make them believe.", "Make them believe.", "With what?")]]);
more('k1', [['Mariel Hale was a sea-captain before the keepers. She doesn\'t like being told things she already knows.', f("Then I'll tell her new things.", "Then I'll only tell her new things.", "Good luck. She knows most things."), b("Understood.", "Understood.", "Go.")]], [['The keepers are eleven, counting me. There used to be forty. The sea doesn\'t like us much.', k("You're doing what you can.", "You're doing what you can.", "We're doing what eleven can."), b("Then you're twelve.", "Then you're twelve.", "Twelve. Good.", { fx: { regard: 2 } })]]);
more('w1', [['Idris and I were girls together. She went to the army. I went to the chapel. She thinks I got the easy job.', f("Did you?", "Did you get the easy job?", "Ask me after the Ossuary."), k("Tell her I said hello?", "Shall I tell her you said hello?", "Tell her I said eat something.")]], [['Maren sent you? She\'d send a stone if it could walk. And she\'d tell it to eat.', b("She says eat something.", "She says eat something.", "Of course she does."), f("I'm a stone that walks.", "I'm a stone that walks.", "Then eat something.")]]);
more('p12a_vale', [['I didn\'t read it. I want you to know that. Postmen don\'t read. Well. Some do. I don\'t.', k("I believe you.", "I believe you.", "Thank you."), f("Not even a little?", "Not even a little?", "I read the stamp. The stamp was sad.")], ['Do you want me to stay while you read it?', k("Stay.", "Stay. Please.", "I'll stay."), b("I'll read it alone.", "I'll read it alone.", "Of course. I'll be just there.")]], [['Do you want to talk about it?', b("Not now.", "Not now.", "That's fine."), k("Thank you for bringing it.", "Thank you for bringing it. Late is better than never.", "That's what I tell myself every day.", { fx: { regard: 2, gold: 3 } })]]);
more('p12b_vale', [['Thorne\'s got two sellswords. Cheap ones. They\'ll run if he does.', b("Then I make him run.", "Then I make him run.", "He will."), f("Does he really sign autographs?", "Does he really sign autographs?", "I have three. He signed them 'To my biggest admirer'. I didn't ask for any.")], ['Be careful. He\'s a coward, and cowards bite when they\'re cornered.', h("Then I won't corner him.", "Then I won't corner him. I'll catch him.", "Ha."), b("Understood.", "Understood.", "Go on, then.")]], [['He knew your name. That frightens me more than the locket.', b("Me too.", "Me too.", "Keep your eyes open."), k("Thank you, Dapple.", "Thank you, Dapple. For all of it.", "Just doing my rounds.", { fx: { regard: 2 } })]]);
more('p12c', [['Your {rel} wrote to me every month for twenty years. I kept the letters. They took those too.', k("We'll get them back.", "We'll get them back.", "Some of them. That's enough."), q('You knew {her} well?', "You knew {her} well?", "Well enough to worry.")]], [['{She} wrote that the Choir was hiring someone to watch you. A hero. {She} didn\'t write the name.', b("Thorne.", "Thorne.", "Thorne."), h("Then I'll watch him first.", "Then I'll watch him first.", "Yes.")]]);
more('p12d', [['If he burns them, we lose the last of {her} words. Don\'t let him.', b("He won't.", "He won't.", "Go!")]], [['You got there in time. I wasn\'t sure you would.', b("Neither was I.", "Neither was I.", "But you did."), k("For {her}.", "For {her}.", "For {her}.", { fx: { regard: 1 } })]]);
more('p12e', [['Vesper\'s worse than him. She\'s quiet. Watch her hands.', b("Watch her hands.", "Watch her hands.", "Yes."), ['b', '[Rogue] I know her kind.', "I know her kind.", "Then you know to watch the left hand.", { need: { cls: ROGUE }, fx: { gold: 5 } }]]], [['A ledger. Four hundred a year. They paid to keep you away from {her}.', h("They'll pay more now.", "They'll pay more now.", "Good."), k("{She}'s alive. That's what matters.", "{She}'s alive. That's what matters.", "It is.")]]);
more('p12f', [['I\'ve never been inside Saint Brine\'s. Nobody who goes in to visit comes out quite right.', k("I'll come out right.", "I'll come out right.", "You'd better."), q('The Hollow Abbot?', "Who's the Hollow Abbot?", "The abbey's last abbot. Not alive. Still in charge.")], ['If {she}\'s not there, don\'t lose heart. {She} never did.', k("I won't.", "I won't lose heart.", "Good."), b("Understood.", "Understood.", "Go.")]], [['You\'ve got {her} eyes. I said that, didn\'t I. I\'ll keep saying it.', k("Keep saying it.", "Keep saying it.", "I will.", { fx: { regard: 2, gold: 4 } })]]);
// ---- the coast ----
more('k2', [['The ballista\'s older than me. It sticks on the third crank. Kick it.', f("Kick it. Technical.", "Kick it. Very technical.", "It works. Most things on this coast work if you kick them."), b("Third crank. Kick.", "Third crank, kick it.", "You learn fast.")]], [['Ships passed in the night. They\'ll never know how close it was. That\'s the job, too.', k("Thankless.", "It's a thankless job.", "It's a quiet one. I'll take quiet.")]]);
more('k3', [['Jessop was a keeper once. Thrown out for drinking the lamp oil. Yes, drinking it.', f("Drinking it?", "Drinking the oil?", "He says it's warming. It is not."), k("Sad, then.", "That's sad, really.", "It's sad and it's dangerous. Both.")], ['If you can bring him back alive, do. I\'d like a word.', k("Alive, then.", "I'll bring him back alive.", "Thank you.", flag('t18_k3', 'alive', { gold: 3 })), h("No promises.", "No promises.", "Fair.")]], [['Twice. He sold it twice. To two different buyers. One of them paid in bone.', b("Bone again.", "Bone again.", "Bone again."), q('Who else?', "Who was the other buyer?", "The Wreck-Queen. Of course.")]]);
more('k4', [['Silas thinks the keepers are pompous. He\'s right. Don\'t tell him that either.', f("I'll tell him you're lovely.", "I'll tell him you're lovely.", "He'll know you're lying."), b("Pompous. Noted.", "Pompous. Noted.", "Go on.")], ['Take him this bottle. Peace offering. It\'s his mother\'s favourite.', k("I'll give it to her.", "I'll give it to his mother.", "Even better.", flag('t18_k4', 'bottle')), b("Bottle. Fine.", "Bottle. Fine.", "Don't drink it.")]], [['Mother says thank you for the bottle. She says you have nice manners. She\'s never said that about me.', k("She's lovely.", "She's lovely.", "She's terrifying. But yes.", { need: { flag: ['t18_k4', 'bottle'] }, fx: { regard: 2, gold: 4 } }), b("What do you need?", "What do you need?", "Eyes on the Teeth.")]]);
more('k5', [['The Wreck-Queen was a sailor once. Navy. They threw her out for something she won\'t talk about. Now she wrecks their ships.', q('What did she do?', "What did she do?", "Mutiny, probably. Or the truth. Same thing, in the navy."), h("Grudges sink ships.", "Grudges sink ships.", "Hers sink a lot of them.")]]);
more('k6', [['If you run into the Wreck-Queen\'s lot on the way, don\'t stop. Run. The ledger matters more than you do.', f("Charming.", "Charming.", "Honest. You asked for an honest rogue."), b("Ledger first.", "Ledger first.", "Good.")], ['And don\'t open it again. Once is enough. You\'ll have dreams.', k("I'll leave it shut.", "I'll leave it shut.", "Good."), f("Already having them.", "I'm already having them.", "Then you've read enough.")]], [['Calloway Drift. He used to bless the boats. Now he drowns them. People.', h("Then we stop him.", "Then we stop him.", "We do."), k("Did you know him?", "Did you know him?", "Everyone did. He did my sister's wedding.")]]);
more('k7', [['They stand in a salt circle and sing the tide up. The circle\'s what matters. Break it or they\'ll keep singing.', b("Break the circle.", "Break the circle.", "Kick it into the sea where it came from."), q('Where do they get the salt?', "Where do they get the salt?", "From the sea. That's the point. It's the sea's own salt.")], ['I\'m going to hit a lot of things. Stay out of my swing.', f("Noted.", "Noted. Wide berth.", "Wide."), b("I'll take the left.", "I'll take the left.", "Good. I'll take everything else.")]]);
more('k8', [['He told them the dead would come home. Some of them lost sons to the sea. I can\'t blame them for wanting it.', k("Then we tell them the truth.", "Then we tell them the truth, gently.", "Gently. Yes."), h("I can blame them.", "I can blame them.", "You can. I won't.")], ['Hale reads slowly. Let her. She\'s reading for things nobody else would see.', b("I'll wait.", "I'll wait.", "Good.")]], [['The vaults have been sealed since the war. If they\'re open, someone opened them from inside.', b("From inside?", "From inside?", "The crews. They've been waiting a hundred years for orders."), k("We'll close them.", "We'll close them again.", "We'll try.")]]);
more('k9', [['Corra Vance is young and angry and right about most things. Don\'t tell her I said right.', f("I'll tell her you said angry.", "I'll tell her you said angry.", "She'll take it as a compliment."), b("Understood.", "Understood.", "Go.")]], [['Fort Halyard sent me twelve men and a poem about duty. I\'ve got four men left and the poem.', k("I'm sorry.", "I'm sorry about your men.", "So am I. Help me make it worth it."), h("Burn the poem.", "Burn the poem.", "I did. It was very short.")]]);
more('k10', [['The commodore was on my side of the war, a hundred years ago. A hero. Now he\'s their admiral.', k("That's cruel.", "That's cruel.", "It's the Gravelord. Cruel is the point."), q('Did you know him?', "Did you know of him?", "Everyone in the navy did. We named a ship after him.")], ['Take the coast road. The cliff path\'s faster but the drowned use it.', b("Coast road.", "Coast road.", "Go.")]], [['A whale the size of a church. I\'ve seen it. Bones, just bones. Big enough to walk inside.', f("Has anyone?", "Has anyone walked inside?", "One whaler. He's at the mouth of the grotto. Still."), b("Then I ask him.", "Then I ask him.", "Yes.")]]);
more('k11', [['He saved one man from the Constance. Himself. He\'s never forgiven himself for it.', k("Then I'll be kind.", "Then I'll be kind to him.", "Be kind. And listen."), b("Understood.", "Understood.", "Go.")]], [['I lost thirty men in there. I came out. I\'ve been sitting here ever since, waiting for it to come out too.', k("You don't have to wait alone.", "You don't have to wait alone now.", "...No. No, I suppose not.", { fx: { regard: 2 } }), b("Tell me how to kill it.", "Tell me how to kill it.", "In the skull. Where the light is.")]]);
more('k12', [['Thirty men. I can sleep now. I think.', k("They'd be glad.", "They'd be glad.", "They'd be drunk, celebrating. That's the same thing."), f("Sleep for a week.", "Sleep for a week.", "I'll sleep for a month.")], ['Take my harpoon. I won\'t need it.', k("I'll keep it safe.", "I'll keep it safe.", "Use it. That's what it's for.", { fx: { now: { gold: 6 } } }), b("Thank you.", "Thank you.", "Go and tell Hale.")]], [['Climb to the lamp with me. I want you to see what you saved.', k("Show me.", "Show me.", "There. All the way down the coast. Every lamp lit."), b("It's a long climb.", "It's a long climb.", "Three hundred steps. Worth every one.")]]);
// ---- the Wastes ----
more('w2', [['The bearer\'s name is Tomas. He\'s seventeen. He thinks the banner\'s heavier than it is.', k("I'll keep Tomas safe.", "I'll keep Tomas safe.", "Do that.", flag('t18_w2', 'tomas')), b("Is it heavy?", "Is it heavy?", "It weighs what a promise weighs.")], ['They come at dusk and keep coming. The last wave is always the worst.', b("Last wave.", "Ready for the last wave.", "Good."), f("Is there a first wave that's nice?", "Is there a nice wave?", "The first one's only terrible.")]], [['Tomas wants to thank you. He won\'t, because he\'s seventeen. I\'m doing it for him.', k("He held.", "He held. Tell him that.", "I will.", { need: { flag: ['t18_w2', 'tomas'] }, fx: { regard: 2, gold: 3 } }), b("Next?", "What's next?", "The barrows.")]]);
more('w3', [['Wren\'s the best scout I\'ve had. She\'s also the worst at coming home.', f("Like a cat.", "Like a cat.", "Exactly like a cat. Fed and then gone."), b("I'll find her.", "I'll find her.", "Go.")], ['If the barrows are open, don\'t go in. Count them and come back.', b("Count and come back.", "Count them and come back.", "Good.")]], [['Pike. Old barrow-warden. He talks to them. The dead. He says they talk back.', q('Do they?', "Do they?", "Ask him. He'll tell you."), b("Then I'll talk to Pike.", "Then I'll talk to Pike.", "He's at the old mound.")]]);
more('w4', [['The shades were our soldiers, mostly. They died out here and couldn\'t find their way home.', k("Then we'll walk them home.", "Then we'll walk them home.", "Yes."), q('Why a child?', "Why does it have to be a child?", "Because the shades remember their own children. They follow.")], ['Ottie has a song. She\'ll sing it if she\'s scared. Let her.', k("I'll sing with her.", "I'll sing with her.", "She'll like that.", flag('t18_w4', 'sing')), f("I'll hum the harmony.", "I'll hum the harmony.", "She'll correct you.")]], [['She told everyone you sang with her. Badly.', k("I did my best.", "I did my best.", "Your best is quite bad.", { need: { flag: ['t18_w4', 'sing'] }, fx: { regard: 3 } }), b("She was brave.", "She was brave.", "She was.")]]);
more('w5', [['Four thousand blades. We have three hundred. I\'ve been doing the sums all night.', k("Sums aren't everything.", "Sums aren't everything.", "They are, in a war."), h("Then we cut the four thousand down.", "Then we cut it down to size.", "With what?")], ['The Witchroot grabs. If it grabs you, don\'t pull. Go still. It loses interest.', b("Go still.", "Go still.", "Good."), f("Like a rabbit.", "Like a rabbit.", "Like a very large rabbit.")]], [['Kael\'s book says the One Beneath. Whatever it is, the Gravelord works for it.', b("Then he's not the top.", "Then he's not the top.", "No."), k("We'll deal with it.", "We'll deal with it when we get there.", "We will.")]]);
more('w6', [['Eleven years I\'ve held behind walls. My father said a soldier who never leaves the wall forgets why it was built.', k("Then let's go out.", "Then let's go out.", "Let's."), q('Why was it built?', "Why was the wall built?", "To keep the Vale safe. Not to hide.")], ['Stay at my side. If I fall, keep the line. The line matters more than me.', b("The line.", "The line.", "Good."), k("You won't fall.", "You won't fall.", "Promise me the line anyway.")]]);
more('w7', [['I\'ve looked into it once. I dream about it. Green, and breathing, like something asleep with its mouth open.', k("I'll look so you don't have to.", "I'll look so you don't have to.", "...Thank you."), b("Just looking.", "Just looking.", "Just looking.")]], [['Twelve. Gather twelve. I\'ll give you my best eleven if you can\'t find your own.', k("I'll find my own.", "I'll find my own. Keep yours safe.", "...Thank you.", { fx: { regard: 2 } }), b("Thank you.", "Thank you.", "Go.")]]);
more('w8', [['This is it. The last door. Whatever happens, I want you to know Emberwatch is proud of you.', k("Emberwatch held. I'm proud of it.", "Emberwatch held for eleven years. I'm proud of it.", "...Go on, then. Before I say something soft."), h("Save it for after.", "Save it for after.", "There'll be an after.")]], [['They\'re ringing the bells. Every one. Even the cracked one.', k("Let them ring.", "Let them ring.", "Let them ring all night."), f("The cracked one sounds terrible.", "The cracked one sounds terrible.", "It sounds wonderful tonight.")]]);
more('dd1', [['The Underdark folk trade with us, once a year. They bring lamp-glass. We bring bread. They love bread.', f("I'll bring bread.", "I'll bring bread.", "Bring a lot.", { fx: { now: { gold: 3 } } }), q('What are they like?', "What are they like?", "Pale. Quiet. They don't like loud voices.")], ['Climb carefully. The chasm is deeper than the stories say.', b("Carefully.", "Carefully.", "Go.")]], [['Things come up out of the deep. Faceless things. We don\'t know what they are.', b("Then we find out.", "Then we find out.", "Come and see the Lamp.")]]);
more('nn1', [['Kaldmark was a kingdom. Big. Proud. Gone in a winter, they say. Everyone froze.', q('Everyone?', "Everyone froze?", "An army, a king, a city. One winter."), k("And yet smoke.", "And yet there's smoke.", "And yet there's smoke.")], ['Take a coat. A real one. The north is a different kind of cold.', b("A coat.", "I'll take a coat.", "Good.", { fx: { now: { gold: 3 } } }), f("I'm told I'm hot-blooded.", "I'm hot-blooded.", "You'll be cold-blooded in an hour.")]], [['Southerners usually freeze before they get here. You didn\'t. That makes you interesting.', f("I'm very interesting.", "I'm very interesting.", "Sit down, interesting."), b("The frozen dead?", "Tell me about the frozen dead.", "Soon. Eat first.")]]);
more('cc1', [['Carrow trained me. He was the only one at court who ever came to the front.', k("Then he'll want to help.", "Then he'll want to help.", "He will. If he can."), b("And if he can't?", "And if he can't?", "Then find out who's stopping him.")], ['Corrandel is pretty. Don\'t trust anything pretty in Corrandel.', f("Including Carrow?", "Including Carrow?", "Carrow's not pretty."), b("Noted.", "Noted.", "Go.")]], [['I let her think I\'d forgotten her. For eleven years. That\'s the worst thing I\'ve ever done.', k("You didn't know.", "You didn't know.", "I should have known."), h("Then make it right.", "Then make it right.", "I intend to.", { fx: { regard: 1 } })]]);
