// Wayfarer: the Combat step (Build 14.3 onward).
// 14.3: Unarmed, Unarmored and Armorer as skills of their own; what heavy armour costs you (speed, noise when you
//       sneak, stamina, and mana for every spell); light and sound meters on the sneak eye.
import { G, S, X, clamp } from './core.js';
import { ITEMS, SKILLS } from './data.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { SKILL_IC } from './ui.js';

const P = () => G.player;
Object.assign(SKILL_IC, { unarmed: 'hand', unarmored: 'person', armorer: 'hammer' });
const SLOTS = ['head', 'chest', 'legs', 'feet', 'hands'];
const bare = () => SLOTS.filter(k => { const d = ITEMS[S.eq[k]]; return !d?.ar || (d.cls === 'cloth' && X.clothBare?.()); }).length;      // pieces of you with nothing on
const naked = () => { const a = R.armorKinds(); return !a.heavy && !a.light; };

// ---------- Unarmed ----------
{ const was = X.treeDmg; X.treeDmg = (sk, pw) => (was ? was(sk, pw) : 1) * (sk === 'unarmed' && R.hasPerk('unarmed', 1) ? 1.33 : 1); }
// ---------- Unarmored: each bare piece turns blows, more as the skill rises ----------
X.bareAr = () => { const n = bare(); if (!n) return 0; return n * (1 + R.sk('unarmored') * .07) * (R.hasPerk('unarmored', 1) ? 1.25 : 1); };
X.slipBlow = ak => { if (!ak.heavy && !ak.light) { R.gain('unarmored', .6 + bare() * .15); if (R.hasPerk('unarmored', 3) && Math.random() < .1) return true; } return false; };
{ const was = X.moveK; X.moveK = p => (was ? was(p) : 1) * (R.hasPerk('unarmored', 2) && naked() ? 1.05 : 1) * heavyK(.035); }
{ const was = X.costK; X.costK = sp => (was ? was(sp) : 1) * (R.hasPerk('unarmored', 4) && naked() ? .9 : 1) * heavyK(-.06); }
// ---------- heavy armour: what it costs. Each heavy piece costs a little; the Heavy Armor skill takes half of it away by 100 ----------
function heavyK(per) { const n = R.armorKinds().heavy || 0; if (!n) return 1; const k = n * Math.abs(per) * (1 - R.sk('heavy') / 200); return per > 0 ? 1 - k : 1 + k; }
X.heavyK = heavyK;
X.stK = () => heavyK(-.06);
X.noiseK = () => P()?.sneak ? heavyK(-.08) : 1;
// ---------- Armorer: kits, and how fast gear wears ----------
{ const was = X.wearUse; X.wearUse = (what, n, id) => was?.(what, n * (R.hasPerk('armorer', 4) ? .5 : R.hasPerk('armorer', 2) ? .67 : 1) * (1 - R.sk('armorer') * .002), id); }
{ const was = X.onUse; X.onUse = id => { const kit = id === 'k_whet' || id === 'k_armorkit'; if (!kit) return was?.(id);
    const W = S.wear || (S.wear = {}), before = Object.values(W).reduce((a, b) => a + b, 0);
    was?.(id); if (R.hasPerk('armorer', 3)) was?.(id === 'k_whet' ? 'k_armorkit' : 'k_whet');      // the other half of the job too
    const k = (R.hasPerk('armorer', 1) ? 1.25 : 1) * (1 + R.sk('armorer') * .01) - 1; if (k > 0) for (const i in W) W[i] = Math.max(0, W[i] - (W[i] * k * .5));
    const after = Object.values(W).reduce((a, b) => a + b, 0); R.gain('armorer', 2 + Math.max(0, before - after) * .05); } }

// ---------- the sneak eye: how lit you are, and how loud ----------
let box = null;
export const soundOf = p => { if (!p) return 0; const sp = p.an?.speed || 0; let s = sp < .3 ? .05 : sp < 3 ? .3 : sp < 5.5 ? .6 : 1; s *= X.noiseK?.() ?? 1; if (R.fxP('muffle') > 0) s *= .3; if (R.hasPerk('sneak', 2)) s *= .7; return clamp(s, 0, 1); };
X.soundOf = soundOf;
function meters() { const eye = document.getElementById('eye'), p = P(); if (!eye || !p) return;
  if (!box) { box = document.createElement('div'); box.id = 'eyeMeters'; box.style.cssText = 'margin-top:3px;display:grid;gap:2px;width:54px;margin-left:auto;margin-right:auto';
    box.innerHTML = ['light', 'sound'].map(k => `<div title="${k}" style="display:flex;align-items:center;gap:3px;font-size:8px;letter-spacing:.08em;color:#fff"><span style="width:12px">${k === 'light' ? '☀' : '♪'}</span><span style="flex:1;height:4px;background:rgba(0,0,0,.45);border-radius:2px;overflow:hidden"><i data-m="${k}" style="display:block;height:100%;width:0;background:${k === 'light' ? '#ffd45a' : '#9fd0ff'}"></i></span></div>`).join(''); }
  if (!p.sneak || !eye.classList.contains('on')) { box.remove(); return; } if (box.parentNode !== eye) eye.appendChild(box);
  box.querySelector('[data-m=light]').style.width = Math.round(clamp(C.lightAt(p), 0, 1) * 100) + '%'; box.querySelector('[data-m=sound]').style.width = Math.round(soundOf(p) * 100) + '%'; }
const hudWas = X.hud; X.hud = dt => { hudWas?.(dt); meters(); };

// ---------- Build 14.4: two weapons, one in each hand ----------
// Any one-handed weapon can go in the off hand (S.eq.left). Light blows alternate hands; a power attack swings both
// at once. The off hand strikes a little softer until the Dual perks in the weapon trees. Two strength perks sit at
// the top of the Block tree: Titan's Grip (Strength 80) lets a two-handed weapon go in each hand, and Bulwark Arms
// (Strength 70) lets a shield go with a two-handed weapon.
import { TREES } from './perks.js';
const tb = TREES.block; if (tb && !tb.some(q => q.id === 'bk_titan')) { tb.push({ id: 'bk_bulwark', n: 'Bulwark Arms', need: 0, str: 70, req: null, d: 'Carry a shield together with a two-handed weapon.' }, { id: 'bk_titan', n: 'Titan\'s Grip', need: 0, str: 80, req: null, d: 'A two-handed weapon in each hand.' });
  for (const q of tb.slice(-2)) X.perkDef[q.id] = { ...q, sk: 'block' }; }
X.titanGrip = () => !!X.hasTree?.('bk_titan'); X.bulwark = () => !!X.hasTree?.('bk_bulwark');
const canLeft = id => { const d = ITEMS[id]; if (!d || !R.itemCount(id) || d.type !== 'weapon' || d.wtype === 'bow' || d.staff) return 'That cannot go in the off hand.'; if (S.eq.weapon === id && R.itemCount(id) < 2) return 'You have only the one.';
  if ((d.twoH || ITEMS[S.eq.weapon]?.twoH) && !X.titanGrip()) return 'Two-handed weapons need both hands. Titan\'s Grip (Block, Strength 80) changes that.'; return null; };
X.equipLeft = id => { if (S.eq.left === id) { delete S.eq.left; X.regear?.(); return true; } const no = canLeft(id); if (no) { X.toast?.(no, 'warn'); return false; } delete S.eq.shield; delete S.eq.light; S.eq.left = id; X.regear?.(); X.sfx?.('equip'); return true; };
X.dualOn = () => !!ITEMS[S.eq.left] && !!ITEMS[S.eq.weapon] && !P()?.bound;
let hand = 0;
X.offSwing = (p, power) => { if (!X.dualOn()) return 0; if (power) return 2; hand ^= 1; return hand; };
X.offK = off => { const dl = ITEMS[S.eq.left]?.sk, perk = dl && X.hasTree?.(`dual_${dl}`); return off === 2 ? (perk ? 1.75 : 1.5) : perk ? 1 : .85; };
{ const was = X.packActs; X.packActs = re => ({ ...(was?.(re) || {}), offhand: d => { X.equipLeft(d.id); re(); } }); }
{ const was = X.packHtml; X.packHtml = (mSel, mCat, itemDetail) => { let h = was(mSel, mCat, itemDetail); const d = ITEMS[mSel]; if (d?.type === 'weapon' && d.wtype !== 'bow' && !d.staff && S.inv.some(e => e.id === mSel)) h = h.replace(`<button data-a="pkfav" data-id="${mSel}">`, `<button data-a="offhand" data-id="${mSel}">${S.eq.left === mSel ? 'Off hand: put away' : 'Off hand'}</button><button data-a="pkfav" data-id="${mSel}">`); return h; }; }
// the Dual perk in each weapon tree: off-hand blows as hard as the main hand
for (const k of ['blade', 'axe', 'mace', 'spear']) { const t = TREES[k]; if (!t || t.some(q => q.id === `dual_${k}`)) continue; const q = { id: `dual_${k}`, n: `Dual ${SKILLS[k].n}`, need: 30, req: null, d: `With a ${k === 'unarmed' ? 'fist' : SKILLS[k].n.toLowerCase()} in the off hand it strikes as hard as the main hand, and power attacks with both hit harder.` }; t.push(q); X.perkDef[q.id] = { ...q, sk: k }; }

// ---------- Build 14.5: every weapon tree has moves ----------
// Perks that change what you do, not only how hard: new blows in the chain, new power attacks, new dashes, and for
// the bow, a quicker draw and two arrows at once.
import { MOVES } from './combat.js';
const MV = (n, dur, dm, o = {}) => ({ n, dur, dm, ...o });
const MOVEPERKS = {
  blade: [['mv_flurry', 'Flurry', 35, 'blade_p1', 'A new blow in the chain: three quick cuts in one.', { combo: { sword: MV('slash2', .95, .7, { multi: [.25, .45, .65] }), dagger: MV('slash2', .8, .6, { multi: [.25, .45, .65] }) } }],
    ['mv_lunge', 'Lunging Cut', 55, 'mv_flurry', 'Your power attack becomes a long lunge that staggers.', { power: { sword: MV('thrust', 1, 1.6, { lunge: 12, stag: .8 }), dagger: MV('thrust', .9, 1.7, { lunge: 12, stag: .6 }), great: MV('thrust', 1.1, 1.5, { lunge: 11, stag: 1 }) } }]],
  axe: [['mv_whirl', 'Whirling Axe', 35, 'axe_p1', 'Your power attack spins, cutting everything around you.', { power: { axe: MV('slash1', 1.1, 1.3, { spin: 1, all: 1, arc: 3.3, kb: 1.2 }), great: MV('slash1', 1.2, 1.45, { spin: 1, all: 1, arc: 3.3, kb: 1.5 }) } }],
    ['mv_cleave', 'Cleave', 55, 'mv_whirl', 'The last blow of the chain splits the ground around the foe.', { fin: { axe: MV('slam', 1.45, 2, { aoe: 2.4, stag: 1, fin: 1 }), great: MV('slam', 1.5, 2.1, { aoe: 2.8, stag: 1.1, fin: 1 }) } }]],
  mace: [['mv_quake', 'Ground Breaker', 35, 'mace_p1', 'Your power attack strikes the ground and knocks back all near.', { power: { mace: MV('slam', 1.1, 1.25, { aoe: 3.5, stag: 1.4, brk: 1 }), hammer: MV('slam', 1.2, 1.35, { aoe: 4.6, stag: 1.6, brk: 1 }) } }],
    ['mv_crush', 'Crushing Chain', 55, 'mv_quake', 'A new blow in the chain: an upward strike that breaks guards.', { combo: { mace: MV('upper', 1.1, 1.3, { stag: 1, kb: 1.6, brk: 1 }), hammer: MV('upper', 1.2, 1.4, { stag: 1.1, kb: 2, brk: 1 }) } }]],
  spear: [['mv_vault', 'Running Thrust', 35, 'spear_p1', 'A sprinting blow carries you far and hits hard.', { dash: { spear: MV('thrust', 1, 1.7, { lunge: 14 }), staff: MV('thrust', 1, 1.5, { lunge: 13 }) } }],
    ['mv_sweep', 'Leg Sweep', 55, 'mv_vault', 'Your power attack sweeps the legs of everyone in front of you.', { power: { spear: MV('sweep', 1.05, 1.1, { all: 1, arc: 2.6, stag: 1.6, kb: .5 }), staff: MV('sweep', 1, 1.1, { all: 1, arc: 2.8, stag: 1.7, kb: .6 }) } }]],
  unarmed: [['mv_hay', 'Haymaker', 35, 'unarmed_p1', 'Your power punch staggers and throws foes back.', { power: { fist: MV('upper', 1.05, 1.6, { stag: 1.6, kb: 2 }) } }],
    ['mv_fists', 'Flurry of Fists', 55, 'mv_hay', 'A new blow in the chain: three punches in one.', { combo: { fist: MV('punchL', .8, .7, { multi: [.25, .45, .65] }) } }]],
  archery: [['mv_quick', 'Quick Nock', 25, null, 'You draw a quarter faster.', { draw: 1.25 }], ['mv_twin', 'Twin Arrows', 50, 'mv_quick', 'A full draw looses two arrows.', { twin: 1 }]],
};
const MVE = {};
for (const [k, l] of Object.entries(MOVEPERKS)) { const t = TREES[k]; if (!t) continue; for (const [id, n, need, req, d, e] of l) { const pid = `${k}_${id}`; if (t.some(q => q.id === pid)) continue; const q = { id: pid, n, need, req: req && !req.includes('_p') ? `${k}_${req}` : req, d }; t.push(q); X.perkDef[pid] = { ...q, sk: k }; MVE[pid] = e; } }
const mine = () => (S.perks || []).filter(id => MVE[id]).map(id => MVE[id]);
X.moveList = mk => { const add = [], fin = []; for (const e of mine()) { if (e.combo?.[mk]) add.push(e.combo[mk]); if (e.fin?.[mk]) fin.push(e.fin[mk]); } if (!add.length && !fin.length) return null;
  const base = MOVES[mk].slice(), last = base.pop(); return [...base, ...add, fin.length ? fin[fin.length - 1] : last]; };
X.powerMove = mk => { let m = null; for (const e of mine()) if (e.power?.[mk]) m = e.power[mk]; return m; };
X.dashMove = mk => { let m = null; for (const e of mine()) if (e.dash?.[mk]) m = e.dash[mk]; return m; };
X.drawK = () => mine().reduce((k, e) => k * (e.draw || 1), 1);
X.afterShot = (p, ammo, rel) => {
  if (!mine().some(e => e.twin) || !(p.aim > .95)) return;
  const origins = R.takeItem(ammo);
  if (!origins) return;
  const y = p.yaw;
  p.yaw += .07;
  C.shoot(p, p.aim * .9, ammo, null, rel, origins);
  p.yaw = y;
};
