// Build 18f, part 1: side-quest conversations, levels 35-40. The Lampless Reach to the Great Lamp.
import { C } from './convo18.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const HEAL = ['cleric', 'aegis', 'lifebinder', 'druid'], FIGHT = ['bulwark', 'wardancer', 'bladewarden', 'monk'], ROGUE = ['longwatch', 'knifeshade', 'blightblade', 'bard'], MAGE = ['elementalist', 'warlock', 'binder', 'illusionist'];
const gold = n => ({ fx: { gold: n } }), pot = n => ({ fx: { now: { pot: n } } }), flag = (k2, v, more) => ({ fx: { flag: ['t18_' + k2, v], ...(more || {}) } });
const fl = (k2, v) => ['t18_' + k2, v];
const rg = (n, g) => ({ fx: { regard: n, ...(g ? { gold: g } : {}) } });

// ======================= the Lampless Reach =======================
C('zrc4', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll bring them home.", "I'll bring their badges home.", "Thank you."), q('None came back?', "None of them came back?", "Not one. They went to keep the shrines. That's what we do.")],
], done: [
  [null, k("Walk past them.", "Everyone will walk past them.", "Every day.", rg(3, 4)), b("Four.", "Four badges.", "Four.")],
] });
C('zrc7', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll check the road.", "I'll check the road past Ferrin.", "Good."), q('The first lamplighter?', "Who was Ferrin?", "First to light the Reach. Last to leave it. They carved him holding the pole.")],
], done: [
  [null, b("A week.", "We can manage a week.", "We can.", rg(2, 4)), k("Still standing.", "Still standing. Good old Ferrin.", "Good old Ferrin.")],
] });
C('zrc8', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Won't tell Hesk.", "I won't tell Hesk.", "Promise!"), q('Clear wings?', "Moth wings go clear?", "When you dry them. I tried. Mine went brown. I need better moths."), k("Four.", "Four wings, then.", "Four!")],
], done: [
  [null, f("Jealous sun.", "The sun will be jealous.", "If there is one!", rg(3, 4)), k("Best lamp.", "The best lamp in the Reach.", "The BEST.")],
] });
C('zrc9', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Six.", "Six threads.", "Six."), q('Off the dead?', "They take it off the dead?", "Off our dead. Off lamplighters."), k("They'll come home.", "Their thread comes home.", "It does.")],
], done: [
  [null, k("They'd want it.", "They'd want you to use it.", "They would.", rg(3, 4)), b("By hand.", "Braided by hand.", "Corran's. Elsie's.")],
] });
C('zrc10', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Don't stop.", "Don't run, don't drop, don't stop.", "That's it."), q('Dov will take them?', "Will Dov even take them?", "He'll grumble. He'll take them.")],
], done: [
  [null, f("He meant it.", "He meant the thank you.", "Don't tell him I know.", rg(3, 4)), b("Delivered.", "Delivered.", "Good.")],
] });
C('zrc11', { likes: 'k', dislikes: 'f', offer: [
  [null, h("It dies.", "It dies.", "Good."), q('Before the dark?', "It was killing lamplighters before the dark?", "Forty years. It never needed the light.")],
], done: [
  [null, k("Home.", "Forty years late is still home.", "Still home.", rg(4, 5)), b("Your husband's.", "Your husband's badge.", "His.")],
] });
C('zrc12', { likes: 'k', dislikes: 'h', offer: [
  [null, k("It's true.", "It's true. A lamp the size of everything.", "And nobody lights it?"), f("It lights itself.", "It lights itself. Every morning.", "That's cheating!"), q('Never seen it?', "You've never seen the sun?", "Never. Not once.")],
], done: [
  [null, k("You'll see it.", "You'll see it, Pip.", "When we've lit them all.", rg(4, 4)), b("Warm all over.", "Warm all over.", "I don't believe you.")],
] });
C('zrw4', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Five bolts.", "Five bolts.", "Five."), q('Always fat now?', "Fat thanks to us?", "All the lamps you lit. They eat the light.")],
], done: [
  [null, f("Their loss.", "Their loss.", "Their loss.", rg(3, 4)), b("Best cloth.", "Best cloth in the Reach.", "Best.")],
] });
C('zrw6', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Knock them over.", "I'll knock them over.", "All of them."), q('For the makers?', "For when the makers come?", "Candles pointed up. Waiting.")],
], done: [
  [null, b("Watching them.", "Let them know they're watched.", "For once.", rg(2, 4)), h("Next time, fire.", "Next time, fire.", "Next time.")],
] });
C('zrw7', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Ten.", "Ten.", "Ten."), q('Not friends?', "What are they?", "Ask Oona. I only know they're not friends.")],
], done: [
  [null, b("Pleased to die.", "Pleased to die?", "Never seen it.", rg(2, 4)), q('Why pleased?', "Why would they be pleased?", "Something's waiting for them. They think.")],
] });
C('zrw8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Three more.", "Three more shrines.", "Bless you."), q('The makers are watching?', "The makers are watching?", "Always. Every shrine a promise.")],
], done: [
  [null, k("Further.", "Further than I'd think?", "Much further.", rg(3, 4)), b("Lit.", "Lit.", "Lit.")],
] });
C('zrw10', { likes: 'k', dislikes: 'b', offer: [
  [null, k("Bring Rook home.", "I'll bring Rook home.", "Thank you."), q('A net-mender?', "Why's a net-mender out there?", "Moth nets. Rook mends them where they tear.")],
], done: [
  [null, f("Too much?", "Talking too much?", "Much too much.", rg(3, 4)), b("Home.", "Home.", "Home.")],
] });
C('zrw12', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Climb it.", "I'll climb it.", "And look."), q('The whole Deep Dark?', "You can see all of it?", "If you've eyes. I've one.")],
], done: [
  [null, b("Mira hears.", "Mira needs this.", "Go.", rg(2, 4)), q('Calling them?', "What's calling them down?", "Something hungry.")],
] });
C('zrw13', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Kill her.", "I'll kill her.", "Fewer moths."), q('Always a queen?', "There's always a queen?", "Always. Moths are traditional.")],
], done: [
  [null, k("A tent.", "Make the tent. For a family.", "I will.", rg(3, 4)), f("A cloak.", "A cloak would be dashing.", "A tent's better.")],
] });
C('zrw14', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll listen.", "I'll listen.", "Thank you, friend."), q('When they come back?', "What happens when they come back?", "Sit. I'll tell you.")],
], done: [
  [null, b("Up into the light.", "Up into the light.", "You'll see.", rg(2, 3)), q('Are you sure?', "Are you sure that's good?", "...Every shrine a promise.")],
] });
C('zrg2', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Kill her.", "I'll kill her.", "Good."), q('A name for everything?', "Dov names everything?", "Even his boots. Left and Other Left.")],
], done: [
  [null, f("No grandmother.", "There's never a grandmother.", "Is there?", rg(3, 4)), b("Last brood.", "The last brood.", "The last.")],
] });
C('zrg3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("For your dad.", "For your dad's lamp.", "So gone."), q('Your dad\'s lamp?', "It ate your dad's lamp?", "And my dad. Hesk didn't say that bit. I know anyway.")],
], done: [
  [null, k("No smoke.", "There's no smoke, Pip.", "I know.", rg(4, 4)), b("Gone.", "Properly gone.", "Thank you.")],
] });
C('zrg6', { likes: 'k', dislikes: 'f', offer: [
  [null, k("He's earned it.", "He's earned it.", "Lay him down."), q('His own eyes?', "He put out his own eyes?", "So the light could never tempt him. Now look.")],
], done: [
  [null, k("That's fine.", "Maybe nothing is fine.", "Maybe.", rg(3, 4)), b("Resting.", "Resting.", "Resting.")],
] });
C('zrg7', { likes: 'h', dislikes: 'f', offer: [
  [null, h("For your cousin.", "For your cousin.", "For him."), q('She sends them?', "She sends them where she wants?", "Wickhaven. Last month.")],
], done: [
  [null, f("Good dogs.", "They didn't heel.", "Good dogs.", rg(3, 4)), b("Done.", "Done.", "Done.")],
] });
C('zrg9', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Quickly.", "Quickly.", "Then go."), q('Stolen?', "A stolen lantern?", "Stolen back. From the Covenant.")],
], done: [
  [null, b("Ran well.", "Ran well.", "You ran well.", rg(2, 3)), f("Nothing went off.", "Nothing went off.", "Good.")],
] });
C('zrg11', { likes: 'b', dislikes: 'h', offer: [
  [null, b("Watch. Don't go in.", "Watch the gate. Don't go in.", "Not yet."), q('Why not in?', "Why not go in?", "Because I want you back.")],
], done: [
  [null, b("Vesper.", "Vesper.", "That's who.", rg(2, 4)), h("Then Vesper.", "Then we go for Vesper.", "Soon.")],
] });
C('zrg13', { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll watch.", "I'll watch.", "Everyone else is busy."), f("Best lamp.", "The best lamp.", "Wait and see.")],
], done: [
  [null, k("It's yours.", "It's yours. That's what matters.", "It's mine.", rg(4, 4)), f("Bright enough.", "Bright enough.", "It will be.")],
] });
C('zrr3', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Kill it.", "I'll kill it.", "Good."), q('Fat on the shrines?', "It's fat on the shrines we lit?", "Glowing through the ground.")],
], done: [
  [null, b("Eating stars.", "Like eating stars.", "Horrible.", rg(2, 4)), h("Not anymore.", "Not anymore.", "Good work.")],
] });
C('zrr4', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Break it up.", "Break it up.", "Good."), q('Ten thousand?', "Ten thousand moths, moving as one?", "Like a hand. A hand of moths.")],
], done: [
  [null, f("Small price.", "Moth dust in my ears.", "Small price.", rg(3, 4)), b("Broken.", "Broken.", "Broken.")],
] });
C('zrr8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll help.", "I'll help put them up.", "Thank you."), q('That many letters?', "That many names?", "Not as many as there were.")],
], done: [
  [null, k("It won't.", "It won't stay empty.", "No.", rg(4, 4)), b("Every one.", "Every one.", "Every one.")],
] });
C('zrr5', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Stop him.", "I'll stop him.", "Anyway."), q('You liked him?', "You liked him?", "I did. He was kind to me. He's kind to it.")],
], done: [
  [null, b("Polite.", "He thanked me.", "Always polite.", rg(2, 4)), k("I'm sorry.", "I'm sorry, Oona.", "So am I.")],
] });

// ======================= the Dusk Hollows =======================
C('zhb3', { likes: 'f', dislikes: 'b', offer: [
  [null, f("You're on.", "You're on.", "One breath!"), q('One breath?', "To the Arch on one breath?", "Easy. For me."), b("Loser carries.", "Loser carries the pearls.", "That's you.")],
], done: [
  [null, f("Lying.", "Maybe I'm lying.", "Don't care!", rg(3, 4)), k("You won.", "You won really.", "I did, didn't I.")],
] });
C('zhb4', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Eight.", "Eight sharks.", "Eight."), q('Light means food?', "Light means food?", "It usually does. For them.")],
], done: [
  [null, b("Good for fewer.", "Good for fewer.", "Fewer's good.", rg(2, 4)), f("They'll miss me.", "They'll miss me.", "They won't.")],
] });
C('zhb5', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Five sacs.", "Five lure-sacs.", "Five."), q('Blue?', "It burns blue?", "Like the old street. You'll see.")],
], done: [
  [null, k("Light the street.", "Light the street tonight.", "Whenever's night.", rg(3, 4)), f("Always night.", "It's always night.", "Then always.")],
] });
C('zhb6', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll ask around.", "I'll ask everyone.", "Thank you."), q('A diver?', "She was a diver?", "Linnet. She went down after something. A month before the dark.")],
], done: [
  [null, k("That's her.", "That's very her.", "Very her.", rg(4, 4)), b("Alone.", "She went alone.", "She would.")],
] });
C('zhb7', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Follow the birds.", "Follow the birds.", "Wherever they go."), q('A bird?', "Her mark was a bird?", "A little one. She drew it on everything.")],
], done: [
  [null, k("Sorry about the cat.", "She was sorry about the cat.", "Of course she was.", rg(4, 5)), b("Stopping them.", "She was trying to stop them.", "She was.")],
] });
C('zhb8', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Four.", "Four lamps.", "Four."), q('Burn underwater?', "Lamps that burn underwater?", "Pearl-oil. You'll see.")],
], done: [
  [null, k("So many.", "So many doors.", "I'd forgotten.", rg(3, 4)), b("The street.", "There's the street.", "There it is.")],
] });
C('zhb10', { likes: 'h', dislikes: 'k', offer: [
  [null, h("All sixteen.", "All sixteen.", "All sixteen."), q('Your whole family?', "It took your whole family?", "Pieces of them. My cousin all of him.")],
], done: [
  [null, h("Wear them.", "Wear them.", "Forever.", rg(3, 4)), b("Sixteen.", "Sixteen.", "Sixteen.")],
] });
C('zhb11', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll sit.", "I'll sit.", "Good."), q('We\'ll forget?', "We'll both forget?", "It's how stories work down here.")],
], done: [
  [null, k("To be seen by.", "A lamp to be seen by.", "Not lovely any more.", rg(3, 4)), q('Seen by whom?', "Seen by whom?", "Don't. I'm frightened enough.")],
] });
C('zhb12', { likes: 'f', dislikes: 'h', offer: [
  [null, b("Six lengths.", "Six lengths.", "Six."), q('Glass on their backs?', "They grow glass on their backs?", "Clear as air. Sting like anything.")],
], done: [
  [null, f("Never sleep.", "Your secret's safe.", "Good.", rg(3, 4)), b("Clear.", "Lovely and clear.", "Lovely.")],
] });
C('zhw3', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Stop him.", "I'll stop him. Not bring him back.", "Thank you."), q('Your pupil?', "He was your pupil?", "My best one. He went to her.")],
], done: [
  [null, b("Lady Vesper.", "Lady Vesper.", "Of course.", rg(3, 4)), k("I'm sorry.", "I'm sorry about Morrow.", "So am I.")],
] });
C('zhw4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Poor thing.", "Poor thing.", "Ours, once."), q('Lamp-oil?', "They feed it lamp-oil?", "Makes it angry. Makes it theirs.")],
], done: [
  [null, k("So do we all.", "We all do what we're fed to.", "We do.", rg(3, 4)), b("Done.", "Done.", "Done.")],
] });
C('zhw7', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Kill it.", "I'll kill it.", "Good."), q('Goes on forever?', "It goes on forever?", "Nobody's found the other end.")],
], done: [
  [null, f("Twitching.", "Still twitching?", "A day or two.", rg(3, 4)), b("Dead.", "Dead.", "Mostly.")],
] });
C('zhw9', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Don't be seen.", "I won't be seen.", "And if you are?"), f("Then fast.", "Then I'll be fast.", "Very fast.")],
], done: [
  [null, b("Signalling.", "Signalling up.", "To who?", rg(2, 4)), q('Ask Nhu?', "Should I ask Nhu?", "She'll know. She won't remember.")],
] });
C('zhc2', { likes: 'b', dislikes: 'f', offer: [
  [null, h("Kill her.", "I'll kill her.", "Don't look."), q('Don\'t look?', "Why not look?", "Everyone does. Everyone regrets it.")],
], done: [
  [null, f("I looked.", "I looked.", "Sit down.", rg(3, 4)), b("Dead.", "Dead.", "Good.")],
] });
C('zhc3', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Peace.", "I'll give him peace.", "If you can."), q('Saying mass?', "He drowned saying mass?", "And he's still saying it.")],
], done: [
  [null, k("Peace.", "It's peace.", "I hope so.", rg(3, 4)), b("Quiet.", "Quiet, at least.", "At least.")],
] });
C('zhc4', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Six.", "Six lure-lights.", "Six."), q('Saving up?', "Saving up for what?", "For when there's an up top worth it.")],
], done: [
  [null, k("A real window.", "A house with a window.", "With sky in it.", rg(4, 4)), b("Six.", "Six.", "Six.")],
] });
C('zhc5', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Gently.", "I'll tell you gently.", "Please."), q('Underwater stained glass?', "Stained glass, underwater?", "The best in the Hollows. Was.")],
], done: [
  [null, k("The blue one.", "The blue one's left.", "My favourite.", rg(4, 4)), f("Gently?", "Was that gentle?", "No.")],
] });
C('zhc8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll stand.", "I'll stand with you.", "Don't sing."), f("I can sing.", "I can sing.", "You can't.")],
], done: [
  [null, k("A lot of them.", "A lot of them.", "A lot.", rg(4, 4)), b("Go.", "I'll go.", "Go on.")],
] });
C('zhr1', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Get past them.", "I'll get past them.", "They don't talk."), q('Brass?', "Brass divers?", "Very old. Very big.")],
], done: [
  [null, b("Open.", "Open.", "First in a hundred years.", rg(2, 4)), q('Right about this?', "Are we right?", "I hope so.")],
] });
C('zhr2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("End it.", "I'll end it.", "Kindly."), q('Suffering?', "She's suffering?", "Oil makes the pearls shine. It hurts her.")],
], done: [
  [null, k("Both true.", "Both things are true.", "Both.", rg(3, 4)), b("Done.", "Done.", "Done.")],
] });
C('zhr3', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Let her rest.", "Let her rest.", "Please."), q('Singing?', "Your mother's singing?", "With all the others. I know it.")],
], done: [
  [null, k("I won't tell.", "I won't tell you.", "...Thank you.", rg(4, 5)), b("Quiet.", "It's quiet.", "Quiet.")],
] });
C('zhr4', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Kill it.", "I'll kill the thing.", "And the lamp goes out."), q('Size of Bellglass?', "The size of the whole town?", "Teo swears.")],
], done: [
  [null, b("A heartbeat.", "A heartbeat late.", "Long, for light.", rg(3, 5)), q('Late for what?', "Late for what?", "We'll find out.")],
] });
C('zhr5', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Right now.", "Right now.", "Come on!"), q('Ten fathoms?', "Ten on one breath?", "Today!")],
], done: [
  [null, f("Tenfathom.", "Teo Tenfathom.", "Terrible! Love it!", rg(4, 4)), k("Well swum.", "Well swum.", "TEN!")],
] });
C('zhr6', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Don't drop it.", "Don't drop it.", "Don't!"), q('Better than theirs?', "Better than theirs?", "Better than ours. Don't tell.")],
], done: [
  [null, k("Swim over.", "Swim over and tell Quill.", "I will.", rg(3, 4)), f("A new bell!", "A new bell.", "From Quill!")],
] });
C('zhr8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Quick, sit.", "Sitting. Quick.", "Good."), q('The rest?', "The rest of what she said?", "All of it!")],
], done: [
  [null, k("Enough for a day.", "That's enough for one day.", "It is.", rg(3, 4)), q('A hole?', "A hole in the curtain?", "I don't know what it means.")],
] });
C('zhr9', { likes: 'f', dislikes: 'b', offer: [
  [null, b("I'll look.", "I'll look.", "Then tell me."), q("Not allowed?", "You're not allowed?", "Brack says. I'm going anyway.")],
], done: [
  [null, b("Not a star.", "Not a star.", "Stars don't have lights on.", rg(3, 4)), q('Then what?', "Then what is it?", "Go and find out.")],
] });
C('zhr10', { likes: 'k', dislikes: 'h', offer: [
  [null, k("That's what we do.", "That's what we do.", "It is."), q('Staying?', "You're staying down here?", "Somebody has to light the drowned lamps.")],
], done: [
  [null, k("Leave one lit.", "Leave a lamp lit.", "Always.", rg(4, 4)), b("I'll be back.", "I'll come back and tell you.", "Do.")],
] });
C('zhx5', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Ask Brack.", "I'll ask Brack.", "Brack knows everything."), q('No cat?', "You didn't have a cat?", "Never.")],
], done: [
  [null, f("Enormous.", "An enormous cat.", "Show me the cat!", rg(4, 4)), k("Her cat.", "Your mother's cat.", "A whole cat.")],
] });
C('zhx6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Eight.", "Eight eels.", "Eight."), q('They sting?', "They sting?", "Through gloves.")],
], done: [
  [null, f("One thank you.", "One said thank you.", "More than usual.", rg(3, 4)), b("Out.", "Cutters out.", "Out.")],
] });
C('zhx8', { likes: 'f', dislikes: 'k', offer: [
  [null, f("Not interested?", "You're not interested?", "Not at all. Go first."), q('A bicycle?', "There's a bicycle down there?", "You said! You said there was!")],
], done: [
  [null, f("With a basket.", "With a basket.", "I want one.", rg(4, 4)), q('Where would you go?', "Where would you go?", "I don't know. Anywhere.")],
] });
C('zhx9', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Up a bit.", "Up a bit.", "Down a bit."), q('Shines down?', "Why down?", "So nothing above us knows.")],
], done: [
  [null, k("A hundred.", "Make a hundred.", "I will.", rg(3, 4)), b("Lit.", "Lit.", "Lit.")],
] });

// ======================= Starfall =======================
C('zsc2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Unbroken if I can.", "Unbroken, if I can.", "Lightly, if not."), q('Your arm?', "Or my arm?", "Your arm matters more. Slightly.")],
], done: [
  [null, b("Like faces.", "Every one different.", "Like faces.", rg(2, 4)), q('Grown?', "Grown, not made?", "Grown. I don't like it either.")],
] });
C('zsc3', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Eight.", "Eight.", "Make them carry each other."), q('Rebuilding?', "They're rebuilding the wreck?", "Piece by piece.")],
], done: [
  [null, f("Terrible song.", "A terrible song?", "The worst.", rg(3, 4)), b("Eight.", "Eight.", "Eight.")],
] });
C('zsc4', { likes: 'k', dislikes: 'f', offer: [
  [null, h("Eight.", "Eight.", "Fewer going up."), q('Arms open?', "They walk toward them?", "Arms open. Singing.")],
], done: [
  [null, k("Nobody today.", "Nobody went up today.", "Tomorrow, somebody.", rg(3, 4)), b("Eight.", "Eight.", "Eight.")],
] });
C('zsc6', { likes: 'h', dislikes: 'f', offer: [
  [null, h("It stays ninety-nine.", "It stays ninety-nine.", "Good."), q('Your soldiers?', "Two of the marks are yours?", "Two. I knew them.")],
], done: [
  [null, b("Ninety-nine.", "Ninety-nine.", "Stays.", rg(3, 4)), k("For them.", "For your two.", "For them.")],
] });
C('zsc8', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Five crates.", "Five crates.", "Five."), q('Even the biscuits?', "Even the biscuits?", "EVEN the biscuits.")],
], done: [
  [null, f("Complains.", "Mostly complains on them.", "Mostly.", rg(3, 4)), b("Biscuits.", "Biscuits.", "Biscuits!")],
] });
C('zsc9', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll sit.", "I'll sit.", "Long middle."), q('Met them?', "You've met them?", "Sit first.")],
], done: [
  [null, k("You left.", "You left. Good.", "I did.", rg(4, 4)), b("A garden.", "A garden.", "A garden.")],
] });
C('zsf1', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Tell it otherwise.", "Let's tell it otherwise.", "Yes."), q('In charge?', "It thinks it's in charge?", "Very. It's very sure.")],
], done: [
  [null, f("For science.", "Its head, for science.", "For science.", rg(3, 4)), b("Not anymore.", "Not anymore.", "Ha.")],
] });
C('zsf2', { likes: 'b', dislikes: 'f', offer: [
  [null, h("Stop it.", "I'll stop it.", "Good."), q('Fly again?', "It could fly again?", "If it finishes patching.")],
], done: [
  [null, b("Rotting.", "The patches are rotting.", "Good.", rg(2, 4)), k("Lucky.", "Let's be lucky.", "Let's.")],
] });
C('zsf7', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll look.", "I'll look for him.", "Thank you."), q('Waving?', "He was waving?", "He thought it was heaven.")],
], done: [
  [null, k("Cry later.", "Cry later. Or now.", "Later.", rg(4, 4)), b("His hat.", "Just his hat.", "Just his hat.")],
] });
C('zsp5', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Kill it.", "I'll kill it.", "Last word."), q('Found one?', "Found one what?", "Us, I think.")],
], done: [
  [null, f("Rude word.", "A rude word?", "Very rude.", rg(3, 4)), b("Quiet.", "Quiet.", "Quiet.")],
] });
C('zsp6', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Stop her.", "I'll stop her.", "Yes."), q('Kind to you?', "She was kind to you?", "On the road. Shared her bread.")],
], done: [
  [null, k("Not your fault.", "She forgot. Not your fault.", "No.", rg(3, 4)), b("Nothing.", "Nothing about you.", "Nothing.")],
] });
C('zsp7', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Four lenses.", "Four lenses.", "Four."), q('Further?', "Further than your telescope?", "Much further.")],
], done: [
  [null, b("Toward us.", "Moving toward us.", "Slowly.", rg(2, 4)), q('How slowly?', "How slowly?", "Not slowly enough.")],
] });
C('zsp8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("It's true.", "It's true. For everyone.", "Everyone?"), b("Welcome.", "Welcome to the Lamplighters.", "Just like that?")],
], done: [
  [null, k("We'll have you.", "We'll have you.", "Thank you.", rg(4, 5)), f("Carry this.", "Carry this, then.", "Gladly!")],
] });
C('zsr1', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Get past them.", "I'll get past them.", "Good."), q('Waiting for it?', "Waiting for the crash?", "Before it fell. Waiting.")],
], done: [
  [null, f("Insufferable.", "Insufferable for a week.", "You're welcome.", rg(3, 4)), b("Both.", "Both down.", "Both.")],
] });
C('zsr2', { likes: 'b', dislikes: 'f', offer: [
  [null, h("Kill it.", "I'll kill the hive.", "The sky's ours."), q('One place?', "They all come from one place?", "One hive.")],
], done: [
  [null, k("The sky.", "Look at the sky.", "I'd forgotten.", rg(3, 4)), b("No drones.", "No drones.", "None.")],
] });
C('zsr3', { likes: 'b', dislikes: 'f', offer: [
  [null, h("Kill it.", "I'll kill it.", "Make the way home harder."), q('The way here?', "It knows the way here?", "And back.")],
], done: [
  [null, b("Then burn it.", "Bring it, then burn it.", "Yes. No. Yes.", rg(2, 4)), q('Us, circled?', "Us circled?", "Us.")],
] });
C('zsr4', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll watch.", "I'll watch.", "Somebody should."), q('Halden copied it?', "Halden copied it?", "In his head. He can't help it.")],
], done: [
  [null, k("Only one.", "The only copy's in Halden.", "Let's hope.", rg(3, 4)), b("Gone.", "Gone.", "Gone.")],
] });
C('zsr5', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Make it stop.", "I'll make it stop.", "Good."), q('Still falling?', "It's still falling?", "Every few minutes.")],
], done: [
  [null, b("Shaking.", "Didn't notice the shaking.", "Until it stopped.", rg(2, 4)), h("Stopped.", "Stopped.", "Stopped.")],
] });
C('zsr6', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Ten.", "Ten.", "Ten."), q('Our lamps?', "Our lamps, not theirs?", "Ours.")],
], done: [
  [null, k("Right.", "You did it right.", "Did I?", rg(4, 4)), b("Lit.", "Lit to the Lookout.", "Lit.")],
] });
C('zsr7', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Sitting.", "Sitting.", "Good."), q('A theory?', "What's the theory?", "You'll want to sit.")],
], done: [
  [null, f("Big.", "Big.", "Big.", rg(3, 4)), q('A whisker?', "A whisker of what?", "Of big.")],
] });
C('zsr8', { likes: 'k', dislikes: 'b', offer: [
  [null, k("Let me look.", "Let me look.", "Tell me it isn't."), b("Truth?", "You want the truth?", "...Yes.")],
], done: [
  [null, k("Not closer.", "It's not closer.", "Good.", rg(3, 4)), b("Imagining.", "You're imagining things.", "Good.")],
] });
C('zsx1', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Ask Crane.", "Ask Crane.", "Crane!"), f("Throw it.", "Throw it.", "WHERE?")],
], done: [
  [null, f("Interesting.", "Very interesting.", "In a minute.", rg(3, 4)), k("You held it.", "You held it well.", "I hate him.")],
] });
C('zsx4', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll go up.", "I'll go up.", "Look carefully."), q('Your knees?', "Your knees?", "Forty years of stairs.")],
], done: [
  [null, k("Behind a cloud.", "It's behind a cloud.", "I hope.", rg(3, 4)), b("Nothing.", "Nothing at all.", "Nothing.")],
] });
C('zsx6', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll come.", "I'll come with you.", "Thank you."), q("She doesn't know?", "She doesn't know?", "Not yet.")],
], done: [
  [null, k("People do.", "People say thank you.", "Why?", rg(4, 4)), b("She knew.", "She knew.", "She knew.")],
] });
C('zsx8', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Six.", "Six ghosts.", "Six."), q('Echoes?', "Made of echoes?", "Old songs. Bouncing.")],
], done: [
  [null, b("An answer.", "Something like an answer.", "Very far.", rg(2, 4)), q('From who?', "An answer from who?", "Something far.")],
] });
C('zsx10', { likes: 'f', dislikes: 'k', offer: [
  [null, f("Don't tell me.", "Don't tell me.", "I won't."), b("Crane's brave.", "Crane's brave.", "He is.")],
], done: [
  [null, f("Second class.", "Second class it is.", "Don't go for first.", rg(3, 5)), k("Thank you.", "Thank you, Sergeant.", "Earned.")],
] });
C('zsx11', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Quickly.", "Quickly.", "Then go."), q('A walker leg?', "What does Faro want with a leg?", "Don't ask Faro.")],
], done: [
  [null, b("Ran well.", "Ran well.", "You ran well.", rg(2, 3)), f("Nothing went off.", "Nothing went off.", "Good.")],
] });
C('zsx13', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll sit.", "I'll sit an hour.", "Thank you."), q('Forty years alone?', "Forty years alone?", "Alone.")],
], done: [
  [null, k("A good night.", "A good night.", "We'll need more.", rg(4, 4)), b("Nothing moved.", "Nothing moved.", "Nothing.")],
] });
C('zsx14', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Take it.", "I'll take it.", "Read it if you want."), q('Nothing nice?', "Nothing nice?", "Nothing.")],
], done: [
  [null, b("It's bad.", "It's bad.", "It is.", rg(2, 4)), k("Mira will cope.", "Mira will cope.", "She always does.")],
] });

// shared: "See X Home" escorts, "Stand with X", "Walk Right In"
const seeHome = id => C(id, { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll bring them home.", "I'll bring them home.", "Thank you."), q('Why go out there?', "What were they doing out there?", "Their job. Everybody's job's out there now."), b("You'd get eaten?", "You'd get eaten?", "Instantly. I know my limits.")],
], done: [
  [null, f("Too much?", "Talking too much?", "Much too much.", rg(3, 4)), b("Home.", "Home.", "Home.")],
] });
const standWith = id => C(id, { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll stand with them.", "I'll stand with them.", "Good."), q("Won't leave?", "Why won't they leave?", "Stubborn. Their place. You know."), b("They should leave.", "They should leave.", "Tell them. I'll watch.")],
], done: [
  [null, k("Supper, then.", "Supper, then.", "Brave of you.", rg(3, 4)), f("High honour.", "A high honour?", "The highest.")],
] });
const walkIn = id => C(id, { likes: 'f', dislikes: 'b', offer: [
  [null, f("Nice coat.", "Nice coat.", "It's not. Wear it anyway."), q('Only coats?', "They only look at coats?", "Coats and boots. Keep your boots muddy."), b("In and out.", "In and out.", "Quietly.")],
], done: [
  [null, b("A hundred?", "Worth a hundred dead?", "More.", rg(3, 4)), f("Keep the coat?", "Can I keep the coat?", "Burn it.")],
] });

// ======================= the Makers' Forge =======================
C('zfr1', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Eight.", "Eight.", "UNIT NINE THANKS YOU."), q('Regrets?', "You regret it?", "UNIT NINE KNEW THEM. UNIT NINE REGRETS.")],
], done: [
  [null, k("Remember them.", "Remember their numbers.", "UNIT NINE WILL.", rg(3, 4)), b("Shut down.", "Shut down.", "SHUT DOWN.")],
] });
C('zfr2', { likes: 'f', dislikes: 'h', offer: [
  [null, f("In case.", "In case it makes a dragon.", "Exactly in case."), q('Anything?', "It'll make anything?", "For anyone who asks politely.")],
], done: [
  [null, f("Not looking.", "I'm not looking.", "Good.", rg(3, 4)), k("Perfect spanner.", "A perfect spanner.", "Perfect.")],
] });
C('zfr3', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll look for you.", "I'll look for you.", "Thank you."), q('Stay too long?', "You'd stay too long?", "Ten thousand years too long.")],
], done: [
  [null, k("Slowly.", "You should have left slowly.", "We should have.", rg(3, 4)), b("A cup.", "A cup. A mirror. A plan.", "Ours.")],
] });
C('zfr4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Sit down.", "You sit down.", "UNIT NINE WILL TRY."), f("It's nice.", "It's nice. Mostly.", "UNIT NINE IS SCEPTICAL.")],
], done: [
  [null, k("Try tomorrow.", "Try again tomorrow.", "UNIT NINE WILL.", rg(4, 4)), f("Uncomfortable?", "Uncomfortable?", "VERY.")],
] });
C('zfr5', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Six.", "Six teaspoons.", "Six."), q('Make what?', "What were they trying to make?", "That's the question.")],
], done: [
  [null, b("Gardeners.", "Gardeners.", "All of them.", rg(2, 4)), k("Ate the garden.", "He ate the garden.", "He did.")],
] });
C('zfr6', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Kindly.", "Kindly.", "Thank you."), q('Angry?', "Angry nobody let it?", "Built to grow. Kept in a jar.")],
], done: [
  [null, k("Fern.", "Fern.", "Fern.", rg(4, 4)), b("Rest.", "It's resting.", "Thank you.")],
] });
C('zfr8', { likes: 'f', dislikes: 'k', offer: [
  [null, f("Improved?", "Hoping to come out improved?", "Hoping."), k("I'll go with you.", "I'll go with you.", "In case.")],
], done: [
  [null, f("Disappointed.", "A bit disappointed?", "A bit.", rg(3, 4)), k("You're fine as is.", "You're fine as you are.", "...Thank you.")],
] });
C('zfh1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Put it down.", "I'll put it down.", "Gently."), q('The first?', "The first thing that worked?", "A little. We were so pleased.")],
], done: [
  [null, k("A party.", "You invented parties for Seven.", "We did.", rg(4, 4)), b("Down.", "Down.", "Down.")],
] });
C('zfh2', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Do both.", "Cut it down. Take a cutting.", "Both!"), q('A whole forest?', "A whole forest specimen?", "The jar broke.")],
], done: [
  [null, f("Into your hand.", "Into your hand?", "HELP.", rg(3, 4)), k("Water it.", "Water it. Not too much.", "Not too much!")],
] });
C('zfh4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll read it.", "I'll read it.", "All of it."), q('Known?', "Why should it be known?", "So it's not only mine.")],
], done: [
  [null, k("You meant it.", "You still mean it.", "I do.", rg(4, 4)), b("Read.", "Read.", "Thank you.")],
] });
C('zfh6', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Twelve.", "Twelve.", "Then we hold."), q('Then?', "Then what?", "Then we hold. That's what we do.")],
], done: [
  [null, f("When you're done?", "Seventh gets them back when you're done?", "When we're done.", rg(2, 4)), b("Held.", "Held.", "Held.")],
] });
C('zfh7', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll walk with you.", "I'll walk with you.", "It's far."), q('Say what?', "Say what?", "Sorry.")],
], done: [
  [null, k("Every one.", "You said it to every one.", "Every one.", rg(4, 5)), b("An hour.", "An hour.", "Thank you.")],
] });
seeHome('zfg3');
C('zfg5', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Put it out.", "I'll put it out.", "Cold."), q('Legionaries?', "It melted three of yours?", "Three. Good ones.")],
], done: [
  [null, f("Dinner on it.", "Eat your dinner on it.", "I will.", rg(3, 4)), b("Out.", "Out.", "Out.")],
] });
C('zfg6', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Gently.", "Gently.", "UNIT NINE THANKS YOU."), q('Your foreman?', "He was your foreman?", "FOR NINE THOUSAND YEARS.")],
], done: [
  [null, k("That's foremen.", "That's what foremen do.", "UNIT NINE WILL.", rg(4, 4)), b("Foreman Nine.", "Foreman Nine.", "UNIT NINE DOES NOT LIKE IT.")],
] });
C('zfg8', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Knock it over.", "I'll knock it over.", "Good."), q('In charge?', "Shouting it's in charge?", "It was built to.")],
], done: [
  [null, f("She laughed.", "Seventh laughed?", "A long time.", rg(3, 4)), b("Over.", "Over.", "Over.")],
] });
C('zfa1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Touch it.", "I'll touch it.", "Good."), q('Ten thousand years?', "Nothing's touched it in ten thousand years?", "Nothing.")],
], done: [
  [null, k("Quietly.", "She said no quietly.", "The Legion listened.", rg(3, 4)), b("Touched.", "Touched.", "Touched.")],
] });
C('zfa2', { likes: 'b', dislikes: 'f', offer: [
  [null, h("Stop it.", "I'll stop it.", "Long enough."), q('It breathes?', "The Forge breathes?", "In and out. Slowly.")],
], done: [
  [null, k("Listening.", "Like it was listening.", "For it.", rg(3, 4)), q('Start again?', "Will it start again?", "I hope. I'm not sure.")],
] });
C('zfa3', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll silence it.", "I'll silence it.", "Please."), q('Who made him?', "Who made Vhorun?", "You'll hear.")],
], done: [
  [null, k("You were.", "You were proud.", "I was.", rg(4, 5)), b("Silenced.", "Silenced.", "Thank you.")],
] });
C('zfa4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("You didn't go.", "But you didn't go.", "I didn't."), q('Thousands?', "Thousands of lamps?", "All of them. South.")],
], done: [
  [null, k("You stayed.", "You stayed.", "I stayed.", rg(4, 4)), b("Vesper.", "Vesper's calling.", "Yes.")],
] });
C('zfa5', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Grim.", "I'll look grim.", "Good."), q('Every one?', "Every soldier?", "Every one.")],
], done: [
  [null, b("Grim enough?", "Grim enough?", "Good.", rg(3, 4)), k("They came.", "Every one came.", "That's the Legion.")],
] });
C('zfa6', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Come.", "Come south.", "UNIT NINE IS EXCITED."), q('Never anywhere?', "Never been anywhere?", "UNIT NINE HAS BEEN HERE.")],
], done: [
  [null, k("Log it.", "Log it.", "LOGGED.", rg(4, 4)), f("Excited.", "Excited?", "VERY.")],
] });
C('zfx1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Of course.", "Of course I'll introduce you.", "Thank you."), q('Three hundred miles?', "Three hundred miles?", "On foot. Singing.")],
], done: [
  [null, k("Better.", "Better than promised.", "Much better.", rg(4, 4)), b("Hello.", "Hello said.", "Hello.")],
] });
C('zfx2', { likes: 'f', dislikes: 'k', offer: [
  [null, b("Five.", "Five plates.", "Five."), q('A thousand years?', "A bridge for a thousand years?", "Then I die happy.")],
], done: [
  [null, k("Not yet.", "Don't die yet.", "Not yet.", rg(3, 4)), b("A bridge.", "A bridge.", "A bridge.")],
] });
C('zfx3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("She's honest.", "She's telling the truth.", "Hm."), h("Keep your sword.", "Keep a hand on your sword. Just in case.", "Always."), q('Why ask me?', "Why ask me?", "You're the one she talks to.")],
], done: [
  [null, f("One hand.", "One hand, during tea.", "One hand.", rg(3, 4)), b("Fine.", "Fine.", "Fine.")],
] });
C('zfx5', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Line the road.", "Let's line the road.", "For everyone after."), q('For days?', "Glows for days?", "Cooling. Slowly.")],
], done: [
  [null, k("Right.", "You're doing it right.", "Am I?", rg(4, 4)), b("Lit.", "Lit.", "Lit.")],
] });
C('zfx6', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll sit.", "I'll sit.", "Good."), q('The other six?', "The other six went home?", "With his hunger. In a lantern.")],
], done: [
  [null, k("Something good.", "You'll have something good to tell them.", "I hope.", rg(4, 4)), b("They'll come back.", "They'll come back.", "One day.")],
] });
C('zfx7', { likes: 'f', dislikes: 'b', offer: [
  [null, b("Six crates.", "Six crates.", "Six."), q('Every cult?', "Every cult wants your biscuits?", "Every one.")],
], done: [
  [null, f("Insufferable.", "Insufferable about biscuits.", "Very.", rg(3, 4)), b("Biscuits.", "Biscuits.", "Biscuits.")],
] });
C('zfx8', { likes: 'f', dislikes: 'k', offer: [
  [null, b("I'll look.", "I'll look.", "If it's intact!"), q('What for?', "What would you use it for?", "I'll think of something.")],
], done: [
  [null, f("Bigger cart.", "The bigger cart.", "THE BIGGER CART.", rg(3, 4)), b("Intact.", "Intact.", "INTACT.")],
] });
C('zfx9', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Twelve.", "Twelve.", "THEN UNIT NINE SWEEPS."), q('Ashamed?', "Ashamed?", "A MONTH UNSWEPT.")],
], done: [
  [null, k("Not ashamed.", "Not ashamed any more.", "NOT ASHAMED.", rg(4, 4)), b("Clear.", "Clear.", "CLEAR.")],
] });
C('zfx10', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll watch.", "I'll watch.", "I'm nervous."), q('Yours?', "Your own lamp?", "My own.")],
], done: [
  [null, k("Ugly's fine.", "The first one's always ugly.", "I love it.", rg(4, 4)), b("Lit.", "Lit.", "Lit.")],
] });
C('zfd4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Kindly.", "Kindly.", "UNIT NINE THANKS YOU."), q('You fed him?', "You fed him?", "SOMETIMES. NOT SUPPOSED TO.")],
], done: [
  [null, k("Remember it.", "Remember it.", "UNIT NINE WILL.", rg(4, 4)), b("Retired.", "Retired.", "RETIRED.")],
] });
C('zfd5', { likes: 'k', dislikes: 'f', offer: [
  [null, k("A light behind us.", "A light behind us.", "Lamplighters' rule."), q('Hesk\'s rule?', "Hesk told you?", "Hesk tells me everything.")],
], done: [
  [null, k("Wave back.", "I'll wave back.", "I did.", rg(4, 4)), b("Hung.", "Hung.", "Hung.")],
] });
seeHome('zfd6');
C('zfd7', { likes: 'k', dislikes: 'f', offer: [
  [null, k("It's good.", "It's good. Truly.", "Truly?"), f("Lying.", "Lying.", "WAIT.")],
], done: [
  [null, k("Didn't lie.", "I didn't lie.", "Your eyebrows.", rg(4, 4)), b("Good.", "Good.", "Good.")],
] });
C('zfd8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("With your hands.", "With your hands, then.", "Show me."), q('A thought?', "You did it with a thought?", "Always. Never with hands.")],
], done: [
  [null, k("Normal.", "Shaking's normal.", "I like it.", rg(4, 5)), b("Lit.", "Lit.", "Lit.")],
] });

// ======================= the Great Lamp =======================
standWith('zgw3');
C('zgw4', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Eight.", "Eight.", "Eight."), q('Every word?', "You knew every word?", "Every one.")],
], done: [
  [null, k("Sing over it.", "Sing something else over it.", "I will.", rg(4, 4)), b("Quiet.", "Quiet.", "Quiet.")],
] });
C('zgw7', { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll listen.", "I'll listen.", "It's not good."), f("It's good.", "It'll be good.", "It won't.")],
], done: [
  [null, k("Carrying lamps.", "Good at carrying lamps.", "I am.", rg(4, 4)), f("Catchy.", "Very catchy.", "It's not.")],
] });
C('zgw8', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Join us.", "Join the Lamplighters.", "UNIT NINE WILL CONSIDER."), q('Nothing to do?', "Never had nothing to do?", "NEVER.")],
], done: [
  [null, k("Happy.", "Happy, Unit Nine.", "LOGGED.", rg(4, 4)), b("Sweep first.", "Sweep around them first.", "OF COURSE.")],
] });
walkIn('zgw9');
C('zgs1', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Shut it down.", "I'll shut it down.", "Seven thousand and four."), q('A number?', "You gave it a number?", "We gave them all numbers.")],
], done: [
  [null, k("Good at it.", "It was good at sweeping.", "Very good.", rg(3, 4)), b("Down.", "Down.", "Down.")],
] });
C('zgs2', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Stop her.", "I'll stop her.", "Stop her."), q('Held your hand?', "She held your hand?", "When my feet bled.")],
], done: [
  [null, k("You didn't sing.", "You didn't sing this time.", "I didn't.", rg(4, 4)), b("Stopped.", "Stopped.", "Stopped.")],
] });
C('zgk2', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Shut it down.", "Shut it down.", "UNIT NINE APPROVES."), q('Not gently?', "Not gently this time?", "UNIT NINE IS LEARNING.")],
], done: [
  [null, k("Angry's fine.", "Angry's allowed.", "UNIT NINE DOES NOT LIKE IT.", rg(3, 4)), b("Down.", "Down.", "DOWN.")],
] });
C('zgk5', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Normal.", "Hesk shouting? Normal.", "Good."), q('Carried up?', "Carried up where?", "To the Lamp.")],
], done: [
  [null, f("Too tall.", "Too tall to hold it right.", "Much too tall.", rg(3, 4)), k("Learning.", "You're learning.", "A great deal.")],
] });
C('zgt1', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Up.", "Twenty-four, and up.", "Up."), q('Highest ever?', "Higher than the Legion's been?", "Ever.")],
], done: [
  [null, b("On the stair.", "The Legion's on the stair.", "Quietly.", rg(3, 5)), f("Quiet Legion.", "A quiet Legion.", "A first.")],
] });
C('zgt2', { likes: 'k', dislikes: 'h', offer: [
  [null, h("Stop the song.", "I'll stop the song.", "Then I'll sing."), q('Every voice?', "Every voice?", "All of them.")],
], done: [
  [null, k("Sing.", "Sing now.", "Badly.", rg(4, 5)), b("Quiet.", "So quiet.", "So quiet.")],
] });
C('zgt3', { likes: 'b', dislikes: 'f', offer: [
  [null, h("Break it.", "I'll break it.", "Before it turns."), q('Turned back?', "Nobody turns it back?", "Not if it's broken.")],
], done: [
  [null, b("Three?", "Nobody asked for three?", "I hope.", rg(3, 5)), b("Broken.", "Broken.", "Broken.")],
] });
seeHome('zgx5');
C('zgx10', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Tell me.", "Tell me.", "I'm only now thinking."), q('Ten thousand years?', "Ten thousand years and only now?", "Only now.")],
], done: [
  [null, k("A long time.", "You have a long time.", "I do.", rg(4, 5)), f("Trim a wick.", "Hesk will teach you to trim a wick.", "Slowly.")],
] });
C('zgf1', { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll come.", "I'll come with you.", "Then I'm not on my own!"), q('Close?', "How close?", "Close close.")],
], done: [
  [null, k("Better than the sun.", "Better than the sun.", "You can look at it!", rg(4, 4)), f("Don't look at the sun.", "Don't look at the sun.", "I tried!")],
] });
C('zgf5', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll read.", "I'll read it with you.", "Sit."), q('Every keeper?', "Every keeper reads it?", "First day. Every one.")],
], done: [
  [null, b("Polishing.", "Still polishing.", "Always.", rg(3, 4)), q('You asked?', "You asked what it's for?", "I didn't like it.")],
] });
C('zgf6', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I won't let it.", "I won't let it land.", "Please!"), q('Put it out?', "It could put out the Lamp?", "With its wings. Mira says.")],
], done: [
  [null, k("A tiny bit.", "A tiny bit of wing.", "For my lamp!", rg(4, 4)), b("Down.", "Down.", "It went down!")],
] });
C('zgf7', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll stand.", "I'll stand there.", "A minute."), q('No name?', "Nobody knows her name?", "Nobody. That's why someone should stand there.")],
], done: [
  [null, f("Ugly statue.", "Make mine ugly.", "I promise.", rg(4, 4)), b("Holding a lamp.", "Holding a lamp.", "Always.")],
] });
C('zgw6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("What do you see?", "What do you see up there?", "Ask properly."), k("Are you all right?", "Are you all right?", "Better question.")],
], done: [
  [null, b("Waiting.", "It's waiting.", "I hate things that wait.", rg(3, 4)), h("Let it wait.", "Let it wait.", "It will.")],
] });
C('zgs3', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Fourteen.", "Fourteen.", "Then ours."), q('Every step?', "Every step's held?", "Every one.")],
], done: [
  [null, b("Halfway.", "Halfway's a good start.", "Where things are won.", rg(3, 5)), k("Ours.", "Ours.", "Ours.")],
] });
C('zgs5', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll come.", "I'll come.", "Thank you!"), q('Somewhere it matters?', "Somewhere it matters?", "Mira says.")],
], done: [
  [null, k("The best one.", "The best one on the stair.", "The ugliest. The best.", rg(4, 5)), b("There.", "There.", "There.")],
] });
C('zgk1', { likes: 'f', dislikes: 'k', offer: [
  [null, h("Kill it.", "I'll kill it.", "Good."), q('What do you call it?', "What do you call it?", "Not in front of Pip.")],
], done: [
  [null, f("Waste not.", "Lamp-oil out of it?", "Waste not.", rg(3, 4)), b("Dead.", "Dead.", "Dead.")],
] });
C('zgk4', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Twelve.", "Twelve.", "Then it flows."), q('Fifty years?', "Fifty years of that sound?", "Fifty.")],
], done: [
  [null, k("Won't miss it.", "You won't miss it again.", "Never.", rg(3, 4)), b("Flowing.", "Flowing.", "Flowing.")],
] });
C('zgk6', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Put it out.", "I'll put it out.", "Good."), q('Like a coat?', "Wearing a lamp like a coat?", "To be warm.")],
], done: [
  [null, k("Almost sorry.", "Almost sorry for it.", "Almost.", rg(3, 4)), b("Out.", "Out.", "Out.")],
] });
C('zgk7', { likes: 'k', dislikes: 'b', offer: [
  [null, k("A little one.", "Just a little one.", "Tiny!"), q('Real lamplighters?', "Real lamplighters trim their own?", "Hesk says.")],
], done: [
  [null, k("I'll tell them.", "I'll tell them it's true.", "Promise!", rg(4, 4)), f("Tiny.", "Very tiny.", "Perfect.")],
] });
C('zgk8', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Six.", "Six flasks.", "Six."), q('Up the beam?', "They're taking it up the beam?", "To light their way.")],
], done: [
  [null, b("Too good.", "Too good for them.", "Much too good.", rg(3, 4)), f("Smells good.", "Smells good.", "Good oil.")],
] });
C('zgt4', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Let her talk.", "Let her talk. Then stop her.", "Whatever it takes."), q('Waiting?', "Waiting for me?", "For somebody. You'll do.")],
], done: [
  [null, b("Up the beam.", "She went up the beam.", "Of course.", rg(3, 5)), k("A promise.", "Every one a promise.", "Every one.")],
] });
C('zgt5', { likes: 'k', dislikes: 'f', offer: [
  [null, k("A minute.", "A minute.", "Just one."), q('Remember?', "Remember what?", "This. Us. Before.")],
], done: [
  [null, k("At the bottom.", "Somebody at the bottom with a lamp.", "Always.", rg(4, 5)), b("Go.", "I'll go.", "Go on.")],
] });
C('zgx2', { likes: 'k', dislikes: 'b', offer: [
  [null, k("I'll introduce you.", "I'll introduce you.", "I've got questions!"), q('How many?', "How many questions?", "Forty. At least.")],
], done: [
  [null, k("Like a river.", "Cold like a river.", "Nice cold.", rg(4, 4)), f("Forty answered?", "All forty answered?", "Thirty-nine!")],
] });
C('zgx3', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Let's count.", "Let's count.", "Every one."), q('All here?', "They're all here?", "Every Lamplighter in the world.")],
], done: [
  [null, k("Forty-one.", "Forty-one.", "Oil smoke.", rg(4, 5)), b("Three of us.", "It was three of us.", "Forty-one now.")],
] });
C('zgx4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Short.", "Keep it short.", "Short."), f("Very bright.", "'It's very bright.' Good start.", "Help me!")],
], done: [
  [null, f("Gone soft.", "They'll think you've gone soft.", "Let them.", rg(4, 4)), b("Good.", "Good letter.", "Good.")],
] });
C('zgx6', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll climb.", "I'll climb with you.", "Thank you."), q('Hides?', "What does it hide?", "Everything. Let's see.")],
], done: [
  [null, k("Beautiful nothing.", "The most beautiful nothing.", "It is.", rg(4, 4)), b("That's the point.", "That's the point.", "That's the point.")],
] });
C('zgx9', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Terrible hat.", "A terrible hat.", "The worst."), q('Bryn\'s?', "Bryn's spare?", "Bryn won't miss it.")],
], done: [
  [null, f("Very honorary.", "Very honorary.", "Don't polish.", rg(3, 4)), k("Thank you.", "Thank you, Orrin.", "Don't wear it.")],
] });
C('zgx11', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Say it with us.", "I'll say it with you.", "Good."), q('Short?', "How short?", "Hesk doesn't do long.")],
], done: [
  [null, k("Enough.", "It's enough.", "It's enough.", rg(4, 6)), b("Light the next.", "Light the next one.", "Always.")],
] });
