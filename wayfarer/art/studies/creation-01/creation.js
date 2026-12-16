import {dress} from './wardrobe.js'
import {adorn,glow,stain,dyes} from './adorn.js'
import {details,resident} from './lineage.js'
export function farLook(land,id,disaster){
 const o=resident(land,id,disaster),f=forms[o.index]
 return {hat:null,creation:clean({...o,v:1,form:f.k,variant:f.models[o.model%f.models.length].f})}
}
// Character creation 02. The visual lineage is separate from the four gameplay records.
import {CHARS} from './charlist.js'
const traits=[
 ['Cheekbones','cheek','round',0x238582],
 ['Gill fans','gill','round',0x2294bc],
 ['Crown feathers','crest','round',0xffae30],
 ['Brow ridge','ridge','diamond',0xff8230],
 ['Lower jaw','jaw','round',0xf2ac39],
 ['Canopy','canopy','diamond',0x3dcdb3],
 ['Horn spread','horns','bar',0xcade53],
 ['Veil flare','veil','round',0x69d9eb],
 ['Braid volume','braids','round',0x3cae95],
 ['Fin span','ear','diamond',0xffb33f],
 ['Ear span','ear','round',0xff9050],
 ['Crest height','crest','slit',0xbadb48],
 ['Feelers','antenna','round',0x62e2e2],
 ['Cap width','cap','round',0x48a9b4],
 ['Feelers','antenna','diamond',0xeab661],
 ['Crown width','cap','lens',0xffb747]
]
export const forms=CHARS.map((c,i)=>({...c,label:traits[i][0],part:traits[i][1],pupil:traits[i][2],iris:traits[i][3]}))
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
const step=v=>Number.isInteger(v)?clamp(v,-2,2):0
export const fields=['height','frame','head','jaw','depth','nose','spacing','size','angle','trait']
export function clean(input){
 if(input?.v!==1)return null
 const form=forms.find(f=>f.k===input.form)
 if(!form)return null
 const o={v:1,form:form.k,variant:form.models.some(m=>m.f===input.variant)?input.variant:form.models[0].f}
 for(const f of fields)o[f]=step(input[f])
 for(const [f,max] of [['iris',8],['pupil',4],['mood',3],['tone',6]])o[f]=Number.isInteger(input[f])?clamp(input[f],0,max):0
 return Object.assign(o,details(input))
}
export const pigmentNames=['Original','Copper','Dawn','Sea glass','Dusk','Frost','Sienna']
const pigments=[null,[1,.64,.37],[1,.72,.71],[.39,.85,.73],[.65,.57,.94],[.67,.87,1],[.71,.395,.245]]
const irisColors=[0,0x218e79,0x529fc7,0x525bb5,0x966542,0xf4a832,0xa6ce6e,0xb879ca,0xb7d4dc]
export const irisNames=['Original','Jade','Lagoon','Indigo','Hazel','Amber','Leaf','Orchid','Ice']
export const moods=['Resting','Bright','Resolute','Gentle']
const shapes=['Native','Round','Slit','Diamond','Bar']
export const shapeNames=shapes
export const isEye=n=>/^(eyes|eyeL|eyeR)$/.test(n)
export function sockets(T){
 const sockets=[-1,1].map(side=>({side,lo:[99,99,99],hi:[-99,-99,-99]}))
 for(let i=0;i<T.J.length;i++){
  const joint=T.jn[T.J[i]]
  if(!isEye(joint))continue
  const e=sockets[+(T.P[3*i]>0)]
  e.joint=joint
  for(let a=0;a<3;a++){
   const v=T.P[3*i+a]
   e.lo[a]=Math.min(e.lo[a],v);e.hi[a]=Math.max(e.hi[a],v)
  }
 }
 return sockets.map(({side,joint,lo,hi})=>{
  if(!joint)throw Error('Missing eye on '+T.file)
  return {side,joint,x:(lo[0]+hi[0])/2,y:(lo[1]+hi[1])/2,z:hi[2],w:(hi[0]-lo[0])/2,h:(hi[1]-lo[1])/2,d:hi[2]-lo[2]}
 })
}
// Generate a convex cornea, dark limbal ring, streaked iris, pupil and catchlights.
// Every face is wound toward +Z. The original eye joints remain animation targets.
function lens(e,form,o,lite,emit){
 const s=e.side,iris=glow[o.ruin]||irisColors[o.iris]||form.iris
 const rgb=h=>[(h>>16)/255,((h>>8)&255)/255,(h&255)/255]
 const dark=rgb(0x251831),pupil=rgb(0x160f22),shine=rgb(0xfff9e8),base=rgb(iris)
 const shape=o.pupil?shapes[o.pupil].toLowerCase():form.pupil
 const count=lite?20:40,slant=.063*o.angle+([0,.028,.109,-.079][o.mood])
 const squash=[1,1.035,.84,.89][o.mood],size=1+.061*o.size
 const w=e.w*size,h=e.h*size*squash,bulge=Math.min(w,h)*.53
 const shade=(c,g)=>c.map(v=>Math.min(1,v*g))
 function point(u,v,z,col){
  const x=e.x+s*e.w*.079*o.spacing+u*w
  const y=e.y+h*(v+s*u*slant)
  const depth=e.z+.002+z-bulge*(u*u+v*v)-s*u*w*.18
  const nx=2*bulge*u/w+s*.18,ny=2*bulge*v/h,len=Math.hypot(nx,ny,1)
  return [x,y,depth,nx/len,ny/len,1/len,...col]
 }
 function loop(rx,ry,z,color,cx=0,cy=0,diamond=false){
  return Array.from({length:count},(_,i)=>{
   const t=i*Math.PI*2/count,u=Math.cos(t),v=Math.sin(t),r=diamond?1/(Math.abs(u)+Math.abs(v)):1
   return point(cx+rx*u*r,cy+ry*v*r,z,typeof color==='function'?color(i,v):color)
  })
 }
 function link(a,b){
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   if(a.length===1)emit(a[0],b[i],b[j])
   else emit(a[i],b[i],b[j],a[i],b[j],a[j])
  }
 }
 const sclera=shape==='lens'?rgb(0x66472c):rgb(0xffefd7)
 const rx=shape==='bar'?.43:shape==='slit'?.135:.293,ry=shape==='bar'?.134:shape==='slit'?.56:.368
 const inner=loop(rx,ry,.0016,pupil,0,0,shape==='diamond')
 link([point(0,0,.0016,pupil)],inner)
 const a=loop(rx,ry,.0016,(i,v)=>shade(base,.89-.25*v),0,0,shape==='diamond')
 const b=loop(.51,.59,.001,(i,v)=>shade(base,1.09-.29*v+.14*Math.sin(i*4.57)))
 link(a,b);link(b,loop(.686,.746,.0007,shade(base,.52)))
 link(loop(.686,.746,.0007,dark),loop(.744,.795,0,dark))
 link(loop(.744,.795,0,sclera),loop(.919,.879,0,(i,v)=>shade(sclera,.87-.115*v)))
 link(loop(.919,.879,0,dark),loop(1.038,1.009,-.001,dark))
 link(loop(1.038,1.009,-.001,dark),loop(.965,.957,-.039,dark))
 for(const [u,v,r] of [[-.217,.392,.14],[.261,-.273,.055]]){
  link([point(u,v,.004,shine)],loop(r,r*w/h,.0036,shine,u,v))
 }
}
export function sculpt(T,o,lite){
 const form=forms.find(f=>f.k===o.form),eyes=sockets(T),eyeY=(eyes[0].y+eyes[1].y)*.5
 const unit=eyes[1].h,features=new Set(),head=new Set(['head'])
 for(const n in T.joints){
  for(let j=n;j;j=T.joints[j]?.parent)if(j==='head'){head.add(n);break}
  if(n.startsWith(form.part))features.add(n)
 }
 const frame=1+o.frame*.043,skull=1+.037*o.head,depth=1+.045*o.depth
 const offset=T.joints.head.w,chin=1+.069*o.jaw
 function warp(n,x,y,z){
  if(!head.has(n))return [x*frame*(features.has(n)?1+.094*o.trait:1),y,z*(1+.028*o.frame)]
  const cheek=Math.exp(-(((y-eyeY)/unit+.78)**2)*1.34)
  const lower=clamp((eyeY-y)/unit*.53,0,1)
  const anchor=T.joints[n]?.w||offset
  if(features.has(n)){
   const f=.112*o.trait
   if(form.part==='crest')y+=(y-anchor.y)*f
   else if(form.part==='jaw'){z+=(z-anchor.z)*f;y+=(y-anchor.y)*f*.5}
   else if(form.part==='antenna'){x+=(x-anchor.x)*f;y+=(y-anchor.y)*f}
   else x+=(x-anchor.x)*f
  }
  if(n==='head'||n==='jaw'){
   const u=x/unit,v=(y-eyeY)/unit
   const front=clamp((z-eyes[1].z*.47)/(unit*1.2),0,1)
   z+=o.nose*unit*.17*front*Math.exp(-u*u*1.59-(v+.61)**2*2.5)
   const lip=front*Math.exp(-((v+1.37)**2)*3.25-u*u*.7)
   y+=lip*unit*(u*u-.25)*[0,.28,-.185,.127][o.mood]
  }
  if(form.part==='cheek')x*=1+.042*o.trait*cheek
  if(form.part==='ridge')z+=unit*.119*o.trait*Math.exp(-(((y-eyeY)/unit-1.09)**2)*2)*clamp(z/.21,0,1)
  return [x*skull*(1+(chin-1)*lower),offset.y+(y-offset.y)*skull,z*skull*depth]
 }
 const joints={}
 for(const [n,j] of Object.entries(T.joints))joints[n]={...j,w:j.w.clone().set(...warp(n,j.w.x,j.w.y,j.w.z))}
 const pigment=pigments[o.tone]
 const mouth=[]
 const P=[],N=[],C=[],J=[],cw=[],source=[]
 const add=(ji,x,y,z,nx,ny,nz,r,g,b,i)=>{
  const n=T.jn[ji],face=head.has(n)
  const sx=face?skull:frame,sy=face?skull:1,sz=face?skull*depth:1+.028*o.frame
  const len=Math.hypot(nx/sx,ny/sy,nz/sz)||1
  if(i>=0&&(n==='head'||n==='jaw')&&z>eyes[1].z*.52){
   const u=x/unit,v=(y-eyeY)/unit
   const weight=Math.exp(-((v+1.68)**2)*3.1-u*u*.68)
   if(weight>.02)mouth.push([J.length,weight,u])
  }
  if(pigment&&i>=0&&(n==='head'||features.has(n)||/^(ear|gill|jaw|hand|tail|horn|crest|bough|cap|bud|antenna|wing)/.test(n))){
   const l=.3*r+.59*g+.11*b
   if(l>.12&&l<.945){
    const k=Math.min(1.42,l/(.3*pigment[0]+.59*pigment[1]+.11*pigment[2]))
    ;[r,g,b]=[r,g,b].map((v,j)=>.38*v+.62*Math.min(1,pigment[j]*k))
   }
  }
  if(o.ruin&&i>=0){
   const c=stain[o.ruin],mix=.49
   ;[r,g,b]=[r,g,b].map((v,j)=>v*(1-mix)+mix*((c>>(16-j*8))&255)/255*(.35+.65*v))
  }
  P.push(...warp(n,x,y,z));N.push(nx/sx/len,ny/sy/len,nz/sz/len)
  C.push(r,g,b);J.push(ji);cw.push(T.cw[i]||0);source.push(i)
 }
 for(let i=0;i<T.J.length;i++){
  if(isEye(T.jn[T.J[i]]))continue
  const k=i*3
  add(T.J[i],T.P[k],T.P[k+1],T.P[k+2],T.N[k],T.N[k+1],T.N[k+2],T.C[k],T.C[k+1],T.C[k+2],i)
 }
 const ornament=J.length
 dress(T,o,lite,add)
 adorn(T,o,eyes,lite,add)
 const first=J.length
 for(const e of eyes)lens(e,form,o,lite,(...points)=>{
  for(const p of points)add(T.jn.indexOf(e.joint),...p,-1)
 })
 const scale=form.scale*(1+o.height*.037)
 return {...T,P:Float32Array.from(P),N:Float32Array.from(N),C:Float32Array.from(C),J:Uint8Array.from(J),cw:Float32Array.from(cw),joints,
   pid:Uint16Array.from(source,i=>T.pid[i]??0),vrole:Int8Array.from(source,i=>T.vrole[i]??-1),
   creation:{bearing:o.bearing,hair:o.cut>1?dyes[o.dye]:null,ornament,ruin:o.ruin,first,scale,mouth,headY:joints.head.w.y,eyeY:warp('head',0,eyeY,0)[1],unit,form:form.k,eyes,mood:o.mood}}
}

// Limit the animation update to the new eye geometry. Work in the rest frame so
// shrinking a joint cannot send a small face's eyes toward a shared pivot.
export function express(m,name){
 if(m.pose.frame===name)return
 m.pose.frame=name
 const c=m.creation,attr=m.root.userData.skin.geometry.attributes.position
 const rest=c.rest,closed=name==='shut'||name==='sleep'
 const [open,tilt,curve]=({happy:[.67,.02,.29],angry:[.74,.23,0],hurt:[.44,-.19,-.07],
  talk1:[.91,0,.028],talk2:[1.045,-.055,0],sleep:[.045,0,-.16],shut:[.052,0,.09]})[name]||[1,0,0]
 for(let i=c.first,k=0;i<attr.count;i++,k+=3){
  const e=c.eyes[+(rest[k]>0)],u=(Math.abs(rest[k])-Math.abs(e.cx))/e.rx
  attr.array[3*i+1]=e.cy+(rest[k+1]-e.cy)*open+(tilt*u+curve*(1-u*u))*e.ry
  attr.array[3*i+2]=rest[k+2]+(closed ? .003 : 0)
 }
 const talk=name==='talk1' ? .12 : name==='talk2' ? .26 : 0
 const arc=name==='happy' ? .32:name==='angry'||name==='hurt'?-.23:0
 for(const [i,weight,u,y,z] of c.mouth){
  attr.array[3*i+1]=y+c.unit*weight*(arc*(u*u-.23)-talk)
  attr.array[3*i+2]=z+talk*c.unit*weight*.36
 }
 attr.needsUpdate=true
}
export function bindFace(T){
 const c=T.creation
 for(const e of c.eyes){
  const lo=[99,99],hi=[-99,-99]
  for(let i=c.first;i<T.J.length;i++){
   if(T.P[i*3]*e.side<=0)continue
   for(let j=0;j<2;j++){
    lo[j]=Math.min(lo[j],T.P[3*i+j]);hi[j]=Math.max(hi[j],T.P[3*i+j])
   }
  }
  Object.assign(e,{cx:(lo[0]+hi[0])/2,cy:(lo[1]+hi[1])/2,rx:(hi[0]-lo[0])/2,ry:(hi[1]-lo[1])/2})
 }
 for(const m of c.mouth)m.push(T.P[3*m[0]+1],T.P[3*m[0]+2])
 c.rest=T.P.slice(c.first*3)
 return T
}
