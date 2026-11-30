// Build 16d: waystones. Every town's bind stone is a waystone. Walk into a town once and its stone remembers you;
// after that, any waystone can send you (and your group) to any stone you've found. Free. No scrolls, no fees.
// Also remembers which zone every quest giver lives in, so "return to whoever gave you this" goes to the right place.
import { S, X, chat } from './core.js';
import { world } from './world.js';
import { QUESTS } from './data.js';
import { ZSPEC } from './kit9.js';
import { INSTANCES } from './dungeons.js';
import * as Game from './game.js';
import * as UI from './ui.js';

// towns built by hand rather than from a zone spec: zone → town key → [name, givers]
const FIXED = {
  vale: { vale: [null, ['warden', 'tanner', 'sister', 'pell']] },
  coast: { port: ['Saltmarrow', ['quell', 'tessaly', 'steward']], fort: ['Fort Halyard', ['ashby']], vill: ['Gullwick', ['wenna']],
    light: ['The Greywatch Light', ['hale', 'brannagh']], crook: ['Crookwater', ['ketchmor', 'tamsy', 'oldwyn']] },
  wastes: { ember: ['Emberwatch', ['vael', 'pike', 'wrenash']], refuge: ["Saint Orrin's Refuge", ['hesper', 'cadwy']] },
};
const ZNAME = { vale: 'The Vale', coast: 'The Saltreach Coast', wastes: 'The Blighted Wastes' };
const ZLVL = { vale: [1, 10], coast: [10, 20], wastes: [15, 20] };
export const homeZone = (z = S.zone) => INSTANCES[z]?.parent && !INSTANCES[INSTANCES[z].parent] ? INSTANCES[z].parent : INSTANCES[z] ? null : z;
export const zoneName = z => ZSPEC[z]?.name || ZNAME[z] || z;
export function zoneLvl(z) {
  const h = ZSPEC[z]?.hunt; if (h?.length) return [Math.min(...h.map(a => a.lvl[0])), Math.max(...h.map(a => a.lvl[1]))];
  return ZLVL[z] || null;
}
// giver key → { zone, town } from every town that's written down
let GH = null;
function giverHomes() {
  if (GH) return GH; GH = {};
  for (const [z, ts] of Object.entries(FIXED)) for (const [key, [name, gs]] of Object.entries(ts)) for (const g of gs) GH[g] = { zone: z, town: key, name };
  for (const [z, sp] of Object.entries(ZSPEC)) for (const t of sp.towns || []) for (const n of t.npcs || []) if (n[0] === 'giver' && n[1]) GH[n[1]] = GH[n[1]] || { zone: z, town: t.key, name: t.name };
  return GH;
}
// where a quest giver lives: learned on every visit, else from the town lists
export const giverZone = k => S.ext?.gz?.[k] || giverHomes()[k]?.zone || null;

const ways = () => (S.ext.ways = S.ext.ways || {});
function townsHere() {
  const z = S.zone, out = [];
  if (z === 'vale' && world.town) out.push({ key: 'vale', name: world.names?.town || 'Town', x: world.town.x, z: world.town.z, R: world.town.R });
  for (const t of world.towns || []) if ((t.npcs || []).some(n => n[0] === 'bind')) out.push(t);
  return out;
}
function learn(t) {
  const id = S.zone + ':' + t.key, W = ways(); if (W[id]) return false;
  W[id] = { zone: S.zone, key: t.key, name: t.name || world.names?.town, t: Object.keys(W).length };
  return true;
}
// an old save: count every town you've plainly been to (you finished a quest there, or you're bound there)
function seedOld() {
  const W = ways(); if (S.ext.waySeeded) return; S.ext.waySeeded = 1;
  W['vale:vale'] = W['vale:vale'] || { zone: 'vale', key: 'vale', name: null, t: 0 };
  const GHm = giverHomes();
  for (const q of QUESTS) {
    if (S.quests[q.id]?.state !== 'turned') continue;
    for (const k of [q.giver, q.turnTo]) { const h = GHm[k]; if (!h) continue; const id = h.zone + ':' + h.town; if (!W[id]) W[id] = { zone: h.zone, key: h.town, name: h.name, t: Object.keys(W).length }; }
  }
}

// on arrival: note who lives here, which armory is here, and whether you've walked into a new town
let acc = 0;
X.zone.push(zone => {
  if (!S.ext) return;
  seedOld();
  if (zone === 'vale' && S.ext.ways?.['vale:vale'] && !S.ext.ways['vale:vale'].name) S.ext.ways['vale:vale'].name = world.names?.town;
  const home = homeZone(zone);
  if (!home || home !== zone) return;
  const gz = (S.ext.gz = S.ext.gz || {});
  for (const e of S.ents) if (e.giver && !e.remove) gz[e.giver] = zone;
  const a = S.npcs?.armorer;
  if (a && !a.remove) { const t = townsHere().find(t => Math.hypot(t.x - a.x, t.z - a.z) < t.R + 6); S.ext.lastArmory = { zone, town: t?.name || world.names?.town }; }
  acc = 1;
});
X.tick.push(dt => {
  if (!S.running || !S.hero || S.hero.dead || !S.ext) return;
  if ((acc += dt) < 1) return; acc = 0;
  if (homeZone() !== S.zone) return;
  for (const t of townsHere()) if (Math.hypot(S.hero.x - t.x, S.hero.z - t.z) < t.R + 4 && learn(t)) {
    chat('sys', null, `The waystone in ${t.name || 'town'} knows you now. Any waystone can send you here.`);
    UI.toast?.(`Waystone found: ${t.name || 'town'}`); Game.save();
  }
});

// where the stone stands in the zone you just loaded
function stoneSpot(key) {
  if (key === 'vale' && world.town) {
    const b = world.town.npcs?.bind; return b ? { x: world.town.x + b.x, z: world.town.z + b.z + 2.2 } : { x: world.town.x + 1, z: world.town.z + 4 };
  }
  const t = (world.towns || []).find(t => t.key === key); if (!t) return null;
  const b = (t.npcs || []).find(n => n[0] === 'bind');
  return b ? { x: t.x + b[2], z: t.z + b[3] + 2.2 } : { x: t.x, z: t.z + 3 };
}
export function goTo(w) {
  const h = S.hero; if (!h || h.dead) return false;
  if (S.ents.some(m => m.mob && !m.dead && m.threat?.has?.(h))) { chat('sys', null, "The stone won't take you in the middle of a fight."); return false; }
  if (w.zone === S.zone) {
    const p = stoneSpot(w.key); if (!p) return false;
    return Game.teleportGroup(p.x, p.z);
  }
  const ok = Game.travel(w.zone, () => stoneSpot(w.key), false);
  if (ok) chat('sys', null, `The waystone hums, and you step out in ${w.name || world.names?.town || zoneName(w.zone)}.`);
  return ok;
}

// the waystone's own sheet: bind here, or go anywhere you've been
const el = html => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function open(n) {
  const here = townsHere().find(t => Math.hypot(t.x - n.x, t.z - n.z) < t.R + 8);
  if (here) learn(here);
  const hereName = here?.name || world.names?.town || 'town';
  UI.openSheet('Waystone', body => {
    const bound = S.bind?.zone === S.zone && Math.hypot(S.bind.x - n.x, S.bind.z - 1.5 - n.z) < 3;
    const top = el(`<div class="card"><h3 style="margin:0 0 4px">${esc(hereName)}</h3><p class="dim" style="margin:0">${bound ? 'You are bound here. You come back here when you die or hearth home.' : 'Bind here and you come back here when you die or hearth home.'}</p><div class="acts"><button class="pri" ${bound ? 'disabled' : ''}>${bound ? 'Bound here' : 'Bind here'}</button></div></div>`);
    top.querySelector('button').onclick = () => { S.bind = { zone: S.zone, x: n.x, z: n.z + 1.5 }; chat('sys', null, 'You are bound here.'); UI.toast('Bound to ' + hereName); Game.save(); UI.refreshSheet(); };
    body.appendChild(top);
    const W = Object.values(ways()).filter(w => !(w.zone === S.zone && here && w.key === here.key));
    body.appendChild(el(`<p style="margin:10px 0 4px;font:700 12px Cinzel;color:var(--acc)">Travel</p>`));
    if (!W.length) { body.appendChild(el(`<p class="dim" style="margin:0">Walk into another town and its waystone will remember you.</p>`)); return; }
    const byZone = {};
    for (const w of W) (byZone[w.zone] = byZone[w.zone] || []).push(w);
    const zs = Object.keys(byZone).sort((a, b) => (zoneLvl(a)?.[0] ?? 0) - (zoneLvl(b)?.[0] ?? 0) || zoneName(a).localeCompare(zoneName(b)));
    for (const z of zs) {
      const L = zoneLvl(z);
      body.appendChild(el(`<p style="margin:8px 0 3px" class="dim">${esc(zoneName(z))}${L ? ` · levels ${L[0]}–${L[1]}` : ''}${z === S.zone ? ' · this zone' : ''}</p>`));
      for (const w of byZone[z].sort((a, b) => (a.name || '').localeCompare(b.name || ''))) {
        const c = el(`<div class="card" style="display:flex;align-items:center;gap:8px;padding:8px 10px"><div style="flex:1"><b>${esc(w.name || (z === 'vale' ? 'The Vale town' : 'Town'))}</b></div><button>Go</button></div>`);
        c.querySelector('button').onclick = () => { UI.closeSheet(); goTo(w); };
        body.appendChild(c);
      }
    }
  });
}
X.waystone = open; X.giverZone = giverZone; X.zoneName = zoneName;
