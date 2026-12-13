import sys; sys.path.insert(0, '/home/claude/humanart'); from kitlib import *
import os
bpy.ops.wm.open_mainfile(filepath='/home/claude/humanart/kit.blend')
OUT = '/home/claude/humanart/kit'; os.makedirs(OUT, exist_ok=True)
BODY = ['armL','armR','eyes','footL','footR','foreL','foreR','handL','handR','head','legL','legR','pelvis','shinL','shinR','spine','brows']
SETS = {'Human-Body': (BODY, True), 'Human-Hair-Curls': (['hair_curls'], False), 'Human-Hair-Crop': (['hair_crop'], False), 'Human-Hair-Long': (['hair_crop', 'hair_long_fall'], False),
  'Human-Hair-Tied': (['hair_crop', 'hair_tied_tail'], False), 'Human-Hair-Thin': (['hair_thin'], False), 'Human-Beard-Full': (['beard_full'], False), 'Human-Beard-Moustache': (['beard_moustache'], False),
  'Human-Hat-Cap': (['hat_cap'], False), 'Human-Hat-Hood': (['hat_hood'], False), 'Human-Hat-Straw': (['hat_straw'], False), 'Human-Hat-Helm': (['hat_helm'], False),
  'Human-Skirt-Dress': (['skirt_dress'], False), 'Human-Skirt-Robe': (['skirt_robe'], False), 'Human-Apron': (['skirt_apron'], False)}
a = arm(); ad = a.animation_data_create()
for act in bpy.data.actions:
    if act.name == 'Wave.001': continue
    tr = ad.nla_tracks.new(); tr.name = act.name; st = tr.strips.new(act.name, 1, act)
    try:
        if act.slots: st.action_slot = act.slots[0]
    except Exception as e: print('slot', e)
a = arm()
for name, (parts, anim) in SETS.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.objects:
        if o.type == 'MESH': o.select_set(o.name.split(' • ')[0] in parts)
    a.select_set(True); bpy.context.view_layer.objects.active = a
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/Wayfarer-Art-{name}-01.glb', export_format='GLB', use_selection=True, export_animations=anim, export_animation_mode='ACTIONS', export_skins=True, export_yup=True,
        export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_apply=False, export_materials='EXPORT')
    print('EXPORTED', name)
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/Wayfarer-Art-Human-Kit-01.blend')
