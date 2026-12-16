"""Build the reviewed subset of Odda's art draft. Pass the vale-odda directory."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

def build(source):
    root = Path(__file__).resolve().parents[2]
    dest = root / 'wayfarer/art/objects'
    dest.mkdir(exist_ok=True)
    manifest = dest / 'in_store.objects.json'
    doc = json.loads((source / manifest.name).read_text())
    assert (doc['cell'], doc['anchor'], doc['version']) == ('in_store', 'store', 1)
    selected = [o for o in doc['objects'] if o.get('item') == 'f_apple']
    assert [o['id'] for o in selected] == [f'apple_{k:02}' for k in range(1,9)]
    for o in selected:
        assert o['support'] == 'apple_bin' and o['owner'] == 'odda' and o['binding']['mode'] == 'new'
        # Bin is static in this pass. Do not leave a dangling support reference.
        del o['support']
        o.pop('notes', None)
        o['actions'] = ['buy', 'steal', 'move']
    doc.update(stage='ready', objects=selected)
    manifest.write_text(json.dumps(doc, indent=2) + '\n')
    tools = root / 'wayfarer-dev/artbake'
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        jobs = tmp / 'jobs.json'
        jobs.write_text(json.dumps([[str(source / 'shell.glb'), str(dest / 'Odda.glb'), str(manifest)]]))
        subprocess.run([sys.executable, tools/'saltmarrow/shade.py', jobs, tmp], check=True)
        subprocess.run(['node', tools/'bake.mjs', tmp/'bake.json', tmp/'log.json'], check=True)
        assert json.loads((tmp/'log.json').read_text())[0][2] == 9

if __name__ == '__main__':
    build(Path(sys.argv[1]).resolve())
