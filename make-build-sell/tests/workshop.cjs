const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
require('../engine.js');
const lessons = globalThis.Sim.briefs;
const window = {};
vm.runInNewContext(fs.readFileSync(require.resolve('../workshop.js'),'utf8'),{
  window,document:{getElementById:()=>true}
});
// A minimal button host drives the public callbacks in Node.
function mount(opts) {
  let buttons;
  const host = {
    reports:[],contains:()=>false,
    querySelectorAll() {
      buttons={};
      for(const [,wk,attrs,html] of this.innerHTML.matchAll(/data-wk="([^"]+)"([^>]*)>([\s\S]*?)<\/button>/g))
        buttons[wk]={dataset:{wk},disabled:attrs.includes('disabled'),text:html.replace(/<[^>]*>/g,' ').trim()};
      return Object.values(buttons);
    },
    button:id=>buttons[id],
    tap(id){assert.ok(buttons[id]&&!buttons[id].disabled);buttons[id].onclick()}
  };
  window.mountWorkshop(host,{seed:77,difficulty:1,genre:'shooter',feature:0,...opts},result=>host.reports.push(result));
  return host;
}

test('all mechanic briefs and all three difficulty levels use the correct design lesson',()=>{
  for(const b of lessons)for(const [feature,title] of b.features.entries())for(let difficulty=0;difficulty<3;difficulty++){
    const host=mount({type:'design',genre:b.id,feature,difficulty});
    assert.ok(host.innerHTML.includes(title));
    assert.ok(host.button(2+difficulty));
    assert.ok(!host.button(3+difficulty));
    host.tap('test');
    assert.ok(!host.innerHTML.includes('100% quality'));
    host.tap('revise');
    host.tap(0);host.tap(1);host.tap('test');host.tap('use');
    assert.ok(host.reports[0].technique.startsWith(title));
  }
});

test('Ricochet lets the designer swap each moment and save a perfect opening once',()=>{
  const host=mount({type:'design'});
  for(const [i,term] of ['Trace','Hit','Bank twice','Pay out'].entries()){
    const current=[0,1,2,3].find(k=>host.button(k).text.includes(term));
    if(current!==i){host.tap(current);host.tap(i)}
  }
  host.tap('test');
  host.tap('use');host.tap('use');
  assert.equal(host.reports[0].quality,100);
  assert.equal(host.reports.length,1);
});

test('standard hardware has multiple solutions, expanded hardware adds two to each limit',()=>{
  for(let difficulty=0;difficulty<3;difficulty++)for(const seed of [0,77,161,310]){
    const opts={type:'tech',difficulty,seed};
    const host=mount(opts),expanded=mount({...opts,board:1});
    const metrics=h=>[...h.innerHTML.matchAll(/0 \/ (\d+)/g)].map(m=>Number(m[1]));
    const [target,cpu,mem]=metrics(host);
    assert.deepEqual(metrics(expanded),[target,cpu+2,mem+2]);
    assert.ok(host.button('use').disabled);
    const parts=Array.from({length:difficulty+5},(_,i)=>host.button(i).text.match(/\d+/g).map(Number));
    const winners=[];
    for(let mask=1;mask<(1<<parts.length);mask++){
      let c=0,r=0,value=0;
      parts.forEach(([cp,ram,v],i)=>{if(mask&(1<<i)){c+=cp;r+=ram;value+=v}});
      if(c<=cpu&&r<=mem&&value>=target)winners.push(mask);
    }
    assert.ok(winners.length>=2);
    parts.forEach((_,i)=>host.tap(i));
    if(host.innerHTML.includes('Over budget'))assert.ok(host.button('use').disabled);
    host.tap('reset');
    parts.forEach((_,i)=>{if(winners[0]&(1<<i))host.tap(i)});
    host.tap('use');
    assert.equal(host.reports[0].quality,100);
  }
});

test('opening tests account for each simulated tester and keep a useful hint through revision',()=>{
  for(let difficulty=0;difficulty<3;difficulty++)for(const seed of [1,42,77,99,300]){
    const host=mount({type:'design',difficulty,seed});
    assert.match(host.innerHTML,/Tap two moments/);
    host.tap('test');
    for(let attempt=0;attempt<difficulty+3;attempt++){
      const count=Number(host.innerHTML.match(/Test group · (\d+)\/20 finished/)[1]);
      const losses=[...host.innerHTML.matchAll(/aria-label="(\d+) testers quit here"/g)].reduce((n,row)=>n+Number(row[1]),0);
      assert.equal(count+losses,20);
      if(count===20)break;
      const [hint,first,other]=host.innerHTML.match(/Swap (\d+) and (\d+)/);
      host.tap('revise');
      host.tap(first-1);
      assert.ok(host.innerHTML.includes(hint));
      host.tap(other-1);
      assert.ok(!host.button('use'));
      assert.ok(!host.innerHTML.includes('testers quit here'));
      host.tap('test');
    }
    assert.match(host.innerHTML,/100% quality/);
    host.tap('use');
    assert.equal(host.reports[0].quality,100);
    assert.match(host.reports[0].detail,/20\/20 testers finished/);
  }
});
