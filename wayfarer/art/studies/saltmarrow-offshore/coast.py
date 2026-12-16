import os
from pathlib import Path
home_coast=Path.cwd()
os.chdir('../saltmarrow-tide')
exec(Path('common.py').read_text())
os.chdir(home_coast)
here=home_coast
locations=json.loads(Path('coast.json').read_text())['sites']
def part(n,w=0):
 verts[:]=[pose@V(p) for p in verts]
 return flush(n)
def collect(k,fn,*args):
 global pose,owner
 if k not in os.getenv('ONLY',k).split():return
 row=locations[k]
 pose=Matrix.Rotation(-row['roll'],3,'Y')@Matrix.Rotation(row['yaw'],3,'Z')
 for level in ['near','far']:
  begin(k,level)
  if k in ['fishmongers','orchard','spices','packet','merchant','lugger','corsair']:owner='pending'
  fn(*args)
  finish('coast/'+level+'/'+k,row['origin'])
def run(points,r,m):
 for p,q in zip(points,points[1:]):rail(*p,*q,r,m,6)
def panel(rows,m):
 # Double sided game material, with thickness supplied by the edge binding on cloth.
 pts=[p for row in rows for p in row]
 k=len(rows[0])
 fs=[]
 for j in range(len(rows)-1):
  for i in range(k-1):
   a=j*k+i
   fs.append((a,a+1,a+k+1,a+k))
 add(pts,fs,m)
def coil(x,y,z,id):
 for i in range(2 if far else 5):ring(x,y,z+.029+.052*i,.26+.014*sin(i*2),.033,sand,12 if far else 22)
 loose(id,'coil','rope')
def crust(x,y,z):
 if far:return
 for j in range(6):
  u=x+random.uniform(-.124,.124);v=y+random.uniform(-.072,.072)
  r=random.uniform(.03,.07)
  vsl(u,v,z,[(0,r),(.059,r*.71),(.06,.41*r),(.014,.27*r)],random.choice([sand,ivory,ashlar[1]]),6)
exec(Path('boats.py').read_text())
exec(Path('stone.py').read_text())
exec(Path('market.py').read_text())
