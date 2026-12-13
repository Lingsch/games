// Bakes the art chat's animation clips into the game's own pose data (wayfarer/js/clips.js).
// For every frame: each of the game's 15 bones gets the rotation the art bone made from its rest pose, re-expressed in
// the game's parent chain (the art rest pose is the game's: arms and legs straight down, facing +z). The art's L and R
// are the game's R and L. The pelvis also gives its rise and fall; a held weapon gives the wrist (wR).
import { load, poser, dec, THREE } from './lib.mjs';
import fs from 'fs';
const A = '/tmp/anim/wayfarer/art/animations/';
const GB = ['pelvis', 'spine', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const PAR = { pelvis: null, spine: 'pelvis', head: 'spine', armL: 'spine', foreL: 'armL', handL: 'foreL', armR: 'spine', foreR: 'armR', handR: 'foreR', legL: 'pelvis', shinL: 'legL', footL: 'shinL', legR: 'pelvis', shinR: 'legR', footR: 'shinR' };
const art = g => g.replace(/L$/, '#').replace(/R$/, 'L').replace('#', 'R');
const csv = f => { const [h, ...r] = fs.readFileSync(f, 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/); const H = h.split(','); return r.map(l => Object.fromEntries(l.split(',').map((v, i) => [H[i], v]))); };
const Y = new THREE.Vector3(0, 1, 0), XAX = new THREE.Vector3(1, 0, 0);
function yawOf(q) { const v = new THREE.Vector3(0, 0, 1).applyQuaternion(q); return Math.atan2(v.x, v.z); }
async function bakeClip(file, animName, o) {
  const G = await load(file), an = animName ? G.anims.find(a => a.getName() === animName) : G.anims[0]; if (!an) throw new Error('no anim ' + animName + ' in ' + file);
  const P = poser(G, an), R0 = poser(G, null).at(0), rootN = G.nodes.find(n => n.getName() === (o.root || 'Goblin'));
  const rest = {}, rri = R0.world(rootN).clone().invert();
  for (const g of GB) rest[g] = dec(rri.clone().multiply(R0.world(R0.byName(art(g))))).q;
  const pelvY0 = dec(rri.clone().multiply(R0.world(R0.byName('pelvis')))).p.y;
  const nF = Math.round(P.range * 24) + 1, frames = [];
  for (let f = 0; f < nF; f++) {
    const S = P.at(f / 24), ri = S.world(rootN).clone().invert(), Gw = {};
    for (const g of GB) Gw[g] = dec(ri.clone().multiply(S.world(S.byName(art(g))))).q.multiply(rest[g].clone().invert());
    if (o.spin) { const y = yawOf(Gw.pelvis), qi = new THREE.Quaternion().setFromAxisAngle(Y, -y); for (const g of GB) Gw[g].premultiply(qi); }
    const eul = {}; for (const g of GB) { const q = PAR[g] ? Gw[PAR[g]].clone().invert().multiply(Gw[g]) : Gw[g]; const e = new THREE.Euler().setFromQuaternion(q.normalize(), 'XYZ'); eul[g] = [e.x, e.y, e.z]; }
    const py = (dec(ri.clone().multiply(S.world(S.byName('pelvis')))).p.y - pelvY0) * (.64 / pelvY0);
    let w = null; if (o.prop) { const pn = S.byName(o.prop), Wp = dec(ri.clone().multiply(S.world(pn))).q, C = new THREE.Quaternion().setFromUnitVectors(Y, XAX);
      const q = Gw.handR.clone().invert().multiply(Wp).multiply(C); const e = new THREE.Euler().setFromQuaternion(q.normalize(), 'XYZ'); w = [e.x, e.y, e.z]; }
    frames.push({ eul, py, w });
  }
  // keep each angle continuous from frame to frame, so the game's easing never takes the long way round
  for (let f = 1; f < nF; f++) { const a = frames[f - 1], b = frames[f]; const fix = (x, y) => { for (let i = 0; i < 3; i++) { while (y[i] - x[i] > Math.PI) y[i] -= 2 * Math.PI; while (y[i] - x[i] < -Math.PI) y[i] += 2 * Math.PI; } }; for (const g of GB) fix(a.eul[g], b.eul[g]); if (a.w) fix(a.w, b.w); }
  // the window: from when the pose starts to move to when it settles after the last accent
  const d = f => GB.reduce((s, g) => s + frames[f].eul[g].reduce((t, v, i) => t + Math.abs(v - frames[f - 1].eul[g][i]), 0), 0);
  const acc = o.acc, lastA = acc[acc.length - 1];
  let s = o.s ?? 0; if (o.s == null) { let c = 0; for (let f = 1; f <= acc[0]; f++) { c += d(f); if (c > .05) { s = f - 1; break; } } }
  let e = nF - 1; for (let f = lastA + 2; f < nF - 2; f++) if (d(f) < .012 && d(f + 1) < .012 && d(f + 2) < .012) { e = f; break; }
  if (o.e) e = Math.min(e, o.e);
  const out = []; for (let f = s; f <= e; f++) { const F = frames[f]; for (const g of GB) out.push(...F.eul[g].map(v => Math.round(v * 100))); out.push(Math.round(F.py * 100)); if (o.prop) out.push(...F.w.map(v => Math.round(v * 100))); }
  return { s, a: acc.map(x => x - s), n: e - s + 1, w: o.prop ? 1 : 0, f: out };
}
const CL = {};
// weapons: the move each game slot plays, from the two batches
const W1 = csv(A + 'weapons/01/Timing.csv'), W2 = csv(A + 'weapons/02/Timing.csv');
const WMAP = {
  'Spear / Thrust': ['spear.thrust', '01-Spear-Thrust', 'Moon-Spear'], 'Spear / Quick thrust': ['spear.quick', '02-Spear-Quick-thrust', 'Moon-Spear'], 'Spear / Wide sweep': ['spear.sweep', '03-Spear-Wide-sweep', 'Moon-Spear'],
  'Spear / Long lunge': ['spear.lunge', '04-Spear-Long-lunge', 'Moon-Spear'], 'Spear / Triple thrust': ['spear.triple', '05-Spear-Triple-thrust', 'Moon-Spear'], 'Spear / Sprint thrust': ['spear.sprint', '06-Spear-Sprint-thrust', 'Moon-Spear'],
  'Sword / Slash': ['sword.slash', '07-Sword-Slash', 'Cinder-Blade'], 'Sword / Backhand': ['sword.backhand', '08-Sword-Backhand', 'Cinder-Blade'], 'Sword / Lunging thrust': ['sword.thrust', '09-Sword-Lunging-thrust', 'Cinder-Blade'],
  'Sword / Spinning slash': ['sword.spin', '10-Sword-Spinning-slash', 'Cinder-Blade', 1], 'Sword / Charged spin': ['sword.charged', '11-Sword-Charged-spin', 'Cinder-Blade', 1], 'Sword / Sprint lunge': ['sword.sprint', '12-Sword-Sprint-lunge', 'Cinder-Blade'],
  'Bow / Quick shot': ['bow.quick', '01-Bow-Quick-shot', null], 'Bow / Full draw': ['bow.full', '02-Bow-Full-draw', null],
  'Dagger / Quick slash': ['dagger.slash', '03-Dagger-Quick-slash', 'Greymane Fang'], 'Dagger / Quick backhand': ['dagger.backhand', '04-Dagger-Quick-backhand', 'Greymane Fang'], 'Dagger / Short lunge': ['dagger.short', '05-Dagger-Short-lunge', 'Greymane Fang'],
  'Dagger / Returning slash': ['dagger.return', '06-Dagger-Returning-slash', 'Greymane Fang'], 'Dagger / Long lunge': ['dagger.lunge', '07-Dagger-Long-lunge', 'Greymane Fang'], 'Dagger / Charged lunge': ['dagger.charged', '08-Dagger-Charged-lunge', 'Greymane Fang'],
  'Dagger / Sprint lunge': ['dagger.sprint', '09-Dagger-Sprint-lunge', 'Greymane Fang'],
  'Two-handed / Wide slash': ['great.slash', '10-Two-handed-Wide-slash', 'Star-Iron'], 'Two-handed / Wide backhand': ['great.backhand', '11-Two-handed-Wide-backhand', 'Star-Iron'], 'Two-handed / Overhead slam': ['great.slam', '12-Two-handed-Overhead-slam', 'Star-Iron'],
  'Two-handed / Spinning backhand': ['great.spin', '13-Two-handed-Spinning-backhand', 'Star-Iron', 1], 'Two-handed / Sprint slash': ['great.sprint', '14-Two-handed-Sprint-slash', 'Star-Iron'],
};
for (const [rows, dir] of [[W1, 'weapons/01/Clips/'], [W2, 'weapons/02/Clips/']]) for (const r of rows) { const m = WMAP[r.Move]; if (!m) { console.log('skip', r.Move); continue; }
  const first = +r['First frame'], acc = (r['Accent frames at 24 fps'] || r['Accent at 24 fps']).trim().split(/\s+/).map(v => +v - first), rel = r.Release ? +r.Release - first : null;
  CL[m[0]] = await bakeClip(A + dir + m[1] + '.glb', null, { prop: m[2], spin: m[3], acc: rel != null ? [rel] : acc, s: rel != null ? rel : undefined }); }
// spells: the caster's clips, with release (the game's moment of casting) and contact
const SP = {}, sch = { '01-blasting': 'Blasting', '02-touch': 'Touch', '03-shaping': 'Shaping' };
for (const k in sch) for (const r of csv(A + `spells/${k}/Wayfarer-Art-${sch[k]}-Timing.csv`)) { const c = r['Actor clip'], rel = +(r['Release frame'] ?? r['Gather frame'] ?? r.Release), con = +(r['Impact frame'] ?? r['Contact frame'] ?? r.Accent);
  SP[r.Spell] = { clip: c, fx: `spells/${k}/` + r.File, rel, con }; if (!CL['cast.' + c]) CL['cast.' + c] = await bakeClip(A + `spells/${k}/Wayfarer-Art-Pip-${sch[k]}.glb`, 'Pip.Cast.' + c, { acc: [rel], e: Math.min(47, Math.max(con, rel + 1) + 10) }); }
const DUEL = { Spark: [10, 13], FrostShard: [14, 22], Fireball: [18, 30], Ward: [15, 29] };
for (const k in DUEL) { CL['cast.' + k] = await bakeClip(A + 'spells/00-duel/Wayfarer-Art-Pip-Combat.glb', 'Pip.Cast.' + k, { acc: [DUEL[k][0]], e: Math.min(47, DUEL[k][1] + 10) }); }
fs.writeFileSync('/home/claude/animbake/clips.json', JSON.stringify(CL)); fs.writeFileSync('/home/claude/games/wayfarer/js/clips.js', '// Generated by wayfarer-dev/animbake/bake.mjs from the art chat\'s animation clips (wayfarer-art, art/animations). Do not edit.\n// Each clip: s first art frame kept, a accent frames (from s), n frames at 24 fps, w 1 when it carries the wrist; f per frame:\n// 15 bones x (x,y,z) in centiradians (order in BONES), the pelvis rise in cm, then the wrist (x,y,z) if w.\nexport const BONES = ' + JSON.stringify(GB) + ';\nexport const CLIPS = ' + JSON.stringify(CL) + ';\nexport const SPELLART = ' + JSON.stringify(Object.fromEntries(Object.entries(SP).map(([k, v]) => [k, v.clip]))) + ';\n'); fs.writeFileSync('/home/claude/animbake/spellmap.json', JSON.stringify(SP, null, 1));
for (const k in CL) console.log(k.padEnd(18), 's', CL[k].s, 'a', CL[k].a.join('/'), 'n', CL[k].n);
console.log('bytes', JSON.stringify(CL).length);
