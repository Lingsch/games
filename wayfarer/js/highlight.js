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
X.hlMount = (card, { who, lines, you, li, e }) => { const chips = card.querySelector('.chips'); if (!chips || !lines?.length) return;
  const paras = [...card.querySelectorAll('p.say')].filter(p => !/^You:/.test(p.textContent)); if (!paras.length) return;
  const b = document.createElement('button'); b.className = 'life'; b.textContent = 'Highlight'; b.title = 'Mark words that need an answer'; chips.appendChild(b);
  let on = false, saved = false;
  const wrap = () => { for (const p of paras) { if (p.dataset.hl) continue; p.dataset.hl = 1; p.innerHTML = p.textContent.split(/(\s+)/).map(t => /\s/.test(t) || !t ? t : `<span data-w="1" style="cursor:pointer;padding:0 1px">${esc(t)}</span>`).join('');
      p.addEventListener('click', ev => { const w = ev.target.closest('span[data-w]'); if (!w || !on) return; ev.stopPropagation(); if (w.dataset.on) { delete w.dataset.on; w.style.cssText = 'cursor:pointer;padding:0 1px'; } else { w.dataset.on = 1; w.style.cssText = 'cursor:pointer;padding:0 1px;' + YEL; } count(); }); } };
  const count = () => { const n = card.querySelectorAll('span[data-w][data-on]').length; b.textContent = n ? `Done (${phrases(card).length} marked)` : 'Done highlighting'; };
  const save = () => { const hl = phrases(card); if (!hl.length) return 0; let r = li != null ? LOG()[li] : null;
    if (!r) { const l = LOG(); l.push({ d: dayOf(), who: who || '?', said: String(you || '(no question: from a button or a greeting)').slice(0, 200), reply: lines.join(' ').slice(0, 400), miss: 0 }); if (l.length > 300) l.splice(0, l.length - 300); r = l[l.length - 1]; li = l.length - 1; }
    r.hl = [...new Set([...(r.hl || []), ...hl])]; r.reply = lines.join(' ').slice(0, 600); S.stats.hlMarked = (S.stats.hlMarked || 0) + hl.length; return hl.length; };
  b.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault();
    if (!on) { on = true; wrap(); b.classList.add('pri'); count(); X.toast?.('Tap the words that need an answer. Tap Done when finished.', 'quest'); return; }
    on = false; b.classList.remove('pri'); const n = save(); saved = saved || n > 0; b.textContent = n ? 'Highlighted' : 'Highlight'; if (n) X.toast?.(`${n} marked. They are in the talk log, under Highlighted.`, 'quest'); });
  // closing the window or moving on with words still marked keeps them
  const mo = new MutationObserver(() => { if (!document.body.contains(card)) { mo.disconnect(); if (on) save(); } }); mo.observe(document.body, { childList: true, subtree: true });
};
// the log card shows them first, and the copied text carries them
X.hlRows = () => LOG().filter(r => r.hl?.length);
X.hlText = r => r.hl?.length ? ` | HIGHLIGHT: ${r.hl.join('; ')}` : '';
X.hlHtml = r => r.hl?.length ? `<div style="margin-top:3px">${r.hl.map(h => `<span style="${YEL};margin-right:6px;font-size:13px">${esc(h)}</span>`).join('')}</div>` : '';
