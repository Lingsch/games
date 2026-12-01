// Build 18i: the lengthening pass, part 2. The story's conversations for levels 35-50 (talk18c.js), longer:
// two more exchanges when the quest is offered, one more when it's handed in.
import { L } from './talk18L1.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const rg = (n, g) => ({ fx: { regard: n, ...(g ? { gold: g } : {}) } });

// ======================= the Lampless Reach =======================
L('zl2', [
  ["The order's carved on the first shrine. Half of it's worn off. The other half's in a lamplighters' cant nobody speaks any more.", q('Can you read it?', "Can you read any of it?", "Enough. 'North before east.' That's all I've got."), b("North before east.", "North before east.", "Start there.")],
  ["Light them right and the road lights itself, the old lamplighters said. Light them wrong and you get a very short road.", f("Short road.", "A short, loud road.", "Very loud."), k("Right, then.", "Right, then.", "Right.")],
], [["Hesk will want to see this. She's been sitting in the dark a year. She'll pretend she isn't crying.", k("Let her pretend.", "Let her pretend.", "I'll let her.", rg(1)), b("Next shrine.", "Next shrine.", "All of them.")]]);
L('zl3', [
  ["Teach them. Anyone. Farmers, children, the blind. Lighting a lamp isn't hard. Keeping it lit is.", q('Who would come?', "Who would come?", "Anyone who's sat in the dark a year. Which is everyone."), k("Let's teach them.", "Let's teach them.", "Let's.")],
  ["We'd need a name. Something plain. Mira says 'the Lamplighters'. I say that's not a name, that's a job. She says that's the point.", b("The point.", "That's the point.", "She would say that."), f("The Wickers.", "The Wickers.", "Absolutely not.")],
], [["Three of us. And Pip, who's nine and counts as two. It's a start. Everything's a start.", k("A good start.", "A good start.", "The best.", rg(2)), f("Pip counts as two.", "Pip counts as two.", "Pip counts as three, if you ask Pip.")]]);
L('zl4', [
  ["I can't see them. I hear them. They breathe in, near the lamp. Like they're smelling it. Then they reach.", q('How do you know?', "How do you know where to strike?", "The breathing stops. Then I swing."), k("I'll stand with you.", "I'll stand with you.", "Good.")],
  ["They were people. I knew some of them. I know their breathing. Don't tell me which ones you kill.", k("I won't.", "I won't tell you.", "Thank you."), h("They're not people now.", "They're not people now.", "No. Swing anyway.")],
], [["Ask your questions. I've got all morning. I've had nobody to answer to all year.", q('Who were they?', "Who were the Unlit?", "My neighbours. My cousin. The baker."), k("Rest first.", "Rest first.", "I'm resting. This is resting.", rg(2))]]);
L('zl5', [
  ["Every shrine was raised by somebody who promised to keep it. Most of them are long dead. Their promises aren't.", q('Whose shrine?', "Whose shrine is this one?", "A woman called Ilse. She kept it sixty years. Then her daughter."), k("We'll keep it.", "We'll keep it.", "We will.")],
  ["Trim the wick. Pour the oil. Say a word, if you like. I always say thank you. To who, I couldn't tell you.", k("Thank you.", "Thank you.", "There. Like that."), b("Trim and pour.", "Trim and pour.", "That's all it is.")],
], [["One shrine. Kept. It doesn't feel like much. It's the most anyone's done here in a year.", k("It's a lot.", "It's a lot.", "It is.", rg(2)), b("Next one.", "Next one.", "Next one.")]]);
L('zl6', [
  ["Big things. Fast things. Glowing from inside. They weren't like that a month ago. A month ago they were just hungry.", q('Glowing?', "Glowing how?", "Like a lantern with the shutters closed."), b("I'll look.", "I'll look.", "Look close.")],
  ["Check the shrines. Check the creatures. Check what's between them. I've a horrible idea and I'd like to be wrong.", k("Hope you're wrong.", "I hope you're wrong.", "So do I."), h("Then you're right.", "And if you're right?", "Then we've been feeding them.")],
], [["Every shrine we lit, a feast. For them. We've been setting the table for a month.", h("Then we eat them.", "Then we stop being dinner.", "How?"), k("We'll fix it.", "We'll fix it.", "I hope.", rg(1))]]);
L('zl7', [
  ["The Gutter-King. He wears my lamps. Forty of them, strung round his head like a crown. Every one I made with my hands.", k("I'll bring them back.", "I'll bring them back.", "All forty."), q('He took them?', "He took them all?", "One a night. Out of the windows. He's got good taste. I'll give him that.")],
  ["The drains are low. You'll crawl. Mind your lamp. Down there, a lamp's a bell. Everything hears it.", b("Crawl quiet.", "Crawl quiet.", "Quiet."), f("A loud lamp.", "Mine's a very loud lamp.", "Then crawl fast.")],
], [["I'll melt them down. Every one. Make new. That's what lamps are for. Not crowns.", k("Make good ones.", "Make good ones.", "The best I've made.", rg(2)), f("A little crown?", "Maybe one little crown?", "For Pip. Maybe.")]]);
L('zl8', [
  ["Candles a foot thick. They were lit before the Abbey was built. The Abbot's feeding them to something now. Oil, then candles, then novices.", q('Novices?', "Novices?", "Two went up last week. One came back. She doesn't talk."), h("Kill it.", "Kill whatever drinks them.", "Yes.")],
  ["The Houndmistress keeps the hills. She's Covenant. She'll set the hounds on anyone who isn't.", b("Past her.", "Past her, then.", "Past her."), k("And the novice?", "And the novice who came back?", "I'll sit with her. You go.")],
], [["The Houndmistress mourned it. Like a pet. I should have known. I should have known years ago.", k("You know now.", "You know now.", "Now. Too late for some.", rg(2)), b("The Abbot next.", "The Abbot next.", "The Abbot.")]]);
L('zl9', [
  ["He's teaching them to wait. By the shrines. Like dogs. When the shrines are full of light, he lets them eat.", q('Why?', "Why would he do that?", "That's what I want to know. First."), h("Then stop him.", "Then stop him.", "Then stop him.")],
  ["The Abbey's blind on purpose. They put out their own eyes, to keep from being tempted by light. He kept one eye. Don't trust a man who keeps one.", b("One eye.", "Watch the eye.", "Watch it."), f("Half-tempted.", "Half-tempted, then.", "Ha. Yes.")],
], [["She. 'She promised.' Who's she? Dov will know. Dov knows everything that happens in the dark.", b("Ask Dov.", "Ask Dov.", "Tonight.", rg(1)), k("We'll find her.", "We'll find her.", "We will.")]]);
L('zl10', [
  ["He fed them to something. Every shrine. A tithe, he called it, in the letter. To the Mouth. To the Remnant.", q('The Remnant?', "What's the Remnant?", "What was left of Vhorun. In the dark. Still hungry."), k("Marrow believed it.", "Marrow believed it was holy.", "He did. I liked him.")],
  ["Go down. Destroy the First Mouth. Then the shrines are ours again. Really ours.", h("Ours.", "Ours.", "Ours."), b("Down.", "Down, then.", "Down.")],
], [["The Dusk Covenant. They've got a name. I hate it. It's pretty. Bad things always have pretty names.", f("Ugly name, then.", "We'll give them an ugly one.", "The Dimwits.", rg(1)), b("Find them.", "Find them.", "We will.")]]);
L('zl11', [
  ["Vesper. Marrow called her V. Like a friend. Like a lover. She went east, down the drowned stair. Into the sea.", q('Who is she?', "Who is Vesper?", "Nobody knows. Everyone's met her. She makes sure of both."), b("Then the sea.", "Then the sea.", "The sea.")],
  ["There's a city down there. Bellglass. Air in bells. Hesk says she can make lamps that burn underwater. Hesk says that about everything.", f("Can she?", "Can she, though?", "We'll find out."), k("Trust Hesk.", "Trust Hesk.", "Always.")],
], [["An hour. She said an hour. It's been fifty minutes. She's swearing a lot. That's how you know it's working.", f("Ten minutes.", "Ten minutes, then.", "Nine.", rg(1)), b("Pack.", "Pack, then.", "Packing.")]]);

// ======================= the Dusk Hollows =======================
L('zh1', [
  ["Pell went out to the shelf. Two breaths in, he panicked. Now he's clinging to a rock and won't let go. He's not hurt. He's frightened.", k("I'll get him.", "I'll get him.", "Slowly."), q('Breathe slow?', "How do you breathe slow?", "Count four in. Four out. Pretend you're asleep.")],
  ["The bell's air is precious. Don't waste it talking. Down here, talking's for later.", b("Later.", "Later, then.", "Good."), f("I talk a lot.", "I talk a lot.", "I noticed. Stop.")],
], [["Stubborn. Oona was right. You'll do well here. Stubborn people last longer under water.", k("Thank you.", "Thank you.", "Don't thank me. Breathe.", rg(1)), f("Stubborn.", "Very stubborn.", "Good.")]]);
L('zh2', [
  ["The great clams open at the turn of the tide. Inside, pearls. Big as fists. They glow. That's our light.", q('Something with teeth?', "What's guarding them?", "An eel. Long. Longer than the bell."), k("I'll come.", "I'll come down with you.", "Good.")],
  ["Take what we need. Not all. Never all. The clams have to make more, or we're in the dark next year.", b("Not all.", "Not all.", "Never all."), f("One for me?", "One for me?", "One. Small.")],
], [["She cried. Of course she cried. She's cried at every pearl for sixty years.", k("Good tears.", "Good tears.", "The best.", rg(2)), b("A year.", "A year of light.", "A year.")]]);
L('zh3', [
  ["The suits are ours. Bellglass brass. They took them off our dead. They wear them like coats.", h("Then they're ours again.", "Then we take them back.", "One day."), q('A woman in black?', "Who's the woman in black?", "Never seen her face. Never heard her name.")],
  ["Get the orders. Don't get seen. If she knows we know, she'll move. And she's hard enough to find standing still.", b("Not seen.", "Not seen.", "Not seen."), f("Black's slimming.", "Black's very slimming.", "Ha. Go.")],
], [["V. She signs with a letter. Like she's too important for a whole name.", f("Very rude.", "Very rude.", "Very.", rg(1)), b("V.", "Find V.", "We will.")]]);
L('zh4', [
  ["Three hundred years it's been glowing. Pretty. Divers say it sings. Then they swim toward it in their sleep and don't wake up.", q('In their sleep?', "They swim in their sleep?", "Four this year. My best."), h("Kill it.", "Kill the lure.", "Yes.")],
  ["Don't look at it for long. Count. Look away at five. Look back. Count again.", b("Count to five.", "Count to five.", "Five."), k("For the four.", "For the four.", "For them.")],
], [["Four I can tell to sleep easy. Wherever they are. That's a kind of light too.", k("It is.", "It is.", "It is.", rg(2)), b("Dark now.", "It's dark now.", "Dark.")]]);
L('zh5', [
  ["Every pearl the divers ever brought up. Three generations. The Covenant are feeding them to something. Out east, it's getting brighter.", q('Brighter?', "What's getting brighter?", "I don't know. I don't like it."), h("Kill it.", "Kill what eats them.", "Yes.")],
  ["Bring back what pearls you can. Some of them have names. My husband's first. My daughter's.", k("I'll look for them.", "I'll look for them.", "Thank you."), b("All I can.", "All I can carry.", "Thank you.")],
], [["Morrow. I knew him. He drowned. I went to his wake. He's down there wearing our brass.", k("I'm sorry.", "I'm sorry.", "So am I.", rg(2)), b("Not drowned.", "He wasn't drowned.", "No. Worse.")]]);
L('zh6', [
  ["He's half-drowned, half-mad. He keeps saying the same things. 'Light it. Light it. They'll see.' You should hear it all.", q('Who\'ll see?', "Who'll see?", "He says the makers."), b("I'll listen.", "I'll listen.", "All of it.")],
  ["He's young. Younger than me. He thinks he did a good thing. Don't hit him.", k("I won't.", "I won't.", "Thank you."), h("Not unless he swims.", "Not unless he swims for it.", "Fair.")],
], [["A door with a light on. My grandmother said it. I thought it was a fairy story. It's a warning. It's always been a warning.", k("She knew.", "She knew.", "She knew.", rg(2)), b("Don't light it.", "Then we don't light it.", "Ever.")]]);
L('zh7', [
  ["Vesh runs the Lamphouse. Valves, lenses, pumps. He was a Bellglass engineer. Our best. She took him first.", q('Took him how?', "How did she take him?", "She talked to him. That's all. She talked."), h("Stop him.", "Stop him.", "Stop him.")],
  ["Smash the valves if you can't stop him. No oil, no lamp. No lamp, no Vesper.", b("The valves.", "The valves.", "The valves."), k("Bring him back?", "Can I bring him back?", "If he'll come.")],
], [["He said you'd light it for them. Mad. Isn't he? Tell me he's mad.", b("He's mad.", "He's mad.", "Thank you.", rg(1)), k("We'll see.", "We'll see.", "...We'll see.")]]);
L('zh8', [
  ["She's at the bottom of everything. Where the Lamp is. Her people are singing it awake. The whole bell can hear it. The children hum it.", q('The children?', "The children hum it?", "In their sleep. I'm frightened, Lamplighter."), h("Stop the singing.", "Stop the singing.", "Stop it.")],
  ["Twenty-four of you. Every diver who can still swim is coming. Some of them shouldn't.", k("Let them.", "Let them come.", "I'll let them."), b("Twenty-four.", "Twenty-four.", "Twenty-four.")],
], [["Something moved in the sky. When it fired. I saw it. I'll never stop seeing it.", k("Sleep.", "Try to sleep.", "I'll try.", rg(2)), b("It's dark now.", "It's dark now.", "Too late.")]]);
L('zh9', [
  ["Something moved. Then fell. East. Burning. Over the shore. The Covenant are already walking toward it, singing.", q('The makers?', "Is it the makers?", "That's what they think. I don't."), b("Show me.", "Show me where.", "East.")],
  ["Mira's sent for Ammara. She knows the sky. She's met the makers. Tell her what you saw.", k("I'll tell her.", "I'll tell her.", "Everything."), f("Big and burning.", "Big and burning.", "That's about it.")],
], [["She'll meet you where it fell. She said not to touch anything. I said you would. She said she knew.", f("I'll touch it.", "I'll touch everything.", "Of course.", rg(1)), b("Where it fell.", "Where it fell.", "East.")]]);

// ======================= Starfall =======================
L('zs1', [
  ["Drones. Small. Fast. Flying out of the crater in a line. I want to know where they go.", q('Where do they go?', "Where do you think they go?", "Somewhere they're expected."), b("Follow one.", "Follow one.", "Follow one.")],
  ["Don't shoot it. Not yet. Let it lead you. Then shoot it.", h("Then shoot it.", "Then shoot it.", "Then shoot it."), k("Patience.", "Patience.", "Patience.")],
], [["A map. Of every lamp. They've been counting us. How many. How bright. Where.", h("Burn the map.", "Burn the map.", "Already did.", rg(1)), b("Counting.", "Counting us.", "Counting.")]]);
L('zs2', [
  ["I take things apart. It's what I do. Sorrel says one day I'll take apart the wrong thing. Today might be that day.", f("Exciting.", "Exciting.", "Isn't it?"), q('What is it?', "What do you think it is?", "Ask me in an hour.")],
  ["Drones keep coming. They don't like me touching it. Keep them off. I'll be quick. I'm never quick.", b("Keep them off.", "Keep them off.", "Good."), h("Let them come.", "Let them come.", "Ha.")],
], [["A lamp. A ship to carry a lamp. Across the stars. For what? Who carries a lamp that far?", q('Who?', "Who'd do that?", "Someone looking for something.", rg(1)), k("We'll find out.", "We'll find out.", "We will.")]]);
L('zs3', [
  ["I've stood in a room with the makers. They're tall, quiet, sad. This is none of those things. This is hungry.", q('What is it, then?', "What is it, then?", "Look at what it left. Tell me."), b("I'll look.", "I'll look.", "Look close.")],
  ["The Covenant are praying to it. They're kneeling at the edge of the crater. They don't know what they're kneeling to.", k("Tell them.", "Somebody should tell them.", "They won't listen."), h("They'll learn.", "They'll learn.", "Too late.")],
], [["Star-Eaters. Older than the Starwrights. The Starwrights made Vhorun to be like them. Small. Hungry.", b("Older.", "Older and hungrier.", "Much.", rg(1)), k("Breathe.", "Breathe, Ammara.", "I'm trying.")]]);
L('zs4', [
  ["Three hundred miles. Singing. My feet bled. I didn't mind. I thought I was going to meet God.", k("Brave.", "That was brave.", "Was it?"), q('And now?', "And now?", "Now I'm looking at it. And it's looking back.")],
  ["Vesper said they'd be like us. Only brighter. That doesn't look like us. Does it?", b("No.", "No. It doesn't.", "...No."), k("Not like you.", "It's not like you.", "Thank you.")],
], [["I don't want you to be right. I think you're right. I don't know what to do with that.", k("Light a lamp.", "Light a lamp with us.", "...Could I?", rg(3)), b("Think on it.", "Think on it.", "I will.")]]);
L('zs5', [
  ["The hull grew a scab where it split. Sorrel calls it the Breach. It reaches out at night and takes a sentry.", q('One at a time?', "One at a time?", "Every night. Like it's counting too."), h("Kill it.", "Kill it.", "Kill it.")],
  ["Cut it out. Sorrel says if it bleeds, we'll know what's inside. I say we already know. Light.", b("Cut it out.", "Cut it out.", "Cut it out."), f("Light blood.", "It bleeds light?", "Probably. Stand back.")],
], [["Healing. The whole wreck's healing. We pulled the scab and now it's healing. Ships shouldn't heal.", b("Then hurry.", "Then we hurry.", "We'd better.", rg(1)), f("Good ship.", "It's a good ship.", "Don't say that.")]]);
L('zs6', [
  ["It sings at the sky. The same song. Day and night. Halden's writing it down. He hasn't slept in four days.", q('What does it sing?', "What's it singing?", "That's what he's trying to work out."), h("Silence it.", "Silence it.", "Silence it.")],
  ["The Covenant sing along. They don't know the words. They just like the tune.", f("Catchy.", "Catchy tune?", "Horribly."), b("Up the spire.", "Up the spire.", "Up.")],
], [["Quiet. I can hear myself think. I don't like what I'm thinking. I'll tell you when I'm sure.", k("Sleep first.", "Sleep first.", "After.", rg(1)), b("Tell me.", "Tell me when you're sure.", "I will.")]]);
L('zs7', [
  ["Three words. 'Found one. Lit. Come.' It's been saying it since it fell. Into the sky. To something.", q('To what?', "To what?", "Something that's coming."), b("Halden knows more.", "Halden knows more?", "Halden knows all of it.")],
  ["The Starwrights hid the world. Not from us. From that. And we've been lighting it up like a festival.", k("We didn't know.", "We didn't know.", "No. Vesper did."), h("Then we stop.", "Then we stop it coming.", "How?")],
], [["Come and what? I don't know. Nobody knows. The sky's bigger than it was last week.", k("Hold on.", "Hold on.", "I am.", rg(1)), b("Find out.", "We'll find out.", "We will.")]]);
L('zs8', [
  ["Through the tail. Into the body. There's a heart in there. It beats light. Every beat, a word in the song.", q('A heart?', "A ship with a heart?", "Alive. Mostly. Somewhat."), h("Stop it.", "Stop it.", "Stop it.")],
  ["It's warm in there. Very warm. Don't touch the walls. They'll remember your hands.", b("No touching.", "No touching.", "None."), f("Warm and alive.", "Warm and alive. Lovely.", "Not lovely.")],
], [["The head. Still sending. From the head. The heart was only half of it.", h("Then the head.", "Then the head.", "Then the head.", rg(1)), b("Halden's right.", "Halden's right again.", "Always.")]]);
L('zs9', [
  ["It's sending everything. Everything it saw. Every lamp. Every face. Kill it before it's done.", q('How long?', "How long have we got?", "Halden says a day. Less."), h("Less, then.", "Less, then.", "Less.")],
  ["Twenty-four of you. The whole Legion at the crater's edge. The Covenant are watching, singing. Ignore them.", b("Ignore them.", "Ignore them.", "Ignore them."), k("Twenty-four.", "Twenty-four.", "Twenty-four.")],
], [["That violet light. In the sky. That wasn't there last week. Halden's crying. He doesn't cry.", k("Hold him.", "Hold him.", "I am.", rg(2)), b("Violet.", "Violet.", "Violet.")]]);
L('zs10', [
  ["They hid the world once. Maybe they can again. East, past the scar. The Makers' Forge. Where they made things.", q('Will they help?', "Will they help us?", "One of them stayed. The one who looked back."), b("East.", "East, then.", "East.")],
  ["Crane's coming. Of course Crane's coming. He wants to see where they made things. He'll touch everything.", f("Everything.", "He'll touch everything.", "Everything."), k("Bring him.", "Bring him.", "I have no choice.")],
], [["I'll talk to the one who stayed. You'll listen. Crane will touch things. That's the plan.", f("Good plan.", "A good plan.", "It's our plan.", rg(1)), b("East.", "East.", "East.")]]);

// ======================= the Makers' Forge =======================
L('zf1', [
  ["I am the seventh of seven. The others went home. Someone had to stay and say sorry. I drew the short straw. Or the long one. It depends how you count.", q('Sorry for what?', "Sorry for what?", "For him. For Vhorun. We made him."), k("You stayed.", "You stayed.", "I stayed.")],
  ["Ask me anything. I will answer. Some answers will be very old. Some will be very bad.", b("All of it.", "All of it, then.", "All of it."), h("Bad ones first.", "Bad ones first.", "Brave.")],
], [["The Forge will make anything we ask. That is the danger. It never asks why.", b("Then we ask why.", "Then we ask why.", "Every time.", rg(2)), k("You ask now.", "You ask why now.", "I learned. Slowly.")]]);
L('zf2', [
  ["TWO UNITS. CAGED. SPECIMENS PUT THEM THERE. UNIT NINE DOES NOT KNOW WHY SPECIMENS WOULD DO THAT. UNIT NINE IS... THE WORD IS UPSET.", k("I'll get them.", "I'll get them out.", "UNIT NINE THANKS YOU."), q('Specimens?', "What are the specimens?", "THINGS THE MAKERS GREW. TO SEE IF THEY COULD.")],
  ["UNIT NINE WOULD GO ITSELF. UNIT NINE IS NOT BUILT FOR FIGHTING. UNIT NINE IS BUILT FOR SWEEPING.", f("Sweep after.", "You sweep after.", "UNIT NINE WILL."), b("Leave it to me.", "Leave it to me.", "UNIT NINE WILL.")],
], [["UNIT NINE HAS NEVER BEEN GRATEFUL BEFORE. UNIT NINE IS NOT SURE IT IS DOING IT RIGHT.", k("You're doing it right.", "You're doing it right.", "UNIT NINE IS LOGGING THAT.", rg(2)), f("Very grateful.", "You look very grateful.", "UNIT NINE HAS NO FACE.")]]);
L('zf3', [
  ["The consoles wake in order. First built, first woken. Seventh won't tell me the order. Says I should work it out. I think she's testing me.", q('Is she?', "Is she testing you?", "She's testing everyone. She's ten thousand years old. What else is there to do?"), b("I'll work it out.", "I'll work it out.", "Faster than me, I hope.")],
  ["Ten thousand years of making. I want to know everything. I want to know nothing. Both. I'm an engineer.", f("Both.", "Both. Got it.", "Exactly."), k("We'll find out.", "We'll find out.", "We will.")],
], [["Lamps. Ten thousand years of lamps. They built a whole Forge to make light. And Vhorun. Who ate light. Why?", q('Why?', "Why, do you think?", "Ask Seventh. I'm too scared.", rg(1)), b("Ask her.", "Ask her.", "You ask her.")]]);
L('zf4', [
  ["You think the Great Lamp lights the world. It does not. It hides it. It burns outward, so bright that nothing out there can see past it to you.", q('Hide from what?', "Hide from what?", "From things like the scout's makers."), b("And it's dimming.", "And it's dimming.", "It is.")],
  ["The Covenant want to turn the key. To open the curtain. To let the makers see. They think the makers are us. They are not us.", h("Then they don't turn it.", "Then they don't turn it.", "No."), k("You hid us.", "You hid us.", "We hid you. It was the least we could do.")],
], [["A wick from the Forge. The Covenant's key. Then the Lamp. It can be relit. It must be.", b("It will be.", "It will be.", "It will.", rg(2)), k("Thank you.", "Thank you, Seventh.", "Thank me after.")]]);
L('zf5', [
  ["SPECIMEN THREE HUNDRED. THE BIGGEST. THE MAKERS STOPPED AT THREE HUNDRED. UNIT NINE DOES NOT KNOW WHY.", q('Why stop?', "Why did they stop?", "UNIT NINE THINKS SPECIMEN THREE HUNDRED ASKED THEM TO."), h("Put it down.", "Put it down.", "UNIT NINE AGREES.")],
  ["THE COVENANT ARE FEEDING IT LIGHT. IT IS GROWING. UNIT NINE HAS SWEPT AROUND IT FOR NINE THOUSAND YEARS. IT IS VERY LARGE NOW.", b("Large's fine.", "Large is fine.", "UNIT NINE HOPES."), k("I'll be quick.", "I'll be quick.", "UNIT NINE THANKS YOU.")],
], [["UNIT NINE WILL SWEEP THE HALLS. UNIT NINE HAS ALWAYS SWEPT THE HALLS. UNIT NINE WILL SWEEP THEM MORE CAREFULLY NOW.", k("Carefully.", "Carefully.", "CAREFULLY.", rg(2)), b("Retired.", "Retired.", "RETIRED.")]]);
L('zf6', [
  ["The hammer's the size of a barn. It's hitting something on the anvil. Every stroke, the Gate shakes. The Legion's been awake for a week.", q('Hitting what?', "What's it hitting?", "Can't see. Don't want to."), h("Break it.", "Break it.", "Break it.")],
  ["The Covenant hold the Terraces. Lots of them. Singing, of course. They're always singing. I'm going to hate singing for the rest of my life.", f("Me too.", "Me too.", "Good."), b("Up the Terraces.", "Up the Terraces.", "Up.")],
], [["Half the Legion's asleep. The other half's watching them sleep. I'm watching both. Somebody has to.", k("Sleep too.", "Sleep too.", "Later.", rg(1)), b("Quiet.", "Quiet.", "Quiet.")]]);
L('zf7', [
  ["We grew him in a tank no bigger than a house. He was small, once. He had eyes like a lamp. We were so proud.", k("I'm sorry.", "I'm sorry.", "Do not be sorry for us."), q('A key?', "They're growing a key?", "A key to the curtain. Four hundred and thirteenth of its kind.")],
  ["The Cradle-Mind is gentle. It does what it's asked. It was asked to grow something terrible. It does not know the difference.", b("Put it to sleep.", "Put it to sleep.", "Gently."), h("Stop it.", "Stop it.", "Stop it.")],
], [["The key walked out. It climbed to the Anvil. It is being finished there. We are one step behind. We are always one step behind.", h("Then we run.", "Then we run.", "Then we run.", rg(1)), b("The Anvil.", "The Anvil, then.", "The Anvil.")]]);
L('zf8', [
  ["Twelve of you. The key is being finished. When it is finished, it walks. It will not stop walking until it reaches the Lamp.", q('What happens then?', "What happens if it reaches the Lamp?", "It turns. The curtain opens. They see."), h("It won't walk.", "It won't walk.", "Good.")],
  ["Break it on the Anvil. Then bring me its heart. I will need it. I will need it more than anything.", b("Its heart.", "Its heart.", "Its heart."), k("Twelve.", "Twelve of us.", "Twelve.")],
], [["Still warm. Thank you. This is the most important thing anyone has ever handed me. I mean that. I am very old.", k("Keep it safe.", "Keep it safe.", "I will.", rg(3)), b("Make the wick.", "Make the wick.", "Watch me.")]]);
L('zf9', [
  ["Stand there. Do not touch anything. Do not let Crane touch anything. Hold his hand if you must.", f("Hold Crane's hand.", "I'll hold Crane's hand.", "Hold it tight."), q('What happens?', "What will I see?", "You will see me make a wick. Then you will understand why it matters.")],
  ["A wick from the heart of a key. When it burns, the curtain will be whole again. Brighter than we ever made it.", k("Show me.", "Show me.", "Watch."), b("Then south.", "Then south.", "South.")],
], [["South. Through the door. The Lamp is at the end of the road. Vesper will be there. She always is.", h("So will I.", "So will I.", "So will you.", rg(2)), b("South.", "South.", "South.")]]);

// ======================= the Great Lamp =======================
L('zg3', [
  ["The Wick burns at the foot of the Lamp. If it goes out, we've nothing to light it with. The Covenant know that.", q('How many?', "How many are coming?", "All of them. Singing."), h("Let them.", "Let them come.", "Ha.")],
  ["The Legion will hold the line. You hold the Wick. If anyone touches it, they lose the hand.", b("The Wick.", "The Wick.", "The Wick."), k("Hold the line.", "Hold the line.", "We will.")],
], [["We held. They sang all night. We held anyway. I'm going to sleep for a week.", k("Sleep.", "Sleep.", "Later.", rg(1)), b("We hold.", "We hold.", "We hold.")]]);
L('zg4', [
  ["It is a piece of the Remnant. It wrapped itself round the stair. It eats a step at a time. It is slow. It is patient.", q('How many steps?', "How many steps left?", "Half. It is halfway."), h("No more steps.", "No more steps.", "Good.")],
  ["At the top is the glass. If it reaches the glass, it eats the light. The light we are relighting.", b("Kill it.", "Kill it.", "Kill it."), k("Halfway.", "Halfway, then.", "Halfway.")],
], [["Halfway lit. The rest is waiting at the top. All of it. Waiting for us.", b("Then the top.", "Then the top.", "Then the top.", rg(1)), k("Rest first.", "Rest first.", "Briefly.")]]);
L('zg1', [
  ["Pip pushed the cart half the way. Don't tell Hesk. Hesk pushed it the other half. Don't tell Pip.", f("I won't tell.", "I won't tell either of them.", "Good."), q('All the way?', "You walked all the way?", "Every step. My knee's gone. I'll get a new one.")],
  ["The Lamp's still burning. Dim. But burning. The Covenant are at its foot, singing. Stand with me. I want to see it.", k("I'll stand.", "I'll stand with you.", "Thank you."), b("Let's see it.", "Let's see it.", "Let's.")],
], [["The end of the road. I thought it'd look different. I thought there'd be a sign. 'You made it.' Something.", f("I'll make a sign.", "I'll make you a sign.", "Make it ugly.", rg(2)), k("You made it.", "You made it.", "We made it.")]]);
L('zg2', [
  ["Forty-one keepers. Forty-one lamps. One each, round the foot. The Covenant snuffed them all in one night. Most of the keepers walked off singing.", q('Most?', "Most of them?", "Thirty-eight. Bryn went into the Throat. I stayed."), k("Light them.", "Let's light them.", "One at a time.")],
  ["If a keeper sees their lamp lit, they might come back. Might. I'd like at least one to come back.", b("At least one.", "At least one.", "One."), k("They'll come.", "They'll come.", "I hope.")],
], [["Five. Five came back. They stood at their lamps and cried. I cried. Everyone cried. It's a lot of crying for a lighthouse.", k("Good crying.", "Good crying.", "The best.", rg(2)), f("Five.", "Five's good.", "Five's wonderful.")]]);
L('zg5', [
  ["The Wickworks. Every wick for the Lamp, braided by hand. Thick as your arm. And something's eating them. Like noodles. Slurping.", f("Noodles.", "Noodles.", "Don't."), q('Like noodles?', "Really like noodles?", "Slurping. I heard it.")],
  ["Kill it. Then let me in there. I've waited my whole life to see the Wickworks. I'm not letting a noodle-eater stop me.", b("Kill it.", "Kill it.", "Kill it."), k("Then you go in.", "Then you go in.", "Then I go in.")],
], [["Look at them. Look at the braid. Ten thousand years and still tight. I'm never making a wick again. I'm just going to look at these.", f("Make one.", "Make one anyway.", "...Fine. One.", rg(2)), k("Beautiful.", "They're beautiful.", "They are.")]]);
L('zg6', [
  ["He's one of Vesper's heralds. Young. Talks like a sermon. He says she'll turn the key at dawn. He says something will come.", q('What will come?', "What does he say will come?", "Wonderful things. Wonderful, wonderful things."), b("I'll listen.", "I'll listen.", "Brace yourself.")],
  ["Don't argue with him. He likes arguing. It makes him feel chosen.", k("No arguing.", "No arguing.", "Good."), h("Just listen.", "Just listen.", "Just listen.")],
], [["She's not entirely wrong. Something will come. It won't be us. It won't lift anyone up. It will eat.", b("Then it doesn't come.", "Then it doesn't come.", "It doesn't come.", rg(1)), k("Dawn, then.", "Dawn, then.", "Dawn.")]]);
L('zg7', [
  ["The Throat goes up inside the tower. The keepers climbed it to reach the glass. Lysander's climbing it now, with half the Covenant.", q('Lysander?', "Who's Lysander?", "Vesper's Hand. Her right hand. He does what she can't."), h("Stop him.", "Stop him.", "Stop him.")],
  ["Bryn went up there. Our keeper. Months ago. With a sword. If you find him... tell me. Don't tell me how.", k("I'll tell you.", "I'll tell you. Not how.", "Thank you."), b("Up.", "Up, then.", "Up.")],
], [["Thank you for telling me. Thank you for not telling me how. The Throat's clear. I'll climb it tomorrow. Myself.", k("Take your time.", "Take your time.", "I will.", rg(2)), b("Clear.", "Clear.", "Clear.")]]);
L('zg8', [
  ["Everyone's here. Everyone. The Legion, the divers, Seventh, Unit Nine, Wenna, the giants at the bottom, Pip with his ugly lamp.", k("Everyone.", "Everyone.", "Everyone."), q('Vesper?', "Where's Vesper?", "At the top. With the key. Waiting for dawn.")],
  ["Hesk says if you fall, she'll catch you. She can't catch you. She's tiny. She says it anyway.", f("Tell her thanks.", "Tell her thanks.", "She knows."), h("I won't fall.", "I won't fall.", "Good.")],
], [["Look at it. Look at the sky. Whole. Brighter. Pip's crying. Hesk's crying. I'm not crying. I am.", k("Cry.", "Cry.", "I am.", rg(3)), b("Lit.", "Lit.", "Lit.")]]);
L('zg9', [
  ["Say something. At the end. People always say something. I don't know what to say. You say it.", k("There's work.", "There's work to do.", "There always is."), q('Is it the end?', "Is it the end?", "Of this. Not of lamps.")],
  ["Everybody's looking at you. I'm sorry. Say it short. Hesk doesn't do long.", b("Short.", "Short, then.", "Short."), f("Lamps. Hooray.", "Lamps. Hooray.", "...That'll do.")],
], [["There are older makers. The scout's makers. We borrowed from them, once. They'll want it back. One day.", h("Let them ask.", "Let them ask.", "Let them.", rg(2)), k("One day.", "One day.", "Not today.")]]);

// ======================= Corrandel by Night =======================
L('zc1', [
  ["Every night, every lamp. Out by midnight. Tobin lights them at dusk. By the time he's walked his round, the first are out again.", q('Who\'s doing it?', "Who's putting them out?", "People. Ordinary people. On ladders. With snuffers."), k("I'll help.", "I'll help.", "We need it.")],
  ["They call themselves the Dimmed. They're bakers, clerks. They stare at the moon. Then they climb.", b("Stop them.", "Stop them.", "Gently. They're ours."), h("Ladders down.", "Ladders down.", "Ha.")],
], [["Eleven thousand and forty lamps. Tobin counted. We wanted lamps that needed lighting. Be careful what you wish for.", f("Very careful.", "Very careful.", "Very.", rg(1)), k("We'll light them.", "We'll light them.", "All of them.")]]);
L('zc2', [
  ["Forty streets. Same lamps. Thirty years. They follow me now. Two of them. Behind me. Putting them out as I go.", q('Why follow you?', "Why follow you?", "To show me. That's what they say. To show me it's no use."), k("It's use.", "It's use.", "Thank you.")],
  ["Walk behind me. Watch the ladders. They're not fighters. They're just stubborn.", b("Behind you.", "Behind you.", "Good."), f("So are you.", "So are you.", "Thirty years stubborn.")],
], [["The whole lower city. Lit. First time in a month. I'll be insufferable. I've earned it.", f("Insufferable.", "Be insufferable.", "I will.", rg(2)), k("Thirty years.", "Thirty years earned.", "Thirty-one.")]]);
L('zc3', [
  ["They keep the stolen oil in a yard. By the river. Barrels and barrels. Guarded by the angry ones.", q('The angry ones?', "There are angry ones?", "Most of them are sad. Some are angry. Bring the angry ones to me."), h("Loud.", "Loud, then.", "Very loud.")],
  ["I want the oil back. Every drop. The Regent can pay for the carts.", b("Every drop.", "Every drop.", "Every drop."), f("Send her the bill.", "Send her the bill.", "Already have.")],
], [["The Regent will hear about it. From the palace. I'll make sure she hears it twice.", h("Three times.", "Three times.", "Ha.", rg(1)), b("Back.", "The oil's back.", "Back.")]]);
L('zc4', [
  ["I was one of them. Six months. I know the sermons by heart. I'll not say them out loud. Read the book.", k("I'll read it.", "I'll read it.", "Don't believe it."), q('Why join?', "Why did you join?", "Don't ask me that.")],
  ["Grey robe. Snuffer on a cord. Look at the moon when they look at the moon. Look away when they look away.", b("Copy them.", "Copy them.", "Copy them."), f("Moon-gazing.", "Moon-gazing, then.", "Not too long.")],
], [["'The lender is coming to collect.' That's not a sermon. That's a debt notice. I didn't see it. I was looking at the moon.", k("You see it now.", "You see it now.", "I see it now.", rg(2)), b("Who's the lender?", "Who's the lender?", "I don't know.")]]);
L('zc5', [
  ["The Old Mint. Coin-furnaces. Still hot. They melt the brass and keep the flames. All of them. In one furnace. Burning very bright.", q('Why keep them?', "Why keep the flames?", "To send somewhere. That's my guess."), h("Put it out.", "Put it out.", "Put it out.")],
  ["The Lampmelt's what they call it. A thing in the furnace. Made of flames. It's angry.", b("Angry's fine.", "Angry's fine.", "Good."), f("Lampmelt.", "Lampmelt. Charming.", "Very.")],
], [["The Regent will want a receipt. For the brass. She always does. Write it. Make it long.", f("Very long.", "Very long.", "Good.", rg(1)), b("Out.", "Out.", "Out.")]]);
L('zc6', [
  ["Barrels. Every drop of oil from every lamp they've put out. Loaded on ships at night. Something big on the wharf watches the loading.", q('Something big?', "What's the something big?", "The Tallowman. He was a chandler. Now he's mostly wax."), h("Melt him.", "Melt him.", "Ha.")],
  ["Stop the ships if you can. If not, find where they're going.", b("Where.", "Where they're going.", "Where."), k("Ships first.", "Ships first.", "Ships first.")],
], [["Six ships. Gone. South. Full of our oil. I'm not laughing any more. Something wants our light. Not just the Dimmed.", k("We'll follow.", "We'll follow.", "We will.", rg(1)), b("South.", "South.", "South.")]]);
L('zc7', [
  ["The stencils. I painted them. When I was Dimmed. I painted them and never read them. Read them for me.", k("I'll read them.", "I'll read them.", "Thank you."), q('Didn\'t read them?', "You never read them?", "You don't read things, when you're Dimmed. You look at the moon.")],
  ["Somebody buys all the oil. Somebody in this city. Somebody important.", b("Find out who.", "Find out who.", "Find out."), h("Then them.", "Then them.", "Then them.")],
], [["The palace. The Regent's own steward. Under the palace. All of it.", h("The palace, then.", "The palace, then.", "Not yet. The Undercroft first.", rg(1)), k("I'm sorry.", "I'm sorry.", "Don't be. I painted them.")]]);
L('zc8', [
  ["Gloam kept the ledgers at the Mint. Every coin, every account. Now he keeps a ledger for the Dimmed. Every flame. Every lamp.", q('Why a ledger?', "Why does he keep a ledger?", "So the lender can collect. Everything owed."), h("Stop him.", "Stop him.", "Stop him.")],
  ["The Undercroft's under the old abbey. Candles everywhere, unlit. He likes the dark. He says it's honest.", b("Under the abbey.", "Under the abbey.", "Under."), f("Honest dark.", "Honest dark?", "That's what he says.")],
], [["The Seven will warm her. That's what the ledger says. The Fires go up the road to the Seven. Who's her?", q('Who?', "Who's 'her'?", "That's what I keep asking.", rg(1)), b("Up the road.", "Up the road, then.", "Up the road.")]]);
L('zc9', [
  ["They've been feeding the dark. In the cathedral. Lightless things, living in the nave. Grateful, the ledger says.", q('Grateful?', "The dark is grateful?", "Fed things are grateful. Until they're hungry again."), h("Drive them out.", "Drive them out.", "Out.")],
  ["Twelve of you. Every lamp in the Lower City will be lit tonight. Tobin's doing it himself. Every single one.", b("Twelve.", "Twelve.", "Twelve."), k("Tell Tobin.", "Tell Tobin thanks.", "He knows.")],
], [["Every street. All night. I walked them all. I didn't stop crying the whole way. Eleven thousand and forty.", k("Good walk.", "Good walk.", "The best.", rg(3)), f("Long walk.", "Long walk.", "Very.")]]);
L('zc10', [
  ["I'll keep Corrandel lit. That's what I'm for. But the ships went south. Something comes back on them. Something warm.", q('Warm?', "Something warm comes back?", "Fire. Real fire. Old fire."), b("South.", "South, then.", "South.")],
  ["The Ember Isles. The Kindled keep fires there. Have done for ten thousand years. Somebody's stealing them.", k("We'll help them.", "We'll help them.", "Do."), h("Stop the thieves.", "Stop the thieves.", "Stop them.")],
], [["Pip, you're staying with Sorrel. ...He'll sneak on a boat. I know he will. Watch for him.", f("Watch for Pip.", "Watch for Pip.", "Always.", rg(2)), k("I'll watch.", "I'll watch.", "Good.")]]);

// ======================= the Ember Isles =======================
L('ze1', [
  ["We keep fires. Ten thousand years. The Seven lit the first and gave it to us. Keep it lit, they said. We have.", q('Every one?', "Every fire?", "Every one. Until this spring."), k("I'm listening.", "I'm listening.", "Good.")],
  ["The Dimmed come on the high tide. They carry the fires off in iron pots. Like stealing a child.", h("Not any more.", "Not any more.", "Good."), b("Where do they take them?", "Where do they take them?", "North. Always north.")],
], [["The flames lean. All of them. North. Toward where the others went. They miss them. Fires miss each other.", k("We'll bring them back.", "We'll bring them back.", "I hope so.", rg(2)), b("North.", "North.", "North.")]]);
L('ze2', [
  ["Smothered fires sleep. Old ones don't die. Wake them in the right order and they remember who they are.", q('What order?', "What's the right order?", "Oldest first. The oldest knows the way."), b("Oldest first.", "Oldest first.", "Oldest first.")],
  ["Blow gently. Talk to them. I know it sounds mad. Talk to them anyway.", k("I'll talk.", "I'll talk to them.", "Thank you."), f("Hello, fire.", "Hello, fire.", "Like that. Exactly.")],
], [["Breathing. All of them. I've never heard anything so beautiful. Don't tell my mother I said that.", k("I won't.", "I won't tell.", "Good.", rg(2)), f("Beautiful.", "Beautiful.", "Isn't it?")]]);
L('ze3', [
  ["The bombard's older than my grandmother. I've never fired it. I'm a fisherman. I know how to gut a fish.", f("Same thing.", "Same thing, really.", "It's not."), q('Does it work?', "Does it work?", "Let's find out.")],
  ["Aim for the boats. Not the people. I'd rather they swam home than didn't.", k("The boats.", "The boats.", "Thank you."), h("The boats first.", "The boats first.", "...First.")],
], [["They turned round. Turned round! I'll fire it every night now. Just to watch them turn round.", f("Every night.", "Every night.", "Every night!", rg(2)), b("Turned round.", "They turned round.", "Ha!")]]);
L('ze4', [
  ["The tide's at the door. Gran's door. The lighthouse door. It's never been at the door. I'm fourteen. I'm not wrong.", k("You're not wrong.", "You're not wrong.", "Thank you!"), q('Higher every night?', "Higher every night?", "Every night. I marked it.")],
  ["Gran says it's the moon. Gran says the moon's always been the moon. I think the moon's different.", b("Let's look.", "Let's look.", "Bring the glass."), f("A different moon.", "A different moon?", "A bigger one.")],
], [["Somebody's helping. The moon. Somebody's pulling it closer. I knew it. I'm fourteen. I knew it.", k("You knew.", "You knew.", "I KNEW.", rg(2)), b("Somebody.", "Somebody's pulling it.", "Somebody.")]]);
L('ze5', [
  ["An iron lid. On a volcano. The Dimmed tried to put a lid on the Caldera. The Isles are shaking themselves to bits.", q('A lid?', "A lid on a volcano?", "A very big lid. Very stupid."), h("Off it comes.", "Off it comes.", "Off it comes.")],
  ["The heart's in the middle. Free it. Then run. It'll want to breathe. All at once.", b("Then run.", "Then run.", "Fast."), f("Running.", "I'm good at running.", "Be better.")],
], [["Breathing again. The ground's still. The smoke's going straight up. Not north. Straight up. Like it should.", k("Like it should.", "Like it should.", "Like it should.", rg(2)), b("Free.", "Free.", "Free.")]]);
L('ze6', [
  ["Hamm wouldn't leave his pit. When the tide came, he stayed. Now he keeps it underwater. He doesn't know he's drowned.", k("Gently.", "Gently.", "Please."), q('He taught you?', "You knew him?", "He taught me to gut a fish. Badly.")],
  ["Tell him the fire's safe. Tell him I'm keeping it. Then let him rest.", b("I'll tell him.", "I'll tell him.", "Thank you."), k("Rest.", "Let him rest.", "Let him rest.")],
], [["I'll cook something for him. Raw. He'd hate that. He'd laugh. That's what I want. Him laughing somewhere.", k("He's laughing.", "He's laughing somewhere.", "I hope.", rg(3)), f("Raw.", "Raw fish.", "His least favourite.")]]);
L('ze7', [
  ["The pots have a mark on the lid. I've seen it with Gran's glass. One of them goes the same way every time. Follow it.", q('What mark?', "What's the mark?", "I can't see it properly. Something round."), b("Follow it.", "Follow it.", "Follow it.")],
  ["Don't let them see you. They'll throw it overboard. Fire hates water. I hate water. Well. I live in a lighthouse. Hate's a strong word.", f("Strong word.", "Strong word.", "Very."), k("Not seen.", "Not seen.", "Good.")],
], [["An eye. A closed eye. On the moon. I've seen it. On the moon. In the glass. It's the same eye.", k("Rest.", "Rest, Kettle.", "Can't.", rg(2)), b("The same eye.", "The same eye.", "The same.")]]);
L('ze8', [
  ["The temple. The first fire. Mother Cinder kept it. She let the Dimmed in. She thought they were pilgrims. They were.", q('Pilgrims?', "They were pilgrims?", "Pilgrims who take things home."), h("Stop the captain.", "Stop the captain.", "Stop her.")],
  ["Read the door when you're in there. The carving round it. I've never been allowed in. I'd like to know what it says.", k("I'll read it.", "I'll read it.", "Thank you."), b("The door.", "The door.", "The door.")],
], [["'She is so cold.' The captain said that. The carving says: 'The Seven lit this so she would sleep warm.' She.", q('Who\'s she?', "Who's she?", "I don't know. I'm frightened to know.", rg(1)), k("We'll find out.", "We'll find out.", "We will.")]]);
L('ze9', [
  ["The real First Fire. Under the sea-cliffs. The temple only has a spark of it. The Dimmed have a cage ready.", q('A cage?', "A cage for a fire?", "Iron. Glass. Very old. Starwright, Seventh says."), h("Turn them back.", "Turn them back.", "Back.")],
  ["It's under the sea. It's still burning. Don't ask how. Fire under the sea. It's the oldest thing I've ever believed in.", k("I believe it.", "I believe it.", "Good."), b("Down.", "Down, then.", "Down.")],
], [["I touched it. It didn't burn me. It knows Lamplighters. It knows us. Ten thousand years, and it knows us.", k("It does.", "It does.", "It does.", rg(3)), f("Didn't burn?", "It didn't burn you?", "Not even a little.")]]);
L('ze10', [
  ["Marrow's charts. Most fires went north. Some went east first. The Night Market. On the far shore. Only open at night.", q('A market?', "A market for fires?", "A market for everything."), b("East, then.", "East, then.", "East.")],
  ["Bring me something that glows. Anything. Something small. I'm keeping the lighthouse. Somebody's got to.", k("Something small.", "Something small. I promise.", "Promise!"), f("A big something.", "A big something.", "Small is fine!")],
], [["East. Gran's glass says there's lights over there. Thousands. Like a city made of lanterns.", k("I'll bring you one.", "I'll bring you one.", "You promised.", rg(2)), b("East.", "East.", "East.")]]);

// ======================= the Night Market =======================
L('zn1', [
  ["Rules of the Market. Don't buy anything you can't name. Don't owe anybody anything you can't pay. Don't eat the blue soup.", q('The blue soup?', "What's wrong with the blue soup?", "Nothing. That's the problem. It's too good."), b("No blue soup.", "No blue soup.", "Good.")],
  ["If you want the fires, you want the Broker. If you want the Broker, the Market has to owe you. If you want the Market to owe you, wait.", k("I'll wait.", "I'll wait.", "Good."), f("I'm bad at waiting.", "I'm bad at waiting.", "Then the Market will love you.")],
], [["Room at the back. No window. You'll thank me in the morning. If there is one.", f("If there is one.", "If there's a morning.", "There's always a morning. Somewhere.", rg(1)), k("Thank you.", "Thank you, Orlo.", "Don't thank me. Pay me.")]]);
L('zn2', [
  ["Stand by the stalls. Look like you're shopping. Something will happen. A pickpocket, a fire, a quarrel. Help. The Market notices.", q('Always?', "Something always happens?", "Every night. It's a market."), b("Help.", "Help, then.", "Help.")],
  ["Then the Market owes you. A favour. That's currency here. Better than gold.", k("A favour.", "A favour.", "A favour."), f("I'll spend it.", "I'll spend it wisely.", "Nobody does.")],
], [["The moth-lady says thank you. In the Market that's worth a door opening. Sabel's door.", h("Open it.", "Then open it.", "Soon.", rg(1)), b("A favour.", "One favour.", "One.")]]);
L('zn3', [
  ["Varn collects. He's not cruel. He's just very good at his job. He takes a lamp a night. I've four left.", q('Four?', "Only four left?", "Four. And a stall. And the fountain, apparently."), k("I'll talk to him.", "I'll talk to him.", "Talk first.")],
  ["If talking doesn't work... I don't want him hurt. He's got a family. Everyone in the Market's got a family.", k("Not hurt.", "Not hurt.", "Thank you."), b("Talk, then.", "Talk, then.", "Talk.")],
], [["Next month is next month. Tonight I've got lamps. Tonight I'm selling them. Buy one?", k("I'll buy one.", "I'll buy one.", "Bless you!", rg(2)), f("Next month.", "Next month.", "Next month!")]]);
L('zn4', [
  ["She dreams. Up there. Silver. We feel her dreaming in the day, under our eyelids. A great quiet.", q('The moon?', "The moon dreams?", "The Mother dreams. The moon is where she sleeps."), k("I'll learn.", "I'll learn her.", "Good.")],
  ["The shrines are her dreams, written down. In the order she dreamed them. Read them. Walk them.", b("In order.", "In order.", "In order."), f("Strange dreams?", "Strange dreams?", "All dreams are strange.")],
], [["This winter she dreams of light, and fears waking. We feel it. Under our eyelids. Hungry.", k("We'll keep her asleep.", "We'll keep her asleep.", "Can you?", rg(2)), b("Hungry.", "Hungry.", "Hungry.")]]);
L('zn5', [
  ["Under the stalls. Jars and jars. Lights in each one. The Broker sells them by the spoonful. A golem made of jars guards them.", q('Made of jars?', "A golem made of jars?", "Unsold jars. It's very proud."), h("Break it.", "Break it.", "Every jar.")],
  ["Every jar it carries is somebody's light. When it breaks, they go home. Most of them know the way.", k("Let them go home.", "Let them go home.", "Let them."), b("Break it.", "Break it.", "Break it.")],
], [["Eleven fires went home. Oona will feel it. She'll know. She'll cry. Everybody cries in this business.", k("Good crying.", "Good crying.", "The best.", rg(2)), b("Eleven.", "Eleven.", "Eleven.")]]);
L('zn6', [
  ["He walks north every night. In his sleep. Everyone who dreams his dream gets up and follows. Forty last night.", q('Where to?', "Where do they walk to?", "North. Toward the mountain."), k("Wake him.", "Wake him.", "Gently.")],
  ["Don't shake him. Sleepwalkers wake badly. Say his name. He's called Teln. He likes his name.", b("Teln.", "Teln.", "Teln."), f("Gently, Teln.", "Wakey, Teln.", "Not like that.")],
], [["She's turning over. That's what he said. Warm, and turning over, and nearly awake.", b("Nearly.", "Nearly.", "Nearly.", rg(1)), k("We'll stop it.", "We'll stop it.", "Please.")]]);
L('zn7', [
  ["The Dimmed buy here. They pay in our oil. They carry bills of sale. Get one. Wear a buyer's cloak and an oil-ring.", q('An oil-ring?', "What's an oil-ring?", "A ring with a drop of oil in it. Buyers wear them."), b("Cloak and ring.", "Cloak and ring.", "Cloak and ring.")],
  ["Don't haggle. Buyers who haggle are noticed. Pay what they ask. I'll pay you back.", f("No haggling.", "No haggling.", "None."), k("I'll pay.", "I'll pay.", "Good.")],
], [["Fire, oil, moth-silk. To the mountain. Whatever's up there is building something big.", h("Then we go up.", "Then we go up.", "Then we go up.", rg(1)), b("The mountain.", "The mountain.", "The mountain.")]]);
L('zn8', [
  ["She'll offer you a deal. She always does. It'll be a good deal. That's the trick.", q('What deal?', "What will she offer?", "Something you want. Something you think you'll never pay for."), b("I'll say no.", "I'll say no.", "Nobody says no.")],
  ["If she touches your hand, she's priced you. Keep your hands in your pockets.", f("Pockets.", "Pockets.", "Pockets."), k("Careful.", "I'll be careful.", "Careful's not enough. Pockets.")],
], [["You said no. To Sabel. The Market owes you more than ever now. Spend it wisely. Nobody does.", f("Spend it all.", "I'll spend it all.", "Of course you will.", rg(2)), b("No.", "No.", "No.")]]);
L('zn9', [
  ["Twelve people. A boy who fits through drains. A drain. A vault. Every light the Broker's ever kept. That's the plan.", q('Which boy?', "Which boy fits through drains?", "Guess."), f("Pip.", "Pip.", "Pip.")],
  ["We go in, we take everything, we come out. Simple. Heists are always simple. Until they aren't.", b("Simple.", "Simple, then.", "Simple."), k("Look after Pip.", "Look after Pip.", "Always.")],
], [["Best heist I've ever been on. And I've been on some heists. Pip's wet. Pip's proud. Pip won't stop talking.", f("Let him talk.", "Let him talk.", "He's talking.", rg(2)), k("Good heist.", "Good heist.", "The best.")]]);
L('zn10', [
  ["North. The Dimmed went north. A wagon-train a mile long. Up the Steppe road. Through the giants' country.", q('The giants?', "What about the giants?", "Kind. Slow. Big. They won't like the wagons."), b("North.", "North, then.", "North.")],
  ["The Market owes you. I owe you. I'll arrange things. You'll have friends on the road. You won't know who.", k("Thank you.", "Thank you, Vesh.", "Don't. I'm arranging."), f("Mysterious.", "Very mysterious.", "It's the Market.")],
], [["The Market remembers everything. Except daylight. Go before it comes.", b("Before daylight.", "Before daylight.", "Go.", rg(1)), k("Goodbye.", "Goodbye, Vesh.", "Never goodbye. Later.")]]);

// ======================= the Giants' Steppe =======================
L('zp1', [
  ["We sing. Every night. The cold song. So she stays asleep. You do not know her yet. You will.", q('Who?', "Who stays asleep?", "Up there. Silver. Her."), k("I'll listen.", "I'll listen.", "Good.")],
  ["The small ones with fire came up our road. They drive our herds. They dig our dead. We did not know small ones did that.", h("They'll stop.", "They'll stop.", "Good."), b("Most don't.", "Most of us don't.", "Good. You are most.")],
], [["Pebble wants to hold you. I said no. Pebble said yes. Pebble is nine. Pebble usually wins.", f("Let Pebble.", "Let Pebble win.", "Carefully.", rg(2)), k("Friends.", "Friends.", "Friends.")]]);
L('zp2', [
  ["One calf. Small. Frightened. Out with the wolves. The herd will follow it home if it walks home.", q('Why follow a calf?', "Why follow a calf?", "Herds follow what they love. Calves are easy to love."), k("I'll bring it.", "I'll bring it.", "Gently.")],
  ["Do not carry it. Walk it. A calf that is carried does not teach the herd anything.", b("Walk it.", "Walk it home.", "Walk it."), f("Lead it on.", "I'll lead it on with a carrot.", "Calves love carrots.")],
], [["A good herder. Oggur says so. Oggur says that about nobody. Not even Oggur.", k("Thank him.", "Thank him.", "He knows.", rg(2)), f("High praise.", "High praise.", "Very.")]]);
L('zp3', [
  ["Every night. Wagons west. Fire in them. Iron boxes with glowing cracks. My riders won't go near. The horses scream.", q('West to where?', "West to where?", "The mountain. Always the mountain."), h("Break them.", "Break them.", "Good.")],
  ["Break the axles. A wagon with no axle is a very heavy box. They'll have to carry it. They won't.", b("Axles.", "Axles.", "Axles."), f("Heavy boxes.", "Very heavy boxes.", "Ha.")],
], [["My riders watch now. Every night. They're not afraid now. They saw you do it.", k("Brave riders.", "Brave riders.", "Now.", rg(2)), b("Watch.", "Watch the road.", "Always.")]]);
L('zp4', [
  ["We sing it cold. The song. Every night. For ten thousand years. So she stays asleep. This winter we cannot sing it cold enough.", q('Why not?', "Why can't you sing it cold enough?", "The fires. The small ones' fires. They warm her."), k("Teach me.", "Teach me.", "Listen first.")],
  ["Bring your weapon. Things come when we sing. Things that want her awake.", h("I'll bring it.", "I'll bring it.", "Good."), b("Things.", "Things, then.", "Things.")],
], [["You know most of it. The rest you'll learn when you need it. You will need it.", k("I'll be ready.", "I'll be ready.", "You will.", rg(2)), b("Most.", "Most of it.", "Most.")]]);
L('zp5', [
  ["They drive half the herd through at once. With fire on their tails. The calves can't keep their feet. The water takes them.", k("I'm sorry.", "I'm sorry for the calves.", "So am I."), q('Every night?', "Every night?", "Every night.")],
  ["Stop the big one at the front. The Stampede. It's mad with fire. If it stops, they all stop.", h("Stop it.", "Stop it.", "Stop it."), b("The front.", "The front.", "The front.")],
], [["It turned. Walked back up. They all followed. That is a herd. That is what a herd is.", k("A herd.", "A herd.", "A herd.", rg(2)), f("Good herd.", "Good herd.", "The best.")]]);
L('zp6', [
  ["Ulla. My grandmother's sister. She is in the Bonefield. They dug her up. They are burning her. For a month, they say.", k("I'm sorry.", "I'm sorry, Haldra.", "Put her back."), q('A month?', "Giant bones burn for a month?", "So they say. I did not ask.")],
  ["When you put her back, sing her song. All of it. I will teach you on the way. It is long. She was long.", b("All of it.", "All of it.", "All of it."), k("I'll sing.", "I'll sing it.", "Good.")],
], [["Until dawn. We sang until dawn. She would have liked that. She liked things done properly.", k("Properly.", "Properly.", "Properly.", rg(3)), b("Asleep.", "She's asleep.", "She's asleep.")]]);
L('zp7', [
  ["Two calves. Penned. With fire-pots ready. They'll tie them on tonight. Get them out before.", q('Why calves?', "Why calves?", "The herd follows calves. Fire calves make fire herds."), h("Out.", "Out, then.", "Out.")],
  ["The drovers carry whips. And dogs. The dogs are worse than the drovers.", b("Dogs first.", "Dogs first.", "Dogs first."), k("Gently with calves.", "Gently with the calves.", "Always.")],
], [["Listen. The mothers. They know. Listen to them.", k("Listening.", "I'm listening.", "Good.", rg(2)), f("Loud.", "Very loud.", "Very happy.")]]);
L('zp8', [
  ["Gorm. My cousin. He touched a fire to put it out. It would not let go. He is in their camp. They keep him for something.", q('For what?', "What do they keep him for?", "I do not know. I do not want to know."), k("I'll try.", "I'll try for Gorm.", "Try.")],
  ["Vane runs the camp. Brother Vane. He was kind once, they say. Small ones are kind until they are not.", h("Stop Vane.", "Stop Vane.", "Stop him."), b("Into the camp.", "Into the camp.", "Into the camp.")],
], [["To warm the egg. Vane said. Gorm was to warm the egg. Gorm was warm. Gorm was always warm.", k("I'm sorry.", "I'm sorry.", "You tried.", rg(3)), b("The egg.", "The egg.", "The egg.")]]);
L('zp9', [
  ["Every fire they've got left. In iron wagons. Pulled by giants gone mad. And a beast. Old Mountain. The oldest.", q('Old Mountain?', "Who's Old Mountain?", "The oldest beast on the Steppe. Older than Haldra's grandmother."), h("Stop the train.", "Stop the train.", "Stop it.")],
  ["Twenty-four. Every rider, every giant who can still sing. We go together.", b("Together.", "Together.", "Together."), k("Sing to him.", "We'll sing to Old Mountain.", "Yes.")],
], [["He lay down. In the road. Like a hill settling. We sang. He slept. The fires are coming home. In carts. Slowly.", k("Slowly's fine.", "Slowly's fine.", "Slowly.", rg(3)), b("Home.", "Home.", "Home.")]]);
L('zp10', [
  ["The Seven said: sing, and do not climb, and do not look through the glass. We never did. For ten thousand years.", q('Why not climb?', "Why not climb?", "They did not say. We did not ask."), b("We'll climb.", "We'll climb.", "You may. You are small.")],
  ["Seventh is here. She says she will go up. She says it is her house. I believe her.", k("Her house.", "Her house.", "Her house."), f("Small house?", "A small house?", "A very tall house.")],
], [["Pebble wants to come. Pebble cannot come. Pebble is crying. Bring Pebble something small from the top.", k("Something small.", "Something small.", "Thank you.", rg(2)), b("Up.", "Up.", "Up.")]]);

// ======================= the Observatory of the Seven =======================
L('zo1', [
  ["I came up for the glass. Best in the world. Then the Dimmed came. I hid in the Gatehouse. A month. With a notebook. And crackers.", q('A month?', "A month on crackers?", "And notes. Lots of notes."), k("You're safe.", "You're safe now.", "Am I? Good.")],
  ["They're pouring fire into the glass. All of it. All the fires from the Isles. Pointing it at the moon.", h("Turn it off.", "Turn it off.", "Yes! Yes."), b("Why the moon?", "Why point it at the moon?", "To warm it. To wake it.")],
], [["I'll write it all down. Every bit. Somebody should. History, you know.", f("Write me tall.", "Write me tall.", "I'll write you taller.", rg(1)), k("Write it.", "Write it.", "I will.")]]);
L('zo2', [
  ["We set lenses on every peak. So the great glass could see from many places. The Dimmed turned them all toward the moon.", q('Many places?', "Why many places?", "To see things that hide behind other things."), b("Set them back.", "Set them back.", "Yes.")],
  ["Turn them gently. They are old. They remember being turned. They are a little stiff.", k("Gently.", "Gently.", "Thank you."), f("Stiff lenses.", "Stiff old lenses.", "Like me.")],
], [["It's looking at the moon. It does not like what it sees. I do not either.", q('What does it see?', "What does it see?", "Ask me tomorrow.", rg(1)), b("Tomorrow.", "Tomorrow.", "Tomorrow.")]]);
L('zo3', [
  ["I light them. They put them out. I light them again. A month. I've got good at it. They've got good at it too.", q('Every night?', "Every night?", "Every night. It's a sort of conversation."), k("I'll come.", "I'll come with you.", "Thank you.")],
  ["Tonight they're waiting for me. On the Stair. A lot of them. More than usual.", h("Let them wait.", "Let them wait.", "Ha."), b("Up the Stair.", "Up the Stair.", "Up.")],
], [["Top to bottom. Lit. They'll put some out tomorrow. I'll light them again. That's the job. I like the job.", k("Good job.", "Good job.", "The best.", rg(2)), b("Again.", "Again tomorrow.", "Again.")]]);
L('zo4', [
  ["One line a night. Ten thousand years. Brass plates round the tower. 'Quiet tonight.' 'Quiet tonight.' Then, near the end, something else.", q('Something else?', "What else?", "Read it."), b("I'll read.", "I'll read.", "All of them.")],
  ["Who wrote the last one? That's what I want. The last line. Somebody wrote it recently. The brass is still bright.", k("I'll find it.", "I'll find it.", "Thank you."), f("Long read.", "Long read.", "Start at the end.")],
], [["She read them. She understood. And she kept going. That's what scares me.", b("Kept going.", "She kept going.", "She did.", rg(1)), k("Breathe.", "Breathe, Halden.", "I'm trying.")]]);
L('zo5', [
  ["The Focus is where all the little lenses meet the big one. The Kindlers pour fire in there. Something stands in the fire. Made of it.", q('Made of fire?', "Made of fire?", "Standing up. Walking."), h("Put it out.", "Put it out.", "Put it out.")],
  ["Don't look at the beam. I've been crying a month. I thought it was the wind. It was the beam.", b("Don't look.", "Don't look.", "Don't look."), k("Poor eyes.", "Poor eyes.", "Poor eyes.")],
], [["Half. The beam's half. You can look at it now without crying. I'm crying anyway. Different reason.", k("Good reason.", "Good reason.", "Good reason.", rg(2)), b("Half.", "Half.", "Half.")]]);
L('zo6', [
  ["The Clockheart counts nights. It always has. Quiet tonight, one. Quiet tonight, two. Now it's counting something else.", q('What?', "What's it counting?", "Down. I think it's counting down."), h("Stop it.", "Stop it.", "Stop it.")],
  ["Carefully. If it stops mid-count, I want to know where it stopped.", b("Where it stopped.", "Where it stopped.", "Where it stopped."), k("Carefully.", "Carefully.", "Carefully.")],
], [["Eleven. From ninety. Eleven left. Eleven what? Nights? Years? Minutes? I'd like to know.", h("We'll beat it.", "We'll beat it.", "We'd better.", rg(1)), b("Eleven.", "Eleven.", "Eleven.")]]);
L('zo7', [
  ["Every Kindler gets a letter. From her. The Matron. I had one. I burned it. I was ashamed.", q('What did it say?', "What did your letter say?", "That I was chosen. That I was warm. That she loved me."), k("You burned it.", "You burned it. That took courage.", "It took shame.")],
  ["Their letters are in a bundle in their camp. Get them. Unseen. If they know, they'll move.", b("Unseen.", "Unseen.", "Unseen."), f("Love letters.", "Love letters.", "Worse.")],
], [["Vesper. One of the Seven's own. That's who signs them. One of the Seven.", q('One of the Seven?', "One of the Seven?", "Ask Seventh. Ask her gently.", rg(1)), k("Gently.", "Gently.", "Gently.")]]);
L('zo8', [
  ["A brass model of the sky. It tracks one thing. Only one thing. The moon. Where she is. How close.", q('Why only the moon?', "Why only the moon?", "Because it was the only thing that mattered."), b("Stop it.", "Stop it.", "Stop it.")],
  ["The Keeper inside it is old. Simple. It does what it is told. Be kind to it. It was always literal.", k("Kind.", "Kind.", "Thank you."), h("Stop it anyway.", "Stop it anyway.", "Yes.")],
], [["'Is watch warm.' It asked that. No. Watch is cold. Watch must be cold. I should have told it. I should have been here.", k("You're here now.", "You're here now.", "I am.", rg(3)), b("Cold.", "Cold.", "Cold.")]]);
L('zo9', [
  ["Every Kindler. The Matron. The last of the fire. All pouring into the great glass. Pointed at the moon.", q('The Matron?', "Is the Matron Vesper?", "We'll see. At the top."), h("Put it out.", "Put it out.", "That's the whole job.")],
  ["Twenty-four. Everyone. The giants at the foot. Halden at the Gatehouse with his notebook. Me at the top.", b("Twenty-four.", "Twenty-four.", "Twenty-four."), k("Together.", "Together.", "Together.")],
], [["Pointing at nothing. At the dark. Every fire's coming down the mountain. Every one.", k("Every one.", "Every one.", "Every one.", rg(3)), q('Halden?', "What's Halden doing?", "Measuring. Urgently.")]]);
L('zo10', [
  ["Seven seats. We sat here every night, for a year. Looking up. Until we were sure it slept.", q('Which is yours?', "Which seat is yours?", "The last on the left."), k("I'll sit.", "I'll sit.", "Thank you.")],
  ["Pip will want to sit in one. Let him. Somebody should. They have been empty a long time.", f("Pip's seat.", "Pip's seat.", "Pip's seat."), b("Let him.", "Let him.", "Let him.")],
], [["Tomorrow I will tell you everything. In the Vale. Where Halden says the moon is closest. I need to see it first.", k("Tomorrow.", "Tomorrow.", "Tomorrow.", rg(2)), b("Everything.", "Everything.", "Everything.")]]);

// ======================= the Cracked Vale =======================
L('zv1', [
  ["I measured it with the beam on. Then with the beam off. It's closer either way. The beam was only making it faster.", q('How close?', "How close is it?", "A hand closer than last year. A finger closer than last week."), b("Keep measuring.", "Keep measuring.", "Every night.")],
  ["Seventh wants to come. She said she should have said something at the Forge. She looked very old when she said it.", k("Let her come.", "Let her come.", "She's coming."), h("She should've said.", "She should have said.", "She knows.")],
], [["West, then. New Hollin. There's a reeve there who'll want to know why her village fell in a hole.", b("We'll tell her.", "We'll tell her.", "Gently.", rg(1)), k("Gently.", "Gently.", "Gently.")]]);
L('zv4', [
  ["They fall burning. Little ones. They land and crack and something crawls out. I want four. Whole. Salted.", q('Why salted?', "Why salt them?", "Salt keeps them from going soft. I want to look inside."), b("Four.", "Four.", "Four.")],
  ["Don't let them bite. I don't know what they do when they bite. I'd rather not find out from you.", k("No biting.", "No biting.", "Thank you."), f("Salty grubs.", "Salty grubs.", "Don't eat them.")],
], [["Not from the moon. From inside it. Something inside it is shedding. Or hatching. Or both.", h("Then we stop it.", "Then we stop it.", "How?", rg(1)), b("Inside.", "Inside.", "Inside.")]]);
L('zv2', [
  ["Hollin. My village. Three hundred years old. Half of it's in the crack now. The chapel. The mill. My house.", k("I'm sorry.", "I'm sorry, Marta.", "Don't be sorry. Walk with me."), q('Your house?', "Your house fell in?", "With my bed in it. I liked that bed.")],
  ["I want to look. Once. Then I'll take my people south and never look again.", b("Once.", "Once, then.", "Once."), k("I'll walk you.", "I'll walk you there.", "Thank you.")],
], [["I've seen it. Only the spire. Sticking out of the dark like a finger. That's enough.", k("Enough.", "That's enough.", "Enough.", rg(2)), b("South.", "South, then.", "South.")]]);
L('zv3', [
  ["Silver in their eyes. They kill and don't eat. They drag it to the crack. Like an offering.", q('An offering?', "An offering to what?", "To whatever's in the crack."), h("Show me.", "Show me.", "Come.")],
  ["The Alpha leads them. Big. Grey. Silver eyes like coins. Kill the Alpha and the rest might remember they're wolves.", h("The Alpha.", "The Alpha first.", "Good."), k("Might.", "Might remember.", "Might.")],
], [["Something down there is eating. We'll have to go down, eventually. Not today. Today I'm going to sit.", k("Sit.", "Sit.", "Sitting.", rg(1)), b("Eventually.", "Eventually.", "Eventually.")]]);
L('zv5', [
  ["We found your world ten thousand years ago. Something was hunting it. A star-eater. Young. Hungry. We could not kill it.", q('So what did you do?', "So what did you do?", "We put it to sleep. And grew the moon round it. Like a pearl."), k("Go on.", "Go on.", "There is worse.")],
  ["It needed feeding. To stay asleep. So we made Vhorun. To eat your light. And feed it to the moon. Ten thousand years.", h("You fed it us.", "You fed it us.", "We fed it your light. Yes."), b("And now?", "And now?", "Now it is full.")],
], [["Full. And it wants to wake. And Vesper went up the beam. To help it. I am sorry. I will say it every day.", k("Say it once more.", "Say it once more. Then help.", "I am sorry. I will help.", rg(3)), b("Help, then.", "Help, then.", "I will.")]]);
L('zv6', [
  ["Every moonrise the sea comes. Across my fields. There was never a sea. Now my cows swim.", f("Swimming cows.", "Swimming cows.", "They hate it."), q('Moonsworn?', "Who are the Moonsworn?", "They wade out at moonrise. Singing. Arms up.")],
  ["The Moontide's in the middle. A thing made of water. Break it, the sea goes back.", h("Break it.", "Break it.", "Break it."), b("Back.", "Back, then.", "Back.")],
], [["Mud. My fields. Mud, but mine. I can farm mud. I've farmed worse. The cows are very relieved.", f("Dry cows.", "Dry cows.", "Dry cows!", rg(2)), k("Good.", "Good.", "Good.")]]);
L('zv7', [
  ["The silver at the bottom pulls up. Toward the moon. Like a hand. If it pulls hard enough, the Vale comes with it.", q('The whole Vale?', "The whole Vale?", "In time. Pieces first."), h("Break the heart.", "Break the heart.", "Yes.")],
  ["My instruments go mad down there. If yours go mad, come back up.", b("Come back.", "If they go mad, come back.", "Promise."), f("I don't have instruments.", "I don't have instruments.", "Then you'll be fine.")],
], [["A bit weaker. I'll take a bit. A bit is a lot, for a fault.", b("A bit.", "A bit.", "A bit.", rg(1)), k("Rest.", "Rest, Halden.", "Measure first.")]]);
L('zv8', [
  ["The lord went up on his roof to look at the moon. He came down listening. He hasn't stopped listening.", q('Listening to what?', "Listening to what?", "To it. To her. To what's dreaming."), b("Ask him.", "I'll ask him.", "He will not want to tell you.")],
  ["His Moonspeaker speaks for it now. Through him. The words are not his. Listen anyway. Then stop him.", k("Listen first.", "Listen first.", "Yes."), h("Then stop him.", "Then stop him.", "Then stop him.")],
], [["Dreaming about us. It is dreaming about us. That means it is closer to waking than I thought.", h("Then we're faster.", "Then we're faster.", "We must be.", rg(1)), b("Closer.", "Closer.", "Closer.")]]);
L('zv9', [
  ["It's reaching down. Into the Fault. Like a finger. Into our Vale. Halden saw it last night. He hasn't stopped shaking.", q('A finger?', "A real finger?", "Silver. Long. Feeling about."), h("Twelve.", "Twelve of us.", "Twelve.")],
  ["Hurt it. It's never been hurt. Let it learn this world bites back.", h("It'll learn.", "It'll learn.", "Good."), k("Gently?", "Gently?", "No. Not this time.")],
], [["Back up. Fast. Like a hand off a stove. And the moon shivered. I saw it. It felt that.", h("Good.", "Good.", "Good.", rg(2)), b("Shivered.", "Shivered.", "Shivered.")]]);
L('zv10', [
  ["The grubs fall thickest south. A hundred a night. More. All in one place. A hatchery, Halden thinks. Where it's warm.", q('Warm?', "Why warm?", "They like warm. So does she."), b("South.", "South, then.", "South.")],
  ["Pip wants to come. Pip can't come. Pip says he can. Pip is very persuasive for nine.", f("Let him.", "Let him come.", "No!"), k("Stay, Pip.", "Stay, Pip.", "He'll sneak.")],
], [["South. Pip's staying. Pip's standing very near the south road. In case.", f("In case.", "In case.", "Pip.", rg(2)), b("South.", "South.", "South.")]]);

// ======================= the Hatchery =======================
L('zt1', [
  ["They all land here. Every one. Something hatches every night and comes for the mine. The mine's warm. They like warm.", q('What hatches?', "What hatches?", "Grubs. Then bigger grubs. Then we run."), h("Not tonight.", "Not tonight.", "Not tonight.")],
  ["Hold the mine-mouth till dawn. My crew's inside. They'll work if they know you're there.", b("Till dawn.", "Till dawn.", "Till dawn."), k("They'll work.", "They'll work.", "They always work.")],
], [["My crew worked all night. With you at the door. First full shift in a month.", k("Good crew.", "Good crew.", "The best.", rg(2)), b("Dawn.", "Dawn.", "Dawn.")]]);
L('zt2', [
  ["Silver eggs. Warm. They hatch when you get close. Only blasting powder frightens them. Loud frightens them.", q('Loud?', "Just loud?", "They're babies. Babies hate loud."), f("I'm loud.", "I'm very loud.", "Then be loud.")],
  ["Plant the charge. Light the fuse. Run. Don't watch. You'll want to watch. Don't.", b("Don't watch.", "Don't watch.", "Don't."), h("Run.", "Run.", "Run.")],
], [["Three clutches. The ground's colder. Already. Science.", f("Loud science.", "Loud science.", "The best kind.", rg(1)), b("Colder.", "Colder.", "Colder.")]]);
L('zt3', [
  ["They tip the carts. Looking for warm. The track's in pieces. The mine can't run without the carts. Nothing runs without the carts.", q('Looking for warm?', "Why the carts?", "The ore's warm from the springs. They follow it."), b("Relay it.", "Relay the track.", "With me.")],
  ["Hammer and spikes. You swing at grubs, I'll swing at spikes. Don't swap.", f("Don't swap.", "Don't swap.", "Never swap."), k("Together.", "Together.", "Together.")],
], [["Running. The mine's running. The grubs are sulking. I didn't know grubs could sulk.", f("Sulky grubs.", "Sulky grubs.", "Very sulky.", rg(2)), b("Running.", "Running.", "Running.")]]);
L('zt4', [
  ["I tended them. Every night. I sang Vesper's song. The wrong one. The warm one. They grew so fast.", k("You stopped.", "You stopped.", "I walked out."), q('The big ones?', "What do the big ones do?", "Look at you. Like a cook looks at a chicken.")],
  ["I want to help. I know where everything is. Every nest. Every egg. Every spring.", b("Show me.", "Show me.", "I will."), h("You owe it.", "You owe it.", "I know.")],
], [["I didn't stop till here. I'm still not stopping. Where first?", b("The eggs.", "The closest eggs.", "This way.", rg(2)), k("Breathe.", "Breathe first, Cael.", "I'm breathing.")]]);
L('zt5', [
  ["She lies on the warmest spring. Every egg is hers. I fed her. Every day. She knew my voice. She'll know it now.", q('Will she listen?', "Will she listen to you?", "No. Not now."), b("Kill her.", "I'll kill her.", "Thank you.")],
  ["Don't let me come. I'll want to. I'll want to say goodbye. Don't let me.", k("Stay here.", "Stay here, Cael.", "...I'll stay."), h("I'll be quick.", "I'll be quick.", "Thank you.")],
], [["The fields will go cold. Slowly. The eggs need her warmth. Without it... maybe they just sleep.", k("Let them sleep.", "Let them sleep.", "Let them.", rg(2)), b("Cold.", "Cold.", "Cold.")]]);
L('zt6', [
  ["The first that hatched. It's grown. The size of a barn. Breathing. My miners hear it through the rock.", q('Grown into what?', "What has it grown into?", "Go and see. Then tell me."), h("Kill it.", "Kill it.", "Then never know again.")],
  ["If it's what they all grow into, I want to know. And then I want to forget.", b("Know, then forget.", "Know, then forget.", "Yes."), k("I'll tell you.", "I'll tell you.", "Gently.")],
], [["That's what they grow into? Then kill them all. Every egg. Sorry, Cael. Every one.", h("Every one.", "Every one.", "Every one.", rg(1)), k("Sorry, Cael.", "Sorry, Cael.", "He knows.")]]);
L('zt7', [
  ["Under the springs. Growing together. Not outward. Into one thing. I don't know what. I'm afraid I do.", q('A scout?', "Another scout?", "A little one. Yes."), b("Stop it.", "Stop it.", "Stop it.")],
  ["If it finishes, it sings. Like the last one. 'Found one. Lit. Come.' We can't have two singing.", h("No singing.", "No singing.", "None."), k("Sit down.", "Sit down first.", "After.")],
], [["A little scout. Growing. Cael's face says yes. Mine says I need to sit down.", k("Sit.", "Sit down, Ammara.", "Sitting.", rg(2)), b("Stopped.", "Stopped.", "Stopped.")]]);
L('zt8', [
  ["The first grub that ever fell. The Brood-Mother. Every egg in the world is hers. Twenty-four of you. Everyone.", q('The first?', "The very first?", "The night it started."), h("Kill her.", "Kill her.", "Everyone.")],
  ["When she dies, the eggs might die. Or wake. I don't know which. Nobody does.", b("Find out.", "Then we find out.", "Find out."), k("Ready.", "Ready.", "Ready.")],
], [["All the eggs went dark. At once. Like a candle going out in another room. I felt it. Everyone did.", k("Rest now.", "Rest now.", "Not yet.", rg(3)), b("The towers next.", "The towers next.", "The towers.")]]);
L('zt9', [
  ["Towers. Along the Moonfall Road. Mirrors at the top. Every light they catch goes up. To her.", q('Every light?', "Every light?", "Every lamp, every fire, every candle in a window."), b("Break the mirrors.", "Break the mirrors.", "Every one.")],
  ["Wenna wants to come. She wants to break mirrors. I've never seen her want to break anything. It's lovely.", f("Lovely.", "Lovely.", "Isn't it?"), k("Let her.", "Let her come.", "She's coming.")],
], [["East. The Moonfall Road. Wenna's already packing a hammer. A big one.", f("A big hammer.", "A very big hammer.", "Very big.", rg(1)), b("East.", "East.", "East.")]]);

// ======================= the Moonfall Road =======================
L('zm1', [
  ["Forty more pilgrims. Turning back. Walking down. The road's full of things that want them to keep going up.", q('Turning back?', "Why are they turning back?", "Same as me. They looked down."), k("I'll clear the road.", "I'll clear the road.", "Thank you.")],
  ["Ambrose is bringing them. He's old. He's slow. He's very stubborn. Like me.", b("Stubborn's good.", "Stubborn's good.", "It's kept me alive."), h("Clear it.", "Clear it.", "Clear it.")],
], [["He went back. The fool. For the stragglers. Go with him next time. Please.", k("I'll go.", "I'll go with him.", "Thank you.", rg(2)), f("Brave fool.", "A brave fool.", "The best.")]]);
L('zm2', [
  ["Every mirror has a pin. At the back. Pull it, the mirror falls. My dad taught me. He built them.", q('Your dad?', "Your dad built them?", "Polishes them. Now. All day. He doesn't know me."), k("We'll get him.", "We'll get him back.", "...Thank you.")],
  ["Pull three. Run before they fall. They're heavy. They don't care who's underneath.", b("Pull and run.", "Pull and run.", "Pull and run."), f("Seven years' luck.", "Seven years' bad luck.", "Worth it.")],
], [["Dimmed. The moon dimmed. I swear. Nobody believes me. Do you?", k("I believe you.", "I believe you.", "Thank you.", rg(3)), b("Three.", "Three down.", "Three.")]]);
L('zm3', [
  ["Two of ours. Standing in the beams. Asleep. Smiling. Their feet are leaving the ground. A little more every hour.", q('Leaving the ground?', "Their feet are leaving the ground?", "Going up. Slowly."), h("Get them out.", "Get them out.", "Before they go.")],
  ["Pull them out of the light. They'll fight. Asleep, they'll fight. They'll want to stay.", b("Pull them.", "Pull them out.", "Hard."), k("Gently.", "Gently, if I can.", "Hard, if you must.")],
], [["Awake. And angry. Angry is better than smiling. Angry means they're here.", k("Here.", "Here.", "Here.", rg(2)), f("Very angry.", "Very angry.", "Very.")]]);
L('zm4', [
  ["UNIT NINE HAS BUILT A WAYSTATION. UNIT NINE NAMED IT. UNIT NINE HAS NEVER NAMED ANYTHING. UNIT NINE IS NERVOUS.", k("Good name.", "It's a good name.", "UNIT NINE IS RELIEVED."), q('Waystation Nine?', "Waystation Nine?", "UNIT NINE IS NOT CREATIVE YET.")],
  ["FORGE UNITS WALK THE ROAD. ABSALOM USES THEM. TO CARRY MIRRORS. UNIT NINE WANTS THEM BACK.", h("Back.", "Back, then.", "BACK."), b("Freed.", "Freed.", "FREED.")],
], [["UNIT NINE IS LEARNING. UNIT NINE THINKS IT IS LEARNING. UNIT NINE WOULD LIKE CONFIRMATION.", k("Confirmed.", "Confirmed.", "LOGGED.", rg(3)), f("Learning fast.", "Learning fast.", "UNIT NINE IS FAST.")]]);
L('zm5', [
  ["The big one. As big as a house. Every mirror sends to it. It sends up. To her.", q('Your dad?', "Is your dad there?", "He might be. He polishes that one too."), h("Shatter it.", "Shatter it.", "Shatter it.")],
  ["If you see him... don't tell him who you are. Tell him Ned says the pin's at the back.", k("I'll tell him.", "I'll tell him.", "Thank you."), b("At the back.", "The pin's at the back.", "At the back.")],
], [["He came down. Hands bandaged. He looked at me. He said my name. Just that. Ned.", k("Ned.", "Ned.", "Ned.", rg(4)), b("Home.", "He's home.", "He's home.")]]);
L('zm6', [
  ["A stair. Up and up. Toward nothing. The pilgrims climb it singing. At the top, a choir. Holding the note.", q('What note?', "What note?", "The one that calls. The one I heard."), h("Silence them.", "Silence them.", "Please.")],
  ["I climbed halfway. Then I looked down. I saw my feet. I saw my hands. I turned round.", k("You turned.", "You turned round.", "I turned round."), b("Up.", "Up, then.", "Up.")],
], [["The wind. I can hear the wind. I'd forgotten wind. I'm going to sleep for a day. A whole day.", k("Sleep.", "Sleep.", "Sleeping.", rg(2)), f("Two days.", "Sleep two days.", "Two!")]]);
L('zm7', [
  ["Ten thousand lamps. Under the road. Stolen. Burning a few at a time, to keep the towers fed.", q('Ten thousand?', "Ten thousand lamps?", "From every village south of here."), h("Take them back.", "Take them back.", "Every one.")],
  ["Something guards them. Ned says it's Absalom's reflection. A shade. It looks like him. It isn't him.", b("The shade.", "The shade.", "The shade."), k("Then the lamps.", "Then the lamps go home.", "Home.")],
], [["Ten thousand. In carts. Coming up the road. Every village will have its lamps back by spring. I saluted every cart.", f("Every cart?", "Every cart?", "Legion method.", rg(2)), k("Good.", "Good.", "Very good.")]]);
L('zm8', [
  ["UNIT NINE REPORTS. THE MOONWARD EYE. THE TALLEST TOWER. ABSALOM IS AT THE TOP. WITH THE LENS. WAITING.", q('Waiting for what?', "Waiting for what?", "ONE MORE LIGHT. UNIT NINE BELIEVES HE MEANS YOU."), h("Stop him.", "Stop him.", "UNIT NINE WILL HOLD THE DOOR.")],
  ["TWELVE. UNIT NINE WILL HOLD THE DOOR. UNIT NINE HAS NEVER HELD A DOOR. UNIT NINE IS DETERMINED.", k("Hold it.", "Hold it.", "UNIT NINE WILL."), b("Twelve.", "Twelve.", "TWELVE.")],
], [["UNIT NINE REPORTS. EVERY TOWER IS DARK. THE ROAD IS DARK. AND SOMETHING FELL. UNIT NINE HELD THE DOOR.", k("You held it.", "You held it.", "UNIT NINE HELD IT.", rg(3)), q('What fell?', "What fell?", "SOUTH. EVERYONE FELT IT.")]]);
L('zm9', [
  ["A piece of its shell. You cracked its shell. It's not hatching. It's shedding. It's getting ready to move.", q('Move where?', "Move where?", "Anywhere. With us on it."), b("Then up.", "Then we go up.", "Up the thread.")],
  ["Somebody knew. Long ago. Somebody always knows. The road's done. The thread's next.", k("The thread.", "The thread.", "The thread."), h("Up.", "Up.", "Up.")],
], [["South. To the Shell. There'll be a way up from there. The shell's still tied to the moon. By a thread.", b("South.", "South.", "South.", rg(2)), k("A thread.", "A thread.", "A thread.")]]);

// ======================= the Shell =======================
L('zk1', [
  ["We camped on a piece of the moon. Hesk says it's the strangest place she's ever lived. She's lived under a mountain.", q('Is it safe?', "Is it safe here?", "No. Nowhere is. This is less safe."), k("Stand with you.", "I'll stand with you.", "Tonight it fights.")],
  ["It remembers. The Shell. Where it came from. It wants to go back. It's been trying all day.", h("It stays.", "It stays.", "It stays."), b("Tonight.", "Tonight, then.", "Tonight.")],
], [["The Shell remembers us now. Might be good. Might not. Hesk says it's like a cat. You never know.", f("A moon-cat.", "A moon-cat.", "A huge one.", rg(2)), k("Good.", "Good.", "Maybe.")]]);
L('zk2', [
  ["Silver. Pools of it. Warm. It bleeds. If it burns, we have lamps for a hundred years. If not, we've got a very strange puddle.", q('Will it burn?', "Will it burn?", "Bring me some. Then I'll know."), b("Samples.", "Samples, then.", "Warm ones.")],
  ["Don't drink it. Don't touch your eyes after. Don't let Pip near it. Especially don't let Pip near it.", f("Not Pip.", "Not Pip.", "Never Pip."), k("Careful.", "Careful.", "Very careful.")],
], [["Bright as anything. A hundred years of lamps. Mira's going to cry. She cries at everything now.", k("Let her.", "Let her cry.", "I'll cry with her.", rg(2)), b("It burns.", "It burns.", "It burns.")]]);
L('zk3', [
  ["The cracks go down. Into the soft. Where it's alive. Warm. Breathing. I go down them. Nobody else will.", q('Alive?', "The Shell's alive?", "The inside of it is."), b("Keep them off.", "I'll keep them off your back.", "Deal.")],
  ["Don't touch the walls. They're warm. They notice. Things that notice remember.", k("No touching.", "No touching.", "None."), f("Terrible with soft.", "I'm terrible with soft things.", "Me too.")],
], [["All the way down. Mira won't believe it. Tell her anyway. Tell her it's warm down there. Like a kitchen.", k("I'll tell her.", "I'll tell her.", "Good.", rg(2)), f("A kitchen.", "A kitchen?", "A very big one.")]]);
L('zk4', [
  ["This is its skin. A piece. We grew the moon round it like a shell round a seed. The Shell is alive because the Sleeper is.", q('Still alive?', "It's still alive?", "Very. And it is waking."), b("How long?", "How long have we got?", "That is the question.")],
  ["It ate worlds before. Small ones. It was young. It is not young now.", k("It won't eat ours.", "It won't eat ours.", "No."), h("We stop it.", "We stop it.", "How?")],
], [["When you broke the towers, it stopped coming closer. Now it waits. Not long. A day. A week.", b("Lamplighters.", "Lamplighters, get your lamps.", "We don't wait.", rg(2)), k("We'll be ready.", "We'll be ready.", "You will.")]]);
L('zk5', [
  ["The veins meet in the middle. The Veinways. Something lives there. Its heartbeat. It walks about. Sends the white things out.", q('Walks?', "Its heartbeat walks?", "On legs. Lots."), h("Stop it.", "Stop it.", "Stop the Pulse.")],
  ["Slower's fine. We don't need it dead. We need it asleep.", b("Slower.", "Slower.", "Slower."), k("Asleep.", "Asleep, then.", "Asleep.")],
], [["Slower. Breathing slower. Properly asleep. For now. For now is all we ever get.", k("For now.", "For now.", "For now.", rg(2)), b("Slower.", "Slower.", "Slower.")]]);
L('zk6', [
  ["Where it hit hardest, it scabbed. The Ascendants camp there. Waiting their turn to climb. Something guards the scab.", q('Their turn?', "Waiting their turn?", "To go up the thread. To her."), h("Break it.", "Break the Warden.", "Yes.")],
  ["If the scab heals, the Shell could fly. Back up. With us on it.", b("No flying.", "No flying.", "No flying."), f("Flying's fun.", "Flying's fun.", "Not this flying.")],
], [["Settling. Like a stone. A very big, very alive stone. My instruments are happy. I'm happy. Mostly.", f("Mostly.", "Mostly happy.", "Mostly.", rg(1)), b("Settled.", "Settled.", "Settled.")]]);
L('zk7', [
  ["Corin. Vesper's Hand. At the bottom of the thread. He sends them up. One at a time. Singing.", q('One at a time?', "One at a time?", "So the thread doesn't break."), h("Stop him.", "Stop him.", "Nobody up but us.")],
  ["He'll say it's always us. It is. Nobody else is stupid enough. Hesk says brave. Hesk is kind.", f("Stupid enough.", "Stupid enough.", "Exactly."), k("Brave.", "Brave, Hesk says.", "Hesk is kind.")],
], [["'It's always you.' He's right. It's always us. Nobody else. I'm glad it's us.", k("Me too.", "Me too.", "Good.", rg(3)), b("Up next.", "Up next.", "Up next.")]]);
L('zk8', [
  ["The thread is the way up. It won't want us. The Shell will send everything. The Ascendants are halfway up.", q('Halfway?', "Halfway up already?", "Singing."), h("Drive it back.", "Drive the hand back.", "Then the way is open.")],
  ["Twenty-four. Every Lamplighter who can climb. Everyone else holds the bottom with lamps.", b("Twenty-four.", "Twenty-four.", "Twenty-four."), k("Lamps at the bottom.", "Lamps at the bottom.", "Every one.")],
], [["The hand let go. The thread's quiet. Tomorrow we go up. All of us. Not all of you. Only who's needed.", k("Who's needed.", "Who's needed.", "You.", rg(3)), b("Tomorrow.", "Tomorrow.", "Tomorrow.")]]);
L('zk9', [
  ["We put it to sleep with a song and a light. The song you know. The light was every star we could reach.", q('Every star?', "Every star?", "Every one. We borrowed them."), k("Every lamp.", "Every lamp on Hulrouhn, then.", "All at once.")],
  ["When you are at its eye, every lamp on the world lights at once. Every one. Even Pip's. And you hum.", f("Pip's ugly one.", "Even Pip's ugly lamp?", "Especially Pip's."), b("And hum.", "And hum.", "And hum.")],
], [["And then you sing. And it sleeps. And we go home. That is the whole plan. It has always been the whole plan.", k("Home.", "Home.", "Home.", rg(3)), b("Simple.", "Simple.", "Never simple.")]]);

// ======================= the Waking Heart =======================
L('zw1', [
  ["Footprints. In the dust. The moon has no wind. Footprints last forever. These are new.", q('Whose?', "Whose footprints?", "Small. Bare. A woman's."), k("Walk with you.", "I'll walk with you.", "Thank you.")],
  ["I left it tidy. Ten thousand years ago. I swept. I put everything away. Somebody has been in.", b("Vesper.", "Vesper.", "Vesper."), f("Very tidy.", "Very tidy.", "I am a good housekeeper.")],
], [["Recently. Small feet. Recently. She's here. Somewhere.", h("Then we find her.", "Then we find her.", "Yes.", rg(2)), b("Recently.", "Recently.", "Recently.")]]);
L('zw3', [
  ["No wind. No air. Nothing ages. A footprint from a thousand years ago looks like one from a thousand minutes.", q('How do you tell?', "How do you tell the difference?", "You measure. Carefully. I'm measuring."), b("Follow them.", "Follow them.", "Yes.")],
  ["Somebody has to measure the moon from the moon. I always wanted to. I didn't want it to be like this.", k("Still you.", "Still, it's you.", "Still me."), f("Measure fast.", "Measure fast.", "I'm measuring fast.")],
], [["A thousand minutes. She's here. Now. On the moon. With us.", h("Find her.", "Then we find her.", "Now.", rg(2)), b("Now.", "Now.", "Now.")]]);
L('zw2', [
  ["I've flown higher than anyone. Higher than the Spire. I've never seen it all at once. The world. From outside.", q('Why now?', "Why look now?", "Because we might not come back."), k("I'll come.", "I'll come with you.", "Thank you.")],
  ["Halcyon don't cry. It's a rule. We're above it. Literally. I'm going to break the rule. Don't watch.", k("I won't watch.", "I won't watch.", "Thank you."), f("I'll cry too.", "I'll cry too.", "Then it's allowed.")],
], [["Blue. Green. White at the top. Everyone. All of it. Everyone we've ever met is down there.", k("Everyone.", "Everyone.", "Everyone.", rg(3)), b("Let's go home.", "Let's go home after.", "After.")]]);
L('zw4', [
  ["I climbed with them. All the way. She told us to look down, and see how small the world was. I looked. I saw my village.", k("You came down.", "You came down.", "I wanted to go home."), q('The others?', "The others stayed?", "They looked up. I looked down.")],
  ["She's at the Eye. Singing. The Hallowed sing with her. The wrong song. The warm one.", b("Show me the way.", "Show me the way.", "I know it."), h("Then she stops.", "Then she stops.", "Then she stops.")],
], [["I'll show you. The Hallowed camp. The Moonhold. Her hall. The Eye. I know every step. I walked them.", k("Thank you.", "Thank you, Ilsa.", "Don't thank me. Walk.", rg(2)), b("Every step.", "Every step.", "Every step.")]]);
L('zw5', [
  ["Between here and the Eye. A sea of dust. It moves. Something in the middle beats. Vesper says it's the moon's heart.", q('Is it?', "Is it the moon's heart?", "It's dust that dreams it's a heart."), h("Break it.", "Break it.", "Yes.")],
  ["Don't walk on it while it moves. Wait for it to still. Then run.", b("Wait. Run.", "Wait, then run.", "Wait. Run."), f("Dusty.", "Very dusty.", "Very.")],
], [["Still. The sea's still. I walked across it. My mum would kill me. I'm on the moon. She'd kill me twice.", f("Twice.", "Twice.", "At least.", rg(2)), k("She'd be proud.", "She'd be proud.", "Secretly.")]]);
L('zw6', [
  ["East of the Eye. The Eyelid. It's lifting. A little every hour. If it lifts all the way, the eye opens.", q('What happens then?', "What happens if it opens?", "It sees. It wakes."), h("Hold it shut.", "Hold it shut.", "Every hour.")],
  ["I'll measure. You hold. If it lifts, I'll shout. If I shout, push harder.", b("Push harder.", "Push harder.", "Harder."), k("Shout.", "Shout if you need.", "I'll shout.")],
], [["Holding. It's holding. I'm sitting down on the moon. I never thought I'd say that.", f("Comfortable?", "Is the moon comfortable?", "Very dusty.", rg(2)), b("Holding.", "Holding.", "Holding.")]]);
L('zw7', [
  ["Ilsandre. Her first follower. From the beginning. She'll know you. She'll say she pities you.", q('Pities?', "Why pity me?", "For being small. For liking it."), h("Stop her.", "Stop her.", "Then Vesper is alone.")],
  ["Out there, everything sees everything. That's why we hid you. She wants it to see. She wants to be seen.", k("Thank you.", "Thank you for hiding us.", "...You are welcome."), b("Then Vesper.", "Then Vesper.", "Then Vesper.")],
], [["Alone. Vesper's alone now. At the Eye. Singing. Waiting for you. She always knew it'd be you.", b("It's me.", "It's me.", "It's you.", rg(2)), k("Ready.", "I'm ready.", "You are.")]]);
L('zw8', [
  ["Every lamp's waiting. On Hulrouhn. Every one. Pip's holding his as high as he can. On his toes.", k("Good Pip.", "Good Pip.", "Good Pip."), q('The signal?', "What's the signal?", "You. At the Eye. When you hum.")],
  ["When you stand at its eye, it'll look at you. Let it. Then hum. Don't stop humming. Whatever it shows you.", b("Don't stop.", "Don't stop humming.", "Don't stop."), h("Stare back.", "I'll stare back.", "Stare. Then hum.")],
], [["Asleep. The moon's stopped. It liked the lamps better. I think it liked them. I think it was lonely. Like Vhorun.", k("Lonely.", "Lonely.", "Lonely.", rg(4)), b("Asleep.", "Asleep.", "Asleep.")]]);
L('zw9', [
  ["It cried out. When it went back to sleep. A long way off, something heard. Something older.", q('Older?', "Older than the Sleeper?", "Its makers. The scout's makers. They heard."), b("Tell me.", "Tell me.", "Sit.")],
  ["Two thousand years, Halden thinks. Give or take. Before they come. Long enough to get ready. Too short to forget.", k("Then we get ready.", "Then we get ready.", "Then we get ready."), f("Give or take.", "Give or take?", "Give or take.")],
], [["Home. Light the lamp. Keep it lit. That is the whole of it. It always was. Thank you, Lamplighter.", k("Thank you.", "Thank you, Seventh.", "Go home.", rg(4)), b("Keep it lit.", "Keep it lit.", "Always.")]]);
