#!/usr/bin/env python3
"""script.py SCRIPT.json OUT.md: builds the live script, every line of talk with a tag, for Rod to rewrite.
Each line is:  - `tag` Who or when: the text
Rewrite the text after the colon and keep the tag; the tags are how the rewrites find their way back into the game."""
import sys, json, re
d = json.load(open(sys.argv[1])); out = []; W = out.append
J = '/home/claude/games/wayfarer/js/'
M, names = d['moments'], d['names']
STAGE = {'1': 'Childhood', '2': 'Youth', '3': 'Coming of age', '4': 'Alongside their trade', '5': 'The turn', '6': 'Now', '7': 'Small things', '8': 'How they died (the dead)'}
STAND = {'vow': 'someone sworn to a faith', 'oath': 'someone sworn to the law', 'wed': 'someone married', 'trade': 'someone who lives by selling', 'heal': 'someone who tends the sick'}
def chip(i): return M[i]['chip'] if i in M else i
def line(tag, who, text): W(f'- `{tag}` {who}: {text}')
def moment(i, m):
    W(f'\n#### {i} · {m["chip"]}')
    info = []
    if m.get('needs'): info.append('only after ' + ', '.join(f'{n} ({chip(n)})' if n in M else STAND.get(n, n) for n in (m['needs'] if isinstance(m['needs'], list) else [m['needs']])))
    if m.get('vs'): info.append('a secret when it lands on ' + ' or '.join(STAND.get(v, v) for v in m['vs']))
    elif m.get('secret'): info.append('a secret')
    if info: W('*' + '; '.join(info) + '*')
    line(f'{i}.h', 'To a stranger', m['h']); line(f'{i}.p', 'To someone they know', m['p']); line(f'{i}.d', 'To a friend', m['d']); line(f'{i}.g', 'What a neighbour says', m['g'])
    if m.get('lie'): line(f'{i}.lie', 'The lie they tell instead', m['lie'])
    for k, v in (m.get('re') or {}).items(): line(f'{i}.re.{k}', f'Told by someone who also has {k} ({chip(k)})' if k in M else f'Told by {STAND.get(k, k)}', v)
W('# Wayfarer: the live script\n')
W('Every written line in the game, generated from the game itself. It is rebuilt every time the game is published, so it is always what is in the game now. Part one is the lives system and the Choir line, laid out by moment. Part two, The rest of the game, is everything else, area by area.\n')
W('**How to rewrite:** change the text after the colon. Keep the tag in backticks at the start of the line, so the line can find its way back. Leave `{who}`, `{what}` and `{name}` where they are: the game fills them in. Delete nothing; a line you do not want, mark with `CUT` after the colon. Send the file back and the changed lines go into the game.\n')
W('Who says what: *to a stranger* is a first meeting; *to someone they know* is fair trust; *to a friend* is high trust; *what a neighbour says* is gossip about them.\n')
W('## Contents\n**Part one: lives and the Choir line**\n1. The pool: moments anyone can roll\n2. The written people\n3. Hindsight: two moments together\n4. Ties between kinds of moment\n5. The big questions\n6. The towns\n7. The Choir line\n8. Stock replies\n\n**Part two: the rest of the game**\n- The Vale: quests and the opening\n- The Vale: people, what they say, and how they react\n- The Vale: guilds, work, homes, towns and trade\n- The north: the Salt Coast\n- The west: the Red Reach\n- The south and the east\n- The four lands and the long story\n- Items, books and spells\n- The Far Lands: zones, word lists, and what happens there\n')
W('\n## 1. The pool: moments anyone can roll')
for s in '12345678':
    ids = [i for i in M if i[0] == s and not M[i].get('own')]
    if not ids: continue
    W(f'\n### {STAGE[s]}')
    for i in sorted(ids): moment(i, M[i])
W('\n## 2. The written people\nEach has one moment taken from what was already written about them. It comes first in their life, and the dice fill the rest.')
for i in sorted([i for i in M if M[i].get('own')], key=lambda i: names.get(M[i]['own'], [i])[0]):
    k = M[i]['own']; nm, ti = names.get(k, [k, ''])
    W(f'\n### {nm}' + (f' ({ti})' if ti else ''))
    m = M[i]; W(f'*{m["chip"]}*')
    line(f'{i}.h', 'To a stranger', m['h']); line(f'{i}.p', 'To someone they know', m['p']); line(f'{i}.d', 'To a friend', m['d'])
    for kk, v in (m.get('re') or {}).items(): line(f'{i}.re.{kk}', f'Told by someone who also has {kk}', v)
W('\n## 3. Hindsight: two moments together\nSaid only when you ask about one of them again, having heard both, and only with fair trust.')
for k, v in d['pairs'].items():
    a, b = k.split('|'); line(f'pair.{k}', f'{chip(a)}, and {chip(b)}', v)
W('\n## 4. Ties between kinds of moment\nSaid to a friend when no hindsight line is written for the pair.')
for k, v in d['links'].items(): line(f'link.{k}', ' and '.join(k.split('|')), v)
W('\n## 5. The big questions\nAnswered by outlook: fatalist, grateful, bitter, devout, striver (someone on the make).')
for k, b in d['big'].items():
    W(f'\n### {b["chip"]}')
    for o, v in b['a'].items(): line(f'big.{k}.{o}', o.capitalize(), v)
W('\n## 6. The towns\nWhat each town went through together, and each person\'s side of it.')
for k, t in d['towns'].items():
    W(f'\n### {t["name"]}: {t["chip"]}'); line(f'town.{k}.what', 'What happened', t['what'])
    for n, v in enumerate(t['sides']): line(f'town.{k}.side{n + 1}', f'One side of it ({n + 1})', v)
W('\n## 7. The Choir line\nTwenty-five things hold it together. *What the town says* turns up in gossip after it breaks and never names the thing. *How it broke* goes in the journal at the end.')
src = open(J + 'choir.js').read()
for h in d['choir']:
    W(f'\n### {h["name"]} ({h["part"]})'); line(f'choir.{h["id"]}.sign', 'What the town says', h['sign'])
    blk = src[src.index(f"{{ id: '{h['id']}'"):]; blk = blk[:blk.index('\n  { id: ') if '\n  { id: ' in blk[5:] else len(blk)]
    hows = re.findall(r"how: (['`])((?:\\.|(?!\1).)*)\1", blk)
    for n, (q, v) in enumerate(hows):
        v = re.sub(r'\$\{name\([^)]*\)\}', '{name}', v).replace("\\'", "'")
        line(f'choir.{h["id"]}.how{n + 1}', 'How it broke' + (f' ({n + 1})' if len(hows) > 1 else ''), v)
W('\n## 8. Stock replies')
L = open(J + 'lives.js').read()
for nm, label in [('REFUSE', 'Turning you away'), ('NOTHING', 'Asked about something that never happened to them'), ('AGAIN', 'Asked the same thing twice (starts the line)')]:
    m = re.search(r"const %s = \[(.*?)\];" % nm, L)
    if not m: continue
    W(f'\n### {label}')
    for n, v in enumerate(re.findall(r"'((?:\\.|[^'])*)'", m.group(1))): line(f'stock.{nm.lower()}.{n + 1}', f'({n + 1})', v.replace("\\'", "'"))
m = re.search(r"const DEFLECT = \{(.*?)\n\};", L, re.S)
if m:
    W('\n### When they cannot place what you said, by outlook')
    for o, arr in re.findall(r"(\w+): \[(.*?)\]", m.group(1)):
        for n, v in enumerate(re.findall(r"'((?:\\.|[^'])*)'", arr)): line(f'stock.deflect.{o}.{n + 1}', f'{o.capitalize()} ({n + 1})', v.replace("\\'", "'"))
m = re.search(r"const FRAME = \{(.*?)\};", L)
if m:
    W('\n### The line that closes a secret, by what it cuts across')
    for k, v in re.findall(r"(\w+): '((?:\\.|[^'])*)'", m.group(1)): line(f'stock.frame.{k}', STAND.get(k, k).capitalize(), v.replace("\\'", "'"))
open(sys.argv[2], 'w').write('\n'.join(out) + '\n')
print('lines', sum(1 for x in out if x.startswith('- `')), 'words', len(' '.join(out).split()))
