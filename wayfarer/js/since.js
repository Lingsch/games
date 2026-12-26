// Wayfarer: what has happened since (Build 11.0). The first foundations of the cataclysm plan.
// 1. Moments from play. A life was rolled once and never grew. Now things that happen in the game are added to
//    the lives of the people they happened to: a neighbour killed, a month in the Warden's cell on your word, a
//    debt you paid, the way the Choir line ended, time on the road with you. They are told when you ask
//    ("What has happened since", or by typing it), and they move trust when they happen.
// 2. People can move. A person can leave their town for one of the four lands and be found there afterwards.
//    Nothing sends everyone yet; today it is people let out of the cell you put them in, some of whom do not stay.
// 3. Anyone can travel with you, up to three at once. A person who trusts you can be asked. Some have a post
//    they will not leave, and the young are not allowed.
import { G, S, X, on, dayOf } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { NPCS, npcAlive } from './people.js';
import { townOf, rolesOf } from './lives.js';
import { isChild } from './kidtalk.js';

const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const W = () => S.world.since || (S.world.since = {});
const nm = k => NPCS[k]?.name || 'someone';
const bump = (k, d) => { const s = S.npc[k] = S.npc[k] || {}; s.disp = Math.max(-60, Math.min(60, (s.disp || 0) + d)); };
const LANDS = { north: ['saltquay', 'the Salt Coast'], west: ['redmesa', 'the Red Reach'], south: ['throne', 'the Thornwild'], east: ['hydrashore', 'the Cinderlands'] };

// id: [what the chip is called once told, lines to pick from]. {a} is the other person, {land} a land.
export const SINCE = {
  death: ['A death in the town', ['{a} is dead. I keep expecting to see them in the usual place, and then I remember that I will not.', 'We buried {a} this month. It was a small burying. People here have been quieter with each other since then.']],
  kin: ['A death in the family', ['{a} was my family, and {a} is dead. I do not have anything to say about it that would be of use to you. I get up in the morning and I do the work. That is all there is to tell.', 'I have lost {a}. We shared a name and a table for most of my life. The house sounds different now, and I have not got used to it.']],
  killedByYou: ['What you did', ['{a} is dead, and it was you that did it. Everybody here knows that. I am speaking to you because I have to live in the same place as you, and not because I have forgiven it.', 'You killed {a}. People saw it done. Whatever your reasons were, nobody here was told them, and we are the ones who have to walk past the place.']],
  sawKill: ['What I saw', ['I was there when you killed {a}. I saw how long it took. I have not slept properly since that day, and I would rather not stand this close to you.', 'I watched you kill {a}. I had known them for years. I am not going to pretend to you that I did not see it.']],
  kinKilled: ['What you did to my family', ['You killed {a}. That was my family. I do not want your reasons and I do not want your coin. I want you to know that I will remember it every time I look at you.']],
  jailed: ['The Warden\'s cell', ['You took what I told you to the Warden. I told you that in confidence, and a month in the cell is what it cost me. I have learned which people I should not talk to.', 'A month in the Watch-house cell, on your word. I had a good deal of time in there to think about who put me in it. I am out now. Things are not the same at home.']],
  neighbourJailed: ['A neighbour in the cell', ['{a} is in the Warden\'s cell, and it was your word that put them there. Perhaps it needed doing. People here are more careful about what they say when you are in the room now.', 'They took {a} to the Watch-house. Everybody knows who spoke to the Warden. Some of us are grateful for it and some of us have stopped talking when you come in.']],
  paid: ['The debt', ['You paid what I owed. Nobody has ever done a thing like that for me, and I do not know yet how to carry it. I have not gone near those people since that day.', 'The debt is gone, because of you. I sleep now. I had forgotten what it was like to hear a knock on the door and not be afraid of it.']],
  stopped: ['What you said to me', ['You told me it had to stop, and it has stopped. It was harder than I let you see at the time. I am still glad that somebody said it to my face.']],
  burned: ['The six on the brazier', ['I burned the six, the way you said to. It kept them down. I knew every one of them by name, and I said the names while I did it, and I do not want to do a thing like that again.']],
  travelled: ['The road with you', ['I went on the road with you for a while. I saw more in those days than I had in the ten years before them. I have not decided yet whether I am glad of it.', 'I travelled with you, and then I came home. The house is the same as it was. I am not sure that I am.']],
  moved: ['Leaving the Vale', ['I left the Vale. There was nothing to stay for after what happened, and too many people who knew about it. I came to {land} because nobody here has heard my name. I do not know anybody yet.', 'I could not stay where I was. Everyone there knew my business. I walked out one morning and kept walking until I reached {land}. It is not home, but nobody here looks at me twice.']],
  choir_sealed: ['How it ended', ['They say every door the grey ones opened has been shut again, and that there is somebody keeping each one shut. I walked up to the graveyard to see for myself. It was only a graveyard.']],
  choir_rest: ['How it ended', ['The six that walked are back in their own graves, with their own names over them. I went up and read the names. It is a small thing, and it is the first night this year that I have not listened for the gate.']],
  choir_turned: ['How it ended', ['The ones in grey have stopped digging. One of their own asked them to, the story goes. There are robes hanging on the graveyard fence, and nobody has come back for them.']],
  choir_north: ['How it ended', ['The North Gate is open and the thing that was struck under the Ossuary has gone over the pass. That is what people say. The town is quiet in a way that it has not been since the autumn.']],
  choir_held: ['How it ended', ['Whatever was going on up at the old graves, it has stopped. Nobody has told us what it was. Most people here have decided they would rather not be told.']],
  choir_scarred: ['How it ended', ['It is over, they say, but it did not end cleanly. There are people missing from this town who were here in the autumn. We set fewer places at the feast than we did last year.']],
  choir_fell: ['How it ended', ['They say it is finished. I do not see that it made any difference. The lamps are out on half the road and people do not go out after dark. If that is finished, I would not like to see what unfinished looks like.']],
};
// add a thing that happened to someone's life
export function add(k, id, a) {
  if (!NPCS[k] || !SINCE[id] || !npcAlive(k)) return false;
  const l = W()[k] = W()[k] || [];
  if (l.some(m => m && m.id === id && m.a === (a || null))) return false;
  const memory = { id, a: a || null, day: dayOf(), seen: 0 };
  if (id === 'moved' || id.startsWith('fall_')) {
    const to = S.world.moved?.[k]?.to;
    if (LANDS[to]) memory.to = to;
  }
  l.push(memory);
  if (l.length > 8) l.shift();
  return true;
}
// An older save can recover the original destination from the night of the
// fall, even after the survivor has moved home or travelled somewhere else.
const destination = (m, k) => m.to || (m.id.startsWith('fall_') && S.world.vfall?.fall?.moved?.[k]) || S.world.moved?.[k]?.to;
const fill = (s, m, k) => s.replace(/\{a\}/g, nm(m.a)).replace(/\{land\}/g, LANDS[destination(m, k)]?.[1] || 'another land');
const memories = k => (W()[k] || []).filter(m => m && typeof m.id === 'string' && Array.isArray(SINCE[m.id]?.[1]));
const lineOf = (k, m) => { const v = SINCE[m.id][1]; return fill(v[hashS(k + m.id + (m.a || '')) % v.length], m, k); };
const surname = k => { const p = nm(k).split(' '); return p.length > 1 ? p[p.length - 1] : ''; };
const townies = n => Object.keys(NPCS).filter(k => k !== n.id && NPCS[k] && npcAlive(k) && townOf(NPCS[k]) === townOf(n));

// ---------- what adds them ----------
on('kill', (e, byMe) => { if (e?.t !== 'npc' || !e.key || !NPCS[e.key] || e.hailed) return; const v = e.key, n = NPCS[v], sn = surname(v);
  const saw = byMe ? G.ents.filter(o => o.t === 'npc' && o !== e && !o.dead && o.key && !o.follower && Math.hypot(o.x - e.x, o.z - e.z) < 30).map(o => o.key) : [];
  for (const k of townies(n)) { const kin = sn && surname(k) === sn; if (byMe && saw.length) { if (kin) { add(k, 'kinKilled', v); bump(k, -40); } else if (saw.includes(k)) { add(k, 'sawKill', v); bump(k, -12); } else add(k, 'killedByYou', v); } else add(k, kin ? 'kin' : 'death', v); } });
X.sinceAdd = add;
X.sinceTown = (town, id, a) => { for (const k in NPCS) if (NPCS[k] && townOf(NPCS[k]) === town && k !== a && !(id === 'neighbourJailed' && k === 'ilse')) add(k, id, a); };
// once a day: the Choir line's ending reaches the town; people let out of the cell you put them in may not stay
let day0 = 0;
function daily() { if (!S.world || day0 === dayOf()) return; day0 = dayOf(); const c = S.world.choir;
  if (c?.end && !c.end.told) { c.end.told = 1; X.sinceTown('halwick', 'choir_' + (c.end.proper || c.end.kind)); }
  if (S.world.flags?.nedEnd === 'burn') add('ned', 'burned');
  for (const k in c?.rep || {}) { const s = S.npc[k]; if (!s?.jail || s.jail > dayOf() || s.left || !npcAlive(k)) continue; s.left = 1; if (hashS(k + (S.seed || 1) + 'leave') % 100 < 45) move(k, ['north', 'west', 'south', 'east'][hashS(k + 'to') % 4]); }
  for (const k of S.followers || []) { const s = S.npc[k] = S.npc[k] || {}; s.road = (s.road || 0) + 1; if (s.road === 3) add(k, 'travelled'); } }
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); daily(); }; }

// ---------- telling ----------
const pending = k => memories(k).filter(m => !m.seen);
const tellNext = (e, want) => { const k = e.key, l = memories(k); const m = want || pending(k).slice(-1)[0] || l[l.length - 1]; if (!m) return null; m.seen = 1; return { lines: [lineOf(k, m)] }; };
// The flight can be asked about even after newer memories have filled the
// eight places in the list. Only displaced survivors have a road to recall.
const flight = k => {
  const fall = S.world.vfall?.fall;
  const land = LANDS[fall?.moved?.[k]]?.[1];
  if (!land || !npcAlive(k)) return null;
  return { lines: [fall.wrong?.includes(k)
    ? `I followed the wrong cart and ended up in ${land}. I meant to turn back the next morning.`
    : `I went to ${land}.`] };
};
X.sinceSay = (e, text) => {
  if (/^where did you go (?:when the vale fell|after the fall)\??$/.test(text)) return flight(e.key);
  const k = e.key, l = memories(k); if (!l.length) return null; for (const m of l) if (m.a && NPCS[m.a]) { const first = nm(m.a).toLowerCase().split(' ').filter(w => w.length > 3); if (first.some(w => text.includes(w))) return tellNext(e, m); }
  if (/\b(what happened since|what has happened|whats happened|what is new|anything new|whats new|any news|lately|recently|since i|whats changed|what changed|since we last|since last)\b/.test(text)) return tellNext(e); return null; };

// ---------- moving between lands ----------
export function move(k, to) { if (!NPCS[k] || !LANDS[to] || !npcAlive(k)) return false; (S.world.moved = S.world.moved || {})[k] = { to, day: dayOf() }; add(k, 'moved'); return true; }
export const movedTo = k => S.world.moved?.[k]?.to || null;
X.moveNpc = move;
{ const w0 = X.whereOver; X.whereOver = (n, h) => { const m = S.world?.moved?.[n.id]; if (m && !(S.followers || []).includes(n.id)) { const s = G.cells.vale?.spots?.[LANDS[m.to][0]]; if (s) { const a = (hashS(n.id + 'at') % 628) / 100, r = 5 + hashS(n.id + 'r') % 7; const q = Gm.safeSpot ? Gm.safeSpot(s.x + Math.sin(a) * r, s.z + Math.cos(a) * r) : { x: s.x + Math.sin(a) * r, z: s.z + Math.cos(a) * r }; return { cell: 'vale', x: q.x, z: q.z, yaw: a }; } } return w0?.(n, h) ?? null; }; }

// ---------- anyone can travel with you ----------
const YOUNG = new Set(['ysa', 'prentice', 'moth', 'pim', 'lark', 'ketta']);
const canAsk = e => { const n = e.npc; return !!n && !isChild(n) && !e.follower && !e.hailed && !n.hire && !X.compOk?.(n) && npcAlive(e.key) && R.dispOf(n) >= 58; };
function come(e) { const n = e.npc, k = e.key, T = R.dispOf(n), roles = rolesOf(n);
  if ((S.followers || []).length >= 3) return { lines: ['You have three on the road with you already. There is no room in that company for a fourth, and I would not want to be the one who made it crowded.'] };
  if (YOUNG.has(k)) return { lines: ['I am not allowed further than the bridge. I would come if I was allowed. Ask me again when I am older.'] };
  if ((roles.includes('oath') || roles.includes('vow')) && T < 85) return { lines: ['I have a post here, and people who are counting on me to be at it. I cannot walk away from that because the road sounds better. I am sorry.'] };
  if ((S.npc[k]?.askDay || 0) > dayOf() - 3) return { lines: ['You asked me that not long ago, and my answer has not had time to change. Give it a few days.'] };
  if (T >= 72 || Math.random() * 100 < 20 + R.sk('speech') * .7 + (T - 58) * 2) { Gm.hire(e); R.gain?.('speech', 3); return { lines: ['All right. I will come with you. Give me a moment to shut the door properly, because I do not know when I will be back to open it.', 'I have never been further than the next town. Lead on, and tell me if I am doing it wrong.'] }; }
  (S.npc[k] = S.npc[k] || {}).askDay = dayOf(); R.gain?.('speech', 1); return { lines: ['I like you well enough, but that is a great deal to ask. Everything I have is here. I do not think I can leave it for the road.'] }; }
{ const c0 = X.lifeExtraChips, s0 = X.lifeExtraSay;
  X.lifeExtraChips = e => {
    const out = [...(c0?.(e) || [])];
    if (pending(e.key).length) out.unshift({ t: 'What has happened since', say: 'x:since' });
    else for (const m of memories(e.key).slice(-1)) out.push({ t: SINCE[m.id][0], say: 'x:since' });
    if (flight(e.key)) out.push({ t: 'Where did you go when the Vale fell?', say: 'x:flight' });
    if (canAsk(e)) out.push({ t: 'Travel with me', say: 'x:come' });
    return out;
  };
  X.lifeExtraSay = (e, s) => {
    if (s === 'x:flight') return flight(e.key);
    if (s === 'x:since') return tellNext(e);
    if (s === 'x:come') return come(e);
    return s0?.(e, s) ?? null;
  };
}
X.sinceTest = { W, add, move, movedTo, SINCE, daily: () => { day0 = 0; daily(); }, come, canAsk, pending, lineOf };
