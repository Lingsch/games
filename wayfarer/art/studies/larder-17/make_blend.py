# All 41 models laid out in one editable .blend (Z up), painted by their Color attribute, plus a GLB. Weapon zones are shown in steel, leather and gilt.
import sys; sys.path.insert(0,'.')
import larder,pantry
from kit import *
L='pear orange f_fish f_pike f_grilled f_saltcod f_eel f_smokedeel f_spicefish f_ale d_cider d_mead d_milk d_tea d_smoketea d_rum d_whiskey d_wine d_palm'.split()
A='f_meat f_roast f_jerky f_ham f_egg f_eggs f_ghostloaf f_sunbread f_ashbread f_pie f_pikepie f_honeycake f_huntpot f_emberstew f_duskcap f_ration f_plantain f_duck f_roastduck f_candyapple f_feast hoe broom torch lantern wicklamp rod'.split()
bpy.ops.wm.read_factory_settings(use_empty=True)
mt=bpy.data.materials.new('Painted');mt.use_nodes=True;nt=mt.node_tree;a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='Color';nt.links.new(a.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
T=dict(gildedhand=(0xffe9a0,0,0xffc830),kelloath=(0xd8e8ff,0,0x3a62a8),stroud=(0xe8eef4,0,0x1f3f6a),stariron=(0x9ae8f0,0,0x2a3a4a),pipsword=(0xb8824a,0x8a5a34,0),greyfang=(0xe8e4d8,0,0),reckoning=(0x8a8f9c,0x6c4b2b,0xd9a441),bonemaul=(0,0,0x7a6a8a),merrow=(0x7ad8e8,0,0),moonspear=(0xe8f0ff,0,0x5a6a9a),corwinstick=(0,0,0,0xff9040),oakstaff=(0,0,0,0x8cf06a),sh_round=(0x8a5a2a,0xb9c2ca),sh_buckler=(0xb89a6a,0xb9c2ca),sh_kite=(0x3a62a8,0xb9c2ca),sh_watch=(0x3a62a8,0xd9a441),sh_tower=(0x7a5a32,0xb9c2ca))
i=0
for mod,ls in((larder,L),(pantry,A)):
    for n in ls:
        m=getattr(mod,n)();t=[*T.get(n,()),0,0,0,0][:4];d=(0xd8dfe8,0x6c4b2b,0xd9a441,0x7fe0ff);t=[x or y for x,y in zip(t,d)];em=bpy.data.objects.new(n,None);bpy.context.collection.objects.link(em)
        for k,(ob,p,z,ao) in enumerate(m.parts):
            ob.name=f'{n}.{k:02d}';ob.data.materials.clear();ob.data.materials.append(mt)
            for q in ob.data.polygons:q.material_index=0
            if z is not None:
                c=np.zeros(len(ob.data.loops)*4,'f');at_=ob.data.color_attributes['Color'].data;at_.foreach_get('color',c);c=c.reshape(-1,4);c[:,:3]=np.clip(c[:,:3]*2*srgb(t[z]),0,1);at_.foreach_set('color',c.ravel())
            ob.parent=em
        em.rotation_euler.x=math.pi/2;em.location=((i%7)*1.1,-(i//7)*2.4,0);i+=1
bpy.ops.wm.save_as_mainfile(filepath='./Larder-17.blend',compress=True)

