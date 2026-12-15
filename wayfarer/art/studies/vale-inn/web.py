import base64
from pathlib import Path as P
s=P('tour.tpl').read_text()
s=s.replace('THREE_DATA',base64.b64encode(P('../games/vendor/three.module.min.js').read_bytes()).decode()).replace('MESH_DATA',P('mesh.b64').read_text()).replace('LICENSE_TEXT',P('../games/vendor/three-LICENSE.txt').read_text())
P('../morning/Wrong-Cat-Walkthrough.html').write_text(s)
