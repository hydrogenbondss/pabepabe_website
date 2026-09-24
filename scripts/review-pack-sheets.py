#!/usr/bin/env python3
"""Composes the raw review captures into a few labelled sheets (easy to upload)."""
import glob
import os
import sys
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/Desktop/pabepabe-review')
RAW = os.path.join(OUT, 'raw')
FONT = ImageFont.truetype('/System/Library/Fonts/SFNSMono.ttf', 22)
FONT_S = ImageFont.truetype('/System/Library/Fonts/SFNSMono.ttf', 18)


def label_of(path):
    parts = os.path.basename(path)[:-4].split('-')
    return f"{'-'.join(parts[2:])}  (scroll {float(parts[1]):.0%})"


def sheet(files, cols, tile_w, out_name, title):
    ims = [Image.open(f).convert('RGB') for f in files]
    tile_h = int(ims[0].height * tile_w / ims[0].width)
    rows = (len(ims) + cols - 1) // cols
    pad, head = 16, 60
    s = Image.new('RGB', (cols * (tile_w + pad) + pad, head + rows * (tile_h + 40 + pad)), (245, 239, 221))
    d = ImageDraw.Draw(s)
    d.text((pad, 18), title, font=FONT, fill=(20, 20, 20))
    for i, (f, im) in enumerate(zip(files, ims)):
        x = pad + (i % cols) * (tile_w + pad)
        y = head + (i // cols) * (tile_h + 40 + pad)
        d.text((x, y + 6), f'{i + 1}. {label_of(f)}', font=FONT_S, fill=(20, 20, 20))
        s.paste(im.resize((tile_w, tile_h)), (x, y + 34))
    s.save(os.path.join(OUT, out_name), quality=88)
    print('  ✓', out_name)


desk = sorted(glob.glob(os.path.join(RAW, 'desk-*.png')))
phone = sorted(glob.glob(os.path.join(RAW, 'phone-*.png')))
sheet(desk, 2, 900, '01-homepage-journey-desktop.jpg', 'PabePabe homepage — desktop, in scroll order (film = placeholder slate)')
sheet(phone, 7, 300, '02-homepage-journey-phone.jpg', 'PabePabe homepage — phone, in scroll order (film = placeholder slate)')

# shop sections: tall image scaled to a readable width
tall = Image.open(os.path.join(RAW, 'home-shop-sections.png')).convert('RGB')
tall.resize((1000, int(tall.height * 1000 / tall.width))).save(os.path.join(OUT, '03-homepage-after-the-film.jpg'), quality=85)
print('  ✓ 03-homepage-after-the-film.jpg')


def pair(left, right, out_name, title):
    a = Image.open(os.path.join(RAW, left)).convert('RGB')
    b = Image.open(os.path.join(RAW, right)).convert('RGB')
    h = 900
    a = a.resize((int(a.width * h / a.height), h))
    b = b.resize((int(b.width * h / b.height), h))
    s = Image.new('RGB', (a.width + b.width + 48, h + 76), (245, 239, 221))
    ImageDraw.Draw(s).text((16, 20), title, font=FONT, fill=(20, 20, 20))
    s.paste(a, (16, 60))
    s.paste(b, (a.width + 32, 60))
    s.save(os.path.join(OUT, out_name), quality=88)
    print('  ✓', out_name)


pair('shop-collection-desktop.png', 'shop-collection-phone.png', '04-collection-page.jpg', 'Collection page — desktop and phone')
pair('shop-pdp-desktop.png', 'shop-pdp-phone.png', '05-product-page.jpg', 'Product page — desktop (KNOB Bag Large) and phone (Ocarina Bag)')
Image.open(os.path.join(RAW, 'shop-art-stories.png')).convert('RGB').save(os.path.join(OUT, '06-art-stories.jpg'), quality=88)
print('  ✓ 06-art-stories.jpg')
