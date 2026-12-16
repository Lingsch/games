# Loaded by landmarks.py in the Vale forms namespace.
import json
from mathutils import Matrix
records=[]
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
 carry=kind=='loose'
 row=dict(id=key,node=key,asset=asset,kind=kind,owner=owner,material=matname,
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
