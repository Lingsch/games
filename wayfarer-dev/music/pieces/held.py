"""Wayfarer: towns that one of the four ruins holds. The land outside keeps its own piece. Inside the walls it is this.
The Dead Fleet (a shanty, slowed until it is nobody's), the Combine (a music box that has been wound by the clock), the
Overgrowth (E Dorian, one more thing growing each time round) and the Brood (a heartbeat, and men who have learned to sing to it)."""
import sys; sys.path.insert(0, '/home/claude/music/pieces'); sys.path.insert(0, '/home/claude/music')
from farlib import *
fl = lambda s: s.replace('Eb', 'D#').replace('Bb', 'A#').replace('Ab', 'G#').replace('Db', 'C#')

def lich():
    P = Piece('Wayfarer - The Fleet That Did Not Go Home', bpm=74, meter=(6, 8), seed=501); P.room = dict(rt60=3.4, hf_rt60=1.0, predelay=.035, size=1.5)
    P.part('hum', 'hum_m', 0, -20.5, rev=.45); P.part('acc', 'accordion', .35, -25, rev=.6); P.part('vc', 'cellos', .3, -25, rev=.36); P.part('cb', 'basses', .35, -28, rev=.32); P.part('men', 'choir_mu', -.1, -25, rev=.5)
    P.part('bell', 'shipbell', -.4, -29, rev=.6); P.part('frame', 'frame', -.1, -27, rev=.4); P.part('drone', 'drone', 0, -31, rev=.3); P.part('waves', 'waves', 0, -32, rev=.1); P.part('glass', 'glass', 0, -32, rev=.5); P.part('wind', 'wind', 0, -36, rev=.1)
    IP = [('Dm', 3), ('Gm', 1.5), ('Dm', 1.5), ('Dm', 3), ('Dm', 3)]
    def extra(P, S):
        B = P.bar; P.n('waves', B(1), 60, (S['stop'] - 1) * 3 + 3, .8); P.n('wind', B(1), 60, (S['stop'] - 1) * 3 + 3, .5); P.n('drone', B(1), 'D2', (S['stop'] - 1) * 3, .4)
        for k in range(1, S['stop'], 4): P.n('bell', B(k), 'D5', 6, .4 if (k // 4) % 2 == 0 else .28)
    M = dict(
        A=fl("A3/1.5~ D4/1.5 | Bb4/1.5~ A4/1.5 | G4/1~ F4/.5~ E4/1.5 | D4/3 | F4/1.5~ G4/1.5 | A4/1~ G4/.5~ F4/1.5 | E4/1.5~ C#4/1.5 | D4/3"),
        PA=[('Dm', 3), ('Gm', 1.5), ('Dm', 1.5), ('C', 3), ('Dm', 3), ('Bb', 1.5), ('C', 1.5), ('F', 3), ('A', 3), ('Dm', 3)],
        B=fl("D5/1.5~ F5/1.5 | A5/3 | C6/1~ Bb5/.5~ G5/1.5 | A5/3 | Bb5/1.5~ D6/1.5 | C6/1~ A5/.5~ F5/1.5 | G5/1~ E5/.5~ C#5/1.5 | D5/3"),
        PB=[('Dm', 3), ('F', 3), ('Gm', 3), ('F', 3), ('Bb', 3), ('F', 3), ('A7', 3), ('Dm', 3)],
        lead='hum', second='acc', second_oct=0, bpart='acc', b_oct=-1, tutti_second='vc', tutti_oct=-1,
        counter=fl("D3/3 | G2/1.5 D3/1.5 | C3/3 | D3/3 | Bb2/1.5 C3/1.5 | F2/3 | A2/3 | D3/3"), counter_part='vc', tutti_counter=False,
        choir='men', choir_range=(45, 60), call=fl("A3/1.5~ D4/1.5 | Bb4/1.5~ A4/1.5 | r/3 | r/3"), call_part='hum', call_v=.5, intro=4, intro_prog=IP, close_prog=IP + [('Dm', 6)],
        acc=both(bass(P, 'cb', [(0, 3)], 26, 38, v=.5), pad(P, 'glass', 57, 74, n=3, v=.34)), drums=grid(P, [('frame', 'x.....', .5, .62, 60, dict(x={'f': 52}))]), extra=extra,
        night=['hum', 'vc', 'cb', 'men', 'bell', 'drone', 'waves', 'glass', 'wind'])
    form(P, M); return P

def gold():
    P = Piece('Wayfarer - Wound by the Clock', bpm=104, meter=(4, 4), seed=502); P.room = dict(rt60=1.6, hf_rt60=.8, predelay=.014, size=1.0)
    H = (.0015, .015)
    P.part('cel', 'celesta', .1, -20.5, rev=.35, human=H); P.part('kal', 'kalimba', -.3, -24.5, rev=.25, human=H); P.part('horns', 'horns', -.2, -23, rev=.4); P.part('men', 'choir_mo', 0, -26, rev=.42); P.part('bas', 'upright', .1, -25, rev=.18, human=H)
    P.part('vc', 'cellos', .3, -24.5, rev=.28, human=H); P.part('tick', 'block', .45, -28, rev=.2, human=H); P.part('tock', 'block', -.45, -29, rev=.2, human=H); P.part('anv', 'anvil', .2, -30, rev=.4, human=H); P.part('stomp', 'stomp', 0, -27, rev=.25, human=H); P.part('glock', 'glock', -.15, -30, rev=.4, human=H)
    IP = [('Em', 4), ('Em', 2), ('Am/E', 1), ('Em', 1), ('Em', 4), ('Em', 4)]
    def ost(b, prog, f=1.0):      # the works: eighths, always the same shape
        t = b
        for sym, L in prog:
            tones = tones_of(sym, 52, 76); k = 0; x = t
            while x < t + L - 1e-6: P.n('kal', x, tones[[0, 2, 4, 2, 3, 2, 4, 2][k % 8] % len(tones)], .5, .5 * f * (1 if k % 4 == 0 else .8)); x += .5; k += 1
            t += L
    def works(b, bars, f=1.0):
        P.hits('tick', b, 'o.o.o.o.', step=.5, v=.5 * f, bars=bars, pitch=79); P.hits('tock', b, '.o.o.o.o', step=.5, v=.42 * f, bars=bars, pitch=74); P.hits('anv', b, '....x...', step=1, v=.45 * f, bars=max(1, bars // 2), bar_len=8, pitch=76); P.hits('stomp', b, 'x...o...', step=.5, v=.5 * f, bars=bars)
    def extra(P, S): P.hits('tick', P.bar(1), 'o.o.o.o.', step=.5, v=.42, bars=4, pitch=79); P.hits('tock', P.bar(3), '.o.o.o.o', step=.5, v=.36, bars=2, pitch=74); P.hits('tick', P.bar(S['end']), 'o.o.o.o.', step=.5, v=.42, bars=S['stop'] - S['end'], pitch=79)
    M = dict(
        A="B4/1 E5/1 C6/1 B5/1 | G5/1 F#5/1 E5/2 | A4/1 D5/1 B5/1 A5/1 | F#5/1 E5/1 D5/2 | G4/1 C5/1 A5/1 G5/1 | E5/1 D5/1 C5/2 | F#5/1 E5/1 D#5/1 F#5/1 | E5/4",
        PA=[('Em', 2), ('Am/E', 1), ('Em', 1), ('Em', 4), ('D', 2), ('G/D', 1), ('D', 1), ('D', 4), ('C', 2), ('Am/C', 1), ('C', 1), ('C', 4), ('B', 4), ('Em', 4)],
        B="E4/2 G4/2 | F#4/2 D4/2 | E4/2 C5/2 | B4/4 | A4/2 C5/2 | B4/2 G4/2 | F#4/2 D#4/2 | E4/4", PB=[('Em', 4), ('Bm', 4), ('C', 4), ('G', 4), ('Am', 4), ('Em', 4), ('B', 4), ('Em', 4)],
        lead='cel', second='cel', second_oct=0, tutti_second='glock', tutti_oct=1, bpart='horns', b_oct=-0,
        counter="E3/2 C3/1 B2/1 | E3/4 | D3/2 B2/1 A2/1 | D3/4 | C3/2 A2/1 G2/1 | C3/4 | B2/2 F#3/2 | E3/4", counter_part='vc', choir='men', choir_range=(47, 62),
        call="r/4 | B4/1 E5/1 C6/1 B5/1 | r/4 | r/4", call_part='cel', intro=4, intro_prog=IP, close_prog=IP, close_call_part='cel',
        acc=both(ost, bass(P, 'bas', [(0, 1), (None, 1), ('f', 1), (None, 1)], 28, 40, v=.6)), drums=works, extra=extra, night=['cel', 'kal', 'men', 'bas', 'vc', 'tick', 'tock'])
    form(P, M); return P

def green():
    P = Piece('Wayfarer - What Has Grown Here', bpm=80, meter=(6, 8), seed=503); P.room = dict(rt60=2.8, hf_rt60=1.2, predelay=.03, size=1.4)
    P.part('pipes', 'panflute', .15, -21, rev=.45); P.part('hum', 'hum_f', 0, -22, rev=.45); P.part('kal', 'kalimba', -.3, -24, rev=.32); P.part('mar', 'marimba', .3, -26, rev=.3); P.part('log', 'logdrum', -.1, -25, rev=.3); P.part('low', 'cellos', .3, -26, rev=.35)
    P.part('cb', 'basses', .35, -28, rev=.3); P.part('fu', 'choir_fu', 0, -26, rev=.5); P.part('oc', 'ocarina', -.35, -27, rev=.45); P.part('drone', 'drone', 0, -31, rev=.3); P.part('rain', 'rainstick', -.4, -31, rev=.25); P.part('shk', 'shaker', .4, -34, rev=.2)
    IP = [('Em', 3), ('A/E', 3), ('Em', 3), ('Em', 3)]
    def extra(P, S):
        B = P.bar; P.n('drone', B(1), 'E2', (S['stop'] - 1) * 3, .42)
        for k in range(1, S['stop'], 8): P.n('rain', B(k), 60, 7, .55)
        for k in range(S['A2'], S['end']):      # things that answer from further off
            if (k - S['A2']) % 4 == 3: P.mel('oc', B(k, 2.5), "B5/.5~ E6/.5~ D6/.5", v=.42)
        P.arp('mar', B(S['B']), M['PB'], [0, 2, 3, 2, 4, 3], 43, 67, step=.5, v=.42); P.arp('mar', B(S['A3']), M['PA'], [0, 2, 3, 2, 4, 3], 43, 67, step=.5, v=.46)
    M = dict(
        A="B4/1~ E5/.5~ C#6/1.5 | B5/3 | A5/1~ G5/.5~ E5/1.5 | F#5/3 | B4/1~ E5/.5~ G5/1.5 | A5/1~ F#5/.5~ D5/1.5 | E5/1~ D5/.5~ B4/1.5 | E5/3",
        PA=[('Em', 1.5), ('A/E', 1.5), ('Em', 3), ('Em', 3), ('D', 3), ('Em', 3), ('D', 3), ('Em', 1.5), ('Bm', 1.5), ('Em', 3)],
        B="G4/3 | F#4/3 | E4/3 | D4/3 | G4/1.5~ A4/1.5 | B4/3 | A4/1.5~ F#4/1.5 | E4/3", PB=[('Em', 3), ('D', 3), ('A', 3), ('G', 3), ('Em', 1.5), ('D', 1.5), ('G', 3), ('D', 3), ('Em', 3)],
        lead='pipes', second='hum', second_oct=0, tutti_oct=0, bpart='hum', b_oct=1, counter="E3/3 | E3/3 | G3/3 | D3/3 | E3/3 | F#3/3 | E3/1.5 B2/1.5 | E3/3", counter_part='low', choir='fu', choir_range=(59, 74),
        call="r/3 | r/3 | B4/1~ E5/.5~ C#6/1.5 | B5/3", call_part='pipes', intro=4, intro_prog=IP, close_prog=IP + [('Em', 3)],
        acc=both(arp(P, 'kal', [0, 3, 2, 4, 3, 2], 52, 76, step=.5, v=.45), bass(P, 'cb', [(0, 3)], 28, 40, v=.45)), drums=lambda b, bars, f=1.0: (P.hits('log', b, 'x..o..', step=.5, v=.55 * f, bars=bars, pitch=40), P.hits('log', b, '....oo', step=.5, v=.34 * f, bars=bars, pitch=47), P.hits('shk', b, 'o-oo-o', step=.5, v=.4 * f, bars=bars)),
        extra=extra, night=['pipes', 'hum', 'kal', 'log', 'low', 'cb', 'fu', 'drone', 'rain', 'oc'])
    form(P, M); return P

def titan():
    P = Piece('Wayfarer - Sung to the Shell', bpm=64, meter=(4, 4), seed=504); P.room = dict(rt60=3.0, hf_rt60=1.0, predelay=.03, size=1.5)
    P.part('horns', 'horns', -.2, -20.5, rev=.45); P.part('men', 'choir_me', 0, -22.5, rev=.45); P.part('low', 'hum_m', .1, -25, rev=.45); P.part('vc', 'cellos', .3, -24, rev=.32); P.part('cb', 'basses', .35, -26, rev=.3); P.part('heart', 'taiko', 0, -23, rev=.35)
    P.part('gong', 'gong', -.3, -29, rev=.5); P.part('rum', 'rumble', 0, -30, rev=.3); P.part('drone', 'drone', 0, -29, rev=.3); P.part('duduk', 'lowwhistle', .25, -24, rev=.45); P.part('harp', 'harp', -.35, -28, rev=.4); P.part('fr', 'frame', .3, -29, rev=.3)
    IP = [('D', 4), ('Gm/D', 4), ('D', 4), ('D', 4)]
    def heart(b, bars, f=1.0): P.hits('heart', b, 'x-......o-......', step=.25, v=.6 * f, bars=bars, x={'f': 46}); P.hits('fr', b, '......oo......oo', step=.25, v=.4 * f, bars=bars)
    def extra(P, S):
        B = P.bar; P.n('drone', B(1), 'D2', (S['stop'] - 1) * 4, .5); P.n('rum', B(1), 60, (S['stop'] - 1) * 4, .5); P.hits('heart', B(1), 'x-......o-......', step=.25, v=.45, bars=4, x={'f': 46})
        for s in ('A', 'B', 'A3', 'end'): P.n('gong', B(S[s]), 60, 8, .5)
        P.arp('harp', B(S['A3']), M['PA'], [0, 2, 4, 5, 4, 2], 50, 74, step=.5, v=.4)
    M = dict(
        A=fl("A3/1~ D4/1~ Bb4/1.5~ A4/.5 | G4/1~ F#4/1~ Eb4/2 | D4/1~ Eb4/1~ F#4/1~ G4/1 | A4/3 r/1 | A3/1~ D4/1~ C5/1.5~ Bb4/.5 | A4/1~ G4/1~ F#4/2 | G4/1~ F#4/1~ Eb4/1~ C4/1 | D4/4"),
        PA=[('D', 2), ('Gm/D', 1.5), ('D', .5), ('Gm', 2), ('Cm', 2), ('D', 4), ('D', 4), ('D', 2), ('Gm', 2), ('D', 4), ('Cm', 4), ('D', 4)],
        B=fl("D4/2~ Eb4/2 | D4/4 | F#4/2~ G4/2 | A4/4 | Bb4/2~ A4/1~ G4/1 | A4/2~ F#4/2 | G4/1~ F#4/1~ Eb4/2 | D4/4"), PB=[('D', 2), ('Cm', 2), ('D', 4), ('D', 2), ('Gm', 2), ('D', 4), ('Gm', 4), ('D', 4), ('Cm', 4), ('D', 4)],
        lead='horns', second='duduk', second_oct=0, tutti_second='men', tutti_oct=0, bpart='men', b_oct=0, counter=fl("D3/4 | G2/2 C3/2 | D3/4 | D3/4 | D3/2 G3/2 | F#3/4 | C3/4 | D3/4"), counter_part='vc', choir='low', choir_range=(45, 60),
        call=fl("r/4 | r/4 | A3/1~ D4/1~ Bb4/1.5~ A4/.5 | r/4"), call_part='duduk', intro=4, intro_prog=IP, close_prog=IP + [('D', 4)],
        acc=bass(P, 'cb', [(0, 4)], 26, 38, v=.55), drums=heart, extra=extra, night=['duduk', 'low', 'men', 'vc', 'cb', 'heart', 'drone', 'rum', 'harp'])
    form(P, M); return P

ALL = dict(lich=lich, gold=gold, green=green, titan=titan)
if __name__ == '__main__':
    for k in sys.argv[1:] or list(ALL):
        P = ALL[k](); P.render(f'/home/claude/music/out/held_{k}.wav'); P.render(f'/home/claude/music/out/held_{k}_night.wav', variant='night')
