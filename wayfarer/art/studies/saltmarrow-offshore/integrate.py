"""Use on a clean development copy of wayfarer at 46f55cf."""
import json,sys,shutil
from pathlib import Path
from unpack import extract
game=Path(sys.argv[1])
root=game/'js'
paths=[root/f for f in ('art.js','saltplaces.js','harbour.js')]
a,p,h=[f.read_text() for f in paths]
def change(src,old,new):
 if src.count(old)!=1:raise ValueError('Expected one match for '+old)
 return src.replace(old,new)
if 'shoreModels' in a:raise ValueError('Already installed')
sites=json.loads(Path('coast.json').read_text())['sites']
points={k:v['origin'] for k,v in sites.items()}
a=change(a,'function setupVale(cell) {','const shoreModels = '+json.dumps(points)+''';
function setupVale(cell) {
  for (const [key,[x,y,z]] of Object.entries(shoreModels)) {
    const holder=new THREE.Group(), base=cell.shoreBase[key];
    holder.position.set(x,y,z);
    cell.group.add(holder);
    const gull=['jetty','dory','tender','skiff','neteast','netwest'].includes(key);
    SLOTS.add({key:'shore/'+key,x,z,holder,cell,shore:true,
      files:['coast/near/'+key+'.glb','coast/far/'+key+'.glb'],
      skip:gull?burnedGull:undefined,
      hide:on=>{if(base)base.visible=!on;}});
  }''')
# Keep an independent detail cap so close ship and roof sets cannot evict buildings.
a=change(a,'let hdN = 0, frontN = 0;', 'let hdN = 0, frontN = 0, shoreN = 0;')
a=change(a,'const hdOK = s.parent ?', 'const hdOK = s.shore ? shoreN < (G.touch ? 2 : 4) : s.parent ?')
a=change(a,'if (s.parent) frontN++; else hdN++;','if (s.shore) shoreN++; else if (s.parent) frontN++; else hdN++;')
a=change(a,'  if (s.parent) {','''  if (s.shore) {
    if (hdOK && d < Math.min(R.hd,G.touch?26:42)+(s.cur===s.files[0]?5:0)) return s.files[0];
    return d < Math.min(R.d,G.touch?112:166)+(s.cur?15:0) ? s.files[1] : null;
  }
  if (s.parent) {''')
p=change(p,'  const S4 =', '''  cell.shoreBase={};
  const retain=(key,m)=>{cell.shoreBase[key]=m;cell.group.add(m);};
  const display=(key,fn,x,z,yaw,col)=>{
    const g=new GB();g.push(x,yOf(x,z)-.04,z,yaw);fn(g);g.pop();
    retain(key,g.mesh(M.world));cell.col.add({x,z,...col,yaw});
  };
  const S4 =''')
p=change(p,'const sg = new GB(); for (const [x, z, ry, o]', 'for (const [x, z, ry, o]')
p=change(p,'sg.push(x, -.6, z, ry); ship(sg, o); sg.pop();',"""const sg=new GB();sg.push(x,-.6,z,ry);ship(sg,o);sg.pop();
      retain(x<cx?'packet':x<cx+34?'lugger':'merchant',sg.mesh(M.world));""")
p=change(p,'    cell.group.add(sg.mesh(M.world));','')
p=change(p,'cell.group.add(sg2.mesh(M.world));',"retain('corsair',sg2.mesh(M.world));")
for key,old in [('fishmongers','stat(g => booth(g, 0x203954)'),('orchard','stat(g => booth(g, 0xd9a441)'),('spices','stat(g => booth(g, 0xd04a3a)'),('notices','stat(P.board, cx + 8')]:
 p=change(p,old,"display('"+key+"',"+old[5:])
p=change(p,'sg.push(I.x + 6, -1.4, I.z + 2, .9);','sg.push(0, 0, 0, .9);')
p=change(p,'m.rotation.z = .35; m.position.y = .4; cell.group.add(m);',"m.rotation.z=.35;m.position.set(I.x+6,-1,I.z+2);retain('shoals',m);")
p=change(p,'sg.push(x, -1.2, z, ry);','sg.push(0, 0, 0, ry);')
p=change(p,'m.rotation.z = -.3; cell.group.add(m);',"m.rotation.z=-.3;m.position.set(x,-1.2,z);retain(x===-250?'strand':'reef',m);")
p=change(p,'dressHarbour(wg,cell,cx,cz,yOf,paintGround);','dressHarbour(wg,cell,cx,cz,yOf,paintGround,()=>new GB(),g=>g.mesh(M.world));')
h=change(h,'function dressHarbour(g,cell,x0,z0,yOf,paint){','function dressHarbour(g,cell,x0,z0,yOf,paint,create,mesh){')
h=change(h,'    at(x,z,.24,()=>{','    const original=g;if(create)g=create();\n    at(x,z,.24,()=>{')
h=change(h,'    cell.col.add({x:x+x0,z:z+z0,hw:1.34',"""    if(create){
      const key=({'-39':'wharf_west','40':'wharf_east','-16':'salt_load','17':'cloth_load'})[x];
      const base=mesh(g);cell.shoreBase[key]=base;cell.group.add(base);g=original;
    }
    cell.col.add({x:x+x0,z:z+z0,hw:1.34""")
extract()
index=json.loads(Path('bundles/coast.json').read_text())
assert set(index)=={'coast/'+lod+'/'+k+'.glb' for lod in ('near','far') for k in sites}
for f in index:
 target=game/'art'/f
 target.parent.mkdir(exist_ok=True,parents=True)
 shutil.copyfile(Path('game',f),target)
for f,src in zip(paths,[a,p,h]):f.write_text(src)
