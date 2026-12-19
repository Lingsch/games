// node verify.mjs /path/to/patched-game
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {pathToFileURL} from 'node:url';
const js = path.resolve(process.argv[2], 'wayfarer/js');
const {usesGiltGuard, poseGiltGuard} = await import(pathToFileURL(path.join(js,'gilt-guard.js')));
const combat = fs.readFileSync(path.join(js,'combat.js'),'utf8');
const game = fs.readFileSync(path.join(js,'game.js'),'utf8');
const chars = fs.readFileSync(path.join(js,'chars.js'),'utf8');
assert.match(game,/st\.giltGuard = e !== p && usesGiltGuard/);
assert.match(chars,/if \(st\.giltGuard\) poseGiltGuard\(T, st.act\)/);
function declaration(name) {
  const match = combat.match(new RegExp('(?:export )?const ' + name + ' = [^;]+;'));
  assert.ok(match, name);
  return match[0].replace('export ', '');
}
const swing = combat.slice(combat.indexOf('function mobSwing('),combat.indexOf('export function updateAI'));
const portion = combat.slice(combat.indexOf('export function updateAI'), combat.indexOf('  A.scan =')).replace('export ','') + '}';
const base = () => Object.fromEntries(['armL','foreL','armR','foreR','spine','legL','legR'].map(k=>[k,[0.17,-0.1,0.04]]));
const target = {x:0,z:1,r:0.4};
const foe = {mk:'giltshield', model:{kind:'human',gear:{weapon:{type:'sword'},shield:{}}}, x:0,y:0,z:0,r:.4,yaw:0,
 def:{lvl:7,dmg:13,wall:1}, ai:{tgt:target},an:{}, lvl:7};
assert.ok(usesGiltGuard(foe,true));
for(const override of [{mk:'risenshield'},{dead:true},{stun:1},{yielded:true},{ai:{}},{model:{kind:'human',gear:{}}}])
  assert.ok(!usesGiltGuard({...foe,...override},true));
assert.ok(!usesGiltGuard(foe,false));
const approach=base();poseGiltGuard(approach,null);assert.ok(approach.armL[0]<-1);assert.deepEqual(approach.legR,base().legR);
let hits = 0, random = 0, selected = 0;
const math = Object.create(Math);
math.random = ()=>random;
const ctx = vm.createContext({ Math:math, P:()=>target, X:{}, V:{mark(){},burst(){}}, rnd:(a,b)=>(a+b)/2,
 pick:a=>a[selected], fxHas:()=>false, angDiff:(a,b)=>b-a, dist:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
 e:foe,t:target,damage:()=>{hits++} });
vm.runInContext(declaration('HITU')+declaration('FOEMOVES')+swing+portion,ctx);
for(const [kind,roll,index] of [['slash1',.9,0],['slash2',.9,1],['thrust',.9,2],['slam',0,0]]) {
  random=roll;selected=index;hits=0;
  vm.runInContext('mobSwing(e,t,e.def)',ctx);
  const {hitU,dur,name}=foe.act;
  assert.equal(name,kind);
  for (const hz of [30,60]) {
    for(let frame=0;frame<=Math.ceil(dur*hz);frame++){
      const u=Math.min(1,frame/(dur*hz)), T=base();
      poseGiltGuard(T,{name,u,h:hitU});
      assert.ok(Object.values(T).flat().every(Number.isFinite));
      assert.deepEqual(T.legL,base().legL);
    }
  }
  const contact=base();
  poseGiltGuard(contact,{name,u:hitU,h:hitU});
  for(const k of Object.keys(contact)) for(let i=0;i<3;i++)assert.ok(Math.abs(contact[k][i]-base()[k][i])<1e-10);
  const tell=base();
  poseGiltGuard(tell,{name,u:hitU*.5,h:hitU});
  if(kind==='slam')assert.ok(tell.armR[0]<-2.5);
  ctx.dt=dur*hitU-.0001;vm.runInContext('updateAI(e,dt)',ctx);assert.equal(hits,0);
  ctx.dt=.0002;vm.runInContext('updateAI(e,dt)',ctx);assert.equal(hits,1);
  ctx.dt=dur;vm.runInContext('updateAI(e,dt)',ctx);assert.equal(hits,1);assert.equal(foe.act,null);
}
console.log('Guard eligibility, approach, four enemy attacks, 30/60 Hz sampling, original contact and single damage event passed.');
