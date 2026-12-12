// Wayfarer: errors are written into the save (Build 13.1). Rod saw an error while hunting wolves that could not be
// reproduced from here. From now on any error is kept (the last 20: message, where in the code, what was happening),
// it travels with the save to his gist, so "check the log" finds it, and a short notice says it was noted.
import { G, S, X } from './core.js';
const keep = (msg, where, stack, quiet = false) => { try { if (!S) return; const L = S.errLog = S.errLog || []; const k = msg + '|' + where; const old = L.find(r => r.k === k); if (old) { old.n++; old.t = Date.now(); return; }
  L.push({ k, msg: String(msg).slice(0, 200), where: String(where || '').slice(0, 160), stack: String(stack || '').slice(0, 600), t: Date.now(), clock: S.clock, cell: G.cell?.id || null, menu: G.menu || null, track: S.track || null, n: 1 }); if (L.length > 20) L.splice(0, L.length - 20);
  if (!quiet) X.toast?.('Something went wrong. It has been noted in your save, so Claude can see it if you say "check the log".', 'warn'); } catch (e) { /* never let the log itself break the game */ } };
window.addEventListener('error', ev => keep(ev.message, `${(ev.filename || '').split('/').pop()}:${ev.lineno}:${ev.colno}`, ev.error?.stack));
window.addEventListener('unhandledrejection', ev => keep(ev.reason?.message || String(ev.reason), 'promise', ev.reason?.stack));
X.errLogTest = { keep };
