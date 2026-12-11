// Wayfarer: what people in the Far Lands know about the places of their own land (Build 11.9).
// Every far land has a chief town, a village or two, six wild places (one of them the way into the deep place),
// an odd thing somewhere in it, and four neighbours. Anyone in the land can now be asked about any of them: what it
// is, why to be careful of it, and what happened there. The answer depends on who is telling it. The ruler knows
// everything and says it like a ruler. People who work out in the country (hunters, shepherds, carters) have been
// to the wild places; people who keep records or graves know the history; people who keep a shop in town know the
// town, and only have the wild places second hand. Only those who travel know much about the next land over.
// And the answers change with what has happened: the trouble put down, the deep place cleared, a ravage at the door.
// No screen code here: it runs in node, so the checks can read every answer for every land.
// Written straight.
import { landAt } from './farscript.js';

const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pk = (a, ...k) => a[hashS(k.join('|')) % a.length];
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const low = s => s ? s[0].toLowerCase() + s.slice(1) : s;

// ---------- the country: what living in each kind of land is like ----------
// danger: why the wild is dangerous there (two each); old: the land's past; road: travel in it
export const ZL = {
  frost: { danger: ['The cold kills more people out there than anything with teeth. Do not be caught away from a fire after dark.', 'The ice looks thick until it is not. Test it with a pole, and keep off the dark patches.'], old: 'There were warm summers here once. The old people still talk about them, and nobody under forty believes them.', road: 'In winter you go by sled or not at all, and winter is most of the year.' },
  storm: { danger: ['The weather turns in an hour. A clear sky at noon means nothing by evening, and the wind will take you off the cliffs.', 'The wreckers put false lights on the headlands. If you see a lamp where no house should be, keep away from it.'], old: 'Every family on this coast has lost someone to the sea. The graveyards are half empty stones, for the ones it kept.', road: 'The cliff roads wash out every winter. Most people go by boat, when the sea allows it.' },
  isles: { danger: ['The tide comes in faster than you can walk. People get cut off on the sandbars and drown in sight of their own houses.', 'The reefs are sharp and the water over them is clear, so you think you can see the bottom. You cannot.'], old: 'There were more islands once. The sea took the low ones one at a time, and the people on them came here.', road: 'Nobody walks far here. You take a boat from island to island, and you pay the boatman before you get in.' },
  plains: { danger: ['There is nowhere to hide out there. Riders can see you from a mile off, and if they want you they will have you.', 'The grass fires come with the wind and they come faster than a horse. If you see smoke upwind, ride for water.'], old: 'The clans have ridden these plains since before there were towns. They still do not think much of towns.', road: 'Everyone rides. A man on foot out on the grass is either poor or lost, and the clans treat him as both.' },
  sands: { danger: ['The sun kills people who do not respect it. Travel at dawn and at dusk, and lie up in the shade at noon.', 'The dunes move. A road that was there last month can be under the sand this month, and the wells with it.'], old: 'There were kingdoms in this sand before the sand came. Their stones still come up when the wind shifts.', road: 'You travel from well to well. A guide who knows the wells is worth whatever he asks.' },
  canyon: { danger: ['The flash floods come down the canyons with no rain where you are. If the stream goes brown, climb.', 'There are men out there who would shoot you for your boots. The law does not reach far past the town.'], old: 'It was empty country until the strike. Then everyone came at once, and most of them are buried out there.', road: 'The trails follow the canyon floors, and the canyons were not made with travellers in mind.' },
  jungle: { danger: ['Everything out there wants to eat you, sting you or grow on you. Keep your skin covered and your boots on.', 'You can be ten paces off the path and not find it again. People have died lost within earshot of the town.'], old: 'There were cities under these trees. The jungle has had them for a thousand years, and it does not give things back.', road: 'The paths close up in a month if nobody cuts them. The river is the only road that stays open.' },
  river: { danger: ['The river is the life of this land, and it drowns more people than any war. Do not cross where you cannot see the bottom.', 'Officials own the river and they tax everything on it. Cross them and you will find out how much paper weighs.'], old: 'The empire on this river is older than any other in the world. It has had more dynasties than anyone can name.', road: 'Everything goes by barge. The tow-paths are the roads, and every lock has a toll.' },
  fen: { danger: ['Keep to the causeways. The mire looks like ground and it is not, and it does not give back what it takes.', 'Lights move about the fen at night. Do not follow them, whatever they look like.'], old: 'The fen people were here before anyone drained a field. They have outlasted everyone who tried.', road: 'The causeways shift. Ask the way every time, even if you went the same way yesterday.' },
  peaks: { danger: ['The mountain kills you slowly: the cold, the thin air, the fall. Rope yourself on the high paths.', 'Snow comes off the slopes without warning in the spring. Do not shout in the high valleys.'], old: 'The monasteries were built up here to be out of reach of the wars below. Mostly it worked.', road: 'The passes close in winter. If you are on the wrong side when they do, you stay there till spring.' },
  fire: { danger: ['The ground is hot in places and thin in others, and you cannot always tell which. Walk where others have walked.', 'The air near the vents will kill you before you smell it. If you feel dizzy, get uphill.'], old: 'The mountain has burned this land three times that anyone remembers. People came back every time.', road: 'The black-glass roads are the only ones the lava has not crossed yet.' },
  sky: { danger: ['The rocks drift, and the bridges between them fray. Check a bridge before you put your weight on it.', 'The wind up here does not stop. It will pick up anyone who is not tied to something.'], old: 'The rocks were on the ground once. Nobody agrees on what lifted them, but everyone agrees it has not finished.', road: 'Bridges, ropes and baskets. And dragons, for those who can afford to ride one.' },
  elder: { danger: ['Do not eat or drink anything the wood offers you, and do not give your name to anyone you meet in it.', 'Time does not run straight in the deep wood. People come out a week later and think it was an hour.'], old: 'The Courts were here before people. They let the towns be, on terms, and the terms are old.', road: 'Keep to the roads with the iron mile-stones. The others go where the wood wants.' },
  dead: { danger: ['The dead do not lie quiet here. Be indoors by dark, and bar the door.', 'The grey grass grows where the battles were, and the ground there is still full of the men who fought them.'], old: 'This was the battlefield of every war in the old world. It never got a chance to be anything else.', road: 'The roads go round the barrows, never over them. There is a reason for that.' },
  machine: { danger: ['The machines out there are still working. Nobody knows what they are working at, and they do not like to be stopped.', 'Some of the ground is not ground. It is the roof of something, and the roof is old.'], old: 'Somebody built all of this and went away. The people here live in what was left.', road: 'The old rails still run in places. Nobody knows where all of them go.' },
  under: { danger: ['There is no daylight down here to tell you the time or the way. Mark your path, and carry two lights.', 'Some of the glowing things are harmless and some are bait. You learn which, or you do not live to.'], old: 'People came down here to get away from something on the surface. Nobody remembers what.', road: 'The tunnels are the roads. Some are cut and some are grown, and the grown ones change.' },
  shire: { danger: ['It looks safe. That is the trouble with it. People let their guard down here, and then the trouble comes.', 'There is something wrong under the quiet in the lanes. The people will not say it to a stranger.'], old: 'The shires have been farmed for a thousand years and every field has a name. Most of the names are about somebody who died in it.', road: 'The lanes are good and the hedges are high. You cannot see who is coming round the bend.' },
  empire: { danger: ['The old roads are good, but the bandits know them as well as you do, and they wait at the mile-stones.', 'The ruins fall down without warning. Do not shelter in anything with an arch, however tempting it looks.'], old: 'The Empire ruled the whole world once. Now it rules this one land, badly, and pretends it still rules the rest.', road: 'The Empire built the best roads in the world. Nobody has mended them since.' },
  giant: { danger: ['The giants do not mean any harm most of the time. They just do not see you. Stay out from under their feet.', 'The trees here are so tall that a falling branch can kill a horse. Do not camp under a dead one.'], old: 'The giants were here first, and they will be here after. They think in centuries and do not notice us much.', road: 'The giants made the roads, for giants. A day\'s walk for them is a week for anyone else.' },
  bright: { danger: ['The gods here take an interest. That is worse than it sounds. Do not boast, and do not swear an oath you cannot keep.', 'The sea is warm and blue and full of things that sing to sailors. Plug your ears past the white rocks.'], old: 'Every hill here has a story about a god, and some of the stories are true. The temples keep count.', road: 'The ships go everywhere and the roads go nowhere much. Buy passage, and pay the god of the harbour.' },
  market: { danger: ['Everyone here is selling something, and some of them are selling you. Keep your purse inside your coat.', 'The guilds run the streets, and the streets you do not know belong to a guild you have not paid.'], old: 'There has been a market here since before there were coins. People traded salt for shells on this spot.', road: 'Every road in the world ends here eventually. The tolls on the last mile are the worst.' },
  dream: { danger: ['Do not fall asleep out there. People who sleep in the open here wake somewhere else, or do not wake.', 'Places move when you are not looking at them. Keep your eyes on where you are going.'], old: 'Nobody remembers how this land started. The people say they dreamed it, and nobody has proved them wrong.', road: 'You get where you are going by wanting to be there. If you do not want it enough, you walk in circles.' },
  godbones: { danger: ['The bones are still warm in places. Some of the god is still in them, and it does not like being dug.', 'The marrow caves go down further than anyone has gone. Some of what lives in them came out of the god.'], old: 'A god fell here and died. People came to pick over the body, and they are still at it.', road: 'The roads run along the ribs. If you go between them, you go down.' },
  hive: { danger: ['The bees do not sting people who smell of the hive. Everyone else, they sting.', 'The comb hills are hollow. If the wax gives under you, you go down into the honey, and nobody gets out of that.'], old: 'The Queen has ruled here longer than any human king anywhere. Every Queen is the same Queen, the people say.', road: 'The wax roads are smooth and warm in the sun. Keep to them, and do not stop near the hives.' },
};
const ZL0 = { danger: ['The country out there is not kind to people who do not know it. Go with someone who does.'], old: 'People have lived here a long time, and they have buried a lot of each other.', road: 'The roads are bad and there are not many of them.' };

// ---------- the wild places: what each kind of place is ----------
export const WILDB = {
  Oak: { what: 'a great oak standing on its own, older than anything else out there', why: 'The ground round it is soft from all the roots, and things den under them.', past: 'People used to meet under it to settle quarrels. The rope marks are still on the lowest branch.' },
  Ford: { what: 'the ford where the road crosses the water', why: 'The water is shallow until it is not. After rain it runs fast enough to take a cart.', past: 'There was a bridge once. It came down, and nobody had the money to put it back up.' },
  Mill: { what: 'an old mill, stopped, with the wheel still on it', why: 'The floors are rotten and the wheel-pit is deep. Something lives in the pit now.', past: 'The family who ran it left in one night. Nobody knows why, and nobody bought it after.' },
  Stones: { what: 'a ring of standing stones on the high ground', why: 'People feel watched there. Animals will not go inside the ring.', past: 'Nobody knows who put them up. They were old when the first town here was built.' },
  Bridge: { what: 'a stone bridge over the gorge', why: 'It is narrow and it has no wall on the east side. And people wait under it for travellers.', past: 'It was built by the old rulers, the ones before this one, as a toll bridge. Nobody collects the toll now. Nobody official.' },
  Tower: { what: 'a broken tower, the top of it gone', why: 'The stairs inside are half fallen, and the bottom room is not empty.', past: 'It was a watchtower, or a wizard\'s, depending who you ask. Whatever it was, it burned.' },
  Well: { what: 'a well out on its own, with a stone lid half pushed off', why: 'The water is bad. And people have heard voices come up out of it.', past: 'There was a village round it once. The well is all that is left of it.' },
  Chair: { what: 'a great stone chair on a rise, carved out of the rock', why: 'They say whoever sits in it sees something. They do not say what, and the ones who sat in it do not talk about it.', past: 'It was carved for a king who was crowned in it. He was the last one crowned there.' },
  Stair: { what: 'a stair cut into the hillside, going up to nothing', why: 'The steps are worn and steep, and the drop off the side is long.', past: 'There was something at the top once. A temple, maybe. The stair outlasted it.' },
  Chapel: { what: 'a small chapel, out on its own, the door hanging', why: 'Nobody keeps it now. Things shelter in it that are not pilgrims.', past: 'It was built for travellers to pray in before the road got bad. The road got bad anyway.' },
  Barrow: { what: 'a long barrow, a grave mound with a stone door', why: 'Do not open the door. Whoever is inside was put there to stay there.', past: 'It is a king\'s grave, or a war leader\'s, from before anyone wrote things down.' },
  Crossroads: { what: 'the crossroads, where the old roads meet, with a gibbet beside it', why: 'Bandits like it, because everyone has to pass it. So does worse than bandits, after dark.', past: 'They hanged people at the crossroads and buried them there, so they would not know which way to walk home.' },
  Quarry: { what: 'an old quarry, a pit full of green water and cut stone', why: 'The edges crumble, and the water is deeper than it looks and very cold.', past: 'The stone for the town came out of it. Men died cutting it, and some of them are still in the water.' },
  Orchard: { what: 'an orchard gone wild, the trees grown together', why: 'Nobody picks the fruit. The fruit is not always what it looks like, and things come to eat it at night.', past: 'It belonged to a family who all died in one bad winter. Nobody would take it after.' },
  Gate: { what: 'a gate standing on its own in the open, the wall gone from both sides of it', why: 'People walk round it, never through it. You can, if you want. People who did have said it is a mistake.', past: 'It was the gate of a great house. The house is gone, and nobody knows why the gate stayed.' },
  Inn: { what: 'an old coaching inn, empty now, on the old road', why: 'Travellers still stop there for the roof. Some of them do not go on in the morning.', past: 'It did good trade when the road was busy. Then the road was not busy, and the innkeeper hanged himself in the stable.' },
  Tarn: { what: 'a small dark lake up in the hills, very still', why: 'Nothing swims in it, and nothing drinks from it. Animals go round.', past: 'They say a town was drowned to make it, or drowned in it. You can see roofs on a clear day, they say.' },
  Elbow: { what: 'a sharp bend in the river, with high banks and a deep pool', why: 'The current runs under the bank there and pulls you in. And the pool is where the river leaves what it takes.', past: 'Every land has a place like it. Bodies wash up there, from upstream, and the gravediggers know it well.' },
  Kitchen: { what: 'the ruin of a great kitchen, the ovens still standing', why: 'People who sleep there smell bread baking in the night. Some of them go looking for it.', past: 'It fed an army once. The army did not come back to eat.' },
  Mile: { what: 'a long straight mile of the old road, with stones every hundred paces', why: 'It is open ground, and anyone on it can be seen from the hills. People have been shot from the hills.', past: 'The old rulers raced horses on it. The stones are where the crowds stood.' },
};
export const WILDA = {
  'the Hanged': 'It is called that for the men they hanged there, a long time ago. Nobody remembers what for.',
  'the Old': 'It is called old because it was there before anyone else was, and it will be there after.',
  'the Broken': 'It was broken in the war, and nobody mended it. Nobody here mends things that remind them.',
  'the Weeping': 'People hear weeping there, at night, when nobody is there to do it.',
  'the Black': 'It went black in a fire one summer, and it has stayed black ever since, whatever the rain does.',
  'the Three': 'There were three of them once, three brothers who each built one. Only one is left.',
  'the Leaning': 'It leans further every year. One year it will lie down.',
  'the Giant\'s': 'A giant is supposed to have made it, or used it, or died by it. The stories do not agree.',
  'the Witch\'s': 'A woman lived there who people called a witch. They burned her out. They say she did not burn.',
  'the Sunken': 'The ground sank under it one spring, all at once, and took half of it down.',
  'the Burnt': 'It burned the year of the riots, and it has never been rebuilt.',
  'the Lonely': 'It is called that because nobody lives within an hour of it, and nobody wants to.',
  'the King\'s': 'It belonged to a king, once. Which king, and of what, nobody here knows now.',
  'the Thieves\'': 'Thieves used it for years to hide what they took. Some of it is still hidden there, people say.',
  'the Nameless': 'It had a name. Somebody decided it should not be said any more, and now nobody knows it.',
  'the Laughing': 'People hear laughing out there, when they are alone. It is not a nice sound.',
  'the Last': 'It is the last one of its kind in this land. The rest went in the war.',
  'the Red': 'It is called red for the blood, they say, though the stone is red as well.',
  'the Hollow': 'It is hollow underneath. You can hear it when you walk on it.',
  'the Devil\'s': 'Somebody made a bargain there once with something that was not a man.',
};

// ---------- the chief town, the village, the deep place, the odd thing, the neighbours ----------
const TOWN = {
  what: ['{T}, the chief town of {L}. {Pc} live there, and {R} rules it from the square.', '{T}. It is the biggest place in {L}, which is not saying much. The ruler is {R}.', '{T}, where the roads of {L} meet. The market, the ruler\'s house and the temple of {G} are all on the square.'],
  why: ['It is as safe as anywhere in {L}. That is not very, this year, with {K}.', 'The town is all right. Keep the peace in it and it will keep you. Break it and {Rn} will hear about it by evening.', 'The streets are safe by day. At night, stay where there is a lamp.'],
  afraid: ['Everyone is afraid. {K2} is coming, and the town is getting ready to run or to fight. Nobody knows which yet.', 'People are leaving, the ones who can. The ones who cannot are barring their doors.'],
  battle: ['There is fighting at the edge of the town. {K2} is at the walls. If you can hold a weapon, you are welcome; if not, keep indoors.', 'The town is under attack. Keep away from the edge, and keep your head down in the square.'],
  ruined: ['It is not a town any more. {K2} took it. What is left of us lives in the ruins.', 'You can see for yourself what {K2} left of it.'],
  saved: ['It is safer than it has been in a long time, thanks to you. People are going out again after dark.', 'It is quiet. {K} is over, and people are starting to believe it.'],
  past: ['{T} was built where it is because of the water. Everything else came after the well.', 'It has been burned once and flooded once and sacked once, and each time the people came back and built it again in the same place.', 'The first ruler of {L} built the square, and every ruler since has added something to it. {Rn} has not added anything yet.', '{Pc} came here a long time ago from somewhere worse, and the town is what they made. The temple of {G} was the first stone building.'],
};
const VILLAGE = {
  what: ['{V}, a village out in the country, by {X}. Farmers, mostly, and a few who would rather not be near the town.', '{V}. A few houses and a well, out by {X}. Everyone there is related to everyone else.'],
  why: ['The village is safe enough. The country round it is not: {danger}', 'Nobody will hurt you in {V}. But they will watch you all the time you are there, and they will tell the town what you did.'],
  past: ['{V} was there before the town was, the village people say. The town people say it was not.', 'The village was nearly empty after the last bad winter. It is filling up again, slowly.', 'It was a farm, then a hamlet, then a village. It will not get much bigger. The land will not feed more.'],
};
const DEEP = {
  what: ['{D}. It is a way down into the ground, out at {X}. {odd}.', '{D}, out past {X}. Nobody goes into it on purpose. {odd}.'],
  why: ['{K} comes out of it, or goes back into it. That is where {B} is, if {B} is anywhere.', 'It goes down further than anyone has been and come back from. And it is where the trouble starts.', 'There are things living in it that the rest of {L} would rather not know about. {B} is the worst of them.'],
  cleared: ['It is quiet now. {B} is dead, and the things that served it have scattered. People still do not go in.', 'Since {B} died, nothing comes out of it. Nobody has gone in to see if anything is left. I would not.'],
  seen: ['You have been down there already, I am told. Then you know more about it than I do.'],
  past: ['It was there before {L} had a name. The first people here sealed it, and their seal did not last.', 'Miners opened it, looking for something. They found it, and that was the end of the miners.', 'The old stories say it is where the dead of {L} go. The temple of {G} says otherwise, but the temple does not go down there either.'],
};
const ODD = {
  what: ['There is {odd} in {L}. It is the thing people come here to see, the few who come.', 'You mean {odd}? It is out in the country. Everyone here knows of it; not everyone has seen it.'],
  why: ['It is not dangerous of itself. The people who go to see it sometimes are.', 'Nobody understands it. That is reason enough to be careful.', 'It is part of {L}. We leave it alone, and mostly it leaves us alone.'],
  past: ['It has been there as long as anyone can remember, and the people before them could not remember either.', 'Nobody here made it or started it. It was here when {Pc} came.', 'There is a story about how it began. There are about ten stories, and none of them agree.'],
};
const NEXT = {
  what: ['{Dir} of here is the land they call {nL}, in {nZ}. {nP} live there. Their chief town is {nT}.', 'Go {dir} and you come to {nL}. It is {nZ} country: {nlook}.'],
  why: ['The trouble there is {nK}. That is what the travellers say, anyway.', 'They have their own trouble: {nK}. Do not bring it back here.'],
  past: ['I do not know their history. They do not know ours, either.', 'There was a war with them once, or with whoever was there before them. Nobody here is sure which.'],
  never: ['I have never been past the edge of {L}. Most people here never have.', 'I could not tell you. I have never been out of {L}, and I do not plan to start.', 'Somewhere {dir}. That is all I know of it. Ask someone who travels: a carter, or the innkeeper.'],
};

// ---------- who is telling it ----------
const WILD = /hunter|shepherd|herbalist|fisher|ferryman|carter|beekeeper|rat-catcher|midwife/, PAST = /priest|schoolteacher|gravedigger|bell-ringer|clerk|moneylender/, TRAVEL = /carter|ferryman|innkeeper|moneylender|gate guard|clerk/;
const FIRST = ['I have been out there. ', 'I know it well. ', 'I go out that way often enough. ', ''];
const HEARSAY = ['I do not go out there myself, but ', 'From what people say, ', 'I have only heard about it, but ', 'The ones who go out there say '];
const NOPAST = ['I could not tell you its history. Ask the priest, or someone old.', 'I do not know how it came to be. I have never needed to know.', 'Nobody ever told me. The schoolteacher might know, or the gravedigger.'];
const RULER = ['As ruler of {T}, I make it my business to know. ', 'I will tell you plainly, since you ask. ', 'You should know this, if you are going to be useful to me. ', ''];
// one thing each trade knows about places that others do not
export const ASIDE = {
  innkeeper: 'People who come back from there drink more than they did before they went. I notice these things.',
  smith: 'I have mended a lot of blades that came back from out there. And made a few for men who did not.',
  miller: 'The water that turns my wheel comes down past it. I do not drink from the stream, and I tell people not to.',
  ferryman: 'I take people across on their way out there. I take fewer back.',
  midwife: 'I go out that way to the farms when a child is coming, and I do not go alone at night. Not any more.',
  gravedigger: 'I have buried people who went out there. Not all of them came back in one piece.',
  herbalist: 'The best herbs grow out that way, which is my trouble with it. I go at noon, and I go quickly.',
  clerk: 'There is a file on it in the ruler\'s house, with every complaint about it for fifty years. It is a thick file.',
  'gate guard': 'I see who goes out that way. I see who comes back. I count them both.',
  fisher: 'The fish there are bigger and nobody else fishes for them. There is a reason nobody else fishes for them.',
  shepherd: 'I lost a ewe out that way last year. I went looking for her and found what was left. I did not look further.',
  priest: 'I have blessed the road to it more times than I can count. I am not certain the blessing reaches that far.',
  baker: 'The farmers out that way bring their grain in early in the day, so they are home before dark.',
  tanner: 'I have had hides from things that came from out there. I did not like the look of the hides.',
  hunter: 'The tracks out there are strange this year. Bigger than they should be, and fewer of them.',
  weaver: 'My mother would not let us play anywhere near it. I did not let mine, either.',
  carter: 'I take the long road round it, even though it costs me half a day. Half a day is cheap.',
  schoolteacher: 'I teach the children what happened there, so they know why they should keep away. They go anyway, the boys.',
  moneylender: 'I have lent money against land out that way. I would not do it again.',
  'rat-catcher': 'The rats leave it alone. That should tell you something. Rats go everywhere.',
  'bell-ringer': 'From the top of the bell tower you can see it. On some nights there are lights there.',
  'candle-maker': 'People buy more candles in the weeks after something happens out there. I always know before the news does.',
  cooper: 'I made barrels for a man who was going to salt meat out that way. He did not come back for them.',
  beekeeper: 'My bees will not fly that way. I have moved hives closer, and they still go the other way.',
};

// ---------- the places of a land ----------
// i: the spot index in the cell (0-5, -1 the square), or null if it has no one spot
export function placesOf(L, homes = L.homes || [], size = 'medium') { const out = [], vh = homes.find(h => h.type === 'village');
  out.push({ key: 'town', name: L.town, kind: 'town', i: -1, words: [L.town.toLowerCase(), 'town', 'the town'] });
  if (vh || (L.places?.villages || 0) > 0) out.push({ key: 'village', name: L.village, kind: 'village', i: vh ? vh.i : 1, words: [L.village.toLowerCase(), 'village', 'the village'] });
  for (let i = 0; i < 5; i++) { const w = L.wilds[i]; out.push({ key: 'w' + i, name: w, kind: 'wild', i, words: [w.toLowerCase().replace(/^the /, '')] }); }
  out.push({ key: 'deep', name: L.dungeon.name, kind: 'deep', i: 5, words: [L.dungeon.name.toLowerCase().replace(/^the /, ''), 'deep place', 'dungeon'] });
  if (L.places?.odd) out.push({ key: 'odd', name: cap(L.places.odd), kind: 'odd', i: null, words: [L.places.odd.toLowerCase().replace(/^an? /, '')] });
  if (!L.makers) for (const [dir, dx, dy] of [['north', 0, -1], ['east', 1, 0], ['south', 0, 1], ['west', -1, 0]]) { const N = landAt(L.seed, L.gx + dx, L.gy + dy, size); out.push({ key: 'n_' + dir, name: N.name, kind: 'next', dir, land: N, i: null, words: [N.name.toLowerCase().replace(/^the /, ''), dir] }); }
  return out; }

// who: { i (-1 the ruler), trade, village (lives in the village) }; st: { done, cleared, seen, rav }
function fillL(t, L, p, extra = {}) { const N = p?.land, ZD = ZL[L.zone] || ZL0;
  const v = { L: L.name, T: L.town, V: L.village, P: L.folk, Pc: cap(L.folk), R: `${L.ruler.title} ${L.ruler.name}`, Rn: L.ruler.name, G: L.god, K: L.threat.name, B: L.threat.boss, D: L.dungeon.name, odd: L.dungeon.odd ? cap(L.dungeon.odd) : '', K2: L.ravage ? L.ravage.name : 'the enemy', X: extra.X || 'the edge of the country', danger: low(ZD.danger[0]),
    dir: p?.dir || '', Dir: cap(p?.dir || ''), nL: N?.name || '', nZ: N?.zoneName || '', nP: N ? cap(N.folk) : '', nT: N?.town || '', nK: N?.threat?.name || '', nlook: N?.look || '' };
  if (p?.kind === 'odd') v.odd = L.places.odd;
  return t.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m).replace(/\s+/g, ' ').trim(); }
const sent = s => s.replace(/^(\w)/, c => c.toUpperCase());

export function askPlace(L, p, who = {}, k = 'what', st = {}) { const tr = who.trade || '', ruler = who.i === -1, wild = WILD.test(tr), past = PAST.test(tr), travel = TRAVEL.test(tr), key = `${L.id}|${who.i}|${p.key}`;
  const ZD = ZL[L.zone] || ZL0, near = p.i != null && p.i >= 0 && p.i <= 5 ? L.wilds[p.i] : L.wilds[0], F = t => fillL(t, L, p, { X: near });
  const open0 = (firsthand) => ruler ? F(pk(RULER, key, k)) : firsthand ? pk(FIRST, key, k) : pk(HEARSAY, key, k), open = (fh, t) => { const o = /^(they say|people say|people)/i.test(t) && !fh && !ruler ? '' : open0(fh); return o + (!o || /\. $/.test(o) ? cap(t) : low(t)); };
  const lines = [];
  if (p.kind === 'next') {
    const knows = ruler || travel || hashS(key + 'n') % 3 === 0;
    if (!knows) return [F(pk(NEXT.never, key))];
    if (k === 'what') lines.push((travel || ruler ? '' : 'Travellers say ') + F(pk(NEXT.what, key)));
    else if (k === 'why') lines.push(F(pk(NEXT.why, key)), cap(low((ZL[p.land.zone] || ZL0).road)));
    else lines.push(ruler || past ? F(pk(NEXT.past, key)) + ' ' + (ZL[p.land.zone] || ZL0).old : F(pk(NEXT.past, key, 0)));
    return lines.map(sent); }
  if (p.kind === 'town') {
    if (k === 'what') lines.push(F(pk(TOWN.what, key)), ruler ? `It is mine to keep, and I keep it.` : ZD.road);
    else if (k === 'why') { const pool = st.rav === 'ruined' ? TOWN.ruined : st.rav === 'battle' ? TOWN.battle : st.rav === 'afraid' ? TOWN.afraid : st.done ? TOWN.saved : TOWN.why; lines.push(F(pk(pool, key))); if (!st.done && !st.rav) lines.push(`The real danger is outside the walls. ${pk(ZD.danger, key)}`); }
    else lines.push(F(pk(TOWN.past, key)), (past || ruler) ? ZD.old : '');
    return lines.filter(Boolean).map(sent); }
  if (p.kind === 'village') {
    const own = who.village;
    if (k === 'what') lines.push(F(pk(VILLAGE.what, key)), own ? 'I live there. It is home, and I would not live anywhere else.' : '');
    else if (k === 'why') lines.push(F(pk(VILLAGE.why, key)));
    else lines.push(own || past || ruler ? F(pk(VILLAGE.past, key)) : pk(NOPAST, key));
    return lines.filter(Boolean).map(sent); }
  if (p.kind === 'deep') {
    if (k === 'what') lines.push(F(pk(DEEP.what, key)));
    else if (k === 'why') { lines.push(open(wild, F(st.cleared ? pk(DEEP.cleared, key) : st.seen ? pk(DEEP.seen, key) : pk(DEEP.why, key)))); if (!st.cleared && (wild || ruler)) lines.push(F(`If you mean to go in, go armed, and go knowing that {B} is waiting.`)); }
    else lines.push((past || ruler) ? F(pk(DEEP.past, key)) + ' ' + ZD.old : hashS(key + 'p') % 3 === 0 ? pk(NOPAST, key) : F(pk(DEEP.past, key)));
    return lines.map(sent); }
  if (p.kind === 'odd') {
    if (k === 'what') lines.push(F(pk(ODD.what, key)));
    else if (k === 'why') lines.push(F(pk(ODD.why, key)));
    else lines.push((past || ruler || hashS(key + 'p') % 2) ? F(pk(ODD.past, key)) : pk(NOPAST, key));
    return lines.map(sent); }
  // a wild place
  const nm = p.name, a = Object.keys(WILDA).find(x => nm.startsWith(x)), b = nm.split(' ').pop(), W = WILDB[b] || { what: 'a place out in the country', why: 'It is out of the way, and out of the way is where trouble waits.', past: 'It has been there a long time.' };
  const isQuest = st.questAt === p.i && !st.done;
  if (k === 'what') { lines.push(`${cap(nm)}. It is ${W.what}.`); if (st.home === p.i) lines.push(`${L.village} is out there by it.`); if (!wild && !ruler) lines.push(pk(['I can tell you the way, if you want it.', 'It is a fair walk from the town.', ''], key)); }
  else if (k === 'why') { lines.push(open(wild || ruler, W.why)); lines.push(pk(ZD.danger, key, 'w')); if (isQuest) lines.push(F('And that is where the trouble is gathering now, with {K}. Do not go alone.')); else if (st.done) lines.push('It is quieter out there now than it was. Not safe, but quieter.'); if (wild && ASIDE[tr] && hashS(key + 'a') % 2) lines.push(ASIDE[tr]); }
  else { if (past || ruler || hashS(key + 'p') % 3 !== 0) { lines.push(a ? WILDA[a] : '', W.past); if (past && ASIDE[tr]) lines.push(ASIDE[tr]); } else lines.push(pk(NOPAST, key)); }
  return lines.filter(Boolean).map(sent); }

// how many lines of each kind there are, for the build note and the checks
export const LORE_COUNTS = { zones: Object.keys(ZL).length, zoneLines: Object.values(ZL).reduce((a, z) => a + z.danger.length + 2, 0), wildKinds: Object.keys(WILDB).length * 3, wildNames: Object.keys(WILDA).length, town: Object.values(TOWN).reduce((a, b) => a + b.length, 0), village: Object.values(VILLAGE).reduce((a, b) => a + b.length, 0), deep: Object.values(DEEP).reduce((a, b) => a + b.length, 0), odd: Object.values(ODD).reduce((a, b) => a + b.length, 0), next: Object.values(NEXT).reduce((a, b) => a + b.length, 0), speakers: FIRST.length + HEARSAY.length + NOPAST.length + RULER.length, asides: Object.keys(ASIDE).length };
