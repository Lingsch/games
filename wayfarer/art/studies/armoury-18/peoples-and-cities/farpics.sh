#!/bin/bash
# farpics.sh HOUR SUFFIX : the scenes in /tmp/scn.json, with the new ground and light worked out for the picture
python3 /tmp/mk296.py /tmp/scn.json $1 $2; python3 - <<'P'
p='/home/claude/wftest/t295.json';s=open(p).read()
a="X.streetTick();X.deepTick&&X.deepTick();R0(G.scene,cam);"
s=s.replace(a,"X.streetTick();X.deepTick&&X.deepTick();for(let i=0;i<100&&X.groundTest.got.size<11;i++)await w(60);p.x=cx;p.z=cz;p.y=h(cx,cz);for(let i=0;i<4;i++){X.questTick(.02);await w(40)}{const T=await import('/wayfarer/js/toon.js');T.U.uCamPos.value.copy(cam.position)}X.lumeAt={x:(cx+tx)/2,y:h(tx,tz),z:(cz+tz)/2};X.lumeAgain();{const kr=G.renderer.render;G.renderer.render=R0;X.lume();G.renderer.render=kr}R0(G.scene,cam);")
open(p,'w').write(s)
P
