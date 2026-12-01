// Build 18g: dailies and townsfolk.
// Dailies share a pool of short talks ('daily:N', picked by quest id, first time only; see convoOf in convo18.js).
// Townsfolk: after a topic's answer you can answer back in one of the four tones (T18 below).
import { C, T18 } from './convo18.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const rg = (n, g) => ({ fx: { regard: n, ...(g ? { gold: g } : {}) } });
const D = (n, likes, dislikes, o, d) => C('daily:' + n, { likes, dislikes, offer: [[null, ...o]], done: [[null, ...d]] });

// ======================= dailies =======================
D(1, 'b', 'f', [b("Same as yesterday?", "Same as yesterday?", "Same as tomorrow."), q('Every day?', "Every day?", "Every day. It's that kind of place."), f("I'll put it in my diary.", "I'll put it in my diary.", "You keep a diary? Of this?")], [b("Same time tomorrow.", "Same time tomorrow.", "Same time.", rg(2, 3)), k("It helps.", "Does it help?", "It does. Every day.")]);
D(2, 'k', 'h', [k("Glad to.", "Glad to help.", "Nobody's glad. You're lying. Thank you."), q("Doesn't it end?", "Does it ever end?", "Not while we're here."), b("Fine.", "Fine.", "Fine.")], [k("Tomorrow, then.", "See you tomorrow, then.", "I'll be here.", rg(2, 3)), f("Lunch?", "Is there lunch in it?", "There's always lunch in it.")]);
D(3, 'h', 'k', [h("Easy.", "Easy.", "It's never easy. Go."), q('More of them?', "Are there more of them every day?", "Same number. Different faces."), b("On it.", "On it.", "Good.")], [h("Done.", "Done.", "Done. Same again tomorrow.", rg(2, 3)), b("Same again.", "Same again tomorrow?", "Same again.")]);
D(4, 'f', 'b', [f("My favourite chore.", "My favourite chore.", "Liar. Thank you."), q('Who did it before me?', "Who did this before I came?", "Me. Badly."), k("I'll do it.", "I'll do it.", "Thank you.")], [f("Gold star?", "Do I get a gold star?", "You get gold. No star.", rg(2, 3)), b("Done.", "Done.", "Done.")]);
D(5, 'k', 'f', [k("Every little bit.", "Every little bit helps.", "It does. You'd be amazed."), b("How many?", "How many today?", "Same as always.")], [k("Rest.", "Get some rest.", "You first.", rg(2, 3)), b("Tomorrow.", "Tomorrow.", "Tomorrow.")]);
D(6, 'b', 'k', [b("Same deal?", "Same deal as before?", "Same deal."), h("Bring them on.", "Bring them on.", "They'll bring themselves."), q('Pay the same?', "Pays the same?", "Pays the same. Feels better.")], [b("Square.", "We're square.", "Until tomorrow.", rg(2, 3)), f("Again tomorrow.", "Again tomorrow. I know.", "You know.")]);

// ======================= townsfolk: answering back =======================
// T18(person, [replies after topic 1, replies after topic 2, ...]); null skips a topic
T18('warden', [
  [k("Eleven good years.", "Eleven years is a lot of reports.", "And most of them are about Wick."), f("The uniform helps?", "Does the uniform help?", "Sometimes. It has pockets."), b("Sixteen's young.", "Sixteen's young to start.", "Too young. I'd do it again.")],
  [h("All three, then.", "I'll take all three.", "I hoped you'd say that.", rg(2)), b("Wolves first.", "Wolves first.", "Sensible."), q("Empty graves?", "Empty graves?", "Ask Wick. Bring a chair.")],
  [k("I won't tell.", "I won't tell him.", "Good."), f("He's frightened of you.", "He's frightened of you, you know.", "Good. Keeps him honest.")],
]);
T18('tanner', [
  [b("I'll clear the road.", "I'll clear the road.", "Then I'll make you boots.", rg(2)), f("Promise boots.", "Promise boots, then.", "Ha. Very funny.")],
  [h("I won't stay out.", "I'm not staying out of it.", "No. You won't. Take a healer."), k("Your hunters.", "I'm sorry about your hunters.", "So am I. Thank you.")],
]);
T18('sister', [
  [k("Worth defending.", "It's worth defending.", "It is. Somebody's testing it."), b("Somebody's broken it.", "Somebody's breaking it.", "Somebody is. Find them.")],
  [k("Frightened people.", "Frightened people did that?", "Frightened people do most things."), f("Holy and frightened.", "Holy and frightened. Like me.", "Like all of us.")],
  [h("Then I'll find him.", "Then I'll find out where he is.", "Be careful what you find."), q("No grave?", "No grave at all?", "None anybody will tell me about.")],
]);
T18('quell', [[b("Freedom's worth it.", "Freedom's worth the company.", "Usually.", rg(2)), f("Rotten company?", "Am I rotten company?", "Not yet.")], [f("I'll swim.", "I'll swim.", "The sharks thank you."), b("Two gold.", "Two gold for a rowboat. Fine.", "Bring it back.")]]);
T18('tessaly', [[f("I'm buying.", "Buying. What have you got?", "Patience, darling."), b("Neither.", "Neither. Just asking.", "Asking is selling. You'll learn.")]]);
T18('ashby', [[h("Then they go back down.", "Then they go back down.", "That's the idea."), k("Their families?", "Their families must be long gone.", "Some aren't. That's worse.")]]);
T18('wenna', [[k("I'm sorry.", "I'm sorry about the men.", "So am I, dear.", rg(2)), b("Enough to eat?", "Enough to eat today?", "Today, yes.")]]);
T18('wick', [
  [k("You could still bake.", "You could still bake.", "Could I? ...Maybe after."), f("Uncle Bartholomew?", "Uncle Bartholomew had a shovel?", "Two. One for Sundays.")],
  [k("I'll stay.", "I'll stay a minute.", "Thank you. Really.", rg(3)), b("It's real digging.", "The digging's real.", "I know. That's worse.")],
  [f("Very nautical.", "Very nautical.", "I knew it!"), k("You'll be fine.", "You'll be fine at sea.", "Will I? I can't swim.")],
]);
T18('pell', [[k("Good place.", "It's a good place.", "It is. Thank you."), f("Excellent turnips?", "Excellent turnips?", "Ask Haskett.")], [f("Still frightened.", "Still frightened of her?", "Always."), k("Fifty years.", "Fifty years teaching.", "Taught me. Taught my father.")]]);
T18('wenlow', [[b("Ordinary thread?", "What happens with ordinary thread?", "Nothing good, dear."), k("I'll bring it back.", "I'll bring it back if it breaks.", "Good.", rg(2))], [f("Loud baby?", "He was a loud baby?", "The loudest."), k("Long time.", "That's a long time.", "Long enough.")]]);
T18('haskett', [[f("Credit?", "People still want credit?", "From a ghost! The nerve."), k("Meals.", "I'll eat one for you.", "Something with gravy.")], [f("A Tuesday.", "Bloody waste of a Tuesday.", "Exactly."), k("I'm sorry.", "I'm sorry, Haskett.", "Don't be. I've got the mill.")]]);
T18('ansel', [[k("I understand.", "I'd have believed them too.", "...Thank you.", rg(3)), b("They lied.", "They lied to you.", "I know. I let them.")], [k("Go see him.", "Go see him. It's not awful.", "It feels awful."), b("Work's good.", "Work's good.", "It's something.")]]);
T18('corwin', [
  [f("Fine. Keep it.", "Fine. Keep your secrets.", "I will. I've had practice."), b("Old magic.", "Old magic. Noted.", "Noted.")],
  [k("Younger than me.", "Younger than me?", "Most of them."), b("Loud.", "Loud and young.", "Loud and young.")],
  [b("You believed him.", "You believed him.", "That's the part I can't forgive."), k("Everyone did.", "Everyone did.", "That doesn't help.")],
]);
T18('banker', [[b("Handy.", "Handy.", "Very handy."), f("Shared vault.", "One vault for all of me.", "All of you.")]]);
T18('armorer', [[h("I'll master it.", "I'll master it.", "Good. Then come back."), f("Soon.", "Soon, then.", "We'll see.")], [b("You'll know.", "You'll know?", "I always know."), f("I'm one now.", "I'm one now.", "No.")]]);
T18('dace', [[h("Then he falls.", "Then he falls.", "That's the plan."), q("A crown?", "Who made the crown?", "Church plate. Melted.")], [b("East.", "East, then.", "Toward the Waste."), k("We'll catch them.", "We'll catch the buyer.", "I hope so.")]]);
T18('fenna', [[k("I'm sorry.", "I'm sorry. You walked with her.", "Every path.", rg(3)), h("She'll answer for it.", "She'll answer for it.", "She will. Gently, if you can.")]]);
T18('ottoline', [[h("Then I'll go down.", "Then I'll go down.", "Take friends."), k("They should rest.", "They should rest.", "They should.")]]);
T18('hobb', [[k("I'll bring them up.", "I'll bring them up.", "Thank you."), b("Deeper.", "Deeper, he said?", "Always deeper.")]]);
T18('smith', [[b("Copper, iron, silver.", "Copper, iron, silver.", "You've got it.")]]);
T18('weaver', [[f("A word with them.", "A word with them?", "A firm word."), b("Linen.", "Linen and wool.", "Bring it.")]]);
T18('herbalist', [[b("Yellow, purple, sea.", "Yellow, purple, by the sea.", "That's it.")]]);
T18('cook', [[f("Fire in my arms.", "Fire in my arms.", "Half an hour of it."), b("Stew.", "Stew it is.", "Stew it is.")]]);
T18('tanner2', [[b("Clean.", "Clean, then.", "Clean.")]]);
T18('hale', [[k("A hundred years.", "A hundred years of keeping.", "And not one night off."), b("The lights are failing.", "And now the lights are failing.", "Some of them.")], [k("I'll find him.", "If he's out there, I'll find him.", "Gently.", rg(2)), f("Magnificent?", "Stern and magnificent?", "And a terrible temper.")]]);
T18('brannagh', [[b("They're answering.", "The dead are answering.", "That's the problem."), k("They lost everything.", "They lost everything.", "So did we.")]]);
T18('ketchmor', [[k("Somebody had to.", "Somebody had to.", "Somebody did.", rg(3)), b("Smugglers, then.", "Smugglers, then.", "Smugglers.")], [h("Then she stops.", "Then she stops.", "Good."), b("Different trade.", "Different trade.", "Very.")]]);
T18('tamsy', [[k("You made it.", "Most of you made it.", "Most.", rg(2)), h("They'll pay.", "They'll pay for it.", "The sea doesn't pay.")]]);
T18('oldwyn', [[b("Before the tide.", "Before the tide.", "Always."), f("Parrots?", "Any parrots?", "Once.")]]);
T18('hallie', [[b("Rough water.", "Rough water, then.", "Bring a net."), f("And a boot?", "And a boot?", "A nice boot.")]]);
T18('rook', [[k("I'll help.", "I'll help you out.", "Then we'll see.", rg(2)), f("Found horses?", "Found horses?", "You'd be surprised.")]]);
T18('vance', [[h("Then we go in.", "Then we go in.", "My marines are ready."), q("Sealed records?", "Sealed records?", "Sealed. For now.")]]);
T18('dunn', [[h("I'll clear it.", "I'll clear it.", "For the Constance."), k("Your grandfather?", "Your grandfather saw it beached?", "Told me every night.")]]);
T18('ashgrove', [[b("All four?", "All four clauses?", "All four. In a year."), h("They'll answer.", "They'll answer to the Law.", "Fourfold.")]]);
T18('vael', [[k("A hundred years.", "A hundred years of that.", "Eleven of them mine."), b("The dead stayed.", "The dead stayed.", "They stayed.")], [h("Then the Throne.", "Then we go to the Throne.", "We do.", rg(2)), q("Between?", "Somewhere between?", "Nobody's come back to say.")]]);
T18('quill', [[b("Say it like I mean it.", "Say it like I mean it.", "That's the trick."), f("I always mean it.", "I always mean it.", "Then you're halfway.")], [f("Worse things?", "Ink from worse things?", "Don't ask what."), b("Vellum and ink.", "Vellum, ink, pages.", "Pages.")]]);
T18('yrsa', [[k("Free now.", "You're free now.", "Free. Not forgotten.", rg(2)), b("Bred for war.", "Bred for war.", "And still standing.")], [h("I'll find them.", "I'll find who's digging.", "Good."), k("With honours.", "Buried with honours.", "With honours.")]]);
T18('ashka', [[k("You woke.", "But you woke.", "We woke. They are getting up."), b("Fire hearts.", "Hearts of fire.", "Still burning.")], [h("Then I stop them.", "Then I stop whoever's cutting.", "Good.", rg(2)), q("Empty?", "Nothing inside?", "Only orders.")]]);
T18('wend', [[k("You're free.", "You're free now.", "We are. Mostly."), b("Servants.", "Servants, not soldiers.", "Servants.")], [k("I'll find it.", "I'll find the voice.", "Please.", rg(3)), h("It stops.", "It stops.", "It has to.")]]);
T18('mira', [[k("Keep it burning.", "Then we keep it burning.", "That's all we know how to do.", rg(2)), q("Nobody knows why?", "Nobody remembers why?", "Not a soul.")], [b("A god?", "A god under the world?", "They think so."), h("Then they're wrong.", "Then they're wrong.", "I hope.")]]);
T18('sigrun', [[b("Not spared.", "He wasn't spared.", "None of us were."), k("I'm sorry.", "I'm sorry for Kaldmark.", "So am I.")], [h("Fools.", "Fools.", "Dangerous fools."), f("Cold and quiet?", "Cold and quiet sounds restful.", "It isn't.")]]);
T18('marshal', [[b("A holy woman.", "A holy woman who sang.", "She sang. He got better."), q("Since then?", "And since then?", "Since then, everything.")], [h("The Choir-Mother.", "Then she's the Choir-Mother.", "And she's Regent."), k("You've met them.", "You've met them. I'm sorry.", "So am I.")]]);
T18('isolde', [[f("Sing to it?", "You sing to it?", "Fennick uses lightning. I prefer singing."), b("Cloudstone.", "Cloudstone.", "And nobody's made any.")]]);
T18('oriel', [[b("A thousand years.", "A thousand years at the bottom.", "Somebody has to."), q("Visitors?", "They stopped wanting visitors?", "Then they stopped wanting anything.")]]);
T18('ammara', [[b("Lost something.", "They'd lost something.", "Something they made."), k("You ran.", "And you ran.", "I ran.")], [k("I won't answer.", "I won't answer them.", "Good. Don't.", rg(3)), b("Their names.", "Just their names.", "Just that.")]]);
T18('lirael', [[k("I'm sorry.", "I'm sorry. Twenty years.", "Twenty years.", rg(2)), b("A way out.", "They promised a way out.", "They did.")]]);
T18('astrin', [[b("It kept eating.", "It kept eating.", "It still does."), h("We stop it.", "Then we stop it.", "They won't like that.")], [k("It matters.", "It matters.", "I know. They don't.", rg(2)), q("Ithrel?", "Who's Ithrel?", "The one they sent ahead.")]]);
T18('jack12', [[f("Every job?", "Fired from every job?", "Most. I left some."), b("Useful.", "Useful to know.", "Very.")]]);
T18('post12', [[f("Third time lucky.", "Third sorting-house lucky.", "Very."), k("It got here.", "It got here.", "Eventually.")]]);
T18('wenlock12', [[k("Tell me more.", "Tell me more about {her}.", "Another time. I promise.", rg(3)), b("Alone.", "{She} went in alone.", "Alone.")]]);
T18('mabel12', [[f("Best honey?", "The best honey?", "And won't share!"), b("I'll find your flour.", "I'll find your flour.", "Bless you.")]]);
T18('harrow12', [[f("A plum?", "An eye like a plum?", "A big plum."), b("All true?", "All of it true?", "Mostly.")]]);
T18('lampwarden13', [[k("Then we stay bright.", "Then we stay bright.", "Every night.", rg(2)), h("Let it come.", "Let it come.", "It will.")]]);
T18('oswin13', [[b("Dark and stays dark.", "Dark, and stays dark.", "Whole kingdoms."), h("We follow.", "Then we follow him.", "North-east.", rg(2))]]);
T18('sela13', [[k("It looked at you.", "It looked at you.", "And it wasn't angry. That's the worst bit.", rg(2)), q("Not angry?", "Not angry?", "Hungry. Just hungry.")]]);
T18('varga13', [[h("Then they're wrong.", "Then they're wrong about gods.", "Very wrong."), b("Should've known better.", "The wardens should've known better.", "They should.")]]);
T18('aldous13', [[q("Invited it in?", "Why would a king invite it in?", "Nobody knows. He rode out smiling."), k("I'm sorry.", "I'm sorry, my lord.", "So am I.", rg(2))]]);
T18('nell13', [[k("Sleep.", "Sleep. Just a little.", "After. Bring me tallow.", rg(2)), b("I'll bring tallow.", "I'll bring tallow.", "Bless you.")]]);
T18('mourne13', [[k("You didn't.", "But you didn't believe him.", "Not quite. Not all the way."), b("Kind dark.", "A kind dark.", "That's what he said.")]]);
T18('astrid13', [[k("Children of the tithe.", "Children of the tithe.", "And proud of it.", rg(2)), h("No more tithes.", "No more tithes.", "Not one more.")]]);
T18('hallvard13', [[k("Somebody came.", "Somebody came.", "{She} was right. You came.", rg(4)), b("Cell nine.", "Cell nine.", "Cell nine.")]]);
T18('mira13', [[h("We kill him.", "We kill him.", "Then we try.", rg(2)), b("He's tired.", "He's tired. Good.", "Good.")]]);
T18('mira14', [[k("Better than a soldier.", "Better than a soldier.", "Much better.", rg(2)), f("Years?", "Years of lamps?", "Bring good boots.")], [b("Something's keeping it.", "Something's keeping the dark.", "Find it."), h("Then it goes.", "Then whatever it is goes.", "Good.")]]);
T18('hesk14', [[q("What eats it?", "What eats a light that burns a hundred years?", "I'm starting to wonder."), b("Oil and a flame.", "Oil and a flame.", "That's all it ever was.")]]);
T18('dov14', [[k("They were people.", "They were people, once.", "Were.", rg(2)), h("Not my lamp.", "Not my lamp.", "Good.")]]);
T18('marrow14', [[b("Come back for what?", "Come back for what?", "For us, friend."), k("I hope you're right.", "I hope you're right.", "I am.")]]);
T18('brack14', [[f("Forty-one.", "Forty-one now.", "Don't get used to it."), k("Lovely bell.", "It's a lovely bell.", "It's a bell.")], [h("Then down.", "Then I go down.", "Bring friends."), b("A lot of friends.", "A lot of friends.", "A lot.")]]);
T18('nhu14', [[f("Gulls.", "The gulls.", "I thought gulls."), b("Things in the sky.", "Things in the sky would see.", "That's what she meant.")]]);
T18('ammara14', [[b("Not family.", "Not the same family.", "Not even close."), k("Thank you.", "Thank you for telling me.", "You'd have found out.")], [h("Not into light.", "It won't be into any light.", "No."), k("Poor souls.", "Poor souls.", "Poor singing souls.")]]);
T18('seventh14', [[k("You stayed.", "You stayed. That counts.", "It does not feel like it.", rg(3)), b("Say sorry, then.", "Say sorry, then.", "I am trying.")], [q("What's out there?", "What else is out there?", "Ask me another day."), k("It hides us.", "It hides us.", "It does.")]]);
T18('keeper14', [[k("You stayed.", "You stayed.", "Somebody had to polish.", rg(2)), b("Thirty-eight.", "Thirty-eight walked off.", "Singing.")]]);
T18('sorrel16', [[b("Wants to see us?", "She wants to see us?", "That's what they say."), h("Not tonight.", "She won't see us tonight.", "Good.")]]);
T18('oona16', [[q("Poetry?", "Is it poetry?", "I don't think so any more."), k("Seven strangers.", "Seven strangers.", "Out of the sky.")]]);
T18('vesh16', [[f("I'll owe you.", "Then I'll owe you one.", "I'll remember."), b("Light owed.", "A light owed.", "Every one.")]]);
T18('nyss16', [[k("Hungry.", "Dreaming of being hungry.", "For the first time.", rg(2)), b("A great quiet.", "A great quiet.", "We miss it.")]]);
T18('haldra16', [[k("Sing it cold.", "Then we sing it cold.", "With you, small one.", rg(3)), b("An egg.", "An egg.", "Everybody knows.")]]);
T18('halden15', [[b("Ask Seventh.", "I'll ask Seventh.", "Good luck."), k("You've noticed.", "You noticed first.", "I always notice first.")]]);
T18('cael15', [[h("Neither.", "Neither, then.", "Neither."), k("You left.", "You left. That's what matters.", "I left.", rg(2))]]);
T18('vendor:vale', [[f("Good business.", "Good business.", "Very good."), b("Potions.", "Potions, then.", "By the crate.")], [k("I'll bring things.", "I'll bring things back.", "Grateful!"), b("One in three.", "One cart in three.", "One in three.")]]);
T18('vendor:port', [[f("Brave and breathing.", "Brave and breathing.", "Both."), b("Potions.", "Potions.", "Potions.")]]);
T18('vendor:fort', [[f("Drink more?", "They drink more?", "Considerably."), b("Well enough.", "Well enough.", "Well enough.")]]);
T18('vendor:vill', [[b("Reel in fast.", "Reel in fast.", "Fast."), f("Black Pearls.", "A small fortune.", "Small.")]]);
T18('armory', [[b("Clear.", "Clear enough.", "Good."), f("My friends switch?", "My friends switch for me?", "They're good like that.")]]);
T18('guard', [[f("Something loud.", "Something loud's coming?", "Always."), b("Quiet's good.", "Quiet's good.", "Quiet's suspicious.")], [k("Take one.", "Take a day off.", "Who'd guard the gate?", rg(2)), f("Worrying.", "Spent it worrying?", "All day.")]]);
T18('villager:Hollin Villager', [[k("Glad.", "Glad you're managing.", "We are.", rg(1)), f("Mrs. Gubbins.", "Mrs. Gubbins bothers the Mayor?", "Constantly.")], [f("Turnips.", "Don't ask about the turnips.", "Please don't."), b("Next year.", "Next year, then.", "Next year.")]]);
