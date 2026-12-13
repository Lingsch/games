// Wayfarer: the other three Vale lines, built to the Choir's depth (Build 15.8). Rod (12 December): "build it out so
// there's parity between the 4 storylines". The Choir line (choir.js) has four quests and twenty-five things under
// them that can break, each kept by someone or something and each breaking for its own reason. The Folly, Harron and
// the River now have the same: a fourth quest each (The Hill's Weight, Who Holds the Door, The Flood Mark), twenty-five
// holds each, a handful of proper endings, and an end made of what broke (held, scarred or fell). As with the Choir,
// nothing here is shown to the player. What they get is what the town gets: talk that does not quite say, and the
// trouble itself coming closer at night. The Vale's fall (vfall.js) reads how each line ended.
import { G, S, X, dayOf, hourOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { NPCS, npcAlive } from './people.js';
import { MOBS, ITEMS } from './data.js';
import { Q } from './quests.js';
import { BUILDINGS } from './places.js';

const { topic, st, flag, setFlag, set, give, pay, has, disp, learn, QD } = Q;

// ---------- shared ----------
const LS = k => { const w = S.world.lines || (S.world.lines = {}); return w[k] || (w[k] = { start: 0, day: 0, broke: {}, rep: {}, seen: {}, away: 0 }); };
const jailed = k => (S.npc[k]?.jail || 0) > dayOf(), gone = k => !npcAlive(k) || jailed(k);
const name = k => NPCS[k]?.name || 'someone';
const life = k => X.lifeOf?.(k, false, true) || { ids: [], stand: [] };
const hasM = (k, ids) => ids.find(id => life(k).ids.includes(id));
const heard = (k, id) => !!(S.world.lifeKnown?.[k]?.[id] || (S.npc[k]?.life?.rev?.[id] || 0) >= 2);
const HAL = () => Object.keys(NPCS).filter(k => X.lifeTest?.townOf(NPCS[k]) === 'halwick' && !gone(k) && !life(k).none);
const WATCH = ['ilse', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'corvin'];
const GRIEF = ['5d', '6a', '6l', '2g', '5j', '5k'];
const EW = () => S.world.east || {};
const spot = k => G.cells.vale?.spots?.[k];
// the line whose holds are being checked just now (each check reads it)
let cur = 'folly';
const since = () => LS(cur).start ? dayOf() - LS(cur).start : -1, after = n => since() >= n;
const weak = (keys, ids) => { const c = LS(cur); for (const k of keys) { if (!NPCS[k] || gone(k) || c.rep[k] || S.world.choir?.rep?.[k]) continue; const id = hasM(k, ids); if (id && !heard(k, id)) return { k, id }; } return null; };
const mark = (key, fn) => { const c = LS(cur); if (!c.seen[key] && fn()) c.seen[key] = dayOf(); return c.seen[key] ? dayOf() - c.seen[key] : -1; };
const brokeWho = () => Object.values(LS(cur).broke).map(b => b.who).filter(Boolean);
const witness = (what) => ({ id: 'witness', name: 'The one who knew', part: 'town', sign: 'Somebody started to tell the baker something on Tuesday, and then bought a loaf.',
  check: () => { if (!after(10)) return null; const bad = brokeWho(); for (const k of HAL()) { const L = life(k); if (L.ids.includes('5m') && L.who && bad.includes(L.who.key) && !heard(k, '5m')) return { who: k, how: `${name(k)} knew about ${name(L.who.key)} and ${what}, and said nothing, and nobody asked them.` }; } return null; } });
const warden = what => ({ id: 'warden', name: 'The Warden', part: 'town', sign: 'The Watch-house lamp was out by ten. It has never been out by ten.',
  check: () => gone('ilse') ? { who: 'ilse', how: `The Warden is gone. There is nobody left with the standing to ${what}.` } : null });

// ---------- the new items ----------
const M = (id, n, d, val = 0, wt = .5) => { if (!ITEMS[id]) ITEMS[id] = { id, name: n, type: 'misc', val, wt, quest: 1, d }; };
M('x_props', 'A Cart of Pit Props', 'Twelve props, cut to length. The ground under Halwick is to sit on them.', 0, 4);
M('x_wardbook', "Harron's Ward-Book", 'Small, black, sealed with wax and string. Whoever can read it can hold a door.');
M('x_floodmark', 'The Flood Rubbing', "A rubbing of the '61 mark on the mill wall. It is higher than you would like.");

// =====================================================================================================
// Gharro and the Folly
// =====================================================================================================
const FOLLY = [
  // ---- the tower ----
  { id: 'plumb', name: 'The builder', part: 'tower', sign: 'Somebody has been asking at the Cat whether anyone has seen Osric Plumb. Nobody had thought to look.',
    check: () => gone('plumb') ? { who: 'plumb', how: 'Osric Plumb is gone. He was the only one who had been down the shaft under the Folly and knew how far it ran.' } : null },
  { id: 'plans', name: 'The plans', part: 'tower', sign: 'There is a new course of stone on the Folly. Nobody heard it go up.',
    check: () => flag('follyEnd') === 'thorne' && mark('plansT', () => true) >= 6 ? { who: 'thorne', how: 'Gharro got his plans back and kept building. Every course of stone on the Folly is weight the hill was never asked to carry.' } : null },
  { id: 'guard', name: 'The guard on the hill', part: 'tower', sign: 'The watch fire at the foot of the Folly was cold this morning.',
    check: () => flag('follyEnd') === 'watch' && gone('g6') ? { who: 'g6', how: 'The watchwoman on the hill is gone, and nobody was sent to take her place. Gharro\'s men were digging by lantern light within the week.' } : null },
  { id: 'hole', name: 'The hole under the tower', part: 'tower', sign: 'Carts going past the Folly at night have started to take the long way round.',
    check: () => after(10) && st('folly') < 100 ? { how: 'Nobody went up the Folly to talk Osric down. He sat on the plans, and Gharro dug the footings deeper without them.' } : null },
  { id: 'scaffold', name: 'The scaffolding', part: 'tower', sign: 'The scaffold on the Folly creaks in the wind now. It did not use to.',
    check: () => { const w = after(8) && weak(['plumb', 'hetta', 'bram', 'odd', 'hobb'], ['6h']); return w ? { who: w.k, how: `${name(w.k)} sold the good timber out of the Folly's scaffold and put green wood back in its place.` } : null; } },
  // ---- the cellars ----
  { id: 'gate', name: 'The gate under the Cat', part: 'cellars', sign: 'There is mud on the stairs of the Wrong Cat that did not come in from the street.',
    check: () => gone('odd') ? { who: 'odd', how: 'Big Odd is gone and nobody minds the gate under the Cat. People go down further than the cellars now, and some of them come back up.' } : null },
  { id: 'sticks', name: 'The tally sticks', part: 'cellars', sign: 'Three households paid a debt this week that nobody knew they had.',
    check: () => flag('cellarEnd') === 'thorne' && mark('sticksT', () => true) >= 5 ? { who: 'thorne', how: 'Gharro read Mags\'s tally sticks. Everyone who ever sold her a spoon pays him now, and the ones who cannot pay dig for him under the hill.' } : null },
  { id: 'mags', name: 'Mags', part: 'cellars', sign: 'The cellar market has moved. Nobody will say where to. Lower, is all anyone says.',
    check: () => flag('cellarEnd') === 'watch' && mark('magsW', () => true) >= 7 ? { who: 'mags', how: 'With Mags gone, the market under the Cat did not close. It moved down, into workings nobody had a map of, and Mags was the only one who knew where to stop digging.' } : null },
  { id: 'deep', name: 'The cellars below the cellars', part: 'cellars', sign: 'The Wrong Cat\'s cellar door has a new bar on it, on the inside.',
    check: () => after(12) && st('cellars') < 30 ? { how: 'Nobody went down under the Cat. Whoever was in the cellars below the cellars dug toward the Folly, and met the shaft coming the other way.' } : null },
  { id: 'well', name: 'The well by the Wrong Cat', part: 'cellars', sign: 'The well by the Wrong Cat tastes of iron again.',
    check: () => after(14) && st('cellars') < 100 ? { how: 'The workings broke into the spring that feeds the well by the Wrong Cat. The water under the town found somewhere new to go.' } : null },
  // ---- the ledger ----
  { id: 'tally', name: 'The dues going east', part: 'ledger', sign: 'Somebody saw a guild seal on a cart going east. It was probably nothing.',
    check: () => flag('ledger') === 'sold' && mark('ledgerS', () => true) >= 3 ? { who: 'tally', how: 'You sold Tally his second ledger back. The guild dues kept going east, a tenth of every crown, to be counted by something at the bottom of the hill.' } : null },
  { id: 'edwin', name: 'The one who was counting', part: 'ledger', sign: 'The Registrar\'s side door has been left open two nights running.',
    check: () => gone('edwin') ? { who: 'edwin', how: 'Edwin Marsh is gone. He was the only one in the Registrar\'s office who was still counting.' } : null },
  { id: 'dues', name: 'The guild dues', part: 'ledger', sign: 'Teller Mott has been adding up the same column all week.',
    check: () => after(8) && st('ledger') < 20 ? { how: 'Nobody went looking for the second ledger. Every tenth crown of the guild dues went on going east.' } : null },
  { id: 'pim', name: 'The clerk\'s desk', part: 'ledger', sign: 'The Registrar\'s office has a new lock on the drawer that used to be Tally\'s.',
    check: () => { if (!flag('tallyJailed')) return null; const w = after(6) && weak(['pim', 'mott'], ['6h']); return w ? { who: w.k, how: `${name(w.k)} took over Tally's desk, and Tally's habits with it.` } : null; } },
  { id: 'vault', name: 'The bank\'s vault', part: 'ledger', sign: 'The bank opened late on market day. The teller said it was the lock.',
    check: () => { const w = after(10) && weak(['mott', 'pim', 'edwin', 'bryn'], ['6f']); return w ? { who: w.k, how: `${name(w.k)} owed Gharro money, and paid it in keys. The bank's vault sits on the old workings, and Gharro's men have been under it.` } : null; } },
  // ---- the hill's weight (The Hill's Weight) ----
  { id: 'props', name: 'The pit props', part: 'shore', sign: 'A prop under the Cat has bowed in the middle. Somebody has chalked a face on it.',
    check: () => flag('propsFrom') === 'bryn' && mark('propsB', () => true) >= 6 ? { who: 'bryn', how: 'The props from Bryn Holloway were green wood stained to look seasoned. They bowed within the week, and the ground they held came down a hand\'s width.' } : null },
  { id: 'rent', name: 'Who set the props', part: 'shore', sign: 'There is a man from the Hand at every cellar door on Mill Street, with a book.',
    check: () => flag('shoreEnd') === 'thorne' && mark('rentT', () => true) >= 5 ? { who: 'thorne', how: 'Gharro\'s men set the props, and charge rent for every one. Where the rent was late, the prop came out again.' } : null },
  { id: 'bare', name: 'The workings, unshored', part: 'shore', sign: 'A crack has opened across the floor of the Registrar\'s office. Pim has put a rug over it.',
    check: () => after(16) && st('shore') < 100 ? { how: 'Nobody shored the hill. The old workings under Halwick were left to carry the town on their own, and they were never built to.' } : null },
  { id: 'pair', name: 'The two who knew the props', part: 'shore', sign: 'Somebody has been tapping the props under the Cat with a hammer and listening.',
    check: () => flag('shoreEnd') === 'osric' && (gone('odd') || gone('plumb')) ? { who: gone('odd') ? 'odd' : 'plumb', how: 'Osric Plumb and Big Odd set the props under Halwick, and only they knew which ones carry the weight. One of them is gone, and a prop was moved that should not have been.' } : null },
  { id: 'oak', name: 'The Watch\'s oak', part: 'shore', sign: 'The Watch-house woodpile is bigger than it was. It is mostly oak.',
    check: () => { if (flag('shoreEnd') !== 'watch') return null; const w = after(5) && weak(WATCH, ['6h']); return w ? { who: w.k, how: `${name(w.k)} sold the Watch's oak props and set pine in their place. Pine is fine, until it is not.` } : null; } },
  // ---- the town ----
  warden('clear a street before the ground goes'),
  { id: 'hand', name: 'The Gilded Hand', part: 'town', sign: 'A digger in a Hand coat asked the way to a cellar on the square. He knew whose it was.',
    check: () => (S.fac.gilded | 0) >= 2 && after(10) ? { how: 'You rose in the Gilded Hand, and doors opened for Gharro\'s diggers because they said your name. People stopped asking whose cellar was whose.' } : null },
  { id: 'owed', name: 'The man who owes Gharro', part: 'town', sign: 'Someone on the square is keeping their cellar door locked in the daytime.',
    check: () => { const w = after(9) && weak(HAL().filter(k => !WATCH.includes(k) && k !== 'thorne'), ['6f']); return w ? { who: w.k, how: `${name(w.k)} owes Gharro, and let his diggers in through their own cellar to clear the debt.` } : null; } },
  { id: 'word', name: 'Who tells the diggers', part: 'town', sign: 'The Watch changed its rounds on Monday. The diggers changed theirs on Tuesday.',
    check: () => { const w = after(11) && weak(HAL(), ['6g']); return w ? { who: w.k, how: `${name(w.k)} sells the Watch's rounds to Gharro's diggers, so they know which streets they can go under at night.` } : null; } },
  witness('the digging'),
];
const FOLLY_END = {
  propped: { ok: c => flag('shoreEnd') === 'osric' && flag('propsFrom') === 'hobb' && flag('follyEnd') === 'watch' && !c.broke.pair && !c.broke.props,
    text: 'Osric Plumb and Big Odd set every prop under Halwick with their own hands, in oak from Old Hobb\'s stack. The Watch stands on the hill, and Gharro builds nothing more on it. When the ground creaks at night now, it is only settling.',
    sign: 'Osric Plumb walks the cellars on the first of every month with a hammer, tapping. Nobody minds the noise.' },
  honest: { ok: c => flag('ledger') === 'edwin' && !!flag('tallyJailed') && flag('cellarEnd') !== 'thorne' && !c.broke.dues && !c.broke.pim && !c.broke.vault,
    text: 'The guild dues stay in the Vale now. Edwin Marsh counts them and Teller Mott checks his counting. Whatever was being paid at the bottom of the hill is not being paid any more, and it has gone quiet.',
    sign: 'The guild dues were lowered this quarter. Nobody can remember that happening before.' },
  shut: { ok: c => flag('cellarEnd') === 'watch' && flag('shoreEnd') === 'watch' && npcAlive('ilse') && !c.broke.oak && !c.broke.deep,
    text: 'The Watch went down under the Cat and came up again, and the Watch set the props. The cellars are bricked up below the first stair. Halwick is poorer and duller and standing on something.',
    sign: 'The Wrong Cat\'s cellar is just a cellar now. Marta keeps the beer in it.' },
};

// =====================================================================================================
// Harron and the hum
// =====================================================================================================
const HARRON = [
  // ---- the hermit and the town ----
  { id: 'maren', name: 'The one who still went up', part: 'hermit', sign: 'Nobody has been up the crag road this month. The grass is growing in the ruts.',
    check: () => gone('maren') ? { who: 'maren', how: 'Sister Maren is gone. She was the only one in Halwick who still went up to the tower.' } : null },
  { id: 'jar', name: 'The solstice jar', part: 'hermit', sign: 'There is a jar of jam on the temple shelf with a label on it and nobody to take it.',
    check: () => after(6) && st('jam') < 20 ? { how: 'Nobody took Harron his jar this year. He stopped coming down, and nobody went up to ask why.' } : null },
  { id: 'letters', name: 'Harron\'s letters', part: 'hermit', sign: 'A letter for the tower was delivered open. Dapple says it came that way.',
    check: () => { const w = after(8) && weak(['dapple', 'pim', 'g1', 'g4'], ['6g']); return w ? { who: w.k, how: `${name(w.k)} reads Harron's letters before he does and sells what is in them to people outside the walls.` } : null; } },
  { id: 'lamp', name: 'The lamp in the tower', part: 'hermit', sign: 'Harron has had a light in his tower every night this week.',
    check: () => after(12) && st('notes') < 100 ? { how: 'Harron sat up every night with the hum under his floor and nothing written down to hold it by.' } : null },
  { id: 'edda', name: 'The apprentice', part: 'hermit', sign: 'The apprentice\'s chair in the tower has a coat over it that nobody has moved.',
    check: () => gone('edda') ? { who: 'edda', how: 'Edda Fenwick is gone. She was the only one Harron had taught to listen to the floor.' } : null },
  // ---- the notes ----
  { id: 'notes', name: 'The notes on stone', part: 'notes', sign: 'Somebody in the raiders\' camp has been heard reading aloud at night, very slowly.',
    check: () => after(9) && st('notes') < 20 ? { how: 'Harron\'s notes on stone stayed in Sorrel Gilt\'s camp, and somebody there has started reading them aloud.' } : null },
  { id: 'road', name: 'The east road', part: 'notes', sign: 'The carter for the tower went round by the Shrine Road. It adds a day.',
    check: () => after(14) && st('b_sorrel') < 20 ? { how: 'Sorrel Gilt still holds the east road. The carts stopped going up to the tower, and Harron stopped getting what he sends for.' } : null },
  { id: 'copy', name: 'A copy of the notes', part: 'notes', sign: 'A pedlar on the Kingsroad had a page of somebody\'s handwriting for sale, about stone.',
    check: () => { const w = after(10) && weak(['bryn', 'hobb', 'gant', 'pike'], ['6g']); return w ? { who: w.k, how: `${name(w.k)} copied out pages of Harron's notes and sold them east, to people who wanted to know where the floor is thin.` } : null; } },
  { id: 'alone', name: 'Someone to sit with him', part: 'notes', sign: 'Harron came down for his post and did not speak to anyone. Not even to complain.',
    check: () => after(15) && (S.fac.circle | 0) === 0 && st('notes') < 100 ? { how: 'Nobody in the Vale joined Harron\'s Circle, and nobody went to sit with him. When the hum got loud, he had it to himself.' } : null },
  { id: 'spark', name: 'The First Spark', part: 'notes', sign: 'A haystack on the east farm caught fire in the rain.',
    check: () => st('guild_circle') > 0 && st('guild_circle') < 100 && mark('sparkT', () => true) >= 10 ? { how: 'Harron\'s first spark was left loose in the Vale. It went to ground under the crag, where the warm was.' } : null },
  // ---- the door (Who Holds the Door) ----
  { id: 'book', name: 'The ward-book', part: 'door', sign: 'Two strangers asked the way to the tower and did not ask for Harron.',
    check: () => flag('doorEnd') === 'thorne' && mark('bookT', () => true) >= 4 ? { who: 'thorne', how: 'You sold Harron\'s ward-book to Gharro. He sold what was in it to people who wanted the door opened, not held.' } : null },
  { id: 'keeper', name: 'The one who holds the door', part: 'door', sign: 'The ward-marks round the tower door have been chalked over fresh. Then they were not.',
    check: () => flag('doorEnd') === 'edda' && gone('edda') ? { who: 'edda', how: 'Edda Fenwick learned the ward, and she is gone. Nobody else can read the book she left.' } : null },
  { id: 'away', name: 'A keeper who was not here', part: 'door', sign: 'The ward-marks round the tower door are fading. Whoever keeps them has not been by.',
    check: () => flag('doorEnd') === 'you' && LS('harron').away >= 6 ? { how: 'You took the ward on yourself and then left the Vale for days at a time. A ward has to be kept, and you were not there to keep it.' } : null },
  { id: 'unheld', name: 'The ward nobody learned', part: 'door', sign: 'Harron asked Sister Maren whether anyone ever asks after him. She did not know what to say.',
    check: () => after(14) && st('door') < 100 ? { how: 'Nobody learned the ward. If Harron could not hold the door, nobody could.' } : null },
  { id: 'proud', name: 'An old man alone', part: 'door', sign: 'The light in the tower burned all night, and then all the next day.',
    check: () => flag('doorEnd') === 'harron' && mark('proudT', () => true) >= 8 ? { who: 'corwin', how: 'Harron said he would hold the door himself, as he always had. He is old, and the hum is patient.' } : null },
  // ---- the floor ----
  { id: 'hum', name: 'Harron himself', part: 'floor', sign: 'Harron was seen on the crag at noon, standing still, listening to something.',
    check: () => EW().why === 'hum' ? { who: 'corwin', how: 'The hum had Harron by the end. He did not hold the door. He opened it wider.' } : null },
  { id: 'dead', name: 'The man who knew the door', part: 'floor', sign: 'The tower door has been standing open for a week.',
    check: () => !npcAlive('corwin') ? { who: 'corwin', how: 'Harron Ashlar is dead, and the door under his floor is nobody\'s now.' } : null },
  { id: 'frost', name: 'The warm ground', part: 'floor', sign: 'There is a patch on the east road where the frost will not settle. It is wider than it was.',
    check: () => after(20) && st('east1') === 0 ? { how: 'Nobody went into the tower to find out what was humming. The warm ground on the east road spread a pace every night.' } : null },
  { id: 'secret', name: 'The secret he kept', part: 'floor', sign: 'Harron has put a second bar on his door.',
    check: () => !!flag('harronFight') && EW().why === 'secret' && st('door') < 100 ? { who: 'corwin', how: 'Harron fought to keep his secret instead of telling it, and the only thing he would not tell anyone was where the door is.' } : null },
  { id: 'stones', name: 'The stones round the crag', part: 'floor', sign: 'Somebody has been selling very good whetstones on the Kingsroad. Black ones.',
    check: () => { const w = after(9) && weak(['gant', 'hobb', 'pike', 'hetta'], ['6h']); return w ? { who: w.k, how: `${name(w.k)} took the old ward-stones from round the crag and sold them as whetstones.` } : null; } },
  // ---- the town ----
  warden('send people west when the light in the tower went white'),
  { id: 'company', name: 'The Iron Company', part: 'town', sign: 'The table by the fire at the Wrong Cat has been empty three nights running.',
    check: () => gone('rook') ? { who: 'rook', how: 'Captain Rook is gone, and the Iron Company with him. Nobody else in the Vale knows how to stand against something that burns.' } : null },
  { id: 'saw', name: 'What was seen on the east road', part: 'town', sign: 'Somebody burned their own hedge to the ground and says they did it on purpose.',
    check: () => { const w = after(11) && weak(HAL(), ['5f']); return w ? { who: w.k, how: `${name(w.k)} saw something made of fire walking on the east road one night, and told nobody, because nobody asked.` } : null; } },
  { id: 'listen', name: 'The hum\'s offer', part: 'town', sign: 'Someone has been walking up the crag road after dark and coming back before dawn.',
    check: () => { if (!after(13)) return null; for (const k of HAL()) { if (WATCH.includes(k) || k === 'maren') continue; const id = hasM(k, GRIEF); if (id && !heard(k, id)) return { who: k, how: `${name(k)} went up to the tower at night to listen to the floor. It promised them someone back. Nobody here had ever asked them who they had lost.` }; } return null; } },
  witness('the tower'),
];
const HARRON_END = {
  apprentice: { ok: c => flag('doorEnd') === 'edda' && npcAlive('edda') && npcAlive('corwin') && st('jam') >= 100 && st('notes') >= 100 && EW().why !== 'hum' && !c.broke.keeper,
    text: 'Edda Fenwick knows the ward. Harron went down through his floor to see what was on the other side, and she held the door from above until he came back up. The Vale\'s house of the College has two keepers now, and the floor has stopped humming.',
    sign: 'Edda Fenwick comes down to the market on Thursdays now, with Harron\'s list and her own.' },
  warden: { ok: c => flag('doorEnd') === 'you' && !c.broke.away && st('notes') >= 100 && npcAlive('corwin'),
    text: 'I hold the ward myself. I learned it from Harron\'s book and I kept it, every night I was in the Vale. The door under the tower is shut because I keep it shut.',
    sign: 'The ward-marks round the tower door are fresh every morning. People say they know who does it.' },
  circle: { ok: c => (S.fac.circle | 0) >= 2 && st('guild_circle') >= 100 && npcAlive('corwin') && flag('doorEnd') !== 'thorne' && !c.broke.spark,
    text: 'Harron\'s Circle sits with him in the tower in turns, so he is never alone with the floor. Between them they know the hum the way you know weather. When it rises, someone is awake.',
    sign: 'There is always somebody up at the tower now. They take it in turns, and they complain about the stairs.' },
};

// =====================================================================================================
// Dunmere and the river
// =====================================================================================================
const RIVER = [
  // ---- the bell ----
  { id: 'bell', name: 'The drowned bell', part: 'bell', sign: 'On still nights people say they hear a bell on Dunmere. They do not.',
    check: () => after(10) && st('bell') < 30 ? { how: 'The Dunmere bell stayed at the bottom of the lake. Whatever lives down there has had it to itself.' } : null },
  { id: 'sold', name: 'The bell in Saltmarrow', part: 'bell', sign: 'A carter from the coast says there is a new bell at a chapel in Saltmarrow. A little flat.',
    check: () => flag('bellSold') && mark('bellS', () => true) >= 3 ? { who: 'bryn', how: 'The Dunmere bell rings in Saltmarrow, for somebody else. There is nothing in the Vale that rings for water.' } : null },
  { id: 'ringer', name: 'Who rings the bell', part: 'bell', sign: 'The bell in the temple rang late at dusk. Then it did not ring at all.',
    check: () => flag('bellHung') && gone('maren') ? { who: 'maren', how: 'The Dunmere bell hangs in the temple, and Sister Maren rang it. She is gone, and the rope is tied up.' } : null },
  { id: 'aldous', name: 'The man who knows the lake', part: 'bell', sign: 'Nobody has put a net out on Dunmere for a week.',
    check: () => gone('aldous') ? { who: 'aldous', how: 'Netmender Aldous is gone. Nobody else knew where the water goes black, or what comes up there.' } : null },
  { id: 'nets', name: 'Aldous\'s boat', part: 'bell', sign: 'The Patience has a stranger\'s mark painted on her bow.',
    check: () => { const w = after(9) && weak(['aldous', 'pike', 'qtam'], ['6f']); return w ? { who: w.k, how: `${name(w.k)} was in debt and sold their boat time on Dunmere to people who wanted to fish where they should not.` } : null; } },
  // ---- the race ----
  { id: 'wat', name: 'Little Wat', part: 'race', sign: 'The mill race ran backwards for a moment this morning. Haskett says it was the wind.',
    check: () => flag('watKilled') && mark('watK', () => true) >= 4 ? { how: 'Little Wat was put down instead of being told he could go home. He was the one who always heard the water coming. Nobody listens to the race now.' } : null },
  { id: 'wheel', name: 'Haskett\'s wheel', part: 'race', sign: 'The mill pond is green to the edges. Haskett has stopped skimming it.',
    check: () => after(9) && st('race') < 30 ? { how: 'Haskett\'s wheel stayed still and the race silted up. When the water rose, it had nowhere to go but out.' } : null },
  { id: 'haskett', name: 'The miller', part: 'race', sign: 'There was no bread at Haskett\'s this morning. There is always bread.',
    check: () => gone('haskett') ? { who: 'haskett', how: 'Haskett the Miller is gone. He was the only one who kept the marks of the old floods on his wall.' } : null },
  { id: 'sluice', name: 'The sluice iron', part: 'race', sign: 'The sluice in the race sticks halfway now. Somebody has been at the gears.',
    check: () => { if (!flag('raceOpen')) return null; const w = after(8) && weak(['haskett', 'hobb', 'hetta', 'gant'], ['6h']); return w ? { who: w.k, how: `${name(w.k)} sold the iron out of the sluice gear. It opens, but it does not shut.` } : null; } },
  { id: 'log', name: 'The flood log', part: 'race', sign: 'The schoolhouse in Little Hollin has its shutters closed in the daytime.',
    check: () => gone('gubbins') ? { who: 'gubbins', how: 'Mrs. Gubbins is gone. She kept the old flood log at the schoolhouse, with every year the water came up written in it.' } : null },
  // ---- the proof ----
  { id: 'doubt', name: 'Belief', part: 'proof', sign: 'Somebody at the Cat said they saw an eye in the lake. Everyone laughed. Then nobody did.',
    check: () => after(8) && st('proof') < 100 ? { how: 'Nobody believed there was anything in Dunmere. Nobody was watching the water.' } : null },
  { id: 'harrow', name: 'The one who tells everyone', part: 'proof', sign: 'Widow Harrow\'s front step has not been swept.',
    check: () => gone('harrow') ? { who: 'harrow', how: 'Widow Harrow is gone. She was the one who told everyone everything, and when the water started to rise there was nobody to tell them.' } : null },
  { id: 'kept', name: 'The picture nobody saw', part: 'proof', sign: 'Old Hobb says somebody bought a picture box and never once came back to complain about it.',
    check: () => !!X.hasPic?.('thing') && st('proof') < 100 && mark('picK', () => true) >= 8 ? { how: 'You had a picture of the eye in Dunmere and showed it to nobody.' } : null },
  { id: 'thing', name: 'The thing in the lake', part: 'proof', sign: 'Dunmere is a hand higher than it was, and there has been no rain to speak of.',
    check: () => !!flag('sawThing') && after(14) && st('proof') < 100 ? { how: 'The thing in Dunmere came up to look more often, and nobody marked when, or how much higher the water was each time.' } : null },
  { id: 'marsh', name: 'The marsh lamps', part: 'proof', sign: 'The mist came in off the marsh at noon. It never comes in at noon.',
    check: () => gone('qtam') ? { who: 'qtam', how: 'Quiet Tam is gone, and nobody keeps the Sallow lamps. The mist comes in when it likes, and the water comes in under it.' } : null },
  // ---- the flood mark (The Flood Mark) ----
  { id: 'unwarned', name: 'The low houses', part: 'flood', sign: 'Somebody has carved a line on the mill wall, chest-high. It was not there last week.',
    check: () => after(15) && st('flood') < 100 ? { how: 'Nobody walked the low houses with the flood mark. The people by the water went to bed every night as if it were \'60.' } : null },
  { id: 'dyke', name: 'Gharro\'s dyke', part: 'flood', sign: 'There is a toll on the dyke path now. A man from the Hand collects it.',
    check: () => flag('floodEnd') === 'thorne' && mark('dykeT', () => true) >= 6 ? { who: 'thorne', how: 'Gharro built a dyke along Dunmere with spoil from under his Folly. He charges a toll to walk it, and it seeps.' } : null },
  { id: 'patience', name: 'The Patience', part: 'flood', sign: 'The Patience was out on the lake at night with an old sail, beating back against nothing.',
    check: () => flag('floodEnd') === 'boat' && (gone('aldous') || (!flag('newSail') && mark('sailT', () => true) >= 5)) ? { who: 'aldous', how: gone('aldous') ? 'Aldous was to take the Patience across the flood, and Aldous is gone.' : 'The Patience is the only boat that could cross a flood, and she is still on her old sail.' } : null },
  { id: 'faith', name: 'Who rings for the water', part: 'flood', sign: 'The flood bell in the temple tower has a rope that nobody has touched.',
    check: () => { if (flag('floodEnd') !== 'bell') return null; const w = after(6) && weak(['maren', 'ansel'], ['5h']); return w ? { who: w.k, how: `${name(w.k)} was to ring the bell when the water rose, and no longer believes anyone is listening.` } : null; } },
  { id: 'missed', name: 'The houses nobody told', part: 'flood', sign: 'A family by the dock has moved their bed upstairs. The one next door has not.',
    check: () => st('flood') >= 100 && ['aldous', 'harrow', 'haskett', 'gubbins'].filter(k => !flag('warned_' + k)).length >= 2 ? { how: 'Not everyone by the water was told. You left out the houses that were hardest to get to, which were the lowest.' } : null },
  // ---- the town ----
  warden('send people uphill when the water came'),
  { id: 'crossings', name: 'The river crossings', part: 'town', sign: 'Somebody has been counting the boats tied up at the dock at night.',
    check: () => { const w = after(10) && weak(HAL(), ['6g']); return w ? { who: w.k, how: `${name(w.k)} sells the times of the river crossings to people outside the walls.` } : null; } },
  { id: 'shore', name: 'The lake\'s offer', part: 'town', sign: 'Someone was seen on the shore of Dunmere at dawn, up to the knees, waiting.',
    check: () => { if (!after(12)) return null; for (const k of HAL()) { if (WATCH.includes(k)) continue; const id = hasM(k, ['5d', '5j', '5k', '5l']); if (id && !heard(k, id)) return { who: k, how: `${name(k)} goes down to the lake at night. The thing in Dunmere promised them someone they lost to the water.` }; } return null; } },
  { id: 'boatless', name: 'The boats', part: 'town', sign: 'Two rowing boats were sold to a man from the coast this week.',
    check: () => { const w = after(11) && weak(HAL().filter(k => !WATCH.includes(k)), ['6f', '5e']); return w ? { who: w.k, how: `${name(w.k)} sold their boat to pay what they owe. There are fewer boats on Dunmere than there were in '61.` } : null; } },
  witness('the water'),
];
const RIVER_END = {
  rung: { ok: c => !!flag('bellHung') && flag('floodEnd') === 'bell' && st('proof') >= 100 && !!flag('watRest') && !c.broke.ringer && !c.broke.faith,
    text: 'The Dunmere bell hangs in the temple, and the temple rings it for water. Everybody has seen the picture of the eye. Little Wat went home. When Dunmere next rises, it will rise to a town that is listening.',
    sign: 'The temple rang the flood bell for practice on Sunday. Half the low town was up the hill before it stopped.' },
  ferried: { ok: c => flag('floodEnd') === 'boat' && !!flag('newSail') && npcAlive('aldous') && !c.broke.patience && !c.broke.nets,
    text: 'Aldous keeps the Patience rigged on her new sail and tied at the low dock, with a lantern in her bow. Every house by the water knows his whistle. He says he has done it before, in \'61, with a worse boat.',
    sign: 'Aldous has taught three of the dock children to sail. He says they are terrible.' },
  quiet: { ok: c => !!flag('watRest') && !!flag('raceOpen') && st('proof') >= 100 && flag('floodEnd') !== 'thorne' && npcAlive('haskett') && !c.broke.sluice,
    text: 'The race runs, the wheel turns, Little Wat has gone home, and Haskett has painted the flood marks fresh on his wall where everyone can see them. Dunmere is what it always was. People just look at it now.',
    sign: 'Haskett has started giving the dock children a bun for every flood mark they can name.' },
};

// =====================================================================================================
// running them
// =====================================================================================================
export const LINE = {
  folly: { holds: FOLLY, proper: FOLLY_END, starts: () => st('folly') > 0 || st('cellars') > 0 || st('ledger') > 0 || st('shore') > 0,
    ends: () => ['folly', 'cellars', 'ledger', 'shore'].every(q => st(q) >= 99),
    words: { held: 'The hill is shored and the dues stay home. As far as I can tell, it held.', scarred: 'The Folly is finished with, and the hill under it is not. These are the things I know went wrong:', fell: 'I saw it through, and it did not matter. Too much under the hill had already given way:' } },
  harron: { holds: HARRON, proper: HARRON_END, starts: () => st('jam') > 0 || st('notes') > 0 || st('door') > 0 || st('east1') > 0,
    ends: () => st('east1') >= 100,
    words: { held: 'The floor is quiet and the ward is kept. As far as I can tell, it held.', scarred: 'I went through Harron\'s floor, and not everything behind me was in order. These are the things I know went wrong:', fell: 'I went through Harron\'s floor, and by then it did not matter. Too much had already given way:' } },
  river: { holds: RIVER, proper: RIVER_END, starts: () => st('bell') > 0 || st('race') > 0 || st('proof') > 0 || st('flood') > 0,
    ends: () => ['bell', 'race', 'proof', 'flood'].every(q => st(q) >= 99),
    words: { held: 'The low houses know the mark and the town is watching the water. As far as I can tell, it held.', scarred: 'It is done, the river\'s business. Not cleanly. These are the things I know went wrong:', fell: 'I saw it through, and the water did not care. Too much had already given way:' } },
};
export const LINES3 = Object.keys(LINE);
const HOLD = {}; for (const k of LINES3) HOLD[k] = Object.fromEntries(LINE[k].holds.map(h => [h.id, h]));
export const brokeN = (k, part) => Object.keys(LS(k).broke).filter(id => !part || HOLD[k][id]?.part === part).length;

function run(k) { cur = k; const c = LS(k), L = LINE[k]; if (!c.start) { if (L.starts()) c.start = dayOf(); else return; }
  if (c.end) return;
  for (const h of L.holds) { if (c.broke[h.id]) continue; let r = null; try { r = h.check(); } catch (e) { r = null; } if (r) c.broke[h.id] = { day: dayOf(), who: r.who || null, how: r.how }; } }
function finish(k) { cur = k; const c = LS(k), L = LINE[k]; if (c.end) return c.end; run(k); const ids = Object.keys(c.broke), n = ids.length, kind = n <= 2 ? 'held' : n <= 7 ? 'scarred' : 'fell';
  const proper = n <= 3 ? Object.keys(L.proper).find(p => { try { return L.proper[p].ok(c); } catch (e) { return false; } }) : null;
  const head = proper ? L.proper[proper].text + (n ? ' It was not clean. These things went wrong on the way:' : '') : L.words[kind];
  c.end = { day: dayOf(), kind, n, ids, proper: proper || null }; R.journal([head, ...ids.slice(0, 8).map(id => c.broke[id].how)].join(' ')); return c.end; }
// how a line ended, for the fall: 'well' | 'scarred' | 'fell', or null while it runs
export const gradeOf = k => { const e = S.world.lines?.[k]?.end; return !e ? null : e.proper || e.kind === 'held' ? 'well' : e.kind; };
X.lineEnd = k => S.world.lines?.[k]?.end || null;
X.lineBroke = k => brokeN(k);

// ---------- what the town sees ----------
{ const r0 = X.rumor; X.rumor = () => { for (const k of LINES3) { const c = S.world.lines?.[k]; if (!c) continue; const pe = c.end?.proper; if (pe && Math.random() < .12) return LINE[k].proper[pe].sign;
    const ids = Object.keys(c.broke || {}); if (ids.length && Math.random() < Math.min(.3, .08 + ids.length * .02)) return HOLD[k][ids[(Math.random() * ids.length) | 0]]?.sign || r0?.(); } return r0?.(); }; }
// the trouble coming closer at night, once three or more things have given way in a line
const night = () => { const h = hourOf(); return h >= 21 || h < 4.5; };
const NEAR = { folly: () => spot('follyhatch') || spot('folly'), harron: () => spot('tower'), river: () => spot('dock') };
const MOB = { folly: 'rat', harron: 'firespirit', river: 'drowned' };
let tA = 0, tQ = 0;
function trouble(dt) { if ((tA -= dt) > 0) return; tA = 50; const cell = G.cell, p = G.player; if (!p || !cell?.outdoor || cell.id !== 'vale' || !night() || G.menu || S.world.vfall?.fall) return;
  for (const k of LINES3) { const c = S.world.lines?.[k]; if (!c || c.end?.proper) continue; const n = brokeN(k); if (n < 3) continue; const at = NEAR[k](), mk = MOB[k]; if (!at || !MOBS[mk] || Math.hypot(p.x - at.x, p.z - at.z) > 70) continue;
    const mine = G.ents.filter(e => e.lineTrouble === k && !e.dead).length, cap = Math.min(k === 'folly' ? 6 : 4, 1 + Math.floor(n / 3) * (k === 'folly' ? 2 : 1)); if (mine >= cap) continue;
    const a = Math.random() * 6.283, x = at.x + Math.sin(a) * 9, z = at.z + Math.cos(a) * 9, e = Gm.spawnMob(mk, x, z, {}); if (e) { e.lineTrouble = k; e.hostilePC = true; } } }
function tick(dt) { if (!S.world || !G.player) return; if ((tQ -= dt) <= 0) { tQ = 1.5;
    for (const k of LINES3) { const c = LS(k); if (c.day !== dayOf()) { c.day = dayOf(); if (k === 'harron' && flag('doorEnd') === 'you' && !c.end) c.away = X.playerLand?.() === 'vale' ? 0 : (c.away || 0) + 1; run(k); }
      if (!c.start && LINE[k].starts()) c.start = dayOf();
      if (c.start && !c.end && LINE[k].ends()) finish(k); } }
  trouble(dt); }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); try { tick(dt); } catch (e) { } }; }

// =====================================================================================================
// the three new quests
// =====================================================================================================
// ---- Gharro and the Folly: The Hill's Weight ----
QD.shore = { name: "The Hill's Weight", mark: s => s === 10 ? (BUILD('hobb') || spot('folly')) : s === 20 ? spot('follyhatch') || spot('folly') : null, stages: {
  10: 'The ground under Halwick is hollow. The old workings under the Folly run under the Wrong Cat\'s cellars and on under the square. It wants shoring before it goes: twelve pit props, and somebody to set them. Old Hobb has oak. Bryn Holloway says she can do it cheaper.',
  20: 'I have a cart of pit props. Somebody has to set them under the town: the Watch, if the Warden will spare the hands; Gharro\'s men, who will do it quickly and want something for it; or Osric Plumb and Big Odd, who know the workings.',
  100: () => ({ watch: 'The Watch set the props under Halwick. It took them a week and they complained the whole time.', thorne: 'Gharro\'s men set the props under Halwick in two days. Gharro owns every one of them.', osric: 'Osric Plumb and Big Odd set the props under Halwick, one by one, and Osric tapped each one and listened before he let go of it.' })[flag('shoreEnd')] || 'The hill is shored.' } };
const BUILD = k => { const b = BUILDINGS[k]; return b ? { x: b.x, z: b.z + 5 } : null; };
const shoreGive = who => [`The ground under this town is hollow. I have been down the shaft under the Folly. It goes under the Cat, and it does not stop there.`, 'It wants shoring. Twelve pit props of good oak, cut to length, and somebody who knows what they are doing to set them. Old Hobb has oak. Bryn will tell you she has it cheaper. Bryn will tell you a lot of things.'];
topic('plumb', 'The hill', () => (st('folly') >= 100 || st('cellars') >= 100) && !st('shore'), shoreGive('plumb'), () => set('shore', 10));
topic('hetta', 'Is the ground safe?', () => (st('folly') >= 100 || st('cellars') >= 100) && !st('shore') && gone('plumb'), ['Safe? I have had two anvils go through my floor since spring. The second one I did not get back.', 'Osric Plumb used to say the town wants shoring. He is not here to say it. Twelve pit props, and somebody to set them. Old Hobb has the oak.'], () => set('shore', 10));
topic('hobb', 'Pit props (80)', () => st('shore') === 10 && !has('x_props'), ['Oak. Seasoned. I was keeping it for a boat I am never going to build.', 'Eighty, and you cart it yourself.'], null, () => [
  { t: 'Eighty, then.', then: () => { if (S.gold < 80) return { lines: ['Eighty is a number. You do not have it.'] }; S.gold -= 80; give('x_props'); setFlag('propsFrom', 'hobb'); set('shore', 20); X.sfx?.('coin'); return { lines: ['There is a cart round the back. Bring the cart back. The cart is not for sale.'] }; } },
  { t: 'Not now.', then: () => null }]);
topic('bryn', 'Pit props (40)', () => st('shore') === 10 && !has('x_props'), ['Props? I can do props. Forty, and they are as good as Hobb\'s.', 'Better. Newer. You can smell how new they are.'], null, () => [
  { t: 'Forty, then.', then: () => { if (S.gold < 40) return { lines: ['You do not have forty. I can tell from here.'] }; S.gold -= 40; give('x_props'); setFlag('propsFrom', 'bryn'); set('shore', 20); X.sfx?.('coin'); return { lines: ['Pleasure. Do not leave them in the rain.'] }; } },
  { t: 'Not now.', then: () => null }]);
const setProps = (who, lines, fn) => () => { R.removeItem('x_props', 1); setFlag('shoreEnd', who); fn?.(); set('shore', 100); return { lines }; };
topic('ilse', 'Shoring the town', () => st('shore') === 20 && has('x_props'), ['You want my people under the town with a cart of wood.', 'Fine. It is the town. It is my job to keep it standing up. It will take a week, and they will complain.'], null, () => [
  { t: 'Here are the props.', then: setProps('watch', ['Good. If anyone asks, it was my idea.'], () => { disp('ilse', 6); S.fac.watch = Math.max(S.fac.watch || 0, 1); }) }, { t: 'Not yet.', then: () => null }]);
topic('thorne', 'Shoring the town', () => st('shore') === 20 && has('x_props'), ['Props. Under my town. My men can have them in by Thursday.', 'I will pay you for the wood, a hundred, and the town can pay me for the rest. Over time.'], null, () => [
  { t: 'A hundred. Done.', then: setProps('thorne', ['Thursday. You will not hear a thing.'], () => { pay(100); S.fac.gilded = Math.max(S.fac.gilded || 0, 1); }) }, { t: 'Not yet.', then: () => null }]);
topic('odd', 'Shoring the town', () => st('shore') === 20 && has('x_props') && npcAlive('plumb'), ['Osric says I am the only one strong enough to hold a prop while he wedges it. He says it like it is a compliment.', 'Tell him I will do it. Tell him he buys the beer.'], null, () => [
  { t: 'Here are the props.', then: setProps('osric', ['Right. Down we go. Do not tell Mags it was her cellar first.'], () => { disp('odd', 10); disp('plumb', 15); }) }, { t: 'Not yet.', then: () => null }]);

topic('plumb', 'Shoring the town', () => st('shore') === 20 && has('x_props') && npcAlive('odd'), ['Big Odd holds them and I wedge them. That is the only way it gets done properly.', 'Bring him. No: I will fetch him. You bring the beer.'], null, () => [
  { t: 'Here are the props.', then: setProps('osric', ['Right. One at a time, and I listen to each one.'], () => { disp('odd', 10); disp('plumb', 15); }) }, { t: 'Not yet.', then: () => null }]);

// ---- Harron and the hum: Who Holds the Door ----
QD.door = { name: 'Who Holds the Door', mark: s => s === 10 ? spot('tower') : null, stages: {
  10: 'Harron gave me his ward-book. There is a door under his floor and he has held it shut for forty years. If he cannot, someone else must, and whoever can read the book can do it. He says Edda. He says it as if he is not sure. Gharro has asked about the tower before, and would pay for anything written down about it. Or I could keep it myself, and stay near enough to keep it.',
  100: () => ({ edda: 'Edda Fenwick has the ward-book. She read it twice and then asked Harron a question he could not answer.', you: 'I keep Harron\'s ward myself. It has to be kept, which means I have to be here.', thorne: 'I sold Harron\'s ward-book to Gharro.', harron: 'Harron took his book back. He will hold the door himself, as he always has.' })[flag('doorEnd')] || 'The ward-book is settled.' } };
topic('corwin', 'What is under your floor?', () => st('notes') >= 100 && !st('door') && !st('east1'), ['A door. There. I have said it. It was here before the tower; I built the tower on it to keep it shut. I have kept it shut for forty years.', 'I am old. If I cannot hold it, someone must. This is the ward. Whoever can read it can hold the door. Edda, I think. Take it to her, or to whoever you think. Not Gharro. Please, not Gharro.'], () => { give('x_wardbook'); set('door', 10); });
topic('edda', "Harron's ward-book", () => st('door') === 10 && has('x_wardbook'), ['He gave it to you? Not to me?', 'No. He gave it to you to give to me. That is the sort of thing he does. Thank you. I will learn it. I will hold it if he cannot.'], () => { R.removeItem('x_wardbook', 1); setFlag('doorEnd', 'edda'); disp('edda', 20); set('door', 100); });
topic('thorne', "Harron's ward-book", () => st('door') === 10 && has('x_wardbook'), ['The hermit\'s little black book. I know people who have been asking about that tower for years.', 'Two hundred, and you never saw me.'], null, () => [
  { t: 'Two hundred.', then: () => { R.removeItem('x_wardbook', 1); pay(200); setFlag('doorEnd', 'thorne'); disp('corwin', -40); set('door', 100); return { lines: ['A pleasure. Do not visit the tower for a while.'] }; } }, { t: 'It is not for sale.', then: () => null }]);
topic('corwin', 'I will keep the ward myself', () => st('door') === 10 && has('x_wardbook'), ['You. Hm. You have the patience of a dropped cat, but you do keep coming back.', 'Then read it here, now, with me, and do not leave the Vale for long. A ward has to be kept. It does not care how busy you are.'], null, () => [
  { t: 'I will keep it.', then: () => { R.removeItem('x_wardbook', 1); setFlag('doorEnd', 'you'); learn('ward'); disp('corwin', 15); R.gain('blast', 10); set('door', 100); return { lines: ['There. You have it. Do not wander off.'] }; } },
  { t: 'Take it back. Hold it yourself.', then: () => { R.removeItem('x_wardbook', 1); setFlag('doorEnd', 'harron'); set('door', 100); return { lines: ['As I always have. Fine. Fine.'] }; } }, { t: 'Not yet.', then: () => null }]);

// ---- Dunmere and the river: The Flood Mark ----
QD.flood = { name: 'The Flood Mark', mark: s => { if (s !== 10 && s !== 20) return null; if (s === 20 && !LOW.some(k => !flag('warned_' + k))) return null; const k = LOW.find(q => !flag('warned_' + q) && npcAlive(q)); const e = k && G.ents.find(q => q.key === k && !q.dead); return e ? { x: e.x, z: e.z } : spot('mill'); }, stages: {
  10: "Haskett's '61 flood mark is chest-high on the mill wall, and Dunmere is a hand higher than it was. The low houses want telling: Netmender Aldous at the dock, Widow Harrow, Haskett himself, and Mrs. Gubbins at the old schoolhouse in Little Hollin.",
  20: 'Enough of the low houses know. Now somebody has to keep the watch on the water: the Temple could ring the Dunmere bell for it, if the bell is hung; Aldous could keep the Patience ready at the low dock; or Gharro says he will build a dyke.',
  100: () => ({ bell: 'The Temple keeps the flood watch, and will ring the Dunmere bell when the water rises.', boat: 'Aldous keeps the Patience ready at the low dock, for when the water comes.', thorne: 'Gharro is building a dyke along Dunmere.' })[flag('floodEnd')] || 'The flood watch is settled.' } };
const LOW = ['aldous', 'harrow', 'haskett', 'gubbins'];
const warnedN = () => LOW.filter(k => flag('warned_' + k)).length;
topic('haskett', 'The flood marks', () => (st('race') >= 100 || st('bell') >= 100) && !st('flood'), ["See the marks on the wall? '61 is the top one. Chest-high, on a tall man. The lake is a hand higher this year than it was that spring.", 'Somebody ought to tell the low houses. I would, but I have bread in. Here, take a rubbing of the mark. People believe a thing they can hold.'], () => { give('x_floodmark'); setFlag('warned_haskett'); set('flood', 10); });
const WARN = { aldous: ['A hand higher? I know. I measure it on the pier post every morning. Nobody ever asked me what it said.', 'I will keep a bag packed. I kept one packed in \'61 too. It floated.'], harrow: ["The '61 mark? I was there. I was on the roof of the chapel with my mother.", 'I will tell everyone. You know I will. By tonight the whole low town will have their bread on the top shelf.'],
  gubbins: ['The flood log! I have it here. Every year since the schoolhouse was built. Look, there is \'61, underlined twice.', 'I will move the children\'s things up to the loft. And mine. Mine first, if I am honest.'] };
for (const k of ['aldous', 'harrow', 'gubbins']) topic(k, 'The water is rising', () => (st('flood') === 10 || st('flood') === 20) && !flag('warned_' + k), WARN[k], () => { setFlag('warned_' + k); disp(k, 6); if (warnedN() >= 2 && st('flood') === 10) set('flood', 20); });
{ const t0 = X.questTick; let tF = 0; X.questTick = dt => { t0?.(dt); if ((tF -= dt) > 0) return; tF = 2; try { if (st('flood') === 10 && warnedN() >= 2) set('flood', 20); } catch (e) { } }; }
topic('maren', 'A flood watch', () => st('flood') === 20 && !!flag('bellHung'), ['Ring the Dunmere bell for water. Not for dawn or dusk; for water. Three and three.', 'Yes. The Temple will keep that watch. The Four have never minded being woken.'], () => { setFlag('floodEnd', 'bell'); disp('maren', 10); set('flood', 100); R.removeItem?.('x_floodmark', 1); });
topic('aldous', 'Keep the Patience ready', () => st('flood') === 20, ['Tied at the low dock, with a lantern in her bow and the oars shipped. I did it in \'61 with a worse boat.', 'I will do it. Every house by the water will know my whistle by the end of the week.'], () => { setFlag('floodEnd', 'boat'); disp('aldous', 10); set('flood', 100); R.removeItem?.('x_floodmark', 1); });
topic('thorne', 'A dyke on Dunmere', () => st('flood') === 20, ['A dyke. Along the whole low shore. I have more spoil from under the Folly than I know what to do with.', 'I will build it. The town can pay to walk on it. Here is something for your trouble.'], null, () => [
  { t: 'Build it.', then: () => { pay(80); setFlag('floodEnd', 'thorne'); set('flood', 100); R.removeItem?.('x_floodmark', 1); return { lines: ['Splendid. Nobody will get their feet wet. Not for free, at any rate.'] }; } }, { t: 'Not yet.', then: () => null }]);

X.linesTest = { LINE, LS, run: k => run(k), finish: k => finish(k), brokeN, gradeOf, HOLD, trouble, count: () => Object.fromEntries(LINES3.map(k => [k, LINE[k].holds.length])) };
