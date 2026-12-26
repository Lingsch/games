// Pass earlier developer source folders, each containing src/core and package.json.
// Use synthetic fixtures only. No access to browser storage or player profiles.
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {GAMES,Run,Profile} from '../src/core/index.js';
import {createStore} from '../src/ui/save-storage.js';
import {checkpoint} from '../src/ui/recovery.js';
import {exportBackup,previewBackup} from '../src/ui/backup.js';
function store() {
  const m=new Map();
  return createStore(()=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}));
}
const dirs=process.argv.slice(2);
if(!dirs.length)throw Error('Provide at least one prior source directory.');
for(const dir of dirs) {
  const old=await import(pathToFileURL(resolve(dir,'src/core/index.js')));
  const {version}=JSON.parse(await fs.readFile(resolve(dir,'package.json'),'utf8'));
  const from=store(), records=old.Profile.load(null);
  let count=0;
  for(const [game,G] of Object.entries(old.GAMES)) {
    records.s[game].wins=1;records.s[game].runs=2;records.s[game].clears.standard=[1];
    for (const deck of Object.keys(G.decks)) for(let heart=1;heart<=8;heart++){
      const seed='MIGRATE-'+version+'-'+game+'-'+deck+'-'+heart;
      assert.ok(GAMES[game].decks[deck],seed);
      const r=old.Run.start({game,deck,heart,seed,profile:records});
      r.sit();
      const before=JSON.parse(JSON.stringify(r.save()));
      const active=Run.load(before), v=active.table.view(), stable=active.save();
      for (const k of ['deck','game','heart','gate','seed','curve','round','gold','phase']) assert.equal(stable[k],before[k],seed+' '+k);
      assert.deepEqual(stable.rng,before.rng,seed+' run RNG');
      assert.equal(v.phase,r.table.view().phase,seed);
      assert.equal(v.score,r.table.view().score,seed);
      assert.equal(v.bet,r.table.view().bet,seed);
      assert.deepEqual(Run.load(stable).save(),stable,seed+' second load');
      from.set('run.'+game,checkpoint(r));count++;
    }
  }
  from.set('profile',records.save());
  const dest=store(), p=await previewBackup(dest,await exportBackup(from,'3.5.0'));
  p.apply();
  const profile=Profile.load(dest.get('profile'));
  for(const game in old.GAMES){
    assert.equal(profile.s[game].wins,1);
    assert.ok(profile.beaten(game,'standard',1));
    assert.ok(Run.load(dest.get('run.'+game).d).table.view());
  }
  console.log(version,count,'active tables migrated, profile and backup restored');
}
