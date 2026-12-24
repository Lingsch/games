"""Wayfarer: what the later game needed. The Stand (a battle loop for a town that is held against an army), The Table (the makers come
home: one instrument from each land, then all of them) and Four Stakes (a homestead in open country, by day and by night)."""
import sys; sys.path.insert(0, '/home/claude/music/pieces'); sys.path.insert(0, '/home/claude/music')
from farlib import *
from battles import ostinato
fl = lambda s: s.replace('Eb', 'D#').replace('Bb', 'A#')

def stand():
    """The Stand: D minor, 4/4. It begins behind a wall, with drums; the horns call; the town sings; and for eight bars it is D major,
    with the main theme, before the next ladder goes up. A seamless loop."""
    P = Piece('Wayfarer - The Stand', bpm=132, meter=(4, 4), seed=601); B = P.bar; P.room = dict(rt60=2.1, hf_rt60=.95, predelay=.02, size=1.2)
    P.part('horns', 'horns', -.2, -20, rev=.4); P.part('vln', 'violins', -.3, -21.5, rev=.32); P.part('men', 'choir_m', 0, -22, rev=.42); P.part('wom', 'choir_f', 0, -23, rev=.45); P.part('vla', 'violas', .2, -25, rev=.3)
    P.part('vc', 'cellos', .35, -23, rev=.25); P.part('cb', 'basses', .4, -25, rev=.25); P.part('taiko', 'taiko', 0, -21.5, rev=.3); P.part('frame', 'frame', .25, -25, rev=.25); P.part('timp', 'timpani', -.15, -23, rev=.35); P.part('cym', 'cymbal', .2, -27, rev=.3); P.part('bell', 'bell', -.35, -28, rev=.5)
    P1 = [('Dm', 2), ('Gm/D', 1.5), ('Dm', .5), ('Gm/D', 2), ('Dm', 2), ('Bb', 4), ('C', 4), ('Dm', 2), ('Gm/D', 1.5), ('Dm', .5), ('F', 4), ('Gm', 4), ('A', 4)]
    CALL = fl("A3/1 D4/1 Bb4/1.5 A4/.5 | G4/1 Bb4/1 A4/2 | F4/1 Bb4/1 D5/1.5 C5/.5 | E4/1 G4/1 C5/2 | A3/1 D4/1 Bb4/1.5 A4/.5 | A4/1 C5/1 F5/2 | G4/1 Bb4/1 D5/1 Bb4/1 | A4/2 C#5/1 E5/1")
    RUN = fl("D5/.5 E5/.5 F5/.5 E5/.5 D5/.5 A4/.5 D5/.5 F5/.5 | G5/.5 F5/.5 D5/.5 Bb4/.5 A4/.5 D5/.5 F5/.5 A5/.5 | Bb5/.5 A5/.5 F5/.5 D5/.5 Bb4/.5 D5/.5 F5/.5 Bb5/.5 | C6/.5 G5/.5 E5/.5 C5/.5 E5/.5 G5/.5 C6/.5 E6/.5 | "
             "D6/.5 A5/.5 F5/.5 A5/.5 D6/.5 A5/.5 F5/.5 D5/.5 | F5/.5 A5/.5 C6/.5 A5/.5 F5/.5 C5/.5 F5/.5 A5/.5 | Bb5/.5 G5/.5 D5/.5 G5/.5 Bb5/.5 A5/.5 G5/.5 D5/.5 | E5/.5 A5/.5 C#6/.5 A5/.5 E5/.5 C#5/.5 E5/.5 G5/.5")
    P3 = [('Bb', 4), ('F', 4), ('C', 4), ('Dm', 4), ('Bb', 4), ('F', 4), ('Gm', 4), ('A', 4)]
    HYMN = fl("D5/2 F5/2 | C5/3 A4/1 | G4/2 C5/2 | A4/4 | D5/2 Bb4/2 | A4/2 C5/2 | Bb4/2 D5/2 | C#5/4")
    P4 = [('D', 2), ('G/D', 1), ('D', 1), ('D', 4), ('Bm', 4), ('G', 4), ('D', 2), ('G', 1), ('D', 1), ('G', 2), ('A', 2), ('Bb', 2), ('C', 2), ('A7', 4)]
    HERO = "A4/1 D5/1 B5/1.5 A5/.5 | F#5/1 A5/1 D6/2 | D6/1 C#6/1 B5/1 F#5/1 | G5/1 A5/1 B5/2 | A4/1 D5/1 B5/1.5 A5/.5 | B5/1 G5/1 E5/1 C#5/1 | D5/1 F5/1 E5/1 G5/1 | A5/2 G5/1 E5/1"
    def drums(b, bars, f=1.0): P.hits('taiko', b, 'x..o..x.x..o.oo.', step=.25, v=.62 * f, bars=bars, x={'f': 58}); P.hits('frame', b, '-oo-oo-o-oo-oxox', step=.25, v=.46 * f, bars=bars)
    # 1: the wall, and the call
    b = B(1); ostinato(P, 'vc', b, P1, 38, 50, v=.62); P.bassline('cb', b, P1, [(0, 2), (0, 2)], lo=26, hi=38, v=.6); drums(b, 8, .9); P.mel('horns', b, CALL, v=.84, check=4); P.n('timp', b, 'D2', 1, .7); P.chords('vla', b, P1, 53, 65, n=3, v=.4, art='trem')
    # 2: the run along it
    b = B(9); ostinato(P, 'vc', b, P1, 38, 50, v=.64); P.bassline('cb', b, P1, [(0, 2), (0, 2)], lo=26, hi=38, v=.6); drums(b, 8, 1.0); P.mel('vln', b, RUN, v=.76, check=4); P.mel('horns', b, fl("D4/4 | D4/2 F4/2 | F4/4 | E4/4 | A4/2 Bb4/1.5 A4/.5 | A4/4 | G4/4 | A4/2 E4/2"), v=.6, check=4); P.chords('men', b, P1, 48, 62, n=3, v=.5)
    # 3: they sing
    b = B(17); P.mel('wom', b, HYMN, v=.74, check=4); P.mel('men', b, HYMN, v=.74, oct=-1, check=4); P.chords('horns', b, P3, 53, 65, n=3, v=.45); P.bassline('cb', b, P3, [(0, 4)], lo=26, hi=38, v=.55); P.bassline('vc', b, P3, [(0, 2), ('f', 2)], lo=38, hi=50, v=.55)
    P.hits('taiko', b, 'x.......x.......', step=.25, v=.6, bars=7, x={'f': 52}); P.hits('taiko', B(24), 'x.o.x.o.x.o.oooo', step=.25, v=.62, bars=1, x={'f': 58}); P.arp('vln', b, P3, [0, 2, 4, 2, 5, 4, 2, 4], 62, 84, step=.5, v=.42); P.n('cym', B(24), 60, 4, .55, art='swell'); [P.n('bell', B(k), 'D4', 6, .4) for k in (17, 21)]
    # 4: for as long as it lasts, it is the other key
    b = B(25); ostinato(P, 'vc', b, P4, 38, 50, v=.66); P.bassline('cb', b, P4, [(0, 1)], lo=26, hi=38, v=.6); drums(b, 8, 1.12); P.mel('horns', b, HERO, v=.92, oct=-1, check=4); P.mel('vln', b, HERO, v=.86, check=4); P.chords('wom', b, P4, 62, 76, n=3, v=.55); P.chords('men', b, P4, 48, 62, n=3, v=.55)
    P.n('cym', b, 60, 1, .65); P.n('timp', b, 'D2', 1, .75); P.n('timp', B(32), 'A2', 3.5, .6, art='roll')
    P.dynamics = [(B(1), -2), (B(9), -1), (B(17), -2.5), (B(24), -1), (B(25), 0), (B(33), 0)]
    return P

def table():
    """The Table: E major, slow. The Call goes round: a fiddle (the Vale), an accordion (the Salt Coast), a mouth-harp (the Red Reach), pipes
    (the Thornwild) and a low whistle (the Cinderlands). Then they play it together, and the harp has the end to itself."""
    P = Piece('Wayfarer - The Table', bpm=66, meter=(3, 4), seed=602); B = P.bar; P.room = dict(rt60=2.6, hf_rt60=1.2, predelay=.028, size=1.3)
    P.part('fiddle', 'fiddle', -.15, -21.5, rev=.34); P.part('acc', 'accordion', .3, -23, rev=.34); P.part('harm', 'harmonica', -.35, -23.5, rev=.34); P.part('pipes', 'panflute', .4, -22.5, rev=.38); P.part('lowwh', 'lowwhistle', .1, -22, rev=.38)
    P.part('harp', 'harp', -.2, -23, rev=.32); P.part('vln', 'violins', -.3, -24, rev=.4); P.part('vc', 'cellos', .3, -25, rev=.34); P.part('cb', 'basses', .35, -28, rev=.3); P.part('horn', 'horns', -.1, -24, rev=.45); P.part('hum', 'hum_f', 0, -27, rev=.45); P.part('men', 'hum_m', 0, -27, rev=.45); P.part('cel', 'celesta', .2, -30, rev=.45)
    ph = {   # the same four notes, and each of them goes on in its own way
        'fiddle': ("B4/1~ E5/1~ C#6/1 | B5/2~ G#5/1 | A5/1~ F#5/1~ E5/1 | E5/3", [('E', 2), ('A/E', 1), ('E', 3), ('A', 2), ('E', 1), ('E', 3)]),
        'acc': ("B4/1~ E5/1~ C#6/1 | B5/1.5~ A5/.5~ G#5/1 | F#5/1~ G#5/1~ C#5/1 | B4/3", [('E', 2), ('A/E', 1), ('E', 3), ('F#m', 1), ('C#m', 2), ('B', 3)]),
        'harm': ("E5/1~ A5/1~ F#6/1 | E6/2~ C#6/1 | B5/1~ G#5/1~ E5/1 | F#5/3", [('A', 2), ('D/A', 1), ('A', 3), ('E', 3), ('B', 3)]),
        'pipes': ("F#5/1~ B5/1~ G#6/1 | F#6/2~ E6/1 | C#6/1~ B5/1~ G#5/1 | B5/3", [('B', 2), ('E/B', 1), ('B', 3), ('E', 3), ('E', 3)]),
        'lowwh': ("B4/1~ E5/1~ C#6/1 | B5/1~ G#5/1~ E5/1 | F#5/1~ A5/1~ D#5/1 | E5/3", [('E', 2), ('A/E', 1), ('E', 3), ('B', 3), ('E', 3)])}
    go = arp(P, 'harp', [0, 2, 4, 5, 4, 2], 52, 80, step=.5, v=.45); go(B(1), [('E', 3), ('A/E', 3), ('E', 3), ('B', 3)], .8); bar = 5; prog = []
    for i, k in enumerate(('fiddle', 'acc', 'harm', 'pipes', 'lowwh')):
        text, pr = ph[k]; P.mel(k, B(bar), text, v=.62, check=3); go(B(bar), pr, .85 + i * .03); prog += pr
        if i: P.chords('men', B(bar), pr, 47, 61, n=3, v=.34 + i * .03); P.bassline('cb', B(bar), pr, [(0, 3)], lo=28, hi=40, v=.4)
        bar += 4
    # all of them, and the whole of the tune
    A = "B4/1~ E5/1~ C#6/1 | B5/2~ G#5/1 | A5/1~ B5/1~ C#6/1 | B5/3 | E5/1~ A5/1~ F#6/1 | E6/1.5~ D#6/.5~ C#6/1 | B5/1~ A5/1~ F#5/1 | E5/3"; PA = [('E', 2), ('A/E', 1), ('E', 3), ('A', 3), ('E', 3), ('A', 2), ('D/A', 1), ('A', 3), ('B', 3), ('E', 3)]
    b = B(bar); P.mel('vln', b, A, v=.66, check=3); P.mel('fiddle', b, A, v=.6, check=3); P.mel('horn', b, A, v=.58, oct=-1, check=3); P.chords('acc', b, PA, 56, 68, n=3, v=.34); P.chords('hum', b, PA, 59, 73, n=3, v=.45); P.chords('men', b, PA, 47, 61, n=3, v=.45); go(b, PA, 1.05); P.bassline('vc', b, PA, [(0, 3)], lo=40, hi=52, v=.5); P.bassline('cb', b, PA, [(0, 3)], lo=28, hi=40, v=.5)
    P.mel('pipes', b, "r/3 | r/2 E6/1 | r/3 | G#6/2 E6/1 | r/3 | r/3 | r/3 | r/3", v=.4, check=3); P.mel('cel', b, "B6/3 | G#6/3 | A6/3 | B6/3 | C#7/2 A6/1 | A6/3 | F#6/3 | E6/3", v=.36, check=3); bar += 8
    C = "C#5/1~ E5/1~ A5/1 | G#5/2~ E5/1 | F#5/1~ A5/1~ C#6/1 | B5/3 | C#6/1~ B5/1~ A5/1 | G#5/1~ F#5/1~ E5/1 | F#5/1~ G#5/1~ A5/1 | B5/3"; PC = [('A', 3), ('E', 3), ('F#m', 3), ('B', 3), ('A', 3), ('E', 3), ('F#m', 3), ('B', 3)]
    b = B(bar); P.mel('lowwh', b, C, v=.62, check=3); P.mel('harm', b, "E5/3 | B4/3 | A4/3 | D#5/3 | E5/3 | B4/3 | A4/3 | D#5/3", v=.42, check=3); P.chords('hum', b, PC, 59, 73, n=3, v=.42); go(b, PC, .9); P.bassline('cb', b, PC, [(0, 3)], lo=28, hi=40, v=.45); P.bassline('vc', b, PC, [(0, 3)], lo=40, hi=52, v=.45); bar += 8
    b = B(bar); P.mel('vln', b, A, v=.76, check=3); P.mel('fiddle', b, A, v=.7, check=3); P.mel('horn', b, A, v=.7, oct=-1, check=3); P.mel('pipes', b, A, v=.5, check=3); P.chords('acc', b, PA, 56, 68, n=3, v=.4); P.chords('hum', b, PA, 59, 73, n=3, v=.52); P.chords('men', b, PA, 47, 61, n=3, v=.52); go(b, PA, 1.1); P.bassline('vc', b, PA, [(0, 3)], lo=40, hi=52, v=.55); P.bassline('cb', b, PA, [(0, 3)], lo=28, hi=40, v=.55); P.mel('cel', b, "B6/3 | G#6/3 | A6/3 | B6/3 | C#7/2 A6/1 | A6/3 | F#6/3 | E6/3", v=.4, check=3); bar += 8
    b = B(bar); go(b, [('E', 3), ('A/E', 3), ('E', 3)], .65); P.mel('harp', B(bar, 1), "B4/1 E5/1 C#6/1 | B5/3", v=.6); P.n('harp', B(bar + 3), 'E4', 3, .5); P.n('harp', B(bar + 3), 'E3', 3, .45); P.n('fiddle', B(bar + 2), 'E5', 3, .36)
    P.dynamics = [(B(1), -6), (B(5), -5), (B(21), -4), (B(25), -2), (B(33), -3), (B(41), 0), (B(49), -4), (B(52), -6)]
    return P

def stead():
    P = Piece('Wayfarer - Four Stakes', bpm=104, meter=(3, 4), seed=603); P.room = dict(rt60=1.7, hf_rt60=.95, predelay=.016, size=.95)
    P.part('gtr', 'nylon', -.3, -23, rev=.22); P.part('whistle', 'whistle', .15, -21.5, rev=.28); P.part('fiddle', 'fiddle', .3, -22, rev=.26); P.part('mand', 'mandolin', -.15, -26, rev=.22); P.part('vc', 'cellos', .3, -26, rev=.28); P.part('cb', 'upright', .05, -27, rev=.2); P.part('hum', 'hum_f', 0, -28, rev=.35); P.part('bod', 'bodhran', .1, -30, rev=.18); P.part('harp', 'harp', -.4, -28, rev=.3)
    IP = [('G', 2), ('C/G', 1), ('G', 3)]
    M = dict(
        A="D5/1~ G5/1~ E6/1 | D6/2~ B5/1 | C6/1~ B5/1~ A5/1 | B5/2 G5/1 | D5/1~ G5/1~ B5/1 | D6/1~ E6/1~ D6/1 | C6/1~ A5/1~ F#5/1 | G5/3", PA=[('G', 2), ('C/G', 1), ('G', 3), ('Am', 3), ('Em', 3), ('G', 3), ('G', 3), ('D7', 3), ('G', 3)],
        B="E5/1~ G5/1~ F#5/1 | E5/2~ B4/1 | D5/1~ C5/1~ B4/1 | A4/3 | B4/1~ D5/1~ G5/1 | F#5/1~ E5/1~ C5/1 | B4/1~ A4/1~ F#4/1 | G4/3", PB=[('Em', 3), ('Em', 3), ('G', 3), ('D', 3), ('G', 3), ('Am', 3), ('D7', 3), ('G', 3)],
        lead='whistle', oct=0, second='fiddle', second_oct=-1, tutti_oct=0, tutti_second='fiddle', bpart='fiddle', b_oct=0, counter="B3/2 C4/1 | B3/3 | C4/3 | B3/3 | D4/3 | B3/3 | C4/3 | B3/3", counter_part='vc', choir='hum', choir_range=(59, 72), choir_a2=False,
        sparkle="r/1 [B4 D5]/1 [C5 E5]/1 | r/1 [G4 B4]/1 [G4 B4]/1 | r/1 [A4 C5]/1 [A4 C5]/1 | r/1 [G4 B4]/1 [G4 B4]/1 | r/1 [B4 D5]/1 [B4 D5]/1 | r/1 [G4 B4]/1 [G4 B4]/1 | r/1 [F#4 C5]/1 [F#4 C5]/1 | [G4 B4]/3", sparkle_part='mand',
        call="D5/1~ G5/1~ E6/1 | D6/3", call_part='whistle', intro_prog=IP, close_prog=IP + [('G', 6)], acc=both(arp(P, 'gtr', [0, 2, 3, 4, 3, 2], 43, 71, step=.5, v=.5), bass(P, 'cb', [(0, 3)], 31, 43, v=.5)), drums=grid(P, [('bod', 'x.-o-.', .5, .45, 60, {})]), night=['gtr', 'fiddle', 'vc', 'cb', 'hum', 'harp', 'mand'])
    M['extra'] = lambda P, S: P.arp('harp', P.bar(S['B']), M['PB'], [0, 2, 4, 3, 4, 2], 55, 79, step=.5, v=.36)
    form(P, M); return P

ALL = dict(stand=stand, table=table, stead=stead)
if __name__ == '__main__':
    for k in sys.argv[1:] or list(ALL):
        P = ALL[k]()
        if k == 'stand': P.render('/home/claude/music/out/battle_stand.wav', loop=True, tail=4.0)
        else:
            P.render(f'/home/claude/music/out/{k}.wav')
            if k == 'stead': P.render(f'/home/claude/music/out/{k}_night.wav', variant='night')
