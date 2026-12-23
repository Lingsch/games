import sys;sys.path.insert(0,'/home/claude/hd/people')
from ww import *
import subprocess,os
FACE0=dict(uE1=[.150,.425,.078,.088],uE2=[.10,-.38,.10,1.],uE3=[0,0,.020,.22],uE4=[.050,.074,.58,.66],uE5=[0,0,.0135,.004],uB1=[.050,.585,.180,.0135],uB2=[.018,.02,1.5,.004],uM1=[.182,.075,.008,0.],uM2=[.0048,0.,0.,0.],uF1=[.205,.285,.050,0.],uEi=[.27,.52,.72],uEw=[.98,.98,.96],uEk=[.10,.08,.12],uBc=[.25,.14,.08],uMk=[.36,.15,.14],uMl=[.86,.42,.40],uFb=[1.03,.80,.76])
def F(**k): d=dict(FACE0);d.update(k);return d
def go(L,name,yaws=(0,.55,1.3),W=330,H=370,**opt):
    json.dump([pack(**q) for q in L],open('/home/claude/games/wayfarer-dev/zz_ww.json','w'));cols=opt.get('cols',1)
    spec=dict(url='wayfarer-dev/zz_ww.html',viewport=[W*len(yaws)*cols,H*((len(L)+cols-1)//cols)],ready='window.__ready===true',timeout=60,steps=[dict(js=f"show('zz_ww.json',{json.dumps(yaws)},{W},{H},{json.dumps(opt)})",wait=100,shot=name+'.png')]);json.dump(spec,open(f'/tmp/{name}.json','w'))
    r=subprocess.run(['python3','-I','/tmp/x_runroot.py',f'/tmp/{name}.json','--port','9135'],env=dict(os.environ,XOUT='/tmp/fvout',WFROOT='/home/claude/games'),capture_output=True,text=True,timeout=280);t=r.stdout+r.stderr;print(t[:260]);i=t.find('ERROR');print(t[i:i+1500] if i>=0 else '')
MAN=dict(P=dict(jaw=.55,jaww=1.08,facew=1.03,chinw=1.25,chin=1.05,chiny=.012,nl=1.08,nw=1.1,nz=1.15,neck=.95,adam=.4,brow=.8),styles=(crop,),skin=(.97,.77,.60),hair=(.42,.25,.12),face=F(uE1=[.150,.420,.082,.080],uE2=[.13,-.34,.12,1.],uE3=[0,0,.024,.20],uE4=[.056,.076,.56,.66],uB1=[.045,.575,.185,.0185],uB2=[.012,.022,1.7,.004],uM1=[.178,.078,.010,0.]))
WOM=dict(P=dict(jaw=0,jaww=.98,facew=1.0,chinw=.90,chiny=.026,nl=.86,nw=.84,nz=.80,neck=.74),styles=(bun,),skin=(.99,.82,.68),hair=(.74,.28,.10),face=F(uE1=[.153,.418,.090,.100],uE2=[.14,-.36,.14,1.],uE3=[0,0,.030,.36],uE4=[.060,.088,.55,.64],uE5=[0,0,.0160,.004],uEi=[.32,.64,.38],uBc=[.50,.18,.07],uB1=[.058,.600,.165,.0110],uB2=[.026,.0,1.3,.002],uM1=[.178,.060,.009,0.],uM2=[.0045,.75,0.,0.],uF1=[.215,.285,.048,.30]))
OLD=dict(P=dict(age=1.,jaw=.3,jaww=1.0,nl=1.25,nw=1.30,nz=1.45,hook=.4,neck=.86,brow=.8),styles=(fringe,beard),skin=(.97,.78,.65),hair=(.94,.93,.90),face=F(uE1=[.148,.415,.078,.064],uE2=[.0,-.12,-.10,1.],uE3=[0,-.45,.020,.12],uE4=[.048,.062,.56,.66],uEi=[.45,.60,.72],uBc=[.90,.89,.86],uB1=[.042,.560,.195,.024],uB2=[.018,-.03,1.9,.006],uM1=[.172,.070,.004,0.]))
if __name__=='__main__': go((MAN,WOM,OLD),'w1',shade=[.86,.72,.72])
