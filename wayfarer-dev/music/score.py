"""Wayfarer music engine: writing music down (beats, bars, melodies, chords, patterns) and turning it into a mix."""
import re, math, json, os, subprocess
import numpy as np, zlib
from core import *
import core, inst

# ------------------------------------------------------------------------------------------------------------
# harmony
# ------------------------------------------------------------------------------------------------------------
QUAL = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11], 'sus4': [0, 5, 7], 'sus2': [0, 2, 7],
        'dim': [0, 3, 6], 'aug': [0, 4, 8], '5': [0, 7], 'add9': [0, 4, 7, 14], 'madd9': [0, 3, 7, 14], '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], 'm9': [0, 3, 7, 10, 14]}
def chord(sym):
    """'D', 'Bm', 'G/B', 'Asus4', 'Em7' -> (root pitch class, [intervals], bass pitch class)."""
    m = re.match(r'^([A-G][#b]?)(maj7|m7|m9|madd9|m6|m|7|sus4|sus2|dim|aug|5|add9|6)?(?:/([A-G][#b]?))?$', sym)
    if not m: raise ValueError(sym)
    r = midi(m.group(1) + '0') % 12; q = QUAL[m.group(2) or '']; b = midi(m.group(3) + '0') % 12 if m.group(3) else r
    return r, q, b

def chord_pcs(sym):
    r, q, b = chord(sym); return sorted(set((r + i) % 12 for i in q))

def voicing(sym, lo, hi, n=4, prev=None):
    """Notes of a chord between lo and hi (MIDI), n of them, close to the previous voicing if given."""
    pcs = chord_pcs(sym)
    cands = [m for m in range(int(lo), int(hi) + 1) if m % 12 in pcs]
    if not cands: return []
    if prev:
        c = np.mean(prev); cands.sort(key=lambda m: abs(m - c))
        pick = []
        for pc in pcs:       # make sure each chord tone is there once if we can
            for m in cands:
                if m % 12 == pc and m not in pick: pick.append(m); break
        for m in cands:
            if len(pick) >= n: break
            if m not in pick: pick.append(m)
        return sorted(pick[:n])
    # spread from the bottom
    out = []; i = 0
    step = max(1, len(cands) // n)
    while len(out) < n and i < len(cands): out.append(cands[i]); i += step
    return sorted(out)

def bass_of(sym, lo=36, hi=50):
    r, q, b = chord(sym)
    for m in range(lo, hi + 1):
        if m % 12 == b: return m
    return lo + b

# ------------------------------------------------------------------------------------------------------------
# the piece
# ------------------------------------------------------------------------------------------------------------
class Piece:
    def __init__(self, name, bpm, meter=(4, 4), seed=1):
        self.name = name; self.meter = meter; self.bpb = meter[0] * 4 / meter[1]
        self.tempo = [(0.0, float(bpm), float(bpm))]       # (beat, bpm at start, bpm at end of segment)
        self.parts = {}; self.order = []; self.end = 0.0; self.seed = seed
        self.room = dict(rt60=2.2, hf_rt60=1.0, predelay=0.02, size=1.0)
        self.markers = []
        self.dynamics = []          # [(beat, dB)]: the whole band louder or softer, section by section
        self.master_eq = []
        self.night_tempo = 0.9       # night versions: a little slower,
        self.night_vel = 0.82        # played softer,
        self.night_dynamics = None   # with their own shape (default: the day's, 3 dB down),
        self.night_lufs = -20.0      # and a little quieter overall

    # ---- time ----
    def bar(self, b, beat=1.0):
        """1-based bar and beat -> beat position."""
        return (b - 1) * self.bpb + (beat - 1)

    def set_tempo(self, beat, bpm, to=None):
        self.tempo = [t for t in self.tempo if t[0] < beat] + [(float(beat), float(bpm), float(to if to else bpm))]
        self.tempo.sort()

    def sec(self, beat):
        s = 0.0; segs = self.tempo + [(1e9, 0, 0)]
        for (b0, v0, v1), (b1, _, _) in zip(segs[:-1], segs[1:]):
            if beat <= b0: break
            e = min(beat, b1); L = e - b0
            if v0 == v1: s += L * 60 / v0
            else:
                # linear tempo change across the segment up to the next tempo point (if any)
                span = (b1 - b0) if b1 < 1e8 else max(self.end - b0, 1e-9)
                va = v0; vb = v0 + (v1 - v0) * min(1.0, L / span)
                s += L * 60 * (math.log(vb / va) / (vb - va)) if abs(vb - va) > 1e-9 else L * 60 / va
            if beat <= b1: break
        return s

    # ---- parts ----
    def part(self, name, ins, pan=0.0, level=-24.0, rev=0.25, swing=0.5, human=(0.006, 0.05), eqs=None, night=True, lufs=True):
        self.parts[name] = dict(name=name, inst=ins, pan=pan, level=level, rev=rev, swing=swing, human=human, eq=eqs or [], notes=[], night=night, lufs=lufs)
        self.order.append(name)
        return name

    def n(self, part, beat, pitch, dur, v=0.8, **kw):
        nt = dict(b=float(beat), p=midi(pitch) if isinstance(pitch, str) else float(pitch), dur=float(dur), v=float(v))
        nt.update(kw)
        self.parts[part]['notes'].append(nt)
        self.end = max(self.end, beat + dur)
        return nt

    def mel(self, part, beat, text, v=0.8, oct=0, check=None, tr=0, **kw):
        """Write a line. Tokens: PITCH/DUR with marks: ~ slur on, ! accent, ? soft, ^PITCH grace before, [A4 C5] chord,
        r rest, | bar line (checked if check= beats per bar). Duration carries over. Returns the beat after the line."""
        b = float(beat); dur = 1.0; bar_start = b
        toks = text.replace('|', ' | ').split()
        i = 0; grace = None
        while i < len(toks):
            tk = toks[i]; i += 1
            if tk == '|':
                if check and abs((b - bar_start) - check) > 1e-6 and abs(b - bar_start) > 1e-6:
                    raise ValueError(f'{part}: bar of {b - bar_start} beats near beat {bar_start} in "{text[:60]}"')
                bar_start = b; continue
            if tk.startswith('['):              # chord
                ch = [tk[1:]]
                while not ch[-1].endswith(']') and ']' not in ch[-1]: ch.append(toks[i]); i += 1
                body = ' '.join(ch); inner, _, rest = body.partition(']')
                pitches = inner.split(); tk = 'X' + rest
            else: pitches = None
            m = re.match(r'^(\^[A-G][#b]?\d)?([A-Gr][#b]?\d?|X)(?:/([\d.]+(?:/\d+)?))?([~!?_.>]*)$', tk)
            if not m: raise ValueError(f'bad token {tk!r} in {part}')
            g, p, d, marks = m.groups()
            if d:
                if '/' in d: a, c = d.split('/'); dur = float(a) / float(c)
                else: dur = float(d)
            vv = v + (0.14 if '!' in marks else 0) - (0.18 if '?' in marks else 0)
            extra = dict(kw)
            if '~' in marks: extra['slur'] = True
            if '.' in marks: extra['art'] = 'stacc'
            if '_' in marks: extra['ten'] = True
            if p == 'r': b += dur; continue
            if g: self.n(part, b, midi(g[1:]) + 12 * oct + tr, 0, vv * 0.8, grace=True, slur=True)
            for pp in (pitches if pitches else [p]):
                self.n(part, b, midi(pp) + 12 * oct + tr, dur, vv, **extra)
            b += dur
        if check and abs(b - bar_start) > 1e-6 and abs((b - bar_start) - check) > 1e-6:
            raise ValueError(f'{part}: last bar of {b - bar_start} beats in "{text[:60]}"')
        return b

    def hits(self, part, beat, pattern, step=0.5, pitch=60, v=0.8, accent=1.15, bars=1, bar_len=None, **kw):
        """Drum grid: 'x' accent, 'o' normal, '-' ghost, '.' rest; one char per step; repeated for `bars` bars."""
        bl = bar_len or len(pattern) * step
        for k in range(bars):
            for j, ch in enumerate(pattern):
                if ch == '.' or ch == ' ': continue
                vv = v * (accent if ch == 'x' else 0.45 if ch == '-' else 1.0)
                self.n(part, beat + k * bl + j * step, pitch, step, vv, **kw)

    def chords(self, part, beat, prog, lo, hi, n=4, dur=None, v=0.6, per_bar=None, **kw):
        """Sustained chords: prog is 'D G Bm A' (one per bar by default) or [('D', beats), ...]."""
        items = [(c, per_bar or self.bpb) for c in prog.split()] if isinstance(prog, str) else prog
        b = beat; prev = None
        for sym, L in items:
            if sym in ('-', 'r'): b += L; continue
            vc = voicing(sym, lo, hi, n, prev); prev = vc
            for m in vc: self.n(part, b, m, dur or L, v, **kw)
            b += L
        return b

    def arp(self, part, beat, prog, pattern, lo, hi, step=0.5, v=0.6, per_bar=None, **kw):
        """Broken chords: pattern is a list of chord-tone indices from the bottom (0 = lowest), one per step, looped."""
        items = [(c, per_bar or self.bpb) for c in prog.split()] if isinstance(prog, str) else prog
        b = beat
        for sym, L in items:
            if sym in ('-', 'r'): b += L; continue
            pcs = chord_pcs(sym)
            tones = [m for m in range(lo, hi + 1) if m % 12 in pcs]
            k = 0; t = b
            while t < b + L - 1e-6:
                idx = pattern[k % len(pattern)]
                if idx is not None and 0 <= idx < len(tones):
                    self.n(part, t, tones[idx], step if kw.get('ring') is None else step, v * (1.0 if k % len(pattern) == 0 else 0.85), **kw)
                t += step; k += 1
            b += L
        return b

    def bassline(self, part, beat, prog, pattern=((0, 1.0),), lo=36, hi=50, v=0.75, per_bar=None, **kw):
        """pattern: list of (interval from bass note in semitones or 'f' fifth/'o' octave, length in beats)."""
        items = [(c, per_bar or self.bpb) for c in prog.split()] if isinstance(prog, str) else prog
        b = beat
        for sym, L in items:
            if sym in ('-', 'r'): b += L; continue
            r = bass_of(sym, lo, hi); t = b; k = 0
            while t < b + L - 1e-6:
                iv, d = pattern[k % len(pattern)]
                if iv is not None:
                    m = r + (7 if iv == 'f' else 12 if iv == 'o' else -5 if iv == 'F' else iv)
                    self.n(part, t, m, min(d, b + L - t), v * (1.0 if k == 0 else 0.85), **kw)
                t += d; k += 1
            b += L
        return b

    def mark(self, beat, label): self.markers.append((beat, label))

    def night(self, keep=None, drop=None):
        """Choose the parts that play in the night version."""
        for name, p in self.parts.items():
            if keep is not None: p['night'] = name in keep
            if drop is not None and name in drop: p['night'] = False

    # ---- performance ----
    def to_seconds(self, p, variant=None):
        g = np.random.default_rng(zlib.crc32((self.name + '/' + p['name']).encode()))
        sw = p['swing']; sig_t, sig_v = p['human']
        out = []
        notes = sorted(p['notes'], key=lambda n: (n['b'], n['p']))
        for nt in notes:
            b = nt['b']
            if sw != 0.5:                       # swing the off-beat eighths
                fl = math.floor(b); fr = b - fl
                fr = fr * (sw / 0.5) if fr <= 0.5 else sw + (fr - 0.5) * ((1 - sw) / 0.5)
                b = fl + fr
            t = self.sec(b) + g.normal(0, sig_t)
            t_end = self.sec(b + nt['dur'])
            d = max(0.02, t_end - t)
            v = float(np.clip(nt['v'] * (1 + g.normal(0, sig_v)) * (self.night_vel if variant == 'night' else 1.0), 0.05, 1.0))
            e = dict(t=t, d=d, m=nt['p'], v=v)
            for k in ('slur', 'art', 'x', 'ring', 'rearticulate'):
                if k in nt: e[k] = nt[k]
            if nt.get('grace'):
                e['d'] = 0.05; e['t'] = self.sec(b) - 0.05; e['slur'] = True
            out.append(e)
        # keep slurred notes joined after humanising
        out.sort(key=lambda e: e['t'])
        for a, c in zip(out[:-1], out[1:]):
            if a.get('slur') and c['t'] - (a['t'] + a['d']) < 0.08: a['d'] = max(0.02, c['t'] - a['t'])
        return out

    # ---- mixing ----
    def render(self, path, lufs_target=-18.0, tail=4.0, variant=None, report=True, stems_dir=None, master_comp=True, loop=False):
        self.loop = loop
        if variant == 'night':
            saved = (self.tempo, self.dynamics)
            self.tempo = [(b_, v0 * self.night_tempo, v1 * self.night_tempo) for b_, v0, v1 in self.tempo]
            self.dynamics = self.night_dynamics or [(b_, d - 3) for b_, d in self.dynamics]
            try:
                return self._render(path, self.night_lufs, tail + 1.0, 'night', report, stems_dir, master_comp)
            finally:
                self.tempo, self.dynamics = saved
        return self._render(path, lufs_target, tail, variant, report, stems_dir, master_comp)

    def _render(self, path, lufs_target, tail, variant, report, stems_dir, master_comp):
        core.reseed(self.seed)
        total = self.sec(self.end) + tail; N = int(total * SR)
        mix = np.zeros((2, N)); send = np.zeros((2, N)); rep = []
        for name in self.order:
            p = self.parts[name]
            if not p['notes']: continue
            if variant == 'night' and not p['night']: continue
            core.reseed(zlib.crc32(f'{self.seed}/{name}'.encode()) % (2 ** 31))
            notes = self.to_seconds(p, variant)
            key = zlib.crc32((json.dumps(notes, sort_keys=True, default=str) + p['inst'] + str(N) + _src_stamp()).encode())
            cdir = os.path.join(os.path.dirname(os.path.abspath(path)), 'cache'); os.makedirs(cdir, exist_ok=True)
            cf = os.path.join(cdir, f'{zlib.crc32(self.name.encode())}-{name}-{key}.npy')
            if os.path.exists(cf): y = np.load(cf).astype(np.float64)
            else:
                y = inst.INSTRUMENTS[p['inst']](notes, N); np.save(cf, np.asarray(y, dtype=np.float32))
            if p['eq']: y = eq(y, *p['eq'])
            st = y if y.ndim == 2 else pan(y, p['pan'])
            if y.ndim == 2 and p['pan']:
                st = st * np.array([[min(1, 1 - p['pan'])], [min(1, 1 + p['pan'])]])
            # set the part to its level: loudness while it plays (gated), so the balance does not depend on how much it plays
            if p['lufs']:
                L = lufs(st)
                if np.isfinite(L): st = st * undb(p['level'] - L)
            else:
                st = st * undb(p['level'])
            lev = lufs(st)
            rep.append((name, p['inst'], round(lev, 1) if np.isfinite(lev) else None, round(20 * np.log10(np.max(np.abs(st)) + 1e-12), 1)))
            mix += st; send += st * p['rev']
            if stems_dir: np.save(os.path.join(stems_dir, name + '.npy'), st.astype(np.float32))
        ir = room_ir(**self.room)
        wet = np.stack([conv(send[0], ir[0]), conv(send[1], ir[1])])
        wet = eq(wet, ('hp', 160, .6), ('lp', 8500, .6))
        mix = mix + wet * 0.9
        if getattr(self, 'loop', False):      # a seamless loop: what rings past the end is folded back onto the start
            Lp = int(round(self.sec(self.end) * SR)); t_ = mix[:, Lp:]; mix = mix[:, :Lp].copy(); mix[:, :t_.shape[1]] += t_[:, :Lp]
        mix = eq(mix, ('hp', 28, .6))
        mix = auto_eq(mix)            # every piece to the same tonal balance, so the lands sit together
        if self.master_eq: mix = eq(mix, *self.master_eq)
        if self.dynamics:            # the shape of the piece: quiet beginnings, full climaxes
            pts = sorted(self.dynamics); tt = np.arange(mix.shape[1]) / SR
            g = np.interp(tt, [self.sec(b_) for b_, _ in pts], [d for _, d in pts])
            mix = mix * undb(g)[None, :]
        L = lufs(mix); mix *= undb(-20 - L)
        if master_comp: mix = compress(mix, thr=-12, ratio=1.6, knee=8, att=0.03, rel=0.4)
        L = lufs(mix); mix *= undb(lufs_target - L)
        mix = limit(mix, -1.5)
        L2 = lufs(mix)
        # trim the silent end (not for loops: they must keep their exact length)
        if not getattr(self, 'loop', False):
            en = np.max(np.abs(mix), axis=0); last = np.nonzero(en > 1e-4)[0]
            if len(last): mix = mix[:, :last[-1] + int(0.2 * SR)]
            k = int(0.5 * SR); mix[:, -k:] *= np.linspace(1, 0, k) ** 2
        import soundfile as sf
        sf.write(path, mix.T, SR, subtype='PCM_24')
        if report:
            print(f'{self.name}{" (night)" if variant == "night" else ""}: {mix.shape[1] / SR:.1f}s  integrated {L2:.1f} LUFS  peak {20 * np.log10(np.max(np.abs(mix))):.1f} dBFS')
            for r in rep: print('   ', r)
        return mix

# the soundtrack's house curve: octave-band energy relative to 1 kHz
TARGET = {63: 3.0, 125: 3.0, 250: 2.0, 500: 1.0, 1000: 0.0, 2000: -3.0, 4000: -7.0, 8000: -13.0, 16000: -22.0}
def octave_levels(x):
    m = x.mean(axis=0) if x.ndim == 2 else x
    S = np.zeros(8193); n = 0
    for i in range(0, len(m) - 16384, 8192):
        seg = m[i:i + 16384] * np.hanning(16384); S += np.abs(np.fft.rfft(seg)) ** 2; n += 1
    f = np.fft.rfftfreq(16384, 1 / SR); out = {}
    for c in TARGET:
        w = (f >= c / np.sqrt(2)) & (f < c * np.sqrt(2)); out[c] = 10 * np.log10(S[w].sum() + 1e-20)
    ref = out[1000]
    return {c: out[c] - ref for c in out}

def auto_eq(x, amount=0.75, limit_db=6.0, passes=2):
    """Gently pull the mix's long-term spectrum toward the house curve with octave-wide peaking filters."""
    for _ in range(passes):
        lv = octave_levels(x)
        bands = []
        for c, t in TARGET.items():
            g = float(np.clip((t - lv[c]) * amount, -limit_db, limit_db))
            if abs(g) > 0.3: bands.append(('peak', c, 1.2, g) if c not in (63, 16000) else (('lshelf', 90, .7, g) if c == 63 else ('hshelf', 11000, .7, g)))
        if bands: x = eq(x, *bands)
    return x

def _src_stamp():
    d = os.path.dirname(os.path.abspath(__file__))
    return str(os.path.getmtime(os.path.join(d, 'inst.py'))) + str(os.path.getmtime(os.path.join(d, 'core.py')))

def encode(wav, out, kbps=128):
    ext = os.path.splitext(out)[1]
    codec = ['-c:a', 'aac', '-b:a', f'{kbps}k', '-movflags', '+faststart'] if ext == '.m4a' else ['-c:a', 'libmp3lame', '-b:a', f'{kbps}k']
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav] + codec + [out], check=True)

def spectrogram(wav, png, title=''):
    import soundfile as sf, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    x, sr = sf.read(wav); m = x.mean(axis=1) if x.ndim == 2 else x
    fig, ax = plt.subplots(2, 1, figsize=(14, 7), gridspec_kw=dict(height_ratios=[1, 3]))
    t = np.arange(len(m)) / sr
    ax[0].plot(t[::200], m[::200], lw=.3); ax[0].set_xlim(0, t[-1]); ax[0].set_title(title)
    ax[1].specgram(m, NFFT=4096, Fs=sr, noverlap=3072, cmap='magma', vmin=-120, vmax=-20); ax[1].set_yscale('symlog', linthresh=200); ax[1].set_ylim(30, 16000)
    plt.tight_layout(); plt.savefig(png, dpi=80); plt.close()
