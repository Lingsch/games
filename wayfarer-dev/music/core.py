"""Wayfarer music engine: shared DSP. Every sound is made here; nothing is sampled or downloaded."""
import ctypes, os, math
import numpy as np
from scipy import signal

SR = 44100
_lib = ctypes.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'libcdsp.so'))
_f32p = np.ctypeslib.ndpointer(dtype=np.float32, flags='C_CONTIGUOUS')
_lib.ks_pluck.argtypes = [_f32p, ctypes.c_int, ctypes.c_double, ctypes.c_double, ctypes.c_double, ctypes.c_double, _f32p, ctypes.c_int, ctypes.c_double]
_lib.svf.argtypes = [_f32p, _f32p, ctypes.c_int, ctypes.c_double, _f32p, ctypes.c_double, ctypes.c_int]
_lib.onepole.argtypes = [_f32p, _f32p, ctypes.c_int, ctypes.c_double, _f32p]
_lib.gain_follow.argtypes = [_f32p, _f32p, ctypes.c_int, ctypes.c_double, ctypes.c_double]
_lib.comp_gain.argtypes = [_f32p, _f32p, ctypes.c_int, ctypes.c_double, ctypes.c_double, ctypes.c_double, ctypes.c_double, ctypes.c_double, ctypes.c_double]

RNG = np.random.default_rng(7)
def reseed(s):
    global RNG
    RNG = np.random.default_rng(s)

# ---------- pitch ----------
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(name):
    """'C#4', 'Bb3', 'A4' -> MIDI number. Numbers pass through."""
    if isinstance(name, (int, float)): return name
    s = name.strip(); n = NOTE[s[0].upper()]; i = 1
    while i < len(s) and s[i] in '#b':
        n += 1 if s[i] == '#' else -1; i += 1
    return n + 12 * (int(s[i:]) + 1)
def hz(m): return 440.0 * 2.0 ** ((m - 69) / 12.0)

# ---------- oscillators (band-limited) ----------
def phase_from_freq(f):
    return np.cumsum(f / SR) % 1.0

def _blep(ph, dt):
    c = np.zeros_like(ph)
    m = ph < dt; t = ph[m] / dt[m]; c[m] = t + t - t * t - 1.0
    m = ph > 1.0 - dt; t = (ph[m] - 1.0) / dt[m]; c[m] = t * t + t + t + 1.0
    return c

def saw(f, ph0=0.0):
    """Band-limited sawtooth (polyBLEP) for a per-sample frequency array."""
    dt = np.clip(f / SR, 1e-6, 0.45)
    ph = (np.cumsum(dt) + ph0) % 1.0
    return (2.0 * ph - 1.0) - _blep(ph, dt)

def pulse(f, width=0.5, ph0=0.0):
    dt = np.clip(f / SR, 1e-6, 0.45)
    ph = (np.cumsum(dt) + ph0) % 1.0
    ph2 = (ph + (1.0 - width)) % 1.0
    a = (2.0 * ph - 1.0) - _blep(ph, dt)
    b = (2.0 * ph2 - 1.0) - _blep(ph2, dt)
    return 0.5 * (a - b)

def additive(f, amps, ph0=None):
    """Sum of harmonics k*f with amplitudes amps[k-1]; harmonics above 0.45*SR are dropped sample by sample."""
    ph = np.cumsum(f / SR)
    out = np.zeros_like(f)
    for k, a in enumerate(amps, 1):
        if a == 0: continue
        p0 = 0.0 if ph0 is None else ph0[k - 1]
        s = np.sin(2 * np.pi * (k * ph + p0))
        s[k * f > 0.45 * SR] = 0.0
        out += a * s
    return out

def noise(n):
    return RNG.standard_normal(n).astype(np.float64)

# ---------- envelopes and control ----------
def seg_env(n, pts):
    """Piecewise-linear envelope: pts = [(time_s, level), ...], held after the last point."""
    t = np.arange(n) / SR
    ts = [p[0] for p in pts]; vs = [p[1] for p in pts]
    return np.interp(t, ts, vs)

def adsr(n, a, d, s, r, hold):
    """hold = seconds the key is down. Release starts at hold."""
    a = max(a, 0.002); r = max(r, 0.005)
    pts = [(0, 0), (a, 1), (a + d, s), (max(hold, a + d), s), (max(hold, a + d) + r, 0)]
    if hold < a + d:  # released during attack/decay
        lvl = np.interp(hold, [0, a, a + d], [0, 1, s])
        pts = [(0, 0), (min(a, hold), lvl if hold < a else 1), (hold, lvl), (hold + r, 0)]
    return seg_env(n, pts)

def vibrato(n, rate=5.5, cents=15.0, delay=0.25, ramp=0.3, drift=2.0, ph=None):
    """Pitch multiplier array: vibrato that fades in after `delay`, plus slow random drift (cents)."""
    t = np.arange(n) / SR
    ph = RNG.uniform(0, 2 * np.pi) if ph is None else ph
    rate_j = rate * (1 + 0.04 * np.sin(2 * np.pi * 0.31 * t + RNG.uniform(0, 6)))
    vph = 2 * np.pi * np.cumsum(rate_j) / SR + ph
    amt = np.clip((t - delay) / max(ramp, 1e-3), 0, 1) * cents
    c = amt * np.sin(vph)
    if drift:
        k = max(1, int(SR * 0.25)); w = RNG.standard_normal(n // k + 3)
        c += drift * np.interp(np.arange(n) / k, np.arange(len(w)), w)
    return 2.0 ** (c / 1200.0)

def smooth_noise(n, rate_hz, seed=None):
    """Band-limited random control signal in about [-1, 1] that changes at roughly rate_hz."""
    k = max(1, int(SR / max(rate_hz, 0.01))); w = RNG.standard_normal(n // k + 4)
    x = np.interp(np.arange(n) / k, np.arange(len(w)), w)
    return x / 1.5

# ---------- filters ----------
def biquad(kind, f0, q=0.707, gain_db=0.0):
    """RBJ cookbook biquad as an SOS row."""
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f0 / SR; cw, sw = np.cos(w), np.sin(w); al = sw / (2 * q)
    if kind == 'lp': b = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2]; a = [1 + al, -2 * cw, 1 - al]
    elif kind == 'hp': b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]; a = [1 + al, -2 * cw, 1 - al]
    elif kind == 'bp': b = [al, 0, -al]; a = [1 + al, -2 * cw, 1 - al]
    elif kind == 'peak': b = [1 + al * A, -2 * cw, 1 - al * A]; a = [1 + al / A, -2 * cw, 1 - al / A]
    elif kind == 'lshelf':
        sq = 2 * np.sqrt(A) * al
        b = [A * ((A + 1) - (A - 1) * cw + sq), 2 * A * ((A - 1) - (A + 1) * cw), A * ((A + 1) - (A - 1) * cw - sq)]
        a = [(A + 1) + (A - 1) * cw + sq, -2 * ((A - 1) + (A + 1) * cw), (A + 1) + (A - 1) * cw - sq]
    elif kind == 'hshelf':
        sq = 2 * np.sqrt(A) * al
        b = [A * ((A + 1) + (A - 1) * cw + sq), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - sq)]
        a = [(A + 1) - (A - 1) * cw + sq, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - sq]
    else: raise ValueError(kind)
    b = np.array(b) / a[0]; a = np.array(a) / a[0]
    return np.concatenate([b, a])

def eq(x, *bands):
    """bands: ('lp', 1200, .7), ('peak', 900, 1.0, 4.0), ... applied in series."""
    if not bands: return x
    sos = np.array([biquad(*b) for b in bands])
    return signal.sosfilt(sos, x, axis=-1)

def svf(x, fc, q=0.707, mode=0):
    x = np.ascontiguousarray(x, dtype=np.float32); out = np.zeros_like(x)
    fc = np.ascontiguousarray(np.broadcast_to(fc, x.shape), dtype=np.float32)
    _lib.svf(x, out, len(x), SR, fc, q, mode)
    return out.astype(np.float64)

def onepole(x, fc):
    x = np.ascontiguousarray(x, dtype=np.float32); out = np.zeros_like(x)
    fc = np.ascontiguousarray(np.broadcast_to(fc, x.shape), dtype=np.float32)
    _lib.onepole(x, out, len(x), SR, fc)
    return out.astype(np.float64)

def ks(n, f0, t60, exc, S=0.5):
    out = np.zeros(n, dtype=np.float32); e = np.ascontiguousarray(exc, dtype=np.float32)
    _lib.ks_pluck(out, n, SR, f0, t60, S, e, len(e), 0.0)
    return out.astype(np.float64)

def conv(x, ir):
    return signal.oaconvolve(x, ir)[:len(x)] if len(x) else x

# ---------- resonant bodies and rooms ----------
def modal_ir(modes, dur=0.6, direct=0.0):
    """modes: list of (freq, amp, bandwidth_hz). Returns an impulse response (sum of decaying sines)."""
    n = int(dur * SR); t = np.arange(n) / SR; ir = np.zeros(n)
    for f, a, bw in modes:
        if f >= 0.45 * SR: continue
        # `a` is the height of the resonance peak, so a wide resonance rings briefly but is just as loud at its peak
        ir += a * (2 * np.pi * bw) * np.exp(-np.pi * bw * t) * np.sin(2 * np.pi * f * t + RNG.uniform(0, 0.3))
    ir /= (np.sqrt(np.sum(ir ** 2)) + 1e-12)
    if direct: ir[0] += direct
    return ir

def body_ir(peaks, dense=(300, 7000, 60), tilt_db_oct=-3.0, dur=0.35, direct=0.15, seed=None):
    """A wooden body: a few named resonances (freq, gain_db, Q) plus a dense, irregular field of small modes whose
    level follows a gentle spectral tilt. That irregular fine structure is what makes the sound woody and not synthetic."""
    modes = []
    for f, g, q in peaks:
        modes.append((f, 10 ** (g / 20), f / q))
    lo, hi, count = dense
    fs = np.exp(RNG.uniform(np.log(lo), np.log(hi), count))
    for f in fs:
        g = 10 ** ((tilt_db_oct * np.log2(f / lo) + RNG.normal(0, 4)) / 20) * 0.35
        modes.append((f, g, f / RNG.uniform(15, 45)))
    return modal_ir(modes, dur, direct)

def room_ir(rt60=2.0, hf_rt60=0.9, predelay=0.018, er=10, size=1.0, width=1.0, dur=None, seed=11):
    """Stereo reverb impulse response: early reflections, then a diffuse tail whose highs die faster than its lows."""
    g = np.random.default_rng(seed)
    dur = dur or rt60 * 1.15; n = int(dur * SR); t = np.arange(n) / SR
    bands = [(0, 250, rt60 * 1.1), (250, 1200, rt60), (1200, 4500, (rt60 + hf_rt60) / 2), (4500, 20000, hf_rt60)]
    out = []
    for ch in range(2):
        nz = g.standard_normal(n)
        tail = np.zeros(n)
        for lo, hi, rt in bands:
            b = nz.copy()
            if lo > 0: b = signal.sosfilt([biquad('hp', lo, 0.6)], b)
            if hi < 20000: b = signal.sosfilt([biquad('lp', hi, 0.6)], b)
            tail += b * np.exp(-6.91 * t / max(rt, 0.05))
        onset = np.clip((t - predelay) / (0.04 * size), 0, 1) ** 1.5
        tail *= onset
        # early reflections: a few taps, each slightly filtered
        e = np.zeros(n)
        for k in range(er):
            d = predelay * 0.5 + g.uniform(0.004, 0.07) * size
            i = int(d * SR)
            if i < n: e[i] += g.uniform(0.25, 0.7) * (0.85 ** k) * (1 if g.random() < 0.7 else -1)
        e = signal.sosfilt([biquad('lp', 6000, 0.6)], e)
        out.append(tail / (np.sqrt(np.sum(tail ** 2)) + 1e-12) + 0.35 * e)
    L, R = out
    if width < 1.0:
        m = (L + R) / 2; L = m + (L - m) * width; R = m + (R - m) * width
    return np.stack([L, R])

# ---------- placement ----------
def pan(x, p):
    """Equal-power pan, p in [-1, 1]. Mono in, stereo out."""
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)])

def place(buf, x, t0):
    """Add mono or stereo x into buf (same channel count) starting at t0 seconds."""
    i = int(round(t0 * SR))
    if i < 0: x = x[..., -i:]; i = 0
    if x.ndim == 1:
        n = min(len(x), buf.shape[-1] - i)
        if n > 0: buf[i:i + n] += x[:n]
    else:
        n = min(x.shape[1], buf.shape[1] - i)
        if n > 0: buf[:, i:i + n] += x[:, :n]

def db(x): return 20 * np.log10(np.maximum(np.abs(x), 1e-12))
def undb(d): return 10 ** (d / 20)
def rms(x): return float(np.sqrt(np.mean(np.square(x)) + 1e-20))

# ---------- dynamics ----------
def compress(x, thr=-18, ratio=2.0, knee=6, att=0.02, rel=0.25, makeup=0.0, detect=None):
    """Stereo-linked feed-forward compressor. x: (2, n)."""
    d = x if detect is None else detect
    lev = np.max(np.abs(d), axis=0) if d.ndim == 2 else np.abs(d)
    # RMS-ish detector: smooth the squared level over 10 ms
    lev = np.sqrt(signal.sosfilt([biquad('lp', 30, 0.6)], lev ** 2).clip(1e-12))
    lev_db = db(lev).astype(np.float32); g = np.zeros_like(lev_db)
    _lib.comp_gain(np.ascontiguousarray(lev_db), g, len(g), SR, thr, ratio, knee, att, rel)
    return x * undb(g.astype(np.float64) + makeup)

def limit(x, ceiling_db=-1.5, look=0.005, rel=0.15):
    """Look-ahead brickwall limiter (stereo-linked): the gain starts falling before a peak arrives and recovers slowly."""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    c = undb(ceiling_db); la = max(1, int(look * SR))
    pk = np.max(np.abs(x), axis=0)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    g = minimum_filter1d(g, size=2 * la + 1)
    g = uniform_filter1d(g, size=la + 1)
    gi = np.ascontiguousarray(g, dtype=np.float32); go = np.zeros_like(gi)
    _lib.gain_follow(gi, go, len(gi), SR, rel)
    g = np.minimum(go.astype(np.float64), g)
    return x * g[None, :]

def lufs(x):
    import pyloudnorm as pyln
    m = pyln.Meter(SR)
    return m.integrated_loudness(x.T)
