const BA=await import('/games/wayfarer/js/beastart.js');for(const f of ['farbeasts'])await import('/games/wayfarer/js/'+f+'.js').catch(e=>console.log(e.message));
const o=[],FR=window.FR||8;let err='';
for(const row of window.ROWS){const [ty,opt,st,from,step,a]=row;const m0=L.buildBeast(ty,opt||{});await wait(()=>m0.skin,200);if(!m0.skin){console.log('no skin',ty);continue}
 for(let f=0;f<FR;f++){const m=L.buildBeast(ty,opt||{});await wait(()=>m.skin,20);if(m.pose){m.pose.t=2;m.pose.cyc=0;m.pose.w0=1}const s=typeof st==='function'?null:{...st};let T=0;const end=from+step*f;while(T<end-1e-6){const d=Math.min(1/60,end-T);T+=d;const q={...s};if(q.act)q.act={...q.act,u:Math.max(0,Math.min(1,(T-from)/(q.act.dur||.7)))};if(q.act&&T<from)q.act=null;if(q.dead)q.dead=Math.max(0,Math.min(1,(T-from)/.55));L.animateBeast(m,d,q)}
  m.root.updateMatrixWorld(true);const sz=m.art.sz,lo=m.art.lo,k=m.root.scale.y;const P=m.skin.skeleton.bones.map(b=>b.matrixWorld.elements.slice(12,15));if(P.some(p=>p.some(v=>!isFinite(v))))err+=ty+f+' ';
  const G2=new THREE.Group();G2.add(m.root);const pl=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshBasicMaterial({color:0x4a5c66}));pl.rotation.x=-Math.PI/2;pl.position.y=-.002;G2.add(pl);
  const H=(lo[1]+sz[1])*k;o.push({o:G2,a:a??Math.PI/2,p:.10,at:[0,H*.48,(lo[2]+sz[2]/2)*k],R:Math.max(H*.60,sz[2]*k*.62*(window.GH||200)/(window.GW||260))})}}
sheet(o,window.GW||260,window.GH||200,FR);return o.length+' err:'+err
