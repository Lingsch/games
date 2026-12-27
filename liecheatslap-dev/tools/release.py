"""Check existing production builds and package only the portable player files."""
import hashlib
import io
import json
from pathlib import Path
import re
import struct
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
version = json.loads((root / 'package.json').read_text())['version']
prefix = f'Lie-Cheat-and-Slap-{version}'
offline = prefix + '-Offline.html'
out = dist / 'release'
digest = lambda data: hashlib.sha256(data).hexdigest()


def require(test, why):
    if not test:
        raise SystemExit(why)


def inspect(folder):
    base = dist / folder
    data = (base / 'index.html').read_bytes()
    page = data.decode()
    require(version in page and page.count('data:font/woff2') == 2, 'Wrong version or missing typeface')
    require(not re.search(r'window\.game\s*=|Test panel|\.has\(["\']table["\']\)', page), 'Test controls in player page')
    require(not re.search(r'(?:src|href)=["\'](?:https?:)?//',page), 'Remote asset reference')
    require(('../sync.js' in page) == (folder == 'site'), 'Unexpected sync configuration')
    if not folder:
        require('window.SITE_BUILD=1' not in page, 'Site build in standalone folder')
        return {offline:data}
    files = {'index.html':data, 'sw.js':(base/'sw.js').read_bytes(),
             'manifest.webmanifest':(base/'manifest.webmanifest').read_bytes()}
    require(('lcs-'+digest(data)[:12]).encode() in files['sw.js'], 'Stale offline worker')
    require((b'../sync.js' in files['sw.js']) == (folder == 'site'), 'Wrong worker configuration')
    manifest = json.loads(files['manifest.webmanifest'])
    require(all(manifest[k] == './' for k in ('scope','id','start_url')), 'Broken installation scope')
    files['apple-touch-icon.png'] = (base/'apple-touch-icon.png').read_bytes()
    require(b'rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png"' in data, 'Apple icon link missing')
    require(files['apple-touch-icon.png']==(base/'icon-180.png').read_bytes(), 'Stale Apple touch icon')
    for key in [180,192,512,"maskable"]:
        size = 512 if key=="maskable" else key
        name = f'icon-{key}.png'
        image = files[name] = (base/name).read_bytes()
        require(image.startswith(b'\x89PNG\r\n\x1a\n') and struct.unpack('>II',image[16:24])==(size,size), name)
        require(name in page or any(x['src'].split('?')[0]==name for x in manifest['icons']), 'Unreferenced icon '+name)
    return {'installable/'+name:data for name,data in files.items()}


inspect('site')
files = inspect('')
files.update(inspect('portable'))
files['Start-here.txt'] = f"""Lie, Cheat and Slap  {version}
Jon’s Games

Play offline
Open {offline} in a browser that runs local HTML.
All three games, artwork and audio are in the file. A file preview may not run
the game. On iPhone the installed web version is the recommended route.

Install on a phone
Open https://lingsch.github.io/games/liecheatslap/ in Safari while connected.
Tap Share, then Add to Home Screen. If offered, leave Open as Web App on.
Launch from the new icon online once. Check Settings for Ready offline.
Test a cold start in airplane mode before relying on it away from a signal.

Move your progress
From the title, open Settings, Save backups, then Save a copy. Keep the JSON.
At the destination, open Save backups and choose that file. Check all three
rows before confirming. Restore replaces every game’s progress, including
custom runs and trials. You can undo it from Save backups before playing or
reloading. Device settings stay local. Classic games have no save slot.
Use your own backup files only. Keep a copy before changing browsers, moving
a standalone file or clearing data.

Independent installation
Serve all eight files in installable/ together at one HTTPS directory URL ending
in a slash. Keep the filenames, serve sw.js as JavaScript and serve index.html
as HTML without modifying its bytes. The worker verifies the page on install.
Use a separate origin for independent testing. Paths on a single origin share
browser storage. This package uses local saves and has no site account helper.
The hosted game supports its existing optional save sync.

Asset notes
The game draws the art in Canvas and SVG. Web Audio synthesizes music and
effects during play. Both Lintel weights match the project’s lettering files.
Checksums.txt lists SHA-256 values for the files in this package.
""".encode('utf-8')
files['Checksums.txt'] = ''.join(f'{digest(data)}  {name}\n' for name,data in sorted(files.items())).encode()
buf = io.BytesIO()
with ZipFile(buf,'w') as z:
    for name, data in sorted(files.items()):
        info = ZipInfo(name)
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        z.writestr(info,data,compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile(buf) as z:
    require(z.testzip() is None and all(z.read(k)==v for k,v in files.items()),'Package verification failed')
out.mkdir(exist_ok=True)
for name,data in [(offline,files[offline]),(prefix+'-Release.zip',buf.getvalue())]:
    (out/name).write_bytes(data)
    print(name,len(data),digest(data))
