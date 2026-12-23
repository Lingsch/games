# every foe on open floor, and every sealed room opens once what stands in it is dead
import sys,json; sys.path.insert(0,'/home/claude/llbake')
from play import Play
JS="""async ([region,N])=>{ const {S,G,UI,RD}=__LL, st=await import('./js/state.js'), gm=await import('./js/game.js'), W=await import('./js/world.js');
 const o={region,floors:0,foes:0,bad:0,seal:0,shut:0,maxAlive:0,ex:[]}; await RD.fetchFor(region,[]);
 const nofit=e=>!W.fits(G.map,e.x,e.z,e.r*.8);
 for(let k=0;k<N;k++){ S.meta=st.newMeta(); S.char=st.newChar('Q',RD.tidy({})); gm.startRun(region,1,false); gm.takeStart(gm.startOffers('p')[0]); gm.takeStart(gm.startOffers('d')[0]); G.pause=0; o.floors++;
   o.foes+=G.foes.length; o.bad+=G.foes.filter(nofit).length;
   const rm=G.map.rooms.find(r=>r.type==='elite'||r.type==='trap'); if(!rm) continue; o.seal++;
   G.foes=[]; G.P.x=rm.cx; G.P.z=rm.cz; let opened=false;
   for(let i=0;i<30*90;i++){ G.P.hp=1e6; G.P.inv=9; G.pause=0; gm.update(1/30,{mx:0,mz:0,aim:false,aimA:0}); G.events.length=0; if(i>20&&!G.active){ opened=true; break; }
      const al=G.foes.filter(e=>!e.dead); o.maxAlive=Math.max(o.maxAlive,al.length); if(i%15===14) for(const e of al) if(!(e.rise>0)&&W.free(G.map,e.x,e.z,G.shut)&&Math.random()<.4) e.dead=1; if(i%30===0) o.bad+=al.filter(e=>!(e.rise>0)&&!e.st&&!e.hidden&&nofit(e)&&(e.chk||0)<.02).length; }
   if(!opened){ o.shut++; if(o.ex.length<3) o.ex.push({t:rm.type,box:[rm.x0,rm.z0,rm.x1,rm.z1],left:G.foes.filter(e=>!e.dead).map(e=>[e.type,+e.x.toFixed(1),+e.z.toFixed(1),e.rise,W.cellAt(G.map,e.x,e.z)])}); }
   S.run=null; }
 return o; }"""
p=Play(480,270); p.ready()
for r in sys.argv[1].split(','): print(json.dumps(p.pg.evaluate(JS,[r,int(sys.argv[2])])),flush=True)
print(p.errs()[0][:3]); p.close()
