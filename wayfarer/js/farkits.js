// Wayfarer: dungeon kits (Build 9.3). Every far land's deep place has a line saying what is odd about it. Until now
// that was a line. Now it is a rule the place keeps: one of twenty-two kits, picked by hand for each of the 240
// dungeons. Some kits change what the rooms are (all traps, no traps, floors that give way, nothing but locks);
// the rest are things the place does to you while you are in it (the tide, the cold, the dark, noise, strikes).
// The rule holds on every floor and in the last chamber, and you are told it at the door.
import { sheetWater, WATER } from './caverock.js';
import { G, S, X, on } from './core.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { MOBS } from './data.js';
import { DELVE } from './delve.js';
import { ZONES } from './farzones.js';
import { ZONES2 } from './farzones2.js';

// which kit each dungeon gets, in the order the zone lists its dungeons
const ZK = {
  frost: 'cold brawl lurch steam cold brawl dark regrow time hoard',
  storm: 'tide lurch dark gates tide lurch hoard gates strikes wade',
  isles: 'tide thin lurch traps traps lurch brawl tide regrow gates',
  plains: 'giant steam hoard lurch low works strikes brawl brawl regrow',
  sands: 'gates dark thin hoard works mirror still traps steam wade',
  canyon: 'thin gates tide still hoard dark strikes loud thin regrow',
  jungle: 'regrow time traps wade giant gates works mirror thin regrow',
  river: 'brawl wade forms wade loud tide tide giant gates forms',
  fen: 'lurch wade regrow regrow steam forms gates works wade still',
  peaks: 'low loud loud thin giant strikes dark gates strikes cold',
  fire: 'thin works gates strikes strikes thin mirror strikes steam brawl',
  sky: 'thin strikes hoard brawl works dark lurch gates strikes dark',
  elder: 'time regrow time cold steam loud mirror brawl brawl traps',
  dead: 'dark still mirror lurch regrow gates brawl time dark thin',
  machine: 'works loud traps lurch regrow time steam gates strikes forms',
  under: 'dark loud loud forms strikes thin mirror black mirror still',
  shire: 'steam strikes regrow hoard brawl traps loud mirror still forms',
  empire: 'thin traps wade traps steam forms lurch wade mirror hoard',
  giant: 'giant strikes gates traps low loud giant thin brawl dark',
  bright: 'still forms lurch mirror brawl tide still lurch strikes regrow',
  market: 'hoard forms wade works works dark traps wade thin traps',
  dream: 'time mirror gates gates wade giant forms works time still',
  godbones: 'brawl regrow dark lurch gates lurch brawl loud tide cold',
  hive: 'gates loud brawl wade traps loud giant regrow steam mirror',
};
const KITS = {
  // ---- kits that change the rooms ----
  brawl: { name: 'No traps', line: 'There are no traps down here. There is a great deal else', beats: ['fight', 'fight2', 'ambush', 'rest', 'fight', 'ambush', 'fight2', 'vault'], gates: ['open', 'open', 'lever', 'open', 'key', 'open'] },
  traps: { name: 'All traps', line: 'Whoever built this did not want anybody to walk through it. Look at every floor before you step on it', beats: ['trap', 'darts', 'blades', 'gauntlet', 'rest', 'crumble', 'darts', 'trap', 'blades', 'vault'] },
  thin: { name: 'Thin floors', line: 'The floor is not to be trusted. Keep moving and do not stand on anything cracked', beats: ['crumble', 'fight', 'crumble', 'gauntlet', 'crumble', 'rest', 'crumble', 'ambush'] },
  works: { name: 'Still running', line: 'The machinery is still running. Count the swing of a blade before you go past it', beats: ['blades', 'darts', 'blades', 'fight', 'gauntlet', 'blades', 'rest', 'darts'] },
  hoard: { name: 'A hoard', line: 'There is more to be found here than usual, and it is guarded', beats: ['vault', 'ambush', 'vault', 'fight', 'rest', 'vault', 'ambush', 'fight2'] },
  gates: { name: 'Every way shut', line: 'Every way on is shut. What opens it is always on this side of the door', beats: ['fight', 'rest', 'trap', 'fight2', 'darts', 'ambush', 'vault', 'blades'], gates: ['lever', 'key', 'brazier', 'lever', 'block', 'key', 'lever', 'key'] },
  forms: { name: 'No monsters', line: 'Nothing lives here but the one at the bottom. There are locks, and there are traps', beats: ['rest', 'trap', 'vault', 'darts', 'rest', 'blades', 'crumble', 'vault'], gates: ['key', 'lever', 'block', 'key', 'brazier', 'lever'], noMobs: 1 },
  // ---- kits that do something to you ----
  dark: { name: 'Dark', line: 'It is dark past arm\'s length. A torch or a lantern in your hand helps a good deal' },
  black: { name: 'No light', line: 'No light works past the door. Yours will not, either' },
  steam: { name: 'Steam', line: 'You cannot see further than a few steps. Neither can they' },
  tide: { name: 'It floods', line: 'It floods on a clock. When you hear it coming, get to a lamp; the lamps are above the water line' },
  wade: { name: 'Wading', line: 'You wade the whole way. Everything is slower, and running is slowest of all' },
  still: { name: 'Keep moving', line: 'Do not stand still. Something here finds you when you stop' },
  loud: { name: 'Quiet', line: 'Keep quiet. Running and swinging carry, and things wake. Sneaking does not carry' },
  cold: { name: 'Cold', line: 'The cold gets in if you are away from a flame for long. Go from fire to fire' },
  strikes: { name: 'Strikes', line: 'Something comes down where you are standing, every few breaths. It gives a moment\'s warning. Use it' },
  lurch: { name: 'It moves', line: 'The whole place shifts under you now and then. Stay clear of edges and blades when it does' },
  regrow: { name: 'They get up', line: 'What you put down here gets up again, once. Do not linger over the bodies' },
  time: { name: 'Lost hours', line: 'Time is odd here. Each stair costs six hours you will not remember spending' },
  mirror: { name: 'A copy of you', line: 'On every floor there is something that has your shape. It is about as strong as you are' },
  giant: { name: 'Built big', line: 'Everything here is built for something bigger than you, and so are the things that live in it' },
  low: { name: 'Low roof', line: 'The roof is low. Do not run' },
};
const cap = s => s[0].toUpperCase() + s.slice(1);
const ALLZ = [...ZONES, ...ZONES2].filter((z, i, a) => a.findIndex(q => q.id === z.id) === i), T = { force: null };      // farscript.js may already have joined the two lists
export function kitOf(L) { const z = ALLZ.find(q => q.id === L?.zone), row = (ZK[L?.zone] || '').split(' '); let i = z ? z.dungeons.findIndex(d => (d.name || d[0]) === L.dungeon?.name) : -1; if (i < 0) i = 0; const id = KITS[T.force] ? T.force : KITS[row[i]] ? row[i] : 'brawl'; return { id, ...KITS[id] }; }
X.farKitOf = kitOf;
X.farKitLine = L => { const k = kitOf(L); return `${k.line}.`; };
// fardeep.js calls this when it puts a dungeon on the books
X.farKitFor = (L, D) => { const k = kitOf(L); D.kit = k.id; if (k.beats) D.beats = k.beats; if (k.gates) D.gates = k.gates; return D; };

const FLOOD = /coin|grain|honey|gold/, PALE = /sheet|linen|salt|paper/, DYE = /dye/;
const plane = (w, col, y) => { const g = new GB(); g.plane(w, w, { p: [0, 0, 0], r: [-Math.PI / 2, 0, 0], col }); const m = g.mesh(M.worldIn); m.position.y = y; return m; };
// ---------- dress a cell when it is built ----------
{ const b0 = X.buildCell; X.buildCell = id => { const c = b0?.(id) || null, m = /^(fd[a-z]{4})(_d\d)?$/.exec(id); if (!c || !m || c.kit) return c; const L = X.farDeepTest?.fromKey(m[1]); if (!L) return c; return dressKit(c, kitOf(L), L, `${cap(L.dungeon.name)}: ${L.dungeon.odd}`); }; }
X.farKitDress = (c, q) => c && !c.kit && KITS[q.kit] ? dressKit(c, { id: q.kit, ...KITS[q.kit] }, q.L, cap(q.name)) : c;
function dressKit(c, k, L, said) { c.kit = k.id; c.kitL = L; c.kitS = {}; c.kitSaid = said;
  const wc = WATER[c.floorKind] || WATER.sea, txt = said, span = (Math.max(c.grid?.cols || 0, c.meta?.N || (c.dv ? 25 : 13)) + 4) * 4;
  if (k.id === 'dark' || k.id === 'black') { c.amb = { ...c.amb, near: 5, far: 15, sun: [.4, .4, .5], shade: [.12, .12, .16], fog: '#020204' }; }
  if (k.id === 'steam') c.amb = { ...c.amb, near: 6, far: 17, fog: /smoke|wicker|ash/i.test(txt) ? '#6a6660' : '#c8d0d0', sun: [.9, .9, .9], shade: [.6, .6, .62] };
  if (k.id === 'tide') { c.kitWater = sheetWater(span, { a: .8, deep: wc[0], shallow: wc[1] }); c.kitWater.position.y = -.4; c.group.add(c.kitWater); }
  if (k.id === 'wade') { c.kitWater = FLOOD.test(txt) || PALE.test(txt) ? plane(span, FLOOD.test(txt) ? 0xd9a441 : 0xe8e4d8, .36) : sheetWater(span, DYE.test(txt) ? { a: .85, deep: '#3a1458', shallow: '#9a4ac0' } : { a: .62, deep: wc[0], shallow: wc[1] }); c.kitWater.position.y = .36; c.group.add(c.kitWater); }
  if (k.noMobs && c.dv) c.mobs = c.mobs.filter(q => q.mini);
  return c; }
// ---------- arriving ----------
on('enter', () => { const c = G.cell, p = G.player; if (!c?.kit) return; const k = KITS[c.kit], L = c.kitL; c.kitS = { t: 0, n: 0 };
  if (!c.dv || c.dvFloor === 1) X.toast?.(`${c.kitSaid || cap(L.dungeon.name)}. ${k.line}.`, 'quest');
  if (c.kit === 'time') { S.clock += 360; X.toast?.('Six hours went by on the stair. You did not notice any of them.', 'warn'); }
  if (c.kit === 'giant') for (const e of G.ents) { if (e === p || !e.dkey || !e.dkey.startsWith(c.id + '_m') || e.kitDone) continue; e.kitDone = 1; e.model?.root?.scale.multiplyScalar(1.4); e.hpMax = Math.round(e.hpMax * 1.6); e.hp = e.hpMax; e.dmgK = (e.dmgK || 1) * 1.25; } });
// what gets up again
on('kill', e => { const c = G.cell; if (c?.kit !== 'regrow' || !e?.dkey || !e.dkey.startsWith(c.id + '_m') || e.farBossOf || e.mini || e.kitAgain || !MOBS[e.mk]) return; (c.kitS.back = c.kitS.back || []).push({ mk: e.mk, x: e.x, z: e.z, name: e.name, hp: e.hpMax, dmgK: e.dmgK, t: 20 }); });
// ---------- helpers ----------
const lvl = () => S.lvl || 1;
const hurt = (p, frac, flat = 0) => { if (p.iframe > 0) return; C.damage(null, p, Math.max(2, R.maxHp() * frac + flat), { el: 'phys' }); };
const nearFire = (c, p, r) => (c.fires || []).some(f => Math.hypot(f.x - p.x, f.z - p.z) < r);
const okSpot = (c, x, z) => c.dv ? c.dv.floor(x, z) : Math.abs(x) < 20 && Math.abs(z) < 16;
const spotBy = (c, p, d) => { for (let i = 0; i < 8; i++) { const a = i * .785 + (c.kitS.n || 0), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (okSpot(c, x, z)) return { x, z }; } return { x: p.x, z: p.z }; };
const pool = c => (DELVE[c.dvOf || c.id]?.mobs || ['skeleton']).filter(m => MOBS[m]);
function foe(c, mk, at, name, L) { if (!MOBS[mk]) return null; const e = Gm.spawnMob(mk, at.x, at.z, {}), k = 1 + (L?.level || 0) * .05; e.hpMax = Math.round(e.hpMax * k); e.hp = e.hpMax; e.dmgK = 1 + (L?.level || 0) * .035; e.hostilePC = true; if (name) e.name = name; if (e.ai) e.ai.tgt = G.player; V.poof?.(e.x, 1, e.z); return e; }
// (the mist starts just beyond you, wherever the camera stands. What is lost in it has no shadow either)
X.dimShadows = c => { const q = G.cam?.position, far = (c.amb?.far || 40) * .72; if (q) for (const e of G.ents) if (e !== G.player && e.shadow) e.shadow.visible = !e.far && !e.dead && Math.hypot(e.x - q.x, e.z - q.z) < far; };
// ---------- the rules, every frame ----------
function tick(dt) { const c = G.cell, p = G.player; if (!c?.kit || !p || p.dead || G.menu) return; const s = c.kitS || (c.kitS = { t: 0, n: 0 }), id = c.kit, L = c.kitL; s.t += dt;
  const lx = s.lx ?? p.x, lz = s.lz ?? p.z; let dx = p.x - lx, dz = p.z - lz; if (Math.hypot(dx, dz) > 3) dx = dz = 0; const sp = Math.hypot(dx, dz) / Math.max(dt, .001);
  const drag = k => { p.x -= dx * k; p.z -= dz * k; };
  if (id === 'dark') { const lit = S.eq?.light || R.hasFxP?.('light'); c.amb.near = lit ? 8 : 5; c.amb.far = lit ? 32 : 15; }
  if (id === 'dark' || id === 'steam' || id === 'black') X.dimShadows(c);
  if (id === 'steam' && Math.random() < dt * 3) V.smoke?.(p.x + (Math.random() - .5) * 8, .4, p.z + (Math.random() - .5) * 8);
  if (id === 'tide') { const ph = s.t % 34, w = c.kitWater; let y = -.4; if (ph > 22 && ph <= 27) y = -.4 + (ph - 22) / 5 * 1.3; else if (ph > 27 && ph <= 32) y = .9; else if (ph > 32) y = .9 - (ph - 32) / 2 * 1.3; if (w) w.position.y = y;
    if (ph > 22 && !s.warn) { s.warn = 1; X.sfx?.('door'); X.toast?.('You can hear the water coming. Get to a lamp.', 'warn'); } if (ph < 22) s.warn = 0;
    if (y > .3) { const safe = nearFire(c, p, 3.2); if (!safe) { drag(.45); s.dr = (s.dr || 0) + dt; if (s.dr > 2) { s.dr = 0; hurt(p, .05); V.splash?.(p.x, 1, p.z, 8); X.toast?.('You are under it. The lamps are above the water.', 'warn', 'tidetip'); } } else s.dr = 0; } }
  if (id === 'wade') { drag((sp > 5 ? .45 : .25) * (c.hole ? .6 : 1)); if (sp > 1 && Math.random() < dt * 4) V.splash?.(p.x, .4, p.z, 2); }
  if (id === 'still') { if (sp < .6) s.idle = (s.idle || 0) + dt; else s.idle = 0; if (s.idle > 2.5) { s.idle = 1.5; hurt(p, .04); X.toast?.('Standing still was the mistake. Move.', 'warn', 'stilltip'); V.dust?.(p.x, .2, p.z, 6); } }
  if (id === 'low' && sp > 5.2) { s.bang = (s.bang || 0) + dt; if (s.bang > 1.2) { s.bang = 0; hurt(p, .03); G.shake = .3; X.sfx?.('land'); X.toast?.('You have hit your head on the roof. Walk.', 'warn', 'lowtip'); } }
  if (id === 'cold') { const warm = nearFire(c, p, 4.5); s.cold = Math.max(0, Math.min(1, (s.cold || 0) + (warm ? -dt / 3 : dt / 28))); if (s.cold > .6 && !s.told) { s.told = 1; X.toast?.('The cold is getting in. Find a flame.', 'warn'); } if (s.cold < .3) s.told = 0;
    if (s.cold >= 1) { drag(.35); s.bite = (s.bite || 0) + dt; if (s.bite > 2) { s.bite = 0; hurt(p, .04); X.toast?.('You cannot feel your hands. Get to a fire.', 'warn', 'coldtip'); } } }
  if (id === 'loud') { const act = !!p.act; if (sp > 5.2) s.noise = (s.noise || 0) + dt * .4; if (act && !s.wasAct) s.noise = (s.noise || 0) + .2; s.wasAct = act; if (p.sneak || sp < 1) s.noise = Math.max(0, (s.noise || 0) - dt * .12);
    if (s.noise > .55 && !s.told) { s.told = 1; X.toast?.('That carried. Something turned over in its sleep.', 'warn'); } if (s.noise < .2) s.told = 0;
    if (s.noise >= 1 && (s.woke || 0) < 3) { s.noise = 0; s.woke = (s.woke || 0) + 1; s.n++; const ml = pool(c); for (let i = 0; i < 2; i++) { s.n++; foe(c, ml[(s.woke + i) % ml.length], spotBy(c, p, 7), null, L); } X.sfx?.('deny'); X.toast?.('You were heard. Two of them are awake now.', 'warn'); } else if (s.noise >= 1) s.noise = .5; }
  if (id === 'strikes') { const hot = c.amb?.fog === '#120604', col = hot ? [1, .55, .2] : [.75, .85, 1]; s.cd = (s.cd ?? 3) - dt;
    if (s.hit) { s.hit.t -= dt; if (Math.random() < dt * 30) V.rune?.(s.hit.x + (Math.random() - .5) * 2.6, .15, s.hit.z + (Math.random() - .5) * 2.6, col); if (s.hit.t <= 0) { const h = s.hit; s.hit = null; V.burst?.(h.x, 1, h.z, col, 26, 8); V.dust?.(h.x, .2, h.z, 8); G.shake = .4; X.sfx?.('anvil'); if (Math.hypot(p.x - h.x, p.z - h.z) < 2.3 && !(p.iframe > 0)) { C.damage(null, p, 8 + lvl() * 1.4, { el: 'phys' }); X.toast?.('It marks the spot first. Step off the mark.', 'warn', 'striketip'); } for (const e of G.ents) if (e !== p && !e.dead && e.t === 'mob' && Math.hypot(e.x - h.x, e.z - h.z) < 2.3) C.damage(p, e, 10 + lvl(), { el: 'phys', stagger: .4 }); } }
    else if (s.cd <= 0) { s.cd = 4.6; s.hit = { x: p.x, z: p.z, t: 1.15 }; X.sfx?.('ui'); } }
  if (id === 'lurch') { s.cd = (s.cd ?? 7) - dt; if (s.cd <= 1 && !s.warn) { s.warn = 1; X.sfx?.('door'); G.shake = .15; } if (s.cd <= 0) { s.cd = 9; s.warn = 0; s.n++; const a = s.n * 2.4; s.push = { t: .5, x: Math.sin(a), z: Math.cos(a) }; G.shake = .7; X.sfx?.('land'); X.toast?.('The floor goes sideways for a moment.', 'warn', 'lurchtip'); }
    if (s.push) { s.push.t -= dt; const nx = p.x + s.push.x * dt * 5, nz = p.z + s.push.z * dt * 5; if (okSpot(c, nx + s.push.x, nz + s.push.z)) { p.x = nx; p.z = nz; } if (s.push.t <= 0) s.push = null; } }
  if (id === 'regrow' && s.back) for (let i = s.back.length - 1; i >= 0; i--) { const b = s.back[i]; b.t -= dt; if (b.t > 0 || Math.hypot(p.x - b.x, p.z - b.z) < 5) continue; s.back.splice(i, 1); if (!MOBS[b.mk]) continue; const e = Gm.spawnMob(b.mk, b.x, b.z, {}); e.name = b.name; e.hpMax = Math.round(b.hp * .7); e.hp = e.hpMax; e.dmgK = b.dmgK; e.hostilePC = true; e.kitAgain = 1; V.poof?.(e.x, 1, e.z); X.toast?.(`${b.name} gets up again.`, 'warn', 'regrowtip'); }
  if (id === 'mirror' && c.dv && !s.mir && s.t > 1.5) { s.mir = 1; const key = `${c.id}_kitm`, d = S.world.dead?.[key]; if (!d) { const mk = MOBS.bandit ? 'bandit' : pool(c)[0], at = spotBy(c, p, 9); if (MOBS[mk]) { const e = Gm.spawnMob(mk, at.x, at.z, { dkey: key }); e.name = `Somebody with ${S.name || 'the Wayfarer'}\'s Face`; e.hpMax = Math.round(R.maxHp() * 1.2); e.hp = e.hpMax; e.dmgK = 1 + (L?.level || 0) * .035; e.lvl = lvl(); e.hostilePC = true; if (e.ai) e.ai.tgt = p; V.poof?.(e.x, 1, e.z); X.toast?.('Somebody is standing across the room. It is you.', 'warn'); } } }
  s.lx = p.x; s.lz = p.z; }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); }; }
Object.assign(T, { KITS, ZK, kitOf, tick, ALLZ }); X.farKitTest = T;
