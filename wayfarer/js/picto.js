// Wayfarer: the Picture Box. Point it, press it, and it keeps a small picture of what the camera sees (six at most).
// Each picture remembers who and what was in it, so people can ask to see one. The pictures live in the save (S.pics).
import * as THREE from './three.js';
import { G, S, X, dayOf, hourOf } from './core.js';
import * as Gm from './game.js';
import { NPCS } from './people.js';
import { MOBS } from './data.js';
import { placeName, close } from './ui.js';

export const MAXPICS = 6;
const BIRDN = { bird_crow: 'Crows', bird_sparrow: 'Sparrows', bird_duck: 'Ducks' };
const _v = new THREE.Vector3();
let flashEl = null;

// who and what is in shot: people and creatures within 45 m, places within 110 m, and the thing in the lake
function subjects() {
  const cam = G.cam, c = G.cell, near = new Map(), add = (t, d) => { if (!near.has(t) || near.get(t) > d) near.set(t, d); };
  const seen = (x, y, z, maxD) => { _v.set(x, y, z); const d = cam.position.distanceTo(_v); if (d > maxD) return -1; _v.project(cam); return _v.z < 1 && Math.abs(_v.x) < .92 && Math.abs(_v.y) < .92 ? d : -1; };
  for (const e of G.ents) { if (e === G.player || e.gone) continue; const d = seen(e.x, e.y + (e.h || 1.5) * .6, e.z, 45); if (d >= 0) add(e.key || e.mk, d); }
  for (const [k, d] of X.birdsInView?.(seen) || []) add('bird_' + k, d);
  const T = Gm.thingNow?.(); if (T && T.t > .7 && T.t < 5.2) { const d = seen(T.x, (c.water ?? 0) + 2.6, T.z, 95); if (d >= 0) add('thing', d - 30); }      // the thing goes first in any caption it is in
  if (c.outdoor) { for (const k in S.world.found) { const s = k === 'halwick' ? { x: 0, z: 0 } : c.spots[k]; if (!s) continue; const d = seen(s.x, c.hgt(s.x, s.z) + 2, s.z, 110); if (d >= 0) add('@' + k, d); } }
  else add('@' + c.id, 0);
  return [...near.entries()].sort((a, b) => a[1] - b[1]).map(e => e[0]);      // nearest first, so the caption names who the picture is of
}
function caption(tags) {
  const who = [], at = [];
  for (const t of tags) { if (t === 'thing') who.push('Something in Dunmere'); else if (t[0] === '@') at.push(t === '@' + G.cell.id && !G.cell.outdoor ? G.cell.name : placeName(t.slice(1))); else if (NPCS[t]) who.push(NPCS[t].name); else if (MOBS[t]) { const n = MOBS[t].n; if (!who.includes(n)) who.push(n); } else if (BIRDN[t]) who.push(BIRDN[t]); }
  const w = who.slice(0, 3).join(', '), p = at[0] || (G.cell.outdoor ? (G.player.z < -405 ? 'The Salt Coast' : G.player.x < -405 ? 'The Red Reach' : 'The Vale') : G.cell.name);
  return w ? `${w} · ${p}` : p;
}
function flash() {
  if (!flashEl) { flashEl = document.createElement('div'); flashEl.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:60'; document.body.appendChild(flashEl); }
  flashEl.style.transition = 'none'; flashEl.style.opacity = '.85'; void flashEl.offsetWidth; flashEl.style.transition = 'opacity .45s ease-out'; flashEl.style.opacity = '0';
}
// take the picture right after the next frame is drawn (game.js render() calls G.snap)
export function takePicture() {
  const pics = S.pics = S.pics || []; if (pics.length >= MAXPICS) { X.toast?.(`The box is full: ${MAXPICS} pictures. Throw one away in the Journal.`, 'warn'); X.sfx?.('deny'); return false; }
  if (G.menu) close();
  G.snap = () => {
    const src = G.renderer.domElement, w = 256, h = Math.round(256 * src.height / Math.max(1, src.width)), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(src, 0, 0, w, h); const tags = subjects();
    pics.push({ src: cv.toDataURL('image/jpeg', .72), tags, cap: caption(tags), d: dayOf(), h: Math.floor(hourOf()) });
    flash(); X.sfx?.('pick'); X.toast?.(`Picture: ${pics[pics.length - 1].cap}`, 'loot'); emit2(tags);
  };
  return true;
}
const listeners = [];
export const onPicture = f => listeners.push(f);
function emit2(tags) { for (const f of listeners) try { f(tags); } catch (e) { console.error(e); } }
export const hasPic = tag => (S.pics || []).some(q => q.tags.includes(tag));
X.picto = takePicture;
X.hasPic = hasPic;
