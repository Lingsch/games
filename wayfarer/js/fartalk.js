// Wayfarer: the typed talk box for people in the Far Lands (Build 12.0). "Say something." on any far-land person
// opens a card with a box to type in, what has been said so far, and suggestions that follow the conversation.
// Answers come from farsay.js (places, people, news, work, and the liar and the secret) and from Build 11.8's land
// answers (talk5.js). "How do I get there?" puts the way on the compass, as the place list does.
// Written straight.
import { G, S, X, dayOf } from './core.js';
import * as R from './rules.js';
import { card, bind, open, close } from './ui.js';
import { farReply, press, pressChance, trickOf } from './farsay.js';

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
X.farTalk = (c, i) => { if (!c?.far) return; fresh(c, i); const who = X.farAskTest.whoOf(c, i);
  const L4 = conv.log.slice(-4), log = L4.map((x, j) => `<p class="dim" style="margin:6px 0 2px">You: ${esc(x.you)}</p>${x.them.map(t => `<p${j === L4.length - 1 ? ' class="say"' : ''} style="margin:2px 0">${esc(t)}</p>`).join('')}`).join('') || `<p class="dim">${esc(who.i === -1 ? 'The ruler waits for you to speak.' : `${who.name.split(' ')[0]} looks at you and waits.`)}</p>`;
  const ch = chips(c), acts = { x: () => close(), back: () => X.farAsk?.(c, i) };
  ch.forEach((t, j) => { acts['c' + j] = () => { X.farSayTo(c, i, t); X.farTalk(c, i); }; });
  const body = `<div class="flog" style="max-height:34vh;overflow-y:auto">${log}</div><input id="farsay" type="text" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" maxlength="160" placeholder="Say something" style="width:100%;box-sizing:border-box;min-height:38px;padding:6px 10px;font:inherit;font-size:16px;border-radius:8px;border:1px solid rgba(128,128,128,.5);background:rgba(255,255,255,.9);color:#222;margin:8px 0 4px">`
    + `<div class="chips" style="margin-top:4px">${ch.map((t, j) => `<button data-a="c${j}">${esc(t)}</button>`).join('')}</div><div class="rows" style="margin-top:6px"><div class="row" data-a="back"><span class="n">Ask about a place.</span></div><div class="row" data-a="x"><span class="n">Goodbye.</span></div></div>`;
  const k = card({ title: esc(who.name), sub: esc(cap(who.trade)), cls: 'sm', body }); bind(k, acts); open(k, { name: 'farsay' }); { const last = L4[L4.length - 1]; if (last) X.hlMount?.(k, { who: who.name, lines: last.them, you: last.you }); }      // Build 12.4: Highlight
  const lg = k.querySelector('.flog'); if (lg) lg.scrollTop = lg.scrollHeight;
  const box = k.querySelector('#farsay'); if (box) { const send = () => { const v = box.value.trim(); if (!v) return; X.farSayTo(c, i, v); X.farTalk(c, i); setTimeout(() => document.getElementById('farsay')?.focus({ preventScroll: true }), 0); };
    box.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); send(); } else if (ev.key === 'Escape') close(); }); box.addEventListener('keyup', ev => ev.stopPropagation()); }
  X.sfx?.('ui'); };
X.farTalkTest = { conv, chips, tkOf };
