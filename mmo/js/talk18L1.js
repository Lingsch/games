// Build 18i: the lengthening pass, part 1. The story's conversations for levels 20-35, out to the depth guide:
// two more exchanges when the quest is offered, one more when it's handed in. Appended to what talk18b.js wrote.
import { CONVO } from './convo18.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const rg = (n, g) => ({ fx: { regard: n, ...(g ? { gold: g } : {}) } });
export const L = (id, offer, done) => { const c = CONVO[id]; if (!c) return; if (offer) c.offer.push(...offer); if (done) (c.done = c.done || []).push(...done); };

// ======================= the Underdark =======================
L('dd2', [
  ["Gulven's carrying lamp-oil. If the crawlers get it, they don't just eat him. They eat Deepwatch's whole month of light.", b("Then they don't get it.", "Then they don't get it.", "Good."), q('Why him?', "Why does Gulven go at all?", "Because the oil goes nowhere on its own. And he owes money.")],
  ["Stay on the near side of the cart. Crawlers come from the ceiling. Look up more than you think you need to.", k("I'll look up.", "I'll look up.", "Every ten steps."), f("Ceilings lie.", "Kettle says the ceiling lies.", "Kettle's right about ceilings.")],
], [["Gulven's already talking about the next run. Brave or broke. I still can't tell which.", f("Broke.", "Broke, definitely.", "Probably both.", rg(1)), k("Brave.", "Brave. Tell him so.", "I'll tell him. He'll ask for money.")]]);
L('dd3', [
  ["Don't touch the mushrooms. Don't breathe near the gold ones. And if you hear whispering, that's the Reach, not your friends.", b("No touching.", "No touching, no breathing.", "Not near the gold."), q('It whispers?', "The fungus whispers?", "Everything it's eaten, it remembers. Slowly.")],
  ["Kettle's at Deepwatch, south. Tell her exactly what you saw. Not what you think it means.", b("Exactly what I saw.", "Exactly what I saw.", "That's a scout."), h("And if it's bad?", "And if it's bad?", "Then she'll know first.")],
], [["We'll have to tell Mira. Mira will want to burn it. You can't burn a thing that big.", h("Try anyway.", "Try anyway.", "Ha. I like you."), k("Something else, then.", "Then we find something else.", "We'd better.", rg(1))]]);
L('dd4', [
  ["The casks are stacked deep in the Warrens. Guards on every stack. They think water's holy. They think the dark is.", h("Wet guards.", "Then they'll be wet guards.", "Ha."), q('Why water?', "Why drown the Lamp? Why not just blow it out?", "Water's slow. They like slow. They say it's respectful.")],
  ["Smash them low, so the water runs back into their camp. Let them see what drowning feels like.", b("Low.", "Low, then.", "Good."), k("Not to drown them.", "Not to drown them. Just to slow them.", "...Fair. Slow them.")],
], [["They'll be back. They always come back. But a week's a week, and the Lamp's had a hard year.", k("A good week.", "Let it have a good week.", "Let it.", rg(1)), b("Next time.", "Next time, I'll be here.", "I'm counting on it.")]]);
L('dd5', [
  ["Sixty years I've watched these steps. Never seen what comes up them. Only heard. Shuffling. Like bare feet on wet stone.", k("I'll stand with you.", "I'll stand with you.", "Thank you, friend."), q('No faces?', "No faces at all?", "Smooth. Like a thumb.")],
  ["When they come, don't look where their eyes should be. It makes you dizzy. Hit the middle.", h("The middle.", "The middle.", "The middle."), f("Thumbs.", "Big angry thumbs.", "...I'll never unsee that.")],
], [["I'll write it in the Lamp-book. 'They can be hurt.' First new line in a decade.", k("A good line.", "A good line.", "The best.", rg(2)), b("Add a second.", "Add a second line: 'often'.", "Ha. Often.")]]);
L('dd6', [
  ["He was a Compact warden once. Saal. Kept a lamp in the Warrens, before the Warrens were his. Then he stopped trimming it.", q('Why?', "What happened to him?", "He said the light was hurting something. He said he could hear it hurting."), b("Doesn't matter.", "Doesn't matter why.", "No. It doesn't now.")],
  ["The temple's full of his people. They'll fight like it means something to them. Because it does.", h("So will I.", "So will I.", "Good."), k("Spare the young ones.", "Spare the young ones, if they run.", "If they run.")],
], [["The Lamp hasn't flickered once since you came back. I keep looking. I can't stop looking.", k("Rest your eyes.", "Rest your eyes, Sorrel.", "Sallow don't rest. I'll try anyway.", rg(2)), f("Stare all you like.", "Stare all you like. It's earned it.", "It has.")]]);
L('dd7', [
  ["The Vault keeps every word said down here. Lovers, liars, the dying. All of it, whispering. You'll hear your own name.", q('My own name?', "Why would it have my name?", "Because you said it here once. Everyone does."), b("Ignore it.", "I'll ignore it.", "Try.")],
  ["The last echo is the oldest. The words said as the door was shut. Whatever's behind the door wants them. Get there first.", h("First.", "First, then.", "Fast."), k("I'll listen for them.", "I'll listen for the last words.", "Bring them to me if you can.")],
], [["A name. After a thousand years, a name. I don't feel better for it.", k("Names help.", "Names help. You can fight a name.", "Maybe.", rg(1)), b("Vhorun.", "Vhorun. Remember it.", "I won't forget.")]]);
L('dd8', [
  ["The Herald talks while it works. Lovely voice. Don't let it talk to you for long.", q('What does it say?', "What does it say?", "That the door was never meant to be shut. That he's lonely."), h("I'll shut it up.", "I'll shut it up.", "Please.")],
  ["Twelve of you, Lightkeeper. Twelve. I've counted a hundred times. It's enough. It has to be enough.", k("It's enough.", "It's enough.", "Say it again."), b("Twelve.", "Twelve's plenty.", "Twelve.")],
], [["I sat on the steps all night and listened to the door. Nothing. Not a scratch. I'd forgotten what nothing sounded like.", k("Sleep now.", "Sleep now. I'll listen.", "...Just an hour.", rg(2)), f("Nothing's nice.", "Nothing's very nice.", "It's lovely.")]]);
L('vk1', [
  ["Night, Rime and Ash. The Compact had one. Kaldmark had one. Corrand had one. Somebody, a long time ago, didn't trust anybody with all three.", q('Who wrote it?', "Who wrote on the mount?", "The first keeper. Nobody remembers her name. She signed it with a lamp."), b("Smart woman.", "Smart woman.", "Very.")],
  ["Tell Mira. She'll pretend she isn't frightened. Let her.", k("I'll let her.", "I'll let her pretend.", "Good."), f("I'll pretend too.", "I'll pretend too.", "Then you'll both be fine.")],
], [["The Compact's key first. I know where it went, I think. I hope I'm wrong.", h("Where?", "Tell me where.", "Into the dark. With the last words."), k("We'll find it.", "We'll find it.", "We'd better.", rg(1))]]);
L('vk2', [
  ["The Last Echo swallowed the key with its words. Kill it and the key falls out. Probably. Echoes aren't tidy.", f("Messy echoes.", "Messy echoes.", "Very."), q('Does it remember us?', "Will the Echo remember me?", "Echoes remember everyone. That's the problem.")],
  ["Bring it straight back. Don't hold it too long. Cold things down here get comfortable in your hand.", b("Straight back.", "Straight back.", "Good."), k("I'll be careful.", "I'll be careful with it.", "I know.")],
], [["One key. Two more. Kaldmark's next, I think, and then Corrand. Two kingdoms I have never once been asked to.", f("Ask yourself.", "Invite yourself.", "Ha. I will.", rg(1)), b("North, then.", "North, then.", "North.")]]);
L('vk5', [
  ["Three keys, one door, one raid. I've written to everyone we've ever met. Some of them wrote back.", k("They'll come.", "They'll come.", "Some of them already have."), q('Who wrote back?', "Who wrote back?", "Sigrun. Carrow. A Varr I've never heard of with very bad spelling.")],
  ["Whatever's on the other side, it's been reaching for our light for a thousand years. Don't let it reach for yours.", h("Let it try.", "Let it try.", "...I hoped you'd say that."), b("Keep my lamp close.", "I'll keep my lamp close.", "Close.")],
], [["We'll have a feast. A proper one. With the bad wine and the good bread. You're sitting at the top.", f("Bad wine?", "The bad wine?", "The good wine went on the door.", rg(2)), k("Everyone at the top.", "Everyone sits at the top.", "Then we'll need a round table.")]]);
L('xv1', [
  ["He didn't take the Lamp. He took the hand. He took Deepwatch's whole upper hall. He took sixty of my wardens.", k("I'm sorry.", "I'm sorry, Mira.", "Don't be sorry. Be quick."), q('Where did he go?', "Where did he go?", "Up. Through everything. Toward the light.")],
  ["There's a hole now where the door was. A wound. You can see the sky from the bottom of it, if you look long enough.", b("Then I go up.", "Then I go up it.", "Then you go up it."), h("And find him.", "And find him.", "And find him.")],
], [["Captain Hale is at the rim. Oswin. He'll show you. He's the only one of us who'll look over the edge.", b("Hale, then.", "Hale, then.", "Hale."), k("You'll look one day.", "You'll look one day.", "One day.", rg(1))]]);

// ======================= the Rimewild =======================
L('nn2', [
  ["Hrafn's got one arm left and one temper. He'll chop. You'll keep the wolves off. Don't help him chop. He'll bite you.", f("Bite me?", "He'll bite me?", "He bit the last one."), q('One arm?', "How does he chop with one arm?", "Angrily.")],
  ["The wolves aren't evil. They're starving. The winters have been long and the dead have eaten everything.", k("I'll be quick with them.", "I'll be quick with them.", "Good."), h("Starving or not.", "Starving or not, they're not getting Hrafn.", "Ha. No.")],
], [["He says you swing badly. That's praise. From Hrafn, that's a song.", f("Sing it.", "Then sing it.", "Olle will. Badly.", rg(1)), k("Warm hall.", "Enjoy the warm hall.", "Come and enjoy it with us.")]]);
L('nn3', [
  ["Maelis talks to the wolves. Some of them talk back. Don't laugh at her. She can't hear the difference between laughing and growling.", f("I won't growl.", "I won't growl.", "Good."), q('They talk back?', "The wolves talk back?", "In waiting. She'll explain.")],
  ["Tell her Sigrun sent you, and that Sigrun says the dead walked again last night. She'll know which field.", b("Which field.", "Which field.", "She'll know."), k("I'll tell her.", "I'll tell her.", "Good.")],
], [["No fires out here. The wolves don't like them, and I like the wolves better than most people.", k("Fair.", "Fair enough.", "Take this, though. You look cold.", { fx: { regard: 1, now: { pot: 1 } } }), f("Most people?", "Better than most people?", "Better than all of them, some days.")]]);
L('nn4', [
  ["They stand up at dusk. They line up, like a muster. Somebody's calling the roll.", q('Who?', "Who's calling the roll?", "That's what we're going to see."), b("Let's see.", "Let's see, then.", "Quietly.")],
  ["Don't fight them unless you have to. There are ten thousand on that field. I want to know who's giving orders, not how many we can kill.", b("Orders.", "Orders first.", "Orders first."), h("If I have to.", "If I have to, though.", "Then make it count.")],
], [["A dead king's name. In my woods. I'll be up all night with this.", k("Sleep a bit.", "Sleep a bit.", "The wolves won't let me.", rg(1)), b("Tell Sigrun.", "Tell Sigrun.", "Tonight.")]]);
L('nn5', [
  ["They wear white furs. They chant at dawn. They smell of pine-tar and bad ideas. Fit in.", f("Bad ideas I can do.", "Bad ideas I can do.", "I believe you."), q('What do they pray from?', "What do they pray from?", "A roll. Old leather. They keep it in the big tent.")],
  ["If they ask, you came from the south and the cold called you. They love that. Everyone the cold calls.", b("The cold called me.", "The cold called me.", "Perfect."), k("It didn't.", "It didn't, though.", "Lie anyway.")],
], [["Twelve days. I'll count them. Out loud. Every morning. It'll drive everyone mad.", f("Good.", "Good.", "Very good.", rg(1)), h("We won't need twelve.", "We won't need all twelve.", "No. We won't.")]]);
L('nn6', [
  ["The First Jarl had one hand on his axe and the other on his kingdom. He's the hardest. Then they get easier. Mostly.", q('Mostly?', "Mostly?", "King Hrolf was very fat. That's easy. King Sweyn was very fast."), h("Start with him.", "Start with the First Jarl.", "Good.")],
  ["Bring the axe back. If his line ends, his axe should hang somewhere warm.", k("Somewhere warm.", "Somewhere warm.", "My forge."), b("The axe.", "The axe, then.", "The axe.")],
], [["I'll hang it above the forge. Every blade I make, it watches. That's what the First Jarl would have wanted. Or he'd have hit me.", f("Probably both.", "Probably both.", "Probably.", rg(1)), k("It's in good hands.", "It's in good hands.", "Mine.")]]);
L('nn7', [
  ["Ivar was nine when the war took his father. Twelve when it took him. He's held the Keep ever since, like a good son.", k("Kind if I can.", "Kind if I can.", "Thank you."), q('Does he know?', "Does he know he's dead?", "Olle thinks so. Olle thinks he's waiting for permission.")],
  ["If he asks after his father, tell him the truth. Kaldmark deserves the truth after a hundred years of sagas.", b("The truth.", "The truth.", "All of it."), h("And if he fights?", "And if he fights?", "Then he fights. He's still a prince.")],
], [["Olle's writing it down. The Saga of the Kind Prince. Short. One verse. He says he can't get past the first verse without stopping.", k("One verse is enough.", "One verse is enough.", "It is.", rg(2)), b("Then the Crown.", "Then the Crown.", "Then the Crown.")]]);
L('nn8', [
  ["The Crown of Winter. Nobody's climbed it since the coronation. Olle says the steps are carved with every king's name. Ulvhar's is the last.", q('His name?', "His name's the last on the steps?", "And he means it to stay last."), b("It won't be.", "It won't be the last.", "Good.")],
  ["Twelve of you. Furs, fire, oil for your blades. And something warm to drink after. I'll have it waiting.", f("Something strong.", "Something strong.", "Something very strong."), k("Keep it warm.", "Keep it warm for us.", "Always.")],
], [["We'll carve a new name on the steps. Yours. Olle insists. I said you'd hate it. He doesn't care.", f("I'll hate it.", "I'll hate it.", "That's what I told him.", rg(2)), k("Carve everyone's.", "Carve everyone's who went.", "...Yes. Everyone's.")]]);
L('vk3', [
  ["Ivar again. I'm sorry. He's back in the Keep, the saga says, every winter, because the Keep won't let him rest.", k("I'll be gentle.", "I'll be gentle.", "Thank you."), q('The key?', "He carries the key?", "Around his neck. Like his father did.")],
  ["Tell him it goes to the Lamp. To keep something shut. He'll like that. He was always shutting gates.", b("I'll tell him.", "I'll tell him.", "Good."), f("Good boy.", "Good boy, Ivar.", "He was.")],
], [["One more. Corrand's. The Marshal won't like giving it up. He doesn't like giving anything up.", b("He'll give it.", "He'll give it.", "We'll see.", rg(1)), k("Thank you.", "Thank you, Sigrun.", "Kaldmark owes you a key.")]]);

// ======================= Corrand =======================
L('cc2', [
  ["Ebba's farmed that field forty years. Her father before her. Now she needs a guard to dig her own turnips.", k("She'll dig them.", "She'll dig them today.", "Good."), q('Why pull the patrols?', "Why did the Regent pull the patrols?", "She says she needs the men at the palace. For her health.")],
  ["The dead in those fields were farmers too. Mind that, when you swing.", k("I'll mind it.", "I'll mind it.", "Thank you."), b("Dead's dead.", "Dead's dead.", "Not here. Not lately.")],
], [["I'll write to the Regent. She won't answer. I'll write again. It's what I'm good at, now.", h("Write louder.", "Write louder.", "Ha. In capitals.", rg(1)), k("Keep writing.", "Keep writing.", "I will.")]]);
L('cc3', [
  ["Pennant isn't anywhere. That's the trick. Ask for him in a tavern and he finds you. Ask twice and he finds you faster.", f("Very mysterious.", "Very mysterious.", "Very annoying."), q('Was he good?', "Was he a good spymaster?", "The best. Which is why she dismissed him.")],
  ["Tell him the letters went north and never came back. He'll know what that means. I don't want to.", b("I'll tell him.", "I'll tell him.", "Good."), k("You already know.", "You already know what it means.", "...I do.")],
], [["The Duke. Of course it's the Duke. Everything in this city that rots, rots from Ashford.", h("Then Ashford.", "Then we go to Ashford.", "Not yet. Soon."), b("Who's the Duke?", "Tell me about the Duke.", "Later. Over something strong.", rg(1))]]);
L('cc4', [
  ["Their captain's called Rennet. Good man. Angry man. Those two things are why he's burning farms.", q('The wrong farms?', "Whose farms are they burning?", "Their neighbours'. The Choir doesn't farm. The Choir watches."), k("I'll talk.", "I'll talk to him.", "Talk first. Please.")],
  ["If he won't stop, he won't stop. But he'll listen to someone who isn't from the city. Nobody from the city's been honest with him in years.", b("I'll be honest.", "I'll be honest.", "That's all it'll take."), h("Or I'll make him.", "Or I'll make him stop.", "I'd rather you didn't.")],
], [["He wants the land back. I want it back for him. We want the same thing, which almost never happens in Corrand.", f("Enjoy it.", "Enjoy it while it lasts.", "I intend to.", rg(1)), k("Get it back.", "Get it back for them.", "I'll try.")]]);
L('cc5', [
  ["Every night at the third bell, they come up out of the plague-pits. Every night, the Choir walks them to the palace gate. Every night the gate opens.", q('Opens?', "The palace gate opens for them?", "From the inside."), h("Not tonight.", "Not tonight.", "Not tonight.")],
  ["Bring soap. I'm serious. Whatever they've got, I don't want it on my nuns.", f("Soap.", "Soap, then.", "Good child."), b("Ready.", "Ready.", "Stand with me.")],
], [["I've buried plague dead for a year. Tonight I'll pray for them properly, now I know they weren't sick. They were sung.", k("Pray for them.", "Pray for them.", "I will.", rg(2)), h("The singers next.", "The singers are next.", "The singers are next.")]]);
L('cc6', [
  ["The Duke keeps the Gold Cloaks on his pay. They'll fight for him. Not well, but in large numbers.", h("Large numbers.", "Large numbers are fine.", "Ha."), q('Why burn letters?', "Why burn Emberwatch's letters?", "So nobody comes. So Emberwatch falls quietly, and nobody asks why.")],
  ["His papers, his signet. The head's optional. But if you're making the trip anyway.", b("Papers first.", "Papers first.", "Papers first."), f("Optional.", "Optional?", "Very optional. Mostly.")],
], [["I'll put the letters in front of the Marshal. Then in front of the whole court. Then we'll see who's still loyal.", b("Do it.", "Do it.", "Tonight.", rg(1)), k("Careful.", "Be careful.", "I always am. It's why I'm alive.")]]);
L('cc7', [
  ["The Undercity's three hundred years older than the palace. Streets, houses, a whole cathedral, all under our feet. We forgot it. The Choir didn't.", q('Who lives there?', "Who lives down there?", "Rats. Smugglers. And now a precentor."), b("Stop the song.", "Stop the song.", "Stop the song.")],
  ["Vey conducts with a bone baton. Break it and the choir loses its place. Singers hate losing their place.", h("Break it.", "Break it, then him.", "Yes."), f("I'll conduct.", "I'll conduct them myself.", "Please don't.")],
], [["Blackwater's quiet. First quiet night in a year. The Abbess sent me a letter. One word. 'Thank you.' She's never thanked anybody.", k("Frame it.", "Frame it.", "I already have.", rg(2)), b("The Regent next.", "The Regent's next.", "The Regent's next.")]]);
L('cc8', [
  ["The King was a good man. He believed her because he was dying and she was the only one with good news. I'd have believed her too.", k("Anyone would.", "Anyone would.", "Not you, I think."), q('Is he really dead?', "Is the King really dead?", "Three days. And she's singing to him.")],
  ["Twelve of you. I'll hold the gate. If you don't come back up, I'll come down. Corrand owes you that.", b("We'll come back.", "We'll come back up.", "Do."), h("Hold the gate.", "Hold the gate.", "With my life.")],
], [["There's no one to crown. No king, no regent, no heir. Just a tired marshal. They want me to do it. I said I'd rather fight her again.", f("Crown yourself.", "Crown yourself.", "Never.", rg(2)), k("You'd be good.", "You'd be good at it.", "That's what worries me.")]]);
L('vk4', [
  ["Vey's back already. Precentors always come back. It's the training. He's rebuilding his choir out of anyone who'll sing.", h("Again.", "Again, then.", "Again."), q('The black key?', "He wears the key?", "On a chain. He strokes it while he conducts.")],
  ["Bring it to Sorrel. She'll want all three in one hand before she believes any of this.", b("To Sorrel.", "To Sorrel.", "To Sorrel."), k("I'll be quick.", "I'll be quick.", "Good.")],
], [["Three kingdoms, three keys. I hope the door's worth it. I hope it's worse than I think. No, I don't. I hope it's nothing.", k("It won't be nothing.", "It won't be nothing.", "No.", rg(1)), b("We'll see.", "We'll see.", "We'll see.")]]);

// ======================= the airships =======================
L('sk1', [
  ["Glass sails. Gold coats. Twenty years old, the oldest of them. They'd been up there their whole lives. They'd never seen the ground until they hit it.", q('Up where?', "Up where, exactly?", "Above the clouds. Above everything."), k("Poor things.", "Poor things.", "Yes.")],
  ["Their captain had a book. Half of it was in a language nobody reads. The other half was one word over and over. 'Starwrights.'", b("Starwrights.", "Starwrights.", "Whatever they are."), h("Then we go up.", "Then we go up and ask.", "That's what Vane says.")],
], [["Vane's already drawing ships. Our ships, flying. I told her it's madness. She said so was everything that ever worked.", f("She's right.", "She's right.", "Don't tell her.", rg(1)), b("Up, then.", "Up, then.", "Up, then.")]]);
L('af1', [
  ["Cloudstone floats when you run lightning through it, or when you sing to it. Fennick prefers lightning. I prefer singing. We've agreed to disagree loudly.", f("Sing.", "Singing sounds nicer.", "Thank you."), q('Where is it?', "Where's the cloudstone?", "Inside monsters. In dungeons. Everywhere nasty.")],
  ["Six parts. Fennick's list. Bring them all, and I'll give you the sky.", b("Six parts.", "Six parts.", "Six."), k("I'll bring them.", "I'll bring them.", "I know you will.")],
], [["He wrote 'IMPORTANT' next to every item on the list. So I've no idea which one's important.", f("All of them.", "All of them, then.", "That's his position.", rg(1)), b("Start at the top.", "I'll start at the top.", "Sensible.")]]);
L('af7', [
  ["Saal had it. Saal's dead. His successor has it now. They always have a successor, the Hollowborn. Faithful lot.", h("Not for long.", "Not for long.", "Ha."), q('A heartstone?', "What does it do?", "It sings. The ship listens. That's flight.")],
  ["Bring it back whole. Chipped is no good. Chipped means we fly sideways.", b("Whole.", "Whole.", "Whole!"), f("Sideways is fun.", "Sideways sounds fun.", "Not at height!")],
], [["The Resolute flies at dawn. You're on the first crew. Bring a coat. It's cold above the clouds, and I don't have spare coats.", k("I'll be there.", "I'll be there at dawn.", "Don't be late.", rg(2)), f("Sideways?", "We're not flying sideways?", "Not today!")]]);

// ======================= the Spire and the sky =======================
L('tw1', [
  ["The first floors are guardians. They were people once, the oldest Wardens. They went up to see what was at the top. They came back down different.", q('Different how?', "Different how?", "Glass. Inside and out."), k("I'll be gentle.", "I'll be gentle with them.", "They won't be gentle with you.")],
  ["Aleth was the first. She built the gate. She'll know you aren't one of hers.", h("Let her know.", "Let her know.", "Good."), b("Past Aleth.", "Past Aleth, then.", "Past Aleth.")],
], [["We'll carve her name again. Fresh. Maybe she'd like that.", k("She'd like it.", "She'd like it.", "I hope.", rg(1)), b("Up.", "Up, then.", "Up.")]]);
L('tw2', [
  ["Clockwork singers. Brass throats. A hundred of them in a ring, and one big one in the middle that conducts.", h("The big one.", "The big one first.", "Good."), q('Sang her to sleep?', "Sang the Empress to sleep every night?", "For a hundred years. She must have been very tired.")],
  ["Don't hum along. I know it's catchy. People who hum along stay.", f("I can't hum.", "I can't hum anyway.", "Lucky you."), b("No humming.", "No humming.", "None.")],
], [["I'm going to sleep tonight with no song. I don't know if I can. I might ask the Wardens to hum.", f("I'll hum.", "I'll hum for you.", "Badly, I hope.", rg(1)), k("You'll sleep.", "You'll sleep fine.", "We'll see.")]]);
L('tw3', [
  ["Vael closed the stair. He said the ground was too noisy. I'd like to see him say that to my Wardens' faces.", h("He'll say it to mine.", "He can say it to mine.", "Good."), q('The last one down?', "The last Halcyon to walk the ground?", "So the books say. A thousand years.")],
  ["Open the summit door. That's all. We'll do the rest. We've waited a thousand years to do the rest.", b("The door.", "The door, then.", "The door."), k("You'll come up.", "You'll come up after me.", "Every one of us.")],
], [["The lift. The lift! My grandmother's grandmother would have wept. I'm going to ride it six times.", f("Seven.", "Ride it seven.", "Eight!", rg(2)), b("See you up top.", "See you up top.", "Up top!")]]);
L('yss1', [
  ["A mast. Just a mast. A big pole with rings on it. The storm hates it because the storm hates anything that stands still.", f("I stand still.", "I'm good at standing still.", "Then the storm will hate you too."), q('Gale\'s Rest?', "Why call it Gale's Rest?", "Because there's never a rest from the gales. Sailors' joke.")],
  ["Keep the storm-things off the riggers. They're good lads. They're terrified. They're up the pole anyway.", k("Brave lads.", "Brave lads.", "The bravest."), h("Off the riggers.", "Nothing touches the riggers.", "Good.")],
], [["Tie up the Resolute. Tie up the next one. We're making a harbour in the sky, Lightkeeper. In the sky.", k("You did.", "You did that.", "We did.", rg(2)), b("A good mast.", "It's a good mast.", "It's a great mast.")]]);
L('yws1', [
  ["Seventeen came up. Seven of them have never been higher than the third floor. They're holding a watchtower above the clouds.", k("They'll hold.", "They'll hold.", "They will."), q('Tallis?', "Who's Tallis?", "Youngest of us. Loudest. Best shot.")],
  ["The lift comes round every hour. Hold till it does. Then hold till it comes again.", b("Every hour.", "Every hour.", "Every hour."), h("All day.", "All day if we must.", "If we must.")],
], [["Twelve more Wardens. That's twenty-nine up here. More Wardens above the clouds than in all our history.", k("Proud.", "Be proud.", "I am.", rg(2)), f("Keep counting.", "Keep counting.", "I will.")]]);
L('yss2', [
  ["Each seal has a name. Ask for theirs and they'll show you. They're proud of them. They're all they have left.", q('Who takes them?', "Who's taking the names?", "That's what I need to know."), k("I'll read them.", "I'll read them gently.", "Thank you.")],
  ["If anyone asks for yours, don't give it. Not even a nickname. Not even 'Lightkeeper'.", b("Nothing.", "Nothing, then.", "Nothing."), f("I'll make one up.", "I'll make one up.", "Make it a good one.")],
], [["A priest. With a ledger. Of course. It's always a ledger.", h("Burn it.", "Then burn the ledger.", "Not yet. Soon.", rg(1)), b("Find the priest.", "Find the priest.", "We will.")]]);
L('yss3', [
  ["Holm. Good captain. Hard captain. He'll be thin. Up here, you forget to eat if nobody reminds you.", q('Why desert?', "Why did they desert?", "They came down too fast. They saw the ground. It was too much."), k("Gently.", "Gently, then.", "If he lets you.")],
  ["If he won't stop, he won't stop. But ask him his name first. If he says it, he's still Holm.", b("His name.", "Ask his name.", "First thing."), h("And if not?", "And if he doesn't say it?", "Then he's not Holm.")],
], [["He remembered. At the end, he remembered. That's something. That's a lot, up here.", k("It's a lot.", "It's a lot.", "It's everything.", rg(2)), b("I'm sorry.", "I'm sorry about Holm.", "So am I.")]]);
L('yss4', [
  ["Morwen thinks the Commodore will get us all killed. She's not wrong. She just hasn't noticed it's working.", f("Not wrong.", "She's not wrong.", "Don't tell the Commodore."), q('Don\'t kill her?', "Why not kill her?", "Because she's the best sailor I ever met.")],
  ["Beat her. Then ask her what she wants. She'll say 'out'. Offer her 'up' instead.", b("Up.", "Offer her up.", "Up."), k("She'll take it.", "She'll take it.", "She might.")],
], [["In the brig. Making a list of everything wrong with our rigging. It's a long list. It's a good list.", f("Hire her.", "Hire her.", "Thinking about it.", rg(2)), b("Fix the rigging.", "Fix the rigging.", "Already started.")]]);
L('yws2', [
  ["It's an eye. In the storm. It blinks. When it blinks, the lightning comes. When it opens, the storms turn to look at you.", q('Whose eye?', "Whose eye is it?", "That's the question nobody wants to answer."), h("Close it.", "Close it.", "Close it.")],
  ["Don't stare back. I stared back. I couldn't hold a bow for a day.", b("No staring.", "No staring.", "None."), f("I'll wink.", "I'll wink at it.", "...Try it.")],
], [["Blind storms. I could kiss them. I won't. Lightning.", f("Wise.", "Wise.", "Very.", rg(1)), k("Well held.", "You held well.", "We did.")]]);
L('yss5', [
  ["Halvor's made lightning for three hundred years. He's never made anything else. He's very proud of his lightning.", q('Ships?', "What kind of ships?", "Ships with no doors. Ships that don't need air."), k("Talk to him.", "Talk to him first.", "If he'll listen.")],
  ["If he's building something that goes up, it's for them. Not for anyone with lungs.", h("Then it stops.", "Then it stops.", "Then it stops."), b("Stop Halvor.", "Stop Halvor.", "Stop Halvor.")],
], [["Hulls without doors. For things that don't need to breathe. That's what they want to send. Or bring.", b("We stopped it.", "We stopped it.", "This time.", rg(1)), k("Breathe.", "Breathe, Ammara.", "I'm trying.")]]);
L('yws3', [
  ["Tempest is the Empress's brother. If anyone up there has a name, it's him. If anyone could stop this, it's him.", q('Why hasn\'t he?', "Why hasn't he stopped it?", "Ask him. Ask him before you fight him."), k("I'll ask.", "I'll ask him.", "Good.")],
  ["He holds the storms that keep Halcyon apart. Beat him, and the way opens. Don't, and nothing does.", h("I'll beat him.", "I'll beat him.", "Bring him down."), b("Or bring him to talk.", "Or bring him to talk.", "Better. Harder.")],
], [["A warning. From a man who still has his name. Lirael needs to hear this. Lirael was right.", b("Go tell her.", "Go and tell her.", "I'll send word.", rg(1)), k("He's still in there.", "He's still in there.", "Holding on.")]]);
L('yss6', [
  ["Aurion's never lost. He sits on a throne of lightning and the throne sits on him. Nobody's seen where one ends.", q('Never?', "Never lost?", "Never fought anyone, either. Not in a thousand years."), h("First time.", "First time for everything.", "That's the spirit!")],
  ["Twelve of you. Good boots. Rubber soles, if Fennick's made them. Fennick's made them. They're terrible. Wear them.", f("Terrible boots.", "Terrible boots.", "Wear them!"), b("Twelve.", "Twelve.", "Twelve.")],
], [["The Gate's open. I'm going to sail through it in the Resolute. Slowly. With everyone watching. I've earned slowly.", k("You've earned it.", "You've earned it.", "We all have.", rg(2)), f("Wave.", "Wave as you go.", "I'll wave at everyone.")]]);
L('ycs1', [
  ["Lirael never gave her name. Neither did her soldiers. They're the only Halcyon who'll look you in the eye.", q('How many?', "How many of them are left?", "Forty. Holding a fort meant for four hundred."), k("I'll find them.", "I'll find them.", "Tell them we came.")],
  ["Cross the cloud-bridge. Don't look down. The cloud-bridge doesn't like being looked at.", f("Rude bridge.", "Rude bridge.", "Very."), b("Don't look down.", "Don't look down.", "Never.")],
], [["Forty of us, and now one of you. The odds just got slightly better. Sit. Eat. We don't have much. We share it.", k("Thank you.", "Thank you.", "Unbowed. Remember the word.", rg(2)), b("Unbowed.", "Unbowed.", "Unbowed.")]]);
L('ycs2', [
  ["The pillars hum different notes. The guardians listen for an order. Play the wrong order and they think you're an enemy.", q('Which order?', "What's the right order?", "If I knew, I'd play it myself."), b("I'll work it out.", "I'll work it out.", "Good.")],
  ["The Empress grew them from her own garden glass. They're beautiful. They're also very sharp.", f("Sharp and beautiful.", "Sharp and beautiful.", "Like her."), k("Waiting's better.", "Waiting's better than fighting.", "Much better.")],
], [["They're waiting. For an order. Nobody's given them one in a year. I don't know what to tell them.", k("Tell them to rest.", "Tell them to rest.", "...Rest. Yes.", rg(2)), b("Guard the fort.", "Tell them to guard the fort.", "Ha. Yes.")]]);
L('ycs3', [
  ["He set up a desk in the square. People queued. They thought it was a census. For the guests. They queued, Lightkeeper.", k("They didn't know.", "They didn't know.", "No. That's the worst of it."), q('Still there?', "He's still at his desk?", "Still taking names. From anyone left.")],
  ["Burn the register. Every page. Whatever's written there, they've already taken. Nothing else goes in it.", h("Burn it.", "Burn it.", "Every page."), b("And Venn?", "And Venn?", "Venn can't remember his own name. Be quick.")],
], [["No more names from that list. Ever. I'll sleep tonight. First time.", k("Sleep.", "Sleep.", "I will.", rg(2)), b("Next, the heir.", "Next, the heir.", "Next.")]]);
L('ycs4', [
  ["Tempest guards the Sun Palace because they promised to take his name if he doesn't. He's guarding it for them, to keep himself.", q('That\'s the deal?', "That's the deal they made?", "That's the deal."), k("Poor man.", "Poor man.", "He's a prince. He'd hate you saying that.")],
  ["Talk if you can. Fight if you must. Bring him out alive, and with his name. That's all I want.", b("Alive.", "Alive, with his name.", "Alive."), h("If he lets me.", "If he lets me.", "Make him.")],
], [["Three words. 'Lirael was right.' He never once said I was right about anything. We were children together.", k("He meant it.", "He meant it.", "I know he did.", rg(3)), f("Frame it.", "Get it framed.", "Ha. I might.")]]);
L('ycs5', [
  ["She was a good Empress. Kind. Lonely. She buried everyone. They promised her children, and she said yes.", k("I'd say yes.", "Anyone might have said yes.", "Not you. Not me."), q('Is she still in there?', "Is she still in there?", "Somewhere. Find her.")],
  ["The watchers stand beside her throne. They don't fight. They watch. Take them first. Then she's alone with you.", h("The watchers first.", "The watchers first.", "Yes."), b("Twelve.", "Twelve of us.", "Twelve.")],
], [["She asked for you. She wants to say sorry. I told her you'd come. Will you?", k("I'll come.", "I'll come.", "Thank you.", rg(3)), b("Later.", "Later. Let her rest.", "Later.")]]);
L('ycw1', [
  ["Something big's out there. Bigger than a tower. It moves at night. Glass. Singing.", q('What is it?', "What do you think it is?", "Ask it. Then shoot it."), h("Shoot first.", "I'll shoot first.", "Good.")],
  ["Two tents, a crossbow, and me. And now you. That's twice the Wardens Shardwatch had this morning.", f("Twice.", "Twice as many.", "Twice!"), k("We'll hold.", "We'll hold.", "We will.")],
], [["One less glass thing. Hundreds more. But one less. I'll take one less.", b("One less.", "One less.", "One less.", rg(1)), k("Get some sleep.", "Get some sleep.", "After the next one.")]]);
L('ycw2', [
  ["The First Lens was the first thing the Halcyon ever made. They pointed it up. The Starwrights pointed it down.", q('At us?', "At the Underdark?", "At the door. At what's behind it."), h("Break it.", "Break it.", "Into dust.")],
  ["It's guarded. Of course it's guarded. Everything we want to break up here is guarded by something we don't.", f("Story of my life.", "Story of my life.", "Mine too."), b("Through them.", "Through them, then.", "Through them.")],
], [["Let them squint. Let them use their own eyes. They've had it too easy.", f("Squint away.", "Let them squint.", "Ha.", rg(1)), b("Next lens.", "There's another lens?", "There's always another lens.")]]);
L('ycw3', [
  ["It looks like a sunflower. A big one. It turns to face whoever's talking. It turned to face the Starwrights for a month.", q('Drinks light?', "It drinks light?", "And grows. Taller every day."), k("Cut it down.", "Cut it down.", "Before it's taller than the palace.")],
  ["The Empress used to walk there every morning. She'd want it gone. Somewhere under the glass, she'd want it gone.", b("For her.", "For her, then.", "For her."), h("Down it comes.", "Down it comes.", "Good.")],
], [["Enough light to read by. I'm going to sit there and read. Something stupid. Something with a happy ending.", k("Enjoy it.", "Enjoy it.", "I will.", rg(2)), f("Read me one.", "Read me one after.", "Ha. Maybe.")]]);
L('yrs1', [
  ["She's the Archon's daughter. Vael's girl. She stayed up there alone when he closed the stair. She's been watching them all year.", q('Alone?', "All alone?", "With a telescope and a lot of notebooks."), k("I'll find her.", "I'll find her.", "Be kind. She's young.")],
  ["The Stair's long. Longer than the Spire. Bring food. Bring warm things. She won't have either.", b("Food and blankets.", "Food and blankets.", "Good."), f("A pie.", "I'll bring her a pie.", "She'll cry.")],
], [["I've got notebooks. Twelve of them. Everything they've done, every night, for a year. Read the first one. Then we'll talk.", k("I'll read.", "I'll read all of them.", "Thank you.", rg(2)), b("Show me.", "Show me what matters.", "Sit.")]]);
L('yrs2', [
  ["They walk slowly. They hum. They don't look at each other. Look at nobody and you'll fit right in.", b("Look at nobody.", "Look at nobody.", "Nobody."), q('They volunteered?', "They gave their names willingly?", "Happily. That's the worst kind.")],
  ["The logbook's in a lectern at the edge of the Field. Don't read it there. Bring it back. I'll read it with you.", k("With you.", "We'll read it together.", "Together."), f("I'll peek.", "I might peek.", "Don't peek.")],
], [["Something older. Coming. I don't know what's older than the Starwrights. I'd like to never know.", k("We'll find out together.", "We'll find out together.", "...Together.", rg(2)), b("Write it down.", "Write it down.", "Already am.")]]);
L('yrs3', [
  ["The Great Lens is three storeys tall. One piece of glass. My father helped grind it. I'm sorry, Father.", k("He'd understand.", "He'd understand.", "Would he?"), q('How do I break it?', "How do you break glass that big?", "Hit the mount. It's held by one ring. One very old ring.")],
  ["They'll fight to keep it. It's how they see. Take their eyes away and they're just tall and quiet and lost.", h("Blind them.", "Blind them.", "Yes."), b("The ring.", "The ring, then.", "The ring.")],
], [["My father ground that lens for nine years. It took you a minute. I'm not sad. I'm not. I'm a little sad.", k("It's fine to be sad.", "It's fine to be sad.", "Thank you.", rg(3)), b("It had to go.", "It had to go.", "It did.")]]);
L('yrs4', [
  ["They take things apart. Carefully. Like a clock. Then they put them back slightly wrong and see what happens.", q('Practising?', "Practising for what?", "For Vhorun. For opening him up."), h("End it.", "End it.", "End it.")],
  ["The Unmaker is the one who does the work. Long fingers. Very gentle. Don't let it touch you.", b("No touching.", "No touching.", "None."), k("I'm sorry for them.", "I'm sorry for what it did.", "So am I.")],
], [["They'd take their own child apart to see why it went wrong. What does that make them? What does that make us, if we let them?", b("We won't.", "We won't let them.", "No.", rg(2)), k("Hush.", "Hush. Rest.", "In a minute.")]]);
L('yrs5', [
  ["Ithrel is standing in the Gate. Holding it open with her hands. Waiting for the others. They're on their way. You can see their lights.", q('How many?', "How many lights?", "I stopped counting at forty."), h("Close it.", "Close it.", "Close it.")],
  ["Everyone, Lightkeeper. Every Warden, every sailor, every Unbowed. If this fails, there's no one left to try again.", b("It won't fail.", "It won't fail.", "Then go."), k("Everyone.", "Everyone, then.", "Everyone.")],
], [["The lights stopped. Up there. They're still there. They stopped moving. They're waiting. I'll watch. Somebody has to.", k("Not alone.", "Not alone, you won't.", "...Thank you.", rg(3)), b("Watch.", "Watch, then.", "I always do.")]]);
L('yrw1', [
  ["Nine of us. We lost ten on the way up. I'll carve every name.", k("I'm sorry.", "I'm sorry for the ten.", "Don't be. Be here."), q('What comes out?', "What comes out of the Lens?", "Light that walks. Cold light.")],
  ["Hold the Lens till dawn. Then hold it again. That's the job. It's always been the job.", b("Till dawn.", "Till dawn.", "Till dawn."), h("And after.", "And after.", "And after.")],
], [["Nineteen names. I'll carve them tomorrow. Today I'm going to sit down. First time since the Spire.", k("Sit.", "Sit.", "I'm sitting.", rg(2)), b("You earned it.", "You earned it.", "We did.")]]);
L('yrw2', [
  ["The fallen star was a Halcyon pilgrimage. People walked there to see it. The Starwrights took the pilgrims and made them into a fence.", k("Free them.", "Free them.", "Unmake them. Kindly."), q('A star fell?', "A star actually fell?", "A piece of one. It's still warm.")],
  ["The Scar-Warden is the biggest of them. It was a priest. It's very tall now.", h("Tall falls harder.", "Tall falls harder.", "Good."), b("The Warden.", "The Warden, then.", "The Warden.")],
], [["Harmless light. Sad light. I'll take sad over hungry every day.", b("Every day.", "Every day.", "Every day.", rg(1)), k("Light a lamp there.", "Someone should light a lamp there.", "Someone will.")]]);
L('yrw3', [
  ["Selun sang to the sky. She thought she was calling friends. She was calling them.", q('Does she know?', "Does she know what she did?", "She knows. She's still singing."), k("Talk to her.", "I'll talk to her.", "She might listen.")],
  ["Stop her. Whatever that means. I'll trust you with whatever that means.", b("Whatever it means.", "Whatever it means.", "Whatever it means."), h("Stop her.", "Stop her.", "Stop her.")],
], [["'I'll finish it.' I keep hearing it. I hope she meant the closing. I'm afraid she meant the opening.", b("We'll see.", "We'll find out.", "We will.", rg(1)), k("Rest, Oriel.", "Rest, Oriel.", "Wardens don't rest.")]]);

// ======================= the Wound =======================
L('xw1', [
  ["Joss carries the lamp. You carry Joss, if it comes to that. He's slow. He's careful. Careful's slow.", f("Carry Joss.", "I'll carry Joss.", "He'd hate that."), q('Every night?', "A lamp every night?", "Every night. They eat one a night. We plant one a night.")],
  ["At the rim, don't look down. The Wound looks back. It doesn't do anything. It just looks.", b("Don't look down.", "Don't look down.", "Don't."), k("I'll watch Joss.", "I'll watch Joss instead.", "Good.")],
], [["Mira worries. Tell her the lamp's lit. That's all she needs to hear. That's all any of us need.", k("I'll tell her.", "I'll tell her.", "Good.", rg(1)), b("Lit.", "It's lit.", "It's lit.")]]);
L('xw2', [
  ["The creatures eat his scales. The light inside them is somebody's. A hearth. A child's night-candle. A lighthouse.", k("We'll get it back.", "We'll get it back.", "Some of it."), q('Hoods?', "Hood them how?", "Thick cloth. Tight. Like falconry.")],
  ["Bring them alive if you can. If they die, the light goes out. Stolen light doesn't survive twice.", b("Alive.", "Alive.", "Alive."), f("Falconry.", "Light falconry.", "Something like that.")],
], [["Some of it's people's. I'll let it out slowly. Some of it might go home. I like to think it goes home.", k("It goes home.", "It goes home.", "I'll believe that.", rg(2)), b("Four.", "Four hoods.", "Four.")]]);
L('xw3', [
  ["Brask was my second. Thirty years. He's in there, upside down, with the rest. I don't know what he is now.", q('Brask?', "What was he like?", "Loud. Fair. Hated stairs. Now he lives on a ceiling."), k("I'll find him.", "I'll find him.", "Find out what he is.")],
  ["The Torn Heart is what's holding the halls together. Break it and they fall into the Wound. Properly. Buried.", h("Break it.", "Break it.", "Break it."), b("Buried.", "Buried, then.", "Buried.")],
], [["A candle. For Brask. For all of them. Mira will light it. I can't.", k("I'll light it.", "I'll light it with her.", "...Thank you.", rg(2)), b("Buried.", "They're buried.", "Properly.")]]);
L('xw4', [
  ["They sit on the rim with their feet hanging over. They sing into the dark. And every night, a little closer, it sings back.", q('What sings back?', "What sings back?", "I don't want to know."), h("Stop them.", "Stop them.", "Stop them.")],
  ["Some of them are Compact. Some are Corrand. I'd like the Corrand ones alive, so I can have words.", b("Alive.", "Alive, then.", "If possible."), f("Words.", "Strong words?", "Very strong.")],
], [["The rim is Corrand's. The song is over. I'll sleep, if anything can sleep near that hole.", k("Try.", "Try.", "I'll try.", rg(1)), b("Held.", "Held.", "Held.")]]);
L('xw5', [
  ["It's a piece of him. Something he left when he passed. It cries all night. The Choir-Mother sits beside it like a nurse.", q('Why cry?', "Why does it cry?", "Lost. Like a child lost at a market."), k("End it kindly.", "End it kindly.", "If you can.")],
  ["She'll fight for it. She thinks it's hers. She thinks he left it for her.", h("She's wrong.", "She's wrong.", "She's wrong."), b("Past her.", "Past her first.", "Past her.")],
], [["The wind. I can hear the wind. I've been listening to crying so long I forgot wind was a sound.", k("Listen to it.", "Listen to it a while.", "I am.", rg(2)), f("Nice wind.", "Nice wind.", "Lovely wind.")]]);
L('xw6', [
  ["The Spine is his tunnel. He climbed it. It's still warm. The walls still move a little.", q('A shadow?', "A shadow that didn't keep up?", "Part of him that was too slow. Now it's angry."), h("Kill it.", "Kill it.", "Kill it.")],
  ["At the top you'll see two roads. West, into the March. North, into the ice. Come back and tell me which one he took.", b("Which road.", "Which road. Got it.", "Good."), k("I'll come back.", "I'll come back.", "Do.")],
], [["Both roads. He took both. He's bigger than one road. Choose which you walk first. I'll hold the other.", b("West first.", "West first.", "West."), k("Hold it well.", "Hold it well.", "I will.", rg(1))]]);
L('xw7', [
  ["The Undergate was sealed by the first Compact. A thousand years. It's open now. Everything he left is gathered there.", q('Everything?', "Everything he left?", "Shadows, scraps. A hand."), h("Twenty-four.", "Twenty-four of us.", "Twenty-four.")],
  ["The Hand pulled him up out of the deep. It's still pulling. If it gets hold of the rim, it'll pull the Wound wider.", b("It won't.", "It won't get hold.", "It won't."), k("Mira?", "Is Mira coming?", "Mira will watch. From the rim.")],
], [["I didn't say anything to Mira. She didn't need anything said. She just needed it to be over.", k("It's over.", "It's over.", "This part.", rg(2)), b("Next part.", "Then the next part.", "Then the next.")]]);

// ======================= the Lightless March =======================
L('xm1', [
  ["Every mile, a post. Every post, a candle. Four hundred miles of Candle Road. Travellers used to sing the mile-count.", q('Sing it?', "How did it go?", "One for the gate, two for the bridge, three for the... I've forgotten."), k("One post.", "One post, then.", "One.")],
  ["The gloom eats them. Not the candles, the light. It just drinks it. Keep it off me while I set the wick.", b("Off you.", "Off you, then.", "Good."), h("Let it try.", "Let it try.", "It will.")],
], [["One post lit. Three hundred and ninety-nine to go. I'll be ninety before we're done.", f("Be ninety.", "Be ninety, then.", "Gladly.", rg(1)), k("We'll help.", "We'll help.", "I know.")]]);
L('xm2', [
  ["They're fat on stolen light. Rendered down, it makes tallow that burns longer than any I've made. Don't tell anyone where it comes from.", q('Stolen light?', "Their fat is stolen light?", "Everything down here is."), f("Disgusting.", "That's disgusting.", "Delicious candles, though.")],
  ["Smell like them, walk like them. They're not clever. They're hungry. Hungry things don't look closely.", b("Smell like them.", "I'll smell like them.", "You will. For days."), k("I'll be careful.", "I'll be careful.", "Good.")],
], [["The deep pits. Warm. They sleep there. Tomorrow I set traps. Tonight you take a bath. Please.", f("A bath.", "A bath. Gladly.", "Please.", rg(1)), b("The pits.", "The deep pits.", "The deep pits.")]]);
L('xm3', [
  ["Aldric was a good mayor. Fair. Very fond of the town clock. He still winds it. It still doesn't work.", q('He gives orders?', "He still gives orders?", "To the dead. They obey. They were good citizens."), k("Gently.", "Gently, if I can.", "If you can.")],
  ["Ask him about the King. He was the last to see him ride out. If anyone knows why, Aldric knows.", b("Ask him.", "Ask him first.", "First."), h("Then depose him.", "Then depose him.", "Then depose him.")],
], [["The cathedral. Of course. Aldwin always loved the cathedral. He was married there. I was at the wedding. Merewen wore grey.", k("Grey's nice.", "Grey's nice.", "It was, then.", rg(1)), b("The cathedral.", "The cathedral, then.", "Not yet. The queen first.")]]);
L('xm4', [
  ["They stand at the edge of the light and say the children's names. Sweetly. Mothers' voices. Every night.", q('They know the names?', "How do they know the names?", "They were the children's teachers."), h("Not tonight.", "Not tonight.", "Not tonight.")],
  ["Don't hurt them if you can help it. Put them to sleep. They were my sisters. They still are, somewhere.", k("Asleep.", "Asleep, then.", "Thank you."), b("If they let me.", "If they let me.", "They won't. Try.")],
], [["Asleep. They'll wake. They always wake. But tonight the children slept through. First time in a month.", k("Good.", "Good.", "Very good.", rg(2)), b("Tomorrow, then.", "Tomorrow, again.", "Tomorrow.")]]);
L('xm5', [
  ["She asked the stars to talk to her for a hundred years. They never did. Then the dark did. She said yes before it finished asking.", k("Poor woman.", "Poor woman.", "Yes."), q('Calling it how?', "How's she calling the dark?", "Into the trees. They grow toward her. They walk.")],
  ["The wood moves. Don't stop moving yourself. Trees that walk can trip you.", b("Keep moving.", "Keep moving.", "Always."), h("End her.", "End her.", "End her.")],
], [["Still. The trees are still. I could hear them growing. Like knuckles cracking. All night. Now nothing.", k("Sleep.", "Sleep, Sister.", "I might.", rg(2)), f("Quiet wood.", "Quiet wood.", "Lovely.")]]);
L('xm6', [
  ["Merewen was afraid of growing old. Everyone knew. She'd stand in front of mirrors and count lines. The King loved her for it.", q('He gave her the dark?', "He opened the gate for her?", "So she'd never age. That's what Mourne's sisters say."), k("That's love.", "That's a kind of love.", "A terrible kind.")],
  ["The Court of Shadows is her court. Everyone in it is beautiful. Nobody in it is alive.", h("Then she ends.", "Then it ends.", "Then it ends."), b("The Queen.", "The Queen, then.", "The Queen.")],
], [["She was young. Still young. He kept her young. That's the worst thing I've heard in a long life.", k("I'm sorry.", "I'm sorry, my lord.", "So am I.", rg(2)), b("The King next.", "The King next.", "The King next.")]]);
L('xm7', [
  ["Aldwin was my friend. My king. We rode together. He sat on that throne and opened the gate, and I don't know why, and I'll never know.", q('Never know?', "You'll never know why?", "He won't say. He'll just fight."), k("I'm sorry.", "I'm sorry, Aldous.", "Don't be. End it.")],
  ["Twenty-four of you. Every candle in Candlehold, lit, behind you. Every one Nell's made this year.", b("Twenty-four.", "Twenty-four.", "Twenty-four."), h("Close the gate.", "Close the gate.", "Close it.")],
], [["Grey. The sky's grey. I'll take grey. I'll take grey for the rest of my life and never complain about weather again.", f("You'll complain.", "You'll complain eventually.", "Not for a year.", rg(2)), k("Grey's good.", "Grey's good.", "Grey's wonderful.")]]);

// ======================= the Frostcrown =======================
L('xf1', [
  ["Hulks are slow. Wisps are fast. Keep the wisps off me. Leave the hulks. They'll get bored.", b("Wisps.", "Wisps, then.", "Wisps."), q('Bored?', "The hulks get bored?", "Everything gets bored up here. It's the cold.")],
  ["We're the children of the prisoners. We know every road the tithe-wagons take. We'll show you all of them.", k("Thank you.", "Thank you.", "Don't thank me. Keep up."), h("Lead.", "Lead.", "Keep up.")],
], [["Warm your hands. Then let's talk about the cells. Hallvard's waiting. He doesn't wait well.", k("Hallvard.", "Hallvard, then.", "Hallvard.", rg(1)), f("Warm hands.", "Warm hands first.", "Always.")]]);
L('xf2', [
  ["The tithe-takers wear grey masks. Faces carved like the Frost-King's. Every one the same. Nobody looks underneath.", q('Every one?', "Every prisoner's in the ledger?", "Every one. Name, cell, date. They're very neat."), b("The ledger.", "The ledger.", "The ledger.")],
  ["Your mother had cell nine. I had cell twelve. We talked through the wall. She talked about you. Every day.", k("Tell me.", "Tell me what she said.", "Later. Get the ledger."), h("Cell nine.", "Cell nine.", "Cell nine.")],
], [["Still alive. Still in nine. Still talking, I'd bet. She never stopped talking.", k("She's alive.", "She's alive.", "She's alive.", rg(3)), b("Then we go.", "Then we go and get her.", "Soon.")]]);
L('xf3', [
  ["The Tithe-Master rides with every wagon. He counts the prisoners off. He's never lost one. He's proud of that.", h("He loses the ledger.", "Then he loses the ledger.", "Good."), q('Ten years?', "Ten years of prisoners?", "Hundreds. Thousands. All in one book.")],
  ["Bring the ledger back. We'll find every name. We'll find every family. Somebody should tell them.", k("Every family.", "Every family.", "Every one."), b("The ledger.", "The ledger.", "The ledger.")],
], [["'Asks questions.' That's what they wrote about your {rel}. That's the nicest thing in the whole book.", k("Sounds like {name}.", "That sounds like {name}.", "I bet it does.", rg(3)), b("Cell nine.", "Cell nine.", "Cell nine.")]]);
L('xf4', [
  ["Through the ice, you can see the cells. Shapes. Shadows. Some of them move. Just look. Don't call out.", q('Why not call?', "Why can't I call out?", "Because the jailers listen too."), k("Just look.", "Just look.", "Just look.")],
  ["She'll see you. If she's at the window, she'll see you. Wave. Just once. Small.", k("Small.", "Small.", "Small."), b("Once.", "Once.", "Once.")],
], [["She knows. She saw. I saw her see. She put her hand on the ice.", k("We're coming.", "We're coming.", "We're coming.", rg(3)), b("Soon.", "Soon.", "Soon.")]]);
L('xf5', [
  ["The heart's in the middle of the glacier. Blue. Beating. Every beat, the ice gets thicker.", q('Whose heart?', "Whose heart is it?", "The Frost-King's. One of them. He's got more than one."), h("Break it.", "Break it.", "Break it.")],
  ["When it breaks, the glacier cracks. The cells open. And everyone in them can walk out, if they can still walk.", k("They'll walk.", "They'll walk.", "We'll carry the rest."), b("Crack it.", "Crack it.", "Crack it.")],
], [["Water. Running water in the Frostcrown. Children are standing in it with their boots off. They've never felt it.", k("Let them.", "Let them.", "I am.", rg(2)), f("Cold?", "Is it cold?", "Freezing. They love it.")]]);
L('xf6', [
  ["Hrimgar has every key in the Frostcrown on his belt. He sleeps in them. He'll fight in them.", q('Every key?', "Every key?", "Hundreds. He jingles."), h("Then he jingles.", "Then he jingles once more.", "Good.")],
  ["Cell nine's at the bottom. It always is. Bring {him} up into the light. Slowly. {Her} eyes won't be used to it.", k("Slowly.", "Slowly.", "Slowly."), b("The bottom.", "The bottom, then.", "The bottom.")],
], [["Look at you. Taller. Thinner. Is that a scar? Where did you get that scar? No. Later. Tell me later. Just stand there.", k("I'm here.", "I'm here.", "You're here.", rg(3)), f("It's a good scar.", "It's a good scar.", "It's a terrible scar. Come here.")]]);
L('xf7', [
  ["Ulvhar's still crowned. He calls himself Undying now. He's had a hundred years to grow into the name.", q('Undying?', "Can he die?", "Everything can. Some things take longer."), h("I'll be patient.", "I'll be patient.", "Ha.")],
  ["Twelve of you. Every Thawborn who can hold a spear will wait at the foot of the throne. We'll come up if you shout.", b("I'll shout.", "I'll shout if I need you.", "Shout loud."), k("Stay safe.", "Stay safe down there.", "You first.")],
], [["The sun. On the snow. I've never seen it. None of us have. Children are crying. Old men are crying. Hallvard's laughing.", k("Let them.", "Let them cry.", "Everyone's crying.", rg(3)), f("Hallvard's laughing?", "Hallvard's laughing?", "He hasn't laughed in eleven years.")]]);

// ======================= the Throat of the World =======================
L('xt1', [
  ["She hasn't looked yet. She's been standing at the edge for an hour. She says she's waiting for you.", q('Why me?', "Why wait for me?", "Because you'll look first. Then she can."), k("I'll look first.", "I'll look first.", "Thank you.")],
  ["It's deep. Deeper than the Wound. Deeper than anything. He's down there, curled up, breathing.", b("Breathing.", "Breathing.", "Breathing."), h("Not for long.", "Not for long.", "Not for long.")],
], [["It looked at us. I swear it looked. I'm still standing. Are you still standing?", k("Still standing.", "Still standing.", "Good.", rg(2)), b("Hold my hand.", "Hold my hand.", "...Only for a minute.")]]);
L('xt2', [
  ["They watch through lenses. Small ones. Everywhere. They hum. If you hear humming in a quiet place, look up.", q('Where are they?', "Where are the lenses?", "On poles around the camp. They think we haven't noticed."), b("Steal one.", "Steal one, then.", "Quietly.")],
  ["Don't let them see your face. If they see your face, they'll want your name.", k("No face.", "No face.", "No face."), f("A mask.", "I'll wear a mask.", "A good one.")],
], [["They're looking at us. All of us. They have been for days. They're waiting for him to die.", b("Why wait?", "Why wait for that?", "To take what's left.", rg(1)), h("They won't.", "They won't get it.", "No.")]]);
L('xt3', [
  ["Bite marks the size of houses. The ground's soft where he chewed. And in the biggest, something lives.", q('Something?', "What lives there?", "A mouth. Just a mouth."), h("Then it closes.", "Then it closes.", "Good.")],
  ["Watch for the blue light. Our temple flame. It's down there somewhere, inside him. If you see it, tell me which way.", k("I'll watch.", "I'll watch for blue.", "Thank you."), b("Which way.", "Which way. Got it.", "Good.")],
], [["Still there. Still moving. I can feel it now. Three hundred miles I walked to feel this.", k("It's close.", "It's close.", "Very close.", rg(2)), b("We'll get it.", "We'll get it back.", "We will.")]]);
L('xt4', [
  ["The pilgrims are inside his ribs. Still singing. The herald sits with them and says it's a family matter.", q('Family?', "A family matter?", "The Starwrights' family. Vhorun is their child."), h("Silence it.", "Silence it.", "Silence it.")],
  ["Don't listen to the herald. It's polite. It's very polite. It'll make you feel rude for fighting it.", b("I'll be rude.", "I'll be rude.", "Good."), f("I'm always rude.", "I'm always rude.", "I'd noticed.")],
], [["They used those words at court. 'A family matter.' Before they took the Empress's son. I hate those words.", k("I'm sorry.", "I'm sorry, Ammara.", "Don't be.", rg(1)), b("Next.", "Next, then.", "Next.")]]);
L('xt5', [
  ["Climb down the crack in his side. The heart beats once a minute. Every beat, the lights in the sky dim.", q('The sky dims?', "The sky dims when it beats?", "Watch tonight. You'll see."), h("Stop it.", "Stop it.", "Stop it.")],
  ["If the lights go out while you're down there, we'll know you've failed. Please don't let the lights go out.", k("They won't.", "They won't go out.", "Promise."), b("Down.", "Down, then.", "Down.")],
], [["We thought we'd lost you. They went dim. Then they came back. Brighter. Everyone cheered. I didn't. I was crying.", k("You can cheer now.", "You can cheer now.", "Hooray.", rg(2)), b("Brighter.", "Brighter.", "Brighter.")]]);
L('xt6', [
  ["Everyone's here, Lightkeeper. Everyone. Look at them. Every lantern from every kingdom.", k("Everyone.", "Everyone.", "Everyone."), q('Enough?', "Is it enough?", "It has to be.")],
  ["Twenty-four go down. Everyone else holds the lanterns at the rim. If he looks up, he sees all of it.", h("Let him look.", "Let him look.", "Let him look."), b("Down.", "Down, then.", "Down.")],
], [["The lights are going home. All of them. That one's my mother's lamp. That one's Deepwatch. That one's... I don't know. Somebody's.", k("Somebody's.", "Somebody's.", "Somebody's.", rg(3)), b("Home.", "Home.", "Home.")]]);
L('xt7', [
  ["Seven of them. Walking. Not looking at anyone. They don't care about us. They care about him.", q('What will they do?', "What do they want?", "To take him home. Whatever that means."), k("I'll stand with you.", "I'll stand with you.", "Thank you.")],
  ["If they speak, let me answer. I've been waiting forty years to say something to whoever made him.", b("You answer.", "You answer.", "I will."), h("And if they fight?", "And if they fight?", "Then you answer.")],
], [["They took his hunger. Just the hunger. In a lantern. Then they left. One of them looked back. Just once.", q('Which one?', "Which one looked back?", "The last. The tallest."), k("Rebuild the Lamp.", "Go rebuild your Lamp.", "I will.", rg(2))]]);
L('zl1', [
  ["Not all of them. Some. In the west. Little ones. Shrines. Then villages. Then whole valleys.", q('Who\'s putting them out?', "Who's putting them out?", "Nobody. That's what scares me. They just go."), b("Then we find out.", "Then we find out.", "Then we find out.")],
  ["A bad knee and a lantern. That's what I'm bringing. You'll bring the rest.", f("Bad knees are fine.", "Bad knees are fine.", "Easy for you to say."), k("I'll bring the rest.", "I'll bring the rest.", "I know.")],
], [["West, then. Into the Lampless Reach. I've never been. Nobody's been. It's on the map as a smudge.", f("A smudge.", "A smudge.", "A very large smudge.", rg(1)), b("West.", "West.", "West.")]]);
