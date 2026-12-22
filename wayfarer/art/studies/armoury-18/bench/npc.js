const P=await import('/games/wayfarer/js/people.js');const {ITEMS}=await import('/games/wayfarer/js/data.js');await import('/games/wayfarer/js/crafts.js');await import('/games/wayfarer/js/armory.js');
S.quests=S.quests||{};S.npc=S.npc||{};S.world=S.world||{flags:{}};S.fac=S.fac||{};const ids=(window.NIDS||'marta odda hetta bram mott maren wick dapple nan tobin fenna pike corwin thorne pip granny tam ada redd tolland mags ansel ixmel tahla').split(' ');const o=[];
const gl=g=>{const r={};for(const k in g||{})if(g[k])r[k]=k==='offhand'?{type:g[k]}:ITEMS[g[k]]?.look;return r};
for(const id of ids){const n=P.NPCS[id];const m=C.buildHuman(C.makeLook('npc_'+id,{people:n.people,...n.look}),gl(n.gear));await wait(()=>!m.suit||m.suit.ready,100);for(let i=0;i<10;i++)C.animate(m,.05,{speed:0});o.push({o:m.root,at:[0,.95*(m.height||1.7)/1.75,0],R:1.12*(m.height||1.7)/1.75,a:.4,p:.12})}
return sheet(o,300,420,8)
