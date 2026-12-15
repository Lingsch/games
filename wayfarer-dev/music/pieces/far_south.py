"""Wayfarer: the Far Lands most like the Thornwild. The Deep Jungle (D Dorian over log drums and a three-against-four
marimba), the River Empires (a flowing F major waltz), the Fen Country (a slow G minor march with a lament bass in the
middle) and the Honey Kingdoms (a busy G major dance, buzzing kalimba)."""
import sys; sys.path.insert(0, '/home/claude/music/pieces'); sys.path.insert(0, '/home/claude/music')
from farlib import *

def jungle():
    P = Piece('Wayfarer - The Deep Jungle', bpm=104, meter=(4, 4), seed=231)
    P.room = dict(rt60=2.0, hf_rt60=.9, predelay=.02, size=1.1)
    P.part('oca', 'ocarina', .1, -21, rev=.3); P.part('pan', 'panflute', -.2, -22, rev=.3); P.part('men', 'choir_mo', 0, -22, rev=.38)
    P.part('hum', 'hum_f', .2, -27, rev=.42); P.part('marhi', 'marimba', .3, -25, rev=.2); P.part('marlo', 'marimba', -.25, -25, rev=.2)
    P.part('log', 'logdrum', -.15, -26, rev=.18); P.part('kal', 'kalimba', .4, -30, rev=.3); P.part('shaker', 'shaker', .5, -34, rev=.15)
    P.part('tom', 'tom', -.3, -29, rev=.2); P.part('rain', 'rainstick', .2, -32, rev=.3); P.part('river', 'waves', 0, -37, rev=.1)
    IP = [('Dm', 2), ('G/D', 1.5), ('Dm', 4.5)]
    def extra(P, S):
        B = P.bar
        P.n('river', B(1), 60, (S['stop'] - 1) * 4 + 4, .6)
        for s in ('intro', 'B', 'end'): P.n('rain', B(S[s]), 60, 5, .55)
    M = dict(
        A="D5/1 B5/2 A5/1 | G5/1 E5/1 C5/1 E5/1 | F5/1.5 D5/.5 A4/2 | C5/1 E5/1 A5/2 | D5/1 B5/2 A5/1 | A5/1 C6/1 F5/1 A5/1 | B5/1 G5/1 A5/1 E5/1 | D5/3 r/1",
        PA=[('Dm', 1), ('G/D', 2), ('Dm', 1), ('C', 4), ('Dm', 4), ('Am', 4), ('Dm', 1), ('G/D', 2), ('Dm', 1), ('F', 4), ('G', 2), ('Am', 2), ('Dm', 4)],
        B="A4/1 A4/1 D5/2 | C5/1 C5/1 G4/2 | A4/1 A4/1 D5/1 F5/1 | E5/4 | F5/1 F5/1 C5/2 | D5/1 D5/1 B4/2 | C5/1 E5/1 A4/2 | C#5/2 r/2",
        PB=[('Dm', 4), ('C', 4), ('Dm', 4), ('C', 4), ('F', 4), ('G', 4), ('Am', 4), ('A', 4)],
        pick=("A4/1", 1), lead='oca', second='pan', second_oct=0, tutti_oct=0, bpart='men', b_oct=-1,
        counter="F4/1 G4/2 F4/1 | E4/4 | F4/4 | E4/4 | F4/1 G4/2 F4/1 | F4/4 | D4/2 C4/2 | D4/4", counter_part='hum',
        call="A4/1 D5/1 B5/1.5 A5/.5 | A5/3 r/1", call_part='oca', intro_prog=IP, close_prog=IP + [('Dm', 8)],
        acc=both(arp(P, 'marhi', [0, 2, 4], 50, 74, step=.75, v=.4), bass(P, 'marlo', [(0, 1.5), ('f', 1), (0, 1.5)], 38, 52, v=.5),
                 bass(P, 'log', [(0, .5), (None, .25), ('f', .25), (None, .5), (0, .5), ('f', .5), (None, .5), (0, .5), (None, .5)], 50, 64, v=.5),
                 arp(P, 'kal', [4, None, 3, None, 5, None, 3, None], 62, 86, step=.5, v=.28), bass(P, 'tom', [(0, 1.5), (0, 1.5), (0, 1)], 38, 50, v=.45)),
        drums=grid(P, [('shaker', 'o-o-o-o-o-o-o-o-', .25, .3, 60, {})]),
        extra=extra, night=['oca', 'pan', 'men', 'hum', 'marhi', 'marlo', 'kal', 'rain', 'river'])
    form(P, M); return P

def river():
    P = Piece('Wayfarer - The River Empires', bpm=92, meter=(3, 4), seed=232)
    P.room = dict(rt60=2.5, hf_rt60=1.1, predelay=.025, size=1.3)
    P.part('flute', 'flute', .1, -21, rev=.32); P.part('vln', 'violins', -.3, -22, rev=.36); P.part('horns', 'horns', -.2, -23, rev=.42)
    P.part('vla', 'violas', .25, -27, rev=.34); P.part('choir', 'choir_f', 0, -27, rev=.45); P.part('harp', 'harp', -.4, -23, rev=.34)
    P.part('mar', 'marimba', .4, -29, rev=.25); P.part('vc', 'cellos', .3, -26, rev=.32); P.part('cb', 'basses', .35, -29, rev=.3)
    P.part('river', 'waves', 0, -36, rev=.1)
    def extra(P, S):
        P.n('river', P.bar(1), 60, (S['stop'] - 1) * 3 + 3, .6)
        P.arp('mar', P.bar(S['B']), [('Dm', 3), ('Gm', 3), ('C7', 3), ('F', 3), ('Dm', 3), ('Bb', 3), ('Gm', 2), ('C', 1), ('C7', 3)], [0, 2, 4, 2, 4, 2], 62, 84, step=.5, v=.3)
    M = dict(
        A="F5/1 D6/1.5 C6/.5 | Bb5/1 F5/1 D5/1 | C6/1.5 A5/.5 F5/1 | G5/2 E5/1 | F5/1 D6/1.5 C6/.5 | F5/1 A5/1 D6/1 | D6/1 Bb5/1 E5/1 | F5/2 r/1",
        PA=[('F6', 3), ('Bb', 3), ('F', 3), ('C', 3), ('F6', 3), ('Dm', 3), ('Bb', 2), ('C7', 1), ('F', 3)],
        B="A5/2 F5/1 | Bb5/2 G5/1 | C6/1 Bb5/1 G5/1 | A5/3 | D6/2 A5/1 | F5/1 Bb5/1 D6/1 | G5/2 E5/1 | C6/2 r/1",
        PB=[('Dm', 3), ('Gm', 3), ('C7', 3), ('F', 3), ('Dm', 3), ('Bb', 3), ('Gm', 2), ('C', 1), ('C7', 3)],
        pick=("C5/1", 1), lead='flute', second='vln', second_oct=0, tutti_oct=0, bpart='horns', b_oct=-1,
        counter="A4/3 | Bb4/3 | A4/3 | G4/3 | A4/3 | A4/3 | Bb4/2 G4/1 | A4/2 r/1", counter_part='vla',
        choir='choir', choir_range=(60, 74),
        call="C5/1 F5/1 D6/1 | C6/2 r/1", call_part='flute',
        acc=both(arp(P, 'harp', [0, 2, 4, 5, 4, 2], 53, 84, step=.5, v=.42), bass(P, 'vc', [(0, 3)], 41, 53, v=.45), bass(P, 'cb', [(0, 3)], 29, 41, v=.4)),
        extra=extra, night=['flute', 'vln', 'horns', 'vla', 'choir', 'harp', 'mar', 'vc', 'cb', 'river'])
    form(P, M); return P

def fen():
    P = Piece('Wayfarer - The Fen Country', bpm=68, meter=(4, 4), seed=233)
    P.room = dict(rt60=2.4, hf_rt60=.9, predelay=.03, size=1.2)
    P.part('acc', 'accordion', .1, -21, rev=.28); P.part('lowwh', 'lowwhistle', -.2, -22, rev=.35); P.part('fiddle', 'fiddle', .3, -22, rev=.3)
    P.part('vc', 'cellos', .3, -25, rev=.32); P.part('cb', 'basses', .35, -28, rev=.3); P.part('accch', 'accchords', -.1, -28, rev=.25)
    P.part('hum', 'hum_m', 0, -27, rev=.42); P.part('frog', 'block', .45, -33, rev=.3); P.part('bodhran', 'bodhran', -.1, -29, rev=.25)
    P.part('rain', 'rainstick', -.3, -33, rev=.35); P.part('water', 'waves', 0, -39, rev=.1)
    IP = [('Gm', 2), ('Cm/G', 1.5), ('Gm', 4.5)]
    def extra(P, S):
        B = P.bar
        P.n('water', B(1), 60, (S['stop'] - 1) * 4 + 4, .55)
        for s in ('intro', 'A2', 'A3'): P.n('rain', B(S[s]), 60, 5, .5)
    M = dict(
        A="G4/1 Eb5/2 D5/1 | C5/1 A4/1 F4/1 A4/1 | Bb4/1.5 G4/.5 Eb4/2 | F#4/2 A4/2 | G4/1 Eb5/2 D5/1 | D5/1 F5/1 Bb4/2 | Eb5/1 C5/1 A4/1 F#4/1 | G4/3 r/1",
        PA=[('Gm', 1), ('Cm/G', 2), ('Gm', 1), ('F', 4), ('Eb', 4), ('D', 4), ('Gm', 1), ('Cm/G', 2), ('Gm', 1), ('Bb', 4), ('Cm', 2), ('D', 2), ('Gm', 4)],
        B="D5/2 Bb4/2 | A4/2 D5/2 | C5/2 A4/2 | G4/2 C5/2 | Bb4/2 G4/2 | A4/2 F#4/2 | G4/2 F#4/2 | C5/2 r/2",
        PB=[('Gm', 4), ('D/F#', 4), ('F', 4), ('C/E', 4), ('Eb', 4), ('D', 4), ('Cm', 2), ('D', 2), ('D7', 4)],
        pick=("D4/1", 1), lead='acc', second='lowwh', second_oct=0, tutti_second='lowwh', tutti_oct=1, bpart='fiddle',
        counter="Bb2/1 C3/2 Bb2/1 | A2/4 | G2/4 | F#2/4 | Bb2/1 C3/2 Bb2/1 | Bb2/4 | C3/2 A2/2 | Bb2/4", counter_part='vc',
        choir='hum', choir_range=(46, 60),
        call="D4/1 G4/1 Eb5/1.5 D5/.5 | D5/3 r/1", call_part='lowwh', intro_prog=IP, close_prog=IP + [('Gm', 8)],
        acc=both(strum(P, 'accch', [(1, .6, 1.0), (3, .6, .9)], 50, 64, n=3, v=.4), bass(P, 'cb', [(0, 4)], 26, 38, v=.45)),
        drums=grid(P, [('bodhran', 'x...o...', .5, .45, 60, {}), ('frog', '.o...o.o', .5, .35, 60, {})]),
        extra=extra, night=['acc', 'lowwh', 'fiddle', 'vc', 'cb', 'accch', 'hum', 'rain', 'water'])
    form(P, M); return P

def hive():
    P = Piece('Wayfarer - The Honey Kingdoms', bpm=132, meter=(4, 4), seed=234)
    P.room = dict(rt60=1.6, hf_rt60=.8, predelay=.015, size=.9)
    P.part('whistle', 'whistle', .1, -21, rev=.26); P.part('flute', 'flute', -.2, -23, rev=.28); P.part('mando', 'mandolin', .3, -22, rev=.22)
    P.part('acc', 'accordion', -.1, -25, rev=.22); P.part('kal', 'kalimba', -.4, -28, rev=.28); P.part('mchop', 'mandolin', .4, -29, rev=.2)
    P.part('ub', 'upright', .3, -26, rev=.2); P.part('cel', 'celesta', .2, -30, rev=.35); P.part('shaker', 'shaker', .5, -34, rev=.15)
    P.part('clap', 'clap', .2, -32, rev=.25)
    M = dict(
        A="G5/1 E6/1 D6/.5 B5/.5 G5/1 | E6/.5 D6/.5 C6/1 G5/1 E5/1 | D6/.5 C6/.5 B5/1 D6/1 G6/1 | F#6/1 E6/.5 D6/.5 A5/2 | "
          "G5/1 E6/1 D6/.5 B5/.5 G5/1 | B5/.5 C6/.5 B5/1 G5/1 E5/1 | C6/1 E6/1 D6/1 C6/1 | B5/1 G5/2 r/1",
        PA=[('G6', 4), ('C', 4), ('G', 4), ('D', 4), ('G6', 4), ('Em', 4), ('C', 2), ('D7', 2), ('G', 4)],
        B="B4/1 E5/1 G5/1 B5/1 | C6/2 G5/2 | A5/1 F#5/1 D5/1 A5/1 | D#5/2 F#5/2 | E5/1 G5/1 B5/1 E6/1 | E6/2 C6/2 | C6/1 A5/1 F#5/1 A5/1 | C6/2 r/2",
        PB=[('Em', 4), ('C', 4), ('D', 4), ('B7', 4), ('Em', 4), ('C', 4), ('Am', 2), ('D', 2), ('D7', 4)],
        pick=("D5/1", 1), lead='whistle', second='flute', second_oct=0, tutti_oct=0, bpart='mando',
        counter="B4/4 | C5/4 | D5/4 | A4/4 | B4/4 | G4/4 | C5/2 A4/2 | B4/4", counter_part='acc',
        sparkle="D7/1 B6/1 G6/1 B6/1 | E7/1 C7/1 G6/1 C7/1 | D7/1 B6/1 G6/1 B6/1 | F#6/1 A6/1 D7/1 A6/1 | D7/1 B6/1 G6/1 B6/1 | E7/1 B6/1 G6/1 B6/1 | E7/1 C7/1 F#6/1 A6/1 | G6/4",
        sparkle_part='cel',
        call="D5/1 G5/1 E6/1.5 D6/.5 | D6/3 r/1", call_part='whistle',
        acc=both(arp(P, 'kal', [0, 1, 2, 3, 2, 1], 67, 91, step=.25, v=.26), strum(P, 'mchop', [(.5, .2, .8), (1.5, .2, .8), (2.5, .2, .8), (3.5, .2, .8)], 55, 74, n=3, v=.36),
                 bass(P, 'ub', [(0, 1), ('f', 1), (0, 1), ('f', 1)], 36, 50, v=.55)),
        drums=grid(P, [('shaker', 'o-o-o-o-o-o-o-o-', .25, .3, 60, {}), ('clap', '..o...o.', .5, .42, 60, {})]),
        night=['whistle', 'flute', 'mando', 'acc', 'kal', 'ub', 'cel'])
    form(P, M); return P

PIECES = dict(jungle=jungle, river=river, fen=fen, hive=hive)
if __name__ == '__main__':
    make(PIECES, sys.argv)
