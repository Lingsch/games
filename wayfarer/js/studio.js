import {peoples,varyHeritage} from './heritage.js'
import {varySkin} from './complexion.js'
import {features,looks,applyLook,labels as regionNames,varyFace} from './features.js'
import {forms,fields,clean,pigmentNames,moods,irisNames,shapeNames} from './creation.js'
import {options,details,vary} from './lineage.js'
const labels={height:'Height',frame:'Build',head:'Head width and size',jaw:'Jaw width',depth:'Profile depth',nose:'Nose or muzzle',spacing:'Eye spacing',size:'Eye size',angle:'Outer eye tilt'}
const presets=[
 ['Original',{}],['Round',{head:1,jaw:1,depth:-1,size:1,mood:3}],['Angular',{head:-1,jaw:2,depth:1,angle:1,mood:2}],
 ['Fine',{frame:-1,jaw:-2,spacing:-1,size:-1,trait:1}],['Open',{height:1,spacing:1,angle:-1,size:1,trait:2,mood:1}],
 ['Sturdy',{height:-1,frame:2,depth:1,jaw:2,trait:-1,size:-1}],
 ['Heart',{head:2,jaw:-2,spacing:1,size:1,nose:-1}],['Hawk',{angle:2,nose:2,depth:2,size:-1,jaw:-1}],
 ['Broad',{head:2,jaw:2,spacing:2,depth:-2}],['Impish',{size:2,nose:-2,angle:2,mood:1,jaw:-1}],
 ['Long',{head:-2,jaw:-1,nose:1,depth:2,spacing:-1}],['Soft',{angle:-2,size:2,depth:-1,mood:3}],
 ['Weathered',{size:-2,jaw:1,nose:2,angle:-1,mood:2}],['Delicate',{size:1,head:-1,jaw:-2,depth:-2,angle:1}],
 ['Stern',{size:-1,spacing:-2,angle:2,jaw:2,mood:2}],['Dreamy',{spacing:2,angle:-2,nose:-1,mood:3}]
]
const button=(k,i,label,on)=>'<button type="button" data-a="studio" data-k="'+k+'" data-id="'+i+'" aria-pressed="'+on+'" class="'+(on?'on':'')+'">'+label+'</button>'
const group=(name,html)=>'<p class="dim" style="margin:10px 0 5px">'+name+'</p><div class="chips" style="display:flex;flex-wrap:wrap;gap:4px">'+html+'</div>'
const row=(name,k,list,sel)=>group(name,list.map((label,i)=>button(k,i,label,sel===i)).join(''))
export function studio(){
 const state={tab:0,turn:0,close:false,classic:false,chosen:false,byForm:{},current:0}
 const model=()=>forms[state.current]
 const data=()=>state.byForm[model().k]??=clean({v:1,form:model().k})
 function raceList(){
  return row('Choose a body. Your background below determines skills, powers and story reactions.','form',forms.map(f=>f.n),state.current)
   +'<h3 style="margin-top:16px">Gameplay background</h3>'
 }
 function page(human,outfit='',dressed=false){
  const o=data(),f=model()
  let s=row('View','view',['Full body','Portrait'],+state.close)
   +row('Turn','turn',['Front','Left','Right','Back'],state.turn)
   +row('Customize','tab',['Features','Face','Eyes','Build','Hair','Traits','Wings & ink','Calamity','Clothing','Accessories','Face details','Complexion','Heritage'],state.tab)
  const control=k=>row(k==='trait'?f.label:labels[k],k,['−2','−1','Base','+1','+2'],o[k]+2)
  if(state.tab===0){
   if(f.models.length>1)s+=row('Model','variant',f.models.map(m=>m.n),f.models.findIndex(m=>m.f===o.variant))
   s+=control('trait')+row('Starting shape','preset',presets.map(p=>p[0]),-1)
   if(f.inGame==='human')s+=human
   else s+=row('Pigment wash','tone',pigmentNames,o.tone)
  }
  if(state.tab===1)s+=control('head')+control('jaw')+control('depth')+control('nose')+row('Resting expression','mood',moods,o.mood)
  if(state.tab===2)s+=row(f.n+' eye shape','cutEye',f.cuts.map(c=>c[0]),o.cutEye)+row('Iris','iris',irisNames,o.iris)+row('Pupil','pupil',shapeNames,o.pupil)+control('size')+control('spacing')+control('angle')
  if(state.tab===3)s+=control('height')+control('frame')+control('trait')+row('Posture','bearing',options.bearing,o.bearing)
  const choose=(k,label)=>row(label,k,options[k],o[k])
  if(state.tab===12){
   const [, , ,growths,motifs]=peoples[state.current]
   s+=row(f.n+' facial details','growth',['Original',...growths.split('|')],o.growth)
   s+=row('Surface pattern','mantlePattern',['Original',...motifs.split('|')],o.mantlePattern)
   s+=choose('mark','Facial marking')+choose('markPigment','Detail pigment')+choose('markStrength','Pattern and marking strength')
  }
  if(state.tab===11)s+=choose('years','Age')+choose('scar','Scars')+choose('specks','Freckles')+choose('finish','Skin texture')+(state.current===0?choose('whiskers','Facial hair')+choose('dye','Hair and beard dye'):'')
  if(state.tab===10){
   const names=regionNames(o.form)
   const match=looks.findIndex(a=>Object.keys(features).every((k,j)=>a[j+1]===o[k]))
   s+=row('Starting details','look',looks.map(a=>a[0]),match)
   Object.keys(features).forEach((k,j)=>{s+=choose(k,names[j])})
  }
  if(state.tab===4)s+=(state.current===0?choose('cut','Haircut')+choose('dye','Hair color for new cuts'):'<p>This model keeps its sculpted hair or head covering.</p>')+choose('crest','Crest')
  if(state.tab===5)s+=choose('horns','Horns')+choose('antenna','Antennae')+choose('gills','Gills')+choose('accent','Accent color')
  if(state.tab===6)s+=choose('wings','Wings')+choose('tattoo','Cheek tattoos')+choose('accent','Accent color')
  if(state.tab===7)s+=choose('ruin','Corruption appearance')+'<p>Cosmetic only. This does not change your allegiance or the world.</p>'
  if(state.tab===8)s+=outfit+(dressed?'':choose('coat','Overgarment')+choose('cloth','Fabric')+choose('border','Trim'))
  if(state.tab===9)s+=choose('mantle','Shoulders')+choose('belt','Belt accessory')+choose('badge','Brooch')+'<p>Cosmetic only. These items do not change gear stats.</p>'
  return s+group('Shape',button('shuffle',0,'Randomize',false)+button('reset',0,'Reset shape',false))
 }
 function change(k,i){
  const o=data()
  if(k==='form'){state.current=i;state.chosen=true;state.classic=false;state.turn=0;state.close=false}
  else if(k==='tab'){state.tab=i;state.close=[1,2,4,5,10,11,12].includes(i)}
  else if(k==='turn')state.turn=i
  else if(k==='view')state.close=!!i
  else if(k==='classic')state.classic=!!i
  else if(k==='look')applyLook(o,i)
  else if(k==='variant')o.variant=model().models[i].f
  else if(k==='preset'||k==='reset')state.byForm[o.form]=clean({v:1,form:o.form,variant:o.variant,...(k==="preset"?{...details(o),cutEye:o.cutEye,iris:o.iris,pupil:o.pupil}:{}),...presets[i][1]})
  else if(k==='shuffle'){
   const roll=n=>Math.floor(Math.random()*n)
   for(const f of fields)o[f]=roll(5)-2
   Object.assign(o,details({...o,...Object.fromEntries(['horns','crest','gills','antenna','wings'].map(k=>[k,0])),...vary(roll,state.current),bearing:roll(5),coat:roll(7),cloth:roll(10),border:roll(6),mantle:roll(5),belt:roll(6),badge:roll(6)}))
   Object.assign(o,varyFace(roll),varySkin(roll,state.current),varyHeritage(roll))
   o.cutEye=roll(4);o.mood=roll(4);o.iris=roll(9);o.pupil=roll(5)
  }else if(fields.includes(k))o[k]=i-2
  else if(Object.hasOwn(options,k))o[k]=i
  else if(['cutEye','mood','iris','pupil','tone'].includes(k))o[k]=i
 }
 return {state,raceList,page,change,
  follow(k){if(!state.chosen)state.current=forms.findIndex(f=>f.inGame===k)},
  mode:()=>row('Appearance','classic',['Sculpt','Classic'],+state.classic),
  save:()=>state.classic?undefined:clean(data()),
  name:()=>model().n}
}
export function frame(cam,p,state,wide){
 const c=p.model.creation,angle=p.yaw+[0,-1.22,1.22,Math.PI][state.turn],z=Math.cos(angle),x=Math.sin(angle)
 const sk=p.model.root.userData.skin
 sk.updateWorldMatrix(true,false)
 const target=p.model.B.head.position.clone()
 p.model.B.head.getWorldPosition(target)
 const close=state.close,h=c.scale
 const size=close?Math.max(.36,10.8*c.unit)*h:Math.max(1.05,c.eyeY*1.52)*h
 const distance=size/(2*Math.tan(cam.fov*Math.PI/360))*(wide?1.12:2.55)
 const aim=close?target.y+(c.eyeY-c.headY)*h:p.y+c.eyeY*h*.62
 const side=wide?distance*Math.tan(cam.fov*Math.PI/360)*Math.min(.72,cam.aspect*.44):0
 const cx=p.x+z*side,cz=p.z-x*side
 const cy=aim-(wide?0:distance*Math.tan(cam.fov*Math.PI/360)*.54)
 cam.position.set(cx+x*distance,cy,cz+z*distance);cam.lookAt(cx,cy,cz)
}
