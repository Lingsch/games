"""Build the silent contact sheet and a captioned, scored preview from Blender frames."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import csv, math, random, wave, array, subprocess, sys, os
P=Path(__file__).resolve().parent; ROOT=P.parent
rows=list(csv.DictReader((P/'Timing.csv').open()))
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
colors={'Axe':'#73e6d3','Mace':'#d4a3ff','Hammer':'#ffc271'}
def f(path,s):return ImageFont.truetype(path,s)
def annotated(src,row):
 im=Image.new('RGB',(560,420),'#111c2c');im.paste(Image.open(src).convert('RGB'),(0,0))
 d=ImageDraw.Draw(im);d.rectangle((0,0,560,38),fill='#111c2c');d.rectangle((0,360,560,420),fill='#111c2c')
 d.rectangle((24,379,30,402),fill=colors[row['family']])
 d.text((25,10),'WAYFARER  /  WEAPON STUDIES 03',font=f(bold,15),fill='#d1ddec')
 d.text((42,376),row['family']+'  /  '+row['move'],font=f(bold,23),fill='white')
 d.text((483,383),str(int(row['clip'])).zfill(2)+' / 14',font=f(font,13),fill='#a5b6cb')
 return im
def tone(snd,start,typ,strength=1):
 sample=44100; rng=random.Random(12345+round(start*1000))
 dur={'Axe':.19,'Mace':.21,'Hammer':.34,'swing':.19}[typ]
 prev=0; base={'Axe':145,'Mace':216,'Hammer':60,'swing':225}[typ]
 partial={'Axe':2.33,'Mace':1.53,'Hammer':1.63,'swing':1.87}[typ]
 for i in range(int(sample*dur)):
  at=round(start*sample)+i
  if at>=len(snd) or at<0:continue
  t=i/sample; n=rng.uniform(-1,1);prev=.12*n+.88*prev
  if typ=='swing':out=(.50*prev+.06*n)*math.sin(math.pi*t/dur)**2
  else:out=((.61*math.sin(math.tau*base*t)*math.exp(-t*16)+.27*math.sin(math.tau*base*partial*t)*math.exp(-t*26)+.19*n*math.exp(-t*64))*(1-math.exp(-t*420)))
  snd[at]+=out*strength
def main():
 mode=sys.argv[1] if len(sys.argv)>1 else 'full'; outdir=ROOT/'review';outdir.mkdir(exist_ok=True)
 sheet=Image.new('RGB',(1120,5*212+115),'#111c2c');d=ImageDraw.Draw(sheet)
 d.text((38,29),'WAYFARER  |  AXE, MACE & HAMMER',fill='#faf4e3',font=f(bold,35))
 d.text((38,78),'14 ACTUAL RIG STUDIES  /  SELECTED CONTACT AND FOLLOW-THROUGH FRAMES',fill='#a5b6cb',font=f(font,17))
 n=0; cues=[]
 for row in rows:
  idx=int(row['clip']); frames=sorted((ROOT/'frames'/f'{idx:02d}').glob('*.png'))
  if len(frames)<int(row['end_frame'])//2:raise RuntimeError(f'missing preview frames for {idx}: {len(frames)}')
  accent=int(row['impact_frame']); pic=annotated(min(frames,key=lambda p:abs(int(p.stem[3:])-accent)),row).resize((272,204))
  sheet.paste(pic,((idx-1)%4*278+4,(idx-1)//4*212+112))
  if mode=='full' or idx in (3,8,12):
   for src in [frames[0]]*2+frames+[frames[-1]]*3:
    annotated(src,row).save(outdir/f'{n:04d}.png');n+=1
   cues.append((n-len(frames)-3,accent,row['family'],row['move']))
 sheet=sheet.crop((0,0,1120,965));sheet.save(ROOT/'Wayfarer-Weapons-03-Contact-Sheet.jpg',quality=88,optimize=True)
 snd=[0.0]*int((n/12+.12)*44100)
 for begin,accent,kind,move in cues:
  t=begin/12+(accent-1)/24
  tone(snd,t-.125,'swing',.84)
  tone(snd,t,kind,.78 if 'Charged' not in move else 1)
  if kind=='Hammer' and 'slam' in move.lower():tone(snd,t+.068,kind,.28)
 with wave.open(str(ROOT/'Wayfarer-Weapons-03.wav'),'wb') as w:
  w.setnchannels(1);w.setsampwidth(2);w.setframerate(44100)
  w.writeframes(array.array('h',[int(max(-1,min(1,x))*.90*32767) for x in snd]).tobytes())
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','12','-i',str(outdir/'%04d.png'),'-i',str(ROOT/'Wayfarer-Weapons-03.wav'),'-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-c:a','aac','-b:a','80k','-movflags','+faststart','-shortest',str(ROOT/'Wayfarer-Weapons-03.mp4')],check=True)
if __name__=='__main__':main()
