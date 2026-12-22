const {C,CM,CR,S}=L;await wait(()=>CM&&X_ready());function X_ready(){const t=L.X.newPeopleTest;return t&&t.kitReady()}
const forms=CR.forms;const mk=async(k,gear={})=>{const f=forms.find(f=>f.k===k),look=C.makeLook('t'+k,{people:f.inGame||'human',creation:CR.clean({v:1,form:k,variant:f.models[0].f})});await wait(()=>CM.templateFor(look,gear),200);const m=C.buildHuman(look,gear);for(let i=0;i<20;i++)C.animate(m,.05,{speed:0});return m};
const o=[];for(const f of forms){o.push({o:(await mk(f.k,{chest:{cls:'heavy',col:0xaab4bc},head:{type:'helm',col:0xaab4bc},legs:{col:0x9aa4ac},feet:{col:0x8a939c},hands:{col:0xaab4bc}})).root,at:[0,.95,0],R:1.15,a:.45})}
return sheet(o,300,380,8)
