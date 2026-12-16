import {vale,js,pick} from '../saltmarrow-tide/survey.mjs'
import fs from 'node:fs'
const {flat,ISLES}=await js('world'),{hash2}=await js('core')
const sites={}
const add=(key,x,z,yaw=0,y=vale.hgt(x,z)-.04,roll=0)=>sites[key]={origin:[x,y,z],yaw,roll}
for(const [key,yaw] of [['fortkell',-.3],['fortgrim',.4]]){
 const {x,z}=flat(key),y=vale.hgt(x,z)-.3
 add(key,x,z,yaw,y)
 for(const a of [-15,15])for(const b of [-15,15]){
  const h=7+hash2(a,b,x)*3
  add(key+(a<0?'_west':'_east')+(b<0?'_north':'_south'),x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw),yaw,y+4+h/2)
 }
}
const m=flat('mourne'),g=flat('shellhome')
add('mourne_gate',m.x,m.z+26,0,m.y-.4)
add('mourne_keep',m.x,m.z-4,0,m.y-.4)
add('mourne_crown',m.x,m.z-4,0,m.y+25.6)
add('mourne_landing',m.x,m.z+88*.92,0,1.42)
add('cove_landing',-400,-1296,-.7,1.525)
add('grotto',g.x,g.z-4,0,vale.hgt(g.x,g.z-4))
add('gull_isle',-150,-1238,0,vale.hgt(-150,-1238))
for(const [key,x,z,yaw,y,roll] of [
 ['packet',-41.5,-1082,0,-.6],['lugger',27,-1084,0,-.6],['merchant',41.5,-1078,Math.PI,-.6],
 ['corsair',-390,-1310,-.7,-.6],['shoals',476,-1158,.9,-1,.35],['strand',-250,-1012,1.2,-1.2,-.3],['reef',-470,-1046,.3,-1.2,-.3],
 ['fishmongers',-10,-1012,.4],['orchard',11,-1013,-.5],['spices',12,-988,2.6],['fountain',6,-996,0],['notices',8,-1020,0]])add(key,x,z,yaw,y,roll)
const v=flat('gullsend')
add('jetty',v.x,v.z-30,0,1.525)
for(const [name,dx,dz,yaw] of [['tender',-8,-20,.4],['dory',7,-19,-.3],['skiff',-16,-17,1.2],['netwest',-4,-12,0],['neteast',5,-11,0]]){
 const x=v.x+dx,z=v.z+dz
 add(name,x,z,yaw,vale.hgt(x,z)-(yaw ? .1 : 0))
}
for(const [name,x,z] of [['wharf_west',-39,-1051],['wharf_east',40,-1051],['salt_load',-16,-1044],['cloth_load',17,-1044]])add(name,x,z,.24,vale.hgt(x,z))
const near=o=>Object.values(sites).some(({origin:[x,,z]})=>Math.hypot(x-o.x,z-o.z)<23)
export const inventory=JSON.parse(JSON.stringify({sites,objects:vale.objs.filter(near).map(pick),loose:(vale.loose||[]).filter(near).map(pick),platforms:vale.plat.filter(near),exclusions:vale.noBoat.filter(near)}))
if(process.argv[3]==='capture')fs.writeFileSync('coast.json',JSON.stringify(inventory,null,2)+'\n')
