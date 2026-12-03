// Sample sheet for the beasts in artkit/models/beasts.js, drawn outside the game.
import { THREE, setStyle } from '../../models/people.js';
import { BEASTS } from '../../models/beasts.js';
import '../../models/far.js';
import '../../models/elements.js';
import { PROP_SAMPLES } from '../../models/props.js';
for (const n in PROP_SAMPLES) BEASTS[n] = [PROP_SAMPLES[n], 'wolf'];
import { SCENE_SAMPLES } from '../../models/scenery.js';
import '../../models/homesfar.js';
import '../../models/landmarks.js';
import '../../models/townbits.js';
import { GEAR_SAMPLES } from '../../models/gear.js';
for (const n in GEAR_SAMPLES) BEASTS[n] = [GEAR_SAMPLES[n], 'wolf'];
for (const n in SCENE_SAMPLES) BEASTS[n] = [SCENE_SAMPLES[n], 'wolf'];
import '../../models/foes.js';
for (const n of Object.keys(BEASTS)) { const b = BEASTS[n]; if (b[2]) { for (let v = 0; v < b[2]; v++) BEASTS[n + ' ' + (v + 1)] = [() => b[0](v), b[1]]; delete BEASTS[n]; } }
import { MOUNTS, MOUNT_NAMES } from '../../models/steeds.js';
for (const k in MOUNTS) BEASTS[MOUNT_NAMES[k] || k] = [MOUNTS[k], 'wolf'];
import { PETS, PET_NAMES } from '../../models/pets.js';
for (const k in PETS) BEASTS[PET_NAMES[k]] = [PETS[k], 'wolf'];
setStyle({ ink: true, hue: 0, pal: null, ghost: 0, det: .45 });
const qs = new URLSearchParams(location.search), from = +(qs.get('from') || 0), to = +(qs.get('to') || 999), tall = +(qs.get('tall') || 0), only = qs.get('only'), re = qs.get('re'), names = re ? Object.keys(BEASTS).filter(n => new RegExp(re).test(n)).slice(from, to) : only ? only.split('|') : Object.keys(BEASTS).slice(from, to), per = +(qs.get('per') || 6);
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1.3); r.outputColorSpace = THREE.SRGBColorSpace;
for (let row = 0; row * per < names.length; row++) {
  const set = names.slice(row * per, row * per + per), W = 1320, H = tall ? 430 : 300, scn = new THREE.Scene(); scn.background = new THREE.Color('#aeb9c6'); scn.add(new THREE.HemisphereLight('#ffffff', '#8a7a6a', 1.5)); const d = new THREE.DirectionalLight('#fff4e0', 2.6); d.position.set(-3, 5, 6); scn.add(d);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(20, 40), new THREE.MeshBasicMaterial({ color: '#8fa07a' })); gr.rotation.x = -Math.PI / 2; scn.add(gr);
  set.forEach((n, i) => { let m; try { m = BEASTS[n][0](); } catch (e) { console.error('FAIL ' + n + ': ' + e.message); m = new THREE.Group(); } m.position.x = (i - (per - 1) / 2) * (tall ? 2.85 : 2.62) * 6 / per; m.rotation.y = +(qs.get('yaw') || -1.0); if (qs.get('norm')) { m.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()); m.scale.multiplyScalar(Math.min(+qs.get('norm') / bb.max.y, 2.4 / Math.max(sz.x, sz.z))); } scn.add(m); });
  r.setSize(W, H); const cam = new THREE.PerspectiveCamera(+(qs.get('fov') || (tall ? 16 : 12)), W / H, .1, 80); cam.position.set(0, tall ? 2.6 : 1.5, tall ? 18.5 : 17); cam.lookAt(0, tall ? 1.75 : .72, 0); r.render(scn, cam);
  const box = document.createElement('div'); box.style.cssText = 'position:relative;width:' + W + 'px;margin:0 0 4px'; const im = new Image(); im.src = r.domElement.toDataURL(); im.style.cssText = 'display:block;width:' + W + 'px'; box.append(im);
  set.forEach((n, i) => { const cp = document.createElement('div'); cp.style.cssText = 'position:absolute;top:6px;width:220px;text-align:center;left:' + (W / 2 + (i - (per - 1) / 2) * 1320 / per - 110) + 'px;font:700 17px Georgia,serif;color:#1a120c'; cp.textContent = n; box.append(cp); });
  document.body.append(box);
}
window.__done = 1;
