// Wayfarer: highlight words that need an answer (Build 12.4). Rod (11 December): "give me the option to highlight them
// so you know what needs responses", with a picture of a reply where he had marked "debt", "paid", "Two brothers",
// "One is at sea", "ground" and "letters": things someone says that the player would want to ask about.
// In any talk window, "Highlight" turns every word of the reply into something you can tap. Tapped words turn yellow;
// words next to each other join into one phrase. "Done" saves them into the talk log (which goes with the save, so
// "check the log" finds them), with who said it and the whole reply. The talk log lists them under Highlighted, and
// "Copy the log" includes them.
import { S, X, dayOf } from './core.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LOG = () => S.talkLog || (S.talkLog = []);
const YEL = 'background:#ffe14d;border-radius:3px;box-shadow:0 0 0 2px #ffe14d';
// the phrases: runs of marked words, in reading order, per paragraph
function phrases(root) { const out = []; for (const p of root.querySelectorAll('p.say[data-hl]')) { let run = [];
  for (const w of p.querySelectorAll('span[data-w]')) { if (w.dataset.on) run.push(w.textContent); else if (run.length) { out.push(run.join(' ')); run = []; } } if (run.length) out.push(run.join(' ')); }
  return out.map(s => s.replace(/^[^\w']+|[^\w']+$/g, '')).filter(Boolean); }
// who: the person's name; lines: what they said; you: what you said (if typed); li: the log line, if there is one
X.hlMount = (card, { who, lines, you, li, e, chips: ch0 }) => { const chips = ch0 || card.querySelector('.chips'); if (!chips || !lines?.length) return;
  // every paragraph of what they said: anything in the card that is not your own line, a hint, or a button
  const paras = [...card.querySelectorAll('p')].filter(p => !/^You:/.test(p.textContent.trim()) && !p.classList.contains('dim') && !p.closest('details,.chips,.rows,button') && p.textContent.trim().length > 1); if (!paras.length) return;
  const b = document.createElement('button'); b.className = 'life'; b.textContent = 'Highlight words'; b.title = 'Mark words that need an answer'; chips.appendChild(b);
  let on = false, saved = false;
  // Build 12.5: easier to hit. Each word is a block with room round it, text can't be dragged into a selection, and a
  // tap that lands between words takes the nearest word on that line
  const W0 = 'cursor:pointer;display:inline-block;padding:3px 2px;margin:-3px 0;border-radius:4px;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none';
  const tog = w => { if (w.dataset.on) { delete w.dataset.on; w.style.cssText = W0; } else { w.dataset.on = 1; w.style.cssText = W0 + ';' + YEL; } count(); };
  const near = (p, x, y) => { let best = null, bd = 1e9; for (const w of p.querySelectorAll('span[data-w]')) { const r = w.getBoundingClientRect(); if (y < r.top - 4 || y > r.bottom + 4) continue; const d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0; if (d < bd) { bd = d; best = w; } } return bd < 60 ? best : null; };
  // Build 12.8: words are wrapped where they stand, so tappable key words keep their colour and their link (Rod: "when
  // you are highlighting words, it unhighlights already written responses"). While highlighting, a tap on a key word
  // marks it instead of asking about it.
  const wrapText = (node) => { const parts = node.textContent.split(/(\s+)/), f = document.createDocumentFragment(); for (const t of parts) { if (!t) continue; if (/\s/.test(t)) f.appendChild(document.createTextNode(t)); else { const sp = document.createElement('span'); sp.dataset.w = 1; sp.style.cssText = W0; sp.textContent = t; f.appendChild(sp); } } node.replaceWith(f); };
  const wrap = () => { X.hlOn = true; for (const p of paras) { if (p.dataset.hl) continue; p.dataset.hl = 1; p.style.userSelect = p.style.webkitUserSelect = 'none'; p.style.lineHeight = '1.75';
      const texts = []; const walk = n => { for (const ch of [...n.childNodes]) { if (ch.nodeType === 3) { if (ch.textContent.trim()) texts.push(ch); } else if (ch.nodeType === 1 && !(ch.tagName === 'SPAN' && ch.dataset.w)) walk(ch); } }; walk(p); texts.forEach(wrapText);
      p.addEventListener('click', ev => { if (!on) return; ev.stopPropagation(); ev.preventDefault(); const w = ev.target.closest('span[data-w]') || ev.target.querySelector?.('span[data-w]') || near(p, ev.clientX, ev.clientY); if (w) tog(w); }, true); } };
  // done: words not marked go back to plain text; marked ones stay yellow
  const unwrap = () => { X.hlOn = false; for (const p of paras) { for (const w of [...p.querySelectorAll('span[data-w]')]) if (!w.dataset.on) w.replaceWith(document.createTextNode(w.textContent)); else w.style.cssText = 'padding:0 2px;border-radius:3px;' + YEL; p.normalize(); p.style.userSelect = p.style.webkitUserSelect = ''; p.style.lineHeight = ''; delete p.dataset.hl; } };
  const count = () => { const n = card.querySelectorAll('span[data-w][data-on]').length; b.textContent = n ? `Done (${phrases(card).length} marked)` : 'Done highlighting'; };
  const save = () => { const hl = phrases(card); if (!hl.length) return 0; let r = li != null ? LOG()[li] : null;
    if (!r) { const l = LOG(); l.push({ d: dayOf(), who: who || '?', said: String(you || '(no question: from a button or a greeting)').slice(0, 200), reply: lines.join(' ').slice(0, 400), miss: 0 }); if (l.length > 300) l.splice(0, l.length - 300); r = l[l.length - 1]; li = l.length - 1; }
    r.hl = [...new Set([...(r.hl || []), ...hl])]; r.reply = lines.join(' ').slice(0, 600); S.stats.hlMarked = (S.stats.hlMarked || 0) + hl.length; return hl.length; };
  b.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault();
    if (!on) { on = true; wrap(); b.classList.add('pri'); count(); X.toast?.('Tap each word that needs an answer (tap again to undo). Then tap Done.', 'quest'); return; }
    on = false; b.classList.remove('pri'); const n = save(); if (n) setTimeout(() => X.logSend?.(), 500); unwrap(); saved = saved || n > 0; b.textContent = n ? 'Highlighted' : 'Highlight'; if (n) X.toast?.(`${n} marked and saved with your game. To send them to Claude, just say "check the log" (or use Copy for Claude in the talk log).`, 'quest'); });
  // closing the window or moving on with words still marked keeps them
  const mo = new MutationObserver(() => { if (!document.body.contains(card)) { mo.disconnect(); if (on) { save(); X.hlOn = false; } } }); mo.observe(document.body, { childList: true, subtree: true });
};
// the log card shows them first, and the copied text carries them
X.hlRows = () => LOG().filter(r => r.hl?.length);
X.hlText = r => r.hl?.length ? ` | HIGHLIGHT: ${r.hl.join('; ')}` : '';
X.hlHtml = r => r.hl?.length ? `<div style="margin-top:3px">${r.hl.map(h => `<span style="${YEL};margin-right:6px;font-size:13px">${esc(h)}</span>`).join('')}</div>` : '';
