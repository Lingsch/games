// Build 18: puts Rod's script edits into the game, after every quest, rewrite and conversation has loaded.
// Quest, person, talk, lore and story keys go through script13's applyRod (so they land on top of the Build 17 rewrites).
// Conversation keys: convo.ID.offer|done.N.npc(.i) / .rM.short|full|answer(.i)|react.P,
// townreply.PERSON.topicN.rM.*, towntopic.PERSON.N.ask|answer(.i)|rM.*, react.P.likes|dislikes.N.
import { applyRod } from './script13.js';
import { CONVO, TOPIC18, EXTRA18, PLINES } from './convo18.js';
import { ROD18 } from './script18data.js';
import { QUESTS } from './data.js';

// Build 18j: many quests share one talk object (the shared shapes, the pooled lines). An edit to one quest's copy must not
// land on all of them, so every quest whose talk is edited gets its own copy first.
const deep = v => Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
for (const id of new Set(Object.keys(ROD18).filter(k => k.startsWith('convo.')).map(k => k.split('.')[1]))) if (CONVO[id]) CONVO[id] = deep(CONVO[id]);
// quest.ID.o.* : the parts of the Build 17 quest kinds (scenes, escorts, investigations), the way the exporter walks them
function setPath(obj, segs, text) {
  let cur = obj;
  for (const s of segs.slice(0, -1)) { cur = /^\d+$/.test(s) && Array.isArray(cur) ? cur[+s - 1] : cur?.[s]; if (cur == null) return false; }
  const last = segs[segs.length - 1];
  if (last === 'line' && Array.isArray(cur.line)) { cur.line = [cur.line[0], text]; return true; }
  const k = /^\d+$/.test(last) && Array.isArray(cur) ? +last - 1 : last, v = cur[k];
  if (typeof v === 'string') { cur[k] = text; return true; }
  if (Array.isArray(v) && v.length === 2 && typeof v[1] === 'string') { cur[k] = [v[0], text]; return true; }
  if (v && typeof v === 'object' && typeof v.text === 'string') { v.text = text; return true; }
  return false;
}

const missed = [], rest = {};
// a reply's line: short, full, answer, answer.2..., react.P
function setReply(r, f, text) {
  if (!r) return false;
  if (f[0] === 'short') { r[1] = text; return true; }
  if (f[0] === 'full') { r[2] = text; return true; }
  if (f[0] === 'answer') {
    const i = f[1] ? +f[1] - 1 : 0, a = r[3];
    if (Array.isArray(a)) { if (a[i] === undefined) return false; a[i] = Array.isArray(a[i]) ? [a[i][0], text] : text; return true; }
    if (i === 0) { r[3] = text; return true; }
    return false;
  }
  if (f[0] === 'react' && f[1]) { r[4] = r[4] || {}; r[4].react = { ...(r[4].react || {}), [f[1]]: text }; return true; }
  return false;
}
const rIdx = s => /^r\d+$/.test(s) ? +s.slice(1) - 1 : -1;
for (const [key0, text] of Object.entries(ROD18)) {
  const key = key0.replace(/ \[[^\]]*\]$/, ''), p = key.split('.'), kind = p[0];
  let ok = false;
  try {
    if (kind === 'convo') {
      const ex = CONVO[p[1]]?.[p[2]]?.[+p[3] - 1];
      if (ex && p[4].startsWith('npc')) {
        if (text === '(own lines)') ok = true;
        else { const i = p[5] ? +p[5] - 1 : 0; if (Array.isArray(ex[0])) { ex[0][i] = Array.isArray(ex[0][i]) ? [ex[0][i][0], text] : text; ok = true; } else if (i === 0) { ex[0] = text; ok = true; } }
      } else if (ex && rIdx(p[4]) >= 0) ok = setReply(ex[1 + rIdx(p[4])], p.slice(5), text);
    } else if (kind === 'townreply') {
      const reps = TOPIC18[p[1]]?.[+p[2].replace('topic', '') - 1];
      ok = setReply(reps?.[rIdx(p[3])], p.slice(4), text);
    } else if (kind === 'towntopic') {
      const t = EXTRA18[p[1]]?.[+p[2] - 1];
      if (t && p[3] === 'ask') { t.q = text; ok = true; }
      else if (t && p[3] === 'answer') { const i = p[4] ? +p[4] - 1 : 0; t.a[i] = text; ok = true; }
      else if (t && rIdx(p[3]) >= 0) ok = setReply(t.r[rIdx(p[3])], p.slice(4), text);
    } else if (kind === 'react') {
      const L = PLINES[p[1]]?.[p[2] === 'likes' ? 'y' : 'n'], i = +p[3] - 1;
      if (L && i >= 0) { L[i] = text; ok = true; }
    } else if (kind === 'quest' && p[2] === 'o') { const q = QUESTS.find(x => x.id === p[1]); ok = !!q?.obj && setPath(q.obj, p.slice(3), text);
    } else { rest[key0] = text; ok = true; }
  } catch (e) { ok = false; }
  if (!ok) missed.push(key0);
}
applyRod(rest, missed);
export const script18Missed = missed;
if (missed.length) console.warn('script18: lines that found no home', missed);
