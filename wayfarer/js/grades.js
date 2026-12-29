// Wayfarer: how well a thing is made. Weapons, shields and armour come in four grades: plain, Fine (+12%), Superb (+25%)
// and Masterwork (+40%), worth more in proportion. Something you make at the anvil or the tanning rack may come out
// better than plain, more often the further your skill is past what the recipe needs. And at the same benches you can
// improve what you already have, one grade at a time: it takes skill, and materials. A graded thing is its own item
// ('w_sword_iron+2'), made on first sight from the plain one, so saves, chests and shops need nothing new.
import { S, X } from './core.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';

export const GRADES = [null, ['Fine', .12, 1.5], ['Superb', .25, 2.2], ['Masterwork', .4, 3.2]];
export const gradeOf = id => +(String(id).match(/\+([123])$/)?.[1] || 0);
export const baseOf = id => String(id).replace(/\+[123]$/, '');
const gradable = d => d && (d.type === 'weapon' || d.type === 'armor' || d.type === 'shield') && !d.unique && !d.tool && d.wtype !== 'staff';
export function variant(id) {
  if (ITEMS[id]) return id; const g = gradeOf(id), b = ITEMS[baseOf(id)]; if (!g || !gradable(b)) return null; const [n, k, v] = GRADES[g];
  ITEMS[id] = { ...b, id, name: `${n} ${b.name}`, val: Math.round(b.val * v), grade: g, base: baseOf(id), ...(b.dmg ? { dmg: Math.round(b.dmg * (1 + k) * 10) / 10 } : {}), ...(b.ar ? { ar: Math.round(b.ar * (1 + k) * 10) / 10 } : {}) };
  return id;
}
X.gradeScan = () => { const t = JSON.stringify(S); for (const m of t.matchAll(/"([a-z][a-z0-9_]*\+[123])"/g)) variant(m[1]); };
X.gradeScan();
// what comes off the bench
X.craftGrade = r => { const id = r.out[0], d = ITEMS[id]; if (!gradable(d) || (r.st !== 'smith' && r.st !== 'tan')) return id; const sk = R.STATION_SKILL[r.st], m = R.sk(sk) - r.lv + (X.craftEase?.(r) || 0), x = Math.random() * 100 - R.luck();
  const g = m >= 70 && x < 18 + (R.hasPerk(sk, 4) ? 12 : 0) ? 3 : m >= 40 && x < 35 ? 2 : m >= 15 && x < 55 ? 1 : 0; if (g) { variant(id + '+' + g); X.toast?.(`It comes out ${GRADES[g][0].toLowerCase()}.`, 'skill'); } return g ? id + '+' + g : id; };
// improving: which bench, what it costs
const METAL = { iron: 'g_iron', steel: 'g_steel', silver: 'g_silver', kiln: 'g_kiln', rusty: 'g_iron', bark: 'm_wood', lamp: 'g_iron' };
const leathery = d => d.type === 'armor' ? !(d.cls === 'heavy' || d.cls === 'medium') : d.type === 'shield' ? d.cls === 'light' : false;
export function improveCost(id, st) {
  const d = ITEMS[id], g = gradeOf(id); if (!gradable(d) || g >= 3) return null; const tan = leathery(d); if ((st === 'tan') !== tan) return null;
  const mk = d.mat || (String(baseOf(id)).match(/_(iron|steel|silver|kiln|rusty|bark)$/)?.[1]) || 'iron', mat = tan ? (d.cls === 'cloth' || d.cls === 'robe' ? 'm_cloth' : 'm_leather') : METAL[mk] || 'g_iron';
  const deft = !tan && R.hasPerk('smith', 2); return { to: baseOf(id) + '+' + (g + 1), mat, n: deft ? Math.ceil((g + 1) / 2) : g + 1, need: 20 + g * 25 - (deft ? 15 : 0), sk: tan ? 'leather' : 'smith' };
}
export function improve(id, st) {
  const c = improveCost(id, st); if (!c || R.sk(c.sk) < c.need || R.itemCount(c.mat) < c.n || R.itemCount(id) < 1) return false;
  const pair = S.eq.weapon === id && S.eq.left === id && R.itemCount(id) === 2;
  const slot = pair ? 'left' : Object.keys(S.eq).find(k => S.eq[k] === id);
  R.removeItem(c.mat, c.n); const origins = R.takeItem(id); variant(c.to); R.addItem(c.to, 1, origins); R.moveRunes(id, c.to);
  if (slot && (pair || !R.itemCount(id))) { S.eq[slot] = c.to; X.regear?.(); } R.gain(c.sk, 10 + c.n * 4); X.sfx?.(c.sk === 'smith' ? 'anvil' : 'craft'); return c.to;
}
X.improveRows = (st, row, icon) => { const ids = [...new Set(S.inv.map(i => i.id))].filter(id => improveCost(id, st)); if (!ids.length) return '';
  return `<p style="margin:12px 0 4px"><b>Improve</b> <span class="dim">· one grade at a time</span></p><div class="rows">${ids.map(id => { const c = improveCost(id, st), ok = R.sk(c.sk) >= c.need && R.itemCount(c.mat) >= c.n;
    return row(icon(id), `${ITEMS[id].name}${Object.values(S.eq).includes(id) ? ' (worn)' : ''}`, ok ? 'improve' : R.sk(c.sk) < c.need ? `needs ${c.need}` : '', { a: 'imp', id, off: !ok, sub: `to ${GRADES[gradeOf(c.to)][0]} · ${ITEMS[c.mat].name} ${R.itemCount(c.mat)}/${c.n}` }); }).join('')}</div>`; };
X.improve = improve; X.gradeVariant = variant;
X.gradeTest = { variant, improve, improveCost, gradeOf };
