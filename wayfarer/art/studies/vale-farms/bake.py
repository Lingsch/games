"""One indexed draw. Keep removable objects out of fixed ambient occlusion."""
from mathutils.bvhtree import BVHTree
import struct, numpy as np
def srgb(x):
 return round(255*min(1,max(0,12.92*x if x<.0031308 else 1.055*x**(1/2.4)-.055)))

def bake(name):
 movable={r['node'] for r in records if r['collision'] not in ('existing','solid') or r['pivot']=='hinge'}
 pts=[];faces=[];pieces=[]
 for obj in sorted(S.objects,key=lambda o:o.name):
  me=obj.data
  me.calc_loop_triangles()
  vs=[obj.matrix_world@v.co for v in me.vertices]
  if obj.name not in movable:
   base=len(pts)
   faces.extend([base+i for i in tri.vertices] for tri in me.loop_triangles)
   pts.extend(vs)
  for tri in me.loop_triangles:
   normal=(obj.matrix_world.to_3x3()@tri.normal).normalized()
   mat0=me.materials[tri.material_index].node_tree.nodes.get('Principled BSDF')
   col=tuple(mat0.inputs['Base Color'].default_value[:3])
   glow=mat0.inputs['Emission Strength'].default_value>0 and sum(mat0.inputs['Emission Color'].default_value[:3])>.05
   for i in tri.vertices:
    pieces.append((tuple(vs[i]),tuple(normal),col,glow))
 tree=BVHTree.FromPolygons(pts,faces,all_triangles=True)
 samples=[]
 for i in range(48):
  z=(i+.5)/24-1;t=i*2.399963
  samples.append(V((cos(t)*math.sqrt(1-z*z),sin(t)*math.sqrt(1-z*z),z)))
 def occ(p,n,r):
  origin=p+n*.009
  return sum(1-hit/r for d in samples if d.dot(n)>.015 and
             (hit:=tree.ray_cast(origin,d,r)[3]) is not None)/24
 if mode=='near' and not barn:
  mask=np.zeros((128,256),np.uint8)
  for j in range(30,99):
   for i in list(range(35,112))+list(range(144,221)):
    p=V((((i+.5)/256-.5)*13,-depth-((j+.5)/128-.5)*6,.143))
    mask[j,i]=round(255*min(.46,.96*occ(p,V((0,0,1)),2.8)))
  np.save('work/'+key,mask)
 verts=[];indices=[];lookup={}
 for rec in pieces:
  if rec not in lookup:
   p,n,c,lit=rec
   a=0 if lit else occ(V(p),V(n),1.35)
   rgb=[srgb(ch*(1-a*f)) for ch,f in zip(c,(.62,.55,.43))]
   lookup[rec]=len(verts)
   verts.append(((p[0],p[2],-p[1]),(n[0],n[2],-n[1]),rgb+[255 if lit else 0]))
  indices.append(lookup[rec])
 assert len(verts)<65536
 # Positions are quantized to a quarter millimetre. Use uniform node scale.
 pos,norm,col=map(np.array,zip(*verts))
 a=np.round(pos*4000).astype('<i2')
 assert abs(a/4000-pos).max()<.00013
 views=[];acc=[];data=bytearray()
 def attribute(arr,component,kind,**meta):
  views.append(dict(buffer=0,byteOffset=len(data),byteLength=arr.nbytes,
                    **(dict(byteStride=arr.strides[0]) if kind!='SCALAR' else {})))
  acc.append(dict(bufferView=len(views)-1,componentType=component,count=len(arr),type=kind,**meta))
  data.extend(arr.tobytes());data.extend(bytes(-len(data)%4))
 attribute(np.pad(a,((0,0),(0,1))),5122,'VEC3',min=a.min(0).tolist(),max=a.max(0).tolist())
 attribute(np.pad(np.rint(norm*127).astype('i1'),((0,0),(0,1))),5120,'VEC3',normalized=True)
 attribute(col.astype('u1'),5121,'VEC4',normalized=True)
 attribute(np.array(indices,dtype='<u2'),5123,'SCALAR')
 ext=['KHR_mesh_quantization']
 doc=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],
    extensionsUsed=ext,extensionsRequired=ext,nodes=[dict(mesh=0,scale=[.00025]*3)],
    meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,COLOR_0=2),indices=3)])],
    accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(data))])
 raw=json.dumps(doc,separators=(',',':')).encode()
 raw+=b' '*(-len(raw)%4)
 size=28+len(raw)+len(data)
 path=here/'game'/(name+'.glb')
 path.parent.mkdir(exist_ok=True,parents=True)
 path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,size,len(raw),b'JSON')+raw+struct.pack('<I4s',len(data),b'BIN\0')+data)
 print('BAKED',name,len(indices)//3,size)
