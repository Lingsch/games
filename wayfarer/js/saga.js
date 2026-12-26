// Wayfarer: What Is Left of the Vale (Build 17.1). Rod, 22 December: "quest lines based on which apocalypse happens or who survives the vale".
//   It begins when the Vale has fallen (vfall.js) and you have come out of it. What took the Vale decides what has to be done about it; who
//   got out decides who does it with you. Five parts are given out among the living: the one who keeps the list, the one who knows what it
//   was, the one who wants an answer, the one who took the wrong road, and one of the dead who is still there. If somebody dies, or is sent
//   away, somebody else steps in.
//   What you say is remembered: who you told that their people were dead, whom you lied to, whom you blamed. No single choice decides the
//   end. It is put together from what happened to each of them.
//   Stages: 10 the first face, 20 the list, 30 the reading, 40 the hearing, 45 a name that worries them, 50 the wrong road, 60 what it was,
//   70 back in the Vale, 75 who will stand with you, 80 the closing, 90 where they live now, 100 done. The words are in sagawords.js.
import { G, S, X, TAU, on, dayOf, hourOf, esc, lapsed } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { ITEMS, MOBS } from './data.js';
import { NPCS, npcAlive } from './people.js';
import { P, BUILDINGS } from './places.js';
import { Q } from './quests.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { V as FX } from './vfx.js';
import { card, bind, open, close } from './ui.js';
import * as W from './sagawords.js';
import { SINCE } from './since.js';
const { QD, set, st, give, disp } = Q, { sin, cos, abs, min, max, hypot, atan2, floor, round, PI } = Math;
const F = () => S.world?.vfall?.fall || null, V = () => S.world.scatter || (S.world.scatter = { cast: {}, names: {}, asks: {}, told: {}, out: {}, trust: 0 });
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
const num = n => { const A = ['nobody', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']; return n < 20 ? A[n] : n < 100 ? T[n / 10 | 0] + (n % 10 ? '-' + A[n % 10] : '') : String(n); };
const of = (A, s) => A[hash(String(s)) % A.length], cap = s => s[0].toUpperCase() + s.slice(1), SQ = 'scatter';
export const LAND = { north: ['saltquay', 'the Salt Coast', 'north'], west: ['redmesa', 'the Red Reach', 'west'], south: ['throne', 'the Thornwild', 'south'], east: ['hydrashore', 'the Cinderlands', 'east'] }, SITE = { choir: 'graveyard', folly: 'folly', harron: 'tower', river: 'dock' };
const TITLE = /^(Sister|Brother|Warden|Old|Master|Mrs\.|Captain|Watchman|Watchwoman|Widow|Granny|Mother|Mayor|Teller|Clerk|Junior|Goodwife|Big|Little|Quiet|Ma|Gilded|Quartermaster|Farmer|Netmender)(?=\s|$)/;
// (the whole name, where somebody else in these parts has the same first one)
const first = n => n.replace(TITLE, '').trim().split(' ')[0], twins = k => { const f = first(NPCS[k].name); if (!f) return false; if (!twins.n) { twins.n = {}; for (const q in NPCS) { if (/^(far|ward|sm_)/.test(q)) continue; const w = first(NPCS[q].name || ''); if (w) twins.n[w] = (twins.n[w] || 0) + 1; } } return twins.n[f] > 1; };
export const short = k => { const n = NPCS[k]?.name || 'somebody'; if (NPCS[k] && !TITLE.test(n) && twins(k)) return n; return TITLE.test(n) ? n.replace('Junior Clerk ', '').replace('Captain Wendel ', 'Captain ').replace('Clerk Oswin ', '').replace('Teller ', '') : n.split(' ')[0]; };
const spot = k => G.cells.vale?.spots?.[k] || (BUILDINGS[k] ? { x: BUILDINGS[k].x, z: BUILDINGS[k].z } : null);
const YOUNG = new Set(['ysa', 'prentice', 'moth', 'pim', 'lark', 'ketta', 'tuck', 'pip', 'harrybell', 'gilly', 'wat', 'ness', 'nell', 'brin']), GHOST = new Set(['haskett', 'gubbins']);

// ---------- who is left ----------
export const landOfNpc = k => S.world.moved?.[k]?.to || null;
export const folk = () => { const f = F(); if (!f) return []; const s = new Set([...Object.keys(f.moved || {}), ...(S.followers || []).filter(k => X.vfall.folk().includes(k)), ...Object.keys(V().back || {})]); return [...s].filter(k => NPCS[k] && npcAlive(k)); };
const PREF = {
  keeper: () => ['ilse', 'maren', 'marta', 'pell', 'hartley', 'hetta', 'odda', 'mabel', 'granny', 'ysolde', 'nan', 'mtallow', 'rook', 'hobb', 'colm', 'edwin'],
  witness: () => ({ choir: ['ansel', 'maren', 'wick', 'ned', 'mtallow', 'wenlock', 'sable'], folly: ['plumb', 'hobb', 'tally', 'edwin', 'bryn', 'mags', 'thorne'], harron: ['corwin', 'edda', 'granny', 'maren', 'sable', 'brin'], river: ['harrow', 'aldous', 'haskett', 'gubbins', 'granny', 'maren', 'mabel'] })[F().line],
  accuser: () => ['nell', 'barrow', 'bram', 'mott', 'pike', 'odda', 'ysolde', 'fenna', 'corvin', 'jory', 'colm', 'tobin', 'nan', 'bryn'],
  culprit: () => ({ choir: ['ansel', 'sable', 'thorne'], folly: ['thorne', 'plumb', 'tally'], harron: ['corwin', 'thorne', 'edda'], river: ['thorne', 'aldous', 'harrow'] })[F().line] };
const cast = r => V().cast[r];
// A living person may have left their post. Do not send players to an absent witness.
const available = (k, r) => NPCS[k] && npcAlive(k) && !(S.npc[k]?.jail > dayOf())
  && (r === 'lost' || !X.whereOver?.(NPCS[k], hourOf())?.gone);
function choose(r) { const v = V(), living = folk(), taken = new Set(Object.entries(v.cast).filter(([k]) => k !== r && k !== 'culprit').map(([, k]) => k)), ok = k => !v.out[k] && !taken.has(k) && living.includes(k) && available(k, r), all = living.filter(k => ok(k) && !YOUNG.has(k) && !(GHOST.has(k) && r !== 'witness')), home = F().exit;
  if (r === 'keeper') return PREF.keeper().filter(ok).find(k => landOfNpc(k) === home && !(F().wrong || []).includes(k)) || PREF.keeper().find(ok) || all[0] || null;
  if (r === 'lost') { const w = (F().wrong || []).filter(k => ok(k) && !GHOST.has(k) && !(S.followers || []).includes(k)); return w.find(k => !YOUNG.has(k) && landOfNpc(k) !== home) || w[0] || null; }
  if (r === 'taken') { const n = {}, D = (F().dead || []).filter(k => NPCS[k] && !npcAlive(k)); for (const k in v.asks) if (D.includes(v.asks[k])) n[v.asks[k]] = (n[v.asks[k]] || 0) + 1; return D.filter(k => !YOUNG.has(k) && !GHOST.has(k)).sort((a, b) => (n[b] || 0) - (n[a] || 0) || hash(a) - hash(b))[0] || null; }
  return (PREF[r]?.() || []).filter(k => !YOUNG.has(k)).find(ok) || all.sort((a, b) => hash(a + r) - hash(b + r))[0] || null; }
// whoever has the part now; if they are gone, the next one takes it up and says so
export function role(r) { const v = V(), k = v.cast[r]; if (r === 'taken') return k || (v.cast.taken = choose(r)); if (k && available(k, r) && !v.out[k]) return k; const n = choose(r); if (n !== k) { if (k) (v.was = v.was || {})[r] = k; v.cast[r] = n; if (n && r !== 'lost' && st(SQ) > 10) gather(n); } return n; }
const gather = k => { const h = role('keeper'), to = h && landOfNpc(h) || F().exit; if (k && !(S.followers || []).includes(k)) { (S.world.moved = S.world.moved || {})[k] = { to, day: dayOf() }; going.add(k); } }, going = new Set();
function leave(p) { if (!going.size || G.cell?.id !== 'vale') return; for (const k of going) { const e = G.ents.find(q => q.key === k && !q.dead), w = e && X.whereOver?.(NPCS[k], hourOf()); if (!e || !w || e.sagaHelp || w.cell === 'vale' && hypot(e.x - w.x, e.z - w.z) < 40) { going.delete(k); continue; } if (hypot(e.x - p.x, e.z - p.z) > 34 && !e.talking) { Gm.removeEnt(e); going.delete(k); } } }
const inPlace = r => { const w = V().was?.[r]; if (!w) return []; delete V().was[r]; return [`${short(w)} should have been here for this. You will have to make do with me.`]; };
const say1 = (t, x = {}) => { const f = { K: 'keeper', W: 'witness', A: 'accuser' }; return t.replace(/\{(\w+)\}/g, (m, k) => x[k] !== undefined ? x[k] : f[k] && role(f[k]) ? short(role(f[k])) : k === 'land' ? LAND[landOfNpc(role('keeper')) || F().exit][1] : k === 'n' ? num(folk().length) : m); }, say = (A, x) => A.map(t => say1(t, x));
export const posOf = k => { if (!k) return null; if ((S.followers || []).includes(k)) return { x: G.player.x, z: G.player.z }; const e = G.cell?.id === 'vale' && !going.has(k) && G.ents.find(q => q.key === k && !q.dead); if (e) return { x: e.x, z: e.z }; const w = X.whereOver?.(NPCS[k], hourOf()); return w && w.cell === 'vale' && w.x != null ? { x: w.x, z: w.z } : null; };
const named = () => Object.keys(V().names).length, need = () => min(8, max(1, folk().filter(k => k !== cast('lost')).length));
const trust = n => { V().trust = max(-40, min(80, V().trust + n)); };

// ---------- the journal ----------
const nearest = () => { const p = G.player; let b = null, bd = 1e9; for (const k of folk()) { if (V().names[k] || k === cast('lost') && !V().lostEnd || (S.followers || []).includes(k)) continue; const q = posOf(k); if (!q) continue; const d = hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } return b; };
const site = () => { const s = spot(SITE[F().line]); return s && { x: s.x, z: s.z }; }, campAt = () => { const l = V().lostAt; if (l) return l; const k = role('lost'), D = k && W.LOST[landOfNpc(k)], s = D && spot(D.at); if (!s) return null; for (let r = 30; r < 60; r += 4) for (let i = 0; i < 12; i++) { const a = hash(k) % 628 / 100 + i * TAU / 12, q = { x: s.x + sin(a) * r, z: s.z + cos(a) * r }, c = G.cells.vale, o = { ...q }; if (c.hgt(q.x, q.z) < 1 || c.col.resolve(o, 3.4) && hypot(o.x - q.x, o.z - q.z) > .3) continue; let lo = 1e9, hi = -1e9; for (let j = 0; j < 6; j++) { const h = c.hgt(q.x + sin(j) * 4, q.z + cos(j) * 4); lo = min(lo, h); hi = max(hi, h); } if (hi - lo > 1.6) continue; return V().lostAt = q; } return V().lostAt = { x: s.x + 24, z: s.z + 24 }; };
QD[SQ] = { name: 'What Is Left of the Vale', mark: s => { if (!F()) return null; if (s === 10 || s === 30 || s === 45 || s === 90) return posOf(role('keeper')); if (s === 20) return nearest() || posOf(role('keeper')); if (s === 40) return posOf(role('accuser')); if (s === 50) return campAt(); if (s === 60 || s === 75) return posOf(role('witness')); if (s === 70 || s === 80) return site(); return null; },
  stages: { 10: () => say1(`People got out of the Vale, and some of them are on ${LAND[landOfNpc(role('keeper')) || F().exit][1]}. {K} is with them. Somebody there will know who else is alive.`),
    20: () => say1(`{K} keeps a list of everybody who got out, and has given it to me to fill. There are ${named()} names on it that I wrote down myself. I should find at least ${need()}, wherever they went.`),
    30: () => say1('I have names enough for the list. {K} is waiting for it.'), 40: () => say1('{A} has been asking what was known before the Vale fell, and who knew it. My name is in it. I should go and hear it.'),
    45: () => say1('I have answered {A}. {K} looks as though there is something else.'), 50: () => { const k = cast('lost'), D = W.LOST[landOfNpc(k)] || W.LOST.north; return say1(`{X} took the wrong road out of the Vale and has not been heard from properly since. The last word came from ${LAND[landOfNpc(k)]?.[1] || 'a long way off'}. I am looking for ${D.look}.`, { X: short(k) }); },
    60: () => say1('{W} knows what it was that took the Vale, and has not slept since. I should go and listen.'), 70: () => say1(`{W} says that it can be ended, and that it needs ${W.KNOW[F().line].need}. That is still in the Vale, ${{ choir: 'at the old graves', folly: 'up at the Folly', harron: 'at the crag where the tower was', river: 'at the old dock' }[F().line]}.`),
    75: () => say1(`I have ${W.KNOW[F().line].need}. {W} knows what to do with it.`), 80: () => say1('{W} and the others have gone ahead, back into the Vale. They will not begin without me.'), 90: () => say1('It is finished. {K} wants to talk about what happens to everybody now.'),
    100: () => (V().endText || ['The Vale has been seen to.']).join(' ') } };
const go = n => { set(SQ, n); S.track = SQ; };

// ---------- what is said ----------
// one after another from a shuffled list, so that no two people say the same thing until everything has been said
const deal = (A, tag) => { const v = V(), n = (v.dealt = v.dealt || {})[tag] = (v.dealt[tag] || 0) + 1, o = A.map((t, i) => [hash(tag + i + (S.world.vfall.seed || 1)), t]).sort((a, b) => a[0] - b[0]); return o[(n - 1) % o.length][1]; };
// Each person remembers the answer they got. Keep one current account of the same news.
Object.assign(SINCE, W.LIST_MEMORY);
function remember(k, x, id) {
  const log = S.world.since?.[k];
  if (log) S.world.since[k] = log.filter(m => m.a !== x || !(W.LIST_MEMORY[m.id] || m.id === 'death' || m.id === 'kin'));
  X.sinceAdd?.(k, id, x);
}
function expose(k, x, loss) {
  const v = V(), seen = v.exposed || (v.exposed = {});
  if (seen[k]) return;
  seen[k] = dayOf();
  v.liesOut = 1;
  trust(-loss);
  disp(k, -30);
  remember(k, x, 'listFalse');
}
const unresolved = k => V().told[k] === 'lie' && !!NPCS[V().asks[k]];
function account(v) {
  const open = Object.keys(v.asks).filter(k => unresolved(k) && npcAlive(k));
  if (open.length > 1) return say1(W.NEWS_OF.many, { names: open.map(short).join(', ').replace(/, ([^,]*)$/, ' and $1') });
  if (!open.length) return v.corrected ? W.NEWS_OF.mended : '';
  return say1(W.NEWS_OF.unanswered, { X: short(open[0]), A: short(v.asks[open[0]]) });
}
function newsFor(k) {
  const v = V(), x = v.asks[k];
  if (!NPCS[x] || !v.names[k] || !npcAlive(k)) return null;
  const lost = !npcAlive(x), back = !lost && v.back?.[x], nm = short(x), told = v.told[k];
  if (unresolved(k)) return {
    q: back ? `I lied when I said I saw ${nm} get out.` : `I lied about ${nm}. I’m sorry.`,
    a: () => {
      // Saves from before 18.6 record the exposure once for the whole reading.
      const publicLie = v.exposed?.[k] || v.liesOut && (v.readDay || st(SQ) > 30);
      v.told[k] = lost ? 'dead' : 'alive';
      (v.corrected || (v.corrected = {}))[k] = dayOf();
      if (st(SQ) >= 100 && v.endText) {
        // The journal can still be put right after the rebuilding vote.
        const old = v.newsLine || W.END.lies;
        v.endText = v.endText.filter(t => t !== old);
        v.newsLine = account(v);
        if (v.newsLine) v.endText.push(v.newsLine);
        R.journal(`I went back to ${short(k)} and told the truth about ${nm}.`);
      }
      trust(publicLie ? 2 : -3);
      disp(k, publicLie ? 8 : -8);
      remember(k, x, 'listMended');
      return [say1(W.NEWS_OF[back ? 'returned' : publicLie ? 'public' : 'early'], { X: nm })];
    }
  };
  // A name on the list confirms a sighting. Never report a captive as safe merely because they survived the fall.
  if (told === 'dead' && back) return {
    q: `${nm} came back. I saw it.`,
    a: () => { v.told[k] = 'alive'; remember(k, x, 'listReturned'); return [say1(W.NEWS_OF.returnedNews, { X: nm })]; }
  };
  if ((told === 'dunno' || !told) && (lost ? v.readDay || st(SQ) > 30 : v.names[x])) return {
    q: lost ? `I found out what happened to ${nm}. I’m sorry.` : `I found ${nm} on the list.`,
    a: () => {
      v.told[k] = lost ? 'dead' : 'alive';
      trust(lost ? 2 : 3);
      disp(k, 6);
      remember(k, x, lost ? 'listDead' : back ? 'listReturned' : 'listFound');
      return [lost ? deal(W.TOLD.dead, 'dead') : back ? say1(W.NEWS_OF.returnedNews, { X: nm }) : W.NEWS_OF.found];
    }
  };
  return null;
}
const listTopic = k => { const v = V(), D = (F().dead || []).filter(d => NPCS[d] && !GHOST.has(d)), at = landOfNpc(k), A = folk().filter(a => a !== k && a !== cast('keeper') && !GHOST.has(a) && landOfNpc(a) !== at && !(S.followers || []).includes(a)), h = hash(k + (S.world.vfall.seed || 1)); let X1 = v.asks[k]; if (X1 === undefined) { X1 = D.length && h % 100 < 62 ? D[(h >>> 8) % D.length] : A.length ? A[(h >>> 8) % A.length] : null;
    // Preserve the seeded choice unless this survivor already knows of the death.
    if (X1 && S.world.since?.[k]?.some(m => m.a === X1 && (m.id === 'kin' || m.id === 'death'))) X1 = null;
  }
  const dead = X1 && !npcAlive(X1), nm = X1 ? short(X1) : '', ask = X1 ? W.ASKS[(v.askAt || (v.askAt = {}))[k] ??= Object.keys(v.askAt).length * 5 % W.ASKS.length].replace(/\{X\}/g, nm) : '', done = how => ({ lines: [deal(W.TOLD[how], how)] });
  const tell = (how, n) => () => {
    v.told[k] = how;
    trust(n);
    if (how === 'dead' || how === 'alive') {
      R.gain?.('speech', 1);
      disp(k, 6);
      remember(k, X1, how === 'dead' ? 'listDead' : 'listSafe');
    }
    if (how === 'lie' && (v.readDay || st(SQ) > 30)) {
      expose(k, X1, 7);
      return { lines: [W.NEWS_OF.late] };
    }
    return done(how);
  };
  return { q: 'Put your name on the list.', a: () => { v.names[k] = dayOf(); if (X1) v.asks[k] = X1; trust(1); disp(k, 4); X.sfx?.('page'); const n = named(); if (st(SQ) === 20 && n >= need()) setTimeout(() => go(30), 50); else if (n % 4 === 0) X.toast?.(`${n} names on the list.`, 'quest'); return [(W.OWN_IN[k] && W.OWN_IN[k] !== F().line ? W.OWN2[k] : W.OWN[k]) || deal(W.CARRIED, 'carried'), ...(ask ? [ask] : [])]; },
    opts: !X1 ? undefined : dead ? [{ t: `${nm} is dead. I am sorry.`, then: tell('dead', 2) }, { t: 'I do not know.', then: tell('dunno', 0) }, { t: `${nm} got out. I saw it.`, then: () => { (v.lies = v.lies || {})[k] = X1; return tell('lie', 2)(); } }]
      : [{ t: `${nm} is alive.`, then: tell('alive', 3) }, { t: 'I do not know.', then: tell('dunno', 0) }] }; };
const reading = () => { const v = V(), D = (F().dead || []).filter(k => NPCS[k] && !GHOST.has(k)), T = [...say(W.READING.open)], lies = Object.entries(v.lies || {}).filter(([k]) => npcAlive(k) && unresolved(k)); if (D.length) T.push(say1(W.READING.names, { names: D.slice(0, 16).map(k => NPCS[k].name).join('. ') + (D.length > 16 ? `. And ${D.length - 16} more, and it does not get any quicker` : '') })); else T.push(say1(W.READING.none));
  v.readDay = dayOf();
  lies.forEach(([k, x], i) => {
    if (i < 2) T.push(say1(W.READING.liesOut, { X: short(x), L: short(k) }));
    expose(k, x, i < 2 ? 7 : 5);
  });
  if (lies.length > 2) T.push(`The others who took your word for it come forward too. ${lies.slice(2).map(([k]) => short(k)).join(', ')}.`);
  const A = role('accuser'); T.push(say1(W.READING.after[0]), say1(W.READING.after[1])); if (A) T.push(say1(W.READING.after[2])); role('taken'); return T; };
const mods = () => { const f = F(), out = { bad: [], good: [] }; (f.mods || []).forEach((t, i) => out[(f.tags?.[i] || '').endsWith('-') ? 'good' : 'bad'].push(t)); return out; };
const accuse = () => { const { bad, good } = mods(), T = [...say(W.HEAR.open)]; if (!bad.length) return [W.HEAR.open[0], W.HEAR.nobad]; for (const m of bad.slice(0, 3)) T.push(W.HEAR.bad.replace('{m}', m)); for (const m of good.slice(0, 2)) T.push(W.HEAR.good.replace('{m}', m)); T.push(W.HEAR.end); return T; };
const heard = how => { const v = V(); v.hear = how; go(45); X.sfx?.('quest'); };
const hearOpts = () => { const v = V(), { bad, good } = mods(), C = PREF.culprit().find(k => NPCS[k] && k !== cast('accuser') && k !== cast('keeper')), O = W.HEAR.opts, a = (t, f) => ({ t, then: f }); if (!bad.length) return [a('I wish that there were.', () => { trust(4); heard('own'); return null; })]; v.cast.culprit = C;
  return [a(O.own, () => { trust(10); heard('own'); return { lines: W.HEAR.own }; }), ...(C ? [a(O.other.replace('{C}', short(C)), () => { if (npcAlive(C) && folk().includes(C)) { trust(3); heard('other'); v.out[C] = dayOf(); v.outcast = C; const D = ['north', 'west', 'south', 'east'], h = landOfNpc(role('keeper')); (S.world.moved = S.world.moved || {})[C] = { to: D.filter(d => d !== h)[hash(C) % 3], day: dayOf() }; disp(C, -40); return { lines: say(W.HEAR.other, { C: short(C) }) }; } trust(-3); heard('otherDead'); return { lines: say(W.HEAR.otherDead, { C: short(C) }) }; })] : []),
    a(O.deeds, () => { const n = good.length; trust(n > 1 ? 8 : n ? 1 : -2); heard(n > 1 ? 'deeds' : 'thin'); return { lines: n > 1 ? W.HEAR.deeds : n ? W.HEAR.deedsOne : W.HEAR.deedsThin }; }), a(O.none, () => { trust(-2); heard('none'); return { lines: W.HEAR.none }; }), a(O.quiet, () => { trust(-6); heard('quiet'); return { lines: W.HEAR.quiet }; })]; };
const homes = () => { const L = S.world.far?.lands || {}, ok = Object.keys(L).filter(id => L[id].done || L[id].freed).sort((a, b) => (L[b].done || L[b].freed) - (L[a].done || L[a].freed)); for (const id of ok) { const D = X.serveTest?.landOf(id); if (D && !D.makers) return { id, town: D.town }; } return null; };
const wants = () => { const v = V(), N = homes(), T = { back: [], stay: [], new: [], part: [] }, sev = F().sev || 0; for (const k of folk()) { if (v.out[k]) continue; const h = hash(k + 'home') % 100, a = 50 - sev * 5, b = a + 22, c = b + (N ? 14 : 0); T[h < a ? 'back' : h < b ? 'stay' : h < c ? 'new' : v.trust < 0 || h > 88 ? 'part' : 'stay'].push(k); } return T; };
function settleHome(want) { const v = V(), T = wants(), N = folk().length || 1, best = Object.keys(T).sort((a, b) => T[b].length - T[a].length)[0], sway = v.trust * 1.4 + R.sk('speech') * .3, get = (T[want].length / N) * 100 + sway >= 42 || best === want; const how = get ? want : best; v.home = how; v.asked = want; v.homeDay = dayOf(); if (how === 'new') v.newAt = homes(); if (how === 'part') for (const k of folk()) if (!(S.followers || []).includes(k)) (S.world.moved = S.world.moved || {})[k] = { to: ['north', 'west', 'south', 'east'][hash(k + 'part') % 4], day: dayOf() };
  const out = []; if (!get) out.push(say1(`I put it to them the way that you said it. They heard me out, and they were kind about it, and then ${num(T[best].length)} of them told me the same other thing.`)); out.push(...W.HOME[how]); const g = Object.keys(T).filter(k => k !== how).flatMap(k => T[k]).filter(k => k !== role('keeper')).sort((a, b) => hash(a + 'g') - hash(b + 'g')).slice(0, 2); g.forEach((k, i) => out.push(W.HOME.grumble[how][(hash(g[0]) + i) % 3].replace('{X}', short(k)))); setTimeout(finish, 60); return { lines: out }; }
const helpers = () => (V().help || []).filter(npcAlive);
function topicsFor(k) { const f = F(), s = st(SQ), v = S.world.scatter; if (!f || !v || !s) return []; const out = [], K = cast('keeper'), A = cast('accuser'), Wt = cast('witness'); if (v.out[k]) return []; const L = folk().length;
  if (k === K) {
    if (s === 10) out.push({ q: 'You got out.', a: () => { v.names[k] = dayOf(); setTimeout(() => { give('q_valelist'); go(20); }, 50); return [...inPlace('keeper'), ...say(L < 2 ? [W.ONLY, ...W.FEW.slice(1)] : L < 6 ? W.FEW : W.FIRST[f.line])]; } });
    if (s === 30) out.push({ q: 'I have the names.', a: () => { const T = reading(); setTimeout(() => { if (role('accuser')) { gather(role('accuser')); go(40); } else go(45); }, 60); return [...inPlace('keeper'), ...T]; } });
    if (s === 45) out.push({ q: 'Is there something else?', a: () => { const lost = role('lost'), w = role('witness'); gather(w); if (!lost) { setTimeout(() => go(60), 60); return say(W.NOLOST); } setTimeout(() => { campAt(); going.add(lost); go(50); }, 60); return [...inPlace('keeper'), ...say(W.LOST.ask, { X: short(lost), way: LAND[landOfNpc(lost)][2] })]; } });
    if (s === 90) out.push({ q: 'What happens now?', a: () => { const T = wants(), c = Object.entries(T).filter(([, a]) => a.length).map(([q, a]) => W.HOME.tally[q].replace('{n}', cap(num(a.length)))); return [...inPlace('keeper'), ...say(W.HOME.ask), c.join(' ')]; }, opts: () => { const N = homes(), O = W.HOME.opts; return [{ t: O.back, then: () => settleHome('back') }, { t: O.stay, then: () => settleHome('stay') }, ...(N ? [{ t: O.new.replace('{T}', cap(N.town)), then: () => settleHome('new') }] : []), { t: O.part, then: () => settleHome('part') }]; } }); }
  if (k === A && s === 40) out.push({ q: 'You wanted to speak to me.', a: () => [...inPlace('accuser'), ...accuse()], opts: hearOpts });
  if (k === cast('lost') && s === 50) out.push(v.lostFree ? { q: 'You are from the Vale.', a: W.LOST.free, opts: () => [{ t: say1(W.LOST.opts.come), then: () => { v.lostEnd = 'come'; trust(6); disp(k, 30); setTimeout(() => { gather(k); go(60); }, 60); return { lines: W.LOST.come }; } }, { t: W.LOST.opts.stay, then: () => { v.lostEnd = 'stay'; trust(5); disp(k, 40); setTimeout(() => go(60), 60); return { lines: say(W.LOST.stay) }; } }] } : { q: 'You are from the Vale.', a: ['Not now. Not while they are looking. Talk to that one over there. That one decides.'] });
  if (k === Wt) {
    if (s === 60) out.push({ q: 'You know what it was.', a: () => { setTimeout(() => go(70), 60); return [...inPlace('witness'), ...W.KNOW[f.line].lines, W.KNOW.go, W.KNOW.quiet]; } });
    if (s === 75) out.push({ q: 'I have it.', a: () => { setTimeout(pickHelpers, 80); return [...inPlace('witness'), ...say(W.STAND.ask)]; } }); }
  if (s >= 20 && k === K) {
    const due = Object.keys(v.asks).filter(q => !v.out[q] && available(q, 'news') && newsFor(q));
    if (due.length) out.push({ q: 'Who still needs word?', a: () => due.map(q => {
      const w = X.whereOver?.(NPCS[q], hourOf());
      const place = w?.cell === 'vale' ? X.landName?.(w.x, w.z) : v.newAt && w?.cell === v.newAt.id ? v.newAt.town : null;
      return say1(W.NEWS_OF.missing, { X: short(q), A: short(v.asks[q]) }) + (place ? ` (${place})` : '');
    }) });
  }
  const news = newsFor(k);
  if (news) out.push(news);
  if (s >= 20 && s < 100 && !v.names[k] && folk().includes(k) && !(k === cast('lost') && !v.lostEnd)) out.push(listTopic(k));
  return out; }
{ const t0 = X.topics; X.topics = k => { const a = topicsFor(k).map(t => typeof t.opts === 'function' ? { ...t, opts: t.opts() } : t), b = t0?.(k) || []; return a.length ? [...a, ...b] : b; }; }

// who goes back there with you: as many as trust you enough, chosen by you
function pickHelpers() { const v = V(), Wt = role('witness'), most = v.trust < 0 ? 0 : v.trust < 12 ? 1 : v.trust < 26 ? 2 : 3, willing = folk().filter(k => v.names[k] && !YOUNG.has(k) && !GHOST.has(k) && k !== Wt && k !== v.cast.taken && k !== v.cast.lost && !v.out[k] && !(S.followers || []).includes(k)),
    refused = willing.filter(unresolved), C = willing.filter(k => !unresolved(k)).sort((a, b) => (R.dispOf?.(NPCS[b]) || 0) + NPCS[b].lvl * 3 - (R.dispOf?.(NPCS[a]) || 0) - NPCS[a].lvl * 3).slice(0, most ? most + 3 : 0), sel = new Set();
  const refusals = refused.length < 2
    ? refused.map(k => say1(W.NEWS_OF.refused, { X: short(k), A: short(v.asks[k]) }))
    : [say1(W.NEWS_OF.noHelp, { names: refused.map(short).join(', ').replace(/, ([^,]*)$/, ' and $1') })];
  const done = () => { v.help = [...sel]; v.helpDead ||= []; for (const k of v.help) disp(k, 6); close(); if (G.cell?.id === 'vale') for (const e of G.ents.slice()) if (e.key && (e.key === Wt || sel.has(e.key)) && hypot(e.x - site().x, e.z - site().z) > 60 && !(S.followers || []).includes(e.key)) Gm.removeEnt(e); go(80); };
  const show = () => { const k = card({ title: 'Who will stand with you', sub: most && C.length ? `${sel.size} of ${min(most, C.length)}` : '', cls: 'sm', noX: true, body: `${(!most || !C.length ? W.STAND.few : sel.size === most || C.length && sel.size === C.length ? [W.STAND.go] : [W.STAND.pick]).map(t => `<p>${esc(t)}</p>`).join('')}${refusals.map(t => `<p class="dim">${esc(t)}</p>`).join('')}<div class="rows">${C.map(q => `<div class="row${sel.has(q) ? ' on' : ''}" data-a="p" data-id="${q}"><span class="n">${sel.has(q) ? '✓ ' : ''}${esc(NPCS[q].name)}<small>${esc(W.STAND.offer[(hash(C[0] + 'o') + C.indexOf(q)) % W.STAND.offer.length])}</small></span></div>`).join('')}</div>`, foot: '<button data-a="go">Go back to the Vale</button>' }); bind(k, { p: d => { sel.has(d.id) ? sel.delete(d.id) : sel.size < most && sel.add(d.id); show(); }, go: done }); open(k, { name: 'sagahelp' }); }; show(); }

// ---------- the wrong road ----------
let camp = null, chief = null;
function campUp(c) { const at = campAt(), k = role('lost'), D = W.LOST[landOfNpc(k)]; if (!at || !D || camp) return; const gb = new GB(), y = (x, z) => c.hgt(x, z), cols = [], solid = o => { c.col.add(o); cols.push(o); };
  for (let i = 0; i < 9; i++) { if (i === 4) continue; const a = i / 9 * TAU, x = at.x + sin(a) * 4.4, z = at.z + cos(a) * 4.4; gb.push(x, y(x, z), z, a); P.fence(gb, 3); gb.pop(); solid({ x, z, hw: 1.5, hd: .14, yaw: a, low: true }); }
  const t = { x: at.x + 7.5, z: at.z + 1.5 }; gb.push(t.x, y(t.x, t.z), t.z, -1.2); P.tent(gb, 0x8a7a5a, 1); gb.pop(); solid({ x: t.x, z: t.z, r: 1.7 }); for (const [dx, dz] of [[-6.6, 2], [-7.4, .9], [5.4, -4.6]]) { gb.push(at.x + dx, y(at.x + dx, at.z + dz), at.z + dz, dx); P.crate(gb); gb.pop(); solid({ x: at.x + dx, z: at.z + dz, r: .55, low: true }); }
  const m = gb.mesh(M.world); c.group.add(m); const fire = { x: at.x + 5.6, y: y(at.x + 5.6, at.z + 5) + .2, z: at.z + 5, s: 1, saga: 1 }; c.fires.push(fire); camp = { c, m, cols, D, k }; const a4 = 4 / 9 * TAU, gx = at.x + sin(a4) * 6.4, gz = at.z + cos(a4) * 6.4;
  const mk = (id, x, z, name) => { const e = Gm.spawnMob(MOBS[id] ? id : 'bandit', x, z, { r: 1.5 }); e.team = 'tame'; e.hostilePC = false; e.saga = 1; e.lvl = max(4, S.lvl + (name ? 2 : 0)); e.hp = e.hpMax = round((name ? 150 : 90) * (1 + S.lvl * .16)); if (name) e.name = name; return e; };
  if (!V().lostFree) { chief = mk('bandit', gx, gz, D.who); camp.men = [chief, ...D.foe.map((id, i) => mk(id, at.x + sin(a4 + (i - 1) * .9) * 8.6, at.z + cos(a4 + (i - 1) * .9) * 8.6))]; c.objs.push({ kind: 'touch', id: 'saga_chief', saga: 1, x: gx, y: y(gx, gz), z: gz, r: 2.8, name: D.who, verb: 'Talk', act: chiefTalk }); } }
function campDown() { if (!camp) return; const { c, m, cols } = camp; c.group.remove(m); m.geometry.dispose(); for (const o of cols) o.off = true; c.fires = c.fires.filter(f => !f.saga); c.objs = c.objs.filter(o => o.id !== 'saga_chief'); for (const e of G.ents.slice()) if (e.saga && !e.hostilePC && !e.key) Gm.removeEnt(e); camp = null; chief = null; }
const freeLost = () => { const v = V(); v.lostFree = 1; if (camp) camp.c.objs = camp.c.objs.filter(o => o.id !== 'saga_chief'); X.sfx?.('quest'); X.toast?.(`${short(cast('lost'))} is free to go.`, 'quest'); };
function chiefTalk() { const D = camp?.D, v = V(), n = round((60 + S.lvl * 15) / 5) * 5; if (!D || v.lostFree) return; const rows = [['pay', W.LOST.pay.replace('{n}', n), S.gold < n ? 'You do not have that much.' : ''], ['talk', W.LOST.talk, v.lostTried ? 'You have tried that.' : ''], ['fight', W.LOST.fight, ''], ['x', W.LOST.leave, '']], show = (lines, R1) => { const k = card({ title: D.who, sub: `${D.look}`, cls: 'sm', body: lines.map(t => `<p>${esc(t)}</p>`).join('') + `<div class="rows" style="margin-top:8px">${R1.map(([a, t, s]) => `<div class="row" data-a="${a}"><span class="n">${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></div>`).join('')}</div>` }); bind(k, acts); open(k, { name: 'saga' }); X.sfx?.('ui'); };
  const acts = { x: () => close(), pay: () => { if (S.gold < n) return X.toast?.('I do not have that much with me.', 'warn'); S.gold -= n; X.sfx?.('coin'); close(); freeLost(); }, fight: () => { close(); for (const e of camp.men) if (!e.dead) { e.team = 'beast'; e.hostilePC = true; if (e.ai) e.ai.tgt = G.player; } camp.fight = 1; X.sfx?.('alarm'); }, talk: () => { if (v.lostTried) return; v.lostTried = 1; R.gain?.('speech', 3); const ok = Math.random() * 100 < 22 + R.sk('speech') * .9 + S.lvl; if (ok) { freeLost(); show(W.LOST.yes, [['x', 'Good.', '']]); } else show(W.LOST.no, rows.filter(r => r[0] !== 'talk')); } }; show(D.say, rows); }
// A doorway or Wait removes actors, but the Vale cell keeps its meshes and objects.
on('enter', () => { if (camp) campDown(); });
function campTick(c, p) {
  const s = st(SQ), lost = cast('lost');
  if (s === 50 && (!lost || !npcAlive(lost))) {
    if (lost) { V().lostEnd = 'dead'; trust(-3); }
    campDown(); go(60); return;
  }
  if (camp && lapsed(camp.men)) campDown();
  const at = s === 50 || camp ? campAt() : null; if (!at) return; const d = hypot(p.x - at.x, p.z - at.z); if (s === 50 && !camp && d < 85 && role('lost')) campUp(c); if (camp && (d > 120 || s > 50 && d > 60)) campDown(); if (!camp) return; if (camp.men && !camp.fight && camp.men.some(e => e.hostilePC || e.dead)) { camp.fight = 1; for (const e of camp.men) if (!e.dead) { e.team = 'beast'; e.hostilePC = true; if (e.ai) e.ai.tgt = p; } }
  if (camp.men && !V().lostFree && camp.men.every(e => e.dead)) freeLost(); }

// ---------- back in the Vale ----------
const SKIN = { choir: 0xb8c4b8, folly: 0x9a9488, harron: 0x6a4a40, river: 0x8aa8a8 }, KIN = () => { const v = V(), x = role('taken'); const kin = Object.keys(v.asks).filter(k => v.asks[k] === x && npcAlive(k) && v.names[k] && !v.out[k]); return kin.find(k => !unresolved(k)) || kin[0] || null; };
function placeOf(c, s, line) { const q = Gm.safeSpot(s.x - 5, s.z + 4); if (line === 'choir' || line === 'folly') return q; let best = null;
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + .3; for (let r = 16; r > 1; r -= .5) { const o = { x: s.x + sin(a) * r, z: s.z + cos(a) * r }, h = c.hgt(o.x, o.z), p = { ...o }; if (line === 'harron') { c.col.resolve(p, .5); if (hypot(p.x - o.x, p.z - o.z) > .06) { const k = { x: s.x + sin(a) * (r + .6), z: s.z + cos(a) * (r + .6) }; if (h > 1 && abs(c.hgt(k.x, k.z) - h) < .8 && (!best || r < best.r)) best = { ...k, r, yaw: a }; break; } } else { const w = c.water ?? 0; if (h < w + .55) { if (h > w + .12 && r < 15.5 && (!best || r < best.r)) best = { ...o, r, yaw: a + PI }; break; } } } }
  return best || q; }
function takenUp(c) { const s = site(), x = role('taken'), f = F(), q = placeOf(c, s, f.line); const N = x && NPCS[x], e = Gm.spawnMob('traveller', q.x, q.z, { r: .5, gear: f.line === 'river' ? { weapon: 'w_sweeper' } : undefined, seed: hash(x || 'nobody'), tune: l => { if (N?.look) Object.assign(l, N.look); l.skin = SKIN[f.line]; } }); e.x = q.x; e.z = q.z; e.y = c.hgt(q.x, q.z); e.name = N ? N.name : 'Somebody from Halwick'; e.team = 'tame'; e.hostilePC = false; e.work = 'stand'; e.home = { x: q.x, z: q.z, r: .4 }; e.hp = e.hpMax = 260 + S.lvl * 26; e.saga = 1; e.taken = 1; e.pose = { act: { choir: 'sing', folly: 'kneel', harron: 'ground', river: 'sweep' }[f.line] }; if (q.yaw !== undefined) { e.yaw = q.yaw; e.pose.yaw = q.yaw; }
  c.objs.push({ kind: 'touch', id: 'saga_taken', saga: 1, x: q.x, y: e.y, z: q.z, r: 2.6, name: e.name, verb: 'Look', ent: null, act: () => takenTalk(c, e) }); return e; }
function takenDone(how, x) { const v = V(), c = G.cells.vale; v.takenEnd = x ? how : 'none'; c.objs = c.objs.filter(o => o.id !== 'saga_taken'); give('q_vale_' + F().line); go(75); if (how === 'kin' || how === 'rest') { R.gain?.('lamp', 6); trust(4); } if (how === 'back') { const s = S.npc[x] = S.npc[x] || {}; delete s.dead; delete s.fellDay; (v.back = v.back || {})[x] = dayOf(); (S.world.moved = S.world.moved || {})[x] = { to: landOfNpc(role('keeper')) || F().exit, day: dayOf() }; v.names[x] = dayOf(); trust(12);
    // A neighbour who saw a name struck off the death roll no longer tells the old story.
    for (const [k, log] of Object.entries(S.world.since || {})) {
      if (npcAlive(k) && log.some(m => m.a === x && ['kin', 'death', 'listDead'].includes(m.id))) remember(k, x, 'listReturned');
    }
  }
  if (how === 'take') trust(-2); const kin = KIN(); if (how === 'fight') trust(-4); if (kin && (how === 'kin' || how === 'back')) disp(kin, 40); }
function takenTalk(c, e) { if (e.dead || e.hostilePC) return; const x = role('taken'), T = W.TAKEN, D = T[F().line], nm = e.name.split(' ').length > 2 || !x ? e.name : short(x), kin = KIN(), kn = kin && short(kin), fin = t => t.replace(/\{X\}/g, nm).replace(/\{A\}/g, kn || ''), v = V(); const acts = {}, show = (lines, rows) => { const k = card({ title: e.name, cls: 'sm', noX: true, body: lines.map(t => `<p>${esc(fin(t))}</p>`).join('') + `<div class="rows" style="margin-top:8px">${rows.map(([a, t, s]) => `<div class="row" data-a="${a}"><span class="n">${esc(fin(t))}${s ? `<small>${esc(fin(s))}</small>` : ''}</span></div>`).join('')}</div>` }); bind(k, acts); open(k, { name: 'saga' }); }, ok = [['x', 'Go.', '']];
  const gone = how => { acts.x = () => { close(); FX.poof?.(e.x, e.y + 1, e.z, [.8, .9, .9]); Gm.removeEnt(e); takenDone(how, x); }; }; let left = null; acts.x = () => close();
  acts.kin = () => { gone('kin'); show(T.kin, ok); }; acts.rest = () => { const good = v.restTried || Math.random() * 100 < 34 + max(R.sk('lamp'), R.sk('speech'), R.sk('necro')) * 1.1; if (good) { gone('rest'); show(T.rest, ok); } else { v.restTried = 1; show(T.restNo, menu()); } };
  acts.back = () => { const good = kin && (v.told[kin] !== 'lie') && Math.random() * 100 < 26 + R.sk('speech') * .5 + R.sk('lamp') * .5 + v.trust * .4; if (good) { gone('back'); show(T.back, ok); } else { v.backTried = 1; show(T.backNo, menu()); } };
  acts.take = () => { acts.x = () => { close(); e.work = 'stand'; takenDone('take', x); setTimeout(() => { const t = G.ents.find(q => q.taken); if (t) Gm.removeEnt(t); }, 60000); }; show(T.take, ok); }; acts.fight = () => { close(); e.team = 'beast'; e.hostilePC = true; e.work = null; if (e.ai) e.ai.tgt = G.player; c.objs = c.objs.filter(o => o.id !== 'saga_taken'); };
  const menu = () => [...(kin ? [['kin', T.opts.kin, '']] : []), ['rest', T.opts.rest, v.restTried ? 'Say it again.' : ''], ...(v.backTried ? [] : [['back', T.opts.back, '']]), ['take', T.opts.take, ''], ['fight', T.opts.fight, ''], ['x', 'Step back.', '']]; X.sfx?.('ui'); show([D.look, D.holds, T.knows], menu()); }

// ---------- the closing ----------
let rite = null;
const RITEFOE = { choir: ['risen', 'skeleton', 'risenshield', 'skelarcher'], folly: ['rustwalker', 'listener', 'tallykeeper'], harron: ['ashhound', 'magmaling', 'firespirit'], river: ['drowned', 'drowned', 'drownedcap'] };
function ready(c) { const s = site(), id = 'saga_rite'; if (c.objs.some(o => o.id === id)) return; const q = Gm.safeSpot(s.x, s.z); c.objs.push({ kind: 'touch', id, saga: 1, x: q.x, y: c.hgt(q.x, q.z), z: q.z, r: 3.2, name: W.KNOW[F().line].need.replace(/^the /, 'The '), verb: W.CLOSE[F().line].verb, act: () => begin(c, q) }); }
function begin(c, q) { const Wt = role('witness'), e = G.ents.find(x => x.key === Wt && !x.dead); if (!e || hypot(e.x - q.x, e.z - q.z) > 40) return X.toast?.(`${short(Wt)} is not here yet.`, 'warn'); c.objs = c.objs.filter(o => o.id !== 'saga_rite'); rite = { c, q, t: 0, T: 80, w: 0, m: 0, foes: [], Wt }; for (const x of G.ents) if (x.key && (x.key === Wt || helpers().includes(x.key))) { x.team = 'summon'; x.brawl = 1; x.sagaHelp = 1; x.goal = null; x.pose = null; x.hp = x.hpMax = max(x.hpMax, 180 + S.lvl * 34); x.lvl = max(x.lvl, S.lvl); } e.waitHere = 1; e.follower = true; X.sfx?.('quest'); X.toast?.(say1(W.CLOSE[F().line].start), 'quest'); X.toast?.(W.CLOSE.hold, 'warn'); X.shake?.(.4); }
function wave(n, boss) { const { q, c } = rite, L = RITEFOE[F().line].filter(k => MOBS[k] && !MOBS[k].ghostly), R0 = X.ruinTest.RUINS[F().line].boss; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, x = q.x + sin(a) * 17, z = q.z + cos(a) * 17, id = L[(i + rite.w) % L.length] || 'risen', e = Gm.spawnMob(id, x, z, {}); e.saga = 1; e.ruin = 1; e.hostilePC = true; e.lvl = S.lvl + 1; e.hp = e.hpMax = round(MOBS[id].hp * .55 + 34 + S.lvl * 9); e.def = { ...MOBS[id], dmg: round(7 + S.lvl * .75) }; if (e.ai) { const T = G.ents.filter(h => h.sagaHelp && !h.dead); e.ai.tgt = Math.random() < .45 && T.length ? T[(Math.random() * T.length) | 0] : G.player; } rite.foes.push(e); FX.poof?.(x, e.y + 1, z, [.5, .6, .55]); }
  if (boss) { const e = Gm.spawnMob(MOBS[R0.mob] ? R0.mob : 'risen', q.x + 9, q.z + 9, { r: 18 }); e.saga = 1; e.ruin = 1; e.hostilePC = true; e.boss = true; if (!S.world.vfall.bossDown) e.ruinBoss = 1; e.name = S.world.vfall.bossDown ? 'What Is Left of It' : R0.name; e.lvl = S.lvl + 4; e.hp = e.hpMax = round((420 + S.lvl * 62) * (S.world.vfall.bossDown ? .6 : 1) * (1 + (F().sev || 0) * .06)); e.def = { ...MOBS[R0.mob], n: e.name, dmg: round(11 + S.lvl * 1.05), loot: [['gold', 1, 200], ['p_heal2', 1, 2]] }; e.scale = 1.5; e.model?.root?.scale.setScalar(1.5); if (e.ai) e.ai.tgt = G.player; rite.foes.push(e); rite.boss = e; X.toast?.(S.world.vfall.bossDown ? W.CLOSE.bossDone : `${e.name}.`, 'warn'); } X.sfx?.('alarm'); }
function riteTick(dt, p) { const r = rite, D = W.CLOSE[F().line]; if (G.cell !== r.c || p.dead) { rite = null; return; } const Wt = G.ents.find(e => e.key === r.Wt); if (!Wt || Wt.dead) { X.toast?.(W.CLOSE.broke, 'warn'); for (const e of r.foes) if (!e.dead) Gm.removeEnt(e); endHelp(); rite = null; const n = role('witness'); if (n) gather(n); go(75); return; }
  if (hypot(p.x - r.q.x, p.z - r.q.z) > 42) { r.away = (r.away || 0) + dt; if (r.away > 8) { X.toast?.(W.CLOSE.broke, 'warn'); for (const e of r.foes) if (!e.dead) Gm.removeEnt(e); endHelp(); rite = null; return; } } else r.away = 0;
  Wt.hp = min(Wt.hpMax, Wt.hp + dt * 4); r.t += dt; const u = r.t / r.T; if (r.w < 4 && u >= r.w * .235) { r.w++; wave(min(6, 2 + r.w + floor((F().sev || 0) / 2) - (helpers().length ? 0 : 1)), r.w === 4); } if (r.m < 3 && u >= (r.m + 1) * .24) X.toast?.(say1(D.mid[r.m++]), 'quest'); FX.burst?.(Wt.x, Wt.y + 1.2, Wt.z, { choir: [.7, 1, .9], folly: [1, .85, .5], harron: [1, .55, .2], river: [.4, .8, 1] }[F().line], 1, 1.4);
  if (u >= 1 && (!r.boss || r.boss.dead)) { rite = null; for (const e of r.foes) if (!e.dead) { FX.poof?.(e.x, e.y + 1, e.z, [.8, 1, .9]); Gm.removeEnt(e); } closed(); } }
const endHelp = () => { for (const e of G.ents) if (e.sagaHelp) { e.sagaHelp = 0; e.team = 'free'; e.brawl = 0; e.waitHere = 0; e.follower = false; e.plKey = null; if (e.ai) e.ai.tgt = null; } };
function closed() { const v = V(), D = W.CLOSE[F().line], dead = (v.helpDead || []).length, all = new Set([...(v.help || []), ...(v.helpDead || []), v.cast.witness]).size; endHelp(); v.close = !dead ? 'clean' : dead < all / 2 ? 'scarred' : 'bitter'; v.closeDay = dayOf(); v.gone = (v.helpDead || []).slice(); S.world.vfall.closed = dayOf(); S.world.vfall.bossDown = 1; R.removeItem('q_vale_' + F().line, 1); X.sfx?.('quest'); X.shake?.(.8); X.say?.(W.KNOW[F().line].need.replace(/^the /, 'The '), [say1(D.end)]); R.journal(say1(D.end)); trust(8); v.help = []; go(90); }
on('kill', e => { const v = S.world?.scatter; if (!v) return; if (e.key && e.sagaHelp && !v.helpDead?.includes(e.key)) { (v.helpDead = v.helpDead || []).push(e.key); X.toast?.(W.CLOSE.lost.replace('{X}', short(e.key)), 'warn'); } if (e.taken && st(SQ) === 70) { X.toast?.(W.TAKEN.fight[0], 'quest'); takenDone('fight', role('taken')); } });

// ---------- the end of it, and after ----------
function finish() { const v = V(), E = W.END, x = role('taken'), out = [], put = (t, o = {}) => t && out.push(say1(t, o)), nm = A => A.map(short).join(A.length > 2 ? ', ' : ' and ').replace(/, ([^,]*)$/, ' and $1');
  put(E.close[v.close || 'clean'], { names: nm(v.gone || []) }); if (x && v.takenEnd) put(E.taken[v.takenEnd], { X: short(x) }); put(E.hear[v.hear] || '', { C: v.cast.culprit ? short(v.cast.culprit) : '' }); if (cast('lost')) put(v.lostEnd === 'dead' ? '{X} was found, and it was too late.' : E.lost[v.lostEnd || 'none'], { X: short(cast('lost')) }); put(E.home[v.home], { T: v.newAt ? cap(v.newAt.town) : '' });
  v.newsLine = account(v);
  if (v.newsLine) out.push(v.newsLine);
  v.endText = out; v.endDay = dayOf(); go(100); S.stats.sagaVale = 1; R.gain?.('speech', 8); R.journal(out.join(' ')); setTimeout(() => X.say?.('What is left of the Vale', out), 900); if (S.track === SQ) S.track = null; if (v.home === 'new') X.sagaMoved?.(v.newAt); }
// where everybody stands: held on the wrong road, gathered for the closing, or at home again
{ const w0 = X.whereOver; X.whereOver = (n, h) => { const v = S.world?.scatter, k = n.id; if (!v || !F() || (S.followers || []).includes(k)) return w0?.(n, h) ?? null; const s = st(SQ);
  if (k === v.cast.lost && !v.lostEnd && s < 60 && s >= 10 && G.cells.vale) { const q = campAt(); if (q) return { cell: 'vale', x: q.x, z: q.z, yaw: hash(k) % 6 }; }
  if (s === 80 && (k === v.cast.witness || (v.help || []).includes(k)) && G.cells.vale) { const q = site(), i = k === v.cast.witness ? 0 : 1 + v.help.indexOf(k), a = i * 1.7 + .6, r = i ? 5.2 : 2.6, p = Gm.safeSpot(q.x + sin(a) * r, q.z + cos(a) * r); return { cell: 'vale', x: p.x, z: p.z, yaw: a + PI }; }
  if (s >= 100 && !v.out[k] && npcAlive(k) && (F().moved?.[k] || v.back?.[k]) && !(k === v.cast.lost && v.lostEnd === 'stay')) { const i = hash(k + 'spot'), a = (i % 628) / 100, night = h >= 21.5 || h < 6;
    if (v.home === 'back' && G.cells.vale) { const r = 7 + (i >>> 10) % 9, p = Gm.safeSpot(sin(a) * r, cos(a) * r); return { cell: 'vale', x: p.x, z: p.z, yaw: a + PI, act: night ? 'sit' : undefined }; }
    if (v.home === 'new' && v.newAt) { const c = G.cells[v.newAt.id], r = 12.5 + (i >>> 10) % 6, q = { x: sin(a) * r, z: cos(a) * r }; if (c) c.col.resolve(q, .6); return { cell: v.newAt.id, x: q.x, z: q.z, yaw: a + PI }; } }
  return w0?.(n, h) ?? null; }; }
// Halwick again: tents to begin with, then stalls, then a fence, a bell and lamps
const BUILD = [[0, 'tents'], [5, 'stalls'], [12, 'fence']]; let town = null;
function townUp(c) { const v = V(), age = dayOf() - v.homeDay, lvl = BUILD.filter(b => age >= b[0]).length; if (town && town.lvl === lvl) return; townDown(); const gb = new GB(), cols = [], y = (x, z) => c.hgt(x, z), solid = o => { c.col.add(o); cols.push(o); }, put = (fn, x, z, ry, r) => { const q = { x, z }; if (c.col.resolve(q, r) && hypot(q.x - x, q.z - z) > 2.5) return false; gb.push(q.x, y(q.x, q.z), q.z, ry); fn(gb); gb.pop(); solid({ x: q.x, z: q.z, r }); return q; };
  const T = [0xc8b088, 0xb84a3a, 0x4a7aa8, 0xd8a848, 0x6a9a5a, 0xc8b088, 0x9a7ab8, 0xb8a888]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3; put(g => P.tent(g, T[i], 1.05), sin(a) * 15.5, cos(a) * 15.5, a + PI, 1.7); } c.fires.push({ x: 3.2, y: y(3.2, 3.2) + .2, z: 3.2, s: 1.3, sagaTown: 1 });
  if (lvl > 1) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .7; put(g => P.stall(g, T[(i * 3 + 1) % 8]), sin(a) * 9.5, cos(a) * 9.5, a + PI, 1.3); } if (lvl > 2) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (i % 11 < 1) continue; put(g => P.fence(g, 3), sin(a) * 23, cos(a) * 23, a, .4); }
  // whatever opened in the square is boarded over
  for (const s of c.shafts || []) { if (hypot(s.x, s.z) > 26) continue; gb.push(s.x, y(s.x, s.z) + .3 + s.r * .05, s.z, hash(round(s.x) + 'board') % 60 / 20); const R1 = s.r * 1.12, n = max(4, round(R1 * 2 / .62)), w = R1 * 2 / n; for (const e of [-.55, .55]) gb.box(R1 * 1.9, .16, .2, { p: [0, .02, e * R1], col: 0x5a4028 }); for (let i = 0; i < n; i++) { const u = -R1 + (i + .5) * w, l = 2 * Math.sqrt(max(.4, R1 * R1 - u * u)) + .3 + (i * 7 % 5) * .09; gb.box(w * .92, .1, l, { p: [u, .15 + (i % 3) * .012, (i * 5 % 4 - 1.5) * .06], r: [0, (i * 3 % 5 - 2) * .008, 0], col: [[0x7a5a38, 0xa88458], [0x84643e, 0xb08c60], [0x6e5032, 0x9c7a50]][i % 3] }); } gb.pop(); }
  const m = gb.mesh(M.world); c.group.add(m); const s = { x: -6.4, z: 5.2 }; solid({ x: s.x, z: s.z, r: .9 }); c.objs.push({ kind: 'touch', id: 'saga_names', sagaTown: 1, x: s.x, y: y(s.x, s.z), z: s.z, r: 2.4, name: 'The names', verb: 'Read', act: readNames }); const gb2 = new GB(); gb2.push(s.x, y(s.x, s.z), s.z, .8); gb2.box(2.1, .3, .9, { p: [0, .15, 0], col: [0x7c7468, 0xa89e8c] }); gb2.box(1.7, 1.9, .34, { p: [0, 1.2, 0], col: [0x8a8274, 0xc4baa4] }); for (let i = 0; i < 7; i++) gb2.box(1.2 - (i * 7 % 4) * .12, .045, .02, { p: [-.06 + (i % 3) * .05, 1.86 - i * .2, .18], col: 0x4a4438 }); for (const e of [-1, 1]) { gb2.cyl(.12, .15, .24, 7, { p: [e * .72, .42, .3], col: 0xe8dcc0 }); gb2.sph(.07, 6, 5, { p: [e * .72, .6, .3], col: 0xffd070, glow: .9 }); } gb2.pop(); const m2 = gb2.mesh(M.world); c.group.add(m2); town = { c, lvl, m, m2, cols }; }
function townDown() { if (!town) return; const { c, m, m2, cols } = town; for (const q of [m, m2]) { c.group.remove(q); q.geometry.dispose(); } for (const o of cols) o.off = true; c.fires = c.fires.filter(f => !f.sagaTown); c.objs = c.objs.filter(o => !o.sagaTown); town = null; }
{ const r0 = X.ruinSafe; X.ruinSafe = (x, z) => !!r0?.(x, z) || S.world?.scatter?.home === 'back' && st(SQ) >= 100 && hypot(x, z) < 48; }
const readNames = () => {
  const v = V(), f = F(), names = new Set([...(f?.dead || []), ...Object.keys(f?.moved || {}), ...Object.keys(v.names), ...(v.gone || []), ...(v.helpDead || []), v.cast.lost]);
  const D = [...names].filter(k => NPCS[k] && !npcAlive(k)), A = folk();
  X.say?.('The names', [D.length ? `Not with us: ${D.map(k => NPCS[k].name).join(', ')}.` : 'There is nobody to put here.', `With us: ${A.map(k => NPCS[k].name).join(', ')}.`]);
};
X.readVale = readNames;

// ---------- the things ----------
ITEMS.w_sweeper ||= { ...ITEMS.w_hoe, id: 'w_sweeper', name: 'Broom', look: { type: 'broom' } };
ITEMS.q_valelist ||= { id: 'q_valelist', name: 'The List of Names', type: 'misc', val: 0, wt: .1, quest: 1, d: 'Everybody who got out of the Vale, as far as anybody knows. The hand changes every few lines.' };
for (const k in SITE) ITEMS['q_vale_' + k] ||= { id: 'q_vale_' + k, name: cap(W.KNOW[k].need.replace(/^the /, '')), type: 'misc', val: 0, wt: 1, quest: 1, d: W.KNOW[k].item };

// ---------- every frame ----------
export function start() { if (F()?.line === 'you') return false; const v = V(); if (st(SQ) || !F()) return false; if (!folk().length) return false; role('keeper'); role('lost'); v.start = dayOf(); set(SQ, 10); return true; }
let t = 0, seen = null; function tick(dt) { const f = F(), c = G.cell, p = G.player; if (!f || !p || !c) return; if (rite) riteTick(dt, p); if ((t -= dt) > 0) return; t = .4; const s = st(SQ);
  if (!s) { if (!G.menu && dayOf() > f.day && !(c.id === 'vale' && X.playerLand?.() === 'vale')) start(); return; }
  if (c.id !== 'vale') { if (camp) campDown(); if (town && town.c !== c) town = town.c === G.cells.vale ? town : null; }
  if (c.id === 'vale') leave(p);
  if (s === 50 || camp) { if (c.id === 'vale') campTick(c, p); }
  if (c.id === 'vale' && (s === 70 || s === 80)) { const q = site(), d = hypot(p.x - q.x, p.z - q.z); if (s === 70 && d < 75 && !G.ents.some(e => e.taken && !e.dead)) { c.objs = c.objs.filter(o => o.id !== 'saga_taken'); if (role('taken')) takenUp(c); else { c.objs.push({ kind: 'touch', id: 'saga_taken', saga: 1, x: q.x - 4, y: c.hgt(q.x - 4, q.z + 3), z: q.z + 3, r: 2.6, name: cap(W.KNOW[f.line].need.replace(/^the /, '')), verb: 'Take', act: () => takenDone('none', null) }); } } if (s === 80 && !rite && d < 60) ready(c); }
  if (s === 60 || s === 75) role('witness'); if (s === 40 && !role('accuser')) go(45); if (s === 20 && named() >= need()) go(30);
  if (s >= 100 && V().home === 'back' && c.id === 'vale') { if (hypot(p.x, p.z) < 140) townUp(c); else if (town && hypot(p.x, p.z) > 200) townDown(); }
  if (s >= 100) { const v = V(), K = role('keeper'), n = floor((dayOf() - v.endDay) / 30); if (n > (v.dayRead || 0) && K && !G.menu && !G.threat) { const e = G.ents.find(q => q.key === K && !q.dead); if (e && hypot(e.x - p.x, e.z - p.z) < 16) { v.dayRead = n; X.say?.(W.DAY.title, say(W.DAY.lines)); } } } }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); try { tick(dt); } catch (e) { if (seen !== e.message) { seen = e.message; console.error('saga', e); } } }; }
X.sagaEase = () => { const s = st(SQ); return s === 70 || s === 80 || !!rite; };      // while you are about this business the ruin leaves you more room (vfall.js, ruin.js)
X.scatterTest = { V, role, folk, need, posOf, site, campAt, start, topicsFor, pickHelpers, rite: () => rite, fast: () => { if (rite) rite.T = 6; }, camp: () => camp, wants, homes, finish, townUp, SQ, KIN };
