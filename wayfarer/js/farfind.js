// Wayfarer: a secret, once told, is real (Build 12.1). Rod (11 December): "a secret, once told, should put something
// real at that place." In every far land one person in the square keeps a secret about one place (farsay.js). Once
// they tell it, the thing they told you about is out there: the grave, the chest, the hut, the bones, the hidden way.
// The compass points to it, and you can go and find it. Each of the fourteen secrets has its own find.
// Written straight.
import * as THREE from './three.js';
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import { GB } from './geo.js';
import { put } from './props.js';
import { raise } from './farart.js';
import { M } from './toon.js';
import { card, bind, open, close } from './ui.js';
import { trickOf, fillS } from './farsay.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// one per secret in farsay.js SECRET, in the same order. shape: what stands there. gold: coin found (times the land's
// level), item: something found. leave: you can choose to leave it as it is.
export const FINDS = [
  { name: 'A Small Grave', shape: 'grave', see: 'Under a flat stone, the small bones of a child, and a wooden whistle worn smooth. Nobody ever came to look for them here.', take: 'You cover the bones again and lay the stone back. The whistle you keep, so that somebody has it.', item: 'g_songs' },
  { name: 'A Cairn of Loose Stones', shape: 'cairn', see: 'Under the stones, a body three winters old. A silver ring is still on one hand, with a name cut inside it.', take: 'You take the ring. Somebody in {T} will know the name.', item: 'j_ring_silver' },
  { name: 'A Buried Chest', shape: 'chest', see: 'A chest under the turf, bound in iron. Inside, wrapped in oilcloth, are letters under the seal of {R}, and coin.', take: 'You take the coin and read the letters. They are orders, and they are not the kind a ruler signs in daylight.', gold: 6 },
  { name: 'A Grave Under Another Name', shape: 'grave', see: 'The stone names somebody else. There are flowers on it, and they are not old. Somebody still comes here.', take: 'You leave the flowers as they were.' },
  { name: 'A Gap Behind a Fallen Slab', shape: 'slab', see: 'A gap just wide enough to squeeze through, with a cold draught coming out of it. The edges are worn smooth by somebody\'s shoulders. Inside the mouth of it, a bundle: rope, a lamp, and a purse.', take: 'You take the purse and leave the rope and the lamp for whoever uses this way.', gold: 3 },
  { name: 'Five Dead in a Cleft', shape: 'bones', see: 'Five sets of bones in the cleft, still in their gear. Their packs were never emptied. One of them still has a hand round a stone the colour of wine.', take: 'You take what they carried. They have no more use for it.', gold: 5, item: 'gem_garnet' },
  { name: 'A Bundle Wrapped in Rotten Cloth', shape: 'chest', see: 'Under a stone, wrapped in cloth gone black with damp: a censer and a bowl of beaten silver, marked for the temple of {G}.', take: 'You take the silver. Whether it goes back to the temple is up to you.', item: 'o_silver', gold: 2 },
  { name: 'The Offering Stone', shape: 'altar', see: 'A flat stone, swept clean, with grain and salt laid on it, fresh. The tracks round it are not any animal you know, and they are large.', take: 'You leave the grain and the salt where they are. Something comes for them.', warn: 1 },
  { name: 'What the Fire Left', shape: 'burnt', see: 'Burnt timbers, and under them a tinderbox and a flask that still smells of lamp oil. There are letters scratched into the flask.', take: 'You take the flask. The letters on it are somebody\'s in {T}.', item: 'g_ink' },
  { name: 'A Ring of Standing Stones', shape: 'stones', see: 'Nothing here but stones, and quiet. Then, low, from nowhere you can find, somebody says your name.', take: 'You do not wait to hear it a second time.', warn: 1 },
  { name: 'A Mound With Flowers', shape: 'grave', see: 'A low mound with wildflowers planted along it in a row, and kept. There is no name, and no stone.', take: 'You leave it as it is.' },
  { name: 'A Ring of Logs', shape: 'logs', see: 'A ring of logs round an old fire, and under one of them a tin box. In it, a ledger: names, sums and dates, and some of the names are from {T}.', take: 'You take the ledger and the coin that was with it.', gold: 4, item: 'g_tales' },
  { name: 'A Hut Under the Turf', shape: 'hut', see: 'A hut dug into the bank and roofed with turf, so that you could walk past it and never know. Inside: a bed, a pot, dried food, and nothing else.', take: 'You rest a while and leave it exactly as you found it.', rest: 1 },
  { name: 'Old Marks in the Rock', shape: 'marks', see: 'Great gouges in the rock, old and weathered, made long before the trouble started. Whatever made them is the same thing behind the trouble now. It was here first.', take: 'You look at them long enough to know their shape again if you see it.', speech: 0 },
];
const FS = () => S.world.far || {};
const LSo = id => FS().lands?.[id];
// where the find is: beside the place's sign, on the side away from the road
function spotOf(c) { const L = c.far, T = trickOf(L), i = T.secretKey === 'deep' ? 5 : +T.secretKey.slice(1), s = L.spots?.[i]; if (!s) return null; const a = Math.atan2(s.x, s.z) + .9, x = s.x + Math.sin(a) * 6, z = s.z + Math.cos(a) * 6; return { x, z, i }; }
function shape(g, k) { const st = 0x7a766c, wd = 0x6a4a2a;
  if (k === 'grave') { g.box(1.6, .3, .8, { p: [0, .15, 0], col: [0x5a5040, 0x7a6a50] }); g.box(.7, .9, .18, { p: [0, .6, -.45], col: [0x8a8a90, 0xb0b0b8] }); for (let i = 0; i < 4; i++) g.ico(.1, 0, { p: [-.6 + i * .4, .36, .2], col: [0xe0c040, 0xd07080, 0xf0f0f0, 0x9070d0][i] }); }
  else if (k === 'cairn') { g.ico(.7, 0, { p: [0, .35, 0], col: st }); g.ico(.5, 0, { p: [.1, .9, 0], col: 0x8a867c }); g.ico(.3, 0, { p: [0, 1.3, .05], col: 0x9a968c }); }
  else if (k === 'chest') { g.box(1.1, .6, .7, { p: [0, .3, 0], col: [0x6a4a2a, 0x8a6a40] }); g.box(1.14, .08, .74, { p: [0, .62, 0], col: 0x3a3a40 }); g.box(.16, .2, .05, { p: [0, .45, .37], col: 0xc0a040 }); }
  else if (k === 'slab') { g.box(2.6, 1.8, .5, { p: [0, .9, 0], r: [0, 0, .35], col: [0x5a5a60, 0x8a8a90] }); g.box(.6, 1, .1, { p: [.6, .5, .3], col: 0x08080c }); }
  else if (k === 'bones') { for (let i = 0; i < 5; i++) { g.ico(.16, 0, { p: [-.8 + i * .4, .16, (i % 2) * .3], col: 0xe8e0c8 }); g.box(.5, .06, .06, { p: [-.7 + i * .4, .05, .4 - (i % 2) * .5], r: [0, i, 0], col: 0xd8d0b8 }); } g.box(.5, .3, .3, { p: [.9, .15, -.3], col: 0x5a4a30 }); }
  else if (k === 'altar') { g.box(1.4, .5, 1, { p: [0, .25, 0], col: [0x6a6a70, 0x9a9aa0] }); g.ico(.12, 0, { p: [-.3, .56, 0], col: 0xd8c890 }); g.ico(.1, 0, { p: [.3, .56, .1], col: 0xf8f8f8 }); }
  else if (k === 'burnt') { for (let i = 0; i < 4; i++) g.box(1.8, .2, .2, { p: [0, .1 + i * .05, -.4 + i * .3], r: [0, .3 * i - .4, 0], col: 0x1a1612 }); g.cyl(.08, .08, .3, 6, { p: [.3, .25, .2], col: 0x8a8a90 }); }
  else if (k === 'stones') { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.box(.4, 1.3, .3, { p: [Math.sin(a) * 1.6, .65, Math.cos(a) * 1.6], r: [0, a, 0], col: [0x5a5a60, 0x8a8a90] }); } }
  else if (k === 'logs') { for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; g.cyl(.18, .18, 1.6, 6, { p: [Math.sin(a) * 1.3, .18, Math.cos(a) * 1.3], r: [Math.PI / 2, a, 0], col: wd }); } g.ico(.3, 0, { p: [0, .1, 0], col: 0x2a2420 }); g.box(.3, .15, .2, { p: [1.3, .4, 0], col: 0x9a9aa0 }); }
  else if (k === 'hut') { g.box(2.4, 1.2, 2, { p: [0, .6, 0], col: [0x4a5a30, 0x6a7a40] }); g.box(.6, .9, .1, { p: [0, .45, 1.01], col: 0x2a1a10 }); }
  else if (k === 'marks') { g.box(3, 2, .6, { p: [0, 1, 0], col: [0x5a5a60, 0x8a8a90] }); for (let i = 0; i < 3; i++) g.box(.12, 1.4, .05, { p: [-.5 + i * .5, 1.1, .32], r: [0, 0, .3], col: 0x1a1a20 }); }
  g.cyl(.05, .05, 2.2, 4, { p: [1.4, 1.1, .6], col: wd }); g.box(.5, .3, .02, { p: [1.65, 1.95, .6], col: 0xa03028 }); }
function findCard(c, f) { const L = c.far, s = LSo(c.id), T = trickOf(L), tk = s.trick, first = !tk.found, x = t => fillS(t, L, null);
  let body = `<p>${esc(x(f.see))}</p>`;
  if (first) { tk.found = dayOf(); body += `<p class="dim">${esc(x(f.take))}</p>`; const n = (f.gold || 0) * Math.max(3, L.level || 3); if (n) { S.gold += n; X.sfx?.('coin'); body += `<p class="dim">${n} coin.</p>`; } if (f.item) R.addItem?.(f.item, 1);
    if (f.rest) { const p = G.player; if (p) { p.hp = R.maxHp(); p.mp = R.maxMp(); p.st = R.maxSt?.() ?? p.st; } } if (f.warn) X.sfx?.('alarm'); R.gain?.('speech', 2);
    R.journal?.(`At ${L.spots?.[spotOf(c)?.i]?.name || 'the place'} in ${L.name} I found what ${L.folkNames[T.secret].name} told me about: ${x(f.name).toLowerCase()}.`); S.stats.farSecretsFound = (S.stats.farSecretsFound || 0) + 1; }
  else body += `<p class="dim">You have been here before. It is as you left it.</p>`;
  const k = card({ title: esc(x(f.name)), cls: 'sm', body: body + `<div class="rows" style="margin-top:8px"><div class="row" data-a="x"><span class="n">Step back</span></div></div>` }); bind(k, { x: () => close() }); open(k, { name: 'farfind' }); }
// put the find in the cell once the secret is told
function place(c) { if (!c?.far || c.findOn) return; const s = LSo(c.id); if (!s?.trick?.told) return; const at = spotOf(c); if (!at) return; const T = trickOf(c.far), f = FINDS[T.story % FINDS.length], y = c.hgt(at.x, at.z);
  raise(c, () => { const g = new GB(); if (put(g, 'ff_' + f.shape)) put(g, 'ff_flag', { p: [1.5, 0, .7] }); else shape(g, f.shape); const m = g.mesh(M.world); m.position.set(at.x, y, at.z); m.rotation.y = Math.atan2(-at.x, -at.z); return m; }); c.col?.add?.({ x: at.x, z: at.z, r: .9, low: true });
  c.objs.push({ kind: 'touch', id: `${c.id}_find`, x: at.x, y, z: at.z, r: 2.6, name: fillS(f.name, c.far, null), verb: 'Look', act: () => findCard(c, f) }); c.findOn = 1; }
// told just now: the compass points to it
X.farSecretTold = c => { place(c); const at = spotOf(c); if (!at) return; const T = trickOf(c.far), f = FINDS[T.story % FINDS.length], nm = c.far.spots[at.i]?.name || 'the place';
  S.world.dirTo = { name: `${fillS(f.name, c.far, null)} at ${nm}`, x: at.x, z: at.z, day: dayOf(), cell: c.id }; S.track = 'dirto'; setTimeout(() => X.toast?.(`If it is true, it is out at ${nm}. The compass is following the way.`, 'quest'), 400); };
// each visit: build it if the secret was told on an earlier day
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const c = G.cell; if (c?.far && !c.findOn) place(c); }; }
X.farFindTest = { FINDS, spotOf, place, findCard };
