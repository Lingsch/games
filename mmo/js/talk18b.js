// Build 18b: the story's conversations, levels 20-35. The Underdark, the Rimewild, Corrand, the sky,
// the Wound, the Lightless March, the Frostcrown and the Throat of the World.
import { C } from './convo18.js';
const k = (s, f, a, o) => ['k', s, f, a, o], b = (s, f, a, o) => ['b', s, f, a, o], f = (s, t, a, o) => ['f', s, t, a, o], h = (s, f, a, o) => ['h', s, f, a, o], q = (s, f, a, o) => ['?', s, f, a, o];
const HEAL = ['cleric', 'aegis', 'lifebinder', 'druid'], FIGHT = ['bulwark', 'wardancer', 'bladewarden', 'monk'], ROGUE = ['longwatch', 'knifeshade', 'blightblade', 'bard'], MAGE = ['elementalist', 'warlock', 'binder', 'illusionist'];
const gold = n => ({ fx: { gold: n } }), pot = n => ({ fx: { now: { pot: n } } }), flag = (k2, v, more) => ({ fx: { flag: ['t18_' + k2, v], ...(more || {}) } });
const fl = (k2, v) => ['t18_' + k2, v];

// ======================= the Underdark =======================
C('dd2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Walk him through.", "I'll walk him through.", "Good. He talks the whole way. Brace yourself."), q('Crawlers?', "What are crawlers?", "Pale things with too many legs. They drop from the roof."), f("Brave or broke?", "Brave or broke. Which is he?", "Both. Mostly broke.")],
  ["The traders don't trust Lowmarket guards. They trust anyone who isn't from here. That's you.", k("Then I won't let them down.", "Then I won't let them down.", "Don't."), h("I'm not paid to be trusted.", "I'm not here to be trusted. I'm here to get him through.", "That'll do too.")],
  ["Watch the roof. Everyone watches the road. The crawlers know that.", b("The roof.", "The roof. Got it.", "Good."), ['b', '[Rogue] I always watch the roof.', "I always watch the roof.", "Then you've done this before. Take some oil for the lamps.", { need: { cls: ROGUE }, fx: { gold: 5 } }]],
], done: [
  [null, b("He talked the whole way.", "He talked the whole way.", "I did warn you."), k("He was brave.", "He was brave. For a broke man.", "Don't tell him. He'll raise his prices.", gold(4))],
  ["Go west next. The Fungal Reach. Something's spreading.", b("West.", "West, then.", "And wipe your boots after."), q('Spreading how?', "Spreading how?", "Spores. On the wind. Toward the Lamp.")],
] });
C('dd3', { likes: 'b', dislikes: 'h', offer: [
  [null, b("Scout and report.", "Scout it, then report to Kettle.", "That's all of it."), q('A mind?', "The mushrooms share a mind?", "One mind. A big slow one. It thinks in seasons."), f("Do they get along?", "Do they get along with each other?", "Perfectly. That's the trouble.")],
  ["Don't breathe deep in there. If you start to feel friendly toward the mushrooms, leave.", f("I'm never friendly toward mushrooms.", "I'm never friendly toward mushrooms.", "Good. Stay that way."), b("Shallow breaths.", "Shallow breaths. Understood.", "And cover your mouth.", pot(1))],
  ["Kettle's at Deepwatch. Last fort before the Lamp. She's blunt, she's tired, and she's always right.", k("Sounds like good company.", "Sounds like good company.", "She is. Don't tell her I said so."), b("Got it.", "Got it.", "Go.")],
], done: [
  [null, b("Gold spores. In the west.", "Gold spores, all through the west.", "Then it's awake."), q('Mycelius?', "Who's Mycelius?", "The mind. The whole Reach is its body.")],
  ["Hollowborn are taking food in there. Feeding it. Or feeding on it.", h("Then I'll stop both.", "Then I'll stop both.", "One at a time."), k("Are you all right here?", "Are you all right out here, this close?", "I'm tired. Tired is fine.", { fx: { regard: 2, gold: 4 } })],
] });
C('dd4', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Break them all.", "I'll break every cask.", "Good."), q('Water to drown a lamp?', "Water? To drown the Lamp?", "Lamp-water. From the deep pools. It puts out light like a hand over a candle."), f("Do they bring towels?", "Do they bring towels afterwards?", "They don't need towels. They don't dry.")],
  ["The Hollowborn were people once. Lamp-folk who went down too far and stayed too long.", k("Then I'll go easy where I can.", "Then I'll go easy where I can.", "You won't be able to. Try anyway.", flag('dd4', 'easy')), h("They're not people now.", "They're not people now.", "No. Not now.")],
  ["The casks are in the Warrens. Charges are in the crate. Light the fuse and walk.", b("Light and walk.", "Light it and walk.", "Don't run. Running looks like guilt."), f("Walk briskly.", "Walk very briskly.", "Briskly's fine.")],
], done: [
  [null, b("A week.", "A week's grace.", "A week."), f("They'll be bailing for days.", "They'll be bailing for days.", "With buckets. I'd pay to watch.")],
  ["Old Sorrel wants a word. He's been watching the Steps. Something comes up when the Lamp flickers.", b("I'll see him.", "I'll see him.", "He talks slowly. Let him.", gold(5)), q('What comes up?', "What comes up the Steps?", "Things with no faces. Ask Sorrel.")],
] });
C('dd5', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll stand with you.", "I'll stand with you.", "Good. I'm too old to stand alone."), q('Ten years?', "You've watched them ten years?", "Ten years of looking at things you can't look at."), b("Show me.", "Show me the Steps.", "This way.")],
  ["I keep a book of everything I've learned about them. It's very thin.", k("We'll make it thicker.", "We'll make it thicker tonight.", "I'd like that.", flag('dd5', 'book')), f("A pamphlet.", "So it's a pamphlet.", "It's barely a leaflet.")],
  ["Don't look at where its face should be. That's the only rule I'm sure of.", b("Don't look.", "Don't look at the face.", "Good."), ['b', "[Healer] I'll keep your mind steady.", "I'll keep your mind steady while we fight.", "Bless you. My mind's been unsteady since the war.", { need: { cls: HEAL }, fx: { now: { pot: 1 }, regard: 1 } }]],
], done: [
  [null, k("Write it down.", "Write it in your book.", "I already have. Twice.", { need: { flag: fl('dd5', 'book') }, fx: { regard: 2, gold: 4 } }), b("They can be hurt.", "They can be hurt. That's something.", "That's everything.")],
  ["Saal. The Hierophant. He's the one who taught them how to reach the Lamp.", h("Then he's next.", "Then he's next.", "He's next."), q('Where is he?', "Where is he?", "His temple. Under the Warrens.")],
] });
C('dd6', { likes: 'h', dislikes: 'k', offer: [
  [null, h("I'll end him.", "I'll end him.", "Bring friends."), q('Ten years preparing?', "Ten years preparing what?", "Traps, prayers and a congregation. All three bite."), b("A full group.", "A full group.", "Yes.")],
  ["He'll talk. He likes to talk. He'll tell you the dark is kinder than the light. Don't argue with him. It's what he wants.", b("I won't argue.", "I won't argue.", "Good."), f("I'll yawn.", "I'll yawn at him.", "...That would actually annoy him. Do that.")],
  ["If you see his staff, look at the stone on top. It's old. Older than him.", b("I'll look.", "I'll look at the stone.", "Good.", flag('dd6', 'stone')), q('Why?', "Why does the stone matter?", "I don't know yet. That's why I'm asking you to look.")],
], done: [
  [null, b("He's dead.", "He's dead.", "Thank you."), ['b', 'The stone hums.', "The stone on his staff. It hums. Like a ship's keel.", "...Odd. Fennick in Corrand might want to hear that.", { need: { flag: fl('dd6', 'stone') }, fx: { gold: 5 } }]],
  ["The Lamp's steady. I keep checking anyway. Old habit.", k("Get some sleep.", "Get some sleep. I'll check it for you.", "You're kind. Annoyingly.", { fx: { regard: 2 } }), b("Good.", "Good.", "Good.")],
] });
C('dd7', { likes: 'b', dislikes: 'f', offer: [
  [null, q('Every word lingers?', "Every word spoken down here lingers?", "In the Vault, yes. Thousands of years of whispers."), b("Silence the oldest.", "Find the oldest echo. Silence it.", "Yes."), h("Then I'll take the last word.", "Then I'll have the last word.", "Ha. Someone should.")],
  ["The echoes copy what you say. If you shout, they shout. If you lie, they lie back.", b("Then I'll be quiet.", "Then I'll be quiet.", "Quiet's best."), f("What if I sing?", "What if I sing?", "They'll sing back. Badly.")],
  ["Whatever's behind the door wants those words. I don't know why. I'd rather it didn't get them.", k("It won't.", "It won't get them.", "Thank you."), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, b("Vhorun.", "Vhorun. That's the name.", "Vhorun."), q("Sorrel's face?", "What did Sorrel's face do?", "Went white. Whiter. He knows the name.")],
  ["A name's a handle. Now we can hold it.", h("And pull.", "And pull.", "And pull.", gold(5)), k("Is Sorrel all right?", "Is Sorrel all right?", "He's making tea. That means no.")],
] });
C('dd8', { likes: 'b', dislikes: 'f', offer: [
  [null, q('A Herald?', "What's a Herald?", "A mouth for something too big to speak. This one's picking a lock."), b("A raid. Everyone.", "A raid. Everyone I can find.", "Everyone."), k("Keep the Lamp burning.", "Keep the Lamp burning for us.", "I always do.")],
  ["If the door opens while you're down there, run up. Don't look back. I mean it.", b("Run up.", "Run up. Don't look back.", "Good."), h("It won't open.", "It won't open while I'm there.", "That's the spirit. Run up anyway.")],
  ["Twelve of you. Bring a healer who doesn't flinch.", ['k', "[Healer] I don't flinch.", "I don't flinch.", "Then you're coming. Take these for your twelve.", { need: { cls: HEAL }, fx: { now: { pot: 3 } } }], b("Twelve.", "Twelve.", "Go.")],
], done: [
  [null, b("Shut.", "It's shut.", "For now."), k("Your people can rest.", "Your people can rest tonight.", "So can you.", gold(8))],
  ["Lightkeeper. That's what they're calling you, down here. Don't let it go to your head.", f("Too late.", "Too late.", "It always is."), b("It's just a word.", "It's just a word.", "It's a title. Wear it.", { fx: { regard: 2 } })],
] });
C('vk1', { likes: 'k', dislikes: 'h', offer: [
  [null, q('Night, Rime and Ash?', "Night, Rime and Ash?", "Three keys, three keepers. The Compact, the north and Corrand."), k("Sixty years?", "Sixty years since anyone cleaned it?", "It's very bright. Nobody wanted to look closely."), b("I'll tell Mira.", "I'll tell Mira.", "Go gently. She'll want to do something brave.")],
  ["If the Hollowborn knew, they'd be after the keys now. Maybe they know. Maybe that's why Saal was digging.", h("Then we go first.", "Then we go first.", "Yes."), b("Where are the keys?", "Where are the keys now?", "Lost. Kept. Stolen. One each.")],
], done: [
  [null, f("There are always three.", "There are always three of something.", "Always."), b("Open it?", "You want to open the door?", "From this side. Before they do.")],
  ["I can't believe I'm saying it. Somebody should stop me.", k("I'll go with you.", "I won't stop you. I'll go with you.", "Thank you.", { fx: { regard: 2 } }), b("It's the right call.", "It's the right call.", "I hope so.", gold(4))],
] });
C('vk2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Back to the Vault.", "Back to the Vault, then.", "Again."), q('In with the last words?', "The key went in with the last words?", "Words are heavy, down there. They carry things."), f("The echo's going to love me.", "The echo's going to be thrilled to see me.", "It'll say so. Repeatedly.")],
  ["Look for something that's cold when everything else is warm. That'll be the key.", b("Cold. Got it.", "Cold. Got it.", "Good."), k("Thank you, Mira.", "Thank you for trusting me with this.", "Who else would I trust?", { fx: { regard: 1 } })],
], done: [
  [null, b("One down.", "One down.", "Two to go."), q('A star in it?', "There's a star in it?", "A dead one. Look closely. Don't keep looking.")],
  ["The Key of Rime is in the north. The Key of Ash is in Corrand. You'll need friends in both.", b("I'll find them.", "I'll find them.", "Go.", gold(5)), f("I have friends everywhere.", "I have friends everywhere.", "You have acquaintances everywhere. Make friends.")],
] });
C('vk5', { likes: 'h', dislikes: 'f', offer: [
  [null, b("Through the door.", "Through the door.", "And back."), k("You don't have to come.", "You don't have to come down.", "I'm not. I'm staying with the Lamp. Somebody has to."), q('What is he?', "What is Vhorun?", "Something old enough that the dark was its idea.")],
  ["Cut off what's reaching. Don't try to kill him. You can't. Not down there.", b("Cut it off.", "Cut it off. Don't try for him.", "Good."), h("Watch me.", "Watch me try.", "Don't. Please.")],
  ["Come back up. All of you. I'll be counting.", k("Count to twelve.", "Count to twelve. We'll be there.", "I'll count twice.", flag('vk5', 'count', { gold: 6 })), b("We'll be back.", "We'll be back.", "Go.")],
], done: [
  [null, b("All back.", "All twelve.", "All twelve."), ['k', 'You counted.', "You counted, didn't you.", "Twice. Every one.", { need: { flag: fl('vk5', 'count') }, fx: { regard: 3 } }]],
  ["He'll grow another hand. I know it. But not today.", b("Not today.", "Not today.", "Not today."), h("Then we cut that one too.", "Then we'll cut that one off too.", "We will.")],
] });
C('xv1', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Breathe, Mira.", "Breathe, Mira. Breathe first.", "I'm breathing. Badly."), b("Where is he?", "Where did he go?", "Up. Through everything."), q('Out?', "He's out? In the world?", "Out. There's a wound in the ground where he came up.")],
  ["Forty years. My mother forty before me. And it went out like a candle.", k("It wasn't your fault.", "It wasn't your fault.", "I know. I keep saying it."), b("We'll light it again.", "We'll light it again.", "...Yes. Yes, we will.", { fx: { regard: 2 } })],
  ["Ostrava's already moving. His host is hitting towns. Help her when you can.", b("I'll help her.", "I'll help her when I can.", "Good."), h("And him?", "And him?", "Up the Wound. Find him.")],
], done: [
  [null, b("The door's gone.", "The door's gone.", "Most of the mountain's gone."), k("Are you steady now?", "Are you steady now?", "Steady enough. Go up.", gold(6))],
] });

// ======================= the Rimewild =======================
C('nn2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("He'll be safe.", "He'll be safe while he chops.", "Good. He's the only one who knows where the dry wood is."), q('Starving beasts?', "Why are the beasts starving?", "The dead are eating everything north of here. The beasts came south."), f("I'll chop as well.", "I'll chop as well.", "Hrafn says you'd chop your own foot.")],
  ["Hearthfrost has twenty days of wood. Hrafn says fifteen. I believe Hrafn.", k("Then we fill the pile.", "Then we fill the pile.", "One cart at a time."), b("Twenty days of what?", "What happens after?", "We burn the hall.")],
  ["There's a bear out there. Big. Old. Hungry. Hrafn calls it the Starving Bear. It's not a joke.", h("It's a rug.", "It's a rug now.", "Bring me the rug."), b("I'll watch for it.", "I'll watch for it.", "It won't be hard to spot.")],
], done: [
  [null, b("A cart of wood.", "A cart of wood.", "A warm hall."), f("I swing an axe badly?", "Hrafn says I swing an axe badly?", "He's being kind.")],
  ["You'll find Maelis at Wolfwatch. She knows the dead better than anyone.", b("Wolfwatch.", "Wolfwatch, then.", "East, in the pines.", gold(5)), k("Keep the hall warm.", "Keep the hall warm.", "We will now.")],
] });
C('nn3', { likes: 'b', dislikes: 'k', offer: [
  [null, b("Wolfwatch.", "Wolfwatch. Maelis.", "In the pines."), q('Does she know you?', "Does she know you?", "She knows everyone. She doesn't like most of them."), f("A ranger who hates people.", "A ranger who hates people. Classic.", "She doesn't hate them. She just counts them.")],
  ["She'll test you. Ask her about wolves. If she likes your answer, she'll tell you the rest.", b("I'll ask.", "I'll ask about wolves.", "Good.", flag('nn3', 'wolves')), k("I like wolves.", "I like wolves.", "Then say that.")],
], done: [
  [null, ['k', 'Tell me about your wolves.', "Sigrun said to ask about your wolves.", "...Three. Grey, Ash and Nobody. Nobody's the best one. Fine. You can stay.", { need: { flag: fl('nn3', 'wolves') }, fx: { regard: 3 } }], b("What are the dead doing?", "What are the dead doing?", "Walking. North. Closer every morning.")],
  ["Something's leading them. I want to see who before I shoot it.", h("Then let's see.", "Then let's see.", "Tomorrow, at the Field."), b("I'll come.", "I'll come.", "Good. Bring a coat.", gold(4))],
] });
C('nn4', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Show me.", "Show me the Field.", "Quietly."), q('A hundred years?', "They've been frozen a hundred years?", "Since the long winter. Whole army, standing."), k("They were soldiers once.", "They were soldiers once. Someone's sons.", "Everyone's sons. That's what makes it worse.")],
  ["When they stand, don't wait for them to come to you. The ice slows them. Use it.", b("Use the ice.", "Use the ice.", "Good."), ['b', '[Fighter] I break lines.', "I break lines.", "Then break theirs.", { need: { cls: FIGHT }, fx: { gold: 5 } }]],
], done: [
  [null, b("Ulvhar.", "Ulvhar. The Frost-King.", "On a dead man's lips."), ['b', 'I kept the banner.', "I kept the banner for Sigrun.", "She'll hate it. Good. Take it to her.", { need: { flag: ['nn4_pick', 'keep'] }, fx: { gold: 5 } }], ['h', 'The banner burned.', "The banner burned.", "No banner, no order.", { need: { flag: ['nn4_pick', 'burn'] }, fx: { regard: 1 } }]],
] });
C('nn5', { likes: 'f', dislikes: 'k', offer: [
  [null, f("I look good in fur.", "I look good in fur.", "Everyone looks good in fur. It's the torc that's ugly."), b("Fur, torc, prayer-roll.", "Fur, torc, prayer-roll. Out.", "That's all."), q('He answers?', "Their dead king answers them?", "So they say. I've heard a voice. I didn't like it.")],
  ["They pray kneeling. Kneel. Mumble. Nobody listens to the mumbles.", f("I'm an excellent mumbler.", "I'm an excellent mumbler.", "Prove it. ...Fine. Here, for the road.", { fx: { now: { gold: 5 } } }), b("Kneel and mumble.", "Kneel and mumble.", "Good.")],
  ["If they rumble you, run toward the tombs. They won't follow you in. They're scared of the tombs.", b("The tombs.", "Toward the tombs.", "Good."), h("Or I don't run.", "Or I don't run.", "Then they'll all come. All of them.")],
], done: [
  [null, b("Twelve days.", "Twelve days.", "Twelve days to what?"), q('What happens in twelve days?', "What happens in twelve days?", "Ask Hjalm. He reads the old calendars.")],
] });
C('nn6', { likes: 'h', dislikes: 'f', offer: [
  [null, b("All of them.", "All of them, then. First to last.", "First to last."), q('The First Jarl?', "Who was the First Jarl?", "A man with an axe and an argument. He won both."), h("Back to sleep.", "They go back to sleep.", "With a hammer, if they won't go gently.")],
  ["The tomb's cold enough to stop your heart. Wrap up.", b("Wrapped.", "I'll wrap up.", "Good.", pot(1)), f("My heart's already cold.", "My heart's already cold.", "Not cold enough. Wrap up.")],
  ["His axe. If you bring it back, I'll make you something from it.", b("I'll bring it.", "I'll bring it.", "Good.", flag('nn6', 'axe', { gold: 5 })), k("Should we leave it with him?", "Should we leave it with him?", "...Fair question. Bring it. We'll decide.")],
], done: [
  [null, b("The axe.", "The axe.", "Look at that edge."), ['k', 'Make it for Sigrun.', "Make something for Sigrun. Not me.", "...Hm. That's decent of you. I will.", { need: { flag: fl('nn6', 'axe') }, fx: { regard: 3 } }]],
] });
C('nn7', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll be kind.", "I'll be kind, if he lets me.", "He might."), q('A kind boy?', "Olle says he was kind?", "He fed the dogs from his own plate. Everyone remembers that."), b("The Keep falls.", "The Keep falls.", "It must.")],
  ["Olle wants to come. I've said no. He's too old. Tell him you'll say goodbye for him.", k("I'll say it for him.", "I'll say goodbye for Olle.", "Thank you.", flag('nn7', 'olle')), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, ['k', 'He said thank you to Olle.', "I said goodbye for Olle. He said thank you.", "...Don't tell Olle. He'll weep for a week. He's weeping anyway.", { need: { flag: fl('nn7', 'olle') }, fx: { regard: 3 } }], b("Almost free.", "Kaldmark's almost free.", "Almost.")],
  ["The Crown of Winter is next. Ulvhar's there. The voice too.", h("Then I end it.", "Then I end it.", "We end it.", gold(6)), b("A raid.", "A raid, then.", "Yes.")],
] });
C('nn8', { likes: 'h', dislikes: 'k', offer: [
  [null, h("End the winter.", "End the winter.", "End it."), q('The voice beneath?', "The voice beneath the world?", "The same voice. Vhorun's. It promises everyone everything."), b("Every sword.", "Every sword I know.", "Good.")],
  ["Ulvhar was a good king once. Then the cold got into him. Don't let it get into you.", b("It won't.", "It won't.", "Good."), ['b', '[Mage] Fire, then.', "I'll bring fire.", "Bring a lot of it.", { need: { cls: MAGE }, fx: { now: { pot: 2 } } }]],
], done: [
  [null, b("Noon.", "The snow stopped at noon.", "A hundred years."), k("Hearthfrost is yours too.", "Hearthfrost is yours. It always was.", "...Thank you, southerner.", { fx: { regard: 2, gold: 8 } })],
] });
C('vk3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Back to Ivar.", "Back to Ivar, then.", "Again."), q('A key of ice?', "A key of ice that never melts?", "The kings kept it. The heir carried it."), k("He won't want to give it up.", "He won't want to give it up.", "He never gave anything up.")],
  ["Be kind again if you can. He was kind once.", k("I'll try.", "I'll try.", "Try."), h("Kindness didn't work last time.", "Kindness didn't save him last time.", "No. Try anyway.")],
], done: [
  [null, b("Ice that doesn't melt.", "Ice that doesn't melt.", "In my hand. Look."), k("I hope it was worth it to him.", "I hope it was worth it to him.", "So do I.", gold(5))],
] });

// ======================= the Kingdom of Corrand =======================
C('cc2', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll walk her.", "I'll walk her to her field.", "Good."), q('Why withdraw the patrols?', "Why would the Regent pull the patrols?", "She says the soldiers are needed in the city. For what, she doesn't say."), h("The Regent can answer for it.", "The Regent can answer for it.", "She will. One day.")],
  ["Ebba's stubborn. She'll stop to check every beet. Let her.", k("Every beet.", "Every beet, then.", "Patience."), f("I'll check them with her.", "I'll check the beets with her.", "She'll grade your checking.")],
], done: [
  [null, b("Half's more than none.", "Half's more than none.", "That's farming."), ['b', 'Talk to the Regent?', "Will you talk to the Regent about patrols?", "I've written. Nobody answers. Nobody answers me anymore.", { fx: { gold: 4 } }]],
  ["Someone is stopping my letters. I want to know who.", b("I'll find out.", "I'll find out.", "Find Pennant Grey."), q('Who would?', "Who would stop a Marshal's letters?", "Someone close to the throne.")],
] });
C('cc3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Pennant Grey.", "Find Pennant Grey.", "He'll find you first."), q('Dismissed?', "Dismissed for what?", "Knowing too much. It's the only thing spymasters get dismissed for."), f("A spy who isn't there.", "A spy who isn't there. Lovely.", "He'll take that as a compliment.")],
  ["Don't look for him. Stand somewhere obvious and wait.", b("Wait.", "Stand and wait.", "He'll come."), ['b', '[Rogue] I know where spies drink.', "I know where spies drink.", "...Then go there. You'll save a day.", { need: { cls: ROGUE }, fx: { gold: 5 } }]],
], done: [
  [null, b("The Duke burned them.", "The Duke of Ash burned the letters.", "On her orders."), h("The Regent leads the Choir?", "The Regent leads the Pale Choir?", "Led. Leads. Same thing.")],
  ["Carrow won't believe it. He trained her guards. He'll want proof.", b("Then we get proof.", "Then we get proof.", "Thornfield first."), k("This will hurt him.", "This will hurt him.", "Truth usually does.", gold(4))],
] });
C('cc4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll talk.", "I'll talk to him.", "Talk well."), q('Who bought the land?', "The Choir bought Thornfield?", "Through three names and a bank. It's theirs."), h("Before you have to.", "Before you have to what?", "Before I have to tell the Marshal to march.")],
  ["Hask's not a villain. He's a farmer who got angry. Those are worse, sometimes.", k("Then I'll talk to the farmer.", "Then I'll talk to the farmer, not the rebel.", "That's the way.", flag('cc4', 'farmer')), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, b("He's stopped.", "He's stopped.", "For now."), ['k', 'He wants the land back.', "He wants the land back. He'll wait for it.", "So will I.", { need: { flag: fl('cc4', 'farmer') }, fx: { regard: 2, gold: 4 } }]],
] });
C('cc5', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll stand with you.", "I'll stand with you.", "Bless you, child."), q('Walk to the palace?', "The dead walk to the palace?", "Every night. Like pilgrims."), b("Tonight.", "Tonight, then.", "Tonight.")],
  ["I've buried half of Blackwater. I'd like the half I buried to stay buried.", k("They will.", "They will.", "From your mouth."), h("Then we stop the singers.", "Then we stop the singers.", "Stop them.")],
], done: [
  [null, b("The army.", "That's where she gets her army.", "Yes."), ['k', 'They went back to bed.', "We put them back to bed.", "Gently. Thank you.", { need: { flag: ['cc5_pick', 'beds'] }, fx: { regard: 2 } }], ['b', 'Under the palace.', "They were going under the palace.", "Then that's where she's keeping them.", { need: { flag: ['cc5_pick', 'follow'] }, fx: { gold: 5 } }]],
] });
C('cc6', { likes: 'h', dislikes: 'k', offer: [
  [null, b("Papers. Signet.", "His papers and his signet.", "And whatever else."), q("You're not fussy?", "You're really not fussy?", "I'm a spymaster. Fussiness gets people killed."), h("I'll bring all three.", "I'll bring all three.", "Ha. Fine.")],
  ["The Duke keeps Gold Cloaks in silver. They'll fight for him because he pays.", b("Then I pay them back.", "Then they'll get paid back.", "Good."), ['b', '[Pay 40g] Outbid him.', "I'll outbid him. Some of them can be bought off.", "...You're learning. Here, I'll cover half.", { need: { gold: 40 }, fx: { now: { gold: 20 } } }]],
], done: [
  [null, b("Forty letters.", "Forty letters. Unopened.", "And her note."), k("Is the Marshal all right?", "Is the Marshal all right?", "He's shaking. He'll stop.", { fx: { regard: 2, gold: 6 } })],
] });
C('cc7', { likes: 'b', dislikes: 'f', offer: [
  [null, q('A city under the city?', "A city under the city?", "The old one. They built on top and forgot."), b("Stop the song.", "Stop the song.", "Then the plague stops."), h("And then the Regent.", "Then the Regent has nothing.", "Nothing to hide behind.")],
  ["The Undercity floods at high tide. Go at low. You'll have an hour.", b("An hour.", "An hour, then.", "Use it."), f("I'll bring a boat.", "I'll bring a boat.", "Bring a better plan.")],
], done: [
  [null, b("The plague's done.", "The plague's done.", "And the King's dead."), k("I'm sorry about the King.", "I'm sorry about the King.", "So am I. He wasn't much. He was ours.", { fx: { regard: 2, gold: 6 } })],
] });
C('cc8', { likes: 'h', dislikes: 'f', offer: [
  [null, h("End her.", "End her.", "End her."), q('Sing a whole city back?', "Sing the whole city back?", "Every grave in Corrandel. Every one."), b("Raise a raid.", "A raid. Open the gates.", "I'll open them myself.")],
  ["She was a girl from Blackwater once. She sang in the choir. The real one.", k("Then I'm sorry for her.", "Then I'm sorry for her.", "So am I. End her anyway."), h("Not anymore.", "She's not that girl anymore.", "No.")],
], done: [
  [null, b("It's over.", "It's over.", "It's over."), f("Deliver it yourself?", "You're delivering a letter yourself?", "The last one I sent took eleven years.", gold(8))],
] });
C('vk4', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Take it off him.", "Take it off his neck.", "Gently or not."), q('Rebuilding his choir?', "Vey's rebuilding his choir?", "From whoever's left. Fewer each day."), f("Somebody has to run the kingdom.", "Somebody has to run the kingdom. Poor you.", "Poor me indeed.")],
  ["The key's warm. Don't let it fool you. It's from a burned city.", b("Warm. Got it.", "Warm. Got it.", "Good."), k("Which city?", "Which city burned?", "One that isn't on any map now.")],
], done: [
  [null, b("Ash.", "The Key of Ash.", "Take it down to the Lamp."), k("Thank you, Marshal.", "Thank you, Marshal.", "Thank you, Lightkeeper.", gold(5))],
] });
C('sk1', { likes: 'b', dislikes: 'f', offer: [
  [null, q('Glass sails?', "Sails made of glass?", "Like a cathedral window, with rigging."), b("I'll talk to both.", "I'll talk to both.", "Good."), k("None older than twenty.", "None of them older than twenty.", "Children. In gold.")],
  ["Hollowed out. Like something drank them. I've seen battlefields. I've never seen that.", h("Then something's hunting.", "Then something up there is hunting.", "That's what I'm afraid of."), b("I'll find out.", "I'll find out.", "Go up.")],
], done: [
  [null, b("Go up.", "Go up.", "Go up."), k("You couldn't look at them.", "It's all right that you couldn't look at them.", "...Thank you.", { fx: { regard: 2, gold: 4 } })],
] });
C('af1', { likes: 'f', dislikes: 'h', offer: [
  [null, f("Fly up. Simple.", "Fly up. Simple.", "Very simple. Six dungeons simple."), q('Cloudstone?', "What's cloudstone?", "Rock that weighs less than air. The big things down below have eaten all of it."), b("Six parts.", "Six parts. Six bosses.", "Six.")],
  ["Nobody ever has to climb that tower again. That's the point. My grandmother died on that tower.", k("Then we build it.", "Then we build it for her.", "...Yes.", { fx: { regard: 2 } }), b("Understood.", "Understood.", "Good.")],
], done: [
  [null, f("I'll pretend to read it.", "I'll pretend to read the list.", "He'll know. He always knows."), b("Six parts.", "Six parts.", "Start anywhere.", gold(4))],
] });
C('af7', { likes: 'k', dislikes: 'h', offer: [
  [null, b("The heartstone.", "The heartstone. The Hierophant.", "On his staff."), ['b', 'I saw the stone hum.', "I saw that stone, down in the Temple. It hums.", "It hums! It does! That's how I know it's the right one!", { need: { flag: fl('dd6', 'stone') }, fx: { gold: 6 } }], f("He won't give it nicely.", "He won't give it nicely?", "Nobody gives anything nicely. That's why I need you.")],
  ["The ship's called the Resolute. Like the old one. The one that fell. Isolde wanted the name back.", k("Good name.", "It's a good name.", "It's a stubborn name."), q('The old one fell?', "The old Resolute fell?", "Eleven minutes in the air. Then down. Half the crew walked away.")],
], done: [
  [null, k("You built it.", "You built it, Fennick.", "We built it. I cried."), b("Dawn.", "Dawn, then.", "Dawn.")],
  ["Every day after, a ship at this dock. Anyone brave enough.", f("Or stupid enough.", "Or stupid enough.", "Same thing, in the navy."), b("I'll be on her.", "I'll be on her.", "You will.", gold(8))],
] });

// ======================= the Spire and the sky =======================
C('tw1', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Get past her.", "Get past her.", "Past her. Not through her, if you can."), q('A thousand years?', "Your Wardens kept the stair a thousand years?", "We keep things from coming down. That's the whole job."), k("Was Aleth kind?", "Do you know if Aleth was kind?", "The stories say so. Ask her.")],
  ["Her name's carved over our gate. Every Warden touches it on the way in. I touched it this morning.", k("I'll touch it too.", "I'll touch it too, on the way out.", "Good.", flag('tw1', 'name')), b("And the guardians?", "And the guardians below her?", "Clockwork. Old. They don't stop.")],
  ["If she talks to you, listen. She was the first of us.", b("I'll listen.", "I'll listen.", "Thank you."), h("If she fights, I fight.", "If she fights, I fight.", "...Yes.")],
], done: [
  [null, k("She was kind.", "She was kind. Tired, but kind.", "...Thank you. I'll tell the Wardens.", { fx: { regard: 2 } }), b("She's resting now.", "She's resting now.", "After a thousand years.")],
  ["Above her, the Spire sings. We hear it on still nights.", b("I'll go up.", "I'll go up.", "Rest first.", gold(5)), ['k', 'I touched her name.', "I touched her name on the way out.", "...Then she knows a Warden came for her.", { need: { flag: fl('tw1', 'name') }, fx: { regard: 2 } }]],
] });
C('tw2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Stop the song.", "Stop it singing.", "Yes."), q('Sang the Empress to sleep?', "It sang the Empress to sleep?", "Every night. For a hundred years. Imagine the lullaby."), f("Sounds restful.", "Sounds restful.", "It isn't. Listen tonight.")],
  ["The Choir is made of gears and voices. The voices were people. We don't know whose.", k("Then I'll be gentle.", "Then I'll be gentle where I can.", "Gentle won't stop it. Be quick."), b("Quick, then.", "Quick, then.", "Good.")],
], done: [
  [null, b("Silence.", "Silence.", "It's very loud, silence."), k("You can sleep now.", "You can sleep now.", "I'll try. I've never slept without it.", gold(5))],
] });
C('tw3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Vael goes down.", "Vael goes down.", "And the door opens."), q('The last on the ground?', "The last Halcyon on the ground?", "He closed the stair behind him. A thousand years ago."), b("Then the Wardens follow.", "Then your Wardens follow me up.", "Every one.")],
  ["He's not evil. He closed the door to keep something out. I'd like to know what.", b("I'll ask him.", "I'll ask him.", "Ask before you swing."), h("I'll ask after.", "I'll ask after.", "...Fine.")],
], done: [
  [null, b("The lift's running.", "The lift's running.", "It is!"), f("Pack light.", "Tell the Wardens to pack light.", "They're packing everything. They're Wardens.", gold(6))],
] });
C('yss1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Raise the mast.", "Raise the mast.", "Good."), q('Ammara?', "Who's Ammara?", "A Halcyon who kept her name. She found us. We're lucky."), f("A harbour in the sky.", "A harbour in the sky. Very normal.", "Nothing up here is normal.")],
  ["The storm things are made of wind and spite. They hate anything that stands still.", b("Then I keep moving.", "Then I keep moving.", "And keep the builders standing."), ['b', '[Mage] I can ground lightning.', "I can ground the lightning.", "Then the mast stays up. Good.", { need: { cls: MAGE }, fx: { gold: 5 } }]],
], done: [
  [null, b("The fleet can come.", "The fleet can come up now.", "They're already sailing."), k("Your harbour.", "It's your harbour now, Commodore.", "Our harbour.", { fx: { regard: 2, gold: 5 } })],
] });
C('yws1', { likes: 'h', dislikes: 'k', offer: [
  [null, h("We hold.", "We hold the watch.", "Until the lift."), q('Seventeen?', "Seventeen Wardens?", "Of forty. The rest are on the next lift."), b("With Tallis.", "With Tallis, then.", "She's good. She's young.")],
  ["The storm comes in waves. The last is always the big one. A thunderhead with a mind.", b("Last wave.", "Ready for the last wave.", "Good."), f("Does it have a name?", "Does it have a name?", "Tallis calls it Gerald. I don't ask.")],
], done: [
  [null, b("Twelve more.", "Twelve more Wardens.", "The watch is ours."), k("Tallis held.", "Tallis held. Tell her.", "She'll pretend she doesn't care.", { fx: { regard: 2, gold: 5 } })],
] });
C('yss2', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Read the seals.", "Read the seals. Find who.", "Yes."), q('Why seals?', "Why would soldiers wear their names?", "In case they forget. Up here, people forget."), k("The hollowed. Are they in pain?", "The hollowed. Are they in pain?", "No. That's the worst part.")],
  ["If someone has your name, they have you. Don't say yours. Not to anyone up here.", b("I won't.", "I won't say it.", "Good."), f("I'll make one up.", "I'll make one up.", "Make up a good one.", flag('yss2', 'alias'))],
], done: [
  [null, b("A priest.", "A sun-priest. Taking names.", "So it's the church."), ['f', 'I said I was Gerald.', "Someone asked my name. I said Gerald.", "...Good. Gerald's safe. Nobody wants Gerald.", { need: { flag: fl('yss2', 'alias') }, fx: { regard: 2 } }]],
  ["The Starwrights don't need armies. Just names.", h("Then we take the names back.", "Then we take the names back.", "If we can."), k("I'm sorry.", "I'm sorry. For your people.", "Thank you.", gold(5))],
] });
C('yss3', { likes: 'b', dislikes: 'k', offer: [
  [null, b("I'll come.", "I'll come with you.", "Good."), q('Eleven minutes?', "The old Resolute flew eleven minutes?", "Eleven glorious minutes. Then a very long fall."), h("Deserters hang.", "Deserters hang.", "Not today. Today they come back.")],
  ["Holm was the best captain I ever served under. That's what makes this hard.", k("Then talk to him first.", "Then let's talk to him first.", "He won't talk."), b("Hard's fine.", "Hard's fine.", "It is today.")],
], done: [
  [null, b("He remembered.", "He remembered, at the end.", "He did."), ['b', 'He serves again.', "He'll serve again. Under the Navy.", "I hope he deserves it.", { need: { flag: ['yss3_pick', 'serve'] }, fx: { regard: 2 } }], ['h', 'Irons.', "He's in irons.", "He'd have done the same to us.", { need: { flag: ['yss3_pick', 'irons'] }, fx: { gold: 5 } }]],
] });
C('yss4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Don't kill her.", "I won't kill her if I can help it.", "Thank you."), q('Is the Commodore mad?', "Is the Commodore mad?", "Completely. That's why we're up here."), b("Bring her down.", "Bring her down. Alive.", "Alive.")],
  ["Morwen taught me to tie knots. She'll fight dirty. She taught me that too.", b("Dirty, then.", "I'll expect dirty.", "Good."), f("Which knot?", "Which knot did she teach you?", "The one I'm going to tie her up with.")],
], done: [
  [null, b("She'll live.", "She'll live.", "She'll live."), k("Take her on.", "Take her on as first mate.", "...Maybe. Maybe.", { fx: { regard: 2, gold: 5 } })],
] });
C('yws2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Close it.", "Close it.", "Good."), q('A real eye?', "A real eye?", "With a lid. It blinks. I saw it blink."), f("Can't we just poke it?", "Can't we just poke it?", "That's the plan. With everything you've got.")],
  ["Since it opened, the lightning hits where we stand. Every time. It's aiming.", h("Then I'll stand still on purpose.", "Then I'll stand still on purpose. Let it aim.", "...Brave. Stupid. Brave."), b("Keep moving.", "Keep moving.", "Keep moving.")],
], done: [
  [null, b("Just storms.", "Just storms again.", "Blind ones."), f("Stupid, angry and blind.", "Stupid, angry and blind. Like a sergeant.", "Don't tell Oriel.", gold(5))],
] });
C('yss5', { likes: 'b', dislikes: 'k', offer: [
  [null, b("See what he's building.", "See what he's building.", "Yes."), q('Halvor?', "Who's Halvor?", "The Forgemaster. Very old. Very proud. Very deaf."), h("And stop it.", "And stop it.", "And stop it.")],
  ["If you see hulls without doors, that's what I'm afraid of.", b("Hulls without doors.", "Hulls without doors.", "Yes."), k("Why no doors?", "Why would a ship have no doors?", "Because nothing in it needs to come out.")],
], done: [
  [null, b("Dozens of hulls.", "Dozens of hulls. No doors.", "A fleet."), h("Not anymore.", "Not anymore.", "Good.", gold(5))],
] });
C('yws3', { likes: 'k', dislikes: 'h', offer: [
  [null, k("To his senses, then.", "I'll try to bring him to his senses.", "Try."), q('Still has his name?', "He still has his name?", "If anyone does."), b("Or down.", "Or bring him down.", "If you must.")],
  ["He'll tell you to go back down. Everybody up here says it. Nobody explains.", b("I'll ask why.", "I'll ask why.", "Ask him."), f("I'm terrible at going back.", "I'm terrible at going back.", "I've noticed.")],
], done: [
  [null, b("He was warning me.", "He was warning me.", "He was."), k("Hold on to him.", "Hold on to him. He's still in there.", "We will.", { fx: { regard: 2, gold: 5 } })],
] });
C('yss6', { likes: 'h', dislikes: 'f', offer: [
  [null, h("We get past him.", "We get past him.", "We do."), q('A throne of lightning?', "A throne made of lightning?", "He sits in it. He doesn't burn. Interesting man."), b("Twelve of the best.", "Twelve of the best.", "Then on.")],
  ["Aurion's loyal. To the Empress. Not to the Starwrights. Remember that when you hit him.", k("I'll remember.", "I'll remember.", "Good.", flag('yss6', 'loyal')), b("Loyal's still in the way.", "Loyal's still in the way.", "Yes.")],
], done: [
  [null, b("The Gate's open.", "The Gate's open.", "On to the Shelf."), ['k', 'He was loyal.', "He was loyal. To her. I told him I knew.", "...Thank you. That would matter to him.", { need: { flag: fl('yss6', 'loyal') }, fx: { regard: 2, gold: 6 } }]],
] });
C('ycs1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Find Lirael.", "Find Lirael at Prismhold.", "Yes."), q('Never gave their names?', "They never gave their names?", "They held out. Everyone else queued."), k("They must be lonely.", "They must be lonely up there.", "Lonely and stubborn.")],
  ["Tell her the Navy's coming. Tell her we're not Starwrights. She'll want to hear it twice.", b("Twice.", "I'll say it twice.", "Good."), f("I'll say it three times.", "I'll say it three times. For luck.", "She'll throw you out on the third.")],
], done: [
  [null, b("A few.", "A few of us made it.", "A few is more than none."), k("You held.", "You held out. All this time.", "We held.", { fx: { regard: 2, gold: 4 } })],
] });
C('ycs2', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Play the pillars.", "Play the pillars.", "In order."), q('Grown?', "The guardians were grown?", "Like crystal in a jar. Over years."), f("Musical pillars.", "Musical pillars. Lovely.", "Until you play the wrong one.")],
  ["The order's in the garden. Somewhere. The Empress never wrote anything down she could carve instead.", b("I'll look.", "I'll look.", "Look closely."), k("You miss her.", "You miss her.", "She was my Empress.")],
], done: [
  [null, b("Waiting.", "They're waiting for an order.", "Better than attacking."), k("Give them a kind one.", "Give them a kind order.", "...Stand down. That's kind.", { fx: { regard: 2, gold: 4 } })],
] });
C('ycs3', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Stop him.", "Stop him.", "Stop him."), q('People queued?', "People queued to give their names?", "Of course. It was official."), k("They didn't know.", "They didn't know.", "Nobody knew.")],
  ["If you find the register, burn it. Every name in it is someone they haven't taken yet.", b("Burn it.", "Burn it.", "Burn it.", flag('ycs3', 'burn', { gold: 4 })), k("Can they be given back?", "Can the names be given back?", "I don't know. Burn it anyway.")],
], done: [
  [null, b("Burned.", "Burned.", "Good."), k("Nobody else from that list.", "Nobody else from that list.", "Nobody.")],
] });
C('ycs4', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Don't listen.", "I won't listen this time.", "Good."), q('His nephew gave his name?', "Her son gave his name the first day?", "The first day. He thought it was an honour."), k("They're threatening him.", "They're threatening him.", "They are.")],
  ["Tempest and I were friends. Before. Tell him... no. Just bring him back.", k("I'll tell him anyway.", "I'll tell him you were friends.", "...Thank you.", flag('ycs4', 'friend')), b("I'll bring him.", "I'll bring him back.", "Go.")],
], done: [
  [null, ['k', 'He remembered you.', "I told him you were friends. He remembered.", "...He did? He did.", { need: { flag: fl('ycs4', 'friend') }, fx: { regard: 3 } }], b("Three words.", "Three words. 'Lirael was right.'", "A year for three words.")],
] });
C('ycs5', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Alive, if I can.", "Alive, if I can.", "Thank you."), q('Still your Empress?', "She's still your Empress?", "Somewhere in there."), b("End the bargain.", "End the bargain.", "End it.")],
  ["She'll fight with light. All of it. Bring something to stand behind.", b("A shield.", "A shield.", "A big one."), ['b', '[Healer] I can heal through light.', "I can heal through it.", "Then you'll be busy.", { need: { cls: HEAL }, fx: { now: { pot: 3 } } }]],
], done: [
  [null, b("They left her.", "They left her.", "They never meant to take her."), k("She's alive.", "She's alive. That's something.", "It's everything.", { fx: { regard: 2, gold: 8 } })],
] });
C('ycw1', { likes: 'b', dislikes: 'f', offer: [
  [null, b("I'll stand.", "I'll stand with you.", "Good."), q('Two tents?', "Two tents and a crossbow?", "Oriel calls it a fortress."), f("Cosy.", "Cosy.", "It's very cosy.")],
  ["Whatever it is, it's tall and made of prisms. It looked at my tents yesterday.", h("Then it looks at me today.", "Then today it looks at me.", "Good."), b("Ready.", "Ready.", "Good.")],
], done: [
  [null, b("One less thing.", "One less thing made of glass.", "One less."), f("Two tents and a crossbow.", "Two tents and a crossbow held.", "A fortress.", gold(5))],
] });
C('ycw2', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Break their eye.", "Break their eye.", "Yes."), q('Looking at the Underdark?', "They're looking at the door?", "At the door. At him."), b("Still looking for Vhorun.", "Still looking for Vhorun.", "Still looking.")],
  ["The Lens is old. The oldest thing up here. I'm sorry to break it. Not very.", k("Not very.", "Not very sorry.", "Not very."), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, b("Shattered.", "Shattered.", "Good."), h("Let them squint.", "Let them squint.", "Ha.", gold(5))],
] });
C('ycw3', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Cut it down.", "Cut it down.", "Yes."), q('Drinks light?', "It drinks light?", "The garden's going grey. It's drinking it."), k("A month of talking.", "A month of them talking to her.", "And it grew while they talked.")],
  ["It's beautiful, they say. Like a sunflower. Don't let that slow you down.", b("It won't.", "It won't.", "Good."), f("I'm immune to beauty.", "I'm immune to beauty.", "I've noticed.")],
], done: [
  [null, b("The light's back.", "The light's back.", "Enough."), k("Enough's good.", "Enough's good.", "Enough is plenty.", { fx: { regard: 2, gold: 5 } })],
] });
C('yrs1', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Find her.", "Find her.", "Zenith Camp."), q("The Archon's daughter?", "Vael's daughter? Up there alone?", "A year. Watching."), k("Is she safe?", "Is she safe?", "She's careful. That's not the same.")],
  ["Bring her bread. She won't have had bread in a year.", k("Bread.", "I'll bring bread.", "Good.", flag('yrs1', 'bread')), f("And butter.", "And butter.", "If you can find butter up here, you're a hero.")],
], done: [
  [null, ['k', 'I brought bread.', "I brought you bread.", "...Bread. Real bread. Sit down. Sit down, sit down.", { need: { flag: fl('yrs1', 'bread') }, fx: { regard: 3 } }], b("Show me.", "Show me what you've seen.", "Sit here.")],
] });
C('yrs2', { likes: 'f', dislikes: 'b', offer: [
  [null, f("Look devout.", "I'll look very devout.", "Look less devout. They notice."), q('They worship them?', "The Starsworn worship the Starwrights?", "They volunteered their names. Happily."), b("Robe. Logbook. Out.", "Robe, logbook, out.", "Yes.")],
  ["They hum while they walk. A long low note. Hum it with them.", f("I'm a natural hummer.", "I'm a natural hummer.", "Show me. ...Fine. That'll do.", { fx: { regard: 2, gold: 4 } }), b("Hum.", "Hum.", "Hum.")],
], done: [
  [null, b("A ship.", "A ship. Coming.", "Something older."), q('Older than them?', "Older than the Starwrights?", "That's what the logbook says. I hope it's wrong.")],
] });
C('yrs3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Break it.", "Break it.", "Break it."), q('They see down to the door?', "They can see down to the door?", "To him. Through the Great Lens."), b("Blind them.", "Blind them.", "Blind them.")],
  ["My father built the Great Lens. He'd want it broken. I think.", k("He'd want you safe.", "He'd want you safe.", "...Yes."), b("I'll break it.", "I'll break it.", "Go.")],
], done: [
  [null, b("Time.", "We've bought time.", "Time."), k("Your father would be proud.", "Your father would be proud of you.", "Would he? I hope so.", { fx: { regard: 2, gold: 5 } })],
] });
C('yrs4', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Destroy it.", "Destroy the Unmaker.", "Yes."), q('Practising?', "Practising for what?", "For their child. For him."), k("Animals too?", "Animals too?", "Everything.")],
  ["Don't look at the tables. Please. Just don't.", b("I won't.", "I won't look.", "Thank you."), h("I'll look. And remember.", "I'll look. And remember.", "...All right.")],
], done: [
  [null, b("Its own child.", "It wanted to look inside its own child.", "Vhorun."), h("Not anymore.", "Not anymore.", "Not anymore.", gold(5))],
] });
C('yrs5', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Close the Gate.", "Close the Gate.", "Everyone."), q('No world left?', "There'd be no world left?", "They'd take it apart looking for him."), h("Ithrel goes first.", "Ithrel goes first.", "Ithrel goes first.")],
  ["My father held a stair for a thousand years. I'd like to hold a gate for one night.", k("We'll hold it.", "We'll hold it with you.", "Thank you.", { fx: { regard: 2 } }), b("One night.", "One night.", "One night.")],
], done: [
  [null, b("Closed.", "Closed.", "Closed."), q('Waiting?', "They're waiting?", "Patient things. More patient than Wardens.")],
  ["I'll keep watching. Someone has to.", k("Not alone.", "Not alone. The Wardens are here.", "Not alone.", gold(8)), b("Good.", "Good.", "Good.")],
] });
C('yrw1', { likes: 'h', dislikes: 'k', offer: [
  [null, h("We hold.", "We hold it.", "We hold."), q('Nine of nineteen?', "Nine of nineteen?", "The Spire took ten. The sky took the rest."), b("What comes out?", "What comes out of the Lens?", "Light that walks.")],
  ["I'll carve their names on the Lens. All nineteen. If we live.", k("We'll live.", "We'll live. You'll carve them.", "...Thank you."), b("Understood.", "Understood.", "Stand with us.")],
], done: [
  [null, b("Nineteen names.", "Carve all nineteen.", "I will."), ['k', 'Toward home.', "We turned it toward home.", "They'll see it in Corrand.", { need: { flag: ['yrw1_pick', 'home'] }, fx: { regard: 2 } }], ['b', 'Toward the stars.', "We turned it toward the stars.", "And looked. I'm still looking.", { need: { flag: ['yrw1_pick', 'stars'] }, fx: { gold: 5 } }]],
] });
C('yrw2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Unmake it.", "Unmake it.", "Yes."), q('A guard for a star?', "They made people into a guard for it?", "The ones Halcyon sent to look."), k("They came to look.", "They only came to look.", "Curiosity. Up here, that's dangerous.")],
  ["The light's harmless once the Warden's gone. Sad, and beautiful, and harmless.", b("Then it goes.", "Then the Warden goes.", "Yes.")],
], done: [
  [null, b("Quiet.", "It's quiet.", "Sad, and beautiful."), k("And harmless.", "And harmless now.", "And harmless.", gold(5))],
] });
C('yrw3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stop her.", "Stop her.", "Yes."), q('She sang them here?', "She sang them here?", "Aimed the Lens and sang."), k("Why would she?", "Why would she do it?", "She wanted to meet them. Everyone wanted to meet them.")],
  ["She's still singing. You'll hear it on the stair. Don't hum along.", b("I won't.", "I won't hum.", "Good."), f("Is it catchy?", "Is it catchy?", "Horribly.")],
], done: [
  [null, b("She said she'd finish it.", "She said she'd finish it.", "Closing it, I hope."), k("I think she meant closing.", "I think she meant closing.", "I hope so.", { fx: { regard: 1, gold: 5 } })],
] });

// ======================= the Wound =======================
C('xw1', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Walk Joss to the rim.", "I'll walk Joss to the rim.", "Good."), q('Every night?', "A lamp every night?", "Every night. They knock it down every day."), k("Mira worries?", "Mira worries about you?", "Mira worries about everyone. It's how she loves.")],
  ["Joss is braver than he lets on. He complains so nobody notices he's frightened.", k("I'll notice.", "I'll notice. Quietly.", "Good."), f("I do the same.", "I do the same thing.", "I'd noticed.")],
], done: [
  [null, b("A lamp on the edge.", "A lamp on the edge of the Wound.", "Tonight, anyway."), k("Tell Mira it's lit.", "Tell Mira it's lit.", "She'll be pleased.", { fx: { regard: 2, gold: 5 } })],
] });
C('xw2', { likes: 'k', dislikes: 'f', offer: [
  [null, b("Hood four.", "Four hoods.", "Four."), q('Eyes in the light?', "You saw eyes in the light?", "Hearth fires remember who sat by them."), k("Some of it's people's?", "Some of it's people's light?", "Some of it. I'll give it back.")],
  ["I don't blink anymore. Not since he passed. I'm afraid I'll miss something.", k("Rest. I'll watch.", "Rest your eyes. I'll watch.", "...Maybe a little.", flag('xw2', 'watch', { regard: 2 })), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, b("Four hoods.", "Four hoods full.", "I'll let it out slowly."), ['k', 'Did you rest?', "Did you rest your eyes?", "For a minute. It was a good minute.", { need: { flag: fl('xw2', 'watch') }, fx: { gold: 5 } }]],
] });
C('xw3', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Put them to rest.", "I'll put them to rest.", "And the stone."), q('Upside down?', "The halls came down upside down?", "With the chapel bell at the bottom. It still rings."), k("Your wardens.", "They were your wardens.", "They were my friends.")],
  ["Brask was my second. He looked. They all looked. I didn't. That's the only reason I'm here.", k("You're not to blame.", "You're not to blame for not looking.", "I know. I keep saying it."), b("I'll find Brask.", "I'll find Brask.", "Don't talk to him. It isn't him.")],
], done: [
  [null, k("He didn't know.", "He didn't know I was there.", "Leave it. A candle. Mira will light one."), b("The Heart's broken.", "The Torn Heart's broken.", "Good.", gold(5))],
] });
C('xw4', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Stop the song.", "Stop the song.", "Yes."), q('Something sings back?', "Something sings back?", "Closer every night."), b("Corrand's rim.", "Corrand holds the rim.", "Corrand holds.")],
  ["They used to be people from the towns. Choir. They followed him up out of the ground.", k("Then I'm sorry for them.", "Then I'm sorry for them.", "I'm not. I'm busy."), b("Understood.", "Understood.", "Come.")],
], done: [
  [null, b("Corrand's.", "The rim is Corrand's.", "I'll hold it."), ['h', 'We sang it down.', "We sang Corrand's march back down.", "Loud. Good.", { need: { flag: ['xw4_pick', 'sing'] }, fx: { regard: 2 } }], ['b', 'I listened.', "I listened to what it sang.", "Don't. Don't do that again.", { need: { flag: ['xw4_pick', 'listen'] }, fx: { regard: -1, gold: 5 } }]],
] });
C('xw5', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll make it stop.", "I'll make it stop.", "Please."), q('A piece of him?', "A piece of him? Crying?", "It broke off. It's alone. It knows."), h("It's his. It goes.", "It's his. It goes.", "...Yes.")],
  ["The Choir-Mother sings to it. She's kind to it. That's the most frightening thing I've seen down here.", b("Then she goes first.", "Then she goes first.", "Yes."), k("Kind to it?", "Kind to it?", "Like a mother. I can't stand it.")],
], done: [
  [null, b("The wind.", "You can hear the wind.", "I didn't know you could."), k("It's quiet now.", "It's quiet now. For both of you.", "For both of us.", { fx: { regard: 2 } })],
  ["It said 'wait for me'. Over and over.", h("He never waits.", "He never waits.", "Never."), k("I'm sorry you heard it.", "I'm sorry you had to hear it.", "So am I.", gold(5))],
] });
C('xw6', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Kill his shadow.", "Kill his shadow.", "Yes."), q('Lined with bone?', "The tunnel's lined with bone?", "Or something like bone. Don't touch the walls."), f("A shadow that didn't keep up.", "A shadow that couldn't keep up with him.", "Even shadows get tired.")],
  ["Once it's dead, we'll know which way he went. That's worth more than anything.", b("Which way.", "Which way he went.", "Yes."), h("And then we follow.", "And then we follow.", "And then we follow.")],
], done: [
  [null, b("Two roads.", "Two roads, then.", "West and north."), q('The Throat?', "And the Throat of the World?", "Past both. Where he's lying down to eat.")],
  ["One step at a time. One light at a time.", k("One light at a time.", "One light at a time.", "That's how.", gold(5)), b("West first.", "West first.", "Your choice.")],
] });
C('xw7', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Cut it off.", "Cut it off.", "Yes."), q('Twenty-four?', "Twenty-four people?", "Twelve won't do it. I watched twelve try."), b("Twenty-four.", "Twenty-four, then.", "Raise them.")],
  ["If we cut it, he can never climb back down. Whatever happens next happens up here.", b("In the light.", "In the light.", "In our light."), k("Mira will be there?", "Will Mira be watching?", "From the rim. She won't leave it.")],
], done: [
  [null, b("The Hand's dead.", "The Hand's dead.", "I watched it fall."), k("You cried too.", "You cried too.", "...Don't tell anyone.", { fx: { regard: 2, gold: 8 } })],
] });

// ======================= the Lightless March =======================
C('xm1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("One post.", "One post. Let's see the road.", "Thank you."), q('Every mile?', "A candle-post every mile?", "All the way to Avenmoor. Ninety miles."), b("The gloom ate them?", "The gloom ate them?", "Like a dog eats a biscuit.")],
  ["The posts are wax and iron. The gloom eats the wax. We'll have to stand with it while it sets.", b("Stand with it.", "Stand with it.", "Good."), ['b', '[Mage] I can keep it lit.', "I can keep the flame lit.", "Then it'll set faster. Good.", { need: { cls: MAGE }, fx: { gold: 5 } }]],
], done: [
  [null, b("One candle.", "One candle on the road.", "One."), k("Next post soon.", "There'll be a next post soon.", "I hope so.", { fx: { regard: 2, gold: 4 } })],
] });
C('xm2', { likes: 'f', dislikes: 'b', offer: [
  [null, f("I'll smell terrible.", "I'll smell terrible.", "You will."), q('Everything talks?', "Everything down here talks?", "In the dark, everything's lonely."), b("Where they feed.", "Find where they feed.", "Yes.")],
  ["Don't hit anything while you're wearing it. They'll know.", b("No hitting.", "No hitting.", "No hitting."), f("Not even a little?", "Not even a little?", "Not even a little.")],
], done: [
  [null, b("The deep pits.", "The deep pits. Warm.", "I'll set traps."), f("I smell terrible.", "I know. I smell terrible.", "You really do.", gold(4))],
] });
C('xm3', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Stop him.", "Stop him.", "Yes."), q('Ninety thousand?', "Ninety thousand people?", "Sat down where they were. Got up changed."), k("You knew him.", "You knew Aldric.", "Cards. Every week. He cheated.")],
  ["He'll still think he's mayor. Let him think it, until you don't have to.", b("Understood.", "Understood.", "Go."), f("Does he still cheat?", "Does he still cheat at cards?", "I'd bet on it.")],
], done: [
  [null, b("He mentioned the King.", "He said the King went to the cathedral.", "Of course."), k("I'm sorry about Aldric.", "I'm sorry about Aldric.", "So am I. Bad at cards. Good mayor.", { fx: { regard: 2, gold: 5 } })],
] });
C('xm4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("I'll come.", "I'll come.", "Thank you."), q('Your sisters?', "Your own sisters?", "My order. We all took the vow. I'm the only one who kept it."), b("Tonight.", "Tonight, then.", "Tonight.")],
  ["They call sweetly. Don't answer them. Even if they call your name.", b("I won't.", "I won't answer.", "Good."), f("They don't know my name.", "They don't know my name.", "They'll find it.")],
], done: [
  [null, b("They'll be back.", "They'll be back.", "So will we."), ['k', 'Back to bed.', "We carried them back to bed.", "They won't remember.", { need: { flag: ['xm4_pick', 'beds'] }, fx: { regard: 2 } }], ['b', 'They know.', "We woke them and told them.", "They'll never walk to that voice again.", { need: { flag: ['xm4_pick', 'wake'] }, fx: { gold: 5 } }]],
] });
C('xm5', { likes: 'k', dislikes: 'f', offer: [
  [null, k("Gently, if she lets me.", "Gently, if she lets me.", "She won't."), q('Read the stars?', "She read the stars?", "For the village. A hundred years of asking."), b("End it.", "End it.", "Yes.")],
  ["She was kind to me when I was small. She gave me sugared plums.", k("I'll remember that.", "I'll remember the plums.", "Thank you."), h("That was then.", "That was then.", "I know.")],
], done: [
  [null, b("Still.", "The trees are still.", "It stopped."), k("She just wanted to be spoken to.", "She just wanted someone to talk to her.", "That's how he gets in.", { fx: { regard: 2, gold: 5 } })],
] });
C('xm6', { likes: 'b', dislikes: 'k', offer: [
  [null, b("See her. End it.", "See what she's become. End it.", "Yes."), q('Afraid of growing old?', "She was afraid of growing old?", "Terrified. He'd have given her anything."), k("He loved her.", "He loved her.", "He did. That's the trouble.")],
  ["Don't let her talk you into staying. She's very good at it.", b("I won't stay.", "I won't stay.", "Good."), f("I'm terrible company.", "I'm terrible company. She'll let me go.", "She won't. Go anyway.")],
], done: [
  [null, b("Still young.", "Still young. After all this.", "He really did it."), q('The cathedral?', "The King's in the cathedral?", "On the hill. You'll need an army.", gold(6))],
] });
C('xm7', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Bring the light back.", "Bring the light back.", "Yes."), q('Four hundred voices?', "Four hundred voices?", "Every one somebody's."), b("Twenty-four.", "Twenty-four of us.", "Twenty-four.")],
  ["When he falls, the gate closes. If Mourne's sisters are right.", k("They're right.", "They're right.", "From your mouth."), b("Then he falls.", "Then he falls.", "Go.")],
], done: [
  [null, b("Grey.", "It's grey.", "It's grey."), k("Beautiful.", "It's beautiful.", "It is.", { fx: { regard: 2, gold: 8 } })],
] });

// ======================= the Frostcrown =======================
C('xf1', { likes: 'b', dislikes: 'k', offer: [
  [null, b("You lead.", "You lead. I'll keep them off.", "Good."), q('Thawborn?', "Who are the Thawborn?", "People who live by the hot springs. A hundred years we've slept warm."), f("Southerners don't make it?", "Most southerners don't make it?", "Most southerners complain about the cold until they stop.")],
  ["Keep your hands covered. The cold takes fingers before you notice.", b("Covered.", "Covered.", "Good."), k("Thank you.", "Thank you for leading.", "Thank me at the springs.")],
], done: [
  [null, b("Warm hands.", "Warm hands.", "Warm hands."), k("Thank you for the welcome.", "Thank you for the welcome.", "You earned it.", { fx: { regard: 2, gold: 4 } })],
] });
C('xf2', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Mask. Ledger.", "Mask on, ledger out.", "Yes."), q('Cell nine?', "My {rel} had cell nine?", "When I escaped. I could hear {him} through the wall."), k("Was {she} all right?", "Was {she} all right?", "{She} was asking questions. That's all right, for {him}.")],
  ["The tithe-takers don't talk to each other. Don't talk. Just carry things.", b("Carry things.", "Carry things.", "Good."), f("I'm an excellent carrier.", "I'm an excellent carrier.", "Carry the ledger, then.")],
], done: [
  [null, k("Still alive.", "{She}'s still alive.", "Still alive."), b("Then we go.", "Then we go and get {him}.", "Not yet. Soon.", gold(5))],
] });
C('xf3', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Take the ledger.", "Take the ledger.", "Then we'll know where to dig."), q('Every prisoner?', "Every prisoner in ten years?", "Every one. They're tidy."), h("The Tithe-Master falls.", "The Tithe-Master falls.", "He will.")],
  ["He meets the wagons at the toll-gate. He counts the prisoners twice. He enjoys it.", h("Then he won't count again.", "Then he won't count again.", "Good."), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, k("That's {her} writing.", "That's {him}. 'Still asking.'", "Oh, don't cry. ...All right. Cry. I'll hold your hood.", { fx: { regard: 3, gold: 5 } }), b("Cell nine.", "Cell nine.", "Cell nine.")],
] });
C('xf4', { likes: 'k', dislikes: 'h', offer: [
  [null, k("Just look.", "Just look, this time.", "Just look."), q('Things keep it cold?', "Things keep the glacier cold?", "Hulks. Old ones. They breathe frost."), b("Let's go.", "Let's go.", "Quietly.")],
  ["If you see {him}, don't call out. The ice carries sound. The wrong ears might hear.", b("I won't call.", "I won't call out.", "Good."), k("I'll wave.", "I'll wave. Quietly.", "Wave, then.")],
], done: [
  [null, b("{She} knows.", "{She} knows we're coming.", "{She} knows."), ['k', 'My hand on the ice.', "I put my hand on the ice. {She} saw.", "{She} saw. I saw {him} see.", { need: { flag: ['xf4_pick', 'hand'] }, fx: { regard: 2 } }], ['b', 'My name in the ice.', "I carved my name.", "{She}'ll read it every day.", { need: { flag: ['xf4_pick', 'name'] }, fx: { regard: 2 } }]],
] });
C('xf5', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Break it.", "Break the heart.", "Then go."), q('A heart in the glacier?', "There's a heart in the glacier?", "It beats. Slow. Like a man sleeping."), b("Then the cells open.", "Then the cells open.", "Then the cells open.")],
  ["When it breaks, the ice will groan. Don't stop. Run.", b("Run.", "Run.", "Good."), ['b', '[Mage] Fire on the heart.', "I'll put fire on it.", "Good. It hates fire.", { need: { cls: MAGE }, fx: { gold: 5 } }]],
], done: [
  [null, b("Water.", "Running water. In the Frostcrown.", "The ice is cracking."), k("Thank you, Astrid.", "Thank you, Astrid.", "Go. Now.", gold(5))],
] });
C('xf6', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Cell nine.", "Cell nine. The bottom.", "It always is."), q('The Jailer?', "Who's the Jailer?", "Hrimgar. Every key in the Frostcrown. On his belt."), k("Build the fire up.", "Build the fire up for {him}.", "As big as a summer.")],
  ["Ten years, Lightkeeper. Don't be surprised if {she}'s different. People are.", k("So am I.", "So am I.", "...Yes. Yes, you are."), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, k("I'm here.", "I'm here. I came.", "You came. You came."), f("You've got my chin.", "Apparently I've got your chin.", "God help you. I'm sorry."), b("Ten years.", "Ten years.", "Ten years.")],
  ["You've grown. You've got scars. Tell me one thing you're proud of. Just one.", k("That I came for you.", "That I came for you.", "...That's the right answer.", { fx: { regard: 3 } }), b("That I kept going.", "That I never stopped.", "That's my child."), f("My chin.", "My chin. Obviously.", "...Ha. Oh, I've missed you.")],
  ["I'm not going home. Not while that thing is loose.", k("Then come with me.", "Then come with me.", "I'd like that.", flag('xf6', 'come', { gold: 8 })), b("You need rest.", "You need rest first.", "I've rested ten years. Take me with you.")],
] });
C('xf7', { likes: 'h', dislikes: 'k', offer: [
  [null, h("Make it stick.", "Make it stick this time.", "Yes."), q('Promised everything?', "He was promised everything frozen?", "Everything. Kaldmark first. Then the world."), b("Warm clothes.", "Warm clothes. Every resist.", "Every one.")],
  ["Your {rel} will come. I can see it on {her} face.", ['k', '{She} comes with me.', "{She}'s coming with me.", "Good. Two of you is better than one.", { need: { flag: fl('xf6', 'come') }, fx: { regard: 2 } }], b("Twelve.", "Twelve, then.", "Go.")],
], done: [
  [null, b("The sun.", "That's the sun.", "On the snow."), k("Stay as long as you like.", "Stay as long as you like.", "I will. Thank you.", { fx: { regard: 2, gold: 8 } })],
] });

// ======================= the Throat of the World =======================
C('xt1', { likes: 'k', dislikes: 'f', offer: [
  [null, k("I'll be there.", "I'll be there.", "She'll be glad."), q('Waiting for me?', "She's waiting for me?", "She won't look without you."), b("Let's go.", "Let's go.", "Go.")],
  ["Mira says her hands have stopped shaking. Don't tell her you noticed they were.", k("I won't.", "I won't say a word.", "Good."), f("They never shook.", "Her hands never shook.", "Exactly.")],
], done: [
  [null, b("It looked back.", "It looked back.", "And we're still standing."), ['k', 'One lamp.', "We lit one lamp at the edge.", "Let him see it.", { need: { flag: ['xt1_pick', 'lamp'] }, fx: { regard: 2 } }], ['b', 'Quiet.', "We went quietly.", "We'll wake him when we're ready.", { need: { flag: ['xt1_pick', 'quiet'] }, fx: { gold: 5 } }]],
] });
C('xt2', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Steal one.", "Steal a lens.", "Unseen."), q('Remembers you?', "A Starwright who sees you remembers you?", "Forever. They don't forget anything."), k("You escaped.", "You escaped them.", "Barely. Nameless.")],
  ["Move when they blink. They blink every eleven heartbeats. Count.", b("Count.", "Count to eleven.", "Good."), ['b', '[Rogue] I count in my sleep.', "I count in my sleep.", "Then you'll be fine. Take this.", { need: { cls: ROGUE }, fx: { now: { pot: 1 }, gold: 4 } }]],
], done: [
  [null, b("They're looking at us.", "They're looking at us.", "A long time."), h("Then we look back.", "Then we look back.", "We will.", gold(5))],
] });
C('xt3', { likes: 'k', dislikes: 'h', offer: [
  [null, b("Clear a path.", "I'll clear a path.", "Thank you."), q('Your flame?', "Your flame?", "Blue. It goes where the light goes. I've followed it from Deepwatch."), k("You've come far.", "You've come a long way.", "Too far to stop.")],
  ["Step where the ground is grey. The pale ground opens.", b("Grey ground.", "Grey ground only.", "Good."), f("And the mouth?", "And if a mouth opens anyway?", "Hit the teeth.")],
], done: [
  [null, b("Still moving.", "Your flame's still moving.", "Still there."), k("Go reach it.", "Go and reach it.", "I will. Thank you.", { fx: { regard: 2, gold: 5 } })],
] });
C('xt4', { likes: 'b', dislikes: 'f', offer: [
  [null, b("Stop the singing.", "Stop the singing.", "Yes."), q('Still singing inside?', "The pilgrims are still singing?", "They walked in singing. They haven't stopped."), h("The herald goes.", "The herald goes.", "Yes.")],
  ["They'll take him. Whatever's left. I don't know what they want with it.", b("Then they don't get it.", "Then they don't get it yet.", "Not yet."), k("Are you all right?", "Are you all right?", "No. Go.")],
], done: [
  [null, b("A family matter.", "It called it a family matter.", "As if we had no business."), h("We have business.", "We have business.", "We do.", gold(5))],
] });
C('xt5', { likes: 'h', dislikes: 'f', offer: [
  [null, h("Stop it.", "Stop the heart.", "Then we fight."), q('Once a minute?', "It beats once a minute?", "Watch the sky. The lights dim."), b("Down the crack.", "Down the crack.", "Yes.")],
  ["If the lights go dim and don't come back, I'll know. Don't make me know.", k("They'll come back.", "They'll come back.", "Promise."), b("Understood.", "Understood.", "Go.")],
], done: [
  [null, b("Brighter.", "They came back brighter.", "We thought we'd lost you."), k("I'm here.", "I'm here.", "You're here.", { fx: { regard: 2, gold: 6 } })],
] });
C('xt6', { likes: 'h', dislikes: 'k', offer: [
  [null, b("Finish him.", "Finish him.", "Finish him."), q('Everyone came?', "Everyone came?", "The Compact. Corrand. The Free. The Thawborn. Your friends."), k("Hold the way back.", "Hold the way back for us.", "Always.")],
  ["Your friends wouldn't let us leave them behind. I think that's the best thing I've ever seen.", k("They're good friends.", "They're good friends.", "They're yours."), f("They just want the loot.", "They just want the loot.", "Ha. Liar.")],
  ["Twenty-four. Down the Throat. Lightkeeper... come back.", b("We'll come back.", "We'll come back.", "Go."), h("He doesn't.", "He doesn't come back. We do.", "Go.")],
], done: [
  [null, b("Look up.", "Look up.", "All the lights are going home."), k("We did it.", "We did it, Mira.", "You did. We held.", { fx: { regard: 3, gold: 10 } })],
] });
C('xt7', { likes: 'k', dislikes: 'h', offer: [
  [null, b("I'll stand with you.", "I'll stand with you.", "Thank you."), q('A vessel?', "A vessel? For his hunger?", "Like a lantern. It went dark."), h("We should have stopped them.", "We should have stopped them.", "With what?")],
  ["They never looked at my weapon. Like it wasn't there. Like we weren't.", k("We were there.", "We were there.", "We were."), b("They'll be back.", "They'll be back.", "Long after us.")],
], done: [
  [null, k("I'll come when it's lit.", "I'll come when it's lit.", "I'd like that.", { fx: { regard: 2, gold: 5 } }), b("Lots to do.", "Lots to do.", "Lots.")],
] });
C('zl1', { likes: 'k', dislikes: 'f', offer: [
  [null, b("East.", "East, then.", "East."), q('Something keeping it?', "Something's keeping the dark there?", "Something's eating the lights on their way home."), k("Your knee?", "How's your knee?", "Bad. I'm going anyway.")],
  ["I'd got as far as the foundations. I was happy for a week. A whole week.", k("You'll be happy again.", "You'll be happy again.", "...Promise?"), f("A week's a lot.", "A week's a lot, for us.", "It's a record.")],
], done: [
  [null, k("Of course I'll come.", "Of course I'll come.", "Of course you will."), b("Keep the lamp lit.", "Keep your lamp lit.", "Always.", gold(5))],
] });
