import json, collections, sys
sys.path.insert(0, '/home/claude/tools')
from build_rows import *
import build_rows

Z = load('stars_zones.json'); M = load('stars.json')['mobs']; CL = load('stars.json')['classes']
T = load('stars_t.json'); E = load('stars_ents.json')
I = T['dungeons.js:INSTANCES']
build_rows.NAME_FIX.update({'board': "Corrin's Promise (boarding)", 'ship': 'Your ship (interior)', 'front': 'Lanthorn'})
WORLDS = ['moon', 'fort', 'cinder', 'sunder', 'city', 'hollow', 'halfway', 'front', 'grave']
order = WORLDS + ['ship', 'board']
extra = {}
for k in ['b_hand', 'b_gun', 'b_med', 'b_captain', 'b_drone', 'b_loader', 'b_mind', 'b_master']:
    extra[k] = ('Boarding a crippled ship', 'Dungeon boss' if k in ('b_captain', 'b_mind', 'b_master') else 'Mob', 'Boarding action')
for k in ['h_crew', 'h_marine', 'h_mote', 'h_purser', 'h_chief', 'h_stowaway']:
    extra[k] = ('Boarding a derelict', 'Dungeon boss' if k in ('h_purser', 'h_chief', 'h_stowaway') else 'Mob', 'Derelict')
for k in ['wa0', 'wa2', 'wa3']: extra[k] = ('Lanthorn (other fronts)', 'World boss', 'Front boss')
for k in ['hvarro', 'lorne', 'm_korvath', 'm_brandt', 'ubmed']: extra[k] = ('Lanthorn', 'Named', 'Front event')
enc = {}
mobs, bosses = mob_rows(Z, I, M, order, enc, extra)
names = {r[0] for r in mobs + bosses}
for f in T['front6.js:FRONTS']:
    b = f['beast'][0]
    if b not in names: mobs.append([b, 'Mob', f"Lanthorn ({f['name']} front)", '10–15', '', f['beast'][1], 'front wildlife', TODO])
kinds_open = {'ship': 'Ship interior (walkable)', 'board': 'Boarding interior', 'halfway': 'Space station interior'}
places, env = places_env(Z, I, order, kinds_open, set(WORLDS))
env = [[r[0], 'Space station interior', r[2], r[3], r[4]] if r[0] == 'Halfway Station' else r for r in env]
places = [r[:3] + (['Port or town buildings'] if r[3].startswith('Walls') else [r[3]]) + r[4:] for r in places]
for f in T['front6.js:FRONTS']: env.append([f"Lanthorn: {f['name']}", 'War-world variant (ground, sky, ruins)', 'Lanthorn', '10–15', TODO])
for k, s in T['ship1.js:SYSTEMS'].items(): env.append([s['name'], 'Star map system and planet seen from space', 'Star map', s.get('sub', ''), TODO])
npcs, props = npc_props(E, Z, I, set(order))
npc_rows = [[n, r['role'], ', '.join(r['areas']), r['kind'], TODO] for n, r in npcs.items()]
G = T['data.js:GIVERS']; seen = set(npcs)
for z in order:
    for sn in (Z.get(z, {}).get('simple', {}).get('storyNpcs') or []):
        g = G.get(sn['key']) or {}
        n = g.get('name') or sn.get('name')
        if n and n not in seen: npc_rows.append([n, g.get('title') or 'Story character', zname(Z, I, z), g.get('model') or '', TODO]); seen.add(n)
prop_rows = [[n, r['type'], ', '.join(r['areas'][:6]), r['kind'], TODO] for n, r in props.items()]
chars = []
DARK = {'wardancer': 'Dusk Knight', 'lifebinder': 'Bloodbinder', 'knifeshade': 'Shade', 'warlock': 'Necromancer'}
LIGHT = {'wardancer', 'lifebinder', 'knifeshade', 'warlock'}
WT = T['data.js:WTYPE']
for k, c in CL.items():
    path = 'Justice path (light)' if k in LIGHT else 'All paths (tech)'
    chars.append([c['name'], 'Class outfit', c['fam'].replace('Mage', 'Tech'), f"{c['role']}; {path}; carries {' and '.join(WT.get(k, []))}", TODO])
    if k in DARK: chars.append([DARK[k], 'Class outfit', c['fam'].replace('Mage', 'Tech'), f"{c['role']}; Dark path; carries {' and '.join(WT.get(k, []))} (dusk version)", TODO])
for n, r in [('Burner Drone', 'dps'), ('Bulwark Drone', 'tank'), ('Medic Drone', 'healer'), ('Arc Drone', 'dps')]: chars.append([n, 'Class drone', 'Machinist and tech pets', r, TODO])
for n, r in [('Lamp healing drone', 'for the Lamp Knight and Dusk Knight'), ('Lamp attack drone', 'for the Lifebinder and Bloodbinder'), ('Lamp tank drone', 'for the Sentinel, Shade, Lumenist and Necromancer')]:
    chars.append([n, 'Path-class drone', 'Light and dark class drones', r, TODO])
for k, c in T['ship1.js:CREW'].items(): chars.append([c['name'], 'Crew member', 'Crew', '', TODO])
for n, d in [("Tobin's speeder", 'smuggler path'), ('Order Patrol Bike', 'justice path'), ('Broken Lurcher', 'dark path (alien beast ride)'), ('Crew speeder bikes', 'path-coloured, for crew')]:
    chars.append([n, 'Ride', 'Rides', d, TODO])
gear = []
wuse = collections.defaultdict(list)
for k, ws in WT.items():
    for w in ws: wuse[w].append(CL[k]['name'])
for w, u in wuse.items(): gear.append([w.title(), 'Weapon / off-hand model', ', '.join(u), TODO])
for n in ['Training lamp blade', 'Forged lamp blade (colour of your choice)', 'Dusk blade']: gear.append([n, 'Lamp blade', 'Lamp Knight, Dusk Knight', TODO])
for mat in ['Heavy armour', 'Light armour', 'Clothing']:
    for sl in ['Head', 'Chest', 'Legs', 'Feet']: gear.append([f'{mat}: {sl.lower()}', 'Armour piece', '', TODO])
ships = []
for n, t, w, note in [
    ('The Second Chance', 'Player ship', 'Smuggler path', 'Inherited freighter; walkable interior'),
    ('The Vigilant (patrol cutter)', 'Player ship', 'Justice path', 'Order patrol cutter'),
    ('The Eventide', 'Player ship', 'Dark path', 'Imperial ship'),
    ('Wingman fighter', 'Ally ship', 'Space combat', 'Crew-flown wingmen'),
    ('Dust Rat Skiff', 'Enemy ship', 'Dustfall space', ''),
    ('Lane Pirate', 'Enemy ship', 'Space lanes', ''),
    ('Pirate Raider', 'Enemy ship', 'Space lanes', ''),
    ('Scarback Mollo', 'Named enemy ship', 'Space lanes', 'Named pirate'),
    ('Scavenger Drone', 'Enemy ship', 'Space lanes', ''),
    ('Patrol Cutter', 'NPC ship', 'Republic space', ''),
    ('Free hauler', 'NPC ship', 'Space lanes', ''),
    ('Hauler Ostrander', 'NPC ship', 'Space lanes', 'Named hauler'),
    ('Stricken freighter', 'Boardable ship', 'Space lanes', 'Crippled ship you can board'),
    ('The "Freighter"', 'Event ship', 'Space lanes', 'Disguised ship event'),
    ('Derelict / drifting wreck', 'Boardable wreck', 'Space lanes', 'Derelict you can board'),
    ("Corrin's Promise", 'Boardable ship', 'Halfway', 'Space dungeon'),
    ('Escape pod', 'Player object', 'Ship loss', 'Crash after losing your ship'),
    ('Your lost cargo', 'Space object', 'Ship loss', 'Wreck recovery run'),
    ('Jump buoy', 'Space object', 'Every system', ''),
    ('Dustfall Port (from space)', 'Space station / port', 'Dustfall', ''),
    ('Halfway Station (from space)', 'Space station', 'Halfway', ''),
    ('Saltmarket (from space)', 'Port', 'Sunder', ''),
    ('Thren hulls', 'Wreck field', 'The Becalmed', 'Sixty fused spiral hulls'),
]: ships.append([n, t, w, note, TODO])
out = {'Characters': chars, 'Mobs': mobs, 'Bosses': bosses, 'NPCs': npc_rows, 'Buildings and places': places, 'Environments': env, 'Props': prop_rows, 'Weapons and armour': gear, 'Ships and space': ships}
json.dump(out, open('stars_rows.json', 'w'))
for k, v in out.items(): print(k, len(v))
print(collections.Counter(b[1] for b in bosses))
