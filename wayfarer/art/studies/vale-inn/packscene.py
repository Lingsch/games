import json,struct,base64,zlib
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
d=Path('ao/game/Inn.glb').read_bytes()
size=struct.unpack_from('<I',d,12)[0]
doc=json.loads(d[20:20+size]);bin=d[28+size:]
def read(n):
 a=doc['accessors'][n];v=doc['bufferViews'][a['bufferView']]
 dt={5126:'f',5125:'I',5123:'H',5121:'B'}[a['componentType']]
 return np.frombuffer(bin,dt,count=a['count']*(3 if a['type']=='VEC3' else 1),offset=v.get('byteOffset',0)+a.get('byteOffset',0))
pieces=[]
for node in doc['nodes']:
 rot=Rotation.from_quat(node.get('rotation',[0,0,0,1]))
 for p in doc['meshes'][node['mesh']]['primitives']:
  mat=doc['materials'][p['material']];f=p['attributes'];ids=read(p['indices'])
  x=rot.apply(read(f['POSITION']).reshape(-1,3))+node.get('translation',[0,0,0])
  n=rot.apply(read(f['NORMAL']).reshape(-1,3))
  color=read(f['COLOR_0']).reshape(-1,3)*mat['pbrMetallicRoughness']['baseColorFactor'][:3]
  glow=sum(mat.get('emissiveFactor',[0]))>.01
  pieces.append(np.column_stack((x,n,color,np.full(len(n),float(glow))))[ids])
a=np.vstack(pieces).astype('<f4')
print('triangles',len(a)//3,'bounds',a[:,:3].min(0),a[:,:3].max(0))
packed=base64.b64encode(zlib.compress(a.tobytes(),8)).decode()
Path('mesh.b64').write_text(packed)
