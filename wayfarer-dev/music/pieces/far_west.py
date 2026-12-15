"""Wayfarer: the Far Lands most like the Red Reach, and the Makers' ground. The Horse Plains (A major at a gallop), the
Sand Kingdoms (E Phrygian dominant, pan pipes and a frame drum), the Canyon Frontier (G Mixolydian, a lonesome
harmonica), the Machine Wastes (F sharp minor over clockwork), the Thousand Markets (A Mixolydian, a busy street band)
and the Makers' ground (E major, slow and wondering, the Call on horns as on the title)."""
import sys; sys.path.insert(0, '/home/claude/music/pieces'); sys.path.insert(0, '/home/claude/music')
from farlib import *

def plains():
    P = Piece('Wayfarer - The Horse Plains', bpm=112, meter=(4, 4), seed=221)
    P.room = dict(rt60=2.3, hf_rt60=1.0, predelay=.025, size=1.3)
    P.part('fiddle', 'fiddle', .15, -21, rev=.3); P.part('harm', 'harmonica', -.2, -22, rev=.3); P.part('vln', 'violins', -.3, -24, rev=.34)
    P.part('horns', 'horns', -.25, -22, rev=.42); P.part('vla', 'violas', .25, -27, rev=.34); P.part('pad', 'violas', -.1, -30, rev=.38)
    P.part('gtr', 'guitar', .4, -26, rev=.2); P.part('ub', 'upright', .3, -25, rev=.2); P.part('hooves', 'block', .45, -31, rev=.2)
    P.part('frame', 'frame', -.1, -29, rev=.25); P.part('wind', 'wind', 0, -36, rev=.1)
    M = dict(
        A="A4/1 F#5/1.5 E5/1.5 | D5/1 F#5/1 A5/1 F#5/1 | E5/1.5 C#5/.5 A4/2 | B4/1 E5/1 G#5/2 | "
          "A4/1 F#5/1.5 E5/1.5 | C#5/1 F#5/1 A5/1 C#6/1 | A5/1 F#5/1 G#5/1 E5/1 | A5/3 r/1",
        PA=[('A6', 4), ('D', 4), ('A', 4), ('E', 4), ('A6', 4), ('F#m', 4), ('D', 2), ('E', 2), ('A', 4)],
        B="A4/2 F#4/2 | E4/2 A4/2 | D5/2 B4/2 | G#4/4 | F#4/1 A4/1 D5/2 | E5/2 C#5/2 | D5/2 B4/2 | D5/2 r/2",
        PB=[('D', 4), ('A/C#', 4), ('Bm', 4), ('E', 4), ('D', 4), ('C#m', 4), ('Bm', 2), ('E', 2), ('E7', 4)],
        pick=("E4/1", 1), lead='fiddle', second='harm', second_oct=0, tutti_second='vln', tutti_oct=0, bpart='horns',
        counter="C#4/4 | D4/4 | C#4/4 | B3/4 | C#4/4 | C#4/4 | D4/2 B3/2 | C#4/3 r/1", counter_part='vla', tutti_counter_part='horns',
        call="E4/1 A4/1 F#5/1.5 E5/.5 | E5/3 r/1", call_part='fiddle',
        acc=both(strum(P, 'gtr', [(0, .5, 1.0), (.75, .25, .6), (1, .5, .8), (2, .5, 1.0), (2.75, .25, .6), (3, .5, .8)], 52, 69, n=4, v=.4),
                 bass(P, 'ub', [(0, 1), ('f', 1), (0, 1), ('f', 1)], 33, 47, v=.55), pad(P, 'pad', 55, 69, n=3, v=.3)),
        drums=grid(P, [('hooves', 'x.oox.oox.oox.oo', .25, .4, 60, {}), ('frame', 'x...o...', .5, .5, 60, {})]),
        extra=lambda P, S: P.n('wind', P.bar(1), 60, (S['stop'] - 1) * 4 + 4, .55),
        night=['fiddle', 'harm', 'vln', 'horns', 'vla', 'pad', 'ub', 'wind'])
    form(P, M); return P

def sands():
    P = Piece('Wayfarer - The Sand Kingdoms', bpm=92, meter=(4, 4), seed=222)
    P.room = dict(rt60=2.4, hf_rt60=1.0, predelay=.03, size=1.2)
    P.part('pan', 'panflute', .1, -21, rev=.34); P.part('oud', 'nylon', -.25, -22, rev=.25); P.part('women', 'choir_f', 0, -23, rev=.45)
    P.part('vla', 'violas', .3, -27, rev=.35); P.part('pad', 'violins', -.2, -30, rev=.4); P.part('nyl', 'nylon', .4, -27, rev=.22)
    P.part('vc', 'cellos', .3, -26, rev=.32); P.part('frame', 'frame', -.1, -25, rev=.25); P.part('shaker', 'shaker', .45, -33, rev=.15)
    P.part('wind', 'wind', 0, -36, rev=.1)
    IP = [('E', 2), ('Am/E', 1.5), ('E', 4.5)]
    M = dict(
        A="E5/1 C6/2 B5/1 | A5/1 G#5/.5 F5/.5 A5/1 C6/1 | G#5/1 B5/1 E5/2 | F5/1 D5/1 A4/2 | E5/1 C6/2 B5/1 | A5/1 C6/1 E6/1 C6/1 | D5/1 F5/1 A5/1 G#5/1 | E5/3 r/1",
        PA=[('E', 1), ('Am/E', 2), ('E', 1), ('F5', 4), ('E', 4), ('Dm', 4), ('E', 1), ('Am/E', 2), ('E', 1), ('Am', 4), ('Dm', 2), ('F', 1), ('E', 1), ('E', 4)],
        B="E5/2 A5/2 | F5/2 D5/2 | G#5/2 B5/2 | C6/2 A5/2 | A5/2 C6/2 | B5/2 G#5/2 | F5/2 E5/2 | B4/2 r/2",
        PB=[('Am', 4), ('Dm', 4), ('E', 4), ('Am', 4), ('F', 4), ('E', 4), ('Dm', 2), ('E', 2), ('E', 4)],
        pick=("B4/1", 1), lead='pan', second='oud', second_oct=0, tutti_second='oud', tutti_oct=0, bpart='women',
        counter="G#4/1 A4/2 G#4/1 | C5/4 | G#4/4 | A4/4 | G#4/1 A4/2 G#4/1 | A4/4 | A4/3 G#4/1 | G#4/4", counter_part='vla',
        call="B4/1 E5/1 C6/1.5 B5/.5 | B5/3 r/1", call_part='pan', intro_prog=IP, close_prog=IP + [('E', 8)],
        acc=both(arp(P, 'nyl', [0, 2, 1, 2, 0, 2, 1, 2], 52, 71, step=.5, v=.38), bass(P, 'vc', [(0, 4)], 40, 52, v=.45), pad(P, 'pad', 57, 72, n=3, v=.28)),
        drums=grid(P, [('frame', 'xo.ox.o.', .5, .55, 60, {}), ('shaker', '.o.o.o.o', .5, .38, 60, {})]),
        extra=lambda P, S: P.n('wind', P.bar(1), 60, (S['stop'] - 1) * 4 + 4, .6),
        night=['pan', 'oud', 'women', 'vla', 'pad', 'nyl', 'vc', 'wind'])
    form(P, M); return P

def canyon():
    P = Piece('Wayfarer - The Canyon Frontier', bpm=80, meter=(4, 4), seed=223)
    P.room = dict(rt60=2.6, hf_rt60=1.2, predelay=.05, size=1.5)
    P.part('harm', 'harmonica', .1, -21, rev=.32); P.part('fiddle', 'fiddle', -.25, -22, rev=.32); P.part('vc', 'cellos', .3, -26, rev=.32)
    P.part('nyl', 'nylon', -.35, -24, rev=.25); P.part('ub', 'upright', .3, -26, rev=.22); P.part('pad', 'violins', -.15, -30, rev=.4)
    P.part('clop', 'block', .45, -32, rev=.25); P.part('wind', 'wind', 0, -34, rev=.1)
    M = dict(
        A="G4/1 E5/1.5 D5/1.5 | C5/1 F5/1 A5/2 | G5/1.5 E5/.5 C5/2 | D5/1 B4/1 G4/2 | G4/1 E5/1.5 D5/1.5 | F5/1 A5/1 C6/1 A5/1 | E5/1 G5/1 F5/1 D5/1 | D5/1 B4/1 G4/1 r/1",
        PA=[('G6', 4), ('F', 4), ('C', 4), ('G', 4), ('G6', 4), ('F', 4), ('C', 2), ('Dm', 2), ('G', 4)],
        B="B4/2 E5/1 G5/1 | A5/2 E5/2 | G5/1.5 E5/.5 C5/2 | D5/4 | B4/2 E5/1 G5/1 | C6/2 A5/2 | A5/2 G5/2 | F#5/2 r/2",
        PB=[('Em', 4), ('Am', 4), ('C', 4), ('G', 4), ('Em', 4), ('Am', 4), ('F', 2), ('C', 2), ('D', 4)],
        pick=("D4/1", 1), lead='harm', second='fiddle', second_oct=0, tutti_oct=0, bpart='fiddle',
        counter="B2/4 | A2/4 | G2/4 | B2/4 | B2/4 | C3/4 | C3/2 D3/2 | B2/4", counter_part='vc',
        call="D4/1 G4/1 E5/1.5 D5/.5 | D5/3 r/1", call_part='harm',
        acc=both(arp(P, 'nyl', [0, 3, 1, 3, 0, 3, 1, 3], 50, 72, step=.5, v=.4), bass(P, 'ub', [(0, 2), ('f', 2)], 36, 50, v=.55), pad(P, 'pad', 55, 70, n=3, v=.26)),
        drums=grid(P, [('clop', 'x.o.x.o.', .5, .45, 60, {})]),
        extra=lambda P, S: P.n('wind', P.bar(1), 60, (S['stop'] - 1) * 4 + 4, .7),
        night=['harm', 'fiddle', 'vc', 'nyl', 'ub', 'pad', 'wind'])
    form(P, M); return P

def machine():
    P = Piece('Wayfarer - The Machine Wastes', bpm=116, meter=(4, 4), seed=224)
    P.room = dict(rt60=1.9, hf_rt60=.8, predelay=.02, size=1.1)
    P.part('lowwh', 'lowwhistle', .1, -21, rev=.32); P.part('vln', 'violins', -.25, -22, rev=.35); P.part('horns', 'horns', -.2, -23, rev=.4)
    P.part('vc', 'cellos', .3, -25, rev=.3); P.part('cb', 'basses', .35, -27, rev=.28); P.part('mar', 'marimba', -.35, -26, rev=.2)
    P.part('kal', 'kalimba', .35, -29, rev=.3); P.part('tick', 'block', .45, -32, rev=.2); P.part('anvil', 'anvil', -.4, -31, rev=.35)
    P.part('glock', 'glock', -.15, -32, rev=.35)
    IP = [('F#m', 2), ('Bm/F#', 1.5), ('F#m', 4.5)]
    M = dict(
        A="F#4/1 D5/2 C#5/1 | B4/1 G#4/1 E4/1 G#4/1 | A4/1.5 F#4/.5 D4/1 F#4/1 | G#4/2 C#4/2 | F#4/1 D5/2 C#5/1 | C#5/1 E5/1 A5/1 E5/1 | D5/1 B4/1 C#5/1 G#4/1 | F#4/3 r/1",
        PA=[('F#m', 1), ('Bm/F#', 2), ('F#m', 1), ('E', 4), ('D', 4), ('C#', 4), ('F#m', 1), ('Bm/F#', 2), ('F#m', 1), ('A', 4), ('Bm', 2), ('C#', 2), ('F#m', 4)],
        B="F#5/2 A5/2 | G#5/2 B5/2 | C#6/2 G#5/2 | A5/4 | F#5/1 A5/1 D6/2 | E6/2 B5/2 | D6/2 C#6/2 | B5/2 r/2",
        PB=[('D', 4), ('E', 4), ('C#m', 4), ('F#m', 4), ('D', 4), ('E', 4), ('Bm', 2), ('C#', 2), ('C#7', 4)],
        pick=("C#4/1", 1), lead='lowwh', second='vln', second_oct=0, tutti_oct=1, bpart='horns', b_oct=-1,
        counter="A3/4 | B3/4 | A3/4 | G#3/4 | A3/4 | A3/4 | B3/2 G#3/2 | A3/4", counter_part='vc',
        sparkle="F#5/4 | B5/4 | A5/4 | G#5/4 | F#5/4 | C#6/4 | B5/2 C#6/2 | C#6/4", sparkle_part='glock',
        call="C#4/1 F#4/1 D5/1.5 C#5/.5 | C#5/3 r/1", call_part='lowwh', intro_prog=IP, close_prog=IP + [('F#m', 8)],
        acc=both(arp(P, 'mar', [0, 2, 1, 2, 0, 2, 1, 3], 54, 78, step=.25, v=.36), bass(P, 'cb', [(0, .5), (0, .5), ('o', .5), (0, .5)], 30, 42, v=.5),
                 arp(P, 'kal', [2, None, 1, None], 66, 86, step=.5, v=.3), bass(P, 'anvil', [(None, 2), (0, .5), (None, 1.5)], 73, 85, v=.42)),
        drums=grid(P, [('tick', 'x-o-x-o-x-o-x-o-', .25, .32, 60, {})]),
        night=['lowwh', 'vln', 'horns', 'vc', 'cb', 'mar', 'kal', 'glock'])
    form(P, M); return P

def market():
    P = Piece('Wayfarer - The Thousand Markets', bpm=124, meter=(4, 4), seed=225)
    P.room = dict(rt60=1.5, hf_rt60=.75, predelay=.012, size=.9)
    P.part('acc', 'accordion', .1, -21, rev=.2); P.part('mando', 'mandolin', -.25, -22, rev=.22); P.part('fiddle', 'fiddle', .3, -22, rev=.25)
    P.part('whistle', 'whistle', -.15, -24, rev=.28); P.part('accch', 'accchords', -.05, -28, rev=.2); P.part('gtr', 'guitar', .4, -27, rev=.2)
    P.part('ub', 'upright', .3, -26, rev=.2); P.part('clap', 'clap', .2, -31, rev=.25); P.part('shaker', 'shaker', .45, -33, rev=.15)
    P.part('tom', 'tom', -.2, -29, rev=.2)
    M = dict(
        A="A4/1 F#5/1 E5/1 C#5/1 | D5/1 B4/1 G4/1 B4/1 | A4/1 D5/1 F#5/1 A5/1 | E5/2 C#5/1 E5/1 | A4/1 F#5/1 E5/1 C#5/1 | B4/1 D5/1 G5/1 B5/1 | A5/1 F#5/1 G5/1 E5/1 | A4/3 r/1",
        PA=[('A6', 4), ('G', 4), ('D', 4), ('A', 4), ('A6', 4), ('G', 4), ('D', 2), ('Em', 2), ('A', 4)],
        B="C#5/1 F#5/1 A5/1 F#5/1 | D5/1 F#5/1 A5/2 | B5/1 G5/1 D5/2 | C#5/1 E5/1 A5/2 | A5/1 C#6/1 A5/1 F#5/1 | F#5/1 A5/1 D6/2 | B5/1 G5/1 A5/1 F#5/1 | E5/1 B4/1 G#4/1 r/1",
        PB=[('F#m', 4), ('D', 4), ('G', 4), ('A', 4), ('F#m', 4), ('D', 4), ('G', 2), ('D', 2), ('E', 4)],
        pick=("E4/1", 1), lead='acc', second='mando', second_oct=0, tutti_second='mando', tutti_oct=0, bpart='fiddle',
        counter="C#6/2 E6/2 | D6/2 B5/2 | D6/2 F#6/2 | E6/4 | C#6/2 E6/2 | D6/2 B5/2 | D6/2 E6/2 | C#6/3 r/1", counter_part='whistle',
        call="E5/1 A5/1 F#6/1.5 E6/.5 | E6/3 r/1", call_part='whistle',
        acc=both(strum(P, 'accch', [(1, .4, 1.0), (3, .4, 1.0)], 53, 67, n=3, v=.42), strum(P, 'gtr', [(.5, .25, .7), (1.5, .25, .7), (2.5, .25, .7), (3.5, .25, .7)], 52, 69, n=4, v=.36),
                 bass(P, 'ub', [(0, 1), ('f', 1), (0, 1), ('f', 1)], 33, 47, v=.55)),
        drums=grid(P, [('clap', '..o...o.', .5, .45, 60, {}), ('shaker', 'o-o-o-o-', .5, .4, 60, {}), ('tom', 'x..x..x.', .5, .45, 57, {})]),
        night=['acc', 'mando', 'fiddle', 'whistle', 'accch', 'ub'])
    form(P, M); return P

def makers():
    P = Piece("Wayfarer - The Makers' Ground", bpm=66, meter=(4, 4), seed=226)
    P.room = dict(rt60=3.3, hf_rt60=1.4, predelay=.04, size=1.5)
    P.part('horns', 'horns', -.2, -21, rev=.45); P.part('vln', 'violins', -.3, -22, rev=.42); P.part('vla', 'violas', .25, -27, rev=.4)
    P.part('choir', 'choir_f', 0, -23, rev=.5); P.part('chpad', 'choir_mu', 0, -28, rev=.5); P.part('harp', 'harp', -.4, -25, rev=.4)
    P.part('glass', 'glass', 0, -29, rev=.5); P.part('cel', 'celesta', .35, -30, rev=.5); P.part('vc', 'cellos', .3, -26, rev=.36)
    P.part('cb', 'basses', .35, -29, rev=.34); P.part('timp', 'timpani', -.15, -28, rev=.38); P.part('cym', 'cymbal', .25, -31, rev=.4)
    P.part('gong', 'gong', 0, -31, rev=.5)
    def extra(P, S):
        B = P.bar
        P.n('cym', B(S['A3'] - 1, 3), 60, 2, .55, art='swell'); P.n('timp', B(S['A3'] - 1, 3), 'B1', 2, .45, art='roll'); P.n('timp', B(S['A3']), 'E2', 2, .55)
        P.n('gong', B(S['end'] + 2), 'E3', 8, .4)
    M = dict(
        A="E5/2 C#6/1.5 B5/.5 | A5/2 E5/2 | G#5/1.5 E5/.5 C#5/2 | D#5/2 F#5/2 | E5/2 C#6/1.5 B5/.5 | C6/2 G5/2 | D6/1 A5/1 F#5/2 | G#5/3 r/1",
        PA=[('E6', 4), ('A', 4), ('C#m', 4), ('B', 4), ('E6', 4), ('C', 4), ('D', 4), ('E', 4)],
        B="E5/2 G5/2 | G5/2 D5/2 | C6/2 A5/2 | A5/4 | G5/2 E5/2 | B5/2 D6/2 | D6/2 A5/2 | F#5/2 r/2",
        PB=[('C', 4), ('G', 4), ('Am', 4), ('F', 4), ('C', 4), ('G', 4), ('D', 4), ('B', 4)],
        pick=("B4/1", 1), lead='horns', oct=-1, second='vln', second_oct=0, tutti_oct=0, bpart='choir', b_oct=-1,
        counter="G#4/4 | A4/4 | G#4/4 | F#4/4 | G#4/4 | G4/4 | F#4/4 | G#4/4", counter_part='vla',
        choir='chpad', choir_range=(48, 64),
        sparkle="B6/4 | C#7/4 | G#6/4 | F#6/4 | B6/4 | C7/4 | A6/4 | B6/4", sparkle_part='cel',
        call="B3/1 E4/1 C#5/1.5 B4/.5 | B4/3 r/1", call_part='horns',
        acc=both(arp(P, 'harp', [0, 2, 4, 5, 4, 2, 1, 2], 47, 78, step=.5, v=.38), pad(P, 'glass', 56, 71, n=3, v=.3),
                 bass(P, 'vc', [(0, 4)], 40, 52, v=.42), bass(P, 'cb', [(0, 4)], 28, 40, v=.4)),
        extra=extra, night=['horns', 'vln', 'vla', 'choir', 'chpad', 'harp', 'glass', 'cel', 'vc', 'cb', 'gong'])
    form(P, M); return P

PIECES = dict(plains=plains, sands=sands, canyon=canyon, machine=machine, market=market, makers=makers)
if __name__ == '__main__':
    make(PIECES, sys.argv)
