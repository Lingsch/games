# mkicons.py [sheet numbers]: photograph every item's model for the pack, shops and chests -> wayfarer/art/icons/icons-N.webp + js/iconlist.js
import subprocess,json,sys,os,base64,numpy as np,cv2
os.chdir('/home/claude/night');ids=json.load(open('/tmp/iconids.json'));N=256;only=[int(a) for a in sys.argv[1:]] or range((len(ids)+N-1)//N)
out='/home/claude/games/wayfarer/art/icons';os.makedirs(out,exist_ok=True)
INK=np.array([0x3f,0x31,0x22],np.float32)
for k in only:
    part=ids[k*N:(k+1)*N];src=open('icons.js').read().replace('IDS;',json.dumps(part)+';',1);open('_ic.js','w').write(src)
    r=subprocess.run(['python3','iconlab.py','_ic.js',f'ic{k}.png',f'ic{k}.json'],capture_output=True,text=True,timeout=590);print(k,[l for l in (r.stdout+r.stderr).split('\n') if l and 'accounts' not in l and '404' not in l][-6:])
    got=json.load(open(f'ic{k}.json'));im=cv2.imread(f'ic{k}.png',cv2.IMREAD_UNCHANGED);assert got==part,(len(got),len(part))
    sh=np.zeros((2048,2048,4),np.uint8);ke=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))
    for i in range(len(part)):
        c=im[i//16*256:i//16*256+256,i%16*256:i%16*256+256].astype(np.float32);a=c[:,:,3]/255;fat=cv2.GaussianBlur(cv2.dilate(np.minimum(1,a*3),ke),(3,3),0);A=np.maximum(a,fat*.96);rgb=np.where(A[...,None]>0,(c[:,:,:3]*a[...,None]+INK*(A-a)[...,None])/np.maximum(A,1e-4)[...,None],INK)
        pm=np.dstack([rgb*A[...,None],A*255]);pm=cv2.resize(pm,(128,128),interpolation=cv2.INTER_AREA);al=pm[:,:,3:4]/255;px=np.where(al>0,pm[:,:,:3]/np.maximum(al,1e-4),0);sh[i//16*128:i//16*128+128,i%16*128:i%16*128+128]=np.dstack([np.clip(px,0,255),pm[:,:,3]]).astype(np.uint8)
    from PIL import Image;Image.fromarray(cv2.cvtColor(sh,cv2.COLOR_BGRA2RGBA)).save(f'{out}/icons-{k}.webp',quality=86,alpha_quality=90,method=6);print(k,len(part),os.path.getsize(f'{out}/icons-{k}.webp')//1024,'KB')
open('/home/claude/games/wayfarer/js/iconlist.js','w').write('// Made by night/mkicons.py (art branch, art/studies/armoury-18): the order of the pictures in art/icons, 16 across and 256 to a sheet.\nexport const ICONS = `'+' '.join(ids)+'`.split(\' \');\n')
