import assert from 'node:assert/strict';

// Read the gold band and the active steel pin from the canvas draw calls.
// Each tap goes through Set the pin. No lock state or pin timing is supplied.
function pickDesk({G,use},desk) {
  const cv=document.getElementById('pinc'), button=document.getElementById('pinSet');
  const g=document.createElement('canvas').getContext('2d');
  const raf=globalThis.requestAnimationFrame, timeout=globalThis.setTimeout;
  const remove=globalThis.removeEventListener;
  let band, tops, frame, tap, finish;
  g.fillRect=(x,y,w,h)=>{ if(w===272)band=[y,y+h]; };
  g.roundRect=(x,y,w,h)=>{ if(h===14&&w<40)tops.push(y+15); };
  cv.getContext=()=>g;
  button.addEventListener=(k,fn)=>{ if(k==='click')tap=fn; };
  try{
    globalThis.removeEventListener=()=>{};
    globalThis.requestAnimationFrame=fn=>{frame=fn;};
    globalThis.setTimeout=(fn,ms,...args)=>ms===220?(finish=fn):timeout(fn,ms,...args);
    use(desk);
    assert.equal(G.menu,'lock');
    const now=performance.now();
    for(let i=0;i<600 && G.menu==='lock' && !finish;i++){
      tops=[];
      frame(now+i*1000/30);
      const cur=Number(document.getElementById('pinS').innerHTML.match(/Pins (\d+)/)[1]);
      if(tops[cur]>=band[0] && tops[cur]<=band[1])tap();
    }
    // A second tap while the last pin turns must not address a missing pin.
    assert.ok(finish);tap();finish();
    assert.equal(G.menu,'loot');
  } finally {
    globalThis.requestAnimationFrame=raf;
    globalThis.setTimeout=timeout;
    if(remove)globalThis.removeEventListener=remove;
    else delete globalThis.removeEventListener;
  }
}

export async function earn(ctx) {
  const {S,G,X,Q,R,out,inside,walk,talk,step,until,checkpoint,train,actor,
    objTo,ob,use,press,close,modal,trace,dayOf,hourOf}=ctx;
  function note(stage){checkpoint(stage);trace(stage,dayOf(),hourOf(),G.menu,S.bounty);}
  function compass(id,target){
    if(S.track!==id)X.follow(id);
    const goal=X.guideTest.goal(),dest=typeof target==='string'?actor(target):target;
    assert.ok(dest && goal?.here,id+' needs a local target in '+G.cell.id);
    assert.deepEqual([goal.id,goal.x,goal.z],[id,dest.x,dest.z],id+' → '+dest.name);
    assert.ok(goal.text.includes(dest.name));
  }
  out();walk({x:2,z:1});
  talk('thorne','Your tower');
  assert.equal(Q.st('folly'),10);
  talk('plumb','Come down');
  assert.equal(Q.st('folly'),20);
  walk({x:2,z:1});
  until(9);inside('watch');compass('folly','ilse');
  talk('ilse',"A hole under Gharro's tower");
  assert.equal(Q.flag('follyEnd'),'watch');
  note('The Folly');out();
  talk('plumb','The hill');
  assert.equal(Q.st('shore'),10);
  walk({x:2,z:1});
  inside('hobb');compass('shore','hobb');
  const cash=S.gold;
  talk('hobb','Pit props (80)','Eighty, then.');
  assert.equal(S.gold,cash-80);
  assert.equal(R.itemCount('x_props'),1);
  out();
  until(13);inside('inn');
  talk('bryn','Where does it all go?');
  assert.ok(S.world.unlocked.d_cellarhatch);
  out();
  use(objTo('cellars'));assert.equal(G.cell.id,'cellars');
  const gate=G.cell.objs.find(o=>o.lockId==='d_cellar');
  compass('cellars','odd');
  talk('odd','I am here to see Mags','Twice, then once. Bryn sent me.');
  assert.ok(Q.flag('cellarIn'));
  compass('shore','odd');
  talk('odd','Shoring the town','Here are the props.');
  assert.equal(Q.flag('shoreEnd'),'osric');
  assert.equal(R.itemCount('x_props'),0);
  note('The Hill’s Weight');
  use(gate);compass('cellars','mags');talk('mags','Work');
  assert.equal(Q.st('cellars'),20);
  use(gate);
  compass('cellars',ob('rathoard'));
  use(ob('rathoard'));
  press('take','x_sticks');close();
  assert.equal(Q.st('cellars'),30);
  train();use(gate);compass('cellars','mags');talk('mags','Your tally sticks');
  assert.equal(Q.flag('cellarEnd'),'mags');
  assert.equal(R.itemCount('x_sticks'),0);
  // Take the supplies Mags offers as payment and leave the rest in place.
  use(actor('mags'));
  for(const label of ['The back shelf','Look along the back shelf']){
    const action=[...modal.firstElementChild.markup.matchAll(/data-a="(a\d+)">([^<]*)<\/button>/g)].find(m=>m[2]===label);
    assert.ok(action,label);press(action[1]);
  }
  assert.equal(G.menu,'loot');
  press('take','lockpick');press('take','p_unseen');close();
  note('Further Downstairs');
  use(gate);out();
  until(9);inside('bank');
  talk('edwin','Can I help?');out();
  assert.equal(Q.st('ledger'),10);
  inside('registrar');
  const desk=G.cell.objs.find(o=>o.key==='k_registrar');
  assert.ok(desk && R.itemCount('lockpick'));
  compass('ledger',desk);
  assert.ok(R.useItem('p_unseen'));
  step({...ctx.blank(),sneakTap:true});
  walk({x:4.15,z:-1.3},.22);
  for(let i=0;i<16;i++)step();
  trace('desk',ctx.pos(ctx.p),ctx.p.sneak,ctx.p.an.speed,G.ents.filter(e=>e.key).map(e=>[e.name,ctx.pos(e),e.sees]));
  pickDesk(ctx,desk);
  press('take','x_ledger2');close();
  assert.equal(Q.st('ledger'),20);assert.equal(S.bounty,0);
  step({...ctx.blank(),sneakTap:true});
  out();inside('bank');compass('ledger','edwin');talk('edwin',"Tally's second ledger");
  assert.ok(Q.flag('tallyJailed'));assert.equal(R.itemCount('x_ledger2'),0);
  step();assert.equal(S.world.lines.folly.end.proper,'propped');
  note('The Second Ledger');out();
  inside('store');talk('odda','Trade');
  for(let i=0;i<4;i++)press('buy','p_heal');
  close();assert.ok(R.itemCount('p_heal')>=4);out();
}

export async function explore(ctx){
 const {G,S,X,Q,use,ob,press,step,walk,talk,train,stairs,fight,spot,checkpoint,witness,modal}=ctx;
 stairs('warshaft');
 train();
 use(ob('tunnelwest'));
 assert.deepEqual([Q.st('west1'),Q.st('west2'),G.cell.id],[100,10,'undercity_d1']);
 checkpoint('West tunnel');
 stairs('undercity');
 train();
 const boss=G.ents.find(e=>e.mk==='enginewarden');
 talk('ell','What are you doing down here?');
 for(const wheel of G.cell.objs.filter(o=>o.id?.startsWith('gear')))use(wheel);
 if(!boss.dead)fight(boss);
 assert.equal(Q.st('west2'),100);
 talk('ell','Thank you, Quartermaster');
 use(ob('liftup'));
 talk('pask','Were you waiting for me?','Lead on, Deputy.');
 step();
 assert.equal(X.playerLand(),'west');
 assert.equal(Q.st('west4'),20);
 assert.equal(S.track,'west4');
 checkpoint('Lift-Head');
 walk(spot('redmesa'),10);
 witness('plumb');
 talk('plumb','How did Odd do with the props?');
 assert.match(modal.firstElementChild.markup,/upside down/);
}
