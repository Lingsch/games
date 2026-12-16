import {js,CHARS} from './survey.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {S,G}=await js('core'),{portraitFor}=await js('charmodels'),{makeLook}=await js('chars')
S.opts={newPeople:true,quality:1}
const placements=[]
for(const f of CHARS)for(const m of f.models)for(const lite of [false,true]){
 G.touch=lite
 const L=makeLook('fit',{creation:{v:1,form:f.k,variant:m.f},hat:null,beard:0})
 let t
 for(let i=0;i<300&&!t;i++){t=portraitFor(L);if(!t)await new Promise(r=>setTimeout(r,10))}
 assert(t)
 const hip=t.joints.pelvis.w.y,shoulder=t.joints.armL.w,sp=t.jn.indexOf('spine'),width=Math.abs(shoulder.x)
 let front=width*.68
 for(let i=0;i<t.creation.ornament;i++)if(t.J[i]===sp&&t.P[3*i+1]<hip+(shoulder.y-hip)*1.02)front=Math.max(front,t.P[3*i+2])
 placements.push({variant:m.f,lite,hip,shoulderY:shoulder.y,halfWidth:width,depth:front*1.035})
}
const data=JSON.stringify({version:1,space:'unscaled rest metres',joint:'spine',slots:['coat','mantle','belt','badge'],objects:[],placements},(_,x)=>typeof x==='number'?+x.toFixed(6):x,2)+'\n'
const path='wardrobe.placements.json'
if(process.argv.includes('--write'))fs.writeFileSync(path,data)
else assert.equal(fs.readFileSync(path,'utf8'),data)
console.log('PASS',placements.length,'fittings')
