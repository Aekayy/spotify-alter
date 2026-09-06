"""
Builds the favicon set from a single square source.

    python3 tools/gen_favicon.py favicon/spotify-logo-png-7072.png

Three things this does that dropping the source straight into public/ would not:

1. Crops to the artwork. The source is a 1024 square with the mark sitting in
   the middle of a wide transparent margin. Scaled to 32 pixels that margin
   costs roughly a third of the tile, and the mark ends up smaller than the
   favicons either side of it in a tab strip.

2. Pads back to a true square before resizing. The cropped artwork is 916 x 930
   because of the drop shadow, and resizing a non-square source into a square
   icon stretches it. Padding first keeps the circle circular.

3. Gives the Apple touch icon an opaque background. iOS does not honour
   transparency on a home screen icon; it composites onto black and the soft
   shadow around the mark turns into a grey halo. Filling it deliberately with
   the site canvas colour is the difference between a clean tile and a dirty one.
"""
import sys
from pathlib import Path
from PIL import Image

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else 'favicon/spotify-logo-png-7072.png')
OUT = Path('public')
CANVAS = (0, 0, 0, 255)  # --page, the site canvas

im = Image.open(SRC).convert('RGBA')

# Crop to whatever is actually painted, ignoring near invisible shadow tails.
mask = im.getchannel('A').point(lambda v: 255 if v > 8 else 0)
box = mask.getbbox()
if box is None:
    raise SystemExit(f'{SRC} is fully transparent')
art = im.crop(box)

# Pad back to square so nothing is stretched on the way down.
side = max(art.size)
square = Image.new('RGBA', (side, side), (0, 0, 0, 0))
square.paste(art, ((side - art.width) // 2, (side - art.height) // 2))

def save(size, name, background=None):
    img = square.resize((size, size), Image.LANCZOS)
    if background is not None:
        plate = Image.new('RGBA', (size, size), background)
        plate.alpha_composite(img)
        img = plate
    path = OUT / name
    img.save(path)
    print(f'  {path}  {size}x{size}  {path.stat().st_size // 1024} kB')

OUT.mkdir(exist_ok=True)
print(f'source {SRC}  {im.size}  cropped to {art.size}')
save(32, 'favicon-32.png')
save(192, 'favicon-192.png')
save(512, 'favicon-512.png')
save(180, 'apple-touch-icon.png', background=CANVAS)

# A multi resolution .ico as well. Browsers have taken PNG favicons for years,
# but /favicon.ico is still requested by default and by a long tail of feed
# readers and link unfurlers that never learned otherwise.
ico = OUT / 'favicon.ico'
square.resize((256, 256), Image.LANCZOS).save(
    ico, format='ICO', sizes=[(16, 16), (32, 32), (48, 48)]
)
print(f'  {ico}  16/32/48  {ico.stat().st_size // 1024} kB')
