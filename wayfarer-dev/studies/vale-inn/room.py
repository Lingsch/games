# Run inside this directory with Blender 4.3.2, from factory settings.
import bpy as b,os
b.ops.wm.read_factory_settings(use_empty=True)
exec(open('forms.py').read())
lite=False
toast=mat('Chestnut','8f492c',.55,0,5);beam=mat('Smoked walnut','542c25',.52,0,6)
wall=mat('Lime plaster','f1cb97',.81,0,9);sea=mat('Kingfisher','126673');deep=mat('Deep jade','104550')
wood=[mat('Floor '+h,h,.64,0,8) for h in ['a6673e','ad6943','bc7851','a95e35','995835']]
lamp=mat('Day beyond','9cddff',.4,0,0,3.8);honey=mat('Honey glass','ffba52',.28,0,0,5)
flame=mat('Ember heart','ff7a29',.4,0,0,6); stone2=[mat('Firestone '+h,h,.74,0,7) for h in ['9a7460','c39777','875e4c','af7e5a']]
def part(n,w=.009):
 return flush(n,w)
def rug(x,y,w,d,m):
 for i,(a,col) in enumerate([(0,walnut),(.06,quince),(.1,m),(.21,quince),(.23,m)]):box(x,y,.014+i*.003,w-a*2,d-a*2,.012,col)
 for j in [-1,1]:
  for i in range(13):box(x+(i-6)*(w-.38)/13,y+j*(d/2-.155),.031,.071,.071,.008,cream,pi/4)
  for i in range(22):box(x+(i-10.5)*(w-.18)/22,y+j*(d/2+.047),.018,.041,.11,.014,linen)
 for j in range(-1,2):
  a=min(w,d)*.22
  for k,col in enumerate([quince,night,milk,m]):box(x+j*a*1.45,y,.033+k*.002,a*(1-k*.23),a*(1-k*.23),.004,col,pi/4)
