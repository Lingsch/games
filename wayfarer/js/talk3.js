// Wayfarer: asking the way, asking how someone is, and a log of what you said (Build 10.2, from Rod's playtest).
//   Where is it: any place or person in the world can be asked after, in any words that name it. You are told the
//     way (direction and distance from where you stand) and the compass follows it, unless it is a secret they
//     keep, a place they have never been, or they cannot stand you.
//   How are you: anyone can be asked, the living and the dead, and the answer comes from their outlook and from
//     what is on their mind now.
//   The talk log: every line you type is kept with what came back. Any answer can be marked "That missed", and
//     the log can be copied out whole, so the misses can be sent back and taught to the game.
import { G, S, X, dayOf, hourOf } from './core.js';
import * as R from './rules.js';
import { NPCS, whereIs, firstOf } from './people.js';
import { isChild, kid, kids, KIDFAV } from './kidtalk.js';
import { BUILDINGS } from './places.js';
import { landOf } from './world.js';
import { MAPN, card, bind, open, close } from './ui.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pickBy = (arr, key, salt = '') => arr[hashS(key + salt) % arr.length];
// ---------- the places of the world ----------
const SECRET = /^cellar$|^in_cellar|quiet|sallow|mags/;      // Build 15.9: the Salt Cellar (in_ssaltcellar) is a public house, not Mags's cellars      // kept from strangers by the people who use them
const KEEPERS = { cellar: 1, quiet: 1, sallow: 1 };
const LANDS = [['saltmarrow', 'Saltmarrow', 'salt'], ['the salt coast', 'the Salt Coast', 'salt'], ['ironwater', 'Ironwater', 'ironwater'], ['the red reach', 'the Red Reach', 'ironwater'], ['itzala', 'Itzala', 'itzala'], ['the thornwild', 'the Thornwild', 'itzala'], ['cragholm', 'Cragholm', 'cragholm'], ['the cinderlands', 'the Cinderlands', 'cragholm'], ['gullsend', 'Gullsend', 'gullsend'], ['cragwick', 'Cragwick', 'cragwick'], ['red mesa', 'Red Mesa', 'redmesa'], ['the north gate', 'the North Gate', 'northgate'], ['the north pass', 'the north pass', 'northgate'], ['halwick', 'Halwick', 'square'], ['the square', 'the square in Halwick', 'square']];
const ALIAS = { in_temple: ['temple', 'the temple'], in_inn: ['inn', 'the cat', 'wrong cat', 'tavern', 'pub'], in_smithy: ['smithy', 'smith', 'forge', 'blacksmith'], in_bank: ['bank'], in_watch: ['watch house', 'watch-house', 'the watch', 'barracks', 'jail', 'gaol'], in_store: ['store', 'shop', 'general goods'], in_mayor: ['mayor'], in_registrar: ['registrar', 'guild hall', 'guild office'], in_tanner: ['tannery', 'tanner'], graveyard: ['graveyard', 'cemetery', 'graves'], dock: ['dock', 'the lake', 'dunmere', 'ferry'], tower: ['tower', 'hermit', 'harrons tower'], mill: ['mill', 'the mill'], folly: ['folly'], ossuary: ['ossuary'], hollin: ['hollin', 'little hollin'], stones: ['standing stones', 'the stones'], varr: ['varr', 'varr camp'], raid: ['gilt camp', 'raiders camp', 'raiders'], hollowoak: ['hollow oak', 'the oak'], mines: ['mines', 'the waste', 'old workings'], shrine: ['shrine'], islet: ['pearlers rock'], beastgraves: ['beast graves', 'beast-graves'], grael: ['grael'], wolfden: ['wolf den', 'wolves'], stable: ['stable', 'stables', 'horses', 'post rider'] };
let PL = null;
function places() { if (PL) return PL; const sp = G.cells?.vale?.spots || {}, out = [];
  const add = (key, name, x, z, al = []) => { if (x == null || z == null || !name) return; const base = name.toLowerCase().replace(/[’']/g, '').replace(/^the /, ''); out.push({ key, name, x, z, words: [base, ...al].filter(w => w.length > 2) }); };
  for (const k in MAPN) if (sp[k]) add(k, MAPN[k], sp[k].x, sp[k].z, ALIAS[k] || []);
  for (const k in BUILDINGS) { const b = BUILDINGS[k]; add('in_' + k, b.name, b.x, b.z, [...(ALIAS['in_' + k] || [])]); }
  for (const [w, nm, sk] of LANDS) if (sp[sk]) add(sk, nm.replace(/^the /, 'the '), sp[sk].x, sp[sk].z, [w.replace(/^the /, '')]);
  if (BUILDINGS.inn) add('cellar', 'The cellars under the Wrong Cat', BUILDINGS.inn.x, BUILDINGS.inn.z, ['cellars', 'cellar', 'the market below', 'black market', 'under the inn']);
  return PL = out; }
// the place a sentence names, longest name first
export function placeIn(text) { let best = null, bl = 0; for (const p of places()) for (const w of p.words) { if (w.length <= bl) continue; const re = new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)'); if (re.test(text)) { best = p; bl = w.length; } } return best; }
// where the speaker is standing, out of doors
function standAt(e) { const c = G.cell; if (c?.outdoor) return e.x != null ? { x: e.x, z: e.z } : { x: G.player?.x || 0, z: G.player?.z || 0 }; const k = (c?.id || '').replace(/^in_/, ''); const b = BUILDINGS[k]; return b ? { x: b.x, z: b.z } : { x: G.player?.x || 0, z: G.player?.z || 0 }; }
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
function way(from, to) { const dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz); if (d < 14) return 'Right here. You are standing in it, near enough.'; const a = Math.atan2(dx, -dz), i = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  const far = d < 60 ? 'a short walk' : d < 180 ? `about ${Math.round(d / 10) * 10} paces` : d < 500 ? `a good way, ${Math.round(d / 50) * 50} paces or so` : d < 1200 ? 'most of a day on foot' : 'days off, on the road'; return `${DIRS[i][0].toUpperCase() + DIRS[i].slice(1)} of here, ${far}.`; }
const HATE = ['Find it yourself. I have nothing to say to you, and I would rather you asked somebody else from now on.', 'Ask someone who thinks better of you than I do. There must be one or two left in this town.', 'I know where it is, and I am not going to tell you. You have not earned so much as directions from me.'];
const NOTKNOW = ['I have never been. Somewhere past the passes, they say. I would ask someone who has.', 'I could not tell you. I have not been further than the market in years.', 'I have heard the name. That is all I have.'];
const KEEP = ['I have never heard of it. I have lived here long enough that I would have, if it were anywhere near.', 'There is no such place that I know of. Whoever told you about it was having a joke at your cost.', 'You have been listening to the wrong people. I would leave that question alone, if I were you, and not ask it twice.'];
const TOLD = ['', 'Mind how you go.', 'You cannot miss it, though people do.', 'Keep to the road and you will not go wrong.'];
// where a place is, as this person would tell it
export function wayTo(e, p) { const n = e.npc, T = R.dispOf(n);
  if (T < 22) return { lines: [isChild(e.npc) ? kid(e.key, 'refuse') : pickBy(HATE, e.key, p.key)] };
  if (SECRET.test(p.key) && !KEEPERS[n.faction] && T < 70) return { lines: [pickBy(KEEP, e.key, p.key)] };
  const from = standAt(e), d = Math.hypot(p.x - from.x, p.z - from.z);
  if (d > 600 && n.faction !== 'watch' && hashS(e.key + p.key) % 3 === 0) return { lines: [pickBy(NOTKNOW, e.key, p.key)] };      // Build 16.0: the Watch always knows the way (Rod: guards should help)
  const to = (d >= 14 && X.lieWay?.(e, p, from)) || p;      // Build 12.1: anyone may lie about the way (lies.js)
  S.world.dirTo = { name: p.name, x: to.x, z: to.z, day: dayOf(), lie: to !== p || undefined }; S.track = 'dirto';
  return { lines: [`${p.name}? ${way(from, to)} ${pickBy(TOLD, e.key, p.key)}`.trim()], toast: `The compass is following the way to ${p.name}.` }; }
// where a person is, at this hour
export function whereWho(e, o) { const n = e.npc, T = R.dispOf(n); if (T < 22) return { lines: [isChild(e.npc) ? kid(e.key, 'refuse') : pickBy(HATE, e.key, o.id)] };
  if (o.id === n.id) return { lines: ['That is me. You are talking to me, and I am standing here in front of you.'] };
  const w = whereIs(o, hourOf()); if (!w || w.gone) return { lines: [`${o.name}? Not about, these days. I have not seen them in a good while, and I could not tell you where they have gone.`] };
  let at; if (w.cell === 'vale') at = { x: w.x, z: w.z }; else { const b = BUILDINGS[(w.cell || '').replace(/^in_/, '')]; at = b ? { x: b.x, z: b.z } : null; }
  if (!at) return { lines: [`${o.name}? Somewhere about, I expect. I do not keep track of where people go. Try asking at the inn, where somebody usually knows.`] };
  const bn = w.cell !== 'vale' ? BUILDINGS[w.cell.replace(/^in_/, '')]?.name : null, from = standAt(e);
  S.world.dirTo = { name: o.name, x: at.x, z: at.z, day: dayOf() }; S.track = 'dirto';
  return { lines: [bn ? `At this hour? ${bn}, most likely. ${way(from, at)}` : `At this hour? Out and about. ${way(from, at)}`], toast: `The compass is following the way to ${o.name}.` }; }
// "how are you": everyone has an answer
const HOW = {
  fatalist: ['Still here, and that is the most anyone can say. I slept, I ate, and nothing fell on me. I do not ask for more than that from a day.', 'The same as yesterday, and I expect tomorrow will be the same as well. There is some comfort in that, once you stop wanting it to be otherwise.', 'I get up and I do the work, and when it is done I go home. It is not much of a life to describe, but it holds together.'],
  grateful: ['Well enough, thank you. Better than I have any right to be, when I think of how things might have gone for me. I try to remember that on the hard mornings.', 'Not bad at all, and thank you for asking. Not many people do. They ask for what they want and they go.', 'Good. Tired, because the day started early and has not let up, but it is the good kind of tired. I would not trade it.'],
  bitter: ['How do you think I am? I am here, doing this, the same as every day. Nobody asks unless they want something, so tell me what it is.', 'No worse than usual, and that is not saying much. My back hurts, the work does not end, and nothing I am owed has come. You asked.', 'You do not want to know, and I do not much want to tell you. Leave it at that, and we will both get on with the day.'],
  devout: ['I am at peace, most days, and today is one of the days. I said my prayers at first light and the morning has been kind since.', 'Well, by the grace of the Four. They have given me work to do and the strength to do it, and I do not think a person should ask for more.', 'Better for being asked, thank you. It is a small kindness, and small kindnesses are most of what holds a town together.'],
  striver: ['Busy, and doing well out of it. There is more work than hours, which is the right way round. Ask me again in a year and I will have more to tell.', 'It could be better, and it will be soon. I have plans laid for the season, and most of them are going the way I meant them to.', 'Well enough to be getting on with. I do not stop long enough to think about it, in truth. What is it you need from me?'],
};
const HOWDEAD = ['How am I? I am dead. I know it, and knowing it does not help. Ask me something I can answer.', 'Cold. It does not go away, whatever I stand next to. I remember being warm, and I cannot remember what it felt like.', 'Better than I was when it happened, and worse than I was before that. There is not much else to say about being as I am.'];
HOW.child = kids('', 'how');
export function howAreYou(e, L, st) { const o = L.outlook, T = R.dispOf(e.npc), c = (st.asked.how = (st.asked.how || 0) + 1);
  if (L.dead) return { lines: [pickBy(HOWDEAD, e.key, '' + c)] };
  if (c > 2) return { lines: [pickBy(['No different from when you last asked. It was kind of you the first time, but nothing has changed since.', 'The same as I told you before. If anything changes, I expect you will see it in my face before I say it.', 'You have asked me that already today, and the answer has not moved. Was there something else?'], e.key, '' + c)] };
  const line = HOW[o][(hashS(e.key) + c + dayOf()) % HOW[o].length], now = L.ids.find(id => id[0] === '6'), M = X.lifeTest?.MOMENTS;
  const more = T >= 55 && now && M?.[now] ? [M[now].h] : [];
  const hour = hourOf(), tired = hour >= 22 || hour < 5 ? ['And it is late. You might have noticed.'] : [];
  return { lines: [line, ...more, ...tired] }; }
// ---------- small talk: the everyday questions anyone can answer (from Rod's talk log: "what is your favorite food") ----------
// Each person gives the same answer every time; the dead answer as the dead.
// What each person likes best, and the thing to bring them (Build 11.2, Rod: "bring them their favourite food or drink or items for their hobby, like in Fable").
// Each entry is what they say, then the item that pleases them. gifts.js does the giving.
export const FAV = {
  food: [
    ['Mutton stew, the way the Wrong Cat makes it in winter, with barley in it and bread to finish the bowl. I have not found better anywhere, and I have stopped looking.', 'f_stew'],
    ['Fresh bread, still warm, with butter and nothing else. People make a great deal of fuss over food. Give me that and I am content.', 'f_bread'],
    ['Perch out of Dunmere, grilled over the fire the same day it was caught. My mother cooked it that way, and I have never wanted it any other.', 'f_grilled'],
    ['A turnip pie from the market, eaten standing up. It is not grand, but it is hot and it is honest, and it is what I look forward to at the end of a week.', 'f_pie'],
    ['Apples, as they come off the tree. We had them at harvest when I was small, a whole basket between us. One bite and I am back there.', 'f_apple'],
    ['Roast meat with onions, done slowly until the fat runs. We have it twice a year in my house, and I think about it in between.', 'f_roast'],
    ['A good hard cheese, the kind that crumbles when you cut it. I could make a meal of that and nothing else, and I often do.', 'f_cheese'],
    ['Smoked ham, cut thick. My uncle kept a smokehouse, and the smell of it was the smell of every feast day we ever had.', 'f_ham'],
    ['Smoked eel from the lake. Most people here will not touch it. They do not know what they are missing, and I am glad, because it leaves more for me.', 'f_smokedeel'],
    ['Eggs, new laid, boiled soft. It is a plain thing to name, I know. But a plain thing done well is better than a feast done badly.', 'f_egg'],
  ],
  drink: [
    ['The ale they brew here in the Vale. Marta keeps it better than she lets on. One mug at the end of the day, and I am the better for it.', 'f_ale'],
    ['Cider, when the apples have been good. It is sharp and it is cold, and there is nothing like it after a day in the sun.', 'd_cider'],
    ['Mead, when I can get it. It is too dear to drink often, and that is likely for the best. A cup of it on a cold night is worth a week of ale.', 'd_mead'],
    ['A cup of hot milk with honey before bed. It is a child\'s drink, I know. I have never grown out of it, and I do not intend to.', 'd_milk'],
    ['Red wine from the south, the dark kind. I had it once at a wedding and I have compared everything to it since. Nothing here comes close.', 'd_wine'],
    ['Nettle tea, strong and hot. I have seen what ale does to people who lean on it. I would rather keep a clear head and a warm cup.', 'd_tea'],
  ],
  hobby: [
    ['I whittle, in the evenings. Spoons, mostly, and a bird now and then. Nobody needs them. I find that I do. Good limewood is the hard thing to come by.', 'g_wood'],
    ['I play at stones with the neighbours on a rest day. I lose more than I win. It was never about the winning. My own set is short three pieces.', 'g_stones'],
    ['I sing, when I am alone. There is an old song about the road to Saltmarrow that my father knew. I could not tell you all the words now. I wish I had them written down.', 'g_songs'],
    ['When the work is finished I walk down to the lake with a line and sit a while. I do not catch much. It is the only hour of the day that is mine. I am always short of hooks.', 'g_hooks'],
    ['I keep a little garden behind the house. Flowers, not food. People think it a waste of good ground. I would plant twice as many if I had the seed.', 'g_seeds'],
    ['I read, when there is anything to read. A pedlar sold me a book of tales once and I have worn it soft. I would give a great deal for another.', 'g_tales'],
    ['I knit by the fire. Stockings, caps, whatever is wanted. It keeps my hands busy and my mind quiet. Wool is never cheap, so I unpick as much as I make.', 'g_wool'],
    ['A pipe, after supper, on the step. I do not do anything else with the time. I sit and I smoke and I watch the light go. Good leaf is the only thing I spend on myself.', 'g_leaf'],
    ['I keep bees. Two hives, behind the wall where the sun reaches. They know me by now, I think. I lost a swarm last spring for want of a skep to take it in.', 'g_skep'],
    ['I paint, a little. Nothing anyone would hang. The hills, mostly, and the lake when the light is right. Pigment costs more than bread, so I paint small.', 'g_paints'],
    ['I play the fiddle at weddings and wakes, and for myself the rest of the year. I have been one string short since midsummer, and it shows.', 'g_strings'],
    ['I bake, for the pleasure of it and not because anyone is hungry. Sweet things, when I can get the spice. I give most of it away to the neighbours.', 'g_spice'],
    ['I embroider. Borders on collars, a flower on a cuff. It is slow work and nobody notices it, and that suits me. Coloured thread is the thing I never have enough of.', 'g_thread'],
    ['I keep finches, in a cage by the window. They sing when the sun comes round to them. Feeding them through the winter takes more millet than you would think.', 'g_millet'],
    ['Dice, at the inn, for coppers. I know what the Temple says about it. I never stake more than I can lose, and I like the company. My own pair has gone missing.', 'g_dice'],
    ['I write things down. What happened that day, who said what, what the weather did. Nobody will read it. I like to think that somebody could. Ink is my one expense.', 'g_ink'],
  ],
};
// The four lands beyond the Vale have tables of their own. Someone who lives there names a local dish or drink more often than not.
// Each new land and each far-land zone adds its own here: that is where the variety in food and drink comes from.
export const FAVL = {
  north: { food: [
    ['Salt cod, soaked overnight and boiled with an onion. It is what this coast was raised on. Inlanders pull a face at it, and they are welcome to go hungry.', 'f_saltcod'],
    ['The chowder they make on the quay, thick enough to stand a spoon in. After a night on the water there is nothing else I want, and nothing else that warms me.', 'f_chowder'] ],
    drink: [['Rum, the dark kind that comes in on the southern boats. A measure of it after a cold watch, and no more than a measure. It is the only warmth some nights.', 'd_rum']] },
  west: { food: [
    ['Dried meat, cut thin and cured in the canyon wind. It keeps for a year and it tastes of smoke and salt. I have crossed the whole Reach on nothing else.', 'f_jerky'],
    ['Beans, cooked slow in the coals with a bit of fat. Nobody out here will tell you it is their favourite, and every one of them eats it gladly. I will say it.', 'f_beans'] ],
    drink: [['The whiskey they still out in the Reach. It is rough, and it is honest, and it does not pretend to be anything else. One cup when the day is done.', 'd_whiskey']] },
  south: { food: [
    ['Plantain, roasted in its skin until it splits. My grandmother sold them by the river landing. The smell of one roasting will stop me in the road.', 'f_plantain'],
    ['River fish, rubbed with red spice and wrapped in a leaf to cook. It burns the mouth the first time. After that you cannot eat fish any other way.', 'f_spicefish'] ],
    drink: [['Palm wine, drawn that morning. By evening it has turned, so you drink it in company and you drink it the same day. That is half of what is good about it.', 'd_palm']] },
  east: { food: [
    ['Ember stew, cooked in a pot buried in hot ash from one day to the next. It is the taste of home. I have never had it right anywhere outside the Cinderlands.', 'f_emberstew'],
    ['Flatbread, baked on a hot stone and eaten while it still blisters the fingers. We had little else in the bad years. I find I still want it in the good ones.', 'f_ashbread'] ],
    drink: [['Black tea, smoked over the fire before it is brewed. Outsiders say it tastes of a burned house. To me it tastes of every morning I can remember.', 'd_smoketea']] },
};
const homeLand = key => { const n = NPCS[key], w = n?.work; let p = null; if (w && w.cell === 'vale' && w.x != null) p = w; else { const b = BUILDINGS[(w?.cell || '').replace(/^in_/, '')] || BUILDINGS[n?.home]; if (b) p = b; } return p ? landOf(p.x, p.z) : 'vale'; };
const SMALL = [
  [/\b(favou?rite (food|meal|dish|supper|dinner|thing to eat)|what do you (like to )?eat|what you eat|best meal|like to eat)\b/, FAV.food.map(f => f[0]), 'I do not eat now. I remember bread, warm from the oven. I would give a great deal to taste it once more.'],
  [/\b(favou?rite (drink|ale|beer|wine)|what do you (like to )?drink|like to drink)\b/, FAV.drink.map(f => f[0]), 'Nothing passes my lips now. I miss the taste of cold water more than I ever thought I could.'],
  [/\b(how old are you|your age|what age are you|when were you born)\b/, ['Old enough to have seen the last war, and young enough to worry about the next one. I stopped counting the years some time ago.', 'Older than I look, or so people tell me. I was born in a hard winter, and that is as much as my mother ever said about it.', 'I do not rightly know. Nobody wrote it down. I count from the year of the fire, and by that reckoning I have had a fair run.', 'Not so old that I cannot work, and not so young that I enjoy it. Past that, I would rather not say.'], 'I had a number of years, once. They stopped. I do not know how many have gone by since.'],
  [/\b(weather|rain|raining|snow|storm|cold today|hot today|nice day|fine day|lovely day|the sky)\b/, ['It will turn before the week is out. You can feel it in the air in the mornings, and the birds are keeping low. I would not plan anything out of doors.', 'Fair enough for the season. We have had worse, and we will have worse again. A day like this one is not to be wasted on complaining.', 'The wind is from the north, and that never means anything good in the Vale. Keep a cloak by you if you are going far.', 'I do not mind it. Rain keeps the dust down and sun dries the washing. There is something to be said for every kind of day.'], 'I do not feel the weather. Rain goes through me now. I used to love the smell of it on dry ground.'],
  [/\b(favou?rite (pastime|thing to do)|what do you (like|enjoy)( to do| doing)\b|what do you do for (fun|pleasure)|for fun|your pastime|hobby|hobbies|spare time|free time|when you are not working)\b/, FAV.hobby.map(f => f[0]), 'There is nothing I do now for the pleasure of it. I walk. I remember. That is all there is.'],
  [/\b(are you married|your (wife|husband|sweetheart)|have you (any )?children|your children|any family|do you have (a )?family)\b/, ['That is a longer story than it sounds, and not one I tell on a first asking. Ask me where I grew up, and we may come round to it.', 'There are people I answer to, and people who answer to me. More than that I keep for those who have earned it. I mean no offence.', 'I have had family, and I have lost some of it. Get to know me a little, and I will tell you about them properly.'], 'There were people who were mine. I hope they are well. I do not go and look, for their sake.'],
];
export const favOf = (key, kind) => { if (isChild(NPCS[key])) return KIDFAV[kind](key); const i = { food: 0, drink: 1, hobby: 4 }[kind], loc = (FAVL[homeLand(key)] || {})[kind]; if (loc && hashS(key + 'local' + kind) % 10 < 6) return pickBy(loc, key, 's' + i); return pickBy(FAV[kind], key, 's' + i); };      // [what they say, the item]: the same one they name when asked
// more answers (Build 11.3: Rod asked for double)
SMALL[2][1].push('I have stopped keeping count. Somewhere past the middle of my life, I should think. The knees say older, and the heart says younger, and I believe the knees.',
  'I was born the year the river froze right across. The old people still talk about that winter. Count back from there, if you want a number.',
  'Younger than my worries and older than my wits. That is what my father used to say when he was asked, and I never had a better answer than his.',
  'I have seen a good many harvests come in, and I mean to see a good many more. I would rather not put a number on it. It makes it sound nearly finished.');
SMALL[3][1].push('There is a ring round the moon these last nights. My grandmother held that it meant rain within three days, and she was right more often than she was wrong.',
  'Dry, and it has been dry too long. The ground is cracking by the lower fields. We need two days of steady rain, and we will get a storm or nothing.',
  'It is a soft day. That is what we call it when it cannot decide between mist and rain. It will not hurt you, but you will be wet through without noticing.',
  'Cold in the mornings now. I saw frost on the trough before the sun was up. The year is turning. Get your wood in, if you have not done it already.');
SMALL[5][1].push('There is someone, and there has been for a long while. I do not talk about them to people I have only just met. It is nothing against you.',
  'That is close to the bone for a first question. I will say that I do not go home to an empty house, and leave the rest for another day.',
  'Family is a large word. Some of mine are in the ground and some are down the road, and one I have not spoken to in years. Ask me again when we know each other.');
export function smallTalk(e, text, L, st) { for (let i = 0; i < SMALL.length; i++) { const [re, lines, dead] = SMALL[i]; if (!re.test(text)) continue; const c = (st.asked['s' + i] = (st.asked['s' + i] || 0) + 1); if (isChild(e.npc) && (R.dispOf(e.npc) < 22 || i === 2 || i === 3 || i === 5)) return { lines: [kid(e.key, R.dispOf(e.npc) < 22 ? 'refuse' : { 2: 'age', 3: 'weather', 5: 'family' }[i], c - 1)] }; if (L.dead) return { lines: [dead] }; if (R.dispOf(e.npc) < 22) return { lines: [pickBy(HATE, e.key, 's' + i).replace('Find it yourself.', 'That is no business of yours.').replace('I know where it is, and I am not going to tell you. You have not earned so much as directions from me.', 'I am not going to tell you. You have not earned so much as small talk from me.')] }; if (i === 0 || i === 1 || i === 4) (st.fav = st.fav || {})[['food', 'drink', '', '', 'hobby'][i]] = 1; return { lines: [(c > 1 ? 'As I said. ' : '') + (i === 0 ? favOf(e.key, 'food')[0] : i === 1 ? favOf(e.key, 'drink')[0] : i === 4 ? favOf(e.key, 'hobby')[0] : pickBy(lines, e.key, 's' + i))] }; } return null; }
// ---------- the talk log ----------
const LOG = () => S.talkLog || (S.talkLog = []);
export function logLine(e, said, reply, miss) { const l = LOG(); l.push({ d: dayOf(), who: e.npc?.name || e.name || '?', said: String(said).slice(0, 200), reply: (reply || []).join(' ').slice(0, 400), miss: miss ? 1 : 0 }); if (l.length > 300) l.splice(0, l.length - 300); return l.length - 1; }
X.talkFlag = i => { const r = LOG()[i]; if (r) { r.flag = 1; X.toast?.('Marked. It is in the talk log, under Missed.', 'quest'); } };
X.talkLogCard = () => { const l = LOG(), flagged = l.filter(r => r.flag), missed = l.filter(r => r.miss && !r.flag), hls = l.filter(r => r.hl?.length);
  const row = r => `<div style="border-top:1px solid rgba(0,0,0,.12);padding:6px 0"><div style="font-size:12px;opacity:.65">Day ${r.d} · ${esc(r.who)}${r.flag ? ' · <b>marked</b>' : r.miss ? ' · not understood' : ''}</div><div><b>You:</b> ${esc(r.said)}</div><div style="opacity:.85">${esc(r.reply)}</div>${X.hlHtml?.(r) || ''}</div>`;
  const text = l.map(r => `Day ${r.d} | ${r.who} | ${r.flag ? 'MARKED' : r.miss ? 'NOT UNDERSTOOD' : 'ok'} | You: ${r.said} | Reply: ${r.reply}${X.hlText?.(r) || ''}`).join('\n');
  const k = card({ title: 'Talk log', cls: 'sm', body: `<p class="say" style="font-size:14px">Everything you have typed to people, newest first. Mark an answer "That missed" in the talk window when it should have understood you, or tap Highlight and mark the words in a reply that need an answer. Your log is saved with your game, so you can just tell Claude "check the log". Or tap Copy for Claude and paste it.</p>
    <p class="say" style="font-size:14px"><b>${hls.length}</b> with highlighted words · <b>${flagged.length}</b> marked · <b>${missed.length}</b> not understood · <b>${l.length}</b> in all</p>
    <div style="max-height:46vh;overflow:auto;font-size:14px">${hls.length ? '<h4 style="margin:6px 0">Highlighted</h4>' + hls.slice().reverse().map(row).join('') : ''}${flagged.length ? '<h4 style="margin:6px 0">Marked</h4>' + flagged.slice().reverse().map(row).join('') : ''}${missed.length ? '<h4 style="margin:10px 0 6px">Not understood</h4>' + missed.slice().reverse().slice(0, 60).map(row).join('') : ''}<h4 style="margin:10px 0 6px">Everything</h4>${l.slice().reverse().slice(0, 120).map(row).join('') || '<p>Nothing yet.</p>'}</div>
    <details style="margin-top:8px"><summary>Things people understand</summary><p class="say" style="font-size:14px">Who are you · How are you · What is your favourite food · What do you drink · How old are you · What do you do for fun · Where are you from · Tell me more · Where is (any place or person) · What do you know about (a neighbour) · What happened here · Do you believe in the gods · Are you happy · What do you think of (the Warden, money, strangers, death) · I am sorry · I was (something about you) · What do you know about me · That is not what I heard · Show me your wares · Any news · Goodbye. And anything they have told you about themselves, by name.</p></details>`,
    foot: (hls.length ? '<button class="pri" data-a="copyhl">Copy for Claude</button>' : '') + '<button data-a="logsync">' + (X.logSyncState?.().on ? 'Sending to Claude' : 'Send to Claude') + '</button><button data-a="copy">Copy the log</button><button data-a="clear">Clear it</button><button class="pri" data-a="close">Close</button>' });
  const hlText = 'Wayfarer: words I highlighted (they need answers)\n' + hls.map(r => `${r.who} said: "${r.reply}"\n  Highlighted: ${r.hl.join('; ')}`).join('\n');
  bind(k, { copyhl: () => { const ok = () => X.toast?.('Copied. Paste it to Claude.', 'quest'); try { navigator.clipboard.writeText(hlText).then(ok, () => X.toast?.('Could not copy. Say "check the log" to Claude instead.', 'warn')); } catch (e) { X.toast?.('Could not copy. Say "check the log" to Claude instead.', 'warn'); } }, copy: () => { const ok = () => X.toast?.('Copied. Paste it into a message.', 'quest'); try { navigator.clipboard.writeText(text).then(ok, () => fallback()); } catch (e) { fallback(); } function fallback() { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e2) { X.toast?.('Could not copy here.', 'warn'); } ta.remove(); } },
    logsync: () => { close(); X.logSyncCard?.(); }, clear: () => { S.talkLog = []; close(); X.toast?.('Talk log cleared.'); } }); open(k, { name: 'talklog' }); };
// the compass follows the way you were told
X.dirTask = () => { const d = S.world?.dirTo; if (!d) return null; const p = G.player; if (p && G.cell?.outdoor && Math.hypot(p.x - d.x, p.z - d.z) < 12) { S.world.dirTo = null; if (S.track === 'dirto') S.track = 'none'; X.toast?.(`${d.name}.`, 'place'); return null; } return { id: 'dirto', name: `The way to ${d.name}`, text: `The way to ${d.name}, as I was told it`, mark: { x: d.x, z: d.z } }; };
// a person named anywhere in a sentence: full name first, then a first name of four letters or more
export function personIn(text, not) { let best = null, bl = 0; for (const k in NPCS) { const o = NPCS[k]; if (!o?.name || k === not || /Sellsword/.test(o.name)) continue; const full = o.name.toLowerCase().replace(/[’'.]/g, ''); const first = firstOf(o).toLowerCase().replace(/[’'.]/g, '');
    for (const w of [full, first]) { if (w.length < 3 || w === 'ash' || w.length <= bl) continue; if (new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(text)) { best = o; bl = w.length; } } } return best; }
X.talkWhere = { placeIn, personIn, wayTo, whereWho, howAreYou, logLine, places, smallTalk };
