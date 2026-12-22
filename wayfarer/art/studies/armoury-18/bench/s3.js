const {C,CM,CR,S,X,THREE}=L;await wait(()=>X.newPeopleTest?.kitReady());
const forms=CR.forms;
const lookOf=(k,o={},vi=0)=>{const f=forms.find(f=>f.k===k);return C.makeLook('t'+k+(o.sd??''),{people:f.inGame||'human',creation:CR.clean({v:1,form:k,variant:f.models[vi%f.models.length].f,...(o.cr||{})}),...o})};
const mk=async(k,gear={},o={},vi=0,st={speed:0},n=20)=>{const look=lookOf(k,o,vi);await wait(()=>CM.portraitFor(look,gear),300);const m=C.buildHuman(look,gear);for(let i=0;i<n;i++)C.animate(m,.05,st);return m};
const out={};
for(const f of forms){const look=lookOf(f.k);await wait(()=>CM.portraitFor(look,{}),300);const T=CM.portraitFor(look,{});
 const J={};for(const n in T.joints)J[n]=[...T.joints[n].w.toArray(),T.joints[n].parent];
 out[f.k]={J,jn:T.jn,P:Array.from(T.P,v=>Math.round(v*1e5)/1e5),idx:Array.from(T.J),scale:T.creation.scale,eyeY:T.creation.eyeY,unit:T.creation.unit,headY:T.creation.headY}}
return out
