const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
require('../engine.js');
const E = globalThis.Sim;

// Exercise the exact import validator without booting the DOM.
const source = fs.readFileSync(require.resolve('../game.js'),'utf8');
const valid = vm.runInNewContext('('+source.match(/^function valid\(o\)\{[\s\S]*?^\}/m)[0]+')',{E});
const pitch = { genre:0, audience:0, feature:0, title:'Ricochet', parent:0 };
const work = { quality:100, technique:'Bank shots', detail:'Practice against a single target.' };
function restore(s) {
  const copy = JSON.parse(JSON.stringify(s));
  assert.equal(valid(copy), true, 'Invalid save at day '+s.day+' '+(s.p?.stage||'studio')+' / '+s.t?.next);
  return copy;
}
function reject(s,...mutations) {
  for (const change of mutations) {
    const copy = restore(s);
    change(copy);
    assert.equal(valid(copy), false, String(change));
  }
}
function resume(s) {
  const uninterrupted = structuredClone(s);
  E.advance(uninterrupted, 100);
  s = restore(s);
  while (s.t) {
    E.advance(s);
    s = restore(s);
  }
  // A single skip posts one combined overhead charge.
  assert.deepEqual({...s, books:[]}, {...uninterrupted, books:[]});
  return s;
}
function prepare(s, sequel=false, weak=false) {
  assert.ok(E.begin(s,{...pitch,parent:sequel?1:0,feature:weak?2:0,board:sequel?1:0}));
  for (const i of [0,1]) {
    s = restore(s);
    assert.ok(E.runTask(s,i,sequel?{reuse:true}:weak?{...work,quality:30}:work));
    s = resume(s);
  }
  assert.ok(E.style(s,weak?1:0,weak?1:0));
  s = resume(s);
  assert.ok(E.fix(s,weak?3:0));
  return resume(s);
}

test('resume daily through a release, restock, training, sequel and licensing',()=>{
  let s = restore(E.fresh());
  s.started = true;
  s = prepare(s);
  assert.ok(E.launch(s,'make',2,900));
  s = resume(s);
  assert.ok(E.restock(s,1));
  reject(s, x=>x.t.spent++, x=>x.t.num=0, x=>x.library=[]);
  s = resume(s);
  for (const i of [0,0]) assert.ok(E.upgrade(s,i));
  assert.ok(E.contract(s)); // Pay for the sequel’s expanded board after buying both upgrades.
  s = resume(s);
  s = prepare(s,true);
  assert.ok(E.launch(s,'license'));
  s = resume(s);
  assert.equal(s.library[0].route,'license');
  assert.equal(s.books.length,60);
  for (const long of [false,true]) {
    assert.ok(E.contract(s,long));
    reject(s, x=>x.t.reward++, x=>x.t.total=0);
    s = resume(s);
  }
});

test('clearance and insolvency remain loadable, including the restart',()=>{
  let s = prepare(E.fresh(),false,true);
  assert.ok(E.launch(s,'make',2,1100));
  s = resume(s);
  assert.ok(E.restock(s,0,true));
  restore(s);
  s = E.fresh();
  assert.ok(E.contract(s));
  s = resume(s);
  assert.ok(E.loan(s));
  for (const i of [1,1,2,3]) assert.ok(E.upgrade(s,i));
  assert.ok(E.begin(s,pitch));
  for (const i of [0,1]) {
    assert.ok(E.runTask(s,i));
    s = resume(s);
  }
  assert.ok(E.style(s,0,0));
  s = resume(s);
  assert.ok(s.bankrupt);
  restore(E.restart(s));
});

test('reject malformed settings, ledger entries, skills and incompatible work tickets',()=>{
  for (const value of [null,7,'',{},[]]) assert.equal(valid(value), false);
  const s = E.fresh();
  E.begin(s,pitch);
  E.runTask(s,0,work);
  reject(s, x=>x.roles[0]='100', x=>x.muted=0, x=>x.name='   ', x=>x.lastSale={},
    x=>x.books=[null], x=>delete x.books[0].day, x=>x.books[0].bal='100',
    x=>x.skills=[], x=>x.skills['shooter-0']=null, x=>x.skills['shooter-0'].quality=-1,
    x=>x.p.records=null, x=>x.p.records[0]={}, x=>x.p.scores=[], x=>x.p.steps=[null],
    x=>x.t.days=0, x=>x.t.total=15, x=>x.t.next='job', x=>x.t.next='sales', x=>x.t=null);
});

test('validate the pending sale and all released game fields',()=>{
  let s = prepare(E.fresh());
  E.launch(s,'make',1,900);
  const badSale = [x=>x.rev[0]=null, x=>x.rev[1][1]=999, x=>x.rev[2][2]=[], x=>x.price=800,
    x=>delete x.demand, x=>x.market=null, x=>x.route='unknown', x=>x.records=[], x=>x.steps[0]=' '.repeat(300)];
  reject(s,...badSale.map(change=>x=>change(x.p)),x=>x.p.qty=3,x=>x.t.next='style');
  s = resume(s);
  reject(s,...badSale.map(change=>x=>change(x.library[0])),x=>x.library[0].sold=-1,
    x=>x.library[0].end=null,x=>x.library[0].no=5,x=>x.library[0].rating='8',x=>x.library[0].net=undefined);
});
