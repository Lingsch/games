"""Wayfarer: what is played in the inns. Small bands in low rooms: three people with instruments that can be seen in their
hands, a floor to stamp on, and whoever is sitting there humming along at the end. Eleven tunes, two or three for each of the
home lands. The first three are the ones that Jory teaches you to play yourself (busk.js), so you may hear them before you learn them."""
import sys; sys.path.insert(0, '/home/claude/music/pieces'); sys.path.insert(0, '/home/claude/music')
from farlib import *

ROOM = dict(rt60=.62, hf_rt60=.42, predelay=.006, size=.5)

def band(name, bpm, meter, seed):
    P = Piece('Wayfarer - ' + name, bpm=bpm, meter=meter, seed=seed); P.room = dict(ROOM); return P

def play(P, T):
    """T: A, PA, B, PB (tunes and chords), acc(b, prog, f), drums(b, bars, f), passes: list of dicts
       {seq: 'AABB', lead: [(part, oct, v)], add: [(part, text or 'A'/'B' lines, oct, v)], acc: f, drums: f, clap: bool, hum: bool, db: level}"""
    B = P.bar; bpb = P.bpb; bar = 1; dyn = []
    n = {'A': round(sum(L for _, L in T['PA']) / bpb), 'B': round(sum(L for _, L in T['PB']) / bpb)}
    intro = T.get('intro', 2)
    T['acc'](B(bar), T.get('intro_prog') or [(T['PA'][0][0], bpb)] * intro, .7)
    if T.get('intro_drums', True) and T.get('drums'): T['drums'](B(bar), intro, .6)
    if T.get('call'): part, text, o, v = T['call']; P.mel(part, B(bar), text, v=v, oct=o)
    dyn.append((B(bar), -4)); bar += intro
    for ps in T['passes']:
        dyn.append((B(bar), ps.get('db', -2)))
        for i, s in enumerate(ps['seq']):
            text, prog, m = T[s], T['P' + s], n[s]
            last = ps is T['passes'][-1] and i == len(ps['seq']) - 1
            if last and T.get(s + 'end'): text = T[s + 'end']
            elif i + 1 < len(ps['seq']) and ps['seq'][i + 1] == s and T.get(s + '1'): text = T[s + '1']
            for part, o, v in ps['lead']: P.mel(part, B(bar), text, v=v, oct=o, check=bpb)
            for part, key, o, v in ps.get('add', []):
                if key.startswith(s): P.mel(part, B(bar), T[key], v=v, oct=o, check=bpb)
            T['acc'](B(bar), prog, ps.get('acc', .9))
            if ps.get('drums') and T.get('drums'): T['drums'](B(bar), m, ps['drums'])
            if ps.get('clap') and T.get('claps'): T['claps'](B(bar), m, ps['clap'])
            if ps.get('hum') and T.get('hum'): P.mel(T['hum'][0], B(bar), text, v=ps['hum'], oct=T['hum'][1], check=bpb)
            if ps.get('harm') and T.get('harm'): P.chords(T['harm'][0], B(bar), prog, *T['harm'][1], n=T['harm'][2], v=ps['harm'])
            bar += m
    end = T.get('end')
    if end: end(P, bar)
    P.dynamics = dyn + [(B(bar), dyn[-1][1]), (B(bar) + bpb * 2, dyn[-1][1] - 1)]
    return P

# ------------------------------------------------ the Vale: fiddle, lute and drum -------------------------------------------
def cat():
    """The Wrong Cat: a jig in D. Its first two bars are the twelve notes that the player knows."""
    P = band('The Wrong Cat', 166, (6, 8), 401)
    P.part('fiddle', 'fiddle', .12, -20.5, rev=.2); P.part('lute', 'mandolin', -.32, -26, rev=.18); P.part('gtr', 'guitar', -.36, -26, rev=.16)
    P.part('drum', 'bodhran', .34, -25, rev=.16); P.part('stomp', 'stomp', .1, -27, rev=.2); P.part('clap', 'clap', .2, -31, rev=.25); P.part('hum', 'hum_m', -.1, -28, rev=.3)
    T = dict(
        A="A4/.5 D5/.5 D5/.5 E5/.5 D5/.5 B4/.5 | A4/.5 B4/.5 D5/.5 E5/.5 F#5/.5 D5/.5 | G5/.5 F#5/.5 E5/.5 F#5/.5 D5/.5 B4/.5 | A4/.5 B4/.5 D5/.5 E5/.5 C#5/.5 A4/.5 | "
          "A4/.5 D5/.5 D5/.5 E5/.5 D5/.5 B4/.5 | A4/.5 B4/.5 D5/.5 E5/.5 F#5/.5 A5/.5 | G5/.5 E5/.5 C#5/.5 A4/.5 B4/.5 C#5/.5 | D5/1.5 D5/1 F#4/.5",
        PA=[('D', 3), ('D', 3), ('Em', 1.5), ('Bm', 1.5), ('D', 1.5), ('A', 1.5), ('D', 3), ('D', 3), ('A7', 3), ('D', 3)],
        B="F#5/.5 A5/.5 A5/.5 B5/.5 A5/.5 F#5/.5 | A5/.5 F#5/.5 D5/.5 E5/.5 F#5/.5 G5/.5 | F#5/.5 A5/.5 A5/.5 B5/.5 A5/.5 F#5/.5 | E5/.5 C#5/.5 A4/.5 A4/.5 B4/.5 C#5/.5 | "
          "D5/.5 F#5/.5 A5/.5 B5/.5 A5/.5 F#5/.5 | G5/.5 B5/.5 G5/.5 F#5/.5 A5/.5 F#5/.5 | E5/.5 F#5/.5 G5/.5 A4/.5 B4/.5 C#5/.5 | D5/1.5 D5/1 E5/.5",
        Bend="F#5/.5 A5/.5 A5/.5 B5/.5 A5/.5 F#5/.5 | A5/.5 F#5/.5 D5/.5 E5/.5 F#5/.5 G5/.5 | F#5/.5 A5/.5 A5/.5 B5/.5 A5/.5 F#5/.5 | E5/.5 C#5/.5 A4/.5 A4/.5 B4/.5 C#5/.5 | "
          "D5/.5 F#5/.5 A5/.5 B5/.5 A5/.5 F#5/.5 | G5/.5 B5/.5 G5/.5 F#5/.5 A5/.5 F#5/.5 | E5/.5 F#5/.5 G5/.5 A4/.5 B4/.5 C#5/.5 | D5/3",
        PB=[('D', 3), ('D', 1.5), ('A7', 1.5), ('D', 3), ('A', 3), ('D', 3), ('G', 1.5), ('D', 1.5), ('Em', 1.5), ('A', 1.5), ('D', 3)],
        acc=both(strum(P, 'gtr', [(0, .9, 1.0), (1.0, .4, .55), (1.5, .9, .85), (2.5, .4, .5)], 50, 67, n=4, v=.5, spread=.012), nothing),
        drums=grid(P, [('drum', 'x-ox-o', .5, .62, 60, {})]), claps=grid(P, [('clap', 'x..x..', .5, .5, 60, {})]), hum=('hum', -1), intro=2)
    luteA = dict(lead=[('lute', 0, .7)])
    def stamp(b, bars, f=1.0): P.hits('stomp', b, 'x..o..', step=.5, v=.6 * f, bars=bars)
    d0 = T['drums']
    T['passes'] = [dict(seq='AABB', lead=[('fiddle', 0, .74)], acc=.8, db=-3), dict(seq='AABB', lead=[('fiddle', 0, .8), ('lute', 0, .62)], acc=.95, drums=.9, db=-1.5),
                   dict(seq='AABB', lead=[('fiddle', 0, .88), ('lute', 0, .7)], acc=1.05, drums=1.1, clap=.9, hum=.5, db=0)]
    def go(b, bars, f=1.0): d0(b, bars, f); stamp(b, bars, f)
    T['drums'] = go
    T['end'] = lambda P, bar: (P.n('stomp', P.bar(bar), 60, .5, .8), P.n('drum', P.bar(bar), 60, .5, .8))
    return play(P, T)

def lantern():
    """Lantern Road: a slow air in D. When it is played, people go quiet, and then they go home."""
    P = band('Lantern Road', 80, (3, 4), 402)
    P.part('fiddle', 'fiddle', .1, -20.5, rev=.3); P.part('lute', 'nylon', -.3, -25, rev=.22); P.part('low', 'cellos', .3, -30, rev=.25); P.part('hum', 'hum_m', -.1, -27, rev=.35); P.part('humf', 'hum_f', .15, -30, rev=.35)
    T = dict(
        A="D4/1~ F#4/1~ A4/1 | B4/1~ A4/1~ F#4/1 | E4/1~ D4/1~ E4/1 | F#4/1~ E4/1~ D4/1 | D4/1~ F#4/1~ A4/1 | D5/1.5~ B4/.5~ A4/1 | G4/1~ F#4/1~ E4/1 | D4/3",
        PA=[('D', 3), ('Bm', 3), ('Em', 3), ('D', 3), ('D', 3), ('G', 2), ('D', 1), ('Em', 1), ('A', 2), ('D', 3)],
        B="F#4/1~ A4/1~ D5/1 | E5/1.5~ D5/.5~ B4/1 | A4/1~ F#4/1~ A4/1 | E4/2 A4/1 | F#4/1~ A4/1~ D5/1 | F#5/1.5~ E5/.5~ D5/1 | B4/1~ A4/1~ E4/1 | F#4/1~ E4/1~ D4/1",
        PB=[('D', 3), ('G', 3), ('D', 3), ('A', 3), ('D', 3), ('Bm', 3), ('G', 1), ('A', 2), ('A', 2), ('D', 1)],
        acc=both(arp(P, 'lute', [0, 2, 4, 3, 4, 2], 50, 74, step=.5, v=.5), nothing), hum=('hum', -1), intro=4, intro_prog=[('D', 3), ('G', 3), ('D', 3), ('A', 3)], intro_drums=False)
    T['passes'] = [dict(seq='AB', lead=[('fiddle', 0, .62)], acc=.8, db=-3.5), dict(seq='AB', lead=[('fiddle', 1, .66)], acc=.9, hum=.42, db=-1.5), dict(seq='A', lead=[('fiddle', 0, .58)], acc=.75, db=-3)]
    def fin(P, bar):
        b = P.bar(bar); P.n('fiddle', b, 'D4', 5, .45); T['acc'](b, [('G', 3), ('D', 3)], .6)
        P.n('low', P.bar(1), 'D2', 12, .4)
    T['end'] = fin
    play(P, T)
    # a cello under the second time round
    P.bassline('low', P.bar(21), T['PA'] + T['PB'], [(0, 3)], lo=38, hi=50, v=.45)
    return P

def fair():
    """Halwick Fair: the reel, in D."""
    P = band('Halwick Fair', 112, (4, 4), 403)
    P.part('fiddle', 'fiddle', .12, -20.5, rev=.2, swing=.54); P.part('lute', 'mandolin', -.32, -25, rev=.18, swing=.54); P.part('gtr', 'guitar', -.36, -26, rev=.16, swing=.54)
    P.part('drum', 'bodhran', .34, -25, rev=.16, swing=.54); P.part('stomp', 'stomp', .1, -27, rev=.2); P.part('clap', 'clap', .2, -30, rev=.25); P.part('hum', 'hum_m', -.1, -29, rev=.3)
    E = lambda s: ' '.join(t if '/' in t or t == '|' else t + '/.5' for t in s.split())
    T = dict(
        A=E("D5 E5 F#5 E5 D5 B4 D5 A4 | B4 D5 E5 D5 B4 A4 F#4 A4 | G5 F#5 E5 G5 F#5 E5 D5 B4 | A4 B4 C#5 D5 E5 C#5 A4 C#5 | D5 E5 F#5 E5 D5 B4 D5 A4 | B4 D5 E5 F#5 G5 F#5 E5 G5 | F#5 A5 F#5 D5 E5 C#5 A4 C#5 | D5/1 F#5 E5 D5/1 A4/1"),
        PA=[('D', 4), ('G', 2), ('D', 2), ('Em', 2), ('Bm', 2), ('A', 4), ('D', 4), ('G', 2), ('Em', 2), ('D', 2), ('A', 2), ('D', 4)],
        B=E("F#5 A5 A5 F#5 B5 F#5 A5 F#5 | E5 F#5 G5 E5 F#5 D5 B4 D5 | F#5 A5 A5 F#5 B5 F#5 A5 F#5 | G5 E5 C#5 E5 A4 B4 C#5 E5 | D6 B5 A5 F#5 A5 F#5 E5 D5 | B4 D5 G5 B5 A5 F#5 D5 F#5 | G5 F#5 E5 D5 C#5 A4 B4 C#5 | D5/1 F#5 D5 D5/1 E5/1"),
        Bend=E("F#5 A5 A5 F#5 B5 F#5 A5 F#5 | E5 F#5 G5 E5 F#5 D5 B4 D5 | F#5 A5 A5 F#5 B5 F#5 A5 F#5 | G5 E5 C#5 E5 A4 B4 C#5 E5 | D6 B5 A5 F#5 A5 F#5 E5 D5 | B4 D5 G5 B5 A5 F#5 D5 F#5 | G5 F#5 E5 D5 C#5 A4 B4 C#5 | D5/1 F#5 A5 D6/2"),
        PB=[('D', 4), ('Em', 2), ('Bm', 2), ('D', 4), ('A7', 4), ('D', 4), ('G', 2), ('D', 2), ('Em', 2), ('A', 2), ('D', 4)],
        acc=strum(P, 'gtr', [(0, .45, 1.0), (.5, .4, .45), (1, .45, .8), (1.5, .4, .5), (2, .45, .95), (2.5, .4, .45), (3, .45, .8), (3.5, .4, .55)], 50, 67, n=4, v=.46, spread=.010),
        claps=grid(P, [('clap', '.x.x', 1, .5, 60, {})]), intro=2)
    d0 = grid(P, [('drum', 'x-oxx-ox', .5, .6, 60, {}), ('stomp', 'x.o.', 1, .6, 60, {})])
    T['drums'] = d0
    T['passes'] = [dict(seq='AABB', lead=[('fiddle', 0, .76)], acc=.8, drums=.55, db=-2.5), dict(seq='AABB', lead=[('fiddle', 0, .86), ('lute', 0, .72)], acc=1.05, drums=1.1, clap=.9, db=0)]
    T['end'] = lambda P, bar: (P.n('stomp', P.bar(bar), 60, .5, .8), P.n('drum', P.bar(bar), 60, .5, .8), P.n('fiddle', P.bar(bar), 'D5', 1, .85), P.n('fiddle', P.bar(bar), 'D4', 1, .7))
    return play(P, T)

# ------------------------------------------------ the Salt Coast: squeezebox, fiddle and drum --------------------------------
def herring():
    """Nine Herring: a polka in G with the flat seventh of the coast, for a room that knows when to stamp."""
    P = band('Nine Herring', 118, (2, 4), 411)
    P.part('acc', 'accordion', .1, -20.5, rev=.18); P.part('acclh', 'accchords', -.05, -27, rev=.16); P.part('fiddle', 'fiddle', .34, -24, rev=.2)
    P.part('drum', 'bodhran', -.3, -26, rev=.16); P.part('stomp', 'stomp', 0, -25, rev=.2); P.part('clap', 'clap', .2, -29, rev=.25); P.part('men', 'choir_mo', -.1, -26, rev=.3)
    def oompah(b, prog, f=1.0):
        t = b; k = 0
        for sym, L in prog:
            r = bass_of(sym, 43, 55); vc = voicing(sym, 55, 67, 3); x = t
            while x < t + L - 1e-6:
                P.n('acclh', x, r if k % 2 == 0 else (r + 7 if r + 7 <= 57 else r - 5), .42, .55 * f)
                for m in vc: P.n('acclh', x + .5, m, .36, .34 * f)
                x += 1; k += 1
            t += L
    T = dict(
        A="G4/.5 B4/.5 D5/.5 B4/.5 | E5/.5 D5/.5 B4/1 | C5/.5 E5/.5 D5/.5 C5/.5 | B4/.5 G4/.5 A4/1 | G4/.5 B4/.5 D5/.5 B4/.5 | E5/.5 D5/.5 G5/1 | F5/.5 D5/.5 C5/.5 A4/.5 | G4/1 G4/.5 A4/.5",
        PA=[('G', 2), ('G', 2), ('C', 2), ('G', 1), ('D', 1), ('G', 2), ('C', 1), ('G', 1), ('F', 2), ('G', 2)],
        B="D5/1 G5/1 | E5/.5 C5/.5 C5/1 | D5/.5 F5/.5 E5/.5 D5/.5 | C5/.5 B4/.5 A4/1 | D5/.5 G5/.5 G5/.5 A5/.5 | B5/.5 G5/.5 E5/1 | F5/.5 D5/.5 C5/.5 A4/.5 | G4/1 B4/.5 C5/.5",
        Bend="D5/1 G5/1 | E5/.5 C5/.5 C5/1 | D5/.5 F5/.5 E5/.5 D5/.5 | C5/.5 B4/.5 A4/1 | D5/.5 G5/.5 G5/.5 A5/.5 | B5/.5 G5/.5 E5/1 | F5/.5 D5/.5 C5/.5 A4/.5 | G4/2",
        PB=[('G', 2), ('C', 2), ('Dm', 2), ('Am', 1), ('D', 1), ('G', 2), ('Em', 2), ('F', 2), ('G', 2)],
        acc=oompah, drums=grid(P, [('drum', 'x-ox', .5, .55, 60, {}), ('stomp', 'x.', 1, .7, 60, {})]), claps=grid(P, [('clap', '.x', 1, .5, 60, {})]), hum=('men', -1),
        call=('acc', "D4/1 G4/1 | E5/1 D5/1 | r/2 | r/2", 0, .66), intro=4, intro_prog=[('G', 2), ('G', 2), ('G', 2), ('D', 2)], intro_drums=False)
    T['passes'] = [dict(seq='AABB', lead=[('acc', 0, .76)], acc=.85, drums=.6, db=-2.5), dict(seq='AABB', lead=[('acc', 0, .8), ('fiddle', 0, .66)], acc=.95, drums=.9, clap=.8, db=-1),
                   dict(seq='AABB', lead=[('acc', 0, .86), ('fiddle', 1, .66)], acc=1.05, drums=1.1, clap=1.0, hum=.6, db=0)]
    T['end'] = lambda P, bar: (P.n('stomp', P.bar(bar), 60, .5, .9), [P.n('acclh', P.bar(bar), m, .5, .6) for m in (43, 55, 59, 62)])
    return play(P, T)

def door():
    """The Door Is Open: a waltz in D Dorian, for when the boats have been counted and one of them is late."""
    P = band('The Door Is Open', 112, (3, 4), 412); P.room = dict(ROOM, rt60=.75)
    P.part('acc', 'accordion', .1, -20.5, rev=.22); P.part('acclh', 'accchords', -.05, -28, rev=.18); P.part('fiddle', 'fiddle', .32, -23.5, rev=.24); P.part('stomp', 'stomp', 0, -31, rev=.2); P.part('men', 'hum_m', -.1, -25.5, rev=.32)
    def waltz(b, prog, f=1.0):
        t = b
        for sym, L in prog:
            r = bass_of(sym, 38, 50); vc = voicing(sym, 53, 65, 3); x = t
            while x < t + L - 1e-6:
                beat = round(x - P.bar(1)) % 3
                if beat == 0 or x == t: P.n('acclh', x, r, .9, .5 * f)
                if beat: [P.n('acclh', x, m, .55, .32 * f) for m in vc]
                x += 1
            t += L
    T = dict(
        A="A4/2 D5/1 | B4/1 A4/1 F4/1 | G4/1 A4/1 B4/1 | A4/3 | A4/2 D5/1 | E5/1 D5/1 B4/1 | C5/1 A4/1 G4/1 | A4/3",
        PA=[('Dm', 3), ('G', 1), ('Dm', 2), ('G', 3), ('Am', 3), ('Dm', 3), ('G', 3), ('F', 2), ('C', 1), ('Am', 3)],
        B="D5/1 F5/1 E5/1 | D5/2 A4/1 | C5/1 E5/1 D5/1 | C5/1 G4/2 | B4/1 D5/1 C5/1 | B4/1 A4/1 G4/1 | F4/1 G4/1 E4/1 | D4/3",
        PB=[('Dm', 3), ('Dm', 3), ('C', 3), ('C', 3), ('G', 3), ('Em', 3), ('F', 1), ('C', 2), ('Dm', 3)],
        H="F4/2 A4/1 | G4/1 F4/1 D4/1 | D4/3 | E4/3 | F4/2 A4/1 | B4/1 B4/1 G4/1 | A4/1 F4/1 E4/1 | E4/3",
        acc=waltz, drums=grid(P, [('stomp', 'x..', 1, .5, 60, {})]), hum=('men', -1), intro=4, intro_prog=[('Dm', 3), ('G', 3), ('Dm', 3), ('Am', 3)], intro_drums=False)
    T['AH'] = T['H']
    T['passes'] = [dict(seq='AB', lead=[('acc', 0, .7)], acc=.8, db=-3), dict(seq='AB', lead=[('fiddle', 0, .72)], add=[('acc', 'AH', 0, .45)], acc=.85, drums=.7, db=-1.5),
                   dict(seq='AB', lead=[('acc', 0, .78), ('fiddle', 1, .56)], acc=.95, drums=.9, hum=.6, db=0)]
    T['end'] = lambda P, bar: (P.n('acc', P.bar(bar), 'D4', 3, .5), [P.n('acclh', P.bar(bar), m, 3, .4) for m in (38, 53, 57, 62)])
    return play(P, T)

# ------------------------------------------------ the Red Reach: mandolin, mouth-harp and drum -------------------------------
def dust():
    """Red Dust: a reel in A with a flat seventh, quick and dry."""
    P = band('Red Dust', 108, (4, 4), 421)
    P.part('lute', 'mandolin', -.12, -20.5, rev=.16, swing=.53); P.part('harm', 'harmonica', .28, -23, rev=.18, swing=.53); P.part('gtr', 'guitar', -.36, -25.5, rev=.15, swing=.53)
    P.part('drum', 'frame', .34, -26, rev=.16, swing=.53); P.part('stomp', 'stomp', .05, -26, rev=.18); P.part('clap', 'clap', .2, -29, rev=.22)
    E = lambda s: ' '.join(t if '/' in t or t == '|' else t + '/.5' for t in s.split())
    T = dict(
        A=E("A4 A4 C#5 E5 F#5 E5 C#5 A4 | G4 B4 D5 B4 G5 D5 B4 D5 | A4 A4 C#5 E5 F#5 E5 C#5 E5 | D5 B4 G4 B4 A4/1 A4/1 | A5 F#5 E5 C#5 E5 C#5 B4 A4 | G4 B4 D5 G5 F#5 D5 B4 D5 | C#5 E5 A5 E5 F#5 E5 C#5 B4 | A4/1 G4 B4 A4/1 E4/1"),
        PA=[('A', 4), ('G', 4), ('A', 4), ('G', 2), ('A', 2), ('A', 4), ('G', 2), ('D', 2), ('A', 4), ('A', 1), ('G', 1), ('A', 2)],
        B=E("E5/1 A5/1.5 F#5 E5/1 | D5 E5 F#5 D5 E5/1 C#5/1 | D5 B4 G4 B4 D5 G5 F#5 D5 | E5/1 C#5/1 A4/2 | E5/1 A5/1.5 F#5 E5/1 | G5 F#5 E5 D5 C#5 D5 E5 C#5 | D5 B4 G4 B4 C#5 A4 B4 G4 | A4/1 A4 B4 A4/2"),
        PB=[('A', 4), ('D', 2), ('A', 2), ('G', 4), ('A', 4), ('A', 4), ('G', 2), ('A', 2), ('G', 2), ('A', 1), ('G', 1), ('A', 4)],
        acc=strum(P, 'gtr', [(0, .4, 1.0), (1, .3, .7), (1.5, .3, .45), (2, .4, .9), (3, .3, .7), (3.5, .3, .5)], 45, 64, n=4, v=.48, spread=.011),
        drums=grid(P, [('drum', 'x..ox.o.', .5, .6, 60, {}), ('stomp', 'x.x.', 1, .55, 60, {})]), claps=grid(P, [('clap', '.x.x', 1, .5, 60, {})]), intro=2)
    T['passes'] = [dict(seq='AABB', lead=[('lute', 0, .78)], acc=.85, drums=.55, db=-2.5), dict(seq='AABB', lead=[('lute', 0, .84), ('harm', 0, .68)], acc=1.05, drums=1.1, clap=.9, db=0)]
    T['end'] = lambda P, bar: (P.n('stomp', P.bar(bar), 60, .5, .8), [P.n('gtr', P.bar(bar) + i * .012, m, 2, .5) for i, m in enumerate((45, 52, 57, 61, 64))], P.n('lute', P.bar(bar), 'A4', 1, .7))
    return play(P, T)

def horses():
    """Forty Horses: slow, in A, on a mouth-harp. Somebody sold them, and has not said why."""
    P = band('Forty Horses', 86, (3, 4), 422); P.room = dict(ROOM, rt60=.75)
    P.part('harm', 'harmonica', .15, -20.5, rev=.24); P.part('lute', 'nylon', -.3, -24.5, rev=.2); P.part('mand', 'mandolin', -.1, -27, rev=.24); P.part('hum', 'hum_m', 0, -28, rev=.32); P.part('drum', 'frame', .34, -32, rev=.18)
    T = dict(
        A="E4/1~ A4/2 | F#5/2~ E5/1 | D5/1~ C#5/1~ B4/1 | A4/2 E4/1 | E4/1~ A4/2 | G5/2~ F#5/1 | E5/1~ D5/1~ B4/1 | A4/3",
        PA=[('A', 3), ('D', 2), ('A', 1), ('G', 3), ('A', 3), ('A', 3), ('G', 3), ('Em', 3), ('A', 3)],
        B="A5/2~ G5/1 | F#5/1~ E5/1~ D5/1 | E5/2~ D5/1 | C#5/1~ B4/1~ A4/1 | F#5/2~ E5/1 | D5/1~ B4/1~ G4/1 | A4/1~ B4/1~ C#5/1 | A4/3",
        PB=[('A', 2), ('G', 1), ('D', 3), ('Em', 3), ('A', 3), ('D', 3), ('G', 3), ('A', 3), ('A', 3)],
        acc=arp(P, 'lute', [0, 2, 3, 4, 3, 2], 45, 69, step=.5, v=.52), drums=grid(P, [('drum', 'x..', 1, .45, 60, {})]), hum=('hum', -1), intro=4, intro_prog=[('A', 3), ('G', 3), ('D', 3), ('A', 3)], intro_drums=False)
    T['passes'] = [dict(seq='AB', lead=[('harm', 0, .66)], acc=.8, db=-3), dict(seq='AB', lead=[('harm', 0, .7)], add=[('mand', 'Asp', 0, .4), ('mand', 'Bsp', 0, .4)], acc=.9, drums=.7, hum=.42, db=-1), dict(seq='A', lead=[('harm', 0, .6)], acc=.75, db=-3)]
    T['Asp'] = "r/1 [C#5 E5]/2 | [A4 D5]/3 | [B4 G4]/3 | [C#5 E5]/3 | r/1 [C#5 E5]/2 | [B4 D5]/3 | [G4 B4]/3 | [A4 C#5]/3"; T['Bsp'] = "[C#5 E5]/2 [B4 D5]/1 | [A4 D5]/3 | [G4 B4]/3 | [A4 C#5]/3 | [A4 D5]/3 | [G4 B4]/3 | [E4 A4]/3 | [E4 A4]/3"
    T['end'] = lambda P, bar: (P.n('harm', P.bar(bar), 'A4', 3, .4), T['acc'](P.bar(bar), [('D', 3), ('A', 3)], .55))
    return play(P, T)

# ------------------------------------------------ the Thornwild: pipes, thumb-piano and hand drum ----------------------------
def stair():
    """The Green Stair: a dance in G, five notes and a great many feet."""
    P = band('The Green Stair', 156, (6, 8), 431); P.room = dict(ROOM, rt60=.7)
    P.part('pipes', 'panflute', .12, -20.5, rev=.24); P.part('kal', 'kalimba', -.3, -23, rev=.2); P.part('drum', 'logdrum', .32, -24.5, rev=.18); P.part('bass', 'marimba', -.1, -26, rev=.18); P.part('shk', 'shaker', .2, -31, rev=.15); P.part('clap', 'clap', -.2, -30, rev=.22); P.part('hum', 'hum_f', 0, -28, rev=.3)
    T = dict(
        A="D5/.5 E5/.5 G5/.5 E5/1 D5/.5 | B4/1 D5/.5 A4/1.5 | B4/.5 D5/.5 E5/.5 D5/1 B4/.5 | A4/1 G4/.5 E4/1.5 | D5/.5 E5/.5 G5/.5 A5/1 G5/.5 | E5/1 G5/.5 D5/1.5 | E5/.5 D5/.5 B4/.5 A4/1 B4/.5 | G4/2.5 r/.5",
        PA=[('G', 3), ('G', 1.5), ('D', 1.5), ('G', 3), ('Am', 1.5), ('Em', 1.5), ('G', 3), ('C', 1.5), ('G', 1.5), ('Em', 1.5), ('D', 1.5), ('G', 3)],
        B="G5/1.5 A5/1 B5/.5 | A5/.5 G5/.5 E5/.5 G5/1.5 | E5/1.5 G5/1 A5/.5 | G5/.5 E5/.5 D5/.5 E5/1.5 | B5/1 A5/.5 G5/1 E5/.5 | D5/1 E5/.5 G5/1 E5/.5 | D5/.5 B4/.5 A4/.5 B4/1 D5/.5 | G4/2.5 r/.5",
        PB=[('G', 3), ('Am', 1.5), ('G', 1.5), ('Em', 3), ('C', 1.5), ('Em', 1.5), ('G', 1.5), ('Em', 1.5), ('G', 3), ('G', 1.5), ('D', 1.5), ('G', 3)],
        acc=both(arp(P, 'kal', [0, 3, 2, 4, 2, 3], 55, 79, step=.5, v=.5), bass(P, 'bass', [(0, 1), ('f', .5)], 43, 55, v=.5)),
        claps=grid(P, [('clap', 'x..x.x', .5, .45, 60, {})]), hum=('hum', -1), intro=4, intro_prog=[('G', 3)] * 4)
    def drums(b, bars, f=1.0):
        P.hits('drum', b, 'x..x..', step=.5, v=.62 * f, bars=bars, pitch=48); P.hits('drum', b, '..o.oo', step=.5, v=.42 * f, bars=bars, pitch=55); P.hits('shk', b, 'xooxoo', step=.5, v=.5 * f, bars=bars)
    T['drums'] = drums
    T['passes'] = [dict(seq='AABB', lead=[('pipes', 0, .74)], acc=.85, drums=.75, db=-2.5), dict(seq='AB', lead=[('kal', 1, .74)], acc=.8, drums=.9, clap=.8, hum=.45, db=-1.5), dict(seq='AABB', lead=[('pipes', 0, .84)], acc=1.0, drums=1.1, clap=1.0, hum=.5, db=0)]
    T['end'] = lambda P, bar: (P.n('drum', P.bar(bar), 48, .5, .8), P.n('kal', P.bar(bar), 'G5', 1, .6), P.n('kal', P.bar(bar), 'G4', 1, .6))
    return play(P, T)

def rain():
    """Rain at Itzala: E minor, for the hour when it comes down and nobody can go anywhere."""
    P = band('Rain at Itzala', 74, (4, 4), 432); P.room = dict(ROOM, rt60=.9)
    P.part('pipes', 'panflute', .1, -20.5, rev=.32); P.part('kal', 'kalimba', -.28, -23.5, rev=.26); P.part('drum', 'logdrum', .3, -28, rev=.2); P.part('hum', 'hum_f', 0, -26, rev=.34); P.part('rain', 'rainstick', -.4, -33, rev=.2)
    T = dict(
        A="B4/1~ E5/1~ G5/2 | A5/1~ G5/1~ E5/2 | D5/1~ E5/1~ B4/2 | D5/1~ B4/1~ A4/2 | B4/1~ E5/1~ G5/1~ A5/1 | B5/2~ A5/1~ G5/1 | E5/1~ D5/1~ B4/1~ A4/1 | E5/4",
        PA=[('Em', 4), ('Am', 2), ('Em', 2), ('G', 2), ('Em', 2), ('D', 4), ('Em', 4), ('G', 4), ('Em', 2), ('D', 2), ('Em', 4)],
        B="G5/1.5~ A5/.5~ B5/2 | A5/1~ G5/1~ D5/2 | E5/1.5~ G5/.5~ A5/2 | G5/1~ E5/1~ D5/2 | G5/1.5~ A5/.5~ B5/1~ D6/1 | B5/1~ A5/1~ G5/2 | E5/1~ G5/1~ D5/1~ B4/1 | E5/4",
        PB=[('G', 4), ('D', 4), ('Am', 4), ('Em', 2), ('G', 2), ('G', 4), ('Em', 4), ('C', 2), ('G', 2), ('Em', 4)],
        acc=arp(P, 'kal', [0, 2, 4, 3, 5, 3, 4, 2], 52, 79, step=.5, v=.5), hum=('hum', -1), intro=4, intro_prog=[('Em', 4), ('G', 4), ('Em', 4), ('D', 4)], intro_drums=False)
    def drums(b, bars, f=1.0): P.hits('drum', b, 'x.....o.', step=.5, v=.5 * f, bars=bars, pitch=45)
    T['drums'] = drums
    T['passes'] = [dict(seq='AB', lead=[('pipes', 0, .66)], acc=.8, db=-3), dict(seq='AB', lead=[('pipes', 0, .72)], acc=.95, drums=.8, hum=.5, db=-1)]
    T['end'] = lambda P, bar: (T['acc'](P.bar(bar), [('Em', 4)], .55), P.n('pipes', P.bar(bar), 'B4', 3.5, .4), [P.n('rain', P.bar(k), 60, 5, .5) for k in (3, 13, 23, 31)])
    return play(P, T)

# ------------------------------------------------ the Cinderlands: whistle, lap harp and frame drum --------------------------
def hammer():
    """Hammer and Water: seven to the bar, two and two and three, as they beat it out in the forges."""
    P = band('Hammer and Water', 138, (7, 8), 441)
    P.part('wh', 'lowwhistle', .12, -20.5, rev=.22); P.part('harp', 'harp', -.3, -24, rev=.2); P.part('mand', 'mandolin', -.2, -26, rev=.18); P.part('drum', 'frame', .32, -23.5, rev=.18); P.part('bas', 'upright', -.05, -27, rev=.15); P.part('clap', 'clap', .1, -29, rev=.22); P.part('blk', 'block', .4, -32, rev=.2)
    E = lambda s: ' '.join(t if '/' in t or t == '|' else t + '/.5' for t in s.split())
    T = dict(
        A=E("D5 D5 Eb5 F#5 G5 F#5 Eb5 | D5/1 C5 D5 Bb4 C5 A4 | A4 Bb4 C5 D5 Eb5 F#5 G5 | F#5/1 Eb5/1 D5/1.5 | D5 D5 Eb5 F#5 G5 A5 G5 | A5/1 Bb5 A5 G5 F#5 Eb5 | G5 F#5 Eb5 D5 C5 D5 Eb5 | D5/1 D5/1 D5/1.5").replace('Eb', 'D#').replace('Bb', 'A#'),
        PA=[('D', 3.5), ('Gm', 2), ('D', 1.5), ('D', 3.5), ('D', 3.5), ('D', 3.5), ('D', 2), ('Gm', 1.5), ('Cm', 3.5), ('D', 3.5)],
        B=E("A5/1 A5/1 Bb5 A5 G5 | F#5/1 G5/1 A5/1.5 | G5/1 G5/1 A5 G5 F#5 | Eb5/1 F#5/1 D5/1.5 | A5/1 A5/1 C6 Bb5 A5 | G5/1 Bb5/1 A5/1.5 | G5 F#5 Eb5 D5 C5 D5 Eb5 | D5/1 D5/1 D5/1.5").replace('Eb', 'D#').replace('Bb', 'A#'),
        PB=[('D', 3.5), ('D', 3.5), ('Gm', 3.5), ('Cm', 2), ('D', 1.5), ('D', 3.5), ('Gm', 2), ('D', 1.5), ('Cm', 3.5), ('D', 3.5)],
        acc=both(strum(P, 'harp', [(0, .8, 1.0), (1, .8, .7), (2, 1.2, .9)], 50, 69, n=3, v=.5, spread=.02), bass(P, 'bas', [(0, 1), ('f', 1), (0, 1.5)], 38, 50, v=.55)),
        drums=grid(P, [('drum', 'x-o-x-o', .5, .64, 60, {}), ('blk', '..x.x..', .5, .4, 72, {})]), claps=grid(P, [('clap', 'x.x.x..', .5, .48, 60, {})]), intro=2)
    T['passes'] = [dict(seq='AABB', lead=[('wh', 0, .76)], acc=.85, drums=.7, db=-2.5), dict(seq='AABB', lead=[('mand', 0, .78)], acc=.9, drums=.95, clap=.7, db=-1.5), dict(seq='AABB', lead=[('wh', 0, .86), ('mand', 0, .7)], acc=1.0, drums=1.15, clap=1.0, db=0)]
    T['end'] = lambda P, bar: (P.n('drum', P.bar(bar), 60, .5, .85), P.n('clap', P.bar(bar), 60, .5, .6), [P.n('harp', P.bar(bar) + i * .02, m, 2, .5) for i, m in enumerate((50, 57, 62, 66))])
    return play(P, T)

def left():
    """What the Fire Left: G minor, low whistle and harp. It has no words. Everybody there can tell you what they would be."""
    P = band('What the Fire Left', 74, (3, 4), 442); P.room = dict(ROOM, rt60=1.0)
    P.part('wh', 'lowwhistle', .1, -20.5, rev=.32); P.part('harp', 'harp', -.28, -23.5, rev=.26); P.part('hum', 'hum_m', 0, -26.5, rev=.34); P.part('drum', 'frame', .3, -31, rev=.2)
    fl = lambda s: s.replace('Eb', 'D#').replace('Bb', 'A#')
    T = dict(
        A=fl("D4/1~ G4/1~ Eb5/1 | D5/3 | C5/1~ Bb4/1~ A4/1 | Bb4/2~ G4/1 | D4/1~ G4/1~ Bb4/1 | A4/2~ F#4/1 | G4/1~ A4/1~ F#4/1 | G4/3"),
        PA=[('Gm', 2), ('Cm', 1), ('Gm', 3), ('Cm', 2), ('D', 1), ('Gm', 3), ('Gm', 3), ('D', 3), ('Gm', 1), ('D', 2), ('Gm', 3)],
        B=fl("Bb4/1~ D5/1~ F5/1 | Eb5/2~ D5/1 | C5/1~ Eb5/1~ G5/1 | F5/2~ D5/1 | Eb5/1~ D5/1~ C5/1 | D5/1~ Bb4/1~ G4/1 | A4/1~ C5/1~ F#4/1 | G4/3"),
        PB=[('Bb', 3), ('Cm', 2), ('Gm', 1), ('Cm', 3), ('Bb', 3), ('Cm', 3), ('Gm', 3), ('D7', 3), ('Gm', 3)],
        acc=arp(P, 'harp', [0, 2, 4, 5, 4, 2], 43, 74, step=.5, v=.5), drums=grid(P, [('drum', 'x..', 1, .5, 60, {})]), hum=('hum', -1), intro=4, intro_prog=[('Gm', 3), ('Cm', 3), ('Gm', 3), ('D', 3)], intro_drums=False)
    T['passes'] = [dict(seq='AB', lead=[('wh', 0, .64)], acc=.8, db=-3), dict(seq='AB', lead=[('wh', 1, .66)], acc=.95, drums=.8, hum=.5, db=-1), dict(seq='A', lead=[('wh', 0, .58)], acc=.75, db=-3)]
    T['end'] = lambda P, bar: (P.n('wh', P.bar(bar), 'G4', 3, .36), T['acc'](P.bar(bar), [('Cm', 3), ('Gm', 3)], .55))
    return play(P, T)

ALL = dict(cat=cat, lantern=lantern, fair=fair, herring=herring, door=door, dust=dust, horses=horses, stair=stair, rain=rain, hammer=hammer, left=left)
def solo(k):
    """One fiddle in a square: the same tune, twice through and no company."""
    P = ALL[k](); P.name += ' (alone)'; P.room = dict(rt60=.45, hf_rt60=.3, predelay=.004, size=.4)
    for n, q in P.parts.items():
        if n != 'fiddle': q['notes'] = []
    F = P.parts['fiddle']; first = min(q['b'] for q in F['notes']); F['pan'] = 0.0
    end = {'cat': 64, 'fair': 32, 'lantern': 32}[k] * P.bpb      # two passes of the jig, one of the reel, the air as it is
    F['notes'] = [dict(q, b=q['b'] - first) for q in F['notes'] if q['b'] - first < end - 1e-6]; P.end = max(q['b'] + q['dur'] for q in F['notes']); P.dynamics = [(0, -1), (P.end, -1)]
    return P

if __name__ == '__main__':
    if sys.argv[1:2] == ['solo']:
        for k in ('cat', 'fair', 'lantern'): solo(k).render(f'/home/claude/music/out/solo_{k}.wav', tail=2.0)
        sys.exit()
    for k in sys.argv[1:] or list(ALL):
        P = ALL[k](); P.render(f'/home/claude/music/out/tav_{k}.wav', tail=2.5)
