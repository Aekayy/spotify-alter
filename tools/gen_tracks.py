import numpy as np, os, sys
from scipy.signal import lfilter, butter, fftconvolve
SR = 44100
rng = np.random.default_rng(7)

def adsr(n, a, d, s, r):
    a, d, r = int(a*SR), int(d*SR), int(r*SR)
    sus = max(0, n - a - d - r)
    segs = []
    if a: segs.append(np.linspace(0, 1, a, endpoint=False))
    if d: segs.append(np.linspace(1, s, d, endpoint=False))
    if sus: segs.append(np.full(sus, s))
    if r: segs.append(np.linspace(s, 0, r))
    env = np.concatenate(segs) if segs else np.zeros(n)
    return np.pad(env, (0, max(0, n-len(env))))[:n]

def saw(f, n, detune=0.0):
    t = np.arange(n)/SR
    f = f * (2**(detune/1200))
    return 2.0*(t*f - np.floor(0.5 + t*f))

def sine(f, n, ph=0.0):
    return np.sin(2*np.pi*f*np.arange(n)/SR + ph)

def lp(x, hz, order=2):
    hz = max(40.0, min(hz, SR/2-200))
    b, a = butter(order, hz/(SR/2), btype='low')
    return lfilter(b, a, x)

def hp(x, hz, order=2):
    hz = max(20.0, min(hz, SR/2-200))
    b, a = butter(order, hz/(SR/2), btype='high')
    return lfilter(b, a, x)

def note(midi): return 440.0 * 2**((midi-69)/12)

def pad(midis, dur, cutoff=1400, det=9.0, gain=0.5):
    n = int(dur*SR); out = np.zeros(n)
    for m in midis:
        f = note(m)
        for dt in (-det, 0.0, det):
            out += saw(f, n, dt)
        out += sine(f/2, n)*0.6
    out = lp(out/(len(midis)*3.4), cutoff)
    return out * adsr(n, 0.35, 0.5, 0.75, 0.8) * gain

def pluck(midi, dur, cutoff=2600, gain=0.5):
    n = int(dur*SR); f = note(midi)
    x = saw(f, n, -6) + saw(f, n, 6) + sine(f*2, n)*0.35
    env = adsr(n, 0.004, 0.14, 0.28, max(0.06, dur*0.5))
    return lp(x*env, cutoff)/3.0 * gain

def bass(midi, dur, gain=0.9):
    n = int(dur*SR); f = note(midi)
    x = sine(f, n) + 0.45*saw(f, n) + 0.3*sine(f*2, n)
    return lp(x, 320) * adsr(n, 0.008, 0.1, 0.8, 0.12) / 1.7 * gain

def kick(dur=0.5):
    n = int(dur*SR); t = np.arange(n)/SR
    f = 118*np.exp(-t*32) + 46
    x = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*7.0)
    click = hp(rng.normal(0, 1, n), 1800) * np.exp(-t*180) * 0.25
    return (x + click) * 0.95

def snare(dur=0.32):
    n = int(dur*SR); t = np.arange(n)/SR
    nz = hp(rng.normal(0, 1, n), 1500) * np.exp(-t*17)
    tone = (sine(196, n) + sine(268, n)) * np.exp(-t*24) * 0.35
    return (nz*0.7 + tone) * 0.55

def hat(dur=0.09, open_=False):
    n = int(dur*SR); t = np.arange(n)/SR
    d = 26 if not open_ else 7
    return hp(rng.normal(0, 1, n), 7200) * np.exp(-t*d) * 0.24

def place(buf, x, at):
    i = int(at*SR); j = min(len(buf), i+len(x))
    if i < len(buf): buf[i:j] += x[:j-i]

def reverb_ir(dur=1.9, decay=4.2):
    n = int(dur*SR); t = np.arange(n)/SR
    ir = rng.normal(0, 1, n) * np.exp(-t*decay)
    ir = lp(ir, 5200)
    ir[:int(0.012*SR)] *= np.linspace(0, 1, int(0.012*SR))
    return ir / (np.abs(ir).max() + 1e-9)

IR = reverb_ir()

def verb(x, wet=0.22):
    w = fftconvolve(x, IR)[:len(x)]
    w /= (np.abs(w).max() + 1e-9)
    return (1-wet)*x + wet*w*0.9

def master(x, peak=0.89):
    x = x - np.mean(x)
    x = np.tanh(x*1.12)
    return x / (np.abs(x).max() + 1e-9) * peak

def stereo(mid, side_amt=0.16):
    s = np.roll(mid, 180) * side_amt
    return np.stack([mid + s, mid - s], axis=1)

def build(name, bpm, bars, prog, style):
    spb = 60.0/bpm; bar = spb*4
    total = bar*bars
    n = int(total*SR) + SR
    L = np.zeros(n)
    for bi in range(bars):
        t0 = bi*bar
        chord = prog[bi % len(prog)]
        root = chord[0]
        L_pad = pad(chord, bar*0.99,
                    cutoff=1150 if style in ('slow','amb') else 1750,
                    gain=0.52 if style != 'amb' else 0.62)
        place(L, L_pad, t0)
        if style != 'amb':
            for b in range(4):
                place(L, bass(root-24, spb*0.92), t0 + b*spb)
        # drums
        if style == 'fast':
            for b in range(4):
                place(L, kick(), t0 + b*spb)
                place(L, hat(0.07), t0 + b*spb + spb*0.5)
                if b in (1, 3): place(L, snare(), t0 + b*spb)
            arp = [chord[0]+12, chord[1]+12, chord[2]+12, chord[1]+12,
                   chord[0]+24, chord[2]+12, chord[1]+12, chord[0]+12]
            for k, m in enumerate(arp):
                place(L, pluck(m, spb*0.5, 3000, 0.42), t0 + k*spb*0.5)
        elif style == 'slow':
            for b in range(4):
                if b in (0, 2): place(L, kick(0.55), t0 + b*spb)
                if b in (1, 3): place(L, snare(0.36), t0 + b*spb)
                place(L, hat(0.08), t0 + b*spb + spb*0.5)
            for k, m in enumerate([chord[2]+12, chord[1]+12, chord[0]+12]):
                place(L, pluck(m, spb*1.1, 2100, 0.34), t0 + k*spb*1.2)
        elif style == 'heavy':
            for b in range(4):
                place(L, kick(0.6), t0 + b*spb)
                if b == 2: place(L, snare(0.4), t0 + b*spb)
            place(L, pluck(chord[2]+12, bar*0.4, 1700, 0.3), t0 + spb*2)
        else:  # ambient
            place(L, pluck(chord[2]+24, bar*0.6, 1500, 0.26), t0 + spb*1.5)
            if bi % 2 == 0: place(L, kick(0.5)*0.5, t0)
    L = verb(L, 0.3 if style in ('slow', 'amb') else 0.19)
    L = master(L)
    return stereo(L)

Fm  = [[53,56,60],[60,63,67],[48,51,55],[51,55,58]]
Am  = [[57,60,64],[53,57,60],[55,59,62],[52,55,59]]
Cm  = [[48,51,55],[55,58,62],[53,56,60],[50,53,57]]
Gm  = [[55,58,62],[50,53,57],[51,55,58],[53,56,60]]

Dm  = [[50,53,57],[57,60,64],[55,58,62],[53,56,60]]
Em  = [[52,55,59],[59,62,66],[57,60,64],[55,59,62]]
Bbm = [[46,49,53],[53,56,60],[51,55,58],[48,51,55]]
Fsm = [[54,57,61],[61,64,68],[59,62,66],[57,61,64]]

TRACKS = [
    ("midnight-drive", 84,  8, Fm,  'slow'),
    ("neon-rush",     124, 10, Am,  'fast'),
    ("static-bloom",   96,  8, Cm,  'amb'),
    ("low-ember",      70,  8, Gm,  'heavy'),
    ("paper-lanterns", 92,  8, Dm,  'slow'),
    ("cross-signal",  132, 10, Em,  'fast'),
    ("tide-glass",     78,  8, Bbm, 'amb'),
    ("iron-window",    66,  8, Fsm, 'heavy'),
]

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
from scipy.io import wavfile
for name, bpm, bars, prog, style in TRACKS:
    a = build(name, bpm, bars, prog, style)
    p = os.path.join(out, name + ".wav")
    wavfile.write(p, SR, (a*32767).astype(np.int16))
    print("wrote", name, round(len(a)/SR, 1), "s")
