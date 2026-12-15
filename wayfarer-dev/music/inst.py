"""Wayfarer music engine: the instruments. Each takes a list of notes and the length of the piece in samples and
returns a mono buffer. Notes are dicts: t (start, s), d (length, s), m (MIDI pitch, may be fractional), v (0..1),
slur (bool: joined to the next note without a new attack), art (articulation string), x (extra dict)."""
import numpy as np, zlib
from core import *
import core

# ------------------------------------------------------------------------------------------------------------
# phrases: legato lines for winds, bowed strings and voices are rendered as one continuous tone
# ------------------------------------------------------------------------------------------------------------
def phrases(notes, gap=0.06):
    notes = sorted(notes, key=lambda n: n['t'])
    out, cur = [], []
    for i, n in enumerate(notes):
        cur.append(n)
        nxt = notes[i + 1] if i + 1 < len(notes) else None
        if not (n.get('slur') and nxt is not None and nxt['t'] - (n['t'] + n['d']) < gap):
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out

def phrase_control(ph, glide=0.035, attack=0.03, release=0.08, dip=0.0, tail=0.0):
    """Per-sample frequency (Hz) and amplitude for a phrase. Slurred joins glide in pitch; a dip makes a small
    re-articulation (bow change, tongue) where notes are joined but not slurred."""
    t0 = ph[0]['t']; t1 = ph[-1]['t'] + ph[-1]['d']
    n = int((t1 - t0 + release + tail) * SR) + 1
    t = np.arange(n) / SR
    # pitch: step function smoothed by a short glide
    bt = [p['t'] - t0 for p in ph]; ms = [p['m'] for p in ph]
    idx = np.searchsorted(bt, t, side='right') - 1; idx = np.clip(idx, 0, len(ph) - 1)
    m = np.array(ms)[idx]
    if glide > 0 and len(ph) > 1:
        k = max(1, int(glide * SR)); w = np.ones(k) / k
        m = np.convolve(np.pad(m, (k // 2, k - k // 2 - 1), mode='edge'), w, mode='valid')
    f = hz(m)
    # amplitude: velocity per note, smoothed; attack at the start, release at the end
    vs = np.array([p['v'] for p in ph]); a = vs[idx]
    k = max(1, int(0.04 * SR)); a = np.convolve(np.pad(a, (k // 2, k - k // 2 - 1), mode='edge'), np.ones(k) / k, mode='valid')
    env = np.clip(t / max(attack, 1e-3), 0, 1) ** 0.7
    rel_t = t1 - t0
    env *= np.clip(1 - (t - rel_t) / max(release, 1e-3), 0, 1)
    # re-articulations inside the phrase
    if dip > 0:
        for p, q in zip(ph[:-1], ph[1:]):
            if p.get('slur') and p.get('rearticulate'):
                c = q['t'] - t0
                env *= 1 - dip * np.exp(-((t - c) / 0.02) ** 2)
    return t0, n, f, a * env

def onsets(ph):
    """Times (relative to the phrase) where a new attack is heard: the first note, and joins that are re-articulated."""
    t0 = ph[0]['t']; out = [(0.0, ph[0]['v'])]
    for p, q in zip(ph[:-1], ph[1:]):
        if p.get('rearticulate'): out.append((q['t'] - t0, q['v']))
    return out

def burst(n, lo, hi, dur, amp=1.0):
    """A short band-passed noise burst (chiff, scrape, click)."""
    k = int(dur * SR); b = eq(noise(k), ('hp', lo, 0.7), ('lp', hi, 0.7))
    b *= np.exp(-np.arange(k) / (SR * dur / 3.5)) * amp
    out = np.zeros(n); out[:min(k, n)] = b[:min(k, n)]
    return out

# ------------------------------------------------------------------------------------------------------------
# winds
# ------------------------------------------------------------------------------------------------------------
def _wind(notes, N, harm, breath, chiff, vib_cents, vib_rate=5.2, vib_delay=0.3, attack=0.035, release=0.07, overshoot=0.0, breath_band=(1200, 7000), glide=0.03):
    out = np.zeros(N)
    for ph in phrases(notes):
        t0, n, f, a = phrase_control(ph, glide=glide, attack=attack, release=release, dip=0.45)
        f = f * vibrato(n, rate=vib_rate, cents=vib_cents, delay=vib_delay, ramp=0.35, drift=1.5)
        if overshoot:
            for (c, v) in onsets(ph):
                i = int(c * SR); k = min(n - i, int(0.06 * SR))
                f[i:i + k] *= 2 ** ((overshoot * np.exp(-np.arange(k) / (0.015 * SR))) / 1200)
        tone = additive(f, harm)
        br = eq(noise(n), ('hp', breath_band[0], 0.6), ('lp', breath_band[1], 0.6)) * breath
        br += svf(noise(n) * 0.5, f * 2.0, 2.0, 1) * breath * 0.8   # breath tuned near the pipe's lower harmonics
        y = (tone + br) * a
        for (c, v) in onsets(ph):
            i = int(c * SR)
            y[i:] += burst(n - i, 1800, 6500, 0.035, chiff * v)
        place(out, y, t0)
    return out

def whistle(notes, N, low=False):
    if low:
        y = _wind(notes, N, [1, .22, .07, .025], breath=.03, chiff=.12, vib_cents=14, vib_rate=5.0)
        return eq(y, ('hp', 150), ('lp', 6000, .7))
    y = _wind(notes, N, [1, .38, .17, .07, .035, .015], breath=.035, chiff=.22, vib_cents=9, vib_rate=5.6, vib_delay=.4, overshoot=12)
    return eq(y, ('hp', 400), ('peak', 2600, 1.2, 1.5), ('lp', 9000, .7))

def flute(notes, N):
    y = _wind(notes, N, [1, .45, .2, .1, .05, .03], breath=.045, chiff=.15, vib_cents=16, vib_rate=5.0, vib_delay=.25, attack=.05)
    return eq(y, ('hp', 220), ('lp', 8000, .7))

def panflute(notes, N):
    y = _wind(notes, N, [1, .3, .1, .04], breath=.075, chiff=.42, vib_cents=7, vib_rate=4.8, vib_delay=.45, attack=.045, overshoot=30, breath_band=(900, 6000))
    return eq(y, ('hp', 200), ('peak', 1500, 1, 1.5), ('lp', 7000, .7))

def ocarina(notes, N):
    y = _wind(notes, N, [1, .07, .03], breath=.015, chiff=.08, vib_cents=11, vib_rate=5.0, attack=.05)
    return eq(y, ('hp', 250), ('lp', 6000, .7))

# ------------------------------------------------------------------------------------------------------------
# bowed strings: a sawtooth with vibrato through a wooden body (the vibrato moving each harmonic across the body's
# resonances is what makes it sound like wood and not a synthesizer)
# ------------------------------------------------------------------------------------------------------------
BODIES = {}
def _body(kind, k):
    key = (kind, k)
    if key in BODIES: return BODIES[key]
    core.reseed(1000 + 17 * k + zlib.crc32(kind.encode()) % 1000)
    if kind == 'vln':
        ir = body_ir([(280, 6, 8), (460, 5, 12), (540, 6, 12), (1100, 1, 5), (2500, 9, 2.5), (3300, 7, 3)], dense=(250, 9000, 110), tilt_db_oct=-1.5, dur=0.3, direct=0.1)
    elif kind == 'vla':
        ir = body_ir([(230, 6, 8), (380, 5, 10), (470, 5, 10), (1000, 2, 5), (2200, 7, 2.5)], dense=(200, 8000, 110), tilt_db_oct=-2.0, dur=0.3, direct=0.1)
    elif kind == 'vc':
        ir = body_ir([(100, 4, 6), (180, 3, 8), (230, 2, 8), (550, 4, 5), (1300, 6, 2.5)], dense=(90, 6000, 110), tilt_db_oct=-1.5, dur=0.35, direct=0.15)
    elif kind == 'cb':
        ir = body_ir([(60, 5, 5), (110, 4, 6), (180, 3, 6), (400, 2, 4), (900, 3, 3)], dense=(50, 4000, 90), tilt_db_oct=-3.5, dur=0.4, direct=0.1)
    elif kind == 'harp':
        ir = body_ir([(200, 3, 4), (420, 2, 5), (1000, 1, 4), (2200, 2, 3)], dense=(150, 7000, 70), tilt_db_oct=-2.5, dur=0.25, direct=0.5)
    elif kind == 'mando':
        ir = body_ir([(320, 5, 6), (700, 3, 6), (1500, 2, 4), (3000, 4, 3)], dense=(280, 9000, 90), tilt_db_oct=-2, dur=0.2, direct=0.5)
    elif kind == 'guitar':
        ir = body_ir([(100, 5, 6), (200, 4, 8), (400, 2, 6), (1000, 1, 4), (2500, 2, 3)], dense=(90, 8000, 100), tilt_db_oct=-4, dur=0.3, direct=0.2)
    elif kind == 'box':      # accordion box and reed chambers
        ir = body_ir([(450, 3, 5), (1300, 5, 4), (2600, 4, 4)], dense=(300, 8000, 60), tilt_db_oct=-0.5, dur=0.12, direct=1.2)
    elif kind == 'drum':
        ir = body_ir([(160, 3, 4), (320, 2, 4)], dense=(120, 4000, 40), tilt_db_oct=-4, dur=0.15, direct=0.6)
    else:
        raise ValueError(kind)
    BODIES[key] = ir
    return ir

def bowed(notes, N, kind='vln', voices=1, vib=(5.7, 16), section=False, bright=1.0, att=None):
    """A solo fiddle (voices=1) or a section (voices 4-8). Articulation 'stacc' = short bow; 'trem' = tremolo."""
    nb = 3 if section else 1
    subs = [np.zeros(N) for _ in range(nb)]
    lo = {'vln': 196, 'vla': 130, 'vc': 65, 'cb': 41}[kind]
    for ph in phrases(notes):
        stacc = ph[0].get('art') == 'stacc'
        attack = att if att is not None else (0.02 if stacc else (0.09 if section else 0.045))
        release = 0.06 if stacc else (0.22 if section else 0.12)
        for vi in range(voices):
            jit = RNG.uniform(0, 0.035) if section else 0.0
            det = RNG.normal(0, 6) if section else 0.0
            t0, n, f, a = phrase_control(ph, glide=0.05, attack=attack * RNG.uniform(.8, 1.3), release=release, dip=0.3)
            f = f * 2 ** (det / 1200) * vibrato(n, rate=vib[0] * RNG.uniform(.9, 1.1), cents=vib[1] * RNG.uniform(.7, 1.2), delay=.18 + RNG.uniform(0, .15), ramp=.3, drift=2.5)
            src = saw(f, RNG.uniform())
            # bow pressure: brighter when louder
            fc = np.minimum(f * (4 + 14 * bright * a) + 1400 * bright * a, 12000)
            src = onepole(src, fc) * 0.6 + src * 0.4 * bright
            bown = eq(noise(n), ('hp', 2000, .6), ('lp', 9000, .6)) * 0.04 * (1 + 0.5 * src)
            y = (src + bown) * a
            if ph[0].get('art') == 'trem':
                y *= 0.75 + 0.25 * np.abs(np.sin(np.pi * 13 * RNG.uniform(.9, 1.1) * np.arange(n) / SR))
            for (c, v) in onsets(ph):     # bow changes and attacks: a short scratch
                i = int(c * SR); y[i:] += burst(n - i, 1500, 6000, 0.03, 0.05 * v)
            place(subs[vi % nb], y / np.sqrt(voices), t0 + jit)
    hp = {'vln': 180, 'vla': 120, 'vc': 55, 'cb': 30}[kind]; lp = {'vln': 10000, 'vla': 8000, 'vc': 6000, 'cb': 3000}[kind]
    if not section:
        return eq(conv(subs[0], _body(kind, 0)), ('hp', hp, .6), ('lp', lp, .6))
    out = np.zeros((2, N))
    for k, s in enumerate(subs):            # the desks of a section sit across the stage: left, middle, right
        out += pan(eq(conv(s, _body(kind, k)), ('hp', hp, .6), ('lp', lp, .6)), [-0.45, 0.0, 0.45][k])
    return out

def fiddle(notes, N): return bowed(notes, N, 'vln', 1, vib=(5.9, 14), bright=1.1)
def violins(notes, N): return bowed(notes, N, 'vln', 6, vib=(5.6, 18), section=True, bright=0.8)
def violas(notes, N): return bowed(notes, N, 'vla', 5, vib=(5.4, 18), section=True, bright=0.75)
def cellos(notes, N): return bowed(notes, N, 'vc', 5, vib=(5.2, 16), section=True, bright=0.75)
def basses(notes, N): return bowed(notes, N, 'cb', 4, vib=(5.0, 10), section=True, bright=0.6)

# ------------------------------------------------------------------------------------------------------------
# plucked strings (Karplus-Strong)
# ------------------------------------------------------------------------------------------------------------
def _exc(f0, v, pos=0.3, soft=6.0, noise_mix=0.3):
    """Initial string shape: a pluck at `pos` (a triangle), softened by the finger, with a little noise."""
    P = max(4, int(round(SR / f0)))
    x = np.arange(P) / P
    tri = np.where(x < pos, x / pos, (1 - x) / (1 - pos)); tri -= tri.mean()
    e = tri + noise_mix * RNG.uniform(-1, 1, P)
    e = onepole(np.tile(e, 2), np.full(2 * P, f0 * soft))[P:]
    e -= e.mean()
    return e / (np.max(np.abs(e)) + 1e-9) * v

def plucked(notes, N, kind='harp', t60=None, soft=6.0, pos=0.3, S=0.5, double=0.0, noise_mix=0.3, mute=0.15):
    sub = np.zeros(N)
    for nt in notes:
        f0 = hz(nt['m']); v = nt['v'] ** 1.3
        T = t60(nt['m']) if callable(t60) else t60
        if nt.get('art') == 'damp': n = int((nt['d'] + mute + 0.05) * SR)
        elif 'ring' in nt: n = int((nt['ring'] + mute + 0.05) * SR)
        else: n = int((T * 1.05 + 0.1) * SR)
        strings = [0.0] if not double else [-double, double]
        y = np.zeros(n)
        for k, c in enumerate(strings):
            fk = f0 * 2 ** (c / 1200)
            e = _exc(fk, v, pos=pos * RNG.uniform(.9, 1.1), soft=soft * (0.6 + 0.8 * nt['v']), noise_mix=noise_mix)
            s = ks(n, fk, T, e, S)
            if k: s = np.concatenate([np.zeros(int(RNG.uniform(.002, .007) * SR)), s])[:n]
            y += s
        # damping when the note is let go (art 'damp' or a given ring time)
        if nt.get('art') == 'damp' or 'ring' in nt:
            hold = nt['d'] if nt.get('art') == 'damp' else nt['ring']
            tt = np.arange(n) / SR
            y *= np.clip(1 - (tt - hold) / mute, 0, 1)
        place(sub, y, nt['t'])
    out = conv(sub, _body(kind, 0))
    return out

def harp(notes, N):
    y = plucked(notes, N, 'harp', t60=lambda m: float(np.clip(7.5 - (m - 36) * 0.11, 1.2, 7.5)), soft=14, pos=0.45, S=0.5, noise_mix=0.1)
    return eq(y, ('hp', 55), ('lp', 7500, .6))

def mandolin(notes, N):
    expanded = []
    for nt in notes:
        if nt.get('art') == 'trem':      # tremolo picking: fast repeated strokes
            k = 0; step = 1 / 13.0; t = nt['t']
            while t < nt['t'] + nt['d'] - 0.02:
                expanded.append(dict(nt, t=t, d=step, v=nt['v'] * (0.85 if k % 2 else 0.7) * RNG.uniform(.9, 1.05), art=''))
                t += step * RNG.uniform(.95, 1.05); k += 1
        else: expanded.append(nt)
    y = plucked(expanded, N, 'mando', t60=lambda m: float(np.clip(1.6 - (m - 55) * 0.02, 0.6, 1.6)), soft=24, pos=0.12, S=0.47, double=2.5, noise_mix=0.6)
    return eq(y, ('hp', 150), ('peak', 2500, 1, 2), ('lp', 9000, .6))

def guitar(notes, N, nylon=False):
    y = plucked(notes, N, 'guitar', t60=lambda m: float(np.clip(3.5 - (m - 40) * 0.05, 0.8, 3.5)), soft=6 if nylon else 11, pos=0.18 if not nylon else 0.25, S=0.5 if nylon else 0.48, noise_mix=0.35)
    return eq(y, ('hp', 70), ('lp', 7000 if nylon else 9000, .6))

def upright(notes, N):
    y = plucked(notes, N, 'guitar', t60=lambda m: float(np.clip(2.6 - (m - 28) * 0.04, 0.9, 2.6)), soft=3.0, pos=0.22, S=0.5, noise_mix=0.15)
    return eq(y, ('hp', 35), ('peak', 90, 1, 2), ('lp', 2500, .6))

# ------------------------------------------------------------------------------------------------------------
# reeds: the accordion
# ------------------------------------------------------------------------------------------------------------
def accordion(notes, N, musette=11.0, voices=(0, 1, -1), legato=True):
    sub = np.zeros(N)
    for ph in (phrases(notes) if legato else [[n] for n in notes]):
        t0, n, f, a = phrase_control(ph, glide=0.012, attack=0.03, release=0.06)
        shake = 1 + 0.03 * smooth_noise(n, 3)            # bellows are never quite steady
        y = np.zeros(n)
        for k in voices:
            fk = f * 2 ** (k * musette / 1200) * (1 + 0.0004 * smooth_noise(n, 0.7))
            y += pulse(fk, 0.32, RNG.uniform()) * 0.6 + saw(fk, RNG.uniform()) * 0.4
        y = onepole(y, np.minimum(f * 16 + 2000, 9000)) * 0.6 + y * 0.4
        for (c, v) in onsets(ph):
            i = int(c * SR); y[i:] *= 1.0
        place(sub, y * a * shake / len(voices), t0)
    out = conv(sub, _body('box', 0))
    return eq(out, ('hp', 110, .6), ('peak', 1500, .9, 3), ('lp', 8000, .6))

# ------------------------------------------------------------------------------------------------------------
# voices: a choir of glottal sources through vowel formants
# ------------------------------------------------------------------------------------------------------------
VOWELS = {
    'm': {'a': [(730, 0, 80), (1090, -5, 90), (2440, -14, 120), (3300, -22, 150)], 'o': [(570, 0, 80), (840, -6, 90), (2410, -18, 120), (3300, -26, 150)],
          'u': [(300, 0, 70), (870, -10, 90), (2240, -24, 120), (3300, -30, 150)], 'e': [(530, 0, 80), (1840, -8, 100), (2480, -14, 120), (3300, -22, 150)],
          'n': [(260, 0, 60), (2000, -26, 200), (2700, -30, 200)]},
    'f': {'a': [(850, 0, 90), (1220, -5, 100), (2810, -14, 130), (3800, -22, 160)], 'o': [(590, 0, 85), (920, -6, 95), (2710, -18, 130), (3800, -26, 160)],
          'u': [(370, 0, 75), (950, -10, 95), (2670, -24, 130), (3800, -30, 160)], 'e': [(610, 0, 85), (2330, -8, 110), (2990, -14, 130), (3800, -22, 160)],
          'n': [(300, 0, 70), (2300, -26, 200), (3000, -30, 200)]},
}
def choir(notes, N, sex='m', vowel='a', voices=8, vib=(5.2, 22), breath=0.06, att=0.28, rel=0.45):
    subs = [np.zeros(N), np.zeros(N)]
    for ph in phrases(notes):
        for vi in range(voices):
            jit = RNG.uniform(0, 0.06)
            t0, n, f, a = phrase_control(ph, glide=0.07, attack=att * RNG.uniform(.8, 1.3), release=rel)
            f = f * 2 ** (RNG.normal(0, 8) / 1200) * vibrato(n, rate=vib[0] * RNG.uniform(.9, 1.12), cents=vib[1] * RNG.uniform(.6, 1.2), delay=.25 + RNG.uniform(0, .2), ramp=.4, drift=4)
            src = saw(f, RNG.uniform())
            src = onepole(src, np.full(n, 900.0 if sex == 'm' else 1600.0)) * 0.8 + src * 0.2
            asp = eq(noise(n), ('hp', 1200, .6)) * breath
            place(subs[vi % 2], (src + asp) * a / np.sqrt(voices), t0 + jit)
    res = np.zeros((2, N))
    for k, sub in enumerate(subs):
        out = np.zeros(N)
        for fq, g, bw in VOWELS[sex][vowel]:
            out += eq(sub, ('bp', fq, fq / bw)) * undb(g)
        if vowel == 'n': out = eq(out, ('lp', 900, .6))
        res += pan(eq(out, ('hp', 80 if sex == 'm' else 150, .6)), [-0.35, 0.35][k])
    return res

# ------------------------------------------------------------------------------------------------------------
# brass: horns with a brightness that follows how hard they are blown
# ------------------------------------------------------------------------------------------------------------
def horns(notes, N, voices=3, mellow=1.0):
    sub = np.zeros(N)
    for ph in phrases(notes):
        for vi in range(voices):
            jit = RNG.uniform(0, 0.025)
            t0, n, f, a = phrase_control(ph, glide=0.06, attack=0.07, release=0.18)
            f = f * 2 ** (RNG.normal(0, 4) / 1200) * vibrato(n, rate=4.8, cents=6, delay=.5, ramp=.5, drift=2)
            tt = np.arange(n) / SR
            for (c, v) in onsets(ph):                     # each attack starts a little flat
                i = int(c * SR); k = min(n - i, int(0.08 * SR))
                f[i:i + k] *= 2 ** ((-22 * np.exp(-np.arange(k) / (0.02 * SR))) / 1200)
            src = saw(f, RNG.uniform())
            blaze = np.zeros(n)
            for (c, v) in onsets(ph):
                blaze += v * np.exp(-np.maximum(tt - c, 0) / 0.12) * (tt >= c)
            fc = np.minimum(f * (1.3 + (1.8 + 4.5 * a + 3 * blaze) / mellow), 4200)
            y = svf(src, fc, 0.8, 0)
            place(sub, y * a / np.sqrt(voices), t0 + jit)
    return eq(sub, ('hp', 60), ('peak', 480, 1, 2.5), ('hshelf', 2200, .7, -5), ('lp', 5000, .6))

# ------------------------------------------------------------------------------------------------------------
# struck: bars, bells, drums (modal synthesis)
# ------------------------------------------------------------------------------------------------------------
def modal(n, f0, modes, pitch_drop=0.0, drop_t=0.02):
    """modes: list of (ratio, amp, t60). Returns n samples."""
    t = np.arange(n) / SR
    bend = 1 + pitch_drop * np.exp(-t / drop_t) if pitch_drop else 1.0
    out = np.zeros(n)
    for r, a, T in modes:
        f = f0 * r
        if f >= 0.45 * SR: continue
        ph = 2 * np.pi * np.cumsum(f * bend) / SR if pitch_drop else 2 * np.pi * f * t
        out += a * np.exp(-6.91 * t / T) * np.sin(ph + RNG.uniform(0, 0.2))
    return out

def _struck(notes, N, fn):
    out = np.zeros(N)
    for nt in notes:
        y = fn(nt)
        place(out, y, nt['t'])
    return out

def marimba(notes, N):
    def one(nt):
        f0 = hz(nt['m']); v = nt['v']; T = float(np.clip(1.5 - (nt['m'] - 45) * 0.03, 0.35, 1.5))
        n = int((T * 1.2) * SR)
        y = modal(n, f0, [(1, 1.0, T), (3.99, 0.25 + 0.35 * v, 0.22), (9.2, 0.06 + 0.1 * v, 0.06)])
        k = int(0.0015 * SR); y[:k] *= np.linspace(0, 1, k)
        y += burst(n, 200, 2500, 0.012, 0.08 * v)
        return y * v ** 1.2
    return eq(_struck(notes, N, one), ('hp', 80), ('lp', 9000))

def kalimba(notes, N):
    def one(nt):
        f0 = hz(nt['m']); v = nt['v']; n = int(1.6 * SR)
        y = modal(n, f0, [(1, 1.0, 1.4), (5.93, 0.22 * v, 0.2), (13.0, 0.08 * v, 0.07)], pitch_drop=0.006, drop_t=0.03)
        y += burst(n, 1500, 6000, 0.006, 0.1 * v)
        return y * v ** 1.2
    return eq(_struck(notes, N, one), ('hp', 150), ('peak', 500, 1, 2))

def glock(notes, N, celesta=False):
    def one(nt):
        f0 = hz(nt['m']); v = nt['v']; n = int(3 * SR)
        if celesta:
            y = modal(n, f0, [(1, 1.0, 1.5), (2.0, .12, .5), (3.0, .04, .2)])
            y += burst(n, 300, 1500, 0.01, 0.05 * v)
        else:
            y = modal(n, f0, [(1, 1.0, 2.6), (2.76, .3 * v, .8), (5.40, .12 * v, .3), (8.93, .06, .15)])
            y += burst(n, 4000, 12000, 0.004, 0.1 * v)
        return y * v ** 1.2
    return eq(_struck(notes, N, one), ('hp', 300))

def bell(notes, N, size=1.0):
    """Church or ship's bell: hum, prime, minor-third tierce, quint, nominal and higher partials, some doubled for beating."""
    P = [(0.5, .35, 9), (1.0, .5, 6.5), (1.19, .42, 5), (1.505, .22, 4), (2.0, 1.0, 5), (2.52, .28, 3), (2.66, .22, 2.6), (3.01, .18, 2.2), (4.03, .12, 1.6), (5.4, .07, 1.1)]
    def one(nt):
        f0 = hz(nt['m']); v = nt['v']; n = int(9 * size * SR)
        modes = []
        for r, a, T in P:
            modes.append((r, a, T * size)); modes.append((r * 1.0012, a * 0.6, T * size * 0.9))
        y = modal(n, f0 / 2, modes)   # the strike note is the nominal (2.0)
        y += burst(n, 2000, 9000, 0.01, 0.2 * v)
        return y * v
    return eq(_struck(notes, N, one), ('hp', 90))

def _rolls(notes, rate=17.0, v0=0.25):
    """Expand art 'roll' notes into fast single strokes that grow from soft to the note's level."""
    out = []
    for nt in notes:
        if nt.get('art') != 'roll': out.append(nt); continue
        t = nt['t']; k = 0
        while t < nt['t'] + nt['d']:
            u = (t - nt['t']) / max(nt['d'], 1e-3)
            out.append(dict(nt, t=t, d=0.05, v=nt['v'] * (v0 + (1 - v0) * u ** 1.6) * RNG.uniform(.85, 1.1), art=''))
            t += 1 / rate * RNG.uniform(.9, 1.1); k += 1
    return out

def timpani(notes, N):
    notes = _rolls(notes)
    def one(nt):
        f0 = hz(nt['m']); v = nt['v']; n = int(3.5 * SR)
        y = modal(n, f0, [(1, 1, 3.0), (1.504, .55, 1.9), (1.742, .25, 1.1), (2.0, .3, 1.4), (2.245, .18, 1.0), (2.494, .14, .9), (2.8, .08, .7)], pitch_drop=0.012, drop_t=0.05)
        y += burst(n, 80, 900, 0.03, 0.35 * v)
        return y * v ** 1.3
    return eq(_struck(notes, N, one), ('hp', 40), ('lp', 6000))

def drum(notes, N, kind='bodhran'):
    """Frame drums, taiko and stomps. Pitch of a hit may be set in x['f']."""
    def one(nt):
        v = nt['v']; x = nt.get('x', {})
        if kind == 'bodhran':
            f0 = x.get('f', 96) * RNG.uniform(.97, 1.03); n = int(0.7 * SR)
            y = modal(n, f0, [(1, 1, .38), (1.59, .5, .22), (2.14, .35, .16), (2.30, .22, .13), (2.65, .15, .1), (2.92, .1, .08), (3.5, .07, .06)], pitch_drop=0.15, drop_t=0.018)
            y += burst(n, 1500, 5000, 0.008, 0.35 * v)
        elif kind == 'taiko':
            f0 = x.get('f', 62) * RNG.uniform(.98, 1.02); n = int(1.8 * SR)
            y = modal(n, f0, [(1, 1, 1.0), (1.5, .45, .6), (1.98, .3, .45), (2.44, .18, .35), (2.9, .12, .25)], pitch_drop=0.32, drop_t=0.03)
            y += burst(n, 400, 2500, 0.02, 0.45 * v)
        elif kind == 'frame':
            f0 = x.get('f', 70) * RNG.uniform(.97, 1.03); n = int(1.0 * SR)
            y = modal(n, f0, [(1, 1, .6), (1.59, .45, .35), (2.14, .3, .25), (2.65, .15, .15)], pitch_drop=0.12, drop_t=0.025)
            y += burst(n, 600, 3000, 0.012, 0.2 * v)
        elif kind == 'stomp':
            n = int(0.5 * SR)
            y = modal(n, 58, [(1, 1, .22), (1.6, .4, .15), (2.8, .2, .1)], pitch_drop=0.6, drop_t=0.012)
            y += burst(n, 60, 500, 0.06, 0.5) + burst(n, 1000, 4000, 0.01, 0.12)
        elif kind == 'log':
            f0 = hz(nt['m']); n = int(0.6 * SR)
            y = modal(n, f0, [(1, 1, .42), (2.57, .35 * v, .14), (4.3, .15 * v, .06)])
            y += burst(n, 800, 4000, 0.006, 0.12 * v)
        elif kind == 'block':
            f0 = hz(nt['m']); n = int(0.25 * SR)
            y = modal(n, f0, [(1, 1, .1), (2.2, .4, .05)]) + burst(n, 2000, 7000, 0.004, 0.2)
        else: raise ValueError(kind)
        return y * v ** 1.4
    out = _struck(notes, N, one)
    if kind in ('bodhran', 'frame', 'taiko', 'stomp'): out = conv(out, _body('drum', 0))
    return eq(out, ('hp', 35))

def shaker(notes, N):
    def one(nt):
        v = nt['v']; n = int(0.12 * SR); y = np.zeros(n)
        for g in range(14):                          # beads: many tiny grains
            i = int(RNG.uniform(0, 0.035) * SR); k = int(0.008 * SR)
            if i + k < n: y[i:i + k] += RNG.standard_normal(k) * np.hanning(k) * RNG.uniform(.3, 1)
        y = eq(y, ('hp', 3500), ('lp', 11000))
        y *= np.exp(-np.arange(n) / (0.03 * SR))
        return y * v
    return _struck(notes, N, one)

def clap(notes, N):
    def one(nt):
        v = nt['v']; n = int(0.2 * SR); y = np.zeros(n)
        for d in (0, .009, .018):
            i = int((d + RNG.uniform(0, .003)) * SR); k = int(0.004 * SR); y[i:i + k] += RNG.standard_normal(k)
        i = int(0.02 * SR); y[i:] += RNG.standard_normal(n - i) * np.exp(-np.arange(n - i) / (0.025 * SR)) * 0.5
        return eq(y, ('bp', 1100, .7), ('hp', 500)) * v
    return _struck(notes, N, one)

def cymbal(notes, N):
    """A suspended cymbal roll or swell: art 'swell' grows over the note's length; otherwise a soft crash."""
    def one(nt):
        v = nt['v']; d = nt['d']; n = int((d + 2.5) * SR); t = np.arange(n) / SR
        y = eq(noise(n), ('hp', 2500), ('lp', 13000))
        for f in RNG.uniform(2500, 9000, 12): y += 0.15 * np.sin(2 * np.pi * f * t + RNG.uniform(0, 6))
        if nt.get('art') == 'swell': env = np.clip(t / d, 0, 1) ** 2.2 * np.exp(-np.maximum(t - d, 0) / 0.7)
        else: env = np.exp(-t / 1.1) * np.clip(t / 0.003, 0, 1)
        return y * env * v * 0.3
    return _struck(notes, N, one)

def gong(notes, N):
    def one(nt):
        v = nt['v']; n = int(7 * SR); t = np.arange(n) / SR; y = np.zeros(n)
        f0 = hz(nt['m'])
        for k in range(40):
            f = f0 * np.exp(RNG.uniform(0, np.log(30))); a = (f0 / f) ** 0.4 * RNG.uniform(.3, 1)
            bloom = 1 - np.exp(-t / (0.02 + 0.4 * np.log(f / f0) / np.log(30)))
            y += a * bloom * np.exp(-6.91 * t / (6 * (f0 / f) ** 0.25)) * np.sin(2 * np.pi * f * t + RNG.uniform(0, 6))
        y += burst(n, 100, 1200, 0.05, 0.6)
        return y * v / 8
    return eq(_struck(notes, N, one), ('hp', 40))

def rainstick(notes, N):
    def one(nt):
        d = nt['d']; v = nt['v']; n = int((d + 0.3) * SR); y = np.zeros(n)
        cnt = int(d * 420)
        for i in range(cnt):
            tt = RNG.uniform(0, d) ** 1.25 / d ** 0.25; j = int(tt * SR); k = int(0.002 * SR)
            if j + k < n: y[j:j + k] += RNG.standard_normal(k) * np.hanning(k) * RNG.uniform(.2, 1) * (1 - tt / d * 0.6)
        return eq(y, ('hp', 2500), ('lp', 9000)) * v * 0.5
    return _struck(notes, N, one)

# ------------------------------------------------------------------------------------------------------------
# air and water: textures that sit under the music
# ------------------------------------------------------------------------------------------------------------
def waves(notes, N):
    out = np.zeros(N)
    for nt in notes:
        n = int(nt['d'] * SR); t = np.arange(n) / SR; period = nt.get('x', {}).get('period', 7.5)
        swell = 0.55 + 0.45 * np.sin(2 * np.pi * t / period + RNG.uniform(0, 6)) ** 3
        body = eq(noise(n), ('lp', 500), ('hp', 60)) * 0.6
        foam = eq(noise(n), ('hp', 1200), ('lp', 4500)) * 0.12 * np.clip(np.sin(2 * np.pi * t / period + 1.1), 0, 1) ** 4
        y = (body * swell + foam) * nt['v']
        y *= np.clip(t / 2, 0, 1) * np.clip((nt['d'] - t) / 2, 0, 1)
        place(out, y, nt['t'])
    return out

def wind(notes, N):
    out = np.zeros(N)
    for nt in notes:
        n = int(nt['d'] * SR); t = np.arange(n) / SR
        fc = 500 + 380 * smooth_noise(n, 0.25) + 160 * np.sin(2 * np.pi * t / 9)
        y = svf(noise(n) * 0.5, np.maximum(fc, 150), 3.0, 1) * (0.6 + 0.4 * smooth_noise(n, 0.15))
        y *= np.clip(t / 2.5, 0, 1) * np.clip((nt['d'] - t) / 2.5, 0, 1) * nt['v']
        place(out, y, nt['t'])
    return out

def drone(notes, N, bright=0.5):
    """A held organ-like reed drone (bagpipe drones, hurdy-gurdy)."""
    out = np.zeros(N)
    for nt in notes:
        n = int((nt['d'] + 1.0) * SR); t = np.arange(n) / SR
        f = hz(nt['m']) * (1 + 0.0006 * smooth_noise(n, 0.5))
        y = saw(f) * 0.6 + pulse(f * 1.0015, 0.4) * 0.4
        y = onepole(y, np.full(n, hz(nt['m']) * (3 + 8 * bright)))
        env = np.clip(t / 1.2, 0, 1) * np.clip((nt['d'] + 1.0 - t) / 1.0, 0, 1)
        place(out, y * env * nt['v'], nt['t'])
    return eq(out, ('hp', 40), ('peak', 900, 1, 2))

def pad(notes, N, warmth=1.0):
    """A soft 'glass' pad: detuned sine partials with a slow bloom, for night and dream."""
    out = np.zeros(N)
    for nt in notes:
        n = int((nt['d'] + 2.0) * SR); t = np.arange(n) / SR; f0 = hz(nt['m']); y = np.zeros(n)
        for k, a in enumerate([1, .4, .25, .12, .06], 1):
            for d in (-4, 4):
                y += a * np.sin(2 * np.pi * f0 * k * 2 ** (d / 1200) * t + RNG.uniform(0, 6))
        env = np.clip(t / 1.4, 0, 1) ** 1.5 * np.clip((nt['d'] + 2.0 - t) / 2.0, 0, 1)
        place(out, y * env * nt['v'] / 4, nt['t'])
    return eq(out, ('hp', 100), ('lp', 4000 * warmth))

def whistling(notes, N):
    """A man whistling: nearly a pure tone, sliding between notes, with a wide slow vibrato."""
    y = _wind(notes, N, [1, .025, .01], breath=.012, chiff=.03, vib_cents=22, vib_rate=5.6, vib_delay=.35, attack=.06, release=.09, glide=0.09, breath_band=(2500, 9000))
    return eq(y, ('hp', 400), ('lp', 8000, .7))

def harmonica(notes, N):
    """A diatonic harmonica: one reed pair, nasal, each note bent up into pitch."""
    sub = np.zeros(N)
    for ph in phrases(notes):
        t0, n, f, a = phrase_control(ph, glide=0.03, attack=0.025, release=0.07)
        for (c, v) in onsets(ph):          # the bend: each attack starts a little flat and rises
            i = int(c * SR); k = min(n - i, int(0.12 * SR))
            f[i:i + k] *= 2 ** ((-45 * np.exp(-np.arange(k) / (0.035 * SR))) / 1200)
        f = f * vibrato(n, rate=5.5, cents=8, delay=.35, ramp=.3, drift=2)
        y = pulse(f, 0.42, RNG.uniform()) * 0.7 + saw(f * 1.002, RNG.uniform()) * 0.3
        y = onepole(y, np.minimum(f * 12 + 1500, 8000))
        trem = 1 + 0.1 * np.sin(2 * np.pi * 5.2 * np.arange(n) / SR) * np.clip(np.arange(n) / SR - 0.4, 0, 1)
        place(sub, y * a * trem, t0)
    return eq(sub, ('hp', 250), ('peak', 1250, 1.2, 5), ('peak', 2300, 1.5, 3), ('lp', 6000, .6))

def anvil(notes, N):
    def one(nt):
        f0 = hz(nt['m']); v = nt['v']; n = int(1.6 * SR)
        y = modal(n, f0, [(1, 1, 1.1), (2.16, .6, .8), (2.91, .45, .6), (3.81, .3, .45), (5.12, .2, .3), (6.4, .12, .2)])
        y += burst(n, 2500, 11000, 0.006, 0.5 * v)
        return y * v ** 1.2
    return eq(_struck(notes, N, one), ('hp', 300))

def rumble(notes, N):
    """The ground under a volcano: a slow, deep, uneven roar."""
    out = np.zeros(N)
    for nt in notes:
        n = int(nt['d'] * SR); t = np.arange(n) / SR
        y = eq(noise(n), ('lp', 140, .7), ('hp', 25, .7)) * (0.55 + 0.45 * smooth_noise(n, 0.3))
        y *= np.clip(t / 3, 0, 1) * np.clip((nt['d'] - t) / 3, 0, 1) * nt['v']
        place(out, y, nt['t'])
    return out

def tom(notes, N):
    """A low hand drum or tom, pitched by the note."""
    def one(nt):
        f0 = hz(nt['m']); v = nt['v']; n = int(0.9 * SR)
        y = modal(n, f0, [(1, 1, .5), (1.5, .35, .3), (2.1, .2, .2), (2.6, .1, .12)], pitch_drop=0.18, drop_t=0.03)
        y += burst(n, 300, 2500, 0.01, 0.2 * v)
        return y * v ** 1.3
    return eq(_struck(notes, N, one), ('hp', 40))

INSTRUMENTS = {
    'whistle': whistle, 'lowwhistle': lambda n, N: whistle(n, N, low=True), 'flute': flute, 'panflute': panflute, 'ocarina': ocarina,
    'fiddle': fiddle, 'violins': violins, 'violas': violas, 'cellos': cellos, 'basses': basses,
    'harp': harp, 'mandolin': mandolin, 'guitar': guitar, 'nylon': lambda n, N: guitar(n, N, nylon=True), 'upright': upright,
    'accordion': accordion, 'accchords': lambda n, N: accordion(n, N, legato=False),
    'choir_m': lambda n, N: choir(n, N, 'm', 'a'), 'choir_f': lambda n, N: choir(n, N, 'f', 'a'),
    'choir_mo': lambda n, N: choir(n, N, 'm', 'o'), 'choir_fo': lambda n, N: choir(n, N, 'f', 'o'),
    'choir_mu': lambda n, N: choir(n, N, 'm', 'u'), 'choir_fu': lambda n, N: choir(n, N, 'f', 'u'),
    'hum_m': lambda n, N: choir(n, N, 'm', 'n', breath=0.02), 'hum_f': lambda n, N: choir(n, N, 'f', 'n', breath=0.02),
    'horns': horns, 'marimba': marimba, 'kalimba': kalimba, 'glock': glock, 'celesta': lambda n, N: glock(n, N, celesta=True), 'bell': bell,
    'shipbell': lambda n, N: bell(n, N, size=0.7), 'timpani': timpani,
    'bodhran': lambda n, N: drum(n, N, 'bodhran'), 'taiko': lambda n, N: drum(n, N, 'taiko'), 'frame': lambda n, N: drum(n, N, 'frame'),
    'stomp': lambda n, N: drum(n, N, 'stomp'), 'logdrum': lambda n, N: drum(n, N, 'log'), 'block': lambda n, N: drum(n, N, 'block'),
    'shaker': shaker, 'clap': clap, 'cymbal': cymbal, 'gong': gong, 'rainstick': rainstick,
    'waves': waves, 'wind': wind, 'drone': drone, 'pad': pad,
    'whistling': whistling, 'harmonica': harmonica, 'anvil': anvil, 'rumble': rumble, 'tom': tom,
    'glass': lambda n, N: pad(n, N, warmth=1.6), 'choir_fe': lambda n, N: choir(n, N, 'f', 'e'), 'choir_me': lambda n, N: choir(n, N, 'm', 'e'),
}
