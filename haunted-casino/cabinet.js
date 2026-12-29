import * as T from '../vendor/three.module.min.js';
import {makeHall} from './hall.js';
import {makeDealers} from './dealers.js';

export function cabinet(root) {
 const render=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 render.setPixelRatio(Math.min(1.7,devicePixelRatio||1));root.append(render.domElement);
 const sc=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,64);
 camera.position.set(0,2.35,6);
 const hall=makeHall(T,sc),folk=makeDealers(T,sc);
 const hosts=sc.children.filter(g=>g.isGroup&&Math.abs(g.position.x)>2);
 const body=new T.Group();sc.add(body);
 const V=T.Vector3, tau=2*Math.PI;
 function mesh(geo,m,x=0,y=0,z=0,parent=body){
  const a=new T.Mesh(geo,m);parent.add(a);a.position.set(x,y,z);return a;
 }
 const flat=(color,emissive=0)=>new T.MeshPhongMaterial({color,emissive,flatShading:true,shininess:29,specular:0x887681});
 const gold=flat(0xe49a3d),bright=flat(0xffd778),edge=flat(0x975027),black=flat(0x170e17),wine=flat(0x751c29),lacquer=flat(0xb82332),emerald=flat(0x095253);
 const lit=new T.MeshBasicMaterial({color:0xffeb99}),warm=new T.MeshBasicMaterial({color:0xff9e37});
 function box(x,y,z,w,h,d,m){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
 function plate(x,y,z,w,h,r,d,m){
   const a=new T.Shape(),u=w/2,v=h/2;
   a.moveTo(-u+r,-v);a.lineTo(u-r,-v);a.lineTo(u,-v+r);a.lineTo(u,v-r);a.lineTo(u-r,v);a.lineTo(-u+r,v);a.lineTo(-u,v-r);a.lineTo(-u,-v+r);a.closePath();
   return mesh(new T.ExtrudeGeometry(a,{depth:d,bevelThickness:.015,bevelSize:.014,bevelSegments:1}),m,x,y,z-d)
 }
 function orb(x,y,z,r,m){return mesh(new T.SphereGeometry(r,12,8),m,x,y,z)}
 function bar(a,b,r,m){
   const start=new V(...a),end=new V(...b),d=end.clone().sub(start);
   const o=mesh(new T.CylinderGeometry(r,r,d.length(),10),m,...start.add(end).multiplyScalar(.5).toArray());
   o.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return o;
 }
 function surface(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
  paint?.(ctx,w,h);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
 }
 function pic(tex,x,y,z,w,h,transparent=false){
  return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent,alphaTest:transparent?.22:0}),x,y,z);
 }
 const loader=new T.TextureLoader();
 const art=loader.load('sign.webp');art.colorSpace=T.SRGBColorSpace;
 const strip=surface(768,128);
 function label(text,color='#ffdc83'){
  const c=strip.image.getContext('2d');
  c.fillStyle='#17080d';c.fillRect(0,0,768,128);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.shadowColor='#f5902c';c.shadowBlur=6;
  c.font='bold 67px Georgia,serif';c.fillText(text.toUpperCase(),384,69,656);
  c.fillStyle='#ffbd59';for(const x of [37,731]){c.save();c.translate(x,65);c.rotate(Math.PI/4);c.fillRect(-10,-10,20,20);c.restore()}
  strip.needsUpdate=true;
 }
 const pattern=surface(640,512,(c,w,h)=>{
  const m=c.createLinearGradient(0,0,0,h);m.addColorStop(0,'#4e0e21');m.addColorStop(.46,'#a92e31');m.addColorStop(1,'#44101e');c.fillStyle=m;c.fillRect(0,0,w,h);
  c.lineWidth=3;c.strokeStyle='#f984472e';
  for(let i=-h;i<w+h;i+=52){c.beginPath();c.moveTo(i,0);c.lineTo(i+h,h);c.moveTo(i,0);c.lineTo(i-h,h);c.stroke()}
 });
 // Deep stepped body, perimeter trim and the illuminated marquee.
 box(0,1.9,-.6,2.76,3.65,.92,black);
 plate(0,2.03,-.15,3.04,3.35,.17,.46,edge);
 plate(0,2.06,-.10,2.96,3.29,.16,.11,bright);
 plate(0,2.065,-.07,2.88,3.23,.14,.09,wine);
 pic(pattern,0,2.10,-.05,2.66,2.92);
 for(const s of [-1,1]){
   box(s*1.42,2.04,-.016,.038,2.65,.09,bright);
   box(s*1.30,2.10,-.018,.06,2.6,.06,edge);
   box(s*1.28,2.11,.02,.025,2.63,.04,bright);
   for(let j=0;j<10;j++){
    const y=1.46+j*.19;
    orb(s*1.374,y,.036,.049,edge);orb(s*1.374,y,.055,.037,j%2?lit:warm)
   }
   for(const y of [1.36,3.29]){
    box(s*1.38,y,.02,.184,.082,.12,gold);box(s*1.38,y+.04,.044,.19,.025,.1,bright);
   }
 }
 plate(0,3.07,-.008,2.48,.407,.069,.14,gold);
 plate(0,3.07,.012,2.417,.351,.052,.048,black);
 pic(strip,0,3.07,.034,2.29,.33);
 pic(art,0,3.74,.114,3.18,1.06,true);
 plate(0,2.34,.015,2.51,1.116,.095,.12,edge);
 plate(0,2.35,.038,2.47,1.07,.089,.09,bright);
 plate(0,2.35,.062,2.414,1.015,.063,.085,black);
 const sheet=new Image(), icons=[1,0,2],reels=[],start=[1,0,2];
 const textures=Array.from({length:10},(_,i)=>surface(384,480,(c,w,h)=>{
   c.fillStyle='#ffedc8';c.fillRect(0,0,w,h);
 }));
 function symbols(){
   textures.forEach((tex,i)=>{
     const c=tex.image.getContext('2d'),m=c.createLinearGradient(0,0,0,480);
     ['#6c4123','#d5ad77','#ffecc1','#fff5d9','#fee6ac','#d8ae70','#70412b'].forEach((v,k)=>m.addColorStop(k/6,v));
     c.fillStyle=m;c.fillRect(0,0,384,480);
     if(i<9){c.globalCompositeOperation='multiply';const a=sheet.naturalWidth/3;
     c.drawImage(sheet,a*(i%3),a*Math.floor(i/3),a,a,20,68,344,344);c.globalCompositeOperation='source-over';}
     else{c.font='bold 380px Georgia';c.textAlign='center';c.fillStyle='#b61920';c.fillText('6',192,364)}
     c.fillStyle='#c5723755';c.fillRect(2,0,6,480);c.fillRect(376,0,6,480);
     tex.needsUpdate=true
   });
 }
 sheet.onload=symbols;sheet.src='symbols.webp';
 for(let i=0;i<3;i++){
  // A curved section of an actual drum, with the winning line at eye level.
  const g=new T.PlaneGeometry(.757,.93,1,22),p=g.attributes.position;
  for(let j=0;j<p.count;j++)p.setZ(j,.09-.4*p.getY(j)**2);
  const obj=mesh(g,new T.MeshBasicMaterial({map:textures[icons[i]]}),(i-1)*.787,2.35,.083);
  reels.push(obj)
 }
 for(const x of [-.394,.394])box(x,2.35,.1,.022,.965,.042,gold);
 for(const s of [-1,1]){const m=mesh(new T.ConeGeometry(.071,.117,4),lacquer,s*1.185,2.35,.196);m.rotation.z=s*Math.PI/2}
 plate(0,1.606,.018,2.435,.294,.055,.09,gold);
 plate(0,1.606,.047,2.383,.243,.043,.06,black);
 const lcd=surface(1060,120);
 pic(lcd,0,1.606,.076,2.31,.221);
 function readout(txt,win=false){
  const c=lcd.image.getContext('2d');c.fillStyle='#031617';c.fillRect(0,0,1060,120);c.textAlign='center';c.textBaseline='middle';c.font='bold 68px monospace';c.fillStyle=win?'#ffdd76':'#8effd6';c.shadowColor=c.fillStyle;c.shadowBlur=6;c.fillText(txt.toUpperCase(),530,65,1020);lcd.needsUpdate=true;
 }
 plate(0,1.055,.102,3.045,.666,.109,.32,edge);
 plate(0,1.058,.142,3,.616,.098,.085,bright);
 plate(0,1.06,.19,2.933,.533,.088,.12,wine);
 for (const s of [-1,1]){box(s*1.377,1.055,.213,.046,.325,.04,gold)}
 plate(0,.634,.014,2.835,.17,.05,.25,black);box(0,.648,.05,2.74,.034,.072,gold);
 for(const s of [-1,1])for(let k=0;k<7;k++)box(s*(.825+k*.063),.638,.066,.031,.111,.03,black);
 // Mechanical one-armed lever.
 const pivot=new T.Group();body.add(pivot);pivot.position.set(1.59,1.83,-.218);
 for(const [x,r,c] of [[1.51,.235,gold],[1.62,.161,edge],[1.67,.105,gold]]){let o=mesh(new T.CylinderGeometry(r,r,.16,18),c,x,1.83,-.218);o.rotation.z=1.571}
 const rod=mesh(new T.CylinderGeometry(.036,.049,.91,12),bright,.057,.55,0,pivot);
 mesh(new T.CylinderGeometry(.075,.055,.227,10),gold,.057,.887,0,pivot);
 mesh(new T.SphereGeometry(.152,16,12),lacquer,.057,1.065,0,pivot);
 const locked=new T.MeshBasicMaterial({color:0xffe891});
 const bulb=new T.Mesh(new T.SphereGeometry(.024,8,6),locked);bulb.position.set(.021,1.133,.129);pivot.add(bulb);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let spinUntil=0,duration=.9,started=0,state={floor:1,occupant:0,won:false},visible=true,prev=-2;
 function resize(){
   const w=root.clientWidth,h=root.clientHeight;
   camera.aspect=w/h;camera.zoom=Math.min(1,w/h*1.33);
   const z=camera.zoom; camera.updateProjectionMatrix();
   const unit=h*z/(2*6*Math.tan(21*Math.PI/180));
   root.style.setProperty('--u',unit+'px');
   root.style.setProperty('--cy',h/2+'px');
   render.setSize(w,h,false);
   for (const p of hosts){
     const isLeft=p.position.x<0;
     const narrow=w/h<.62;
     p.position.x=(isLeft?-1:1)*(narrow?1.25:Math.min(2.46,Math.max(1.95,2.30*w/h-.44)));
     p.position.z=narrow?-1.55:(isLeft?0:-.05);
     p.scale.setScalar(narrow?.85:Math.min(1,Math.max(.79,w/h*.86)));
     p.userData.raise=narrow?2.38:0;
   }
 }
 new ResizeObserver(resize).observe(root);resize();
 function draw(ms){
   requestAnimationFrame(draw);
   if(document.hidden||!visible||ms-prev<1000/(reduced?6:ms<spinUntil?46:25))return;
   prev=ms;
   const s=ms*.001,sp=ms<spinUntil;
   const k=Math.min(1,Math.max(0,(ms-started)/duration));
   pivot.rotation.x=sp?Math.sin(k*Math.PI)*1.12:0;
   warm.color.setScalar(.94).multiply(new T.Color(0xffad4c)).multiplyScalar(1+.25*Math.sin(s*4));
   for(let i=0;i<3;i++){
     let a=icons[i];
     if(sp&&icons[0]!==9&&k<(i+4)/6){
       a=(Math.floor((ms-started)/55)+start[i]+i*2)%9;
       const tex=textures[a];tex.wrapT=T.RepeatWrapping;
     }
     if(reels[i].material.map!==textures[a])reels[i].material.map=textures[a];
     reels[i].position.y=sp&&k<(i+4)/6?2.35+.026*Math.sin((ms-started)*.09+i):2.35;
   }
   hall(s,state.floor,state.occupant,camera.aspect<.62);folk(s,state.floor,state.occupant,sp,state.won);
   for(const p of hosts)p.position.y=p.userData.raise+(p.position.x>0?.037*Math.sin(s*1.35):0);
   render.render(sc,camera);
 }
 requestAnimationFrame(draw);
 return {label,readout,update(s){
  if(s.type&&s.type!==state.type){
   const col={pachinko:0x086862,pusher:0x303672,spinner:0x442372,wheel:0x942650,craps:0x205538,loteria:0xac4728,football:0x163866,video:0x262042,claw:0x97265e};
   wine.color.setHex(col[s.type]||0x751c29);
   lacquer.color.setHex(col[s.type]||0xb82332);
   pivot.visible=s.type==='reels'||s.type==='wheel';
  }
  Object.assign(state,s)},setReels(a,ms=0){icons.splice(0,3,...a);duration=ms;started=performance.now();spinUntil=started+ms;},pause(flag){visible=!flag}};
}
