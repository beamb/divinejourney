#!/usr/bin/env python3
"""Regenerate the derived image assets in assets/ from the original logo.

Source artwork : logo/divinejourney_logo_with_teaser.jpeg (kept in the repo)
Outputs        : assets/logo.{png,webp}          full lockup, transparent bg
                 assets/logo-light.{png,webp}    navy recoloured to pearl (dark bg)
                 assets/favicon-{32,192,512}.png, assets/apple-touch-icon.png
                 assets/og-image.jpg             1200x630 social card

Usage:
    pip install pillow
    python3 tools/prepare-assets.py

Brand colors (extracted from the logo artwork itself, see BRAND.md):
    navy  #23365B    gold  #D8A037    pearl  #F7F5F0
"""
import os
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'logo', 'divinejourney_logo_with_teaser.jpeg')
OUT = os.path.join(ROOT, 'assets')

PEARL = (247, 245, 240)  # #F7F5F0


def main():
    os.makedirs(OUT, exist_ok=True)
    im = Image.open(SRC).convert('RGB')
    w, h = im.size
    px = im.load()

    # Alpha from "distance from white" so the JPEG background becomes transparent.
    alpha = Image.new('L', (w, h), 0)
    ap = alpha.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            t = min(r, g, b)
            if t >= 245:
                a = 0
            elif t >= 222:
                a = int((t - 222) / 23 * 255)
            else:
                a = 255
            ap[x, y] = a
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.1))
    rgba = im.convert('RGBA')
    rgba.putalpha(alpha)

    # Trim to content.
    l, t, r, b = alpha.getbbox()
    pad = 12
    logo = rgba.crop((max(0, l - pad), max(0, t - pad), min(w, r + pad), min(h, b + pad)))
    logo.save(os.path.join(OUT, 'logo.png'))
    logo.save(os.path.join(OUT, 'logo.webp'), 'WEBP', quality=90, method=6)

    # Light variant: navy pixels -> pearl (for dark hero/footer backgrounds).
    light = logo.copy()
    lp = light.load()
    for y in range(light.size[1]):
        for x in range(light.size[0]):
            r, g, b, a = lp[x, y]
            if a > 100 and b > r + 25 and b > g + 10:
                lp[x, y] = (PEARL[0], PEARL[1], PEARL[2], a)
    light.save(os.path.join(OUT, 'logo-light.png'))
    light.save(os.path.join(OUT, 'logo-light.webp'), 'WEBP', quality=90, method=6)

    # Emblem-only square (sun + hands) for favicons: top part of the lockup.
    ey0, ey1 = max(0, 250 - t), min(logo.size[1], 1160 - t)
    emblem = logo.crop((0, ey0, logo.size[0], ey1))
    emblem = emblem.crop(emblem.getchannel('A').getbbox())
    side = max(emblem.size)
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    sq.paste(emblem, ((side - emblem.size[0]) // 2, (side - emblem.size[1]) // 2))
    for name, size in [('favicon-512.png', 512), ('favicon-192.png', 192),
                       ('apple-touch-icon.png', 180), ('favicon-32.png', 32)]:
        sq.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, name))

    # Social card: 1200x630 pearl with the full lockup centred.
    og = Image.new('RGB', (1200, 630), PEARL)
    scale = 500 / logo.size[1]
    lg = logo.resize((int(logo.size[0] * scale), int(logo.size[1] * scale)), Image.LANCZOS)
    og.paste(lg, ((1200 - lg.size[0]) // 2, (630 - lg.size[1]) // 2), lg)
    og.save(os.path.join(OUT, 'og-image.jpg'), 'JPEG', quality=88, optimize=True)

    print('assets regenerated in', OUT)


if __name__ == '__main__':
    main()
