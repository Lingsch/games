const {C,CM,CR,S,X,THREE}=L;await wait(()=>X.newPeopleTest?.kitReady());
const forms=CR.forms;
const lookOf=(k,o={},vi=0)=>{const f=forms.find(f=>f.k===k);return C.makeLook('t'+k+(o.sd??''),{people:f.inGame||'human',creation:CR.clean({v:1,form:k,variant:f.models[vi%f.models.length].f,...(o.cr||{})}),...o})};
const mk=async(k,gear={},o={},vi=0,st={speed:0},n=20)=>{const look=lookOf(k,o,vi);await wait(()=>CM.portraitFor(look,gear),300);const m=C.buildHuman(look,gear);for(let i=0;i<n;i++)C.animate(m,.05,st);return m};
const {ITEMS}=await import('/games/wayfarer/js/data.js');await import('/games/wayfarer/js/crafts.js').catch(()=>0);await import('/games/wayfarer/js/armory.js');
const {gearGeometry,whenGear}=await import('/games/wayfarer/js/gearart.js');const {GEARX}=await import('/games/wayfarer/js/gearlist.js');
const t0=performance.now();let ok=0;await Promise.all([...GEARX].map(id=>new Promise(r=>{whenGear(id,()=>{ok++;r()});setTimeout(r,60000)})));console.log('loaded',ok,Math.round(performance.now()-t0)+'ms',JSON.stringify([...GEARX].filter(id=>ITEMS[id]?.look?.art!==id)));
const T=[['05-trollkin','w_hammer_storm'],['04-grael','w_hammer_kiln'],['06-treant','w_hammer_elder'],['14-mushroom','w_hammer_under'],['09-deepforge','w_hammer_steel'],['15-moth','w_hammer_dream'],['07-varr','w_axe_dead'],['16-clockwork','w_hammer_machine']];
const o=[];for(const [k,w] of T){const t=ITEMS[w].wtype;const m=await mk(k,{weapon:ITEMS[w].look},{},0,{speed:0},1);for(let j=0;j<30;j++)C.animate(m,.05,t==='bow'?{speed:0,aim:1,draw:1}:{speed:0});let n=0;m.root.traverse(x=>{if(x.isMesh&&!x.isSkinnedMesh)n++});console.log(k,w,n);o.push({o:m.root,at:[0,.95,0],R:1.35,a:.55})}
return sheet(o,400,480,4)
