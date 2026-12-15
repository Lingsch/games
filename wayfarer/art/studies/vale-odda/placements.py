# Loaded by shop.py in the Vale forms namespace.
import json
from mathutils import Matrix
records=[]
proxies={}
def vec(v):
 return [round(n,6) for n in v]

def place(key,asset,matname,kind='loose',support=None,parent=None,
          yaw=0,pivot='base',origin=None,actions=None,notes=None,
          collision=None,ref=None,item=None):
 obj=part(key,0)
 assert obj.name==key
 mesh=obj.data
 if yaw: mesh.transform(Matrix.Rotation(yaw,4,'Z'))
 points=[(v.co.x,v.co.z,-v.co.y) for v in mesh.vertices]
 low,high=map(V,zip(*[(min(axis),max(axis)) for axis in zip(*points)]))
 center=(low+high)*.5
 pos=V(origin) if origin else V((center.x,low.y,center.z))
 obj.location=(pos.x,-pos.z,pos.y)
 mesh.transform(Matrix.Translation(-obj.location))
 carry=kind=='loose' or asset=='shop.fruit_bin'
 row=dict(id=key,node=key,asset=asset,kind=kind,owner='odda',material=matname,
          actions=actions or (['move','examine'] if carry else ['examine']),
          position_m=vec(pos),rotation_xyzw=[0,0,0,1],pivot=pivot,
          bounds=dict(center_m=vec(center-pos),size_m=vec(high-low)),
          collision=collision or ('dynamic' if carry else 'query'),
          binding=dict(mode='existing',ref=ref) if ref else dict(mode='new'))
 if carry: row['grip_m']=vec(center-pos)
 for field,value in dict(support=support,parent=parent,notes=notes,item=item).items():
  if value: row[field]=value
 records.append(row)
 return pos

def bin_proxy(key,pos,x):
 # Local glTF base and walls, never a solid lid. No visible export.
 blocks=[(x,1.15,-1,.438,.104,.592)]
 for sign in (-1,1):
  blocks.extend([(x,1.202,-1-sign*.3,.445,.191,.044),
                 (x+sign*.21,1.21,-1,.035,.222,.62)])
 proxies[key]=[dict(center_m=vec(V(t[:3])-pos),size_m=t[3:]) for t in blocks]

def save_placements():
 for name,data in [('in_store.objects',dict(version=1,stage='draft',space='room',
                     anchor='store',cell='in_store',objects=records)),('bins.proxies',proxies)]:
  (here/(name+'.json')).write_text(json.dumps(data,indent=2)+'\n')
