// Wayfarer: the talk window, rebuilt around what people say (Build 12.5). Rod (11 December): "remove the current chat
// system and replace it with this highlighted one. Don't remove any dialogue (for now), but instead give 5 dialogue
// buttons for the player to click on. As we read the dialogue, we learn new things to talk with the person about."
// His answers: five fixed buttons to start, then follow-ups that depend on what they said; words in what they say
// that you can ask about, shown inside the reply; how they answer depends on how they feel about you (they ignore,
// deflect, yell, attack, or answer rudely, calmly or happily); the typing box hidden behind a button; shops,
// training, rooms, hiring and quests in their own row.
//   Words you can ask about: their own past (each moment has words that point at it: the fire, the boat, the debt),
//   people by name, places by name, and every word Rod has highlighted. Tap one to ask about it.
//   Nothing was taken out: every old button is still there, under "More to ask".
// Written straight.
import { G, S, X } from './core.js';
import * as R from './rules.js';
import { MOMENTS } from './lives.js';
import { NPCS, callName, firstOf } from './people.js';
import { isChild } from './kidtalk.js';
import { close } from './ui.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pk = (a, ...k) => a[hashS(k.join('|')) % a.length];
export const FIVE = [['Who are you?', 'who are you'], ['How are you?', 'how are you'], ['What do you do here?', 'f:what do you do here'], ['Any news?', 'f:any news'], ['This place', 'what happened here in this town']];
const FIVE_T = new Set(['Who are you?', 'Who were you?', 'How are you?', 'What do you do here?', 'Any news?', 'This place']);
const TOOLS = new Set(['Talk log', 'That missed', 'Highlight', 'Highlight words', 'Highlighted', 'Done highlighting']);
const FOLLOW = /^(Why|What happened|What is on|I am sorry|Go on|That is not|Is .* dangerous|How do I get|Who is|Where can I find|What is (?!on))/;

// ---------- how they feel about you decides how they answer ----------
export const MOOD = {
  happy: ['They brighten at the question.', 'They smile before they answer.', 'They seem glad you asked.'],
  rude: ['If you must know.', 'Why do you care? Fine.', 'You ask a lot. Here.', 'Quickly, then.', 'I will tell you, and then you can go.'],
  deflect: ['That is not something I talk about.', 'Ask me something else.', 'I would rather not get into that with you.', 'Leave that alone.', 'That is my business, not yours.'],
  ignore: ['(They look past you and say nothing.)', '(They turn away as if you had not spoken.)', '(Nothing. They go on with what they were doing.)', '(They pretend not to hear you.)'],
  yell: ['Enough! Stop asking me things!', 'Get away from me!', 'I said leave it! Are you deaf?', 'Who do you think you are? Go!'],
  attack: ['That is it. You asked for this.', 'I have had enough of you.', 'Right. Come here.'],
};
// a child's own way of it (17.3)
const MOODKID = { happy: ['They grin at you. One of the teeth is missing.', 'They hop from one foot to the other.', 'They look round to see whether anybody saw you come over to them.'], rude: ['You ask a lot of questions.', 'My mam says that I do not have to tell you.', 'All right. But I am telling you quickly.'], deflect: ['I am not telling you.', 'I do not like you very much.', 'You can ask somebody else.'],
  ignore: ['(They look at their shoes, and they do not say anything.)', '(They have turned round, so that they cannot see you.)', '(They have put their fingers in their ears.)'], yell: ['Go away! I am going to tell my mam!', 'Leave me alone!', 'I am not allowed to talk to you!'], attack: ['Go away!'] };
// what they do with a question: by liking 0-100. Children and officials never attack. Repeat pestering makes it worse.
export function moodOf(like, { kid = false, official = false, pest = 0 } = {}) { const l = like - pest * 6;
  if (l >= 70) return 'happy'; if (l >= 45) return 'calm'; if (l >= 32) return 'rude'; if (l >= 22) return 'deflect';
  if (l >= 12) return 'ignore'; if (l >= 5 || kid || official) return 'yell'; return 'attack'; }
const isKid = n => isChild(n) || /\b(child|boy|girl|lad|lass|urchin|kid|young)\b/i.test((n.title || '') + ' ' + (n.age || '')) || (n.age && n.age < 15);
const isOfficial = n => !!(n.guard || /warden|watch|captain|clerk|priest|mayor|teller|lieutenant|admiral/i.test(n.title || n.name || ''));
const PEST = {};
function mood(e, r, key) { const n = e.npc; if (!n || !r || r.click || r.close) return r; const like = R.dispOf(n), now = G.time || 0, p = PEST[e.key] = PEST[e.key] || { t: 0, n: 0 };
  p.n = now - p.t < 30 ? p.n + 1 : 0; p.t = now; const m = moodOf(like, { kid: isKid(n), official: isOfficial(n), pest: Math.max(0, p.n - 4) });
  const line = (k) => pk((isKid(n) ? MOODKID : MOOD)[k], e.key, key, Math.floor(now / 60));
  if (m === 'happy') return hashS(e.key + key) % 3 === 0 ? { ...r, lines: [line('happy'), ...(r.lines || [])] } : r;
  if (m === 'calm') return r;
  if (m === 'rude') return { ...r, lines: [line('rude'), ...(r.lines || [])] };
  if (m === 'deflect') return { lines: [line('deflect')], kind: 'refuse' };
  if (m === 'ignore') return { lines: [line('ignore')], kind: 'refuse' };
  if (m === 'yell') { X.sfx?.('hit'); return { lines: [line('yell')], kind: 'refuse' }; }
  // attack: they go for you. Not a crime of yours; hitting back is self-defence (combat.js already treats a hostile as fair)
  return { lines: [line('attack')], kind: 'refuse', after: () => { const pl = G.player; e.hostilePC = true; e.talking = false; if (e.ai) { e.ai.tgt = pl; e.ai.alertT = 10; } (S.npc[e.key] = S.npc[e.key] || {}).angry = 1; } }; }

// ---------- words in a reply you can ask about ----------
let PEOPLE = null;
function people() { if (PEOPLE) return PEOPLE; PEOPLE = []; for (const k in NPCS) { const o = NPCS[k]; if (!o?.name) continue; const full = o.name.replace(/[’']/g, "'"); const first = firstOf(o).replace(/[’']/g, "'"); if (first && first.length > 2) PEOPLE.push({ k, w: first, full }); const last = full.split(' ').slice(-1)[0]; if (last && last !== first && last.length > 3 && /^[A-Z]/.test(last) && !/^(Watch|Gate|Keeper|Law)$/.test(last)) PEOPLE.push({ k, w: last, full, sur: 1 }); } return PEOPLE; }
// Build 15.9: a word highlighted with a capital (the Four) only links where it has its capital, so 'four gates' is not 'the Four'
const hlWords = () => { const s = new Map(); for (const r of S.talkLog || []) for (const h of r.hl || []) if (h.length > 2) { const k = h.toLowerCase(); if (!s.has(k) || /^[a-z]/.test(h)) s.set(k, h); } return [...s.values()]; };
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// spans: [start, end, say, kind]
export function topicsIn(text, e) { const out = [], taken = [], free = (a, b) => !taken.some(([x, y]) => a < y && b > x), put = (a, b, say, kind) => { if (b > a && free(a, b)) { taken.push([a, b]); out.push([a, b, say, kind]); } };
  for (const [a, b, say] of X.topicLinks?.(text, e) || []) put(a, b, say, 'topic');      // Build 13.0: key words people can answer (topics.js)
  for (const h of hlWords()) { const m = new RegExp(`\\b${reEsc(h)}\\b`, /^[A-Z]/.test(h) ? '' : 'i').exec(text); if (m) put(m.index, m.index + m[0].length, `tell me about ${h.toLowerCase()}`, 'hl'); }
  const L = X.lifeOf?.(e.key); for (const id of L?.ids || []) { const kw = MOMENTS[id]?.kw; if (!kw) continue; const m = new RegExp(kw.source, 'i').exec(text); if (m) put(m.index, m.index + m[0].length, 'm:' + id, 'life'); }
  // Build 15.8: places before people, longest first, so "the Salt Coast" is a place and not Brina Salt (Rod's talk log, 12 December)
  { const cand = []; for (const p of X.talkWhere?.places?.() || []) for (const w of p.words) { if (w.length < 4) continue; const m = new RegExp(`\\b${reEsc(w)}\\b`, 'i').exec(text); if (m) cand.push([m.index, m.index + m[0].length, w]); }
    cand.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])); for (const [a, b, w] of cand) put(a, b, `f:what is ${w}`, 'place'); }
  // Build 15.9: "I can tell you where it is" asks the way to the place they just named (Rod's talk log, the Salt Cellar)
  { const wm = /\bwhere (it|that) is\b/i.exec(text); if (wm) { const pl = out.filter(x => x[3] === 'place').sort((a, b) => b[1] - a[1])[0]; if (pl) put(wm.index, wm.index + wm[0].length, `f:where is ${pl[2].replace(/^f:what is /, '')}`, 'place'); } }
  // a name that runs straight on into another capitalised word is part of something else ("Salt Cellar", "Marsh Road"), unless it is their whole name
  for (const p of people()) { if (p.k === e.key) continue; const re = new RegExp(`\\b${reEsc(p.w)}\\b`, 'g'); let m; while ((m = re.exec(text))) { const a = m.index, b = a + m[0].length, rest = text.slice(b), prev = text.slice(0, a);
      const whole = p.full && text.slice(a).startsWith(p.full.split(' ').slice(p.full.split(' ').indexOf(p.w)).join(' ')) && p.full.split(' ').indexOf(p.w) < p.full.split(' ').length - 1;
      if (!whole && /^ [A-Z][a-z]/.test(rest)) continue; put(a, b, `f:who is ${(p.sur ? p.full : p.w).toLowerCase()}`, 'person'); break; } }
  return out.sort((a, b) => a[0] - b[0]); }
const STY = { topic: 'color:#6a3d8f;border-bottom:2px solid #a77fcf', hl: 'color:#7a4a00;border-bottom:2px solid #f0b400', life: 'color:#8a3a10;border-bottom:2px solid #d9784a', person: 'color:#1f4f8a;border-bottom:2px solid #6a9ad8', place: 'color:#2a6a3a;border-bottom:2px solid #6ab87a' };
function linkify(p, e, ask) { const text = p.textContent, sp = topicsIn(text, e); if (!sp.length) return 0; let h = '', at = 0;
  for (const [a, b, say, kind] of sp) { h += esc(text.slice(at, a)) + `<a href="#" data-say="${esc(say)}" data-w="${esc(text.slice(a, b))}" style="${STY[kind]};text-decoration:none;font-weight:600;cursor:pointer">${esc(text.slice(a, b))}</a>`; at = b; }
  p.innerHTML = h + esc(text.slice(at)); p.querySelectorAll('a[data-say]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); if (X.hlOn) return; ev.stopPropagation(); ask(a.dataset.say, a.dataset.w); })); return sp.length; }

// ---------- what you have already learned (Build 12.8) ----------
// Rod: "if you've already read a response the green button should turn blue if there's more to learn (when you become
// trusted, or there's a key word you haven't read) or grey if there's nothing else to learn. Key words should turn grey
// when you've exhausted the dialogue and blue if you have more to learn when trusted."
// Each person remembers, per question or key word: how much they liked you when they answered, the key words in that
// answer, and the day. Green: never asked. Blue: a key word in the answer not yet asked, or an answer that grows with
// trust (their past, who they are, how they are, other people, what they know of you) asked before they trusted you
// fully, or a refusal. Grey: nothing more there. "Any news?" is new again each day.
const TRUSTY = k => /^(m:|tell me about|f:who is|Who are you\?|Who were you\?|How are you\?|What do you know about me\?|About )/.test(k) || (k.startsWith('t:') && !!X.topicTrusty?.(k.slice(2)));
const DAILY = k => /^(Any news\?|f:any news|Heard anything\?)/.test(k);
const TV = e => { const st = S.npc[e.key] = S.npc[e.key] || {}; return st.tv = st.tv || {}; };
let lastAsk = null;
export function seenState(e, k) { const tv = TV(e), r = tv[k]; if (!r) return 'new'; if (DAILY(k) && r.d !== Math.floor((S.clock || 0) / 1440)) return 'new';
  if (r.ref) return 'more'; if ((r.links || []).some(l => !tv[l])) return 'more'; if (TRUSTY(k) && r.t < 70) return 'more'; return 'done'; }
const BTN = { more: 'background:#2f6db3;border-color:#1f4f86;color:#fff', done: 'background:#a3a3a3;border-color:#8a8a8a;color:#f6f6f6' };
const BTN_W = { more: 'border-color:#2f6db3;color:#2f6db3', done: 'border-color:#bdbdbd;color:#9a9a9a' };
const LNK = { more: 'color:#2f6db3;border-bottom:2px solid #7aa6dc', done: 'color:#8f8f8f;border-bottom:2px solid #cfcfcf' };
function paint(e, b, k) { const s = seenState(e, k); if (s === 'new') return; b.style.cssText += ';' + (b.classList.contains('pri') ? BTN[s] : BTN_W[s]); b.dataset.seen = s; }

// ---------- laying out the window ----------
// card: the talk card. o: { e, page, run(r, you), say(text), chip(say) } from screens.js talk()
X.talkView = (card, o) => { if (S.opts?.oldTalk) return; const { e } = o, chips = card.querySelector('.chips'); if (!chips || !e?.npc) return;
  const ask = (say, label, key = label) => { lastAsk = { e: e.key, k: key }; if (say.startsWith('m:')) learn(e, say.slice(2)); const r0 = say.startsWith('t:') ? (X.topicSay?.(e, say.slice(2)) || X.lifeSay(e, 'tell me about ' + say.slice(2), [])) : say.startsWith('m:') || say.startsWith('f:') || say.startsWith('p:') || say.startsWith('x:') ? X.lifeChipSay(e, say, []) : X.lifeSay(e, say, []); const r = mood(e, r0, say); o.run(r, label); r?.after?.(); if (r?.after) setTimeout(() => close(), 900); };
  // the words in what they just said
  const paras = [...card.querySelectorAll('p.say')].filter(p => !/^You:/.test(p.textContent)); let nk = 0; for (const p of paras) nk += linkify(p, e, (s, w) => ask(s, `About ${/^[A-Z]/.test(w) && !/^(I|The)\b/.test(w) ? w : 'the ' + w.replace(/^the /i, '')}`));
  // the answer just given: remember how much they liked you, its key words, the day
  { const links = [...card.querySelectorAll('a[data-say]')].map(a => a.dataset.say), tv = TV(e); if (lastAsk && lastAsk.e === e.key) { const refused = !!o.page?.refused || /^\((They|Nothing)|^(That is not something|Ask me something else|I would rather not|Leave that alone|That is my business|Enough!|Get away|I said leave it|Who do you think)/.test(paras[0]?.textContent || ''); tv[lastAsk.k] = { t: R.dispOf(e.npc), links, d: Math.floor((S.clock || 0) / 1440), ref: refused ? 1 : 0 }; lastAsk = null; }
    for (const a of card.querySelectorAll('a[data-say]')) { const st = seenState(e, a.dataset.say); if (st !== 'new') a.style.cssText = a.style.cssText.replace(/color:[^;]+;border-bottom:[^;]+/, LNK[st]); } }
  // sort the old buttons into rows
  const all = [...chips.querySelectorAll('button')], life = all.filter(b => b.classList.contains('life')), SOC = /^(Talk a while|Ask after them|Heard anything\?|Flatter|Slip them)/, BIZ = b => !SOC.test(b.textContent.trim()) && b.classList.contains('pri') || !SOC.test(b.textContent.trim()) && /coin|Trade|Training|\bbed\b|\broom\b|Hire|Use the|bounty|Pay |Rent|Buy|Sell|Ride|Teach|Join/i.test(b.textContent), other = all.filter(b => !b.classList.contains('life') && !/^Goodbye$/.test(b.textContent.trim())), biz = other.filter(BIZ), social = other.filter(b => !BIZ(b)), bye = all.find(b => /^Goodbye$/.test(b.textContent.trim()));
  const five = [], follow = [], more = [...social], tools = [];
  for (const b of life) { const t = b.textContent.trim(); if (TOOLS.has(t)) tools.push(b); else if (FIVE_T.has(t)) five.push(b); else if (FOLLOW.test(t) && follow.length < 3) follow.push(b); else more.push(b); }
  const row = (title, bs, extra = '') => { const d = document.createElement('div'); d.className = 'chips'; d.style.cssText = 'margin-top:6px' + extra; if (title) { const h = document.createElement('div'); h.style.cssText = 'width:100%;font-size:12px;opacity:.6;margin:2px 0'; h.textContent = title; d.appendChild(h); } bs.forEach(b => d.appendChild(b)); return d; };
  // the five: the fixed ones, each answered through their mood
  const mk = (t, say) => { const b = document.createElement('button'); b.className = 'life pri'; b.textContent = t; b.addEventListener('click', ev => { ev.stopPropagation(); ask(say, t); }); return b; };
  const fiveB = FIVE.map(([t, s]) => mk(X.lifeOf?.(e.key)?.dead && t === 'Who are you?' ? 'Who were you?' : t, s)); five.forEach(b => b.remove());
  const wrap = document.createElement('div'); wrap.className = 'tv';
  // Build 15.5 (Rod): Persuade sits on the main row, after the five
  const pers = more.find(b => b.textContent.trim() === 'Persuade'); if (pers) { more.splice(more.indexOf(pers), 1); pers.classList.add('pri'); }
  wrap.appendChild(row(follow.length ? '' : '', [...fiveB, ...(pers ? [pers] : []), ...follow.map(b => { b.classList.add('pri'); return b; })]));
  if (nk) { const t = document.createElement('div'); t.style.cssText = 'font-size:12px;opacity:.6;margin:4px 0 0'; t.textContent = 'Tap a marked word to ask about it.'; card.querySelector('p.say:last-of-type')?.after(t); }
  // things you have heard from other people, to ask this one about
  { const H = heardList(e); if (H.length) { const d = document.createElement('details'); d.style.cssText = 'margin-top:6px'; d.innerHTML = `<summary style="cursor:pointer;font-size:14px">Ask about something you heard (${H.length})</summary>`;
      d.appendChild(row('', H.map(h => { const b = document.createElement('button'); b.className = 'life'; b.textContent = h.label; b.addEventListener('click', ev => { ev.stopPropagation(); const r = mood(e, shared(e, h), 'h:' + h.k); o.run(r, h.label); r?.after?.(); if (r?.after) setTimeout(() => close(), 900); }); return b; }))); wrap.appendChild(d); } }
  // more to ask (nothing removed), typing, business
  more.unshift(mk('What do you know about me?', 'what do you know about me')); more[0].classList.remove('pri');
  if (more.length) { const m = document.createElement('details'); m.style.cssText = 'margin-top:6px'; m.innerHTML = `<summary style="cursor:pointer;font-size:14px">More to ask (${more.length})</summary>`; m.appendChild(row('', more)); wrap.appendChild(m); }
  const box = card.querySelector('#saybox'); if (box) { box.style.display = S.opts?.typeOpen ? '' : 'none'; const tb = document.createElement('button'); tb.textContent = box.style.display ? 'Type something' : 'Hide typing'; tb.addEventListener('click', ev => { ev.stopPropagation(); const show = box.style.display === 'none'; box.style.display = show ? '' : 'none'; S.opts = S.opts || {}; S.opts.typeOpen = show; tb.textContent = show ? 'Hide typing' : 'Type something'; if (show) box.focus(); else if (box.value) { box.value = ''; box.dispatchEvent(new Event('input')); } }); tools.unshift(tb); }
  if (biz.length) wrap.appendChild(row('Business', biz));
  wrap.appendChild(row('', [...tools, ...(bye ? [bye] : [])], ';opacity:.85'));
  // colour every talk button by what is left to learn behind it, and remember which one was pressed
  { const skip = new Set([...biz, ...tools, ...(bye ? [bye] : [])]); for (const b of wrap.querySelectorAll('button')) { if (skip.has(b)) continue; const k = b.textContent.trim(); paint(e, b, k); b.addEventListener('click', () => { lastAsk = { e: e.key, k }; }, true); } }
  chips.replaceWith(wrap);
  // the box's word-filter looked for .chips buttons; keep it working over the new rows
  // (Goodbye and the tools stay where they are, and if no question has your words in it then all of them stay)
  if (box) { const stay = new Set([...tools, ...(bye ? [bye] : [])]); box.addEventListener('input', () => { const ws = box.value.toLowerCase().split(/\s+/).filter(w => w.length > 1), bs = [...wrap.querySelectorAll('button')].filter(x => !stay.has(x)), hit = bs.filter(x => ws.some(w => x.textContent.toLowerCase().includes(w))); for (const x of bs) x.style.display = !ws.length || !hit.length || hit.includes(x) ? '' : 'none'; }); }
};
// ---------- what you have heard, and who would know ----------
// Learned when you tap a word about someone's past. Another person can be asked about it; whether they know depends on
// who they are to the first: the same household or the same work, yes; children and travellers, no; anyone else in the
// same town, only if it is common talk (about one in three). The answer is the neighbour's telling of it.
const HEARD = () => S.heard || (S.heard = {});
function learn(e, id) { if (!MOMENTS[id] || !e?.npc) return; HEARD()[`${e.key}|${id}`] = 1; }
const first = callName;
function heardList(e) { const out = []; for (const k in HEARD()) { const [who, id] = k.split('|'); if (who === e.key || !NPCS[who] || !MOMENTS[id]) continue; out.push({ k, who, id, label: `${first(NPCS[who])}: ${MOMENTS[id].chip.charAt(0).toLowerCase() + MOMENTS[id].chip.slice(1)}` }); } return out.slice(-12); }
const isTraveller = n => !n.home || /travel|pedlar|peddler|pilgrim|drover|merchant|stranger|caravan|sellsword|wanderer/i.test((n.title || '') + ' ' + (n.name || ''));
export function relation(a, b) { const A = NPCS[a], B = NPCS[b]; if (!A || !B) return 'none'; if (isKid(B)) return 'kid'; if (isTraveller(B)) return 'traveller';
  if (A.home && A.home === B.home) return 'home'; if (A.work && A.work === B.work) return 'work'; if (A.faction && A.faction === B.faction && A.faction !== 'town') return 'work';
  const ta = X.lifeOf?.(a)?.town, tb = X.lifeOf?.(b)?.town; return ta && ta === tb ? 'town' : 'none'; }
const KNOWS = { home: ['We live under the same roof. I know it better than I would like.', 'I live with them. Of course I know.'], work: ['We work side by side. You hear things.', 'I see them every day at work. They have told me.'], town: ['I only know what people say.', 'It is common talk, more or less.'] };
const NOT = { kid: ['Nobody tells me things like that.', 'I am not supposed to know about grown-up things.'], traveller: ['I am not from here. I could not tell you.', 'I am only passing through. Ask someone who lives here.'], none: ['I do not know them well enough to say.', 'I could not tell you. We are not close.'], town: ['I have not heard anything about that.', 'If there is talk about it, it has not reached me.'] };
function shared(e, h) { const rel = relation(h.who, e.key), A = NPCS[h.who], m = MOMENTS[h.id], nm = first(A);
  if (rel === 'kid' || rel === 'traveller' || rel === 'none') return { lines: [pk(NOT[rel], e.key, h.k)], kind: 'refuse' };
  if (rel === 'town' && hashS('talk|' + e.key + h.k) % 3) return { lines: [pk(NOT.town, e.key, h.k)], kind: 'refuse' };
  return { lines: [pk(KNOWS[rel], e.key, h.k), (m.g || 'I have heard something about it, not enough to repeat.').replace(/\bThey\b/, nm).replace(/\bTheir\b/, `${nm}'s`)], kind: 'said' }; }
X.talkViewTest = { learn, heardList, relation, shared, topicsIn, moodOf, mood, FIVE };
