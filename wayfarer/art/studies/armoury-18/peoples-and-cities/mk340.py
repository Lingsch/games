import json,re
exec(open('/tmp/mk295.py').read().split("suf,hour=")[0])
src=open('/tmp/mk330.py').read()
WALK=re.search(r"window\.key=.*?at:\[.*?\]\}\};",src,re.S).group(0)
KINDS=['b_war','x_lamp2','x_arch','x_mill','x_walk','x_pump','j_avenue','j_brazier','j_pool','j_sunpole','j_moonpole','j_facegate','e_chimney','e_channel','e_beacon','k_mast','k_shell','k_coral1','k_coral2','k_fan','k_jolly','k_watch','k_light','o_palisade','o_ossuary','o_folly','o_dock','o_bridge','o_grael','o_oak','o_mine','o_post','o_buoy','o_totem','o_tusks','o_cairn','o_stones3','o_nest','o_blamp']
s=[{"js":NG+Q+"1","wait":2500}]
s.append({"js":"""(async()=>{quiet(1);window.PP=await import('/wayfarer/js/props.js');const {G,S,X}=wf;S.clock=Math.floor(S.clock/1440)*1440+660;
%s
const L=G.cell.street.list,o={};for(const q of L)if(/^(x_|e_|j_|k_|o_)/.test(q.n))o[q.n]=(o[q.n]||0)+q.at.length;window.PLACED=o;return JSON.stringify(o)})()"""%WALK,"wait":10,
 "expect":"PLACED.x_lamp2>=3&&PLACED.x_arch===2&&PLACED.j_avenue===4&&PLACED.j_brazier>=6&&PLACED.e_channel===4&&PLACED.k_shell===7&&PLACED.k_jolly===3&&PLACED.o_palisade>=19&&PLACED.o_cairn===7&&PLACED.o_buoy===5&&PLACED.o_post===3&&PLACED.o_nest===3&&PLACED.o_blamp===5"})
s.append({"js":"""(async()=>{const bad=[],n={};for(const f of ['west','east','south','coast','vale'])await PP.loadProps(f);for(const k of PP.propNames().filter(k=>/^(x_|e_|b_(war|set|furl|flag|dead|rags)|o_)/.test(k)||/^(j_(av|br|po|su|moonp|fa)|k_(mast|shell|coral|fan|jolly|watch|light|lens))/.test(k))){const q=PP.prop(k);let nan=0,lo=1e9,hi=-1e9;for(let i=0;i<q.P.length;i++){if(!isFinite(q.P[i])||!isFinite(q.N[i]))nan++;if(i%%3===1){lo=Math.min(lo,q.P[i]);hi=Math.max(hi,q.P[i])}}n[k]=[q.n/3,+lo.toFixed(1),+hi.toFixed(1)];if(nan||q.n<300)bad.push(k)}PP.forget();window.SOUND=[Object.keys(n).length,bad];return JSON.stringify([SOUND,n])})()""".replace('%%','%'),"wait":10,"expect":"SOUND[0]>=60&&!SOUND[1].length"})
s.append({"js":"""(async()=>{const {G,X}=wf,p=G.player,T=G.cell.street,miss=[];for(const n of %s){const q=T.list.find(a=>a.n===n);if(!q){if(n!=='b_war')miss.push(n+' none');continue}const [x,z]=q.at[0];p.x=x+9;p.z=z+12;p.y=Math.max(0,G.cell.hgt(p.x,p.z));let ok=0;for(let i=0;i<60&&!ok;i++){G.cam.position.set(p.x,p.y+5,p.z);G.cam.lookAt(x,p.y+2,z);G.cam.updateMatrixWorld(true);X.streetTick();ok=q.near&&q.near.count>0;if(!ok)await w(60)}if(!ok)miss.push(n)}window.MISS=miss;return JSON.stringify(miss)})()"""%json.dumps(KINDS),"wait":10,"expect":"MISS.length===0"})
s.append({"js":"""(async()=>{const {G,S}=wf,c=G.cell,o={},at=(n,i=0)=>c.street.list.find(a=>a.n===n).at[i];
{const q=at('o_dock');o.dock=walk(q[0],q[1]-13,q[0],q[1]+8.6);o.dock.y=+G.player.y.toFixed(2)}
o.bridge=walk(-164,31,-204,35);
{const q=at('x_arch');o.arch=walk(q[0]-7,q[1]+2,q[0]+6,q[1]+2)}{const q=at('x_arch',1)||at('x_arch');o.arch2=walk(q[0]+7,q[1]+2,q[0]-6,q[1]+2)}
{const q=at('j_facegate');o.landing=walk(q[0]+5.5,q[1],q[0]-4.5,q[1])}
{const f=c.spots.shellhome;o.shell=walk(f.x,f.z+17,f.x,f.z+1)}
{const q=at('o_oak');o.oak=walk(q[0]+.4,q[1]+15,q[0],q[1]+6.0)}
{const q=at('o_mine');o.mine=walk(q[0]-7.9,q[1]+11.6,q[0]-1.9,q[1]+2.8)}
{const f=c.spots.raid;o.raid=walk(f.x-26,f.z-14.5,f.x-5,f.z-1.5)}
window.WALKS=o;return JSON.stringify(o)})()""","wait":10,"expect":"Object.values(WALKS).every(v=>v.left<1.6)&&Math.abs(WALKS.dock.y-1.12)<.1"})
s.append({"js":"""(async()=>{const {G}=wf,c=G.cell,bad=[];let n=0;const at=[];for(const q of c.street.list)if(/^(x_|e_|j_|k_|o_)/.test(q.n))for(const m of q.at)at.push([m[0],m[1]]);for(const o of c.objs){if(o.gone||!o.r||['plant','lamp','boat','fishing'].includes(o.kind)||!at.some(a=>Math.hypot(a[0]-o.x,a[1]-o.z)<12))continue;n++;let ok=0;for(let i=0;i<32&&!ok;i++)for(const k of [.25,.5,.75,.95]){const a=i/32*Math.PI*2,x=o.x+Math.sin(a)*o.r*k,z=o.z+Math.cos(a)*o.r*k,h=c.hgt(x,z),e={x,z};c.col.resolve(e,.4,h);if(Math.hypot(e.x-x,e.z-z)<.02&&Math.abs(h-o.y)<2.6){ok=1;break}}if(!ok)bad.push([o.kind,o.id||o.name,+o.x.toFixed(1),+o.z.toFixed(1)])}window.REACH=bad;return JSON.stringify([n,bad])})()""","wait":10,"expect":"REACH.length===0"})
# the warship: you stand at her wheel, her canvas is set while you are aboard, and the dead ships are ships too
s.append({"js":"""(async()=>{const {G,S,X,Gm}=wf,p=G.player,o={};S.world.flags.warship=1;X.syncShips();const FT=X.fleetTest,SB=FT.SB(),A=SB.art;p.x=SB.ob.x+2;p.z=SB.ob.z+4;p.y=1;p.vy=0;for(let i=0;i<80&&!A.near;i++){wf.step(1);G.cam.position.set(p.x,6,p.z+6);X.shipTick();await w(60)}o.model=!!A.near;o.furled=A.set.every(m=>!m.visible)&&A.furl.every(m=>m.visible);
G.focus={ob:SB.ob};Gm.interact();wf.step(4);o.aboard=p.boat;const deck=()=>{SB.grp.updateMatrixWorld(true);const v=SB.grp.position.clone().set(0,3.02,-5.72).applyMatrix4(SB.grp.matrixWorld);return +(p.y-v.y).toFixed(2)};
const b=S.world.boat;b.x=60;b.z=-1230;b.yaw=2.2;G.camYaw=2.2+Math.PI;let worst=0;key('KeyW',1);for(let i=0;i<150;i++){wf.step(1);if(i>20)worst=Math.max(worst,Math.abs(deck()))}key('KeyW',0);o.speed=+G.boatV.toFixed(1);o.moved=+Math.hypot(b.x-60,b.z+1230).toFixed(0);o.offDeck=worst;o.set=A.set.every(m=>m.visible)&&A.furl.every(m=>!m.visible);
const g=FT.spawnGhost(b.x+30,b.z+20),f=FT.spawnGhost(b.x-30,b.z+24,{flagship:1,hp:10});S.world.flags.allyPirates=1;FT.bringAllies();for(let i=0;i<40;i++){wf.step(1);X.shipTick();await w(20)}o.ships=X.shipTest.ALL.size;o.built=[...X.shipTest.ALL].filter(q=>q.near).length;
f.hp=0;f.sunk=true;f.sinkT=5.8;wf.step(12);X.shipTick();o.after=X.shipTest.ALL.size;FT.dropAllies();for(const q of FT.ghosts.splice(0))G.cells.vale.group.remove(q.m);X.shipTick();o.end=X.shipTest.ALL.size;
G.focus={ob:SB.ob};Gm.interact();wf.step(4);o.left=!p.boat;X.shipTick();o.furledAgain=A.set.every(m=>!m.visible);window.SHIP=o;return JSON.stringify(o)})()""","wait":10,
 "expect":"SHIP.model&&SHIP.furled&&SHIP.aboard&&SHIP.set&&SHIP.moved>8&&SHIP.offDeck<.16&&SHIP.ships>=4&&SHIP.built===SHIP.ships&&SHIP.after===SHIP.ships-1&&SHIP.end===1&&SHIP.left&&SHIP.furledAgain"})
s.append({"js":"JSON.stringify([(window.__errs||[]).slice(0,6),window.wfArtErrors||0])","wait":10})
json.dump({"url":"wayfarer/index.html","viewport":[900,600],"ready":READY,"timeout":580,"steps":s},open('/home/claude/games/wayfarer-dev/t340_works.json','w'))
