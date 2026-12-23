import sys; sys.path.insert(0,'/home/claude/llbake')
from pw import B
import json
b=B(); b.go('/llbake/bake.html','window.ready===true')
r=b.ev('''async()=>{ await FA.foeAsk(); const names=[...Object.keys(BEASTS),'chicken','crow','wasp','sapling','treant','hydra','hydrahead','spider','scorpion','crab','magma','spirit',...Object.keys(BEAST_MAKERS)]; const out=[]; 
 for(const n of names){ let m; try{ m=buildBeast(n);}catch(e){out.push([n,'ERR '+e.message]);continue;} out.push([n,m]); }
 await new Promise(r=>setTimeout(r,6000));
 return out.map(([n,m])=>{ if(typeof m==='string') return [n,m]; const s=m.root.userData.skin; let tri=0,extra=0; m.root.traverse(o=>{ if(o.isMesh){ const c=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3; if(o===s) tri=c; else extra+=c; }}); return [n,m.artFile||null,m.kind,tri,extra,s?s.skeleton.bones.length:0,+m.root.scale.y.toFixed(2),m.art?m.art.sz.map(v=>+v.toFixed(2)):null, m.art?m.art.kind:null]; }); }''')
for x in r: print(x)
print(b.log[:10], b.ev('__errs'))
b.close()
