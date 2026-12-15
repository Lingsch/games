// Wayfarer: the Character Gallery (Build 16.1). Rod (12 December): "dont add the new races into the game, but load
// their art for now". The art chat's sixteen peoples are in the game's files (art/chars/, baked by charbake.mjs) and can
// be looked at here, moving, at the heights from the art chat's study. Nothing in play uses them yet. The gallery has
// its own small renderer with an sRGB output, so the colours show as the art was made; it is thrown away on close.
import * as THREE from './three.js';
import { GLTFLoader } from './gltf/GLTFLoader.js';
import { MeshoptDecoder } from './gltf/meshopt_decoder.module.js';
import { G, S, X } from './core.js';
import { card, bind, open, close } from './ui.js';
import { CHARS as catalog } from './charlist.js';
import { QUAY } from './quay.js';

const CHARS = catalog.map(p => p.inGame === 'human' ? { ...p, models: [QUAY, ...p.models] } : p);

const BASE = new URL('../art/chars/', import.meta.url).href;
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ACT = { Idle: 'Idle', Walk: 'Walk', Run: 'Run', Wave: 'Wave' };
let st = { p: 0, m: 0, a: 'Idle', lite: null, yaw: .5 };

X.charGallery = (pi = st.p) => { st.p = Math.max(0, Math.min(CHARS.length - 1, pi)); const P = CHARS[st.p]; if (st.m >= P.models.length) st.m = 0; const M = P.models[st.m];
  if (st.lite === null) st.lite = !!G.touch; const useLite = st.lite && !!M.lite;
  const peopleBtns = CHARS.map((c, i) => `<button data-a="pp" data-id="${i}" class="${i === st.p ? 'pri' : ''}" style="font-size:12px;padding:3px 8px;margin:2px">${esc(c.n)}${c.inGame ? '' : ' ·'}</button>`).join('');
  const modelBtns = P.models.map((m, i) => `<button data-a="mm" data-id="${i}" class="${i === st.m ? 'pri' : ''}" style="font-size:12px;padding:3px 8px;margin:2px">${esc(m.n)}</button>`).join('');
  const acts = M.a.slice().sort((x, y) => (ACT[x] ? 0 : 1) - (ACT[y] ? 0 : 1) || x.localeCompare(y));
  const actBtns = acts.map(a => `<button data-a="aa" data-id="${esc(a)}" class="${a === st.a ? 'pri' : ''}" style="font-size:12px;padding:3px 8px;margin:2px">${esc(a.replace(/([a-z])([A-Z])/g, '$1 $2'))}</button>`).join('');
  const k = card({ title: 'Character gallery', cls: 'wide', body: `<p class="dim" style="font-size:13px;margin:0 0 6px">The art chat's sixteen peoples. Human, Varr, Grael and Sallow are in the game already; the ones marked · are not. Looking only: nothing here changes play. Drag to turn.</p>
    <div style="margin-bottom:4px">${peopleBtns}</div>
    <div style="position:relative"><canvas id="cgC" style="width:100%;height:min(52vh,420px);display:block;border-radius:10px;background:linear-gradient(#cfe6f5,#f4ecd8);touch-action:none"></canvas>
      <div id="cgT" style="position:absolute;left:10px;top:8px;font-size:13px;background:rgba(255,255,255,.75);padding:3px 8px;border-radius:6px"></div></div>
    <div style="margin-top:4px">${modelBtns}</div><div>${actBtns}</div>
    <p class="dim" style="font-size:12px;margin:4px 0 0">${esc(P.n)}: ${Math.round(P.pct)}% of a human's height by the art chat's study (${P.tall.toFixed(2)} tall). ${useLite ? 'Light model' : 'Full model'}: ${(useLite ? M.liteTris : M.tris).toLocaleString()} triangles.</p>`,
    foot: `${M.lite ? `<button data-a="lite">${useLite ? 'Show the full model' : 'Show the light model'}</button>` : ''}<button data-a="prev">Back</button><button data-a="next">Next</button><button class="pri" data-a="close">Close</button>` });
  bind(k, { pp: d => { st.m = 0; st.a = 'Idle'; X.charGallery(+d.id); }, mm: d => { st.m = +d.id; X.charGallery(); }, aa: d => { st.a = d.id; view.play?.(d.id); k.querySelectorAll('[data-a="aa"]').forEach(b => b.classList.toggle('pri', b.dataset.id === d.id)); },
    lite: () => { st.lite = !useLite; X.charGallery(); }, prev: () => { st.m = 0; st.a = 'Idle'; X.charGallery((st.p + CHARS.length - 1) % CHARS.length); }, next: () => { st.m = 0; st.a = 'Idle'; X.charGallery((st.p + 1) % CHARS.length); } });
  open(k, { name: 'chargallery' });
  const view = show(k.querySelector('#cgC'), k.querySelector('#cgT'), useLite ? M.lite : M.f, P, M);
};

// one small scene per open card; stops and frees itself when the canvas leaves the page
function show(cv, label, file, P, M) { const view = {}; if (!cv) return view;
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.outputColorSpace = THREE.SRGBColorSpace; r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .05, 50);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5a, 2.2)); const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(2, 4, 3); sc.add(sun);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.MeshStandardMaterial({ color: 0xc9b98f, roughness: 1 })); ground.rotation.x = -Math.PI / 2; sc.add(ground);
  // the human for scale: a faint outline at the courier's height
  const ref = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, 1.95, 4), new THREE.MeshBasicMaterial({ color: 0x5a6a7a, transparent: true, opacity: .35 })); ref.position.set(-.75, .975, 0); sc.add(ref);
  const holder = new THREE.Group(); sc.add(holder); let mixer = null, clips = [], alive = true, last = performance.now(), drag = null;
  if (label) label.textContent = `Loading ${M.n}...`;
  loader.load(BASE + file, g => { if (!alive) return; const o = g.scene; o.scale.setScalar(P.scale || 1); holder.add(o);
    // feet on the ground by the lowest bone (skinned bounds are not to be trusted); one camera for everyone, so heights compare
    o.updateMatrixWorld(true); let low = Infinity; o.traverse(b => { if (b.isBone) { const v = new THREE.Vector3(); b.getWorldPosition(v); low = Math.min(low, v.y); } }); if (isFinite(low) && Math.abs(low) < 3) o.position.y -= Math.min(low, 0) < 0 ? low : 0;
    const h = P.tall || 2; cam.position.set(0, 1.5, 6.1); cam.lookAt(0, 1.35, 0);
    mixer = new THREE.AnimationMixer(o); clips = g.animations || []; view.play(st.a); if (label) label.textContent = `${P.n} · ${M.n}`; view.loaded = { h, clips: clips.map(c => c.name) }; },
    undefined, e => { if (label) label.textContent = 'Could not load this model.'; view.err = String(e?.message || e); (window.wfArtErrors = window.wfArtErrors || []).push(file + ': ' + view.err); });
  view.play = name => { if (!mixer) return; const c = clips.find(x => x.name === name) || clips.find(x => x.name === 'Idle') || clips[0]; if (!c) return; mixer.stopAllAction(); const a = mixer.clipAction(c); a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.play(); view.playing = c.name; };
  cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture?.(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (drag == null) return; st.yaw += (e.clientX - drag) * .01; drag = e.clientX; });
  cv.addEventListener('pointerup', () => { drag = null; }); cv.addEventListener('pointercancel', () => { drag = null; });
  const size = () => { const w = cv.clientWidth || 300, h = cv.clientHeight || 300; if (cv.width !== Math.round(w * r.getPixelRatio()) || cv.height !== Math.round(h * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
  const frame = now => { if (!alive) return; if (!document.body.contains(cv)) { alive = false; r.dispose(); r.forceContextLoss?.(); holder.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => m.dispose()); } }); return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; size(); mixer?.update(dt); holder.rotation.y = st.yaw; r.render(sc, cam); view.frames = (view.frames || 0) + 1; requestAnimationFrame(frame); };
  requestAnimationFrame(frame); X.charView = view; return view; }
X.charTest = { CHARS, BASE, st };
