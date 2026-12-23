# mkdeep.py OUT.json SUFFIX name:cell:dx:dz:yaw:pitch:dist[:playeryaw] ...  you stand dx, dz from the way in of a place underground; the game's own camera
import json,sys
exec(open('/tmp/mk295.py').read().split("suf,hour=")[0])
out,suf=sys.argv[1:3]
s=[{"js":NG+Q+"1","wait":2500}]
for a in sys.argv[3:]:
    q=a.split(':');n,cell=q[:2];dx,dz,yaw,pit,dist=[float(v) for v in q[2:7]]
    s.append({"js":"""(async()=>{const {G,S,X,Gm}=wf;quiet(1);G.quality=1;document.head.appendChild(HID);S.eq.light=null;const P=await import('/wayfarer/js/props.js');await P.loadProps('deep');if(G.cell.id!=='%s'){Gm.enterCell('%s')}const c=G.cell,p=G.player;for(const e of G.ents)if(e!==p&&e.t!=='npc')e.x+=0;p.x=c.spots.in.x+%s;p.z=c.spots.in.z+%s;c.col.resolve(p,.5,0);p.vx=p.vz=0;p.hp=p.hpMax=9e5;G.camYaw=%s;G.camPitch=%s;G.camDist=%s;for(let i=0;i<120&&X.groundTest.deep()!==c.floorKind;i++)await w(50);await w(1500);G.menu=null;for(let i=0;i<6;i++){await w(50)}quiet(0);await w(2500);quiet(1);return JSON.stringify([c.id,c.floorKind,Math.round(p.x),Math.round(p.z),X.lumeErr||0,G.quality,G.renderer.info.render.triangles])})()"""%(cell,cell,dx,dz,yaw,pit,dist),"wait":300,"shot":f"t295_{n}_{suf}.png"})
s.append({"js":"JSON.stringify([(window.__errs||[]).slice(0,6)])","wait":10})
json.dump({"url":"wayfarer/index.html","viewport":[1000,640],"ready":READY,"timeout":580,"steps":s},open('/home/claude/wftest/'+out,'w'))
