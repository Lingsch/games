// Build 13.3b: the four lands' places told in the speaker's own voice, as lorevoice.js does for the Vale.
// Only a speaker who lives in that land uses these (someone from elsewhere still says "from what I hear").
// Only for answers that do not depend on how the story has gone: nothing here says who is alive, who rules, or what has fallen.
// Voices: by faction where a land has its own (navy; the Combine and its sheriffs; Sun and Moon; the Grael), else kid, old, trade, any.
import { X } from './core.js';
import { voiceOf } from './topics.js';
import { BUILDINGS } from './places.js';
import { landOf, flat } from './world.js';

const FAC = { navy: 'navy', combine: 'law', sun: 'sun', moon: 'moon', grael: 'grael', east: 'grael' };
const voice = e => FAC[e.npc?.faction] || voiceOf(e);
const V = {
  // ---------- the Salt Coast ----------
  salt: {
    why: { navy: "Saltmarrow is a naval port first and a town second. Keep to the Admiral's rules and the marines will not look at you twice. Break one and they will not look away again.",
      kid: "You can see the whole harbour from the top of the sea wall, if the marines do not catch you up there. They always catch you.",
      old: "The sea gives this town everything it has and takes a man a month for it. That was true before the Admiral, and it will be true after her.",
      trade: "Everything that comes over the pass or off a ship goes through the Admiralty's books first. The tax is steep, but nobody robs you in the street. Not twice, anyway.",
      any: "It is a hard town, and most of us like it that way. You know where you stand here. It is usually on the wrong side of a rule you did not know about." },
    past: { navy: "This was a fishing harbour with a wall until the war. The navy came for the deep water and stayed for the wall. The town grew up around the docks, not the other way about.",
      old: "My grandfather mended nets on that quay when there were twelve boats and no flag over the gate. Then the war came, and the ships, and the Admiral. Now there are fifty boats, and none of them are ours.",
      kid: "There was a battle in the bay a long time ago. You can still find cannonballs on the beach at low tide. I have three." } },
  in_sadmiralty: {
    what: { navy: "The Admiralty. Orders, charts, the brig in the cellar and the Admiral's own rooms at the top. If you are called there, go straight up and do not touch anything on the way.",
      any: "The big stone house over the square, with the anchors on the corners. That is where the Admiral works, and where the coast is run from." },
    why: { navy: "Nobody goes in without being sent for, and nobody leaves until they are dismissed. That is not a threat. It is just how the building works.",
      kid: "There is a clock in the tower that the marines wind every morning. Wren says a man is locked in behind it. I do not believe her, but I do not go near it either.",
      trade: "Every licence on this coast is signed in that building. If your papers are wrong, that is where you will hear about it, and it will cost you." } },
  in_ssaltcellar: {
    what: { any: "The Salt Cellar, Brina Salt's tavern on the west side of the square. Ale, a bed, and every rumour that came off a ship this week.",
      navy: "The Salt Cellar. Off-duty marines drink there, and so do people we would like a word with. Brina keeps the peace better than we would." },
    why: { kid: "Brina gives me a copper to carry plates when it is busy. You hear everything. Sailors say things they should not when they have been at sea a long time.",
      old: "There has been a tavern on that spot since before the wall. The cellar under it is older than the town. I would not go down there without a lamp." } },
  in_schapel: {
    what: { any: "The Chapel of the Tides, on the east side of the square. Mother Oona keeps it. Sailors light a lamp there before a voyage and leave a coin when they get back.",
      navy: "The Chapel of the Tides. The Admiral lets Mother Oona keep it, and every crew has its names read there before it sails." },
    why: { old: "The drowned are remembered there, every one of them, by name. The list on the wall is longer than the town. I have four on it.",
      kid: "Mother Oona keeps shells in a bowl by the door. You can take one if you leave a wish. Mine has not come true yet." } },
  in_schandler: { what: { any: "Tamsin Hook's chandlery. Rope, lamp oil, tar, sailcloth, anything a ship needs and some things it should not. She sells to anyone with coin.", trade: "Tamsin's chandlery is the best stocked on the coast. She keeps a second book for what she sells to crews who do not fly the Admiral's flag." } },
  in_sforge: { what: { any: "The Anchor Forge, on the west side under the wall. Gorm Anvilsea works there. Anchors, chain, fittings for the ships, and blades for the marines.", navy: "The Anchor Forge. Gorm makes every chain on the Admiral's ships. If a link fails at sea, he will hear about it before the ship comes home." } },
  in_swrights: { what: { any: "The Shipwrights' Hall, down by the quay. Every hull on this coast was laid down there or patched there. Mind the sawpit.", kid: "They let you sweep the shavings at the Shipwrights' Hall. If you sweep long enough they let you hold the plane. I have held the plane twice." } },
  in_scompany: { what: { any: "The Iron Company's hall, east end of the quay. Sellswords. Captain Rook hires them out by the season to anyone who can pay.", navy: "The Iron Company. Hired swords who answer to Captain Rook, and to the Admiral when she pays more. We watch them, and they know it." } },
  in_squiet: { what: { any: "The Quiet House, down the north lane. Nobody knocks there. Nobody lives there either, as far as anyone will say.", old: "The Quiet House has had its shutters closed since I was a boy. Lamps behind them some nights, though. I have learned not to look." } },
  // ---------- the Red Reach ----------
  ironwater: {
    why: { law: "There is law in Ironwater, and it is the Combine's. Pay your water ticket, keep your claim papers on you, and the sheriffs will leave you be.",
      trade: "There is money in this town for anyone who sells shovels and whisky. There is very little for the men who dig. Most of them learn that in a month.",
      old: "I came for the gold like everyone else. I stayed because by the time I had any, I could not afford the road back.",
      kid: "My da says there is something under the canyon that is not gold. He went down the shaft to look and now he will not talk about it.",
      any: "It is a boom town. Everyone here owes the Combine something: water, rent, a claim fee. Nobody here owns anything outright, whatever their papers say." },
    past: { law: "Five years ago this was a dry wash and a well. Then the gold came up, and the Combine came in behind it with surveyors and sheriffs. They built the town in a summer.",
      old: "I remember when the only building here was the well-house. Then a man walked out of the canyon with a nugget the size of his fist, and the whole of the Reach came running.",
      trade: "The first store was a wagon with its tailboard down. Hix Morrow's father ran it. The town grew up around that wagon." } },
  in_iwsaloon: { what: { any: "The Dry Well, Dora Wicks's saloon on the north side of the street. Whisky, cards, a piano with half its keys, and the only beds in town that do not belong to the Combine.", law: "The Dry Well. Most of the trouble in town starts there, and Dora usually finishes it before we are called." } },
  in_iwsheriff: { what: { any: "The sheriff's office, across from the Dry Well. Sheriff Cole Vantry keeps it, and the Combine pays for it.", law: "The office. Cells at the back, wanted notices on the wall, and the claim register under lock. You can see the register if you have a ticket." },
    why: { old: "A sheriff paid by the Combine settles every claim the same way. I have watched it happen a dozen times.", kid: "There is a man in the back cell who sings at night. He sings well. The sheriff says that is no reason to let him out." } },
  in_iwcombine: { what: { any: "The Combine Office, the big house at the top of the street. Baron Silas Crane runs the Reach from there: the water, the claims, the sheriffs and the bank.", law: "Head office. Water tickets, claim fees, wages. If you have business with the Combine, it starts and ends in that building." },
    why: { trade: "Every price in Ironwater is set in that office, including mine. I do not complain about it out loud. Nobody does." } },
  in_iwstore: { what: { any: "Morrow's General, on the south side. Hix Morrow sells everything a miner needs and most of what he does not.", kid: "Hix keeps rock candy in a jar on the counter. It costs a copper. It is worth it." } },
  in_iwsmith: { what: { any: "Coldiron Smithy, on the south side of the street. Brann Coldiron sharpens picks, shoes mules and mends anything iron.", trade: "Brann does the Combine's work first and everyone else's after. If you want something today, pay him twice." } },
  // ---------- the Thornwild ----------
  itzala: {
    why: { sun: "Itzala belongs to the temples. The Sun keeps the day and the law. Walk where you are told to walk, and do not stare at what you are not meant to see.",
      moon: "The city has two temples and one river. The Sun will tell you the river is hers. The Moon remembers who was here first.",
      trade: "Trade comes to Itzala by the river, and the temples take their share at the landing. Men trade from the boats. Women may come up into the market.",
      kid: "There are jaguars carved on every step of the big stair. If you count them all you get a wish. Nobody has ever counted them all.",
      any: "Men are not let past the landing, and women are watched. That is the law of the temples, and it is older than anyone's grandmother." },
    past: { sun: "The Sun Temple was raised when the river was young, and its priestesses have kept the calendar since. Every flood and harvest is on the steps.",
      moon: "The Moon Temple is older than the Sun's. We do not say that loudly. We do not need to. The stones say it for us.",
      old: "When I was a girl the two temples sang to each other across the city at dusk. They do not do that any more. Nobody will say when it stopped, or why." } },
  in_sinn: { what: { any: "The Green Cup, on the east side of the plaza. Zeli keeps it. Cacao, river fish, and rooms for travellers the temples have allowed in.", kid: "Zeli makes cacao with chilli in it. It burns your mouth and then it is the best thing you have ever had." } },
  in_sstore: { what: { any: "Ama's Trade-House, on the west side of the plaza. Ama Netmender came down the river from the Vale and stayed. She trades northern goods for southern ones.", trade: "Ama is the only trader here who knows what things cost in the Vale. She makes a good living out of knowing it." } },
  in_ssmith: { what: { any: "Oro's Forge, by the west wall. Bronze and obsidian as much as iron. The warrior women have their blades made there.", sun: "Oro forges for the temple guard. The edges on our spears are his. He has never made a bad one." } },
  // ---------- the Cinderlands ----------
  cragholm: {
    why: { grael: "Cragholm is Grael ground. The fire under it is ours to work. Walk on the stone, not on the glow, and do not touch what is still cooling.",
      trade: "Everything in Cragholm is made from what the mountain throws up: glass, iron, slag brick. Fuel costs nothing here. Water costs a great deal.",
      old: "The war in the mountains has gone on longer than I have been alive, and longer than my mother was. You stop hearing the thunder after a while. You never stop feeling it.",
      kid: "When the hydra screams, all the glass in town hums. We have a game to see who can hum the same note. I always win.",
      any: "The ground burns, and the mountain shakes when the Titan King and the hydra fight. It is home. You learn where to step." },
    past: { grael: "Our people came to the mountain to work its fire, long before the war. The war came after. We stayed through it, because the fire was here first and we were here second.",
      old: "My grandmother said the hydra was smaller once. She also said that about the town. She was right about the town." } },
  in_cmine: { what: { any: "The Rock-Mouth, the mine at the top of Cragholm. Ore comes out of it hot. Men and Grael go into it with water on their backs.", grael: "The Rock-Mouth. It goes deeper than anyone has mapped. The lower galleries are warm enough to bake bread, and some of us do." } },
};
const LAND = { salt: 'north', ironwater: 'west', itzala: 'south', cragholm: 'east' };
const landOfPlace = k => { if (LAND[k]) return LAND[k]; const b = BUILDINGS[k.replace(/^in_/, '')]; return b ? landOf(b.x, b.z) : null; };
{ const v0 = X.loreVoice; X.loreVoice = (e, place, k) => { const p = V[place]?.[k];
    if (p) { const pl = landOfPlace(place), sl = e && (e.x != null ? landOf(e.x, e.z) : null); if (pl && sl === pl) { const t = p[voice(e)] || p.any; if (t) return t; } }
    return v0?.(e, place, k) ?? null; }; }
export const LORE_VOICED2 = Object.values(V).reduce((a, p) => a + Object.values(p).reduce((x, m) => x + Object.keys(m).length, 0), 0);
