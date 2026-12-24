// Wayfarer: short scenes. Now and then the game takes the view for a few seconds: black bars come in, the camera
// moves by itself, a line of words sits at the bottom, and then you have it back. A tap or any key ends one early.
// Each is seen once a journey (S.world.flags.cut_*). While one plays you stand still and nothing can hurt you.
// Scenes: the start of a journey; the first time down into each dungeon; the first Fair Day; the first sight of the
// thing in Dunmere; Haskett's wheel turning; the Dunmere bell in the Temple tower.
import { G, S, X, on, dayOf, hourOf } from './core.js';
import { U } from './toon.js';
import * as Gm from './game.js';
import { BUILDINGS } from './places.js';

let C = null, el = null, skipArm = 0;
const off = () => (navigator.webdriver || window.wfNoCuts) && !window.wfCuts;
const ease = u => u * u * (3 - 2 * u), lerp3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const flag = k => S.world.flags['cut_' + k], hgt = (x, z) => G.cell.hgt ? G.cell.hgt(x, z) : 0;
function ui() {
  if (el) return el; el = document.createElement('div'); el.id = 'cut'; el.style.cssText = 'position:fixed;inset:0;z-index:4;pointer-events:none;display:none';
  el.innerHTML = '<div class="ct" style="position:absolute;left:0;right:0;top:0;height:11vh;background:#07090c;transform:translateY(-100%);transition:transform .45s"></div>'
    + '<div class="cb" style="position:absolute;left:0;right:0;bottom:0;height:15vh;background:#07090c;transform:translateY(100%);transition:transform .45s;display:grid;place-items:center;color:#f7eed6;font-size:clamp(14px,2.4vh,19px);text-align:center;padding:0 16px"><span class="cx"></span></div>';
  document.body.appendChild(el);
  const skip = e => { if (!C) return; e.stopPropagation(); if (e.type === 'keydown') e.preventDefault(); if (C.t > .8) end(); };
  addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true); return el;
}
// shots: [{ from, to, look, look2, dur, text }], positions in the world, y included
export function play(key, shots, o = {}) {
  if (C || off() || (key && flag(key)) || !G.player || G.menu) return false; if (key) S.world.flags['cut_' + key] = 1;
  C = { shots, i: 0, t: 0, st: 0, pos: shots[0].from.slice(), look: shots[0].look.slice(), cam: { yaw: G.camYaw, pitch: G.camPitch, dist: G.camDist }, after: o.after }; G.cut = C;
  ui(); el.style.display = ''; requestAnimationFrame(() => { el.querySelector('.ct').style.transform = 'none'; el.querySelector('.cb').style.transform = 'none'; });
  el.querySelector('.cx').textContent = shots[0].text || ''; document.getElementById('hud').style.opacity = '0'; return true;
}
function end() {
  if (!C) return; const c = C; C = null; G.cut = null; G.camYaw = c.cam.yaw; G.camPitch = c.cam.pitch; G.camDist = c.cam.dist;
  el.querySelector('.ct').style.transform = 'translateY(-100%)'; el.querySelector('.cb').style.transform = 'translateY(100%)'; setTimeout(() => { if (!C) el.style.display = 'none'; }, 480);
  document.getElementById('hud').style.opacity = ''; c.after?.();
}
function tick(dt) {
  if (C) { const p = G.player; if (p.dead || G.menu) return end(); p.iframe = Math.max(p.iframe || 0, .3); C.t += dt; C.st += dt; let s = C.shots[C.i];
    if (C.st >= s.dur) { C.i++; C.st = 0; s = C.shots[C.i]; if (!s) return end(); el.querySelector('.cx').textContent = s.text || ''; }
    const u = ease(Math.min(1, C.st / s.dur)); C.pos = lerp3(s.from, s.to || s.from, u); C.look = lerp3(s.look, s.look2 || s.look, u); return; }
  if (off() || !G.player || G.menu || G.crow || G.busk || !S.world) return; const c = G.cell, p = G.player, F = S.world.flags;
  if (c.id === 'vale') {
    if (!F.cut_intro && S.clock < 1440 && !(S.stats.kills > 0)) { const y = hgt(p.x, p.z), dx = Math.sin(p.yaw), dz = Math.cos(p.yaw);
      return void play('intro', [
        { from: [60, 95, 150], to: [30, 60, 95], look: [0, 8, 0], dur: 4.2, text: 'The Vale of Hulrouhn, a hundred years after the summoner wars.' },
        { from: [-70, 30, -60], to: [-40, 22, -75], look: [0, 10, -20], look2: [10, 8, 0], dur: 3.8, text: 'This is Halwick. The four passes are shut, and nobody has been told for how long.' },
        { from: [p.x + dx * 9, y + 4.5, p.z + dz * 9], to: [p.x + dx * 4.2, y + 2, p.z + dz * 4.2], look: [p.x, y + 1.4, p.z], dur: 3.4, text: 'You have a little money, and there is nowhere that you have to be.' }]); }
    if (!F.cut_fair && dayOf() % 7 === 0 && hourOf() >= 8 && hourOf() < 19 && Math.hypot(p.x, p.z) < 30) return void play('fair', [
        { from: [-22, 14, 26], to: [20, 9, 22], look: [0, 6, -4], dur: 4.5, text: 'It is Fair Day in Halwick. It comes every seventh day, and people put on their good clothes for it.' }]);
    const T = Gm.thingNow?.(); if (!F.cut_thing && T && T.t > .6 && T.t < 2 && Math.hypot(T.x - p.x, T.z - p.z) < 120) { const w = (c.water ?? 0), a = Math.atan2(p.x - T.x, p.z - T.z);
      return void play('thing', [{ from: [T.x + Math.sin(a) * 26, w + 5, T.z + Math.cos(a) * 26], to: [T.x + Math.sin(a + .25) * 17, w + 3, T.z + Math.cos(a + .25) * 17], look: [T.x, w + 2.5, T.z], dur: 3.6, text: 'There is something in Dunmere, and it is looking at you.' }]); }
    const m = c.spots.mill; if (!F.cut_wheel && F.raceOpen && m && Math.hypot(m.x - p.x, m.z - p.z) < 45) { const y = hgt(m.x, m.z);
      return void play('wheel', [{ from: [m.x - 14, y + 3, m.z + 12], to: [m.x - 11, y + 5, m.z + 2], look: [m.x - 4, y + 2, m.z + 2], dur: 4.2, text: "This is Haskett's wheel. It has not turned since the flood of '61." }]); }
    if (!F.cut_bell && F.bellHung && Math.hypot(p.x, p.z) < 50) { const t = BUILDINGS.temple || { x: 0, z: -20 }, y = hgt(t.x, t.z); X.sfx?.('bell');
      return void play('bell', [{ from: [t.x + 16, y + 6, t.z + 18], to: [t.x + 9, y + 13, t.z + 12], look: [t.x, y + 9, t.z], look2: [t.x, y + 12, t.z], dur: 4.2, text: 'That is the Dunmere bell, over the roofs of Halwick. It is a little flat.' }]); }
  }
}
on('enter', id => { const c = G.cell, p = G.player; if (!c?.dungeon || off() || !p) return; const y = p.y, dx = Math.sin(p.yaw), dz = Math.cos(p.yaw);      // the first time down
  setTimeout(() => play(id, [{ from: [p.x - dx * 2, y + 13, p.z - dz * 2 + .1], to: [p.x - dx * 6, y + 5, p.z - dz * 6], look: [p.x + dx * 5, y + 1, p.z + dz * 5], look2: [p.x, y + 1.3, p.z], dur: 4, text: c.name }]), 60); });
X.cutCam = cam => { if (!C) return false; cam.position.set(C.pos[0], C.pos[1], C.pos[2]); cam.lookAt(C.look[0], C.look[1], C.look[2]); U.uCamPos.value.copy(cam.position); U.uSee.value.w = 0; return true; };
{ const prev = X.camAt; X.camAt = () => C ? { x: C.pos[0], y: C.pos[1], z: C.pos[2] } : prev?.() || null; }
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.cutTest = { play, end, state: () => C && { i: C.i, t: C.t, pos: C.pos.slice() } };
