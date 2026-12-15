"""Wayfarer: dungeons and caves, one for each land's style. Slow and dark: a held drone and chords, the Call in pieces on a lone
instrument, drips, a heartbeat, a far bell. Each is the land above, gone underground."""
import sys; sys.path.insert(0, '/home/claude/music')
from score import *

def cave(name, seed, prog, call, lead, pad, drone_note, low='cellos', drip='kalimba', drip_range=(84, 96), beat=None, bell=None,
         extra=None, room=None, bpm=56, choir=None):
    """prog: (chord, bars); call: (bar, text) lines for the lead; beat: (instrument, pitch, x) heartbeat every bar."""
    P = Piece(name, bpm=bpm, meter=(4, 4), seed=seed); B = P.bar
    P.room = room or dict(rt60=3.6, hf_rt60=1.3, predelay=0.04, size=1.6)     # caves: long, dark echoes
    P.part('pad', pad, 0, -27, rev=.45); P.part('low', low, 0.25, -27, rev=.4); P.part('drone', 'drone', 0, -31, rev=.3)
    P.part('lead', lead, 0.1, -22, rev=.45); P.part('drip', drip, -0.3, -31, rev=.55)
    if beat: P.part('beat', beat[0], -0.1, -29, rev=.35)
    if bell: P.part('bell', 'bell', -0.35, -30, rev=.5)
    if choir: P.part('choir', choir, 0, -29, rev=.5)
    nb = sum(L for _, L in prog)
    P.n('drone', B(1), drone_note, nb * 4 + 4, .5)
    bar = 1; chord_at = {}
    for k, (sym, L) in enumerate(prog):
        b = B(bar)
        for m in voicing(sym, 55, 70, 3): P.n('pad', b, m, 4 * L, .45)
        P.n('low', b, bass_of(sym, 36, 48), 4 * L, .45)
        if choir and k % 2 == 1:
            for m in voicing(sym, 55, 67, 3): P.n('choir', b, m, 4 * L, .35)
        for j in range(L):
            chord_at[bar + j] = sym
            if beat: P.n('beat', b + 4 * j, beat[1], 1, .55, x=beat[2]); P.n('beat', b + 4 * j + .75, beat[1], .5, .35, x=beat[2])
        bar += L
    g = np.random.default_rng(seed)
    for k in range(int(nb * 1.3)):          # drips: single high notes from the chord, at odd moments
        br = int(g.integers(1, nb + 1)); beatp = float(g.choice([1, 1.5, 2.5, 3, 3.5, 4]))
        tones = [m for m in range(*drip_range) if m % 12 in chord_pcs(chord_at[br])]
        if tones: P.n('drip', B(br, beatp), int(g.choice(tones)), .5, float(g.uniform(.25, .45)))
    if bell:
        for br in range(1, nb, 6): P.n('bell', B(br), bell, 4, .3)
    for br, text in call: P.mel('lead', B(br), text, v=.6)
    if extra: extra(P, B, nb)
    P.dynamics = [(B(1), -3), (B(3), 0), (B(nb - 1), 0), (B(nb + 1), -4)]
    return P

def three(unit, fills):
    """A progression of motif units (three bars: under the first two notes, under the sixth, under the resolution) with
    other chords between them. Returns (prog, bars where each unit starts)."""
    prog, starts, bar = [], [], 1
    for f in fills:
        starts.append(bar); prog += [(c, 1) for c in unit]; bar += 3
        prog += f; bar += sum(L for _, L in f)
    starts.append(bar); prog += [(c, 1) for c in unit] + [(unit[0], 2)]
    return prog, starts

def deep_vale():
    prog, st = three(['Dm', 'G', 'Dm'], [[('C', 2), ('A', 1)], [('Bb', 2), ('A', 1)], [('F', 1), ('C', 1), ('A', 1)]])
    call = "A3/2 D4/2 | B4/4~ | A4/4"
    return cave('Wayfarer - Deep (the Vale)', 91, prog, [(b, call) for b in st], 'lowwhistle', 'violins', 'D2', bell='D4', choir='choir_fu')

def deep_north():
    def sea(P, B, nb):
        P.part('waves', 'waves', 0, -36, rev=.2); P.n('waves', B(1), 60, nb * 4 + 4, .6)
    prog, st = three(['Dm', 'Gm/D', 'Dm'], [[('Eb', 2), ('A', 1)], [('Bb', 1), ('Eb', 1), ('A', 1)], [('Bb', 2), ('A', 1)]])
    return cave('Wayfarer - Deep (the Salt Coast)', 92, prog, [(b, "A3/2 D4/2 | Bb4/4~ | A4/4") for b in st],
                'hum_m', 'accchords', 'D2', low='basses', bell='D5', beat=('frame', 60, {'f': 52}), extra=sea, choir='choir_mu')

def deep_west():
    def clock(P, B, nb):
        P.part('tick', 'block', 0.4, -34, rev=.35)
        for k in range(nb * 4): P.n('tick', B(1) + k + .5 * (k % 2), 'E6' if k % 4 else 'B5', .25, .3)
    prog, st = three(['Am', 'Dm/A', 'Am'], [[('Bb', 2), ('E7', 1)], [('Eb', 2), ('E7', 1)], [('Bb', 1), ('F', 1), ('E7', 1)]])
    return cave('Wayfarer - Deep (the Red Reach)', 93, prog, [(b, "E4/2 A4/2 | F5/4~ | E5/4") for b in st],
                'whistling', 'glass', 'A1', low='basses', drip='glock', drip_range=(86, 99), beat=('tom', 'A1', {}), extra=clock)

def deep_south():
    def rain(P, B, nb):
        P.part('rain', 'rainstick', 0.2, -33, rev=.35)
        for br in range(1, nb, 4): P.n('rain', B(br), 60, 5, .45)
        P.part('gong', 'gong', -0.2, -30, rev=.45)
        for br in range(1, nb, 8): P.n('gong', B(br), 'E2', 6, .45)
    prog, st = three(['E', 'Am/E', 'E'], [[('F', 2), ('E', 1)], [('Dm', 1), ('F', 1), ('E', 1)], [('G', 1), ('F', 1), ('E', 1)]])
    return cave('Wayfarer - Deep (the Thornwild)', 94, prog, [(b, "B3/2 E4/2 | C5/4~ | B4/4") for b in st],
                'choir_fo', 'choir_fu', 'E2', low='cellos', beat=('logdrum', 'E3', {}), extra=rain)

def deep_east():
    def forge(P, B, nb):
        P.part('rumble', 'rumble', 0, -38, rev=.15); P.n('rumble', B(1), 60, nb * 4 + 4, .7)
        P.part('anvil', 'anvil', -0.45, -33, rev=.5)
        for br in range(2, nb, 3): P.n('anvil', B(br, 3), 'A5', .25, .35)
    prog, st = three(['D', 'Gm/D', 'D'], [[('Eb', 2), ('D', 1)], [('Cm', 1), ('Eb', 1), ('D', 1)], [('Eb', 2), ('D', 1)]])
    return cave('Wayfarer - Deep (the Cinderlands)', 95, prog, [(b, "A3/2 D4/2 | Bb4/4~ | A4/4") for b in st],
                'horns', 'choir_mo', 'D2', low='basses', beat=('taiko', 60, {'f': 50}), extra=forge)

if __name__ == '__main__':
    which = sys.argv[1:] or ['vale', 'north', 'west', 'south', 'east']
    for w in which:
        P = globals()['deep_' + w](); P.render(f'/home/claude/music/out/deep_{w}.wav', lufs_target=-20.0)
