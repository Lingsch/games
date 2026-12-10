#!/usr/bin/env python3
"""script_rest.py OUT.md: appends every other piece of written text in the game to the live script, area by area.
Each line is tagged file·hash of its original words, so a rewrite can be matched back to the exact string in
that file even after the code around it has moved."""
import sys, re, os, hashlib
J = '/home/claude/games/wayfarer/js/'
SKIP = {'three.js', 'lives.js', 'lives2.js', 'lives3.js', 'lives4.js', 'lives5.js', 'choir.js', 'geo.js', 'toon.js', 'atlas.js', 'core.js', 'vfx.js', 'audio.js', 'chars.js', 'creatures.js', 'world.js', 'frame.js', 'touch.js', 'main.js', 'dev.js', 'farbeasts.js', 'elements.js', 'birds.js', 'wind.js', 'fireworks.js'}
AREAS = [
 ('The Vale: quests and the opening', ['guide', 'tut', 'arrive', 'quests', 'thread', 'beasts', 'bell', 'post', 'tales', 'treasure', 'fallen', 'cut']),
 ('The Vale: people, what they say, and how they react', ['people', 'talk2', 'reactions', 'companions', 'marriage', 'everyday', 'life', 'screens']),
 ('The Vale: guilds, work, homes, towns and trade', ['guilds', 'work', 'homes', 'towns', 'economy', 'auction', 'grades', 'places', 'post', 'busk', 'ballad', 'bake', 'brawl', 'archery', 'kites', 'barrel', 'crow', 'camp', 'horses', 'travel', 'hardy', 'stealth', 'magic', 'picto', 'throwstick', 'mist', 'storm', 'wreck', 'mayhem', 'hook', 'marks', 'pack', 'dress', 'kits', 'cheats', 'ui', 'combat', 'rules', 'game', 'delve', 'seadungeons']),
 ('The north: the Salt Coast', ['saltstory', 'saltwar', 'saltend', 'saltside', 'saltfleet', 'saltguilds', 'saltplaces', 'saltcomp']),
 ('The west: the Red Reach', ['west', 'westwar', 'westlife']),
 ('The south and the east', ['south', 'east']),
 ('The four lands and the long story', ['lands', 'story']),
 ('Items, books and spells', ['data']),
 ('The Far Lands: zones', ['farzones', 'farzones2']),
 ('The Far Lands: word lists', ['farwords', 'farwords2', 'farwords3', 'farwords4', 'farwords5', 'farwords6', 'farwords7']),
 ('The Far Lands: what happens there', ['far', 'farscript', 'farland', 'fardeep', 'farrav', 'farrav2', 'farguild', 'fartravel', 'farmakers', 'farmap', 'farkits', 'farsky']),
]
LIT = re.compile(r"'((?:\\.|[^'\\\n])*)'|\"((?:\\.|[^\"\\\n])*)\"|`((?:\\.|[^`\\])*)`")
def prose(t):
    if len(t) < 12 or ' ' not in t: return False
    if not re.search(r"[A-Za-z]{2,} [A-Za-z]{2,}", t): return False
    if re.search(r"<\w+[^>]*(class|style|data-)=|=>|\bconst\b|\bfunction\b|\.join\(|querySelector|px;|rgba?\(|#[0-9a-f]{6}", t): return False
    if re.fullmatch(r"[\w .,-]{0,30}", t) and len(t.split()) < 3: return False
    return True
def ctx(s, i):
    k = re.findall(r"(\b[A-Za-z_]\w*|\d+)\s*:\s*[\[\(]?\s*(?:\(\)\s*=>\s*)?$", s[max(0, i - 60):i])
    return k[-1] if k else ''
done, out = set(), []
W = out.append
W('\n---\n\n# The rest of the game\nEverything else that is written in the game, area by area and file by file, in the order it sits in the code. Tags here are the file and a short code made from the words, so a rewrite finds the exact line it came from.\n')
W('Leave anything inside `${...}` or `{...}` alone: those are filled in by the game (a name, a number, a place). Some lines are joined to others in play, so a line may start or end in the middle of a thought.\n')
total = 0
for area, files in AREAS:
    W(f'\n## {area}')
    for f in files:
        p = J + f + '.js'
        if f + '.js' in done or f + '.js' in SKIP or not os.path.exists(p): continue
        done.add(f + '.js'); s = open(p).read(); rows, seen = [], set()
        for m in LIT.finditer(s):
            t = m.group(1) if m.group(1) is not None else m.group(2) if m.group(2) is not None else m.group(3)
            if t is None or not prose(t): continue
            if t in seen: continue
            seen.add(t); h = hashlib.sha1(t.encode()).hexdigest()[:6]
            shown = t.replace("\\'", "'").replace('\\"', '"').replace('\\n', ' / ')
            c = ctx(s, m.start()); rows.append(f'- `{f}·{h}`' + (f' {c}' if c else '') + f': {shown}')
        if rows:
            W(f'\n### {f}.js ({len(rows)} lines)'); out.extend(rows); total += len(rows)
left = [f for f in sorted(os.listdir(J)) if f.endswith('.js') and f not in done and f not in SKIP]
if left:
    W('\n## Everything else')
    for f in left:
        s = open(J + f).read(); rows, seen = [], set()
        for m in LIT.finditer(s):
            t = m.group(1) if m.group(1) is not None else m.group(2) if m.group(2) is not None else m.group(3)
            if t is None or not prose(t) or t in seen: continue
            seen.add(t); h = hashlib.sha1(t.encode()).hexdigest()[:6]; c = ctx(s, m.start())
            rows.append(f'- `{f[:-3]}·{h}`' + (f' {c}' if c else '') + f': ' + t.replace("\\'", "'").replace('\\"', '"').replace('\\n', ' / '))
        if rows: W(f'\n### {f} ({len(rows)} lines)'); out.extend(rows); total += len(rows)
open(sys.argv[1], 'a').write('\n'.join(out) + '\n')
print('rest lines', total)
