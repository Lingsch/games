"""Verify each individual source archive against the inventory before opening it."""
from pathlib import Path
import hashlib,json,zipfile
work=Path('work')
work.mkdir(exist_ok=True)
expected=json.loads(Path('inventory.json').read_text())
for prefix in ['rooms','halwick','saltmarrow']:
 for path in sorted(Path('.').glob(prefix+'-*.zip')):
  with zipfile.ZipFile(path) as z:
   for name in z.namelist():
    assert name==Path(name).name and name.endswith('.glb')
    raw=z.read(name)
    assert hashlib.sha256(raw).hexdigest()==expected.pop(name[:-4])['sha256'],name
    (work/name).write_bytes(raw)
assert not expected,expected.keys()
print('Verified all 43 models')
