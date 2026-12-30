// The original rooms are the fallback for old saves and the starting point for
// some Far Lands plans. delveroutes chooses a layout before dv creates a record.
import { route } from './delveroutes.js';
import { discoveryTile, hasFlame } from './delvefinds.js';
import * as THREE from './three.js';
import { G, S, X, on, hash2, dayOf, mulberry32, TAU } from './core.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { MOBS, ITEMS } from './data.js';
import { PH } from './places.js';
import { dungeon } from './seadungeons.js';
import { put } from './props.js';
import { stand } from './dungeonart.js';

const S4 = 4;
export const DELVE = {
  toll: { name: 'The Cells under the Old Toll-House', theme: 'stone', floors: 1, R: 3, mobs: ['rat'], byBeat: { guards: ['tollguard'] }, mini: ['tollboss', 'The Gaoler'], tutorial: 1, fix: [['cell', 'cell'], ['store', 'open'], ['guards', 'lever'], ['trap', 'key'], ['puzzle', 'brazier'], ['puzzle', 'block'], ['rest', 'open'], ['darts', 'lever'], ['mini', 'none']] },
  catacombs: { name: 'The Catacombs', theme: 'stone', floors: 1, R: 3, mobs: ['skeleton', 'risen', 'rat', 'skelarcher'], mini: ['skeleton', 'The Sexton Who Stayed'] },
  mines: { name: 'The Old Workings', theme: 'stone', floors: 1, R: 3, mobs: ['spider', 'rat', 'bandit', 'bigspider'], mini: ['bigspider', 'The Shaft-Mother'] },
  ossuary: { name: 'The Ossuary', theme: 'dead', floors: 2, R: 3, mobs: ['skeleton', 'cultist', 'risen', 'skelarcher', 'chanter'], mini: ['wraith', 'The Third Article'] },
  oak: { name: 'Under the Hollow Oak', theme: 'jungle', floors: 1, R: 2, mobs: ['spider', 'bigspider', 'stinger'], mini: ['bigspider', 'The Root-Spinner'] },
  lighthouse: { name: 'The Gullwatch Stair', theme: 'white', floors: 1, R: 2, mobs: ['drowned', 'crab', 'bigcrab'], mini: ['bigcrab', 'Old Pincer'] },
  kell: { name: 'Fort Kell, Below', theme: 'stone', floors: 1, R: 3, mobs: ['skeleton', 'skelarcher', 'risen'], mini: ['bonegiant', 'The Gate Sergeant'] },
  grim: { name: 'Fort Grimhold, Below', theme: 'sea', floors: 1, R: 3, mobs: ['drowned', 'pirate', 'ghostcrew', 'piratebow'], mini: ['wreckwalker', 'The Bosun'] },
  seacave: { name: 'The Merrow Cave', theme: 'sea', floors: 1, R: 3, mobs: ['merrow', 'crab', 'bigcrab', 'siren'], mini: ['merrow', 'The Tide-Singer'] },
  mournkeep: { name: 'The Keep of Mourne', theme: 'dead', floors: 3, R: 3, mobs: ['ghostcrew', 'skeleton', 'wraith', 'skelarcher', 'drowned'], mini: ['bonegiant', 'The Gravelord\'s Steward'] },
  warshaft: { name: 'The War Shaft', theme: 'stone', floors: 1, R: 3, mobs: ['rustwalker', 'rat', 'golem', 'spider'], mini: ['golem', 'Shift-Captain, Still On Duty'] },
  undercity: { name: 'The Undercity', theme: 'hum', floors: 2, R: 3, mobs: ['rustwalker', 'listener', 'golem', 'hollowshell'], mini: ['enginewarden', 'The Warden of the Third Gate'] },
  deepcut: { name: 'Deepcut', theme: 'hum', floors: 2, R: 3, mobs: ['listener', 'combineguard', 'hollowshell', 'goldthug'], mini: ['cranelistener', 'The Foreman Who Listened'] },
  steps: { name: 'The Drowned Steps', theme: 'jungle', floors: 1, R: 3, mobs: ['jungleape', 'stonejaguar', 'crab', 'walkingtree'], mini: ['stonejaguar', 'The Stair-Keeper'] },
  thronedeep: { name: 'The Sunken Throne', theme: 'jungle', floors: 3, R: 3, mobs: ['godling', 'stonejaguar', 'thornsister', 'walkingtree'], mini: ['godling', 'First of the Changed'] },
  emberdeep: { name: 'The Emberdeep', theme: 'lava', floors: 2, R: 3, mobs: ['magmaling', 'firewisp', 'ashhound'], mini: ['magmaling', 'The Kiln-Father'] },
  titanheart: { name: 'The Heart of the Mountain', theme: 'lava', floors: 3, R: 3, mobs: ['magmaling', 'hydrahead', 'firewisp', 'golem'], mini: ['golem', 'The Engine\'s Hand'] },
};
// what was written down here, or left. Told straight (Build 17.2; the old ones were jokes)
const LORE = {
  stone: ['Scratched into the wall: "The third door sticks. Put your shoulder to it. Do not stop to rest behind it."', 'A tally of days in chalk. It stops at forty-one. The chalk has been put back in its tin.', 'A soldier\'s letter, never sent: "They say that we will be relieved by the spring. I have stopped asking which spring. Kiss the little one, and tell her that I am warm."', 'Somebody has drawn a map of this place on the floor, and then rubbed out the way that they had come.'],
  dead: ['A page from a hymnal. One line has been underlined so often that the pen has gone through: "and there shall be room for all".', 'The bones have been sorted, and each has a label. The last label has only a question mark on it.', '"We lit a candle for each of them. Then we lit one for each of us, to save somebody the trouble."', 'A list of names. Each of them has been crossed out, very gently, with a single line, so that it can still be read.'],
  sea: ['A ship\'s log, swollen with damp: "Day nine. The crew is restless. Day ten. The crew is quiet. Day eleven. I have looked in the forecastle, and I am going to write no more in this."', 'Barnacles have grown over a sword, and over the hand that held it.', 'A bottle, with a paper in it: "If this is found, then do not come and look for us. We are not lost. We were left."', 'Chalked by the waterline: HIGH TIDE COMES TO HERE. The mark is a long way above your head.'],
  white: ['A keeper\'s rota. Every watch, for a year and eleven days, has the same name against it.', 'A note, pinned beside the stair: "The oil will last until the ninth. After that I shall burn the chairs. After that I shall burn the door."', 'Gull feathers, swept into a neat pile. The broom is still leaning against the wall.', 'On a slate: "Clear. Clear. Clear. A light, where there ought not to be one. Clear."'],
  jungle: ['A carving of a woman holding up the sun. Somebody has scratched out her face, carefully, with the right tool.', 'Roots have pushed a doorway out of true. There are the marks of an axe on them, all at the same height, and then no more.', 'Painted on the wall in old ochre: a man is kneeling, and a tree is standing over him. It has one hand on his head.', 'A priestess\'s tally of offerings. The last line says "not enough".'],
  lava: ['A dwarf\'s work-sheet, scorched at the edges: "Shift four hundred. Still hot. Two men sent up. Nobody has been sent down."', 'There are hammer marks in the wall, in rows. If they are writing, then whoever made them pressed harder and harder.', 'A clay cup, fused to the floor. It has a thumbprint in the side.', 'Carved by the door: THE TITAN IS ASLEEP. LET IT. There was going to be another line.'],
  hum: ['A panel of small lights. One of them goes out as you look at it.', 'A miner\'s note: "It counts when we dig. I have told them. It counts faster now."', 'There are marks on the floor where something heavy has walked in a circle, for a very long time, and then stopped.', 'The wall is warm here. When you put your hand on it, it goes quiet, as people do when somebody comes in.'],
  mine: ['Chalked on a prop: "GOOD". On the next one: "GOOD". On the next: "NOT THIS ONE. TELL THE OVERMAN." It has been rubbed almost away, by people leaning on it.', 'A tin box, with a dinner in it, wrapped in a cloth. There is a note from somebody who loved him.', 'A tally of trucks. Every tenth is marked with a small cross, and beside the crosses somebody has added up what they were cheated of.', 'Scratched on the rock, at the height of a man lying down: "I can hear you digging. Keep on."'],
  oak: ['Something has been carved into a root, and the root has grown, and the letters have stretched until they are nothing.', 'A child\'s shoe, full of acorns, arranged by size.', 'A ring of small stones, with ash in the middle. It is a hundred years old, and nothing has grown there.', 'Somebody has cut steps into the root, and at the top of them there is nothing at all but a place to sit.'],
  ossuary: ['Over a shelf: "They asked to be put together. We did not know which was which, so we have put them all together."', 'A bone-carver\'s bench. The last thing that he made is a comb, and it has not been used.', '"Here is my own place. I have measured it. I am a little too long." It is in the same hand as all the rest.', 'A row of small niches. In each of them there is one tooth, and a date.'],
  cellar: ['A shelf of jars, labelled by year. The last label is for next year. The jar is empty.', 'On the back of the door: "If you are hiding, then you are welcome. Shut it behind you. Do not sing."', 'A wine-merchant\'s book: "Sold, nothing. Sold, nothing. Drank one. Sold, nothing."', 'There is a bed behind the barrels, made up, with a lamp beside it, and a book lying open, face down.'],
  race: ['On a brick, in wet clay, long ago, somebody pressed their hand. It is a small hand.', 'A plate by a valve: OPEN IN FLOOD. Beneath it, scratched: "I did. It was not enough."', 'A line of boots has been left on the dry step. There are nine boots.', 'The water has worn a groove in the stone as deep as your arm, and in the bottom of the groove there is a ring.'],
  ice: ['Written on the ice with a finger, and then frozen over: "Do not sleep. Do not sleep. Do not sleep."', 'A pair of snow-shoes, one mended with string and one with a strip of a red scarf. The scarf goes on into the ice.', 'A camp: four cups, and a pot with something in it. Three of the cups have been washed.', 'You can see down into the ice here. There is a lamp in it, a long way down. You could almost think that it was lit.'],
  nest: ['There is a glove here, papered into the wall. It is not empty.', 'Somebody has kept a count on the wall in honey. The strokes are very even. A person would have made a mistake.', 'A bee-keeper\'s veil. It has been folded, and put down on the driest place there is.', 'A door, papered over. Whoever is on the other side papered it too.'],
  crystal: ['If you hold a lamp to this one you can see a room in it. It is not this room.', 'A gem-cutter\'s note: "It rings when I strike it. It rang before I struck it. I am going up."', 'Somebody has written their name on every face of the stone. On the last face it is a different name, in the same hand.', 'A row of candles, in front of the largest of them. People have been kneeling here. You can see where.'],
  sand: ['Cut into the wall: "I, the king\'s mason, have made this door so that it can only be opened from within. I am within."', 'A row of jars, sealed. One of them has been opened, and sealed again, by somebody in a hurry.', 'The sand has come in by a crack no wider than a hair. It has filled three rooms. It has had the time.', '"To whoever comes to rob us. We were robbed already, by the people who buried us. Look at the rings. They are glass."'],
  library: ['A borrower\'s slip: "Due back on the ninth." Somebody has crossed out the ninth, and put "whenever you are ready".', 'A shelf of diaries, all by the same person. The last volume is all one sentence.', 'Somebody has gone through this book and corrected it. In the last chapter the corrections stop, and there is only a line in the margin: "Is this true?"', 'A ladder, and a book left open on the top step. The dust on it has been disturbed. There are no prints on the floor.'],
  prison: ['A tally, on the wall. The strokes are in fives, and every fifth stroke is in another hand.', 'Under the bed-board: "The guard on Tuesdays will talk to you, if you ask him about his sister."', 'A window has been drawn on the wall in charcoal. It has a curtain, and a view of a hill.', 'On the inside of the door, low down: "I said I did it. I did not. I wanted to sleep."'],
  forge: ['A row of nails in a beam, each bent in the same way. Somebody was learning. The last one is straight.', '"The third heat is the one that matters. The first is to frighten it. The second is to let it know that you are serious."', 'A list of what was made here in a year: ploughs, eleven. Hinges, forty. Then a new page: spears, four thousand.', 'There is a small hammer among the big ones. The handle has been cut down, so that it would fit a child.'],
  temple: ['A shelf of small clay legs, and arms, and hearts, left by people who had been made well. There is one that has not been collected.', '"We ask for rain. We ask for sons. We ask for the roof to be mended." Somebody has put a tick beside the roof.', 'A knee-worn place in the floor. There are two hollows side by side, and one of them is much smaller.', 'On the back of the altar, where only a priest would see: "Say it as if you meant it. There is always one of them who does."'],
  garden: ['A plant label: "Do not water. It knows where the water is."', 'A gardener\'s diary: "It has flowered in the dark. I do not know what I should be more afraid of, that, or how glad I am."', 'There are two chairs here, and a table laid for tea. Something has grown up through one of the chairs, quite gently, and is sitting in it.', 'A pair of shears. The handles have put out leaves.'],
  fort: ['Rules, nailed up: "One. Nobody goes out alone. Two. Nobody takes from a house with a light in it. Three. If you are caught, you do not know us, and we will look after your mother."', 'Dice, and three hands of cards, face down. All of the hands are good ones. Nobody will ever know.', 'A list of who snores. It is quite long, and it is very fond of them.', 'A wanted bill, with a drawing on it. Somebody has improved the nose.'],
};
const TPL = {
  cell: ['.......', '.#...#.', '.b.....', '.......', '.......', '.#.N.#.', '.......'],
  store: ['.......', '.#...#.', '..Y....', '.......', '....c..', '.#...#.', '.......'],
  guards: ['#.....#', '.......', '...#...', '..m....', '...#.m.', '.......', '#.....#'],
  entry: ['.......', '.#...#.', '.......', '.......', '.......', '.#.N.#.', '.......'],
  fight: ['#.....#', '.m...m.', '...#...', '..#.#..', '...#...', '.m.....', '#.....#'],
  fight2: ['.......', '.##.##.', '.#m.m#.', '.......', '.#m..#.', '.##.##.', '.......'],
  trap: ['.......', '.^.^.^.', '^^^^^^^', '.^^^^^.', '^^^^^^^', '.^.^.^.', '.......'],
  darts: ['...T...', '.#.T.#.', '.......', 'TT.#.TT', '.......', '.#.T.#.', '...T...'],
  rest: ['.......', '.#...#.', '...R...', '.......', '..N.c..', '.#...#.', '.......'],
  ambush: ['m.....m', '.......', '..#.#..', '...c...', '..#.#..', '.......', 'm.....m'],
  vault: ['.......', '.#####.', '.#c.c#.', '.#...#.', '.##S##.', '.......', '.m...m.'],
  puzzle: ['m.....m', '.......', '.......', '.......', '.......', '.......', '.......'],
  gauntlet: ['..^.^..', '.m^.^m.', '..^.^..', '.......', '..^.^..', '.m^.^..', '..^.^..'],
  blades: ['.......', '.#...#.', '...~...', '.~...~.', '...~...', '.#...#.', '.......'],
  crumble: ['..ooo..', '.ooooo.', 'oo.#.oo', '.o#c#o.', 'oo.#.oo', '.ooooo.', '..ooo..'],
  last: ['#.....#', '.......', '..m.m..', '.......', '.......', '.......', '#.....#'],
  mini: ['#.....#', '.......', '..m.m..', '...M...', '.......', '...C...', '#.....#'],
};
const BEATS = ['fight', 'trap', 'blades', 'rest', 'darts', 'ambush', 'crumble', 'vault', 'gauntlet', 'fight2'];
const GATES = ['open', 'lever', 'open', 'key', 'brazier', 'open', 'block', 'lever', 'key', 'open'];
const strSeed = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function dv(id) {
  const floors = S.world.dv ??= {}, st = floors[id] ??= {};
  // Older floor records can have only some of the puzzle maps.
  st.g ??= {}; st.k ??= {}; st.b ??= {}; st.s ??= {};
  return st;
}
// ---------- lay a floor out ----------
function layout(id, f) { return route(id, f, DELVE[id], S.world, legacyLayout); }
function legacyLayout(id, f) {
  { const r = DELVE[id].lay?.(f); if (r) return r; }      // the far lands' own ground plans (delveplan.js)
  const D = DELVE[id], Rn = D.R, n = Rn * Rn, N = Rn * 8 + 1, rnd = mulberry32(strSeed(id + ':' + f)), g = Array.from({ length: N }, () => Array(N).fill('#')), last = f === D.floors;
  const order = []; for (let ry = 0; ry < Rn; ry++) for (let a = 0; a < Rn; a++) order.push([ry % 2 ? Rn - 1 - a : a, ry]);
  const meta = { gates: [], rooms: [], N }, beats = (D.beats || BEATS).slice(), GT = D.gates || GATES, sh = (rnd() * beats.length) | 0;
  order.forEach(([rx, ry], k) => { const i0 = rx * 8, j0 = ry * 8, nx = order[k + 1]; let gt = 'none';
    if (nx) { gt = k === 0 ? 'open' : GT[(k + ((rnd() * 3) | 0) + f * 2) % GT.length]; if (D.fix) gt = D.fix[k][1]; }
    const beat = D.fix ? D.fix[k][0] : k === 0 ? 'entry' : k === n - 1 ? (last ? 'mini' : 'last') : gt === 'block' || gt === 'brazier' ? 'puzzle' : beats[(k + sh) % beats.length];
    const t = TPL[beat]; for (let b = 0; b < 7; b++) for (let a = 0; a < 7; a++) g[j0 + 1 + b][i0 + 1 + a] = t[b][a];
    const put = (a, b, ch) => { g[j0 + 1 + b][i0 + 1 + a] = ch; };
    if (nx) { const hz = nx[1] === ry, di = hz ? (nx[0] > rx ? i0 + 8 : i0) : i0 + 4, dj = hz ? j0 + 4 : j0 + 8; g[dj][di] = gt === 'open' ? '.' : 'G'; if (gt !== 'open') meta.gates.push({ k, i: di, j: dj, type: gt, hz });
      if (gt === 'lever') put(5, 5, 'L'); if (gt === 'key') put(k % 2 ? 1 : 5, 1, 'k'); if (gt === 'brazier') { put(1, 1, 'F'); put(5, 1, 'F'); put(1, 5, 'F'); } if (gt === 'block') { put(2, 2, 'B'); put(4, 2, 'P'); } }
    if (k === 0) put(3, 6, f === 1 ? 'E' : 'u'); if (k === n - 1) put(3, 0, '>');
    meta.rooms.push({ k, rx, ry, beat, gt, i0, j0 }); });
  return { map: g.map(r => r.join('')), meta };
}
const loot = (lv, big) => { const pool = big ? ['gem_garnet', 'gem_pearl', 'p_heal2', 'r_flame', 'r_stone', 'j_ring_silver', 'j_amulet_silver', 'gem_star'] : ['p_heal', 'p_stam', 'p_mana', 'arrow_iron', 'lockpick', 'k_whet', 'k_bandage', 'f_ration', 'gem_garnet'], out = [['gold', (big ? 60 : 12) + lv * (big ? 14 : 4) + ((Math.random() * 20) | 0)]]; const n = big ? 3 : 1 + (Math.random() < .5 ? 1 : 0); for (let i = 0; i < n; i++) { const id = pool[(Math.random() * pool.length) | 0]; if (ITEMS[id]) out.push([id, id === 'arrow_iron' ? 8 : 1]); } const tm = X.chestMap?.(big); if (tm && ITEMS[tm]) out.push([tm, 1]); return out; };
// ---------- build a floor ----------
function buildFloor(id, f) {
  const D = DELVE[id], cid = `${id}_d${f}`, { map, meta } = layout(id, f), N = meta.N, ent = (S.world.dvIn || {})[id] || { cell: 'vale', back: { x: 2, z: 60, yaw: Math.PI } }, st = dv(cid);
  const px = i => (i - N / 2) * S4 + 2, pz = j => (j - N / 2) * S4 + 2, gateAt = new Map(meta.gates.map(g => [g.i + ',' + g.j, g])), roomOf = (x, z) => { let q = null; for (const r of meta.rooms) if (x > px(r.i0) && x < px(r.i0 + (r.w || 8)) && z > pz(r.j0) && z < pz(r.j0 + (r.h || 8))) { q = r; if (!r.w) break; } return q; };
  const lv = () => S.lvl || 1; let nNote = 0, nChest = 0;
  if (meta.discovery) st.routeVersion = 1;
  const things = { discovery: meta.discovery, revision: 0, gates: [], spikes: [], darts: [], blocks: [], plates: [], braz: [], blades: [], crumble: [], floor: (x, z) => { const i = Math.round((x - 2) / S4 + N / 2), j = Math.round((z - 2) / S4 + N / 2), ch = (map[j] || '')[i]; return !!ch && ch !== '#' && !(ch === 'S' && !st.s.seam && meta.discovery) && !(ch === 'D' && !st.g.return); } };
  const title = meta.discovery && !D.tutorial ? D.name + ' · ' + meta.discovery.name : null;
  const c = dungeon(cid, title || `${D.name}${D.floors > 1 ? ', ' + ['', 'the First Deep', 'the Second Deep', 'the Third Deep'][f] : ''}`, map, D.theme, ent.cell === 'vale' ? ent.back : { x: 2, z: 60, yaw: Math.PI }, (c, ch, x, z, { gb, sconce }) => {
    const room = roomOf(x, z), rk = room ? room.key ?? room.k : -1;
    const i = Math.round((x - 2) / S4 + N / 2), j = Math.round((z - 2) / S4 + N / 2);
    if (meta.discovery && '@$SD!'.includes(ch) && discoveryTile({ c, id, cid, st, T: things, map, D, f, gateMesh, openGate }, ch, i, j, x, z)) return;
    if (ch === 'm') { const ML = D.byBeat?.[room?.beat] || D.mobs, mk = meta.placements?.[i + ',' + j] || ML[(hash2(x, z, 5) * ML.length) | 0]; if (MOBS[mk]) c.mobs.push({ mob: mk, x, z }); }
    if (ch === 'M') { if (MOBS[D.mini[0]]) c.mobs.push({ mob: D.mini[0], x, z, mini: D.mini[1] }); }
    if (ch === '#' ) return;
    if (ch === 'c' || ch === 'C') (q => { q.again = () => loot(lv(), ch === 'C'); })(PH.container('chest', ch === 'C' ? 'chestGood' : 'chest', x, z, 0, { cell: c, y: 0, name: ch === 'C' ? 'The Guardian\'s Hoard' : 'A Chest', id: `${cid}_c${nChest++}`, items: loot(lv(), ch === 'C') }));
    if (ch === 'b') { if (!put(gb, 'd_bedroll', { p: [x, 0, z], s: 1.3 })) gb.box(1.9, .18, 3, { p: [x, .09, z], col: [0xb89a4a, 0xe8d078] }); gb.box(1.2, .14, .6, { p: [x, .25, z - 1], col: 0x8a7a6a }); gb.cyl(.3, .26, .4, 8, { p: [x + 1.6, .2, z + 1], col: [0x5a4a3a, 0x8a7a5a] }); }
    if (ch === 'Y') { for (const e of [-1, 1]) { gb.box(.14, 1.78, .14, { p: [x + e * 1.3, .89, z - 1.7], col: [0x4a3422, 0x80603e] }); gb.box(.18, .1, .86, { p: [x + e * 1.3, .05, z - 1.7], col: 0x4a3422 }); } gb.box(2.5, .1, .1, { p: [x, .32, z - 1.7], col: 0x5a4028 }); c.col.add({ x, z: z - 1.7, hw: 1.4, hd: .16, yaw: 0, low: true });      // a rack to hang them on: there is no wall behind it
      if (!put(gb, 'd_pegs', { p: [x, 0, z - 1.72] })) gb.box(2.4, .1, .5, { p: [x, 1.6, z - 1.6], col: 0x5a4028 }); for (let i = 0; i < 3; i++) gb.cyl(.03, .03, .3, 4, { p: [x - .8 + i * .8, 1.5, z - 1.4], r: [Math.PI / 2, 0, 0], col: 0x3a3a44 });      // (what hangs on them is yours: tut.js)
      c.objs.push({ kind: 'touch', id: `${cid}_kit`, x, y: 0, z: z - .8, r: 2.2, name: 'Your Things, on the Pegs', verb: 'Take them back', act: () => X.tutKit?.() }); }
    if (ch === 'R') { if (!put(gb, 'campfire', { p: [x, 0, z] })) { gb.cyl(.5, .6, .15, 8, { p: [x, .08, z], col: 0x3a3a3a }); gb.cone(.25, .6, 5, { p: [x, .45, z], col: 0xffa030, glow: 1 }); } c.fires.push({ x, y: .8, z, c: [1, .7, .35] }); if (!put(gb, 'd_bedroll', { p: [x + 1.7, 0, z + .3], ry: .5 })) gb.box(1.6, .1, .7, { p: [x + 1.6, .06, z + .4], col: 0x6a4a36 }); c.objs.push({ kind: 'touch', id: `${cid}_rest${rk}`, x, y: 0, z, r: 2, name: 'A Fire Somebody Left', verb: 'Sit a while', act: restAtFire }); }
    if (ch === 'N') { const L = LORE[D.theme] || LORE.stone, line = L[(strSeed(cid) + nNote++) % L.length], own = D.hole && X.holeNote?.(cid, nNote); if (!put(gb, 'd_lectern', { p: [x, 0, z] })) { gb.box(.5, .9, .5, { p: [x, .45, z], col: 0x5a5048 }); gb.box(.4, .04, .3, { p: [x, .92, z], r: [.3, 0, 0], col: 0xe8dcc0 }); } c.col.add({ x, z, r: .4, low: true }); c.objs.push({ kind: 'touch', id: `${cid}_note${nNote}`, x, y: 0, z, r: 1.8, name: own?.name || 'Something Written', verb: 'Read', act: own?.act || (() => { X.say?.('Something Written', [line]) || X.toast?.(line); }) }); }
    if (ch === '^') { if (!put(gb, 'd_spikebase', { p: [x, 0, z] })) gb.box(3.6, .03, 3.6, { p: [x, .02, z], col: 0x2a2a30 }); things.spikes.push({ x, z, ph: (x + z) * .09 }); }
    if (ch === '~') things.blades.push({ x, z, ph: hash2(x, z, 4) * 6, hz: hash2(x, z, 3) < .5 });
    if (ch === 'o') { if (!put(gb, 'd_cracked', { p: [x, 0, z], ry: ((x + z) / 4 | 0) % 4 * Math.PI / 2 })) { gb.box(3.7, .05, 3.7, { p: [x, .03, z], col: [0x3a3632, 0x5a544c] }); gb.box(.06, .06, 3.2, { p: [x + .5, .07, z], r: [0, .5, 0], col: 0x141210 }); gb.box(.06, .06, 2.2, { p: [x - .7, .07, z + .3], r: [0, -.7, 0], col: 0x141210 }); } things.crumble.push({ x, z, t: 0, gone: 0 }); }
    if (ch === 'T') { if (!put(gb, 'd_dart', { p: [x, 0, z] })) { gb.box(2.2, .06, 2.2, { p: [x, .03, z], col: [0x4a3a30, 0x6a5040] }); gb.box(.5, .02, .5, { p: [x, .07, z], col: 0x2a2020 }); } things.darts.push({ x, z, t: 0, cd: 0, hz: hash2(x, z, 8) < .5 }); }
    if (ch === 'k') { if (!put(gb, 'd_plinth', { p: [x, 0, z], t: [0xa8a8b0] })) gb.cyl(.3, .4, .9, 8, { p: [x, .45, z], col: [0x4a4a52, 0x8a8a92] }); c.col.add({ x, z, r: .4, low: true }); const m = keyMesh(); m.position.set(x, 1.15, z); m.visible = !st.k[rk]; c.group.add(m); c.objs.push({ kind: 'touch', id: `${cid}_key${rk}`, x, y: 0, z, r: 1.7, name: 'A Key on a Plinth', verb: 'Take', act: () => { if (st.k[rk]) { X.toast?.('An empty plinth.'); return; } st.k[rk] = 1; m.visible = false; X.sfx?.('coin'); X.toast?.('An iron key. Something near here is locked.', 'loot'); } }); }
    if (ch === 'L') { if (!put(gb, 'd_leverbase', { p: [x, 0, z] })) gb.box(.3, .5, .3, { p: [x, .25, z], col: 0x3a3a40 }); const m = leverMesh(); m.position.set(x, .5, z); m.rotation.z = st.g[rk] ? -.7 : .7; c.group.add(m); c.col.add({ x, z, r: .35, low: true }); c.objs.push({ kind: 'touch', id: `${cid}_lev${rk}`, x, y: 0, z, r: 1.7, name: 'A Lever', verb: 'Pull', act: () => { if (st.g[rk]) { X.toast?.('It has been pulled. It does not un-pull.'); return; } m.rotation.z = -.7; X.sfx?.('door'); openGate(c, rk, 'Somewhere near, a gate grinds up.'); } }); }
    if (ch === 'F') { if (!put(gb, 'd_brazier0', { p: [x, 0, z] })) gb.cyl(.35, .25, 1, 8, { p: [x, .5, z], col: [0x3a3030, 0x6a5a50] }); c.col.add({ x, z, r: .4, low: true }); const bi = things.braz.length, key = rk + '_' + bi, fl = flameMesh(); fl.position.set(x, 1.15, z); fl.visible = !!st.b[key]; c.group.add(fl); const b = { x, z, rk, key, fl }; things.braz.push(b); if (st.b[key]) c.fires.push({ x, y: 1.4, z });
      c.objs.push({ kind: 'touch', id: `${cid}_br${key}`, x, y: 0, z, r: 1.7, name: 'A Cold Brazier', verb: 'Light it', act: () => { if (st.b[key]) { X.toast?.('Burning.'); return; } const ok = hasFlame(st); if (!ok) { X.toast?.(meta.discovery ? 'Bring a torch, flint or a fire spell. The green lamp also holds a slow match.' : 'You need a torch, flint or a fire spell.', 'warn'); X.sfx?.('deny'); return; } st.b[key] = 1; fl.visible = true; c.fires.push({ x, y: 1.4, z }); X.sfx?.('fire'); if (things.braz.filter(q => q.rk === rk).every(q => st.b[q.key])) openGate(c, rk, 'The last one catches. A gate grinds up.'); else { const left = things.braz.filter(q => q.rk === rk && !st.b[q.key]).length; X.toast?.(left === 1 ? 'One brazier left.' : left + ' braziers left.'); } } }); }
    if (ch === 'P') { if (!put(gb, 'd_plate', { p: [x, 0, z] })) gb.box(2.6, .08, 2.6, { p: [x, .04, z], col: [0x6a6a30, 0xc8b850] }); things.plates.push({ x, z, rk }); }
    if (ch === 'B') { const moved = st.s['b' + rk], bx = moved ? moved[0] : x, bz = moved ? moved[1] : z, m = blockMesh(); m.position.set(bx, 0, bz); c.group.add(m); things.blocks.push({ x: bx, z: bz, m, rk, col: c.col.add({ x: bx, z: bz, hw: 1.5, hd: 1.5, yaw: 0, low: true }), push: 0 }); }
    if (ch === 'S') { const key = 's' + rk; if (!st.s[key]) { const m = new GB(); m.box(4, 4.4, 4, { p: [0, 2.2, 0], col: [0x4a4a50, 0x7a7a82] }); m.box(.08, 2.6, .05, { p: [.4, 1.6, 2.02], r: [0, 0, .25], col: 0x1a1a1e }); m.box(.08, 1.6, .05, { p: [-.5, 1.2, 2.02], r: [0, 0, -.4], col: 0x1a1a1e }); put(m, 'w_crack', { p: [0, 0, 2.03], t: [0x8a8a92] }); const mesh = m.mesh(M.worldIn); mesh.position.set(x, 0, z); c.group.add(mesh); const col = c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 });
        c.objs.push({ kind: 'touch', id: `${cid}_sec${rk}`, x, y: 0, z: z + 2.2, r: 1.8, name: 'A Cracked Wall', verb: 'Break through', act: o => { if (st.s[key]) return; st.s[key] = 1; mesh.visible = false; col.off = true; o.r = 0; V.burst(x, 1.5, z, [.7, .7, .7], 18, 6); V.dust(x, .5, z, 14); G.shake = .5; X.sfx?.('anvil'); X.toast?.('It was never much of a wall.', 'quest'); } }); } }
    if (ch === 'G') { const g = gateAt.get(i + ',' + j); if (g) { const open = !!st.g[g.k], m = gateMesh(g.type, g.hz); m.position.set(x, open ? 4.2 : 0, z); c.group.add(m); const col = c.col.add({ x, z, hw: g.hz ? .4 : 2, hd: g.hz ? 2 : .4, yaw: 0 }); col.off = open; const G0 = { ...g, x, z, m, col, open }; things.gates.push(G0);
        if (meta.discovery?.hint && g.type !== 'key') c.objs.push({ kind: 'touch', id: cid + '_read' + g.k, x, y: 0, z, r: 2.25, get gone() { return G0.open; },
          name: 'The Gate', verb: 'Inspect', act: () => X.toast?.(meta.discovery.hint) });
        if (g.type === 'cell') c.objs.push({ kind: 'touch', id: `${cid}_cell${g.k}`, x, y: 0, z, r: 2.6, name: 'The Cell Door', verb: 'Try the lock', act: () => { if (st.g[g.k]) return; X.cellDoor?.(() => openGate(c, g.k, 'The cell door swings out. Nobody comes. Yet.')); } });
        if (g.type === 'key') c.objs.push({ kind: 'touch', id: `${cid}_door${g.k}`, x, y: 0, z, r: 2.4, get gone() { return G0.open; }, name: 'A Locked Door', verb: 'Unlock', act: () => { if (st.g[g.k]) return; if (!st.k[g.k]) { X.toast?.(meta.discovery?.hint || 'Locked. Look for a key on this side of the door.', 'warn'); X.sfx?.('deny'); return; } openGate(c, g.k, 'The key turns. It has not turned in a long time.'); } }); } }
    if (ch === 'u') { c.spots.in = { x, z: z - 1.5 }; stairMesh(gb, x, z + 1.2, true, c); c.objs.push({ kind: 'door', x, y: 0, z: z + 1.2, r: 1.8, to: `${id}_d${f - 1}`, at: { up: 1 }, name: 'Up' }); c.fires.push({ x, y: 2, z: z + 1, day: 1 }); }
    if (ch === '>') { c.spots.down = { x, z: z + 1.6 }; if (!(D.tutorial && put(gb, 'd_up', { p: [x, 0, z - 2], t: [0xa8a8b0] }))) stairMesh(gb, x, z - 1.2, false); c.objs.push({ kind: 'door', x, y: 0, z: z - 1.2, r: 1.8, to: f === D.floors ? id : `${id}_d${f + 1}`, back: f === D.floors ? ent.back : undefined, name: f === D.floors ? 'Down, to the heart of it' : 'Down', delve: id, deep: f === D.floors }); c.fires.push({ x, y: 2, z: z - 1, c: [.7, .85, 1], day: 1 }); }
  });
  if (ent.cell !== 'vale') { const d = c.objs.find(o => o.kind === 'door' && o.name === 'Out'); if (d) { d.to = ent.cell; d.at = ent.back; } }
  if (D.tutorial) { const i = c.objs.findIndex(o => o.kind === 'door' && o.name === 'Out'); if (i >= 0) { const o = c.objs[i]; c.objs[i] = { kind: 'touch', id: 'tollhole', x: o.x, y: 0, z: o.z, r: 1.8, name: 'A Barred Window', verb: 'Look out', act: () => X.toast?.('Rain, a strip of the Kingsroad, and the lights of Halwick a mile off. The bars are as thick as your wrist. Not that way.') }; } const dn = c.objs.find(o => o.delve); if (dn) { dn.to = 'vale'; dn.out = { x: 2, z: 74, yaw: Math.PI }; dn.name = 'Daylight'; dn.deep = true; dn.tut = 1; } c.meta = meta; c.px = px; c.pz = pz; }
  c.dv = things; c.dvId = cid; c.dvOf = id; c.dvFloor = f;
  if (things.seam) {
    const at = c.grid.at;
    c.grid.at = (i, j) => !things.seam.open && i === things.seam.i && j === things.seam.j ? '#' : at(i, j);
  }
  for (const b of things.blades) { const m = bladeMesh(); m.position.set(b.x, 4.3, b.z); m.rotation.y = b.hz ? 0 : Math.PI / 2; c.group.add(m); b.m = m; }
  for (const q of things.crumble) { const m = mk(g => g.box(3.9, 1.2, 3.9, { p: [0, -.62, 0], col: [0x0a0a0c, 0x1a1a1e] })); m.position.set(q.x, .1, q.z); m.visible = false; c.group.add(m); q.m = m; }
  for (const s of things.spikes) { const m = spikeMesh(); m.position.set(s.x, -1.1, s.z); c.group.add(m); s.m = m; }
  return c;
}
function restAtFire() {
  if (G.threat || G.combatT > 0) {
    X.toast?.('Not with something hunting you.', 'warn');
    return;
  }
  // Keep the room intact and save after applying both time and recovery.
  Gm.passTime(1, false, true);
  const p = G.player;
  p.hp = R.maxHp();
  p.st = R.maxSt();
  p.mp = R.maxMp();
  X.sfx?.('quest');
  let note = 'You sit an hour by the fire. Everything hurts less.';
  if (G.cell.dvOf === 'toll' && G.cell.dv.discovery) {
    const st = dv(G.cell.dvId);
    if (!st.s.bedroll) {
      st.s.bedroll = 1;
      // One cache in the tutorial. Going back to sleep cannot farm supplies.
      if (ITEMS[S.eq.weapon]?.wtype === 'bow') {
        R.addItem('arrow_iron', 8);
        note = 'You rest an hour. Somebody left eight iron arrows under the bedroll.';
      } else if (S.spells?.some(k => k === 'spark' || k === 'firebolt')) {
        R.addItem('p_mana', 2);
        note = 'You rest an hour. You find two mana draughts under the bedroll.';
      } else {
        R.addItem('p_stam', 1);
        note = 'You rest an hour. You find a stamina draught under the bedroll.';
      }
    }
  }
  // The long western route can wear through an iron blade before the lift.
  // Each shift left one repair or resupply bundle. A second rest only heals.
  if (['warshaft', 'undercity', 'deepcut'].includes(G.cell.dvOf)) {
    const supplies = dv(G.cell.dvId).s;
    if (!supplies.shiftKit) {
      const weapon = ITEMS[S.eq.weapon];
      const bow = weapon?.wtype === 'bow';
      const caster = !bow && (!weapon || weapon.wtype === 'staff') && S.spells?.some(k => k !== 'mend');
      const [id, count, what] = bow ? ['arrow_iron', 8, 'eight arrows'] :
        caster ? ['p_mana', 1, 'a mana draught'] : ['k_whet', 1, 'a whetstone'];
      supplies.shiftKit = 1;
      R.addItem(id, count);
      note = 'You rest an hour. You find ' + what + ' in a toolsack by the fire.';
    }
  }
  X.toast?.(note, 'quest');
  R.save();
}
const openGate = (c, k, line) => { const st = dv(c.dvId); st.g[k] = 1; c.dv.revision++; for (const g of c.dv.gates) if (g.k === k) { g.open = true; g.col.off = true; g.rise = 0; } X.sfx?.('door'); const d = c.dv.discovery;
  if (!st.s.seam && st.s.read && (d?.lock === 'return' && k === 'return' || d?.lock === 'gate' && k === 0)) line += ' A second click comes from the copper wall.';
  if (line) X.toast?.(line, 'quest'); };
const mk = fn => { const g = new GB(); fn(g); return g.mesh(M.worldIn); };
const gateMesh = (type, hz) => mk(g => { if (put(g, type === 'key' ? 'd_door' : 'd_gate', { ry: hz ? Math.PI / 2 : 0, t: [type === 'shortcut' ? 0xd5a45a : type === 'brazier' ? 0xc8743a : type === 'block' ? 0xc8b850 : 0x8a8f9e] })) return; const w = hz ? .3 : 3.9, d = hz ? 3.9 : .3; if (type === 'key') { g.box(w, 3.6, d, { p: [0, 1.8, 0], col: [0x4a3020, 0x7a5a3a] }); g.box(hz ? .4 : .5, .5, hz ? .5 : .4, { p: [0, 1.6, 0], col: 0xd9a441 }); } else for (let i = -3; i <= 3; i++) g.cyl(.09, .09, 3.8, 5, { p: [hz ? 0 : i * .58, 1.9, hz ? i * .58 : 0], col: type === 'shortcut' ? [0x79542e, 0xe7ad52] : type === 'brazier' ? [0x5a3020, 0xc86a30] : type === 'block' ? [0x5a5a20, 0xc8b850] : [0x3a3a44, 0x8a8a96] }); if (type !== 'key') g.box(hz ? .25 : 4, .25, hz ? 4 : .25, { p: [0, 3.7, 0], col: 0x2a2a30 }); });
const keyMesh = () => mk(g => { if (put(g, 'd_key')) return; g.torus(.12, .035, 5, 10, { p: [0, .12, 0], col: 0xd9a441 }); g.box(.05, .3, .05, { p: [0, -.12, 0], col: 0xd9a441 }); g.box(.14, .05, .05, { p: [.06, -.22, 0], col: 0xd9a441 }); });
const leverMesh = () => mk(g => { if (put(g, 'd_lever')) return; g.cyl(.05, .05, .8, 5, { p: [0, .4, 0], col: 0x8a6a3a }); g.sph(.11, 6, 5, { p: [0, .82, 0], col: 0xc84a3a }); });
const flameMesh = () => mk(g => { if (put(g, 'd_flame')) return; g.cone(.28, .7, 6, { p: [0, .3, 0], col: 0xffa030, glow: 2 }); g.cone(.16, .45, 5, { p: [0, .25, 0], col: 0xffe060, glow: 2 }); });
const blockMesh = () => mk(g => { if (put(g, 'd_block')) return; g.box(3, 2.2, 3, { p: [0, 1.1, 0], col: [0x5a5a62, 0x9a9aa4] }); g.box(3.1, .25, 3.1, { p: [0, 2.1, 0], col: 0x6a6a72 }); for (const s of [-1, 1]) g.box(.2, 1.2, .2, { p: [s * 1.52, 1, 0], col: 0xc8b850 }); for (const s of [-1, 1]) g.box(.2, 1.2, .2, { p: [0, 1, s * 1.52], col: 0xc8b850 }); });
const bladeMesh = () => mk(g => { if (put(g, 'd_blade')) return; g.cyl(.06, .06, 3.2, 5, { p: [0, -1.6, 0], col: 0x3a3a44 }); g.cyl(1.1, 1.1, .08, 12, { p: [0, -3.3, 0], r: [Math.PI / 2, 0, 0], col: [0x8a8a96, 0xe0e0ea] }); g.box(.5, .5, .3, { p: [0, .1, 0], col: 0x2a2a30 }); });
X.delveBlade = () => bladeMesh();
const spikeMesh = () => mk(g => { if (put(g, 'd_spikes')) return; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) g.cone(.16, 1, 5, { p: [a * 1.1, .5, b * 1.1], col: [0x4a4a52, 0xc8c8d4] }); });
function stairMesh(gb, x, z, up, c) { if (up && c ? stand(c, 'd_up', { p: [x, 0, z + .8], ry: Math.PI, t: [0xa8a8b0], sd: 1 }) : put(gb, up ? 'd_up' : 'd_down', { p: [x, 0, z + (up ? .8 : -.8)], ry: up ? Math.PI : 0, t: [0xa8a8b0] })) return; for (let i = 0; i < 4; i++) gb.box(2.4, .3 + i * .3, .45, { p: [x, (.3 + i * .3) / 2 * (up ? 1 : .4), z + (i - 1.5) * .42 * (up ? 1 : -1)], col: [0x4a4a50, 0x8a8a92] }); gb.plane(2.2, 2.6, { p: [x, 1.3, z + (up ? .9 : -.9)], r: [0, up ? Math.PI : 0, 0], col: up ? 0xcfe4f4 : 0x0a0a10, glow: up ? 1 : 0 }); }
// ---------- which door leads where ----------
X.cellRedirect = (id, at) => {
  const from = G.cell, D = DELVE[id];
  if (!from) {
    // startGame restores the saved room and coordinates. A changed setting applies at the next outside door.
    // A far heart opened directly in an older build may have saved its exit only in pos.out.
    const land = D?.far || S.world?.far?.cur;
    if (land && at?.back && /^fd[a-z]{4,5}$/.test(id) && !S.world.dvIn?.[id]?.back)
      (S.world.dvIn ??= {})[id] = { cell: land, back: at.back };
    return null;
  }
  if (!D) return null;
  if (from.dvOf === id) { (S.world.delved ??= {})[id] = 1; return null; }
  if (!at?.back) return null;
  (S.world.dvIn ??= {})[id] = { cell: from.id, back: at.back };
  return S.world.delved?.[id] || S.opts?.noDelve ? null : `${id}_d1`;
};
{ const b0 = X.buildCell; X.buildCell = id => { const m = /^([a-z]+)_d(\d)$/.exec(id); return m && DELVE[m[1]] ? buildFloor(m[1], +m[2]) : b0?.(id) || null; }; }
// arriving: stand at the right stair; make the guardian a guardian; nobody down here is weaker than you by much
// The outside door still goes straight to the heart. An optional stair there
// lets you revisit overlooked rooms, including when the heart was loaded from a save.
function returnStair(c) {
  const D = DELVE[c?.id];
  if (!D || D.tutorial || c.returnStair || !S.world.delved?.[c.id]) return;
  const to = c.id + '_d' + D.floors;
  if (!S.world.dv?.[to]?.routeVersion || !c.spots?.in) return;
  const { x, z } = c.spots.in;
  c.objs.push({ kind: 'door', x, z, y: 0, r: 1.4, to, at: { up: 1 }, name: 'Up to the passages' });
  c.returnStair = true;
}
on('enter', () => { const c = G.cell, p = G.player; if (!c?.dv) return returnStair(c);
  c.dv.syncMark?.(); if (c.cameUp && c.spots.down) { p.x = c.spots.down.x; p.z = c.spots.down.z; p.yaw = 0; } c.cameUp = false;
  for (const g of c.dv.gates) { g.m.position.y = g.open ? 4.2 : 0; g.rise = null; }
});
// A stair guardian is a separate encounter from the quest boss below it.
// Multipliers apply before the usual level adjustment. Never change the mob
// template, previously visited layouts or generated Far Lands.
const stairFights = {
  catacombs: { hp: 4.6 },                           // The Sexton, a 44 HP skeleton
  mines: { hp: 2.3, poison: 3 }, oak: { hp: 2.3, poison: 3 },
  ossuary: { hp: 2.8, retreat: 3.3 },
  lighthouse: { hp: 2.6, charge: true },
  kell: { hp: 1.4, advance: 1.14 }, grim: { hp: 2, advance: 1.14 },
  seacave: { hp: 4.2, charge: true },
  mournkeep: { hp: 2.25, advance: 1.14 },
  warshaft: { hp: 1.85 }, undercity: { hp: 2.25 },
  deepcut: { hp: 2, retreat: 3.8 },
  steps: { hp: 2.6, charge: true },
  thronedeep: { hp: 4.15, charge: true },
  emberdeep: { hp: 4.3, charge: true },
  titanheart: { hp: 2.6 }
};
function fitFloorEnemies() {
  const c = G.cell;
  if (!c?.dv) return;
  for (const e of G.ents) { if (!e.dkey || !e.dkey.startsWith(c.id + '_m')) continue; const i = +e.dkey.slice((c.id + '_m').length), m = c.mobs[i]; if (!m || e.dvDone) continue; e.dvDone = 1;
    if (c.dv.discovery) {
      // Keep the Web-Mother's quest drop in the original heart. Pirate guards
      // fight as raiders here while their faction and disguises are preserved.
      if (stairFights[c.dvOf] && e.def.ai === 'caster') e.delveStep = true;
      if (m.mob === 'bigspider') {
        e.def = { ...e.def, loot: e.def.loot.filter(([id]) => id !== 'x_queensac') };
        if (stairFights[c.dvOf] && !m.mini) { e.def.named = 0; e.def.poison = 2; }
      }
      if (m.mob === 'pirate' || m.mob === 'piratebow') e.team = 'poach';
    }
    const fight = m.mini && c.dv.discovery && stairFights[c.dvOf];
    const level = Math.max(1, 1 + ((S.lvl || 1) - (e.lvl || e.def?.lvl || 1)) * .08);
    const factor = !m.mini ? 1 : c.dvOf === 'toll' ? (c.dv.discovery ? 1.35 : 1.75) : fight?.hp ?? 2.6;
    e.hpMax = Math.round(e.hpMax * level * factor);
    e.hp = e.hpMax;
    if (m.mini) { e.name = m.mini; e.mini = 1; }
    if (fight) {
      e.stairFight = fight;
      if (fight.poison) e.def = { ...e.def, poison: fight.poison };
    }
  }
}
on('enter', fitFloorEnemies);
on('time', fitFloorEnemies);
{ const d0 = X.doorBlock; X.doorBlock = o => { if (d0?.(o)) return true; if (o.to && /_d\d$/.test(o.to) && o.at?.up) { const t = G.cells[o.to]; if (t) t.cameUp = true; else X._dvUp = o.to; } if (o.delve && o.deep) { const c = G.cell, boss = G.ents.find(e => e.mini && !e.dead && !e.yielded); if (boss) { X.toast?.(`${boss.name} stands between you and the stair.`, 'warn'); X.sfx?.('deny'); return true; } if (o.tut) { X.tutDone?.(); return false; } (S.world.delved = S.world.delved || {})[o.delve] = 1; X.toast?.('From now on, the door outside will bring you straight here.', 'quest'); } return false; }; }
on('enter', () => { const c = G.cell; if (c?.dv && X._dvUp === c.id) { X._dvUp = null; const p = G.player; if (c.spots.down) { p.x = c.spots.down.x; p.z = c.spots.down.z; p.yaw = 0; } } });
// ---------- the moving parts ----------
function tick(dt) { const c = G.cell, T = c?.dv, p = G.player; if (!T || !p || p.dead) return; const st = dv(c.dvId), t = G.time, lv = S.lvl || 1;
  for (const g of T.gates) if (g.rise != null) { g.rise = Math.min(1, g.rise + dt * 1.4); g.m.position.y = g.rise * 4.2; if (g.rise >= 1) g.rise = null; }
  for (const s of T.spikes) { const ph = (t * .8 + s.ph) % 2.6, up = ph < 1.0, warn = ph > 2.2, y = up ? Math.min(0, -1.1 + ph * 11) : warn ? -.8 : -1.1; s.m.position.y = y; if (up && ph > .1 && !s.hit && Math.abs(p.x - s.x) < 1.9 && Math.abs(p.z - s.z) < 1.9 && p.grounded && !(p.iframe > 0)) { s.hit = 1; C.damage(null, p, 7 + lv * 1.2, { el: 'phys' }); X.toast?.('Spikes. They come in waves; watch one go round first.', 'warn', 'spiketip'); } if (!up) s.hit = 0;
    // Each rising plate gets one hit per actor. Another plate falling must
    // never reset this one, and the party didn't strike its own followers.
    if (!up) s.struck = null;
    else if (ph > .1) {
      const struck = s.struck ??= new WeakSet();
      for (const e of G.ents) {
        if (e === p || e.dead || struck.has(e) || Math.abs(e.x - s.x) >= 1.6 || Math.abs(e.z - s.z) >= 1.6) continue;
        struck.add(e);
        C.damage(C.hostile(e, p) ? p : null, e, 10 + lv, { el: 'phys', stagger: .4 });
      }
    }
  }
  for (const d of T.darts) { d.cd = Math.max(0, d.cd - dt); if (d.t > 0) { d.t -= dt; if (d.t <= 0) { X.sfx?.('arrow'); for (let i = -5; i <= 5; i++) V.magic?.(d.x + (d.hz ? i * 1.2 : 0), 1.1, d.z + (d.hz ? 0 : i * 1.2), [.8, .8, .7], 1, .25); const inRow = d.hz ? Math.abs(p.z - d.z) < 1.3 && Math.abs(p.x - d.x) < 8 : Math.abs(p.x - d.x) < 1.3 && Math.abs(p.z - d.z) < 8; if (inRow && !(p.iframe > 0) && !(p.blocking && S.eq.shield)) C.damage(null, p, 9 + lv * 1.4, { el: 'phys' }); else if (inRow && p.blocking) { V.block(p.x, p.y + 1.2, p.z); X.sfx?.('block'); } } }
    else if (d.cd <= 0 && Math.abs(p.x - d.x) < 1.2 && Math.abs(p.z - d.z) < 1.2 && p.grounded) { d.t = .45; d.cd = 2.5; X.sfx?.('ui'); X.toast?.('Click. Darts: step off the line, roll, or get a shield up.', 'warn', 'darttip'); } }
  for (const b of T.blades) { const a = Math.sin(t * 2.1 + b.ph) * .95; b.m.rotation.z = a; const off = Math.sin(a) * 3.3, bx = b.x + (b.hz ? off : 0), bz = b.z + (b.hz ? 0 : off), low = Math.cos(a) > .82; if (low && !b.hit && Math.hypot(p.x - bx, p.z - bz) < 1.15 && !(p.iframe > 0)) { b.hit = 1; C.damage(null, p, 10 + lv * 1.5, { el: 'phys' }); p.vx += (b.hz ? Math.sign(Math.cos(t * 2.1 + b.ph)) : 0) * 5; p.vz += (b.hz ? 0 : Math.sign(Math.cos(t * 2.1 + b.ph))) * 5; X.toast?.('A blade on a chain. Count it, then go when it is at the top of its swing.', 'warn', 'bladetip'); }
    if (!low) { b.hit = 0; b.struck = null; }
    else {
      const struck = b.struck ??= new WeakSet();
      for (const e of G.ents) {
        if (e === p || e.dead || struck.has(e) || Math.hypot(e.x - bx, e.z - bz) >= 1.1) continue;
        struck.add(e);
        C.damage(C.hostile(e, p) ? p : null, e, 14 + lv, { el: 'phys', stagger: .5 });
      }
    }
  }
  { let on = false; for (const q of T.crumble) { const here = Math.abs(p.x - q.x) < 1.9 && Math.abs(p.z - q.z) < 1.9; if (q.gone) { q.back = (q.back || 0) + dt; if (q.back > 9 && !here) { q.gone = 0; q.t = 0; q.back = 0; q.m.visible = false; } else if (here && p.grounded && !(p.iframe > 0) && !q.fell) { q.fell = 1; C.damage(null, p, 9 + lv * 1.3, { el: 'phys' }); const s2 = T.safe || c.spots.in; p.x = s2.x; p.z = s2.z; p.vx = p.vz = 0; X.toast?.('The floor is not there any more. You climb back out where you started.', 'warn', 'falltip'); } continue; } q.fell = 0;
      if (here && p.grounded) { on = true; q.t += dt; if (q.t > .15 && !q.cr) { q.cr = 1; X.sfx?.('ui'); V.dust(q.x, .1, q.z, 4); } if (q.t > .75) { q.gone = 1; q.cr = 0; q.back = 0; q.m.visible = true; V.dust(q.x, .2, q.z, 12); X.sfx?.('land'); X.toast?.('The floor gives way behind you. Keep moving.', 'warn', 'crumbletip'); } } }
    if (!on && p.grounded && !T.crumble.some(q => Math.abs(p.x - q.x) < 2.4 && Math.abs(p.z - q.z) < 2.4)) T.safe = { x: p.x, z: p.z }; }
  const I = G.input; p.pushing = false; for (const b of T.blocks) { const dx = b.x - p.x, dz = b.z - p.z, ax = Math.abs(dx) > Math.abs(dz), near = ax ? Math.abs(dx) < 2.5 && Math.abs(dz) < 1.1 : Math.abs(dz) < 2.5 && Math.abs(dx) < 1.1, mvx = Math.sin(p.yaw), mvz = Math.cos(p.yaw), moving = (I.mx || I.my) && (ax ? Math.sign(mvx) === Math.sign(dx) && Math.abs(mvx) > .7 : Math.sign(mvz) === Math.sign(dz) && Math.abs(mvz) > .7);
    if (b.slide) { b.slide.t += dt / .7; const k0 = Math.min(1, b.slide.t), k = k0 * k0 * (3 - 2 * k0); b.m.position.x = b.slide.x0 + (b.x - b.slide.x0) * k; b.m.position.z = b.slide.z0 + (b.z - b.slide.z0) * k; if (Math.random() < dt * 14) V.dust(b.m.position.x - (b.x - b.slide.x0) * .3, .1, b.m.position.z - (b.z - b.slide.z0) * .3, 1);
      if (!b.slide.moved && k0 > .5) { b.slide.moved = 1; b.col.off = true; b.col = c.col.add({ x: b.x, z: b.z, hw: 1.5, hd: 1.5, yaw: 0, low: true }); }      // the solid part moves at half way, so you follow the stone instead of walking into its old place
      if (near && moving) { p.vx = Math.sin(p.yaw) * 1.6; p.vz = Math.cos(p.yaw) * 1.6; p.pushing = true; }      // you lean into it and go with it
      if (k0 >= 1) { b.slide = null; b.push = near && moving ? .4 : 0; } continue; }
    if (near && moving) p.pushing = true;
    if (near && moving) { b.push += dt; if (b.push > .25) { b.push = 0; const nx = b.x + (ax ? Math.sign(dx) * S4 : 0), nz = b.z + (ax ? 0 : Math.sign(dz) * S4); if (T.floor(nx, nz) && !T.blocks.some(q => q !== b && Math.abs(q.x - nx) < 1 && Math.abs(q.z - nz) < 1) && !T.gates.some(q => !q.open && Math.abs(q.x - nx) < 2.5 && Math.abs(q.z - nz) < 2.5)) { b.slide = { t: 0, x0: b.x, z0: b.z }; b.x = nx; b.z = nz; st.s['b' + b.rk] = [nx, nz]; X.sfx?.('land'); V.dust(nx, .1, nz, 5); const pl = T.plates.find(q => Math.abs(q.x - nx) < 1 && Math.abs(q.z - nz) < 1); if (pl && !st.g[pl.rk]) openGate(c, pl.rk, 'The plate sinks. A gate grinds up.'); } else { X.sfx?.('deny'); } } } else b.push = 0; }
  for (const pl of T.plates) if (!st.g[pl.rk] && Math.abs(p.x - pl.x) < 1.2 && Math.abs(p.z - pl.z) < 1.2 && !pl.told) { pl.told = 1; X.toast?.('The plate dips under you and comes back up. It wants something heavier left on it.', '', 'platetip'); }
}
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); }; }
X.delveTest = { DELVE, layout, legacyLayout, dv, openGate, tick };
