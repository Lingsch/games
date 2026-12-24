// Wayfarer: everyday things. Sit on a bench, a chair or a stool (walk off to stand); sitting mends you a little faster.
// Eat while sitting at a table and it does you more good. Marta serves something hot at the Wrong Cat, and lets a bed by
// the week as well as the night. A row of gestures (the hand button under the menu, or G): wave, bow, point, shrug,
// cheer, lean, sit on the ground. People nearby notice: most say something; children and Jory wave back.
import * as THREE from './three.js';
import { G, S, X, dayOf, hourOf, pick, angDiff } from './core.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { put } from './propart.js';
import * as R from './rules.js';
import { icon, close } from './ui.js';
import { Q } from './quests.js';
import { isChild } from './kidtalk.js';

const WOOD = 0x9a6a3e, DARK = 0x5e3f25;
// ---------- benches out of doors ----------
const BENCHES = [[10.25, 6.8, -Math.PI / 2], [0, -10.2, 0], [-4.9, -5.5, Math.PI / 2], [4.9, -5.5, -Math.PI / 2], [-91, 18, -.6], [-12, 226, -1.6], [-206, 28, 0], [-126, 116, 2.2], [16, -120, -1.57], [-60, 70, 1.2]];
function benchGeo(g) { g.box(1.6, .08, .44, { p: [0, .46, 0], col: WOOD }); g.box(1.6, .36, .06, { p: [0, .78, -.2], r: [-.12, 0, 0], col: WOOD }); for (const x of [-.68, .68]) { g.box(.08, .46, .38, { p: [x, .23, 0], col: DARK }); g.box(.08, .5, .06, { p: [x, .66, -.2], col: DARK }); } }
let placed = false;
function placeBenches() {
  const c = G.cells.vale; if (!c || placed) return; placed = true; const gb = new GB();
  for (const [x, z, ry] of BENCHES) { const y = c.hgt(x, z); if (c.water != null && y < c.water + .3) continue; const q = { x, z }; c.col.resolve(q, .3, y); if (Math.hypot(q.x - x, q.z - z) > .05) continue;
    gb.push(x, y, z, ry); if (!put(gb, 'g_bench')) benchGeo(gb); gb.pop(); c.col.add({ x, z, hw: .8, hd: .24, yaw: ry, low: true });
    for (const s of [-.4, .4]) c.objs.push({ kind: 'seat', x: x + Math.cos(ry) * s + Math.sin(ry) * .05, y, z: z - Math.sin(ry) * s + Math.cos(ry) * .05, yaw: ry, r: 1.2, name: 'Bench' }); }
  const m = gb.mesh(M.world); c.group.add(m); c.benches = m;
}
// ---------- sitting ----------
X.sit = o => {
  const p = G.player; if (p.ride || p.boat || p.swim || G.busk || G.crow) return;
  if (G.ents.some(e => e !== p && !e.dead && !e.gone && Math.hypot(e.x - o.x, e.z - o.z) < .45)) { X.toast?.('Somebody is sitting there.', 'warn'); return; }
  p.seat = o; p.gesture = null; p.x = o.x; p.z = o.z; p.yaw = o.yaw; p.vx = p.vz = 0; S.stats.sat = (S.stats.sat || 0) + 1;
};
X.stand = () => { const p = G.player, o = p.seat; if (!o) return; p.seat = null; p.x = o.x + Math.sin(o.yaw) * .55; p.z = o.z + Math.cos(o.yaw) * .55; };
// a meal sitting down does more good
{ const a0 = X.ate; X.ate = d => { a0?.(d); const p = G.player; if (p?.seat && d.type === 'food') { R.applyFx(p, ['wellfed', 10, 900]); if (S.world.flags.mealDay !== dayOf()) { S.world.flags.mealDay = dayOf(); X.toast?.('You ate it sitting down, at a table. You feel better for it.'); } } }; }
// ---------- gestures ----------
export const GESTURES = [['wave', 'Wave', 'hand', 2.2], ['bow', 'Bow', 'speech', 1.9], ['point', 'Point', 'arrow', 2], ['shrug', 'Shrug', 'knot', 1.5], ['cheer', 'Cheer', 'star', 2.2], ['lean', 'Lean', 'sneak', 0], ['ground', 'Sit on the ground', 'jump', 0], ['sheath', 'Sheathe or draw', 'sword', 0]];
const SAYS = { wave: ['Hello.', 'Morning.', 'Do I know you?', 'Yes, hello.'], bow: ['Very proper.', 'Hm. Manners.', 'Oh. You need not do that, for me.'], point: ['What? What is it?', 'I do not see anything.', 'Rude to point.'],
  shrug: ['Me neither.', 'There, now. It is all right.'], cheer: ['Steady on.', 'You look happy. Has something happened?', 'Somebody is happy.'] };
const wavesBack = e => isChild(e.npc) || ['gilly', 'fiddler'].includes(e.key);
const aim = (p, q) => Math.hypot(q.x - p.x, q.z - p.z) + 2.5 * Math.abs(angDiff(p.yaw, Math.atan2(q.x - p.x, q.z - p.z)));      // the one you are looking at, not the one who happens to stand nearest
export function gesture(k) {
  if (k === 'sheath') { X.sheath?.(); return; }
  const p = G.player, g = GESTURES.find(x => x[0] === k); if (!g || p.ride || p.boat || p.swim || G.busk || G.crow || p.dead) return false; if (p.seat) X.stand();
  p.gesture = { name: k, t: g[3] || 1e9 }; S.stats.gestures = (S.stats.gestures || 0) + 1; if (!SAYS[k]) return true;
  const e = G.ents.filter(q => q.t === 'npc' && !q.dead && !q.asleep && !q.hostilePC && !q.ai?.tgt && Math.hypot(q.x - p.x, q.z - p.z) < 9).sort((a, b) => aim(p, a) - aim(p, b))[0];
  if (e) { e.yaw = Math.atan2(p.x - e.x, p.z - e.z); if (e.model) e.model.root.rotation.y = e.yaw;
    if ((k === 'wave' || k === 'cheer') && wavesBack(e)) { const old = e.pose; e.pose = { ...(old || {}), act: k === 'wave' ? 'wave' : 'cheer' }; setTimeout(() => { if (e.pose?.act === 'wave' || e.pose?.act === 'cheer') e.pose = old; }, 2200); X.bark?.(e, k === 'wave' ? pick(['Hello! HELLO!', 'Hi!']) : 'Hooray! What for?'); }
    else X.bark?.(e, pick(SAYS[k]));
    if (k === 'bow') { const s = S.npc[e.key] = S.npc[e.key] || {}; if (s.bowDay !== dayOf()) { s.bowDay = dayOf(); s.disp = (s.disp || 0) + 1; } } }
  return true;
}
X.gesture = gesture;
let wheel = null, btn = null;
function openWheel() {
  if (wheel) { wheel.remove(); wheel = null; return; } if (G.menu) return;
  wheel = document.createElement('div'); wheel.style.cssText = 'position:fixed;right:calc(var(--sr, 10px) + 0px);top:calc(var(--st-top, 10px) + 92px);z-index:4;display:grid;gap:5px;pointer-events:auto';
  wheel.innerHTML = GESTURES.map(([k, n, ic]) => `<button data-g="${k}" style="display:flex;align-items:center;gap:6px;background:rgba(247,238,214,.94);color:var(--ink);border:0;border-radius:10px;padding:6px 10px;font:inherit;font-size:13px;min-height:0">${icon(ic, 'width:18px;height:18px')}${n}</button>`).join('');
  for (const b of wheel.querySelectorAll('button')) b.addEventListener('click', e => { e.stopPropagation(); gesture(b.dataset.g); wheel.remove(); wheel = null; });
  document.body.appendChild(wheel);
}
function makeButton() {
  const hud = document.getElementById('hud'); if (!hud || btn) return; btn = document.createElement('button'); btn.id = 'gestB'; btn.setAttribute('aria-label', 'Gestures');
  btn.style.cssText = 'position:absolute;right:var(--sr);top:calc(var(--st-top) + 46px);pointer-events:auto;width:46px;height:34px;min-height:0;padding:0;background:rgba(247,238,214,.92);border:0;border-radius:10px;display:grid;place-items:center';
  btn.innerHTML = icon('hand', 'width:20px;height:20px'); btn.addEventListener('click', e => { e.stopPropagation(); openWheel(); }); hud.appendChild(btn);
}
addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && G.player && !G.menu && e.target.tagName !== 'INPUT') openWheel(); });
// ---------- Marta: something hot, and a bed by the week ----------
Q.topic('marta', 'Something hot (8 coin)', () => true, () => { if (S.gold < 8) return ['It is eight coin. You have not got that, have you? Come back later. I will keep some.']; S.gold -= 8; X.sfx?.('coin'); const p = G.player;
  if (p.seat) { R.applyFx(p, ['wellfed', 10, 1200]); X.ate?.({ type: 'food', val: 8 }); p.hp = Math.min(R.maxHp(), p.hp + 30); p.st = R.maxSt(); return ['There you are. Sit there, and eat it while it is hot.', 'It is only stew. It is the one that my mother made. I have never learned another one.']; }
  R.addItem('f_stew', 1); return ['There you are. You can take it with you, if you have to. I would sooner see you sit down.']; });
Q.topic('marta', 'A bed for the week (55 coin)', () => !(S.world.flags.rent > S.clock + 1440), ['It is fifty-five for the week. You can have any bed with a red blanket on it, on any night, and I will not ask you where you have been. I will only look to see that you have come in.'], null,
  () => [{ t: 'Pay 55', then: () => { if (S.gold < 55) return { lines: ['It is fifty-five. You can owe me for tonight, if it is raining. Come back when you have it.'] }; S.gold -= 55; X.sfx?.('coin'); S.world.flags.rent = Math.max(S.world.flags.rent || 0, S.clock) + 7 * 1440; return { lines: ['That is paid, to the end of the week. It is up the stairs, and there is a hot brick in it.'] }; } }, { t: 'Not today.', then: () => null }]);
// ---------- the tick ----------
function tick(dt) {
  const p = G.player; if (!p || !G.cell) return; if (!placed && G.cells.vale) placeBenches(); makeButton();
  if (p.seat) { if ((p.seat.cell ? p.seat.cell !== G.cell : G.cell.objs.indexOf(p.seat) < 0) || p.dead || p.act || p.hurt > .2 || G.crow || G.cut) X.stand(); else { p.st = Math.min(R.maxSt(), p.st + dt * 6); if (!(G.combatT > 0)) p.hp = Math.min(R.maxHp(), p.hp + dt * .6); } }
  if (p.gesture) { const I = G.input; p.gesture.t -= dt; if (p.gesture.t <= 0 || Math.hypot(I.mx || 0, I.my || 0) > .3 || p.act || p.dead || !p.grounded || p.swim) p.gesture = null; }
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.everyTest = { placeBenches, gesture, BENCHES };
