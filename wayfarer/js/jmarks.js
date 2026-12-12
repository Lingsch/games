// Wayfarer: every task in the journal can be followed and shown on the map (Build 12.6). Rod (11 December): "all
// quests, missions, small tasks should have a Follow this / Show on map". Before, standing work (Work for the Watch),
// the lands' clocks and the saga's own tasks had neither, and quests with no fixed place had no map button.
// Where a task has no place of its own, it points at the next best thing:
//   killing jobs: where those creatures are now, or else the nearest place they come from;
//   anything else: the person who gave it, or who has the next word about it.
import { G, S, X, isNight } from './core.js';
import { SPAWNS } from './people.js';
import { GB } from './geo.js';
import { M } from './toon.js';

const LANDSPOT = { north: 'salt', west: 'ironwater', south: 'itzala', east: 'cragholm' };
const LANDNAME = { north: 'The Salt Coast', west: 'The Red Reach', south: 'The Thornwild', east: 'The Cinderlands' };
const spot = k => { const s = G.cells?.vale?.spots?.[k]; return s ? { x: s.x, z: s.z } : null; };
const here = () => { const p = G.player; return G.cell?.outdoor ? p : G.cell?.backTo || S.pos?.out || p; };
const nearest = (list) => { const p = here(); if (!p) return list[0] || null; let b = null, bd = 1e12; for (const q of list) { const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < bd) { bd = d; b = q; } } return b ? { x: b.x, z: b.z } : null; };
// a killing job: live ones in sight first, else where they come from
function killMark(mobs) { const live = (G.ents || []).filter(e => !e.dead && !e.gone && mobs.includes(e.mk)); if (live.length && G.cell?.outdoor) return nearest(live); const night = isNight();
  // Build 12.7: only places where they are now (a night-only haunt is empty by day), so the marker never leads to nothing
  const all = SPAWNS.filter(s => mobs.includes(s.mob)), now = all.filter(s => !s.when || (s.when === 'night') === night); return nearest(now.length ? now : all); }
// the lands' clocks as tasks of their own
const landTasks = () => { const L = S.world?.lands || S.world?.clock || {}, out = []; for (const line of X.workList?.() || []) { const m = /^(The [A-Z][a-z]+(?: [A-Z][a-z]+)?): (\d+) days$/.exec(line.name); if (!m) continue; const k = Object.keys(LANDNAME).find(k => LANDNAME[k] === m[1]); if (!k) continue; out.push({ id: 'land_' + k, name: line.name, text: line.text, mark: spot(LANDSPOT[k]) }); } return out; };
{ const j0 = X.jobTasks; X.jobTasks = () => { const out = (j0?.() || []).map(t => { if (t.mark) return t; const w = (X.workActive?.() || []).find(w => 'job_' + w.h === t.id); if (w?.j?.t === 'kill' && w.j.mobs) return { ...t, mark: killMark(w.j.mobs) }; return t; }); return out; }; }
// fill in a journal entry: an id to follow and a place to show
const tasks = () => { try { return X.guideTest?.tasks?.() || []; } catch (e) { return []; } };
X.journalFill = q => { const T = tasks(); let t = q.id ? T.find(t => t.id === q.id) : T.find(t => t.name === q.name);
  if (!t && !q.id) { const f = (X.jobTasks?.() || []).find(j => j.name === q.name); if (f) t = f; }
  const id = q.id || t?.id || null; let mark = q.mark || t?.mark || (id ? X.autoMark?.(id) : null) || null;
  return { ...q, id: id || ('t_' + q.name.replace(/\W+/g, '_').toLowerCase()), mark }; };
// Build 12.8: a killing job shows both places: where they are at this hour (the gold pillar) and where they are at the
// other time of day (a pale pillar, and a pin on the map and compass). Rod: "keep the walking dead cursor there, but add
// another for where they spawn in the day".
function otherMark(mobs) { const night = isNight(), all = SPAWNS.filter(s => mobs.includes(s.mob)), other = all.filter(s => s.when && (s.when === 'night') !== night || !s.when && night);
  const m = nearest(other.length ? other : []); return m ? { ...m, when: night ? 'by day' : 'at night' } : null; }
const trackedJob = () => { const t = X.tracked?.(); if (!t || !String(t.id).startsWith('job_')) return null; const w = (X.workActive?.() || []).find(w => 'job_' + w.h === t.id); return w?.j?.t === 'kill' && w.j.mobs && !w.done ? w : null; };
X.altMark = () => { const w = trackedJob(); return w ? otherMark(w.j.mobs) : null; };
{ const q0 = X.questMarks; X.questMarks = () => { const out = q0?.() || [], t = X.tracked?.(); if (t && String(t.id).startsWith('job_') && t.x != null) out.push({ x: t.x, z: t.z }); const a = X.altMark?.(); if (a) out.push(a); return out; }; }
let alt = null, altCell = null;
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const c = G.cell, p = G.player; if (!c || !p) return; if (altCell !== c) { alt = null; altCell = c; }
    const a = c.outdoor && !c.far ? X.altMark?.() : null; if (!a) { if (alt) alt.visible = false; return; }
    if (!alt) { const b = new GB(); b.cyl(.3, .48, 60, 6, { p: [0, 30, 0], col: 0xcfe4ff, glow: 1.4, open: true }); b.torus(1.2, .09, 4, 14, { p: [0, .25, 0], r: [Math.PI / 2, 0, 0], col: 0xcfe4ff, glow: 1.4 }); alt = b.mesh(M.world); alt.frustumCulled = false; c.group.add(alt); }
    alt.visible = Math.hypot(a.x - p.x, a.z - p.z) > 7; alt.position.set(a.x, c.hgt(a.x, a.z), a.z); }; }
X.marksTest = { killMark, landTasks, otherMark };
