"""Create jobs for ../bake.mjs from the Saltmarrow-03 download and the quay exports."""
from pathlib import Path
import sys,json
source,out=map(Path,sys.argv[1:3])
jobs=[]
for row in json.loads((source/'Saltmarrow-Manifest.json').read_text()):
 for var,sub in [('Close','near'),('Distance','far')]:
  key=row['plot']
  model=source/('Admiralty-'+var+'.glb') if key=='sadmiralty' else source/'Models'/var/row[var]['filename']
  assert model.is_file(),model
  jobs.append([str(model),str(out/sub/(key+'.glb'))])
print(json.dumps(jobs))
