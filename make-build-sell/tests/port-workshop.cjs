const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
require('../engine.js');
const window={};
vm.runInNewContext(fs.readFileSync(require.resolve('../port-workshop.js'),'utf8'),{
 window,document:{getElementById:()=>true}
});

// Read the same controls and clues as a player. Exercise the public callback.
function mount(opts={}){
 let buttons;
 const host={
  contains:()=>false,reports:[],
  querySelectorAll(selector){
   assert.equal(selector,'[data-pw]');
   buttons={};
   for(const [,pw,attrs,html] of this.innerHTML.matchAll(/data-pw="([^"]+)"([^>]*)>([\s\S]*?)<\/button>/g)){
    buttons[pw]={dataset:{pw},attrs,disabled:attrs.includes('disabled'),
     text:html.replace(/<[^>]*>/g,' ').trim().replace(/\s+/g,' ')};
   }
   return Object.values(buttons)
  },
  button:id=>buttons[id],
  list:prefix=>Object.values(buttons).filter(b=>b.dataset.pw.startsWith(prefix)),
  tap(id){assert.ok(buttons[id]&&!buttons[id].disabled,'available button '+id);buttons[id].onclick()}
 };
 window.mountPortWorkshop(host,{genre:'shooter',feature:0,seed:88,difficulty:1,platform:0,kit:0,...opts},
  result=>host.reports.push(result));
 return host;
}
function completeWithHints(h){
 for(let i=0;i<h.list('move').length;i++){
  const good=h.list('bind').find(b=>b.attrs.includes('pw-good'));
  assert.ok(good,'A valid remaining control is highlighted');
  h.tap(good.dataset.pw);
 }
 h.tap('test');
 assert.match(h.button('use').text,/100%/);
}

test('every game and difficulty has a perfect layout on both platforms',()=>{
 for(const game of Sim.briefs)for(const [feature,title] of game.features.entries())
 for(const difficulty of [0,1,2])for(const platform of [0,1])for(const seed of [0,77,2027,98122,3943822170]){
  const h=mount({genre:game.id,feature,difficulty,platform,seed,kit:2});
  assert.ok(h.innerHTML.includes(title));
  assert.ok(!h.innerHTML.includes('data-act'));
  assert.ok(h.innerHTML.includes(platform?'Vista 16':'Ember 8'));
  assert.equal(h.list('move').length,3+difficulty);
  assert.equal(h.list('bind').length,platform?8:6);
  assert.ok(h.button('test').disabled);
  completeWithHints(h);
  const finish=h.button('use');
  finish.onclick();finish.onclick();
  assert.equal(h.reports.length,1);
  const result=h.reports[0];
  assert.equal(result.quality,100);
  assert.ok(result.technique.includes(title));
  assert.ok(result.detail.length>30&&result.detail.length<180);
 }
});

test('the brief is repeatable and can be solved directly from its instructions without a kit',()=>{
 const options={difficulty:2,seed:9};
 const h=mount(options);
 assert.equal(h.innerHTML,mount(options).innerHTML);
 assert.notEqual(h.innerHTML,mount({...options,seed:442211}).innerHTML);
 const fixed=h.list('move').find(b=>b.text.includes('only')).text.includes('Up')?'Up':'Down';
 for(const row of h.list('move')){
  const gesture=row.text.includes('Tap ')?'Tap':'Hold';
  const key=row.text.includes('moving')?'A':row.text.includes('only')?fixed:fixed==='Up'?'Down':'Up';
  const button=h.list('bind').find(b=>b.text===gesture+' '+key);
  assert.ok(button);
  h.tap(button.dataset.pw);
 }
 h.tap('test');h.tap('use');
 assert.equal(h.reports[0].quality,100);
});

test('swapping, editing, testing and resetting never commit a layout prematurely',()=>{
 const h=mount({kit:2});
 h.tap('bind-0');h.tap('bind-1');
 h.tap('move-0');h.tap('bind-1');
 assert.match(h.button('move-0').text,/Tap Down$/);
 assert.match(h.button('move-1').text,/Tap Up$/);
 h.tap('reset');
 assert.ok(h.list('move').every(b=>b.text.endsWith('—')));
 completeWithHints(h);
 const stale=h.button('use');
 h.tap('move-0');
 const incorrect=h.list('bind').find(b=>!b.attrs.includes('pw-good')&&!b.attrs.includes('pw-busy'));
 h.tap(incorrect.dataset.pw);
 assert.ok(!h.button('use'));
 stale.onclick();
 assert.deepEqual(h.reports,[]);
 h.tap('test');
 assert.ok(h.innerHTML.includes('pw-fault'));
 assert.doesNotMatch(h.button('use').text,/100%/);
 const repair=h.list('bind').find(b=>b.attrs.includes('pw-good'));
 h.tap(repair.dataset.pw);
 h.tap('test');h.tap('use');
 assert.equal(h.reports[0].quality,100);
});

test('diagnostics unlock with kit 1, and imperfect layouts are still usable',()=>{
 for(const kit of [0,1]){
  const h=mount({kit,difficulty:2,platform:1});
  for(let i=0;i<5;i++)h.tap('bind-'+i);
  assert.equal(h.innerHTML.includes('pw-fault'),kit===1);
  assert.ok(!h.innerHTML.includes('pw-good'));
  h.tap('test');
  assert.ok(h.innerHTML.includes('pw-fault'));
  h.tap('use');
  const score=h.reports[0].quality;
  assert.ok(Number.isInteger(score)&&score>=0&&score<100);
 }
});

test('a fixed direction remains available to repair a conflicting manual assignment',()=>{
 const h=mount({kit:2,difficulty:2});
 const reserved=h.list('move').find(row=>row.text.includes('only'));
 const other=h.list('move').find(row=>row.text.includes('Tap with'));
 const key=reserved.text.includes('Tap Up')?'bind-0':'bind-1';
 h.tap(other.dataset.pw);
 h.tap(key);
 assert.match(h.button(other.dataset.pw).attrs,/pw-fault/);
 h.tap(reserved.dataset.pw);
 assert.match(h.button(key).attrs,/pw-good/);
 h.tap(key);
 assert.match(h.button(other.dataset.pw).text,/—$/);
 assert.doesNotMatch(h.button(reserved.dataset.pw).attrs,/pw-fault/);
});
