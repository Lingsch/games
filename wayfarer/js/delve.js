// Wayfarer: real dungeons (Build 7.1). Every place you go down into now has a way in before the part you already
// know: one, two or three floors of rooms strung along a single winding route, the way Skyrim does it, with the old
// chamber (the boss, the thing you came for, and the door straight back outside) at the end as the loop out.
//   each room is a beat: a fight, a trap run, an ambush, a quiet room with a fire and something to read, a vault
//   behind a cracked wall, a puzzle. Each way on may be shut: a lever, a key somewhere in the room, braziers to light,
//   a block to push onto a plate. The last room of the last floor holds a named guardian and the stair down.
//   spikes rise and fall in waves; dart plates fire along their row a moment after you step on them.
//   once you have reached the old chamber, the door outside takes you straight there next time.
// Floors are made from the place's name, so they are the same every time, and different for every place.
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
const LORE = {
  stone: ['Scratched into the wall: "Third door sticks. Kick it." It does not say which is the third door.', 'A tally of days in chalk. It stops at forty-one. The chalk is still here.', 'A soldier\'s letter, never sent: "The food is bad and the dead are worse. Send socks."', 'Someone has drawn a map of this place on the floor. It is wrong, and signed.'],
  dead: ['A page from a hymnal, annotated in a neat hand: "louder", "slower", "no".', 'Bones stacked by size, with labels. Somebody down here is tidy.', '"The Mother gives; the Mother takes; the Mother would like the candles put back where they were."', 'A list of names, each crossed out. Yours is not on it. There is room.'],
  sea: ['A ship\'s log, swollen with damp: "Day 9. Crew restless. Day 10. Crew quiet. Day 11. I do not like how quiet."', 'Barnacles have grown over a sword. The barnacles are winning.', 'A bottle with a message: "If found, do not come looking." Too late.', 'Chalked by the waterline: HIGH TIDE COMES UP TO HERE. The mark is above your head.'],
  white: ['The keeper\'s rota. Every shift for a year has the same name on it.', 'A note pinned by the stair: "Lamp oil is counted. So are you."', 'Gull feathers, swept into a neat pile and then, it seems, forgotten for a decade.'],
  jungle: ['A carving of a woman holding the sun. Someone has scratched out her face, carefully, with a tool.', 'Roots have pushed a doorway out of true. The roots were patient. So was the door.', 'Painted on the wall in old ochre: a man kneeling, a tree standing. The tree looks pleased.', 'A priestess\'s tally of offerings. The last line reads "not enough".'],
  lava: ['A dwarf\'s work-sheet, scorched: "Shift 400. Still hot. Complaint lodged with the mountain."', 'Hammer marks in the wall, in a pattern. If it is writing, it is angry.', 'A clay cup, fused to the floor. Whoever put it down did not get to pick it up.', 'Carved by the door: THE TITAN IS ASLEEP. DO NOT. Nothing after that.'],
  hum: ['A panel of small lights. One of them goes out as you look at it.', 'A miner\'s note: "It counts when we dig. Tell Crane it counts faster now."', 'Marks on the floor where something heavy walked in a circle for a very long time.', 'The wall is warm here. It hums a little higher when you touch it. You stop touching it.'],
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
const dv = id => { const w = S.world.dv || (S.world.dv = {}); return w[id] || (w[id] = { g: {}, k: {}, b: {}, s: {} }); };
// ---------- lay a floor out ----------
function layout(id, f) {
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
  const px = i => (i - N / 2) * S4 + 2, pz = j => (j - N / 2) * S4 + 2, gateAt = new Map(meta.gates.map(g => [g.i + ',' + g.j, g])), roomOf = (x, z) => meta.rooms.find(r => x > px(r.i0) && x < px(r.i0 + 8) && z > pz(r.j0) && z < pz(r.j0 + 8));
  const lv = () => S.lvl || 1; let nNote = 0, nChest = 0;
  const things = { gates: [], spikes: [], darts: [], blocks: [], plates: [], braz: [], blades: [], crumble: [], floor: (x, z) => { const i = Math.round((x - 2) / S4 + N / 2), j = Math.round((z - 2) / S4 + N / 2), ch = (map[j] || '')[i]; return !!ch && ch !== '#'; } };
  const c = dungeon(cid, `${D.name}${D.floors > 1 ? ', ' + ['', 'the First Deep', 'the Second Deep', 'the Third Deep'][f] : ''}`, map, D.theme, ent.cell === 'vale' ? ent.back : { x: 2, z: 60, yaw: Math.PI }, (c, ch, x, z, { gb, sconce }) => {
    const room = roomOf(x, z), rk = room ? room.k : -1;
    if (ch === 'm') { const ML = D.byBeat?.[room?.beat] || D.mobs, mk = ML[(hash2(x, z, 5) * ML.length) | 0]; if (MOBS[mk]) c.mobs.push({ mob: mk, x, z }); }
    if (ch === 'M') { if (MOBS[D.mini[0]]) c.mobs.push({ mob: D.mini[0], x, z, mini: D.mini[1] }); }
    if (ch === '#' ) return;
    if (ch === 'c' || ch === 'C') PH.container('chest', ch === 'C' ? 'chestGood' : 'chest', x, z, 0, { cell: c, y: 0, name: ch === 'C' ? 'The Guardian\'s Hoard' : 'A Chest', id: `${cid}_c${nChest++}`, items: loot(lv(), ch === 'C') });
    if (ch === 'b') { if (!put(gb, 'd_bedroll', { p: [x, 0, z], s: 1.3 })) gb.box(1.9, .18, 3, { p: [x, .09, z], col: [0xb89a4a, 0xe8d078] }); gb.box(1.2, .14, .6, { p: [x, .25, z - 1], col: 0x8a7a6a }); gb.cyl(.3, .26, .4, 8, { p: [x + 1.6, .2, z + 1], col: [0x5a4a3a, 0x8a7a5a] }); }
    if (ch === 'Y') { if (!put(gb, 'd_pegs', { p: [x, 0, z - 1.72] })) gb.box(2.4, .1, .5, { p: [x, 1.6, z - 1.6], col: 0x5a4028 }); for (let i = 0; i < 3; i++) gb.cyl(.03, .03, .3, 4, { p: [x - .8 + i * .8, 1.5, z - 1.4], r: [Math.PI / 2, 0, 0], col: 0x3a3a44 }); gb.box(.12, 1.3, .05, { p: [x - .8, .9, z - 1.4], col: [0x9aa0aa, 0xe0e4ea] }); gb.cyl(.45, .45, .08, 10, { p: [x, .95, z - 1.4], r: [Math.PI / 2, 0, 0], col: [0x7a5a36, 0xb08a52] }); gb.box(.5, .4, .3, { p: [x + .8, 1, z - 1.4], col: [0x6a4a2a, 0x9a7a4a] });
      c.objs.push({ kind: 'touch', id: `${cid}_kit`, x, y: 0, z: z - .8, r: 2.2, name: 'Your Things, on the Pegs', verb: 'Take them back', act: () => X.tutKit?.() }); }
    if (ch === 'R') { if (!put(gb, 'campfire', { p: [x, 0, z] })) { gb.cyl(.5, .6, .15, 8, { p: [x, .08, z], col: 0x3a3a3a }); gb.cone(.25, .6, 5, { p: [x, .45, z], col: 0xffa030, glow: 1 }); } c.fires.push({ x, y: .8, z, c: [1, .7, .35] }); if (!put(gb, 'd_bedroll', { p: [x + 1.7, 0, z + .3], ry: .5 })) gb.box(1.6, .1, .7, { p: [x + 1.6, .06, z + .4], col: 0x6a4a36 }); c.objs.push({ kind: 'touch', id: `${cid}_rest${rk}`, x, y: 0, z, r: 2, name: 'A Fire Somebody Left', verb: 'Sit a while', act: () => { const p = G.player; if (G.threat || G.combatT > 0) { X.toast?.('Not with something hunting you.', 'warn'); return; } p.hp = R.maxHp(); p.st = R.maxSt(); p.mp = R.maxMp(); S.clock += 60; X.sfx?.('quest'); X.toast?.('You sit an hour by the fire. Everything hurts less.', 'quest'); R.save?.(); } }); }
    if (ch === 'N') { const L = LORE[D.theme] || LORE.stone, line = L[(strSeed(cid) + nNote++) % L.length]; if (!put(gb, 'd_lectern', { p: [x, 0, z] })) { gb.box(.5, .9, .5, { p: [x, .45, z], col: 0x5a5048 }); gb.box(.4, .04, .3, { p: [x, .92, z], r: [.3, 0, 0], col: 0xe8dcc0 }); } c.col.add({ x, z, r: .4, low: true }); c.objs.push({ kind: 'touch', id: `${cid}_note${nNote}`, x, y: 0, z, r: 1.8, name: 'Something Written', verb: 'Read', act: () => { X.say?.('Something Written', [line]) || X.toast?.(line); } }); }
    if (ch === '^') { if (!put(gb, 'd_spikebase', { p: [x, 0, z] })) gb.box(3.6, .03, 3.6, { p: [x, .02, z], col: 0x2a2a30 }); things.spikes.push({ x, z, ph: (x + z) * .09 }); }
    if (ch === '~') things.blades.push({ x, z, ph: hash2(x, z, 4) * 6, hz: hash2(x, z, 3) < .5 });
    if (ch === 'o') { if (!put(gb, 'd_cracked', { p: [x, 0, z], ry: ((x + z) / 4 | 0) % 4 * Math.PI / 2 })) { gb.box(3.7, .05, 3.7, { p: [x, .03, z], col: [0x3a3632, 0x5a544c] }); gb.box(.06, .06, 3.2, { p: [x + .5, .07, z], r: [0, .5, 0], col: 0x141210 }); gb.box(.06, .06, 2.2, { p: [x - .7, .07, z + .3], r: [0, -.7, 0], col: 0x141210 }); } things.crumble.push({ x, z, t: 0, gone: 0 }); }
    if (ch === 'T') { if (!put(gb, 'd_dart', { p: [x, 0, z] })) { gb.box(2.2, .06, 2.2, { p: [x, .03, z], col: [0x4a3a30, 0x6a5040] }); gb.box(.5, .02, .5, { p: [x, .07, z], col: 0x2a2020 }); } things.darts.push({ x, z, t: 0, cd: 0, hz: hash2(x, z, 8) < .5 }); }
    if (ch === 'k') { if (!put(gb, 'd_plinth', { p: [x, 0, z], t: [0xa8a8b0] })) gb.cyl(.3, .4, .9, 8, { p: [x, .45, z], col: [0x4a4a52, 0x8a8a92] }); c.col.add({ x, z, r: .4, low: true }); const m = keyMesh(); m.position.set(x, 1.15, z); m.visible = !st.k[rk]; c.group.add(m); c.objs.push({ kind: 'touch', id: `${cid}_key${rk}`, x, y: 0, z, r: 1.7, name: 'A Key on a Plinth', verb: 'Take', act: () => { if (st.k[rk]) { X.toast?.('An empty plinth.'); return; } st.k[rk] = 1; m.visible = false; X.sfx?.('coin'); X.toast?.('An iron key. Something near here is locked.', 'loot'); } }); }
    if (ch === 'L') { if (!put(gb, 'd_leverbase', { p: [x, 0, z] })) gb.box(.3, .5, .3, { p: [x, .25, z], col: 0x3a3a40 }); const m = leverMesh(); m.position.set(x, .5, z); m.rotation.z = st.g[rk] ? -.7 : .7; c.group.add(m); c.col.add({ x, z, r: .35, low: true }); c.objs.push({ kind: 'touch', id: `${cid}_lev${rk}`, x, y: 0, z, r: 1.7, name: 'A Lever', verb: 'Pull', act: () => { if (st.g[rk]) { X.toast?.('It has been pulled. It does not un-pull.'); return; } m.rotation.z = -.7; X.sfx?.('door'); openGate(c, rk, 'Somewhere near, a gate grinds up.'); } }); }
    if (ch === 'F') { if (!put(gb, 'd_brazier0', { p: [x, 0, z] })) gb.cyl(.35, .25, 1, 8, { p: [x, .5, z], col: [0x3a3030, 0x6a5a50] }); c.col.add({ x, z, r: .4, low: true }); const bi = things.braz.length, key = rk + '_' + bi, fl = flameMesh(); fl.position.set(x, 1.15, z); fl.visible = !!st.b[key]; c.group.add(fl); const b = { x, z, rk, key, fl }; things.braz.push(b); if (st.b[key]) c.fires.push({ x, y: 1.4, z });
      c.objs.push({ kind: 'touch', id: `${cid}_br${key}`, x, y: 0, z, r: 1.7, name: 'A Cold Brazier', verb: 'Light it', act: () => { if (st.b[key]) { X.toast?.('Burning.'); return; } const ok = R.isEquipped('torch') || R.isEquipped('lantern') || R.itemCount('x_flint') > 0 || R.itemCount('torch') > 0 || (S.spells || []).some(k => ['spark', 'firebolt', 'fireball', 'firespirit'].includes(k)); if (!ok) { X.toast?.('Cold. It wants a flame: a torch, flint and steel, or a fire spell.', 'warn'); X.sfx?.('deny'); return; } st.b[key] = 1; fl.visible = true; c.fires.push({ x, y: 1.4, z }); X.sfx?.('fire'); if (things.braz.filter(q => q.rk === rk).every(q => st.b[q.key])) openGate(c, rk, 'The last one catches. A gate grinds up.'); else X.toast?.('It catches. There are more.'); } }); }
    if (ch === 'P') { if (!put(gb, 'd_plate', { p: [x, 0, z] })) gb.box(2.6, .08, 2.6, { p: [x, .04, z], col: [0x6a6a30, 0xc8b850] }); things.plates.push({ x, z, rk }); }
    if (ch === 'B') { const moved = st.s['b' + rk], bx = moved ? moved[0] : x, bz = moved ? moved[1] : z, m = blockMesh(); m.position.set(bx, 0, bz); c.group.add(m); things.blocks.push({ x: bx, z: bz, m, rk, col: c.col.add({ x: bx, z: bz, hw: 1.5, hd: 1.5, yaw: 0, low: true }), push: 0 }); }
    if (ch === 'S') { const key = 's' + rk; if (!st.s[key]) { const m = new GB(); m.box(4, 4.4, 4, { p: [0, 2.2, 0], col: [0x4a4a50, 0x7a7a82] }); m.box(.08, 2.6, .05, { p: [.4, 1.6, 2.02], r: [0, 0, .25], col: 0x1a1a1e }); m.box(.08, 1.6, .05, { p: [-.5, 1.2, 2.02], r: [0, 0, -.4], col: 0x1a1a1e }); put(m, 'w_crack', { p: [0, 0, 2.03], t: [0x8a8a92] }); const mesh = m.mesh(M.worldIn); mesh.position.set(x, 0, z); c.group.add(mesh); const col = c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 });
        c.objs.push({ kind: 'touch', id: `${cid}_sec${rk}`, x, y: 0, z: z + 2.2, r: 1.8, name: 'A Cracked Wall', verb: 'Break through', act: o => { if (st.s[key]) return; st.s[key] = 1; mesh.visible = false; col.off = true; o.r = 0; V.burst(x, 1.5, z, [.7, .7, .7], 18, 6); V.dust(x, .5, z, 14); G.shake = .5; X.sfx?.('anvil'); X.toast?.('It was never much of a wall.', 'quest'); } }); } }
    if (ch === 'G') { const g = gateAt.get(Math.round((x - 2) / S4 + N / 2) + ',' + Math.round((z - 2) / S4 + N / 2)); if (g) { const open = !!st.g[g.k], m = gateMesh(g.type, g.hz); m.position.set(x, open ? 4.2 : 0, z); c.group.add(m); const col = c.col.add({ x, z, hw: g.hz ? .4 : 2, hd: g.hz ? 2 : .4, yaw: 0 }); col.off = open; const G0 = { ...g, x, z, m, col, open }; things.gates.push(G0);
        if (g.type === 'cell') c.objs.push({ kind: 'touch', id: `${cid}_cell${g.k}`, x, y: 0, z, r: 2.6, name: 'The Cell Door', verb: 'Try the lock', act: () => { if (st.g[g.k]) return; X.cellDoor?.(() => openGate(c, g.k, 'The cell door swings out. Nobody comes. Yet.')); } });
        if (g.type === 'key') c.objs.push({ kind: 'touch', id: `${cid}_door${g.k}`, x, y: 0, z, r: 2.4, name: 'A Locked Door', verb: 'Unlock', act: () => { if (st.g[g.k]) return; if (!st.k[g.k]) { X.toast?.('Locked, and too heavy to force. The key will be in this room.', 'warn'); X.sfx?.('deny'); return; } openGate(c, g.k, 'The key turns. It has not turned in a long time.'); } }); } }
    if (ch === 'u') { c.spots.in = { x, z: z - 1.5 }; stairMesh(gb, x, z + 1.2, true); c.objs.push({ kind: 'door', x, y: 0, z: z + 1.2, r: 1.8, to: `${id}_d${f - 1}`, at: { up: 1 }, name: 'Up' }); c.fires.push({ x, y: 2, z: z + 1 }); }
    if (ch === '>') { c.spots.down = { x, z: z + 1.6 }; stairMesh(gb, x, z - 1.2, false); c.objs.push({ kind: 'door', x, y: 0, z: z - 1.2, r: 1.8, to: f === D.floors ? id : `${id}_d${f + 1}`, back: f === D.floors ? ent.back : undefined, name: f === D.floors ? 'Down, to the heart of it' : 'Down', delve: id, deep: f === D.floors }); c.fires.push({ x, y: 2, z: z - 1, c: [.7, .85, 1] }); }
  });
  if (ent.cell !== 'vale') { const d = c.objs.find(o => o.kind === 'door' && o.name === 'Out'); if (d) { d.to = ent.cell; d.at = ent.back; } }
  if (D.tutorial) { const i = c.objs.findIndex(o => o.kind === 'door' && o.name === 'Out'); if (i >= 0) { const o = c.objs[i]; c.objs[i] = { kind: 'touch', id: 'tollhole', x: o.x, y: 0, z: o.z, r: 1.8, name: 'A Barred Window', verb: 'Look out', act: () => X.toast?.('Rain, a strip of the Kingsroad, and the lights of Halwick a mile off. The bars are as thick as your wrist. Not that way.') }; } const dn = c.objs.find(o => o.delve); if (dn) { dn.to = 'vale'; dn.out = { x: 2, z: 74, yaw: Math.PI }; dn.name = 'Daylight'; dn.deep = true; dn.tut = 1; } c.meta = meta; c.px = px; c.pz = pz; }
  c.dv = things; c.dvId = cid; c.dvOf = id; c.dvFloor = f;
  for (const b of things.blades) { const m = bladeMesh(); m.position.set(b.x, 4.3, b.z); m.rotation.y = b.hz ? 0 : Math.PI / 2; c.group.add(m); b.m = m; }
  for (const q of things.crumble) { const m = mk(g => g.box(3.9, 1.2, 3.9, { p: [0, -.62, 0], col: [0x0a0a0c, 0x1a1a1e] })); m.position.set(q.x, .1, q.z); m.visible = false; c.group.add(m); q.m = m; }
  for (const s of things.spikes) { const m = spikeMesh(); m.position.set(s.x, -1.1, s.z); c.group.add(m); s.m = m; }
  return c;
}
const openGate = (c, k, line) => { const st = dv(c.dvId); st.g[k] = 1; for (const g of c.dv.gates) if (g.k === k) { g.open = true; g.col.off = true; g.rise = 0; } X.sfx?.('door'); if (line) X.toast?.(line, 'quest'); };
const mk = fn => { const g = new GB(); fn(g); return g.mesh(M.worldIn); };
const gateMesh = (type, hz) => mk(g => { if (put(g, type === 'key' ? 'd_door' : 'd_gate', { ry: hz ? Math.PI / 2 : 0, t: [type === 'brazier' ? 0xc8743a : type === 'block' ? 0xc8b850 : 0x8a8f9e] })) return; const w = hz ? .3 : 3.9, d = hz ? 3.9 : .3; if (type === 'key') { g.box(w, 3.6, d, { p: [0, 1.8, 0], col: [0x4a3020, 0x7a5a3a] }); g.box(hz ? .4 : .5, .5, hz ? .5 : .4, { p: [0, 1.6, 0], col: 0xd9a441 }); } else for (let i = -3; i <= 3; i++) g.cyl(.09, .09, 3.8, 5, { p: [hz ? 0 : i * .58, 1.9, hz ? i * .58 : 0], col: type === 'brazier' ? [0x5a3020, 0xc86a30] : type === 'block' ? [0x5a5a20, 0xc8b850] : [0x3a3a44, 0x8a8a96] }); if (type !== 'key') g.box(hz ? .25 : 4, .25, hz ? 4 : .25, { p: [0, 3.7, 0], col: 0x2a2a30 }); });
const keyMesh = () => mk(g => { if (put(g, 'd_key')) return; g.torus(.12, .035, 5, 10, { p: [0, .12, 0], col: 0xd9a441 }); g.box(.05, .3, .05, { p: [0, -.12, 0], col: 0xd9a441 }); g.box(.14, .05, .05, { p: [.06, -.22, 0], col: 0xd9a441 }); });
const leverMesh = () => mk(g => { if (put(g, 'd_lever')) return; g.cyl(.05, .05, .8, 5, { p: [0, .4, 0], col: 0x8a6a3a }); g.sph(.11, 6, 5, { p: [0, .82, 0], col: 0xc84a3a }); });
const flameMesh = () => mk(g => { if (put(g, 'd_flame')) return; g.cone(.28, .7, 6, { p: [0, .3, 0], col: 0xffa030, glow: 2 }); g.cone(.16, .45, 5, { p: [0, .25, 0], col: 0xffe060, glow: 2 }); });
const blockMesh = () => mk(g => { if (put(g, 'd_block')) return; g.box(3, 2.2, 3, { p: [0, 1.1, 0], col: [0x5a5a62, 0x9a9aa4] }); g.box(3.1, .25, 3.1, { p: [0, 2.1, 0], col: 0x6a6a72 }); for (const s of [-1, 1]) g.box(.2, 1.2, .2, { p: [s * 1.52, 1, 0], col: 0xc8b850 }); for (const s of [-1, 1]) g.box(.2, 1.2, .2, { p: [0, 1, s * 1.52], col: 0xc8b850 }); });
const bladeMesh = () => mk(g => { if (put(g, 'd_blade')) return; g.cyl(.06, .06, 3.2, 5, { p: [0, -1.6, 0], col: 0x3a3a44 }); g.cyl(1.1, 1.1, .08, 12, { p: [0, -3.3, 0], r: [Math.PI / 2, 0, 0], col: [0x8a8a96, 0xe0e0ea] }); g.box(.5, .5, .3, { p: [0, .1, 0], col: 0x2a2a30 }); });
const spikeMesh = () => mk(g => { if (put(g, 'd_spikes')) return; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) g.cone(.16, 1, 5, { p: [a * 1.1, .5, b * 1.1], col: [0x4a4a52, 0xc8c8d4] }); });
function stairMesh(gb, x, z, up) { if (put(gb, up ? 'd_up' : 'd_down', { p: [x, 0, z + (up ? .8 : -.8)], ry: up ? Math.PI : 0, t: [0xa8a8b0] })) return; for (let i = 0; i < 4; i++) gb.box(2.4, .3 + i * .3, .45, { p: [x, (.3 + i * .3) / 2 * (up ? 1 : .4), z + (i - 1.5) * .42 * (up ? 1 : -1)], col: [0x4a4a50, 0x8a8a92] }); gb.plane(2.2, 2.6, { p: [x, 1.3, z + (up ? .9 : -.9)], r: [0, up ? Math.PI : 0, 0], col: up ? 0xcfe4f4 : 0x0a0a10, glow: up ? 1 : 0 }); }
// ---------- which door leads where ----------
X.cellRedirect = (id, at) => { const D = DELVE[id]; if (!D) return null; const from = G.cell; if (from?.dvOf === id) { (S.world.delved = S.world.delved || {})[id] = 1; return null; }
  if (!at || !at.back || (S.world.delved || {})[id] || S.opts?.noDelve) return null; (S.world.dvIn = S.world.dvIn || {})[id] = { cell: from?.id || 'vale', back: at.back }; return `${id}_d1`; };
{ const b0 = X.buildCell; X.buildCell = id => { const m = /^([a-z]+)_d(\d)$/.exec(id); return m && DELVE[m[1]] ? buildFloor(m[1], +m[2]) : b0?.(id) || null; }; }
// arriving: stand at the right stair; make the guardian a guardian; nobody down here is weaker than you by much
on('enter', () => { const c = G.cell, p = G.player; if (!c?.dv) return; if (c.cameUp && c.spots.down) { p.x = c.spots.down.x; p.z = c.spots.down.z; p.yaw = 0; } c.cameUp = false;
  for (const g of c.dv.gates) { g.m.position.y = g.open ? 4.2 : 0; g.rise = null; }
});
function fitFloorEnemies() {
  const c = G.cell;
  if (!c?.dv) return;
  for (const e of G.ents) { if (!e.dkey || !e.dkey.startsWith(c.id + '_m')) continue; const i = +e.dkey.slice((c.id + '_m').length), m = c.mobs[i]; if (!m || e.dvDone) continue; e.dvDone = 1; const k = Math.max(1, 1 + ((S.lvl || 1) - (e.lvl || e.def?.lvl || 1)) * .08) * (m.mini ? 2.6 : 1); e.hpMax = Math.round(e.hpMax * k); e.hp = e.hpMax; if (m.mini) { e.name = m.mini; e.mini = 1; } }
}
on('enter', fitFloorEnemies);
on('time', fitFloorEnemies);
{ const d0 = X.doorBlock; X.doorBlock = o => { if (d0?.(o)) return true; if (o.to && /_d\d$/.test(o.to) && o.at?.up) { const t = G.cells[o.to]; if (t) t.cameUp = true; else X._dvUp = o.to; } if (o.delve && o.deep) { const c = G.cell, boss = G.ents.find(e => e.mini && !e.dead); if (boss) { X.toast?.(`${boss.name} stands between you and the stair.`, 'warn'); X.sfx?.('deny'); return true; } if (o.tut) { X.tutDone?.(); return false; } (S.world.delved = S.world.delved || {})[o.delve] = 1; X.toast?.('From now on, the door outside will bring you straight here.', 'quest'); } return false; }; }
on('enter', () => { const c = G.cell; if (c?.dv && X._dvUp === c.id) { X._dvUp = null; const p = G.player; if (c.spots.down) { p.x = c.spots.down.x; p.z = c.spots.down.z; p.yaw = 0; } } });
// ---------- the moving parts ----------
function tick(dt) { const c = G.cell, T = c?.dv, p = G.player; if (!T || !p || p.dead) return; const st = dv(c.dvId), t = G.time, lv = S.lvl || 1;
  for (const g of T.gates) if (g.rise != null) { g.rise = Math.min(1, g.rise + dt * 1.4); g.m.position.y = g.rise * 4.2; if (g.rise >= 1) g.rise = null; }
  for (const s of T.spikes) { const ph = (t * .8 + s.ph) % 2.6, up = ph < 1.0, warn = ph > 2.2, y = up ? Math.min(0, -1.1 + ph * 11) : warn ? -.8 : -1.1; s.m.position.y = y; if (up && ph > .1 && !s.hit && Math.abs(p.x - s.x) < 1.9 && Math.abs(p.z - s.z) < 1.9 && p.grounded && !(p.iframe > 0)) { s.hit = 1; C.damage(null, p, 7 + lv * 1.2, { el: 'phys' }); X.toast?.('Spikes. They come in waves; watch one go round first.', 'warn', 'spiketip'); } if (!up) s.hit = 0;
    if (up && ph > .1) for (const e of G.ents) if (e !== p && !e.dead && !e.spk && Math.abs(e.x - s.x) < 1.6 && Math.abs(e.z - s.z) < 1.6) { e.spk = 1; C.damage(p, e, 10 + lv, { el: 'phys', stagger: .4 }); } if (!up) for (const e of G.ents) e.spk = 0; }
  for (const d of T.darts) { d.cd = Math.max(0, d.cd - dt); if (d.t > 0) { d.t -= dt; if (d.t <= 0) { X.sfx?.('arrow'); for (let i = -5; i <= 5; i++) V.magic?.(d.x + (d.hz ? i * 1.2 : 0), 1.1, d.z + (d.hz ? 0 : i * 1.2), [.8, .8, .7], 1, .25); const inRow = d.hz ? Math.abs(p.z - d.z) < 1.3 && Math.abs(p.x - d.x) < 8 : Math.abs(p.x - d.x) < 1.3 && Math.abs(p.z - d.z) < 8; if (inRow && !(p.iframe > 0) && !(p.blocking && S.eq.shield)) C.damage(null, p, 9 + lv * 1.4, { el: 'phys' }); else if (inRow && p.blocking) { V.block(p.x, p.y + 1.2, p.z); X.sfx?.('block'); } } }
    else if (d.cd <= 0 && Math.abs(p.x - d.x) < 1.2 && Math.abs(p.z - d.z) < 1.2 && p.grounded) { d.t = .45; d.cd = 2.5; X.sfx?.('ui'); X.toast?.('Click. Darts: step off the line, roll, or get a shield up.', 'warn', 'darttip'); } }
  for (const b of T.blades) { const a = Math.sin(t * 2.1 + b.ph) * .95; b.m.rotation.z = a; const off = Math.sin(a) * 3.3, bx = b.x + (b.hz ? off : 0), bz = b.z + (b.hz ? 0 : off), low = Math.cos(a) > .82; if (low && !b.hit && Math.hypot(p.x - bx, p.z - bz) < 1.15 && !(p.iframe > 0)) { b.hit = 1; C.damage(null, p, 10 + lv * 1.5, { el: 'phys' }); p.vx += (b.hz ? Math.sign(Math.cos(t * 2.1 + b.ph)) : 0) * 5; p.vz += (b.hz ? 0 : Math.sign(Math.cos(t * 2.1 + b.ph))) * 5; X.toast?.('A blade on a chain. Count it, then go when it is at the top of its swing.', 'warn', 'bladetip'); } if (!low) b.hit = 0; if (low) for (const e of G.ents) if (e !== p && !e.dead && !e.bld && Math.hypot(e.x - bx, e.z - bz) < 1.1) { e.bld = 1; C.damage(p, e, 14 + lv, { el: 'phys', stagger: .5 }); } if (!low) for (const e of G.ents) e.bld = 0; }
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
X.delveTest = { DELVE, layout, dv, openGate, tick };
