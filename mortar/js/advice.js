// What would help the city most right now, in one sentence with a button. The first steps of an age come first. After them, and sooner when food runs low, it looks at what is missing.
import { fmt } from './util.js';

// food: buildings that feed people, and how many each of them feeds. work: trades that give work, one for so many people. learn: ideas that bring more food
// grain that comes in by itself, and what wharves and freight yards bring
const brought = G => 11 + .32 * G.pop + G.S.b.reduce((s, b) => s + (b.cg === 'grain' ? 110 * (G.def(b).imp || 1) : 0), 0);
const ADV = {
  caves: { food: [['lodge', 16, .4], ['gather', 8, .4], ['garden', 11, 1], ['fish', 6, .15]], learn: ['seed', 'drying'], work: [['wood', 14], ['hide', 40], ['pit', 45], ['rope', 50], ['knap', 50]] },
  sumer: { food: [['field', 16, .85], ['landing', 9, .3], ['grove', 11, .2]], work: [['brew', 40], ['pot', 45], ['reed', 30], ['clay', 45], ['bricks', 45], ['fold', 55], ['weave', 60], ['bake', 70]] },
  rome: { food: [['field', 20, .7], ['dock', 9, .3], ['garden', 4, .1]], work: [['bake', 60], ['pot', 60], ['grove', 60], ['vines', 60], ['fold', 70], ['weave', 75], ['wood', 80], ['brick', 90], ['quarry', 100], ['smith', 120]] },
  const: { food: [['field', 24, .7], ['dock', 17, .4], ['garden', 8, .2]], work: [['bake', 60], ['salt', 70], ['pot', 70], ['vines', 70], ['fold', 70], ['wood', 80], ['brick', 90], ['quarry', 100], ['smith', 120]] },
  cordoba: { food: [['field', 25, .7], ['garden', 10, .4]], work: [['bake', 60], ['olives', 60], ['pot', 70], ['vines', 80], ['fold', 70], ['smith', 90], ['wood', 80], ['brick', 90], ['quarry', 100]] },
  eliz: { food: [['field', 25, .7], ['pasture', 9, .25], ['fishers', 9, .25]], work: [['bake', 60], ['sheep', 60], ['brew', 65], ['weave', 70], ['smith', 90], ['wood', 80], ['brick', 90], ['quarry', 100]] },
  mills: { food: [['spuds', 26, .8], ['cows', 14, .3], ['field', 20, .3]], work: [['cott', 22], ['jenny', 24], ['bake', 80], ['brew', 90], ['pit', 90], ['quarry', 110], ['brick', 110]] },
  vict: { base: brought, food: [['cows', 15, .3], ['fishm', 34, .4], ['meatm', 30, .4], ['wharf', 110]], work: [['tailor', 40], ['foundry', 60], ['bake', 80], ['brew', 90], ['soap', 90], ['match', 160]] },
  d20: { base: brought, first: { power: 'powerst' }, food: [['dairy', 26, .5], ['yards', 80, .5], ['wharf', 110]], work: [['sew', 60], ['bake', 80], ['brew', 90], ['parlor', 120], ['movie', 150], ['candy', 200]] }
};
const low = s => s[0].toLowerCase() + s.slice(1), many = n => /(s|men)$/.test(n) && !/(ss|us|works)$/.test(n), one = n => many(n) ? low(n) : (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + low(n), more = n => many(n) ? 'more ' + low(n) : 'another ' + low(n);
const count = (G, k) => G.S.b.filter(b => b.k === k && !b.ruin).length, makers = (G, g) => Object.keys(G.A.b).filter(k => { const d = G.A.b[k]; return !G.open(k) && [d.make, d.gather, d.chop, d.crop].some(m => m?.out && g in m.out); });

// whether a trade would have something to work with
const fed = (G, k) => Object.entries(G.A.b[k].make?.in || {}).every(([g, q]) => (q[1] || 0) > G.sl.goods || g === '*raw' || (G.S.g[g] || 0) >= (q[0] ?? q) * 6 || makers(G, g).some(m => count(G, m)));

// the first steps that are still open, in their order
const steps = G => G.year > 4 && G.S.t > 96 ? [] : (G.A.hints || []).filter(q => !G.S.c['h:' + q.id] && !(q.when && !q.when(G)) && !q.ok(G));

// money that should stay in the box: a city that buys its coal and grain freezes when it cannot pay for them
const spare = G => ADV[G.A.id]?.base ? 20 + G.S.pop * .35 : 4;

// building k would help. If something is short for it, say what, or who could make more of it
function build(G, k, id, t, deep = 0) {
  if (!G.A.b[k] && k !== 'home' || G.open(k)) return null; const c = G.bcost(k), S = G.S, A = G.A; if (G.afford(c) && S.m - (c.m || 0) >= spare(G)) return { id, t, go: 'build:' + k, k };
  for (const g in c.g) {
    const has = Math.floor(S.g[g] || 0), n = Math.ceil(c.g[g]); if (has >= n) continue; const m = makers(G, g)[0], N = A.goods[g].n, q = m ? count(G, m) : 0;
    if (m && m !== k && q < 1 + S.pop / 60 && deep < 3) return build(G, m, 'mk:' + g, `${N} is short, and ${low(A.b[k]?.n || 'more homes')} cannot be built without it. Build ${q ? more(A.b[m].n) : one(A.b[m].n)}.`, deep + 1);
    if (!m && A.cargo?.[g] && !S.b.some(b => b.cg === g)) return { id: 'get:' + g, t: `${N} is short, and nobody here makes it. Let one of the wharves bring some.`, go: 'find:wharf', g }; if (!m && !A.cargo?.[g] && (A.bands || []).some(b => b.sell && g in b.sell)) return { id: 'get:' + g, t: `${N} is short, and nobody here makes it. You have to trade for it.`, go: 'bands', b: 'Trade', g };
    return { id, t: `${t} It takes ${n} ${low(N)}, and there is ${has}.`, go: 'build:' + k, k, wait: 1 };
  }
  return { id, t: `${t} It costs ${Math.ceil(c.m)} ${low(A.money)}.`, go: 'build:' + k, k, wait: 1 };
}

export function advise(G, S = G.S) {
  const A = G.A, V = ADV[A.id] || {}, pop = Math.floor(S.pop), hs = G.homes(), n = hs.length, room = S.b.reduce((s, b) => s + (G.def(b).home && !b.ruin ? G.hcap(b) : 0), 0), days = Math.floor(G.days()), B = (k, id, t) => build(G, k, id, t), name = k => A.b[k].n, L = [];
  const add = a => { if (a && !(S.c['a:' + a.id] > S.t)) L.push(a); return a; };
  // food for everybody who lives here
  let thin = false; { const F = (V.food || []).filter(([k]) => A.b[k] && !G.open(k)), feed = (V.base?.(G) || 0) + F.reduce((s, [k, q]) => s + (V.base && k === 'wharf' ? 0 : count(G, k) * q), 0), falls = days < 8 && (S.net || 0) < 0, less = feed < pop * 1.08 && days < 34 && (!V.base || (S.net || 0) < -.01 * pop); thin = F.length > 0 && less && feed < pop || falls;
    if (F.length && (less || falls)) { const w = falls ? `Food for ${days} ${days === 1 ? 'day' : 'days'} is left.` : `What ${V.base ? 'comes in' : 'you grow and catch'} feeds about ${fmt(Math.round(feed))} people, and ${fmt(pop)} live here.`, [k] = F.find(([k, q, m = 1]) => count(G, k) * q < pop * m) || F.find(([k, q, m = 1]) => count(G, k) * q < pop * m * 1.7) || [], idea = (V.learn || []).find(i => !G.idea(i)); if (k) add(B(k, 'food', `${w} Build ${count(G, k) ? more(name(k)) : one(name(k))}.`)); else if (falls && idea) add({ id: 'food', t: `${w} There is no more to be found close by. Work out "${A.ideas[idea].n}".`, go: 'ideas', b: 'Ideas' }); } }
  // a roof for everybody
  if (pop > room - Math.max(2, room * .03) && S.mood > 38 && !thin) add(B('home', 'room', S.homeless > 1 ? `${Math.round(S.homeless)} people have no home. Build more homes.` : 'Every home is full. Build more homes.'));
  // what most homes are missing, the plainest things first
  for (const k in A.needs) { if (k === 'work' || S.b.some(b => b.done < 1 && [G.def(b).serve, G.def(b).serve2].flat().includes(k))) continue; const l = hs.filter(b => !b.has?.[k] && ((A.homes[b.lv]?.need || []).includes(k) || (A.homes[b.lv + 1]?.need || []).includes(k))); if (l.length < Math.max(3, n * .22)) continue; const f = V.first?.[k], q = f && !count(G, f) ? f : Object.keys(A.b).filter(q => [A.b[q].serve, A.b[q].serve2].flat().includes(k) && !G.open(q)).sort((a, b) => (A.b[a].m || 0) - (A.b[b].m || 0))[0]; if (q && add(B(q, 'need:' + k, `${l.length} homes have no ${low(name(q))} near them. Build ${many(name(q)) ? 'them' : 'one'} close by.`))) break; }
  // work
  if (V.work) { const ad = G.adults(), j = Math.min((G.jobs || 0) + S.b.reduce((s, b) => s + (b.done < 1 && b.k !== 'home' ? G.def(b).wk || 0 : 0), 0), ad); if (j < ad * ('work' in A.needs ? .86 : .8)) { const W = V.work.filter(([k, q]) => A.b[k] && !G.open(k) && fed(G, k) && count(G, k) * q < pop * 1.3).sort((a, b) => count(G, a[0]) * a[1] - count(G, b[0]) * b[1]); let x = null; for (const [k] of W) { const y = B(k, 'work', `${fmt(ad)} people could work, and there is work for ${fmt(j)}. Build ${count(G, k) ? more(name(k)) : one(name(k))}.`); x ||= y; if (y && !y.wait) { x = y; break; } } add(x); } }
  // homes that could be better
  { const l = hs.filter(b => { if (b.done < 1) return false; const u = G.nextUp(b); return u && !u.why && G.afford(u.cost) && S.m - (u.cost.m || 0) >= spare(G); }); if (l.length >= Math.max(2, n * .08)) add({ id: 'up', t: `${l.length} homes can be improved now. Better homes hold more people and pay more.`, go: l.length > 4 ? 'tool:up' : 'find:home', b: l.length > 4 ? 'Improve them' : 'Show me one' }); }
  if (!S.focus && Object.keys(A.ideas).some(k => G.ready(k))) add({ id: 'idea', t: 'Nobody is working on an idea. Choose one.', go: 'ideas', b: 'Choose' });
  return L.find(a => !a.wait) || L[0] || null;
}
// what the box on the screen shows: food before everything else, then the first steps, then advice. A step that cannot be paid for yet, or that has been there for a while, makes room for advice
export function next(G) {
  const S = G.S, a = advise(G); if (a && a.id === 'food' && !a.wait && G.days() < 12 && (S.net || 0) < 0) return a; let wait = null, old = null;
  for (const h of steps(G)) {
    const t0 = S.c['s:' + h.id] ??= +S.t.toFixed(2), stale = S.t - t0 > 14, [w, k] = (h.go || '').split(':'); if (w !== 'build' || !G.A.b[k] && k !== 'home' || G.A.b[k]?.tool || k === 'path') { if (!stale) return h; old ||= h; continue; }
    const x = build(G, k, h.id, h.t); if (!x) { if (!stale) return h; old ||= h; continue; } if (S.c['a:' + x.id] > S.t) continue; if (x.wait) wait ||= x.id === h.id ? { ...h, t: x.t } : x; else if (x.id !== h.id) return x; else if (stale) old ||= h; else return h;
  }
  return a && !a.wait ? a : old || wait || a;
}
export { ADV };
