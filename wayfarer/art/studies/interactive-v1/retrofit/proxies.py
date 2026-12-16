"""Generate local open-bin proxies and verify separated stock against Gameplay."""
from pathlib import Path
import json,sys
def read(path):return {r['id']:r for r in json.loads(Path(path).read_text())['objects']}
bins={}
for key in ('store','ssaltcellar','sadmiralty'):
 data=read(key+'.exterior.objects.json')
 bins[key]={}
 for name,r in data.items():
  if not name.startswith(('bin_','rim_')):continue
  x,y,z=r['position_m']
  if key=='store':
   center=6.379
   shapes=[(x,1.004,center,.982,.152,.882)]
   for s in (-1,1):
    shapes.append((x+s*.522,1.065,center,.058,.293,.974))
    shapes.append((x,1.065,6.847 if s>0 else 5.933,1.082,.293,.034))
   stock=[v for v in data.values() if v.get('support')==name]
   assert len(stock)==12
   for item in stock:
    a,h,c=item['position_m']
    assert abs(h-1.080)<.001 and abs(a-x)<.4 and abs(c-center)<.3
  elif key=='ssaltcellar':
   shapes=[(x,1.213,7.5,1.04,.14,.9)]
   for s in [-1,1]:
    shapes.extend([(x+s*.487,1.313,7.5,.063,.18,.859),(x,1.316,7.5+s*.428,1.04,.194,.054)])
   assert len([v for v in data.values() if v.get('support')==name])==1
  else:
   shapes=[]
   for s in [-1,1]:
    shapes.extend([(x+s*.435,1.07,z,.04,.20,.66),(x,1.07,z+s*.345,.92,.19,.03)])
  bins[key][name]=[dict(center_m=[round(a-x,6),round(b-y,6),round(c-z,6)],size_m=[w,h,d]) for a,b,c,w,h,d in shapes]
Path('bins.proxies.json').write_text(json.dumps(bins,indent=2)+'\n')
if len(sys.argv)>1:
 active=read(sys.argv[1])
 interior=read('../../vale-odda/in_store.objects.json')
 assert set(active)=={'apple_%02d'%i for i in range(1,9)}
 for name,row in active.items():
  assert set(row['actions'])=={'steal','buy','move'}
  assert all(v==interior[name][k] for k,v in row.items() if k!='actions')
 assert not set(active).intersection(read('store.exterior.objects.json'))
 print('PASS 8 active apples and 24 separate outdoor fruit')
