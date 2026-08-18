"""
Album artwork and hero imagery.

Eight covers, eight different construction methods — a real catalogue does not
look like one gradient repeated, so neither does this. All generated, so all
free of third-party rights.
"""
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageEnhance

S = 900  # cover master size

def hex2(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def grain(img, amount=0.07):
    n = Image.effect_noise(img.size, 26).convert('L').convert('RGB')
    return Image.blend(img, n, amount)

def vignette(img, strength=0.55):
    w, h = img.size
    m = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(m)
    steps = 180
    for i in range(steps):
        t = i / steps
        d.ellipse([int(-w*0.2 + t*w*0.34), int(-h*0.2 + t*h*0.34),
                   int(w*1.2 - t*w*0.34), int(h*1.2 - t*h*0.34)],
                  outline=int(255 * (1 - t)))
    m = m.filter(ImageFilter.GaussianBlur(w // 12))
    dark = Image.new('RGB', (w, h), (0, 0, 0))
    return Image.blend(img, Image.composite(img, dark, m), strength)

def linear(c1, c2, angle=145):
    img = Image.new('RGB', (S, S))
    a = math.radians(angle)
    dx, dy = math.cos(a), math.sin(a)
    px = img.load()
    for y in range(S):
        for x in range(0, S, 3):
            t = ((x / S) * dx + (y / S) * dy + 1) / 2
            t = min(1, max(0, t))
            col = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))
            for k in range(3):
                if x + k < S: px[x + k, y] = col
    return img

# ── eight construction methods ────────────────────────────────
def rings(c1, c2, seed):
    rng = random.Random(seed)
    img = linear(c1, c2, 200)
    d = ImageDraw.Draw(img, 'RGBA')
    cx, cy = rng.randint(S//3, 2*S//3), rng.randint(S//3, 2*S//3)
    for r in range(S, 0, -22):
        a = 30 if (r // 22) % 2 else 70
        d.ellipse([cx-r, cy-r, cx+r, cy+r], outline=(255, 255, 255, a), width=6)
    return grain(vignette(img.filter(ImageFilter.GaussianBlur(1.2)), 0.4))

def bands(c1, c2, seed):
    rng = random.Random(seed)
    img = Image.new('RGB', (S, S), c1)
    d = ImageDraw.Draw(img, 'RGBA')
    y = -S
    while y < S * 2:
        h = rng.randint(18, 90)
        d.polygon([(-S, y), (S*2, y - S//2), (S*2, y - S//2 + h), (-S, y + h)],
                  fill=c2 + (rng.randint(70, 220),))
        y += h + rng.randint(14, 70)
    return grain(vignette(img, 0.35))

def mesh(c1, c2, seed):
    rng = random.Random(seed)
    img = Image.new('RGB', (S, S), c1)
    d = ImageDraw.Draw(img, 'RGBA')
    for _ in range(7):
        r = rng.randint(S//4, S//2)
        cx, cy = rng.randint(0, S), rng.randint(0, S)
        mix = tuple(int(c1[i] + (c2[i]-c1[i]) * rng.uniform(0.3, 1)) for i in range(3))
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=mix + (150,))
    img = img.filter(ImageFilter.GaussianBlur(S // 9))
    return grain(vignette(img, 0.4), 0.09)

def shapes(c1, c2, seed):
    rng = random.Random(seed)
    img = Image.new('RGB', (S, S), c1)
    d = ImageDraw.Draw(img, 'RGBA')
    for _ in range(5):
        k = rng.random()
        x, y = rng.randint(0, S), rng.randint(0, S)
        r = rng.randint(S//7, S//3)
        col = c2 + (rng.randint(120, 235),)
        if k < 0.45:
            d.ellipse([x-r, y-r, x+r, y+r], fill=col)
        elif k < 0.8:
            d.polygon([(x, y-r), (x+r, y+r), (x-r, y+r)], fill=col)
        else:
            d.rectangle([x-r, y-r//2, x+r, y+r//2], fill=col)
    return grain(vignette(img, 0.32))

def halftone(c1, c2, seed):
    rng = random.Random(seed)
    img = linear(c1, c2, 120)
    d = ImageDraw.Draw(img, 'RGBA')
    step = 26
    for gy in range(0, S + step, step):
        for gx in range(0, S + step, step):
            t = 1 - (gy / S)
            r = max(0, int(step * 0.52 * t + rng.uniform(-1.6, 1.6)))
            if r > 0:
                d.ellipse([gx-r, gy-r, gx+r, gy+r], fill=(255, 255, 255, 46))
    return grain(vignette(img, 0.4))

def interference(c1, c2, seed):
    rng = random.Random(seed)
    img = Image.new('RGB', (S, S), c1)
    px = img.load()
    f1, f2 = rng.uniform(0.012, 0.03), rng.uniform(0.012, 0.03)
    ph = rng.uniform(0, 6.28)
    for y in range(S):
        for x in range(0, S, 2):
            v = (math.sin(x * f1 + ph) + math.sin(y * f2)) / 2
            t = (v + 1) / 2
            col = tuple(int(c1[i] + (c2[i]-c1[i]) * t) for i in range(3))
            px[x, y] = col
            if x + 1 < S: px[x+1, y] = col
    img = img.filter(ImageFilter.GaussianBlur(2))
    return grain(vignette(img, 0.42))

def mosaic(c1, c2, seed):
    rng = random.Random(seed)
    n = 9
    cell = S // n
    img = Image.new('RGB', (S, S), c1)
    d = ImageDraw.Draw(img)
    for gy in range(n):
        for gx in range(n):
            t = rng.random()
            col = tuple(int(c1[i] + (c2[i]-c1[i]) * t) for i in range(3))
            d.rectangle([gx*cell, gy*cell, (gx+1)*cell, (gy+1)*cell], fill=col)
    img = img.filter(ImageFilter.GaussianBlur(1))
    return grain(vignette(img, 0.35))

def blobs(c1, c2, seed):
    rng = random.Random(seed)
    img = Image.new('RGB', (S, S), c1)
    d = ImageDraw.Draw(img, 'RGBA')
    for _ in range(4):
        cx, cy = rng.randint(0, S), rng.randint(0, S)
        pts = []
        for a in range(0, 360, 18):
            rad = rng.randint(S//5, S//2)
            pts.append((cx + rad*math.cos(math.radians(a)), cy + rad*math.sin(math.radians(a))))
        d.polygon(pts, fill=c2 + (110,))
    img = img.filter(ImageFilter.GaussianBlur(S // 22))
    return grain(vignette(img, 0.4), 0.08)

METHODS = [rings, bands, mesh, shapes, halftone, interference, mosaic, blobs]

COVERS = [
    ('midnight-drive', '#2A1436', '#F2854A'),
    ('neon-rush',      '#0E2A5C', '#7ED0E8'),
    ('static-bloom',   '#3A1030', '#F07BA0'),
    ('low-ember',      '#3A1208', '#F2A33C'),
    ('paper-lanterns', '#0B2E44', '#6BC0D9'),
    ('cross-signal',   '#2C0E3E', '#E8567C'),
    ('tide-glass',     '#062E2A', '#5BBFA6'),
    ('iron-window',    '#241436', '#9B6BE8'),
]

out = sys.argv[1]
for i, (name, a, b) in enumerate(COVERS):
    img = METHODS[i](hex2(a), hex2(b), seed=97 * (i + 3))
    img = ImageEnhance.Color(img).enhance(1.12)
    img.resize((640, 640), Image.LANCZOS).save(f'{out}/covers/{name}.jpg', quality=82, optimize=True)
    print('cover', name)
