// How Constantinople's things look as they change: the color over each house, dry pipes, young mulberries, races, and the old wall.
import { stage, lifeOf } from './rome-view.js';
const lookOf = G => G.S.look || G.place.look || '', dry = (G, b, d) => b.done >= 1 && (d.tank ? !b.fed || G.S.wat <= .5 : d.drink && !b.on) ? '1' : '';
export { stage };
export function key(G, b) {
  const d = G.def(b), m = d.model || b.k; if (b.k === 'field') return ['field', stage(G, b)]; if (b.k === 'home') return ['home', b.lv, `${lookOf(G)}~${b.id % 3}~~${b.lv ? b.c || 0 : 0}`]; if (d.coll) return null; const q = dry(G, b, d), w = q ? '~0~1' : ''; if (d.stages) { const s = b.stage + (b.done >= 1 ? 1 : 0); return [m, s, s > 3 && q ? w : null]; }
  return [m, d.god ? b.god || 0 : d.faith ? b.faith || 0 : d.color ? b.col || 1 : b.k === 'mulb' ? (b.gr >= 1 ? 1 : 0) : 0, (lookOf(G) + w) || null];
}
export const showing = (G, b) => { const l = G.S.last; if (!l || !(l.u > G.S.t) || b.done < 1) return false; if (l.at === 'church') return b.k === 'church' && b === G.S.b.find(q => q.k === 'church' && q.done >= 1 && q.w); return G.S.works.hippo === 'done' ? b.k === 'hippo' : b.k === 'course'; };
const racing = (G, b) => showing(G, b) && !!G.S.last.c;
export const sig = (G, b) => b.k === 'field' ? stage(G, b) : (b.c || 0) + ',' + (b.god || 0) + ',' + (b.faith || 0) + ',' + (b.col || 0) + (b.k === 'mulb' && b.gr >= 1 ? 'g' : '') + dry(G, b, G.def(b)) + (showing(G, b) ? 's' + G.S.last.id : '');
export const worn = (G, b) => { if (b.k !== 'home') return null; const t = 1 + (b.id * 37 % 11 - 5) * .010, u = 1 + (b.id * 53 % 7 - 3) * .007; return [t, t, t * u]; };
export const extra = (G, b) => showing(G, b) ? [['c_' + b.k, 0]] : null;
export const ship = G => G.S.sea?.length ? 'dromond' : 'lighter';
// the old land wall with its towers and gates, and the old aqueduct
export function tile(G, i) {
  if (!G.arc[i]) return []; const n = G.n, y = i / n | 0; if (G.wall[i]) { if (G.gate[i]) return [['gate']]; const near = G.gate[i + n] || G.gate[i - n]; return y % 5 === 2 && !near ? [['tower', y % 2]] : [['wall']]; } const A = G.L.aqua; return i === A[A.length - 1] ? [['aquaend']] : [['aqua']];
}
export const life = lifeOf({ course: [-.28, .92, [.24, .34, .44, .54], .52], hippo: [-.30, 1.10, [.28, .40, .52, .64], .70] }, racing);
