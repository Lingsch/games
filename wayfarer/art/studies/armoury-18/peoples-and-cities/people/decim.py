# decim.py IN.npz OUT.npz COUNT FACTOR : a mesh with fewer triangles, keeping more where `w` is high (Blender's collapse)
import sys,numpy as np,bpy
inp,out,cnt,fac=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]);Z=np.load(inp);V,F,W=Z['V'],Z['F'],Z['W']
bpy.ops.wm.read_factory_settings(use_empty=True)
me=bpy.data.meshes.new('m');me.from_pydata(V.tolist(),[],F.tolist());me.update();ob=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
g=ob.vertex_groups.new(name='keep')
for q in range(21):
    ix=np.nonzero(np.round(W*20)==q)[0]
    if len(ix): g.add(ix.tolist(),q/20,'REPLACE')
m=ob.modifiers.new('d','DECIMATE');m.decimate_type='COLLAPSE';m.ratio=cnt/len(F);m.vertex_group='keep';m.vertex_group_factor=fac;m.invert_vertex_group=True;m.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier='d');me=ob.data;v=np.array([x.co[:] for x in me.vertices],np.float32);f=np.array([p.vertices[:] for p in me.polygons],np.int32)
np.savez(out,V=v,F=f);print('decim',len(F),'->',len(f),len(v))
