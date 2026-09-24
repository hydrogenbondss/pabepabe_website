#!/usr/bin/env python3
"""
Development plate for the Act III film slot.

A timecoded slate — deliberately NOT footage — used to test the entry
match-cut, scrubbing and the exit dock at the real film duration while the
campaign film is in production (docs/FILM-TREATMENT.md).

    npm run assets:dev-plate

Output: public/assets/film/dev/
  plate-16x9.mp4  plate-9x16.mp4  plate-poster.webp  plate-first.webp  plate-last.webp
Requires: Python 3 + Pillow, ffmpeg.
"""
import os
import subprocess
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/assets/film/dev')
DURATION = 20
FPS = 24
NAVY = (14, 27, 61)
CREAM = (245, 239, 221)
DIM = (245, 239, 221, 90)
FONT = '/System/Library/Fonts/SFNSMono.ttf'


def font(size):
    try:
        return ImageFont.truetype(FONT, size)
    except OSError:
        return ImageFont.load_default()


def timecode(frame):
    s, f = divmod(frame, FPS)
    return f'00:00:{s:02d}:{f:02d}'


def draw_frame(w, h, frame, total):
    img = Image.new('RGB', (w, h), NAVY)
    d = ImageDraw.Draw(img, 'RGBA')
    u = min(w, h) / 1080
    m = int(48 * u)
    # action-safe and title-safe guides
    d.rectangle([m, m, w - m, h - m], outline=DIM, width=1)
    d.rectangle([w * 0.1, h * 0.1, w * 0.9, h * 0.9], outline=(245, 239, 221, 40), width=1)
    # crosshair
    cx, cy = w // 2, h // 2
    d.line([cx - 40 * u, cy, cx + 40 * u, cy], fill=DIM, width=1)
    d.line([cx, cy - 40 * u, cx, cy + 40 * u], fill=DIM, width=1)
    # 4-point star at centre — the one brand mark allowed on the slate
    r = 10 * u
    d.polygon([(cx, cy - r), (cx + r * .25, cy - r * .25), (cx + r, cy), (cx + r * .25, cy + r * .25),
               (cx, cy + r), (cx - r * .25, cy + r * .25), (cx - r, cy), (cx - r * .25, cy - r * .25)], fill=CREAM)

    big, mid, small = font(int(34 * u)), font(int(22 * u)), font(int(16 * u))
    d.text((m + 24 * u, m + 22 * u), 'PABEPABE — ACT III — CAMPAIGN FILM SLOT', font=mid, fill=CREAM)
    d.text((m + 24 * u, m + 58 * u), 'DEVELOPMENT PLATE · NOT FOOTAGE', font=small, fill=DIM)
    label = 'FIRST FRAME' if frame == 0 else 'LAST FRAME' if frame == total - 1 else ''
    if label:
        d.text((w - m - 24 * u - d.textlength(label, font=mid), m + 22 * u), label, font=mid, fill=CREAM)
    tc = timecode(frame)
    d.text((cx - d.textlength(tc, font=big) / 2, cy + 70 * u), tc, font=big, fill=CREAM)
    fr = f'FRAME {frame + 1:04d} / {total:04d}'
    d.text((cx - d.textlength(fr, font=small) / 2, cy + 118 * u), fr, font=small, fill=DIM)
    # progress rule
    y = h - m - 30 * u
    d.line([m + 24 * u, y, w - m - 24 * u, y], fill=DIM, width=1)
    x = m + 24 * u + (w - 2 * m - 48 * u) * frame / max(1, total - 1)
    d.line([m + 24 * u, y, x, y], fill=CREAM, width=max(1, int(2 * u)))
    return img


def render(w, h, name):
    total = DURATION * FPS
    path = os.path.join(OUT, name)
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}',
           '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'slow',
           '-crf', '26', '-g', '6', '-keyint_min', '6', '-movflags', '+faststart', path]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    first = last = None
    for f in range(total):
        img = draw_frame(w, h, f, total)
        if f == 0:
            first = img
        if f == total - 1:
            last = img
        proc.stdin.write(img.tobytes())
    proc.stdin.close()
    proc.wait()
    print('  ✓', os.path.relpath(path, ROOT))
    return first, last


os.makedirs(OUT, exist_ok=True)
first, last = render(1920, 1080, 'plate-16x9.mp4')
render(1080, 1920, 'plate-9x16.mp4')
for img, name in [(first, 'plate-first.webp'), (last, 'plate-last.webp'), (first, 'plate-poster.webp')]:
    img.resize((1600, 900)).save(os.path.join(OUT, name), 'WEBP', quality=80)
    print('  ✓', f'public/assets/film/dev/{name}')
