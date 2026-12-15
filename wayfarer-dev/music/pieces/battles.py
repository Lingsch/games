"""Wayfarer: battle music, one for each land's style. Every one is a seamless loop built on the Call, and ends with the
Call's first note so it leads straight back into its own beginning."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

def ostinato(P, part, b, prog, lo, hi, v=.6, step=.5, pat=(0, 0, 12, 0)):
    t = b
    for sym, L in prog:
        r = bass_of(sym, lo, hi); k = 0
        while k < L - 1e-6:
            P.n(part, t + k, r + pat[int(round(k / step)) % len(pat)], step, v * (1.0 if int(round(k / step)) % 2 == 0 else .78), art='stacc')
            k += step
        t += L

def battle_vale():
    """Home, under attack: D minor with the Dorian sixth, bodhrán and strings at a run, horns calling."""
    P = Piece('Wayfarer - Battle (the Vale)', bpm=152, meter=(4, 4), seed=81); B = P.bar
    P.room = dict(rt60=1.8, hf_rt60=0.9, predelay=0.015, size=1.0)
    P.part('horns', 'horns', -0.2, -20, rev=.35); P.part('vln', 'violins', -0.3, -21, rev=.3); P.part('fiddle', 'fiddle', 0.3, -24, rev=.22)
    P.part('vla', 'violas', 0.2, -25, rev=.3); P.part('vc', 'cellos', 0.35, -23, rev=.25); P.part('cb', 'basses', 0.4, -25, rev=.25)
    P.part('whistle', 'whistle', 0.1, -22, rev=.25); P.part('bodhran', 'bodhran', 0.1, -22, rev=.15); P.part('taiko', 'taiko', 0, -23, rev=.25)
    P.part('timp', 'timpani', -0.15, -23, rev=.3); P.part('cym', 'cymbal', 0.2, -28, rev=.25)
    PROG = [('Dm', 4), ('C', 4), ('Dm', 4), ('C', 4), ('Bb', 4), ('C', 4), ('Dm', 4), ('A', 4)]
    HORN = "D4/1 B4/1.5 A4/.5 F4/1 | G4/1 E4/1 C4/2 | D4/1 B4/1.5 A4/.5 D5/1 | C5/2 G4/2 | F4/1 Bb4/1 D5/2 | E5/1 D5/1 C5/1 G4/1 | A4/2 F4/1 D4/1 | E4/2 C#4/1 A3/1"
    VLN = "A4/1 D5/1 B5/1.5 A5/.5 | G5/1 E5/1 C5/1 E5/1 | F5/1 D5/1 A4/1 D5/1 | E5/2 C5/2 | D5/1 F5/1 Bb5/2 | A5/1 G5/1 E5/1 C5/1 | D5/1 F5/1 A5/1 D6/1 | C#6/2 A5/1 E5/1"
    for sec in range(3):
        b0 = B(1 + sec * 8)
        ostinato(P, 'vc', b0, PROG, 38, 50, v=.62)
        P.bassline('cb', b0, PROG, [(0, 2), (0, 2)], lo=26, hi=38, v=.6)
        P.hits('bodhran', b0, 'x-ox-ox-x-ox-oxo', step=.25, v=.6, bars=8)
        P.hits('taiko', b0, 'x.......x...x.x.', step=.25, v=.62, bars=8, x={'f': 58})
        P.n('timp', b0, 'D2', 1, .7); P.n('timp', b0 + 16, 'D2', 1, .6)
    P.mel('horns', B(1), HORN, v=.85, check=4)
    P.chords('vln', B(1), PROG, 62, 74, n=3, v=.45, art='trem')
    P.mel('vln', B(9), VLN, v=.85, check=4)
    P.mel('horns', B(9), "D4/4 | E4/4 | F4/4 | G4/4 | F4/4 | G4/4 | A4/4 | A4/4", v=.6, check=4)
    P.arp('fiddle', B(9), PROG, [0, 2, 4, 6, 4, 2, 4, 6, 7, 6, 4, 2, 4, 2, 0, 2], 62, 86, step=.25, v=.5)
    ostinato(P, 'vla', B(17), PROG, 50, 62, v=.55, step=.25, pat=(0, 12, 7, 12))
    P.mel('horns', B(17), HORN, v=.92, check=4)
    P.mel('vln', B(17), HORN, v=.88, oct=1, check=4)
    P.mel('whistle', B(17), "D6/4 | E6/4 | F6/4 | E6/4 | D6/4 | E6/4 | D6/4 | C#6/3 r/.5 A5/.5", v=.62, check=4)
    P.n('cym', B(17), 60, 1, .6); P.n('timp', B(24), 'A2', 3.5, .6, art='roll')
    return P

def battle_north():
    """The Salt Coast at sea, against the dead: D minor in 6/8, men shouting the Call with its fallen sixth, accordion stabs, drums."""
    P = Piece('Wayfarer - Battle (the Salt Coast)', bpm=150, meter=(6, 8), seed=82); B = P.bar
    P.room = dict(rt60=1.9, hf_rt60=0.85, predelay=0.016, size=1.0)
    P.part('men', 'choir_m', 0, -21, rev=.35); P.part('acc', 'accordion', 0.15, -22, rev=.2); P.part('fiddle', 'fiddle', 0.3, -23, rev=.22)
    P.part('vc', 'cellos', 0.35, -23, rev=.25); P.part('cb', 'basses', 0.4, -25, rev=.25); P.part('vln', 'violins', -0.3, -25, rev=.3)
    P.part('bodhran', 'bodhran', 0.1, -22, rev=.15); P.part('frame', 'frame', -0.15, -23, rev=.25); P.part('stomp', 'stomp', 0, -24, rev=.2)
    P.part('bell', 'shipbell', -0.4, -27, rev=.4); P.part('timp', 'timpani', -0.15, -24, rev=.3)
    PROG = [('Gm/D', 3), ('Bb', 3), ('Gm', 3), ('A', 3), ('Gm/D', 3), ('Bb', 3), ('C', 3), ('A', 3)]
    MEL = "D4/1.5 Bb4/1 A4/.5 | F4/1 D4/.5 Bb3/1.5 | Bb3/1.5 D4/1 G4/.5 | E4/1.5 C#4/1.5 | D4/1.5 Bb4/1 A4/.5 | D5/1.5 C5/1 Bb4/.5 | C5/1 Bb4/.5 G4/1 E4/.5 | A4/2.5 A3/.5"
    BR = [('Bb', 3), ('C', 3), ('Dm', 3), ('Dm', 3), ('Bb', 3), ('C', 3), ('A', 3), ('A', 3)]
    for sec in range(4):
        b0 = B(1 + sec * 8); prog = BR if sec == 2 else PROG
        ostinato(P, 'vc', b0, prog, 38, 50, v=.62, step=.5, pat=(0, 0, 0, 0, 12, 0))
        P.bassline('cb', b0, prog, [(0, 3)], lo=26, hi=38, v=.6)
        P.hits('bodhran', b0, 'xooxoo', step=.5, v=.6, bars=8)
        P.hits('stomp', b0, 'x..x..', step=.5, v=.55, bars=8)
        P.hits('frame', b0, 'x.....', step=.5, v=.6, bars=8, x={'f': 60})
        P.n('timp', b0, 'D2', 1, .65); P.n('bell', b0, 'D5', 3, .4)
        for k, (sym, L) in enumerate(prog):
            for m in voicing(sym, 55, 67, 3):
                P.n('acc', b0 + k * 3, m, .45, .6); P.n('acc', b0 + k * 3 + 1.5, m, .45, .5)
    P.mel('men', B(1), MEL, v=.82, check=3)
    P.mel('men', B(9), MEL, v=.85, check=3)
    P.mel('fiddle', B(9), MEL, v=.72, oct=1, check=3)
    P.mel('vln', B(17), "D5/3 | E5/3 | F5/3 | A5/3 | D5/3 | E5/3 | C#5/3 | E5/3", v=.7, check=3, art='trem')
    P.chords('men', B(17), BR, 50, 62, n=3, v=.65)
    P.mel('men', B(25), MEL, v=.92, check=3)
    P.mel('fiddle', B(25), MEL, v=.8, oct=1, check=3)
    P.chords('vln', B(25), PROG, 62, 74, n=3, v=.5, art='trem')
    P.n('timp', B(24), 'A2', 3, .6, art='roll')
    return P

def battle_west():
    """The Red Reach: a gallop in A minor at full tilt. Guitar and hooves, horns with the Call, the harmonica crying out."""
    P = Piece('Wayfarer - Battle (the Red Reach)', bpm=160, meter=(4, 4), seed=83); B = P.bar
    P.room = dict(rt60=2.2, hf_rt60=0.9, predelay=0.025, size=1.3)
    P.part('horns', 'horns', -0.2, -20, rev=.4); P.part('harm', 'harmonica', 0.2, -22, rev=.28); P.part('gtr', 'guitar', 0.35, -24, rev=.2, human=(0.005, 0.07))
    P.part('vln', 'violins', -0.3, -24, rev=.3); P.part('vc', 'cellos', 0.35, -23, rev=.25); P.part('cb', 'basses', 0.4, -25, rev=.25)
    P.part('hooves', 'block', 0.4, -25, rev=.15, human=(0.003, 0.07)); P.part('tom', 'tom', -0.1, -23, rev=.25); P.part('timp', 'timpani', -0.15, -23, rev=.3)
    P.part('cym', 'cymbal', 0.2, -28, rev=.25)
    PROG = [('Dm/A', 2), ('Am', 2), ('G', 4), ('F', 4), ('E', 4), ('Dm/A', 2), ('Am', 2), ('C', 4), ('Dm', 2), ('E', 2), ('Am', 4)]
    MEL = "A4/1 F5/1 E5/2 | D5/1 B4/1 G4/2 | A4/1 C5/1 A4/1 F4/1 | E4/3 E4/1 | A4/1 F5/1 E5/2 | G5/1 E5/1 C5/1 E5/1 | D5/1 C5/1 B4/1 G#4/1 | A4/3.5 E4/.5"
    for sec in range(3):
        b0 = B(1 + sec * 8); t = b0
        for sym, L in PROG:
            r = bass_of(sym, 40, 52); vc = voicing(sym, 52, 67, 4)
            for k in range(int(L)):
                P.n('gtr', t + k, r, .5, .6)
                for j, m in enumerate(vc): P.n('gtr', t + k + .5 + j * .01, m, .4, .42)
            t += L
        for k in range(32):
            P.n('hooves', b0 + k, 'G5', .3, .55); P.n('hooves', b0 + k + 1 / 3, 'C6', .3, .3); P.n('hooves', b0 + k + 2 / 3, 'G5', .3, .42)
        ostinato(P, 'vc', b0, PROG, 40, 52, v=.6)
        P.bassline('cb', b0, PROG, [(0, 2)], lo=28, hi=40, v=.6)
        P.hits('tom', b0, 'x...x.x.x...x.xx', step=.25, v=.6, bars=8, pitch='A2')
        P.n('timp', b0, 'A2', 1, .65)
    P.mel('horns', B(1), MEL, v=.86, check=4)
    P.mel('harm', B(9), MEL, v=.82, check=4)
    P.chords('horns', B(9), PROG, 52, 64, n=3, v=.5)
    P.chords('vln', B(9), PROG, 64, 76, n=3, v=.45, art='trem')
    P.mel('horns', B(17), MEL, v=.92, check=4)
    P.mel('vln', B(17), MEL, v=.85, oct=1, check=4)
    P.mel('harm', B(17), "A5/4 | B5/4 | C6/4 | B5/4 | A5/4 | G5/4 | B5/2 G#5/2 | A5/4", v=.6, check=4)
    P.n('cym', B(17), 60, 1, .6); P.n('timp', B(24), 'E2', 3, .6, art='roll')
    return P

def battle_south():
    """The Thornwild: a war in the temples. E Phrygian in 12/8, every drum the jungle has, the women chanting the Call (B - E - C - B)."""
    P = Piece('Wayfarer - Battle (the Thornwild)', bpm=150, meter=(12, 8), seed=84); B = P.bar
    P.room = dict(rt60=1.6, hf_rt60=0.7, predelay=0.012, size=0.9)
    P.part('chant', 'choir_fo', 0, -21, rev=.35); P.part('men', 'choir_mo', 0, -25, rev=.38); P.part('pan', 'panflute', 0.1, -22, rev=.3)
    P.part('marlo', 'marimba', -0.25, -23, rev=.2); P.part('marhi', 'marimba', 0.2, -24, rev=.2); P.part('vc', 'cellos', 0.3, -25, rev=.25)
    P.part('taiko', 'taiko', 0, -21, rev=.3); P.part('log', 'logdrum', -0.15, -24, rev=.18); P.part('frame', 'frame', 0.2, -25, rev=.2)
    P.part('shaker', 'shaker', 0.5, -30, rev=.15); P.part('gong', 'gong', -0.2, -27, rev=.4); P.part('drone', 'drone', 0, -30, rev=.3)
    PROG = [[('Am/E', 4.5), ('E', 1.5)], [('F', 6)], [('Am/E', 4.5), ('E', 1.5)], [('F', 6)], [('Am', 4.5), ('E', 1.5)], [('G', 6)], [('F', 6)], [('E', 6)]]
    CHANT = "E4/1.5 C5/3~ B4/1.5 | A4/3 F4/3 | E4/1.5 C5/3~ B4/1.5 | F4/3 A4/3 | E4/1.5 C5/3~ B4/1.5 | D5/3 B4/3 | C5/3 A4/3 | B4/5 B3/1"
    for sec in range(2):
        b0 = B(1 + sec * 8)
        for k, segs in enumerate(PROG):
            b = b0 + k * 6
            for pos, iv in [(0, 0), (2, 7), (3, 12), (5, 7), (6, 0), (8, 7), (9, 12), (11, 7)]: P.n('marlo', b + pos * .5, 40 + iv, .5, .62)
            t = b
            for sym, L in segs:
                tones = [m for m in range(59, 80) if m % 12 in chord_pcs(sym)]
                for j in range(int(L * 2)): P.n('marhi', t + j * .5, tones[[0, 2, 1, 3, 2, 4][j % 6] % len(tones)], .5, .5 if j % 3 else .62)
                for m in voicing(sym, 50, 62, 3): P.n('men', t, m, L, .5)
                t += L
            P.hits('taiko', b, 'x..x..x.xx.x', step=.5, v=.72, x={'f': 56})
            P.hits('log', b, 'x.xx.xx.x.xx', step=.5, v=.55, pitch='E3')
            P.hits('frame', b, '..x..x..x..x', step=.5, v=.5, x={'f': 74})
            P.hits('shaker', b, 'xoxxoxxoxxox', step=.5, v=.5)
        P.n('gong', b0, 'E2', 6, .6)
    P.mel('chant', B(1), CHANT, v=.82, check=6)
    P.mel('chant', B(9), CHANT, v=.88, check=6)
    P.mel('pan', B(9), CHANT, v=.75, oct=1, check=6)
    P.mel('vc', B(1), "E3/6 | F3/6 | E3/6 | F3/6 | A2/4.5 E2/1.5 | G2/6 | F3/6 | E2/6", v=.6, check=6)
    P.mel('vc', B(9), "E3/6 | F3/6 | E3/6 | F3/6 | A2/4.5 E2/1.5 | G2/6 | F3/6 | E2/6", v=.65, check=6)
    return P

def battle_east():
    """The Cinderlands: the Titan's war. D Phrygian dominant, taiko and anvils, the horns' Call (A - D - B-flat - A), men roaring."""
    P = Piece('Wayfarer - Battle (the Cinderlands)', bpm=138, meter=(4, 4), seed=85); B = P.bar
    P.room = dict(rt60=2.1, hf_rt60=0.85, predelay=0.02, size=1.2)
    P.part('horns', 'horns', -0.2, -19, rev=.38); P.part('men', 'choir_m', 0, -22, rev=.38); P.part('vla', 'violas', -0.25, -25, rev=.3)
    P.part('vc', 'cellos', 0.35, -23, rev=.25); P.part('cb', 'basses', 0.4, -25, rev=.25); P.part('taiko', 'taiko', 0, -20, rev=.28)
    P.part('taikohi', 'taiko', 0.3, -25, rev=.28); P.part('anvil', 'anvil', -0.4, -27, rev=.3); P.part('timp', 'timpani', -0.15, -23, rev=.3)
    P.part('gong', 'gong', 0, -27, rev=.4); P.part('rumble', 'rumble', 0, -38, rev=.1); P.part('lowwh', 'lowwhistle', 0.25, -24, rev=.3)
    PROG = [('Gm/D', 2.5), ('D', 1.5), ('Eb', 4), ('D', 4), ('Cm', 3), ('D', 1), ('Gm/D', 2.5), ('D', 1.5), ('Gm', 2), ('Cm', 2), ('Eb', 2), ('D', 2), ('D', 4)]
    MEL = "D4/1.5 Bb4/1~ A4/1.5 | G4/1.5 Bb4/.5 G4/1 Eb4/1 | F#4/1 G4/.5 A4/.5 D5/1 A4/1 | G4/1.5 F#4/.5 Eb4/1 D4/1 | D4/1.5 Bb4/1~ A4/1.5 | Bb4/1 C5/.5 D5/.5 Eb5/1.5 D5/.5 | C5/1 Bb4/1 A4/1 F#4/1 | D4/3.5 A3/.5"
    for sec in range(3):
        b0 = B(1 + sec * 8)
        ostinato(P, 'vc', b0, PROG, 38, 50, v=.65, step=.25, pat=(0, 0, 12, 0, 0, 12, 0, 7))
        P.bassline('cb', b0, PROG, [(0, 4)], lo=26, hi=38, v=.62)
        P.hits('taiko', b0, 'x..x..x.x.x.x.xx', step=.25, v=.72, bars=8, x={'f': 52})
        P.hits('taikohi', b0, '..x...x...x...x.', step=.25, v=.6, bars=8, x={'f': 90})
        for k in range(8):
            for j, ch in enumerate('....x...o...x.ox'):
                if ch in 'xo': P.n('anvil', b0 + k * 4 + j * .25, 'A5' if ch == 'x' else 'D6', .25, .55 if ch == 'x' else .4)
        P.n('timp', b0, 'D2', 1, .7); P.n('gong', b0, 'D2', 4, .5); P.n('rumble', b0, 60, 32, .7)
    P.mel('horns', B(1), MEL, v=.88, check=4)
    P.chords('men', B(1), PROG, 45, 57, n=3, v=.6)
    P.mel('men', B(9), MEL, v=.85, oct=-1, check=4)
    ostinato(P, 'vla', B(9), PROG, 50, 62, v=.55, step=.25, pat=(0, 12, 7, 12))
    P.mel('horns', B(9), "D4/4 | Eb4/4 | F#4/4 | G4/4 | D4/4 | D4/2 Eb4/2 | Eb4/2 D4/2 | D4/4", v=.6, check=4)
    P.mel('horns', B(17), MEL, v=.95, check=4)
    P.mel('men', B(17), MEL, v=.85, oct=-1, check=4)
    P.mel('lowwh', B(17), "D5/4 | Eb5/4 | F#5/4 | G5/3 F#5/1 | D5/4 | D5/2 Eb5/2 | C5/2 A4/2 | D5/4", v=.6, check=4)
    P.n('timp', B(24), 'A2', 3, .6, art='roll')
    return P

if __name__ == '__main__':
    which = sys.argv[1:] or ['vale', 'north', 'west', 'south', 'east']
    for w in which:
        P = globals()['battle_' + w](); P.dynamics = []
        P.render(f'/home/claude/music/out/battle_{w}.wav', lufs_target=-17.0, loop=True)
