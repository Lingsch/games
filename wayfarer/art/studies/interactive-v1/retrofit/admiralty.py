import numpy as np, json
def load(path):
 p,f,c=json.loads(path.read_text())
 return np.asarray(p),np.asarray(f).reshape(-1,3),np.rint(np.asarray(c)*255).astype(int)
def components(pos,faces):
 _,w=np.unique(pos,axis=0,return_inverse=True)
 parent=list(range(len(pos)))
 def root(i):
  while i!=parent[i]:i=parent[i]
  return i
 for a,b,c in w[faces]:
  x=root(a);parent[root(b)]=parent[root(c)]=x
 groups={}
 for i,f in enumerate(faces):groups.setdefault(root(w[f[0]]),[]).append(i)
 return list(groups.values())

def quay(work):
 import bpy as b
 from mathutils import Vector
 from metadata import record,write
 from collections import defaultdict,Counter
 b.ops.wm.read_factory_settings(use_empty=True)
 pos,f,c=load(work/'quay.json')
 groups=components(pos,f)
 assert len(groups)==952 and len(f)==24813
 center=[]
 for ids in groups:
  a=pos[f[ids].flatten()]
  center.append((a.max(0)+a.min(0))*.5)
 center=np.asarray(center)
 parts=defaultdict(list)
 # This index table belongs to the shipped mesh, behind the size checks above.
 fruit=[i for i,t in enumerate(groups) if len(t)==86]
 leaves=[i for i,t in enumerate(groups) if len(t)==26]
 assert len(fruit)==len(leaves)==75
 for i in fruit:
  target=center[i]+[.02,.09,0]
  leaf=min(leaves,key=lambda j:np.linalg.norm(target-center[j]))
  assert np.linalg.norm(target-center[leaf])<.05
  leaves.remove(leaf)
  parts['citrus',i].extend([i,leaf])
 for i in range(583,602):
  if abs(center[i,1]-1.07)<.01:parts['rim',round((center[i,0]-2.45)/.95)].append(i)
 for i in range(753,859):
  j=np.argmin(np.linalg.norm((center[[753,754,758,761,767]]-center[i])[:,[0,2]],axis=1))
  parts['blossom' if len(groups[i])==38 else 'planter',i if len(groups[i])==38 else j].append(i)
 for i in range(861,889):parts['flag',i].append(i)
 for j,i in enumerate([894,909,924,939]):
  assert max(c[f[groups[i]].flatten(),3])==255
  parts['glow',j]=[i]
  parts['lantern',j]=list(range(i+1,i+13))
 taken=[i for v in parts.values() for i in v]
 assert len(taken)==len(set(taken))
 parts['fixed',0]=sorted(set(range(len(groups)))-set(taken))
 rows=[];counts=Counter()
 mat=b.data.materials.new('Quay pigments')
 for (kind,n),ids in parts.items():
  faces=f[[j for i in ids for j in groups[i]]]
  index,local=np.unique(faces.flatten(),return_inverse=True)
  verts=[Vector((x,-z,y)) for x,y,z in pos[index]]
  counts[kind]+=1
  name=kind+'_%02d'%counts[kind]
  pivot=Vector((0,0,0))
  if kind!='fixed':
   row,pivot=record('sadmiralty',kind,name,verts,[mat],False)
   if kind in ('planter','rim'):row.update(kind='fixture',actions=['examine']);row.pop('grip_m',None)
   if kind=='citrus':row['notes']='Market display only. Fixed stall deck supports all three rims.'
   rows.append(row)
  me=b.data.meshes.new(name)
  me.from_pydata([v-pivot for v in verts],[],local.reshape(-1,3).tolist())
  me.update()
  colors=me.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
  for col,v in zip(colors.data,c[index]):
   col.color_srgb=tuple(v[:3]/255)+(1.,)
  obj=b.data.objects.new(name,me);obj.location=pivot;b.context.scene.collection.objects.link(obj)
 print('QUAY',counts)
 write(work,'sadmiralty.exterior','sadmiralty','vale',False,rows)
 b.ops.export_scene.gltf(filepath=str(work/'sadmiralty.exterior.glb'),export_animations=False,export_vertex_color='ACTIVE')
