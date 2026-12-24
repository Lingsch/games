import {plinth} from './relief.js';
// Wayfarer: societies you found on the frontier (Build 8.6). In any far land you have settled, or held against a
// front, a founding stone stands by the square. Three people there each have something they would build with your
// coin: a watch-fort, a trading house, a temple, a lodge... one to a land. What a society does for you:
//   holds the front: a ravage cannot take a land with a society in good order. It stays "afraid", not ruined.
//   pays you: coin for every day since you last called, up to thirty days.
//   fights for you: once a day, three of its people come when you call, anywhere in that land.
//   a home: rest there (healed, eight hours on), and its land is always on the waystones.
// It needs you every thirty days. After that it is "in trouble" (each kind has its own), stops holding the front and
// stops paying until you deal with what is wrong: four of somebody, at the hall door.
import { G, S, X, dayOf, TAU } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { put } from './props.js';
import { raise } from './farart.js';
import { MOBS } from './data.js';
import { card, bind, open, close } from './ui.js';
import * as F from './farscript.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1);
const FS = () => S.world.far || (S.world.far = { lands: {} });
const LSt = id => FS().lands[id] || (FS().lands[id] = { q: 0, ph: 0, found: dayOf() });
const PLOT = { x: 31, z: 12, yaw: -Math.PI / 2 }, plotOf = c => { const q = c.plan?.guild; return q ? { x: q.x, z: q.z, yaw: q.yaw, at: q.at } : { ...PLOT, at: { x: PLOT.x - 4.4, z: PLOT.z } }; }, STONE = { x: 9, z: 9 };
export const guildOk = s => !!s?.guild && dayOf() - (s.guild.seen || 0) <= (/^temple/.test(s.guild.kind) || s.guild.ord === 'faith' ? 60 : 30);
X.farGuildOk = id => guildOk(FS().lands[id]);
const cost = L => 250 + L.level * 15, offers = L => { const h = X.fellowOffer?.(L); return h ? [...F.guildsFor(L), h] : F.guildsFor(L); };
function hall(c) { if (c.hallMesh) return; const s = LSt(c.id); if (!s.guild) return; const Q = plotOf(c), y = c.hgt(Q.x, Q.z); raise(c, () => { const g = new GB(); plinth(g,c.far.zone,Q.x,Q.z,Q.yaw,9,7,y,c.hgt); g.push(Q.x, y, Q.z, Q.yaw); if (!put(g, 'fl_hall', { t: [0xe0d4b8, 0xa84a30] })) { g.box(9, 4.2, 7, { p: [0, 2.1, 0], col: [0x8a6a48, 0xc8a878] }); g.cone(7.4, 3, 4, { p: [0, 5.7, 0], r: [0, Math.PI / 4, 0], col: [0x6a2a1a, 0xa84a30] }); g.box(1.6, 2.6, .2, { p: [0, 1.3, 3.55], col: 0x3a2418 }); g.cyl(.1, .1, 4, 5, { p: [3.6, 6.4, 3], col: 0x5a4028 }); g.box(1.6, 1, .04, { p: [4.4, 7.8, 3], col: [0xe8a61c, 0xffd45a] }); for (const sx of [-3, 3]) g.sph(.16, 5, 4, { p: [sx, 2.6, 3.6], col: 0xffd070, glow: 2 }); } g.pop(); return g.mesh(M.worldIn); }, m => { c.hallMesh = m; });
  c.col.add({ x: Q.x, z: Q.z, hw: 4.5, hd: 3.5, yaw: Q.yaw }); c.objs.push({ kind: 'touch', id: c.id + '_hall', x: Q.at.x, y, z: Q.at.z, r: 2.6, name: cap(s.guild.kind), verb: 'Go in', act: () => X.fellowHall ? X.fellowHall(c) : hallCard(c) }); }
function stone(c) { if (c.fstone) return; c.fstone = 1; const y = c.hgt(STONE.x, STONE.z); raise(c, () => { const g = new GB(); g.push(STONE.x, y, STONE.z); if (!put(g, 'fl_found', { ry: .3 })) { g.box(1.1, 1.3, .5, { p: [0, .65, 0], r: [0, .3, 0], col: [0x7a766c, 0xb8b4a8] }); g.box(.7, .5, .06, { p: [.08, .8, .27], r: [0, .3, 0], col: 0xe8a61c }); } g.pop(); return g.mesh(M.worldIn); }); c.objs.push({ kind: 'touch', id: c.id + '_fstone', x: STONE.x, y, z: STONE.z + .9, r: 2.2, name: 'Founding Stone', verb: 'Read', act: () => foundCard(c) }); }
function foundCard(c) { const L = c.far, s = LSt(c.id), may = !!s.done || !!s.held; let b;
  if (s.guild) b = `<p>${esc(cap(s.guild.kind))}, founded by you on day ${s.guild.day}. The hall is ${['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][((Math.round(Math.atan2(plotOf(c).x, -plotOf(c).z) / (Math.PI / 4)) % 8) + 8) % 8]} of the square.</p>`;
  else if (!may) b = `<p>"Here a friend of ${esc(L.town)} may build." Nobody builds for a stranger. Settle the trouble here, or hold the town against a front, first.</p>`;
  else { const Gs = offers(L), cst = cost(L); b = `<p class="dim">One society to a land. It holds the front here, pays you, lends you fighters and gives you a bed. It needs a visit every thirty days. Cost: ${cst} coin.</p><div class="rows">${Gs.map((g, i) => `<div class="pick" data-a="found" data-id="${i}"><h3>${esc(cap(g.kind))} <span class="dim">· ${esc(g.founder)}</span></h3><p>${esc(g.pitch)}</p><p class="dim">${esc(g.gives)}</p></div>`).join('')}</div>`; }
  b += `<div class="rows" style="margin-top:8px"><div class="row" data-a="x"><span class="n">Step back</span></div></div>`; const k = card({ title: 'Founding Stone', sub: esc(L.town), cls: 'sm', body: b });
  bind(k, { x: () => close(), found: d => { const Gs = offers(L), g = Gs[+d.id], cst = cost(L); if (S.gold < cst) { X.toast?.(`It wants ${cst} coin. You have ${S.gold}.`, 'warn'); return; } close(); S.gold -= cst; s.guild = { i: +d.id, kind: g.kind, founder: g.founder, gives: g.gives, trouble: g.trouble, day: dayOf(), seen: dayOf(), paid: dayOf(), called: 0, ...(g.ord ? { ord: g.ord } : {}) }; hall(c); S.stats.farGuilds = (S.stats.farGuilds || 0) + 1; X.sfx?.('quest'); X.toast?.(`${cap(g.kind)} founded in ${L.town}. ${g.gives}`, 'quest'); R.journal(`I founded ${g.kind.replace(/^A |^An /i, m => m.toLowerCase())} in ${L.town}, with ${g.founder}. It will want a visit every thirty days.`); } }); open(k, { name: 'farfound' }); }
function hallCard(c) { const L = c.far, s = LSt(c.id), gd = s.guild, today = dayOf(), late = today - gd.seen > 30, owed = Math.min(30, today - gd.paid) * (4 + Math.round(L.level / 3)); let b = `<p><b>${esc(gd.founder)}:</b> ${esc(late || gd.fix ? gd.trouble : `All in order. ${gd.gives}`)}</p><div class="rows" style="margin-top:8px">`;
  if (late || gd.fix) b += `<div class="row" data-a="fix"><span class="n">Deal with it<small>Four of them, at the door.</small></span></div>`; else { b += `<div class="row" data-a="pay"><span class="n">Take what is owed<small>${owed} coin</small></span></div><div class="row" data-a="call"><span class="n">Call three of them out${gd.called === today ? '<small>They have been out today.</small>' : '<small>They fight beside you in this land until dark.</small>'}</span></div><div class="row" data-a="rest"><span class="n">Rest here<small>Healed, eight hours on.</small></span></div>`; }
  b += `<div class="row" data-a="x"><span class="n">Go</span></div></div>`; const k = card({ title: esc(cap(gd.kind)), sub: esc(`${L.town} · yours since day ${gd.day}`), cls: 'sm', body: b });
  bind(k, { x: () => close(), pay: () => { close(); gd.seen = today; if (owed > 0) { S.gold += owed; gd.paid = today; X.sfx?.('coin'); X.toast?.(`${owed} coin.`, 'quest'); } else X.toast?.('There is nothing for you yet. Come back tomorrow.', ''); },
    rest: () => { close(); gd.seen = today; const p = G.player; p.hp = R.maxHp(); p.mp = R.maxMp(); p.st = R.maxSt(); S.clock += 480; X.toast?.('You sleep under your own roof.', 'quest'); R.save?.(); },
    call: () => { close(); gd.seen = today; if (gd.called === today) { X.toast?.('They have been out once today already.', 'warn'); return; } gd.called = today; const p = G.player, mk = MOBS.giltshield ? ['giltshield', 'bandit', 'banditbow'] : ['bandit']; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, e = Gm.spawnMob(mk[i % mk.length], p.x + Math.sin(a) * 2.5, p.z + Math.cos(a) * 2.5, { team: 'summon' }); e.team = 'summon'; e.follower = 1; e.name = `${L.town} Levy`; e.hostilePC = false; e.hp = e.hpMax = Math.round(e.hpMax * (1 + L.level * .05)); e.dmgK = 1 + L.level * .03; e.owner = p; } X.toast?.('Three of your people fall in behind you.', 'quest'); X.sfx?.('quest'); },
    fix: () => { close(); brawl(c); } }); open(k, { name: 'farhall' }); }
// whoever is behind it, at the hall door
export function brawl(c) { const L = c.far, gd = LSt(c.id).guild; if (!gd) return; const p = G.player, pool = ['bandit', 'cultist', 'rat'].filter(m => MOBS[m]), ents = []; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, e = Gm.spawnMob(pool[i % pool.length], plotOf(c).at.x + Math.sin(a) * 4, plotOf(c).at.z + Math.cos(a) * 4, {}); e.hostilePC = true; e.ai.tgt = p; e.hp = e.hpMax = Math.round(e.hpMax * (1 + L.level * .04)); e.dmgK = 1 + L.level * .03; ents.push(e); } gd.fix = 1; c.gfix = ents; X.toast?.('That was what had been wrong.', 'warn'); X.sfx?.('alarm'); }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const c = G.cell; if (!c?.far || !G.player) return; if (c.guildSeen !== c.entered) { c.guildSeen = c.entered; c.gfix = null; stone(c); hall(c); }
  if (c.gfix && c.gfix.every(e => e.dead)) { c.gfix = null; const s = LSt(c.id); s.guild.fix = 0; s.guild.seen = dayOf(); s.guild.paid = dayOf(); if (X.fellowWon) X.fellowWon(c, s.guild); else { X.toast?.(`${cap(s.guild.kind)} is in order again, and holding.`, 'quest'); X.sfx?.('quest'); } } }; }
X.farGuildTest = { foundCard, hallCard, guildOk, cost, PLOT, STONE, plotOf, brawl, offers };
