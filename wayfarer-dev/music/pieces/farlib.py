"""Wayfarer: the Far Lands. Each far land has its own piece, written by hand, sharing one shape so the set hangs
together: an opening Call, the tune, the tune again with company, a contrasting middle, everyone, and a close where the
Call comes back over the home chord. Each piece supplies its own material and its own way of keeping time."""
import sys, math; sys.path.insert(0, '/home/claude/music')
from score import *

def tones_of(sym, lo, hi):
    pcs = chord_pcs(sym); return [m for m in range(lo, hi + 1) if m % 12 in pcs]

# ---- accompaniment makers: each returns fn(beat, prog, f) where prog is [(chord, beats)] and f scales loudness ----
def arp(P, part, pattern, lo, hi, step=.5, v=.45, **kw):
    """Broken chords (pattern: chord-tone indices from the bottom, None for a rest); no note rings past its chord."""
    def go(b, prog, f=1.0):
        t = b
        for sym, L in prog:
            tones = tones_of(sym, lo, hi); k = 0; x = t
            while x < t + L - 1e-6:
                idx = pattern[k % len(pattern)]
                if idx is not None and 0 <= idx < len(tones):
                    P.n(part, x, tones[idx], min(step, t + L - x), v * f * (1.0 if k % len(pattern) == 0 else .85), **kw)
                x += step; k += 1
            t += L
    return go

def pad(P, part, lo, hi, n=3, v=.38, **kw):
    def go(b, prog, f=1.0):
        P.chords(part, b, prog, lo, hi, n=n, v=v * f, **kw)
    return go

def strum(P, part, hits, lo, hi, n=4, v=.42, spread=.016, dur=None, **kw):
    """hits: [(beat within the bar, length, loudness)]: struck on those beats of every bar, with whatever chord is
    sounding at the time."""
    def go(b, prog, f=1.0):
        t = b; prev = None
        for sym, L in prog:
            vc = voicing(sym, lo, hi, n, prev); prev = vc
            bs = math.floor(t / P.bpb + 1e-9) * P.bpb
            while bs < t + L - 1e-6:
                for (at, ln, vv) in hits:
                    x = bs + at
                    if t - 1e-6 <= x < t + L - 1e-6:
                        for j, m in enumerate(vc): P.n(part, x + j * spread, m, dur or ln, v * vv * f, **kw)
                bs += P.bpb
            t += L
    return go

def bass(P, part, pat, lo=36, hi=50, v=.55, **kw):
    """pat: [(step, length)] with step 0 root (or slash bass), 'f' the chord's fifth above it, 'o' octave, 't' third,
    'l' the fifth below; repeated while the chord lasts."""
    def go(b, prog, f=1.0):
        t = b
        for sym, L in prog:
            r = bass_of(sym, lo, hi); up = [m for m in range(r, r + 13) if m % 12 in chord_pcs(sym)]
            fifth = next((m for m in up if (m - bass_of(sym, lo, hi)) in (6, 7, 8)), up[min(2, len(up) - 1)])
            third = up[1] if len(up) > 1 else r
            k = 0.0; i = 0
            while k < L - 1e-6:
                st, d = pat[i % len(pat)]
                m = {0: r, 'f': fifth, 'o': r + 12, 't': third, 'l': fifth - 12}.get(st, r) if st is not None else None
                if m is not None: P.n(part, t + k, m, min(d, L - k), v * f * (1.0 if i % len(pat) == 0 else .85), **kw)
                k += d; i += 1
            t += L
    return go

def both(*fns):
    def go(b, prog, f=1.0):
        for fn in fns: fn(b, prog, f)
    return go

def grid(P, rows):
    """rows: [(part, pattern, step, loudness, pitch, extra kw)] -> fn(beat, bars, f)."""
    def go(b, bars, f=1.0):
        for part, pat, step, v, pitch, kw in rows:
            P.hits(part, b, pat, step=step, v=v * f, bars=bars, pitch=pitch, **kw)
    return go

def nothing(*a, **k): pass

# ---- the shape ----
def form(P, M):
    """Lay out the piece. M holds: A, PA, B, PB (tunes and their chords, 8 bars each by default), lead, second,
    bpart, acc (accompaniment), drums, and optional: pick (pickup text, beats), bpick, counter + counter_part,
    choir (part for chords) + choir_range, call + call_part + intro_prog, sparkle + sparkle_part, oct, second_oct,
    tutti_oct, b_oct, extra(P, S) for each piece's own touches, night (parts kept at night)."""
    B = P.bar; bpb = P.bpb
    A, PA, Bm, PB = M['A'], M['PA'], M['B'], M['PB']
    nA = round(sum(L for _, L in PA) / bpb); nB = round(sum(L for _, L in PB) / bpb)
    acc = M['acc']; drums = M.get('drums', nothing); pick = M.get('pick'); intro = M.get('intro', 2)
    def tune(part, bar, text, v, oct=0, pk=pick):
        if pk: P.mel(part, B(bar) - pk[1], pk[0], v=v * .9, oct=oct)
        P.mel(part, B(bar), text, v=v, oct=oct, check=bpb)
    home = M.get('home', PA[-1][0] if M.get('home_last') else PA[0][0])
    iprog = M.get('intro_prog', [(home, intro * bpb)])
    S = {'intro': 1}
    acc(B(1), iprog, .7)
    if M.get('call'): P.mel(M['call_part'], B(1, M.get('call_at', 1)), M['call'], v=M.get('call_v', .58))
    bar = 1 + intro
    # A: the tune alone
    S['A'] = bar
    tune(M['lead'], bar, A, .72, M.get('oct', 0)); acc(B(bar), PA, .85); drums(B(bar), nA, .75); bar += nA
    # A': the tune with company
    S['A2'] = bar
    tune(M['second'], bar, A, .74, M.get('second_oct', 0))
    if M.get('counter'): P.mel(M['counter_part'], B(bar), M['counter'], v=M.get('counter_v', .5), check=bpb)
    if M.get('choir_a2', True) and M.get('choir'): P.chords(M['choir'], B(bar), PA, *M['choir_range'], n=3, v=.4)
    acc(B(bar), PA, .95); drums(B(bar), nA, .9); bar += nA
    # B: the middle
    S['B'] = bar
    tune(M.get('bpart', M['lead']), bar, Bm, .74, M.get('b_oct', 0), M.get('bpick'))
    if M.get('choir') and M.get('choir_b', True): P.chords(M['choir'], B(bar), PB, *M['choir_range'], n=3, v=.45)
    if M.get('bcounter'): P.mel(M['bcounter_part'], B(bar), M['bcounter'], v=.5, check=bpb)
    acc(B(bar), PB, 1.0); drums(B(bar), nB, 1.0); bar += nB
    # A'': everyone
    S['A3'] = bar
    tune(M['lead'], bar, A, .82, M.get('oct', 0))
    tune(M.get('tutti_second', M['second']), bar, A, .7, M.get('tutti_oct', 1))
    if M.get('counter') and M.get('tutti_counter', True): P.mel(M.get('tutti_counter_part', M['counter_part']), B(bar), M['counter'], v=.55, check=bpb, oct=M.get('tutti_counter_oct', 0))
    if M.get('choir'): P.chords(M['choir'], B(bar), PA, *M['choir_range'], n=3, v=.52)
    if M.get('sparkle'): P.mel(M['sparkle_part'], B(bar), M['sparkle'], v=.42, check=bpb)
    acc(B(bar), PA, 1.05); drums(B(bar), nA, 1.08); bar += nA
    # close: the Call once more over the home chord, then the chord alone
    S['end'] = bar
    cprog = M.get('close_prog', iprog + [(home, 2 * bpb)])
    acc(B(bar), cprog, .65)
    if M.get('call'): P.mel(M.get('close_call_part', M['call_part']), B(bar, M.get('call_at', 1)), M['call'], v=M.get('call_v', .58) * .9)
    S['stop'] = bar + round(sum(L for _, L in cprog) / bpb)
    if M.get('extra'): M['extra'](P, S)
    P.dynamics = M.get('dynamics', [(B(1), -5), (B(S['A']), -3.5), (B(S['A2']), -1.8), (B(S['B']), -1), (B(S['A3']), 0),
                                     (B(S['end']), -2.5), (B(S['stop']), -5)])
    if M.get('night'): P.night(keep=M['night'])
    return S

def make(builders, argv):
    which = argv[1:] or list(builders)
    for k in which:
        P = builders[k]()
        P.render(f'/home/claude/music/out/far_{k}.wav')
        P.render(f'/home/claude/music/out/far_{k}_night.wav', variant='night')
