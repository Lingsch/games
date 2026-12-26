import test from 'node:test';
import assert from 'node:assert/strict';
import {Profile, Run, GAMES} from '../src/core/index.js';
import {progressKeys, beginRun} from '../src/core/progress.js';
import {TRIALS} from '../src/content/trials.js';
import {checkpoint} from '../src/ui/recovery.js';
import {createStore,saveKey} from '../src/ui/save-storage.js';
import {exportBackup,previewBackup,repairRestore,fileLimit} from '../src/ui/backup.js';

function device() {
  const db=new Map();
  let fault;
  const store=createStore(()=>({
    getItem:k=>db.get(k)??null,
    setItem(k,v){if(!fault?.(k,v))db.set(k,v)},
    removeItem(k){if(!fault?.(k))db.delete(k)},
  }));
  return Object.assign(store,{db,fail:f=>fault=f});
}
function populate(store) {
  const profile=Profile.load(null);
  store.set('seen',['lie.start','slap.start']);
  store.set('trials',{lie:{[TRIALS.lie[0].id]:1}});
  for (const game in GAMES) {
    const p=profile.s[game];
    p.wins=1;p.runs=2;p.losses=1;p.clears.standard=[1];
    for(const mode of ['run','trial','custom']){
      const run=beginRun({game,mode,profile,deck:'standard',seed:'TRANSFER',trial:TRIALS[game][0].id});
      if(mode!=='custom')run.sit();
      store.set(saveKey(run.s),checkpoint(run));
    }
  }
  store.set('profile',profile.save());
  return store;
}
const copy=store=>exportBackup(store,'3.5.0');
const values=store=>Object.fromEntries(store.db);

test('all nine independent slots, records and trial flags travel without unrelated data',async()=>{
  const src=populate(device()), dst=device();
  src.set('settings',{speed:4});src.set('mode','lie');src.db.set('unrelated','private');
  const text=await copy(src);
  assert(!text.includes('private'));
  assert.deepEqual(Object.keys(JSON.parse(text).body.data),progressKeys);
  dst.set('settings',{speed:1});dst.db.set('unrelated','keep');
  const initial=values(dst), p=await previewBackup(dst,text);
  assert.deepEqual(values(dst),initial);
  for(const game in GAMES)assert.deepEqual(p.totals[game],{wins:1,runs:3});
  const undo=p.apply();
  for(const k of progressKeys)assert.deepEqual(dst.get(k),src.get(k));
  assert.equal(dst.db.get('unrelated'),'keep');assert.equal(dst.get('settings').speed,1);
  undo();assert.deepEqual(values(dst),initial);
});

test('one fresh run with no stored profile survives export and import',async()=>{
  const store=device(), run=Run.start({game:'cheat',seed:'FIRST'});run.sit();
  store.set('run.cheat',checkpoint(run));
  const other=device(), p=await previewBackup(other,await copy(store));
  p.apply();assert.deepEqual(Run.load(other.get('run.cheat').d).save(),run.save());
  assert.deepEqual(other.get('profile'),Profile.load(null).save());
  await assert.rejects(copy(device()),/No progress/);
});

test('stale previews and stale undo cannot replace a newer save',async()=>{
  const text=await copy(populate(device())), dst=device();
  const p=await previewBackup(dst,text);
  dst.set('seen',['lie.start']);
  assert.throws(p.apply,/progress changed/);
  const undo=(await previewBackup(dst,text)).apply();
  dst.set('run.lie',undefined);
  assert.throws(undo,/progress changed/);assert.equal(dst.get('run.lie'),undefined);
});

test('invalid file, damaged checksum and wrong game never write to storage',async()=>{
  const src=populate(device()),dst=populate(device()),initial=values(dst);
  const text=await copy(src);
  for(const broken of ['{','{}',text.slice(0,-10),text.replace('TRANSFER','MODIFIED'), 'x'.repeat(fileLimit+1)]) {
    await assert.rejects(previewBackup(dst,broken),/incomplete/);
    assert.deepEqual(values(dst),initial);
  }
  src.set('run.lie',src.get('run.cheat'));await assert.rejects(copy(src),/incomplete/);
  src.set('run.lie',undefined);src.set('profile',{...src.get('profile'),...JSON.parse('{"__proto__":{}}')});
  await assert.rejects(copy(src),/incomplete/);
});

test('a failure at any individual write rolls the whole restore back, including a silent discard',async()=>{
  const text=await copy(populate(device()));
  for(const k of ['restoreInProgress',...progressKeys]){
    const dst=device();dst.set('seen',['old']);dst.set('profile',Profile.load(null).save());
    const initial=values(dst),p=await previewBackup(dst,text);
    let once=true;
    dst.fail(key=>{if (key==='lcs.'+k && once){once=false;return true}});
    assert.throws(p.apply,/storage/);
    assert.deepEqual(values(dst),initial,k);
  }
});

test('boot recovery cancels a half-completed restore without clobbering newer writes',async()=>{
  const src=populate(device()), dst=device();
  const {body:{data:next}}=JSON.parse(await copy(src));
  const old={profile:Profile.load(null).save()};
  dst.set('restoreInProgress',{old,next});dst.set('profile',next.profile);dst.set('run.lie',next['run.lie']);dst.set('seen',['newer-tab']);
  dst.fail(key=>key==='lcs.profile');
  assert.equal(repairRestore(dst),'blocked');
  dst.fail(null);
  assert.equal(repairRestore(dst),'repaired');
  assert.deepEqual(dst.get('profile'),old.profile);assert.equal(dst.get('run.lie'),undefined);
  assert.deepEqual(dst.get('seen'),['newer-tab']);assert.equal(repairRestore(dst),'clean');
});
