"""Bake short-range soft shadows from Blender geometry into the vertex colours.
Run on jobs.json before bake.mjs. Requires numpy, scipy, embreex and Pillow.
The only inputs are the static, single-buffer Blender exports from this set.
"""
import sys, struct, json
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
from scipy.ndimage import gaussian_filter
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
from PIL import Image

def rays(n):
    i = np.arange(n, dtype=np.float32)
    a = i * 2.39996323
    t = (i + .5) / n
    return np.column_stack((np.cos(a)*np.sqrt(t), np.sqrt(1-t), np.sin(a)*np.sqrt(t)))

def ambient(scene, xyz, normals, samples, radius):
    light = np.zeros(len(xyz), np.float32)
    # A common world-space spiral avoids random speckle along joined edges.
    for i in range(0, len(xyz), 4096):
        p, n = xyz[i:i+4096], normals[i:i+4096]
        a = np.zeros_like(n)
        a[:,2] = 1
        a[np.abs(n[:,2])>.96] = (1,0,0)
        u = np.cross(n,a)
        u /= np.maximum(np.linalg.norm(u,axis=1,keepdims=True),1e-6)
        basis = np.stack((u,n,np.cross(u,n)),axis=1)
        d = np.ascontiguousarray((samples @ basis).reshape(-1,3),dtype=np.float32)
        start = np.repeat(p + .004*n, len(samples), axis=0).astype(np.float32)
        hits = scene.run(start,d,query='DISTANCE').reshape(len(p),-1)
        light[i:i+len(p)] = np.mean(np.maximum(0,1-hits/radius)**2,axis=1)
    return light

def shade(source, target, tile, movable=()):
    data = Path(source).read_bytes()
    size, = struct.unpack_from('<I',data,12)
    doc = json.loads(data[20:20+size])
    chunk = bytearray(data[28+size:])
    def read(idx):
        a = doc['accessors'][idx]
        view = doc['bufferViews'][a['bufferView']]
        assert 'byteStride' not in view and not a.get('sparse')
        offset = view.get('byteOffset',0) + a.get('byteOffset',0)
        dtype = {5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
        return np.frombuffer(chunk,dtype,offset=offset,count=a['count']*(3 if a['type']=='VEC3' else 1))
    primitives, faces = [], []
    for node in doc['nodes']:
        rot = Rotation.from_quat(node.get('rotation',[0,0,0,1]))
        for prim in doc['meshes'][node['mesh']]['primitives']:
            at = prim['attributes']
            assert 'COLOR_0' not in at and 'scale' not in node
            p = rot.apply(read(at['POSITION']).reshape(-1,3)) + node.get('translation',[0,0,0])
            n = rot.apply(read(at['NORMAL']).reshape(-1,3))
            tri = p[read(prim['indices']).reshape(-1,3)]
            if node.get('name') not in movable:
                faces.append(tri)
            primitives.append((at,p,n,doc['materials'][prim['material']]))
    triangles = np.vstack(faces).astype(np.float32)
    scene = rtcore_scene.EmbreeScene()
    mesh = TriangleMesh(scene,triangles)
    if tile is not None:
        # Contact mask in local X/Z. Omit the walkway itself when casting rays.
        floor = rtcore_scene.EmbreeScene()
        casters = triangles[triangles[:,:,1].max(1)>.36]
        solid = TriangleMesh(floor,casters)
        width = 26 if target.stem=='sadmiralty' else 13
        x0 = 3 if width==26 else 0
        z0 = round(float(np.mean([casters[:,:,2].min(),casters[:,:,2].max()])),2)
        h,w = 128,256
        z,x = np.mgrid[:h,:w]
        p = np.column_stack(((x.ravel()+.5)/w*width+x0-width/2, np.full(h*w,.143), (z.ravel()+.5)/h*6+z0-3))
        a = ambient(floor,p,np.tile([0.,1.,0.],(h*w,1)),rays(96),2.8).reshape(h,w)
        mask = gaussian_filter(np.minimum(.46,a*.91),.8)
        mask *= np.clip(np.minimum.reduce([x,w-1-x,z,h-1-z])/8.,0,1)
        tile[:,:] = np.rint(mask*255)
        print(target.stem,x0,z0,width,flush=True)
    pn = np.vstack([np.hstack((p,n)) for at,p,n,m in primitives])
    unique, inv = np.unique(np.round(pn,5),axis=0,return_inverse=True)
    occ = ambient(scene,unique[:,:3],unique[:,3:],rays(80),1.35)[inv.flatten()]
    offset = 0
    for at,p,n,m in primitives:
        t = occ[offset:offset+len(p)]
        offset += len(p)
        # Leave luminous glass bright. Gentle cool indirect light in the shadows.
        if sum(m.get('emissiveFactor',[])) > .05:
            t = np.zeros_like(t)
        c = 1 - np.clip(t[:,None]*[.88,.82,.70],0,.78)
        assert len(chunk)%4==0
        doc['bufferViews'].append(dict(buffer=0,byteOffset=len(chunk),byteLength=len(c)*12,target=34962))
        at['COLOR_0'] = len(doc['accessors'])
        doc['accessors'].append(dict(bufferView=len(doc['bufferViews'])-1,componentType=5126,count=len(c),type='VEC3'))
        chunk.extend(c.astype('<f4').tobytes())
    doc['buffers'][0]['byteLength'] = len(chunk)
    meta = json.dumps(doc,separators=(',',':')).encode()
    meta += b' '*(-len(meta)%4)
    target.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(meta)+len(chunk)+28,len(meta),b'JSON')+meta+struct.pack('<I4s',len(chunk),b'BIN\0')+chunk)

jobs = json.loads(Path(sys.argv[1]).read_text())
stage = Path(sys.argv[2])
atlas = np.zeros((512,1024),np.uint8)
output = []
for i,job in enumerate(jobs):
    source,dest = job[:2]
    movable = {o['node'] for o in json.loads(Path(job[2]).read_text())['objects']} if len(job)>2 else set()
    name = Path(dest)
    target = stage / name.parent.name / name.name
    target.parent.mkdir(parents=True,exist_ok=True)
    row,col = divmod(i//2,4)
    tile = atlas[row*128:row*128+128,col*256:col*256+256] if i%2==0 else None
    shade(source,target,None if movable else tile,movable)
    output.append([str(target),dest,*job[2:]])
Image.fromarray(atlas).save(stage/'contact.png')
(stage/'bake.json').write_text(json.dumps(output))
