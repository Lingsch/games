"""Extract into game/ here. Refuse unknown destinations and damaged files."""
from pathlib import Path
import hashlib,json,zipfile
def extract():
 for group in ['interiors','tideline','harbour']:
  table=json.loads(Path('bundles',group+'.json').read_text())
  for name,row in table.items():
   dest=Path('game',name)
   assert dest.resolve().is_relative_to(Path('game',group).resolve()) and dest.suffix=='.glb'
   with zipfile.ZipFile(Path('bundles',row['archive'])) as z:data=z.read(name)
   if hashlib.sha256(data).hexdigest()!=row['sha256']:raise ValueError(name)
   dest.parent.mkdir(parents=True,exist_ok=True)
   dest.write_bytes(data)
  print(group,len(table))
if __name__=='__main__':extract()
