// What each of Luckluster's foes and people is made from.
import * as THREE from '/games/wayfarer/js/three.js';
import { buildBeast, animateBeast, BEAST_MAKERS } from '/games/wayfarer/js/creatures.js';
import { makeLook, buildHuman, animate } from '/games/wayfarer/js/chars.js';
import { fetchBody } from '/games/wayfarer/js/beastart.js';
import * as FA from '/games/wayfarer/js/foeart.js';
import * as GA from '/games/wayfarer/js/gearart.js';
import * as AA from '/games/wayfarer/js/armorart.js';
import * as CM from '/games/wayfarer/js/charmodels.js';
import { charMat } from '/games/wayfarer/js/toon.js';
import { GB, shade, mix } from '/games/wayfarer/js/geo.js';
import { beastClips, humanClips, thingClips, capture, add, settle } from './rec.js';
import { Out, finish } from './core.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
export const until = async (f, ms = 20000) => { const t = performance.now(); while (!f()) { if (performance.now() - t > ms) throw Error('timed out waiting: ' + String(f).slice(0, 80)); await wait(30); } };
// a beast with its modelled body on
export async function beast(type, o = {}, art) { let m = buildBeast(type, o); await until(() => m.skin || m.root.userData.skin); settle(m); return m; }
// a person: wait until the body, the clothes and the things in the hands have all come
export async function person(seed, look = {}, gear = {}) { await FA.foeAsk(); await GA.gearReady; CM.preload(); const L = makeLook(seed, look); buildHuman(L, gear); await until(() => CM.templateFor({ ...L, kind: null }, gear) || L.kind); await settleArt(); let m = buildHuman(L, gear); await settleArt(); m = buildHuman(L, gear); await settleArt(); settle(m); return m; }
let last = 0; const of = window.fetch; let busy = 0; window.fetch = (...a) => { busy++; last = performance.now(); return of(...a).finally(() => { busy--; last = performance.now(); }); };
export const settleArt = async () => { await wait(120); await until(() => busy === 0 && performance.now() - last > 250, 40000); };
export const eyes = 0xff00ff;      // painted this, a thing is a light of its own; the real colour goes on afterwards
const lit = (c, to) => (r, g, b) => { if (g < .12 * Math.max(r, b) && Math.abs(r - b) < .18 * Math.max(r, b) && r > .15) { const k = Math.min(1.2, r / 1); return [to[0] * k, to[1] * k, to[2] * k, 1]; } return null; };
export const eyeLit = hex => lit(eyes, [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255]);
export const R = {};
export async function bake(ids) { const out = new Out(), figs = {}, info = []; for (const id of ids) { const r = R[id]; if (!r) throw Error('no recipe ' + id); const t0 = performance.now(), q = await r(); const { m } = q, cap = q.cap || capture(m.root, { skip: q.skip }); const c = q.clips ? q.clips(m, cap) : m.kind === 'human' ? humanClips(m, cap, q.o) : beastClips(m, cap, q.o); const a = await add(out, id, m, cap, c, q); figs[id] = a.h; info.push([id, a.src | 0, a.tri.map(x => x | 0).join('/'), a.v.join('/'), a.nj, a.h.h, Object.entries(a.h.clips).map(([k, v]) => k + v.n + ':' + v.d).join(' '), Math.round(performance.now() - t0)]); m.root.parent?.remove(m.root); }
  const f = await finish(out, { figs }); return { info, raw: f.raw, z: f.z, b64: f.b64 }; }
window.bakeFigs = bake; window.RECIPES = R;
export { THREE, buildBeast, animateBeast, BEAST_MAKERS, makeLook, buildHuman, animate, charMat, GB, shade, mix, beastClips, humanClips, thingClips, capture, add, settle, FA, GA, AA, wait };
