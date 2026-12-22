const {C,CM,CR,S,X,THREE}=L;await wait(()=>X.newPeopleTest?.kitReady());
const forms=CR.forms;
const lookOf=(k,o={},vi=0)=>{const f=forms.find(f=>f.k===k);return C.makeLook('t'+k+(o.sd??''),{people:f.inGame||'human',creation:CR.clean({v:1,form:k,variant:f.models[vi%f.models.length].f,...(o.cr||{})}),...o})};
const mk=async(k,gear={},o={},vi=0,st={speed:0},n=20)=>{const look=lookOf(k,o,vi);await wait(()=>CM.portraitFor(look,gear),300);const m=C.buildHuman(look,gear);for(let i=0;i<n;i++)C.animate(m,.05,st);return m};
