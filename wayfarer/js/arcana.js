// Wayfarer: how the new magic works (Build 13.3). The spells themselves are in spellbook.js.
//   - Hold the cast key (or the blue button) to charge a spell: up to four-fifths stronger, with a wider area and
//     longer effects, for up to nine-tenths more mana. A quick press casts it plain.
//   - Press Both Hands (its own button, or H) before casting, with no shield and no two-handed weapon: the next cast is much stronger, much dearer (Build 15.5; it was block + cast).
//   - The new kinds of spell: cleanse, dispel, intervene, command, dismiss, tend, transmute, host.
//   - Levitate, flight, slow fall, jump and water walking move you; detect life, the dead and treasure mark them
//     through walls; reflect, absorb and resist magic turn spells; silence, frenzy, blind and sunder work on foes.
import * as THREE from './three.js';
import { G, S, X, dist, damp, rnd, clamp, angDiff } from './core.js';
import { SPELLS, EFFECTS, ITEMS, TIER_NEED } from './data.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as C from './combat.js';
import { V } from './vfx.js';

const P = () => G.player;
const has = (e, id) => !!e?.fx?.some(f => f.id === id);
const mag = (e, id) => R.fxSum(e?.fx || [], id);

// ---------- charging and both hands ----------
let ch = null;      // { t } while the cast key is held
const chT = () => X.chTime?.() ?? 1.4;
X.chargedSpell = (sp, o) => { const k = o.spread || 1; return { ...sp, area: sp.area ? sp.area * k : sp.area, fx: sp.fx ? sp.fx.map(f => [f[0], f[1], f[2] ? Math.round(f[2] * k) : f[2]]) : sp.fx, dur: sp.dur ? Math.round(sp.dur * k) : sp.dur }; };
function release(p, I) {
  const u = ch ? clamp((performance.now() - ch.t0) / 1000 / chT(), 0, 1) : 0; ch = null; if (!S.spell) return C.castSpell(S.spell);
  const free2 = !S.eq.shield && !ITEMS[S.eq.weapon]?.twoH, dual = !!G.dualArm && free2, o = { k: 1 + u * .9, pow: 1 + u * .8, spread: 1 + u * .5 };
  if (dual) { o.k *= 2.2; o.pow *= 1.75; o.spread *= 1.4; }
  if (u > .2 || dual) X.toast?.(`${dual ? 'Both hands' : ''}${dual && u > .2 ? ', ' : ''}${u > .2 ? `charged ${Math.round(u * 100)}%` : ''}`, 'skill', 'charge');
  if (G.dualArm && !free2) X.toast?.('Both hands need to be free: no shield and no two-handed weapon.', 'warn'); G.dualArm = false; X.dualSync?.();
  C.castSpell(S.spell, o);
}
X.castInput = (p, I, free) => {
  if (ch) { if (!I.castHeld) { if (free) release(p, I); else ch = null; } return; }
  if (I.cast && free) { if (I.castHeld) ch = { t0: performance.now() }; else release(p, I); }
};
// ---------- the new kinds ----------
X.selfKinds = { mass: 1, cleanse: 1, intervene: 1, dismiss: 1, tend: 1, transmute: 1, host: 1 };
const lvCap = sv => 4 + sv * .22;
function aimed(p, range = 22) { let t = G.lockOn && !G.lockOn.dead ? G.lockOn : null, bs = 1e9; if (!t) for (const e of G.ents) { if (e === p || e.dead) continue; const d = dist(e, p), a = Math.abs(angDiff(G.camYaw + Math.PI, Math.atan2(e.x - p.x, e.z - p.z))); if (d < range && a < .5 && d + a * 20 < bs) { bs = d + a * 20; t = e; } } return t; }
const isUndead = e => !!(e.def?.undead || e.raised || e.def?.model?.[0] === 'spirit');
function strip(t, power, src, dmg) {      // dispel one thing: its good effects, and it, if it was summoned and weaker than the spell
  let n = 0; t.fx = (t.fx || []).filter(f => { const good = EFFECTS[f.id]?.good; if (good && power > 0) { power -= Math.max(5, f.mag || 5); n++; return false; } return true; });
  const summoned = t.timer !== undefined || t.raised || t.cmdT > 0;
  if (summoned && t !== P() && (t.lvl || 1) * 6 <= power + 20) { if (t.cmdT > 0) endCommand(t); else t.timer = 0; n++; }
  if (dmg && n) C.damage(src, t, dmg * n, { el: 'storm', magic: true });
  V.burst(t.x, t.y + 1.2, t.z, [.75, .55, 1], 10, 2.5); return n;
}
function doorTo(to) { const v = G.cells?.vale; return v?.objs?.find(o => o.kind === 'door' && o.to === to) || null; }
function endCommand(e) { e.cmdT = 0; e.team = e.cmdFrom || e.team; e.cmdFrom = null; if (e.cmdAngry) { e.hostilePC = true; if (e.ai) e.ai.tgt = P(); } V.puff?.(e.x, e.y + 1.2, e.z, 3, [.6, .5, 1], .4); }
X.castKinds = {
  cleanse: (p, sp, mul) => { const cap = sp.mag * mul; let n = 0; p.fx = p.fx.filter(f => { const bad = EFFECTS[f.id]?.bad; if (bad && (f.mag <= cap || f.mag <= 1)) { n++; return false; } return true; }); V.heal(p.x, p.y, p.z, sp.col); X.sfx?.('heal'); X.toast?.(n ? `Lifted ${n} ${n === 1 ? 'thing' : 'things'} from you.` : 'Nothing on you to lift.', n ? '' : 'warn'); return n > 0; },
  dispel: (p, sp, mul) => { const pw = sp.mag * mul; X.sfx?.('cast');
    if (sp.area) { let n = 0; for (const e of G.ents.slice()) if (e !== p && !e.dead && dist(e, p) < sp.area && e.team !== 'summon' && (e.hostilePC || C.hostile(e, p) || e.ai?.tgt === p)) n += strip(e, pw, p, sp.dmg); V.burst(p.x, p.y + 1, p.z, sp.col, 26, sp.area); return true; }
    const t = aimed(p); if (!t) { X.toast?.('Nothing in front of you to dispel.', 'warn'); return false; } X.spellAt?.(sp, t); const n = strip(t, pw, p, sp.dmg); X.toast?.(n ? `${t.name || 'It'} loses ${n} ${n === 1 ? 'spell' : 'spells'}.` : `Nothing on ${t.name || 'it'} to dispel.`); if (t.t === 'npc' && t.law) Gm.commit('assault', 0, t); return true; },
  intervene: (p, sp) => { const d = doorTo(sp.dest === 'temple' ? 'in_temple' : 'in_registrar'); if (!d) { X.toast?.('Nothing answers here.', 'warn'); return false; }
    const b = d.b, ox = b ? d.x - b.x : 0, oz = b ? d.z - b.z : 1, L = Math.hypot(ox, oz) || 1; V.poof(p.x, p.y + 1, p.z, sp.col); X.sfx?.('poof');
    Gm.enterCell('vale', { x: d.x + ox / L * 2.4, z: d.z + oz / L * 2.4, yaw: Math.atan2(ox, oz) }); X.spellAt?.(sp, p); X.toast?.(sp.dest === 'temple' ? 'The Four bring you to their door.' : 'You stand at the Registrar\'s door.'); return true; },
  command: (p, sp, mul, sv) => { const t = aimed(p, 20); const ok = t && (sp.cmd === 'beast' ? t.def?.beast : sp.cmd === 'undead' ? isUndead(t) : (t.t === 'npc' || t.def?.person || t.model?.kind === 'human') && !isUndead(t));
    if (!ok) { X.toast?.('Nothing here it will work on.', 'warn'); return false; } if ((t.lvl || 1) > lvCap(sv) * mul * (sp.capK || 1) || t.def?.named) { X.toast?.(`${t.name} shrugs it off.`, 'warn'); return true; }
    if (!t.cmdT) { t.cmdFrom = t.team; t.cmdAngry = sp.cmd === 'person' || !!t.hostilePC; } t.team = 'summon'; t.cmdT = sp.dur * mul; t.hostilePC = false; if (t.ai) t.ai.tgt = null; X.spellAt?.(sp, t); V.burst(t.x, t.y + 1.2, t.z, sp.col, 12, 2.5); X.sfx?.('cast');
    if (t.t === 'npc' && t.law) Gm.commit('assault', 0, t); X.toast?.(`${t.name} fights for you, for now.`); return true; },
  dismiss: p => { let n = 0; for (const e of G.ents) if (e.team === 'summon' && !e.dead && !e.follower && (e.timer !== undefined || e.raised || e.cmdT > 0)) { if (e.cmdT > 0) endCommand(e); else e.timer = 0; n++; } X.toast?.(n ? 'They go back.' : 'Nothing of yours to send back.', n ? '' : 'warn'); return n > 0; },
  tend: (p, sp, mul) => { let n = 0; for (const e of G.ents) if (e.team === 'summon' && !e.dead && !e.follower && dist(e, p) < 30) { e.hp = Math.min(e.hpMax, e.hp + sp.amt * mul); if (e.timer !== undefined) e.timer += 20; V.heal(e.x, e.y, e.z, sp.col); n++; } X.sfx?.('heal'); if (!n) X.toast?.('Nothing of yours near to tend.', 'warn'); return n > 0; },
  transmute: (p, sp) => { if (!R.itemCount(sp.from)) { X.toast?.(`You carry no ${ITEMS[sp.from]?.name || 'ore'}.`, 'warn'); return false; } R.removeItem(sp.from, 1); R.addItem(sp.to, 1); V.magic(p.x, p.y + 1.2, p.z, sp.col, 10, .5); X.toast?.(`${ITEMS[sp.from].name} becomes ${ITEMS[sp.to].name}.`, 'loot'); return true; },
  mass: (p, sp, mul, sv) => { let n = 0; V.burst(p.x, p.y + .4, p.z, sp.col, 22, sp.area * 1.3); X.sfx?.('cast');
    for (const t of G.ents) { if (t === p || t.dead || t.team === 'summon' || t.follower || dist(t, p) > sp.area * 1) continue; if (sp.only === 'beast' && !t.def?.beast) continue; if (sp.only === 'undead' && !isUndead(t)) continue;
      if ((t.lvl || 1) > lvCap(sv) * mul * (sp.capK || 1) || (t.def?.named && sp.fx[0][0] !== 'blind')) continue; for (const f of sp.fx) { const cur = t.fx.find(q => q.id === f[0]); if (cur) cur.t = Math.max(cur.t, f[2]); else t.fx.push({ id: f[0], mag: f[1], t: f[2], a: 0 }); }
      if (sp.fx.some(f => f[0] === 'calm')) { t.hostilePC = false; if (t.ai) t.ai.tgt = null; } else if (t.t === 'npc' && t.law && !sp.illegal) Gm.commit('assault', 0, t); V.burst(t.x, t.y + 1.2, t.z, sp.col, 6, 1.5); n++; }
    if (!n) X.toast?.('Nobody near enough that it would work on.', 'warn'); return true; },
  host: (p, sp, mul) => { const list = G.ents.filter(e => e.dead && !e.raised && e.t !== 'pc' && !e.def?.ghostly && dist(e, p) < 12).sort((a, b) => dist(a, p) - dist(b, p)).slice(0, sp.count || 3);      // Build 16.2: 'count', so the spell keeps its name (it showed as '3')
    if (!list.length) { X.toast?.('Nobody here to ask.', 'warn'); return false; } for (const t of list) { t.dead = false; t.deadT = 0; t.hp = t.hpMax * .8 * Math.min(1.5, mul); t.team = 'summon'; t.hostilePC = false; t.raised = true; t.timer = sp.dur; t.loot = []; t.ai = { st: 'idle', t: 0 }; t.fx = []; X.spellAt?.(sp, t); V.poof(t.x, t.y + 1, t.z, sp.col); } X.sfx?.('poof'); return true; },
};
// ---------- moving ----------
X.floatLift = (p, I, held) => { p.float = has(p, 'flight') ? 2 : has(p, 'levitate') ? 1 : 0; if (p.float && p.grounded && I.jumpHeld && !held && !p.ride && !p.boat) { p.grounded = false; p.vy = 3; } };
X.floatVy = (p, I, dt) => { if (p.float && !p.swim) { const up = p.float === 2 ? 7 : 3.5; p.vy = damp(p.vy, I.jumpHeld ? up : p.sneak ? -4.5 : 0, 5, dt); return true; } if (mag(p, 'slowfall') > 0 && p.vy < -4) p.vy = -4; return false; };
// ---------- spells that strike you, and you them ----------
const elemWas = X.elemHit;
X.elemHit = (src, tgt, amt, el, o) => {
  amt = elemWas ? elemWas(src, tgt, amt, el, o) ?? amt : amt; const p = P(), d = tgt.def || {};
  if (o.only === 'conjured') amt *= tgt.team === 'summon' && tgt !== p || tgt.timer !== undefined || isUndead(tgt) ? 1.6 : .15;
  if (src && src !== p && has(src, 'weak')) amt *= 1 - Math.min(.7, mag(src, 'weak') / 100);
  if (o.magic && !o.reflected && amt > 0) {
    let res = mag(tgt, 'resMagic'); if (el === 'storm') res += mag(tgt, 'resStorm'); if (el === 'shadow') res += mag(tgt, 'resShadow'); if (tgt === p) res += R.fxP('resMagic') - mag(p, 'resMagic');
    amt *= 1 - Math.min(.85, res / 100);
    const rf = Math.min(.9, (tgt === p ? R.fxP('reflect') : mag(tgt, 'reflect')) / 100); if (rf > 0 && src && src !== tgt && !src.dead) { const back = amt * rf; amt -= back; V.burst(tgt.x, tgt.y + 1.2, tgt.z, [.8, .6, 1], 8, 2); C.damage(tgt, src, back, { el, magic: true, reflected: true }); if (tgt === p) X.toast?.('Turned back.', 'skill', 'reflect'); }
    const ab = Math.min(.9, (tgt === p ? R.fxP('absorb') : mag(tgt, 'absorb')) / 100); if (ab > 0) { const got = amt * ab; amt -= got; if (tgt === p) p.mp = Math.min(R.maxMp(), p.mp + got); else if (tgt.mp != null) tgt.mp += got; V.burst(tgt.x, tgt.y + 1.2, tgt.z, [.4, .6, 1], 6, 1.5); }
  }
  if ((el === 'poison' || o.poison) && tgt === p) amt *= 1 - Math.min(.85, R.fxP('resPoison') / 100);
  return amt;
};
// ---------- each frame: detection marks, the charge ring, commands running out ----------
let box = null, ring = null; const dots = []; const _v = new THREE.Vector3();
function ensure() { if (box) return; box = document.createElement('div'); box.id = 'detect'; box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3'; document.body.appendChild(box);
  ring = document.createElement('div'); ring.style.cssText = 'position:fixed;left:50%;top:58%;width:64px;height:8px;margin-left:-32px;border-radius:5px;background:rgba(10,18,24,.55);border:2px solid rgba(255,255,255,.8);display:none;overflow:hidden;z-index:4'; ring.innerHTML = '<i style="display:block;height:100%;width:0;background:#7ab8ff"></i>'; document.body.appendChild(ring); }
function dot(i, x, y, col, big) { let d = dots[i]; if (!d) { d = document.createElement('div'); d.style.cssText = 'position:absolute;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 6px currentColor'; box.appendChild(d); dots[i] = d; } const s = big ? 11 : 8; d.style.width = d.style.height = s + 'px'; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.background = col; d.style.color = col; d.style.display = ''; }
function detectFrame() { const p = P(); if (!p || !G.cam || G.menu) { if (box) for (const d of dots) d.style.display = 'none'; return; } const L = mag(p, 'detLife'), D = mag(p, 'detDead'), T = mag(p, 'detTreasure'); let n = 0;
  if (L || D || T) { const w = innerWidth, h = innerHeight, put = (x, y, z, col, big) => { if (n >= 60) return; _v.set(x, y, z).project(G.cam); if (_v.z > 1 || Math.abs(_v.x) > 1.05 || Math.abs(_v.y) > 1.05) return; dot(n++, (_v.x * .5 + .5) * w, (-_v.y * .5 + .5) * h, col, big); };
    for (const e of G.ents) { if (e === p || e.dead || e.gone || e.far) continue; const d = dist(e, p), u = isUndead(e); if (u ? d < D : d < L && !e.def?.farm) put(e.x, e.y + (e.h || 1.6) * .7, e.z, u ? '#bfe6ff' : e.hostilePC || C.hostile(e, p) ? '#ff6a5a' : '#7aef7a', e.def?.named); }
    if (T) for (const o of G.cell?.objs || []) { if (o.gone || dist(o, p) > T) continue; if (o.kind === 'item' || (o.cid && (o.kind === 'container' || o.kind === 'chest'))) put(o.x, (o.y || 0) + .8, o.z, '#ffd45a'); } }
  for (let i = n; i < dots.length; i++) dots[i].style.display = 'none'; }
function commandFrame(dt) { for (const e of G.ents) if (e.cmdT > 0) { e.cmdT -= dt; if (e.cmdT <= 0 || e.dead) endCommand(e); } }
const hudWas = X.hud;
X.hud = dt => { hudWas?.(dt); ensure(); detectFrame(); if (!G.paused) commandFrame(dt || 0);
  if (ch) { ring.style.display = 'block'; ring.firstChild.style.width = Math.round(clamp((performance.now() - ch.t0) / 1000 / chT(), 0, 1) * 100) + '%'; } else if (ring.style.display !== 'none') ring.style.display = 'none'; };
// ---------- who teaches the new spells (the deepest ones are found, not bought: see the notes for Build 13.3) ----------
import { NPCS } from './people.js';
{ const T = { corwin: [['alter', 'myst', 'blast', 'touch', 'shaping', 'binding'], 3, { alter: 60, myst: 60, conj: 50 }], granny: [['callspider', 'callboar', 'callsapling', 'commandbeast', 'tend', 'druid'], 2], ansel: [['raisedrowned', 'raisebow', 'commanddead', 'dismiss', 'necro'], 1, { conj: 35 }, 1],
    maren: [['templeint', 'cleanse', 'purge', 'sensedead', 'lamp'], 2, { myst: 45 }], qtam: [['telekinesis', 'dettreasure', 'detlife', 'shadowstep', 'silentstep', 'nighteye']], gubbins: [['silence', 'detlife', 'illusion'], 2], wenlock: [['oakflesh', 'softfall', 'guildint', 'lamp'], 1, { alter: 40 }] };
  for (const [k, [list, maxT = 0, tr, bad]] of Object.entries(T)) { const n = NPCS[k]; if (!n) continue; n.spells = n.spells || [];
    const ids = list.flatMap(x => SPELLS[x] ? [x] : Object.keys(SPELLS).filter(id => SPELLS[id].sch === x && SPELLS[id].tier <= maxT && (bad || !SPELLS[id].illegal)));
    for (const id of ids) if (!n.spells.includes(id)) n.spells.push(id); if (tr) n.trains = { ...(n.trains || {}), ...tr }; }
  if (NPCS.granny) NPCS.granny.trains = { ...NPCS.granny.trains, conj: 40 }; }

// ---------- fortify magic, and fortify attributes (spells, potions and enchantments) ----------
X.spellMul = sp => 1 + R.fxP('spellK') / 100;
const AFX = { str: 'fortStr', agi: 'fortAgi', end: 'fortEnd', int: 'fortInt', wil: 'fortWil', per: 'fortPer', luk: 'fortLuk', spd: 'fortSpd' };
X.attrFx = k => AFX[k] && G.player ? R.fxP(AFX[k]) : 0;
// ---------- Build 13.6: scrolls, tomes and staves ----------
const RANKN = ['Novice', 'Apprentice', 'Journeyman', 'Expert', 'Master'];
export const studyNeed = sp => 2 + Math.max(0, Math.min(4, sp.tier | 0));
function learnSpell(id, how) { if (S.spells.includes(id)) return false; S.spells.push(id); if (!S.spell) S.spell = id; X.toast?.(`${how}: you know ${SPELLS[id].n} now.`, 'skill'); X.sfx?.('quest'); return true; }
X.learnSpell = learnSpell;
X.useOther = (id, d) => {
  if (d.type === 'scroll') { const sp = SPELLS[d.spell], p = P(); if (!sp || !p || p.dead) return true; if (p.act) return true;
    R.removeItem(id, 1); C.castSpell(d.spell, { free: 1, pow: 1.1 });
    if (!S.spells.includes(d.spell)) { const st = S.study || (S.study = {}); st[d.spell] = (st[d.spell] || 0) + 1 + (R.at('int') >= 60 ? 1 : 0); const need = studyNeed(sp);
      if (st[d.spell] >= need) { delete st[d.spell]; learnSpell(d.spell, 'Studied'); } else X.toast?.(`${sp.n}: ${st[d.spell]} of ${need} readings toward learning it.`, '', 'study'); }
    return true; }
  if (d.type === 'book' && d.spell && SPELLS[d.spell]) { if (!learnSpell(d.spell, 'Read')) X.toast?.(`You already know ${SPELLS[d.spell].n}.`); if (d.illegal) X.toast?.('Owning this is a crime under the first article.', 'warn', 'illegaltome'); return false; }      // the book still opens and is read as usual
  return false;
};
// a staff: strike to cast what it holds; one charge back every twenty minutes of the day
const chg = () => S.staffCh || (S.staffCh = {});
export function staffCharges(id) { const d = ITEMS[id]; if (!d?.staff) return 0; const c = chg()[id] || (chg()[id] = { n: d.charges, at: S.clock }); const back = Math.floor((S.clock - c.at) / 20); if (back > 0) { c.n = Math.min(d.charges, c.n + back); c.at += back * 20; } if (c.n >= d.charges) c.at = S.clock; return c.n; }
X.staffCharges = staffCharges;
X.staffStrike = p => { const id = S.eq.weapon, d = ITEMS[id]; if (!d?.staff || p.bound) return false; const n = staffCharges(id); if (n <= 0) { X.toast?.(`${d.name} is spent. It recharges with the hours.`, 'warn', 'staff'); return false; }
  chg()[id].n = n - 1; const keep = S.spell; S.spell = d.staff; C.castSpell(d.staff, { free: 1, pow: 1 + R.sk(SPELLS[d.staff].sch) * .004 }); S.spell = keep; X.toast?.(`${d.name}: ${n - 1} ${n - 1 === 1 ? 'charge' : 'charges'} left.`, '', 'staff'); return true; };
if (NPCS.corwin) { const s = NPCS.corwin.sells = NPCS.corwin.sells || []; for (const it of ['sc_featherweight', 'sc_leap', 'sc_detlife', 'sc_waterwalk', 'sc_levitate', 'sc_dettreasure', 'sc_templeint', 'sc_fireball', 'w_staff_firebolt', 'w_staff_frost', 'st_oakflesh', 'st_detlife']) if (ITEMS[it] && !s.some(x => x[0] === it)) s.push([it, it.startsWith('w_') ? 1 : 2]); }
if (NPCS.maren) { const s = NPCS.maren.sells = NPCS.maren.sells || []; for (const it of ['sc_mend', 'sc_curepoison', 'sc_templeint', 'w_staff_mend']) if (ITEMS[it] && !s.some(x => x[0] === it)) s.push([it, it.startsWith('w_') ? 1 : 3]); }

// Build 15.5: Both Hands is its own button (Rod: block + cast was not it). Press it and the next cast uses both hands.
X.dualToggle = () => { G.dualArm = !G.dualArm; X.dualSync?.(); if (G.dualArm) X.toast?.('Both hands: the next spell.', 'skill', 'dual'); };
X.dualSync = () => { const b = document.getElementById('bDual'); if (b) b.classList.toggle('on', !!G.dualArm); };
