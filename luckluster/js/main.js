// Boot, input (twin sticks on a phone; keys and mouse on a PC) and the frame loop.
import * as RD from './render.js';
import { frameStreet } from './street.js';
import { S, load, save, toast } from './state.js';
import { G, update, defend, descend, build, selectAttack, usePotion } from './game.js';
import { draw } from './view.js';
import * as UI from './ui.js';
import { NET } from './net.js';
import { unlock, music, setVolume } from './audio.js';
import { REGIONS } from './data.js';

RD.init(document.getElementById('c'));
const loaded = load();
RD.setQuality(S.settings.quality || 'high'); RD.setBright(S.settings.bright ?? .45); setVolume('sfx', S.settings.sfx ?? .7); setVolume('music', S.settings.music ?? .35);
// sound may only start after a tap or key
for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, () => unlock(), { passive: true });
window.__LL = { S, G, UI, RD, NET };          // for testing from the console

// ---- input
const inp = { mx: 0, mz: 0, aim: false, aimA: 0, auto: false };
const keys = new Set();
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return; keys.add(e.code);
  if (UI.view.screen !== 'run') return;
  if (e.code === 'Escape' || e.code === 'KeyP') { if (G.pause && !document.getElementById('modal').classList.contains('hide')) return; UI.pauseModal(); }
  if (G.pause) return;
  const di = { Space: 0, ShiftLeft: 1, ShiftRight: 1, KeyF: 2, KeyG: 3 }[e.code]; if (di != null) { e.preventDefault(); defend(di); }
  if (e.code === 'KeyE' && G.onStair) descend();
  if (e.code === 'KeyQ' && G.P) selectAttack(G.P.sel + 1);
  if (e.code === 'KeyZ') usePotion('hp'); if (e.code === 'KeyX') usePotion('mp');
  const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4 }[e.code]; if (n != null) selectAttack(n);
  if (e.code === 'Tab' || e.code === 'KeyI') { e.preventDefault(); UI.pauseModal('bag'); }
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
// mouse: hold the left button to cast toward the pointer
let mouse = { x: 0, y: 0, down: false };
const ray = new RD.THREE.Raycaster(), plane = new RD.THREE.Plane(new RD.THREE.Vector3(0, 1, 0), 0), hitP = new RD.THREE.Vector3(), ndc = new RD.THREE.Vector2();
const canvas = document.getElementById('c');
canvas.addEventListener('mousedown', e => { if (e.button === 0) mouse.down = true; });
addEventListener('mouseup', () => mouse.down = false);
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { if (UI.view.screen === 'run' && G.P && !G.pause) selectAttack(G.P.sel + (e.deltaY > 0 ? 1 : -1)); }, { passive: true });
// touch: floating sticks. Where the thumb lands is the stick's centre, so the first push goes exactly where you mean.
// Left half moves, right half aims; the two never affect each other.
const sticks = { l: { id: null, el: document.querySelector('#lstick'), x: 0, y: 0, ox: 0, oy: 0 }, r: { id: null, el: document.querySelector('#rstick'), x: 0, y: 0, ox: 0, oy: 0 } };
const RAD = 52;
function stickStart(s, t) { s.id = t.identifier; s.ox = t.clientX; s.oy = t.clientY; s.x = s.y = 0; const b = s.el.getBoundingClientRect(), base = s.home || (s.home = { l: b.left, t: b.top });
  s.el.style.position = 'fixed'; s.el.style.left = (t.clientX - b.width / 2) + 'px'; s.el.style.top = (t.clientY - b.height / 2) + 'px'; s.el.style.right = 'auto'; s.el.style.bottom = 'auto'; s.el.classList.add('live'); }
function stickMove(s, t) { let dx = t.clientX - s.ox, dy = t.clientY - s.oy; const l = Math.hypot(dx, dy); if (l > RAD) { dx *= RAD / l; dy *= RAD / l; } s.x = dx / RAD; s.y = dy / RAD; s.el.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; }
function stickEnd(s) { s.id = null; s.x = s.y = 0; s.el.firstElementChild.style.transform = ''; s.el.removeAttribute('style'); s.el.classList.remove('live'); }
// Touch to cast: put a finger down on a foe and hold, and spells fire at the spot under your finger (slide to sweep the aim),
// the way the mouse works on a PC. A finger that lands on a foe casts; anywhere else the sticks work as before.
const lock = { id: null, x: 0, y: 0 }; const PV = new RD.THREE.Vector3();
function foeAt(x, y, reach = 46) { let best = null, bd = reach; const cam = RD.R.cam;
  for (const e of G.foes || []) { if (e.dead || e.hidden || e.rise > 0) continue; const k = e.scale || 1; PV.set(e.x, (e.y > 0 ? e.y : 0) + .8 * k, e.z).project(cam); if (PV.z > 1) continue;
    const sx = (PV.x * .5 + .5) * innerWidth, sy = (-PV.y * .5 + .5) * innerHeight, d = Math.hypot(sx - x, sy - y) - 14 * k; if (d < bd) { bd = d; best = e; } }
  return best; }
addEventListener('touchstart', e => {
  if (UI.view.screen !== 'run' || G.pause) return;
  for (const t of e.changedTouches) { if (t.target.closest && t.target.closest('button,[data-atk]')) continue;
    if (lock.id == null && foeAt(t.clientX, t.clientY)) { lock.id = t.identifier; lock.x = t.clientX; lock.y = t.clientY; continue; }
    const s = t.clientX < innerWidth / 2 ? sticks.l : sticks.r; if (s.id == null) stickStart(s, t); }
}, { passive: true });
addEventListener('touchmove', e => { for (const t of e.changedTouches) { if (t.identifier === lock.id) { lock.x = t.clientX; lock.y = t.clientY; continue; } for (const s of [sticks.l, sticks.r]) if (s.id === t.identifier) stickMove(s, t); } }, { passive: true });
const tend = e => { for (const t of e.changedTouches) { if (t.identifier === lock.id) { lock.id = null; G.tap = null; } for (const s of [sticks.l, sticks.r]) if (s.id === t.identifier) stickEnd(s); } };
addEventListener('touchend', tend); addEventListener('touchcancel', tend);
document.addEventListener('gesturestart', e => e.preventDefault());

// The camera looks north from the south, so screen right is +x and screen down is +z.
function readInput() {
  let mx = 0, mz = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx--; if (keys.has('KeyD') || keys.has('ArrowRight')) mx++;
  if (keys.has('KeyW') || keys.has('ArrowUp')) mz--; if (keys.has('KeyS') || keys.has('ArrowDown')) mz++;
  if (sticks.l.id != null) { mx = sticks.l.x; mz = sticks.l.y; }
  inp.mx = mx; inp.mz = mz; inp.aim = false;
  if (lock.id != null && G.P) { ndc.set(lock.x / innerWidth * 2 - 1, -lock.y / innerHeight * 2 + 1); ray.setFromCamera(ndc, RD.R.cam);
    if (ray.ray.intersectPlane(plane, hitP)) { inp.aim = true; inp.aimA = Math.atan2(hitP.x - G.P.x, hitP.z - G.P.z); G.tap = { x: hitP.x, z: hitP.z }; } }
  if (inp.aim) {}
  else if (sticks.r.id != null && Math.hypot(sticks.r.x, sticks.r.y) > .2) { inp.aim = true; inp.aimA = Math.atan2(sticks.r.x, sticks.r.y); }
  else if (mouse.down && G.P) { ndc.set(mouse.x / innerWidth * 2 - 1, -mouse.y / innerHeight * 2 + 1); ray.setFromCamera(ndc, RD.R.cam); if (ray.ray.intersectPlane(plane, hitP)) { inp.aim = true; inp.aimA = Math.atan2(hitP.x - G.P.x, hitP.z - G.P.z); } }
  return inp;
}

// ---- events from the expedition
function handle() {
  while (G.events.length) { const e = G.events.shift();
    if (e.type === 'startPick') UI.startPickModal('p');
    else if (e.type === 'levelUp') { if (!G.pause) setTimeout(() => { if (UI.view.screen === 'run' && !G.pause && S.run && S.run.picks.length) UI.levelUpModal(); }, 250); }
    else if (e.type === 'home') { G.pause = 0; UI.view.screen = 'return'; setTimeout(() => UI.returnModal(e.sum), e.sum.kind === 'death' ? 0 : 0); }
    else if (e.type === 'boss') toast(e.name + ({ 'The Cinder Stag': ' steps out of the smoke.', 'The Prism Wyrm': ' is moving under the sand.', 'The Glass Colossus': ' pulls itself up out of the glass.', 'The Wind-Choir': ' begins to sing.', 'The Last Archivist': ' looks up from his desk.', 'The Founder': ' has been expecting your account.', 'The Oldest Tree': ' stands up.', 'The Leviathan': ' has brought the sea with it.', 'The First Counter': ' has reached your name.' }[e.name] || ' rises from the barrow.'));
    else if (e.type === 'bossPhase') toast(e.name === 'The Wind-Choir' ? 'The Wind-Choir finds a second voice.' : e.name === 'The Last Archivist' ? 'The Last Archivist turns the page.' : e.name === 'The Founder' ? 'The Founder is rewound. It costs him nothing.' : e.name === 'The Oldest Tree' ? 'The Oldest Tree begins to shed.' : e.name === 'The Leviathan' ? 'The water is rising round the Leviathan.' : e.name === 'The First Counter' ? 'The First Counter has started again from one.' : e.name ? e.name + ' burns brighter.' : 'The Barrow-Reeve calls on the drowned dead.');
    else if (e.type === 'pressed') { toast('You press on into ' + e.name + '. The guild took its ' + e.fee + ' gold anyway.'); UI.buildDefs(); }
    else if (e.type === 'tablet') toast('A rune tablet. The guild will want to read this.');
    else if (e.type === 'egg') toast('An egg, still warm. It will hatch at the guild.');
    else if (e.type === 'loot') toast('Found: ' + e.it.name);
    else if (e.type === 'ally') toast(e.text);
    else if (e.type === 'wave') { if (e.n === 1) toast('There is no way out of here. The guild is taking bets.'); else if (e.n % 5 === 0) toast('Wave ' + e.n + '. Something bigger is with them.'); }
    else if (e.type === 'floor' && S.run && S.run.floor > 1) toast('Floor ' + S.run.floor + ({ brannoch: '. The smoke is thicker here.', glasmuir: '. The glass is hotter here.', vhalkenn: '. The air is thinner here, and louder.', teskaroth: '. The writing on the walls is fresher here.', aurmouth: '. You have paid for every one of these stairs.', vale: '. The grass is longer here.', shore: '. The air is wetter here.', tally: '. The marks are closer together here.' }[S.run.region] || '. The water is deeper here.'));
  }
}

// ---- the loop
let last = performance.now(), saveT = 0, t0 = 0;
function loop(now) {
  requestAnimationFrame(loop); let dt = Math.min(.05, (now - last) / 1000); last = now; t0 += dt;
  try {
    if (UI.view.screen === 'run' && G.on) {
      update(dt, readInput()); handle(); draw(); RD.frame(t0, G.P || { x: 0, z: 0 }, G.shake * .4); UI.tickHud();
      if (!G.pause && S.run && S.run.picks && S.run.picks.length && document.getElementById('modal').classList.contains('hide')) UI.levelUpModal();
      if ((saveT += dt) > 5) { saveT = 0; save(); }
    } else if (UI.view.screen === 'run' || UI.view.screen === 'return') { handle(); draw(); RD.frame(t0, G.P || { x: 0, z: 0 }, 0); }
    else { frameStreet(t0); UI.tickTown(); }
    UI.tickToasts();
    // music follows where you are: the guild, or the region you are in
    music(UI.view.screen === 'run' && S.run ? S.run.region : UI.view.screen === 'return' ? null : 'guild');
  } catch (err) { console.error(err); }
}
UI.bindHud();
if (loaded && S.char) UI.showTitle(); else UI.showTitle();
requestAnimationFrame(loop);
addEventListener('visibilitychange', () => { if (document.hidden && S.meta) save(); });
addEventListener('pagehide', () => { if (S.meta) save(); });
