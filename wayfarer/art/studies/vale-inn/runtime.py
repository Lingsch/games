# Produce a shell for a local game preview. Keep pickups, furniture interactions
# and the optional chest as game objects.
from pathlib import Path
import os
os.environ.pop('SAVE',None)
code=Path('room.py').read_text().split("if os.getenv('SAVE')")[0]
code=code[:code.index(' for i in range(3):mug')] + code[code.index(' book(-1.835'):]
code=code[:code.index(' mug(x-.276')] + code[code.index(' part(str(17+i)'):]
exec(code)
for o in list(S.objects):
 if o.type=='MESH':
  o.modifiers.clear()
  if o.name.startswith('06 '):b.data.objects.remove(o,do_unlink=True)
b.ops.export_scene.gltf(filepath=os.path.abspath('shell.glb'),export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
