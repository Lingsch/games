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
  vict: { base: brought, desk: ['office', 'post', 'lib', 'bank'], food: [['cows', 15, .3], ['fishm', 34, .4], ['meatm', 30, .4], ['wharf', 110]], work: [['tailor', 40], ['foundry', 60], ['bake', 80], ['brew', 90], ['soap', 90], ['match', 160], ['dock', 150]] },
  d20: { base: brought, desk: ['office', 'lib', 'press', 'bank'], first: { power: 'powerst' }, food: [['dairy', 26, .5], ['yards', 80, .5], ['wharf', 110]], work: [['sew', 60], ['bake', 80], ['brew', 90], ['parlor', 120], ['movie', 150], ['candy', 200], ['yards', 260], ['steelm', 320]] },
  d30: { base: brought, desk: ['office', 'lib', 'press', 'bank'], port: 'pier', first: { power: 'powerst', ale: 'lunch' }, food: [['dairy', 26, .5], ['truckf', 20, .4], ['fishw', 22, .4], ['pier', 110]], work: [['sew', 90], ['bake', 90], ['cement', 170], ['movie', 160], ['roast', 260], ['cann', 320], ['steelm', 700], ['dance', 700]] },
  d40: { base: brought, desk: ['office', 'lib', 'press', 'bank'], port: 'wharf', first: { power: 'powerst', ale: 'pub' }, food: [['allot', 9, .3], ['dairy', 26, .5], ['fishm', 24, .4], ['pigc', 24, .4], ['wharf', 110]], work: [['bake', 90], ['sew', 90], ['arch', 110], ['brickw', 170], ['cinema', 170], ['salv', 240], ['partsf', 420], ['steelm', 700], ['palais', 600]] },
  d50: { base: brought, desk: ['office', 'bank', 'recs', 'lib'], port: 'freight', first: { power: 'powerst' }, buys: ['steel', 'alu', 'glass'], food: [['dairy', 22, .5], ['truckf', 16, .3], ['grove', 17, .2], ['freight', 110]], work: [['bake', 90], ['sew', 110], ['derr', 130], ['movie', 170], ['cement', 220], ['toyf', 300], ['studio', 700], ['aero', 800], ['steelm', 1800]] },
  d60: { base: brought, desk: ['office', 'bank', 'lib', 'tower'], port: 'freight', first: { power: 'powerst' }, buys: ['steel', 'alu', 'glass', 'coffee'], food: [['dairy', 22, .4], ['truckf', 16, .3], ['rice', 24, .3], ['shrimpb', 20, .2], ['freight', 110]], work: [['bake', 90], ['sew', 110], ['derr', 150], ['movie', 170], ['cement', 220], ['roast6', 420], ['refin', 700], ['acf', 900], ['toolw', 1000], ['petro', 1100], ['elecf', 1300], ['steelm', 1800]] },
  d70: { base: brought, desk: ['office', 'bank', 'lib', 'press'], port: 'pier', first: { power: 'powerst' }, buys: ['steel', 'glass', 'coffee', 'cloth', 'oil'], food: [['truckf', 16, .3], ['dairy', 22, .4], ['fishm7', 24, .3], ['pier', 110]], work: [['sew', 70], ['bake', 90], ['cement', 200], ['movie', 180], ['toy7', 260], ['print7', 360], ['roast7', 460], ['brew7', 640], ['deli7', 520], ['vinyl7', 900]],
    own: (G, add, B) => { const S = G.S, d = G.dueS7(), bad = G.homes().filter(b => !b.shell && G.condOf(b) > 1).length, n = count(G, 'sanit7'); if (d > S.m) add({ id: 'due', t: `${fmt(Math.ceil(d))} dollars have to be paid back within six days, and there are ${fmt(Math.floor(S.m))}. Look at the notes.`, go: 'city:paper', b: 'Look' }); if ((S.tr7 || 0) > .34 && !S.b.some(b => b.k === 'sanit7' && b.done < 1)) add(B('sanit7', 'trash', `Black bags are lying on the sidewalks. Build ${n ? 'another' : 'a'} trash garage.`)); if (bad > Math.max(3, G.homes().length * .2)) add({ id: 'cond', t: `${bad} homes are falling apart. Look at the rule for rents, or have the worst ones repaired.`, go: 'city:houses', b: 'Look' }); } },
  d80: { base: brought, desk: ['office', 'bank', 'lib', 'press'], port: 'pier', first: { power: 'powerst', ale: 'soba8' }, buys: ['steel', 'glass', 'coffee', 'cloth', 'oil', 'alu', 'resin'], food: [['radis8', 14, .3], ['dairy', 22, .4], ['fishm8', 24, .3], ['pier', 110]], work: [['sew', 70], ['izak8', 100], ['bake', 110], ['cement', 200], ['asm8', 240], ['movie', 260], ['toy8', 340], ['print8', 420], ['noodl8', 480], ['shote8', 520], ['brew8', 800], ['steel8', 900]],
    own: (G, add, B) => { const S = G.S, hs = G.homes(), over = G.over8 || 0, L = (S.ele || []).length, st = count(G, 'elst'), dear = hs.filter(b => (b.dr8 || 0) > .25 && !b.md).length; if (over > 10) add({ id: 'due', t: `The bank wants ${fmt(Math.round(over))} million yen back. Sell a lot, or pay back what you can.`, go: 'city:land', b: 'Look' }); if (S.pop > 130 && L < 4 && !st) add({ id: 'track', t: 'People can only work where they can get to. Draw tracks from the homes to the works, and put a station beside them at each end.', go: 'build:el', b: 'Draw tracks' }); else if (L > 3 && st < 2) add(B('elst', 'stat', st ? 'One station alone is no use. Put a second one beside the same tracks.' : 'Now the tracks need two stations, one at each end.')); else if (G.trainOn() && S.late8 > 45) add({ id: 'late', t: `The trains are ${Math.round(S.late8)} seconds late. Look at why.`, go: 'city:trains', b: 'Look' }); if (G.labs8().length && !S.res8 && G.list8().length) add({ id: 'invent', t: 'The laboratory has nothing to do. Choose what it works on.', go: 'city:things', b: 'Choose' }); if ((S.tr8 || 0) > .34 && !S.b.some(b => b.k === 'sanit8' && b.done < 1)) add(B('sanit8', 'trash', `Bags are lying in the streets, and the crows are up already. Build ${count(G, 'sanit8') ? 'another' : 'a'} trash garage.`)); if (dear > Math.max(4, hs.length * .22)) { if (!G.open('danch8')) add(B('danch8', 'dear', `${dear} homes cost more than people can pay. In a block with a number the rent stays the same.`)); else add({ id: 'dear', t: `${dear} homes cost more than people can pay. Farther out land is cheaper, if a train goes there.`, go: 'city:land', b: 'Look' }); } } }
};
const some = P => /f$/.test(P) ? P.slice(0, -1) + 'ves' : P + 's';
const low = s => s[0].toLowerCase() + s.slice(1), many = n => /(s|men)$/.test(n) && !/(ss|us|works)$/.test(n), one = n => many(n) ? low(n) : (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + low(n), more = n => many(n) ? 'more ' + low(n) : 'another ' + low(n);
const are = N => /s$/.test(N) && !/(ss|us)$/.test(N) ? 'are' : 'is';
const count = (G, k) => G.S.b.filter(b => b.k === k && !b.ruin).length, makers = (G, g) => Object.keys(G.A.b).filter(k => { const d = G.A.b[k]; return !G.open(k) && [d.make, d.gather, d.chop, d.crop].some(m => m?.out && g in m.out); });

// whether a trade would have something to work with
// what a wharf or a freight yard brings
const brings = (G, b) => b.cg || (G.def(b).cargo || [])[0] || (['wharf', 'ship'].includes(G.def(b).fn) ? G.A.fuel || 'coal' : '');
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
    // a small city buys what only a large works can make
    if (m && deep < 3 && ADV[A.id]?.buys?.includes(g) && S.pop < 900 && !S.b.some(b => b.cg === g)) return port(G, g, 'get:' + g, `${N} ${are(N)} short, and ${k === 'home' || !A.b[k] ? 'homes' : one(A.b[k].n)} cannot be built without it.`);
    if (m && m !== k && q < 1 + S.pop / 60 && deep < 3 && !S.b.some(b => b.k === m && b.done < 1)) return build(G, m, 'mk:' + g, `${N} ${are(N)} short, and ${k === 'home' || !A.b[k] ? 'homes' : one(A.b[k].n)} cannot be built without it. Build ${q ? more(A.b[m].n) : one(A.b[m].n)}.`, deep + 1);
    if (!m && A.cargo?.[g] && deep < 3 && !S.b.some(b => b.done < 1 && b.k === (ADV[A.id]?.port || 'wharf')) && !S.b.some(b => b.cg === g)) return port(G, g, 'get:' + g, `${N} ${are(N)} short, and nobody here makes it.`);
    if (!m && !A.cargo?.[g] && (G.bands || A.bands || []).some(b => b.sells && g in b.sells && G.bandOpen(b))) { const mk = A.b[A.w.meet] ? A.w.meet : ''; if (mk && mk !== k && !count(G, mk) && !G.open(mk) && deep < 3) return build(G, mk, 'mk:' + g, `${N} ${are(N)} short, and nobody here makes it. ${one(A.b[mk].n).replace(/^./, q => q.toUpperCase())} would let you trade for it.`, deep + 1); if (!mk || count(G, mk)) return { id: 'get:' + g, t: `${N} ${are(N)} short, and nobody here makes it. You have to trade for it.`, go: 'bands', b: 'Trade', g }; }
    return { id, t: `${t} It takes ${n} ${low(N)}, and you have ${has}.`, go: 'build:' + k, k, wait: 1, lack: g };
  }
  return { id, t: `${t} It costs ${Math.ceil(c.m)} ${low(A.money)}.`, go: 'build:' + k, k, wait: 1 };
}

// a wharf that brings g: a new one if there is money for it, or else one of those that are there, for a while
function port(G, g, id, t) {
  const k = ADV[G.A.id]?.port || 'wharf', N = low(G.A.goods[g].n), P = low(G.A.b[k].n), l = G.S.b.filter(b => b.k === k && b.done >= 1), x = build(G, k, id, `${t} Build ${l.length ? 'another' : 'a'} ${P}, and let it bring ${N}.`, 3); if (x && !x.wait) return { ...x, go: `build:${k}:${g}` };
  if (l.length > (x?.lack ? 0 : 2)) return { id, t: `${t} Let one of the ${some(P)} bring ${N} for a while.`, go: 'find:' + k }; return x;
}

export function advise(G, S = G.S) {
  const A = G.A, V = ADV[A.id] || {}, pop = Math.floor(S.pop), hs = G.homes(), n = hs.length, room = S.b.reduce((s, b) => s + (G.def(b).home && !b.ruin ? G.hcap(b) : 0), 0), days = Math.floor(G.days()), B = (k, id, t) => build(G, k, id, t), name = k => A.b[k].n, L = [];
  const add = a => { if (a && !(S.c['a:' + a.id] > S.t)) L.push(a); return a; };
  // food for everybody who lives here
  let thin = false; { const F = (V.food || []).filter(([k]) => A.b[k] && !G.open(k)), feed = (V.base?.(G) || 0) + (V.base ? 0 : 1.4 * (S.c.landed || 0) / Math.max(24, S.t) / Math.max(.2, G.eats() / Math.max(1, pop))) + F.reduce((s, [k, q]) => s + (V.base && k === 'wharf' ? 0 : count(G, k) * q), 0), falls = days < 8 && (S.net || 0) < 0, less = feed < pop * 1.08 && days < 34 && (V.base ? (S.net || 0) < -.01 * pop : pop < 160 || days < 12 || (S.net || 0) < 0); thin = F.length > 0 && less && feed < pop || falls;
    if (F.length && (less || falls)) { const w = falls ? `Food for ${days} ${days === 1 ? 'day' : 'days'} is left.` : `What ${V.base ? 'comes in' : 'you grow and catch'} feeds about ${fmt(Math.round(feed))} people, and ${fmt(pop)} live here.`, gap = Math.max(less ? pop * 1.08 - feed : 0, falls ? Math.max(pop * .04, -(S.net || 0) / Math.max(.02, G.eats() / Math.max(1, pop))) : 0), C = F.filter(([k, q, m = 1]) => count(G, k) * q < pop * m), D = C.length ? C : F.filter(([k, q, m = 1]) => count(G, k) * q < pop * m * 1.7), [k] = D.find(([, q]) => q * 4 > gap) || D.sort((a, b) => b[1] - a[1])[0] || [], idea = (V.learn || []).find(i => !G.idea(i)); if (k && V.base && k === (V.port || 'wharf')) add(port(G, 'grain', 'food', w)); else if (k) add(B(k, 'food', `${w} Build ${count(G, k) ? more(name(k)) : one(name(k))}.`)); else if (falls && idea) add({ id: 'food', t: `${w} There is no more to be found close by. Work out "${A.ideas[idea].n}".`, go: 'ideas', b: 'Ideas' }); } }
  // what the homes and furnaces burn, in cities that have to buy it
  { const f = A.fuel || 'coal', d = G.burn1 > 0 ? (S.g[f] || 0) / G.burn1 : 99; if (V.base && d < 7 && days > 1) { const on = S.b.some(b => b.done >= 1 && brings(G, b) === f), t = d < 1 ? `${A.goods[f].n} is nearly gone.` : `${A.goods[f].n} for ${Math.floor(d)} ${Math.floor(d) === 1 ? 'day' : 'days'} is left.`; if (!on) add({ id: 'fuel', t: `${t} Let one of the ${V.port === 'freight' ? some(low(A.b.freight.n)) : V.port === 'pier' ? 'piers' : 'wharves'} bring it: tap it, and choose ${low(A.goods[f].n)}.`, go: 'find:' + (V.port || 'wharf') }); else if (d < 3.5) add(port(G, f, 'fuel', t)); } }
  // money, when there is next to none: somebody who would pay for what is there already, a job for one's own hands, goods to sell, or taxes
  { const M = low(A.money), t = S.m < 1.5 ? `There are no ${M} left.` : `There are only ${Math.floor(S.m)} ${M} left.`; if (S.m < (V.base ? 14 + pop * .2 : 7 + pop * .05) && S.t > 4) {
    const q = S.tasks.find(q => !q.gone && q.k === 'deal' && (S.g[q.g] || 0) >= q.q), j = Object.keys(A.jobs || {}).find(k => { const J = A.jobs[k]; return G.jobFree(k) && !(J.idea && !G.idea(J.idea)) && S.b.some(b => (b.k === J.at || b.k === J.alt) && b.done >= 1 && !b.ruin); }), r = Object.values(S.tax), tax = r.reduce((a, b) => a + b, 0) / Math.max(1, r.length);
    if (q) add({ id: 'money', t: `${t} Somebody would pay ${q.pay} for ${q.q} ${low(A.goods[q.g].n)}, and you have that.`, go: 'tab:goals.asks' }); else if (j) add({ id: 'money', t: `${t} Do a job with your own hands. It pays at once.`, go: 'tab:goals.jobs' }); else if (tax < .205 && S.mood > 50) add({ id: 'money', t: `${t} People are content enough to pay a little more in taxes.`, go: 'tab:people.shares' }); } }
  // what only this age has to worry about
  V.own?.(G, add, B);
  // a roof for everybody
  if (pop > room - Math.max(2, room * .03) && S.mood > 38 && !thin) add(B('home', 'room', S.homeless > 1 ? `${Math.round(S.homeless)} people have no home. Build more homes.` : 'Every home is full. Build more homes.'));
  // people in better homes want a desk to work at, and everything else needs hands
  let free = 1e9; if (V.desk && G.clerks !== undefined) {
    const c = G.clerks, ups = A.homes[2].pn || low(A.homes[2].n) + 's', hj = G.handJ || 0, hn = G.handsN || 0; free = G.desksFree(); const k = V.desk.find(k => A.b[k] && !G.open(k)), wish = hs.filter(b => b.lv === 1 && b.done >= 1 && !G.nextUp(b)?.why).length;
    if (k && c > 4 && free < -Math.max(4, c * .18)) add(B(k, 'desk', `${c + free > 0 ? `Only ${fmt(Math.round(c + free))} of the ${fmt(c)} people` : `None of the ${fmt(c)} people`} who live in ${ups} and want to work at a desk can find one. Build ${count(G, k) ? more(name(k)) : one(name(k))}.`)); else if (k && wish >= Math.max(3, n * .25) && free < 6) add(B(k, 'desk', `${wish} homes could become ${ups}. Whoever lives in one wants to work at a desk, so build ${count(G, k) ? more(name(k)) : one(name(k))} first.`));
    if (hj - hn > Math.max(5, hj * .16) && pop > room * .74 && !S.b.some(b => b.k === 'home' && b.done < 1)) add(B('home', 'hands', `There are ${fmt(hj)} places for people who work with their hands, and ${fmt(hn)} people for them. Build more ${low(A.homes[0].n)}s.`));
  }
  // what most homes are missing, the plainest things first
  for (const k in A.needs) { if (k === 'work' || S.b.some(b => (b.done < 1 || G.def(b).wk && !b.w && b.p) && [G.def(b).serve, G.def(b).serve2].flat().includes(k))) continue; const l = hs.filter(b => !b.has?.[k] && ((G.hdef(b)?.need || []).includes(k) || (A.homes[b.lv + 1]?.need || []).includes(k))); if (l.length < Math.max(3, n * .22)) continue; const f = V.first?.[k], q = f && !count(G, f) ? f : Object.keys(A.b).filter(q => [A.b[q].serve, A.b[q].serve2].flat().includes(k) && !G.open(q)).sort((a, b) => (A.b[a].m || 0) - (A.b[b].m || 0))[0]; if (!q) continue; const T = `${l.length} homes have no ${low(name(q))} near them.`, w = G.water1?.(q, l); if (w?.skip) continue; if (w) { if (add(w.k ? B(w.k, 'need:' + k, `${T} ${w.t}`) : { id: 'need:' + k, t: `${T} ${w.t}`, go: w.go, b: w.b })) break; continue; } if (add(B(q, 'need:' + k, `${T} Build ${many(name(q)) ? 'them' : 'one'} close by.`))) break; }
  // work
  if (V.work) { const ad = G.adults(), j = Math.min((G.jobs || 0) + S.b.reduce((s, b) => s + (b.done < 1 && b.k !== 'home' ? G.def(b).wk || 0 : 0), 0), ad); if (j < ad * ('work' in A.needs ? .86 : .8)) { const dark = V.first?.power && !G.open(V.first.power) && !S.b.some(b => b.k === V.first.power), PW = V.first?.power, none = !(G.pwS > 0), thirsty = k => !!PW && !!A.b[k].el && (none ? !G.open(PW) && !S.b.some(b => b.k === PW) : (G.pwU || 0) + A.b[k].el > G.pwS * 1.06), all = V.work.filter(([k]) => A.b[k] && !G.open(k) && fed(G, k) && !(dark && A.b[k].el)), some = all.filter(([k, q]) => count(G, k) * q < pop * 1.3), W = (some.length || j > ad * .75 ? some : all).sort((a, b) => count(G, a[0]) * a[1] - count(G, b[0]) * b[1]); let x = null; const try1 = l => { for (const [k] of l) { const y = B(k, 'work', `${fmt(ad)} people could work, and there is work for ${fmt(j)}. Build ${count(G, k) ? more(name(k)) : one(name(k))}.`); x ||= y; if (y && !y.wait) { x = y; break; } } }; try1(W.filter(([k]) => !thirsty(k))); if (!x && W.length && !G.open(PW) && !S.b.some(b => G.def(b).pw && b.done < 1)) x = B(PW, 'amps', `${fmt(ad)} people could work, and there is work for ${fmt(j)}. ${none ? 'Most works and shops need current first' : 'For more of it the city needs more current first'}. Build ${count(G, PW) ? more(name(PW)) : one(name(PW))}.`); if (!x) try1(W); if (!all.length && dark) x = B(V.first.power, 'work', `${fmt(ad)} people could work, and there is work for ${fmt(j)}. Most shops and halls need current first. Build ${one(name(V.first.power))}.`); add(x); } }
  // homes that could be better
  { let q = Math.floor(free / 7); const l = hs.filter(b => { if (b.done < 1 || b.lv === 1 && q < 1) return false; const u = G.nextUp(b); return u && !u.why && G.afford(u.cost) && S.m - (u.cost.m || 0) >= spare(G) && (b.lv !== 1 || q-- > 0); }); if (l.length >= Math.min(4, Math.max(2, n * .08))) add({ id: 'up', t: `${l.length} homes can be improved now. Better homes hold more people and pay more.`, go: l.length > 4 && !V.desk ? 'tool:up' : 'find:home:' + Math.min(...l.map(b => b.lv)), b: l.length > 4 && !V.desk ? 'Improve them' : 'Show me one' }); }
  if (!S.focus && Object.keys(A.ideas).some(k => G.ready(k))) add({ id: 'idea', t: 'Nobody is working on an idea. Choose one.', go: 'ideas', b: 'Choose' });
  // nothing is missing, and there is money: the next goal
  if (S.m > 80 + pop) { const g = A.goals.find(g => !S.goals[g.id]); if (g && !L.some(a => !a.wait)) { const v = Math.min(g.k, Math.floor(+g.t(G) || 0)); add({ id: 'goal', t: `The next goal: ${low(g.n)}.${g.k > 1 && v > 0 ? ` ${fmt(v)} of ${fmt(g.k)} so far.` : ''}`, go: 'tab:goals.goals', b: 'Goals' }); } }
  return L.find(a => !a.wait) || L[0] || null;
}
// what the box on the screen shows: food before everything else, then the first steps, then advice. A step that cannot be paid for yet, or that has been there for a while, makes room for advice
export function next(G) {
  // while a building has only just been finished, nobody knows yet whom it serves. Until it is known, the last answer stands
  if (G.dirty && G._adN === G.S.b.length && G._ad !== undefined) return G._ad; G._adN = G.S.b.length; return G._ad = think(G);
}
function think(G) {
  const S = G.S; let a = advise(G); const w = S.adv ||= { id: '', t: 0 };
  // whoever does not follow it for two weeks has a reason. Then something else gets a turn
  if ((a?.id || '') !== w.id) { w.id = a?.id || ''; w.t = S.t; } else if (a && S.t - w.t > 14 && !['food', 'fuel', 'money'].includes(a.id)) { S.c['a:' + a.id] = S.t + 9; a = advise(G); w.id = a?.id || ''; w.t = S.t; }
  if (a && a.id === 'food' && !a.wait && G.days() < 12 && (S.net || 0) < 0) return a; let wait = null, old = null;
  for (const h of steps(G)) {
    const t0 = S.c['s:' + h.id] ??= +S.t.toFixed(2), stale = S.t - t0 > 14, [w, k] = (h.go || '').split(':'); if (w !== 'build' || !G.A.b[k] && k !== 'home' || G.A.b[k]?.tool || k === 'path') { if (!stale) return h; old ||= h; continue; }
    const x = build(G, k, h.id, h.t); if (!x) { if (!stale) return h; old ||= h; continue; } if (S.c['a:' + x.id] > S.t) continue; if (x.wait) wait ||= x.id === h.id ? { ...h, t: x.t } : x; else if (x.id !== h.id) return x; else if (stale) old ||= h; else return h;
  }
  return a && !a.wait ? a : old || wait || a;
}
export { ADV };
