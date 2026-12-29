// Wayfarer: the ravages in the Far Lands (Build 8.2). When one of the first four lands falls, its ruin sets out across
// the planet in that direction, one land every few days. A far land ahead of the front is whole; next to it, afraid;
// under it, a battle you can win (which holds the front there for thirty days); behind it, ruined: the townsfolk are
// gone, the ravage's creatures walk the square, and its envoy stands by the waystone.
// The envoy will take you on. Each ravage is a faction with five ranks: join it, run its errands (each one pushes the
// front a land further), rise, and at the fourth rank challenge its lord and take it over. Then it goes where you say:
// on, or home.
import { G, S, X, dayOf, on, TAU } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { MOBS } from './data.js';
import { FALL, fallen } from './lands.js';
import { card, bind, open, close } from './ui.js';
import * as F from './farscript.js';
import { RAVAGES } from './farzones.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s[0].toUpperCase() + s.slice(1);
const FS = () => S.world.far || (S.world.far = { lands: {} });
const FR = () => FS().fronts || (FS().fronts = {});
const ARMY = { lich: ['drowned', 'ghostcrew', 'bonegiant'], gold: ['goldthug', 'combineguard', 'listener'], green: ['godling', 'walkingtree', 'godling'], titan: ['hydrahead', 'magmaling', 'ashhound'] };
const KEY = { north: 'lich', west: 'gold', south: 'green', east: 'titan' };
export const ruinOf = dir => FR()[dir]?.by || KEY[dir]; X.ruinOf = dir => S.world?.far ? ruinOf(dir) : KEY[dir];
const army = k => { const a = (ARMY[k] || []).filter(m => MOBS[m]); return a.length ? a : ['risen']; };
export const worldNow = () => ({ day: dayOf(), fronts: FR() });
export const stateOf = L => { const s = FS().lands[L.id]; if (s?.freed && !(FS().worldRav && s.freed < (FS().worldDay || 0))) return 'whole'; if (FS().worldRav) return X.farGuildOk?.(L.id) ? 'afraid' : 'ruined'; const own = X.realmRuin?.(L), st = own ? 'ruined' : F.frontState(L, worldNow()); if (own === '' && st === 'ruined' && L.dir !== 'far') return 'afraid'; if (st !== 'whole' && ((s?.held && dayOf() - s.held < 30) || X.farGuildOk?.(L.id))) return 'afraid'; return st; };
// a front starts the day its land falls; pace is days per land
// another pace from today on, with everything that it has taken so far still taken (9999 days to a land: it has stopped)
const setPace = X.farPace = (f, p) => { const got = Math.max(0, (dayOf() - f.day) / f.pace); f.pace = p; f.day = dayOf() - got * p; };
function startFronts() {
  for (const dir in KEY) {
    if (!fallen(dir) || FR()[dir]) continue;
    // A long rest can cross the deadline. Older story flags use 1 for yes and carry no date.
    const when = S.world.flags[FALL[dir]], today = dayOf();
    const day = Number.isInteger(when) && when > 1 && when <= today ? when : today;
    FR()[dir] = { day, pace: X.ruinPace?.(KEY[dir]) || 6, held: 0 };
    X.toast?.(`${cap(RAVAGES[KEY[dir]].name)} is moving out across the world, ${dir}ward.`, 'warn');
  }
}
// The realm simulation can catch up in the same tick, before the next periodic check.
on('regionalDeadline', startFronts);
const mine = () => FS().rav || null;       // { id, rank, done }
function dress(c) { const L = c.far, wr = FS().worldRav; if (!L || (!wr && (!L.ravage || L.dir === 'far'))) { if (c.far) X.farRavLook?.(c, null, 'whole'); return; } const st = stateOf(L), k = wr || X.realmRuin?.(L) || ruinOf(L.dir), V = RAVAGES[k], s = FS().lands[c.id] || (FS().lands[c.id] = { q: 0, ph: 0, found: dayOf() }); c.rav = { state: st, k }; X.farRavLook?.(c, k, st);
  if (st === 'whole') return; const joined = mine()?.id === k, pool = army(k);
  if (st === 'ruined' && c.plan) { s.lost = s.lost || dayOf(); const no = `${L.ruler.title} ${L.ruler.name}`; for (const o of (c.folk || []).slice()) if (o.name === no && o.ent) { Gm.removeEnt(o.ent); c.objs = c.objs.filter(q => q !== o); c.folk = c.folk.filter(q => q !== o); } if (!s.cleared) envoyUp(c, L, k, V); }
  else if (st === 'ruined') { for (const o of c.folk || []) { if (o.ent && !o.ent.dead) Gm.removeEnt(o.ent); } c.objs = c.objs.filter(o => !o.ent); c.folk = []; if (!s.done) { s.lost = s.lost || dayOf(); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, e = Gm.spawnMob(pool[i % pool.length], Math.sin(a) * 14, Math.cos(a) * 14, { r: 6 }); if (joined || s.cleared) { if (s.cleared) Gm.removeEnt(e); else { e.team = 'tame'; e.hostilePC = false; } } }
    if (!s.cleared) envoyUp(c, L, k, V);
    X.toast?.(`${cap(L.town)} has fallen to ${V.name}: ${V.look}.`, 'warn'); }
  else if (st === 'battle' && joined) X.toast?.(`${cap(V.name)} is at the gates of ${L.town}. They know you, and they make way.`, 'quest');
  else if (st === 'battle') { c.siege = { wave: 0, t: 6, ents: [] }; X.toast?.(`${cap(V.name)} is at the gates of ${L.town}. Hold the square.`, 'warn'); }
  else X.toast?.(`${cap(L.town)} is afraid. ${F.frontLine(L.dir, 'afraid', L.gx + L.gy)}`, 'quest'); }
// whoever speaks for them stands by the waystone
function envoyUp(c, L, k, V) { const e = Gm.spawnMob('traveller', -7, 7, { r: 1, resident: [L, 'envoy', k], seed: 99 + L.gx, tune: l => X.envoyLook?.(l, k) }); e.name = `Envoy of ${V.name}`; e.hp = e.hpMax = 500; e.team = 'tame'; const ob = { kind: 'touch', id: c.id + '_envoy', x: e.x, y: e.y, z: e.z, r: 2.4, name: e.name, verb: 'Talk', ent: e, act: () => envoy(c) }; c.objs.push(ob); c.folk.push(ob); c.envoy = ob; }
function siegeTick(c, dt) { const sg = c.siege, L = c.far; if (!sg) return; const p = G.player, k = c.rav.k, s = FS().lands[c.id]; if (mine()?.id === k) return;
  if (sg.ents.length && !sg.ents.every(e => e.dead)) return; if (sg.ents.length) { sg.ents = []; sg.wave++; sg.t = 5; if (sg.wave >= 3) { c.siege = null; s.held = dayOf(); const f = FR()[L.dir]; if (f) f.held = (f.held || 0) + 1; const pay = 120 + L.level * 12; S.gold += pay; S.stats.frontsHeld = (S.stats.frontsHeld || 0) + 1; X.toast?.(`${cap(L.town)} holds. ${cap(RAVAGES[k].name)} is stopped here for thirty days. ${pay} coin.`, 'quest'); X.sfx?.('quest'); R.journal(`I held ${L.town} against ${RAVAGES[k].name}. It buys thirty days.`); return; } }
  if ((sg.t -= dt) > 0) return; const pool = army(k), n = 4 + sg.wave, a0 = Math.random() * TAU; for (let i = 0; i < n; i++) { const a = a0 + (i - n / 2) * .16, e = Gm.spawnMob(pool[i % pool.length], Math.sin(a) * 34, Math.cos(a) * 34, {}); e.hostilePC = true; e.ai.tgt = p; e.hp = e.hpMax = Math.round(e.hpMax * (1 + L.level * .04)); sg.ents.push(e); } X.toast?.(`Wave ${sg.wave + 1} of 3.`, 'warn', 'siege'); X.sfx?.('alarm'); }
// On a round world the old march distance eventually wrapped through the
// four lands. There is no far-town errand scene at (0, 0) or the Tally Ground.
function destination(L, dir) {
  const size = S.worldSize || 'medium', n = F.SIZES[size] || 16, f = FR()[dir];
  const reach = f ? Math.floor((dayOf() - f.day) / (f.pace || 6)) + 2 - (f.held || 0) : 2;
  const [dx, dy] = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] }[dir];
  const d = Math.max(1, Math.min(n / 2 - 1, reach));
  const pick = (x, y) => F.landAt(L.seed, dx * x + dy * y, dy * x - dx * y, size);
  const first = pick(d, 0);
  if (first.id !== L.id && stateOf(first) !== 'ruined') return first;
  // Prefer work that still needs doing, even after the front passes the edge.
  for (let j = 1; j < n / 2; j++) for (const side of [1, -1, 0]) {
    const town = pick(j, side);
    if (town.id !== L.id && stateOf(town) !== 'ruined') return town;
  }
  return first.id !== L.id ? first : pick(d, 1);
}
function sendTo(task, town) {
  task.land = town.id;
  task.town = town.town + ', in ' + town.name;
}
function repairOrders() {
  const me = mine(), task = me?.task;
  if (!task || task.done) return;
  const half = (F.SIZES[S.worldSize] || 16) / 2;
  if (task.land !== 'far_0_0' && task.land !== 'far_' + half + '_' + half) return;
  const dir = Object.keys(KEY).find(d => KEY[d] === me.id);
  if (!dir) return;
  sendTo(task, destination({ seed: S.seed, id: task.from }, dir));
  R.journal('The envoy sent new directions. ' + task.town + '. ' + task.text);
  R.save();
}
X.envoyTask = () => {
  const me = S.world?.far?.rav, c = G.cell, task = me?.task;
  if (!me || me.lord || !c?.far) return null;
  const local = c.rav?.k === me.id && c.envoy;
  if (!task && !(local && S.world.born === me.id && !me.done)) return null;
  const name = 'Envoy of ' + RAVAGES[me.id].name;
  let text, mark;
  if (!task || task.done) {
    text = (task ? 'Report to the ' : 'Speak to the ') + name;
    mark = local || (task?.from && X.edgeTo?.(c, task.from));
  } else if (c.id === task.land) {
    text = cap(task.how || task.text);
    mark = c.errOb || c.errAt;
  } else {
    text = 'Go to ' + task.town;
    mark = X.edgeTo?.(c, task.land);
  }
  return { id: 'envoy', name, text, mark: mark ? { x: mark.x, z: mark.z } : null };
};
function envoy(c) { const L = c.far, k = c.rav.k, V = RAVAGES[k], me = mine(), s = FS().lands[c.id]; let body = '', acts = { x: () => close() };
  if (!me) { body = `<p>${esc(V.recruit)}</p>${V.join.map(t => `<p>${esc(t)}</p>`).join('')}<p class="dim">Ranks: ${V.ranks.map(esc).join(', ')}.</p><div class="rows" style="margin-top:8px"><div class="row" data-a="join"><span class="n">Join ${esc(V.name)}<small>The free lands will not thank you.</small></span></div><div class="row" data-a="fight"><span class="n">Draw on the envoy<small>Clear ${esc(L.town)} of them.</small></span></div><div class="row" data-a="x"><span class="n">Walk away</span></div></div>`;
    acts.join = () => { close(); FS().rav = { id: k, rank: 0, done: 0 }; for (const e of G.ents) if (e.t === 'mob' && e !== c.envoy?.ent && ARMY[k].includes(e.mk)) { e.team = 'tame'; e.hostilePC = false; if (e.ai) e.ai.tgt = null; } S.stats.ravJoined = k; X.toast?.(`You are a ${V.ranks[0]}.`, 'quest'); R.journal(`I joined ${V.name}. ${V.world}`); };
    acts.fight = () => { close(); const p = G.player; for (const e of G.ents) if (e.t === 'mob' && ARMY[k].includes(e.mk)) { e.hostilePC = true; e.team = 'beast'; if (e.ai) e.ai.tgt = p; } const ev = c.envoy; if (ev) { Gm.removeEnt(ev.ent); c.objs = c.objs.filter(o => o !== ev); c.folk = c.folk.filter(o => o !== ev); c.envoy = null; } if (c.hold) X.lawTest?.anger(c, 90); else c.purge = 1; X.toast?.('The envoy is gone before the blade is out. The rest are not so quick.', 'warn'); }; }
  else if (me.id !== k) body = `<p>You wear another ravage's mark. ${esc(V.name)} has nothing to say to you, yet.</p><div class="rows" style="margin-top:8px"><div class="row" data-a="x"><span class="n">Go</span></div></div>`;
  else if (me.lord) { const f = FR()[L.dir] || FR()[V.home]; body = `<p>${esc(V.name)} goes where you say.${FS().worldRav ? ' It has the world.' : ''}</p><p class="dim">It has taken ${f ? Math.max(0, Math.floor((dayOf() - f.day) / f.pace) + 1 - (f.held || 0)) : 0} lands this way. ${esc(V.world)}</p><div class="rows" style="margin-top:8px"><div class="row" data-a="on"><span class="n">Onward, faster</span></div><div class="row" data-a="halt"><span class="n">Halt here</span></div><div class="row" data-a="back"><span class="n">Call it home<small>The front falls back a land every time you say so.</small></span></div>${FS().worldRav ? '' : `<div class="row" data-a="world"><span class="n">Take the world<small>All of it. It can be called home after.</small></span></div>`}<div class="row" data-a="x"><span class="n">Go</span></div></div>`;
    acts.world = () => { close(); X.farRavWorld?.(c, k); };
    acts.on = () => { close(); if (f) setPace(f, f.pace > 900 ? 6 : Math.max(2, f.pace - 1)); X.toast?.('It quickens.', 'warn'); }; acts.halt = () => { close(); if (f) setPace(f, 9999); X.toast?.('It stops where it stands.', 'quest'); }; acts.back = () => { close(); if (FS().worldRav) { FS().worldRav = null; X.toast?.('It lets go of the world, slowly, the way a hand lets go of a rope.', 'quest'); } if (f) { f.held = (f.held || 0) + 1; f.pace = 9999; } X.toast?.('It falls back a land.', 'quest'); }; }
  else if (me.task) { body = `<p>${esc(me.task.text)}</p><p class="dim">${me.task.done ? 'It is done.' : 'Not done yet: go to ' + esc(me.task.town) + ' and ' + esc(me.task.how || 'raise the mark in its square') + '.'}</p><div class="rows" style="margin-top:8px">${me.task.done ? '<div class="row" data-a="pay"><span class="n">Report</span></div>' : ''}<div class="row" data-a="x"><span class="n">Go</span></div></div>`;
    const order = me.task;
    acts.pay = () => {
      if (me !== mine() || me.task !== order || !order.done || c !== G.cell) return;
      close(); const pay = 150 + me.rank * 120 + (me.task.quiet ? 0 : 60); S.gold += pay; me.done++; me.rank = Math.min(4, me.rank + 1); me.task = null; const f = FR()[L.dir]; if (f) f.day -= f.pace;
      if (S.track === 'envoy') S.track = null;
      R.save();
      X.toast?.(`${pay} coin. You are now ${V.ranks[me.rank]}. The front moves on a land.`, 'quest'); X.sfx?.('coin'); }; }
  else { const rank = V.ranks[me.rank]; body = `<p>${esc(rank)}.</p>`; if (me.rank >= 3) body += `<p>${esc(V.takeover)}</p>`; body += `<div class="rows" style="margin-top:8px"><div class="row" data-a="task"><span class="n">What needs doing?</span></div>${me.rank >= 3 ? `<div class="row" data-a="lord"><span class="n">Challenge ${esc(V.lord)}<small>Win, and it is yours.</small></span></div>` : ''}<div class="row" data-a="quit"><span class="n">Leave ${esc(V.name)}<small>They will not forget.</small></span></div><div class="row" data-a="x"><span class="n">Go</span></div></div>`;
    acts.task = () => {
      if (me !== mine() || me.task || c !== G.cell) return;
      close();
      const task = me.task = { text: V.serve[me.done % V.serve.length], from: c.id, done: 0 };
      sendTo(task, destination(L, L.dir));
      X.farErrandSet?.(me);
      S.track = 'envoy';
      R.journal(task.text + ' ' + task.town + '.');
      R.save();
      X.toast?.(task.text + ' The place is ' + task.town + '.', 'quest');
    };
    acts.lord = () => { close(); const p = G.player, b = Gm.spawnMob(MOBS.sorrel ? 'sorrel' : 'risen', p.x, p.z - 7, {}); b.name = cap(V.lord); b.hp = b.hpMax = 900 + L.level * 30; b.lvl = L.level + 6; b.hostilePC = true; b.ai.tgt = p; b.team = 'beast'; c.lordFight = b; X.toast?.(`${cap(V.lord)} has been waiting for somebody to ask.`, 'warn'); X.sfx?.('alarm'); };
    acts.quit = () => { close(); FS().rav = null; if (S.track === 'envoy') S.track = null; const p = G.player; for (const e of G.ents) if (e.t === 'mob' && ARMY[k].includes(e.mk)) { e.hostilePC = true; e.team = 'beast'; if (e.ai) e.ai.tgt = p; } X.toast?.('You do not belong to anybody. They have noticed that.', 'warn'); }; }
  const kc = card({ title: esc(`Envoy of ${V.name}`), sub: esc(me?.id === k ? V.ranks[me.rank] : `for ${V.lord}`), cls: 'sm', body }); bind(kc, acts); open(kc, { name: 'farenvoy' }); }
// an errand: in the named land's square, raise the mark at the notice board while the town's guard objects
function errandTick(c, dt) { if (X.farErrand) return X.farErrand(c, dt); const me = mine(); if (!me?.task || me.task.done || c.id !== me.task.land) return; const p = G.player; if (!c.errand) { if (Math.hypot(p.x - 4, p.z - 7) > 5) return; const ents = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, e = Gm.spawnMob(MOBS.giltshield && i === 0 ? 'giltshield' : 'bandit', 4 + Math.sin(a) * 9, 7 + Math.cos(a) * 9, {}); e.name = 'Town Guard'; e.hostilePC = true; e.ai.tgt = p; e.hp = e.hpMax = Math.round(e.hpMax * (1 + c.far.level * .04)); ents.push(e); } c.errand = ents; X.toast?.(`The guard of ${c.far.town} has seen the mark in your hand.`, 'warn'); X.sfx?.('alarm'); return; }
  if (c.errand.every(e => e.dead)) { c.errand = null; me.task.done = 1; X.toast?.(`The mark of ${RAVAGES[me.id].name} stands in ${c.far.town}. Report to any envoy.`, 'quest'); X.sfx?.('quest'); } }
{ const t0 = X.questTick; let tS = 0; X.questTick = dt => { t0?.(dt); if (!S.world || !G.player) return; if ((tS -= dt) <= 0) { tS = 5; startFronts(); repairOrders(); } const c = G.cell; if (!c?.far) return;
  if (c.ravSeen !== c.entered) { c.ravSeen = c.entered; c.rav = null; c.siege = null; c.errand = null; c.envoy = null; c.purge = 0; c.lordFight = null; dress(c); }
  if (c.rav) { siegeTick(c, dt); errandTick(c, dt); if (c.envoy) { c.envoy.x = c.envoy.ent.x; c.envoy.z = c.envoy.ent.z; }
    if (c.purge && !G.ents.some(e => e.t === 'mob' && !e.dead && ARMY[c.rav.k].includes(e.mk))) { c.purge = 0; const s = FS().lands[c.id]; s.cleared = dayOf(); const pay = 200 + c.far.level * 10; S.gold += pay; X.toast?.(`${cap(c.far.town)} is empty, but it is nobody's. ${pay} coin from what they left.`, 'quest'); }
    if (c.lordFight && c.lordFight.dead) { c.lordFight = null; const me = mine(); if (me) { me.lord = 1; me.rank = 4; const V = RAVAGES[me.id]; X.toast?.(`${cap(V.lord)} is down. You are ${V.ranks[4]}. ${cap(V.name)} goes where you say.`, 'quest'); X.sfx?.('quest'); R.journal(`I took ${V.name} for my own.`); S.stats.ravTaken = me.id; } } } }; }
X.farRavTest = { FR, stateOf, dress, envoy, mine, ARMY, startFronts, destination, repairOrders };
