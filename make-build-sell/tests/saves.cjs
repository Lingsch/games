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

require('../ports.js');
const H = globalThis.Home;
const authored = {quality:100,authored:true,technique:'Bank shots routine',detail:'8/8 bounced shots scored correctly.'};
function perfectArcade(s){
  s.roles[4]=100;
  assert.ok(E.begin(s,pitch));
  assert.ok(E.runTask(s,0,authored));E.advance(s,99);
  assert.ok(E.runTask(s,1,authored));E.advance(s,99);
  assert.ok(E.trial(s,1));E.advance(s,99);
  E.style(s,0,0);E.advance(s,99);E.fix(s,0);E.advance(s,99);
  E.launch(s,'make',2,900);E.advance(s,99);
  return restore(s)
}
test('v0.1 saves migrate once during a running shift without changing balances or assignments',()=>{
  const previous=E.fresh();
  E.begin(previous,pitch);E.runTask(previous,0,work);E.advance(previous,2);
  const old=structuredClone(previous);
  for(const k of ['studio','kit','ports','port','portReport'])delete old[k];
  const result=E.migrate(restore(old));
  assert.deepEqual(previous,result);
  assert.deepEqual(E.migrate(result),previous);
  E.advance(result,99);assert.equal(result.p.stage,'tech');
  reject(result,x=>delete x.kit,x=>x.studio=true,x=>x.t={next:'portSale',title:'Invalid',total:4,days:4})
});

test('mastery saves time and fast forward stops for exactly one prototype decision',()=>{
  const s=Object.assign(E.fresh(),{started:true});
  E.begin(s,pitch);
  assert.ok(E.runTask(s,0,authored));assert.equal(s.t.total,5);
  const cash=s.cash;
  assert.ok(E.benchWork(s,100));assert.equal(s.cash,cash+160);
  assert.ok(!E.benchWork(s,100));assert.ok(!E.benchWork(s,120));
  E.advance(s,99);assert.ok(E.runTask(s,1,authored));
  assert.equal(s.t.total,7);
  const other=restore(s);
  E.advance(s,99);
  assert.ok(E.trialDue(s));const waiting=restore(s);
  E.advance(s,99);assert.deepEqual(s,waiting);
  while(!E.trialDue(other))E.advance(other);
  assert.equal(other.cash,s.cash);assert.equal(other.day,s.day);
  reject(s,x=>x.t.stop=0,x=>x.p.trial=2,x=>x.p.rebate=1000);
  assert.ok(E.trial(s,1));assert.ok(!E.trial(s,1));
  assert.ok(E.trial(other,0));assert.equal(other.cash-s.cash,30);
  for(const a of [s,other]){
    E.advance(a,99);E.style(a,0,0);E.advance(a,99);E.fix(a,3);E.advance(a,99);
    restore(a);
    assert.ok(!E.benchWork(a,80))
  }
  assert.ok(E.assess(other,other.p).clear);
  const {sales}=E.forecast(s,s.p);
  assert.equal(sales,E.forecast(s,{...s.p,trial:2}).sales+2);
  const copy=structuredClone(s);delete copy.p.codeMaster;
  assert.ok(E.assess(s,s.p).rev[1][1]>E.assess(copy,copy.p).rev[1][1]);
  E.launch(s,'make',1,900);E.advance(s,99);
  assert.equal(s.library[0].net,s.cash-2400);
  assert.ok(E.begin(s,pitch));assert.ok(E.memory(s,1).mastered);
  restore(s)
});

test('home release restores on both shifts, during offers and after both platforms ship',()=>{
  let s=Object.assign(E.fresh(),{started:true});
  for(let i=0;i<2;i++){
    s=perfectArcade(s);
    while(s.library[0].backlog){
      assert.ok(E.restock(s,Math.min(E.cap(s),s.library[0].backlog)));
      E.advance(s,99)
    }
  }
  assert.ok(H.move(s));assert.ok(H.upgrade(s));assert.ok(H.upgrade(s));
  for(const k of [0,1]){
    assert.ok(H.start(s,1,k,1));
    reject(s,x=>x.port.platform=3,x=>x.port.source=5,x=>x.port=null,x=>x.t.next='tech');
    s=resume(s);
    reject(s,x=>x.port.rev[0]=[],x=>x.port.quality=-1,x=>x.port.days++);
    assert.ok(H.launch(s,k?2:0,25,120));
    reject(s,x=>x.port.spent++,x=>x.t.total++,x=>x.port.demand=-2);
    s=resume(s);
    reject(s,x=>x.ports[0].net++,x=>x.portReport=42,x=>x.ports[0].end++,x=>x.ports[0].platform=-1)
  }
  assert.equal(s.ports.length,2);
  reject(s,x=>x.ports[0].platform=0,x=>x.ports[1].route=1);
  E.begin(s,pitch);restore(s);assert.equal(s.portReport,null)
});
