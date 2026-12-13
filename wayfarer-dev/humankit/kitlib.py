# Shared helpers for building the Wayfarer human kit from the art chat's Courier (Build 16.3).
import bpy, bmesh, math
from mathutils import Vector
def s2(c): return c ** (1 / 2.2)
def key(c): return '#%02x%02x%02x' % tuple(int(min(1, s2(max(0, x))) * 255) for x in c[:3])
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1.0]
ARM = 'Saltmarrow Courier'
def arm(): return bpy.data.objects[ARM]
def piece(name): return bpy.data.objects.get(name + ' • paint')
def faces_where(o, pred):
    me = o.data; ca = me.color_attributes[0]; bm = bmesh.new(); bm.from_mesh(me); lay = bm.verts.layers.float_color[ca.name]
    return bm, lay, [f for f in bm.faces if pred(key(f.verts[0][lay]), f.calc_center_median())]
def delete_faces(o, pred):
    bm, lay, fs = faces_where(o, pred); bmesh.ops.delete(bm, geom=fs, context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(o.data); bm.free(); o.data.update()
def add_bone(name, parent, head, tail):
    a = arm(); bpy.context.view_layer.objects.active = a; bpy.ops.object.mode_set(mode='EDIT')
    eb = a.data.edit_bones.get(name) or a.data.edit_bones.new(name); eb.head = Vector(head); eb.tail = Vector(tail); eb.parent = a.data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
def rebind(o, bone):
    for g in list(o.vertex_groups): o.vertex_groups.remove(g)
    g = o.vertex_groups.new(name=bone); g.add([v.index for v in o.data.vertices], 1.0, 'REPLACE')
    if not any(m.type == 'ARMATURE' for m in o.modifiers): m = o.modifiers.new('Rig', 'ARMATURE'); m.object = arm()
    o.parent = arm()
def copy_piece(o, newname, bone, keep):
    n = o.copy(); n.data = o.data.copy(); n.name = newname + ' • paint'; bpy.context.scene.collection.objects.link(n)
    delete_faces(n, lambda k, c: not keep(k, c)); rebind(n, bone); return n
def new_piece(name, bone, build):
    """build(bm, paint) adds geometry; paint(faces, hex) colours them"""
    me = bpy.data.meshes.new(name); o = bpy.data.objects.new(name + ' • paint', me); bpy.context.scene.collection.objects.link(o)
    bm = bmesh.new(); lay = bm.verts.layers.float_color.new('Paint')
    def paint(geom, hexc):
        c = lin(hexc)
        for f in [g for g in geom if isinstance(g, bmesh.types.BMFace)]:
            for v in f.verts: v[lay] = c
    build(bm, paint); bm.to_mesh(me); bm.free()
    ca = me.color_attributes.get('Paint')
    if ca: me.color_attributes.active_color = ca; me.color_attributes.render_color_index = me.color_attributes.find('Paint'); me.color_attributes.active_color_index = me.color_attributes.find('Paint')
    for p in me.polygons: p.use_smooth = False
    me.materials.append(bpy.data.materials['Wayfarer']); rebind(o, bone); return o
def ico(bm, paint, hexc, at, scale, sub=1, rot=(0, 0, 0)):
    r = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    from mathutils import Matrix, Euler
    m = Matrix.Translation(Vector(at)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1))
    bmesh.ops.transform(bm, matrix=m, verts=r['verts']); paint(list({f for v in r['verts'] for f in v.link_faces}), hexc); return r
def cone(bm, paint, hexc, at, r1, r2, depth, seg=10, rot=(0, 0, 0), scale=(1, 1, 1), capped=True):
    r = bmesh.ops.create_cone(bm, cap_ends=capped, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    from mathutils import Matrix, Euler
    m = Matrix.Translation(Vector(at)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1))
    bmesh.ops.transform(bm, matrix=m, verts=r['verts']); paint(list({f for v in r['verts'] for f in v.link_faces}), hexc); return r
def rest_pose():
    a = arm()
    if a.animation_data: a.animation_data.action = None
    for pb in a.pose.bones: pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
