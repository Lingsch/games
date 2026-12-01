// Build 18e: side-quest conversations, levels 20-35. The Underdark to the Throat of the World.
import { C } from './convo18.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const HEAL = ['cleric', 'aegis', 'lifebinder', 'druid'], FIGHT = ['bulwark', 'wardancer', 'bladewarden', 'monk'], ROGUE = ['longwatch', 'knifeshade', 'blightblade', 'bard'], MAGE = ['elementalist', 'warlock', 'binder', 'illusionist'];
const gold = n => ({ fx: { gold: n } }), pot = n => ({ fx: { now: { pot: n } } }), flag = (k2, v, more) => ({ fx: { flag: ['t18_' + k2, v], ...(more || {}) } });
const fl = (k2, v) => ['t18_' + k2, v];
const rg = (n, g) => ({ fx: { regard: n, ...(g ? { gold: g } : {}) } });

// ======================= the Underdark, the Rimewild, Corrand =======================
C('dq1', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Burn it.", "I'll burn it.", "Or hit it. Very hard."), q('Taller than houses?', "Mushrooms taller than houses?", "And they think. Slowly. Badly. Together."), b("Every root?", "Every root belongs to it?", "Every one. Don't step on them. They tell it.")],
], done: [
  [null, b("Breathe.", "Breathe, then.", "Deep breaths. First in a month.", rg(2, 5)), f("Mushroom soup?", "Mushroom soup tonight?", "Absolutely not.")],
] });
C('dq2', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Clear them.", "I'll clear them out.", "Obb thanks you. In advance."), q('A walking ceiling?', "The ceiling walks?", "Obb asked the seller. Seller had left town."), f("Fifty-fifty.", "Fifty-fifty, partner.", "Obb was thinking ninety-ten. Obb is flexible.")],
  ["Old Deepmaw is the monster. The foreman is dead. The ceiling is... Obb does not know what the ceiling is.", f("I'll ask it.", "I'll ask the ceiling.", "Obb would like to know.", gold(5)), b("Monster first.", "Monster first.", "Sensible partner.")],
], done: [
  [null, f("Gold now.", "Gold now, please.", "Obb sees. Obb pays.", rg(2, 6)), k("Keep the shares.", "Keep the shares. Make the mine work.", "Partner! Obb will make it work.")],
] });
C('dq3', { likes: 'b', dislikes: 'h', offer: [
  [null, b("A key.", "I'll bring a key.", "Warm, if possible."), q('A hundred zealots?', "A hundred at the front?", "Give or take. They don't stand still to be counted."), ['b', '[Rogue] Locks are my thing.', "I could pick it.", "Not this one. It sings when you touch it.", { need: { cls: ROGUE }, fx: { gold: 5 } }]],
], done: [
  [null, b("Copy it.", "Copy it for everyone.", "Already on it.", rg(2, 4)), f("Still warm.", "Still warm.", "Lovely. Don't ask whose pocket.")],
] });
C('dds2', { likes: 'h', dislikes: 'f', offer: [
  [null, h("It dies.", "It dies.", "Good."), q('A whole caravan?', "It swallowed a whole caravan?", "Mules and all. We heard the bells for an hour.")],
], done: [
  [null, b("Road's clear.", "The road's clear.", "Clearer.", rg(2, 4)), k("Tell the traders.", "Tell the traders.", "I will.")],
] });
C('dds3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("He's earned it.", "He's earned his rest.", "So have I."), q('Before you?', "He kept the Lamp before you?", "Forty years. Then a while longer, apparently.")],
], done: [
  [null, k("Remind you?", "I'll remind you to stop.", "Do.", rg(3, 4)), b("Resting.", "He's resting.", "Good.")],
] });
C('nq1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Properly.", "I'll relieve him properly.", "Good. That's the ending."), q('How long?', "How long has he been holding?", "Two hundred winters. Give or take a saga."), b("Orders are orders.", "Orders are orders.", "That's what the saga says. I hate that line.")],
], done: [
  [null, k("A better ending.", "That's a better ending.", "Much better.", rg(3, 5)), f("Sing it.", "Sing it at the hall.", "Tonight.")],
] });
C('nq2', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Six wolves.", "Six of your wolves. He pays.", "Good."), q('He tells everyone?', "He tells everyone his name?", "Loudly. Trolls like a name.")],
], done: [
  [null, f("More food?", "Probably more food.", "Probably.", rg(2, 4)), k("They're safe.", "They're safe now.", "Safer.")],
] });
C('ns1', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Hunt him.", "I'll hunt him.", "Good."), q('Your grandfather sang about him?', "Same bear? Since your grandfather?", "Same bear. Very old. Very rude."), f("A rug.", "You want a rug.", "A big rug.")],
], done: [
  [null, f("Bigger rug.", "A bigger rug.", "And a new verse.", rg(3, 4)), b("Old White.", "Old White.", "Old White!")],
] });
C('ns2', { likes: 'k', dislikes: 'f', offer: [
  [null, k("After dark.", "After dark, then.", "Gently."), q('Who was she?', "Who was the Still Queen?", "Nobody knows. That's the sad part.")],
], done: [
  [null, k("Properly quiet.", "Properly quiet.", "Properly.", rg(3, 4)), b("Resting.", "Resting.", "Resting.")],
] });
C('cq1', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Gently.", "I'll beat him gently.", "Thank you."), q('A good lord?', "He was a good lord?", "He knew all our cows by name."), h("He'll kneel.", "He'll kneel.", "Gently, mind.")],
], done: [
  [null, f("Relieved cows.", "Your cows will be relieved.", "They're very relieved.", rg(3, 4)), b("The south road.", "The south road's held.", "Held.")],
] });
C('cq2', { likes: 'k', dislikes: 'f', offer: [
  [null, h("Destroy it.", "I'll destroy it.", "Pray with me, child."), q('Still wearing the hat?', "It's still wearing his hat?", "He loved that hat."), k("Pray loudly.", "Pray loudly.", "I will.")],
], done: [
  [null, k("Bury it.", "Bury it with him.", "Today.", rg(3, 4)), b("Destroyed.", "Destroyed.", "Thank you.")],
] });
C('cs1', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Hunt it.", "I'll hunt it.", "Please!"), q('Royal game?', "It's royal game?", "Is the King dead? Somebody check."), f("He's dead.", "The King's dead.", "Then hunt it!")],
], done: [
  [null, f("Don't cry.", "Don't cry.", "I'm crying. Turnips.", rg(3, 4)), b("Turnips.", "Turnips again.", "Turnips!")],
] });
C('cs2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("The last ring.", "I'll ring it for the last time.", "Thank you, child."), q('The dead come?', "The dead come when he calls?", "They always did. That was his job.")],
], done: [
  [null, k("A better job.", "It deserves a better job.", "Matins.", rg(3, 4)), b("Quiet.", "Quiet streets.", "Quiet.")],
] });
C('af2', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Cut it out.", "I'll cut it out.", "Gently!"), q('Cloudstone sings?', "Why does cloudstone sing?", "Wants to go up. Can't. Complains."), f("Your workshop?", "You'd bet your workshop?", "I'd bet the roof too.")],
], done: [
  [null, f("Beautifully.", "She'll fly beautifully.", "She will!", rg(3, 5)), b("Humming.", "Still humming.", "Listen!")],
] });
C('af3', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Get it back.", "I'll get it back.", "Whole, if possible."), q('On purpose?', "He ate it on purpose?", "Kaldmen say he wanted to fly."), f("Gross.", "That's disgusting.", "That's engineering.")],
], done: [
  [null, f("Sticky.", "A bit sticky.", "It'll fly.", rg(3, 5)), b("Optimistic.", "You're very optimistic.", "I'm an engineer.")],
] });
C('af4', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Take it.", "I'll take the compass.", "Politely, if he lets you."), q('Points up?', "A compass that points up?", "Up. Isn't that wonderful?"), f("Mostly dead?", "Mostly dead?", "Kaldmen bury lightly.")],
], done: [
  [null, f("It knows.", "It knows where it's going.", "Up!", rg(3, 5)), b("Spinning.", "It's spinning.", "Isn't it.")],
] });
C('af5', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Liberate it.", "I'll liberate it.", "From the bath!"), q('Forty years?', "He's had it forty years?", "Forty years of baths. Hot ones."), f("Hot bath.", "Can I have a bath first?", "No!")],
], done: [
  [null, f("Unbelievable.", "A bath.", "A BATH.", rg(3, 5)), b("Warm.", "Still warm.", "Very.")],
] });
C('af6', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Ribs.", "Ribs, then.", "Don't think about it."), q('Under the Quarter?', "They buried a skiff under the Quarter?", "And then everything else on top."), f("I'm thinking about it.", "I'm thinking about it.", "Stop.")],
], done: [
  [null, f("With fire.", "Wash them with fire.", "Several times.", rg(3, 5)), b("Ribs.", "Your ribs.", "My ribs.")],
] });

// ======================= the Spire and the sky =======================
C('ysq1', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Six fins.", "Six fins.", "Six."), q('Who\'s right?', "Who do you think is right?", "The cook. I'd never tell him."), f("Thunder soup.", "Thunder soup.", "Delicacy.")],
], done: [
  [null, f("Seconds?", "Seconds?", "Thirds.", rg(3, 4)), k("Is it good?", "Is it good?", "Not sure. Having more.")],
] });
C('ysq3', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll read it to you.", "I'll read it to you.", "Thank you."), q('Never allowed?', "Why weren't you allowed?", "The Starwrights said it was dangerous. It was a statue.")],
], done: [
  [null, k("Sad now.", "It's sad now.", "It is.", rg(3, 4)), b("Never kneel.", "Never kneel.", "Never.")],
] });
C('ysr1', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Hunt it.", "I'll hunt it.", "And get my face back."), q('Your face?', "The figurehead had your face?", "The shipwright owed me a favour."), f("Better nose.", "I'll get it a better nose.", "It had a fine nose!")],
], done: [
  [null, f("Still has your nose.", "Still has your nose.", "My nose!", rg(3, 4)), b("Back.", "It's back.", "It's back.")],
] });
C('ysr2', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Hunt him.", "I'll hunt him.", "Good."), q('Under the cloud?', "What is under the cloud?", "Nobody knows. That's the point.")],
], done: [
  [null, b("Done.", "Done throwing.", "Good.", rg(2, 4)), h("Overboard.", "He went overboard.", "Fitting.")],
] });
C('ycq2', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Read the vow.", "I'll read the vow.", "And check the masons."), q('Lazy?', "Lazy masons?", "Halcyon masons. Bless them. Lazy.")],
], done: [
  [null, b("Carve it.", "Carve it over Prismhold.", "I will.", rg(3, 4)), f("Lazy saved it.", "Lazy saved it.", "Bless lazy.")],
] });
C('ycq3', { likes: 'f', dislikes: 'b', offer: [
  [null, b("I'll aim it.", "I'll aim it.", "Please."), q('Nobody?', "Nobody here can aim it?", "We're Spire folk. We point at stars, not courtiers.")],
], done: [
  [null, f("Fencepost.", "A big fencepost.", "Very big.", rg(2, 3)), b("Broke.", "They broke.", "They broke.")],
] });
C('ycr1', { likes: 'b', dislikes: 'k', offer: [
  [null, h("Hunt her.", "I'll hunt her.", "Good."), q('House-sized?', "The size of a house?", "A big house."), f("Bad mother.", "A very bad mother.", "The worst.")],
], done: [
  [null, f("Fewer.", "Fewer spiders.", "Fewer.", rg(2, 4)), b("Done.", "Done.", "Done.")],
] });
C('ycr2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Let him rest.", "Let him rest.", "Please."), q('Sixty years?', "Sixty years of roses?", "He knew every bush by name.")],
], done: [
  [null, k("Plant him.", "Plant him in the garden.", "We will.", rg(3, 4)), b("Resting.", "Resting.", "Resting.")],
] });
C('yrq2', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll stand in it.", "I'll stand in it.", "Thank you."), q('Forty thousand?', "Forty thousand names?", "Every one they took. Carved small.")],
], done: [
  [null, k("They were seen.", "They've been seen.", "That matters.", rg(3, 4)), b("It matters.", "It matters.", "It does.")],
] });
C('yrr1', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Wings.", "Wings, then.", "Mott wants wings."), q('Size of an airship?', "Size of an airship?", "Small airship. Still."), f("Mott always wants.", "Mott always wants something.", "Mott is honest about it.")],
], done: [
  [null, f("Bramwell cries.", "Bramwell's going to cry.", "Happy tears.", rg(3, 4)), b("A sail.", "A sail.", "A sail!")],
] });
C('yrr2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("For Astrin.", "For Astrin.", "For her."), q('Still pointing?', "Still pointing at stars?", "The same star. Every night.")],
], done: [
  [null, k("It's true.", "It's true now.", "It is.", rg(3, 4)), b("Tell her.", "Tell her.", "I will.")],
] });

// ======================= the Wound =======================
C('xwx1', { likes: 'h', dislikes: 'k', offer: [
  [null, h("For the mule.", "For the mule.", "For the mule."), q('Three sentries?', "Three sentries and a mule?", "In that order. The mule hurt most. Don't tell the sentries' families."), b("Size of a carriage.", "Size of a carriage.", "A big carriage.")],
], done: [
  [null, f("Bigger dead.", "It's bigger dead.", "Unusual.", rg(2, 4)), k("The mule's avenged.", "The mule's avenged.", "On the roll. Proper honours.")],
] });
C('yw1', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Ten.", "Ten.", "Ten."), q('Twice a day?', "You run it twice a day?", "Messages. Medicine. Biscuits. Mostly biscuits."), f("Race you.", "I'll race you there.", "You'll lose. Go.")],
], done: [
  [null, f("Strange?", "Strange how?", "Nothing chasing me. I'll miss it. No I won't.", rg(2, 4)), b("Clear.", "Clear road.", "Clear road.")],
] });
C('yw2', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Four.", "Four lanterns.", "Four."), q('Everybody runs?', "Everybody runs here?", "Everybody. You'll see. Then you'll run.")],
], done: [
  [null, f("Won't tell.", "I won't tell anyone.", "Good. Tobin doesn't drop things.", rg(3, 3)), b("Lit road.", "Light the road.", "Tonight.")],
] });
C('yw3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Eight.", "Eight.", "Eight."), q('Embers on tents?', "They drop embers on the tents?", "On purpose. I'm sure of it.")],
], done: [
  [null, f("They won't stop.", "They won't stop smouldering?", "They're tents. They're stubborn.", rg(2, 4)), b("Eight.", "Eight down.", "Eight.")],
] });
C('yw4', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Three cracks.", "Three cracks, mapped.", "Every one, eventually."), q('You didn\'t blink?', "You really didn't blink?", "Not once. Not since.")],
], done: [
  [null, b("Still warm.", "Still warm.", "The ground remembers.", rg(2, 4)), k("Rest your eyes.", "You should rest your eyes.", "Later.")],
] });
C('yw5', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Six chunks.", "Six chunks.", "Dense ones."), q('Iron in wraiths?', "There's iron in the wraiths?", "They're made of the rock. The rock's got iron. Simple.")],
], done: [
  [null, f("Dented armour.", "The best dented armour.", "The best in the world.", rg(3, 4)), b("Dense.", "Dense.", "Lovely.")],
] });
C('yw7', { likes: 'f', dislikes: 'b', offer: [
  [null, k("Rest the ankle.", "Rest the ankle. I'll run it.", "Fast!"), q('Biscuits?', "It's about biscuits?", "Important biscuits. Don't read it."), f("I'll read it.", "I'm reading it.", "It's boring!")],
], done: [
  [null, f("Very fast.", "Very fast.", "I'm faster.", rg(3, 3)), b("Delivered.", "Delivered.", "Good.")],
] });
C('yw8', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Ten.", "Ten.", "Ten."), q('Up to heaven?', "They think he's going up to heaven?", "Taking them with him. He's going down. Somebody should tell them.")],
], done: [
  [null, b("Down.", "They went down.", "They went down.", rg(2, 4)), k("Sad.", "That's sad.", "It is. Ten.")],
] });
C('yw9', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Ten fewer.", "Ten fewer.", "Ten."), q('At night?', "Only at night?", "Only when I'm watching. So always.")],
], done: [
  [null, f("Didn't blink.", "I didn't blink?", "I noticed.", rg(3, 4)), b("Ten.", "Ten.", "Ten.")],
] });
C('yw13', { likes: 'k', dislikes: 'h', offer: [
  [null, k("He can rest.", "He can stop keeping it.", "Thank you."), q('Nothing left?', "Nothing left to keep?", "The Halls are rubble. He keeps the rubble.")],
], done: [
  [null, k("Halt.", "He said halt.", "He always said halt.", rg(3, 4)), b("Good man.", "He was a good man.", "He was.")],
] });
C('yw16', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Kill it.", "I'll kill it.", "Good."), q('With the picket?', "With the picket still there?", "Sitting by it. Warming his hands.")],
], done: [
  [null, k("For his mother.", "Tell his mother.", "I will.", rg(2, 4)), b("Dead.", "Dead.", "Dead.")],
] });
C('yw17', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Quickly.", "Quickly.", "Then go."), q('A house key?', "Why a house key?", "Nod's locked out. Nod's always locked out.")],
], done: [
  [null, b("Ran well.", "Ran well.", "You ran well.", rg(2, 3)), f("Nod's in.", "Nod's indoors.", "For once.")],
] });
C('yw19', { likes: 'f', dislikes: 'b', offer: [
  [null, b("I'll look.", "I'll look.", "Good. I'm too fast."), q('Something cries?', "Something down there cries?", "All night. I run past it. Faster every time.")],
], done: [
  [null, f("Other way.", "You're running the other way?", "Every time.", rg(3, 3)), b("Lights.", "Lights, and crying.", "Not my way.")],
] });
C('yw21', { likes: 'b', dislikes: 'k', offer: [
  [null, h("Silence her.", "I'll silence her.", "Yes."), q('Wants him back up?', "She wants Vhorun back up?", "She weeps for him. Every night. Like he's hers.")],
], done: [
  [null, b("Quiet.", "Quiet.", "Never heard it quiet.", rg(2, 4)), k("Listen to it.", "Listen to it a while.", "I'm listening.")],
] });
C('yw24', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll sit for you.", "I'll sit for you.", "Thank you."), q('Why can\'t you?', "Why can't you any more?", "I see him every time. Going down.")],
], done: [
  [null, k("Lights going down.", "Lights. Going down.", "Every night.", rg(3, 4)), b("Still going.", "He's still going down.", "With everything he ate.")],
] });
C('yw26', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Not once.", "Not once.", "Not once."), q('You did it?', "You did it once?", "Once. Never again. Prove you can.")],
], done: [
  [null, f("Muddier?", "My left boot's muddier?", "I notice boots.", rg(3, 4)), b("Well run.", "Well run.", "Well run.")],
] });
C('yw28', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Kill it.", "Kill it.", "Good."), q('For days?', "It gnaws for days?", "One thing. Days. Then the next thing.")],
], done: [
  [null, b("Done gnawing.", "Done gnawing.", "Varga will want to see.", rg(2, 4)), f("She likes to see.", "She likes to see things.", "She does.")],
] });
C('yw29', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Find her.", "I'll find her.", "West."), q('Never sleeps?', "She never sleeps?", "Neither do I.")],
], done: [
  [null, k("Sleep.", "Go to sleep.", "I'll learn how.", rg(3, 4)), b("Dead.", "Dead.", "Dead.")],
] });
C('yw32', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Make it stop.", "I'll make it stop.", "Good."), q('It weeps too?', "The thing at the bottom weeps too?", "Loudest of all.")],
], done: [
  [null, b("Just a hole.", "Just a hole now.", "Better as a hole.", rg(2, 4)), k("Peace.", "It's at peace.", "Maybe.")],
] });
C('yw33', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll sit.", "I'll sit with you.", "Thank you."), q('Not once?', "Not once since he came up?", "Not once.")],
], done: [
  [null, k("Nothing happened.", "Nothing happened.", "Nothing!", rg(4, 4)), f("A week?", "Sleep a week.", "Two.")],
] });
C('yw36', { likes: 'f', dislikes: 'b', offer: [
  [null, f("You're on.", "You're on.", "Go!"), q('The post?', "What's in the post?", "Letters. Heavy ones. Loser finds out."), b("Once round.", "Once round.", "Once round.")],
], done: [
  [null, f("Best of five.", "Best of five, then.", "Best of seven.", rg(3, 4)), k("Close race.", "It was close.", "It wasn't. Don't be nice.")],
] });
C('yw39', { likes: 'f', dislikes: 'h', offer: [
  [null, f("Brought my boredom.", "I brought my own boredom.", "Good. Sit."), q('One lantern?', "Only one lantern all night?", "One. So everyone knows we're still here.")],
], done: [
  [null, k("Nothing happened.", "Thank you for nothing happening.", "Best night in a month.", rg(3, 4)), b("Dawn.", "Dawn.", "Dawn.")],
] });
C('yw41', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Something moves.", "I'll watch until something moves.", "Something always does."), q('Always?', "Always something?", "Always.")],
], done: [
  [null, b("Further down.", "Still going further down.", "I knew it.", rg(2, 4)), q('Where to?', "Where's he going?", "Down. All the way.")],
] });
C('yw46', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Congratulations.", "Congratulations, Captain.", "Don't. I'll cry."), q("Can't stop?", "You don't know how to stop?", "I've never stopped. What do you do with your legs?")],
], done: [
  [null, k("Every week.", "Every week. I promise.", "A rule. Good.", rg(4, 4)), f("I'll still win.", "I'll still win.", "You won't. Rule two.")],
] });

// ======================= the Lightless March =======================
C('xmx1', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Hunt it.", "I'll hunt it.", "And the tallow!"), q('It hates candles?', "It hates candles?", "It goes for them first. I take that personally."), f("No shame.", "No shame at all?", "None. Candles.")],
], done: [
  [null, f("Confusing.", "Twelve hundred candles named after me?", "Very confusing.", rg(3, 4)), b("Tallow.", "Tallow.", "Tallow!")],
] });
C('ym5', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Pull!", "I'll pull.", "Not that hard!"), q('Nobody asked?', "Nobody's ever asked to ring it?", "Forty years. You're the first.")],
], done: [
  [null, f("Useful.", "So that's what useful feels like.", "Ha.", rg(3, 3)), b("BONG.", "BONG.", "That's the hour.")],
] });
C('ym9', { likes: 'k', dislikes: 'h', offer: [
  [null, k("From the gate.", "From the gate, then.", "From the gate."), q('Proper ones?', "Proper lanterns?", "Glass all round. The wind can try.")],
], done: [
  [null, k("Look all night.", "Look all night.", "I will.", rg(3, 4)), b("Hung.", "All hung.", "All of them.")],
] });
C('ym10', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Ten.", "Ten.", "Ten."), q('Your knights\' armour?', "In your knights' armour?", "I'd know it anywhere."), k("I'm sorry.", "I'm sorry, my lord.", "So am I.")],
], done: [
  [null, k("You can say it.", "You can keep saying it.", "I will.", rg(3, 4)), b("Ten.", "Ten.", "Ten.")],
] });
C('ym12', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Stop him.", "I'll stop him.", "Hard."), q('For being alive?', "Arrests people for being alive?", "It's a crime in Avenmoor now. He enforces it.")],
], done: [
  [null, h("Stopped hard.", "Stopped hard.", "He'd want that.", rg(2, 4)), b("Done.", "Done.", "Done.")],
] });
C('ym13', { likes: 'k', dislikes: 'f', offer: [
  [null, h("Silence it.", "I'll silence it.", "Please."), q('It called you?', "It called you, once?", "I answered. I'm not proud.")],
], done: [
  [null, f("No rhythm.", "No rhythm, no soul.", "Terrible ringer.", rg(2, 4)), b("Silenced.", "Silenced.", "Good.")],
] });
C('ym16', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Eight.", "Eight.", "Eight."), q('They eat?', "The trees eat?", "Walk, eat, walk. That's all they do.")],
], done: [
  [null, b("Firewood.", "Firewood.", "Dark firewood.", rg(2, 4)), f("Still burns.", "Still burns.", "Still burns.")],
] });
C('ym17', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Maybe it will.", "Maybe it'll answer.", "Maybe."), q('You prayed to a tree?', "You prayed to a tree?", "For years. It never said a word.")],
], done: [
  [null, k("A creak.", "It creaked.", "That's an answer.", rg(3, 4)), b("Down.", "Down.", "Down.")],
] });
C('ym18', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Eight.", "Eight.", "Eight."), q('Even once?', "You've never seen them lit?", "Not since I came. I ring for them anyway.")],
], done: [
  [null, f("Twice!", "You rang it twice!", "Did you hear?", rg(3, 4)), k("Lit.", "Avenmoor's lit.", "Lit!")],
] });
C('ym19', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Five jars.", "Five jars.", "Five."), q('Slower than wax?', "Slower than wax?", "Much. It doesn't want to burn. It does anyway.")],
], done: [
  [null, k("Cry.", "Go on, cry.", "I'm crying.", rg(3, 4)), b("All night.", "A candle all night.", "All night.")],
] });
C('ym20', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Put it out.", "I'll put it out.", "Good."), q('Lures folk?', "It lures people?", "Pretty light. Bad intentions.")],
], done: [
  [null, f("Terrible manners.", "Lovely light, terrible manners.", "Exactly.", rg(3, 3)), b("Out.", "Out.", "Out.")],
] });
C('ym21', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Twelve.", "Twelve.", "Twelve."), q('The Court?', "The Court of Shadows?", "Where the Long Dusk plan. I used to sit in the back.")],
], done: [
  [null, h("Let it know.", "Let it know.", "It knows.", rg(2, 4)), b("Open.", "The road's open.", "Open.")],
] });
C('ym22', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll lay him down.", "I'll lay him down.", "Gently."), q('To nobody?', "Speeches to nobody?", "Every day at noon.")],
], done: [
  [null, k("Candles.", "His last speech was about candles.", "Of course it was.", rg(3, 4)), b("Resting.", "Resting.", "Resting.")],
] });
C('ym23', { likes: 'f', dislikes: 'h', offer: [
  [null, b("The antlers.", "I'll bring the antlers.", "For a candle-tree."), q('Hollow?', "Completely hollow?", "You can see the dark through it.")],
], done: [
  [null, f("In the window.", "In the window.", "Everyone will see.", rg(3, 4)), b("Antlers.", "Antlers.", "Antlers.")],
] });
C('ym24', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Ring it once.", "I'll ring it once.", "So I know which."), q('Still rings?', "One still rings?", "I hear it in the wind. One.")],
], done: [
  [null, k("Your bell.", "Your bell now.", "My bell.", rg(3, 4)), f("Heard it?", "You heard it from here?", "All the way.")],
] });
C('ym25', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Twelve.", "Twelve.", "Twelve."), q('A basket?', "Why a basket?", "Candles. Twelve posts. Big basket.")],
], done: [
  [null, f("Big basket.", "A big basket.", "A very big basket.", rg(3, 3)), b("Clear.", "Clear.", "Clear.")],
] });
C('ym27', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Stop her.", "I'll stop her.", "My wood back."), q('Teaches them to walk?', "She teaches trees to walk?", "And they learn. That's the worrying part.")],
], done: [
  [null, f("Glorious firewood.", "Glorious firewood.", "Glorious!", rg(3, 4)), b("Stopped.", "Stopped walking.", "Stopped.")],
] });
C('ym28', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Don't go in.", "Leave them. Don't go in.", "Not yet."), q('They\'ll hate it?', "They'll hate it?", "They'll hate it. I'll love it.")],
], done: [
  [null, f("Love it.", "You love it.", "I love it.", rg(3, 4)), b("Left.", "Left on the steps.", "On the steps.")],
] });
C('ym29', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll sit.", "I'll sit.", "Good."), q('Everyone asks?', "Everyone asks about it?", "Everyone. I never tell. I'll tell you.")],
], done: [
  [null, k("Not soft.", "That's not soft.", "It is. Don't tell anyone.", rg(4, 4)), b("Worth it.", "Worth it.", "Every time.")],
] });
C('ym30', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Tell me.", "Tell me.", "Sit."), q('Sixty years?', "Sixty years of candles?", "Sixty. Every family.")],
], done: [
  [null, k("The whole trade.", "That's the whole trade.", "That's it.", rg(4, 4)), b("They came back.", "They came back.", "Every one.")],
] });
C('ym34', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Free.", "Free candles. I won't tell.", "Good."), q('Why free?', "Why free?", "So they come back. That's the trade.")],
], done: [
  [null, k("I've seen it.", "I've seen it now.", "Now you have.", rg(3, 4)), b("Forty.", "Forty.", "Forty.")],
] });
C('ym37', { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll bring Gethin home.", "I'll bring Gethin home.", "Thank you."), q('A scribe?', "A scribe, out there?", "Copying gravestones. Don't ask.")],
], done: [
  [null, f("Too much?", "Talking too much?", "Much too much.", rg(3, 4)), b("Home.", "Home.", "Home.")],
] });
C('ym38', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Say it.", "Say it.", "I will."), q('Ten years?', "Ten years with the Long Dusk?", "Ten years putting out lights. I was good at it.")],
], done: [
  [null, b("Earn it.", "Earn it, then.", "I'm trying.", rg(4, 4)), k("You're earning it.", "You're earning it.", "...Not yet.")],
] });
C('ym42', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll raise it.", "I'll raise it.", "High."), q('Climb what\'s left?', "Climb what's left of the hall?", "Carefully.")],
], done: [
  [null, k("Best thing.", "Best thing in a year?", "The best.", rg(3, 4)), b("Raised.", "Raised.", "Raised.")],
] });
C('ym44', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll watch.", "I'll watch.", "Good."), q('Your last?', "Your last candle?", "My hands won't do it any more.")],
], done: [
  [null, k("To Nell.", "I'll give it to Nell.", "She'll light it.", rg(4, 4)), b("Crooked.", "It's crooked.", "It's mine.")],
] });
C('ym46', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Let's light them.", "Let's light them.", "It'll take a while."), q('Every house?', "One for every house?", "Every one. I counted twice.")],
], done: [
  [null, k("Still there.", "Like it's still there.", "Every window.", rg(4, 4)), b("All lit.", "All lit.", "All lit.")],
] });

// ======================= the Frostcrown =======================
C('xfx1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("For Sorrel.", "For Sorrel.", "For Sorrel."), q('Nine years?', "Nine years waiting?", "Nine winters. Long ones."), b("Drink something hot.", "Drink something hot. I'll handle it.", "That's the plan.")],
], done: [
  [null, k("He'd have liked you.", "I'd have liked him.", "You would.", rg(3, 4)), b("Done.", "It's done.", "Thank you.")],
] });
C('yf6', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll listen.", "I'll listen. As long as you want.", "Short. I said short."), q('Then they don\'t?', "Everyone wants to know, then they don't?", "They get the first bit. Then they look at their boots.")],
], done: [
  [null, k("Still learning.", "You're still learning. That's fine.", "Is it?", rg(4, 4)), b("Eleven years.", "Eleven years.", "Eleven.")],
] });
C('yf9', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Kill it.", "I'll kill it.", "Good."), q('Chained to nothing?', "Chained to nothing?", "Drags it. Never stops. Like me, once.")],
], done: [
  [null, b("On the bell.", "Put it on the bell.", "I will.", rg(3, 4)), k("You're free of it.", "You're free of it.", "Freer.")],
] });
C('yf10', { likes: 'k', dislikes: 'b', offer: [
  [null, k("Bring Ivo home.", "I'll bring Ivo home.", "Thank you."), q('A pedlar?', "Why go out there?", "Pedlars go where people buy. Ivo thought the takers might buy.")],
], done: [
  [null, f("Too much?", "Talking too much?", "Much too much.", rg(3, 4)), b("Home.", "Home.", "Home.")],
] });
C('yf13', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stop him.", "I'll stop him.", "Good."), q('Drove you?', "He drove you to the cells?", "In the back. Chained. He hummed.")],
], done: [
  [null, k("Small.", "He was a small man.", "Funny, what cells do.", rg(3, 4)), b("Stopped.", "Stopped.", "Stopped.")],
] });
C('yf16', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Shatter her.", "I'll shatter her.", "Good."), q('Everyone freezes?', "Everyone who listens?", "Everyone. Don't listen."), f("Earplugs.", "I'll bring earplugs.", "Bring two.")],
], done: [
  [null, f("Cold. You?", "You? Cold?", "A whole week.", rg(3, 4)), b("Shattered.", "Shattered.", "Good.")],
] });
C('yf18', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Kill it.", "I'll kill it.", "Before it comes up."), q('Swimming?', "Swimming in the ice?", "Slow. Through the ice. Up.")],
], done: [
  [null, b("Children will look.", "Children will come to look.", "Good.", rg(2, 4)), f("A lesson.", "A good lesson for them.", "A very good one.")],
] });
C('yf19', { likes: 'k', dislikes: 'f', offer: [
  [null, h("Kill it.", "I'll kill it first.", "Before it finds me."), q('Your smell?', "It knows your smell?", "From the gate. Every morning, for eleven years.")],
], done: [
  [null, k("Door open.", "Sleep with the door open.", "Just to see.", rg(4, 4)), b("Dead.", "Dead.", "Dead.")],
] });
C('yf21', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Twelve.", "Twelve.", "Twelve."), q("They don't know?", "Nobody told the guards?", "Nobody tells guards anything.")],
], done: [
  [null, k("Empty's good.", "Empty's good.", "Empty's very good.", rg(3, 4)), b("Twelve.", "Twelve.", "Twelve.")],
] });
C('yf22', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Find her.", "I'll find her.", "And end her."), q('Your brother?', "Is your brother all right?", "Thawed. Furious. Still furious.")],
], done: [
  [null, f("He can kick it.", "He can kick the body.", "He will.", rg(3, 4)), b("Gone.", "Gone.", "Gone.")],
] });
C('yf23', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stop him.", "I'll stop him.", "Good."), q('In children?', "He counted in children?", "Some years. Bad years.")],
], done: [
  [null, b("Not one tithe.", "Not one tithe.", "Not one.", rg(3, 5)), k("Free north.", "A free north.", "Free.")],
] });
C('yf24', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll help.", "I'll help you hang it.", "It's heavy."), q('Made of chain?', "Made of the chains?", "Ours. Every link someone wore.")],
], done: [
  [null, k("Every morning.", "Ring it every morning.", "Every morning.", rg(4, 4)), b("Everybody.", "That's everybody.", "Every one of us.")],
] });
C('yf25', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Twelve.", "Twelve.", "Twelve."), q('A hundred years?', "Waiting a hundred years?", "For the King. He never came out.")],
], done: [
  [null, k("Safe.", "Safe, at least.", "Safe.", rg(3, 4)), b("Still waiting.", "Still waiting.", "Still waiting.")],
] });
C('yf26', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Warm for a bit.", "Warm for a bit.", "Just a bit."), q('Not thaw them?', "Not thaw them?", "Thawing would kill them. Warm is kind.")],
], done: [
  [null, k("One smiled.", "Inga's right. One smiled.", "...You saw it too?", rg(4, 4)), b("Nobody moved.", "Nobody moved.", "No. Of course not.")],
] });
C('yf27', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Break it.", "I'll break it.", "Break it."), q('Once a day?', "It beats once a day?", "And everything freezes again.")],
], done: [
  [null, k("Warm wind.", "Warm wind.", "Never warm.", rg(3, 5)), b("Thaw.", "The north thaws.", "All of it.")],
] });
C('yf30', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'm listening.", "I'm listening.", "Good."), q('Thawhold to the Wound?', "That far?", "That far. No village cut off. Ever.")],
], done: [
  [null, k("Good plan.", "Good plan.", "Good plan.", rg(4, 4)), f("Not too fast.", "I won't run too fast.", "You will.")],
] });
C('yf31', { likes: 'k', dislikes: 'h', offer: [
  [null, k("It's time.", "It's time. I'll help.", "The clasp."), q('Never the clasp?', "You never could do the clasp?", "They made it so you can't.")],
], done: [
  [null, k("A long walk.", "Go for your walk.", "A long one.", rg(4, 5)), b("Off.", "They're off.", "Off.")],
] });
C('yf33', { likes: 'k', dislikes: 'f', offer: [
  [null, k("A fire.", "A fire helps. And company.", "A fire?"), q('Never cold?', "You've never been cold?", "Never. Thawborn. Now look.")],
], done: [
  [null, k("Try it.", "Try the fire.", "I'll try.", rg(3, 4)), f("Won't tell.", "I won't tell anyone.", "Good.")],
] });
C('yf36', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Six bones.", "Six bones.", "Long ones."), q('Things that hunted you?', "From the things that hunted you?", "Fitting, isn't it.")],
], done: [
  [null, f("Good joke.", "Good joke.", "The north loves it.", rg(3, 4)), b("Six.", "Six.", "Six.")],
] });
C('yf37', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll sit.", "I'll sit.", "Good."), q('A hundred miles?', "A hundred miles in a week?", "Give or take a mountain.")],
], done: [
  [null, k("The stopping.", "The stopping's the best bit.", "It is.", rg(3, 4)), b("Quiet.", "Quiet.", "Quiet.")],
] });
C('yf40', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Ten.", "Ten.", "Ten."), q('From nobody?', "Collecting from nobody?", "They don't know how to stop.")],
], done: [
  [null, b("Free road.", "Free road.", "Free north.", rg(3, 4)), h("Ten.", "Ten.", "Ten.")],
] });
C('yf41', { likes: 'f', dislikes: 'b', offer: [
  [null, b("There and back.", "There and back.", "Know the ice."), q('Why?', "Why do runners need the ice?", "Because one day the road's gone and the ice is all there is.")],
], done: [
  [null, f("Everyone slides.", "Everyone slides?", "Everyone.", rg(3, 4)), b("Fast?", "Fast?", "Fast.")],
] });
C('yf42', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Four.", "Four banners.", "Four."), q('Even you?', "Even you like a fire?", "Since the thaw. Don't tell anyone.")],
], done: [
  [null, f("Used to this.", "Getting used to it?", "Very.", rg(3, 4)), b("Burned.", "Burned.", "Burned.")],
] });
C('yf43', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Five keys.", "Five keys.", "Five."), q('Never seen the sea?', "You've never seen the sea?", "Never. I'd like to.")],
], done: [
  [null, k("Walk to the sea.", "Walk to the sea.", "However far.", rg(4, 4)), b("Five.", "Five.", "Five.")],
] });
C('yf44', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Keep going.", "The ones who'll keep going.", "Those."), q('Twenty?', "Twenty want to run?", "Twenty. I need six.")],
], done: [
  [null, k("Hallvard's Post.", "Hallvard's Post.", "I like it.", rg(3, 4)), b("Six.", "Six.", "Six.")],
] });
C('yf45', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Which fish?", "Which is the other fish?", "You'll know."), k("I'll sit.", "I'll sit at your table.", "Good.")],
], done: [
  [null, f("Delicious.", "It was delicious.", "Don't answer!", rg(3, 4)), k("Lovely feast.", "Lovely feast.", "First since the thaw.")],
] });
C('yf46', { likes: 'f', dislikes: 'h', offer: [
  [null, k("Mittens.", "Mittens it is.", "Don't laugh."), q('Wonderful?', "Being cold is wonderful?", "It means the Heart's broken. Every shiver.")],
], done: [
  [null, f("Not laughing.", "I'm not laughing.", "You are a bit.", rg(3, 4)), b("Mittens.", "Mittens.", "MITTENS.")],
] });

// ======================= the Throat of the World =======================
C('xtx1', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Kill it.", "I'll kill it.", "Please."), q('Looks like him?', "It's starting to look like him?", "Eat a god's scraps, become a small god. Small and greedy.")],
], done: [
  [null, b("Check the ember.", "Check the ember.", "First.", rg(2, 4)), k("Pray after.", "Pray after.", "After.")],
] });
C('yt1', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Six.", "Six haunches.", "Six."), q('Four hundred people?', "Four hundred to feed?", "Every night."), f("I'm making a face.", "I'm making a face.", "Stop it.")],
], done: [
  [null, f("I know.", "I know what's in it.", "Good. Eat.", rg(3, 4)), b("Six.", "Six.", "Six.")],
] });
C('yt2', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll be careful.", "I'll be careful.", "Good."), q('Enough for both?', "Burned enough for both of us?", "Twelve times. Ask me later.")],
], done: [
  [null, k("Little suns.", "Little suns.", "Some will stop.", rg(3, 4)), b("Four.", "Four.", "Four.")],
] });
C('yt3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Ten.", "Ten.", "Ten."), q('Prowling?', "They prowl the camp?", "Every night. Nobody sleeps.")],
], done: [
  [null, b("Sleep.", "Mira's orders.", "Sleep.", rg(2, 4)), k("You too.", "You too.", "Me last.")],
] });
C('yt4', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Four.", "Four packs. I'll bring the letters.", "Thank you."), q('Into his mouth?', "They walked into his mouth?", "Singing.")],
], done: [
  [null, k("Send them.", "Send them.", "I will. Oh.", rg(3, 4)), b("Four.", "Four.", "Four.")],
] });
C('yt7', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Three.", "Three marked.", "Three."), q('Still there?', "The bites are still there?", "Some still chew.")],
], done: [
  [null, f("Pretend.", "Keep pretending.", "I will.", rg(2, 4)), b("Marked.", "Marked.", "Marked.")],
] });
C('yt8', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Ten.", "Ten.", "Ten."), q('Food?', "They think the ember's food?", "Everything here thinks everything's food.")],
], done: [
  [null, k("You'd all die first.", "You'd all die first.", "We've discussed it.", rg(3, 4)), b("Safe.", "Safe.", "Safe.")],
] });
C('yt9', { likes: 'k', dislikes: 'f', offer: [
  [null, k("No spilling.", "No spilling. No eating.", "Good."), q('A week?', "No hot meal in a week?", "A week. Cold rations.")],
], done: [
  [null, f("Wake up, Iven.", "Wake up, Iven.", "STEW!", rg(3, 4)), k("From Nan.", "From Nan.", "Bless her.")],
] });
C('yt10', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Three.", "Three lenses.", "From the ground."), q('They notice?', "The watchers notice?", "They notice everything. Not much else.")],
], done: [
  [null, k("A child.", "He looks like a child.", "That's what they see.", rg(3, 4)), b("Three.", "Three.", "Three.")],
] });
C('yt11', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Let him rest.", "Let him rest.", "Both halves."), q('Waiting for Vhorun?', "Waiting for Vhorun to finish?", "He wants to be finished. Properly.")],
], done: [
  [null, k("Together.", "Both halves, together.", "He'd like that.", rg(3, 4)), b("Resting.", "Resting.", "Resting.")],
] });
C('yt12', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Kill him.", "I'll kill him.", "And they scatter."), q('Crumbs of a god?', "Fat on crumbs of a god?", "Very fat.")],
], done: [
  [null, f("A party.", "A party with no host.", "Ha.", rg(3, 4)), b("Scattered.", "Scattered.", "Scattered.")],
] });
C('yt15', { likes: 'f', dislikes: 'h', offer: [
  [null, h("Kill it.", "I'll kill it.", "For the pans."), q('The good pans?', "The good pans?", "Copper. Thirty years old.")],
], done: [
  [null, f("Make do.", "You'll make do.", "I always make do.", rg(3, 4)), b("Dead.", "Dead.", "Dead.")],
] });
C('yt18', { likes: 'k', dislikes: 'b', offer: [
  [null, k("Bring Kilda home.", "I'll bring Kilda home.", "Thank you."), q('A novice?', "A novice, out there?", "Praying at the ribs. Of course.")],
], done: [
  [null, f("Too much?", "Talking too much?", "Much too much.", rg(3, 4)), b("Home.", "Home.", "Home.")],
] });
C('yt20', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Listen, then stop.", "Listen. Then stop him.", "In that order."), q('Speaks for them?', "He speaks for the Starwrights?", "Badly. Politely.")],
], done: [
  [null, b("A family matter.", "A family matter.", "Every time.", rg(3, 4)), q('Whose family?', "Whose family?", "That's the question.")],
] });
C('yt21', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll go.", "I'll go and see her.", "Thank you."), q('You knew her?', "You knew her?", "I bought bread from her.")],
], done: [
  [null, k("Her bread.", "He ate the bread.", "Then her.", rg(3, 4)), b("The statue.", "The statue's all that's left.", "All.")],
] });
C('yt22', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Find her.", "I'll find her.", "Good."), q('Adequate?', "She called your stew adequate?", "ADEQUATE.")],
], done: [
  [null, f("Excellent.", "Your stew is excellent.", "It is.", rg(3, 4)), b("Dead.", "Dead.", "Good.")],
] });
C('yt22b', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll look.", "I'll look for the blue.", "You'll know it."), q('His temple\'s flame?', "Iven's flame is down there?", "He swallowed it. Six hundred years ago.")],
], done: [
  [null, k("Still lit.", "Still lit.", "Still lit.", rg(4, 4)), b("Blue.", "Blue.", "Blue!")],
] });
C('yt25', { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll eat.", "I'll eat.", "Good."), q('Your rule?', "That's your rule?", "I made it up. It's a good rule.")],
], done: [
  [null, k("Back hungry.", "I'll come back hungry.", "That's an order.", rg(4, 4)), f("Seconds?", "Can I have seconds?", "Thirds.")],
] });
C('yt27', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Tell me.", "Tell me.", "Sit."), q('On purpose?', "The last one on purpose?", "To see if I'd flinch.")],
], done: [
  [null, k("Won't tell.", "I won't tell Iven.", "Good.", rg(3, 4)), b("Twelve.", "Twelve.", "Twelve.")],
] });
C('yt31', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll sit.", "I'll sit with you.", "Just for a minute."), q('The blue one?', "That one?", "That one.")],
], done: [
  [null, k("It goes home.", "It'll go home.", "I'll see it.", rg(4, 4)), b("Still there.", "Still there.", "Still there.")],
] });
C('yt32', { likes: 'k', dislikes: 'h', offer: [
  [null, k("From us.", "From us.", "From us."), q('Every lantern?', "Every lantern in the raid?", "Every one. Lit from here.")],
], done: [
  [null, b("At the gate.", "At the gate.", "At the gate.", rg(3, 4)), k("From us.", "From us.", "From us.")],
] });
C('yt35', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Let's count.", "Let's count.", "Start at the gate."), q('Why?', "Why count them?", "I want to know how many of us there are.")],
], done: [
  [null, k("Good number.", "A good number.", "It feels good.", rg(3, 4)), b("412.", "Four hundred and twelve.", "412.")],
] });
C('yt37', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll sit.", "I'll sit.", "It's tall."), q('Tall?', "A tall story?", "Tall. Not long.")],
], done: [
  [null, k("Toward them.", "Running toward them now.", "Toward them.", rg(4, 4)), b("Your name.", "They didn't get your name.", "No. They didn't.")],
] });
C('yt38', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Hot. Heavy.", "Hot, heavy, stew.", "Stew."), q('Two days?', "Two days without eating?", "Two. They're scouts. They forget.")],
], done: [
  [null, k("Highest compliment.", "Standing up.", "Highest compliment.", rg(3, 4)), b("All of it.", "All of it.", "All of it.")],
] });
C('yt41', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Tell me.", "Tell me about them.", "Every one."), q('Six hundred years?', "Six hundred years of keepers?", "And every name.")],
], done: [
  [null, k("Tell the flame.", "Tell the flame when it's home.", "I will.", rg(4, 4)), b("By name.", "Every name.", "Every one.")],
] });
C('yt44', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll watch.", "I'll watch.", "Good."), q('Bare hands?', "Bare hands?", "Bare hands.")],
], done: [
  [null, k("Won't tell Iven.", "I won't tell Iven.", "Good.", rg(3, 4)), b("Thirteen.", "Thirteen.", "Thirteen.")],
] });
