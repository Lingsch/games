import re
from PIL import Image
L=re.search(r'`([^`]*)`',open('/home/claude/games/wayfarer/js/iconlist.js').read()).group(1).split()
W=open('/tmp/pics.txt').read().split(); miss=[w for w in W if w not in L]; print('missing',miss)
W=[w for w in W if w in L]; n=len(W); cols=16; C=96; rows=(n+cols-1)//cols; out=Image.new('RGBA',(cols*C,rows*C),(0,0,0,0)); sh={}
for i,w in enumerate(W):
    k=L.index(w); s=k//256; im=sh.setdefault(s,Image.open(f'/home/claude/games/wayfarer/art/icons/icons-{s}.webp').convert('RGBA')); q=k%256; x,y=(q%16)*128,(q//16)*128; out.paste(im.crop((x,y,x+128,y+128)).resize((C,C),Image.LANCZOS),((i%cols)*C,(i//cols)*C))
out.save('/home/claude/games/luckluster/art/items.webp',quality=82,method=6)
open('/home/claude/games/luckluster/js/pics.js','w').write("// Pictures of things, cut from Wayfarer's sheets (art/items.webp): 16 across, 96 pixels each.\nconst L = `"+' '.join(W)+"`.split(' '), AT = Object.fromEntries(L.map((k, i) => [k, i])), ROWS = Math.ceil(L.length / 16);\nexport const pic = (k, cls = '') => { const i = AT[k] ?? 0; return `<i class=\"pc ${cls}\" style=\"background-position:${(i % 16) / 15 * 100}% ${ROWS > 1 ? (i / 16 | 0) / (ROWS - 1) * 100 : 0}%\"></i>`; };\nexport const hasPic = k => k in AT;\nexport const PIC_ROWS = ROWS;\n"); print(n,rows)
