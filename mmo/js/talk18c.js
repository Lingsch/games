// Build 18c: the story's conversations, levels 35-50. The Lampless Reach to the Waking Heart.
import { C } from './convo18.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const HEAL = ['cleric', 'aegis', 'lifebinder', 'druid'], FIGHT = ['bulwark', 'wardancer', 'bladewarden', 'monk'], ROGUE = ['longwatch', 'knifeshade', 'blightblade', 'bard'], MAGE = ['elementalist', 'warlock', 'binder', 'illusionist'];
const gold = n => ({ fx: { gold: n } }), pot = n => ({ fx: { now: { pot: n } } }), flag = (k2, v, more) => ({ fx: { flag: ['t18_' + k2, v], ...(more || {}) } });
const fl = (k2, v) => ['t18_' + k2, v];
const rg = (n, g) => ({ fx: { regard: n, ...(g ? { gold: g } : {}) } });

// ======================= the Lampless Reach =======================
C('zl2', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Find the order.", "I'll find the order.", "It's written somewhere. It always is."), q('The First Lamp?', "The First Lamp?", "Before the Great Lamp. Before anyone. Somebody had to light the first one."), k("You're tired.", "You're tired, Mira.", "I'm always tired now. It's fine.")],
  ["If they light, we'll see them from here. All the way down the road. Like when I was a girl.", k("Then we'll see them.", "Then you'll see them tonight.", "Promise me.", flag('zl2', 'promise')), f("You were a girl once?", "You were a girl once?", "Briefly. I didn't care for it.")],
], done: [
  [null, b("All down the road.", "All down the road.", "Like the old days."), ['k', 'I promised.', "I said you'd see them.", "You did. Thank you.", { need: { flag: fl('zl2', 'promise') }, fx: { regard: 2, gold: 5 } }]],
] });
C('zl3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'm in.", "Count me in.", "Of course you are."), q('An order?', "An order? Like the old lamplighters?", "They kept the roads lit. Every road. For centuries."), f("We need a better name.", "We need a better name than 'the lamp people'.", "Lamplighters is a better name. Obviously.")],
  ["It's not much of an army. Three of us and a lot of lamps.", k("It's enough.", "It's enough.", "It's a start."), b("Armies need swords.", "Armies need swords. We've got those.", "We've got lamps. Swords are for later.")],
], done: [
  [null, b("Not an army.", "Not an army.", "That's the point."), k("Lamplighters, then.", "The Lamplighters, then.", "The Lamplighters.", rg(2, 5))],
] });
C('zl4', { likes: 'b', dislikes: 'k', offer: [
  [null, b("I'll stand.", "I'll stand at your door.", "Good."), q('Blind-Eye?', "How long have you been blind?", "Long enough to stop counting. I hear better than you."), k("Directions are cheap.", "You don't have to pay for help.", "Everyone pays for something. I'm paying in directions.")],
  ["They come from the left. Always the left. I don't know why. I've stopped asking.", b("Left.", "Watch the left.", "Good."), f("Maybe they're left-handed.", "Maybe they're left-handed.", "...That's the stupidest thing anyone's said to me. I like it.", rg(2))],
], done: [
  [null, b("Ask the questions.", "Now. Directions.", "East past the shrines. Then the Abbey. Then trouble."), k("You held too.", "You held too.", "I held a candle. You held the door.", gold(5))],
] });
C('zl5', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll keep one with you.", "I'll keep one with you.", "Good."), q('A promise?', "Every shrine's a promise?", "To keep it lit. To come back. To not let the dark win."), b("Which shrine?", "Which shrine, Brother?", "The last one. Furthest out.")],
  ["Something waits past the last shrine. It's been waiting for them to light.", h("Then it gets me instead.", "Then it gets me instead.", "Brave."), b("Understood.", "Understood.", "Come.")],
], done: [
  [null, b("One kept.", "One kept.", "That's how it starts."), k("You prayed well.", "You prayed well, Brother.", "I prayed. Thank you for listening.", rg(1, 5))],
] });
C('zl6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll look.", "I'll look at them, and the shrines.", "Look properly."), q('Bigger how?', "Bigger how?", "I can hear them breathe. Deeper. Like bellows."), k("You're frightened.", "You're frightened.", "I've been frightened for a year. This is different.")],
  ["If it's the light, Lightkeeper... I don't want it to be the light.", k("We'll find out.", "We'll find out together.", "Together, then."), b("Whatever it is.", "Whatever it is, we'll know.", "Good.")],
], done: [
  [null, b("Our light.", "It's our light. Feeding them.", "The worst news all year."), h("Then we feed them less.", "Then we find who's feeding them on purpose.", "On purpose? ...Gods.", flag('zl6', 'purpose', { gold: 5 }))],
] });
C('zl7', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Kill it.", "Kill it.", "Good."), q('A crown of lamps?', "A crown of your lamps?", "Twelve of them. Welded. It wears my work on its head."), f("Fashionable.", "At least it's fashionable.", "It's got my best lamp on the front.")],
  ["Bring the lamps back if you can. I'll melt them down. Start again.", b("I'll bring them.", "I'll bring them.", "Good.", flag('zl7', 'lamps', { gold: 4 })), k("You made them all?", "You made every one?", "Every lamp in this Reach. Forty years.")],
], done: [
  [null, b("Your lamps.", "Your lamps.", "My lamps."), ['k', 'All twelve.', "All twelve. Not a dent.", "...A few dents. I'll beat them out. Thank you.", { need: { flag: fl('zl7', 'lamps') }, fx: { regard: 3 } }]],
] });
C('zl8', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Kill it. Watch who mourns.", "Kill it. See who mourns.", "Yes."), q('They let it drink?', "The Abbey lets it drink the candles?", "They bring it oil. Like feeding a cat."), k("You don't want to be right.", "You don't want to be right about them.", "No.")],
  ["I grew up in that Abbey. They taught me to read. I'd like to be wrong.", k("Maybe you are.", "Maybe you are.", "Maybe."), h("You're not.", "You're not wrong.", "...I know.")],
], done: [
  [null, b("Covenant.", "The Houndmistress is Covenant.", "They all are."), k("You knew.", "You did know. It's all right.", "It isn't. But thank you.", rg(2, 5))],
] });
C('zl9', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Hard.", "I'll ask him hard.", "Good."), q('Teaching them?', "Teaching the Unlit to wait?", "By the shrines. Like dogs."), b("Then he stops.", "Then he stops.", "Yes.")],
  ["He was kind to me once. He taught Oona. Don't tell her I said hard.", b("I won't.", "I won't tell her.", "Good."), ['h', "[Remember] Someone's feeding them.", "Someone's feeding them on purpose. Dov and I worked it out.", "...Then ask him who.", { need: { flag: fl('zl6', 'purpose') }, fx: { gold: 5 } }]],
], done: [
  [null, b("Vesper.", "A woman. Vesper.", "Vesper."), q('Marrow?', "Brother Marrow?", "She left him behind. Gods. Marrow.")],
] });
C('zl10', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Stop it eating.", "Stop it eating.", "Yes."), q("Vhorun's hunger?", "What's left of Vhorun's hunger?", "The part the Starwrights didn't catch."), k("You'll be at the top?", "You'll wait at the top?", "With a lamp. Always.")],
  ["Marrow fed it every shrine we lit. Every promise.", k("We'll keep the promises.", "We'll keep the promises anyway.", "Yes.", rg(2)), h("Then he answers for it.", "Then he answers for it.", "If we find him.")],
], done: [
  [null, b("The Dusk Covenant.", "The Dusk Covenant.", "They want the makers back."), h("Bright enough.", "They want it bright enough to be seen.", "Stars above.", gold(8))],
] });
C('zl11', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Into the sea.", "Into the sea, then.", "Down the drowned stair."), q('A city?', "A city under the Dusk Sea?", "The lamp-divers. Oona's people."), f("Hesk will love this.", "Hesk is going to love this.", "She's going to hate it. Then love it.")],
  ["Oona's mother was a diver. She never came back up.", k("Maybe we'll find her.", "Maybe we'll find out what happened.", "...Thank you.", rg(2)), b("Understood.", "Understood.", "East, past the hills.")],
], done: [
  [null, f("Give her an hour.", "Give her an hour and shut up.", "Ha. Yes."), b("East.", "East, then.", "We'll catch you up.", gold(5))],
] });

// ======================= the Dusk Hollows =======================
C('zh1', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Bring Pell back.", "I'll bring Pell back.", "Good."), q('Lost his nerve?', "What happened to him?", "Saw an angler. Up close. Teeth like a fence."), f("I'm very stubborn.", "Oona's right. I'm very stubborn.", "Good. Stubborn lives, down here.")],
  ["Breathe slow. Down here, fast breathing kills you before the anglers do.", b("Breathe slow.", "Breathe slow.", "Good."), f("I'll breathe very slowly.", "I'll breathe extremely slowly.", "Not that slowly.")],
], done: [
  [null, b("Breathing slow.", "Pell's breathing slow.", "Good."), k("He was brave.", "He was brave, coming back.", "He was terrified. Same thing, down here.", rg(2, 5))],
] });
C('zh2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll come.", "I'll come down with you.", "Good boy. Girl. Whichever."), q('Something with teeth?', "Something with teeth?", "Big. Old. Hungry for pearls."), f("Pearls aren't food.", "Pearls aren't food.", "Tell it that.")],
  ["I've dived for pearls for sixty years. I'm not stopping for one fish.", k("You won't have to.", "You won't have to.", "I know."), b("Stay behind me.", "Stay behind me.", "I'll stay beside you. I'm old, not slow.")],
], done: [
  [null, k("Don't cry.", "Don't cry, Nhu.", "I'm not crying. It's sea water.", rg(3)), b("A year of light.", "A year of light.", "A year.")],
] });
C('zh3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Her orders. Unseen.", "Her orders. She won't know.", "Good."), q('Our diving suits?', "They're wearing your suits?", "Brass helms. Ours. Stolen in the spring."), h("I'll take the suits back.", "I'll take the suits back too.", "Later. Orders first.")],
  ["The brass suits are slow. Heavy. You're not. Use that.", b("Fast.", "Stay fast.", "Good."), ['b', '[Rogue] Slow guards are easy.', "Slow guards are easy.", "Then don't get cocky.", { need: { cls: ROGUE }, fx: { gold: 5 } }]],
], done: [
  [null, b("V.", "Signed V.", "V."), h("She'll pay.", "She'll pay for the suits.", "She'll pay for a lot.", gold(5))],
] });
C('zh4', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Turn it off.", "Turn the light off.", "Yes."), q('Three hundred years?', "It's been glowing three hundred years?", "Since before the Hollows were built."), k("Four divers.", "You lost four this year.", "Four. I knew their mothers.")],
  ["They swam to it in their sleep. Smiling. I watched one go.", k("I'm sorry.", "I'm sorry you watched.", "So am I.", rg(2)), b("Not again.", "Not again.", "Not again.")],
], done: [
  [null, b("Dark.", "It's dark.", "Good."), k("They can rest.", "Your four can rest.", "Wherever they are.", gold(6))],
] });
C('zh5', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Kill it.", "Kill whatever's eating them.", "Yes."), q('Feeding pearls?', "They're feeding pearls to something?", "Every pearl the divers ever found."), k("They're your history.", "Those pearls are your history.", "Every one has a name scratched on it.")],
  ["It's very bright out east. Brighter every night.", h("Then I put it out.", "Then I put it out.", "Good."), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, q('Morrow?', "Who was Morrow?", "One of ours. I thought he drowned."), k("He went to her.", "He went to her.", "They all go to her.", rg(2, 5))],
] });
C('zh6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Tell me.", "Tell me what he said.", "Listen."), q('Lift everyone up?', "Into the light between the stars?", "That's what he believes."), k("He's frightened.", "He's frightened.", "He's half-drowned and frightened. And he believes it.")],
], done: [
  [null, b("Then we stop her.", "Then we stop her.", "We stop her."), q('A door?', "A door with a light on?", "Don't light it unless you want someone to knock.")],
  ["Divers, Lamplighters, whoever. We stop her lighting it.", h("Whatever it takes.", "Whatever it takes.", "Whatever it takes.", gold(5)), k("Together.", "Together.", "Together.", rg(2))],
] });
C('zh7', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stop Vesh.", "Stop Vesh.", "Then she comes herself."), q('Big valves?', "How big are the valves?", "Big enough to drown a town."), b("The Lamphouse.", "The Lamphouse.", "Yes.")],
  ["Vesh used to be a lampwright. Good one. Mended our bell once.", k("Then I'll be quick.", "Then I'll be quick.", "Be quick."), h("Not anymore.", "He's not a lampwright anymore.", "No.")],
], done: [
  [null, b("He's mad.", "He's mad.", "...Aren't they?"), h("Mad or not.", "Mad or not, he's stopped.", "Stopped.", gold(6))],
] });
C('zh8', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Twenty-four. Fast.", "Twenty-four, and fast.", "Swim fast."), q('Hear it in the bell?', "You can hear it in the bell?", "Listen. Under everything."), k("Everyone's coming?", "Everyone's coming?", "Everyone.")],
  ["If it lights, it lights. Don't die trying to stop the beam. Stop her.", b("Stop her.", "Stop her.", "Yes."), ['b', '[Healer] Nobody drowns.', "Nobody drowns on my watch.", "Then you're coming. Take these.", { need: { cls: HEAL }, fx: { now: { pot: 3 } } }]],
], done: [
  [null, b("Dark.", "It's dark.", "You did it."), h("She wasn't there.", "She wasn't there.", "She was watching from somewhere.", gold(8))],
] });
C('zh9', { likes: 'k', dislikes: 'f', offer: [
  [null, b("What fell?", "What fell?", "Something burning. East."), q('Makers?', "The makers came home?", "Makers don't burn."), k("Are you all right?", "Are you all right, Oona?", "Ask me after.")],
], done: [
  [null, k("Stay. Light them.", "Stay. Light the drowned lamps.", "I will. Thank you.", rg(3)), b("Ammara.", "Ammara meets me there.", "Where it fell.")],
] });

// ======================= Starfall =======================
C('zs1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Follow one.", "I'll follow one.", "Quietly."), q('Its owners?', "You've met its owners?", "I've met the ones who hid us from them. Close enough."), f("Drones. Lovely.", "Drones. Lovely.", "Very lovely. Don't let them see you.")],
  ["Whatever they're carrying, I want it.", b("I'll bring it.", "I'll bring it.", "Good.", flag('zs1', 'map')), h("And the drone?", "And the drone?", "Break it.")],
], done: [
  [null, b("A map.", "A map. Of us.", "Every lamp."), h("Then they know.", "Then they know where we are.", "They do.", gold(5))],
] });
C('zs2', { likes: 'f', dislikes: 'b', offer: [
  [null, f("I'll watch your back.", "I'll watch your back while you take it apart.", "Excellent."), q('Corrand sent you?', "Corrand sent you?", "The Marshal. He likes engineers."), b("Don't touch anything.", "Don't touch anything until I say.", "I won't. I will.")],
  ["If something lights up, don't panic. If something hums, panic a little.", f("Noted.", "Noted. Mild panic.", "Good."), b("And if it talks?", "And if it talks?", "Then I'll be very excited.")],
], done: [
  [null, b("A lamp.", "A ship-lamp.", "Why?"), k("You'll work it out.", "You'll work it out.", "I'll work it out.", rg(2, 5))],
] });
C('zs3', { likes: 'b', dislikes: 'k', offer: [
  [null, b("I'll look.", "I'll look.", "Look closely."), q('Not the makers?', "It's not the makers?", "I've stood in a room with them. That's not them."), k("Who, then?", "Who, then?", "That's what you'll tell me.")],
], done: [
  [null, b("Star-Eaters.", "Star-Eaters.", "Older than the Starwrights."), h("Praying to the wrong gods.", "The Covenant are praying to the wrong gods.", "By mistake.", gold(5))],
] });
C('zs4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("You walked here?", "You walked three hundred miles?", "Singing. Every mile."), q('Ansel?', "Who's Ansel?", "My friend. The drones took him."), h("They're not the makers.", "Those aren't your makers.", "...I know. I think I know.")],
], done: [
  [null, k("I'm sorry, Wenna.", "I'm sorry, Wenna.", "Don't be. You're right."), b("Stay at the Lookout.", "Stay at the Lookout.", "I will.", rg(2, 4))],
] });
C('zs5', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Kill the Breach.", "Kill the Breach.", "Then I get inside."), q('Eating sentries?', "It's eating Legion sentries?", "One a night."), f("A scab with teeth.", "A scab with teeth.", "Exactly. You get it.")],
  ["I want to see what makes it go. I've never wanted anything so much.", f("Not even dinner?", "Not even dinner?", "I've forgotten dinner for a week."), b("Then I'll clear it.", "Then I'll clear it.", "Good.")],
], done: [
  [null, b("Healing.", "It's healing.", "To go where?"), k("You'll find out.", "You'll find out.", "I'll find out.", gold(5))],
] });
C('zs6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Silence it.", "Silence it.", "Please."), q('Singing to the sky?', "It sings to the sky?", "All day, all night."), h("And the shrine?", "And the shrine at the bottom?", "Leave the people. Break the spire.")],
], done: [
  [null, b("Quiet.", "Quiet.", "I can hear myself think."), k("What are you thinking?", "What are you thinking?", "That something heard it.", rg(2, 5))],
] });
C('zs7', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Three words.", "Three words.", "Found. Lit. Come."), q('Kept it dark?', "Somebody kept the sky dark?", "So nothing could see us."), h("Come and what?", "Come and what?", "Come and eat.")],
], done: [
  [null, b("They hid us.", "The Starwrights hid the world.", "From that."), h("And Vesper lit a hole.", "And Vesper lit a hole in it.", "And something saw.", gold(5))],
] });
C('zs8', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Stop the heart.", "Stop the heart.", "Yes."), q('Light, not blood?', "It beats light, not blood?", "Isn't that wonderful? I mean terrible."), f("You love this.", "You love this.", "I love this. Go.")],
], done: [
  [null, b("Still sending.", "It's still sending from the head.", "Awake."), f("Of course it is.", "Of course it is.", "Of course.", gold(5))],
] });
C('zs9', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Kill it.", "Kill it before it finishes.", "Yes."), q('Everything it knows?', "It's sending everything?", "Where we are. How many."), b("Twenty-four.", "Twenty-four, then.", "Everyone.")],
  ["The pilgrims want to come. The ones who stopped believing.", k("Let them.", "Let them come.", "Good.", rg(2)), b("Only fighters.", "Only the ones who can fight.", "They'll fight.")],
], done: [
  [null, b("It's dead.", "It's dead.", "And look up."), h("Let it blink.", "Let it blink.", "Something heard.", gold(8))],
] });
C('zs10', { likes: 'k', dislikes: 'h', offer: [
  [null, b("East.", "East, then.", "Along the scar."), q("One didn't go back?", "One of the seven stayed?", "I'd like to meet her."), k("Wenna can come.", "Wenna can come.", "She can carry lamps.")],
], done: [
  [null, k("Bring Wenna.", "Bring Wenna.", "We will.", rg(2)), b("Tell Mira.", "Tell Mira.", "I will.", gold(4))],
] });

// ======================= the Makers' Forge =======================
C('zf1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'm listening.", "I'm listening.", "Thank you. Nobody has."), q('Not that chair?', "Why not that chair?", "It was made for something larger. You would not climb out."), f("Comfortable, at least?", "Is it comfortable, at least?", "Too comfortable. That is the problem.")],
], done: [
  [null, b("Four hundred and twelfth.", "Four hundred and twelfth.", "Of his kind. Yes."), h("You made him.", "You made him.", "We did. I am sorry.", rg(2, 5))],
] });
C('zf2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Release the units.", "I'll release the units.", "UNIT NINE APPROVES."), q('Specimens?', "What are specimens?", "THINGS THE FORGE MADE THAT WERE NOT CORRECT."), f("Units are not to be caged.", "Units are not to be caged.", "CORRECT.")],
], done: [
  [null, b("Gratitude's correct.", "Gratitude is the correct word.", "UNIT NINE WILL REMEMBER IT."), k("You're welcome.", "You're welcome, Unit Nine.", "YOU ARE... WELCOME. ALSO.", rg(3, 4))],
] });
C('zf3', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Wake them.", "Wake them in order.", "Ten thousand years."), q('What did they make?', "What did the Forge make?", "That's what I want to know."), f("Ten thousand years of receipts.", "Ten thousand years of receipts.", "Engineers love receipts.")],
], done: [
  [null, b("Lamps.", "All lamps.", "The whole Forge, for light."), k("Then they meant well.", "Then they meant well.", "Once.", rg(2, 5))],
] });
C('zf4', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Hides it?", "It hides the world?", "From the stars."), q('Things that eat worlds?', "Things that eat worlds?", "Your scout was one of their eyes."), h("Then we relight it.", "Then we relight it.", "Properly.")],
], done: [
  [null, b("A wick.", "A wick from the Forge.", "And their key's heart."), f("Ironic.", "Ironic.", "I know. I enjoy it.", gold(5))],
] });
C('zf5', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Put it down.", "Put Three Hundred down.", "UNIT NINE THANKS YOU."), q('Very nearly correct?', "Very nearly correct?", "THE MOST DANGEROUS KIND OF WRONG."), k("Unit Nine learned that.", "You learned that.", "UNIT NINE LEARNS.")],
], done: [
  [null, b("Sweep twice.", "Sweep twice.", "UNIT NINE WILL SWEEP THREE TIMES."), f("Overachiever.", "Overachiever.", "UNIT NINE DOES NOT KNOW THIS WORD. UNIT NINE LIKES IT.", rg(2, 5))],
] });
C('zf6', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Break the hammer.", "Break the hammer.", "Yes."), q('Beating what?', "What's it beating?", "Something they want. I don't care what."), b("Hold the road.", "Hold the road behind me.", "That's what we do.")],
], done: [
  [null, b("Half the Legion sleeps.", "Half the Legion sleeps tonight.", "The other half watches."), k("Get some sleep too.", "Get some sleep yourself.", "Commanders don't sleep.", rg(1, 5))],
] });
C('zf7', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Stop the Cradle-Mind.", "Stop the Cradle-Mind.", "Yes."), q('His brother?', "Four hundred and eleven? His brother?", "Not hungry enough, we said. He has been hungry since."), k("You're sorry for him.", "You're sorry for him.", "I am sorry for everything we made.")],
], done: [
  [null, b("It walked.", "The key walked out.", "To the Anvil."), f("Of course it did.", "Of course it did.", "Of course.", gold(5))],
] });
C('zf8', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Break it.", "Break it on its own Anvil.", "And bring me its heart."), q('Walk south and turn?', "It'll walk to the Lamp and turn?", "Like a key in a lock."), b("Twelve.", "Twelve.", "Twelve.")],
], done: [
  [null, b("Its heart.", "Its heart.", "Still warm."), h("Two of everything.", "Two of everything.", "Of course. We built it that way.", gold(8))],
] });
C('zf9', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll watch.", "I'll watch.", "Nobody else will see this."), q('Brighter than ever?', "Brighter than in ten thousand years?", "Brighter than anything out there can see past.")],
], done: [
  [null, k("I'll light it.", "I'll light it.", "The best job there is."), f("You're jealous.", "You're jealous.", "Very.", rg(2, 6))],
] });

// ======================= the Great Lamp =======================
C('zg3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("We hold.", "We hold the Wick.", "We hold."), q('Singing?', "The Covenant's singing?", "Every night. Same hymn. I hate the hymn."), b("With you.", "With you, Commander.", "Good.")],
  ["If the Wick goes, the road goes. If the road goes, nobody reaches the Lamp.", b("Then it doesn't go.", "Then it doesn't go.", "That's the Legion's answer."), ['h', '[Fighter] Front rank.', "Put me in the front rank.", "Gladly.", { need: { cls: FIGHT }, fx: { gold: 6 } }]],
], done: [
  [null, b("We hold.", "We hold.", "We hold."), k("Your Legion held.", "Your Legion held. Tell them.", "They know. I'll tell them anyway.", rg(2, 5))],
] });
C('zg4', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Clear the steps.", "Clear the steps.", "Every step."), q('Eating its way up?', "It's eating the stair?", "A step at a time. It is patient."), k("You'll be here?", "Will you be here?", "I will be at the bottom, counting steps.")],
], done: [
  [null, b("Halfway.", "Halfway lit.", "The rest is waiting."), h("Then we finish it.", "Then we finish it.", "Then we finish it.", gold(6))],
] });
C('zg1', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll stand with you.", "I'll stand with you.", "At the end of the road."), q('Pip?', "Pip came too?", "With an ugly lamp. Don't tell him it's ugly."), f("A cart of lamps.", "You walked here with a cart of lamps?", "And a bad knee. Both still working.")],
  ["I'm frightened. I wanted you to know. I'm going anyway.", k("So am I.", "So am I.", "Good. Two frightened people."), b("Then let's go.", "Then let's go.", "Let's go.")],
], done: [
  [null, b("Still burns.", "The Lamp still burns.", "It does."), ['k', 'We lit it together.', "We lit it together.", "Together.", { need: { flag: ['zg1_pick', 'together'] }, fx: { regard: 3 } }], ['b', 'You lit it.', "You lit it, Mira.", "I did. My hands didn't shake.", { need: { flag: ['zg1_pick', 'mira'] }, fx: { regard: 3 } }]],
] });
C('zg2', { likes: 'k', dislikes: 'f', offer: [
  [null, k("They'll come home.", "They'll see and come home.", "I hope so."), q('One lamp each?', "One small lamp for each keeper?", "For each keeper. Forty, once."), b("Relight them.", "Relight them.", "All of them.")],
], done: [
  [null, b("Five.", "Five came back.", "Five."), k("Five's a start.", "Five's a start.", "Five's a family.", rg(3, 5))],
] });
C('zg5', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Kill it.", "Kill it.", "Then let me in."), q('Like noodles?', "Eating the wicks like noodles?", "Slurp. I heard it."), f("I'll never eat noodles again.", "I'll never eat noodles again.", "Nor will I.")],
  ["Sixty years making wicks. I'd like to make one for the Great Lamp before I die.", k("You will.", "You will.", "I will.", flag('zg5', 'wick')), f("You're immortal.", "You're immortal. Everyone knows.", "Ha. Tell my knees.")],
], done: [
  [null, f("Which knife?", "Which knife, Pip?", "The other knife."), ['k', 'Make your wick.', "Make your wick, Hesk.", "I will. Watch me.", { need: { flag: fl('zg5', 'wick') }, fx: { regard: 3 } }]],
] });
C('zg6', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Tell me.", "Tell me what he said.", "You won't like it."), q('Lift everyone up?', "Lift everyone up the beam?", "Everyone who sang for them."), h("Then she falls.", "Then she falls at the top.", "She'll be at the top.")],
], done: [
  [null, b("We go up.", "We go up.", "Same as always."), q('Not entirely wrong?', "She's not entirely wrong?", "Something will come. It will not lift anybody.", gold(5))],
] });
C('zg7', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Stop Lysander.", "Stop Lysander.", "Yes."), q('Bryn?', "Bryn's in there?", "My last keeper. He went to keep the way clear for them."), k("I'll try.", "I'll try not to hurt him.", "You won't be able to help it.")],
], done: [
  [null, k("He didn't suffer.", "He didn't suffer.", "Thank you for not telling me how.", rg(3)), b("The Throat's clear.", "The Throat's clear.", "The top is hers now.")],
] });
C('zg8', { likes: 'h', dislikes: 'f', offer: [
  [null, b("Light it.", "I'll light it.", "The only job there is."), q('Everyone?', "Everyone's here?", "All of us."), f("Don't fall.", "Don't fall. Noted.", "Hesk is seventy.")],
  ["Vesper will try to talk. Don't let her finish.", h("She won't finish.", "She won't finish.", "Good."), b("Understood.", "Understood.", "Go up.")],
], done: [
  [null, b("It's lit.", "It's lit.", "Look at the sky."), k("We did it.", "We did it, Mira.", "You did. I watched.", rg(3, 10))],
] });
C('zg9', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Say you're proud.", "You could just say you're proud.", "...I'll say it twice."), b("There's work to do.", "There's work to do.", "Always."), q('The violet light?', "The violet light's still blinking?", "It knows we're here. It can't see us.")],
], done: [
  [null, k("Shall we.", "Shall we?", "Let's."), f("Say it a third time.", "Say it a third time.", "Don't push it.", rg(3, 8))],
] });

// ======================= Corrandel by Night =======================
C('zc1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("The Dimmed.", "Tell me about the Dimmed.", "They snuff lamps. That's all we know."), q('Every lamp?', "Every lamp in the Lower City?", "Every one. Every night."), k("Not a coincidence?", "You don't think it's a coincidence?", "Nothing is, lately.")],
], done: [
  [null, f("Eleven thousand and forty.", "Eleven thousand and forty.", "Tobin counts."), b("Then we light them.", "Then we light them.", "All of them.", gold(5))],
] });
C('zc2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll walk with you.", "I'll walk your round with you.", "Good."), q('They follow you?', "They follow you and put them out?", "Like a shadow with a snuffer."), f("Insufferable?", "You'll be insufferable after?", "Unbearable.")],
], done: [
  [null, b("All lit.", "All lit.", "First time in a month."), k("Let him be insufferable.", "Let him be insufferable. He earned it.", "He did.", rg(2, 5))],
] });
C('zc3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Loudly.", "Loudly, then.", "Loudly."), q('The Regent?', "The Regent wants it quiet?", "The Regent wants everything quiet."), b("Tonight.", "Tonight.", "Tonight.")],
], done: [
  [null, b("No more stolen oil.", "No more stolen oil.", "Good."), ['h', 'It burned.', "The yard burned into the river.", "The palace heard. Good.", { need: { flag: ['zc3_pick', 'burn'] }, fx: { regard: 2 } }], ['k', 'Oil to the lamplighters.', "The oil went back to the lamplighters.", "Every lamp full. Tobin cried.", { need: { flag: ['zc3_pick', 'give'] }, fx: { regard: 2 } }]],
] });
C('zc4', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Grey suits me.", "Grey suits me.", "Grey suits everyone. That's the point."), q('You painted the casks?', "You painted their casks?", "For twenty years. Before I knew."), b("Book. Out.", "Book, then out.", "Yes.")],
], done: [
  [null, b("A bill.", "That's a bill.", "A bill."), q('The lender?', "Who's the lender?", "That's what I'd like to know.", gold(5))],
] });
C('zc5', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Put it out.", "Put it out.", "Ironic."), q('No eyebrows?', "Your scouts came out with no eyebrows?", "They'll grow back. Their pride won't."), b("The Mint.", "The Mint.", "Go.")],
], done: [
  [null, b("Out.", "Out.", "Out."), f("She wants a receipt.", "She'll want a receipt.", "She always does.", gold(6))],
] });
C('zc6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Bring it down.", "Bring down the Tallowman.", "Yes."), q('Made of candles?', "Made of candles?", "Don't laugh."), f("I'm not laughing.", "I'm not laughing.", "You are a little.")],
], done: [
  [null, b("South.", "Six ships, south.", "South."), f("Noted, Hesk.", "Noted, Hesk. You're not laughing.", "I'd like that noted.", rg(2, 5))],
] });
C('zc7', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Read the stencils.", "Read the stencils.", "Yes."), q('Not for lamps?', "If it's not for lamps, what?", "That's the question."), k("You painted these.", "You painted these?", "I did. Twenty years.")],
], done: [
  [null, b("The palace.", "The palace. The steward.", "Under the palace."), h("Then we go under.", "Then we go under.", "We go under.", gold(5))],
] });
C('zc8', { likes: 'h', dislikes: 'k', offer: [
  [null, b("His ledger.", "His ledger.", "And him, if he'll come."), q('A Mint clerk?', "He was a clerk at the Mint?", "Kept the ledgers. Still does."), h("He won't come.", "He won't come.", "He won't.")],
], done: [
  [null, b("The Seven.", "The Seven. A place.", "A watch-post."), k("Talk about it later.", "We'll talk about it later, Seventh.", "Thank you.", rg(2, 5))],
] });
C('zc9', { likes: 'k', dislikes: 'h', offer: [
  [null, k("One night.", "One night, then.", "Just one."), q('Feeding the dark?', "They've been feeding the dark?", "Like a pet."), b("Twelve.", "Twelve.", "Twelve.")],
], done: [
  [null, k("Stay, Pip.", "Stay one more night, Pip.", "Can we? Really?", rg(2)), b("Every street.", "Every street. All night.", "All night.", gold(8))],
] });
C('zc10', { likes: 'f', dislikes: 'b', offer: [
  [null, b("South.", "South, then.", "South."), q('Something comes back?', "Something comes back on the ships?", "Fire. Real fire."), f("A leaky boat.", "A leaky boat. Perfect.", "It's the only one.")],
], done: [
  [null, f("Take him.", "Fine. Pip comes.", "He'll be under your feet.", rg(2)), b("Thank you, Sorrel.", "Thank you, Sorrel.", "Keep the lamps lit.", gold(5))],
] });

// ======================= the Ember Isles =======================
C('ze1', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Same job, hotter.", "Same job. Hotter.", "Much hotter."), q('They take fire?', "They take the fire itself?", "In iron pots. North."), k("Ten thousand years?", "A flame that's burned ten thousand years?", "Since the Seven lit it.")],
], done: [
  [null, b("A trade.", "A trade. Oil out, fire back.", "A trade."), q('Leaning?', "The flames are leaning?", "Toward the moon.", gold(5))],
] });
C('ze2', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Wake them.", "Wake them in order.", "The old songs say which."), q('Sleeps?', "A fire can sleep?", "An old one can."), k("Sing me the song.", "Sing me the song.", "...You'll learn it.")],
], done: [
  [null, k("Breathing.", "Listen. They're breathing.", "They are.", rg(3)), b("All of them.", "All of them.", "All of them.")],
] });
C('ze3', { likes: 'f', dislikes: 'k', offer: [
  [null, f("Two-handed. I've got two.", "I've got two hands.", "Show-off."), q('Every night?', "They land every night?", "Every high tide."), b("The bombard.", "The bombard. Got it.", "Aim low.")],
], done: [
  [null, f("They turned round.", "They turned round.", "Ha!"), b("Next tide?", "And next tide?", "They'll remember.", gold(5))],
] });
C('ze4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("You're not wrong.", "You're not wrong. Show me.", "I'm not."), q('Your gran?', "Your gran marked it too?", "Every night. Forty years."), b("Let's see.", "Let's see.", "Come.")],
], done: [
  [null, b("Somebody helping.", "Somebody's helping the moon.", "Somebody."), ['k', 'You were right.', "You were right, Kettle.", "I was right. I'm fourteen and I was right.", { need: { flag: ['ze4_pick', 'right'] }, fx: { regard: 3 } }], ['b', 'Mark it level.', "We marked it level.", "Gran's chalk. Level.", { need: { flag: ['ze4_pick', 'mark'] }, fx: { regard: 3 } }]],
] });
C('ze5', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Lid off.", "Lid off. Carefully.", "Very carefully."), q('A lid? On a volcano?', "An iron lid? On a volcano?", "They tried."), f("Ambitious.", "Ambitious.", "Stupid.")],
], done: [
  [null, b("Straight up.", "Straight up.", "How it should be."), k("The Isles are safe.", "The Isles are safe.", "For now.", rg(2, 6))],
] });
C('ze6', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Let him stop.", "I'll let him stop.", "Thank you."), q('Hamm?', "Who was Hamm?", "He kept the biggest pit. He wouldn't leave it."), b("The Tide-Pits.", "The Tide-Pits.", "Go.")],
], done: [
  [null, k("He'd laugh.", "He'd laugh at raw fish.", "He would.", rg(3)), b("He's resting.", "He's resting.", "Finally.", gold(5))],
] });
C('ze7', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Follow the scorch.", "Follow the scorch marks.", "Yes."), q("Gran's glass?", "Your gran's spyglass?", "Best one on the Isles."), h("And the carrier?", "And the one carrying it?", "Stop him.")],
], done: [
  [null, b("A closed eye.", "A closed eye. On the lid.", "On the moon."), q('On the moon?', "You've seen it on the moon?", "Through Gran's glass. I'm sure.", gold(5))],
] });
C('ze8', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stop her.", "Stop her.", "Bring the fire back."), q('Mother Cinder?', "Mother Cinder let them in?", "She was frightened. Fear lets anyone in."), b("All of it.", "All of it.", "All of it.")],
], done: [
  [null, b("Seven, crying.", "One of the Seven was crying.", "...That is enough."), k("Thank you, Seventh.", "Thank you for letting us read it.", "Thank you for reading it.", rg(2, 6))],
] });
C('ze9', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Turn back the tide.", "Turn back the Night Tide.", "Yes."), q('No second one?', "There's no second First Fire?", "That's what first means."), b("Twelve.", "Twelve.", "Twelve.")],
], done: [
  [null, b("It knows us.", "It knows Lamplighters.", "That's poetry."), f("I'll tell no one.", "I won't tell anyone.", "Good.", rg(2, 8))],
] });
C('ze10', { likes: 'k', dislikes: 'b', offer: [
  [null, b("The Night Market.", "The Night Market. East.", "Only at night."), q('Moth-folk?', "Moth-folk?", "They buy light. Any light."), f("Would they buy Pip?", "Would they buy Pip?", "Don't sell Pip.")],
], done: [
  [null, k("I'll come back.", "I'll come back. With something that glows.", "Promise.", flag('ze10', 'promise', { regard: 3 })), b("Keep the lighthouse.", "Keep the lighthouse.", "Always.")],
] });

// ======================= the Night Market =======================
C('zn1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Don't owe anything.", "Don't buy, don't owe.", "Good."), q('No window?', "Why no window?", "Moths. Thousands. They like light."), f("I'll owe you rent.", "I'll owe you rent.", "Then you'll owe me. See how easy it is?")],
], done: [
  [null, b("The Broker.", "The Broker.", "Everyone wants the Broker."), q('Vesh?', "Who's Vesh?", "Vesh arranges things.", gold(5))],
] });
C('zn2', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Stay close.", "I'll stay close to the stalls.", "Something will happen."), q('Owe us?', "How does the Market owe you?", "Do something for it. It keeps count."), f("I'm good at things happening.", "Things always happen near me.", "I'd noticed.")],
], done: [
  [null, b("Currency.", "A favour. That's currency.", "Here it is."), ['k', 'Back, untouched.', "I gave it back untouched.", "The Market saw. It owes you.", { need: { flag: ['zn2_pick', 'back'] }, fx: { regard: 2 } }], ['f', 'Let him go.', "I let Ilvo go.", "Generous. The Market notices.", { need: { flag: ['zn2_pick', 'go'] }, fx: { regard: 2 } }]],
] });
C('zn3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll talk to him.", "I'll talk to Varn.", "Talk well."), q('Everyone owes?', "Everyone owes the Broker?", "Everyone who sells. Everyone who buys."), ['b', '[Pay 50g] Pay the note.', "I'll pay down your note.", "You'd do that? ...I don't know what to say.", { need: { gold: 50 }, fx: { regard: 4, gold: 30 } }]],
], done: [
  [null, b("Your lamps stay.", "Your lamps stay.", "Next month is next month."), k("Next month I'll be here.", "I'll be here next month.", "Will you?", rg(2, 5))],
] });
C('zn4', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'd like to know you.", "I'd like to know your people.", "Then know her."), q('Dreams of light?', "She dreams of light?", "Always."), b("The shrines.", "The shrines, in order.", "Yes.")],
], done: [
  [null, b("Fears waking.", "She fears waking.", "Yes."), k("Let her sleep.", "Let her sleep, then.", "We try.", rg(3, 5))],
] });
C('zn5', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Break it.", "Break it.", "Yes."), q('A golem of jars?', "A golem made of jars?", "Every jar is someone's light."), b("They'll be angry.", "Some of them will be angry.", "Some of them always are.")],
], done: [
  [null, b("Eleven fires.", "Eleven fires home.", "Oona will feel it."), k("She'll sit up in bed.", "She'll sit up in bed.", "She will.", rg(2, 6))],
] });
C('zn6', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Gently.", "Gently, if I can.", "Thank you."), q('Forty?', "Forty walked last night?", "Forty."), h("Or not gently.", "Or not gently.", "Awake and angry is better.")],
], done: [
  [null, b("Turning over.", "She's turning over.", "Nearly awake."), k("He cried.", "He cried. It's all right.", "A hundred years. He never has.", rg(3, 5))],
] });
C('zn7', { likes: 'f', dislikes: 'b', offer: [
  [null, f("I'm a natural customer.", "I'm a natural customer.", "Buy nothing."), q('Pay in oil?', "They pay in Corrandel's oil?", "Our oil. Stolen."), b("Bills of sale.", "Bills of sale. Out.", "Yes.")],
], done: [
  [null, b("Building something.", "Something on that mountain.", "Building."), h("Then we stop it.", "Then we stop it.", "We will.", gold(6))],
] });
C('zn8', { likes: 'h', dislikes: 'k', offer: [
  [null, b("Settle accounts.", "Settle accounts.", "Now."), q('A deal?', "She'll offer a deal?", "Always."), h("I'll break it.", "I'll take it and break it.", "She'll expect that.")],
], done: [
  [null, h("I said no.", "I said no.", "Nobody says no."), q('The Key?', "The Key's gone north?", "With the Dimmed.", gold(8))],
] });
C('zn9', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Where's Pip?", "Where's Pip?", "PIP."), q('Twelve and a boy?', "Twelve people and a boy?", "Who fits through drains."), b("Every jar.", "Every stolen jar.", "Every one.")],
], done: [
  [null, k("You did it right, Pip.", "You did it right, Pip.", "I did! I'm all wet!", rg(3)), b("Going home.", "Every light going home.", "Look at the sky.", gold(8))],
] });
C('zn10', { likes: 'b', dislikes: 'f', offer: [
  [null, b("North.", "North, then.", "Up the Steppe road."), q('The herds?', "Somebody made the herds run?", "For a month."), f("Ask a giant about the moon?", "Ask a giant what the moon is?", "You won't like it.")],
], done: [
  [null, b("Arrange things.", "Arrange things, Vesh.", "I will."), k("Thank you, Vesh.", "Thank you, Vesh.", "The Market owes you. So do I.", rg(2, 5))],
] });

// ======================= the Giants' Steppe =======================
C('zp1', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll sit.", "I'll sit. I'll mind your feet.", "Good. They are large."), q('The song is not finished?', "The song isn't finished?", "It is never finished. That is what a song is for."), f("Your feet are very large.", "Your feet are very large.", "Yes. Mind them.")],
], done: [
  [null, b("Then we're friends.", "Then we're friends.", "Friends."), f("Pebble can pick me up.", "Pebble can pick me up. I don't mind.", "PEBBLE. ...Fine. Gently.", rg(3, 5))],
] });
C('zp2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll bring it home.", "I'll bring the calf home.", "Good."), q('A calf follows?', "The herd follows a calf?", "A herd follows what it loves."), b("Wolves and harpies.", "Wolves and harpies. Got it.", "Many of both.")],
], done: [
  [null, f("A good herder?", "I'm a good herder?", "That is a compliment."), k("Thank you, Oggur.", "Thank you, Oggur.", "Hm. Small and polite.", rg(3, 5))],
] });
C('zp3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Break the axles.", "Break them. Burn the rest.", "Good."), q('Toward the mountain?', "They go west to the mountain?", "Every night."), b("Your riders?", "Your riders won't go near?", "They are afraid of the fire. I am not.")],
], done: [
  [null, b("No fire west.", "No fire goes west tonight.", "My riders watch now."), k("Thank your riders.", "Thank your riders.", "I will.", rg(2, 6))],
] });
C('zp4', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll listen.", "I'll listen.", "And bring your weapon."), q('Why do you sing?', "Why do you sing?", "Come and hear."), f("I'm a terrible singer.", "I'm a terrible singer.", "So is Oggur. He sings anyway.")],
], done: [
  [null, b("Most of it.", "Most of the song.", "The rest when you need it."), ['k', 'I learned it.', "I learned the cold song. Badly.", "Badly is still singing.", { need: { flag: ['zp4_pick', 'learn'] }, fx: { regard: 3 } }], ['b', "I'll come back.", "I'll come back when you need me.", "Giants keep promises.", { need: { flag: ['zp4_pick', 'promise'] }, fx: { regard: 3 } }]],
] });
C('zp5', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Stop the big one.", "Stop the big one at the front.", "Then the rest follow."), q('Every night?', "Every night they drive them through?", "Every night. The calves drown."), k("I'm sorry for the calves.", "I'm sorry about the calves.", "So am I.")],
], done: [
  [null, b("That's a herd.", "That's what a herd is.", "I said so."), f("You did say so.", "You did say so.", "I always say so.", rg(2, 6))],
] });
C('zp6', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Put her back.", "I'll put her back to sleep.", "Gently."), q('Bones burn a month?', "They burn giant bones?", "For a month, they say."), h("They'll stop digging.", "They'll stop digging.", "Good.")],
], done: [
  [null, b("Until dawn.", "You sang until dawn.", "All of it."), k("She'd have liked that.", "She'd have wanted the whole thing.", "She was like that.", rg(3, 5))],
] });
C('zp7', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Get them out.", "I'll get them out.", "Before the pots."), q('Fire-pots?', "They tie fire to calves?", "To make the herd run."), h("The drovers too.", "And the drovers.", "As you like.")],
], done: [
  [null, k("Listen to them.", "Listen to the mothers.", "Yes.", rg(3, 5)), b("Home.", "Two calves home.", "Home.")],
] });
C('zp8', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stop Vane.", "Stop Vane.", "Yes."), q('Gorm?', "Gorm touched the fire?", "And would not let go."), k("I'll try for Gorm.", "I'll try for Gorm.", "You cannot. Try.")],
], done: [
  [null, k("I'm sorry.", "I'm sorry about Gorm.", "You tried.", rg(2)), b("To warm the egg.", "To warm the egg.", "Yes.", gold(6))],
] });
C('zp9', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Stop it.", "Stop the train.", "Yes."), q('Old Mountain?', "Old Mountain?", "The oldest beast on the Steppe."), b("Twenty-four.", "Twenty-four.", "Everyone.")],
], done: [
  [null, b("He slept.", "Old Mountain slept.", "We sang to him."), k("Carry them home.", "Carry the fires home.", "Giants are good at carrying.", rg(2, 8))],
] });
C('zp10', { likes: 'k', dislikes: 'b', offer: [
  [null, b("Up the mountain.", "Up the mountain.", "The Seven said not to."), q('Do not look through the glass?', "Why not look through the glass?", "They did not say. We did not ask."), k("Pebble?", "Can Pebble come?", "No.")],
], done: [
  [null, k("Something small.", "I'll bring her something small.", "Thank you.", rg(3)), b("Our house.", "Our house, Seventh.", "Our house.")],
] });

// ======================= the Observatory of the Seven =======================
C('zo1', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Turn it off.", "We've come to turn it off.", "Good. Wonderful."), q('A month?', "A month in the Gatehouse?", "With a notebook. And crackers."), f("Hold my coat.", "Hold my coat.", "I'll write it all down.")],
], done: [
  [null, f("She wrote everything down?", "Your great-great-great-grandmother wrote everything down?", "Of course she did."), b("Write it down.", "Write it all down, Halden.", "I will.", rg(2, 5))],
] });
C('zo2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Set them back.", "I'll set them back in order.", "Thank you."), q('Many places at once?', "The glass sees from many places?", "It did. Before they turned it.")],
], done: [
  [null, b("At the moon.", "It's looking at the moon.", "It does not like it."), q('What does it see?', "What does it see?", "Ask me tomorrow.", gold(5))],
] });
C('zo3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Walk with you.", "I'll walk up with you.", "Good."), q('A month?', "A month lighting behind them?", "They put them out. I light them."), b("Tonight.", "Tonight.", "Tonight.")],
], done: [
  [null, b("Top to bottom.", "Top to bottom.", "I'll light them again."), ['k', 'The last lamp.', "We lit the last one at the top.", "The whole Stair. Look.", { need: { flag: ['zo3_pick', 'top'] }, fx: { regard: 3 } }], ['b', 'A sign.', "We left the top one dark.", "She'll know we were here.", { need: { flag: ['zo3_pick', 'sign'] }, fx: { regard: 3 } }]],
] });
C('zo4', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Read them.", "I'll read the plates.", "Every one."), q('Ten thousand years?', "One line a night? Ten thousand years?", "Somebody was patient."), f("Long read.", "That's a long read.", "Start at the end.")],
], done: [
  [null, b("The Matron.", "The Matron.", "She understood."), h("And kept going.", "And kept going anyway.", "Yes.", gold(5))],
] });
C('zo5', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Put it out.", "Put the Focus out.", "Yes."), q('Standing up?', "Something's standing up in the fire?", "Made of it."), k("A month of crying?", "You've been crying at it?", "I thought it was the wind.")],
], done: [
  [null, b("Half.", "The beam's half.", "Half."), k("It wasn't the wind.", "It wasn't the wind.", "No.", rg(3, 5))],
] });
C('zo6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Stop the Clockheart.", "Stop the Clockheart. Carefully.", "Carefully."), q('Counting what?', "What's it counting?", "That's what I'd like to know.")],
], done: [
  [null, b("Eleven.", "It had got to eleven.", "From ninety."), h("Then we're faster.", "Then we're faster than its count.", "We'd better be.", gold(6))],
] });
C('zo7', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Unseen.", "Get them unseen.", "Yes."), q('You had one?', "You had one of her letters?", "I burned it. I was ashamed."), ['b', '[Rogue] Letters are easy.', "Letters are easy. People leave them lying around.", "These people don't. Be careful.", { need: { cls: ROGUE }, fx: { gold: 6 } }]],
], done: [
  [null, b("Vesper.", "Vesper. One of the Seven's own.", "One of theirs."), k("You burned yours.", "You burned yours. That took courage.", "It took shame. Same thing.", rg(3))],
] });
C('zo8', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Kind to it.", "I'll be kind to it.", "It was always literal."), q('A model of the sky?', "A brass model of the sky?", "It tracks one thing."), b("Stop it.", "Stop the Orrery.", "Yes.")],
], done: [
  [null, k("You'd have told it.", "You'd have told it, if you'd been here.", "I should have been.", rg(2)), b("Much too close.", "The brass moon was much too close.", "Ask me tomorrow.", gold(6))],
] });
C('zo9', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Put it out.", "Put the beam out.", "That's the whole job."), q('The last of the fire?', "They're pouring the last fire in?", "All of it."), b("Twenty-four.", "Twenty-four.", "Everyone.")],
], done: [
  [null, b("Pointing at the dark.", "Pointing at nothing.", "At the dark."), q('Halden?', "What's Halden measuring?", "Something. Urgently.", gold(8))],
] });
C('zo10', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll sit.", "I'll sit. I won't say anything.", "Thank you.")],
], done: [
  [null, b("Tomorrow.", "Tomorrow, then.", "Tomorrow."), f("Big moon, Pip.", "Yes, Pip. Very big.", "...Too big.", rg(3, 5))],
] });

// ======================= the Cracked Vale =======================
C('zv1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Closer.", "It's closer.", "Every night."), q('Inside the curtain?', "The moon's inside the curtain?", "With us."), k("You've been measuring alone.", "You've been measuring alone, every night.", "Somebody has to.")],
], done: [
  [null, b("New Hollin.", "New Hollin.", "West."), q('Something to say?', "What should you have said at the Forge, Seventh?", "In the Vale. I need to see it first.", gold(5))],
] });
C('zv4', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Salt four.", "Salt four of them.", "Whole, please."), q('Things fall?', "Things fall every night?", "Burning."), f("Salted grubs. Lovely.", "Salted grubs. Lovely.", "Don't eat them.")],
], done: [
  [null, b("From inside.", "From inside the moon.", "Inside."), h("Then it's alive.", "Then something's alive in there.", "Ask Seventh.", gold(5))],
] });
C('zv2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll walk with you.", "I'll walk you there.", "Thank you."), q('In the crack?', "Hollin's in the crack?", "Most of it."), b("Once.", "Look once. Then go.", "Once.")],
], done: [
  [null, k("Go south safely.", "Go south safely, Marta.", "We will.", rg(3, 5)), b("The spire.", "Only the spire left.", "The spire.")],
] });
C('zv3', { likes: 'h', dislikes: 'k', offer: [
  [null, b("Show me.", "Show me where they take it.", "Come."), q('Silver in their eyes?', "Silver in the wolves' eyes?", "Since the moon came close."), h("Then they go down.", "Then they go down.", "The Alpha first.")],
], done: [
  [null, b("Eating.", "Something in the crack is eating.", "We'll have to go down."), ['h', 'A lamp down.', "We threw a lamp down.", "It flinched.", { need: { flag: ['zv3_pick', 'lamp'] }, fx: { regard: 2 } }], ['k', 'Left it dark.', "We left it in the dark.", "Kinder. To us.", { need: { flag: ['zv3_pick', 'dark'] }, fx: { regard: 2 } }]],
] });
C('zv5', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Go on.", "Go on.", "We borrowed it."), q('Borrowed?', "You borrowed a star-eater?", "From the things that make them."), h("You fed it.", "So he was feeding it.", "Ten thousand years.")],
  ["I am sorry. I have said it at the Forge. I will say it here. I will say it every day.", k("You stayed.", "You stayed. That counts.", "...Thank you.", rg(4)), h("Sorry isn't enough.", "Sorry isn't enough.", "No. It never is.")],
], done: [
  [null, b("Back to sleep.", "Then we put it back to sleep.", "We've put worse to bed."), q('A week?', "How long do we have?", "Not long.", gold(6))],
] });
C('zv6', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Break it.", "Break the Moontide.", "Then the fields drain."), q('Never a sea?', "There was never a sea here?", "Never. Now look."), f("Seaside property.", "Seaside property, though.", "Ha. I'll sell it to you.")],
], done: [
  [null, b("Mud.", "Mud, but yours.", "I can farm mud."), k("You've farmed worse.", "You've farmed worse.", "Much worse.", rg(2, 6))],
] });
C('zv7', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Break it.", "Break the heart of it.", "Yes."), q('Pulling up?', "The silver's pulling up?", "Like a hand reaching."), h("Ground stays down.", "The ground stays down.", "Please.")],
], done: [
  [null, b("A bit.", "A bit weaker.", "I'll take a bit."), f("A bit's plenty.", "A bit's plenty.", "It's a lot, for a fault.", gold(6))],
] });
C('zv8', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Ask him.", "I'll ask him.", "He will not want to tell you."), q('Listening?', "He came down listening?", "To it.")],
], done: [
  [null, b("Dreaming about us.", "It's dreaming about us.", "Getting hungry."), h("Then it doesn't wake.", "Then it doesn't wake.", "That is the plan.", gold(6))],
] });
C('zv9', { likes: 'h', dislikes: 'f', offer: [
  [null, h("The world bites.", "It'll learn the world bites back.", "Yes."), q('A finger?', "A finger, reaching down?", "Into our Vale."), b("Twelve.", "Twelve.", "Twelve.")],
], done: [
  [null, b("Shivered.", "The moon shivered.", "It felt that."), h("Not a meal.", "This world is not a meal.", "Let it learn.", gold(8))],
] });
C('zv10', { likes: 'k', dislikes: 'f', offer: [
  [null, b("South.", "South, then.", "Where they fall thickest."), q('A hatchery?', "A hatchery?", "Where it is warm.")],
], done: [
  [null, f("In case.", "Stand near the south road. In case.", "Pip."), b("Stay, Pip.", "Stay, Pip.", "I'm staying!", rg(2, 5))],
] });

// ======================= the Hatchery =======================
C('zt1', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Hold the mine.", "Hold the mine-mouth.", "With me."), q('Every night?', "Something hatches every night?", "Every night."), b("Dawn.", "Until dawn.", "Until dawn.")],
], done: [
  [null, b("The mine holds.", "The mine holds.", "My crew can work."), ['b', 'Forge it.', "The shell went to your smiths.", "They're fighting over it.", { need: { flag: ['zt1_pick', 'forge'] }, fx: { gold: 6 } }], ['k', 'Buried deep.', "We buried it deep.", "Nothing will smell it.", { need: { flag: ['zt1_pick', 'bury'] }, fx: { regard: 2 } }]],
] });
C('zt2', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Plant and run.", "Plant it and run.", "Run."), q('Afraid of powder?', "They're only afraid of blasting powder?", "They're afraid of loud."), f("I'm very loud.", "I'm very loud.", "Then be loud.")],
], done: [
  [null, b("Colder.", "The ground's colder.", "Already."), f("Three clutches.", "Three clutches. Loud.", "Very loud.", gold(5))],
] });
C('zt3', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Relay the track.", "Relay the track.", "While they come at us."), q('Looking for warm?', "They tip the carts looking for warm?", "The carts are warm.")],
], done: [
  [null, f("Sulking.", "The grubs are sulking.", "Good."), b("Running.", "The mine's running.", "Running.", rg(2, 5))],
] });
C('zt4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("You walked out.", "You walked out. That matters.", "...I walked."), q('Like a cook?', "Like a cook looks at a chicken?", "Exactly like that."), h("You fed them.", "You fed them.", "I did.")],
], done: [
  [null, k("You can help.", "You can help us.", "I'll help. I'll help.", rg(3)), b("Which eggs?", "Which eggs are closest?", "I'll show you.", gold(5))],
] });
C('zt5', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Kill her.", "I'll kill her.", "Thank you."), k("Stop being sorry.", "You can stop being sorry, Cael.", "Not yet.")],
], done: [
  [null, b("Cold.", "The fields will go cold.", "Slowly."), k("Eventually.", "You'll stop being sorry eventually.", "Eventually.", rg(3, 5))],
] });
C('zt6', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Kill it.", "Kill it.", "Then never know again."), q('Size of a barn?', "The size of a barn?", "And breathing."), b("Then I'll see.", "Then I'll see what they grow into.", "Then tell me.")],
], done: [
  [null, b("Kill them all.", "Kill them all.", "Sorry, Cael."), h("All of them.", "All of them.", "All of them.", gold(6))],
] });
C('zt7', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Stop it growing.", "Stop it growing.", "Yes."), q('Into one thing?', "Growing together into one thing?", "Under the springs.")],
], done: [
  [null, b("A scout.", "A little scout.", "Yes."), k("Sit down.", "Sit down, Ammara.", "I'm sitting.", rg(2, 6))],
] });
C('zt8', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Kill her.", "Kill the Brood-Mother.", "Everyone."), q('The first grub?', "The first that ever fell?", "Every egg is hers."), b("Twenty-four.", "Twenty-four.", "Twenty-four.")],
], done: [
  [null, b("All dark.", "All the eggs went dark.", "At once."), h("They have towers.", "The Covenant have towers.", "Then the towers next.", gold(8))],
] });
C('zt9', { likes: 'k', dislikes: 'h', offer: [
  [null, b("East.", "East, to the towers.", "Yes."), q('Wake up?', "'Wake up', written in light?", "That's their song.")],
], done: [
  [null, k("That's growing up.", "That's growing up, Wenna.", "Ammara says so.", rg(3)), b("Break mirrors.", "Let's break mirrors.", "Let's.", gold(5))],
] });

// ======================= the Moonfall Road =======================
C('zm1', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Bring Ambrose in.", "I'll bring Ambrose in.", "Then the others."), q('Turned back?', "They turned back from the Covenant?", "Forty of them. Coming home."), b("Rest after.", "Rest after.", "Rest after.")],
], done: [
  [null, f("The fool.", "He went back for them, the fool.", "Go with him next time."), k("Brave fool.", "A brave fool.", "The best kind.", rg(3, 5))],
] });
C('zm2', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Pull three.", "Pull three pins.", "And run."), q('Throws light at the moon?', "Every mirror throws light at the moon?", "Every one."), f("Seven years bad luck.", "Seven years bad luck.", "Worth it.")],
], done: [
  [null, b("Dimmed.", "The moon dimmed.", "I swear it did."), f("I believe you.", "I believe you.", "Nobody believes me.", rg(3, 5))],
] });
C('zm3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Get them out.", "I'll get them out.", "Before they go up."), q('Smiling?', "Asleep and smiling?", "Always smiling.")],
], done: [
  [null, b("Angry.", "Awake and angry.", "Good."), ['k', 'To Abigail.', "We brought them to you.", "Angry is better than smiling.", { need: { flag: ['zm3_pick', 'abigail'] }, fx: { regard: 3 } }], ['b', 'Blindfolded.', "We blindfolded them.", "Sensible.", { need: { flag: ['zm3_pick', 'blind'] }, fx: { gold: 6 } }]],
] });
C('zm4', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Good name.", "Waystation Nine is a good name.", "UNIT NINE NAMED IT."), q('Absalom?', "Who's Absalom?", "A lighthouse-keeper. Very good at aiming light.")],
], done: [
  [null, k("Freed.", "Freed, not retired.", "UNIT NINE IS LEARNING.", rg(3)), h("Hit them till they're freed.", "Hit them till they're freed.", "Legion method.", gold(5))],
] });
C('zm5', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Shatter it.", "Shatter the Great Mirror.", "Yes."), k("I'll watch for your dad.", "I'll watch for your dad.", "Please.", flag('zm5', 'dad'))],
], done: [
  [null, ['k', 'Ned?', "He said your name.", "He said 'Ned'. Just that.", { need: { flag: fl('zm5', 'dad') }, fx: { regard: 4 } }], b("Shattered.", "Shattered.", "Shattered.", gold(6))],
] });
C('zm6', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll silence them.", "I'll silence them.", "Please."), q('Halfway?', "You climbed halfway?", "Then I looked down.")],
], done: [
  [null, k("Sleep a day.", "Sleep for a day.", "I will.", rg(3, 5)), b("Wind.", "You can hear the wind.", "I'd forgotten wind.")],
] });
C('zm7', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Take them back.", "Take them all back.", "All of them."), q('His reflection?', "Absalom's reflection?", "Ned says so.")],
], done: [
  [null, b("Ten thousand.", "Ten thousand lamps.", "With a salute."), f("A salute each?", "A salute for each one?", "Legion method.", gold(8))],
] });
C('zm8', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Stop him.", "Stop Absalom.", "UNIT NINE WILL HOLD THE DOOR."), q('One more light?', "Waiting for one more light?", "UNIT NINE BELIEVES HE MEANS YOU."), b("Twelve.", "Twelve.", "Twelve.")],
], done: [
  [null, b("Dark.", "Every tower's dark.", "And something fell."), q('Where?', "Where did it fall?", "South. Everyone felt it.", gold(8))],
] });
C('zm9', { likes: 'k', dislikes: 'b', offer: [
  [null, b("Shedding.", "It's shedding?", "Getting ready to move."), q('Somebody knew?', "Somebody knew, long ago?", "Somebody always knows.")],
], done: [
  [null, k("The right way.", "The first going the right way.", "Take the staff.", rg(3, 6)), b("The thread.", "Up the thread.", "To Vesper.")],
] });

// ======================= the Shell =======================
C('zk1', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stand with you.", "I'll stand with you.", "Tonight it fights."), q('Strangest place?', "Hesk says it's the strangest place she's lived?", "She's lived in a lot of places.")],
], done: [
  [null, b("It remembers us.", "The Shell remembers us.", "That might be good."), ['h', 'Burned.', "We burned the threads.", "Fire. Of course.", { need: { flag: ['zk1_pick', 'burn'] }, fx: { gold: 6 } }], ['k', 'Moved.', "We moved the camp.", "It can heal where we were.", { need: { flag: ['zk1_pick', 'move'] }, fx: { regard: 2 } }]],
] });
C('zk2', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Samples.", "Samples, then.", "Warm ones."), q('If it burns?', "And if it burns?", "Lamps for a hundred years."), f("Silver lamps.", "Silver lamps. Fancy.", "Fancy and bright.")],
], done: [
  [null, b("It burns.", "It burns.", "Bright as anything."), k("A hundred years.", "A hundred years of lamps.", "Mira will cry.", rg(3, 6))],
] });
C('zk3', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Keep them off.", "I'll keep them off your back.", "Deal."), q('Into the soft?', "The cracks go into the soft?", "Where it's alive."), f("I'm terrible at soft.", "I'm terrible with soft things.", "Me too. Let's go.")],
], done: [
  [null, b("All the way.", "All the way down.", "Tell Mira."), f("She won't believe it.", "She won't believe it.", "Tell her anyway.", gold(6))],
] });
C('zk4', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Its skin.", "This is its skin.", "A piece of it."), q('Ate worlds?', "It ate worlds before?", "Small ones. It was young.")],
], done: [
  [null, b("Get the lamps.", "Lamplighters, get your lamps.", "We don't wait."), q('A week?', "A day? A week?", "Not longer.", gold(6))],
] });
C('zk5', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Stop it.", "Stop the Pulse.", "Slower's fine."), q('Its heartbeat walks?', "Its heartbeat walks about?", "Walks. Sends the white things out.")],
], done: [
  [null, b("Slower.", "Slower.", "I'll take slower."), f("Properly asleep.", "Properly asleep. For now.", "For now.", gold(6))],
] });
C('zk6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Break it.", "Break the Scar-Warden.", "No flying."), q('Fly?', "The Shell could fly?", "If it heals.")],
], done: [
  [null, b("Settling.", "It's settling.", "Like a stone."), f("A very alive stone.", "A very big, very alive stone.", "Yes.", gold(6))],
] });
C('zk7', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stop him.", "Stop Corin.", "Nobody up but us."), q('One at a time?', "He sends them up one at a time?", "Singing.")],
], done: [
  [null, f("Stupid enough.", "Nobody else is stupid enough.", "Hesk says brave."), k("Hesk is kind.", "Hesk is kind.", "She is.", rg(2, 6))],
] });
C('zk8', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Drive it back.", "Drive the hand back.", "Then the way is open."), q('Everyone?', "Everyone who carries a lamp?", "Everyone."), b("Twenty-four.", "Twenty-four.", "Twenty-four.")],
], done: [
  [null, b("Quiet.", "The thread is quiet.", "Tomorrow, then."), q('A lullaby?', "A lullaby?", "Sit down. I will explain.", gold(8))],
] });
C('zk9', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Every lamp.", "Every lamp on Hulrouhn.", "All at once."), q('No stars?', "We don't have stars?", "We have lamps. Better."), f("Pip's ugly one?", "Even Pip's ugly lamp?", "Especially Pip's.")],
], done: [
  [null, f("I'll hum.", "I'll hum.", "Everybody can hum."), b("And then sing.", "Stop her. Then sing.", "Then sing.", rg(3, 6))],
] });

// ======================= the Waking Heart =======================
C('zw1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Walk with you.", "I'll walk with you.", "Thank you."), q('Not dusted?', "It hasn't been dusted?", "I left it very tidy.")],
], done: [
  [null, b("Small feet.", "Small feet. Recently.", "Recently."), ['h', 'Now.', "We followed them now.", "Before the dust settled.", { need: { flag: ['zw1_pick', 'follow'] }, fx: { gold: 6 } }], ['k', 'Marked it.', "We marked the way.", "I waited. I am good at waiting.", { need: { flag: ['zw1_pick', 'mark'] }, fx: { regard: 2 } }]],
] });
C('zw3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Follow them.", "Follow Vesper's footprints.", "Yes."), q("Can't tell?", "You can't tell how old?", "No air. No wind. Nothing ages.")],
], done: [
  [null, b("A thousand minutes.", "A thousand minutes.", "She's here."), h("Then we find her.", "Then we find her.", "Right now.", gold(6))],
] });
C('zw2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll come.", "I'll come with you.", "Thank you."), q('Never all at once?', "You've never seen it all at once?", "Never. I've flown higher than anyone.")],
], done: [
  [null, k("Lamplighters can cry.", "Lamplighters can cry.", "Then I'm crying.", rg(4)), b("Everyone.", "Everyone's down there.", "All of it.")],
] });
C('zw4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("You came down.", "You came down. That was brave.", "I wanted to go home."), q('The Hallowed?', "The Hallowed?", "Everyone who climbed."), b("The Eye.", "She's at the Eye.", "Singing.")],
], done: [
  [null, k("Learn the right one.", "Learn the right song now.", "Sit with me, Ilsa."), b("Show me the way.", "Show me the way.", "I know it.", rg(3, 6))],
] });
C('zw5', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Break it.", "Break the Heart of the Dust.", "Yes."), q('Dreaming it\'s a heart?', "Dust that dreams it's a heart?", "Everything up here dreams.")],
], done: [
  [null, f("Your mum would kill you.", "Your mum would kill you.", "She would."), b("Still.", "The sea's still.", "You can walk it now.", rg(2, 6))],
] });
C('zw6', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Hold it shut.", "Hold it shut.", "Every hour."), q('Lifting?', "The Eyelid's lifting?", "A little every hour.")],
], done: [
  [null, b("Holding.", "Holding.", "I'm sitting down on the moon."), f("Comfortable?", "Is the moon comfortable?", "Very dusty.", gold(6))],
] });
C('zw7', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stop her.", "Stop Ilsandre.", "Then Vesper is alone."), q('Her first follower?', "Her first follower?", "From the beginning.")],
], done: [
  [null, b("Everything sees.", "Everything sees everything, out there.", "That is why we hid you."), k("Thank you for hiding us.", "Thank you for hiding us.", "...You are welcome.", rg(3, 6))],
] });
C('zw8', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Stop Vesper.", "Stop Vesper. Then sing.", "Then sing."), q('Every lamp waiting?', "Every lamp waiting for the signal?", "Every one."), k("Pip's holding his high?", "Pip's holding his lamp high?", "As high as he can.")],
  ["When you stand at its eye, it will look at you. Let it. Then hum.", k("I'll hum.", "I'll hum.", "Good."), h("I'll stare back.", "I'll stare back.", "Stare. Then hum.")],
], done: [
  [null, b("Asleep.", "It's asleep.", "The moon has stopped."), k("It liked the lamps.", "It liked the lamps better.", "I think it did.", rg(4, 10))],
] });
C('zw9', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Tell me.", "Tell me.", "It cried out."), q('Two thousand years?', "Two thousand years?", "Give or take.")],
], done: [
  [null, k("Home.", "Let's go home.", "Home.", rg(4, 10)), b("Keep it lit.", "Light it. Keep it lit.", "That is the whole of it.")],
] });
