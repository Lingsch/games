// Shared display and carried models, in metres with the base at y=0.
import {Vector3} from './three.js'
import {GB} from './geo.js'
import {gearGeometry,whenGear} from './gearart.js'

const soups={f_stew:[0xa1552e,0xa94726],f_chowder:[0xe4c699,0xe9d8ad],f_beans:[0x854331,0x733824]}
const foods=new Set(['f_apple','f_harryapple','f_bread','f_bun','f_cheese','f_turnip','f_jam',...Object.keys(soups)])
export const isFood=id=>foods.has(id)
export function marketGeometry(id,variant=0){
 if(!foods.has(id))return null
 const hd=gearGeometry(id==='f_harryapple'?'apple':id.slice(2)); if(hd)return hd
 const gb=new GB()
 if(id==='f_apple'||id==='f_harryapple'){
  const blush=[0xca412d,0xb84f29,0xa73532,0xd2552c][variant%4]
  gb.lathe([[0,.008],[.028,.001],[.049,.013],[.065,.039],[.074,.079],
   [.072,.105],[.061,.124],[.042,.131],[.021,.119],[0,.111]],20,{
   col:[0x832b26,blush],def:v=>{
    const fold=1+.035*Math.cos(5*Math.atan2(v.x,v.z))*(.4+Math.abs(v.y-.07)*7)
    v.x*=fold;v.z*=fold
   }})
  gb.cyl(.003,.004,.032,8,{p:[.004,.127,0],r:[0,0,-.25],col:0x593b24})
  gb.sph(.018,10,5,{p:[.02,.141,0],s:[1,.14,.46],r:[0,.28,.18],col:[0x526530,0x919846]})
 }else if(id==='f_bread'||id==='f_bun'){
  const long=id==='f_bread'?1.65:1.04
  gb.lathe([[0,.001],[.076,.002],[.105,.026],[.111,.06],[.093,.104],[.06,.128],[0,.139]],20,{s:[long,1,1],col:[0x925329,0xe2aa64]})
  for(const side of [-1,0,1])gb.sph(.035,10,5,{p:[side*.049*long,.131-.013*Math.abs(side),0],r:[0,.42,0],s:[.40,.09,1.2],col:0xf0d197})
 }else if(id==='f_cheese'){
  gb.lathe([[0,0],[.116,0],[.125,.012],[.124,.083],[.116,.093],[0,.093]],18,{col:[0xb07c35,0xf1c961]})
  for(const y of [.018,.073])gb.cyl(.1255,.1255,.005,18,{p:[0,y,0],col:0xca973f,open:true})
 }else if(id==='f_turnip'){
  gb.lathe([[0,0],[.021,.023],[.058,.045],[.077,.08],[.063,.11],[.026,.125],[0,.122]],16,{col:[0xe9ddc6,0x965f84]})
  for(const side of [-1,0,1])gb.sph(.04,10,5,{p:[side*.018,.151,0],r:[0,side*.5,-side*.56],s:[.29,1,.13],col:[0x526b31,0x8aa349]})
 }else if(id==='f_jam'){
  gb.lathe([[0,0],[.06,0],[.071,.012],[.071,.11],[.058,.129],[.059,.145],[0,.145]],16,{col:[0x64273b,0xb64751]})
  gb.cyl(.071,.077,.021,14,{p:[0,.147,0],col:0xe9d4ae})
  gb.torus(.065,.004,5,16,{p:[0,.135,0],r:[Math.PI/2,0,0],col:0x76502e})
 }else{
  const [broth,topping]=soups[id]
  gb.lathe([[0,0],[.052,0],[.083,.019],[.126,.075],[.13,.092],[.124,.1],[.117,.094],[.112,.082],[.077,.040]],20,{col:[0x704532,0xb98453]})
  gb.cyl(.116,.111,.012,20,{p:[0,.083,0],col:broth})
  for(let i=0;i<7;i++){
   const a=i*2.4,r=.028+.013*(i%4)
   gb.sph(.017,8,5,{p:[r*Math.cos(a),.09,r*Math.sin(a)],s:[1.25,.46,.76],r:[0,a,0],col:i%3?topping:0x819454})
  }
 }
 return gb.build(true)
}

// Keep the GLB node, material, picking pivot, and authored bounds.
export function fitStockFruit(mesh,variant){
 mesh.geometry.computeBoundingBox();const box=mesh.geometry.boundingBox.clone()
 fit(mesh,variant,box);if(!gearGeometry('apple'))whenGear('apple',()=>fit(mesh,variant,box))
}
function fit(mesh,variant,old){
 const fruit=marketGeometry('f_apple',variant).clone()
 fruit.computeBoundingBox()
 const fresh=fruit.boundingBox
 // Even in the room, though the packed shelf node may be scaled unevenly: undo that, then use one scale. It stands on the old base.
 const n=mesh.getWorldScale(new Vector3());n.set(Math.abs(n.x)||1,Math.abs(n.y)||1,Math.abs(n.z)||1)
 const a=old.getSize(new Vector3()).multiply(n),b=fresh.getSize(new Vector3()),k=Math.min(a.x/b.x,a.y/b.y,a.z/b.z)
 const c=old.getCenter(new Vector3()),f=fresh.getCenter(new Vector3()),q=new Vector3(k,k,k).divide(n)
 fruit.scale(q.x,q.y,q.z).translate(c.x-f.x*q.x,old.min.y-fresh.min.y*q.y,c.z-f.z*q.z)
 mesh.geometry=fruit
}
