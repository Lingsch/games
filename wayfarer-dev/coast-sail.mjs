// Navigate by the actual helm, fire key, boat interaction and quest phases.
// Starting point is the middle pier, west side, at the Saltmarrow berth.
import assert from 'node:assert/strict';
import {G,S,X,angDiff} from '../wayfarer/js/core.js';
import * as Gm from '../wayfarer/js/game.js';
import {Q} from '../wayfarer/js/quests.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const direction=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export function sailToMourne({step,log=()=>{},checkpoint=()=>{}}){
  const dt=.05, F=X.fleetTest;
  let frames=0, low=G.player.hp, shots=0, first=false;
  function move(yaw=0,amount=0,fire=false){
    const a=yaw-G.camYaw;
    step({camDX:0,camDY:0,zoom:0,mx:Math.sin(a)*amount,my:-Math.cos(a)*amount,atk:fire},dt);
    if(fire&&F.balls.some(b=>b.who==='mine'&&b.t<=dt))shots++;
    low=Math.min(low,G.player.hp);
    assert.ok(!G.player.dead,'lost at sea');
    frames++;
  }
  if(!G.player.boat){
    move();
    if(G.focus?.ob!==F.SB().ob)move(direction(G.player,F.SB().ob),.7);
    assert.equal(G.focus?.ob?.boatKey,'ship','board the warship from the middle pier');
    Gm.interact();move();
  }
  assert.ok(G.player.boat&&G.cell.boat===F.SB());
  const position=()=>{
    const b=S.world.boat;
    return [frames,Math.round(b.x),Math.round(b.z),Math.round(G.player.hp),F.ghosts.filter(g=>!g.sunk).length,shots];
  };
  const landing=G.cell.spots.mournelanding;
  const berth={x:landing.x,z:landing.z+12};
  log('aboard',position());
  while(Q.st('salt13')===10&&frames<3600){
    const b=S.world.boat;
    const targets=F.ghosts.filter(g=>!g.sunk).sort((a,c)=>dist(a,b)-dist(c,b));
    const g=targets[0];
    if(!g)move(direction(b,berth),1);
    else {
      if(!first){first=true;log('fleet',position());}
      const d=dist(g,b);
      const bearing=direction(b,g);
      const side=angDiff(b.yaw,bearing)>0?1:-1;
      const broadside=bearing-side*Math.PI/2;
      const lead=.85*Math.sin(g.yaw-bearing)*.22;
      if(d>40)move(bearing,1);
      else move(broadside+lead,d>34?.25:.52,d<34&&Math.abs(angDiff(b.yaw,broadside+lead))<.17);
      checkpoint({frames,shots});
    }
    if(frames%200===0)log('sailing',position());
  }
  log('fleet cleared',position());
  assert.equal(Q.st('salt13'),100);
  assert.equal(Q.st('salt14'),10);
  for(let i=0;i<1200;i++){
    const b=S.world.boat;
    if(G.cell.boat.land&&dist(b,berth)<7)break;
    move(direction(b,berth),dist(b,berth)>14?1:.45);
  }
  log('landing',position());
  assert.ok(G.cell.boat.land,'Mourne pier');
  assert.equal(G.focus?.ob?.boatKey,'ship');
  Gm.interact();move();
  assert.ok(!G.player.boat&&!G.player.swim&&dist(G.player,landing)<20);
  return {frames,low:Math.round(low),shots,sunk:S.stats.shipsSunk};
}
