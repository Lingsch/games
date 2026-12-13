import bpy, sys, math
a = sys.argv[sys.argv.index('--') + 1:]; src, out, view = a[0], a[1], a[2]; show = set(a[3].split(','))
bpy.ops.wm.open_mainfile(filepath=src); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 10; sc.cycles.use_denoising = False; sc.render.resolution_x = 420; sc.render.resolution_y = 560
BASE = {'armL','armR','eyes','footL','footR','foreL','foreR','handL','handR','head','legL','legR','pelvis','shinL','shinR','spine','brows'}
for o in bpy.data.objects:
    if o.type == 'MESH': o.hide_render = not (o.name.split(' • ')[0] in BASE or o.name.split(' • ')[0] in show)
cam = bpy.data.objects['Camera']; d = 4.6
pos = {'front': ((0, -d, 1.0), (90, 0, 0)), 'back': ((0, d, 1.0), (90, 0, 180)), 'q': ((d * .7, -d * .7, 1.0), (90, 0, 45))}[view]
cam.location = pos[0]; cam.rotation_euler = tuple(math.radians(x) for x in pos[1]); cam.data.lens = 50; cam.data.sensor_fit = 'VERTICAL'
sc.frame_set(0); sc.render.filepath = out; bpy.ops.render.render(write_still=True)
