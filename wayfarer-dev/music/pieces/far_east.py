"""Wayfarer: the Far Lands most like the Cinderlands. The Fire Lands (E Phrygian in a driving seven), the High Peaks
(E flat, horn calls echoing over the wind), Giant Country (F minor, a giant's tread and a small whistle answering), the
Bones of the Gods (C sharp minor, choirs and bells), the Under-Realms (B flat minor, drips in the dark) and the Dead
Marches (a slow D minor waltz with a ghostly choir)."""
import sys; sys.path.insert(0, '/home/claude/music/pieces'); sys.path.insert(0, '/home/claude/music')
from farlib import *

def fire():
    P = Piece('Wayfarer - The Fire Lands', bpm=150, meter=(7, 8), seed=241)
    P.room = dict(rt60=2.0, hf_rt60=.8, predelay=.02, size=1.2)
    P.part('fiddle', 'fiddle', .15, -21, rev=.28); P.part('horns', 'horns', -.25, -22, rev=.4); P.part('men', 'choir_mo', 0, -22, rev=.38)
    P.part('vla', 'violas', .3, -27, rev=.32); P.part('vc', 'cellos', .3, -24, rev=.28); P.part('cb', 'basses', .35, -27, rev=.28)
    P.part('anvil', 'anvil', -.4, -31, rev=.35); P.part('taiko', 'taiko', 0, -23, rev=.3); P.part('frame', 'frame', .2, -29, rev=.25)
    P.part('cym', 'cymbal', .25, -31, rev=.3); P.part('rumble', 'rumble', 0, -37, rev=.15)
    IP = [('Em', 1.5), ('Am/E', 1), ('Em', 4.5)]
    def extra(P, S):
        B = P.bar
        P.n('rumble', B(1), 60, (S['stop'] - 1) * 3.5 + 3.5, .7)
        for s in ('B', 'A3'): P.n('cym', B(S[s] - 1, 2), 60, 1.5, .55, art='swell')
    M = dict(
        A="E5/1 C6/1 B5/1.5 | A5/.5 G5/.5 F5/1 A5/1.5 | B5/1 G5/1 D5/1.5 | F5/1 D5/1 E5/1.5 | E5/1 C6/1 B5/1.5 | C6/1 A5/1 E5/1.5 | D6/1 B5/1 C6/1.5 | B5/.5 G5/.5 E5/2 r/.5",
        PA=[('Em', 1), ('Am/E', 1), ('Em', 1.5), ('F', 3.5), ('G', 3.5), ('Dm', 2), ('Em', 1.5), ('Em', 1), ('Am/E', 1), ('Em', 1.5), ('Am', 3.5), ('G', 2), ('F', 1.5), ('Em', 3.5)],
        B="A4/2 C5/1.5 | B4/2 D5/1.5 | C5/2 A4/1.5 | B4/3.5 | E5/2 C5/1.5 | D5/2 B4/1.5 | C5/2 B4/1.5 | B4/3 r/.5",
        PB=[('Am', 3.5), ('G', 3.5), ('F', 3.5), ('Em', 3.5), ('Am', 3.5), ('G', 3.5), ('F', 2), ('G', 1.5), ('Em', 3.5)],
        pick=("B4/.5", .5), lead='fiddle', second='horns', second_oct=-1, tutti_oct=-1, bpart='men', b_oct=-1,
        counter="G4/1 A4/1 G4/1.5 | A4/3.5 | B4/3.5 | A4/2 G4/1.5 | G4/1 A4/1 G4/1.5 | A4/3.5 | B4/2 A4/1.5 | G4/3.5", counter_part='vla',
        call="B4/.5 E5/1 C6/1 | B5/3 r/.5", call_part='fiddle', intro_prog=IP, close_prog=IP + [('Em', 7)],
        acc=both(bass(P, 'vc', [(0, .5), (0, .5), ('o', .5), (0, .5), ('f', .5), (0, .5), ('o', .5)], 40, 52, v=.5),
                 bass(P, 'cb', [(0, 3.5)], 28, 40, v=.48), bass(P, 'anvil', [(0, .5), (None, 3)], 76, 88, v=.4)),
        drums=grid(P, [('taiko', 'x.o.x..', .5, .6, 60, {}), ('frame', '.o.o.oo', .5, .38, 60, {})]),
        extra=extra, night=['fiddle', 'horns', 'men', 'vla', 'vc', 'cb', 'rumble'])
    form(P, M); return P

def peaks():
    P = Piece('Wayfarer - The High Peaks', bpm=66, meter=(3, 4), seed=242)
    P.room = dict(rt60=3.4, hf_rt60=1.3, predelay=.06, size=1.6)
    P.part('horns', 'horns', -.15, -21, rev=.45); P.part('hecho', 'horns', .45, -30, rev=.7); P.part('pan', 'panflute', .15, -22, rev=.38)
    P.part('vln', 'violins', -.3, -22, rev=.42); P.part('vla', 'violas', .25, -27, rev=.38); P.part('pad', 'violas', -.1, -30, rev=.42)
    P.part('men', 'choir_m', 0, -26, rev=.48); P.part('vc', 'cellos', .3, -26, rev=.35); P.part('cb', 'basses', .35, -29, rev=.32)
    P.part('timp', 'timpani', -.15, -28, rev=.4); P.part('wind', 'wind', 0, -33, rev=.1)
    CALL = "Bb3/1 Eb4/1 C5/1 | Bb4/2 r/1"
    def extra(P, S):
        B = P.bar
        P.n('wind', B(1), 60, (S['stop'] - 1) * 3 + 3, .75)
        P.mel('hecho', B(3), CALL, v=.5); P.mel('hecho', B(S['end'] + 2), CALL, v=.45)
        for s in ('A2', 'A3'): P.n('timp', B(S[s] - 1, 2), 'Bb1', 1, .45, art='roll'); P.n('timp', B(S[s]), 'Eb2', 1.5, .5)
    M = dict(
        A="Eb5/1 C6/1.5 Bb5/.5 | Ab5/2 C6/1 | Bb5/1.5 G5/.5 Eb5/1 | F5/3 | Eb5/1 C6/1.5 Bb5/.5 | G5/1 C6/1 Eb6/1 | C6/1 Ab5/1 Bb5/1 | Eb5/2 r/1",
        PA=[('Eb6', 3), ('Ab', 3), ('Eb', 3), ('Bb', 3), ('Eb6', 3), ('Cm', 3), ('Ab', 2), ('Bb', 1), ('Eb', 3)],
        B="C6/2 Eb6/1 | Bb5/2 G5/1 | Ab5/2 F5/1 | F5/3 | C6/1 Eb6/1 Ab6/1 | G6/2 Eb6/1 | F6/1 C6/1 D6/1 | Ab5/2 r/1",
        PB=[('Ab', 3), ('Eb/G', 3), ('Fm', 3), ('Bb', 3), ('Ab', 3), ('Eb/G', 3), ('Fm', 2), ('Bb', 1), ('Bb7', 3)],
        pick=("Bb4/1", 1), lead='horns', oct=-1, second='pan', second_oct=0, tutti_second='vln', tutti_oct=0, bpart='vln',
        counter="G3/3 | Ab3/3 | G3/3 | F3/3 | G3/3 | G3/3 | Ab3/2 F3/1 | G3/2 r/1", counter_part='horns', tutti_counter_part='vla', tutti_counter_oct=1,
        choir='men', choir_range=(46, 62),
        call=CALL, call_part='horns', intro=4, intro_prog=[('Eb6', 12)], close_prog=[('Eb6', 12), ('Eb', 6)],
        acc=both(pad(P, 'pad', 55, 70, n=3, v=.32), bass(P, 'vc', [(0, 3)], 39, 51, v=.45), bass(P, 'cb', [(0, 3)], 27, 39, v=.42)),
        extra=extra, night=['horns', 'hecho', 'pan', 'vln', 'vla', 'pad', 'men', 'vc', 'cb', 'wind'])
    form(P, M); return P

def giant():
    P = Piece('Wayfarer - Giant Country', bpm=56, meter=(4, 4), seed=243)
    P.room = dict(rt60=2.8, hf_rt60=1.0, predelay=.035, size=1.6)
    P.part('horns', 'horns', -.1, -20, rev=.42); P.part('whistle', 'whistle', .35, -23, rev=.32); P.part('vc', 'cellos', .3, -24, rev=.32)
    P.part('cb', 'basses', .35, -25, rev=.3); P.part('pad', 'violas', -.2, -30, rev=.4); P.part('timp', 'timpani', -.15, -25, rev=.35)
    P.part('stomp', 'stomp', 0, -25, rev=.3); P.part('taiko', 'taiko', 0, -26, rev=.35); P.part('glock', 'glock', .3, -32, rev=.4)
    P.part('rumble', 'rumble', 0, -38, rev=.15)
    IP = [('Fm', 2), ('Bbm/F', 1.5), ('Fm', 4.5)]
    M = dict(
        A="F3/1 Db4/2 C4/1 | Ab3/2 F3/2 | G3/2 Bb3/2 | G3/2 E3/2 | F3/1 Db4/2 C4/1 | C4/2 Eb4/2 | F3/2 E3/2 | F3/3 r/1",
        PA=[('Fm', 1), ('Bbm/F', 2), ('Fm', 1), ('Db', 4), ('Eb', 4), ('C', 4), ('Fm', 1), ('Bbm/F', 2), ('Fm', 1), ('Ab', 4), ('Bbm', 2), ('C', 2), ('Fm', 4)],
        B="C6/1 Eb6/1 C6/1 Ab5/1 | F6/1 Db6/1 Ab5/2 | Eb6/1 C6/1 Ab5/1 C6/1 | Bb5/2 G5/2 | C6/1 Eb6/1 Ab6/1 Eb6/1 | F6/2 Db6/2 | Db6/2 E5/2 | Bb5/2 r/2",
        PB=[('Ab', 4), ('Db', 4), ('Ab', 4), ('Eb', 4), ('Ab', 4), ('Db', 4), ('Bbm', 2), ('C', 2), ('C7', 4)],
        pick=("C3/1", 1), lead='horns', second='whistle', second_oct=2, tutti_oct=2, bpart='whistle',
        counter="Ab2/1 Bb2/2 Ab2/1 | F2/4 | G2/4 | E2/4 | Ab2/1 Bb2/2 Ab2/1 | C3/4 | F2/2 E2/2 | F2/4", counter_part='vc',
        sparkle="F6/1 r/3 | r/4 | r/4 | r/4 | F6/1 r/3 | r/4 | r/4 | F6/4", sparkle_part='glock',
        call="C3/1 F3/1 Db4/1.5 C4/.5 | C4/3 r/1", call_part='horns', intro_prog=IP, close_prog=IP + [('Fm', 8)],
        acc=both(bass(P, 'cb', [(0, 2), (0, 2)], 24, 36, v=.6), bass(P, 'timp', [(0, 2), ('f', 2)], 41, 53, v=.45), pad(P, 'pad', 53, 67, n=3, v=.3)),
        drums=grid(P, [('stomp', 'x...x...', .5, .6, 60, {}), ('taiko', 'x.......', .5, .5, 60, {})]),
        extra=lambda P, S: P.n('rumble', P.bar(1), 60, (S['stop'] - 1) * 4 + 4, .6),
        night=['horns', 'whistle', 'vc', 'cb', 'pad', 'glock', 'rumble'])
    form(P, M); return P

def godbones():
    P = Piece('Wayfarer - The Bones of the Gods', bpm=54, meter=(4, 4), seed=244)
    P.room = dict(rt60=3.8, hf_rt60=1.4, predelay=.05, size=1.7)
    P.part('women', 'choir_f', 0, -21, rev=.5); P.part('men', 'choir_mo', 0, -22, rev=.48); P.part('vln', 'violins', -.3, -22, rev=.45)
    P.part('vla', 'violas', .25, -27, rev=.42); P.part('pad', 'violas', -.1, -30, rev=.45); P.part('chpad', 'hum_m', 0, -28, rev=.5)
    P.part('vc', 'cellos', .3, -26, rev=.38); P.part('cb', 'basses', .35, -29, rev=.36); P.part('glass', 'glass', 0, -31, rev=.55)
    P.part('bell', 'bell', -.35, -29, rev=.55); P.part('gong', 'gong', 0, -29, rev=.5); P.part('taiko', 'taiko', 0, -29, rev=.45)
    P.part('drone', 'drone', 0, -31, rev=.3)
    IP = [('C#m', 2), ('F#m/C#', 1.5), ('C#m', 4.5)]
    def extra(P, S):
        B = P.bar
        P.n('drone', B(1), 'C#2', 8, .45); P.n('drone', B(S['end']), 'C#2', 16, .45)
        P.n('gong', B(1), 'C#3', 8, .5); P.n('gong', B(S['A3']), 'C#3', 8, .5); P.n('gong', B(S['end'] + 2), 'C#3', 8, .45)
        for s in ('A', 'A2', 'A3'):
            for k in (0, 4): P.n('bell', B(S[s] + k), 'C#5', 4, .3)
            for k in range(0, 8, 2): P.n('taiko', B(S[s] + k), 60, 2, .4)
    M = dict(
        A="C#5/1 A5/2 G#5/1 | E5/2 C#5/2 | G#5/2 E5/2 | F#5/2 D#5/2 | C#5/1 A5/2 G#5/1 | C#6/2 A5/2 | A5/2 G#5/2 | C#5/3 r/1",
        PA=[('C#m', 1), ('F#m/C#', 2), ('C#m', 1), ('A', 4), ('E', 4), ('B', 4), ('C#m', 1), ('F#m/C#', 2), ('C#m', 1), ('F#m', 4), ('A', 2), ('G#', 2), ('C#m', 4)],
        B="E4/2 G#4/2 | F#4/2 D#4/2 | E4/2 C#4/2 | C#4/4 | B4/2 G#4/2 | B4/2 F#4/2 | A4/2 F#4/2 | G#4/2 r/2",
        PB=[('E', 4), ('B', 4), ('C#m', 4), ('A', 4), ('E', 4), ('B', 4), ('A', 2), ('B', 2), ('G#7', 4)],
        pick=("G#4/1", 1), lead='women', second='vln', second_oct=0, tutti_oct=0, bpart='men',
        counter="E4/1 F#4/2 E4/1 | E4/4 | E4/4 | D#4/4 | E4/1 F#4/2 E4/1 | E4/4 | E4/2 D#4/2 | E4/4", counter_part='vla',
        choir='chpad', choir_range=(47, 61),
        call="G#4/1 C#5/1 A5/1.5 G#5/.5 | G#5/3 r/1", call_part='women', intro_prog=IP, close_prog=IP + [('C#m', 8)],
        acc=both(pad(P, 'pad', 54, 68, n=3, v=.32), pad(P, 'glass', 61, 76, n=3, v=.26), bass(P, 'vc', [(0, 4)], 37, 49, v=.42), bass(P, 'cb', [(0, 4)], 25, 37, v=.42)),
        extra=extra, night=['women', 'men', 'vln', 'vla', 'pad', 'chpad', 'vc', 'cb', 'glass', 'bell', 'gong', 'drone'])
    form(P, M); return P

def under():
    P = Piece('Wayfarer - The Under-Realms', bpm=70, meter=(4, 4), seed=245)
    P.room = dict(rt60=3.6, hf_rt60=1.0, predelay=.07, size=1.6)
    P.part('lowwh', 'lowwhistle', .1, -21, rev=.45); P.part('harpm', 'harp', -.25, -23, rev=.42); P.part('hum', 'hum_m', 0, -24, rev=.48)
    P.part('vc', 'cellos', .3, -25, rev=.38); P.part('cb', 'basses', .35, -28, rev=.34); P.part('harp', 'harp', -.4, -27, rev=.4)
    P.part('kal', 'kalimba', .4, -29, rev=.5); P.part('glass', 'glass', 0, -30, rev=.55); P.part('tom', 'tom', -.1, -28, rev=.35)
    P.part('drone', 'drone', 0, -31, rev=.3); P.part('cel', 'celesta', .25, -29, rev=.5)
    IP = [('Bbm', 2), ('Ebm/Bb', 1.5), ('Bbm', 4.5)]
    def extra(P, S):
        B = P.bar
        P.n('drone', B(1), 'Bb1', 8, .45); P.n('drone', B(S['end']), 'Bb1', 16, .45)
        drips = [(0, 'F6'), (2.5, 'Db6'), (5, 'Bb5'), (7.5, 'F6'), (9, 'Ab5'), (12.5, 'Db6')]
        for s in ('intro', 'end'):
            for t, p in drips: P.n('kal', B(S[s]) + t, p, .5, .3)
        for t, p in [(0, 'F6'), (2.5, 'Db6'), (5, 'Bb5'), (7.5, 'Db6'), (9, 'Gb6'), (13, 'F6'), (17, 'Bb5'), (21.5, 'Ab5'), (25, 'Gb6'), (28.5, 'C6')]:
            P.n('kal', B(S['B']) + t, p, .5, .28)
    M = dict(
        A="Bb4/1 Gb5/2 F5/1 | Db5/2 Bb4/2 | Eb5/1.5 Gb5/.5 Bb5/2 | A5/2 F5/2 | Bb4/1 Gb5/2 F5/1 | Ab5/1 F5/1 Db5/2 | Gb5/1 Eb5/1 C5/1 A4/1 | Bb4/3 r/1",
        PA=[('Bbm', 1), ('Ebm/Bb', 2), ('Bbm', 1), ('Gb', 4), ('Ebm', 4), ('F', 4), ('Bbm', 1), ('Ebm/Bb', 2), ('Bbm', 1), ('Db', 4), ('Ebm', 2), ('F', 2), ('Bbm', 4)],
        B="F4/2 Ab4/2 | Gb4/2 Db4/2 | Eb4/2 Gb4/2 | F4/4 | Db5/2 Bb4/2 | Ab4/2 F4/2 | Gb4/2 F4/2 | A4/2 r/2",
        PB=[('Db', 4), ('Gb', 4), ('Ebm', 4), ('Bbm', 4), ('Bbm', 4), ('Db', 4), ('Ebm', 2), ('F', 2), ('F7', 4)],
        pick=("F4/1", 1), lead='lowwh', second='harpm', second_oct=1, tutti_second='harpm', tutti_oct=1, bpart='hum', b_oct=-1,
        counter="Db3/1 Eb3/2 Db3/1 | Db3/4 | Eb3/4 | C3/4 | Db3/1 Eb3/2 Db3/1 | F3/4 | Eb3/2 C3/2 | Db3/4", counter_part='vc',
        sparkle="F6/1 r/3 | Db6/2 Bb5/2 | Gb6/2 Eb6/2 | F6/2 C6/2 | F6/1 r/3 | Ab6/2 F6/2 | Gb6/2 A5/2 | Bb5/4", sparkle_part='cel',
        call="F4/1 Bb4/1 Gb5/1.5 F5/.5 | F5/3 r/1", call_part='lowwh', intro_prog=IP, close_prog=IP + [('Bbm', 8)],
        acc=both(arp(P, 'harp', [0, 2, 4, 2], 41, 65, step=1, v=.36), pad(P, 'glass', 58, 73, n=3, v=.28), bass(P, 'cb', [(0, 4)], 27, 39, v=.42),
                 bass(P, 'tom', [(0, .5), (0, .5), (None, 3)], 38, 50, v=.42)),
        extra=extra, night=['lowwh', 'harpm', 'hum', 'vc', 'cb', 'harp', 'kal', 'glass', 'drone', 'cel'])
    form(P, M); return P

def dead():
    P = Piece('Wayfarer - The Dead Marches', bpm=60, meter=(3, 4), seed=246)
    P.room = dict(rt60=3.5, hf_rt60=1.2, predelay=.05, size=1.5)
    P.part('fiddle', 'fiddle', .1, -21, rev=.4); P.part('cel', 'celesta', -.25, -24, rev=.45); P.part('ghost', 'choir_fu', 0, -22, rev=.5)
    P.part('hum', 'hum_f', 0, -28, rev=.5); P.part('vc', 'cellos', .3, -25, rev=.36); P.part('cb', 'basses', .35, -29, rev=.34)
    P.part('harp', 'harp', -.4, -27, rev=.42); P.part('glass', 'glass', 0, -31, rev=.55); P.part('bell', 'bell', -.3, -30, rev=.55)
    P.part('wind', 'wind', 0, -34, rev=.1)
    IP = [('Dm', 2), ('Gm/D', 1), ('Dm', 3)]
    def extra(P, S):
        B = P.bar
        P.n('wind', B(1), 60, (S['stop'] - 1) * 3 + 3, .65)
        for s in ('A', 'A2', 'A3'):
            for k in (0, 4): P.n('bell', B(S[s] + k), 'D4', 3, .32)
        P.n('bell', B(S['stop'] - 2), 'D4', 6, .3)
    M = dict(
        A="D5/1 Bb5/1 A5/1 | F5/1 D5/1 A4/1 | G5/1.5 D5/.5 Bb4/1 | C#5/2 A4/1 | D5/1 Bb5/1 A5/1 | D5/1 G5/1 Bb5/1 | Bb5/1 G5/1 C#5/1 | D5/2 r/1",
        PA=[('Dm', 1), ('Gm/D', 1), ('Dm', 1), ('Dm/C', 3), ('Gm/Bb', 3), ('A', 3), ('Dm', 1), ('Gm/D', 1), ('Dm', 1), ('Gm', 3), ('Eb', 2), ('A', 1), ('Dm', 3)],
        B="A4/2 C5/1 | G4/2 C5/1 | F4/2 A4/1 | E4/3 | D5/2 F5/1 | C5/2 A4/1 | Bb4/2 C#5/1 | G4/2 r/1",
        PB=[('F', 3), ('C/E', 3), ('Dm', 3), ('A/C#', 3), ('Bb', 3), ('F/A', 3), ('Gm', 2), ('A', 1), ('A7', 3)],
        pick=("A4/1", 1), lead='fiddle', second='cel', second_oct=1, tutti_second='cel', tutti_oct=1, bpart='ghost',
        counter="F3/1 G3/1 F3/1 | F3/3 | G3/3 | E3/3 | F3/1 G3/1 F3/1 | G3/3 | G3/2 E3/1 | F3/3", counter_part='vc',
        choir='hum', choir_range=(57, 70),
        call="A4/1 D5/1 Bb5/1 | A5/2 r/1", call_part='fiddle', intro_prog=IP, close_prog=IP + [('Dm', 6)],
        acc=both(arp(P, 'harp', [0, 2, 4], 50, 74, step=1, v=.34), pad(P, 'glass', 57, 72, n=3, v=.26), bass(P, 'cb', [(0, 3)], 26, 38, v=.42)),
        extra=extra, night=['fiddle', 'cel', 'ghost', 'hum', 'vc', 'cb', 'harp', 'glass', 'bell', 'wind'])
    form(P, M); return P

PIECES = dict(fire=fire, peaks=peaks, giant=giant, godbones=godbones, under=under, dead=dead)
if __name__ == '__main__':
    make(PIECES, sys.argv)
