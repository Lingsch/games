# Wayfarer human kit (Build 16.3): bodies, hair, beards and hats in the art chat's style, from its Courier.
import sys; sys.path.insert(0, '/home/claude/humanart'); from kitlib import *
import random
bpy.ops.wm.open_mainfile(filepath='nohat.blend')
rest_pose()
# ---- the plain body: the Courier without satchel, strap, backpack, scarf or earrings; the belt kept ----
GEAR = {'#763f2a', '#97422d', '#ffe1a1', '#117c81'}
delete_faces(piece('spine'), lambda k, c: k in GEAR or (k == '#552638' and (c.x > .17 or c.y > .1)) or (k == '#ffb831' and (c.y > .1 or c.x > .17)))
bpy.data.objects.remove(piece('scarf'))
delete_faces(piece('head'), lambda k, c: k == '#ffb831')      # earrings
# ---- hair and brows off the head, each on a bone of its own so the game can recolour them ----
HAIR = {'#983833', '#c4522f', '#4f2336'}
add_bone('hair', 'head', (0, 0, 1.62), (0, 0, 1.76)); add_bone('brows', 'head', (0, -.2, 1.5), (0, -.2, 1.56))
add_bone('beard', 'head', (0, -.18, 1.3), (0, -.18, 1.36)); add_bone('hat', 'head', (0, 0, 1.7), (0, 0, 1.84)); add_bone('skirt', 'pelvis', (0, 0, .6), (0, 0, .4))
head = piece('head'); isbrow = lambda k, c: k in HAIR and c.y < -.17 and 1.44 < c.z < 1.56 and abs(c.x) < .2
brows = copy_piece(head, 'brows', 'brows', isbrow)
hairB = copy_piece(head, 'hair_curls', 'hair', lambda k, c: k in HAIR and not isbrow(k, c))
delete_faces(head, lambda k, c: k in HAIR)
H, HD, HL = '#983833', '#4f2336', '#c4522f'
# crop: the curls without the bun
crop = copy_piece(hairB, 'hair_crop', 'hair', lambda k, c: not (c.z > 1.74 and c.y > -.1))
# long: the crop and a fall of hair down the back to the shoulders
def long_build(bm, paint):
    for i in range(7):
        a = -1.1 + i * (2.2 / 6); x = math.sin(a) * .25; y = .12 + math.cos(a) * .12
        ico(bm, paint, H if i % 2 else HL, (x, y + .04, 1.36), (.075, .07, .23), 1, (0.25 * math.cos(a), -0.2 * math.sin(a), 0))
    ico(bm, paint, HD, (0, .2, 1.5), (.24, .1, .2), 1)
longp = new_piece('hair_long_fall', 'hair', long_build)
# tied: the crop and a tail at the nape
def tied_build(bm, paint):
    ico(bm, paint, HD, (0, .25, 1.5), (.07, .06, .06), 1); ico(bm, paint, H, (0, .29, 1.38), (.07, .065, .12), 1, (.3, 0, 0)); ico(bm, paint, HL, (0, .31, 1.24), (.055, .05, .1), 1, (.25, 0, 0))
tied = new_piece('hair_tied_tail', 'hair', tied_build)
# thin: an older man's hair, sides and back only
def thin_build(bm, paint):
    for i in range(11):
        a = -1.75 + i * (3.5 / 10); x = math.sin(a) * .285; y = math.cos(a) * .235 + .01
        ico(bm, paint, H if i % 2 else HL, (x, y, 1.46 + .03 * math.cos(a)), (.075, .07, .09), 1, (0, 0, -a))
thin = new_piece('hair_thin', 'hair', thin_build)
# ---- beards ----
def beard_build(bm, paint):
    for s in (-1, 1):
        ico(bm, paint, HD, (s * .215, -.07, 1.36), (.035, .05, .075), 1, (0, 0, s * .2))      # sideburns
        ico(bm, paint, H, (s * .17, -.16, 1.27), (.05, .05, .06), 1, (0, 0, s * .5))       # along the jaw
    ico(bm, paint, H, (0, -.215, 1.215), (.1, .055, .07), 1); ico(bm, paint, HL, (0, -.24, 1.185), (.06, .04, .05), 1)      # the chin
    for s in (-1, 1): ico(bm, paint, H, (s * .05, -.262, 1.302), (.05, .02, .017), 1, (0, 0, s * .3))
beard = new_piece('beard_full', 'beard', beard_build)
def mous_build(bm, paint):
    for s in (-1, 1): ico(bm, paint, H, (s * .05, -.262, 1.302), (.055, .022, .018), 1, (0, 0, s * .3))
mous = new_piece('beard_moustache', 'beard', mous_build)
# ---- hats ----
cap = None
src = bpy.data.objects.get('head • paint')
# the Courier's own cap is in the file before the hat was taken off: load it from the original
with bpy.data.libraries.load('/tmp/chars/wayfarer/art/characters/01-courier/Wayfarer-Art-Courier-01.blend') as (f, t): t.objects = ['head • paint']
oh = t.objects[0]; oh.name = 'hat_cap • paint'; bpy.context.scene.collection.objects.link(oh)
HAT = {'#137787', '#243055', '#47c4ae', '#ffe1a1'}
delete_faces(oh, lambda k, c: not (k in HAT or (k == '#ffb831' and c.z > 1.5))); rebind(oh, 'hat'); cap = oh
def hood_build(bm, paint):
    r = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=7, radius=1)
    from mathutils import Matrix
    vs = [v for v in r['verts']]; bmesh.ops.transform(bm, matrix=Matrix.Translation((0, .05, 1.53)) @ Matrix.Diagonal((.335, .34, .37, 1)), verts=vs)
    cut = [f for f in {f for v in vs for f in v.link_faces} if (f.calc_center_median().y < -.12 and f.calc_center_median().z < 1.76) or f.calc_center_median().z < 1.3]
    bmesh.ops.delete(bm, geom=cut, context='FACES'); paint(list(bm.faces), '#5a6e3a')
    cone(bm, paint, '#4a5a30', (0, .36, 1.4), .1, .01, .28, 6, (-.7, 0, 0))
hood = new_piece('hat_hood', 'hat', hood_build)
def straw_build(bm, paint):
    cone(bm, paint, '#e4c56a', (0, .01, 1.7), .44, .42, .03, 14); cone(bm, paint, '#d0ae52', (0, .01, 1.79), .29, .23, .17, 10); cone(bm, paint, '#7a4a2a', (0, .01, 1.735), .295, .295, .04, 10)
straw = new_piece('hat_straw', 'hat', straw_build)
def helm_build(bm, paint):
    r = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=1)
    from mathutils import Matrix
    vs = r['verts']; bmesh.ops.transform(bm, matrix=Matrix.Translation((0, .01, 1.53)) @ Matrix.Diagonal((.35, .35, .37, 1)), verts=vs)
    bmesh.ops.delete(bm, geom=[f for f in {f for v in vs for f in v.link_faces} if f.calc_center_median().z < 1.53], context='FACES'); paint(list(bm.faces), '#b9c2ca')
    cone(bm, paint, '#8a949e', (0, .01, 1.53), .365, .365, .05, 10); ico(bm, paint, '#d9a441', (0, -.345, 1.7), (.035, .02, .06), 0)
helm = new_piece('hat_helm', 'hat', helm_build)
# ---- skirts for the dress and the robe, on a bone the game lets swing ----
TOP = '#137787'
def dress_build(bm, paint): cone(bm, paint, TOP, (0, 0, .43), .3, .19, .34, 12, capped=False); cone(bm, paint, '#ffb831', (0, 0, .265), .305, .305, .025, 12, capped=False)
dress = new_piece('skirt_dress', 'skirt', dress_build)
def robe_build(bm, paint): cone(bm, paint, TOP, (0, 0, .36), .32, .19, .5, 12, capped=False); cone(bm, paint, '#ffb831', (0, 0, .115), .325, .325, .03, 12, capped=False)
robe = new_piece('skirt_robe', 'skirt', robe_build)
def apron_build(bm, paint):
    r = bmesh.ops.create_cube(bm, size=1); from mathutils import Matrix
    bmesh.ops.transform(bm, matrix=Matrix.Translation((0, -.168, .6)) @ Matrix.Diagonal((.26, .015, .36, 1)), verts=r['verts']); paint(list(bm.faces), '#e8dcc0')
apron = new_piece('skirt_apron', 'skirt', apron_build)
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/humanart/kit.blend')
print('KIT OK', [o.name for o in bpy.data.objects if o.type == 'MESH'])
