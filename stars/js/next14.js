// Stars Beneath, Build 14: where the story goes next. When you are ready for a new world a letter comes to the ship, and it waits at the helm
// until you read it. The star map shows where somebody has something to say to you.
import { S, X, chat } from './core.js';
import { QUESTS } from './data.js';
import * as Game from './game.js';
import * as UI from './ui.js';
import { SYSTEMS, openStarMap } from './ship1.js';
const mine = s => !s.path || s.path === X.path(), got = () => (S.ext.sig = S.ext.sig || {});
const from = s => s.by ? s.by[X.path()] : [s.from, s.text];
export const waiting = () => Object.entries(X.signals || {}).filter(([z, s]) => mine(s) && (S.hero?.lvl || 1) >= s.lvl - (s.early ?? 0) && (!s.when || s.when()) && from(s));
// a new one: say so once, wherever you are, and once more when you step aboard
let t = 0; X.tick.push(dt => { if ((t -= dt) > 0 || !S.hero || !S.ext || S.zone === 'board') return; t = 2; for (const [z, s] of waiting()) { const g = got(); if (g[z]) continue; g[z] = 1; const [who] = from(s); chat('sys', null, `A letter has come for you: ${who}. It is waiting at the helm of your ship.`); UI.toast?.('A letter is waiting at the helm.'); Game.save(); break; } });
X.zone.push(zone => { if (zone !== 'ship') return; const n = waiting().filter(([z]) => got()[z] === 1); if (n.length) setTimeout(() => chat('sys', null, n.length === 1 ? 'A small light is blinking on the helm. There is a letter for you.' : `A small light is blinking on the helm. There are ${n.length} letters for you.`), 900); });
export function openLetters() { let open = waiting().find(([z]) => got()[z] === 1)?.[0] || null;
  UI.openSheet('Letters', body => { const L = waiting().reverse(); body.innerHTML = ''; if (!L.length) { body.innerHTML = '<p class="dim">There is nothing here yet.</p>'; return; }
    for (const [z, s] of L) { const [who, text] = from(s), g = got(), fresh = g[z] !== 2, c = document.createElement('div'); c.className = 'card'; c.style.cssText = 'margin:6px 0;text-align:left'; c.innerHTML = `<b>${who}</b>${fresh ? ' <span style="color:#ffd34d">new</span>' : ''}<br><small class="dim">${s.name}</small>`;
      if (open === z) { g[z] = 2; const d = document.createElement('div'); d.innerHTML = text.map(p => `<p style="margin:8px 0 0">${p}</p>`).join(''); c.appendChild(d); const b = document.createElement('button'); b.className = 'pri'; b.style.cssText = 'width:100%;margin-top:10px'; b.textContent = 'Open the star map'; b.onclick = ev => { ev.stopPropagation(); UI.closeSheet(); openStarMap(); }; c.appendChild(b); }
      c.onclick = () => { open = open === z ? null : z; UI.refreshSheet(); }; body.appendChild(c); } Game.save(); }); }
X.talk.push((k, n, api) => { if (k !== 'helm' || !waiting().length) return null; const f = waiting().filter(([z]) => got()[z] !== 2).length; return [[f ? `▸ Read your letters. (${f} new)` : '▸ Read your letters again.', () => { api.close(); openLetters(); }, 'hl']]; });
// what waits for you on another world: '?' something to hand in there, '!' a story, '·' other work
X.starMark = k => { const z = SYSTEMS[k]?.zone, h = S.hero; if (!z || !h) return null; let m = null; for (const q of QUESTS) { if (q.zone !== z || q.job) continue; const s = Game.questState(q); if (s === 'done') return '?'; if (s === 'open' && q.lvl <= h.lvl + (q.story ? 2 : 1)) m = q.story ? '!' : m || '·'; } return m; };

// where everything hangs on the star map, so that no two names lie over each other
const POS = { halfway: [282, 190], vigil: [525, 262], ossuary: [500, 66], nighthold: [398, 130], hulrouhn: [285, 78], tally: [398, 34], sarn: [528, 164], moon: [66, 300], sunder: [176, 236], skerry: [78, 150], kettle: [196, 330], raft: [372, 320], core1: [506, 338], core2: [120, 46],
  cairn: [70, 66], highwater: [140, 158], aurelis: [404, 304], solenne: [236, 326], cinder: [66, 56], hollow: [172, 112], thole: [172, 296], mourne: [66, 216], vaul: [336, 330] };
for (const k in POS) if (SYSTEMS[k]) { SYSTEMS[k].x = POS[k][0] / 600; SYSTEMS[k].y = POS[k][1] / 380; }
