// Wayfarer: the makers' ground (Build 9.1). The one land on the far side of the planet, opposite the Vale, is not rolled
// from the seed. It is built by hand, and it is the hardest place in the world. The people who made the
// counting-machines are not in. What is left: a ground ruled like a ledger, the First Machine in a ring of tally posts
// (the mark on the Bonewright's die, full size), three halls with a tally left open in each, the keepers who mind them,
// ten stones of the makers' own inventory to read, and the Clerk, who minds the book and will tell you what it says
// about you. Shut the three tallies, meet the Auditor at the middle, and the Clerk may make one correction for you.
// The makers themselves stay a thread: they left a note.
import * as THREE from './three.js';
import { G, S, X, dayOf, TAU } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { Street } from './propart.js';
import { piece } from './farart.js';
import { CGrid, env } from './world.js';
import { Q } from './quests.js';
import { DONE, fallen } from './lands.js';
import { card, bind, open, close } from './ui.js';
import * as F from './farscript.js';
import { seedOf, sizeOf } from './far.js';
const { QD } = Q;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FS = () => S.world.far || (S.world.far = { lands: {} });
const MS = () => FS().makers || (FS().makers = { st: 0, halls: [0, 0, 0], clear: [0, 0, 0] });
const HALF = 150, STEP = 4, RIM = 96;
const half = () => (F.SIZES[sizeOf()] || 16) / 2;
export const makersId = () => `far_${half()}_${half()}`;
const isMakers = (gx, gy) => { const n = F.SIZES[sizeOf()] || 16, w = v => ((v % n) + n) % n; return w(gx) === n / 2 && w(gy) === n / 2; };
const HALLS = [
  { name: 'the Hall of Things Lent', strike: 'The stone takes its fifth line. Somewhere a long way off, a machine stops saying yes.' },
  { name: 'the Hall of Things Returned', strike: 'The fifth line goes in. A drawer the size of a barn shuts itself, with feeling.' },
  { name: 'the Hall of Things Outstanding', strike: 'Four lines and now a fifth. Every abacus on the ground clicks once, all together, like a held breath let go.' },
].map((h, i) => { const a = .5 + i * TAU / 3; return { ...h, a, x: Math.sin(a) * RIM, z: Math.cos(a) * RIM, sx: Math.sin(a) * (RIM - 10), sz: Math.cos(a) * (RIM - 10) }; });
const STONES = [
  'Item 1. One world, round. Received in good order. Signed for.',
  'Item 212. One sea, salt, large. The tides belong to the moon. Do not count the moon. The moon is somebody else\'s.',
  'Item 4,116. Mountains, assorted. Count again if they move. Later hand: they moved.',
  'Item 9,030. People. Not on the first list. Turned up later. Count them anyway. They keep changing the number on purpose.',
  'Item 9,031. Goats. See people.',
  'Note for whoever reads the count. If the dead are standing up, somebody has borrowed against the total. Find them. Send the bill.',
  'Item 30,000. Things nobody can explain. Estimated. Revise upward every year.',
  'Rule. The machines are to count, and not to lend. Asked for power, a machine says no. If it says yes it is broken, or lonely.',
  'Item 51. Stars, overhead. Not ours either. Listed so you know we saw them. Do not let the machines start on them. They will never stop.',
  'Last entry. Gone to count the next one. Back when it balances. Feed nothing. Lend nothing. Lock up.',
];
// how each thing here looks from far off, or where its model has not come (the models: farart.js, art/props/far.bin). All stand at nought.
const first = g => { g.cyl(6, 6.6, 4, 12, { p: [0, 2, 0], col: [0x2a3038, 0x5a6470] }); g.cyl(6.3, 6.3, .3, 12, { p: [0, 4.1, 0], col: [0x7a5a28, 0xd0a850] }); g.sph(2.6, 12, 8, { p: [0, 7.4, 0], col: [0x2a6a7a, 0x9affe8], glow: 2 }); for (let i = 0; i < 4; i++) g.torus(3.6 + i * .5, .14, 4, 20, { p: [0, 7.4, 0], r: [i * .8, i * .5, 0], col: [0x4a5058, 0x8a94a0] });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.box(.5, .5, .9, { p: [Math.sin(a) * 6.5, 1.2 + (i % 3) * .9, Math.cos(a) * 6.5], r: [0, a, 0], col: [0x7a5a28, 0xd0a850] }); } };
const upright = g => g.box(.55, 3.4, .55, { p: [0, 1.7, 0], col: [0xb8b4a4, 0xf0ece0] }), across = g => g.box(11.5, .4, .4, { p: [0, 0, 0], col: [0xa8a494, 0xe0dccc] });
const long = (g, trim) => { g.box(16, .6, 12, { p: [0, .3, 0], col: [0xc8c4b4, 0xf0ece0] }); g.box(14, 7, 9, { p: [0, 4.1, -1], col: [0xb0ac9c, 0xe8e4d4] }); g.box(16.5, .8, 12.5, { p: [0, 8, 0], col: [0x9a9686, 0xd0ccbc] }); for (let k = 0; k < 6; k++) g.cyl(.45, .5, 7, 8, { p: [-6.5 + k * 2.6, 4.1, 4.6], col: [0xd0ccbc, 0xffffff] }); g.box(3, 5, .3, { p: [0, 3.1, 3.6], col: 0x0c0c10 }); g.box(16.65,.27,12.65,{p:[0,8.02,0],col:trim}); };
const bay = (g, trim) => { g.box(3.9,2.1,9.6,{p:[0,1.05,0],col:0xd8cda9}); g.box(4.2,.41,10,{p:[0,2.1,0],col:trim}); g.box(.43,1.53,.24,{p:[0,1.02,4.86],col:0x976222}); };
const open4 = g => { g.box(2.2, 2.6, .6, { p: [0, 1.3, 0], col: [0x8a8676, 0xc8c4b4] }); for (let k = 0; k < 4; k++) g.box(.14, 1.5, .08, { p: [-.6 + k * .4, 1.5, .32], col: 0x1a1a20 }); };
const slate = g => { g.box(1.5, 1.9, .35, { p: [0, .95, 0], r: [-.12, 0, 0], col: [0x9a9a90, 0xd8d8cc] }); g.box(1, 1.2, .05, { p: [0, 1.05, .2], r: [-.12, 0, 0], col: 0x3a4a5a }); };
const frame = (g, w) => { for (const sx of [-w, w]) g.cyl(.2, .26, 6, 6, { p: [sx, 3, 0], col: [0x4a3828, 0x8a6a48] }); for (let k = 0; k < 3; k++) g.cyl(.06, .06, w * 2, 4, { p: [0, 1.6 + k * 1.7, 0], r: [0, 0, Math.PI / 2], col: 0x2a2a30 }); };
const bead = (g, col) => g.sph(.42, 7, 5, { p: [0, 0, 0], s: [.8, 1, 1], col }), pages = g => { g.box(.9, 1, 1.2, { p: [0, .5, 0], col: [0xd8d0b8, 0xfffcf0] }); g.box(.94, .05, 1.24, { p: [0, .6, 0], col: 0xb8b098 }); };
const bureau = g => { g.box(4.4, 1.1, 1.6, { p: [0, .55, 0], col: [0x4a3020, 0x7a5030] }); g.box(2.4, .3, 1.3, { p: [0, 1.25, 0], r: [.1, 0, 0], col: [0xe8e0c8, 0xffffff] }); g.box(2.5, .12, 1.36, { p: [0, 1.12, 0], r: [.1, 0, 0], col: 0x3a2a4a }); g.cyl(.05, .05, 1.2, 4, { p: [1.8, 1.7, 0], col: 0x2a2a30 }); g.sph(.2, 6, 5, { p: [1.8, 2.4, 0], col: 0x9affe8, glow: 2 }); };
const way = g => { g.cyl(.5, .7, 2.4, 6, { p: [0, 1.2, 0], col: [0x6a7080, 0xb0b8c8] }); g.ico(.32, 0, { p: [0, 2.8, 0], col: 0x7affc8, glow: 2 }); };
const hgt0 = (x, z) => { const t = Math.min(5.2, Math.hypot(x, z) / 26), s = Math.floor(t), f = t - s; return 2 + (s + Math.min(1, f * 5)) * .9; };
function build(id) { if (id !== makersId()) return null; const L = F.landAt(seedOf(), half(), half(), sizeOf()), n = HALF * 2 / STEP + 1, r = F.rng(77123);
  const at = (i, j) => hgt0(-HALF + Math.max(0, Math.min(n - 1, i)) * STEP, -HALF + Math.max(0, Math.min(n - 1, j)) * STEP);
  const hgt = (x, z) => { const fx = Math.max(0, Math.min(n - 1.001, (x + HALF) / STEP)), fz = Math.max(0, Math.min(n - 1.001, (z + HALF) / STEP)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  const c = { id, name: 'The Tally Ground', outdoor: false, makers: L, land: 'far', group: new THREE.Group(), hgt, col: new CGrid(16), objs: [], lights: [], ents: [], spots: {}, lamps: [], fires: [], emit: [], mobs: [], half: HALF, hooks: [], amb: { fog: '#d8dcd4', near: 80, far: 260, sun: [1, 1, .97], shade: [.56, .58, .66] } };
  const g = new GB(); g.street = new Street(); X.farArtReady?.();
  // the ground: ledger paper. Cream, ruled in blue-grey every sixteen paces, with one red margin
  { const pos = [], P = (i, j) => [-HALF + i * STEP, at(i, j), -HALF + j * STEP]; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = P(i, j), b = P(i + 1, j), d = P(i, j + 1), e = P(i + 1, j + 1); pos.push(...a, ...d, ...b, ...b, ...d, ...e); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.computeVertexNormals();
    g.add(geo, { col: (v, out) => { const i = Math.round((v.x + HALF) / STEP), j = Math.round((v.z + HALF) / STEP), k = .93 + ((i * 7 + j * 13) % 5) * .015; if (i === 12) out.setRGB(.72, .2, .16); else if (i % 4 === 0 || j % 4 === 0) out.setRGB(.36, .45, .62); else out.setRGB(.8 * k, .78 * k, .68 * k); } }); }
  // the First Machine, in its ring of tally posts: four upright, the fifth laid across, all the way round
  { const y = hgt(0, 0); piece(g, 'mk_machine', [], first, 0, y, 0, 0, 1, 200); c.col.add({ x: 0, z: 0, r: 6.8 }); c.fires.push({ x: 0, y: y + 7.4, z: 0, c: [.4, 1, .9] });
    for (let k = 0; k < 6; k++) for (let i = 0; i < 5; i++) { const a = (k * 5 + i) / 30 * TAU + .1, x = Math.sin(a) * 16, z = Math.cos(a) * 16, yy = hgt(x, z); if (i < 4) { piece(g, 'mk_pillar', [], upright, x, yy, z, a, 1, 70); c.col.add({ x, z, r: .45 }); c.hooks.push({ x, z, y: yy, top: 3.4, tree: true }); } else { const a2 = (k * 5 + 1.5) / 30 * TAU + .1, x2 = Math.sin(a2) * 16.5, z2 = Math.cos(a2) * 16.5; g.push(x2, hgt(x2, z2) + 1.9, z2, a2 + Math.PI / 2, 1, .32, 0); piece(g, 'mk_beam', [], across, 0, 0, 0, -Math.PI / 2, 1, 70); g.pop(); } }
    c.objs.push({ kind: 'touch', id: id + '_first', x: 0, y, z: 8.2, r: 2.6, name: 'The First Machine', verb: 'Listen', act: () => X.toast?.(MS().st >= 100 ? 'It ticks, evenly. It sounds like something that has finished a long sum and started the next.' : 'It is counting. You can hear your own steps get added, a moment after you take them.', 'quest') }); }
  // the three halls on the rim, each with its open tally out in front
  HALLS.forEach((h, i) => { const y = hgt(h.x, h.z); g.push(h.x, y, h.z, h.a + Math.PI); // One, two and three raised roof bays repeat the tally over the entrance.
    const trim=[0x337a80,0x984639,0x514475][i];
    piece(g,'mk_hall',[trim],long,0,0,0,0,1,170,{t:[trim]});
    for(let k=0;k<=i;k++){
      const u=(k-i/2)*4.3, height=i===2&&k===1?3.6:2.1;
      piece(g,'mk_bay',[trim],bay,u,8.4,0,0,[1,height/2.1,1],170,{t:[trim]});
    } g.pop(); c.col.add({ x: h.x, z: h.z, hw: 8, hd: 6, yaw: h.a + Math.PI });
    const sy = hgt(h.sx, h.sz); piece(g, 'mk_tally', [], open4, h.sx, sy, h.sz, h.a + Math.PI, 1, 80); c.col.add({ x: h.sx, z: h.sz, r: 1.1 });
    const fx = h.sx - Math.sin(h.a) * 1.6, fz = h.sz - Math.cos(h.a) * 1.6; c.objs.push({ kind: 'touch', id: `${id}_tally${i}`, x: fx, y: sy, z: fz, r: 2.4, name: `The Open Tally, ${h.name}`, verb: 'Cut the fifth line', act: () => strike(c, i) }); });
  // the makers' inventory: ten stones round the middle
  STONES.forEach((t, i) => { const a = i / 10 * TAU + .31, x = Math.sin(a) * 40, z = Math.cos(a) * 40, y = hgt(x, z); piece(g, 'mk_stone', [], slate, x, y, z, a + Math.PI, 1, 70); c.col.add({ x, z, r: .7 }); c.objs.push({ kind: 'touch', id: `${id}_stone${i}`, x: x - Math.sin(a) * 1.3, y, z: z - Math.cos(a) * 1.3, r: 2, name: 'A Stone of the Inventory', verb: 'Read', act: () => { const m = MS(); m.read = m.read || {}; m.read[i] = 1; X.say?.('A Stone of the Inventory', [t]) || X.toast?.(t, 'quest'); } }); });
  // what stands about: abacus frames taller than a house, and stacks of paper nobody has filed
  for (let i = 0; i < 46; i++) { const x = (r() * 2 - 1) * (HALF - 8), z = (r() * 2 - 1) * (HALF - 8), d = Math.hypot(x, z); if (d < 30 || Math.abs(d - 40) < 4 || HALLS.some(h => Math.hypot(x - h.x, z - h.z) < 22 || Math.hypot(x - h.sx, z - h.sz) < 9)) continue; const y = hgt(x, z), a = r() * TAU, w = Math.round(6 + r() * 4) / 2;
    piece(g, 'mk_abacus', [w], frame, x, y, z, a, 1, 80, { x: [8, w * 2, .6] }); g.push(x, y, z, a); for (let k = 0; k < 3; k++) { const nb = 2 + ((r() * 4) | 0), col = k === 1 ? 0xd86048 : 0xd0a850; for (let q = 0; q < nb; q++) piece(g, 'mk_bead', [col], bead, -w + .7 + q * .86 + (q > 1 ? (w * 2 - 1.4 - nb * .86) : 0), 1.6 + k * 1.7, 0, 0, 1, 60, { t: [col] }); } g.pop();
    for (const sx of [-w, w]) { const px = x + Math.cos(a) * sx, pz = z - Math.sin(a) * sx; c.col.add({ x: px, z: pz, r: .35 }); c.hooks.push({ x: px, z: pz, y, top: 6, tree: true }); } }
  for (let i = 0; i < 60; i++) { const x = (r() * 2 - 1) * (HALF - 6), z = (r() * 2 - 1) * (HALF - 6); if (Math.hypot(x, z) < 26 || HALLS.some(h => Math.hypot(x - h.x, z - h.z) < 14)) continue; const y = hgt(x, z), hh = .4 + r() * 1.6; const ry = r() * 3; r(); piece(g, 'mk_papers', [], pages, x, y, z, ry, [1, hh, 1], 50); c.col.add({ x, z, r: .6, low: true }); }
  // the Clerk's desk and the book, and a waystone, south of the ring
  { const x = 0, z = 21, y = hgt(x, z); piece(g, 'mk_desk', [], bureau, x, y, z, 0, 1, 80); c.col.add({ x, z, hw: 2.2, hd: .8, yaw: 0 }); }
  { const x = -9, z = 21, y = hgt(x, z); piece(g, 'fl_way', [], way, x, y, z, 0, 1, 80); c.col.add({ x, z, r: .7 }); c.objs.push({ kind: 'touch', id: id + '_way', x, y, z: z + 1, r: 2.4, name: 'A Waystone, Unlisted', verb: 'Touch', act: () => wayCard() }); }
  g.street.raise(c, M.worldIn); c.group.add(g.mesh(M.worldIn)); c.spots.in = { x: 0, z: 38, yaw: Math.PI };
  c.sync = () => clerkIn(c); return c; }
{ const b0 = X.buildCell; X.buildCell = id => (/^far_\d+_\d+$/.test(id) ? build(id) : null) || b0?.(id) || null; }
// the Clerk stands by the desk. The game calls sync more than once: only fill an empty desk
function clerkIn(c) { if (c.clerk && G.ents.includes(c.clerk.ent)) return; c.entered = (c.entered || 0) + 1; c.camOk = 0; c.mwave = null; c.maud = null; c.objs = c.objs.filter(o => !o.ent);
  const e = Gm.spawnMob('makerclerk', 0, 23, { r: .5, seed: 7 }); e.farWho = -1; e.hp = e.hpMax = 9999; c.clerk = { kind: 'touch', id: c.id + '_clerk', x: e.x, y: e.y, z: e.z, r: 2.5, name: 'The Clerk', verb: 'Talk', title: 'minds the book', act: () => clerkCard(), ent: e }; c.objs.push(c.clerk); }
// ---------- what the book says about you ----------
const NAMES = { north: 'The Salt Coast', west: 'The Red Reach', south: 'The Thornwild', east: 'The Cinderlands' };
function bookOnYou() { const fs = FS(), out = [`You are down as: one wayfarer, ${esc(S.name || 'name not given')}, on foot, first seen in the Vale. Under remarks it says "keeps turning up."`];
  for (const k in NAMES) out.push(DONE[k]() ? `${NAMES[k]}: returned in fair order. By you, it says.` : fallen(k) ? `${NAMES[k]}: lost. It has your name beside it. I did not write that. The machine did.` : `${NAMES[k]}: outstanding.`);
  const ls = Object.values(fs.lands || {}), nd = ls.filter(l => l.done).length, ng = ls.filter(l => l.guild).length; out.push(`Far lands walked: ${ls.length}. Put right: ${nd}. Societies founded: ${ng}${ng ? '. The machines count those as furniture' : ''}.`);
  if (fs.worldRav) out.push('The whole world is entered under one ravage, in your hand. It made the adding up much quicker. I am told that is not the point.'); else if (fs.rav?.id) out.push('You are also entered as staff of a ravage. I have put a small question mark.');
  if (S.world.thread?.die || S.world.thread?.letter || S.world.thread?.engine) out.push('And you have been reading our mail. The die, the letter, the engine under the Reach. All three were ours first. Nobody asked.');
  return out; }
const TOPICS = [
  ['Who made the machines?', ['The makers. That is what the word means.', 'They made the machines to count the world, and they made me to mind the book. They did not make the world. They were firm about that. They only signed for it.']],
  ['Where are the makers?', ['Out.', 'They left a note. It says back soon. I have read it every morning for about nine thousand years, in case it has changed.']],
  ['What is being counted?', ['Everything. This world is on loan, and the makers mean to hand it back as they found it. So: a machine under every land, counting.', 'Then your summoners dug down and asked the machines for the dead. A counting-machine cannot tell a request from an entry. It gave. The book has not balanced since, and the difference has been walking about your coast in armour.']],
  ['Why do you look like that?', ['I am built to look like the customer. It puts people at ease.', 'It is not working. I can see that.']],
];
function clerkCard(sel) { const m = MS(), c = G.cell; let body = '', acts = { x: () => close() }; const row = (a, t, sm) => `<div class="row" data-a="${a}"><span class="n">${esc(t)}${sm ? `<small>${esc(sm)}</small>` : ''}</span></div>`;
  if (sel === 'you') body = bookOnYou().map(t => `<p>${t}</p>`).join(''); else if (sel != null) body = TOPICS[sel][1].map(t => `<p>${esc(t)}</p>`).join('');
  else if (m.st >= 100) body = `<p>The book balances. I have nothing to do. It is dreadful.</p><p class="dim">${esc(m.end === 'fronts' ? 'The ravages are three lands poorer each and still do not know why.' : m.end === 'coin' ? 'You were paid. I rounded down. Makers\' rule.' : 'You have the makers\' heading. I hope you find something to sail it in.')}</p>`;
  else if (m.st === 40) body = `<p>The Auditor is in pieces and the book balances, for the first time since the summoners. Thank you. I mean that as far as I am built to.</p><p>I am allowed one correction on a customer's behalf. Choose.</p>`;
  else if (m.st === 30) body = `<p>All three tallies are shut. The Auditor has noticed. It is at the First Machine now, looking for whoever has been touching the book.</p><p>That is you. I would not go, but you will have to.</p>`;
  else if (m.st === 20) body = `<p>${m.halls.filter(Boolean).length} of three shut. ${esc(HALLS.filter((h, i) => !m.halls[i]).map(h => h.name[0].toUpperCase() + h.name.slice(1)).join(', '))} still open. The stone is out in front of each hall. The keepers will object.</p>`;
  else body = `<p>A customer. We have not had one since the sea was new. Wipe your feet. On what, I do not know. It is all ledger.</p><p class="dim">The Clerk looks a little like you, and is plainly not.</p>`;
  body += '<div class="rows" style="margin-top:8px">';
  if (sel != null) body += row('back', 'Something else.');
  else { if (m.st === 40) body += row('fronts', 'Strike off what the ravages have taken', 'Every front in the world is set back three lands.') + row('coin', 'Pay me what the world owes me', '2,500 coin.') + row('ask', 'Tell me where the makers went', 'No coin. A heading.');
    if (m.st === 10) body += row('task', 'Can the count be put right?');
    TOPICS.forEach((t, i) => { body += row('t' + i, t[0]); }); body += row('you', 'What does the book say about me?'); }
  body += row('x', 'Goodbye.') + '</div>';
  TOPICS.forEach((t, i) => { acts['t' + i] = () => { close(); clerkCard(i); }; }); acts.you = () => { close(); clerkCard('you'); }; acts.back = () => { close(); clerkCard(); };
  acts.task = () => { close(); m.st = 20; Q.set('makers', 20); X.sfx?.('quest'); X.toast?.('Three tallies were left open when the lending started: Lent, Returned, Outstanding. Each hall has a stone with four lines on it. Cut the fifth.', 'quest'); R.journal('The Clerk says the makers\' book has not balanced since the summoners borrowed from the machines. Three tallies stand open, one at each hall on the rim. Each wants a fifth line cut. The keepers will object.'); };
  const end = (how, say) => { close(); m.st = 100; m.end = how; m.day = dayOf(); const ls = FS().lands[makersId()]; if (ls) ls.done = dayOf(); Q.set('makers', 100); S.stats.makersDone = 1; X.sfx?.('quest'); X.toast?.(say, 'quest'); R.journal(`The makers' book balances. ${say}`); R.save?.(); };
  acts.fronts = () => { const fr = FS().fronts || {}; let k = 0; for (const d in fr) if (fr[d]) { fr[d].held = (fr[d].held || 0) + 3; k++; } if (!k) S.gold += 800; end('fronts', k ? `The Clerk rules ${k === 1 ? 'a line' : k + ' lines'} through a page. Each ravage is three lands poorer and does not know why.` : 'The Clerk looks. There are no ravages on the books. It notes that you asked, and pays 800 coin for the thought.'); };
  acts.coin = () => { S.gold += 2500; X.sfx?.('coin'); end('coin', 'It comes to 2,500 coin. The Clerk rounded down. The makers always rounded down.'); };
  acts.ask = () => { S.world.flags.makersHeading = 1; end('ask', 'The Clerk says: up. There was another one that wanted counting, further out, and this one would keep. It gives you their heading. It does not have a way to follow it. Neither do you, yet.'); };
  const k = card({ title: 'The Clerk', sub: 'Minds the book', cls: 'sm', body }); bind(k, acts); open(k, { name: 'makerclerk' }); X.sfx?.('ui'); }
// ---------- the three tallies and the Auditor ----------
const tough = (e, hpK, dmgK) => { const p = G.player; e.hostilePC = true; e.ai.tgt = p; e.hp = e.hpMax = Math.round(e.hpMax * hpK); e.dmgK = dmgK; e.lvl = G.cell.makers.level; return e; };
function strike(c, i) { const m = MS(), h = HALLS[i]; if (m.halls[i]) { X.toast?.('Five lines. Shut.', ''); return; } if (m.st < 20) { X.toast?.('A stone with four lines cut in it, waiting for a fifth. It has been waiting some time.', 'quest'); return; }
  if (!m.clear[i]) { X.toast?.(c.mwave ? 'Not while they are still counting you.' : 'The keepers come out of the hall first.', 'warn'); return; }
  m.halls[i] = 1; X.sfx?.('quest'); X.toast?.(h.strike, 'quest'); if (m.halls.every(Boolean)) { m.st = 30; Q.set('makers', 30); X.toast?.('All three are shut. Something very large has started walking to the middle.', 'warn'); R.journal('I shut the three open tallies. The Auditor has gone to the First Machine to see who has been touching the book.'); } R.save?.(); }
function tick(c, dt) { const m = MS(), p = G.player;
  if (m.st === 20 && !c.mwave) for (let i = 0; i < 3; i++) { const h = HALLS[i]; if (m.halls[i] || m.clear[i] || Math.hypot(p.x - h.sx, p.z - h.sz) > 16) continue; const ents = []; for (let k = 0; k < 5; k++) { const a = h.a + (k - 2) * .07, d = RIM - 15 - (k % 2) * 3; ents.push(tough(Gm.spawnMob(k < 3 ? 'tallykeeper' : 'sumreader', Math.sin(a) * d, Math.cos(a) * d, {}), 3, 3)); } c.mwave = { i, ents }; X.toast?.(`The keepers of ${h.name}. They object.`, 'warn'); X.sfx?.('alarm'); break; }
  if (c.mwave && c.mwave.ents.every(e => e.dead || e.gone)) { m.clear[c.mwave.i] = 1; c.mwave = null; X.toast?.('Quiet. The stone is yours to cut.', 'quest'); X.sfx?.('quest'); }
  if (m.st === 30 && !c.maud && Math.hypot(p.x, p.z) < 18.5) { const b = tough(Gm.spawnMob('auditor', 0, 11, {}), 4, 3); b.farBoss = 1; const ents = [b]; for (const sx of [-6, 6]) ents.push(tough(Gm.spawnMob('tallykeeper', sx, 13, {}), 3, 3)); c.maud = { ents, boss: b }; Gm.bark?.(b, 'WHO HAS BEEN IN THE BOOK.'); X.toast?.('The Auditor.', 'warn'); X.sfx?.('alarm'); }
  if (c.maud && c.maud.boss.dead) { c.maud = null; m.st = 40; Q.set('makers', 40); X.toast?.('The Auditor comes apart into a great many small weights. The Clerk will want to know.', 'quest'); X.sfx?.('quest'); R.journal('The Auditor is down. The Clerk, by the desk south of the First Machine, will want to know.'); R.save?.(); } }
QD.makers = { name: 'The Makers\' Count', far: 1, mark: () => { const c = G.cell; if (!c?.makers) return null; const m = MS(); if (m.st === 20) { const i = m.halls.findIndex(v => !v); return i < 0 ? null : { x: HALLS[i].sx, z: HALLS[i].sz }; } if (m.st === 30) return { x: 0, z: 9 }; return c.clerk ? { x: c.clerk.x, z: c.clerk.z } : { x: 0, z: 23 }; }, stages: {
  10: 'The far side of the world. Nobody is in. Somebody is at a desk, south of the great machine in the middle.',
  20: 'Three tallies stand open, one in front of each hall on the rim. Deal with the keepers, then cut the fifth line.',
  30: 'The tallies are shut. The Auditor is at the First Machine, in the middle.',
  40: 'The Auditor is down. Back to the Clerk.',
  100: 'The makers\' book balances. The makers are still out.' } };
// ---------- getting there, and away ----------
function fade(text, fn) { const f = document.getElementById('fade'); if (f) { f.textContent = text; f.classList.remove('out'); } setTimeout(() => { try { fn(); } finally { setTimeout(() => f?.classList.add('out'), 350); } }, 60); }
function go(from) { const id = makersId(), e = HALF - 9, at = from === 'east' ? { x: -e, z: 0, yaw: Math.PI / 2 } : from === 'west' ? { x: e, z: 0, yaw: -Math.PI / 2 } : from === 'south' ? { x: 0, z: -e, yaw: 0 } : from === 'north' ? { x: 0, z: e, yaw: Math.PI } : { x: 0, z: 38, yaw: Math.PI };
  const first = !FS().lands[id]; fade('The Tally Ground', () => { const hs = G.cells.vale?.spots.saltquay || { x: 0, z: 20 }; Gm.enterCell(id, { ...at, back: { x: hs.x, z: hs.z + 6, yaw: 0 } }); G.camPitch = .32; if (!FS().lands[id]) FS().lands[id] = { q: 0, ph: 0, found: dayOf() }; FS().cur = id; const m = MS(); if (m.st < 10) { m.st = 10; Q.set('makers', 10); } if (m.st < 100) S.track = 'makers'; R.save?.();
    X.toast?.(first ? 'The Tally Ground, on the far side of the world. Nobody lives here. Something is still at work.' : 'The Tally Ground', 'quest'); if (first) { S.stats.farFound = (S.stats.farFound || 0) + 1; R.journal('I came to the far side of the world. The ground is ruled like a ledger. In the middle a machine the size of a keep is counting, in a ring of tally posts: the mark on the Bonewright\'s die, full size.'); X.hint?.('makers', 'The makers\' ground', 'The hardest place in the world. The desk south of the middle has somebody at it. The stones in the ring can be read. Walk off any edge to leave; the waystone by the desk takes you home.'); } }); return true; }
{ const g0 = X.farGo; X.farGo = (gx, gy, from) => isMakers(gx, gy) ? go(from) : g0?.(gx, gy, from); }
function wayCard() { const id = makersId(), found = Object.keys(FS().lands).filter(k => k !== id); let b = `<div class="rows"><div class="row" data-a="home"><span class="n">Home: the four lands<small>The long way, done quickly</small></span></div>`; for (const k of found.slice(0, 14)) { const mm = /^far_(\d+)_(\d+)$/.exec(k); if (!mm) continue; const L = F.landAt(seedOf(), +mm[1], +mm[2], sizeOf()); b += `<div class="row" data-a="go" data-id="${mm[1]},${mm[2]}"><span class="n">${esc(L.name[0].toUpperCase() + L.name.slice(1))}<small>${esc(L.town)}</small></span></div>`; } b += `<div class="row" data-a="x"><span class="n">Stay</span></div></div>`;
  const k = card({ title: 'Waystone', sub: 'Not in the inventory. Somebody else put it here.', cls: 'sm', body: b }); bind(k, { home: () => { close(); X.farHome?.('north'); }, go: d => { close(); const [x, y] = d.id.split(',').map(Number); X.farGo(x, y); }, x: () => close() }); open(k, { name: 'makerway' }); }
// the reader: the far side has no story to read ahead of time
{ const p0 = X.farPeek; X.farPeek = at => { if (!at || !isMakers(at[0], at[1])) return p0?.(at); close(); const m = MS(), k = card({ title: 'The Tally Ground', sub: 'Opposite the Vale', cls: 'sm', body: `<p>Where the counting-machines were made. Nobody has a rumour about it. That is the rumour.</p><p class="dim">Not made from your seed. It is the same in every world, and the hardest place in any of them.${m.st >= 100 ? ' The book there balances, thanks to you.' : m.st >= 10 ? ' You have stood there.' : ''}</p><div class="rows" style="margin-top:8px"><div class="row" data-a="gonow"><span class="n">Go there now<small>For trying things out. The proper way is to walk: it is as far from home as there is.</small></span></div><div class="row" data-a="back"><span class="n">Back to the list</span></div></div>` }); bind(k, { gonow: () => { close(); go(); }, back: () => p0?.() }); open(k, { name: 'far' }); }; }
// ---------- every frame on the makers' ground ----------
{ const t0 = X.questTick; let tE = 0; X.questTick = dt => { t0?.(dt); const c = G.cell, p = G.player; if (!c?.makers || !p) return; if (env.sky) { env.sky.visible = true; if (env.clouds) env.clouds.visible = true; }
  if (c.clerk) { const o = c.clerk; o.x = o.ent.x; o.z = o.ent.z; o.y = o.ent.y; } if (!c.camOk) { c.camOk = 1; G.camPitch = .34; }
  if ((tE -= dt) > 0 || G.menu || p.dead) return; tE = .4; tick(c, dt); const h = HALF - 3, L = c.makers; let dx = 0, dy = 0, from = null; if (p.x > h) { dx = 1; from = 'east'; } else if (p.x < -h) { dx = -1; from = 'west'; } else if (p.z > h) { dy = 1; from = 'south'; } else if (p.z < -h) { dy = -1; from = 'north'; } if (!from) return;
  if (G.threat || G.combatT > 0) { p.x = Math.max(-h, Math.min(h, p.x)); p.z = Math.max(-h, Math.min(h, p.z)); X.toast?.('Not with something after you.', 'warn', 'faredge'); return; } X.farGo(L.gx + dx, L.gy + dy, from); }; }
X.farMakersTest = { mark: () => QD.makers.mark(), MS, HALLS, STONES, build, go, clerkCard, strike, tick, bookOnYou, makersId, isMakers };
