"""Wayfarer: the Far Lands most like the Vale. The Golden Shires (a harvest dance), the Elder Woods (old and slow, with
the Lydian's raised fourth), the Sky Reaches (airy, in E), the Dreaming (a music box in B flat) and the Fallen Empire
(a processional in C minor, the Call with its flat sixth)."""
import sys; sys.path.insert(0, '/home/claude/music/pieces'); sys.path.insert(0, '/home/claude/music')
from farlib import *

def shire():
    P = Piece('Wayfarer - The Golden Shires', bpm=116, meter=(4, 4), seed=201)
    P.room = dict(rt60=1.6, hf_rt60=.8, predelay=.015, size=.9)
    P.part('acc', 'accordion', .1, -21, rev=.22); P.part('whistle', 'whistle', -.15, -22, rev=.28); P.part('fiddle', 'fiddle', .3, -23, rev=.25)
    P.part('mando', 'mandolin', -.35, -28, rev=.2, swing=.56); P.part('accch', 'accchords', -.1, -28, rev=.2, swing=.56)
    P.part('ub', 'upright', .3, -27, rev=.2); P.part('stomp', 'stomp', 0, -29, rev=.2); P.part('clap', 'clap', .2, -32, rev=.25, swing=.56)
    P.part('shaker', 'shaker', .45, -34, rev=.15, swing=.56); P.part('glock', 'glock', -.2, -32, rev=.35)
    M = dict(
        A="F4/1 D5/1 C5/1 A4/.5 C5/.5 | D5/1 F5/1 D5/1 Bb4/1 | C5/1 A4/.5 F4/.5 A4/1 C5/1 | Bb4/1 G4/1 E4/2 | "
          "F4/1 D5/1 C5/1 A4/.5 C5/.5 | D5/1 F5/1 G5/1 F5/.5 D5/.5 | Bb4/1 D5/1 C5/1 E4/1 | F4/3 r/1",
        PA=[('F', 4), ('Bb', 4), ('F', 4), ('C7', 4), ('F', 4), ('Bb', 4), ('Gm', 2), ('C7', 2), ('F', 4)],
        B="F5/1.5 D5/.5 Bb4/1 D5/1 | C5/1.5 A4/.5 F4/1 A4/1 | G4/1 Bb4/1 D5/1 G5/1 | E5/1 C5/1 G4/2 | "
          "F5/1.5 D5/.5 Bb4/1 D5/1 | C#5/1 E5/1 G5/1 E5/1 | F5/1 D5/1 A4/1 D5/1 | E5/1 C5/1 Bb4/1 r/1",
        PB=[('Bb', 4), ('F', 4), ('Gm', 4), ('C', 4), ('Bb', 4), ('A7', 4), ('Dm', 4), ('C7', 4)],
        pick=("C4/1", 1), lead='acc', second='whistle', second_oct=1, tutti_oct=1, bpart='fiddle',
        counter="A4/2 C5/2 | Bb4/2 D5/2 | A4/2 F4/2 | G4/2 E4/2 | A4/2 C5/2 | D5/2 Bb4/2 | Bb4/2 Bb4/1 G4/1 | A4/3 r/1", counter_part='fiddle',
        sparkle="C6/2 A5/2 | D6/2 F6/2 | C6/2 A5/2 | G5/2 E6/2 | C6/2 A5/2 | D6/2 F6/2 | D6/2 E6/2 | F6/2 r/2", sparkle_part='glock',
        call="C5/1 F5/1 D6/1.5 C6/.5 | C6/2 r/2", call_part='whistle',
        acc=both(bass(P, 'ub', [(0, 2), ('f', 2)], 36, 50, v=.6), strum(P, 'accch', [(1, .5, 1.0), (3, .5, 1.0)], 53, 67, n=3, v=.45),
                 strum(P, 'mando', [(1, .3, .9), (3, .3, .9)], 55, 74, n=4, v=.38)),
        drums=grid(P, [('stomp', 'x...o...', .5, .55, 60, {}), ('clap', '..o...o.', .5, .5, 60, {}), ('shaker', 'o-o-o-o-', .5, .4, 60, {})]),
        night=['acc', 'whistle', 'fiddle', 'ub', 'accch', 'glock'])
    form(P, M); return P

def elder():
    P = Piece('Wayfarer - The Elder Woods', bpm=72, meter=(3, 4), seed=202)
    P.room = dict(rt60=2.8, hf_rt60=1.2, predelay=.03, size=1.3)
    P.part('lowwh', 'lowwhistle', .1, -21, rev=.35); P.part('flute', 'flute', -.2, -23, rev=.35); P.part('vln', 'violins', -.25, -22, rev=.38)
    P.part('vla', 'violas', .25, -26, rev=.35); P.part('harp', 'harp', -.4, -24, rev=.35); P.part('vc', 'cellos', .3, -26, rev=.32)
    P.part('cb', 'basses', .35, -29, rev=.3); P.part('hum', 'hum_f', 0, -27, rev=.45); P.part('cel', 'celesta', -.15, -30, rev=.45)
    P.part('wind', 'wind', 0, -36, rev=.1)
    M = dict(
        A="C5/1 A5/1.5 G5/.5 | F#5/1 E5/1 D5/1 | D5/1.5 B4/.5 A4/1 | G4/2 E4/1 | C5/1 A5/1.5 G5/.5 | F#5/1 A5/1 D6/1 | C6/1 B5/.5 A5/.5 F#5/1 | G5/2 r/1",
        PA=[('C6', 3), ('D/C', 3), ('Bm7', 3), ('Em', 3), ('C6', 3), ('D/C', 3), ('Am7', 2), ('D', 1), ('G', 3)],
        B="B4/1 E5/1 G5/1 | E5/1.5 D5/.5 C5/1 | D5/1 F#5/1 A5/1 | B5/2 F#5/1 | G5/1 E5/1 B4/1 | C5/1 E5/1 G5/1 | A5/1 G5/1 F#5/1 | G5/2 r/1",
        PB=[('Em', 3), ('C', 3), ('D', 3), ('Bm', 3), ('Em', 3), ('C', 3), ('Am7', 2), ('D', 1), ('G', 3)],
        pick=("G4/1", 1), lead='lowwh', second='flute', second_oct=0, tutti_second='vln', tutti_oct=0, bpart='vln',
        counter="E4/3 | F#4/3 | F#4/1.5 D4/1.5 | E4/1.5 G4/1.5 | E4/1.5 G4/1.5 | A4/1.5 F#4/1.5 | E4/2 F#4/1 | G4/2 r/1", counter_part='vla',
        tutti_counter_part='flute', tutti_counter_oct=1,
        choir='hum', choir_range=(55, 69),
        sparkle="G6/3 | F#6/3 | D6/3 | E6/3 | G6/3 | A6/3 | A6/2 F#6/1 | G6/3", sparkle_part='cel',
        call="G4/1 C5/1 A5/1 | G5/2 r/1", call_part='lowwh',
        acc=both(arp(P, 'harp', [0, 2, 4, 5, 4, 2], 48, 79, step=.5, v=.42), bass(P, 'vc', [(0, 3)], 36, 50, v=.45), bass(P, 'cb', [(0, 3)], 28, 40, v=.4)),
        extra=lambda P, S: P.n('wind', P.bar(1), 60, (S['stop'] - 1) * P.bpb + 2, .6),
        night=['lowwh', 'flute', 'vln', 'vla', 'harp', 'vc', 'cb', 'hum', 'cel', 'wind'])
    form(P, M); return P

def sky():
    P = Piece('Wayfarer - The Sky Reaches', bpm=108, meter=(6, 8), seed=203)
    P.room = dict(rt60=3.0, hf_rt60=1.4, predelay=.035, size=1.4)
    P.part('flute', 'flute', .1, -21, rev=.4); P.part('vln', 'violins', -.25, -22, rev=.42); P.part('vla', 'violas', .25, -27, rev=.38)
    P.part('choir', 'choir_f', 0, -23, rev=.5); P.part('harp', 'harp', -.4, -24, rev=.4); P.part('cel', 'celesta', .35, -29, rev=.45)
    P.part('glass', 'glass', 0, -30, rev=.5); P.part('vc', 'cellos', .3, -28, rev=.35); P.part('glock', 'glock', -.2, -31, rev=.45)
    P.part('wind', 'wind', 0, -35, rev=.1)
    def extra(P, S):
        P.n('wind', P.bar(1), 60, (S['stop'] - 1) * P.bpb + 2, .55)
        P.arp('cel', P.bar(S['B']), [('C#m', 3), ('A', 3), ('F#m', 3), ('B', 3), ('C#m', 3), ('A', 3), ('F#m7', 1.5), ('B', 1.5), ('B7', 3)], [5, 4, 3, 4, 5, 6], 64, 88, step=.5, v=.3)
    M = dict(
        A="E5/1.5 C#6/1~ B5/.5 | A5/1 C#6/.5 E6/1 C#6/.5 | G#5/1 B5/.5 E5/1.5 | F#5/1.5 D#5/1 B4/.5 | "
          "E5/1.5 C#6/1~ B5/.5 | G#5/1 C#6/.5 E6/1.5 | C#6/1 B5/.5 A5/.5 F#5/1 | E5/2.5 r/.5",
        PA=[('E6', 3), ('A', 3), ('E', 3), ('B', 3), ('E6', 3), ('C#m', 3), ('A', 1.5), ('B7', 1.5), ('E', 3)],
        B="G#5/1.5 E5/1.5 | A5/1.5 C#6/1.5 | C#6/1 B5/.5 A5/1.5 | B5/3 | G#5/1.5 E5/1.5 | E6/1.5 C#6/1.5 | A5/1.5 F#5/1.5 | D#5/1.5 B4/1 r/.5",
        PB=[('C#m', 3), ('A', 3), ('F#m', 3), ('B', 3), ('C#m', 3), ('A', 3), ('F#m7', 1.5), ('B', 1.5), ('B7', 3)],
        pick=("B4/.5", .5), lead='flute', second='vln', second_oct=0, tutti_oct=-1, bpart='choir',
        counter="G#4/3 | A4/3 | G#4/3 | F#4/3 | G#4/1.5 B4/1.5 | C#5/1.5 G#4/1.5 | A4/1.5 A4/1.5 | G#4/3", counter_part='vla',
        tutti_counter_part='choir', tutti_counter_oct=1,
        sparkle="B6/3 | C#7/3 | B6/3 | F#6/3 | B6/3 | G#6/3 | C#7/1.5 B6/1.5 | B6/3", sparkle_part='glock',
        call="B4/.5 E5/1 C#6/1 B5/.5 | B5/2.5 r/.5", call_part='flute',
        acc=both(arp(P, 'harp', [0, 2, 4, 5, 4, 2], 52, 83, step=.5, v=.4), pad(P, 'glass', 57, 72, n=3, v=.32), bass(P, 'vc', [(0, 3)], 40, 52, v=.4)),
        extra=extra, night=['flute', 'vln', 'vla', 'choir', 'harp', 'cel', 'glass', 'vc', 'glock', 'wind'])
    form(P, M); return P

def dream():
    P = Piece('Wayfarer - The Dreaming', bpm=64, meter=(4, 4), seed=204)
    P.room = dict(rt60=3.4, hf_rt60=1.5, predelay=.04, size=1.4)
    P.part('oca', 'ocarina', .1, -21, rev=.42); P.part('vln', 'violins', -.25, -23, rev=.45); P.part('vla', 'violas', .25, -27, rev=.42)
    P.part('choir', 'choir_fu', 0, -24, rev=.5); P.part('kal', 'kalimba', -.35, -26, rev=.4); P.part('cel', 'celesta', .35, -29, rev=.5)
    P.part('glass', 'glass', 0, -29, rev=.5); P.part('harp', 'harp', -.15, -28, rev=.4); P.part('vc', 'cellos', .3, -28, rev=.38)
    M = dict(
        A="Bb4/2 G5/1.5 F5/.5 | G5/1 Eb5/1 Bb4/2 | C5/1.5 Eb5/.5 G5/2 | F5/2 C5/2 | Bb4/2 G5/1.5 F5/.5 | D5/1 F5/1 Bb5/2 | G5/1 F5/1 Eb5/1 C5/1 | Bb4/3 r/1",
        PA=[('Bb6', 4), ('Eb', 4), ('Cm7', 4), ('F', 4), ('Bb6', 4), ('Gm7', 4), ('Eb', 2), ('F7', 2), ('Bb', 4)],
        B="D5/2 G5/2 | G5/1.5 F5/.5 Eb5/2 | Eb5/2 C5/2 | F#5/2 D5/2 | D5/2 Bb5/2 | G5/2 Eb5/2 | Eb5/2 C5/2 | A4/2 r/2",
        PB=[('Gm', 4), ('Eb', 4), ('Cm', 4), ('D', 4), ('Gm', 4), ('Eb', 4), ('Cm7', 2), ('F', 2), ('F7', 4)],
        pick=("F4/1", 1), lead='oca', second='vln', second_oct=0, tutti_oct=1, bpart='choir', b_oct=-1,
        counter="D4/4 | Eb4/2 G4/2 | G4/4 | A4/2 F4/2 | D4/4 | D4/2 F4/2 | G4/2 A4/2 | F4/4", counter_part='vla',
        sparkle="F6/4 | G6/4 | G6/4 | A6/4 | F6/4 | D6/4 | G6/2 A6/2 | F6/4", sparkle_part='cel',
        call="F4/1 Bb4/1 G5/1.5 F5/.5 | F5/3 r/1", call_part='oca',
        acc=both(arp(P, 'kal', [0, 2, 4, 5, 6, 5, 4, 2], 58, 86, step=.5, v=.38), pad(P, 'glass', 55, 70, n=3, v=.3),
                 bass(P, 'vc', [(0, 4)], 38, 50, v=.4), arp(P, 'harp', [0, 1, 2, 1], 43, 62, step=1, v=.3)),
        night=['oca', 'vln', 'vla', 'choir', 'kal', 'cel', 'glass', 'harp', 'vc'])
    form(P, M); return P

def empire():
    P = Piece('Wayfarer - The Fallen Empire', bpm=70, meter=(4, 4), seed=205)
    P.room = dict(rt60=2.9, hf_rt60=1.1, predelay=.03, size=1.4)
    P.part('horns', 'horns', -.2, -21, rev=.45); P.part('vln', 'violins', -.3, -22, rev=.4); P.part('vla', 'violas', .2, -26, rev=.38)
    P.part('pad', 'violas', -.1, -29, rev=.4); P.part('men', 'choir_mo', 0, -23, rev=.45); P.part('vc', 'cellos', .3, -25, rev=.35)
    P.part('cb', 'basses', .35, -27, rev=.35); P.part('timp', 'timpani', -.15, -27, rev=.35); P.part('frame', 'frame', .15, -31, rev=.3)
    P.part('cym', 'cymbal', .25, -31, rev=.35); P.part('gong', 'gong', 0, -30, rev=.45); P.part('bell', 'bell', -.35, -31, rev=.5)
    IP = [('Cm', 2), ('Ab/C', 1.5), ('Cm', 4.5)]
    def extra(P, S):
        B = P.bar
        P.n('gong', B(1), 'C3', 8, .5); P.n('gong', B(S['end']), 'C3', 8, .55)
        P.n('cym', B(S['B'] - 1, 3), 60, 2, .5, art='swell'); P.n('cym', B(S['A3'] - 1, 3), 60, 2, .6, art='swell')
        P.n('timp', B(S['A3'] - 1, 3), 'G2', 2, .5, art='roll')
        for k in (0, 2, 4): P.n('bell', B(S['A3'] + k), 'C5', 4, .32)
    M = dict(
        A="C4/1 Ab4/2 G4/1 | F4/1 Ab4/1 G4/1 D4/1 | Eb4/1.5 F4/.5 Ab4/1 C5/1 | B4/2 G4/2 | C4/1 Ab4/2 G4/1 | G4/1 Bb4/1 F4/1 D4/1 | Eb4/1 C4/1 D4/1 B3/1 | C4/3 r/1",
        PA=[('Cm', 1), ('Ab/C', 2), ('Cm', 1), ('Fm', 2), ('G', 2), ('Ab', 4), ('G', 4), ('Cm', 1), ('Ab/C', 2), ('Cm', 1), ('Eb', 2), ('Bb', 2), ('Ab', 2), ('G', 2), ('Cm', 4)],
        B="Eb4/2 G4/2 | F4/2 D4/2 | Eb4/1 G4/1 C5/2 | B4/2 G4/2 | C5/2 Ab4/1 C5/1 | Bb4/2 G4/2 | Ab4/2 B4/2 | G4/2 r/2",
        PB=[('Eb', 4), ('Bb/D', 4), ('Cm', 4), ('G', 4), ('Ab', 4), ('Eb/G', 4), ('Fm', 2), ('G', 2), ('G7', 4)],
        pick=("G3/1", 1), lead='horns', second='vln', second_oct=1, tutti_oct=1, bpart='men', b_oct=-1,
        counter="Eb4/4 | C4/2 B3/2 | C4/4 | D4/4 | Eb4/4 | Eb4/2 D4/2 | C4/2 B3/2 | C4/3 r/1", counter_part='horns', tutti_counter_part='vla',
        call="G3/1 C4/1 Ab4/1.5 G4/.5 | G4/3 r/1", call_part='horns', intro_prog=IP, close_prog=IP + [('Cm', 8)],
        acc=both(pad(P, 'pad', 53, 67, n=3, v=.36), bass(P, 'vc', [(0, 2), (0, 2)], 36, 50, v=.5), bass(P, 'cb', [(0, 4)], 28, 40, v=.45),
                 bass(P, 'timp', [(0, 2), (None, 2)], 38, 50, v=.42)),
        drums=grid(P, [('frame', '..o...o-', .5, .45, 60, {})]),
        extra=extra, night=['horns', 'vln', 'vla', 'pad', 'men', 'vc', 'cb', 'bell', 'gong'])
    form(P, M); return P

PIECES = dict(shire=shire, elder=elder, sky=sky, dream=dream, empire=empire)
if __name__ == '__main__':
    make(PIECES, sys.argv)
