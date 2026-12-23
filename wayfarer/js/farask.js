// Wayfarer: asking people in the Far Lands about the places of their land (Build 11.9). Every far-land person you can
// talk to (the ruler, the five in the square, the villagers) has "Ask about a place". Pick a place and they tell you
// what it is; then you can ask why to be careful of it, what happened there, and the way. The words are in
// farlore.js and depend on who is telling it. "How do I get there?" puts the way on the compass, the same as in the Vale.
// Written straight.
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import { card, bind, open, close } from './ui.js';
import { placesOf } from './farlore.js';
import { askTrue, trickOf, WRONG, farLies, farTell } from './farsay.js';
import { stateOf } from './farrav.js';
import { sizeOf } from './far.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const HALF = { small: 70, middling: 95, big: 125, vast: 160 };
// who: -1 the ruler, 0-4 the square, 5-9 the villagers
function whoOf(c, i) { const L = c.far; if (i < 0) return { i, name: `${L.ruler.title} ${L.ruler.name}`, trade: 'ruler' }; if (i >= 1000) return X.cityWho(L, i); const f = L.folkNames[i] || L.folkNames[0]; return { i, name: f.name, trade: f.trade, village: i >= 5 }; }
function stOf(c) { const L = c.far, s = S.world.far?.lands?.[c.id] || {}; let rav = null; try { rav = stateOf(L); } catch (e) { rav = null; } if (!['afraid', 'battle', 'ruined'].includes(rav)) rav = null;
  // Build 12.1: how much this land likes you, and your name, for who lies to you (liewords.js)
  const like = Math.round(50 + (s.done ? 25 : 0) + (s.bossDead ? 5 : 0) + Math.max(-20, Math.min(24, s.good || 0)) + ((R.at?.('per') ?? 40) - 40) * .25 - Math.min(40, (S.bounty || 0) / 25));
  return { done: !!s.done, cleared: !!s.bossDead, seen: !!s.deepSeen, rav, questAt: s.ph === 1 ? X.farQuestAt?.(c) : null, home: (L.homes || []).find(h => h.type === 'village')?.i,
    like, bounty: S.bounty || 0, murders: S.stats?.murders || 0, day: dayOf(), speech: R.sk('speech') || 5, per: R.at?.('per') ?? 40 }; }
const listOf = c => placesOf(c.far, c.far.homes || [], sizeOf());
// where the speaker is standing: the person's body if they have one, else the player
function standAt(c, i) { const ob = (c.objs || []).find(o => o.ent && (i >= 1000 ? o.ent.farWho === i : i >= 5 ? o.ent.farWho === 100 + (i - 5) || o.id === `${c.id}_v${i - 5}` : o.ent.farWho === i)); return ob ? { x: ob.x, z: ob.z } : { x: G.player?.x || 0, z: G.player?.z || 0 }; }
function where(c, i, p) { const L = c.far, from = standAt(c, i);
  let at = null; if (p.kind === 'town') at = { x: 0, z: 0 }; else if (p.i != null && L.spots?.[p.i]) at = L.spots[p.i];
  else if (p.kind === 'next') { const e = (HALF[L.size] || 95) - 6, d = { north: [0, -e], south: [0, e], east: [e, 0], west: [-e, 0] }[p.dir]; at = { x: d[0], z: d[1] }; }
  if (!at) return { lines: [`I could not point you to it. It is somewhere out in ${L.name}, and people find it when they are not looking for it.`] };
  let dx = at.x - from.x, dz = at.z - from.z; const dist = Math.hypot(dx, dz), T = trickOf(L), tk = X.farTalkTest?.tkOf(c) || {};
  const habit = !tk.caught && i === T.liar && p.key === T.lieKey && p.kind !== 'town' && p.kind !== 'next', st = stOf(c), cause = habit ? null : farLies(L, p, whoOf(c, i), st, tk), lie = habit || !!cause;
  if (lie && dist >= 14) { const h = (HALF[L.size] || 95) - 10; [dx, dz] = [-dz * T.turn, dx * T.turn]; at = { x: Math.max(-h, Math.min(h, from.x + dx)), z: Math.max(-h, Math.min(h, from.z + dz)) }; dx = at.x - from.x; dz = at.z - from.z; }
  if (dist < 14) return { lines: ['You are standing in it, near enough.'] };
  const a = Math.atan2(dx, -dz), k = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, far = dist < 60 ? 'a short walk' : dist < 180 ? `about ${Math.round(dist / 10) * 10} paces` : `a good way, ${Math.round(dist / 50) * 50} paces or so`;
  const tail = p.kind === 'next' ? ` Walk off the ${p.dir} edge of ${L.name} and you are in it.` : p.kind === 'deep' ? ' The way down is at the far side of it.' : '';
  S.world.dirTo = { name: p.name, x: at.x, z: at.z, day: dayOf(), cell: c.id, lie: lie || undefined }; S.track = 'dirto';
  const tl = lie ? farTell(L, p, whoOf(c, i), st) : null;
  return { lines: [`${cap(DIRS[k])} of here, ${far}.${tail}`, ...(tl ? [tl] : [])], toast: `The compass is following the way to ${p.name}.`, lie, cause }; }
const ASKS = [['what', 'What is it?'], ['why', 'Why should I be careful of it?'], ['past', 'What happened there?'], ['way', 'How do I get there?']];
// the list of places
X.farAsk = (c, i) => { if (!c?.far) return; const who = whoOf(c, i), P = listOf(c), acts = { x: () => close() };
  const body = `<p class="dim">Ask ${esc(who.name.split(' ')[0])} about:</p><div class="rows">${P.map((p, j) => { acts['p' + j] = () => X.farAskOn(c, i, p.key, 'what'); return `<div class="row" data-a="p${j}"><span class="n">${esc(cap(p.name))}</span>${p.kind === 'next' ? `<span class="d">${esc(p.dir)}</span>` : ''}</div>`; }).join('')}<div class="row" data-a="x"><span class="n">Never mind.</span></div></div>`;
  const k = card({ title: esc(who.name), sub: 'Asking about places', cls: 'sm', body }); bind(k, acts); open(k, { name: 'farask' }); X.sfx?.('ui'); };
// one answer, with the questions that follow from it
X.farAskOn = (c, i, key, q) => { if (!c?.far) return null; const who = whoOf(c, i), P = listOf(c), p = P.find(x => x.key === key); if (!p) return null;
  let lines, toast = null, lie = false, refuse = false, cause = null; if (q === 'way') { const w = where(c, i, p); lines = w.lines; toast = w.toast; lie = !!w.lie; cause = w.cause || null; } else { const r = askTrue(c.far, p, who, q, stOf(c), X.farTalkTest?.tkOf(c) || {}); lines = r.lines; lie = !!r.lie; refuse = !!r.refuse; cause = r.cause || null; }
  X.farMemSet?.(c, i, { key, q, lie, refuse, cause });
  S.stats.farAsked = (S.stats.farAsked || 0) + 1; if (q !== 'what') R.gain?.('speech', .3);
  const acts = { x: () => close(), back: () => X.farAsk(c, i), qpress: () => { const r = X.farPress?.(c, i, refuse ? 'why' : 'true'); if (r) X.farAskShow(c, i, key, r.lines); } };
  const rows = (refuse ? '<div class="row" data-a="qpress"><span class="n">Why will you not talk about it?</span></div>' : '<div class="row" data-a="qpress"><span class="n">Is that true?</span></div>') + ASKS.filter(([k]) => k !== q).map(([k, t]) => { acts['q' + k] = () => X.farAskOn(c, i, key, k); return `<div class="row" data-a="q${k}"><span class="n">${esc(t)}</span></div>`; }).join('');
  const body = `<p class="dim">${esc(cap(p.name))}</p>${lines.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px">${rows}<div class="row" data-a="back"><span class="n">Ask about another place.</span></div><div class="row" data-a="x"><span class="n">Goodbye.</span></div></div>`;
  const k = card({ title: esc(who.name), sub: esc(cap(who.trade)), cls: 'sm', body }); bind(k, acts); open(k, { name: 'farask' }); if (toast) X.toast?.(toast); X.sfx?.('ui'); return lines; };
// the answer to pressing someone, with the way back to the list
X.farAskShow = (c, i, key, lines) => { const who = whoOf(c, i), p = listOf(c).find(x => x.key === key), acts = { x: () => close(), back: () => X.farAsk(c, i), say: () => X.farTalk?.(c, i) };
  if (p) for (const [k, t] of ASKS) acts['q' + k] = () => X.farAskOn(c, i, key, k);
  const body = `<p class="dim">${esc(cap(p ? p.name : ''))}</p>${lines.map(t => `<p>${esc(t)}</p>`).join('')}<div class="rows" style="margin-top:8px">${p ? ASKS.map(([k, t]) => `<div class="row" data-a="q${k}"><span class="n">${esc(t)}</span></div>`).join('') : ''}${X.farTalk ? '<div class="row" data-a="say"><span class="n">Say something.</span></div>' : ''}<div class="row" data-a="back"><span class="n">Ask about another place.</span></div><div class="row" data-a="x"><span class="n">Goodbye.</span></div></div>`;
  const k = card({ title: esc(who.name), sub: esc(cap(who.trade)), cls: 'sm', body }); bind(k, acts); open(k, { name: 'farask' }); X.sfx?.('ui'); };
// the compass: a way told in a far land only shows in that land, and is done when you get there
{ const d0 = X.dirTask; X.dirTask = () => { const d = S.world?.dirTo; if (!d || !d.cell) return d0?.() ?? null; const c = G.cell, p = G.player; if (c?.id !== d.cell) return null;
    if (p && Math.hypot(p.x - d.x, p.z - d.z) < 12) { S.world.dirTo = null; if (S.track === 'dirto') S.track = 'none'; X.toast?.(d.lie ? WRONG[(d.x | 0) & 1 ? 1 : (d.z | 0) % 3 === 0 ? 2 : 0] : `${d.name}.`, d.lie ? 'warn' : 'place'); if (d.lie) S.stats.farLiedTo = (S.stats.farLiedTo || 0) + 1; return null; }
    return { id: 'dirto', name: `The way to ${d.name}`, text: `The way to ${d.name}, as I was told it`, mark: { x: d.x, z: d.z } }; }; }
X.farAskTest = { whoOf, stOf, listOf, where };
