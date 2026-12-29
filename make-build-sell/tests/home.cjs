'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../engine.js');
require('../ports.js');
const E = globalThis.Sim, H = globalThis.Home;
const pitch = g => ({genre:g, feature:g, audience:g, title:E.briefs[g].title, parent:0});
const controls = quality => ({quality, technique:'Tap to fire', detail:'Fire on the leading edge.'});
const sum = list => list.reduce((n, x) => n + x.net, 0);

function settle(s) {
  assert.ok(s.t);
  E.advance(s, 1000);
  assert.equal(s.t, null);
  assert.equal(s.bankrupt, false);
  assert.equal(s.books[0].bal, s.cash);
}
function blocked(s, ...actions) {
  const before = structuredClone(s);
  for (const action of actions) {
    assert.equal(action(), false);
    assert.deepEqual(s, before);
  }
}
function arcade(s, genre, price, quality = 100) {
  assert.ok(E.begin(s, pitch(genre)));
  for (const i of [0,1]) {
    assert.ok(E.runTask(s, i, {quality}));
    settle(s);
  }
  assert.ok(E.style(s, genre, genre)); settle(s);
  assert.ok(E.fix(s, 0)); settle(s);
  assert.ok(E.launch(s, 'make', 2, price)); settle(s);
}
function fill(s, leave = 0) {
  while (s.library[0].backlog > leave) {
    assert.ok(E.restock(s, Math.min(E.cap(s), s.library[0].backlog - leave)));
    settle(s);
  }
}
// Earn the move in normal play. Leave the second title with orders or unsold cabinets.
function garage(weak = false) {
  const s = Object.assign(E.fresh(77), {started:true});
  arcade(s, 0, 700); fill(s);
  arcade(s, 1, weak ? 1100 : 900, weak ? 10 : 100); fill(s, 1);
  assert.equal(s.cash, 2400 + sum(s.library));
  return s;
}
function loft(kit = 0) {
  const s = garage();
  assert.ok(H.move(s));
  for (let i=0; i<kit; i++) assert.ok(H.upgrade(s));
  return s;
}

test('loft needs two titles, idle time and the full price, then transfers the shop intact', () => {
  const one = Object.assign(E.fresh(), {started:true});
  arcade(one, 0, 900);
  assert.ok(one.cash >= H.moveCost);
  blocked(one, () => H.move(one));
  const s = garage();
  blocked(s, () => H.upgrade(s), () => H.start(s,1,0,0));
  const poor = structuredClone(s);
  E.pay(poor, H.moveCost - 1 - poor.cash, 'Setup');
  blocked(poor, () => H.move(poor));
  for (const work of [x => E.contract(x), x => E.begin(x,pitch(2)), x => E.restock(x,1)]) {
    const busy = structuredClone(s);
    assert.ok(work(busy));
    blocked(busy, () => H.move(busy));
  }
  for (let i=0; i<4; i++) assert.ok(E.upgrade(s,i));
  const before = structuredClone(s);
  assert.ok(H.move(s));
  assert.equal(s.cash, before.cash - H.moveCost);
  assert.equal(E.cost(s), E.cost(before) + 5);
  for (const k of ['bench','staff','line','lab','skills','roles','fans','library','day'])
    assert.deepEqual(s[k], before[k]);
  assert.ok(s.studio && s.marks.includes('First studio'));
  blocked(s, () => H.move(s));
});

test('adapter and press unlock once, reduce the quote and cannot interrupt other work', () => {
  const s = loft();
  assert.equal(H.locked(s,1,1), 'Needs adapter kit');
  blocked(s, () => H.start(s,1,1,0));
  for (const work of [x => E.begin(x,pitch(2)), x => E.contract(x), x => H.start(x,1,0,0)]) {
    const busy = structuredClone(s);
    assert.ok(work(busy));
    blocked(busy, () => H.upgrade(busy), () => H.start(busy,2,0,0));
  }
  for (const [i, cost] of H.kits.entries()) {
    const poor = structuredClone(s);
    E.pay(poor, cost - 1 - poor.cash, 'Setup');
    blocked(poor, () => H.upgrade(poor));
    const before = H.quote(s,0,0), cash = s.cash;
    assert.ok(H.upgrade(s));
    assert.equal(s.cash, cash - cost);
    assert.equal(s.kit, i+1);
    assert.equal(H.locked(s,1,1), '');
    const after = H.quote(s,0,0);
    assert.ok(after.days < before.days && after.fee < before.fee);
  }
  blocked(s, () => H.upgrade(s));
});

// The journal groups daily overhead by clock step. All other outcomes must agree.
function checkClock(s) {
  const stepped = structuredClone(s), total = s.t.days, day = s.day;
  for (let i=0; i<total; i++) E.advance(stepped);
  E.advance(s, 2);
  const resumed = JSON.parse(JSON.stringify(s));
  settle(s); settle(resumed);
  assert.deepEqual(s, resumed);
  assert.equal(s.day, day + total);
  assert.deepEqual({...s, books:null}, {...stepped, books:null});
}

for (const [route, name] of H.deals.entries()) {
  test(name + ' pays once, resumes both shifts and reconciles the forecast and ledger', () => {
    const s = loft(2), before = structuredClone(s), k = route % 2;
    const q = H.quote(s,k,route);
    assert.ok(H.start(s,1,k,route,controls(94)));
    assert.equal(s.cash, before.cash - q.fee);
    assert.equal(s.t.days, q.days);
    blocked(s, () => H.start(s,1,k,route), () => H.launch(s,route), () => E.loan(s));
    checkClock(s);
    assert.equal(s.port.stage, 'deal');
    assert.equal(s.port.expense, q.cost);
    assert.equal(s.cash, before.cash - q.cost);
    assert.equal(s.port.rev.length, 2);
    assert.equal(s.port.quality, 94);
    assert.equal(s.port.delegated, false);
    const offer = H.terms(s,s.port,route,30,200);
    assert.ok(offer.can);
    if (route === 2) assert.equal(offer.spent, 200*5); // Ember 8 with the press
    assert.ok(H.launch(s,route,30,200));
    assert.equal(s.cash, before.cash - q.cost + offer.feeOnSigning - offer.spent);
    blocked(s, () => H.launch(s,route), () => E.loan(s), () => E.restock(s,1));
    checkClock(s);
    const p = s.ports[0];
    assert.equal(p.stage, 'released');
    assert.equal(s.portReport, p.no);
    assert.equal(s.port, null);
    assert.equal(p.end - p.start, q.days + offer.days);
    assert.equal(p.expense, q.cost + offer.days * E.cost(s));
    assert.ok(p.demand >= offer.lo && p.demand <= offer.hi);
    assert.ok(p.net >= offer.low && p.net <= offer.high);
    assert.equal(p.sold, route === 2 ? Math.min(p.demand,200) : p.demand);
    assert.equal(p.clearance, route === 2 ? (200 - p.sold)*2 : 0);
    assert.equal(p.receipts, route === 2 ? 30*p.sold+p.clearance : offer.feeOnSigning+offer.royalty*p.sold);
    assert.equal(p.net, p.receipts - p.spent - p.expense);
    assert.equal(s.cash, offer.beforeSale + p.receipts - p.feeOnSigning);
    assert.equal(s.cash, before.cash + p.net);
    assert.equal(s.cash, 2400 + sum(s.library) + sum(s.ports) - H.moveCost - H.kits[0] - H.kits[1]);
    assert.equal(s.fans, before.fans + p.fans);
    assert.deepEqual(s.library, before.library);
    assert.equal(H.locked(s,1,k), 'Released');
    const paid = structuredClone(s);
    E.advance(s,100); H.finish(s,'portSale');
    blocked(s, () => H.launch(s,route), () => H.start(s,1,k,0));
    assert.deepEqual(s, paid);
    assert.ok(E.restock(s,1)); settle(s);
    assert.equal(s.library[0].backlog, 0);
    assert.equal(s.cash, paid.cash + sum(s.library) - sum(paid.library));
  });
}

test('a weak cartridge run liquidates only cartridges, leaving cabinet stock to clear later', () => {
  const s = garage(true);
  assert.ok(H.move(s));
  assert.ok(s.library[0].stock > 0);
  const cabinets = structuredClone(s.library), cash = s.cash;
  assert.ok(H.start(s,2,0,1,controls(0))); settle(s);
  blocked(s, () => E.restock(s,0,true), () => H.upgrade(s), () => E.upgrade(s,0),
    () => E.begin(s,pitch(2)), () => E.contract(s), () => H.start(s,1,0,1));
  assert.ok(H.launch(s,2,30,120)); settle(s);
  const p = s.ports[0];
  assert.ok(p.net < 0 && p.clearance > 0);
  assert.equal(p.receipts, p.sold*30 + (120-p.sold)*2);
  assert.equal(s.cash, cash + p.net);
  assert.deepEqual(s.library, cabinets);
  assert.ok(E.restock(s,0,true));
  assert.equal(s.library[0].stock, 0);
  assert.equal(s.cash, 2400 + sum(s.library) + p.net - H.moveCost);
});

test('exclusive contracts bind one title, and a previous release rules out an exclusive deal', () => {
  const s = loft(1);
  assert.ok(H.start(s,2,1,2)); settle(s);
  assert.ok(H.launch(s,1)); settle(s);
  assert.equal(H.locked(s,2,0), 'Exclusive');
  blocked(s, () => H.start(s,2,0,0));
  assert.ok(H.start(s,1,0,1)); settle(s);
  assert.ok(H.launch(s,0)); settle(s);
  arcade(s,2,900);
  assert.equal(H.source(s,1).title, 'Ricochet');
  assert.ok(H.start(s,1,1,2)); settle(s);
  assert.equal(H.terms(s,s.port,1), null);
  blocked(s, () => H.launch(s,1));
  assert.ok(H.launch(s,2,20,60)); settle(s);
  assert.equal(s.ports[0].sold, 60);
  assert.equal(s.ports[0].clearance, 0);
  assert.ok(s.marks.includes('Two platforms'));
  assert.equal(s.library.length, 3);
  assert.deepEqual(s.ports.map(p => [p.no,p.source,p.platform]), [[3,1,1],[2,1,0],[1,2,1]]);
});

test('invalid selections and insufficient cash never create a partial booking', () => {
  const s = loft();
  for (const args of [[0,0,0],[3,0,0],[1,2,0],[1,0,-1],[1,0,0,controls(101)],
    [1,0,0,controls(1.2)],[1,0,0,{quality:80,technique:'',detail:'ok'}]])
    blocked(s, () => H.start(s,...args));
  const poor = structuredClone(s);
  E.pay(poor, H.quote(s,0,0).fee - 1 - poor.cash, 'Setup');
  blocked(poor, () => H.start(poor,1,0,0));
  assert.ok(H.start(s,1,0,0)); settle(s);
  for (const args of [[3],[2,26,60],[2,25,61],[2,25,NaN]])
    blocked(s, () => H.launch(s,...args));
  const spent = H.terms(s,s.port,2,25,60).spent;
  E.pay(s, spent - 1 - s.cash, 'Setup');
  assert.equal(H.terms(s,s.port,2,25,60).can, false);
  blocked(s, () => H.launch(s,2,25,60));
  assert.ok(E.loan(s));
  assert.ok(H.launch(s,2,25,60)); settle(s);
  assert.ok(E.loan(s));
  assert.equal(s.debt, 0);
});

test('an indebted studio can still sign a publisher when adaptation overhead uses its overdraft', () => {
  const s = loft();
  for (let i=0; i<3; i++) assert.ok(E.upgrade(s,3));
  assert.ok(E.loan(s));
  const q = H.quote(s,0,2);
  E.pay(s, q.cost - 181 - s.cash, 'Setup');
  assert.ok(s.cash >= q.fee);
  blocked(s, () => H.start(s,1,0,2));
  E.pay(s, 1, 'Setup');
  assert.ok(H.start(s,1,0,2)); settle(s);
  assert.equal(s.cash, -180);
  blocked(s, () => E.loan(s), () => H.launch(s,2,20,60));
  const offer = H.auto(s);
  assert.equal(offer.route, 0);
  assert.ok(offer.can);
  assert.ok(H.launch(s,offer.route)); settle(s);
  assert.ok(s.cash > 0);
  assert.equal(s.debt, 900);
});

test('delegation keeps the second platform open and scores respond to the pad layout', () => {
  const s = loft(1);
  s.roles.fill(0);
  assert.equal(H.manual(s,1), false);
  const edition = H.recommended(H.source(s,1),0);
  function prepare(result) {
    const state = structuredClone(s);
    assert.ok(H.start(state,1,0,edition,result)); settle(state);
    return state;
  }
  const low = prepare(controls(20)), high = prepare(controls(99));
  assert.ok(high.port.rev[0][1] > low.port.rev[0][1]);
  assert.deepEqual(high.port.rev[1], low.port.rev[1]);
  const delegated = prepare(), offer = H.auto(delegated);
  assert.ok(delegated.port.delegated);
  assert.ok(offer.can && offer.route !== 1);
  assert.ok(H.launch(delegated,offer.route,offer.price,offer.qty)); settle(delegated);
  assert.equal(H.locked(delegated,1,1), '');
  assert.ok(delegated.cash >= E.base(delegated));
});
