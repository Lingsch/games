// Run from the project root with node --test tests/economy.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
require('../engine.js');
const E = globalThis.Sim;

function studio(goal = 0) {
  return Object.assign(E.fresh(77), { started: true, goal });
}
function settle(s) {
  assert.ok(s.t, 'Expected a production ticket');
  E.advance(s, 100);
  assert.equal(s.t, null);
  assert.equal(s.bankrupt, false);
  assert.equal(s.books[0].bal, s.cash);
}
function pitch(g = 0) {
  return { genre: g, feature: g, audience: g, title: E.briefs[g].title, parent: 0 };
}
function prepare(s, g = 0, mode = 'manual') {
  const weak = mode === 'weak';
  const brief = pitch(g);
  if (weak) brief.feature = 2;
  assert.ok(E.begin(s, brief));
  assert.equal(E.begin(s, brief), false);
  for (const i of [0, 1]) {
    const result = mode === 'delegate' ? undefined :
      { quality: weak ? 30 : 100, technique: ['Safe introduction', 'Shared movement'][i] };
    assert.ok(E.runTask(s, i, result));
    assert.equal(E.runTask(s, i, result), false);
    settle(s);
  }
  assert.ok(E.style(s, weak ? 1 : g, weak ? 1 : g));
  settle(s);
  assert.ok(E.fix(s, weak ? 3 : mode === 'delegate' ? -1 : 0));
  settle(s);
  assert.equal(s.p.stage, 'deal');
}

test('expanded board checks cash, boosts tech once and leaves reusable skills unchanged',()=>{
  const poor = studio();
  E.pay(poor, E.base(poor)-poor.cash, 'Setup');
  assert.equal(E.begin(poor,{...pitch(),board:1}),false);
  assert.ok(E.begin(poor,pitch()));
  for(const manual of [false,true]){
    const standard=studio(), expanded=studio();
    for(const [board,s] of [standard,expanded].entries()){
      assert.ok(E.begin(s,{...pitch(),board}));
      assert.equal(s.p.expense,E.base(s,board));
      for(const i of [0,1]){
        assert.ok(E.runTask(s,i,manual?{quality:82}:undefined));
        settle(s);
      }
    }
    assert.equal(expanded.cash,standard.cash-120);
    assert.equal(expanded.p.expense,standard.p.expense+120);
    assert.equal(expanded.p.scores[0],standard.p.scores[0]);
    assert.equal(expanded.p.scores[1],standard.p.scores[1]+5);
    assert.deepEqual(expanded.skills,standard.skills);
  }
});

test('manual manufacturing, restore during shipping, restock, no duplicate payments', () => {
  const s = studio(), opening = s.cash;
  prepare(s);
  const { lo, hi } = E.forecast(s, s.p, 900);
  const before = s.cash;
  for (const [route, amount, price] of [
    ['other',2,900], ['make',0,900], ['make',E.cap(s)+1,900], ['make',1.5,900],
    ['make',NaN,900], ['make',1,NaN], ['make',1,0], ['make',1,850]
  ]) assert.equal(E.launch(s, route, amount, price), false);
  assert.equal(s.t, null);
  assert.equal(s.cash, before);
  for (const price of [700,900,1100]) assert.ok(E.launch(structuredClone(s), 'make', 1, price));
  assert.ok(E.launch(s, 'make', 2, 900));
  assert.equal(E.launch(s, 'make', 2, 900), false);
  assert.equal(s.cash, before - 2 * E.unit(s));
  E.advance(s, 1);
  const resumed = JSON.parse(JSON.stringify(s));
  settle(s);
  settle(resumed);
  assert.deepEqual(s, resumed);
  const p = s.library[0];
  assert.equal(p.rev.length, 3);
  assert.ok(p.rating >= 9 && p.rating < 10);
  assert.ok(p.demand >= lo && p.demand <= hi);
  assert.ok(p.backlog > 0);
  const due = p.backlog, cash = s.cash;
  assert.ok(E.restock(s, 1));
  assert.equal(E.restock(s, 1), false);
  settle(s);
  assert.equal(p.backlog, due - 1);
  assert.equal(p.sold + p.stock, p.qty);
  assert.equal(p.demand, p.backlog + p.sold);
  assert.equal(p.receipts, p.price * p.sold);
  assert.equal(s.cash, cash + p.price - E.unit(s) - 3 * E.cost(s));
  assert.equal(s.cash, opening + p.net);
  E.advance(s, 100);
  assert.equal(s.cash, opening + p.net);
  assert.equal(s.library.length, 1);
});

test('delegation, licensing and reusing a saved technique', () => {
  const s = studio(), opening = s.cash;
  s.roles.fill(0);
  prepare(s, 0, 'delegate');
  assert.ok(s.p.steps[0].startsWith('Delegated'));
  const { up, royalty } = E.terms(s);
  const cash = s.cash;
  assert.ok(E.launch(s, 'license'));
  assert.equal(s.cash, cash + up);
  settle(s);
  const p = s.library[0];
  assert.ok(p.rating >= 7 && p.rating <= 8.5);
  assert.equal(p.qty + p.stock + p.backlog, 0);
  assert.equal(p.receipts, up + p.sold * royalty);
  assert.equal(s.cash, opening + p.net);
  assert.equal(E.restock(s, 1), false);
  assert.ok(E.begin(s, { ...pitch(), parent: p.no, title: 'Ricochet II' }));
  assert.ok(E.runTask(s, 0, { reuse: true }));
  assert.ok(s.p.steps[0].startsWith('Reused'));
  assert.equal(s.p.scores[0], p.scores[0]);
});

test('weak launch, liquidation and contract work fund another project', () => {
  const s = studio();
  prepare(s, 0, 'weak');
  assert.ok(E.launch(s, 'make', 2, 1100));
  settle(s);
  const p = s.library[0];
  assert.ok(p.stock > 0);
  assert.ok(s.cash < E.base(s));
  assert.equal(E.begin(s, pitch(1)), false);
  assert.ok(E.restock(s, 0, true));
  assert.equal(p.stock, 0);
  assert.equal(p.sold, p.qty);
  assert.equal(E.restock(s, 0, true), false);
  const balance = s.cash;
  assert.ok(E.contract(s, true));
  assert.equal(E.contract(s), false);
  settle(s);
  assert.ok(s.cash > balance);
  assert.ok(E.begin(s, pitch(1)));
});

test('loan leaves net cash unchanged; production and crew upgrades have effects', () => {
  const s = studio(1), opening = E.progress(s), overhead = E.cost(s);
  assert.ok(E.loan(s));
  assert.ok(s.debt > 0);
  assert.equal(E.progress(s), opening);
  assert.ok(E.cost(s) > overhead);
  assert.ok(E.loan(s));
  assert.equal(s.debt, 0);
  assert.equal(E.cost(s), overhead);
  const capacity = E.cap(s), cost = E.unit(s);
  assert.ok(E.upgrade(s, 2));
  assert.ok(E.cap(s) > capacity && E.unit(s) < cost);
  assert.ok(E.upgrade(s, 3));
  assert.ok(E.cost(s) > overhead);
  assert.ok(E.contract(s));
  assert.equal(E.upgrade(s, 0), false);
});

test('overexpansion causes real insolvency on the same day when skipped or stepped', () => {
  const s = studio(2);
  assert.ok(E.contract(s));
  settle(s);
  assert.ok(E.loan(s));
  for (const upgrade of [1,1,2,3]) assert.ok(E.upgrade(s, upgrade));
  assert.ok(E.begin(s, pitch()));
  assert.equal(s.cash, 0);
  assert.ok(E.runTask(s, 0, { quality: 93, technique: 'Wall shots' }));
  settle(s);
  assert.ok(E.runTask(s, 1));
  settle(s);
  assert.ok(E.style(s, 0, 0));
  const skipped = structuredClone(s);
  E.advance(skipped, 100);
  E.advance(s);
  E.advance(s);
  assert.equal(s.cash, -180);
  assert.equal(s.bankrupt, false);
  E.advance(s);
  assert.ok(s.bankrupt);
  assert.equal(s.t, null);
  assert.ok(skipped.bankrupt);
  assert.equal(s.day, skipped.day);
  assert.equal(s.cash, skipped.cash);
  assert.equal(s.p.expense, skipped.p.expense);
  const next = E.restart(s);
  assert.deepEqual(next.skills, s.skills);
  assert.ok(Object.keys(next.skills).length);
  assert.ok(next.day > s.day);
  assert.equal(next.goal, 2);
  assert.equal(next.debt, 0);
  assert.equal(next.bankrupt, false);
  assert.ok(E.begin(next, pitch()));
});

for (const [id, ambition] of E.ambitions.entries()) {
  test('complete ' + ambition.name + ' and keep playing', () => {
    const s = studio(id);
    for (let i = 0; i < 25 && !s.met; i++) {
      prepare(s, i % 3);
      assert.ok(E.launch(s, 'make', 2, 900));
      settle(s);
      while (s.library[0].backlog > 0) {
        assert.ok(E.restock(s, Math.min(E.cap(s), s.library[0].backlog)));
        settle(s);
      }
    }
    assert.ok(s.met && E.progress(s) >= ambition.goal);
    assert.equal(s.badge, ambition.name);
    assert.equal(new Set(s.marks).size, s.marks.length);
    assert.ok(E.begin(s, pitch(1)));
  });
}

test('A good review does not guarantee a profit until extra orders ship',()=>{
 const s=studio();
 const brief={genre:0,audience:0,feature:0,title:'Ricochet',parent:0,board:0};
 E.begin(s,brief);
 for(let i=0;i<2;i++){E.runTask(s,i,{quality:100,technique:i?'Board tuning':'Bank shots'});settle(s)}
 E.style(s,0,0);settle(s);E.fix(s,0);settle(s);E.launch(s,'make',2,900);settle(s);
 assert.equal(s.library[0].rating,9.5);
 assert.equal(s.library[0].net,-380);assert.equal(s.library[0].backlog,5);
 E.restock(s,2);settle(s);
 assert.equal(s.library[0].net,505);
 assert.equal(s.cash,2905)
});
