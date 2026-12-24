// Wayfarer: talk that follows the conversation (Build 11.6). From Rod's playtest: "ossuary?" then "why do I need to
// stay out?" got a brush-off. Follow-ups failed ("why's that", "what do you mean", "what happened", "why not"),
// people dodged plain questions, sent you to ask someone else, and did not know their own world.
//   Memory: everyone remembers, for the length of a conversation, the place and the person last spoken of, what
//     you last asked, and what kind of answer they gave (a refusal, how they are, a piece of their life).
//   Follow-ups: why, why not, what do you mean, what happened, who, where, is it dangerous, how do you know, really,
//     are answered from that memory. "Why not" after a refusal is an appeal: they explain, and Speech (or being
//     someone whose job is to help) can turn it into an answer.
//   Their world: every place in the Vale and the four lands' main towns has what it is, why to be careful of it, and
//     what happened there, told the same way by anyone (some of it changes with what you have done). Everyone can
//     say who a neighbour is and what they do; trust only decides whether they gossip. Everyone can talk about
//     their own work. "Any news", "any trouble", "any work" get an answer.
//   Who helps: the Watch, gate guards, clerks, the Captain, priests and other people whose job it is always help
//     with places, people and the town. Others go by trust and temper: friends always, strangers sometimes.
//   Suggestions: after each answer, three or four natural follow-ups to what was just said come first.
// Written straight.
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import { NPCS, whereIs, callName, firstOf } from './people.js';
import { isChild, kid, kids } from './kidtalk.js';
import { BUILDINGS } from './places.js';
import { lifeOf, MOMENTS } from './lives.js';
import { placeIn, personIn, wayTo, whereWho } from './talk3.js';
import { landOf } from './world.js';
import { Q } from './quests.js';

const { st, flag } = Q;
const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pickBy = (arr, key, salt = '') => arr[hashS(key + salt) % arr.length];
const norm = raw => String(raw || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ?]/g, ' ').replace(/\s+/g, ' ').trim();
const first = callName;

// ---------- the people whose job it is to help ----------
const OFFICIAL = /Watch|Gate|Captain|Keeper of|Registrar|Clerk|Bank|Sheriff|Warden|Admiralty|harbour book|Quay|Chapel|Temple|Lantern|Letters|Deputy|Priest|Sister of/i;
export const helpful = n => !!(n && (n.guard || OFFICIAL.test(n.title || '') || /^(g\d|sn\d|iw\d|ss\d)$/.test(n.id || '')));
const trust = n => R.dispOf(n);

// ---------- what everyone knows about the places of the world ----------
// what: what it is. why: why be careful of it (or why people go). past: what happened there.
export const LORE = {
  ossuary: { what: 'A hill north of the graveyard, hollowed out long ago and filled with the old dead: bones from graves that were full, stacked in rooms under the earth. There is a door in the hillside with the seal of the Four on it.',
    why: () => flag('ossOpened') ? 'Somebody broke the seal on it, and what was kept in there is not keeping still any more. The Watch is turning people back at the road. I would do as they say.' : 'The dead are kept there, and lately they do not all stay kept. People have heard singing from inside the hill at night. The Watch says to keep out, and anyone who has been up there at dusk will tell you the same.',
    past: 'It was dug when the graveyard filled, three or four lifetimes ago, and the temple sealed it. Nobody went near it for years. Then this year the singing started, up at the old graveyard first, and then under the hill.' },
  graveyard: { what: 'The Old Graveyard, on the rise north of town. Most of Halwick\'s dead are there. Wick the gravedigger keeps it, with his lanterns.',
    why: () => st('graves') >= 100 ? 'It has been quieter since the singing was dealt with. I still would not go up after dark without a light.' : 'There has been singing up there at night, and some of the dead have been getting up out of the ground. Wick keeps his lanterns lit, and you would do well to stay inside his light after dark.',
    past: 'It has been the town\'s burying ground since there was a town. This year something started singing under it, and some of the dead began to answer.' },
  folly: { what: 'Gharro\'s tower, on the high ground south-east of town. A tall stone tower with no door, built over an old hole in the hill.',
    why: 'It is built over something nobody understands, and the ground around it hums. Osric Plumb, who built it, says it is not safe to stand under. Gharro\'s people do not like questions asked up there either.',
    past: 'Gharro paid for it with guild money, and nobody has been told what it is for. There were workings in that hill long before there was a town, old ones, and he built straight on top of them.' },
  mill: { what: 'Haskett\'s Mill, on the race below Dunmere. It grinds for most of the Vale.',
    why: () => flag('watRest') ? 'It is quiet now. For a long time it was not: cold air, the wheel turning on its own at night. Since the boy was laid to rest there has been none of that.' : 'There has been trouble at the mill. Cold air, the wheel turning on its own at night, something in the race. Haskett\'s household would tell you more than I can.',
    past: 'A boy drowned in the mill race some years back, Little Wat. Some say he never left it.' },
  dock: { what: 'Dunmere Dock, on the lake. Aldous keeps his boats there, and the ferry goes from it.',
    why: 'Dunmere is deep and very cold, and there is something in it. People have seen it. Do not swim out past the reeds, and do not go out on the water at night.',
    past: 'The lake has always taken a few, fishermen mostly. The temple\'s old bell went into it once, in a flood. Lately people say something has been coming up to look at the boats.' },
  tower: { what: 'Harron Ashlar\'s tower, on the crag to the east. He is a wizard, of a kind, and keeps to himself.',
    why: () => st('east1') >= 100 ? 'Harron is not there any more. There was a fight up there, and a light, and then nothing. The floor still hums. I would leave it alone.' : 'Harron does not like visitors, and the floor of that tower hums. Things he has made have got loose before.',
    past: 'He came here years ago and built it alone. They say he was a scholar in the city once, until something made him leave it.' },
  raid: { what: 'The Gilt Camp, out by the road: the raiders who rob the carts going west for the gold.', why: 'They will kill you for your boots. The Watch will not go near the camp in fewer than six.', past: 'They came after the gold strike in the west, and stayed to rob the people going to it.' },
  stones: { what: 'Seven standing stones in a ring, north and west past the last farm. Nobody alive put them there.', why: 'On clear nights something walks among them, burning. Harron says it is an old mistake of his, and that it does not like company.', past: 'They are older than the Vale\'s first houses. The Varr say their grandmothers\' grandmothers prayed there.' },
  varr: { what: 'The Varr camp, in the Tuskwood to the west. A few families of the horned folk live there.', why: 'They are proud, and they remember being hunted. Go in peace and they will treat you fairly. Go in any other way and they will not.', past: 'The druids bred them for the war and left them behind when it was over. They have lived in the Tuskwood since.' },
  grael: { what: 'The Grael traders: stone-folk who come down from the east to sell iron and fire-goods.', why: 'They are slow to anger and hard to cheat. Deal fairly with them and they will deal fairly with you.', past: 'They are what is left of the elementalists\' war golems. They have traded with the Vale for as long as there has been peace.' },
  sallow: { what: 'The Marsh Lamps, south-west along the lake shore, where lights move about in the reeds at night.', why: 'The lights lead people into the marsh, and the marsh does not give them back. The Sallow live out there too, and they are outlawed.', past: 'When the necromancers died, their thralls fled into the marsh. Some say the lights are theirs. Some say the lights were there first.' },
  shrine: { what: 'The Shrine of the Four, on the road out of town. Travellers stop there to pray before a journey.', why: 'The shrine itself is safe. The road past it is less so after dark.', past: 'It is older than the temple in town. The first priests of the Four set it up, before there were walls here.' },
  wolfden: { what: 'A wolf den in the rocks south-east of town, short of the Folly.', why: 'The pack hunts the roads at dusk, and there is a pale one with them that is bigger than any wolf should be.', past: 'They came down out of the hills two winters ago, and stayed.' },
  hollowoak: { what: 'A great hollow oak in the Tuskwood, west of here. You could stable a pony inside it.', why: 'Spiders have taken it, big ones. The crows that go in do not come out.', past: 'The Varr say it was a holy tree once, before the spiders.' },
  mines: { what: 'The old silver mines under the Waste, north-east of town.', why: 'The tunnels fall in, and things live down there now. Nobody who went down for the silver came up richer.', past: 'There was a silver rush there in my grandfather\'s day. It ended when the deep shafts flooded and the men who went down began not coming back.' },
  islet: { what: 'Pearler\'s Rock, out in the middle of Dunmere. Pearl divers camp on it in the summer.', why: 'The water round it is the deepest in the lake, and whatever lives in Dunmere comes up close to it.', past: 'There have been pearlers on it as long as anyone remembers. There are fewer every year.' },
  beastgraves: { what: 'The Beast-Graves, north and east of the Varr camp, where the stones have antlers set into them.', why: 'It is holy ground to the Varr. Disturb it and you will have the whole camp against you.', past: 'Every stone is a beast the Varr hunted and said sorry to.' },
  northgate: { what: 'The North Gate, at the head of the north road. The way over the pass to the Salt Coast.', why: () => flag('northOpen') ? 'It is open now. The road over the pass is long and cold, and Saltmarrow at the end of it is a hard town.' : 'It is kept shut. The Captain of the Watch keeps it shut, because of what is on the other side of the pass. You would need her word to go through.', past: 'It was built after the war, to keep the war out. It has been closed most of this year.' },
  hollin: { what: 'Little Hollin, the village down the road: farms and a few houses.', why: 'It is quiet. The road there is safe enough by day.', past: 'There was a village there before Halwick, they say. Now it is the smaller of the two.' },
  square: { what: 'Halwick, the town. The square is the middle of it, with the well, and everything else is a short walk from there.', why: 'It is safe enough by day. The Watch keeps the square.', past: 'Halwick grew up around the Kingsroad and the lake. It burned once, long ago, and was built again in stone.' },
  cellar: { what: 'The cellars under the Wrong Cat.', why: 'That is not a place for strangers. If you are meant to go down there, someone will tell you.', past: 'There have been cellars under that inn as long as there has been an inn.' },
  in_temple: { what: 'The Temple of the Four, in town. The priests and sisters keep it, and Sister Maren keeps the law of it.', why: 'You will be welcome, if you are civil.', past: 'It was built when the town was built again after the fire.' },
  in_inn: { what: 'The Wrong Cat, the inn. Beds, food and ale, and most of the town\'s news.', why: 'Marta keeps a quiet house. If you want to know what is going on in Halwick, sit there for an evening.', past: 'Marta named it, after a story the Warden does not like told. Ask Wick for the story, if you want it. Do not ask the Warden.' },
  in_smithy: { what: 'The smithy, by the square. Hetta works there.', why: 'If it is iron, she can make it or mend it.', past: 'There has been a smith on that spot since the town was rebuilt.' },
  in_watch: { what: 'The Watch house, where Captain Ilse keeps the town\'s guard and the cells.', why: 'If you have trouble, take it there. If you are trouble, they will come and find you.', past: 'It was the old toll house once, when the Kingsroad was taxed.' },
  in_bank: { what: 'Mott and Nephew, the bank. Money in and money out, at a price.', why: 'Mind what you sign there.', past: 'The Motts have kept the town\'s money for three generations.' },
  in_store: { what: 'Odda\'s general goods, by the square. Rope, lamp oil, bread, most things.', why: 'If you need it for the road, she has it.', past: 'Odda has had that shop since she was young.' },
  in_registrar: { what: 'The guild office, where Tally keeps the registers.', why: 'If you want work from the guild, or a licence, that is where you go.', past: 'The guild has kept its books there since the Kingsroad was paved.' },
  salt: { what: 'Saltmarrow, the port on the Salt Coast, over the pass to the north. The Admiral rules it.', why: 'It is a hard town. The Admiral hangs people for less than you would think, and the sea takes the rest.', past: 'It was a fishing town, and then a naval port in the war. It has been the Admiral\'s since.' },
  ironwater: { what: 'Ironwater, in the Red Reach to the west: a boom town, sprung up on the gold.', why: 'There is no law there worth the name. The Combine owns the sheriffs.', past: 'There was nothing there five years ago. Then somebody found gold in the canyon.' },
  itzala: { what: 'Itzala, down the river in the Thornwild: a city of temples, and the warrior women who keep them.', why: 'Men are not let in. Women are watched. Anyone who goes in should know which temple they are going to.', past: 'The temples were old when the Vale was forest. They have been at odds with each other for longer than anyone has kept count.' },
  cragholm: { what: 'Cragholm, in the Cinderlands to the east: Grael country, fire and ash.', why: 'The ground burns there, and there is a war in the mountains that has gone on for a hundred years.', past: 'The Titan King has fought the hydra under the mountain for longer than anyone has been alive.' },
};
const L0 = (p, k) => { const l = LORE[p.key]; if (!l) return null; const v = l[k]; return typeof v === 'function' ? v() : v; };
// who is telling it: someone from that land speaks from having been there; someone from elsewhere has what travellers say
const LANDN = { vale: 'the Vale', north: 'the Salt Coast', west: 'the Red Reach', south: 'the Thornwild', east: 'the Cinderlands' };
const spLand = e => { if (e && e.x != null && G.cell?.outdoor) return landOf(e.x, e.z); const n = e?.npc, w = n?.work; if (w && w.cell === 'vale' && w.x != null) return landOf(w.x, w.z); const b = n?.home && BUILDINGS[n.home]; if (b) return landOf(b.x, b.z); return X.playerLand?.() || 'vale'; };
// 'Wick's mother' and 'North Gate' keep their capital; 'Keeps the mill' does not
const lowTitle = t => /^\S+[’']s? |^\S+ [A-Z]|^(Dunmere|Itzala|Ironwater|Kilnlands|Sallow)$/.test(t) && !/^The /.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
const low = t => /^(A|An|The|It|There|They|Nobody|Every|Some|Something|That|This|What|Go|Men|No|Only|Most|Whatever|If|Do|Get|Deal)\b/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;
// Build 12.1: anyone may lie about what a place is or whether it is safe (lies.js)
const loreOf = (p, k, e) => { const v = e && p.key === 'in_inn' && k === 'past' ? X.topicSay?.(e, 'wrongcat')?.lines?.[0] : null; const t0 = loreOf0(p, k, e), t = v || (e && t0 === loreBase(p, k) && X.loreVoice?.(e, p.key, k)) || t0;      /* Build 13.2: place answers in the speaker's voice, only when they are local */      /* Build 13.1: the Wrong Cat's name in the speaker's own voice */ return e && X.lieLore ? X.lieLore(e, p, k, t) : t; };
function loreOf0(p, k, e) { const base = loreBase(p, k); if (!e || !LORE[p.key]) return base; const pl = landOf(p.x, p.z), sl = spLand(e); if (pl === sl) return base;
  if (k === 'past') return hashS(e.key + p.key) % 3 === 0 ? `I could not tell you its history. I have never been to ${LANDN[pl] || 'that country'}, and I do not know anyone who stayed there long.` : `I am not from ${LANDN[pl] || 'there'}, so I only have what travellers say. ${base}`;
  return `${pickBy(['From what I hear, ', 'I have never been there myself, but ', 'Travellers say '], e.key, p.key)}${low(base)}`; }
const loreBase = (p, k) => L0(p, k) || ({ what: `${p.name}. I can tell you where it is, but I could not tell you much more about it than that.`, why: `I do not know of any reason to keep away from ${p.name}. That is not the same as there being none.`, past: `I do not know its history. Somebody older might.` })[k];

// ---------- their own work ----------
const WORK = [
  [/Watch|Gate|Quay|Captain|Sheriff|Deputy|Admiralty/i, 'I keep the peace, or the part of it I am given: the gate, the road, the square. Most days that means standing and watching. Some days it does not.', 'If something is wrong in this town, we hear about it first. If you see anything, tell one of us.'],
  [/Smith|Forge|Armory/i, 'Iron. Mending, mostly: hinges, ploughshares, a sword now and then for somebody who has decided they need one. I have a commission on the anvil now that will take me most of the week.', 'If you want something made, bring me the metal or the coin. Good steel takes time, and I will not rush it.'],
  [/Wrong Cat|Gull and Gale|Salt Cellar|Green Cup|Dry Well|inn/i, 'I keep the house: rooms, food, ale, and the peace inside my own walls. I hear most of what is said in this town, sooner or later.', 'If you want a bed, I have them. If you want news, sit in the corner for an evening and listen.'],
  [/Keeper of the Fourfold|Temple|Chapel|Choir|Priest/i, 'I keep the rites of the Four: the hours, the burials, the blessings. And I listen, which is most of the work.', 'If you have something on your conscience, the temple is open. If you only want somewhere quiet, it is open for that as well.'],
  [/Bank|Mott/i, 'Money. People bring it to us to keep, and borrow it from us when they need it, and we write all of it down.', 'If you want to keep your coin safe, or need a loan, we can talk terms.'],
  [/Registrar|Clerk/i, 'I keep the registers: who belongs to which guild, who owes dues, who has a licence and who does not.', 'If you want guild work, I can tell you who is hiring.'],
  [/General|Goods|store|Every trade|Trader|Chandler|Salt and fish|Buys and sells/i, 'I sell what people need: rope, oil, bread, nails, the things you only notice when you run out of them.', 'Have a look at what I have. If I do not have it, I can tell you who does.'],
  [/Farm|Pasture|Hollin|Greengrocer/i, 'The land. There is always something that needs doing: a fence, a field, a beast that has got out. It does not stop for weather.', 'It is honest work, and it feeds the town. Nobody thanks a farmer until the bread runs out.'],
  [/Fish|Net|Dunmere|Rope|Fisherman/i, 'The water. Nets, lines, boats, and mending all three. The lake gives what it gives.', 'It has been giving less this year, and nobody wants to say why.'],
  [/Herb|Granny/i, 'Remedies. Herbs for the cough, salves for burns, something for the women who cannot sleep. People come to me before they go to the temple.', 'If you are hurt, or sick, come to me. Bring your own jar.'],
  [/Gravedigger|lantern|Lantern/i, 'The dead. I bury them and keep their ground, and lately I keep the lanterns lit up there as well, all night.', 'It is quiet work, mostly. This year it has not been quiet.'],
  [/Builder|Weaver|Dyer|Hides|baker|Sweets/i, 'My trade, the same as every day. It keeps a roof over me and bread on the table, and I am good at it.', 'If you need work done, ask. I do not do it for nothing, but I do it properly.'],
  [/Hermit|Wizard/i, 'Study. Things most people would rather not know about, written down carefully so that somebody does not have to learn them the hard way.', 'If you want to learn anything from me, you will have to be patient.'],
];
function workOf(n) { const t = `${n.title || ''} ${n.name}`; for (const [re, a, b] of WORK) if (re.test(t)) return [a, b]; return [`${n.title ? n.title + '. ' : ''}I work, the same as everyone. It keeps me fed.`, 'It is not much to talk about, but it is mine.']; }

// ---------- memory of the conversation ----------
const CV = {};
const cv = e => { const c = CV[e.key]; if (!c || G.time - c.t > 180 || c.day !== dayOf()) return CV[e.key] = { t: G.time, day: dayOf(), place: null, person: null, kind: '', lastQ: '', tried: 0 }; c.t = G.time; return c; };
const REFUSE = /(I do not talk about|not going to tell|not for me to say|keep mine|Find it yourself|I would rather not|have not earned|Ask someone|none of your|no business of yours|I keep for those|Get to know me|not meant to talk|I do not go back to it|Keep it for somebody|not something I|You have no cause|Ask [A-Z][a-z]+\. I)/;
function remember(e, text, r) { const c = cv(e), rep = (r?.lines || []).join(' '), rn = norm(rep);
  const fromRep = !r?.follow, p = placeIn(text) || (fromRep ? placeIn(rn) : null), o = personIn(text, e.npc?.id) || (fromRep ? personIn(rn, e.npc?.id) : null); if (p) c.place = p; if (o) c.person = o;
  if (r?.kind) c.kind = r.kind; else if (REFUSE.test(rep)) c.kind = 'refuse'; else if (/\b(how are you|how are things|how have you been|hows it going|how goes)\b/.test(text)) c.kind = 'how'; else if (/\b(grew up|childhood|your past|your life|grow up|tell me more|go on|your family|^m |^p )\b/.test(text)) c.kind = 'moment'; else if (r?.miss) c.kind = 'miss'; else c.kind = 'said';
  if (!r?.follow) c.lastQ = text; c.lastRep = rep; }

// ---------- follow-ups ----------
const FU = {
  whyNot: /^(why not|how come not|whyever not|please|come on|i need to know|i really need to know|its important|it is important|you can tell me|i wont tell anyone|go on tell me)\b/,
  why: /^(why|whys that|why is that|why so|how come|what for|why would|why should|why do|why does|why must|why is|why are|why cant|why can i not)\b/,
  mean: /^(what do you mean|what does that mean|meaning|explain|how so|like what|such as|what are you saying|what is that supposed to mean)\b/,
  happened: /^(what happened|what happened there|what happened to (him|her|them|it)|what went on|what was that about|and then what|what then)\b/,
  who: /^(who|whos that|who is that|who is he|who is she|who are they|who was that|who was he|who was she|who is this|who)\s*\??$/,
  where: /^(where|wheres that|where is that|where is it|where is he|where is she|where are they|where can i find (him|her|them|it)|how do i get there|how do i get to it|which way|where is (he|she|it) now)\s*\??$/,
  danger: /\b(dangerous|safe|is it bad|should i go|should i be worried|is it worth|any danger|what is in there|whats in there|whats there|what is there|what is inside|whats inside)\b/,
  what: /^(what is it|whats that|what is that|what is this|tell me about it|tell me more about it|what about it|what is the place)\b/,
  know: /^(how do you know|who told you|says who|how would you know|where did you hear)\b/,
  really: /^(really|are you sure|honestly|truly|is that true|no way|seriously)\b/,
};
const WHY_HOW = {
  fatalist: ['Because that is how days go, if you let them. I stopped expecting more of them a long time ago, and I have been easier since.'],
  grateful: ['Because I have seen how bad it can be, and this is not that. I try to remember it on the hard mornings.'],
  bitter: ['Because nothing I am owed ever comes, and everything I owe arrives on time. You asked.'],
  devout: ['Because the Four have kept me, and I try to keep their days in return. It is a simple life, but it holds.'],
  striver: ['Because there is work to be done and I am the one doing it. The rest takes care of itself if you keep moving.'],
};
WHY_HOW.child = kids('', 'why');
function persuade(e, c) { const n = e.npc, T = trust(n), lifeQ = /\b(grew up|childhood|your past|your life|family|parents|born|tell me more|go on)\b/.test(c.lastQ);
  if (c.tried >= 2) return { lines: ['I have told you why. Asking again will not change it.'], kind: 'refuse', follow: 1 };
  c.tried++; const sp = R.sk('speech') || 5, ok = (helpful(n) && !lifeQ) || T >= 58 || (sp + T * .6 + (hashS(e.key + c.lastQ + dayOf()) % 30)) >= 62;
  if (ok && c.lastQ) { const r = asked(e, c.lastQ, 30); if (r && !REFUSE.test((r.lines || []).join(' '))) { R.gain?.('speech', 2); return { ...r, lines: [helpful(n) ? 'You are right. That is what I am here for.' : 'Very well. Since you ask it like that.', ...r.lines], kind: 'said', follow: 1 }; } }
  R.gain?.('speech', .5);
  return { lines: [T < 22 ? 'Because I do not like you, and I do not owe you anything. That is the whole of it.' : lifeQ ? 'Because it is mine, and I do not hand it to people I have only just met. Come back when I know you better, and ask me again.' : 'Because I do not know you. This town has had a bad year, and people have learned to be careful who they talk to. That is not about you. Give it time.'], kind: 'refuse', follow: 1 }; }
// ask the base again, as if they trusted you a little more
const BASE = { say: null };
function asked(e, text, bump) { const s = S.npc[e.key] = S.npc[e.key] || {}, d0 = s.disp || 0; s.disp = d0 + bump; try { return BASE.say(e, text, []); } finally { s.disp = d0; } }
function aboutPerson(e, o, deep) { const n = e.npc, w = whereIs(o, 12), bn = w && w.cell && w.cell !== 'vale' ? BUILDINGS[w.cell.replace(/^in_/, '')]?.name : null;
  if (o.id === n.id) return { lines: ['That is me. You are talking to me.'] };
  const dead = S.npc[o.id]?.dead, base = `${o.name}${o.title ? `, ${lowTitle(o.title)}` : ''}`.replace(/\.+$/, '') + '.';
  const where = dead ? `${first(o)} is dead. I am sorry to be the one to tell you.` : bn ? `You will usually find ${first(o)} at ${bn}.` : w && !w.gone ? `${first(o)} is about the town most days.` : `I have not seen ${first(o)} in a while.`;
  const lines = [`${base} ${where}`];
  if (deep) { const L = lifeOf(o.id), g = L?.core?.map(id => MOMENTS[id]?.g).filter(Boolean)[0]; // Build 12.8: officials give facts to anyone, but gossip only to people they trust (the Captain and the Watch
    // were passing on what neighbours say to strangers)
    if (g && (helpful(n) ? trust(n) >= 55 : trust(n) >= 45)) lines.push(g); else if (helpful(n)) lines.push(pickBy(['That is what the rolls say. What people say about them is not my business to repeat.', 'That is all I know for certain, and I keep to what I know for certain.', 'Anything more than that is talk, and I do not pass on talk to people I do not know.'], e.key, o.id)); else lines.push(`Beyond that, it is ${first(o)}'s business, and you would do better to ask them yourself.`); }
  return { lines }; }
function followUp(e, text) { const c = cv(e), n = e.npc, you = !FU.mean.test(text) && /\b(you|your|yourself|here|this town)\b/.test(text), p = you ? null : c.place, o = you ? null : c.person, short = text.split(' ').length <= 9;
  const named = placeIn(text), nameP = personIn(text, n.id);
  // Build 12.1: "is that true?" after a lie presses it (lies.js)
  { const pr = X.liePress?.(e, text); if (pr) return pr; }
  // "why not" after a refusal: an appeal
  if (FU.whyNot.test(text) && c.kind === 'refuse') return persuade(e, c);
  if (/^why not\b/.test(text) && c.kind !== 'refuse' && c.kind !== 'moment') return { lines: ['I have not refused you anything. Ask me again, plainly, and I will answer it if I can.'], follow: 1 };
  if (FU.why.test(text) && c.kind === 'refuse' && short && !named) return persuade(e, c);
  // after "how are you"
  if (c.kind === 'how' && short && !named && !nameP) { const L = lifeOf(e.key);
    if (FU.why.test(text) || FU.mean.test(text)) return { lines: [isChild(e.npc) ? kid(e.key, 'why') : pickBy(WHY_HOW[L?.outlook] || WHY_HOW.fatalist, e.key, 'why')], kind: 'how', follow: 1 };
    if (FU.happened.test(text) || /\b(on your mind|wrong|the matter|troubling you|bothering you)\b/.test(text)) { const id = L?.ids?.slice().reverse().find(id => MOMENTS[id]); if (id && trust(n) >= 30) { const r = X.lifeChipSay?.(e, 'm:' + id, []); if (r?.lines) return { ...r, kind: 'moment', follow: 1 }; } return { lines: [trust(n) < 30 ? 'Nothing I would talk about with someone I have just met.' : 'Nothing that would mean anything to you. The year has been hard on everyone here, and I am no different.'], kind: 'said', follow: 1 }; } }
  // after a piece of their life
  if (c.kind === 'moment' && short && !named && !nameP && (FU.whyNot.test(text) || FU.why.test(text) || FU.mean.test(text) || FU.happened.test(text) || /^(and|then|go on|what next|what did you do)\b/.test(text))) { const r = asked(e, 'tell me more', 25); if (r?.lines) return { ...r, kind: REFUSE.test(r.lines.join(' ')) ? 'refuse' : 'moment', follow: 1 }; }
  // about a place: named now, or the one last spoken of
  const own = named && (named.key === 'in_' + (n.home || '') || named.key === n.work?.cell); if (own) return null;
  const P = named || (short ? p : null);
  if (P && (FU.why.test(text) || FU.danger.test(text) || /\b(stay out|keep out|keep away|stay away|not go|shouldnt go|avoid)\b/.test(text))) return { lines: [loreOf(P, 'why', e)], kind: 'place', follow: 1 };
  if (P && (FU.happened.test(text) || /\b(what happened|history|story)\b/.test(text))) return { lines: [loreOf(P, 'past', e)], kind: 'place', follow: 1 };
  if (P && (FU.mean.test(text) || FU.what.test(text) || (named && /^(what is|whats|tell me about|what about|have you been to|do you know)\b/.test(text)))) return { lines: [loreOf(P, 'what', e), ...(FU.mean.test(text) ? [loreOf(P, 'why', e)] : [])], kind: 'place', follow: 1 };
  if (!named && p && short && FU.where.test(text)) return wayTo(e, p);
  if (P && FU.really.test(text)) return { lines: ['I am sure. Ask anyone in town and they will tell you the same.', loreOf(P, 'why', e)], kind: 'place', follow: 1 };
  if (P && FU.know.test(text)) return { lines: [pickBy(['Everyone here knows it. You live in a town long enough and you hear these things.', 'I have been there myself, once, and once was enough. The rest I had from people I trust.'], e.key, P.key)], kind: 'place', follow: 1 };
  // about a person
  const O = nameP || (short ? o : null);
  if (O && !nameP && FU.where.test(text)) return whereWho(e, O);
  if (O && (FU.who.test(text) || (nameP && /^(who is|whos|who was|do you know|tell me about|what about|what does .* do)\b/.test(text)))) return aboutPerson(e, O, true);
  if (O && !named && (FU.happened.test(text) || FU.why.test(text) || FU.mean.test(text))) return aboutPerson(e, O, true);
  // "what do you mean" with nothing to hang it on
  if (short && FU.mean.test(text) && c.lastRep) return { lines: [c.kind === 'miss' ? 'I mean I did not follow you. Ask me plainly about a place, a person, the news, or my work, and I will tell you what I know.' : 'Only what I said. I do not have more to it than that.'], follow: 1 };
  return null; }

// ---------- things anyone can answer ----------
function plain(e, text) { const n = e.npc;
  if (/\b(what are you working on|what do you do here|what is your work|what work do you do|what do you sell|what do you make|how is business|hows business|are you busy|busy today|what is your trade|what do you do for a living|whats your job|what is your job|what do you do)\b/.test(text) && !/\bfor fun\b/.test(text)) return { lines: workOf(n), kind: 'work' };
  if (/\b(any news|whats new|what is new|heard anything|any gossip|anything happening|whats going on|what is going on|any trouble|trouble around|anything i should know|what should i know|is it safe here|whats happening)\b/.test(text)) { if (isChild(n)) return { lines: [kid(e.key, 'news', dayOf() + (text.length % 2))], kind: 'news' }; let r = X.rumor?.(); for (let k = 0; k < 4 && r && helpful(n) && trust(n) < 55 && /the newcomer/.test(r); k++) r = X.rumor?.(); /* Build 12.8: officials do not pass on talk about you to strangers */ return { lines: [r ? `${helpful(n) ? 'Here is what the Watch has heard.' : 'Only what people are saying.'} ${r}` : 'Nothing new that I have heard. It has been a quiet few days, which is not the same as a good few days.'], kind: 'news' }; }
  if (/\b(any work|need help|need any help|can i help|looking for work|is there work|got any work|any jobs|need anything doing|how can i help)\b/.test(text)) return { lines: [helpful(n) ? 'There is always work for someone willing. Ask around the square, and look at the notices outside the guild office. The Captain of the Watch pays for trouble dealt with.' : 'Not from me, not today. But there is trouble enough in this town for anyone who wants it. Ask at the inn, or the Watch house.'], kind: 'work' };
  return null; }

// ---------- a better "I did not follow" ----------
const MISS = {
  fatalist: ['I do not know what you are asking me.', 'I did not follow that.'],
  grateful: ['I am sorry, I did not follow you.', 'Forgive me, I do not understand what you are asking.'],
  bitter: ['I do not know what you are on about.', 'Say that plainly, or not at all.'],
  devout: ['I do not understand you, I am afraid.', 'I am not sure what you are asking me.'],
  striver: ['I did not catch what you mean.', 'You have lost me there.'],
};
function betterMiss(e, text, r) { const c = cv(e), L = lifeOf(e.key), o = L?.outlook || 'fatalist', a = isChild(e.npc) ? kid(e.key, 'miss', hashS(text) % 5) : pickBy(MISS[o] || MISS.fatalist, e.key, text);
  const p = c.place, who = c.person; let tail;
  const pro = /\b(it|that|there|him|her|them|they|he|she)\b/.test(text) && text.split(' ').length <= 8;
  if (p && pro) tail = `If you are asking about ${p.name}: ${loreOf(p, 'what', e)}`;
  else if (who && pro) tail = `If it is ${first(who)} you mean, ask me who ${first(who)} is, or where to find them.`;
  else tail = isChild(e.npc) ? kid(e.key, 'missTail') : 'Ask me about a place, or a person, or my work, or what people are saying, and I will tell you what I know.';
  return { ...r, lines: [`${a} ${tail}`], kind: 'miss' }; }

// ---------- the wrap ----------
{ const s0 = X.lifeSay; BASE.say = s0;
  X.lifeSay = (e, raw, labels = []) => { const n = e?.npc, text = norm(raw); if (!n || !text) return s0(e, raw, labels);
    let r = null; try { r = followUp(e, text) || null; } catch (err) { r = null; }
    if (!r) { const b = s0(e, raw, labels); if (b && (b.click || b.close)) return b; r = b; }
    if (r && !r.follow) { const pl = plain(e, text); if (pl && (r.miss || (!isChild(n) && (r.lines || []).join(' ').length < 60))) r = pl; }
    // the people whose job it is to help do not refuse plain questions about places, people and the town
    // (17.3: their own childhood is not a plain question. "Where did you grow up" has a `where` in it, and the Watch told all of it to anybody.)
    if (r && !r.follow && helpful(n) && !/\b(gr[eo]w up|childhood|born|family|your (life|past|story|home|parents|mother|father))\b/.test(text) && REFUSE.test((r.lines || []).join(' ')) && (placeIn(text) || personIn(text, n.id) || /\b(town|here|news|trouble|who|where)\b/.test(text))) { const r2 = asked(e, raw, 40); if (r2?.lines && !REFUSE.test(r2.lines.join(' '))) r = r2; }
    // nobody refuses to say who a neighbour is: trust only decides whether they gossip
    if (r && !r.follow && /\bAsk [A-Z][\w.' -]+\. I do not talk about my neighbours/.test((r.lines || []).join(' '))) { const o = personIn(text, n.id); if (o) r = { lines: [...aboutPerson(e, o, false).lines, `More than that is ${first(o)}'s own business. I do not talk about my neighbours to people I do not know yet.`] }; }
    if (r?.miss) r = betterMiss(e, text, r);
    remember(e, text, r); return r; };
  const c0 = X.lifeChipSay; X.lifeChipSay = (e, s, labels) => { if (s && s.startsWith('f:')) return X.lifeSay(e, s.slice(2), labels); const r = c0(e, s, labels); if (r && !r.click && !r.close && !/^(m:|p:|x:)/.test(s)) remember(e, norm(s), r); if (r && (s.startsWith('m:') || s.startsWith('p:'))) remember(e, s.startsWith('m:') ? 'm ' + s : 'p ' + s, { ...r, kind: REFUSE.test((r.lines || []).join(' ')) ? 'refuse' : 'moment' }); return r; };
  // the suggestions: what follows from what was just said, first
  const h0 = X.lifeChips; X.lifeChips = e => { const base = h0(e) || [], c = CV[e.key], out = [];
    if (c && G.time - c.t < 180) { const p = c.place, o = c.person, w = p ? p.name.replace(/^The /, 'the ') : '';
      if (c.kind === 'refuse') out.push({ t: 'Why not?', say: 'f:why not' });
      if (c.kind === 'how') { out.push({ t: 'Why is that?', say: 'f:why is that' }); out.push({ t: 'What is on your mind?', say: 'f:what is on your mind' }); }
      if (c.kind === 'moment') { out.push({ t: 'What happened then?', say: 'f:what happened then' }); out.push({ t: 'I am sorry', say: 'i am sorry' }); }
      if (p && c.kind !== 'refuse') { const pl = /s\b/.test(w.split(/[ ,]/)[1] || w) && !/&/.test(w), isW = pl ? 'are' : 'is'; out.push({ t: `What ${isW} ${w}?`, say: `f:what is ${p.words[0]}` }); out.push({ t: `${pl ? 'Are' : 'Is'} ${w} dangerous?`, say: `f:is ${p.words[0]} dangerous` }); out.push({ t: `What happened at ${w}?`, say: `f:what happened at ${p.words[0]}` }); if (c.kind === 'place') out.push({ t: 'How do I get there?', say: 'f:how do i get there' }); }
      if (o) { out.push({ t: `Who is ${first(o)}?`, say: `f:who is ${firstOf(o).toLowerCase()}` }); out.push({ t: `Where can I find ${first(o)}?`, say: `f:where is ${firstOf(o).toLowerCase()}` }); } }
    if (!c || !['work', 'news'].includes(c.kind)) { out.push({ t: 'What do you do here?', say: 'f:what do you do here' }); out.push({ t: 'Any news?', say: 'f:any news' }); }
    const seen = new Set(); return [...out.slice(0, 5), ...base].filter(x => !seen.has(x.t) && seen.add(x.t)).slice(0, 15); }; }

X.talk4Test = { LORE, followUp, helpful, workOf, cv: k => CV[k], reset: k => { delete CV[k]; } };
