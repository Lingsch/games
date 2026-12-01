// Build 17: the quest engine. Sixteen kinds of quest beyond "kill ten of them":
//   escort, defend, turret, build, sabotage, rescue, track, deliver, useitem, puzzle, investigate, persuade,
//   disguise, stealth, transform and scene (a staged story moment with a set fight and a choice).
// A quest says which kind it is in obj.t17 and what it needs (obj.mobs, obj.npc, obj.tag...). Everything happens out in
// the world near the quest's place: the spot it names, the camp of the creatures it's about, or its giver.
// Rules Rod set: when a disguise or stealth goes wrong, the alarm goes up and you fight it out; the quest carries on.
// Finished stealth and disguise quests can be replayed from the quest log for a clean run (no reward but the deed).
import { S, X, chat, dist, pick, rnd, floatText, angTo } from './core.js';
import * as Core from './core.js';
import { world, hgt, blocked, collide } from './world.js';
import { QUESTS, MOBS, GIVERS, CLASSES } from './data.js';
import { SCENES } from './story.js';
import { addKinds } from './render.js';
import * as R from './render.js';
import { build, P, T, Box, Cyl, Sph, Cone } from './models.js';
import * as Cb from './combat.js';
import * as AI from './ai.js';
import * as Game from './game.js';

const O = [0, 0, 0], STILL = [0, 0, 0, 0];
// ---------- a few things to build with ----------
try {
  addKinds({
    cage17: [build([P(T(Box(1.6, .12, 1.6), 0, .06, 0), 0, O, '#3a3026'), P(T(Box(1.6, .12, 1.6), 0, 2.05, 0), 0, O, '#3a3026'),
      ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return P(T(Cyl(.04, .04, 2, 4), Math.sin(a) * .75, 1.05, Math.cos(a) * .75), 0, O, '#5a5450'); })]), STILL, 0, .03],
    ballista17: [build([P(T(Box(1.4, .3, 1.8), 0, .35, 0), 0, O, '#5a4030'), P(T(Box(.25, .9, .25), 0, .9, 0), 0, O, '#4a3424'),
      P(T(Box(.25, .25, 2.6), 0, 1.4, .2), 0, O, '#6a4a30'), P(T(Box(2.6, .14, .14), 0, 1.45, .9), 0, O, '#3a2a1a'), P(T(Cone(.12, .5, 5), 0, 1.4, 1.65, Math.PI / 2), 0, O, '#8a8a90')]), STILL, 0, .03],
    clue17: [build([P(T(Box(.5, .08, .35), 0, .05, 0), 0, O, '#c8b890'), P(T(Sph(.12, 6, 5), .15, .15, 0), 0, O, '#ffe08a', 2)]), STILL, 0, .03],
    charge17: [build([P(T(Cyl(.32, .32, .7, 8), 0, .35, 0), 0, O, '#5a3a22'), P(T(Cyl(.02, .02, .4, 3), 0, .85, 0), 0, O, '#c8c0a0'), P(T(Sph(.06, 5, 4), 0, 1.06, 0), 0, O, '#ff8a2a', 3)]), STILL, 0, .03],
    site17: [build([P(T(Box(2.4, .25, 2.4), 0, .12, 0), 0, O, '#6a5a44'), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => P(T(Box(.18, 2.2, .18), a, 1.2, b), 0, O, '#7a5a3a')), P(T(Box(2.4, .16, .16), 0, 2.2, -1), 0, O, '#7a5a3a')]), STILL, 0, .03],
  });
} catch (e) { }

// ---------- where a quest happens ----------
const ANCH = new Map();   // quest id -> {x, z, zone}
const giverEnt = k => (S.npcs?.[k] && !S.npcs[k].remove ? S.npcs[k] : null) || S.ents.find(e => e.giver === k && !e.remove && !e.dead);
const inZone = (x, z) => Math.abs(x) < Core.WH - 12 && Math.abs(z) < Core.WH - 12;
function spawnCentroid(keys, near, dung) {
  const pts = world.spawns.filter(sp => keys.includes(sp.mob) && !sp.boss && !sp.named && (dung || !sp.dungeon));
  if (!pts.length) return null;
  // cluster: the spawn with the most neighbours of its kind within 30 m, nearest the giver if there are ties
  let best = null, bs = -1;
  for (const p of pts) { const n = pts.filter(o => Math.hypot(o.x - p.x, o.z - p.z) < 30).length - (near ? Math.hypot(p.x - near.x, p.z - near.z) / 400 : 0); if (n > bs) { bs = n; best = p; } }
  const g = pts.filter(o => Math.hypot(o.x - best.x, o.z - best.z) < 30);
  return { x: g.reduce((a, o) => a + o.x, 0) / g.length, z: g.reduce((a, o) => a + o.z, 0) / g.length };
}
export function anchorOf(q) {
  const c = ANCH.get(q.id); if (c && c.zone === S.zone) return c;
  const o = q.obj, g = giverEnt(q.giver);
  let a = null;
  if (o.near && world.spots?.[o.near]) a = { ...world.spots[o.near] };
  if (!a && q.where && world.spots?.[q.where]) a = { ...world.spots[q.where] };
  if (!a && o.tag) { const ps = world.props.filter(p => p.tag === o.tag); if (ps.length) a = { x: ps.reduce((s, p) => s + p.x, 0) / ps.length, z: ps.reduce((s, p) => s + p.z, 0) / ps.length }; }
  if (!a && o.mobs?.length) { a = spawnCentroid(o.mobs, g, o.dungeon) || spawnCentroid(o.mobs, g, true); const sh = { defend: 32, turret: 34, build: 30, persuade: 40, deliver: 36, escort: 10 }[o.t17]; if (a && sh) a = toward(a, g || world.town || { x: 0, z: 0 }, sh); }
  if (!a && g) { const r = 38 + (hash(q.id) % 20), ang = (hash(q.id + 'a') % 628) / 100; a = { x: g.x + Math.sin(ang) * r, z: g.z + Math.cos(ang) * r }; }
  if (!a) return null;
  // never on top of a boss's lair: step away from any boss or named creature's home ground
  for (let i = 0; i < 4; i++) {
    const b = world.spawns.find(sp => (sp.boss || sp.named) && !sp.dungeon && Math.hypot(sp.x - a.x, sp.z - a.z) < 30); if (!b) break;
    const d = Math.hypot(a.x - b.x, a.z - b.z), ang = d > .5 ? Math.atan2(a.x - b.x, a.z - b.z) : (g ? Math.atan2(g.x - b.x, g.z - b.z) : hash(q.id) % 6);
    a = { x: b.x + Math.sin(ang) * 36, z: b.z + Math.cos(ang) * 36 };
  }
  // keep it on open ground
  for (let i = 0; i < 12 && (blocked(a.x, a.z, a.x + .1, a.z + .1) || !inZone(a.x, a.z)); i++) { a.x *= .92; a.z *= .92; }
  const out = { x: a.x, z: a.z, zone: S.zone }; ANCH.set(q.id, out); return out;
}
X.zone.push(() => { ANCH.clear(); for (const k in RUN) endRun(k, true); });
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// is this quest's place in the zone we're standing in?
const ZOK = new Map();
export function hereOK(q) {
  const k = q.id + ':' + S.zone; if (ZOK.has(k)) return ZOK.get(k);
  const o = q.obj, home = X.giverZone?.(q.giver);
  let ok;
  if (o.zone) ok = o.zone === S.zone;
  else {
    // the creatures or the things it's about are here, at about its level: this is the place
    const mobsHere = o.mobs?.length && world.spawns.some(sp => o.mobs.includes(sp.mob) && Math.abs((sp.lvl?.[0] ?? q.lvl) - q.lvl) <= 7);
    const tagHere = o.tag && world.props.some(p => p.tag === o.tag);
    ok = !!(mobsHere || tagHere) || (!o.mobs?.length && !o.tag && (home ? home === S.zone : !!giverEnt(q.giver)));
  }
  ZOK.set(k, ok); return ok;
}
X.zone.push(() => ZOK.clear());
const off = (a, ang, r) => { const p = { x: a.x + Math.sin(ang) * r, z: a.z + Math.cos(ang) * r }; for (let i = 0; i < 8 && blocked(p.x, p.z, p.x + .1, p.z + .1); i++) { p.x = a.x + Math.sin(ang + i * .7) * r * (1 - i * .08); p.z = a.z + Math.cos(ang + i * .7) * r * (1 - i * .08); } return p; };
const toward = (a, b, r) => { const d = Math.hypot(b.x - a.x, b.z - a.z) || 1; return off(a, Math.atan2(b.x - a.x, b.z - a.z), Math.min(r, d)); };
const homeDir = a => { const g = world.town || { x: 0, z: 0 }; return Math.atan2(g.x - a.x, g.z - a.z); };

// people who walk with you don't get stuck on a rock: if they haven't got anywhere in a few seconds, they hop round it
function unstick(e, tx, tz, dt, close = 2.5) {
  const d = Math.hypot(tx - e.x, tz - e.z);
  if (d < close + .5) { e.stk17 = 0; e.stkD = d; return; }
  if (e.stkD == null || d < e.stkD - .6) { e.stkD = d; e.stk17 = 0; return; }
  if ((e.stk17 = (e.stk17 || 0) + dt) < 3) return;
  const far = d > 25, k = far ? (d - close - 1) / d : Math.min(4, d - close) / d;
  const p = { x: e.x + (tx - e.x) * k, z: e.z + (tz - e.z) * k };
  if (far || !blocked(e.x, e.z, p.x, p.z)) { e.x = p.x; e.z = p.z; } else { e.x = tx + (e.x > tx ? 1.5 : -1.5); e.z = tz + 1.5; }
  e.y = hgt(e.x, e.z); e.stk17 = 0; e.stkD = null;
}
// ---------- making people, foes and things ----------
const lvlOf = q => Math.max(1, Math.min(q.lvl || 1, (S.hero?.lvl || 1) + 1));
function foeKeys(q, a) {
  if (q.obj.mobs?.length) return q.obj.mobs.filter(k => MOBS[k]);
  const near = world.spawns.filter(sp => !sp.boss && !sp.named && !sp.dungeon && MOBS[sp.mob] && Math.hypot(sp.x - a.x, sp.z - a.z) < 90);
  return near.length ? [...new Set(near.map(s => s.mob))] : Object.keys(MOBS).filter(k => !MOBS[k].boss).slice(0, 1);
}
function foe(q, a, opts = {}) {
  const keys = foeKeys(q, a), key = (opts.key && MOBS[opts.key] ? opts.key : null) || keys[(Math.random() * keys.length) | 0];
  const L = opts.lvl ?? lvlOf(q);
  const m = Cb.makeMob(key, L, { x: a.x + rnd(-1.5, 1.5), z: a.z + rnd(-1.5, 1.5), home: { x: a.x, z: a.z }, q17: q.id, add: true, ...(opts.o || {}) });
  m.y = hgt(m.x, m.z);
  if (opts.elite) { m.name = opts.name || 'The ' + (MOBS[key].name || 'Leader'); m.scale = (m.scale || 1) * 1.3; m.r = .5 * m.scale; Cb.recalc(m); m.maxHp = Math.round(m.maxHp * 2.6); m.hp = m.maxHp; m.power *= 1.2; }
  else if (opts.name) m.name = opts.name;
  R.burst(m.x, m.y + 1, m.z, 12, [.9, .8, .6], 2, .7, .5);
  return m;
}
function ally(q, a, npc = {}, hpMul = 1) {
  const L = lvlOf(q);
  const e = Cb.makeEnt({ team: 'ally', name: npc.name || 'Villager', title: npc.title || '', kind: npc.kind || pick(['villager0', 'villager1', 'villager2']), x: a.x, z: a.z, lvl: L, spd: 3.4, q17ally: q.id,
    maxHp: Math.round((140 + L * 46) * hpMul), hp: Math.round((140 + L * 46) * hpMul), armor: L * 5, power: 5 + L, crit: .02, resist: {} });
  e.y = hgt(e.x, e.z); e.home = { x: a.x, z: a.z };
  return e;
}
function thing(q, a, kind, name, use) {
  const e = Cb.makeEnt({ team: 'npc', maxHp: 1, hp: 1, name, kind, x: a.x, z: a.z, q17: { qid: q.id, ...use } });
  e.y = hgt(e.x, e.z); e.yaw = rnd(0, 6.28); return e;
}
function bolster(q, a, n, opts = {}) {
  const out = [], ang0 = opts.ang ?? rnd(0, 6.28), from = opts.from || off(a, ang0, opts.r ?? 26);
  for (let i = 0; i < n; i++) { const m = foe(q, off(from, rnd(0, 6.28), rnd(0, 3)), { elite: opts.elite && i === 0, name: opts.elite && i === 0 ? opts.name : null }); out.push(m); for (const t of opts.at || []) if (t && !t.dead) Cb.addThreat(m, t, 4 + i); }
  return out;
}
const live = ms => ms.filter(m => m && !m.dead && !m.remove);
const near = (e, p, r) => e && p && Math.hypot(e.x - p.x, e.z - p.z) < r;
const say = (who, text) => text && chat('say', who, text);
const fill = t => Game.fill ? Game.fill(t) : t;

// ---------- running encounters ----------
const RUN = {};      // quest id -> live state for this session (entities, timers)
function endRun(id, quiet) {
  const r = RUN[id]; if (!r) return;
  for (const e of r.ents || []) if (e && !e.mob) e.remove = true;
  for (const m of r.foes || []) if (m && !m.dead && m.q17) { m.remove = true; }
  if (r.marks) S.dangers = S.dangers.filter(g => !r.marks.includes(g));
  if (r.form) unform(r);
  if (r.hold) { S.quietCmd = true; Game.partyCommand?.('follow'); S.quietCmd = false; }
  delete RUN[id];
  if (!quiet) { }
}
function fail(q, why) {
  chat('sys', null, `${q.name}: ${why}`);
  RUN[q.id] && (RUN[q.id].cool = S.time + 6);
  const cool = S.time + 6; endRun(q.id); RUN[q.id] = { cool, dead: true };
}
function step(q, k = 1) {
  const st = S.quests[q.id]; st.n = Math.min(q.obj.n, (st.n || 0) + k);
  floatText(S.hero, `${q.name} ${st.n}/${q.obj.n}`, '#ffd34d');
  if (st.n >= q.obj.n) finish(q);
}
function finish(q, line) {
  const st = S.quests[q.id]; st.n = q.obj.n; st.state = 'done';
  const to = Game.turnToOf ? Game.turnToOf(q) : q.giver;
  chat('sys', null, `${q.name}: done! Return to ${GIVERS[to]?.name || 'the quest giver'}.`);
  if (line) say(line[0], line[1]);
  if (q.obj.after) say(q.obj.after[0], fill(q.obj.after[1]));
  const r = RUN[q.id]; if (r) { r.done = true; r.doneT = S.time; }
  Game.save();
}
const fighting = (a, r = 22) => S.ents.some(m => m.mob && !m.dead && m.engaged && !m.evading && Math.hypot(m.x - a.x, m.z - a.z) < r);
const partyNear = (p, r) => S.party.some(x => !x.dead && near(x, p, r));
function hold(r, at) { if (r.hold) return; r.hold = true; S.quietCmd = true; Game.partyCommand?.('hold'); S.quietCmd = false; for (const p of S.party) if (!p.isHero) p.holdAt = { x: at.x + rnd(-2, 2), z: at.z + rnd(-2, 2) }; }
function release(r) { if (!r.hold) return; r.hold = false; S.quietCmd = true; Game.partyCommand?.('follow'); S.quietCmd = false; }

// what each kind does, tick by tick. start: whether to begin now; tick: run it.
const K = {};
const NPCN = q => q.obj.npc?.name || 'the traveller';

// ---- escort: walk someone from the quest's place to safety; two ambushes on the way
K.escort = {
  what: q => `Escort ${NPCN(q)} to safety`,
  start(q, a, r) {
    r.npc = ally(q, a, q.obj.npc, 1.2); r.ents = [r.npc];
    const g = giverEnt(q.giver);
    r.dest = g && Math.hypot(g.x - a.x, g.z - a.z) < 160 && Math.hypot(g.x - a.x, g.z - a.z) > 30 ? off(g, rnd(0, 6.28), 4) : off(a, homeDir(a), 70);
    r.len = Math.hypot(r.dest.x - a.x, r.dest.z - a.z); r.amb = [.3, .66]; r.phase = 'wait';
    say(r.npc.name, fill(q.obj.say0 || pick(["Oh, thank the Law. Get me out of here.", "You're here. Good. Walk with me, and don't leave me behind.", "I'll go when you go. Not a step before."])));
  },
  tick(q, a, r, dt) {
    const n = r.npc, h = S.hero;
    if (n.dead) { fail(q, `${NPCN(q)} didn't make it. Go back and try again.`); return; }
    if (r.phase === 'wait') { if (near(h, n, 7)) { r.phase = 'walk'; say(n.name, q.obj.say1 || 'Right behind you. Well. In front of you.'); } return; }
    const d = Math.hypot(r.dest.x - n.x, r.dest.z - n.z), prog = 1 - d / Math.max(1, r.len);
    if (r.amb.length && prog >= r.amb[0]) { r.amb.shift(); const from = off(n, Math.atan2(r.dest.x - n.x, r.dest.z - n.z) + rnd(-1, 1), 16); r.foes = (r.foes || []).concat(bolster(q, n, 2 + (S.party.length > 3 ? 1 : 0), { from, at: [n, h] })); say(n.name, pick(['There! In the trees!', 'Ambush!', 'They followed us!', 'Oh no. Oh no no no.'])); }
    const danger = live(r.foes || []).some(m => near(m, n, 16));
    if (danger || !near(h, n, 20)) { n.moving = 0; return; }
    unstick(n, r.dest.x, r.dest.z, dt);
    if (AI.goTo(n, r.dest.x, r.dest.z, dt, 1.5, .62) || d < 2.5) { n.moving = 0; finish(q, [n.name, q.obj.say2 || "Safe. I owe you my life, and I'll pay it back in something smaller."]); r.leaveT = S.time + 25; }
  },
};
// ---- defend: hold a place against waves; the last has a leader
K.defend = {
  what: q => `Defend ${q.obj.npc ? q.obj.npc.name : 'the camp'} (${q.obj.n} waves)`,
  start(q, a, r) {
    r.npc = q.obj.npc ? ally(q, a, q.obj.npc, 2.2) : null; r.ents = r.npc ? [r.npc] : [];
    if (!r.npc) { const c = thing(q, a, 'site17', q.obj.thing || 'The barricade', {}); r.ents.push(c); }
    r.wave = 0; r.next = S.time + 6; r.foes = [];
    say(r.npc?.name || GIVERS[q.giver]?.name || 'Someone', fill(q.obj.say0 || pick(["Here they come. Hold the line.", "They'll come from the dark. They always do.", "Stand with me. That's all I ask."])));
  },
  tick(q, a, r) {
    const h = S.hero;
    if (r.npc?.dead) { fail(q, `${r.npc.name} fell. Go back and hold it again.`); return; }
    if (!near(h, a, 70)) { fail(q, 'You left them to it. Go back and hold the place.'); return; }
    if (live(r.foes).length) return;
    if (r.wave >= q.obj.n) { finish(q, r.npc ? [r.npc.name, q.obj.say2 || 'That was the last of them. I think. Please let that be the last of them.'] : null); return; }
    if (S.time < r.next) return;
    if (r.wave > 0 && !r.counted) { }
    const last = r.wave === q.obj.n - 1, n = 2 + r.wave + (S.party.length > 3 ? 1 : 0);
    r.foes = bolster(q, a, n, { elite: last, name: q.obj.leader, at: [r.npc || h, h] });
    r.wave++; r.next = S.time + 5;
    const st = S.quests[q.id]; st.n = r.wave - 1; if (r.wave > 1) floatText(h, `Wave ${r.wave}`, '#ffd34d');
    chat('sys', null, last ? `${q.name}: the last wave, and ${r.foes[0].name} with it.` : `${q.name}: wave ${r.wave} of ${q.obj.n}.`);
  },
};
// ---- turret: man the ballista; it fires while you stand at it
K.turret = {
  what: q => `Man the ${q.obj.thing || 'ballista'} (${q.obj.n} waves)`,
  start(q, a, r) {
    r.gun = ally(q, a, { name: q.obj.thing ? q.obj.thing.replace(/^the /i, 'The ') : 'The Ballista', kind: 'ballista17' }, 3); r.gun.spd = 0; r.ents = [r.gun];
    r.wave = 0; r.next = S.time + 5; r.foes = []; r.fire = 0;
    chat('sys', null, `${q.name}: stand at the ${q.obj.thing || 'ballista'}. It fires while you're at it.`);
  },
  tick(q, a, r, dt) {
    const h = S.hero, g = r.gun;
    if (g.dead) { fail(q, `The ${q.obj.thing || 'ballista'} is wrecked. They'll have another up soon; try again.`); return; }
    if (!near(h, a, 70)) { fail(q, 'You left your post.'); return; }
    if (near(h, g, 3) && (r.fire -= dt) <= 0) {
      const t = live(r.foes).filter(m => near(m, g, 42)).sort((x, y) => dist(x, g) - dist(y, g))[0];
      if (t) { r.fire = 1.2; g.yaw = angTo(g, t); Cb.damage(h, t, h.power * 2.2 + h.lvl * 5 + 20, 'phys', { noMiss: true }); R.burst(t.x, t.y + 1, t.z, 14, [1, .8, .5], 2.2, .8, .4); }
    }
    if (live(r.foes).length) return;
    if (r.wave >= q.obj.n) { finish(q); return; }
    if (S.time < r.next) return;
    const last = r.wave === q.obj.n - 1;
    r.foes = bolster(q, a, 3 + r.wave, { r: 34, elite: last, name: q.obj.leader, at: [g, h] }); r.wave++; r.next = S.time + 4;
    S.quests[q.id].n = r.wave - 1;
    chat('sys', null, `${q.name}: wave ${r.wave} of ${q.obj.n}.`);
  },
};
// ---- build: raise something while they try to stop you
K.build = {
  what: q => `Raise ${q.obj.thing || 'the beacon'}`,
  start(q, a, r) { r.site = ally(q, a, { name: q.obj.thing ? q.obj.thing.replace(/^the /i, 'The ') : 'The Beacon', kind: 'site17' }, 2.5); r.site.spd = 0; r.ents = [r.site]; r.p = 0; r.waves = [.2, .5, .8]; r.foes = []; chat('sys', null, `${q.name}: stay by the site and it goes up. Keep them off it.`); },
  tick(q, a, r, dt) {
    const h = S.hero, s = r.site;
    if (s.dead) { r.p = Math.max(0, r.p - .5); s.dead = false; s.hp = s.maxHp * .5; chat('sys', null, `${q.name}: they tore half of it down.`); }
    if (!near(h, a, 70)) { fail(q, 'You walked off and left it half-built.'); return; }
    const busy = live(r.foes).some(m => near(m, s, 10));
    if (near(h, s, 7) && !busy) { r.p = Math.min(1, r.p + dt * .035); if (Math.random() < dt * 3) R.burst(s.x + rnd(-1, 1), s.y + rnd(.5, 2), s.z + rnd(-1, 1), 3, [1, .9, .6], 1, .4, .3); }
    if (r.waves.length && r.p >= r.waves[0]) { r.waves.shift(); r.foes = r.foes.concat(bolster(q, a, 3 + (2 - r.waves.length), { elite: !r.waves.length, name: q.obj.leader, at: [s, h] })); chat('sys', null, `${q.name}: they're coming for it.`); }
    S.quests[q.id].n = Math.floor(r.p * q.obj.n);
    if (r.p >= 1 && !live(r.foes).length) { s.kind = q.obj.doneKind || 'beacon14'; s.name = (q.obj.thing || 'The Beacon').replace(/^the /i, 'The '); R.burst(s.x, s.y + 2, s.z, 40, [1, .85, .4], 4, 1.5, .8); finish(q); }
  },
};
// ---- sabotage: three charges in their camp, then get clear
K.sabotage = {
  what: q => `Plant charges in the camp (${q.obj.n})`,
  start(q, a, r) {
    r.ents = []; r.planted = 0;
    for (let i = 0; i < q.obj.n; i++) { const p = off(a, i / q.obj.n * 6.28 + rnd(-.4, .4), rnd(4, 9)); const c = thing(q, p, 'cache14', q.obj.thing || 'Their supplies', { label: 'Plant a charge', chan: 1.6, fn: e => { e.kind = 'charge17'; e.name = 'A lit charge'; e.q17 = null; r.planted++; S.quests[q.id].n = Math.min(q.obj.n - 1, r.planted); floatText(S.hero, `Charge ${r.planted}/${q.obj.n}`, '#ffd34d'); if (r.planted >= q.obj.n) { r.boomT = S.time + 12; chat('sys', null, `${q.name}: get clear! 12 seconds.`); floatText(S.hero, 'Get clear!', '#ff8a2a', true); } } }); r.ents.push(c); }
  },
  tick(q, a, r) {
    if (r.boomT && S.time >= r.boomT) {
      r.boomT = 0;
      for (const c of r.ents) { R.burst(c.x, c.y + 1, c.z, 50, [1, .6, .2], 6, 1.8, 1); for (const m of S.ents) if (m.mob && !m.dead && near(m, c, 10)) Cb.damage(S.hero, m, m.maxHp * .45, 'fire', { noMiss: true }); c.remove = true; }
      if (near(S.hero, a, 10)) { Cb.damage({ name: 'The blast', power: 1, lvl: S.hero.lvl, crit: 0, buffs: [], team: 'enemy' }, S.hero, S.hero.maxHp * .25, 'fire', { noMiss: true }); chat('sys', null, 'You were a little too close.'); }
      finish(q);
    }
  },
};
// ---- rescue: break the cages, bring the captives out
K.rescue = {
  what: q => `Free the captives and bring them out (${q.obj.n})`,
  start(q, a, r) {
    r.ents = []; r.caps = []; r.foes = [];
    r.dest = off(a, homeDir(a), 45);
    for (let i = 0; i < q.obj.n; i++) {
      const p = off(a, i / q.obj.n * 6.28 + .6, 4);
      const cap = ally(q, p, { name: (q.obj.npc?.names || [])[i] || pick(['Captive farmer', 'Captive miner', 'Captive pilgrim', 'Captive scout']), kind: pick(['villager0', 'villager1', 'villager2']) }, 1); cap.spd = 0; cap.caged = true;
      const cage = thing(q, p, 'cage17', 'A cage', { label: 'Break the lock', chan: 1.4, fn: e => { e.remove = true; cap.caged = false; cap.spd = 3.6; say(cap.name, pick(['Thank you! Which way?', "I thought nobody was coming.", 'Get me out of here. Please.'])); } });
      r.caps.push(cap); r.ents.push(cap, cage);
    }
    r.foes = bolster(q, a, 2 + (S.party.length > 3 ? 1 : 0), { from: a, r: 0 });
    for (const m of r.foes) { m.home = { x: m.x, z: m.z }; }
    r.marks = [{ kind: 'circle', x: r.dest.x, z: r.dest.z, r: 3, t: 1e9, mine: true, col: '#7fd35a' }]; S.dangers.push(r.marks[0]);
  },
  tick(q, a, r, dt) {
    const h = S.hero;
    for (const c of r.caps) {
      if (c.dead || c.safe) continue;
      if (c.caged) continue;
      if (near(c, r.dest, 7)) { c.safe = true; c.moving = 0; step(q); say(c.name, 'Free. I can see the road from here.'); continue; }
      if (!near(c, h, 2.6)) { AI.goTo(c, h.x, h.z, dt, 2, .9); unstick(c, h.x, h.z, dt, 2.6); } else c.moving = 0;
    }
    if (r.caps.every(c => c.dead || c.safe) && r.caps.some(c => c.dead) && S.quests[q.id].state === 'active') fail(q, 'Not everyone made it out. Go back; they took more.');
  },
};
// ---- track: follow the trail, then catch what made it
K.track = {
  what: q => `Follow the trail${q.obj.quarry ? ' to ' + q.obj.quarry : ''}`,
  start(q, a, r) {
    r.pts = []; let p = { ...a }, ang = rnd(0, 6.28);
    for (let i = 0; i < 6; i++) { ang += rnd(-.7, .7); p = off(p, ang, 10); r.pts.push(p); }
    r.i = 0; r.marks = []; r.foes = []; this.mark(r);
    chat('sys', null, `${q.name}: a trail. Follow the marks on the ground.`);
  },
  mark(r) { S.dangers = S.dangers.filter(g => !r.marks.includes(g)); r.marks = []; const p = r.pts[r.i]; if (!p) return; const g = { kind: 'circle', x: p.x, z: p.z, r: 1, t: 1e9, mine: true, col: '#d8b870' }; r.marks.push(g); S.dangers.push(g); },
  tick(q, a, r) {
    const h = S.hero;
    if (r.i < r.pts.length) { if (near(h, r.pts[r.i], 3.2)) { r.i++; S.quests[q.id].n = Math.min(q.obj.n - 1, r.i); floatText(h, r.i < r.pts.length ? pick(['Fresh tracks', 'This way', 'Broken twigs', 'A scrap of cloth']) : 'There!', '#d8b870'); this.mark(r);
      if (r.i >= r.pts.length) { const last = r.pts[r.pts.length - 1]; r.q = foe(q, off(last, rnd(0, 6.28), 8), { elite: true, name: q.obj.quarry }); r.foes = [r.q]; Cb.addThreat(r.q, h, 3); say(r.q.name, q.obj.say1 || null); } } return; }
    if (r.q && r.q.dead) finish(q);
    else if (r.q && (r.q.evading || r.q.remove)) { fail(q, `${r.q.name} got away. The trail starts again where you found it.`); }
  },
};
// ---- deliver: carry it before it spoils
K.deliver = {
  what: q => `Get ${q.obj.item || 'it'} to ${q.obj.npc?.name || 'them'} in time`,
  start(q, a, r) { r.to = ally(q, a, q.obj.npc || { name: 'The recipient' }, 3); r.to.spd = 0; r.ents = [r.to]; r.armed = false;
    // if the giver isn't in this land, the parcel is waiting by the road instead
    r.mkPick = () => { r.pick = thing(q, off(a, homeDir(a), 40), 'cache14', q.obj.item ? q.obj.item.replace(/^\w/, x => x.toUpperCase()) : 'The parcel', { label: 'Pick it up', fn: e => { e.q17 = null; e.remove = true; r.took = true; } }); r.ents.push(r.pick); };
    if (!giverEnt(q.giver)) r.mkPick();
  },
  tick(q, a, r) {
    const h = S.hero, st = S.quests[q.id], g = giverEnt(q.giver);
    if (!st.carry && ((g && near(h, g, 8)) || r.took)) { r.took = false; st.carry = true; st.until = S.time + Math.round(Math.hypot(a.x - h.x, a.z - h.z) / 5.4 + 25); chat('sys', null, `${q.name}: you take ${q.obj.item || 'it'}. ${Math.round(st.until - S.time)} seconds. No riding.`); }
    if (!st.carry) return;
    if (Cb.hasBuff(h, 'mounted')) { h.buffs = h.buffs.filter(b => b.id !== 'mounted'); floatText(h, 'Not on a mount', '#ff8a6a'); }
    if (near(h, r.to, 4)) { st.carry = false; finish(q, [r.to.name, q.obj.say2 || 'Still good. Just. Thank you.']); return; }
    if (S.time > st.until) { st.carry = false; chat('sys', null, `${q.name}: too late; ${q.obj.item || 'it'} is ruined. ${GIVERS[q.giver]?.name || 'The giver'} has another.`); if (!g) r.mkPick(); }
  },
  always: true,
};
// ---- useitem: throw the net, ring the bell, light the beacon
K.useitem = {
  what: q => q.obj.on === 'mob' ? `Use ${q.obj.item || 'the item'} on ${MOBS[q.obj.mobs?.[0]]?.name || 'them'} (${q.obj.n})` : `Use ${q.obj.item || 'the item'} at each place (${q.obj.n})`,
  start(q, a, r) {
    r.ents = [];
    const props = q.obj.tag ? world.props.filter(p => p.tag === q.obj.tag) : [];
    if (q.obj.on !== 'mob') for (let i = 0; i < q.obj.n; i++) { const p = props[i] ? { x: props[i].x + 1.5, z: props[i].z + 1.5 } : off(a, i / q.obj.n * 6.28 + rnd(-.3, .3), rnd(10, 22)); r.ents.push(thing(q, p, q.obj.kind || 'beacon14', q.obj.thing || 'An old beacon', { label: q.obj.verb || 'Use ' + (q.obj.item || 'it'), chan: 1.2, fn: e => { e.q17 = null; e.kind = q.obj.doneKind || e.kind; R.burst(e.x, e.y + 1.5, e.z, 30, [1, .85, .4], 3, 1, .6); step(q); } })); }
  },
  tick() { },
  act(q, a, r, h) {
    if (q.obj.on !== 'mob') return null;
    const t = S.target && S.target.mob && !S.target.dead && q.obj.mobs.includes(S.target.mob) && dist(h, S.target) < 12 ? S.target : S.ents.find(m => m.mob && !m.dead && q.obj.mobs.includes(m.mob) && dist(h, m) < 9);
    if (!t) return null;
    return { label: `${q.obj.verb || 'Use ' + (q.obj.item || 'it')}: ${t.name}`, fn: () => { if (t.dead) return; Cb.stun?.(h, t, 2.5); R.burst(t.x, t.y + 1, t.z, 20, [.9, .9, .7], 2, .8, .5); floatText(t, q.obj.doneText || 'Caught', '#ffd34d'); setTimeout(() => { if (!t.dead) { t.remove = true; t.dead = true; if (t.spawn) { t.spawn.alive = null; t.spawn.timer = 30; } } }, 900); step(q); } };
  },
};
// ---- puzzle: light them in the right order
const ORDERS = [['Dawn', 'Noon', 'Dusk', 'Midnight', 'as the day goes'], ['Spring', 'Summer', 'Autumn', 'Winter', 'as the year turns'], ['Seed', 'Root', 'Leaf', 'Bloom', 'as a thing grows'], ['Spark', 'Flame', 'Blaze', 'Ash', 'as a fire lives'], ['Child', 'Youth', 'Elder', 'Grave', 'as a life runs'], ['First Bell', 'Second Bell', 'Third Bell', 'Fourth Bell', 'by their numbers']];
export const puzzleOf = q => ORDERS[hash(q.id) % ORDERS.length];
K.puzzle = {
  what: q => `Light the ${q.obj.thing || 'stones'} in the right order (${puzzleOf(q)[4]})`,
  start(q, a, r) {
    const ord = puzzleOf(q); r.ents = []; r.i = 0;
    const pos = [0, 1, 2, 3].sort(() => Math.random() - .5);
    const props = q.obj.tag ? world.props.filter(p => p.tag === q.obj.tag).slice(0, 4) : [];
    for (let k = 0; k < 4; k++) {
      const p = props[k] ? { x: props[k].x + 1.6, z: props[k].z + 1.6 } : off(a, pos[k] / 4 * 6.28 + .4, 7);
      const e = thing(q, p, q.obj.kind || 'wayshrine14', `${q.obj.thing ? q.obj.thing.replace(/s$/, '') : 'Stone'} of ${ord[k]}`, { label: 'Light: ' + ord[k], fn: e2 => this.light(q, r, e2, k) });
      e.ord = k; r.ents.push(e);
    }
    chat('sys', null, `${q.name}: four ${q.obj.thing || 'stones'}. Light them ${ord[4]}.`);
  },
  light(q, r, e, k) {
    if (k !== r.i) {
      for (const x of r.ents) { x.kind = q.obj.kind || 'wayshrine14'; if (x.q17) x.q17.done = false; }
      r.i = 0; S.quests[q.id].n = 0;
      Cb.damage({ name: 'The stones', power: 1, lvl: S.hero.lvl, crit: 0, buffs: [], team: 'enemy' }, S.hero, S.hero.maxHp * .06, 'storm', { noMiss: true });
      floatText(S.hero, 'Wrong. They all go dark.', '#ff8a6a'); return;
    }
    e.kind = q.obj.litKind || 'wayshrinelit14'; R.burst(e.x, e.y + 1.5, e.z, 25, [.6, .9, 1], 2.5, 1, .6); r.i++;
    S.quests[q.id].n = Math.min(q.obj.n, r.i);
    if (r.i >= 4) { if (q.obj.guardian) { r.g = foe(q, off(r.ents[0], 0, 3), { elite: true, name: q.obj.guardian }); r.foes = [r.g]; Cb.addThreat(r.g, S.hero, 3); chat('sys', null, `${q.name}: something answers.`); } else finish(q); }
  },
  tick(q, a, r) { if (r.g && r.g.dead && S.quests[q.id].state === 'active') finish(q); },
};
// ---- investigate: find three clues, then name who did it
const NAMES = ['Aldo Fenn', 'Brisa Coll', 'Cade Marrow', 'Dorrit Vale', 'Edda Thorn', 'Fitch Harrow', 'Garet Lume', 'Hesta Brack', 'Ivo Penn', 'Jory Slade', 'Kell Ashby', 'Lida Crane', 'Merrit Dunn', 'Nell Fairley', 'Orrin Tate', 'Pell Ruddock', 'Quill Hames', 'Roan Bexley', 'Sabe Morrow', 'Tilda Wren', 'Ulla Brann', 'Vesk Corran', 'Wil Tamsey', 'Yara Loft'];
const TRAITS = [['left-handed', 'The cut was made by a left hand.'], ['tall', 'Boot prints, long strides. Someone tall.'], ['smells of tar', 'A smear of tar on the latch.'], ['wears red', 'A thread of red wool caught on a nail.'], ['limps', 'One print is pressed deeper than the other: a limp.'], ['smokes a pipe', 'Pipe ash, still warm, by the door.'], ['has a dog', 'Dog hair on the sill.'], ['can read', 'A note, neatly written. Whoever did this can read.'], ['works with horses', 'Straw and horse sweat on the rag.'], ['wears rings', 'A scratch in the wood, the kind a ring makes.']];
export function caseOf(q) {
  const h = hash(q.id), pickN = (arr, n, s) => { const a = [...arr], out = []; let x = s; for (let i = 0; i < n; i++) { x = Math.imul(x ^ (x >>> 13), 2654435761) >>> 0; out.push(a.splice(x % a.length, 1)[0]); } return out; };
  const people = q.obj.suspects || pickN(NAMES, 3, h).map((n, i) => ({ name: n, role: ['a carter', 'a lodger', 'the night watch', 'a cousin', 'a hired hand', 'a neighbour'][(h >> (i * 3)) % 6] }));
  const tr = pickN(TRAITS, 4, h ^ 99);
  // a written case names its own culprit and its clues speak for themselves; a made-up case uses traits
  const who = q.obj.culprit ?? h % 3;
  people.forEach((p, i) => { p.traits = q.obj.clues ? [] : i === who ? [tr[0][0], tr[1][0]] : i === (who + 1) % 3 ? [tr[0][0], tr[2][0]] : [tr[1][0], tr[3][0]]; });
  return { people, who, clues: q.obj.clues || [tr[0][1], tr[1][1], pick(['Nothing was taken but the one thing.', 'The door was opened, not forced.', 'Whoever it was knew the place.'])] };
}
K.investigate = {
  what: q => `Find the clues (${q.obj.n}), then name who did it`,
  start(q, a, r) {
    const c = caseOf(q); r.c = c; r.ents = []; r.found = 0;
    const props = q.obj.tag ? world.props.filter(p => p.tag === q.obj.tag).slice(0, 3) : [];
    for (let i = 0; i < 3; i++) { const p = props[i] ? { x: props[i].x + 1.4, z: props[i].z - 1.2 } : off(a, i * 2.1 + .3, rnd(5, 11)); r.ents.push(thing(q, p, 'clue17', 'Something out of place', { label: 'Examine', fn: e => { e.remove = true; r.found++; chat('sys', null, `Clue: ${c.clues[r.found - 1]}`); floatText(S.hero, 'A clue', '#ffe08a'); S.quests[q.id].n = Math.min(q.obj.n - 1, r.found); if (r.found >= 3) { S.quests[q.id].solve = true; chat('sys', null, `${q.name}: you have what you need. Name them (the quest's action, or the quest log).`); } } })); }
  },
  tick() { },
  act(q, a, r) { if (!S.quests[q.id].solve) return null; return { label: 'Name who did it', fn: () => accuse(q) }; },
};
X.accuse17 = q => accuse(q);
export function accuse(q) {
  const c = caseOf(q), st = S.quests[q.id];
  X.ui.openSheet('Who did it?', body => {
    body.appendChild(X.ui.el(`<p class="dim" style="margin-top:0">The clues: ${c.clues.map(t => X.ui.esc(t)).join(' ')}</p>`));
    c.people.forEach((p, i) => { const card = X.ui.el(`<div class="card"><h3 style="margin:0">${X.ui.esc(p.name)}</h3><p style="margin:2px 0">${X.ui.esc(p.role)}${p.traits.length ? ': ' + p.traits.join(', ') : ''}.</p><div class="acts"><button>It was ${X.ui.esc(p.name.replace(/^The /, 'the ').replace(/^Something /, 'something '))}</button></div></div>`);
      card.querySelector('button').onclick = () => { X.ui.closeSheet(); st.solve = false; if (i === c.who) { chat('sys', null, q.obj.solved || `${p.name} goes quiet, then very loud, then confesses.`); } else { st.wrong = true; chat('sys', null, q.obj.wrongText || `${p.name} swears it wasn't them. Nobody listens. It'll come out, later, the way these things do.`); } finish(q); };
      body.appendChild(card); });
  });
}
// ---- persuade: talk them round; what you can say depends on who you are
K.persuade = {
  what: q => `Talk ${q.obj.npc?.name || 'them'} round`,
  start(q, a, r) { r.npc = ally(q, a, q.obj.npc || { name: 'The holdout' }, 2); r.npc.spd = 0; r.npc.team = 'npc'; r.npc.q17 = { qid: q.id, label: 'Talk to ' + r.npc.name.split(' ')[0], fn: () => persuade(q, r) }; r.ents = [r.npc]; },
  tick(q, a, r) { if (r.fight && !live(r.foes).length && S.quests[q.id].state === 'active') finish(q, [r.npc.name, 'All right! All right. Have it your way.']); },
};
function persuade(q, r) {
  const h = S.hero, role = CLASSES[h.cls].role, deeds = Object.keys(S.ext?.ach || {}).length, price = 10 + q.lvl * 6;
  const opts = [
    { t: `[Tank] Stand very close and say nothing.`, ok: role === 'tank', need: 'a tank', line: "...Fine. Fine! Step back, would you." },
    { t: `[Healer] Look at the wound they're hiding, and offer to fix it.`, ok: role === 'healer', need: 'a healer', line: "How did you... All right. You've earned a hearing." },
    { t: `[Level ${q.lvl + 5}+] Remind them who cleared the road last week.`, ok: h.lvl >= q.lvl + 5, need: `level ${q.lvl + 5}`, line: "That was you? Oh. Well, then." },
    { t: `[${price} gold] Make it worth their while.`, ok: S.gold >= price, need: `${price} gold`, gold: price, line: 'Now you\'re speaking my language.' },
    { t: `[Deeds 10+] Mention the people who owe you favours.`, ok: deeds >= 10, need: '10 deeds', line: "You know them? ...I'd rather not have them as enemies." },
    { t: 'Lose patience.', ok: true, fight: true },
  ];
  X.ui.openSheet(r.npc.name, body => {
    body.appendChild(X.ui.el(`<div class="say"><b>${X.ui.esc(r.npc.name)}</b><p>${X.ui.esc(fill(q.obj.say0 || "No. Whatever it is, no."))}</p></div>`));
    for (const o of opts) {
      const b = X.ui.el(`<button class="opt" ${o.ok ? '' : 'disabled'} style="display:block;width:100%;margin:4px 0;text-align:left">${X.ui.esc(o.t)}${o.ok ? '' : ` <span class="dim">(needs ${X.ui.esc(o.need)})</span>`}</button>`);
      b.onclick = () => { X.ui.closeSheet(); if (o.fight) { say(r.npc.name, 'Lads!'); r.fight = true; r.foes = bolster(q, r.npc, 2, { from: r.npc, r: 4, at: [h] }); return; } if (o.gold) S.gold -= o.gold; say(r.npc.name, o.line); finish(q); };
      body.appendChild(b);
    }
  });
}
// ---- disguise and stealth: get in, take it, get out. If it goes wrong, fight it out.
function blow(q, r, why) {
  if (r.blown) return; r.blown = true; S.quests[q.id].clean = false;
  chat('sys', null, `${q.name}: ${why} The alarm goes up!`); floatText(S.hero, 'Spotted!', '#ff5a3a', true);
  for (const m of S.ents) if (m.mob && !m.dead && near(m, S.hero, 28)) Cb.addThreat(m, S.hero, 6);
  S.hero.buffs = S.hero.buffs.filter(b => b.id !== 'disguise17' && b.id !== 'sneak17');
  release(r); S.dangers = S.dangers.filter(g => !(r.marks || []).includes(g)); r.marks = [];
}
function heistStart(q, a, r, kind) {
  r.rally = off(a, homeDir(a), 32); r.ents = []; r.foes = []; r.stage = 'rally';
  r.kit = thing(q, r.rally, kind === 'disguise' ? 'cache14' : 'clue17', kind === 'disguise' ? (q.obj.thing || 'A bundle of their colours') : 'A quiet way in', { label: kind === 'disguise' ? 'Put on the disguise' : 'Slip in', fn: e => {
    e.q17 = null; e.remove = true; r.stage = 'in'; S.quests[q.id].clean = true; hold(r, r.rally);
    Cb.buff(S.hero, kind === 'disguise' ? 'disguise17' : 'sneak17', 600, {});
    chat('sys', null, kind === 'disguise' ? `${q.name}: you look the part. Walk, don't run. Don't stand too close. Don't hit anyone.` : `${q.name}: stay out of their sight (the pale cones). Your group waits here.`);
  } });
  r.ents.push(r.kit);
  r.goal = thing(q, a, 'cache14', q.obj.goal || 'Their orders', { label: q.obj.verb || 'Take them', chan: 1, fn: e => { e.q17 = null; e.remove = true; r.stage = 'out'; S.quests[q.id].n = 1; chat('sys', null, `${q.name}: got it. Now back to your group.`); } });
  r.ents.push(r.goal);
  if (kind === 'stealth') { r.sent = []; for (let i = 0; i < 3; i++) { const p = off(a, i * 2.1 + .5, 8); const m = foe(q, p, {}); m.sentry = i * 2.1; m.wanderT = 1e12; m.wander = { x: m.x, z: m.z }; r.sent.push(m); } r.foes = r.sent.slice(); r.marks = []; }
}
function heistTick(q, a, r, dt, kind) {
  const h = S.hero, st = S.quests[q.id];
  if (r.stage === 'rally') return;
  if (r.stage === 'out' && near(h, r.rally, 6)) { release(r); h.buffs = h.buffs.filter(b => b.id !== 'disguise17' && b.id !== 'sneak17'); finish(q, null); if (st.replay || st.clean) chat('sys', null, st.clean ? 'Clean. Nobody saw you.' : 'Not clean, but done.'); return; }
  if (r.blown) return;
  if (kind === 'disguise') {
    const close = S.ents.find(m => m.mob && !m.dead && !m.engaged && near(m, h, 2.6));
    r.close = close ? (r.close || 0) + dt : 0;
    if (r.close > 2) blow(q, r, `${close.name} takes a good look at your face.`);
    if (h.moving > .9 && Cb.spdOf(h) > 1.2) blow(q, r, 'Nobody in their colours runs like that.');
  } else {
    S.dangers = S.dangers.filter(g => !r.marks.includes(g)); r.marks = [];
    let seen = false;
    for (const m of r.sent) {
      if (m.dead || m.engaged) continue;
      m.sentry += dt * .6; m.yaw = m.sentry; m.moving = 0;
      const g = { kind: 'cone', x: m.x, z: m.z, r: 11, yaw: m.yaw, w: .55, t: .3, mine: true, col: '#ffe08a' }; r.marks.push(g); S.dangers.push(g);
      const d = dist(m, h); if (d < 11 && Math.abs(((Math.atan2(h.x - m.x, h.z - m.z) - m.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < .55 && !blocked(m.x, m.z, h.x, h.z)) seen = true;
    }
    r.seen = seen ? (r.seen || 0) + dt : Math.max(0, (r.seen || 0) - dt);
    if (r.seen > .6) blow(q, r, 'A sentry turns and sees you.');
  }
}
K.disguise = { what: q => `Get in disguised and take ${q.obj.goal ? q.obj.goal.toLowerCase() : 'their orders'}`, start(q, a, r) { heistStart(q, a, r, 'disguise'); }, tick(q, a, r, dt) { heistTick(q, a, r, dt, 'disguise'); }, startR: 60 };
K.stealth = { what: q => `Sneak in and take ${q.obj.goal ? q.obj.goal.toLowerCase() : 'it'} unseen`, start(q, a, r) { heistStart(q, a, r, 'stealth'); }, tick(q, a, r, dt) { heistTick(q, a, r, dt, 'stealth'); }, startR: 60 };
// ---- transform: become one of them, listen in
function unform(r) { const h = S.hero; if (r.form && h) { h.kind = r.form; r.form = null; h.buffs = h.buffs.filter(b => b.id !== 'form17'); } }
K.transform = {
  what: q => `Walk among them as one of them, and listen (${q.obj.n})`,
  start(q, a, r) {
    r.rally = off(a, homeDir(a), 30); r.ents = []; r.marks = []; r.stage = 'rally';
    r.ents.push(thing(q, r.rally, 'clue17', q.obj.thing || 'The charm', { label: q.obj.verb || 'Take the shape', fn: e => { e.remove = true; r.stage = 'in'; r.form = S.hero.kind; S.hero.kind = q.obj.form || MOBS[q.obj.mobs?.[0]]?.kind || 'wolf'; Cb.buff(S.hero, 'form17', 600, {}); hold(r, r.rally); R.burst(S.hero.x, S.hero.y + 1, S.hero.z, 30, [.7, .5, 1], 2.5, 1, .6); chat('sys', null, `${q.name}: they'll take you for one of them, as long as you don't attack. Stand near each gathering to listen.`);
      r.pts = [0, 1, 2].map(i => off(a, i * 2.1 + .8, rnd(6, 14))); r.i = 0; r.lt = 0; this.mark(r); } }));
  },
  mark(r) { S.dangers = S.dangers.filter(g => !r.marks.includes(g)); r.marks = []; const p = r.pts?.[r.i]; if (!p) return; const g = { kind: 'circle', x: p.x, z: p.z, r: 3, t: 1e9, mine: true, col: '#c8a2ff' }; r.marks.push(g); S.dangers.push(g); },
  tick(q, a, r, dt) {
    const h = S.hero;
    if (r.stage !== 'in') return;
    if (r.broke) return;
    const p = r.pts[r.i];
    if (p && near(h, p, 3.2)) { r.lt += dt; if (r.lt > 3) { r.lt = 0; r.i++; chat('sys', null, `You overhear: ${pick(q.obj.overheard || ['"...move at dark, when the lamps go..."', '"...the big one says wait. So we wait..."', '"...three more nights, then the village..."'])}`); step(q); if (r.i >= q.obj.n) { unform(r); release(r); R.burst(h.x, h.y + 1, h.z, 30, [.7, .5, 1], 2.5, 1, .6); } else this.mark(r); } }
  },
};
// ---- scene: a staged story moment, a set fight, and a choice
K.scene = {
  what: q => q.obj.what || 'See it through',
  start(q, a, r) {
    world.spots['q17s_' + q.id] = { x: a.x, z: a.z };
    const sid = 'q17_' + q.id, beats = q.obj.beats || [{ who: null, text: q.text }];
    const cams = [[9, 5, 10], [-8, 4, 7], [6, 2.5, -7], [-5, 6, -9]];
    SCENES[sid] = beats.map((b, i) => ({ spot: 'q17s_' + q.id, from: cams[i % cams.length], look: [0, 1.5, 0], who: b.who && (GIVERS[b.who] ? b.who : q.giver), text: b.text }));
    r.stage = 'scene';
    const go = () => { r.stage = 'fight'; const f = q.obj.fight || {}; r.foes = [foe(q, off(a, rnd(0, 6.28), 6), { elite: true, name: f.name, key: f.mob })]; for (let i = 0; i < (f.adds ?? 2); i++) r.foes.push(foe(q, off(a, rnd(0, 6.28), 8), { key: f.addMob })); for (const m of r.foes) Cb.addThreat(m, S.hero, 3); if (f.say) say(r.foes[0].name, f.say); };
    if (!Game.playScene(sid, go)) go();
  },
  tick(q, a, r) {
    if (r.stage !== 'fight' || live(r.foes).length) return;
    r.stage = 'choice';
    const c = q.obj.choice; if (!c) { finish(q); return; }
    X.ui.openSheet(q.name, body => {
      body.appendChild(X.ui.el(`<p style="margin-top:0">${X.ui.esc(fill(c.q))}</p>`));
      for (const o of c.opts) { const b = X.ui.el(`<button class="opt" style="display:block;width:100%;margin:4px 0;text-align:left">${X.ui.esc(o.t)}</button>`); b.onclick = () => { X.ui.closeSheet(); if (o.flag) S.flags[o.flag] = true; S.flags[q.id + '_pick'] = o.k || o.t; if (o.line) say(GIVERS[o.line[0]]?.name || GIVERS[q.giver]?.name || o.line[0], fill(o.line[1])); finish(q); }; body.appendChild(b); }
    });
  },
};

// ---------- the loop ----------
const startR = q => K[q.obj.t17]?.startR || (q.obj.t17 === 'deliver' ? 1e9 : 45);
function act17(h) {
  for (const id in RUN) {
    const r = RUN[id], q = QI[id]; if (!r || r.dead || !q) continue;
    const k = K[q.obj.t17]; const a = anchorOf(q);
    const x = k?.act?.(q, a, r, h); if (x) return x;
  }
  // a thing of ours within reach
  const e = S.ents.find(t => t.q17 && !t.remove && !t.q17.done && t.q17.fn && dist(t, h) < 3.6);
  if (e) return { label: e.q17.label || 'Use', fn: () => use17(e) };
  return null;
}
let chan = null;
function use17(e) {
  const u = e.q17; if (!u || !u.fn) return;
  if (dist(e, S.hero) > 4) { X.ui.toast?.('Too far away'); return; }
  if (u.chan) { chan = { e, t: u.chan, x: S.hero.x, z: S.hero.z }; floatText(S.hero, (u.label || 'Working') + '...', '#ffe08a'); return; }
  u.fn(e);
}
X.act17 = act17; X.use17 = use17; X.RUN17 = RUN;
const QI = {};
export function rq(q) { QI[q.id] = q; }
let tt = 0;
X.tick.push(dt => {
  if (!S.running || !S.hero) return;
  const h = S.hero;
  if (chan) { chan.t -= dt; if (h.dead || Math.hypot(h.x - chan.x, h.z - chan.z) > 1.2) { chan = null; floatText(h, 'Interrupted', '#ff8a6a'); } else if (chan.t <= 0) { const e = chan.e; chan = null; if (!e.remove && e.q17?.fn) e.q17.fn(e); } }
  for (const id in RUN) { const r = RUN[id], q = QI[id]; if (!q) continue; if (r.dead) { if (S.time > r.cool) delete RUN[id]; continue; }
    if (r.done) { if (S.time - r.doneT > 20 || S.quests[id]?.state !== 'done') endRun(id); continue; }
    if (S.quests[id]?.state !== 'active') { endRun(id); continue; }
    try { K[q.obj.t17].tick(q, anchorOf(q), r, dt); } catch (e) { console.warn('q17', id, e); } }
  if ((tt += dt) < .5) return; tt = 0;
  if (h.dead || S.scene) return;
  for (const q of Object.values(QI)) {
    const st = S.quests[q.id]; if (!st || st.state !== 'active' || RUN[q.id]) continue;
    if (!hereOK(q)) continue;
    const a = anchorOf(q); if (!a) continue;
    if (Math.hypot(h.x - a.x, h.z - a.z) > startR(q)) continue;
    if (fighting(a, 18) && q.obj.t17 !== 'deliver') continue;
    RUN[q.id] = {}; try { K[q.obj.t17].start(q, a, RUN[q.id]); } catch (e) { console.warn('q17 start', q.id, e); delete RUN[q.id]; }
  }
});
// a disguise, a borrowed shape or a quiet approach keeps you off their minds
X.noAggro = (m, e) => {
  if (!e.isHero && !S.party.includes(e)) return false;
  if (e.isHero) {
    if (Cb.hasBuff(e, 'disguise17')) return !m.q17ally;
    if (Cb.hasBuff(e, 'form17')) return true;
    if (Cb.hasBuff(e, 'sneak17')) return dist(m, e) > 3 || !!m.sentry;
  }
  if (m.sentry !== undefined && !m.engaged) return true;
  return false;
};
// hitting anything while disguised or in another shape gives you away
{ const prev = X.dmgLog; X.dmgLog = (src, tgt, amt, school) => { prev?.(src, tgt, amt, school); if (src?.isHero && tgt?.mob) for (const id in RUN) { const r = RUN[id], q = QI[id]; if (!q || r.dead) continue;
  if ((q.obj.t17 === 'disguise' || q.obj.t17 === 'stealth') && r.stage === 'in' && !r.blown) blow(q, r, 'You drew steel.');
  if (q.obj.t17 === 'transform' && r.form) { unform(r); r.broke = true; chat('sys', null, `${q.name}: the shape breaks the moment you strike. Go back to the charm and try again.`); fail(q, 'The pack knows you now.'); } } }; }

// ---------- the map, the tracker, the objective line ----------
X.targets17 = q => {
  const r = RUN[q.id], a = hereOK(q) ? anchorOf(q) : null; if (!a) return [];
  if (r?.dest && (q.obj.t17 === 'escort' || q.obj.t17 === 'rescue') && !r.dead) return [{ x: r.dest.x, z: r.dest.z }];
  if (r?.pts && r.i < r.pts.length) return [{ x: r.pts[r.i].x, z: r.pts[r.i].z }];
  if (r?.rally && (r.stage === 'rally' || r.stage === 'out')) return [{ x: r.rally.x, z: r.rally.z }];
  if (q.obj.t17 === 'deliver' && !S.quests[q.id]?.carry) { const g = giverEnt(q.giver); if (g) return [{ x: g.x, z: g.z }]; }
  return [{ x: a.x, z: a.z, r: 14 }];
};
X.track17 = (q, st) => {
  if (!q.obj.t17 || st.state !== 'active') return undefined;
  if (q.obj.t17 === 'deliver') return st.carry ? Math.max(0, Math.ceil(st.until - S.time)) + 's' : 'pick up';
  if (q.obj.t17 === 'investigate' && st.solve) return 'name them';
  if (q.obj.t17 === 'scene') return RUN[q.id] ? 'under way' : 'travel';
  if (['disguise', 'stealth'].includes(q.obj.t17)) { const r = RUN[q.id]; return !r ? 'travel' : r.stage === 'rally' ? (q.obj.t17 === 'disguise' ? 'dress' : 'slip in') : r.stage === 'out' ? 'get out' : r.blown ? 'fight' : 'take it'; }
  return undefined;
};
X.objText = X.objText || []; X.objText.push(q => q.obj.t17 ? (q.obj.what ? fill(q.obj.what) : K[q.obj.t17]?.what(q)) : null);
// a finished stealth or disguise quest can be played again, for the clean run
X.replay17 = q => { const st = S.quests[q.id]; if (!st || st.state !== 'turned' || !['stealth', 'disguise'].includes(q.obj.t17)) return false; st.state = 'active'; st.n = 0; st.replay = true; st.clean = true; Game.save(); return true; };

// ---------- turning old quests into new ones ----------
// rw(id, {t17, ...obj fields}, {name, text, say, done}): the quest keeps its id, giver, level and place in the chains.
export function rw(id, obj, words = {}) {
  const q = QUESTS.find(x => x.id === id); if (!q) return false;
  const old = q.obj;
  const mobs = obj.mobs || old.kill || old.collect || (old.anyMin ? null : null);
  q.obj = { ...obj, mobs: mobs && mobs.length ? mobs : obj.mobs, near: obj.near || old.near, zone: old.zone, dungeon: old.dungeon, n: obj.n || 1, was17: old.kill ? 'kill' : old.collect ? 'collect' : old.inspect ? 'inspect' : '?', tag: obj.tag || old.inspect };
  if (words.name) Object.defineProperty(q, 'name', { value: words.name, writable: true, configurable: true, enumerable: true });
  const def = (k, v) => Object.defineProperty(q, k, { value: v, writable: true, configurable: true, enumerable: true });
  if (words.text || words.say) { const t = words.text || [].concat(words.say)[0]; def('text', t); def('say', [].concat(words.say || t)); }
  if (words.done) def('done', [].concat(words.done));
  q.r17 = true; rq(q); return true;
}
// saves from before Build 17: progress counted the old way starts the new way from zero
X.zone.push(() => { for (const q of Object.values(QI)) { const st = S.quests[q.id]; if (st && st.state === 'active' && !st.v17) { st.v17 = 1; st.n = 0; } } });
export const KINDS = Object.keys(K);
