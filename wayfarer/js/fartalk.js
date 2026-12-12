// Wayfarer: the typed talk box for people in the Far Lands (Build 12.0). "Say something." on any far-land person
// opens a card with a box to type in, what has been said so far, and suggestions that follow the conversation.
// Answers come from farsay.js (places, people, news, work, and the liar and the secret) and from Build 11.8's land
// answers (talk5.js). "How do I get there?" puts the way on the compass, as the place list does.
// Written straight.
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import { card, bind, open, close } from './ui.js';
import { farReply, press, pressChance, trickOf } from './farsay.js';
import { moodOf, MOOD } from './talkview.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const tkOf = c => { const s = X.farLandTest.LS(c.id); s.trick = s.trick || { caught: 0, told: 0, tried: {} }; s.trick.honest = s.trick.honest || {}; return s.trick; };
X.farTrick = c => ({ ...trickOf(c.far), ...tkOf(c) });
// the conversation in hand: who, what was said, the last place spoken of
const conv = { c: null, i: null, log: [], mem: {} };
const fresh = (c, i) => { if (conv.c !== c.id || conv.i !== i || (G.time || 0) - (conv.t || 0) > 180) { conv.c = c.id; conv.i = i; conv.log = []; conv.mem = {}; } conv.t = G.time || 0; };
X.farMem = () => conv.mem;
X.farMemSet = (c, i, m) => { fresh(c, i); conv.mem = { ...m }; };
// press someone: a Speech check, once a day per person
X.farPress = (c, i, kind, roll = Math.random() * 100) => { const who = X.farAskTest.whoOf(c, i), P = X.farAskTest.listOf(c), m = conv.mem, p = P.find(x => x.key === m.key), tk = tkOf(c), st = X.farAskTest.stOf(c), day = dayOf();
  const last = { lie: m.lie, refuse: m.refuse, q: m.q, cause: m.cause }, needs = kind === 'true' ? !!m.lie : !!m.refuse;
  if (needs && tk.tried[i + kind] === day) return { lines: [kind === 'true' ? 'I have answered you once today. That is enough.' : 'I said no already. Not today.'] };
  const ok = roll < pressChance(R.sk('speech'), st.done, kind); if (needs) tk.tried[i + kind] = day;
  const r = press(c.far, p, who, kind, last, ok, st);
  if (r.caught) { if (last.cause) tk.honest[`${i}|${p.key}`] = 1; else tk.caught = 1; m.lie = false; R.gain('speech', 3); R.journal?.(`${who.name} in ${c.far.town} lied to me about ${p.name}, and owned up to it when I pressed.`); }
  if (r.told) { tk.told = 1; m.refuse = false; R.gain('speech', 3); X.farSecretTold?.(c); R.journal?.(`${who.name} in ${c.far.town} told me something about ${p.name} that nobody else knows.`); }
  if (r.failed) R.gain('speech', .5);
  return r; };
// answer typed text: returns the lines said
X.farSayTo = (c, i, raw) => { fresh(c, i); const who = X.farAskTest.whoOf(c, i), P = X.farAskTest.listOf(c), st = X.farAskTest.stOf(c);
  const r = farReply(c.far, who, raw, { mem: conv.mem, st, tk: tkOf(c), P, farSay: t => X.farSayTest?.(t) }); if (!r) return null; let lines = r.lines || [];
  if (r.kind === 'press') lines = X.farPress(c, i, r.press).lines;
  else if (r.kind === 'way') { const p = P.find(x => x.key === r.key), w = X.farAskTest.where(c, i, p); lines = w.lines; if (w.toast) X.toast?.(w.toast); conv.mem = { key: r.key, q: 'way', lie: !!w.lie, cause: w.cause || null }; }
  else if (r.key) conv.mem = { key: r.key, q: r.q, lie: r.lie, refuse: r.refuse, cause: r.cause || null };
  if (r.kind !== 'miss') R.gain?.('speech', .2); S.stats.farSaid = (S.stats.farSaid || 0) + 1;
  conv.log.push({ you: String(raw).slice(0, 160), them: lines }); if (conv.log.length > 8) conv.log.shift(); return lines; };
// what to suggest next
function chips(c) { const m = conv.mem, P = X.farAskTest.listOf(c), out = [];
  if (m.key) { const p = P.find(x => x.key === m.key), n = p ? p.name : 'it'; if (m.refuse) out.push('Why not?'); else { out.push('Is that true?'); if (m.q !== 'why') out.push('Why should I be careful of it?'); if (m.q !== 'past') out.push('What happened there?'); if (m.q !== 'way') out.push(`How do I get to ${n}?`); } }
  const w = P.filter(x => x.kind === 'wild'), pick = w[(conv.log.length + 1) % w.length];
  for (const t of ['Where am I?', 'Who rules here?', 'What is the trouble?', pick ? `What is ${pick.name}?` : null, 'Any news?', 'Is there work?']) if (t && out.length < 6) out.push(t);
  return out; }
// Build 12.7: the Far Lands talk box in the new layout (as talkview.js does for the Vale). Five fixed questions, then
// follow-ups from what was just said; places and people in what they say can be tapped; how they answer depends on how
// the land feels about you; typing behind a button. Every old suggestion is still offered.
const FIVE_F = ['Where am I?', 'Who rules here?', 'What is the trouble?', 'Any news?', 'Is there work?'];
const hS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const reE = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LINK = { place: 'color:#2a6a3a;border-bottom:2px solid #6ab87a', person: 'color:#1f4f8a;border-bottom:2px solid #6a9ad8' };
function sayM(c, i, t, pest) { const lines = X.farSayTo(c, i, t); const st = X.farAskTest.stOf(c), m = moodOf(st.like ?? 50, { official: i === -1, pest }), last = conv.log[conv.log.length - 1]; if (!last || !lines || /I do not follow|not sure what you mean|I do not know about that/.test(last.them.join(' '))) return;
  const ln = k => MOOD[k][hS(c.id + i + t) % MOOD[k].length];
  if (m === 'happy' && hS(t) % 3 === 0) last.them = [ln('happy'), ...last.them]; else if (m === 'rude') last.them = [ln('rude'), ...last.them];
  else if (m === 'deflect' || m === 'ignore' || m === 'yell' || m === 'attack') last.them = [ln(m === 'attack' ? 'yell' : m)]; }
function farLinks(c, text) { const P = X.farAskTest.listOf(c), out = [], taken = [], put = (a, b, say, k) => { if (b > a && !taken.some(([x, y]) => a < y && b > x)) { taken.push([a, b]); out.push([a, b, say, k]); } };
  for (const p of P) { const nm = p.name.replace(/^the /i, ''); if (nm.length < 4) continue; const m = new RegExp('\\b' + reE(nm) + '\\b', 'i').exec(text); if (m) put(m.index, m.index + m[0].length, `What is ${p.name}?`, 'place'); }
  for (const f of c.far.folkNames || []) { const w = (f.name || '').split(' ')[0]; if (w.length < 3) continue; const m = new RegExp('\\b' + reE(w) + '\\b').exec(text); if (m) put(m.index, m.index + m[0].length, `Tell me about ${w}`, 'person'); }
  return out.sort((a, b) => a[0] - b[0]); }
let pestT = 0, pestN = 0;
// Build 13.0: colours for what is left to learn, as in the Vale (talkview.js): green not asked, blue a place or person in
// the answer not yet asked about (or a refusal), grey nothing more; news is new each day.
const FTV = (c, i) => { const w = S.world.farTv = S.world.farTv || {}; return w[c.id + '|' + i] = w[c.id + '|' + i] || {}; };
let lastFar = null;
const fSeen = (c, i, k) => { const tv = FTV(c, i), r = tv[k]; if (!r) return 'new'; if (/^Any news\?/.test(k) && r.d !== Math.floor((S.clock || 0) / 1440)) return 'new'; if (r.ref) return 'more'; if ((r.links || []).some(l => !tv[l])) return 'more'; return 'done'; };
const FBTN = { more: 'background:#2f6db3;border-color:#1f4f86;color:#fff', done: 'background:#a3a3a3;border-color:#8a8a8a;color:#f6f6f6' }, FBTN_W = { more: 'border-color:#2f6db3;color:#2f6db3', done: 'border-color:#bdbdbd;color:#9a9a9a' };
X.farTalk = (c, i) => { if (!c?.far) return; fresh(c, i); const who = X.farAskTest.whoOf(c, i);
  const L4 = conv.log.slice(-4), log = L4.map((x, j) => `<p class="dim" style="margin:6px 0 2px">You: ${esc(x.you)}</p>${x.them.map(t => `<p${j === L4.length - 1 ? ' class="say"' : ''} style="margin:2px 0">${esc(t)}</p>`).join('')}`).join('') || `<p class="dim">${esc(who.i === -1 ? 'The ruler waits for you to speak.' : `${who.name.split(' ')[0]} looks at you and waits.`)}</p>`;
  const ch = chips(c), follow = ch.filter(t => !FIVE_F.includes(t)).slice(0, 3), more = ch.filter(t => !FIVE_F.includes(t)).slice(3), acts = { x: () => close(), back: () => X.farAsk?.(c, i) };
  const go = t => { lastFar = { c: c.id, i, k: t }; const now = G.time || 0; pestN = now - pestT < 30 ? pestN + 1 : 0; pestT = now; sayM(c, i, t, Math.max(0, pestN - 4)); X.farTalk(c, i); };
  const btn = (t, k, cls = '') => { acts[k] = () => go(t); return `<button class="${cls}" data-a="${k}">${esc(t)}</button>`; };
  const body = `<div class="flog" style="max-height:34vh;overflow-y:auto">${log}</div><input id="farsay" type="text" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" maxlength="160" placeholder="Say something" style="display:${S.opts?.typeOpen ? '' : 'none'};width:100%;box-sizing:border-box;min-height:38px;padding:6px 10px;font:inherit;font-size:16px;border-radius:8px;border:1px solid rgba(128,128,128,.5);background:rgba(255,255,255,.9);color:#222;margin:8px 0 4px">`
    + `<div class="chips" style="margin-top:6px">${FIVE_F.map((t, j) => btn(t, 'f' + j, 'pri')).join('')}${follow.map((t, j) => btn(t, 'u' + j, 'pri')).join('')}</div>`
    + (more.length ? `<details style="margin-top:6px"><summary style="cursor:pointer;font-size:14px">More to ask (${more.length})</summary><div class="chips">${more.map((t, j) => btn(t, 'm' + j)).join('')}</div></details>` : '')
    + `<div class="rows" style="margin-top:6px"><div class="row" data-a="back"><span class="n">Ask about a place.</span></div></div><div class="chips tools" style="margin-top:6px;opacity:.85"><button data-a="typ">${S.opts?.typeOpen ? 'Hide typing' : 'Type something'}</button><button data-a="x">Goodbye</button></div>`;
  acts.typ = () => { S.opts = S.opts || {}; S.opts.typeOpen = !S.opts.typeOpen; X.farTalk(c, i); if (S.opts.typeOpen) setTimeout(() => document.getElementById('farsay')?.focus(), 0); };
  const k = card({ title: esc(who.name), sub: esc(cap(who.trade)), cls: 'sm', body }); bind(k, acts); open(k, { name: 'farsay' });
  { const last = L4[L4.length - 1]; if (last) { const tools = k.querySelector('.chips.tools'); X.hlMount?.(k, { who: who.name, lines: last.them, you: last.you, chips: tools }); } }
  // places and people in what they just said can be tapped
  let nk = 0; for (const p of k.querySelectorAll('.flog p.say')) { const tx = p.textContent, sp = farLinks(c, tx); if (!sp.length) continue; let h = '', at = 0; for (const [a, b, say, kd] of sp) { h += esc(tx.slice(at, a)) + `<a href="#" data-say="${esc(say)}" style="${LINK[kd]};text-decoration:none;font-weight:600">${esc(tx.slice(a, b))}</a>`; at = b; } p.innerHTML = h + esc(tx.slice(at)); nk += sp.length;
    p.querySelectorAll('a[data-say]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); if (X.hlOn) return; ev.stopPropagation(); go(a.dataset.say); })); }
  if (nk) { const t = document.createElement('div'); t.style.cssText = 'font-size:12px;opacity:.6;margin:4px 0 0'; t.textContent = 'Tap a marked word to ask about it.'; k.querySelector('.flog')?.after(t); }
  { const tv = FTV(c, i), links = [...k.querySelectorAll('.flog p.say a[data-say]')].map(a => a.dataset.say); if (lastFar && lastFar.c === c.id && lastFar.i === i) { const last = conv.log[conv.log.length - 1]; tv[lastFar.k] = { links, d: Math.floor((S.clock || 0) / 1440), ref: /^\((They|Nothing)|^(That is not something|Ask me something else|I would rather not|Leave that alone|That is my business|Enough!|Get away|I said leave it|Who do you think)/.test(last?.them?.[0] || '') ? 1 : 0 }; lastFar = null; }
    for (const a of k.querySelectorAll('.flog p.say a[data-say]')) { const st = fSeen(c, i, a.dataset.say); if (st === 'more') a.style.color = '#2f6db3'; else if (st === 'done') { a.style.color = '#8f8f8f'; a.style.borderBottomColor = '#cfcfcf'; } }
    for (const b of k.querySelectorAll('.chips button, details button')) { if (/^(Type something|Hide typing|Goodbye|Highlight|Done)/.test(b.textContent.trim())) continue; const st = fSeen(c, i, b.textContent.trim()); if (st !== 'new') b.style.cssText += ';' + (b.classList.contains('pri') ? FBTN[st] : FBTN_W[st]); } }
  const lg = k.querySelector('.flog'); if (lg) lg.scrollTop = lg.scrollHeight;
  const box = k.querySelector('#farsay'); if (box) { const send = () => { const v = box.value.trim(); if (!v) return; go(v); setTimeout(() => document.getElementById('farsay')?.focus({ preventScroll: true }), 0); };
    box.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); send(); } else if (ev.key === 'Escape') close(); }); box.addEventListener('keyup', ev => ev.stopPropagation()); }
  X.sfx?.('ui'); };
X.farTalkTest = { conv, chips, tkOf };
