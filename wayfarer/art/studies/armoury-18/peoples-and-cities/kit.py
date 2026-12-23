# Small modelling kit on Blender's Python. Authored in game space: metres, +Y up.
import bpy, bmesh, math, random, json, base64
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
TAU=math.tau
def srgb(h):
    c=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]
    return np.array([x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c])
def lerp(a,b,t): return a+(b-a)*t
def sstep(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def spline(P,n):
    P=[Vector(p) if len(p)==3 else Vector((*p,0)) for p in P]; out=[]
    Q=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            t=k/n; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out+[P[-1]]
class Model:
    def __init__(s,name): s.name=name; s.parts=[]
    # paint(co,normal,tag)-> linear rgb (zone None) or brightness (zone 0..n)
    def mesh(s,V,F,paint,zone=None,tags=None,angle=40,bevel=0,segs=2,M=None,ao=1):
        me=bpy.data.meshes.new(s.name); me.from_pydata([tuple(v) for v in V],[],F); 
        bm=bmesh.new(); bm.from_mesh(me)
        lay=bm.faces.layers.int.new('tag')
        for i,f in enumerate(bm.faces): f[lay]=tags[i] if tags else 0
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if bevel:
            E=[e for e in bm.edges if e.is_manifold and e.calc_face_angle(0)>math.radians(28)]
            bmesh.ops.bevel(bm,geom=E,offset=bevel,segments=segs,profile=.6,affect='EDGES',clamp_overlap=True)
        if M: bmesh.ops.transform(bm,matrix=M,verts=bm.verts)
        if M and M.determinant()<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
        bmesh.ops.triangulate(bm,faces=bm.faces)
        for f in bm.faces: f.smooth=True
        bm.to_mesh(me); bm.free()
        me.set_sharp_from_angle(angle=math.radians(angle))
        ob=bpy.data.objects.new(s.name,me); bpy.context.collection.objects.link(ob)
        s.parts.append((ob,paint,zone,ao)); return ob
    def loft(s,rings,paint,caps=True,closed=True,ringtag=False,**k):
        n=len(rings[0]); V=[p for r in rings for p in r]; F=[];T=[]
        for i in range(len(rings)-1):
            for j in range(n if closed else n-1):
                a=i*n+j;b=i*n+(j+1)%n; F.append((a,b,b+n,a+n)); T.append(i*1000+j if ringtag else j)
        if caps: F+= [tuple(range(n))[::-1],tuple(range(len(V)-n,len(V)))]; T+=[-1,-2]
        return s.mesh(V,F,paint,tags=T,**k)
    def lathe(s,prof,seg,paint,deform=None,caps=False,**k):
        R=[]
        for r,y in prof:
            ring=[]
            for j in range(seg):
                a=TAU*j/seg; v=Vector((r*math.sin(a),y,r*math.cos(a)))
                ring.append(deform(v,a) if deform else v)
            R.append(ring)
        return s.loft(R,paint,caps=caps,**k)
    def tube(s,path,rad,seg,paint,squash=1,**k):
        path=[Vector(p) for p in path]; R=[]; up=None; n=len(path)
        for i,p in enumerate(path):
            t=(path[min(n-1,i+1)]-path[max(0,i-1)]).normalized()
            if up is None: up=t.orthogonal().normalized()
            up=(up-t*up.dot(t)).normalized(); sd=t.cross(up)
            r=rad(i/(n-1)) if callable(rad) else rad
            R.append([p+(up*math.cos(TAU*j/seg)+sd*math.sin(TAU*j/seg)*squash)*r for j in range(seg)])
        return s.loft(R,paint,**k)
    def box(s,size,paint,bevel=.004,**k):
        x,y,z=[q/2 for q in size]
        V=[(a,b,c) for a in(-x,x) for b in(-y,y) for c in(-z,z)]
        return s.mesh(V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],paint,bevel=bevel,**k)
    def finish(s,rays=72,reach=.06,floor=True,strength=.6):
        """Bake paint x ambient occlusion into corners; return arrays."""
        V=[];T=[]
        for ob,*_ in s.parts:
            if ob.name in getattr(s,'nocast',()):continue      # flat things on a wall throw no shade on it
            b=len(V); V+=[v.co.copy() for v in ob.data.vertices]; T+=[tuple(b+i for i in p.vertices) for p in ob.data.polygons]
        bvh=BVHTree.FromPolygons(V,T); rnd=random.Random(4)
        dirs=[]
        for i in range(rays):
            z=1-2*(i+.5)/rays; a=i*2.399963; q=math.sqrt(1-z*z); dirs.append(Vector((q*math.cos(a),q*math.sin(a),z)))
        out={};P=[];N=[];C=[];Z=[];I=[]
        for ob,paint,zone,aok in s.parts:
            me=ob.data; tag=me.attributes['tag'].data; cn=me.corner_normals; col=me.color_attributes.new('Color','FLOAT_COLOR','CORNER'); cache={}
            for p in me.polygons:
                for li in p.loop_indices:
                    vi=me.loops[li].vertex_index; co=me.vertices[vi].co; n=Vector(cn[li].vector); fn=p.normal
                    key=(vi,round(n.x,2),round(n.y,2),round(n.z,2))
                    if key not in cache:
                        o=co+n*.0009; h=w=0
                        for d in dirs:
                            c=d.dot(n)
                            if c<=.05: continue
                            w+=c; hit=bvh.ray_cast(o,d,reach)
                            if hit[0] is not None: h+=c*(1-hit[3]/reach)**.6
                        cache[key]=1-strength*aok*h/max(w,1e-6)
                    ao=cache[key]; val=paint(co,n,tag[p.index].value)
                    if zone is None: c=np.clip(np.asarray(val)*np.array([ao**.85,ao,ao**.95]),0,1); z=getattr(s,'lit',{}).get(ob.name,255)
                    else: b=min(1.98,val*ao); c=np.array([b/2]*3); z=zone
                    col.data[li].color=(*c,1)
                    k=(round(co.x,5),round(co.y,5),round(co.z,5),round(n.x,2),round(n.y,2),round(n.z,2),*[int(round(q*255)) for q in c],z)
                    if k not in out:
                        out[k]=len(P); P.append(tuple(co)); N.append(tuple(n)); C.append(tuple(c)); Z.append(z)
                    I.append(out[k])
        s.data=(np.array(P),np.array(N),np.array(C),np.array(Z),np.array(I)); print(s.name,'tris',len(I)//3,'verts',len(P)); return s
    def pack(s):
        P,N,C,Z,I=s.data; lo=P.min(0); sz=P.max(0)-lo
        q=np.round((P-lo)/sz*65535).astype('<u2'); n=np.round(N*127).astype('i1'); 
        c=np.round(np.where(Z[:,None]>=252,np.where(C<=.0031308,C*12.92,1.055*np.maximum(C,1e-9)**(1/2.4)-.055),C)*255)
        b=lambda a:base64.b64encode(a.tobytes()).decode()
        d=dict(lo=[round(float(x),5) for x in lo],sz=[round(float(x),5) for x in sz],p=b(q),n=b(n),c=b(c.astype('u1')),z=b(Z.astype('u1')),i=b(I.astype('<u2')))
        return d
