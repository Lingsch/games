// Wayfarer: Hardy, an optional setting (System, off by default). You get hungry (fully, over about two days), tired
// (over about forty waking hours) and cold (out of doors at night, in the rain, away from a fire). Hungry shrinks your
// stamina, tired your magicka and how fast it comes back, and cold stops your health mending; freezing hurts, though
// never past a quarter of your health. Food, sleep and a fire put them right. Nothing here is fatal on its own.
import { G, S, X, on, hourOf } from './core.js';
import * as R from './rules.js';

const N = () => S.need || (S.need = { food: 0, rest: 0, cold: 0 });
X.needK = k => { if (!S.hardy) return 1; const n = N();
  if (k === 'st') return 1 - Math.max(0, n.food - 50) / 200;
  if (k === 'mp') return 1 - Math.max(0, n.rest - 50) / 200;
  if (k === 'mpr') return 1 - Math.max(0, n.rest - 40) / 90;
  if (k === 'hpr') return n.cold > 60 ? 0 : 1; return 1; };
const WORDS = { food: [[50, 'Hungry'], [80, 'Starving']], rest: [[50, 'Tired'], [80, 'Exhausted']], cold: [[50, 'Cold'], [80, 'Freezing']] };
const SAY = { food: ['You are getting hungry.', 'You are starving. Eat something.'], rest: ['You are getting tired.', 'You can hardly keep your eyes open. You must find a bed.'], cold: ['You are cold. A fire would help, or a roof.', 'You are freezing. Get to a fire.'] };
const lvl = (k, v) => v >= 80 ? 2 : v >= 50 ? 1 : 0;
X.needChips = () => { if (!S.hardy) return ''; const n = N(); let h = ''; for (const k in WORDS) { const l = lvl(k, n[k]); if (l) h += `<span class="bad">${WORDS[k][l - 1][1]}</span>`; } return h; };
X.ate = d => { if (!S.hardy) return; const n = N(); n.food = Math.max(0, n.food - Math.min(45, 10 + (d.val || 2) * 2)); };
let world, last = null, said = { food: 0, rest: 0, cold: 0 };
function warm() { const c = G.cell, p = G.player; if (!c.outdoor) return true; return (c.fires || []).some(f => Math.hypot(f.x - p.x, f.z - p.z) < 6); }
function tick(dt) {
  if (world !== S.world) { world = S.world; last = S.clock; said = { food: 0, rest: 0, cold: 0 }; }
  if (!S.hardy || !G.player || !S.world) { last = S.clock; return; } const p = G.player, n = N(), dm = S.clock - (last ?? S.clock); last = S.clock; if (dm <= 0 || dm > 120) return;
  n.food = Math.min(100, n.food + dm * 100 / 2880); n.rest = Math.min(100, n.rest + dm * 100 / 2400);
  const h = hourOf(), night = h < 6 || h >= 20, tgt = warm() ? 0 : (night ? 62 : 12) + (X.wetNow?.() || 0) * 40 + (p.swim ? 30 : 0);
  n.cold = Math.min(100, n.cold + (tgt - n.cold) * Math.min(1, dm * (tgt > n.cold ? .03 : .12)));
  if (n.cold > 85 && p.hp > R.maxHp() * .25) p.hp = Math.max(R.maxHp() * .25, p.hp - dt * .5);
  for (const k in said) { const l = lvl(k, n[k]); if (l > said[k]) X.toast?.(SAY[k][l - 1], 'warn'); said[k] = l; }
}
on('time', (hours, sleeping) => { if (!S.hardy) return; const n = N(); n.food = Math.min(100, n.food + hours * 60 * 100 / 2880); n.rest = sleeping ? Math.max(0, n.rest - hours * 14) : Math.min(100, n.rest + hours * 60 * 100 / 2400); if (sleeping || !G.cell?.outdoor) n.cold = 0; last = S.clock; });
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.hardyTest = { N, tick };
