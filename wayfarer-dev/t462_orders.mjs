// Finite map edges and interrupted old assignments. Ages include the exact
// distance that formerly wrapped through the four lands, plus a second lap.
import assert from 'node:assert/strict';
import './scene-fixture.mjs';
import {S,X} from '../wayfarer/js/core.js';
import * as F from '../wayfarer/js/farscript.js';
import * as R from '../wayfarer/js/rules.js';
import '../wayfarer/js/farrav.js';
X.toast=()=>{};
const {destination,repairOrders}=X.farRavTest;
let cases=0,repaired=0;
for(const [size,n] of Object.entries(F.SIZES)){
  for(const [dir,id,dx,dy] of [['north','lich',0,-1],['east','titan',1,0],['south','green',0,1],['west','gold',-1,0]]){
    R.newGame({people:'human',calling:'sellsword'});
    S.seed=357142;S.worldSize=size;
    const from=F.landAt(S.seed,dx,dy,size), f={day:0,pace:6,held:0};
    S.world.far={lands:{},fronts:{[dir]:f},rav:{id}};
    for(const d of [1,2,3,n/2-1,n/2,n-1,n,n+1,2*n,2*n+1,36000]){
      f.day=1-6*(d-2);
      const next=destination(from,dir);
      assert.notEqual(next.id,'far_0_0');
      assert.notEqual(next.id,from.id);
      assert.ok(!next.makers && next.town);
      cases++;
    }
    for(const land of ['far_0_0','far_'+n/2+'_'+n/2]){
      const q=S.world.far.rav.task={land,text:'Visit the square.',done:0};
      repairOrders();
      assert.notEqual(q.land,land);
      assert.equal(JSON.parse(localStorage.getItem(R.KEY)).world.far.rav.task.land,q.land);
      const count=S.journal.length;
      repairOrders();assert.equal(S.journal.length,count);
      q.land=land;q.done=1;
      repairOrders();assert.equal(q.land,land);
      repaired++;
    }
  }
}
console.log('Envoy routes',cases,'legacy recoveries',repaired);
