#!/usr/bin/env python3
"""script.py SCRIPT.json OUTDIR: builds the live script, every written line in the game, as one markdown file per
part of the world (wayfarer-dev/script/). Each line carries a tag so a rewrite can find its way back:
  lives lines:  `1a.p`, `pair.1a|2a`, `big.gods.bitter`, `choir.hymn.sign` ...
  everything else: `file·hash` (the file it is in, and a short code made from its original words)."""
import sys, json, re, os, hashlib
d = json.load(open(sys.argv[1])); OUT = sys.argv[2]; J = '/home/claude/games/wayfarer/js/'
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.md'): os.remove(os.path.join(OUT, f))
M, names = d['moments'], d['names']
ZONES = [["frost","the Frozen Marches"],["storm","the Storm Coasts"],["isles","the Drowned Isles"],["plains","the Horse Plains"],["sands","the Sand Kingdoms"],["canyon","the Canyon Frontier"],["jungle","the Deep Jungle"],["river","the River Empires"],["fen","the Fen Country"],["peaks","the High Peaks"],["fire","the Fire Lands"],["sky","the Sky Reaches"],["elder","the Elder Woods"],["dead","the Dead Marches"],["machine","the Machine Wastes"],["under","the Under-Realms"],["shire","the Golden Shires"],["empire","the Fallen Empire"],["giant","Giant Country"],["bright","the Bright Sea"],["market","the Thousand Markets"],["dream","the Dreaming"],["godbones","the Bones of the Gods"],["hive","the Honey Kingdoms"]]
ZID = [z[0] for z in ZONES]
# file name, title, what it holds
FILES = {
 'lives': ('01-lives.md', 'Lives: what anyone can have lived', 'The moments anyone in the world can roll, how they change each other, the big questions, the towns\' shared events and the stock replies. These are spoken in every land.'),
 'vale': ('02-the-vale.md', 'The Vale', 'Halwick, Little Hollin and the country round them: the quests, the people and everything they say, guilds, work, homes, trade, and the Choir line.'),
 'north': ('03-north-salt-coast.md', 'The north: the Salt Coast', 'Saltmarrow, Gullsend, Cragwick and the sea.'),
 'west': ('04-west-red-reach.md', 'The west: the Red Reach', 'Under the Folly, Ironwater, Red Mesa and the Hollowfolk.'),
 'south': ('05-south-thornwild.md', 'The south: the Thornwild', 'Down the river: Itzala and the temples.'),
 'east': ('06-east-cinderlands.md', 'The east: the Cinderlands', 'Through Harron\'s tower: Cragholm, Deepforge, the Titan and the Hydra.'),
 'world': ('07-world.md', 'The whole world: the lands\' fall, the long story, items, books and spells', 'Text that belongs to no one place.'),
 'farshared': ('10-far-lands-shared.md', 'The Far Lands: shared by every zone', 'Peoples, rulers, quest-step tellings, notices, rumours, road meetings, the ravages, societies, travel, the makers\' Tally Ground and the rest that any far land can draw on.'),
}
for i, (z, n) in enumerate(ZONES): FILES['z_' + z] = (f'{11 + i:02d}-far-{z}.md', f'The Far Lands: {n}', f'Everything written for {n} alone: its biomes, quest lines, dungeons, towns, events and jobs.')
BUF = {k: [] for k in FILES}
STAND = {'vow': 'someone sworn to a faith', 'oath': 'someone sworn to the law', 'wed': 'someone married', 'trade': 'someone who lives by selling', 'heal': 'someone who tends the sick'}
LAND = {'salt': 'north', 'navy': 'north', 'pirates': 'north', 'merfolk': 'north', 'combine': 'west', 'west': 'west', 'redmesa': 'west', 'hollow': 'west', 'sun': 'south', 'moon': 'south', 'east': 'east'}
OVER = {'teo': 'south', 'siv': 'north', 'jonas': 'north', 'oona': 'north'}
src_people = open(J + 'people.js').read()
FAC = dict(re.findall(r"^  ([a-z0-9_]+): \{ name: [^\n]*?faction: '([a-z]+)'", src_people, re.M))
landOf = lambda k: OVER.get(k) or LAND.get(FAC.get(k, ''), 'vale')
def chip(i): return M[i]['chip'] if i in M else i
def put(b, s): BUF[b].append(s)
def line(b, tag, who, text): put(b, f'- `{tag}` {who}: {text}')
# ---------- part one: lives ----------
STAGE = {'1': 'Childhood', '2': 'Youth', '3': 'Coming of age', '4': 'Alongside their trade', '5': 'The turn', '6': 'Now', '7': 'Small things', '8': 'How they died (the dead)'}
def moment(b, i, m):
    put(b, f'\n#### {i} · {m["chip"]}'); info = []
    if m.get('needs'): info.append('only after ' + ', '.join(f'{n} ({chip(n)})' if n in M else STAND.get(n, n) for n in (m['needs'] if isinstance(m['needs'], list) else [m['needs']])))
    if m.get('vs'): info.append('a secret when it lands on ' + ' or '.join(STAND.get(v, v) for v in m['vs']))
    elif m.get('secret'): info.append('a secret')
    if info: put(b, '*' + '; '.join(info) + '*')
    line(b, f'{i}.h', 'To a stranger', m['h']); line(b, f'{i}.p', 'To someone they know', m['p']); line(b, f'{i}.d', 'To a friend', m['d']); line(b, f'{i}.g', 'What a neighbour says', m['g'])
    if m.get('lie'): line(b, f'{i}.lie', 'The lie they tell instead', m['lie'])
    for k, v in (m.get('re') or {}).items(): line(b, f'{i}.re.{k}', f'Told by someone who also has {k} ({chip(k)})' if k in M else f'Told by {STAND.get(k, k)}', v)
put('lives', '\n## The pool: moments anyone can roll')
for s in '12345678':
    ids = [i for i in M if i[0] == s and not M[i].get('own')]
    if ids: put('lives', f'\n### {STAGE[s]}'); [moment('lives', i, M[i]) for i in sorted(ids)]
put('lives', '\n## Hindsight: two moments together\nSaid only when you ask about one of them again, having heard both, and only with fair trust.')
for k, v in d['pairs'].items(): a, b2 = k.split('|'); line('lives', f'pair.{k}', f'{chip(a)}, and {chip(b2)}', v)
put('lives', '\n## Ties between kinds of moment\nSaid to a friend when no hindsight line is written for the pair.')
for k, v in d['links'].items(): line('lives', f'link.{k}', ' and '.join(k.split('|')), v)
put('lives', '\n## The big questions\nAnswered by outlook: fatalist, grateful, bitter, devout, striver (someone on the make).')
for k, bq in d['big'].items():
    put('lives', f'\n### {bq["chip"]}')
    for o, v in bq['a'].items(): line('lives', f'big.{k}.{o}', o.capitalize(), v)
TOWNLAND = {'halwick': 'vale', 'hollin': 'vale', 'salt': 'north', 'west': 'west', 'south': 'south', 'east': 'east'}
for k, t in d['towns'].items():
    b = TOWNLAND.get(k, 'vale'); put(b, f'\n## What {t["name"]} went through together: {t["chip"]}\nEach person here has their own side of it, or was not there.'); line(b, f'town.{k}.what', 'What happened', t['what'])
    for n, v in enumerate(t['sides']): line(b, f'town.{k}.side{n + 1}', f'One side of it ({n + 1})', v)
L = open(J + 'lives.js').read()
put('lives', '\n## Stock replies')
for nm, label in [('REFUSE', 'Turning you away'), ('NOTHING', 'Asked about something that never happened to them'), ('AGAIN', 'Asked the same thing twice (starts the line)')]:
    m = re.search(r"const %s = \[(.*?)\];" % nm, L)
    if m:
        put('lives', f'\n### {label}')
        for n, v in enumerate(re.findall(r"'((?:\\.|[^'])*)'", m.group(1))): line('lives', f'stock.{nm.lower()}.{n + 1}', f'({n + 1})', v.replace("\\'", "'"))
m = re.search(r"const DEFLECT = \{(.*?)\n\};", L, re.S)
if m:
    put('lives', '\n### When they cannot place what you said, by outlook')
    for o, arr in re.findall(r"(\w+): \[(.*?)\]", m.group(1)):
        for n, v in enumerate(re.findall(r"'((?:\\.|[^'])*)'", arr)): line('lives', f'stock.deflect.{o}.{n + 1}', f'{o.capitalize()} ({n + 1})', v.replace("\\'", "'"))
m = re.search(r"const FRAME = \{(.*?)\};", L)
if m:
    put('lives', '\n### The line that closes a secret, by what it cuts across')
    for k, v in re.findall(r"(\w+): '((?:\\.|[^'])*)'", m.group(1)): line('lives', f'stock.frame.{k}', STAND.get(k, k).capitalize(), v.replace("\\'", "'"))
# the written people's own moments go with their land
own = sorted([i for i in M if M[i].get('own')], key=lambda i: names.get(M[i]['own'], [i])[0]); hdr = set()
for i in own:
    k = M[i]['own']; b = landOf(k); nm, ti = names.get(k, [k, ''])
    if b not in hdr: hdr.add(b); put(b, '\n## Their own pasts\nEach of these people has one moment taken from what was already written about them. It comes first in their life, and the dice fill the rest from 01-lives.md.')
    put(b, f'\n### {nm}' + (f' ({ti})' if ti else '')); m = M[i]; put(b, f'*{m["chip"]}*')
    line(b, f'{i}.h', 'To a stranger', m['h']); line(b, f'{i}.p', 'To someone they know', m['p']); line(b, f'{i}.d', 'To a friend', m['d'])
    for kk, v in (m.get('re') or {}).items(): line(b, f'{i}.re.{kk}', f'Told by someone who also has {kk}', v)
# the Choir line is the Vale's
put('vale', '\n## The Choir line: what holds it together\nTwenty-five things hold it together. *What the town says* turns up in gossip after it breaks and never names the thing. *How it broke* goes in the journal at the end.')
src = open(J + 'choir.js').read()
for h in d['choir']:
    put('vale', f'\n### {h["name"]} ({h["part"]})'); line('vale', f'choir.{h["id"]}.sign', 'What the town says', h['sign'])
    blk = src[src.index(f"{{ id: '{h['id']}'"):]; nx = blk.find('\n  { id: ', 5); blk = blk[:nx if nx > 0 else len(blk)]
    hows = re.findall(r"how: (['`])((?:\\.|(?!\1).)*)\1", blk)
    for n, (q, v) in enumerate(hows): line('vale', f'choir.{h["id"]}.how{n + 1}', 'How it broke' + (f' ({n + 1})' if len(hows) > 1 else ''), re.sub(r'\$\{name\([^)]*\)\}', '{name}', v).replace("\\'", "'"))
put('vale', '\n## The Choir line: the four proper endings\nEach needs particular things done and particular people still in place. *The journal* is written when the line ends that way. *What the town says* turns up in gossip afterwards.')
for m in re.finditer(r"\n  (\w+): \{ ok: .*?text: '((?:\\.|[^'])*)', sign: '((?:\\.|[^'])*)' \}", src):
    put('vale', f'\n### {m.group(1)}'); line('vale', f'choir.end.{m.group(1)}.text', 'The journal', m.group(2).replace("\\'", "'")); line('vale', f'choir.end.{m.group(1)}.sign', 'What the town says', m.group(3).replace("\\'", "'"))
# ---------- part two: everything else, by file, sorted by land and by far zone ----------
SKIP = {'three.js', 'lives.js', 'lives2.js', 'lives3.js', 'lives4.js', 'lives5.js', 'choir.js', 'geo.js', 'toon.js', 'atlas.js', 'core.js', 'vfx.js', 'audio.js', 'chars.js', 'creatures.js', 'world.js', 'frame.js', 'touch.js', 'main.js', 'dev.js', 'elements.js', 'birds.js', 'wind.js', 'fireworks.js'}
FILELAND = {}
for f in 'saltstory saltwar saltend saltside saltfleet saltguilds saltplaces saltcomp'.split(): FILELAND[f] = 'north'
for f in 'west westwar westlife'.split(): FILELAND[f] = 'west'
FILELAND['south'] = 'south'; FILELAND['east'] = 'east'
for f in 'lands story data'.split(): FILELAND[f] = 'world'
FAR = 'far farscript farland fardeep farrav farrav2 farguild fartravel farmakers farmap farkits farsky farbeasts farzones farzones2 farwords farwords2 farwords3 farwords4 farwords5 farwords6 farwords7'.split()
LIT = re.compile(r"'((?:\\.|[^'\\\n])*)'|\"((?:\\.|[^\"\\\n])*)\"|`((?:\\.|[^`\\])*)`")
ZKEY = re.compile(r"(?:\bid:\s*'(%s)'|^\s*(%s)\s*:\s*[\[{]|[{,]\s*(%s)\s*:\s*[\[{'])" % ('|'.join(ZID), '|'.join(ZID), '|'.join(ZID)), re.M)
def prose(t):
    if len(t) < 12 or ' ' not in t or not re.search(r"[A-Za-z]{2,} [A-Za-z]{2,}", t): return False
    if re.fullmatch(r'[a-z]+( [a-z]+){4,}', t): return False      # word lists the code reads, such as kit names
    if re.search(r"<\w+[^>]*(class|style|data-)=|=>|\bconst\b|\bfunction\b|\.join\(|querySelector|px;|rgba?\(|#[0-9a-f]{6}", t): return False
    return True
def ctx(s, i):
    k = re.findall(r"(\b[A-Za-z_]\w*|\d+)\s*:\s*[\[\(]?\s*(?:\(\)\s*=>\s*)?$", s[max(0, i - 60):i]); return k[-1] if k else ''
def shown(t): return t.replace("\\'", "'").replace('\\"', '"').replace('\\n', ' / ')
def lines_of(f):
    """each prose literal in the file, with the far zone it sits under (if any) and, for people.js, the person it belongs to"""
    s = open(J + f + '.js').read(); out = []; depth = 0; stack = []; pos = 0; zk = [(m.start(), m.group(1) or m.group(2) or m.group(3), bool(m.group(1))) for m in ZKEY.finditer(s)]; zi = 0
    npc = [(m.start(), m.group(1)) for m in re.finditer(r"^  ([a-z0-9_]+): \{ name:", s, re.M)] if f == 'people' else []; ni = 0; who = None
    for m in LIT.finditer(s):
        gap = s[pos:m.start()]
        # walk the code between literals, keeping bracket depth and noting zone keys as they open
        gp = pos
        for ch_i, ch in enumerate(gap):
            at = gp + ch_i
            while zi < len(zk) and zk[zi][0] <= at:
                stack.append((zk[zi][1], depth - (1 if zk[zi][2] else 0))); zi += 1
            if ch in '{[(': depth += 1
            elif ch in '}])':
                depth -= 1
                while stack and depth <= stack[-1][1]: stack.pop()
        while ni < len(npc) and npc[ni][0] <= m.start(): who = npc[ni][1]; ni += 1
        pos = m.end(); t = m.group(1) if m.group(1) is not None else m.group(2) if m.group(2) is not None else m.group(3)
        if t is None: continue
        if m.group(3) is not None:      # a template: count brackets inside ${...} too
            for ch in t:
                if ch in '{[(': depth += 1
                elif ch in '}])': depth -= 1
        if prose(t): out.append((t, stack[-1][0] if stack else None, who, ctx(s, m.start())))
    return out
AREA_HEAD = {}
def emit(b, f, rows, sub=None):
    if not rows: return
    head = f'\n### {f}.js' + (f': {sub}' if sub else '') + f' ({len(rows)} lines)'
    put(b, head); BUF[b].extend(rows)
done = set(); total = 0
order = [f[:-3] for f in sorted(os.listdir(J)) if f.endswith('.js') and f not in SKIP]
VALEFIRST = ['guide', 'tut', 'arrive', 'quests', 'thread', 'beasts', 'bell', 'post', 'tales', 'people', 'talk2', 'reactions', 'companions', 'marriage']
order = VALEFIRST + [f for f in order if f not in VALEFIRST]
for b in FILES: pass
put('vale', '\n## Everything else written for the Vale\nIn the order it sits in the code, file by file. Some lines are joined to others in play, so a line may start or end in the middle of a thought.')
for k in ('north', 'west', 'south', 'east', 'world'): put(k, '\n## Everything written here\nIn the order it sits in the code, file by file.')
put('farshared', '\n## Everything any far land can draw on\nIn the order it sits in the code, file by file.')
for z in ZID: put('z_' + z, '\n## Everything written for this zone\nIn the order it sits in the code, file by file.')
for f in order:
    if f in done or not os.path.exists(J + f + '.js'): continue
    done.add(f); seen = set(); groups = {}
    for t, zone, who, c in lines_of(f):
        if t in seen: continue
        seen.add(t); h = hashlib.sha1(t.encode()).hexdigest()[:6]
        if f in FAR: b = 'z_' + zone if zone else 'farshared'
        elif f == 'people': b = landOf(who) if who else 'vale'
        else: b = FILELAND.get(f, 'vale')
        label = c if c else ''
        groups.setdefault(b, []).append(f'- `{f}·{h}`' + (f' {label}' if label else '') + f': {shown(t)}'); total += 1
    for b, rows in groups.items(): emit(b, f, rows)
# ---------- write the files ----------
index = ['# Wayfarer: the live script\n', 'Every written line in the game, one file for each part of the world. It is rebuilt from the game every time the game is published, so it is always what is in the game now.\n',
 '**How to rewrite:** change the text after the colon. Keep the tag in backticks at the start of the line: it is how the line finds its way back. Leave anything inside `${...}` or `{...}` as it is; the game fills those in (a name, a number, a place). Mark a line you want gone with `CUT` after the colon. Send back any file, whole or in part, and the changed lines go into the game.\n',
 'Who says what, in the lives lines: *to a stranger* is a first meeting; *to someone they know* is fair trust; *to a friend* is high trust; *what a neighbour says* is gossip about them.\n', '## The files\n', '| File | What is in it | Lines | Words |', '|---|---|---|---|']
for k, (fn, title, what) in FILES.items():
    body = BUF[k]; n = sum(1 for x in body if x.startswith('- `')); w = sum(len(x.split(': ', 1)[-1].split()) for x in body if x.startswith('- `'))
    open(os.path.join(OUT, fn), 'w').write(f'# {title}\n\n{what}\n\nTo rewrite: change the text after the colon and keep the tag in backticks. See 00-read-me.md.\n' + '\n'.join(body) + '\n')
    index.append(f'| {fn} | {title} | {n} | {w} |')
open(os.path.join(OUT, '00-read-me.md'), 'w').write('\n'.join(index) + '\n')
print('files', len(FILES) + 1, 'lines', sum(sum(1 for x in BUF[k] if x.startswith('- `')) for k in FILES))
