const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
require('../engine.js');
const window={};
const src=fs.readFileSync(require.resolve('../programming.js'),'utf8');
vm.runInNewContext(src,{window,document:{getElementById:()=>true}});

function mount(opts={}){
 let buttons,fields;
 const host={
  reports:[],contains:()=>false,
  querySelectorAll(selector){
   if(selector==='[data-pg]'){
    buttons={};
    for(const [,pg,attrs,text] of this.innerHTML.matchAll(/data-pg="([^"]+)"([^>]*)>([^<]*)<\/button>/g))
     buttons[pg]={dataset:{pg},disabled:attrs.includes('disabled'),attrs,text};
    return Object.values(buttons)
   }
   assert.equal(selector,'[data-pg-field]');
   fields={};
   for(const [,key,menu] of this.innerHTML.matchAll(/data-pg-field="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)){
    const options=[...menu.matchAll(/value="(\d+)"( selected)?>([^<]*)<\/option>/g)];
    const labels=options.map(o=>o[3].replace('&lt;','<').replace('&gt;','>'));
    const value=options.find(o=>o[2])[1];
    fields[key]={dataset:{pgField:key},labels,value};
   }
   return Object.values(fields)
  },
  button:id=>buttons[id],
  fields:()=>Object.keys(fields),
  program:()=>Object.fromEntries(Object.entries(fields).map(([key,f])=>[key,f.labels[f.value]])),
  tap(id){assert.ok(buttons[id]&&!buttons[id].disabled,id);buttons[id].onclick()},
  edit(key,value){
   const f=fields[key];
   const i=f.labels.indexOf(String(value));
   assert.notEqual(i,-1,'Available '+key+' '+value);
   f.value=String(i);f.onchange()
  },
  solve(values){
   for(const key of this.fields())this.edit(key,values[key]);
  }
 };
 window.mountProgramming(host,{genre:'shooter',feature:0,difficulty:2,seed:88,board:0,...opts},r=>host.reports.push(r));
 return host;
}
const programs={
 shooter:[
  ['Launch',0,'Wall','+',1,'≥',1,10,'× 2ᴺ','40 pts'],
  ['Reload',4,'Fire','−',1,'≥',2,1,'× N','2 rounds'],
  ['Launch',1,'Well','+',2,'≥',5,3,'× N','15 px']
 ],
 racer:[
  ['Spin',0,'Drift','+',1,'≥',2,2,'× N','4 sec'],
  ['Start',60,'Bend','−',10,'≤',40,0,'+ N','40 mph'],
  ['Refill',6,'Fork','−',1,'≥',4,5,'× N','20 mi']
 ],
 puzzle:[
  ['Drop',0,'Clear','+',1,'≥',2,5,'× 2ᴺ','20 pts'],
  ['Pick',1,'Match','+',1,'≥',3,10,'× N','30 pts'],
  ['Spawn',0,'Turn','+',1,'≥',2,90,'× N','180°']
 ]
};
const solution=(genre='shooter',feature=0)=>Object.fromEntries(
 ['reset','start','change','op','step','comparison','limit','base','formula'].map((k,i)=>[k,programs[genre][feature][i]])
);
test('nine playable programs produce the intended outputs at every difficulty on either board',()=>{
 for(const {id:genre,features} of Sim.briefs)for(const [feature,title] of features.entries())
 for(const difficulty of [0,1,2])for(const board of [0,1])for(const seed of [0,77,89231]){
  const h=mount({genre,feature,difficulty,board,seed});
  assert.ok(h.innerHTML.includes(title));
  assert.ok(!h.innerHTML.includes('data-act'));
  assert.equal(h.fields().length,[3,7,9][difficulty]);
  assert.ok(!h.button('save'));
  h.tap('run');
  assert.doesNotMatch(h.button('save').text,/100%/);
  h.solve(solution(genre,feature));
  h.tap('case-3');
  assert.ok(h.innerHTML.includes('Got '+programs[genre][feature].at(-1)));
  assert.match(h.innerHTML,/8\/8 passed/);
  const finish=h.button('save');
  finish.onclick();finish.onclick();
  assert.equal(h.reports.length,1);
  const report=h.reports[0];
  assert.equal(report.quality,100);
  assert.ok(report.technique.includes(title)&&report.technique.length<55);
  assert.ok(report.detail.includes('8/8 tests')&&report.detail.length<200);
 }
});

test('bank shots tracks hits, shields, bounces and misses through the code that was actually edited',()=>{
 const h=mount();
 h.solve(solution());
 h.tap('run');
 h.tap('case-0');assert.match(h.innerHTML,/Got 10 pts/);
 h.tap('case-1');assert.match(h.innerHTML,/Got Blocked/);
 h.edit('comparison','<');
 assert.match(h.innerHTML,/Got 10 pts/);
 assert.match(h.innerHTML,/Line 3 · At N = 0/);
 h.tap('undo');
 h.tap('case-2');assert.match(h.innerHTML,/Got 20 pts/);
 h.tap('case-3');assert.match(h.innerHTML,/Got 40 pts/);
 h.edit('formula','× N');
 assert.match(h.innerHTML,/Got 20 pts/);
 assert.match(h.innerHTML,/Line 4 · At N = 2/);
 h.tap('undo');
 h.tap('case-6');assert.match(h.innerHTML,/Miss/);
 assert.match(h.innerHTML,/Got 10 pts/);
 h.edit('reset','Wall');
 assert.match(h.innerHTML,/Got 20 pts/);
 assert.match(h.innerHTML,/Line 1 · Wall/);
 h.tap('undo');
 h.edit('step',2);
 assert.match(h.innerHTML,/Line 2 · Wall/);
 h.tap('case-3');
 assert.match(h.innerHTML,/Got 160 pts/);
 h.tap('save');
 const result=h.reports[0];
 assert.ok(Number.isInteger(result.quality)&&result.quality>0&&result.quality<100);
 assert.match(result.detail,/Wall N=N\+2/);
});

test('seeded bugs reproduce, undo and reset preserve live tests',()=>{
 const h=mount();
 const first=h.program();
 assert.deepEqual(first,mount().program());
 assert.notDeepEqual(first,mount({seed:5121}).program());
 h.tap('run');
 const initialScore=h.button('save').text;
 h.tap('next');
 h.solve(solution());
 assert.match(h.innerHTML,/8\/8 passed/);
 h.tap('reset');
 assert.deepEqual(first,h.program());
 assert.equal(h.button('save').text,initialScore);
 h.tap('undo');
 assert.match(h.innerHTML,/8\/8 passed/);
 assert.deepEqual(h.reports,[]);
});
