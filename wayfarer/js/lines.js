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
const witness = (what) => ({ id: 'witness', name: 'The one who knew', part: 'town', sign: 'On Tuesday somebody began to tell the baker something. Then they stopped, and bought a loaf.',
  check: () => { if (!after(10)) return null; const bad = brokeWho(); for (const k of HAL()) { const L = life(k); if (L.ids.includes('5m') && L.who && bad.includes(L.who.key) && !heard(k, '5m')) return { who: k, how: `${name(k)} knew about ${name(L.who.key)} and ${what}, and said nothing, and nobody asked them.` }; } return null; } });
const warden = what => ({ id: 'warden', name: 'The Warden', part: 'town', sign: 'The lamp at the Watch-house was out by ten. It has never been out by ten.',
  check: () => gone('ilse') ? { who: 'ilse', how: `The Warden is gone. There is nobody left with the standing to ${what}.` } : null });

// ---------- the new items ----------
const M = (id, n, d, val = 0, wt = .5) => { if (!ITEMS[id]) ITEMS[id] = { id, name: n, type: 'misc', val, wt, quest: 1, d }; };
M('x_props', 'A Cart of Pit Props', 'There are twelve of them, and they have been cut to length. The ground under Halwick is going to sit on these.', 0, 4);
M('x_wardbook', "Harron's Ward-Book", 'It is small, and black, and it has been shut up with wax and string. Whoever can read it can hold a door.');
M('x_floodmark', 'The Flood Rubbing', 'This is a rubbing of the mark on the mill wall, from the flood of \'61. It is higher than your heart.');

// =====================================================================================================
// Gharro and the Folly
// =====================================================================================================
const FOLLY = [
  // ---- the tower ----
  { id: 'plumb', name: 'The builder', part: 'tower', sign: 'Somebody has been asking, at the Cat, if anybody had seen Osric Plumb. Nobody had thought of looking.',
    check: () => gone('plumb') ? { who: 'plumb', how: 'Osric Plumb is gone. He was the only one who had been down the shaft under the Folly and knew how far it ran.' } : null },
  { id: 'plans', name: 'The plans', part: 'tower', sign: 'There is a new row of stones on the Folly. Nobody heard them go up.',
    check: () => flag('follyEnd') === 'thorne' && mark('plansT', () => true) >= 6 ? { who: 'thorne', how: 'Gharro got his plans back and kept building. Every course of stone on the Folly is weight the hill was never asked to carry.' } : null },
  { id: 'guard', name: 'The guard on the hill', part: 'tower', sign: 'This morning the watch fire at the bottom of the Folly was cold.',
    check: () => flag('follyEnd') === 'watch' && gone('g6') ? { who: 'g6', how: 'The watchwoman on the hill is gone, and nobody was sent to take her place. Gharro\'s men were digging by lantern light within the week.' } : null },
  { id: 'hole', name: 'The hole under the tower', part: 'tower', sign: 'At night the carts have begun to go the long way round, so as not to pass the Folly.',
    check: () => after(10) && st('folly') < 100 ? { how: 'Nobody went up the Folly to talk Osric down. He sat on the plans, and Gharro dug the footings deeper without them.' } : null },
  { id: 'scaffold', name: 'The scaffolding', part: 'tower', sign: 'The scaffold on the Folly creaks when it is windy. It never used to.',
    check: () => { const w = after(8) && weak(['plumb', 'hetta', 'bram', 'odd', 'hobb'], ['6h']); return w ? { who: w.k, how: `${name(w.k)} sold the good timber out of the Folly's scaffold and put green wood back in its place.` } : null; } },
  // ---- the cellars ----
  { id: 'gate', name: 'The gate under the Cat', part: 'cellars', sign: 'There is some mud on the stairs in the Wrong Cat, and it did not come in from the street.',
    check: () => gone('odd') ? { who: 'odd', how: 'Big Odd is gone, and there is nobody at the gate under the Cat. People go down a good deal further than the cellars now, and only some of them come up again.' } : null },
  { id: 'sticks', name: 'The tally sticks', part: 'cellars', sign: 'There were three households this week who paid off a debt, and they had not known that they had it.',
    check: () => flag('cellarEnd') === 'thorne' && mark('sticksT', () => true) >= 5 ? { who: 'thorne', how: 'Gharro read Mags\'s tally sticks. Everyone who ever sold her a spoon pays him now, and the ones who cannot pay dig for him under the hill.' } : null },
  { id: 'mags', name: 'Mags', part: 'cellars', sign: 'The market in the cellar has moved. Nobody will say where. They only say, "Lower."',
    check: () => flag('cellarEnd') === 'watch' && mark('magsW', () => true) >= 7 ? { who: 'mags', how: 'With Mags gone, the market under the Cat did not close. It moved down, into workings nobody had a map of, and Mags was the only one who knew where to stop digging.' } : null },
  { id: 'deep', name: 'The cellars below the cellars', part: 'cellars', sign: 'There is a new bar on the cellar door at the Wrong Cat. It is on the inside.',
    check: () => after(12) && st('cellars') < 30 ? { how: 'Nobody went down under the Cat. Whoever was in the cellars below the cellars dug toward the Folly, and met the shaft coming the other way.' } : null },
  { id: 'well', name: 'The well by the Wrong Cat', part: 'cellars', sign: 'The well by the Wrong Cat tastes of iron again.',
    check: () => after(14) && st('cellars') < 100 ? { how: 'The workings broke into the spring that feeds the well by the Wrong Cat. The water under the town found somewhere new to go.' } : null },
  // ---- the ledger ----
  { id: 'tally', name: 'The dues going east', part: 'ledger', sign: 'Somebody saw a cart going east, and it had the guild\'s seal on it. They said that it was probably nothing.',
    check: () => flag('ledger') === 'sold' && mark('ledgerS', () => true) >= 3 ? { who: 'tally', how: 'You sold Tally his second ledger back. The guild dues kept going east, a tenth of every crown, to be counted by something at the bottom of the hill.' } : null },
  { id: 'edwin', name: 'The one who was counting', part: 'ledger', sign: 'The side door at the Registrar\'s has been left open for two nights now.',
    check: () => gone('edwin') ? { who: 'edwin', how: 'Edwin Marsh is gone. He was the only one in the Registrar\'s office who was still counting.' } : null },
  { id: 'dues', name: 'The guild dues', part: 'ledger', sign: 'Teller Mott has been adding up the same column for a week. He says that it is right every time.',
    check: () => after(8) && st('ledger') < 20 ? { how: 'Nobody went looking for the second ledger. Every tenth crown of the guild dues went on going east.' } : null },
  { id: 'pim', name: 'The clerk\'s desk', part: 'ledger', sign: 'There is a new lock on the drawer that used to be Tally\'s, at the Registrar\'s office.',
    check: () => { if (!flag('tallyJailed')) return null; const w = after(6) && weak(['pim', 'mott'], ['6h']); return w ? { who: w.k, how: `${name(w.k)} took over Tally's desk, and Tally's habits with it.` } : null; } },
  { id: 'vault', name: 'The bank\'s vault', part: 'ledger', sign: 'The bank opened late on market day. They said that it was the lock.',
    check: () => { const w = after(10) && weak(['mott', 'pim', 'edwin', 'bryn'], ['6f']); return w ? { who: w.k, how: `${name(w.k)} owed Gharro money, and paid it in keys. The bank's vault sits on the old workings, and Gharro's men have been under it.` } : null; } },
  // ---- the hill's weight (The Hill's Weight) ----
  { id: 'props', name: 'The pit props', part: 'shore', sign: 'One of the props under the Cat has bent in the middle. The children say that it was straight on Sunday.',
    check: () => flag('propsFrom') === 'bryn' && mark('propsB', () => true) >= 6 ? { who: 'bryn', how: 'The props from Bryn Holloway were green wood stained to look seasoned. They bowed within the week, and the ground they held came down a hand\'s width.' } : null },
  { id: 'rent', name: 'Who set the props', part: 'shore', sign: 'There is a man from the Gilded Hand at every cellar door in Mill Street, and he has a book.',
    check: () => flag('shoreEnd') === 'thorne' && mark('rentT', () => true) >= 5 ? { who: 'thorne', how: 'Gharro\'s men set the props, and charge rent for every one. Where the rent was late, the prop came out again.' } : null },
  { id: 'bare', name: 'The workings, unshored', part: 'shore', sign: 'There is a crack right across the floor at the Registrar\'s office. Pim has put a rug over it.',
    check: () => after(16) && st('shore') < 100 ? { how: 'Nobody shored the hill. The old workings under Halwick were left to carry the town on their own, and they were never built to.' } : null },
  { id: 'pair', name: 'The two who knew the props', part: 'shore', sign: 'Somebody goes round under the Cat, with a hammer, and taps the props, and listens.',
    check: () => flag('shoreEnd') === 'osric' && (gone('odd') || gone('plumb')) ? { who: gone('odd') ? 'odd' : 'plumb', how: 'Osric Plumb and Big Odd set the props under Halwick, and only they knew which ones carry the weight. One of them is gone, and a prop was moved that should not have been.' } : null },
  { id: 'oak', name: 'The Watch\'s oak', part: 'shore', sign: 'The pile of wood at the Watch-house is bigger than it was. Nearly all of it is oak.',
    check: () => { if (flag('shoreEnd') !== 'watch') return null; const w = after(5) && weak(WATCH, ['6h']); return w ? { who: w.k, how: `${name(w.k)} sold the oak props that the Watch had put in, and set pine there instead. Pine will hold for a time.` } : null; } },
  // ---- the town ----
  warden('clear a street before the ground goes'),
  { id: 'hand', name: 'The Gilded Hand', part: 'town', sign: 'There was a digger, in a Hand coat, asking the way to a cellar on the square. He knew whose it was.',
    check: () => (S.fac.gilded | 0) >= 2 && after(10) ? { how: 'You rose in the Gilded Hand, and doors opened for Gharro\'s diggers because they said your name. People stopped asking whose cellar was whose.' } : null },
  { id: 'owed', name: 'The man who owes Gharro', part: 'town', sign: 'There is somebody on the square who keeps their cellar door locked in the daytime.',
    check: () => { const w = after(9) && weak(HAL().filter(k => !WATCH.includes(k) && k !== 'thorne'), ['6f']); return w ? { who: w.k, how: `${name(w.k)} owes Gharro, and let his diggers in through their own cellar to clear the debt.` } : null; } },
  { id: 'word', name: 'Who tells the diggers', part: 'town', sign: 'On Monday the Watch changed their rounds. On Tuesday the diggers changed theirs.',
    check: () => { const w = after(11) && weak(HAL(), ['6g']); return w ? { who: w.k, how: `${name(w.k)} sells the Watch's rounds to Gharro's diggers, so they know which streets they can go under at night.` } : null; } },
  witness('the digging'),
];
const FOLLY_END = {
  propped: { ok: c => flag('shoreEnd') === 'osric' && flag('propsFrom') === 'hobb' && flag('follyEnd') === 'watch' && !c.broke.pair && !c.broke.props,
    text: 'Osric Plumb and Big Odd set every prop under Halwick with their own hands, in oak from Old Hobb\'s stack. The Watch stands on the hill, and Gharro builds nothing more on it. When the ground creaks at night now, it is only settling.',
    sign: 'On the first of every month Osric Plumb walks round all the cellars, with a hammer. You can hear him tapping. People say that it helps them to go to sleep.' },
  honest: { ok: c => flag('ledger') === 'edwin' && !!flag('tallyJailed') && flag('cellarEnd') !== 'thorne' && !c.broke.dues && !c.broke.pim && !c.broke.vault,
    text: 'The guild dues stay in the Vale now. Edwin Marsh counts them and Teller Mott checks his counting. Whatever was being paid at the bottom of the hill is not being paid any more, and it has gone quiet.',
    sign: 'They have lowered the guild dues this quarter. Nobody can remember that they ever did that before.' },
  shut: { ok: c => flag('cellarEnd') === 'watch' && flag('shoreEnd') === 'watch' && npcAlive('ilse') && !c.broke.oak && !c.broke.deep,
    text: 'The Watch went down under the Cat, and they came up again, and they set the props themselves. The cellars have been bricked up below the first stair. Halwick is a little poorer than it was, and it is standing on something.',
    sign: 'The cellar at the Wrong Cat is only a cellar now. Marta keeps the beer in it.' },
};

// =====================================================================================================
// Harron and the hum
// =====================================================================================================
const HARRON = [
  // ---- the hermit and the town ----
  { id: 'maren', name: 'The one who still went up', part: 'hermit', sign: 'Nobody has gone up the crag road this month. The grass is coming up in the ruts.',
    check: () => gone('maren') ? { who: 'maren', how: 'Sister Maren is gone. She was the only one in Halwick who still went up to the tower.' } : null },
  { id: 'jar', name: 'The solstice jar', part: 'hermit', sign: 'There is a jar of jam on the shelf in the temple. It has got a label on it, and there is nobody to take it.',
    check: () => after(6) && st('jam') < 20 ? { how: 'Nobody took Harron his jar this year. He stopped coming down, and nobody went up to ask why.' } : null },
  { id: 'letters', name: 'Harron\'s letters', part: 'hermit', sign: 'A letter came for the tower, and it had been opened. Dapple says that it was like that when she got it.',
    check: () => { const w = after(8) && weak(['dapple', 'pim', 'g1', 'g4'], ['6g']); return w ? { who: w.k, how: `${name(w.k)} reads Harron's letters before he does and sells what is in them to people outside the walls.` } : null; } },
  { id: 'lamp', name: 'The lamp in the tower', part: 'hermit', sign: 'There has been a light in Harron\'s tower every night this week.',
    check: () => after(12) && st('notes') < 100 ? { how: 'Harron sat up every night with the hum under his floor and nothing written down to hold it by.' } : null },
  { id: 'edda', name: 'The apprentice', part: 'hermit', sign: 'There is a coat on the back of the apprentice\'s chair, in the tower. Nobody has moved it.',
    check: () => gone('edda') ? { who: 'edda', how: 'Edda Fenwick is gone. She was the only one Harron had taught to listen to the floor.' } : null },
  // ---- the notes ----
  { id: 'notes', name: 'The notes on stone', part: 'notes', sign: 'There is somebody in the raiders\' camp who reads aloud at night, very slowly.',
    check: () => after(9) && st('notes') < 20 ? { how: 'Harron\'s notes on stone stayed in Sorrel Gilt\'s camp, and somebody there has started reading them aloud.' } : null },
  { id: 'road', name: 'The east road', part: 'notes', sign: 'The carter who goes to the tower went round by the Shrine Road. It takes him a day longer.',
    check: () => after(14) && st('b_sorrel') < 20 ? { how: 'Sorrel Gilt still holds the east road. The carts stopped going up to the tower, and Harron stopped getting what he sends for.' } : null },
  { id: 'copy', name: 'A copy of the notes', part: 'notes', sign: 'There was a pedlar on the Kingsroad, with a page to sell. It was in somebody\'s handwriting, and it was about stone.',
    check: () => { const w = after(10) && weak(['bryn', 'hobb', 'gant', 'pike'], ['6g']); return w ? { who: w.k, how: `${name(w.k)} copied out pages of Harron's notes and sold them east, to people who wanted to know where the floor is thin.` } : null; } },
  { id: 'alone', name: 'Someone to sit with him', part: 'notes', sign: 'Harron came down for his post, and he did not say anything to anybody. He forgot to shut the gate.',
    check: () => after(15) && (S.fac.circle | 0) === 0 && st('notes') < 100 ? { how: 'Nobody in the Vale joined Harron\'s Circle, and nobody went to sit with him. When the hum got loud, he had it to himself.' } : null },
  { id: 'spark', name: 'The First Spark', part: 'notes', sign: 'There was a haystack on the east farm that caught fire in the rain.',
    check: () => st('guild_circle') > 0 && st('guild_circle') < 100 && mark('sparkT', () => true) >= 10 ? { how: 'Harron\'s first spark was left loose in the Vale. It went to ground under the crag, where the warm was.' } : null },
  // ---- the door (Who Holds the Door) ----
  { id: 'book', name: 'The ward-book', part: 'door', sign: 'There were two strangers who asked the way to the tower. They did not ask for Harron.',
    check: () => flag('doorEnd') === 'thorne' && mark('bookT', () => true) >= 4 ? { who: 'thorne', how: 'You sold Harron\'s ward-book to Gharro. He sold what was in it to people who wanted the door opened, not held.' } : null },
  { id: 'keeper', name: 'The one who holds the door', part: 'door', sign: 'Somebody had chalked the marks round the tower door again. This morning they have been rubbed out.',
    check: () => flag('doorEnd') === 'edda' && gone('edda') ? { who: 'edda', how: 'Edda Fenwick learned the ward, and she is gone. Nobody else can read the book she left.' } : null },
  { id: 'away', name: 'A keeper who was not here', part: 'door', sign: 'The marks round the tower door are fading. Whoever does them has not been there.',
    check: () => flag('doorEnd') === 'you' && LS('harron').away >= 6 ? { how: 'You took the ward on yourself and then left the Vale for days at a time. A ward has to be kept, and you were not there to keep it.' } : null },
  { id: 'unheld', name: 'The ward nobody learned', part: 'door', sign: 'Harron asked Sister Maren if anybody ever asks after him. She did not know what to say to him.',
    check: () => after(14) && st('door') < 100 ? { how: 'Nobody learned the ward. If Harron could not hold the door, nobody could.' } : null },
  { id: 'proud', name: 'An old man alone', part: 'door', sign: 'The light in the tower burned all night, and all the next day as well.',
    check: () => flag('doorEnd') === 'harron' && mark('proudT', () => true) >= 8 ? { who: 'corwin', how: 'Harron said he would hold the door himself, as he always had. He is old, and the hum is patient.' } : null },
  // ---- the floor ----
  { id: 'hum', name: 'Harron himself', part: 'floor', sign: 'Somebody saw Harron on the crag, at noon. He was standing quite still, and listening.',
    check: () => EW().why === 'hum' ? { who: 'corwin', how: 'The hum had Harron by the end. He did not hold the door. He opened it wider.' } : null },
  { id: 'dead', name: 'The man who knew the door', part: 'floor', sign: 'The door of the tower has been open for a week.',
    check: () => !npcAlive('corwin') ? { who: 'corwin', how: 'Harron Ashlar is dead, and the door under his floor is nobody\'s now.' } : null },
  { id: 'frost', name: 'The warm ground', part: 'floor', sign: 'There is a place on the east road where the frost does not lie. It is wider than it was.',
    check: () => after(20) && st('east1') === 0 ? { how: 'Nobody went into the tower to find out what was humming. The warm ground on the east road spread a pace every night.' } : null },
  { id: 'secret', name: 'The secret he kept', part: 'floor', sign: 'Harron has put another bar on his door.',
    check: () => !!flag('harronFight') && EW().why === 'secret' && st('door') < 100 ? { who: 'corwin', how: 'Harron fought to keep his secret instead of telling it, and the only thing he would not tell anyone was where the door is.' } : null },
  { id: 'stones', name: 'The stones round the crag', part: 'floor', sign: 'There is somebody on the Kingsroad who sells whetstones. They are black, and they are very good.',
    check: () => { const w = after(9) && weak(['gant', 'hobb', 'pike', 'hetta'], ['6h']); return w ? { who: w.k, how: `${name(w.k)} took the old ward-stones from round the crag and sold them as whetstones.` } : null; } },
  // ---- the town ----
  warden('send people west when the light in the tower went white'),
  { id: 'company', name: 'The Iron Company', part: 'town', sign: 'For three nights there has been nobody at the table by the fire, in the Wrong Cat.',
    check: () => gone('rook') ? { who: 'rook', how: 'Captain Rook is gone, and the Iron Company with him. Nobody else in the Vale knows how to stand against something that burns.' } : null },
  { id: 'saw', name: 'What was seen on the east road', part: 'town', sign: 'Somebody has burned down their own hedge. They say that they meant to do it.',
    check: () => { const w = after(11) && weak(HAL(), ['5f']); return w ? { who: w.k, how: `${name(w.k)} saw something made of fire walking on the east road one night, and told nobody, because nobody asked.` } : null; } },
  { id: 'listen', name: 'The hum\'s offer', part: 'town', sign: 'There is somebody who walks up the crag road when it is dark, and comes back before it gets light.',
    check: () => { if (!after(13)) return null; for (const k of HAL()) { if (WATCH.includes(k) || k === 'maren') continue; const id = hasM(k, GRIEF); if (id && !heard(k, id)) return { who: k, how: `${name(k)} went up to the tower at night to listen to the floor. It promised them someone back. Nobody here had ever asked them who they had lost.` }; } return null; } },
  witness('the tower'),
];
const HARRON_END = {
  apprentice: { ok: c => flag('doorEnd') === 'edda' && npcAlive('edda') && npcAlive('corwin') && st('jam') >= 100 && st('notes') >= 100 && EW().why !== 'hum' && !c.broke.keeper,
    text: 'Edda Fenwick knows the ward. Harron went down through his floor to see what was on the other side, and she held the door from above until he came back up. The Vale\'s house of the College has two keepers now, and the floor has stopped humming.',
    sign: 'Edda Fenwick comes down to the market now, on Thursdays. She has Harron\'s list, and one of her own.' },
  warden: { ok: c => flag('doorEnd') === 'you' && !c.broke.away && st('notes') >= 100 && npcAlive('corwin'),
    text: 'I hold the ward myself. I learned it from Harron\'s book and I kept it, every night I was in the Vale. The door under the tower is shut because I keep it shut.',
    sign: 'The marks round the tower door are done again every morning. People say that they know who does it.' },
  circle: { ok: c => (S.fac.circle | 0) >= 2 && st('guild_circle') >= 100 && npcAlive('corwin') && flag('doorEnd') !== 'thorne' && !c.broke.spark,
    text: 'Harron\'s Circle sits with him in the tower in turns, so he is never alone with the floor. Between them they know the hum the way you know weather. When it rises, someone is awake.',
    sign: 'There is always somebody up at the tower now. They take turns. Somebody always brings soup.' },
};

// =====================================================================================================
// Dunmere and the river
// =====================================================================================================
const RIVER = [
  // ---- the bell ----
  { id: 'bell', name: 'The drowned bell', part: 'bell', sign: 'When there is no wind people say that they can hear a bell, on Dunmere. There is no bell there.',
    check: () => after(10) && st('bell') < 30 ? { how: 'The Dunmere bell stayed at the bottom of the lake. Whatever lives down there has had it to itself.' } : null },
  { id: 'sold', name: 'The bell in Saltmarrow', part: 'bell', sign: 'A carter from the coast says that there is a new bell at one of the chapels in Saltmarrow. He says that it is a little flat.',
    check: () => flag('bellSold') && mark('bellS', () => true) >= 3 ? { who: 'bryn', how: 'The Dunmere bell rings in Saltmarrow, for somebody else. There is nothing in the Vale that rings for water.' } : null },
  { id: 'ringer', name: 'Who rings the bell', part: 'bell', sign: 'The bell in the temple rang late, when it was getting dark. The next day it did not ring at all.',
    check: () => flag('bellHung') && gone('maren') ? { who: 'maren', how: 'The Dunmere bell hangs in the temple, and Sister Maren rang it. She is gone, and the rope is tied up.' } : null },
  { id: 'aldous', name: 'The man who knows the lake', part: 'bell', sign: 'For a week nobody has put a net out on Dunmere.',
    check: () => gone('aldous') ? { who: 'aldous', how: 'Netmender Aldous is gone. Nobody else knew where the water goes black, or what comes up there.' } : null },
  { id: 'nets', name: 'Aldous\'s boat', part: 'bell', sign: 'There is a mark on the bow of the Patience, in new paint, and nobody knows whose it is.',
    check: () => { const w = after(9) && weak(['aldous', 'pike', 'qtam'], ['6f']); return w ? { who: w.k, how: `${name(w.k)} was in debt and sold their boat time on Dunmere to people who wanted to fish where they should not.` } : null; } },
  // ---- the race ----
  { id: 'wat', name: 'Little Wat', part: 'race', sign: 'This morning the mill race ran backward. It was only for a moment. Haskett says that it was the wind.',
    check: () => flag('watKilled') && mark('watK', () => true) >= 4 ? { how: 'Little Wat was put down instead of being told he could go home. He was the one who always heard the water coming. Nobody listens to the race now.' } : null },
  { id: 'wheel', name: 'Haskett\'s wheel', part: 'race', sign: 'The mill pond has gone green, right up to the edges. Haskett has stopped clearing it.',
    check: () => after(9) && st('race') < 30 ? { how: 'Haskett\'s wheel stayed still and the race silted up. When the water rose, it had nowhere to go but out.' } : null },
  { id: 'haskett', name: 'The miller', part: 'race', sign: 'There was no bread at Haskett\'s this morning. There has always been bread.',
    check: () => gone('haskett') ? { who: 'haskett', how: 'Haskett the Miller is gone. He was the only one who kept the marks of the old floods on his wall.' } : null },
  { id: 'sluice', name: 'The sluice iron', part: 'race', sign: 'The sluice in the race sticks now, when it is halfway. Somebody has been at the gears.',
    check: () => { if (!flag('raceOpen')) return null; const w = after(8) && weak(['haskett', 'hobb', 'hetta', 'gant'], ['6h']); return w ? { who: w.k, how: `${name(w.k)} sold the iron out of the sluice gear. It opens, but it does not shut.` } : null; } },
  { id: 'log', name: 'The flood log', part: 'race', sign: 'The shutters are closed at the schoolhouse in Little Hollin, in the daytime.',
    check: () => gone('gubbins') ? { who: 'gubbins', how: 'Mrs. Gubbins is gone. She kept the old flood log at the schoolhouse, with every year the water came up written in it.' } : null },
  // ---- the proof ----
  { id: 'doubt', name: 'Belief', part: 'proof', sign: 'There was somebody at the Cat who said that they had seen an eye in the lake. Everybody laughed. A bit later nobody was laughing.',
    check: () => after(8) && st('proof') < 100 ? { how: 'Nobody believed there was anything in Dunmere. Nobody was watching the water.' } : null },
  { id: 'harrow', name: 'The one who tells everyone', part: 'proof', sign: 'Nobody has swept Widow Harrow\'s step.',
    check: () => gone('harrow') ? { who: 'harrow', how: 'Widow Harrow is gone. She was the one who told everyone everything, and when the water started to rise there was nobody to tell them.' } : null },
  { id: 'kept', name: 'The picture nobody saw', part: 'proof', sign: 'Old Hobb says that somebody bought a picture box from him, and he has not been shown one picture.',
    check: () => !!X.hasPic?.('thing') && st('proof') < 100 && mark('picK', () => true) >= 8 ? { how: 'You had a picture of the eye in Dunmere and showed it to nobody.' } : null },
  { id: 'thing', name: 'The thing in the lake', part: 'proof', sign: 'Dunmere is higher than it was, by a hand, and it has not rained.',
    check: () => !!flag('sawThing') && after(14) && st('proof') < 100 ? { how: 'The thing in Dunmere came up to look more often, and nobody marked when, or how much higher the water was each time.' } : null },
  { id: 'marsh', name: 'The marsh lamps', part: 'proof', sign: 'The mist came in off the marsh at noon. It never comes in at noon.',
    check: () => gone('qtam') ? { who: 'qtam', how: 'Quiet Tam is gone, and nobody keeps the Sallow lamps. The mist comes in when it likes, and the water comes in under it.' } : null },
  // ---- the flood mark (The Flood Mark) ----
  { id: 'unwarned', name: 'The low houses', part: 'flood', sign: 'There is a line cut into the wall of the mill. It is as high as your chest. It was not there last week.',
    check: () => after(15) && st('flood') < 100 ? { how: 'Nobody walked the low houses with the flood mark. The people by the water went to bed every night as if it were \'60.' } : null },
  { id: 'dyke', name: 'Gharro\'s dyke', part: 'flood', sign: 'You have to pay to go along the dyke path now. There is a man from the Hand there, who takes the money.',
    check: () => flag('floodEnd') === 'thorne' && mark('dykeT', () => true) >= 6 ? { who: 'thorne', how: 'Gharro built a dyke along Dunmere with spoil from under his Folly. He charges a toll to walk it, and it seeps.' } : null },
  { id: 'patience', name: 'The Patience', part: 'flood', sign: 'The Patience was out on the lake last night, with her old sail, and she could not get back in.',
    check: () => flag('floodEnd') === 'boat' && (gone('aldous') || (!flag('newSail') && mark('sailT', () => true) >= 5)) ? { who: 'aldous', how: gone('aldous') ? 'Aldous was to take the Patience across the flood, and Aldous is gone.' : 'The Patience is the only boat that could cross a flood, and she is still on her old sail.' } : null },
  { id: 'faith', name: 'Who rings for the water', part: 'flood', sign: 'There is a rope for the flood bell, in the temple tower. It has got dust on it.',
    check: () => { if (flag('floodEnd') !== 'bell') return null; const w = after(6) && weak(['maren', 'ansel'], ['5h']); return w ? { who: w.k, how: `${name(w.k)} was to ring the bell when the water rose, and no longer believes anyone is listening.` } : null; } },
  { id: 'missed', name: 'The houses nobody told', part: 'flood', sign: 'There is a family by the dock who have moved their bed upstairs. The people next door have not.',
    check: () => st('flood') >= 100 && ['aldous', 'harrow', 'haskett', 'gubbins'].filter(k => !flag('warned_' + k)).length >= 2 ? { how: 'Not everyone by the water was told. You left out the houses that were hardest to get to, which were the lowest.' } : null },
  // ---- the town ----
  warden('send people uphill when the water came'),
  { id: 'crossings', name: 'The river crossings', part: 'town', sign: 'Somebody goes down to the dock at night, and counts the boats.',
    check: () => { const w = after(10) && weak(HAL(), ['6g']); return w ? { who: w.k, how: `${name(w.k)} sells the times of the river crossings to people outside the walls.` } : null; } },
  { id: 'shore', name: 'The lake\'s offer', part: 'town', sign: 'Somebody was seen on the shore of Dunmere, when it was getting light. They were in the water, up to the knees, and they were waiting.',
    check: () => { if (!after(12)) return null; for (const k of HAL()) { if (WATCH.includes(k)) continue; const id = hasM(k, ['5d', '5j', '5k', '5l']); if (id && !heard(k, id)) return { who: k, how: `${name(k)} goes down to the lake at night. The thing in Dunmere promised them someone they lost to the water.` }; } return null; } },
  { id: 'boatless', name: 'The boats', part: 'town', sign: 'This week a man from the coast bought two rowing boats here.',
    check: () => { const w = after(11) && weak(HAL().filter(k => !WATCH.includes(k)), ['6f', '5e']); return w ? { who: w.k, how: `${name(w.k)} sold their boat to pay what they owe. There are fewer boats on Dunmere than there were in '61.` } : null; } },
  witness('the water'),
];
const RIVER_END = {
  rung: { ok: c => !!flag('bellHung') && flag('floodEnd') === 'bell' && st('proof') >= 100 && !!flag('watRest') && !c.broke.ringer && !c.broke.faith,
    text: 'The Dunmere bell hangs in the temple, and the temple rings it for water. Everybody has seen the picture of the eye. Little Wat went home. When Dunmere next rises, it will rise to a town that is listening.',
    sign: 'On Sunday the temple rang the flood bell, to see what people would do. Half of the low town was up the hill before it stopped.' },
  ferried: { ok: c => flag('floodEnd') === 'boat' && !!flag('newSail') && npcAlive('aldous') && !c.broke.patience && !c.broke.nets,
    text: 'Aldous keeps the Patience tied at the low dock, with her new sail on, and a lantern in the bow. Every house by the water knows his whistle. He was a boy in \'61, and his father did it, in a worse boat, and he held the lantern.',
    sign: 'Aldous has taught three of the dock children to sail. He goes out with them, and he does not touch anything. He says that it is the hardest thing that he has ever done.' },
  quiet: { ok: c => !!flag('watRest') && !!flag('raceOpen') && st('proof') >= 100 && flag('floodEnd') !== 'thorne' && npcAlive('haskett') && !c.broke.sluice,
    text: 'The race runs, the wheel turns, Little Wat has gone home, and Haskett has painted the flood marks fresh on his wall where everyone can see them. Dunmere is what it always was. People just look at it now.',
    sign: 'Haskett gives the dock children a bun for every one of the flood marks that they can name.' },
};

// =====================================================================================================
// running them
// =====================================================================================================
export const LINE = {
  folly: { holds: FOLLY, proper: FOLLY_END, starts: () => st('folly') > 0 || st('cellars') > 0 || st('ledger') > 0 || st('shore') > 0,
    ends: () => ['folly', 'cellars', 'ledger', 'shore'].every(q => st(q) >= 99),
    words: { held: 'The hill has been shored up, and the dues stay at home. I think that it has held.', scarred: 'The Folly is over and done with. The hill underneath it is not. These are the things that went wrong, as far as I know:', fell: 'I saw it through to the end, and it was too late. Too much had gone already, under the hill:' } },
  harron: { holds: HARRON, proper: HARRON_END, starts: () => st('jam') > 0 || st('notes') > 0 || st('door') > 0 || st('east1') > 0,
    ends: () => st('east1') >= 100,
    words: { held: 'The floor is quiet, and somebody is looking after the ward. I think that it has held.', scarred: 'I went down through Harron\'s floor, and I had left some things undone behind me. These are the ones that went wrong, as far as I know:', fell: 'I went down through Harron\'s floor, and it was too late by then. Too much had gone already:' } },
  river: { holds: RIVER, proper: RIVER_END, starts: () => st('bell') > 0 || st('race') > 0 || st('proof') > 0 || st('flood') > 0,
    ends: () => ['bell', 'race', 'proof', 'flood'].every(q => st(q) >= 99),
    words: { held: 'The low houses know about the mark, and the town is watching the water. I think that it has held.', scarred: 'The river is dealt with, and I did not do it as well as I should have. These are the things that went wrong, as far as I know:', fell: 'I saw it through to the end, and the water came all the same. Too much had gone already:' } },
};
export const LINES3 = Object.keys(LINE);
const HOLD = {}; for (const k of LINES3) HOLD[k] = Object.fromEntries(LINE[k].holds.map(h => [h.id, h]));
export const brokeN = (k, part) => Object.keys(LS(k).broke).filter(id => !part || HOLD[k][id]?.part === part).length;

function run(k) { cur = k; const c = LS(k), L = LINE[k]; if (!c.start) { if (L.starts()) c.start = dayOf(); else return; }
  if (c.end) return;
  for (const h of L.holds) { if (c.broke[h.id]) continue; let r = null; try { r = h.check(); } catch (e) { r = null; } if (r) c.broke[h.id] = { day: dayOf(), who: r.who || null, how: r.how }; } }
function finish(k) { cur = k; const c = LS(k), L = LINE[k]; if (c.end) return c.end; run(k); const ids = Object.keys(c.broke), n = ids.length, kind = n <= 2 ? 'held' : n <= 7 ? 'scarred' : 'fell';
  const proper = n <= 3 ? Object.keys(L.proper).find(p => { try { return L.proper[p].ok(c); } catch (e) { return false; } }) : null;
  const head = proper ? L.proper[proper].text + (n ? ' Some of it was not done well. These are the things that went wrong on the way:' : '') : L.words[kind];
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
function tick(dt) {
  // The fall closes outstanding quests with stage 99. These closures must
  // never complete the other lines or start a story the player never saw.
  if (!S.world || !G.player || S.world.vfall?.fall) return;
  const daily = (tQ -= dt) <= 0;
  if (daily) tQ = 1.5;
  for (const k of LINES3) {
    const c = LS(k);
    if (c.end) continue;
    if (daily && c.day !== dayOf()) {
      c.day = dayOf();
      if (k === 'harron' && flag('doorEnd') === 'you') c.away = X.playerLand?.() === 'vale' ? 0 : (c.away || 0) + 1;
      run(k);
    }
    // A completed quest can be followed immediately by sleep or travel.
    // Check the final decisions before the Vale clock runs this frame.
    if (!c.start && LINE[k].starts()) c.start = dayOf();
    if (c.start && LINE[k].ends()) finish(k);
  }
  trouble(dt);
}
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); try { tick(dt); } catch (e) { } }; }

// =====================================================================================================
// the three new quests
// =====================================================================================================
// ---- Gharro and the Folly: The Hill's Weight ----
function shoreGoal() {
  if (st('shore') === 10 && !has('x_props')) return Q.speakTo('hobb', 'bryn');
  if (st('shore') !== 20 || !has('x_props')) return null;
  return Q.speakTo('ilse', 'thorne') || (npcAlive('plumb') && npcAlive('odd') && Q.speakTo('plumb', 'odd'));
}
QD.shore = { localGoal: shoreGoal, name: "The Hill's Weight", mark: s => s === 10 ? (BUILD('hobb') || spot('folly')) : s === 20 ? spot('follyhatch') || spot('folly') : null, stages: {
  10: 'The ground under Halwick is hollow. The old workings go from under the Folly to the cellars of the Wrong Cat, and then on under the square. It has to be shored up before it falls in: it wants twelve pit props, and somebody to set them. Old Hobb has oak. Bryn Holloway says that he can do it for less.',
  20: 'I have a cart of pit props. Somebody has to set them under the town. It could be the Watch, if the Warden can spare the people. It could be Gharro\'s men, who would be quick, and would want something for it. Or it could be Osric Plumb and Big Odd, who know the workings.',
  100: () => ({ watch: 'The Watch set the props under Halwick. It took them a week. The Warden went down with them, every day.', thorne: 'Gharro\'s men set the props under Halwick, in two days. All of them belong to Gharro.', osric: 'Osric Plumb and Big Odd set the props under Halwick, one at a time. Osric tapped each of them, and listened to it, before he would let go.' })[flag('shoreEnd')] || 'The hill has been shored up.' } };
const BUILD = k => { const b = BUILDINGS[k]; return b ? { x: b.x, z: b.z + 5 } : null; };
const shoreGive = who => [`The ground under this town is hollow. I have been down the shaft, under the Folly. It goes under the Cat, and it does not stop there. There are people asleep on top of it every night.`, 'It has to be shored up. It wants twelve props, in good oak, and somebody to set them who knows what he is doing. Hobb has oak. Bryn will tell you that he can get you some for less. I would go to Hobb. I have used bad stuff once, because it was there, and I was late.'];
topic('plumb', 'The hill', () => (st('folly') >= 100 || st('cellars') >= 100) && !st('shore'), shoreGive('plumb'), () => set('shore', 10));
topic('hetta', 'Is the ground safe?', () => (st('folly') >= 100 || st('cellars') >= 100) && !st('shore') && gone('plumb'), ['Safe? There have been two anvils go down through my floor since the spring. I got one of them back. I stand on a plank now, when I am working.', 'Osric Plumb always said that the town ought to be shored up. I used to tell him to go home. He is not here to say it now. It wants twelve pit props, and somebody to set them. Old Hobb has got the oak.'], () => set('shore', 10));
topic('hobb', 'Pit props (80)', () => st('shore') === 10 && !has('x_props'), ['It is oak. It has been drying for nine years. I was going to build a boat with it. I am seventy-four, and I have never been in a boat.', 'You can have it for eighty. You would have to take it away yourself. I would sooner not see it go.'], null, () => [
  { t: 'Eighty, then.', then: () => { if (S.gold < 80) return { lines: ['You have not got eighty, have you? It does not matter. It has been there for nine years. It will be there tomorrow.'] }; S.gold -= 80; give('x_props'); setFlag('propsFrom', 'hobb'); set('shore', 20); X.sfx?.('coin'); return { lines: ['There is a cart round at the back. Would you bring that home again, when you have done? ...Go on, then. It is going to hold something up. That is more than I would have done with it.'] }; } },
  { t: 'Not now.', then: () => null }]);
topic('bryn', 'Pit props (40)', () => st('shore') === 10 && !has('x_props'), ['Pit props? I could get you some. Forty, for the lot. They are just as good as Hobb\'s.', 'They are newer, even. I used to make barrels, you know. I do know what good wood looks like. ...It is forty, if you want them.'], null, () => [
  { t: 'Forty, then.', then: () => { if (S.gold < 40) return { lines: ['You have not got forty. I am sorry. I would have let you have it for less, if it had been me that I was buying them from.'] }; S.gold -= 40; give('x_props'); setFlag('propsFrom', 'bryn'); set('shore', 20); X.sfx?.('coin'); return { lines: ['There you are. You had better keep them out of the rain. ...Listen. If you should be under there with them, and one of them makes a noise, then do not wait to see what it was.'] }; } },
  { t: 'Not now.', then: () => null }]);
const setProps = (who, lines, fn) => () => { R.removeItem('x_props', 1); setFlag('shoreEnd', who); fn?.(); set('shore', 100); return { lines }; };
topic('ilse', 'Shoring the town', () => st('shore') === 20 && has('x_props'), ['You want my people to go under the town, with a cart full of wood. I have got forty of them, and there is not one who has had a night\'s sleep.', 'Then I will go down with them. They will do it if I am there. It will take us a week. I have walked over that square every day for eleven years, and I thought that it was the one thing here which I did not have to hold up.'], null, () => [
  { t: 'Here are the props.', then: setProps('watch', ['Good. Do not tell people what it was for. Say that we were looking for rats.'], () => { disp('ilse', 6); S.fac.watch = Math.max(S.fac.watch || 0, 1); }) }, { t: 'Not yet.', then: () => null }]);
topic('thorne', 'Shoring the town', () => st('shore') === 20 && has('x_props'), ['They are for under the town, are they? My men could have those in by Thursday.', 'I will give you a hundred for the wood. The town can pay me for the rest of it, a little at a time. They will hardly notice. I find that people never mind paying for something if they are standing on it.'], null, () => [
  { t: 'A hundred. Done.', then: setProps('thorne', ['It will be done by Thursday. You will not hear a thing. Nobody ever does.'], () => { pay(100); S.fac.gilded = Math.max(S.fac.gilded || 0, 1); }) }, { t: 'Not yet.', then: () => null }]);
topic('odd', 'Shoring the town', () => st('shore') === 20 && has('x_props') && npcAlive('plumb'), ['Osric says that I am the only one who can hold a prop still while he wedges it. He told me that this morning. He said, "I could not do it without you." I have been thinking about it.', 'Tell him that I will do it. I was a door for nine years. I would like to hold something up.'], null, () => [
  { t: 'Here are the props.', then: setProps('osric', ['Right, then. We will go down. Will you go in front, with the lamp? I am not very good in the dark. I do not tell people that.'], () => { disp('odd', 10); disp('plumb', 15); }) }, { t: 'Not yet.', then: () => null }]);

topic('plumb', 'Shoring the town', () => st('shore') === 20 && has('x_props') && npcAlive('odd'), ['Big Odd holds them, and I wedge them. He does not move. You could build a cathedral with that man.', 'I will go and fetch him myself. I have never asked him anything properly. I will ask him if he would like his supper first.'], null, () => [
  { t: 'Here are the props.', then: setProps('osric', ['Right. We will do them one at a time, and I am going to listen to each of them. I am not going home until I have heard all twelve.'], () => { disp('odd', 10); disp('plumb', 15); }) }, { t: 'Not yet.', then: () => null }]);

// ---- Harron and the hum: Who Holds the Door ----
QD.door = { localGoal: () => st('door') === 10 && has('x_wardbook') && Q.speakTo('corwin', 'edda', 'thorne'), name: 'Who Holds the Door', mark: s => s === 10 ? spot('tower') : null, stages: {
  10: 'Harron has given me his ward-book. There is a door under his floor, and he has held it shut for forty years. If he cannot do it any longer then somebody else must, and whoever can read the book can do it. He thinks that it ought to be Edda. He did not sound sure. Gharro has asked about the tower before, and he would pay for anything that was written down about it. Or I could keep the ward myself, if I stay near enough.',
  100: () => ({ edda: 'Edda Fenwick has the ward-book. She read it twice, and then she asked Harron a question, and he had to sit down.', you: 'I look after Harron\'s ward myself. Somebody has to do it every day, and so I have to be here.', thorne: 'I sold Harron\'s ward-book to Gharro.', harron: 'Harron took his book back. He is going to hold the door himself, as he always has.' })[flag('doorEnd')] || 'It has been decided who has the ward-book.' } };
topic('corwin', 'What is under your floor?', () => st('notes') >= 100 && !st('door') && !st('east1'), ['It is a door. There. I have said it. It was here before the tower was. I built the tower on top of it, so that it would stay shut. I have been holding it for forty years.', 'I am old. I fell asleep, on Tuesday, in my chair, and I do not know for how long. If I cannot do it, then somebody has to. This is the ward. Whoever can read this can hold it. I think that it ought to be Edda. Take it to her, or take it to whoever you think. Do not take it to Gharro. Please.'], () => { give('x_wardbook'); set('door', 10); });
topic('edda', "Harron's ward-book", () => st('door') === 10 && has('x_wardbook'), ['He gave it to you? He did not give it to me?', 'No. He gave it to you so that you would give it to me. He could not have said it to my face. He would have had to say that he was tired. ...I will learn it. I will have it by Thursday. And I will go and sit with him tonight, and I will not say why.'], () => { R.removeItem('x_wardbook', 1); setFlag('doorEnd', 'edda'); disp('edda', 20); set('door', 100); });
topic('thorne', "Harron's ward-book", () => st('door') === 10 && has('x_wardbook'), ['Is that the old man\'s book? There are people who have been asking me about that tower for years. They have never told me what it is that they want there. I have stopped wondering.', 'I will give you two hundred for it. And you were never here.'], null, () => [
  { t: 'Two hundred.', then: () => { R.removeItem('x_wardbook', 1); pay(200); setFlag('doorEnd', 'thorne'); disp('corwin', -40); set('door', 100); return { lines: ['Thank you. If I were you I would not go up to the tower for a time. I am not threatening you. I like you. I would only not go up there.'] }; } }, { t: 'It is not for sale.', then: () => null }]);
topic('corwin', 'I will keep the ward myself', () => st('door') === 10 && has('x_wardbook'), ['You? ...You do keep on coming back. I had noticed that. I did not say anything, in case you stopped.', 'Then read it here, with me, now. And you must not go away for long. Somebody has to do it every day. It does not matter how tired you are, or who has died. I did it on the day that my wife was buried. I came home, and I did it, and then I sat down.'], null, () => [
  { t: 'I will keep it.', then: () => { R.removeItem('x_wardbook', 1); setFlag('doorEnd', 'you'); learn('ward'); disp('corwin', 15); R.gain('blast', 10); set('door', 100); return { lines: ['There. You have it now. ...I do not know what I am going to do with my evenings.'] }; } },
  { t: 'Take it back. Hold it yourself.', then: () => { R.removeItem('x_wardbook', 1); setFlag('doorEnd', 'harron'); set('door', 100); return { lines: ['Yes. Well. I always have. Leave it on the table. No, the other table. Good night.'] }; } }, { t: 'Not yet.', then: () => null }]);

// ---- Dunmere and the river: The Flood Mark ----
function floodGoal() {
  const homes = Q.speakTo(...LOW.filter(k => k !== 'haskett' && !flag('warned_' + k)));
  if (homes || st('flood') !== 20) return homes;
  return Q.speakTo('aldous', 'thorne', ...(flag('bellHung') ? ['maren'] : []));
}
// Use the school door for the map. Mrs. Gubbins's position is local to the room.
QD.flood = { localGoal: floodGoal, name: 'The Flood Mark', mark: s => {
  if (s !== 10 && s !== 20) return null;
  const k = LOW.find(q => !flag('warned_' + q) && npcAlive(q));
  if (!k) return null;
  if (k === 'gubbins') return BUILD('school');
  const e = G.cell?.id === 'vale' && G.ents.find(q => q.key === k && !q.dead && !q.gone);
  if (e) return { x: e.x, z: e.z };
  const w = NPCS[k]?.work;
  return w?.cell === 'vale' ? { x: w.x, z: w.z } : BUILD(NPCS[k]?.home);
}, stages: {
  10: 'There is a mark on the wall at Haskett\'s mill, from the flood of \'61, and it is as high as a man\'s chest. Dunmere is higher now, by a hand, than it was that spring. Somebody has to tell the people in the low houses: Netmender Aldous at the dock, Widow Harrow, Haskett himself, and Mrs. Gubbins at the old schoolhouse in Little Hollin.',
  20: 'There are enough of the low houses who know. Now somebody has to watch the water. The Temple could ring the Dunmere bell for it, if the bell has been hung. Aldous could keep the Patience ready, at the low dock. Or there is Gharro, who says that he will build a dyke.',
  100: () => ({ bell: 'The Temple is watching for the flood. When the water rises they will ring the Dunmere bell.', boat: 'Aldous has the Patience ready, at the low dock, for when the water comes.', thorne: 'Gharro is building a dyke, along the edge of Dunmere.' })[flag('floodEnd')] || 'Somebody is watching for the flood.' } };
const LOW = ['aldous', 'harrow', 'haskett', 'gubbins'];
const warnedN = () => LOW.filter(k => flag('warned_' + k)).length;
topic('haskett', 'The flood marks', () => (st('race') >= 100 || st('bell') >= 100) && !st('flood'), ['Do you see those marks on the wall? The top one is \'61. That would be up to your chest. This year the lake is a hand higher than it was that spring. I measured it again this morning, because I did not like what it said.', 'Somebody ought to tell the low houses. They would not take it from me. They would look at me, and think about something else. Take this. It is a rubbing of the mark. It is easier to believe a thing if you can put your hand on it.'], () => { give('x_floodmark'); setFlag('warned_haskett'); set('flood', 10); });
const WARN = { aldous: ['It is a hand higher? I know. I go out to the end of the pier every morning, and I look at the post. I have done that for thirty years. You are the first one who ever asked.', 'I will keep a bag ready, by the door. My mother had one, in \'61. It was the only thing of ours that floated.'], harrow: ['Is that the mark from \'61? I was there. We were up on the roof of the chapel, my mother and I. She sang the whole night, so that I would not hear the other people.', 'I will tell everybody. That is what I am for. By tonight there will not be a house down there with its bread on the bottom shelf.'],
  gubbins: ['The flood book! It is here. We wrote it down every year, ever since they built the school. There it is, look. It is \'61, and somebody has underlined it twice. That was me. My hand was shaking.', 'I will move the children\'s things up into the loft. There have not been any children here for a long time. I will move them all the same.'] };
for (const k of ['aldous', 'harrow', 'gubbins']) topic(k, 'The water is rising', () => (st('flood') === 10 || st('flood') === 20) && !flag('warned_' + k), WARN[k], () => { setFlag('warned_' + k); disp(k, 6); if (warnedN() >= 2 && st('flood') === 10) set('flood', 20); });
{ const t0 = X.questTick; let tF = 0; X.questTick = dt => { t0?.(dt); if ((tF -= dt) > 0) return; tF = 2; try { if (st('flood') === 10 && warnedN() >= 2) set('flood', 20); } catch (e) { } }; }
topic('maren', 'A flood watch', () => st('flood') === 20 && !!flag('bellHung'), ['You want us to ring the Dunmere bell when there is water. It would not be for the morning, or the evening. It would be three, and then three.', 'Yes. We will do that. I do not sleep very much. I can see the lake from the top of the stair, and I look at it most nights as it is. I may as well be some use.'], () => { setFlag('floodEnd', 'bell'); disp('maren', 10); set('flood', 100); R.removeItem?.('x_floodmark', 1); });
topic('aldous', 'Keep the Patience ready', () => st('flood') === 20, ['I will have her at the low dock, with a lantern in the bow, and the oars in. My father did that, in \'61, in a worse boat than this. I held the lantern. I was six. He went back eleven times.', 'I will do it. By the end of the week there will not be a house by the water that does not know my whistle.'], () => { setFlag('floodEnd', 'boat'); disp('aldous', 10); set('flood', 100); R.removeItem?.('x_floodmark', 1); });
topic('thorne', 'A dyke on Dunmere', () => st('flood') === 20, ['A dyke? It would have to go along the whole of the low shore. I have got more earth out from under the Folly than I know what to do with.', 'I will build it. People can pay a little, if they would like to walk on it. This is for you. It was a good thought.'], null, () => [
  { t: 'Build it.', then: () => { pay(80); setFlag('floodEnd', 'thorne'); set('flood', 100); R.removeItem?.('x_floodmark', 1); return { lines: ['Very good. Nobody is going to get their feet wet. I shall have a gate put in it, at each end. There will only be the one key.'] }; } }, { t: 'Not yet.', then: () => null }]);

X.linesTest = { LINE, LS, run: k => run(k), finish: k => finish(k), brokeN, gradeOf, HOLD, trouble, count: () => Object.fromEntries(LINES3.map(k => [k, LINE[k].holds.length])) };

// A reunion belongs to the person the player actually dealt with. The disaster
// that drove them out may have come from a different story altogether.
const reunions = [
  ['bones', 'watch', 'ilse', 'Why did you break the coin die yourself?',
    "I nearly gave the hammer to one of the lads. Then I thought, come the inquiry, whose name goes in the book? Mine, for once. I was very glad you stood there and watched me do it."],
  ['bones', 'temple', 'maren', 'Where did you bury the coin die?',
    "Under the lamp, where I told you. I went down on my knees to put the last stone back. Do you know what I found in the crack by my thumb? A farthing. I left it there."],
  ['bones', 'gilded', 'thorne', 'Would you have paid more for the coin die?',
    "Oh, considerably. You took the nine hundred and I still had a second bag under the chair. The Hand can strike more whenever we please."],
  ['shore', 'watch', 'ilse', 'Did anyone believe we went down there for rats?',
    "One woman did. Brought me a sack with a terrier in it. Try explaining to a woman who’s lent you her best dog why it takes forty people to catch a rat."],
  ['shore', 'osric', 'odd', 'How did you manage in the dark under Halwick?',
    "I put my hand on the back of Osric’s coat. Every time he bent down I let go, and every time he stood up he waited till I got hold again. I never asked him to."],
  ['shore', 'osric', 'plumb', 'How did Odd do with the props?',
    "I had a wedge halfway in when he said, ‘You’ve got it upside down.’ I told him I’d been doing this thirty years. Then I turned it round."],
  ['shore', 'thorne', 'thorne', 'Did you charge rent on my timber?',
    "Your timber? You took a hundred for it. I can see why you’d rather have had a share of the rent, but we did settle on a hundred."],
  ['door', 'edda', 'edda', 'What did you ask Harron about the ward?',
    "I asked him who kept the door shut while he slept. He had to sit down. Forty years he’d had that book, and it never occurred to him I might want a night off."],
  ['door', 'you', 'corwin', 'Did you miss keeping the ward?',
    "The first evening after you took over I got all the way downstairs with my candle before I remembered. I sat on the bottom step and read a bit. I’d brought a book, you see. I always did."],
  ['door', 'harron', 'corwin', 'Why did you take the ward-book back?',
    "Because you put it on my table and I was ashamed of how badly I wanted you to pick it up again. I might have said so. Would it have made a difference?"],
  ['door', 'thorne', 'thorne', 'Did you read the ward-book I sold you?',
    "Only the first page. I paid you two hundred for it. If I’d wanted to spend my own evenings trying to make out Harron’s handwriting I’d have offered you ten."],
  ['flood', 'bell', 'maren', 'Why ring the flood bell three times, then three more?',
    "The first three get you out of bed. The next three are for the people who sit there in the dark wondering if they dreamt the first three. I’m one of those."],
  ['flood', 'boat', 'aldous', 'Why put the lantern in the bow of the Patience?',
    "If I hang it by me you’ll see my face plain enough, and step into the lake trying to get aboard. You want the light where you put your foot. My father taught me that."],
  ['flood', 'thorne', 'thorne', 'You put a toll on the dyke?',
    "I told you there’d be a gate. What did you suppose the fellow at the gate was going to do all day?"]
];
const remembers = ([quest, choice, who]) => !!S.world.vfall?.fall && st(quest) === 100 &&
  flag(quest + 'End') === choice && npcAlive(who);
for (const row of reunions) topic(row[2], row[3], () => remembers(row), [row[4]]);

// Let a typed question reach the same answer before general childhood,
// directions or trading keywords. Do not answer for another witness.
const plainQuestion = q => q.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
// Short questions a returning traveller might ask. Keep each one tied to
// its speaker and quest. Someone who sold two things to Thorne can ask
// about either without being steered to his first reply.
const reunionQuestions = {
  bones: {
    ilse: /^(?:why did you break (?:it|the die)|what about the hammer)$/,
    maren: /^(?:where did you (?:hide|bury) (?:it|the die)|where is the die buried)$/,
    thorne: /^(?:how much was the (?:coin )?die worth|would you have paid more for the die)$/
  },
  shore: {
    ilse: /^(?:did they believe (?:you|us) about the rats|what about the rats)$/,
    odd: /^(?:how did you get out in the dark|how did osric help you)$/,
    plumb: /^(?:did odd help|how did odd do|what about the props)$/,
    thorne: /^(?:what happened to my timber|did you charge rent for the timber)$/
  },
  door: {
    edda: /^(?:what did you ask harron|did you ask harron about the ward)$/,
    corwin: /^(?:do you miss the ward|did you miss the ward|why did you take back the ward book|what about the ward)$/,
    thorne: /^(?:did you read the ward book|what did you do with the ward book)$/
  },
  flood: {
    maren: /^(?:why (?:did you )?ring (?:the )?(?:flood )?bell (?:six times|twice)|why six bells)$/,
    aldous: /^(?:why the lantern|why put the lantern (?:up front|in the bow))$/,
    thorne: /^(?:why the toll|why charge a toll|what about the toll on the dyke)$/
  }
};
function matchesReunion([quest, choice, who], q) {
  if (who === 'corwin') {
    if (q.includes('take back') && choice !== 'harron') return false;
    if (q.includes('miss') && choice !== 'you') return false;
  }
  return reunionQuestions[quest]?.[who]?.test(q);
}
X.valeRecall = (e, text) => {
  if (!S.world.vfall?.fall) return null;
  const q = plainQuestion(text);
  const row = reunions.find(r => e.key === r[2] && remembers(r) &&
    (q === plainQuestion(r[3]) || matchesReunion(r,q) || (r[0] === 'bones' && /^(what happened to|what became of|what did you do with) (?:the )?coin die$/.test(q))));
  return row ? { lines: [row[4]] } : null;
};
