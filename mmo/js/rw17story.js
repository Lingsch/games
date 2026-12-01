// Build 17: the main story, rewritten. Every "kill ten of them", "collect six of their things" and "click four of those"
// in the story is now something with a shape: an escort, a stand, a break-in, a trail, a puzzle, a question to answer.
// One story moment in each land is a staged scene with a set fight and a choice.
import { rw } from './quest17.js';
const R = (id, t17, obj, text, done) => rw(id, { t17, ...obj }, { text, done: done ? [done] : undefined });
const SC = (id, beats, fight, choice, text, done, extra = {}) => rw(id, { t17: 'scene', n: 1, beats, fight, choice, ...extra }, { text, done: done ? [done] : undefined });

// ---------- the Vale ----------
R('m1', 'investigate', { n: 3, culprit: 2, suspects: [{ name: 'Brother Linus', role: 'a travelling preacher' }, { name: 'Haskett the carter', role: 'a carter' }, { name: 'Dace Morrow', role: 'a gravedigger from Little Hollin' }], clues: ['The grave was dug from above, with a shovel. Not clawed. Someone wanted it to look clawed.', 'A notch in the coffin lid from a chipped blade. Gravediggers keep the same shovel for twenty years.', 'Narrow cart wheels in the mud. Little Hollin carts its dead on narrow wheels.'] },
  "You! You've got a weapon. I'm Wick. I dig the graves for {town}. Somebody dug one back up last night, and I'd like to know who before they do it again. Look at the grave. Look properly.",
  "A cart and a shovel. So it wasn't the dead. That's something. I think that's something.");
R('m4', 'disguise', { n: 1, thing: 'A brigand coat that smells of road', goal: 'The muddy shovel', verb: 'Take the shovel' },
  "The Kingsroad brigands have been taking odd jobs. If someone's hiring grave robbers, the tools will be in their camp. Wear one of their coats; they don't look at faces, only at coats.",
  "A grave-muddied shovel, out of their own camp. Now they can't say they don't know anything.");
R('m5', 'track', { n: 7, quarry: 'The Bagman', say1: "Who sent you? Nobody sends anyone for me." },
  "Whoever hired the diggers had to pay them. Somebody carried the money out to that camp, and somebody that careful walks the same path every time. Find his path. Find him.",
  "Bone coins. Stamped with a skull. Nobody mints money out of bone unless they've got a lot of bone.");
SC('m6', [{ who: 'maren', text: 'Pale robes, west of the Kingsroad. Singing.' }, { who: null, text: 'They stand in a ring round an open grave and sing to it. The grave answers.' }, { who: 'maren', text: "That's not a hymn. That's a summoning." }],
  { name: 'Choir Precentor Ashby', say: 'Sing with us. Everyone sings, in the end.' },
  { q: 'The Choir initiates throw down their robes and beg. What do you do with them?', opts: [{ t: 'Send them to the Watch.', k: 'watch', line: ['maren', 'The Watch will be thrilled. Paperwork.'] }, { t: 'Let them go, and tell them to warn the others.', k: 'free', line: ['maren', "Brave. Possibly stupid. We'll find out."] }] },
  "Scouts saw pale robes west of the Kingsroad, beyond the brigand camp on the road to Little Hollin. I want to see what they're singing to. Come with me.",
  "We have a name now. The Pale Choir. Names are a start.");
R('m11', 'defend', { n: 3, npc: { name: 'Corwin Ashlar', kind: 'priest' }, leader: 'Choir Cantor Velm' },
  "Pale robes outside my tower for a month. They creep past the windows as if I don't know what they are. Tonight they mean to come in. Stand with me at the door. I'm old, not deaf.",
  "They'll be back. They always come back. But not tonight, and not through my door.");
R('p12c', 'rescue', { n: 2, npc: { names: ['Tamsy, a novice', 'Brother Ennis'] } },
  "Pages from your mother's journal, torn out by the Choir. They made two of their own prisoners copy them out: they don't read. Get the copyists out and they'll tell you what the pages said.",
  "They remembered every word. Copyists do. Your mother wrote small and cross. That sounds like her.");
SC('q8', [{ who: 'maren', text: 'The Ossuary. The bodies go in here, and they do not come out.' }, { who: null, text: 'Bones stir on the shelves as you pass. Somewhere below, something counts them.' }, { who: 'maren', text: "Stay close. If I start singing, hit me." }],
  { name: 'The Ossuary Warden', mob: 'skeleton', say: 'Fifteen hundred and six. Fifteen hundred and seven.' },
  { q: 'The Warden falls. The shelves of bones go quiet. What do you take?', opts: [{ t: 'Nothing. Let them rest.', k: 'rest', line: ['maren', 'Good. The Law would say the same.'] }, { t: 'The Warden\'s ledger.', k: 'ledger', line: ['maren', 'Names and numbers. Someone has been counting the dead for a long time.'] }] },
  "The bodies are going to the Ossuary. Corwin said so, and the letter confirms it. I'm going in. I'd rather not go in alone.",
  "We've seen the Ossuary from the inside. I'll pray tonight. You should sleep.");
// ---------- the Saltreach Coast ----------
R('k2', 'turret', { n: 3, thing: 'the lighthouse ballista', leader: 'Drowned Lieutenant Corve' },
  "The drowned come up the rocks every night to put out the lamp. There's a ballista on the gallery. My keepers can't aim it. You can.",
  "The lamp's still lit. Ships saw it. That's the whole job, and you did it.");
R('k3', 'track', { n: 7, quarry: 'Wrecker Lamplighter Jessop', say1: 'The oil? I sold it. Twice.' },
  "The wreckers stole the lamp oil, and they'll use it to light false lamps on the rocks. One of them limps; follow the drips and the limp.",
  "Oil back in the tank and a wrecker who won't be lighting anything for a while. Good.");
SC('k7', [{ who: 'brannagh', text: 'Salt circles on the cliff. Tide-Sworn.' }, { who: null, text: 'They chant the sea up the cliff. It climbs, wave by wave, toward the lamp.' }, { who: 'brannagh', text: "If the sea reaches the lamp, the coast goes dark for a hundred miles." }],
  { name: 'Tide-Mother Orra', say: 'The sea was here first. The sea will be here last.' },
  { q: 'Orra lies on the wet rock, and the sea draws back. The salt circle is still there.', opts: [{ t: 'Break the circle.', k: 'break', line: ['brannagh', 'Good. Kick it into the sea where it came from.'] }, { t: 'Leave it, and watch who comes to tend it.', k: 'watch', line: ['brannagh', "Clever. I'll put a keeper on it."] }] },
  "Tide-Sworn on the cliffs. They're calling the sea up to the lamp. Come with me and we'll stop the singing.",
  "The sea went back where it belongs. I'll believe it's staying there when I see a week of it.");
// ---------- the Blighted Wastes ----------
R('w2', 'defend', { n: 4, npc: { name: 'The Marshal\'s standard-bearer', kind: 'guard' }, leader: 'Bonewarden Krell' },
  "The March holds because the standard stands. The Vharosi know that. They'll come for the banner, wave after wave. Hold it with the bearer until dawn.",
  "The standard's still up. The men saw it at dawn. That's worth a hundred dead Bonewardens.");
R('w4', 'escort', { n: 1, npc: { name: 'Lamp-girl Ottie', kind: 'villager2' }, say0: "Mother Hesper says the lost ones follow the light home. I'm the light. I'm also scared.", say2: "They followed. Did you see? They followed me home." },
  "The shades of the Wastes are our dead, lost and angry. They follow a lamp, if a brave enough child carries it. Walk with Ottie. Don't let anything put her lamp out.",
  "Twelve shades came home behind that girl. Twelve. Go and buy her a cake.");
SC('w6', [{ who: 'vael', text: 'The Black Legion. Knights, crossbows, the Deathsworn behind them.' }, { who: null, text: 'They march out of the dust in good order. Too good. Dead men keep step perfectly.' }, { who: 'vael', text: 'This is the last march. Theirs or ours.' }],
  { name: 'Knight-Captain of the Black Legion', say: 'Kneel to the Gravelord, or lie down for him.' },
  { q: 'The Knight-Captain falls, and the Legion stops in its tracks. Vael looks at you.', opts: [{ t: 'Burn the dead where they stand.', k: 'burn', line: ['vael', "Fire, then. The Law says the dead stay dead."] }, { t: 'Bury them properly, with names if we can find them.', k: 'bury', line: ['vael', "They were men once. All right. Names."] }] },
  "The Black Legion is marching on the Refuge. I'm meeting them in the open. Be at my side when the dust clears.",
  "We held. The Legion broke. I'll write to the King. He won't read it, but I'll write.");
// ---------- the Ironbark Weald ----------
R('rv3', 'stealth', { n: 1, goal: 'The Choir\'s map of our woods', verb: 'Take the map' },
  "The Pale Choir. Human grave-robbers who sing over their work. They've brought shovels into our woods, and a map. Get the map. Don't let them see you; we want them to wonder.",
  "Every barrow in the Weald, marked in red. They know exactly where our dead lie. Now so do we.");
R('rv4', 'investigate', { n: 3, culprit: 1, suspects: [{ name: 'Tarn the Trader', role: 'a human trader' }, { name: 'Brother Selk', role: 'a Choir seeker' }, { name: 'Mossjaw', role: 'a Varr outcast' }], clues: ['The coins are stamped with a skull, and the die was cut by a trained hand.', 'They smell of lamp oil and incense: a temple smell.', 'One coin has a name scratched on the back. Selk.'] },
  "The seekers carry coins made of bone. Bone coins, cub, stamped with a skull. Find out who's paying them. Look at the coins, ask around, then tell me a name.",
  "A name. Now we know who to watch.");
R('rv5', 'rescue', { n: 2, npc: { names: ['A Varr cub', 'Young Brannet'] } },
  "The poachers camp in the East Woods. They hunt our deer, our wolves, and when they think nobody's watching, our cubs. Two of ours are in their cages. Bring them home.",
  "Both home. Their mothers have stopped shouting at me. Thank you.");
// ---------- the Kilnlands ----------
R('kg1', 'build', { n: 3, thing: 'the cooling vent', doneKind: 'beacon14' },
  "Newly cracked? Take a moment. The noise is a lot at first. The cinderlings are clogging the cooling vent. Clear it and help me prop it open; they'll fight you for the heat.",
  "Cool air. Feel that? That's the first thing every Grael should feel. Welcome.");
R('kg4', 'disguise', { n: 1, thing: 'A smith\'s apron, stamped with bone', goal: 'A bone sigil and its mould', verb: 'Take the mould' },
  "The sigils on the golems' chests are carved bone. Somebody's making them. There's a smithy in the slag; wear their apron and walk in like you work there. Bring me the mould.",
  "With the mould, Kesh can read the forge-marks. Somebody very old taught them this.");
R('kg5', 'sabotage', { n: 3, thing: 'Crates of golem cores' },
  "The scavengers crack sleeping golems open for their cores and sell them in the kingdoms. Now they're paid in bone, which means somebody's buying. Blow up their stock. All of it.",
  "No cores, no trade. They'll go hungry, then they'll go home. Good.");
// ---------- the Hushmoor ----------
R('hs1', 'useitem', { n: 4, item: 'a lamp-taper', verb: 'Light the lamp', kind: 'beacon14', thing: 'A drowned lamp' },
  "You're awake. Give your eyes a moment. Lanternrest's lamps went out in the storm and the bogwights love the dark. Take a taper. Light four. Stay in the light.",
  "Four lamps. The bogwights hate it. You'll like it here, once you've stopped being frightened.");
R('hs3', 'escort', { n: 1, npc: { name: 'Mother Noll', kind: 'villager1' }, say0: "I'll call them by name. If they turn, don't let them hurt me. Don't hurt them either, if you can help it.", say2: "Some of them heard me. Some of them looked up. That's more than last week." },
  "We tried to bring the Lost home. They attacked us. Their eyes had gone dark. I'm going out to call them by name. Walk with me.",
  "We'll bring them home one at a time, if that's what it takes.");
SC('hs4', [{ who: 'wend', text: 'Listen. That song. We hear it in our sleep.' }, { who: null, text: 'In the reeds, a ring of pale robes. They sing, and the Lost come shambling to them.' }, { who: 'wend', text: 'They\'re calling our people out of the bog. Calling them away.' }],
  { name: 'Choir Caller Mabry', say: 'They are ours. They were always ours.' },
  { q: 'The Caller falls, and the Lost stand still in the reeds, listening to nothing.', opts: [{ t: 'Sing them something else.', k: 'sing', line: ['wend', 'You can sing? ...You can\'t sing. But they\'re listening.'] }, { t: 'Lead them back to Lanternrest.', k: 'lead', line: ['wend', 'Slowly. They\'re frightened.'] }] },
  "The Lost aren't going alone. There are humans in the reeds, in pale robes, singing. The same song we hear in our sleep. Come and see.",
  "No more song tonight. I'll sleep, I think. For the first time in weeks.");
R('hs5', 'persuade', { n: 1, npc: { name: 'Witchfinder-Sergeant Pryce', kind: 'guard' }, say0: "We've a warrant for every walking corpse in this bog. You among them, by the look of you." },
  "As if the Choir wasn't enough, the kingdoms have sent witchfinders. They've heard the Sallow walk at night. Talk them out of the bog before somebody burns.",
  "They've gone. With their warrant, and their fire. Thank you for not letting it start.");
// ---------- the Underdark ----------
R('dd2', 'escort', { n: 1, npc: { name: 'Trader Gulven', kind: 'villager0' }, say0: "If you're my guard, you're late. If you're a crawler, you're very polite.", say2: "Lowmarket! Tell the others the road's open. Tell them I'm a hero." },
  "Crawlers are ambushing caravans on the Lowmarket roads. The traders won't move without a guard. Gulven's brave, or broke; walk him through.",
  "One caravan through. The others will follow now they've heard. Good.");
R('dd4', 'sabotage', { n: 3, thing: 'Hollowborn water casks' },
  "The Hollowborn come up every night carrying water to drown the Lamp. They keep it in casks in the Warrens. Break the casks; let the Warrens have their water.",
  "Flooded their own camp. They'll be bailing for a week. That's a week the Lamp burns.");
// ---------- the Rimewild ----------
R('nn2', 'defend', { n: 3, npc: { name: 'Woodcutter Hrafn', kind: 'villager0' }, leader: 'The Starving Bear' },
  "The beasts around Hearthfrost are starving. The woodcutters can't reach the woodpile. Hrafn's going out anyway, because we're out of wood. Keep him alive while he chops.",
  "A cart of wood. The hall will be warm tonight. Hrafn says you swing an axe badly but a sword well.");
SC('nn4', [{ who: 'maelis', text: 'Kaldmark\'s army froze on that field a hundred years ago.' }, { who: null, text: 'The ice cracks, rank after rank. Frozen soldiers lift their heads. Their eyes are the colour of old snow.' }, { who: 'maelis', text: 'They\'re waiting for an order. Someone\'s about to give it.' }],
  { name: 'The Frozen Standard-Bearer', say: 'Kaldmark rises. The King comes home.' },
  { q: 'The Standard-Bearer falls. The frozen ranks wait for an order that doesn\'t come. His banner lies in the snow.', opts: [{ t: 'Burn the banner.', k: 'burn', line: ['maelis', "No banner, no order. Good."] }, { t: 'Take it to Jarl Sigrun.', k: 'keep', line: ['maelis', "She'll want to see it. She'll hate it, but she'll want to see it."] }] },
  "Kaldmark's army froze on that field a hundred years ago. Now the soldiers are walking. Something is giving them orders. Come and see who.",
  "Ulvhar's name, on a dead man's lips. Sigrun needs to hear this.");
R('nn5', 'disguise', { n: 1, thing: 'A Wintersworn fur and a bone torc', goal: 'Their prayer-roll', verb: 'Take the prayer-roll' },
  "The Wintersworn camp by the old tombs. They pray to King Ulvhar, who died a hundred years ago, and they say he answers. Wear a fur, walk in, and bring me what they pray from.",
  "A prayer-roll for a dead king, and a date. Twelve days. Twelve days to what?");
// ---------- the Kingdom of Corrand ----------
R('cc2', 'escort', { n: 1, npc: { name: 'Farmer Ebba', kind: 'villager1' }, say0: "Three days I've not reached my own field. Three days. The beets won't wait.", say2: "My field! Oh, it's half eaten. Well. Half's more than none." },
  "The Regent withdrew the field patrols. Now farmers can't reach their own crops without being attacked. Walk Ebba to her field. Then I'll talk to the Regent about patrols.",
  "One farmer reached one field. It's a start. The Regent can take it from here, if she ever looks up.");
R('cc4', 'persuade', { n: 1, npc: { name: 'Rebel Captain Hask', kind: 'bandit' }, say0: "The Crown sold our land to a choir of grave-singers. You want me to stop burning? Then tell me why." },
  "The Crown did sell Thornfield's land to the Choir. The rebels have every reason to be angry. Unfortunately, they're burning the wrong farms. Talk to their captain. Before I have to.",
  "He's stopped. For now. He wants the land back; so do I. Let's see who gets it first.");
SC('cc5', [{ who: 'rue', text: 'The plague in Blackwater isn\'t a plague, child.' }, { who: null, text: 'At midnight the dead of Blackwater rise from their beds and walk toward the palace. Pale singers walk beside them.' }, { who: 'rue', text: 'They\'re leading them. Somewhere under the palace.' }],
  { name: 'Choir Cantor of Blackwater', say: 'The Regent asked for an army. We are delivering it.' },
  { q: 'The Cantor falls. The walking dead stop in the street, swaying, waiting to be told.', opts: [{ t: 'Lead them back to their beds.', k: 'beds', line: ['rue', 'Back to bed, all of you. Gently.'] }, { t: 'Follow where they were going.', k: 'follow', line: ['rue', 'Under the palace, then. I was afraid of that.'] }] },
  "The plague in Blackwater isn't a plague, child. The dead get up at night and walk to the palace, and Choir singers walk with them. Stand in the street with me tonight.",
  "The Regent asked for an army. Now we know where she's getting it.");
// ---------- the sky ----------
R('yss1', 'build', { n: 3, thing: 'the mooring mast', doneKind: 'beacon14' },
  "Ammara calls this the Stormreach. The Halcyon's outer defences. We've got Gale's Rest, at least. Help raise a mooring mast so the fleet can tie up; the storm things will try to knock it down.",
  "A mast in the Stormreach. The fleet can come up now. You've given the Navy a harbour in the sky.");
R('yws1', 'defend', { n: 3, npc: { name: 'Warden Tallis', kind: 'guard' }, leader: 'A Thunderhead Elemental' },
  "Seventeen Wardens came up the lift. We've taken Thunderhead Watch, and now the storm's taking it back. Hold the watch with Tallis until the lift comes round again.",
  "The lift's up. Twelve more Wardens. The watch is ours now, properly.");
R('yss2', 'investigate', { n: 3, culprit: 1, suspects: [{ name: 'Outrider Calix', role: 'a Halcyon outrider' }, { name: 'Sun-Priest Avedo', role: 'a sun-priest' }, { name: 'Sailor Dun', role: 'a hollowed sailor' }], clues: ['A name-seal, cracked: someone broke it to forget.', 'A sun-priest\'s ash on the seal\'s cord.', 'The hollowed don\'t remember their own names. The seals still do. One seal is warm.'] },
  "Halcyon soldiers wear their names on seals, in case they forget. The hollowed still have them. Someone is taking the names. Read the seals and tell me who.",
  "A priest, taking names. The Starwrights don't need an army if they have names.");
R('ycs2', 'puzzle', { n: 4, thing: 'glass pillars', kind: 'wayshrine14', guardian: 'The Garden Warden' },
  "The Empress had glass guardians grown to patrol the Shelf. They answer to the pillars, if you play them in the right order. Play them; see what answers.",
  "The guardians stopped. They're waiting for an order now. Better than attacking us.");
R('yrs2', 'disguise', { n: 1, thing: 'A Starsworn robe', goal: 'The Lens-Field logbook', verb: 'Take the logbook' },
  "The Starsworn volunteered their names. They worship the Starwrights. They're guarding the Lens-Field, and the logbook of what the Lens saw. Wear a robe. Walk slow. Look devout.",
  "The Lens saw a ship. Coming. Not a Starwright ship. Something older.");
SC('yrw1', [{ who: 'oriel', text: 'Old Lens. The top of the sky. Nine of us made it.' }, { who: null, text: 'The great lens turns on its own. Moths of void-light gather in the glass, and something steps out of the starlight.' }, { who: 'oriel', text: "Whatever that is, it wants the Lens." }],
  { name: 'The Fallen Starlight', say: 'You are very small. You are very far from home.' },
  { q: 'The Fallen Starlight breaks into motes. The Lens is still turning.', opts: [{ t: 'Turn it toward the ground. Toward home.', k: 'home', line: ['oriel', "Toward home, then. They'll see it in Corrand."] }, { t: 'Turn it toward the stars, and look.', k: 'stars', line: ['oriel', "Look, then. I'm not brave enough."] }] },
  "The Wardens hold Old Lens now. Nineteen of us came up the Spire. Nine are here. Something comes out of the Lens at night. Stand with us.",
  "The top of the sky. We held it. I'll carve their names on the Lens, all nineteen.");
R('xt2', 'stealth', { n: 1, goal: 'A Starwright lens', verb: 'Take the lens' },
  "I escaped before the Starwrights could take my name. They watch through lenses. Steal one; don't let them see you; a Starwright who sees you remembers you.",
  "A Starwright lens. I can see what they see now. They're looking at us. They have been for a long time.");
// ---------- the Wound ----------
R('xw1', 'escort', { n: 1, npc: { name: 'Lamp-bearer Joss', kind: 'villager0' }, say0: "Captain says carry the lamp to the rim and plant it. Captain doesn't have to carry it.", say2: "Planted. Look at that. The Wound has a lamp at its edge." },
  "Welcome to Lampfall. Mira said to expect you. We plant a lamp on the rim every night. The things in the Wound don't like it. Walk Joss to the rim.",
  "A lamp on the edge of the Wound. Mira will be pleased. She worries.");
R('xw2', 'useitem', { n: 4, on: 'mob', item: 'a lamplighter\'s hood', verb: 'Hood it', doneText: 'Hooded' },
  "There's light trapped in the scales he shed, and in the things that eat them. Candles, hearth fires. I've seen eyes in one. Hood four of the creatures so the light can't get out, and I'll take it back.",
  "Four hoods full of stolen light. I'll let it out slowly. Some of it is people's.");
SC('xw4', [{ who: 'varga', text: 'The Upward Choir. Sitting on the rim, singing down.' }, { who: null, text: 'Every song, something below sings back. Every song, it climbs a little higher.' }, { who: 'varga', text: "Corrand holds the rim. Not them." }],
  { name: 'The Upward Precentor', say: 'He is coming up. Sing, or be sung.' },
  { q: 'The Precentor falls off the rim. The song below stops, then starts again, quieter.', opts: [{ t: 'Sing something back down.', k: 'sing', line: ['varga', "Corrand's marching song. Good choice. Loud."] }, { t: 'Listen to what it\'s singing.', k: 'listen', line: ['varga', 'Don\'t. Don\'t listen to it. That\'s how they started.'] }] },
  "The Upward Choir have set up along the eastern rim. They sit on the edge and sing down into the dark, and every night something sings back closer. Come and stop the song.",
  "The rim is Corrand's. I'll hold it.");
// ---------- the Lightless March ----------
R('xm1', 'build', { n: 3, thing: 'the candle-post', doneKind: 'beacon14' },
  "You came down the Candle Road. We used to light a candle-post every mile. The gloom ate them. Help me raise one. Just one. I'd like to see the road again.",
  "A candle on the Candle Road. Travellers will see it from the next post. When there is a next post.");
R('xm2', 'transform', { n: 3, form: 'bear', thing: 'A gloom-hide and a smear of tallow', verb: 'Put on the hide', overheard: ['"...the fat ones go to the deep pits. The deep pits are warm..."', '"...Nell. The candle-woman. She takes us. She makes us burn..."', '"...the Treant says leave the Road alone. The Treant is old..."'] },
  "The beasts are fat. I can render that into tallow. I need to know where they feed. Wear the hide, walk among them, listen. They talk. Everything down here talks.",
  "The deep pits. Warm. I'll set my traps there. You smell terrible, by the way.");
// ---------- the Frostcrown ----------
R('xf1', 'escort', { n: 1, npc: { name: 'Astrid of the Thawborn', kind: 'villager1' }, say0: "Keep your hands covered. The cold will take a finger before you notice.", say2: "The hot springs. Thawborn have slept here for a hundred years. Welcome." },
  "South, is it? The Thawborn camp is past the hulks and the wisps. I'll lead; you keep them off me.",
  "You made it. Most southerners don't. Warm your hands.");
R('xf2', 'disguise', { n: 1, thing: 'A tithe-taker\'s mask', goal: 'The ledger of prisoners', verb: 'Take the ledger' },
  "Your mother had cell nine when I escaped. The tithe-takers keep a ledger of every prisoner. Wear their mask. Walk into their post. Bring me the ledger; I want to know who's still alive.",
  "Cell nine. Still there. Still alive. Your mother is still alive.");
SC('xf4', [{ who: 'hallvard', text: 'The cells are under the Glass Glacier.' }, { who: null, text: 'The ice is clear as window glass. Below it, in the cells, shapes move. One of them looks up.' }, { who: 'hallvard', text: 'Cell nine. That\'s her. That\'s your mother.' }],
  { name: 'The Glacier\'s Keeper', mob: 'glacialhulk', say: 'No one leaves the Glacier. No one ever leaves.' },
  { q: 'The Keeper cracks and falls. Through the ice, your mother is watching you. You can\'t reach her yet.', opts: [{ t: 'Put your hand on the ice.', k: 'hand', line: ['hallvard', 'She saw. She knows you\'re coming.'] }, { t: 'Carve your name in the ice, so she knows.', k: 'name', line: ['hallvard', 'She\'ll read it every day until you come.'] }] },
  "The cells are under the Glass Glacier, and the glacier is crawling with things that keep it cold. Let's go and look through the ice. Just look, this time.",
  "We'll get her out. Not today. But we know where she is, and she knows we're coming.");
// ---------- the Throat of the World ----------
SC('xt1', [{ who: 'mira13', text: 'My hands have stopped shaking. I noticed it somewhere in the March.' }, { who: null, text: 'The Throat of the World opens below you: a wound so deep the dark has weather.' }, { who: 'mira13', text: 'He\'s down there. His body. Waiting.' }],
  { name: 'The Host of the One Beneath', say: 'We are his mouth. We are his hunger. Come closer.' },
  { q: 'The Host falls into the Throat. Far below, something huge turns over in its sleep.', opts: [{ t: 'Light a lamp at the edge.', k: 'lamp', line: ['mira13', "One lamp. He'll see it. Good. Let him see it."] }, { t: 'Go quietly. Don\'t wake him.', k: 'quiet', line: ['mira13', "Quietly, then. We'll wake him when we're ready."] }] },
  "The Throat of the World. Mira's waiting at the edge. She wants you there when she looks down.",
  "We've looked into the Throat. It looked back. I'm still standing.");
// ---------- the Lampless Reach ----------
R('zl2', 'puzzle', { n: 4, thing: 'wayshrines' },
  "This was a lamplighters' post, once. The First Lamp, they called it. The wayshrines along the old road were lit in an order; light them out of order and they stay dark. Find the order.",
  "The First Lamp's shrines, lit. I can see them from here, all down the road. Like the old days.");
R('zl4', 'defend', { n: 4, npc: { name: 'Dov Blind-Eye', kind: 'villager0' }, leader: 'The Eyeless Alpha' },
  "Lamplighters, are you? You're the first people up that road in a month who weren't hungry. Things come for my lamp every night. Stand with me at the door tonight; that's my price for directions.",
  "Morning. I can't see it, but I can feel it. Ask your questions, then.");
SC('zl5', [{ who: 'marrow14', text: 'The First Lamp\'s shrines are lit. Like stars come down.' }, { who: null, text: 'At the last shrine, something waits in the dark beyond the light, and it is very big.' }, { who: 'marrow14', text: 'It\'s been waiting for the shrines. It wants the light.' }],
  { name: 'The Lamp-Eater', mob: 'unlit', say: 'Light. At last. Light.' },
  { q: 'The Lamp-Eater falls. Brother Marrow kneels at the shrine.', opts: [{ t: 'Pray with him.', k: 'pray', line: ['marrow14', 'Every shrine a promise. Thank you, friend.'] }, { t: 'Keep watch while he prays.', k: 'watch', line: ['marrow14', 'Someone always has to keep watch. Thank you, friend.'] }] },
  "The First Lamp's shrines are lit. I saw them from here. Every shrine is a promise to keep it lit. Come and keep one with me.",
  "Every shrine a promise. We've kept one. That's how it starts.");
R('zl6', 'investigate', { n: 3, culprit: 0, solved: 'It fits. Every clue points back at the light.', wrongText: 'It doesn\'t fit. Something else is feeding them, and you\'ve guessed.', suspects: [{ name: 'The lamps themselves', role: 'the light' }, { name: 'The Covenant', role: 'the Dusk-Heralds' }, { name: 'Something in the dark', role: 'the Unlit' }], clues: ['The swollen ones all fed at a lit shrine.', 'Their glands glow the same colour as lamp-flame.', 'Nothing grows like this in the dark. It needs light to grow.'] },
  "Something's wrong. The things near the shrines you lit are bigger. Faster. Glowing. Look at them, look at the shrines, and tell me what's doing it.",
  "The light. Our light is feeding them. That's the worst news I've had all year.");
// ---------- the Dusk Hollows ----------
R('zh1', 'escort', { n: 1, npc: { name: 'Diver Pell', kind: 'villager0' }, say0: "Breathe slow. Breathe slow. I always forget to breathe slow.", say2: "The bell! Air! Real air!" },
  "Lamplighters. Underwater. Oona said you'd come, and that you were stubborn. Pell's lost his nerve out on the shelf. Bring him back to the bell, and keep the anglers off him.",
  "Pell's back, breathing slow. Stubborn's a good thing, down here.");
R('zh3', 'stealth', { n: 1, goal: 'The Woman in Black\'s orders', verb: 'Take the orders' },
  "The Covenant are camped on the Deep Shelf, in brass diving suits we used to own. A woman in black leads them. I want her orders. She can't know we have them.",
  "Orders, signed V. Somebody called V knows where the Lamp is, and wants it.");
// ---------- Starfall ----------
R('zs1', 'track', { n: 7, quarry: 'The Hunter Drone', say1: null },
  "Mira said a star fell, and that you'd want someone who'd met its owners. Drones are coming out of the crater and going somewhere. Follow one.",
  "It was carrying a map. Of us. Of every lamp we've lit.");
SC('zs2', [{ who: 'hollis14', text: 'Corrand sent me to find out what it is. I take things apart.' }, { who: null, text: 'The wreckage hums. A panel slides open. Something inside is still awake.' }, { who: 'hollis14', text: 'Don\'t touch anything. I\'m going to touch everything.' }],
  { name: 'The Wreck\'s Last Guardian', mob: 'hunterdrone', say: 'SALVAGE IS NOT AUTHORISED.' },
  { q: 'The guardian sparks and dies. Inside the wreck, a sealed core, still warm.', opts: [{ t: 'Give the core to Hollis.', k: 'hollis', line: ['hollis14', 'Oh. Oh, look at it. I need a bigger workshop.'] }, { t: 'Send it to Mira.', k: 'mira', line: ['hollis14', 'Fair. She\'ll want to know. But I get to look first.'] }] },
  "Corrand sent me to find out what it is. I'm an engineer. I find out what things are by taking them apart. Come and watch my back while I take it apart.",
  "It's a lamp. A ship-lamp. Someone built a ship to carry a lamp across the stars. Why?");
R('zs3', 'investigate', { n: 3, culprit: 1, solved: 'It fits. Not the makers. Something that eats makers.', wrongText: 'It doesn\'t fit, and you know it. You\'ve guessed.', suspects: [{ name: 'The Starwrights', role: 'the makers' }, { name: 'The Star-Eaters', role: 'something older' }, { name: 'The Covenant', role: 'their faithful' }], clues: ['The tooth is old. Older than any Starwright metal.', 'It bites through Starwright plating like bread.', 'The Covenant pray to "the makers". The makers would never have built this.'] },
  "The Covenant call it the makers. I've stood in a room with the makers. That's not them. Look at what it left behind and tell me what it is.",
  "Star-Eaters. Older than the Starwrights. And the Covenant have been praying to them by mistake.");
// ---------- the Makers' Forge ----------
R('zf3', 'puzzle', { n: 4, thing: 'forge consoles', kind: 'console14', litKind: 'wayshrinelit14', guardian: 'The Forge\'s Watchman' },
  "The consoles tell you what the Forge has made, if you wake them in the order they were built. Ten thousand years of it. Wake them and tell me what's at the bottom.",
  "Lamps. All of it. Every one of them, lamps. They built the whole Forge to make light.");
R('zg3', 'defend', { n: 4, npc: { name: 'The Last Wick', kind: 'guard' }, leader: 'Dusk-Herald Morwen' },
  "The Legion holds the Last Wick. Barely. The whole Covenant is camped between us and the Lamp, singing. Tonight they come for the Wick. Hold it with us.",
  "The Wick burns. The Covenant pulled back. We hold. We hold.");
R('zo2', 'puzzle', { n: 4, thing: 'lenses', kind: 'lens16', litKind: 'wayshrinelit14' },
  "We set lenses all over the mountain, so the great glass could see from many places at once. The Dimmed have turned them. They must be set back in order, or the glass sees nothing.",
  "The great glass can see again. It is looking at the moon. It does not like what it sees.");
SC('zw1', [{ who: 'seventh14', text: 'We are on the moon. I have not been here in ten thousand years.' }, { who: null, text: 'Footprints, perfectly preserved in the dust. Small ones. Dreamlings stir in the craters.' }, { who: 'seventh14', text: 'It has not been dusted. Something has been walking.' }],
  { name: 'The Moondust Colossus', mob: 'moongolem', say: null },
  { q: 'The Colossus crumbles to dust. The footprints lead on, toward a light on the horizon.', opts: [{ t: 'Follow them now.', k: 'follow', line: ['seventh14', 'Now. Yes. Before the dust settles.'] }, { t: 'Mark the way and go back for the others.', k: 'mark', line: ['seventh14', 'Sensible. I will wait. I am good at waiting.'] }] },
  "We are on the moon. It has not been dusted. Walk with me; I want to see who left these footprints.",
  "Someone has been walking on the moon. Recently. With small feet.");
// ---------- the Great Lamp ----------
SC('zg1', [{ who: 'mira14', text: 'You came. Of course you came.' }, { who: null, text: 'The road ends at the Great Lamp. The Covenant\'s heralds stand in a ring around its foot, and the moths come down like snow.' }, { who: 'mira14', text: 'The end of the road. Let\'s end it properly.' }],
  { name: 'Dusk-Herald Ilvane', say: 'The Lamp goes dark tonight. The makers are watching.' },
  { q: 'Ilvane falls. The heralds scatter. Mira looks up at the Great Lamp.', opts: [{ t: 'Light it together.', k: 'together', line: ['mira14', 'Together, then. Hold the taper with me.'] }, { t: 'Let Mira light it alone.', k: 'mira', line: ['mira14', 'Me? ...All right. All right. Watch.'] }] },
  "I walked here from the Reach with Hesk and Pip and a cart of lamps. The Covenant is at the Great Lamp's foot. Stand with me at the end of the road.",
  "The end of the road. And the Lamp still burns.");
R('zg2', 'useitem', { n: 5, item: 'a keeper\'s taper', verb: 'Relight it', kind: 'streetlampout16', doneKind: 'streetlamp16', thing: 'A keeper\'s lamp, snuffed' },
  "The keepers kept small lamps round the foot of the Great Lamp. One each. The Covenant snuffed them all on the night they came. Relight them; the keepers who are left will see them and come home.",
  "Five keepers came back. Five. They saw their lamps lit.");
// ---------- Corrandel by Night ----------
R('zc2', 'escort', { n: 1, npc: { name: 'Tobin Wick', kind: 'villager0' }, say0: "They follow me round and put them out behind me. Walk behind me. Put them out first.", say2: "The whole lower street! Lit! I could cry. I won't. I might." },
  "I can't do them all any more. The lamp-thieves follow me round and put them out behind me. Walk my round with me tonight and keep them off.",
  "The whole lower city's lit. First time in a month. Tobin's going to be insufferable.");
R('zc4', 'disguise', { n: 1, thing: 'A Dimmed snuffer\'s grey hood', goal: 'Their sermon-book', verb: 'Take the sermon-book' },
  "You want to know why they snuff the lamps? Read their sermons. The snuffers keep a book. Wear their grey and walk into their meeting; nobody looks at a snuffer's face.",
  "\"The light is a debt. Every flame is borrowed. The lender is coming to collect.\" That's not a sermon. That's a bill.");
R('zc7', 'investigate', { n: 3, culprit: 1, tag: 'oilcask', suspects: [{ name: 'Harbourmaster Quell', role: 'the harbour' }, { name: 'The Regent\'s steward', role: 'the palace' }, { name: 'Captain Vey', role: 'a ship captain' }], clues: ['The casks are stencilled for the palace cellars.', 'The palace cellars don\'t burn oil. The palace has had gas for years.', 'The steward signs for every cask himself.'] },
  "The casks have stencils on. Destinations. I used to paint them. Look at them. Somebody in this city is buying all the oil, and it isn't for lamps.",
  "The palace. The Regent's own steward. All the oil in Corrandel, going under the palace.");
// ---------- the Ember Isles ----------
R('ze2', 'puzzle', { n: 4, thing: 'fire-pits', tag: 'flame', kind: 'flame16', litKind: 'flame16' },
  "When they can't carry a fire off, they smother it. But a fire ten thousand years old doesn't die; it sleeps. Wake the pits in the order they were first lit. The old songs say which.",
  "Rekindled. All of them. Listen. You can hear them breathing.");
R('ze3', 'turret', { n: 3, thing: 'the harbour bombard', leader: 'Fire-Taker Captain Skarr' },
  "They land on the Black Sands every night and walk up to the fire-pits like they own them. There's an old bombard on the harbour wall. I'd fire it, but I'm one-armed and it's two-handed.",
  "They didn't land tonight. They saw the bombard and turned round. Ha!");
SC('ze4', [{ who: 'kettle16', text: 'Gran marked the tide every night on the lighthouse stones. So do I.' }, { who: null, text: 'The marks climb. Every night a little higher. Tonight the sea is at the lighthouse door.' }, { who: 'kettle16', text: 'It\'s not rising. Something\'s pulling it.' }],
  { name: 'The Drowned Tide-Caller', mob: 'dimmedsailor', say: 'The moon pulls. We help.' },
  { q: 'The Tide-Caller drowns in his own tide. The sea stops at the step. Kettle stares at it.', opts: [{ t: 'Tell her she was right.', k: 'right', line: ['kettle16', "I was right? I was right. I'm fourteen and I was right."] }, { t: 'Mark tonight\'s tide on the stone with her.', k: 'mark', line: ['kettle16', "Here. Gran's chalk. Draw it level."] }] },
  "I mark the tide every night on the lighthouse stones. Gran did. Tonight it's at the door. I'm fourteen. I'm not wrong. Come and see.",
  "The moon. It's the moon pulling the sea. And somebody helping.");
R('ze7', 'track', { n: 7, quarry: 'Fire-Taker Ossa', say1: 'You can\'t have it back. It\'s already gone.' },
  "They carry the fire off in iron pots with a mark on the lid. I've seen it from the lighthouse with Gran's glass. One of them goes the same way every night. Follow the scorch marks.",
  "The mark on the lid is an eye. A closed eye. I've seen it before. On the moon.");
// ---------- the Night Market ----------
R('zn3', 'persuade', { n: 1, npc: { name: 'Debt-Collector Varn', kind: 'bandit2' }, say0: "Luma owes. Everyone owes. I collect. That's the whole of the story." },
  "I owe the Broker. Everyone does. The collectors take a lamp every night against my notes. Talk to Varn. Talk him out of my lamps, or out of the Market.",
  "My lamps stay. He'll be back next month, but next month is next month.");
R('zn4', 'puzzle', { n: 4, thing: 'moth-shrines', tag: 'mothshrine', kind: 'wayshrine14' },
  "You want to know us, child of the day. Then know the Mother Who Dreams. Visit her shrines in the order of her dreaming: you'll find it written on the first.",
  "Now you know her. She dreams of light, and fears the day she'll wake.");
R('zn7', 'disguise', { n: 1, thing: 'A buyer\'s grey cloak and an oil-ring', goal: 'The bills of sale', verb: 'Take the bills' },
  "The Dimmed buy here. They pay in Corrandel's oil, and carry their bills of sale. Wear a buyer's cloak and an oil-ring and walk into their stall like a customer.",
  "Fire, oil, and moth-silk. Delivered to the mountain. Whatever's on that mountain is building something.");
// ---------- the Giants' Steppe ----------
R('zp2', 'escort', { n: 1, npc: { name: 'The herd-calf Mumble', kind: 'hillbeast16' }, say0: '*a long, unhappy moo*', say2: '*a long, happy moo*' },
  "The herd is frightened. Wolves follow it. Harpies fly over it. One calf strayed out to the wolves. Bring it back. The herd will follow a calf home.",
  "The calf is home, and the herd has stopped running. Oggur says you are a good herder. That is a compliment.");
R('zp3', 'sabotage', { n: 3, thing: 'Dimmed fire-wagons' },
  "The Dimmed run wagons up the road every night, west, toward the mountain, with fire in them. My people won't go near. Break the wagons' axles and burn the rest.",
  "No fire goes west tonight. My riders will watch the road from now on.");
SC('zp4', [{ who: 'haldra16', text: 'You want to know why we sing. Listen.' }, { who: null, text: 'The song-stones hum as Haldra sings. Out on the Steppe, the giants\' bones answer.' }, { who: 'haldra16', text: 'The cold song. It keeps something asleep. Something is waking.' }],
  { name: 'The Bone-Walker', mob: 'giant16', say: null },
  { q: 'The Bone-Walker falls back into the grass. Haldra is out of breath.', opts: [{ t: 'Learn the cold song.', k: 'learn', line: ['haldra16', "You'll sing it badly. Sing it anyway."] }, { t: 'Promise to come back when she needs you.', k: 'promise', line: ['haldra16', "Giants keep promises. I'll hold you to it."] }] },
  "You want to know why we sing. Come to the stones tonight and listen. Bring your weapon.",
  "Now you know the cold song, or most of it. The rest you'll learn when you need it.");
R('zp7', 'rescue', { n: 2, npc: { names: ['A burned calf', 'A frightened calf'] } },
  "The drovers tie fire-pots to the calves and drive them west. Two calves are penned at their camp. Get them out before the pots go on.",
  "Two calves home. Their mothers know. Listen to them.");
// ---------- the Observatory of the Seven ----------
R('zo4', 'investigate', { n: 3, culprit: 2, tag: 'starlog', suspects: [{ name: 'The Seven', role: 'the watchers' }, { name: 'The moon', role: 'what they watched' }, { name: 'The Dimmed Matron', role: 'who came after' }], clues: ['The plates record the moon a little closer every night.', 'Ten thousand years of entries, then one line: "It is listening."', 'The last plate is newer than the rest, and signed by a woman.'] },
  "There are plates round the base of the tower. Brass. One line a night, for ten thousand years. Read them, and tell me who wrote the last one.",
  "The Matron. She came here. She read the plates. She read them and she understood, and it didn't stop her.");
R('zo7', 'stealth', { n: 1, goal: 'The Matron\'s letters', verb: 'Take the letters' },
  "The Kindlers carry her letters, the Matron's. Every Kindler gets one. I had one. I burned it. Their bundle is kept in their camp. Get it unseen; if they know we have it, she'll change everything.",
  "She signs them Vesper. Vesper. She was one of the Seven's own.");
R('zv4', 'useitem', { n: 4, on: 'mob', item: 'a jar of star-salt', verb: 'Salt it', doneText: 'Salted' },
  "Every night, things fall. Burning. Where they land, grubs crawl out. Salt four of them; the salt keeps them whole for me to read.",
  "Four grubs, salted. They're not from the moon. They're from inside it.");
R('zw3', 'track', { n: 7, quarry: 'Vesper\'s Shadow', say1: 'She asked me to tell you: go home.' },
  "Somebody has to measure the moon from the moon. Follow Vesper's footprints. A thousand years old, or a thousand minutes. I can't tell.",
  "A thousand minutes. She's here. She's on the moon, right now.");
// ---------- the Cracked Vale ----------
R('zv2', 'escort', { n: 1, npc: { name: 'Reeve Marta Hollin', kind: 'villager1' }, say0: "Hollin's in the crack now. Most of it. I need to see it. Walk me to the edge.", say2: "There's the church spire. That's all that's left above the crack. The spire." },
  "Lamplighters. Mira said you'd come. I'm Marta. I was reeve of Hollin. Hollin's in the crack now. I want to look at it, once, before I go. Walk me there.",
  "I've seen it. I can go now. I'll take my people south.");
SC('zv3', [{ who: 'marta15', text: 'The wolves went strange when the moon came close.' }, { who: null, text: 'Silver eyes in the dark. The wolves don\'t eat what they kill any more. They carry it to the crack and drop it in.' }, { who: 'marta15', text: 'They\'re feeding something down there.' }],
  { name: 'The Silver-Eyed Alpha', mob: 'moonwolf', say: null },
  { q: 'The Alpha falls. Down the crack, something stops chewing.', opts: [{ t: 'Throw a lamp down.', k: 'lamp', line: ['marta15', 'Light, going down. Something down there flinched.'] }, { t: 'Leave it in the dark.', k: 'dark', line: ['marta15', "Maybe that's kinder. To us."] }] },
  "The wolves went strange when the moon came close. Silver in their eyes. They don't eat what they kill any more. Come and see where they take it.",
  "Something in the crack is eating. We'll have to go down eventually.");
// ---------- the Hatchery ----------
R('zt2', 'sabotage', { n: 3, thing: 'Clutches of silver eggs' },
  "The eggs are everywhere. Silver. Warm. They hatch when anything comes close. Blasting powder's the only thing they're afraid of. Plant it and run.",
  "Three clutches gone. The ground's colder already.");
R('zt3', 'build', { n: 3, thing: 'the mine-cart track', doneKind: 'site17' },
  "The grubs tip the carts, looking for warm. The track's in pieces. Help me relay it while they come at us; the mine runs again when the track does.",
  "The carts are running. The mine's running. The grubs are sulking.");
// ---------- the Moonfall Road ----------
R('zm1', 'escort', { n: 1, npc: { name: 'Pilgrim Ambrose', kind: 'priest' }, say0: "Forty of us set out. I'm the first. Lead on, lamplighter.", say2: "Safe. Mother Abigail's door. I'll go back for the others." },
  "Lamplighters. We heard. Come in. Rest. Then go back out and clear the road, because forty more pilgrims are trying to reach us. Bring Ambrose in first; the others will follow him.",
  "Ambrose is in. He's gone back for the others, the fool. Go with him next time.");
R('zm2', 'sabotage', { n: 3, thing: 'Beam-tower mirrors', tag: 'mirror' },
  "Every tower's got a mirror. Every mirror throws light at the moon. There's a pin at the back; pull it and the mirror falls. Pull three and run.",
  "Three towers dark. The moon dimmed. I swear it did.");
// ---------- the Shell ----------
SC('zk1', [{ who: 'mira14', text: 'A piece of the moon. Fell out of the sky. We\'ve camped on it.' }, { who: null, text: 'The Shell pulses underfoot. Weavers crawl out of the cracks and spin silver over the tents.' }, { who: 'mira14', text: 'It knows we\'re here. It\'s trying to heal over us.' }],
  { name: 'The Shell\'s Antibody', mob: 'antibody15', say: null },
  { q: 'The Antibody bursts. The silver threads go slack. Mira looks at the cracks.', opts: [{ t: 'Burn the threads.', k: 'burn', line: ['mira14', 'Fire. Of course fire.'] }, { t: 'Leave them, and move the camp.', k: 'move', line: ['mira14', "We'll move. It can heal where we were."] }] },
  "A piece of the moon fell out of the sky, and we've camped on it. Hesk says it's the strangest place she's ever lived. Tonight it fights back. Stand with us.",
  "The camp holds. The Shell remembers us now. That might be good. It might not.");
R('zk2', 'useitem', { n: 4, item: 'a sample-flask', verb: 'Fill a flask', tag: 'silverpool', kind: 'cache14', thing: 'A silver pool' },
  "The Shell bleeds. Silver. Pools of it, east, warm. Bring me samples. I want to know if it burns. If it burns, we have lamps for a hundred years.",
  "It burns. Bright as anything. Mira's going to have to hear this.");
R('zk3', 'escort', { n: 1, npc: { name: 'Vesk the Shell-Diver', kind: 'villager0' }, say0: "I go down the cracks. You keep the soft things off me. Deal?", say2: "The bottom. See? Soft. All soft. It's alive in there." },
  "The Shell's cracked all over from the fall. The cracks go down into the soft. I go down them. Come with me and keep the things in there off my back.",
  "We went all the way down. Mira won't believe it. Tell her anyway.");

// ---------- Build 17: a staged scene in every land that didn't have one ----------
SC('rv1', [{ who: 'g', text: 'Kneel. Look at the ground, not at me. What do you see?' }, { who: null, text: 'Hoofprints, deep and splayed. Bark torn from a whole row of trees at shoulder height. Yours, not a boar\'s.' }, { who: 'g', text: 'That is the old tusker. He has killed two hunters. You will be the third, or you will be a hunter.' }],
  { name: 'Old Tusker', say: null },
  { q: 'The old boar lies in the bracken. The Varr say the first kill decides what kind of hunter you are.', opts: [{ t: 'Give thanks to it, the old way.', k: 'thanks', line: ['g', 'Good. The Weald heard you.'] }, { t: 'Take a tusk to remember it by.', k: 'tusk', line: ['g', 'Wear it. People will ask. Tell them the truth.'] }] },
  "Yrsa sent you? Then take your spear and come with me. A hunt starts with the ground, cub, not the spear.",
  "You read the ground, and you didn't run. That's a hunter. Welcome to the Weald.");
SC('kg3', [{ who: 'g', text: 'Listen. Iron feet. A lot of iron feet.' }, { who: null, text: 'Rustgolems come down the slag in a line, each with a white bone sigil burning on its chest.' }, { who: 'g', text: 'Somebody woke them and pointed them at Cinderhall. Stand at the gate with me. Not in front of me.' }],
  { name: 'The Rustgolem Foreman', say: 'CINDERHALL. IS. TO BE. UNMADE.' },
  { q: 'The Foreman falls in pieces. The bone sigil on its chest is still warm.', opts: [{ t: 'Smash the sigil.', k: 'smash', line: ['g', 'Good. Whoever made it can feel that, I hope.'] }, { t: 'Keep it, for Kesh to read.', k: 'keep', line: ['g', 'Kesh will read it. Kesh reads everything.'] }] },
  "They're heading for Cinderhall. Rustgolems, woken by somebody's hand. Come to the gate. I'm made of iron; you're not.",
  "Cinderhall stands. And every one of them carried a bone sigil.");
SC('dd5', [{ who: 'g', text: 'The Lamp flickered. They always come when it flickers.' }, { who: null, text: 'On the Starless Steps, something without a face climbs toward the light, and the dark climbs with it.' }, { who: 'g', text: 'Don\'t look where its face should be. Just hit it.' }],
  { name: 'The Faceless Climber', say: null },
  { q: 'The Climber unravels into the dark. Something of it is left on the step, still moving.', opts: [{ t: 'Catch it in a lamp-jar.', k: 'jar', line: ['g', 'Into the jar. Careful. Careful! Good.'] }, { t: 'Let the Lamp burn it away.', k: 'burn', line: ['g', 'Burn it, then. I\'ll learn from the ashes.'] }] },
  "Faceless things come up the Starless Steps whenever the Lamp flickers. It's flickering now. Come and stand on the steps with me.",
  "Whatever they are, they can be hurt. That's the first thing I've learned about them in ten years.");
SC('yss3', [{ who: 'g', text: 'That\'s his camp. Holm. My old captain.' }, { who: null, text: 'Deserters from the Resolute sit round a fire made of Navy crates. Holm stands when he sees you.' }, { who: 'g', text: 'He won\'t come quietly. He never did anything quietly.' }],
  { name: 'Deserter-Captain Holm', say: 'We\'re not going back down. Not ever.' },
  { q: 'Holm is on his knees. His crew have dropped their weapons.', opts: [{ t: 'Take them back to Gale\'s Rest in irons.', k: 'irons', line: ['g', 'Irons, then. He\'d have done the same to us.'] }, { t: 'Let them serve here, under the Navy again.', k: 'serve', line: ['g', 'A second chance. I hope he deserves it. I hope I do.'] }] },
  "You know the old Resolute? Half her crew deserted when she came down. Their captain's up here raiding our stores. I know where he camps. Come with me.",
  "Holm. I served under him. Up here, everyone forgets who they were. He remembered, at the end.");
SC('ycw1', [{ who: 'g', text: 'Two tents, me, and a crossbow. Oriel calls it Shardwatch.' }, { who: null, text: 'Across the Shelf, the glass things gather. Behind them, something taller, made of prisms, turns to look at the tents.' }, { who: 'g', text: 'That one\'s new. That one\'s coming for us.' }],
  { name: 'The Prism Matron', say: null },
  { q: 'The Prism Matron shatters. Her shards ring like bells as they fall.', opts: [{ t: 'Gather the shards for the Wardens.', k: 'shards', line: ['g', 'Bag them. Oriel will want to see these.'] }, { t: 'Leave them where they fell.', k: 'leave', line: ['g', 'Fine. They make a nice noise, at least.'] }] },
  "Oriel sent me ahead to hold the far edge of the Shelf. Something big is moving out there. Stand with me.",
  "Shardwatch holds. Two tents and a crossbow, and one less thing made of glass.");
SC('xm4', [{ who: 'g', text: 'They come to the edge of the firelight every night. My sisters.' }, { who: null, text: 'Pale women in dusk-grey stand where the light ends, calling children by name. Two children are already walking toward them.' }, { who: 'g', text: 'Get between them. Now.' }],
  { name: 'Sister Dusk, the Eldest', say: 'Come away, little ones. The dark is warm.' },
  { q: 'The Eldest falls. The two children stand blinking in the firelight, half asleep.', opts: [{ t: 'Carry them back to their beds.', k: 'beds', line: ['g', 'Gently. They won\'t remember. That\'s a mercy.'] }, { t: 'Wake them and tell them what happened.', k: 'wake', line: ['g', 'Hard. But they\'ll never walk to that voice again.'] }] },
  "My sisters come to the edge of the firelight every night and call the children by name. Sweetly. Tonight I'm not letting them. Come with me.",
  "They're asleep. My sisters will be back. So will we.");
SC('zh2', [{ who: 'g', text: 'The great clams. They only open for the old song.' }, { who: null, text: 'On the shelf, pearl-light glows inside the shells. Something long and toothed lies coiled around them, with a lamp of its own.' }, { who: 'g', text: 'The Angler Queen. She likes the pearls as much as we do.' }],
  { name: 'The Angler Queen', say: null },
  { q: 'The Angler Queen sinks into the dark. The clams open, one by one.', opts: [{ t: 'Take the pearls to the bell\'s lamps.', k: 'bell', line: ['g', 'The bell will be bright for a year.'] }, { t: 'Take one to Old Nhu.', k: 'nhu', line: ['g', 'She\'ll cry. She always cries. Go on.'] }] },
  "The bell's lamps run on pearl-light, from the great clams. Something's been guarding them lately. Something with teeth. Come down with me.",
  "Lamp-pearls. They'll glow for a year. Old Nhu cried, of course.");
SC('zf2', [{ who: 'g', text: 'UNIT NINE REPORTS. SPECIMENS ARE LOOSE.' }, { who: null, text: 'In the lower works, failed things the Forge made crawl out of their tanks. Two small units hang in cages, still working, still calm.' }, { who: 'g', text: 'UNITS ARE NOT TO BE CAGED. UNITS ARE TO BE WORKING.' }],
  { name: 'Specimen Prime', say: null },
  { q: 'Specimen Prime collapses. The other specimens shrink back into their tanks.', opts: [{ t: 'Seal the tanks.', k: 'seal', line: ['g', 'TANKS SEALED. UNIT NINE APPROVES.'] }, { t: 'Leave them. They didn\'t ask to be made.', k: 'leave', line: ['g', 'UNIT NINE DOES NOT UNDERSTAND. UNIT NINE WILL THINK ABOUT IT.'] }] },
  "UNIT NINE REPORTS. Specimens are loose in the lower works and two units are caged. Release the units.",
  "UNITS RETURNED. UNIT NINE IS... THE WORD IS GRATEFUL.");
SC('zc3', [{ who: 'g', text: 'The yard by the river. That\'s where the oil goes.' }, { who: null, text: 'Stolen casks stacked to the eaves. Snuffers in grey sit on them, counting.' }, { who: 'g', text: 'The Regent wants this quiet. I don\'t do quiet.' }],
  { name: 'Snuffer Foreman Grice', say: 'Every flame is borrowed. We are the collectors.' },
  { q: 'Grice is down. The yard is full of oil, and a torch is burning on the wall.', opts: [{ t: 'Burn the yard into the river.', k: 'burn', line: ['g', 'Loud. Good. The palace will hear it.'] }, { t: 'Give the oil back to the lamplighters.', k: 'give', line: ['g', 'Every lamp in the lower city, full. Tobin will cry.'] }] },
  "The lamp-thieves keep the oil they steal in a yard by the river. I'm going there tonight. Bring your loudest friend. That's you.",
  "No more stolen oil. The Regent will hear about it from the palace. Good.");
SC('zn2', [{ who: 'g', text: 'The Market has to owe you something before the Broker will see you.' }, { who: null, text: 'A shriek from the silk stalls. A cutpurse vaults a counter with a moth-lady\'s purse, and three of his friends close in behind him.' }, { who: 'g', text: 'There\'s your chance. Don\'t let it get away.' }],
  { name: 'Cutpurse Ilvo', say: 'It\'s not stealing if they don\'t notice.' },
  { q: 'Ilvo gives up the purse with very bad grace. The moth-lady is watching you.', opts: [{ t: 'Give the purse back, untouched.', k: 'back', line: ['g', 'The Market saw that. The Market owes you now.'] }, { t: 'Give it back, and let Ilvo go.', k: 'go', line: ['g', 'Generous. The Market notices that too.'] }] },
  "You want to meet the Broker. First, the Market has to owe you something. Stay close to the stalls tonight. Something will happen. It always does.",
  "The moth-lady's purse. The Market owes you a favour. That's currency here.");
SC('zo3', [{ who: 'g', text: 'The Stair. I light the lamps, they put them out.' }, { who: null, text: 'Halfway up, the zealots wait on the steps with snuffers, and one of them carries a Kindler\'s staff that burns black.' }, { who: 'g', text: 'They\'re not putting these out tonight.' }],
  { name: 'Kindler of the Stair', say: 'The Seven saw. The Seven chose dark.' },
  { q: 'The Kindler falls. Above you, every lamp on the Stair is still lit.', opts: [{ t: 'Light the last lamp at the top.', k: 'top', line: ['g', 'The whole Stair. Look at it.'] }, { t: 'Leave it dark, as a sign for Vesper.', k: 'sign', line: ['g', 'A dark lamp at the top. She\'ll know we were here.'] }] },
  "I've been up here a month, lighting lamps behind the zealots. Tonight they're waiting for me on the Stair. Walk up it with me.",
  "The Stair's lit, top to bottom. They'll put some out. I'll light them again.");
SC('zt1', [{ who: 'g', text: 'The ground\'s warm. Something hatches every night.' }, { who: null, text: 'At the mine-mouth, the silver shells split all at once, and the first thing out is much bigger than the rest.' }, { who: 'g', text: 'That\'s the first one. The mother of the rest, maybe. Hold the mine.' }],
  { name: 'The First Hatchling', say: null },
  { q: 'The First Hatchling dies at the mine-mouth. Its shell is still steaming.', opts: [{ t: 'Break the shell up for the forge.', k: 'forge', line: ['g', 'Moon-metal. My smiths will fight over it.'] }, { t: 'Bury it deep.', k: 'bury', line: ['g', 'Deep. Then nothing will smell it and come looking.'] }] },
  "From the Vale? Then you've seen them falling. They all land here. Something hatches every night and comes for the mine. Hold the mine-mouth with me.",
  "Dawn. The mine holds. My crew can work.");
SC('zm3', [{ who: 'g', text: 'The ones who look too long walk into the beams.' }, { who: null, text: 'Two sleepwalkers stand in a pillar of light, smiling, rising slowly off the road. Something bright waits above them.' }, { who: 'g', text: 'Pull them out. Whatever that is, don\'t let it have them.' }],
  { name: 'The Light Above', say: 'Up. Come up. It is so quiet up here.' },
  { q: 'The light breaks apart. The two sleepwalkers drop into the road, awake and furious.', opts: [{ t: 'Bring them to Mother Abigail.', k: 'abigail', line: ['g', 'Angry is better than smiling. Bring them in.'] }, { t: 'Blindfold them for the walk back.', k: 'blind', line: ['g', 'Sensible. Don\'t let them look up.'] }] },
  "Two of our pilgrims are standing in the beams now, asleep and smiling. Come and get them out before they go up.",
  "Awake, and angry about it. Good.");
