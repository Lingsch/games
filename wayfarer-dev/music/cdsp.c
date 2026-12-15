// Wayfarer music engine: the few DSP loops that can't be done a whole array at a time.
// Built with: gcc -O3 -march=native -ffast-math -shared -fPIC -o libcdsp.so cdsp.c -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>

// Extended Karplus-Strong plucked string (Jaffe & Smith).
// exc: excitation (already shaped for pick hardness and pick position), exc_n samples, added into the loop at the start.
// f0: pitch (Hz), t60: seconds for the fundamental to fall 60 dB, S: loop "stretch" (0.5 = classic, smaller = brighter sustain),
// out: n samples written (the string's displacement at the bridge).
void ks_pluck(float *out, int n, double sr, double f0, double t60, double S, const float *exc, int exc_n, double detune_cents_per_sec)
{
    double P = sr / f0;                 // total loop delay in samples at the start
    int maxlen = (int)(sr / 20.0) + 8;  // longest string we will ever need (20 Hz)
    double *buf = (double *)calloc(maxlen, sizeof(double));
    double g = pow(10.0, -3.0 / (f0 * t60));    // loss per trip round the loop
    if (g > 0.99999) g = 0.99999;
    // the two-point loop filter has a phase delay of S samples; the rest is an integer delay plus a fractional allpass
    double D = P - S;
    int N = (int)floor(D - 0.1); if (N < 2) N = 2;
    double d = D - N;                   // 0.1 .. 1.1
    double C = (1.0 - d) / (1.0 + d);
    double ap_x1 = 0.0, ap_y1 = 0.0, lp_x1 = 0.0;
    int w = 0;
    for (int i = 0; i < n; i++) {
        // read the sample from N samples ago
        int r = w - N; if (r < 0) r += maxlen;
        double x = buf[r];
        // loop filter: g * ((1-S) x[n] + S x[n-1])
        double lp = g * ((1.0 - S) * x + S * lp_x1); lp_x1 = x;
        // fractional delay allpass
        double y = C * lp + ap_x1 - C * ap_y1; ap_x1 = lp; ap_y1 = y;
        if (i < exc_n) y += exc[i];
        buf[w] = y; w++; if (w >= maxlen) w = 0;
        out[i] = (float)y;
        // slow pitch drift (for out-of-tune old strings), applied by nudging the allpass
        if (detune_cents_per_sec != 0.0 && (i & 255) == 0) {
            double P2 = sr / (f0 * pow(2.0, detune_cents_per_sec * (i / sr) / 1200.0));
            double D2 = P2 - S; int N2 = (int)floor(D2 - 0.1); if (N2 < 2) N2 = 2; N = N2; d = D2 - N2; C = (1.0 - d) / (1.0 + d);
        }
    }
    free(buf);
}

// Time-varying state variable filter (topology-preserving transform, Zavalishin). mode 0 = lowpass, 1 = bandpass, 2 = highpass.
// fc: cutoff per sample (Hz), q: resonance (0.5 .. 20).
void svf(const float *in, float *out, int n, double sr, const float *fc, double q, int mode)
{
    double ic1 = 0.0, ic2 = 0.0, k = 1.0 / q;
    for (int i = 0; i < n; i++) {
        double f = fc[i]; if (f < 10.0) f = 10.0; if (f > sr * 0.45) f = sr * 0.45;
        double g = tan(M_PI * f / sr);
        double a1 = 1.0 / (1.0 + g * (g + k)), a2 = g * a1, a3 = g * a2;
        double v0 = in[i];
        double v3 = v0 - ic2;
        double v1 = a1 * ic1 + a2 * v3;
        double v2 = ic2 + a2 * ic1 + a3 * v3;
        ic1 = 2.0 * v1 - ic1; ic2 = 2.0 * v2 - ic2;
        double o = mode == 0 ? v2 : mode == 1 ? v1 : v0 - k * v1 - v2;
        out[i] = (float)o;
    }
}

// One-pole smoother / lowpass with per-sample coefficient (for envelopes that follow, and quick tone shaping).
void onepole(const float *in, float *out, int n, double sr, const float *fc)
{
    double z = 0.0;
    for (int i = 0; i < n; i++) {
        double a = exp(-2.0 * M_PI * fc[i] / sr);
        z = (1.0 - a) * in[i] + a * z; out[i] = (float)z;
    }
}

// Feed-forward compressor gain computer with attack/release smoothing (on a precomputed level in dB). Returns gain in dB.
void comp_gain(const float *lev_db, float *gain_db, int n, double sr, double thr, double ratio, double knee, double att, double rel)
{
    double aa = exp(-1.0 / (att * sr)), ar = exp(-1.0 / (rel * sr)), s = 0.0;
    for (int i = 0; i < n; i++) {
        double x = lev_db[i], over = x - thr, gr;
        if (2 * over < -knee) gr = 0.0;
        else if (2 * fabs(over) <= knee) gr = (1.0 / ratio - 1.0) * (over + knee / 2) * (over + knee / 2) / (2 * knee);
        else gr = (1.0 / ratio - 1.0) * over;
        // gr is <= 0; smooth: attack when going more negative
        if (gr < s) s = aa * s + (1 - aa) * gr; else s = ar * s + (1 - ar) * gr;
        gain_db[i] = (float)s;
    }
}

// Gain follower for a limiter: falls at once, recovers with the release time constant.
void gain_follow(const float *in, float *out, int n, double sr, double rel)
{
    double a = exp(-1.0 / (rel * sr)), s = 1.0;
    for (int i = 0; i < n; i++) { double g = in[i]; if (g < s) s = g; else s = a * s + (1 - a) * g; out[i] = (float)s; }
}
