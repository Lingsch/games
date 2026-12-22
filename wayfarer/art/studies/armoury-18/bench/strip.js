// draws a clip as a strip: one row a clip, columns are moments
const CH=C,{charLight}=L;const {ITEMS:IT}=await import('/games/wayfarer/js/data.js');await import('/games/wayfarer/js/crafts.js');await import('/games/wayfarer/js/armory.js').catch(()=>{});await import('/games/wayfarer/js/clothes.js').catch(()=>{});
const V=Date.now();for(const [f,v] of window.CLIPFILES){const M=await import('/games/wayfarer/js/'+f+'?'+V);Object.assign(CH.CLIPSET||{},M[v])}
const CL=await import('/games/wayfarer/js/clips.js');for(const [f,v] of window.CLIPFILES){const M=await import('/games/wayfarer/js/'+f+'?'+V);Object.assign(CL.CLIPS,M[v])}
const names=window.NAMES,COL=window.COL||9,out=[];const W_=window.CW||200,H_=window.CH2||230;
const gearFor=n=>{const g=window.GEAR?window.GEAR(n,IT):{};const r={};for(const k in g)if(g[k])r[k]=IT[g[k]]?.look||g[k];return r};
const R=window.R;R.setSize(W_*COL,H_*names.length);R.setClearColor(0x9cb8c4);const disc=new THREE.Mesh(new THREE.CircleGeometry(3,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x78906a}));
for(let r=0;r<names.length;r++){const [n,dur,act,who]=[].concat(names[r]);const look=lookOf(who||'01-courier',{},0);const gear=gearFor(n);await wait(()=>CM.portraitFor(look,gear),300);
 const m=CH.buildHuman(look,gear);await wait(()=>!m.suit||m.suit.ready,60);for(let i=0;i<20;i++)CH.animate(m,.05,{speed:0,...(window.PRE?.(n)||{})});
 const D=dur||CL.CLIPS[n].n/24,dt=1/60,N=Math.round(D/dt);let k=0;const shots=[];for(let i=0;i<COL;i++)shots.push(Math.round(i/(COL-1)*(N-1)));
 for(let i=0;i<N;i++){CH.animate(m,dt,{speed:0,act:{name:act||'react',u:i/(N-1),c:n,h:window.HIT?.(n)??.55,hk:window.HIT?.(n)!=null?[window.HIT(n)]:null,k:1}});
  while(k<COL&&shots[k]===i){const sc=new THREE.Scene();sc.add(m.root);sc.add(disc);m.root.position.set(0,0,0);if(window.YAW)m.root.rotation.y=window.YAW(n,i/(N-1));sc.updateMatrixWorld(true);const cam=new THREE.PerspectiveCamera(22,W_/H_,.05,60),a=window.ANG??.75,p=.12,Rr=window.RAD||1.25,d=Rr/Math.tan(11*Math.PI/180);cam.position.set(Math.sin(a)*Math.cos(p)*d,.92+Math.sin(p)*d,Math.cos(a)*Math.cos(p)*d);cam.lookAt(0,.92,0);cam.updateMatrixWorld();charLight(cam);L.U.uCamPos.value.copy(cam.position);
   const x=k*W_,y=(names.length-1-r)*H_;R.setViewport(x,y,W_,H_);R.setScissor(x,y,W_,H_);R.render(sc,cam);k++}}
 // the lowest point of either foot over the clip, to catch floating and sinking
 out.push(n)}
return out.join(' ')
