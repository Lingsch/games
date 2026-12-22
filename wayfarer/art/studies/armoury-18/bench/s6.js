const {C,CM,CR,S,X,THREE}=L;await wait(()=>X.newPeopleTest?.kitReady());
const forms=CR.forms;
const lookOf=(k,o={},vi=0)=>{const f=forms.find(f=>f.k===k);return C.makeLook('t'+k+(o.sd??''),{people:f.inGame||'human',creation:CR.clean({v:1,form:k,variant:f.models[vi%f.models.length].f,...(o.cr||{})}),...o})};
const mk=async(k,gear={},o={},vi=0,st={speed:0},n=20)=>{const look=lookOf(k,o,vi);await wait(()=>CM.portraitFor(look,gear),300);const m=C.buildHuman(look,gear);for(let i=0;i<n;i++)C.animate(m,.05,st);return m};
const g=(l)=>Object.fromEntries(Object.entries(l).map(([k,a])=>[k,{art:a,cls:'heavy',type:'helm'}]));
const iron=g({chest:'a_cuirass_iron',head:'a_helm_iron',legs:'a_greaves_iron',feet:'a_sabatons_iron',hands:'a_gaunt_iron'});
const o=[];for(const [k,a,p] of [['01-courier',0,.05],['01-courier',.9,.1],['01-courier',3.1,.1],['01-courier',.5,.6]]){const m=await mk(k,{...iron});await wait(()=>m.suit?.ready,200);for(let i=0;i<8;i++)C.animate(m,.05,{speed:0});o.push({o:m.root,at:[0,.92,0],R:.98,a,p})}
return sheet(o,600,800,4)
