"""
Editorial hero imagery.

The reference calls for full-bleed artist photography. Licensed photography is
not available here, so these are generated: dark, desaturated, moody fields
with grain and vignette — the same tonal register as the portraits the
reference describes, without borrowing anyone's picture.
"""
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

W, H = 1800, 1400

def field(seed, palette):
    rng = random.Random(seed)
    base = Image.new('RGB', (W, H), palette[0])
    d = ImageDraw.Draw(base, 'RGBA')
    # broad soft blooms
    for i in range(9):
        col = palette[1 + i % (len(palette) - 1)]
        cx = rng.randint(-200, W + 200)
        cy = rng.randint(-200, H + 200)
        r = rng.randint(int(W * 0.28), int(W * 0.72))
        a = rng.randint(38, 96)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (a,))
    base = base.filter(ImageFilter.GaussianBlur(radius=190))

    # directional streaks — reads as motion blur on a stage
    streak = Image.new('RGB', (W, H), (0, 0, 0))
    sd = ImageDraw.Draw(streak, 'RGBA')
    for i in range(160):
        y = rng.randint(0, H)
        h = rng.randint(2, 16)
        a = rng.randint(6, 26)
        sd.rectangle([0, y, W, y + h], fill=(255, 255, 255, a))
    streak = streak.filter(ImageFilter.GaussianBlur(radius=9))
    base = Image.blend(base, Image.blend(base, streak, 0.18), 0.6)

    # grain
    grain = Image.effect_noise((W, H), 22).convert('L').convert('RGB')
    base = Image.blend(base, grain, 0.06)

    # vignette, heavier on the left where the copy sits
    mask = Image.new('L', (W, H), 0)
    md = ImageDraw.Draw(mask)
    for i in range(260):
        t = i / 260
        md.ellipse(
            [int(-W * 0.45 + t * W * 0.5), int(-H * 0.3 + t * H * 0.35),
             int(W * 1.35 - t * W * 0.35), int(H * 1.3 - t * H * 0.3)],
            outline=int(255 * (1 - t) ** 1.4),
        )
    mask = mask.filter(ImageFilter.GaussianBlur(radius=150))
    dark = Image.new('RGB', (W, H), (8, 8, 9))
    base = Image.composite(base, dark, mask)

    # left-edge scrim so 60px display type always clears contrast
    scrim = Image.new('L', (W, H), 0)
    ss = ImageDraw.Draw(scrim)
    for x in range(0, int(W * 0.62), 6):
        v = int(232 * (1 - x / (W * 0.62)) ** 1.25)
        ss.rectangle([x, 0, x + 6, H], fill=v)
    scrim = scrim.filter(ImageFilter.GaussianBlur(radius=60))
    base = Image.composite(Image.new('RGB', (W, H), (10, 10, 11)), base, scrim)

    base = ImageEnhance.Color(base).enhance(0.62)
    base = ImageEnhance.Contrast(base).enhance(1.06)
    return base

PALETTES = [
    [(14, 14, 16), (196, 84, 47), (74, 44, 122), (30, 42, 78)],
    [(12, 13, 16), (30, 92, 140), (22, 70, 66), (120, 60, 96)],
    [(15, 13, 14), (140, 52, 60), (58, 46, 110), (86, 74, 40)],
]

out = sys.argv[1]
for i, pal in enumerate(PALETTES, start=1):
    img = field(seed=41 * i, palette=pal)
    img.save(f'{out}/hero-{i}.jpg', quality=82, optimize=True, progressive=True)
    print(f'hero-{i}.jpg')
