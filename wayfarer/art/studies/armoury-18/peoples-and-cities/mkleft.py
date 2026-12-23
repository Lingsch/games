# mkleft.py SUFFIX name:x:z:yaw:dist:up:lookh ... : the same views, with every model hidden, so only what is still drawn from plain shapes shows
import json,sys,subprocess
subprocess.run(['python3','/tmp/mk42.py','tleft.json','13',sys.argv[1]]+sys.argv[2:],check=True)
p='/home/claude/wftest/tleft.json';d=json.load(open(p));n=0
for s in d['steps']:
    if 'R0(G.scene,cam)' in s['js']:
        s['js']=s['js'].replace('R0(G.scene,cam)',"(()=>{const hid=[];for(const q of T.list)for(const k of ['near','far']){const m=q[k];if(m&&m.isObject3D){hid.push([m,m.visible]);m.visible=false}}for(const e of G.ents)if(e.g||e.grp||e.root){const g=e.g||e.grp||e.root;if(g.isObject3D){hid.push([g,g.visible]);g.visible=false}}R0(G.scene,cam)})()");n+=1
json.dump(d,open(p,'w'));print(n)
