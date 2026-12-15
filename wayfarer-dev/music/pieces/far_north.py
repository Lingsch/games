"""Wayfarer: the Far Lands most like the Salt Coast. The Frozen Marches (B minor, a slow northern dance over a drone),
the Storm Coasts (a driving D minor jig), the Drowned Isles (A Dorian, harp and sunken bells) and the Bright Sea (a
sunny C major island tune)."""
import sys; sys.path.insert(0, '/home/claude/music/pieces'); sys.path.insert(0, '/home/claude/music')
from farlib import *

def frost():
    P = Piece('Wayfarer - The Frozen Marches', bpm=76, meter=(3, 4), seed=211)
    P.room = dict(rt60=2.6, hf_rt60=1.3, predelay=.03, size=1.3)
    P.part('lowwh', 'lowwhistle', .1, -21, rev=.35); P.part('fiddle', 'fiddle', -.25, -22, rev=.32); P.part('vc', 'cellos', .3, -25, rev=.32)
    P.part('cb', 'basses', .35, -28, rev=.3); P.part('hum', 'hum_m', 0, -26, rev=.42); P.part('harp', 'harp', -.4, -27, rev=.38)
    P.part('cel', 'celesta', .35, -31, rev=.45); P.part('frame', 'frame', -.1, -27, rev=.3); P.part('drone', 'drone', 0, -31, rev=.3)
    P.part('wind', 'wind', 0, -34, rev=.1)
    IP = [('Bm', 2), ('Em/B', 1), ('Bm', 3)]
    def extra(P, S):
        P.n('wind', P.bar(1), 60, (S['stop'] - 1) * 3 + 2, .7)
        P.n('drone', P.bar(1), 'B1', (S['B'] - 1) * 3, .45); P.n('drone', P.bar(S['A3']), 'B1', (S['stop'] - S['A3']) * 3, .45)
    M = dict(
        A="B4/1 G5/1 F#5/1 | E5/1 C#5/1 A4/1 | B4/1.5 D5/.5 G5/1 | F#5/2 C#5/1 | B4/1 G5/1 F#5/1 | A5/1 F#5/1 D5/1 | G5/1 E5/1 C#5/1 | B4/2 r/1",
        PA=[('Bm', 1), ('Em/B', 1), ('Bm', 1), ('A', 3), ('G', 3), ('F#m', 3), ('Bm', 1), ('Em/B', 1), ('Bm', 1), ('D', 3), ('Em', 2), ('A', 1), ('Bm', 3)],
        B="F#5/1 A5/1 D6/1 | C#6/1.5 B5/.5 A5/1 | B5/1 F#5/1 D5/1 | G5/2 B5/1 | A5/1 F#5/1 A5/1 | G5/1 B5/1 E6/1 | D6/1 B5/1 C#6/1 | C#6/2 r/1",
        PB=[('D', 3), ('A', 3), ('Bm', 3), ('G', 3), ('D', 3), ('Em', 3), ('G', 2), ('A', 1), ('F#m', 3)],
        pick=("F#4/1", 1), lead='lowwh', second='fiddle', second_oct=0, tutti_oct=1, bpart='fiddle',
        counter="D3/3 | E3/3 | D3/3 | C#3/3 | D3/3 | F#3/3 | E3/2 E3/1 | D3/2 r/1", counter_part='vc',
        choir='hum', choir_range=(47, 62),
        sparkle="B6/3 | E6/3 | D6/3 | C#6/3 | B6/3 | F#6/3 | E6/3 | F#6/3", sparkle_part='cel',
        call="F#4/1 B4/1 G5/1 | F#5/2 r/1", call_part='lowwh', intro_prog=IP, close_prog=IP + [('Bm', 6)],
        acc=both(arp(P, 'harp', [0, 2, 4, 2, 4, 2], 59, 83, step=.5, v=.36), bass(P, 'cb', [(0, 3)], 28, 40, v=.45)),
        drums=grid(P, [('frame', 'x...o.', .5, .5, 60, {})]),
        extra=extra, night=['lowwh', 'fiddle', 'vc', 'cb', 'hum', 'harp', 'cel', 'drone', 'wind'])
    form(P, M); return P

def storm():
    P = Piece('Wayfarer - The Storm Coasts', bpm=132, meter=(6, 8), seed=212)
    P.room = dict(rt60=2.2, hf_rt60=.9, predelay=.02, size=1.2)
    P.part('fiddle', 'fiddle', .15, -21, rev=.28); P.part('vln', 'violins', -.3, -22, rev=.34); P.part('horns', 'horns', -.2, -22, rev=.42)
    P.part('men', 'choir_m', 0, -25, rev=.42); P.part('vc', 'cellos', .3, -24, rev=.28); P.part('cb', 'basses', .35, -27, rev=.28)
    P.part('pad', 'violas', -.1, -29, rev=.35); P.part('bodhran', 'bodhran', .1, -24, rev=.2); P.part('timp', 'timpani', -.15, -27, rev=.35)
    P.part('cym', 'cymbal', .25, -31, rev=.3); P.part('waves', 'waves', 0, -32, rev=.1); P.part('wind', 'wind', 0, -35, rev=.1)
    IP = [('Dm', 2), ('Gm/D', 1), ('Dm', 3)]
    def extra(P, S):
        B = P.bar
        P.n('waves', B(1), 60, (S['stop'] - 1) * 3 + 3, .75); P.n('wind', B(1), 60, (S['stop'] - 1) * 3 + 3, .6)
        for s in ('B', 'A3'):
            P.n('cym', B(S[s] - 1, 2), 60, 1, .55, art='swell'); P.n('timp', B(S[s] - 1, 1.5), 'A2', 1.5, .5, art='roll')
            P.n('timp', B(S[s]), 'D2', 1, .6)
    M = dict(
        A="D5/1.5 Bb5/1 A5/.5 | G5/1 E5/.5 C5/1 E5/.5 | F5/1 D5/.5 Bb4/1 D5/.5 | E5/1.5 C#5/1 A4/.5 | "
          "D5/1.5 Bb5/1 A5/.5 | A5/1 C6/.5 F5/1 A5/.5 | G5/1 Bb5/.5 E5/1 C#5/.5 | D5/2.5 r/.5",
        PA=[('Dm', 1.5), ('Gm/D', 1), ('Dm', .5), ('C', 3), ('Bb', 3), ('A', 3), ('Dm', 1.5), ('Gm/D', 1), ('Dm', .5), ('F', 3), ('Gm', 1.5), ('A7', 1.5), ('Dm', 3)],
        B="D5/1.5 F5/1.5 | C5/1.5 A5/1.5 | G5/1 E5/.5 C5/1.5 | D5/1.5 A4/1.5 | F5/1.5 Bb5/1.5 | G5/1 D5/.5 Bb4/1.5 | C#5/1.5 E5/1.5 | G5/1.5 r/1.5",
        PB=[('Bb', 3), ('F', 3), ('C', 3), ('Dm', 3), ('Bb', 3), ('Gm', 3), ('A', 3), ('A7', 3)],
        pick=("A4/.5", .5), lead='fiddle', second='vln', second_oct=0, tutti_oct=0, bpart='horns', b_oct=-1,
        counter="F4/3 | E4/3 | D4/3 | C#4/3 | F4/3 | F4/3 | D4/1.5 C#4/1.5 | D4/3", counter_part='horns',
        choir='men', choir_range=(48, 64),
        call="A4/.5 D5/1.5 Bb5/1 | A5/2.5 r/.5", call_part='fiddle', intro_prog=IP, close_prog=IP + [('Dm', 6)],
        acc=both(bass(P, 'vc', [(0, .5), ('f', .5), ('o', .5), ('f', .5), (0, .5), ('f', .5)], 38, 50, v=.5),
                 bass(P, 'cb', [(0, 1.5), (0, 1.5)], 26, 38, v=.5), pad(P, 'pad', 55, 69, n=3, v=.3)),
        drums=grid(P, [('bodhran', 'x-ox-o', .5, .6, 60, {})]),
        extra=extra, night=['fiddle', 'vln', 'horns', 'men', 'vc', 'cb', 'pad', 'waves', 'wind'])
    form(P, M); return P

def isles():
    P = Piece('Wayfarer - The Drowned Isles', bpm=84, meter=(6, 8), seed=213)
    P.room = dict(rt60=3.2, hf_rt60=1.2, predelay=.035, size=1.4)
    P.part('lowwh', 'lowwhistle', .1, -21, rev=.4); P.part('harpm', 'harp', .3, -23, rev=.38); P.part('harp', 'harp', -.35, -26, rev=.38)
    P.part('choir', 'choir_fu', 0, -23, rev=.5); P.part('hum', 'hum_f', 0, -28, rev=.48); P.part('vc', 'cellos', .3, -26, rev=.36)
    P.part('cb', 'basses', .35, -30, rev=.32); P.part('glass', 'glass', 0, -30, rev=.5); P.part('cel', 'celesta', -.2, -31, rev=.5)
    P.part('bell', 'bell', -.3, -30, rev=.55); P.part('waves', 'waves', 0, -36, rev=.1)
    IP = [('Am', 2), ('D/A', 1), ('Am', 3)]
    def extra(P, S):
        B = P.bar
        P.n('waves', B(1), 60, (S['stop'] - 1) * 3 + 3, .6)
        for s in ('A', 'A2', 'A3'):
            for k in (0, 4): P.n('bell', B(S[s] + k), 'A3', 6, .35)
        P.n('bell', B(S['end']), 'A3', 9, .35)
    M = dict(
        A="A4/1.5 F#5/1 E5/.5 | D5/1 B4/.5 G4/1.5 | A4/1 C5/.5 E5/1.5 | G5/1.5 E5/1 B4/.5 | A4/1.5 F#5/1 E5/.5 | G5/1 E5/.5 C5/1.5 | F#5/1 D5/.5 B4/1 G4/.5 | A4/2.5 r/.5",
        PA=[('Am', 1.5), ('D/A', 1), ('Am', .5), ('G', 3), ('Am', 3), ('Em', 3), ('Am', 1.5), ('D/A', 1), ('Am', .5), ('C', 3), ('D', 1.5), ('Em', 1.5), ('Am', 3)],
        B="C5/1.5 A4/1.5 | G4/1.5 C5/1.5 | B4/1.5 D5/1.5 | E5/3 | F5/1.5 A4/1.5 | G4/1.5 C5/1.5 | D5/1.5 B4/1.5 | G#4/1.5 r/1.5",
        PB=[('F', 3), ('C', 3), ('G', 3), ('Am', 3), ('F', 3), ('C/E', 3), ('Dm', 1.5), ('E', 1.5), ('E', 3)],
        pick=("E4/.5", .5), lead='lowwh', second='harpm', second_oct=1, tutti_oct=1, bpart='choir',
        counter="C3/3 | B2/3 | C3/3 | B2/3 | C3/3 | E3/3 | F#3/1.5 E3/1.5 | E3/3", counter_part='vc',
        choir='hum', choir_range=(55, 69),
        sparkle="E6/3 | D6/3 | C6/3 | B5/3 | E6/3 | E6/3 | F#6/1.5 G6/1.5 | E6/3", sparkle_part='cel',
        call="E4/.5 A4/1.5 F#5/1 | E5/2.5 r/.5", call_part='lowwh', intro_prog=IP, close_prog=IP + [('Am', 6)],
        acc=both(arp(P, 'harp', [0, 2, 4, 5, 4, 2], 45, 76, step=.5, v=.4), pad(P, 'glass', 55, 70, n=3, v=.3), bass(P, 'cb', [(0, 3)], 28, 40, v=.4)),
        extra=extra, night=['lowwh', 'harpm', 'harp', 'choir', 'hum', 'vc', 'cb', 'glass', 'cel', 'bell', 'waves'])
    form(P, M); return P

def bright():
    P = Piece('Wayfarer - The Bright Sea', bpm=104, meter=(4, 4), seed=214)
    P.room = dict(rt60=1.5, hf_rt60=.8, predelay=.015, size=.9)
    P.part('flute', 'flute', .1, -21, rev=.28); P.part('mar', 'marimba', -.2, -22, rev=.22); P.part('nyl', 'nylon', .3, -23, rev=.22)
    P.part('gtr', 'nylon', -.4, -27, rev=.2); P.part('marac', 'marimba', .4, -28, rev=.2); P.part('ub', 'upright', .3, -25, rev=.2)
    P.part('kal', 'kalimba', -.3, -29, rev=.3); P.part('shaker', 'shaker', .45, -33, rev=.15); P.part('tom', 'tom', -.15, -30, rev=.2)
    P.part('clap', 'clap', .2, -33, rev=.25); P.part('waves', 'waves', 0, -37, rev=.1)
    M = dict(
        A="C5/1 A5/1.5 G5/1 E5/.5 | F5/1 A5/.5 F5/.5 C5/1 A4/1 | B4/1 D5/.5 G5/1 D5/.5 B4/1 | C5/1.5 E5/.5 G5/2 | "
          "C5/1 A5/1.5 G5/1 E5/.5 | A5/1 C6/.5 A5/.5 E5/1 C5/1 | F5/1 A5/1 G5/1 B4/1 | C5/3 r/1",
        PA=[('C6', 4), ('F', 4), ('G', 4), ('C', 4), ('C6', 4), ('Am', 4), ('F', 2), ('G7', 2), ('C', 4)],
        B="E5/1.5 A5/.5 C6/2 | B5/1.5 G5/.5 E5/2 | F5/1.5 A5/.5 C6/2 | G5/1.5 E5/.5 C5/2 | D5/1.5 F5/.5 A5/2 | B5/1.5 G5/.5 D5/2 | E5/2 C5/2 | D5/2 r/2",
        PB=[('Am', 4), ('Em', 4), ('F', 4), ('C', 4), ('Dm', 4), ('G', 4), ('Em', 2), ('Am', 2), ('G7', 4)],
        pick=("G4/1", 1), lead='flute', second='mar', second_oct=0, tutti_second='mar', tutti_oct=0, bpart='nyl',
        counter="E6/4 | F6/2 C6/2 | D6/4 | E6/2 G6/2 | E6/4 | E6/2 C6/2 | C6/2 B5/2 | C6/3 r/1", counter_part='flute', tutti_counter=False,
        sparkle="G6/2 E6/2 | A6/2 F6/2 | G6/2 D6/2 | E6/2 C6/2 | G6/2 E6/2 | A6/2 E6/2 | A6/2 G6/2 | E6/4", sparkle_part='kal',
        call="G4/1 C5/1 A5/1.5 G5/.5 | G5/3 r/1", call_part='flute',
        acc=both(strum(P, 'gtr', [(0, .4, 1.0), (1.5, .4, .85), (3, .4, .9)], 52, 69, n=4, v=.42), bass(P, 'ub', [(0, 1.5), ('f', 1), ('o', 1.5)], 36, 50, v=.58),
                 arp(P, 'marac', [0, 2, 4, 2], 60, 79, step=.5, v=.3)),
        drums=grid(P, [('shaker', 'o-o-o-o-', .5, .42, 60, {}), ('tom', '...o..o.', .5, .45, 55, {}), ('clap', '..o...o.', .5, .4, 60, {})]),
        extra=lambda P, S: P.n('waves', P.bar(1), 60, (S['stop'] - 1) * 4 + 4, .55),
        night=['flute', 'mar', 'nyl', 'gtr', 'ub', 'kal', 'waves', 'marac'])
    form(P, M); return P

PIECES = dict(frost=frost, storm=storm, isles=isles, bright=bright)
if __name__ == '__main__':
    make(PIECES, sys.argv)
