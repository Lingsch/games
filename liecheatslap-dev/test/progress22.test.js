import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, Profile, Run } from '../src/core/index.js';
import { beginRun, restartRun, resetProgress, progressKeys, completion } from '../src/core/progress.js';
import { TRIALS } from '../src/content/trials.js';

function mock(fail) {
  const profile = Profile.load(null), slots = new Map(), trials = {};
  for(const g of Object.keys(GAMES)){
    const current=profile.s[g];
    current.wins=9;
    current.clears.standard=[1,2];
    current.looks.backs.night=true;
    current.open.decks.x=true;
    trials[g]={[TRIALS[g][0].id]:1};
    for (const key of ['custom.','heart.','deck.']) slots.set(key+g,g);
  }
  for (const k of progressKeys) slots.set(k,{t:'Table',d:{seed:k}});
  slots.set('trials',trials);
  slots.set('seen',['slap.start','any.gate','lie.tell']);
  slots.set('profile',profile.save());
  slots.set('settings',{playSpeed:2,tips:false});
  slots.set('mode','cheat');
  slots.set('other','untouched');
  const store = { get:k=>slots.get(k), set(k,v){
    if (k===fail) {fail=null;return false;}
    if (v===undefined)slots.delete(k);else slots.set(k,v);
    return true;
  }};
  return {profile,store,slots};
}
test('Start over across all games removes every run and preset but keeps preferences',()=>{
  const {store,profile,slots}=mock();
  const reset=resetProgress(store,profile,'all');
  assert.deepEqual(reset.save(),Profile.load(null).save());
  assert.deepEqual([...slots.keys()].sort(),['mode','other','profile','seen','settings','trials']);
  assert.deepEqual(store.get('settings'),{playSpeed:2,tips:false});
  assert.deepEqual(store.get('trials'),{});
  assert.deepEqual(store.get('seen'),[]);
  assert.equal(store.get('mode'),'slap');
  assert.deepEqual(Profile.load(store.get('profile')).save(),reset.save());
});
test('A storage error restores the prior save and leaves unrelated keys intact',()=>{
  const {store,profile,slots}=mock('profile'), before=structuredClone(slots);
  assert.equal(resetProgress(store,profile,'all'),null);
  assert.deepEqual(slots,before);
  assert.throws(()=>resetProgress(store,profile,'unknown'));
  assert.deepEqual(slots,before);
});
for(const [game,G] of Object.entries(GAMES)){
  test(game+' reset leaves other games and their trial and custom slots intact',()=>{
    const {store,profile}=mock();
    const p=resetProgress(store,profile,game);
    for(const g of Object.keys(GAMES)){
      if(g===game)assert.deepEqual(p.s[g],Profile.load(null).s[g]);
      else assert.deepEqual(p.s[g],profile.s[g]);
      for(const k of ['run.'+g,'run.'+g+'.custom','run.'+g+'.trial','heart.'+g,'deck.'+g,'custom.'+g])
        assert.equal(!!store.get(k),g!==game);
      assert.equal(!!store.get('trials')[g],g!==game);
    }
    assert.equal(store.get('seen').some(k=>k.startsWith(game+'.')),false);
    assert.equal(store.get('mode'),'cheat');
  });
  test(game+' restarts a saved game from the original opening, with no shop purchases or changes',()=>{
    const profile=Profile.load(null);
    for(const opts of [{},{mode:'classic'},{mode:'custom',gates:4,shared:false,rules:{bets:2}},
      ...TRIALS[game].map(t=>({mode:'trial',trial:t.id}))]){
      const run=beginRun({game,seed:'REWIND',profile,...opts}), first=run.save();
      if (opts.trial) assert.deepEqual(run.s.jokers.map(j=>j.id),TRIALS[game].find(t=>t.id===opts.trial).jokers);
      run.pay(41,'test');
      run.addJoker();
      run.sit();
      const after=restartRun(Run.load(run.save()),profile);
      assert.deepEqual(after.save(),first);
    }
  });
  test(game+' progress counts only active decks and trial IDs and includes all new entries',()=>{
    const p=Profile.load(null), state=p.s[game];
    state.clears.retired=[1,2,3];
    const trials={[game]:{retired:1}};
    for (const id of Object.keys(G.decks)) state.clears[id]=[1,2,3,4,5,6,7,8];
    for (const t of TRIALS[game]) trials[game][t.id]=1;
    for (const kind of ['joker','god','spell','curse','amulet','rival','gatekeeper'])
      state.found[kind]=Object.fromEntries(Object.keys(G[kind+'s']).map(id=>[id,true]));
    const record=completion(p,game,trials);
    assert.deepEqual(record.checks,[320,320]);
    assert.deepEqual(record.mastered,[40,40]);
    assert.deepEqual(record.trials,[15,15]);
    assert.deepEqual(record.collection,[249,249]);
    assert.deepEqual(record.legends,[10,10]);
  });
  test(game+' curse respects goals, old finds stay eligible and trial starters grant no unlocks',()=>{
    const profile=Profile.load(null);
    const r=beginRun({game,seed:'FRESH',profile});
    for(let i=0;i<90;i++){
      const j=r.make('joker',null,{rarity:'L'});
      assert.equal(G.jokers[j.id].r,'L');
      assert.ok(profile.open(game,'jokers',j.id));
      assert.notEqual(G.jokers[r.make('joker').id].r,'L');
    }
    const locked=Object.values(G.jokers).find(j=>j.r==='L'&&j.need);
    const snapshot=profile.save();
    snapshot[game].found.joker={[locked.id]:true};
    assert.ok(Profile.load(snapshot).open(game,'jokers',locked.id));
    for(const trial of TRIALS[game].slice(-3)){
      const t=beginRun({game,profile,seed:'LENT',mode:'trial',trial:trial.id});
      assert.equal(G.jokers[t.s.jokers[0].id].r,'L');
      assert.deepEqual(profile.record(t),[]);
    }
    assert.deepEqual(profile.save(),Profile.load(null).save());
  });
}
test('Casting two spells at the table, including after a reload, adds both to the collection once',()=>{
  const first=Run.start({game:'slap',seed:'SCRIBE'});
  first.addItem('spell','s_hour');
  first.addItem('spell','s_dusk');
  assert.ok(first.sit().useItem(0));
  const next=Run.load(first.save());
  assert.ok(next.table.useItem(0));
  assert.equal(next.s.used,'s_dusk');
  next.table.finish(true,'bet');
  next.settle();
  const profile=Profile.load(null);
  profile.record(next);profile.record(next);
  assert.equal(profile.s.slap.stats.spellsUsed,2);
  assert.deepEqual(profile.s.slap.found.spell,{s_hour:true,s_dusk:true});
});
