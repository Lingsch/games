# Deterministic transport archives. Unpack directly under wayfarer/art in a development checkout.
import sys,zipfile,hashlib,json,struct
from pathlib import Path
def info(p):
 raw=p.read_bytes()
 h=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
 parts=h['nodes'][0]['extras']['parts']
 n=h['accessors'][3]['count']
 prev=0
 for start,count in sorted(parts.values()):
  assert start>=prev and count>0 and not count%3 and start+count<=n
  prev=start+count
 return dict(placements=len(parts),triangles=n//3,draws=1,bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest())
def build(group):
 files=sorted(Path('game',group).rglob('*.glb'))
 assert files
 batch={str(p.relative_to('game')):info(p) for p in files}
 out=Path('bundles')
 out.mkdir(exist_ok=True)
 def pack(i,rows):
  name=out/(group+'-%02d.zip'%i)
  with zipfile.ZipFile(name,'w') as z:
   for p in rows:
    z.writestr(zipfile.ZipInfo(str(p.relative_to('game'))),p.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=8)
  with zipfile.ZipFile(name) as z:
   for p in z.namelist():
    assert hashlib.sha256(z.read(p)).hexdigest()==batch[p]['sha256']
    batch[p]['archive']=name.name
  print(name,name.stat().st_size)
 i=1
 while files:
  rows=[files.pop(0)]
  while files and sum(p.stat().st_size for p in rows)+files[0].stat().st_size<=3700000:rows.append(files.pop(0))
  pack(i,rows);i+=1
 (out/(group+'.json')).write_text(json.dumps(batch,indent=2)+'\n')
if __name__=='__main__':
 for group in sys.argv[1:]:build(group)
