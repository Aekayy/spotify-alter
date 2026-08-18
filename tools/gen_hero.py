"""
Editorial hero imagery.

The reference calls for full-bleed artist photography. Licensed photography is
not available, so these are generated to sit in the same tonal register: a dark
stage, coloured stage lighting, bokeh, and streaks of light.

The hero component lays its own left-to-right gradient over the top, so nothing
is scrimmed here — that double-darkening is what flattened the first attempt.
Structure is verified by stddev at the bottom of this file; a blurred field
with no variation reads as a grey rectangle, not a photograph.
"""
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageStat

W, H = 1800, 1200

def hex2(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def build(seed, base_hex, lights):
    rng = random.Random(seed)
    img = Image.new('RGB', (W, H), hex2(base_hex))
    d = ImageDraw.Draw(img, 'RGBA')

    # broad wash of stage colour, kept soft but not obliterated
    for i in range(7):
        col = hex2(lights[i % len(lights)])
        cx, cy = rng.randint(int(W * .18), W), rng.randint(-100, H)
        r = rng.randint(int(W * .24), int(W * .5))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (rng.randint(150, 225),))
    img = img.filter(ImageFilter.GaussianBlur(radius=100))

    # bokeh — the thing that makes it read as a photograph rather than a gradient
    bok = Image.new('RGB', (W, H), (0, 0, 0))
    bd = ImageDraw.Draw(bok, 'RGBA')
    for _ in range(150):
        col = hex2(lights[rng.randrange(len(lights))])
        cx = int(rng.triangular(W * .2, W * 1.05, W * .72))
        cy = rng.randint(-60, H + 60)
        r = int(rng.triangular(18, 190, 62))
        a = rng.randint(130, 255)
        bd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (a,))
        bd.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255, min(255, a + 40)), width=max(1, r // 12))
    bok = bok.filter(ImageFilter.GaussianBlur(radius=9))
    img = ImageChopsScreen(img, bok)

    # light streaks across the frame
    st = Image.new('RGB', (W, H), (0, 0, 0))
    sd = ImageDraw.Draw(st, 'RGBA')
    for _ in range(11):
        y = rng.randint(0, H)
        th = rng.randint(3, 26)
        a = rng.randint(70, 165)
        drift = rng.randint(-140, 140)
        sd.polygon([(0, y), (W, y + drift), (W, y + drift + th), (0, y + th)],
                   fill=(255, 255, 255, a))
    st = st.filter(ImageFilter.GaussianBlur(radius=18))
    img = ImageChopsScreen(img, st)

    # grain
    n = Image.effect_noise((W, H), 30).convert('L').convert('RGB')
    img = Image.blend(img, n, 0.055)

    # vignette toward the frame edge, gentle
    m = Image.new('L', (W, H), 0)
    md = ImageDraw.Draw(m)
    for i in range(200):
        t = i / 200
        md.ellipse([int(-W*.16 + t*W*.3), int(-H*.16 + t*H*.3),
                    int(W*1.16 - t*W*.3), int(H*1.16 - t*H*.3)],
                   outline=int(255 * (1 - t) ** .85))
    m = m.filter(ImageFilter.GaussianBlur(radius=130))
    vign = Image.composite(img, Image.new('RGB', (W, H), (18, 17, 20)), m)
    img = Image.blend(img, vign, 0.42)

    img = ImageEnhance.Brightness(img).enhance(0.72)
    img = ImageEnhance.Contrast(img).enhance(1.62)
    img = ImageEnhance.Color(img).enhance(1.22)
    return img

def ImageChopsScreen(a, b):
    from PIL import ImageChops
    return ImageChops.screen(a, b)

SLIDES = [
    (17, '#140F1A', ['#F2854A', '#C9452F', '#7B4BC9', '#E8B04A']),
    (43, '#0C1520', ['#2E7FD4', '#7ED0E8', '#1B6B5A', '#8FD46B']),
    (113, '#0B0710', ['#E0567C', '#9B6BE8', '#F2A33C', '#FFFFFF']),
]

out = sys.argv[1]
for i, (seed, base, lights) in enumerate(SLIDES, start=1):
    img = build(seed, base, lights)
    img.save(f'{out}/hero-{i}.jpg', quality=80, optimize=True, progressive=True)
    s = ImageStat.Stat(img.convert('L'))
    flag = 'ok' if s.stddev[0] > 24 and 60 < s.mean[0] < 115 else 'FLAT — no visible structure'
    print(f'hero-{i}.jpg  mean {s.mean[0]:5.1f}  stddev {s.stddev[0]:5.1f}  {flag}')
