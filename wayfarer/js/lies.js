// Wayfarer: lying in the Vale and the four lands (Build 12.1). The odds and the words are in liewords.js.
// Anyone you can talk to may lie to you about a place: what it is, whether it is safe, and the way to it. The less they
// like you and the worse your name, the more likely it is. Speech (and Perception) may notice the tell; then "Is that
// true?" presses them. A lie holds for that person, that place, that day. Once caught, that person tells you the truth
// about that place from then on, and puts the compass right.
// Written straight.
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import { helpful } from './talk4.js';
import * as W from './liewords.js';

const LM = {};      // the last lie each person told in this conversation: { p, k, truth, cause, day, t }
const PEND = {};    // a tell waiting to be added to the reply
const st = e => (S.npc[e.key] = S.npc[e.key] || {});
const honest = (e, p) => !!st(e).honest?.[p.key];
export const infoOf = n => ({ like: R.dispOf(n), bounty: S.bounty || 0, murders: S.stats?.murders || 0, helpful: helpful(n) });
// never lie: companions, family, anyone who trusts you, and anyone already caught about this place
function lies(e, p) { const n = e?.npc; if (!n || !p || n.kind || st(e).married || honest(e, p)) return null; if (X.isCompanion?.(e)) return null;
  const I = infoOf(n), ch = W.lieChance(I); if (!W.liesNow(e.key, p.key, dayOf(), ch)) return null; return I; }
function tell(e, p) { const ch = W.noticeChance(R.sk('speech') || 5, R.at?.('per') ?? 40); if (W.noticed(e.key, p.key, dayOf(), ch)) { PEND[e.key] = W.pick(W.TELL, e.key, p.key, dayOf()); S.stats.liesSeen = (S.stats.liesSeen || 0) + 1; } }
// what is it / why be careful of it: the lie instead of the truth
X.lieLore = (e, p, k, truth) => { if (k !== 'what' && k !== 'why') return truth; const I = lies(e, p); if (!I) return truth;
  LM[e.key] = { p, k, truth, cause: W.causeOf(I), day: dayOf(), t: G.time || 0 }; tell(e, p); S.stats.liedTo = (S.stats.liedTo || 0) + 1;
  return W.fillP(W.pick(k === 'what' ? W.LIE_WHAT : W.LIE_SAFE, e.key, p.key), p.name); };
// the way: a point off to one side or behind, instead of the place
X.lieWay = (e, p, from) => { const I = lies(e, p); if (!I) return null; const to = W.wrongPoint(from, p, e.key + p.key);
  LM[e.key] = { p, k: 'way', truth: { x: p.x, z: p.z }, cause: W.causeOf(I), day: dayOf(), t: G.time || 0 }; tell(e, p); S.stats.liedTo = (S.stats.liedTo || 0) + 1; return to; };
// "is that true?" after a lie. Returns null when the last thing said was not a lie, so the usual answer stands
const TRUE = /\b(is that true|is it true|are you lying|you are lying|youre lying|liar|are you sure|really|honestly|truly|you lie|lying|swear it|the truth)\b/;
X.liePress = (e, text) => { const m = LM[e.key]; if (!m || m.day !== dayOf() || (G.time || 0) - m.t > 240 || !TRUE.test(text)) return null; const s = st(e), d = dayOf();
  if (s.pressDay === d && s.pressOn === m.p.key) return { lines: [W.pick(W.AGAIN, e.key, d)], kind: 'refuse', follow: 1 };
  s.pressDay = d; s.pressOn = m.p.key; const I = infoOf(e.npc), ok = (hashR(e.key + m.p.key + d) % 100) < W.pressLieChance(R.sk('speech') || 5, I.like, I.helpful);
  if (!ok) { R.gain?.('speech', .5); return { lines: [W.pick(W.HOLD, e.key, m.p.key)], kind: 'said', follow: 1 }; }
  s.honest = s.honest || {}; s.honest[m.p.key] = 1; delete LM[e.key]; R.gain?.('speech', 3); S.stats.liesCaught = (S.stats.liesCaught || 0) + 1;
  const lines = [W.pick(W.ADMIT, e.key, m.p.key), W.pick(W.WHY[m.cause] || W.WHY.plain, e.key, m.p.key)];
  let toast = null; if (m.k === 'way') { const r = X.talkWhere?.wayTo(e, m.p); lines.push(W.pick(W.RIGHTWAY, e.key), ...(r?.lines || [])); toast = r?.toast; } else lines.push(m.truth);
  R.journal?.(`${e.npc.name} lied to me about ${m.p.name}, and owned up to it when I pressed.`);
  return { lines, kind: 'place', follow: 1, toast }; };
// pressing a lie by mistake on someone who told the truth is handled by the usual "really?" answer
const hashR = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// the tell goes at the end of the reply it belongs to
{ const s0 = X.lifeSay; X.lifeSay = (e, raw, labels = []) => { if (e?.key) delete PEND[e.key]; const r = s0(e, raw, labels); if (!r || !e?.key) return r; const t = PEND[e.key]; delete PEND[e.key];
    if (t && r.lines) r.lines = [...r.lines, t]; return r; }; }
// arriving where a liar sent you
{ const d0 = X.dirTask; X.dirTask = () => { const d = S.world?.dirTo; if (d && d.lie && !d.cell && G.cell?.outdoor) { const p = G.player; if (p && Math.hypot(p.x - d.x, p.z - d.z) < 12) { S.world.dirTo = null; if (S.track === 'dirto') S.track = 'none'; X.toast?.(W.pick(W.WRONG, d.name, d.x | 0), 'warn'); S.stats.liedTo = (S.stats.liedTo || 0) + 1; return null; } } return d0?.() ?? null; }; }
X.lieTest = { LM, PEND, lies, infoOf };
