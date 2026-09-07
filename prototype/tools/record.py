#!/usr/bin/env python3
"""Record the full knob-door journey: gate → turn → descent → landing.
1280x720 viewport, playwright video → webm; ffmpeg converts to mp4."""
import os
import glob
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4173/index.html'
TOOLS = os.path.dirname(__file__)
OUT = os.path.join(TOOLS, '..', 'preview-shots', 'v4')
os.makedirs(OUT, exist_ok=True)


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(
            viewport={'width': 1280, 'height': 720},
            device_scale_factor=1,
            record_video_dir=os.path.join(TOOLS, 'video-raw'),
            record_video_size={'width': 1280, 'height': 720},
        )
        page = ctx.new_page()
        page.goto(BASE, wait_until='networkidle')
        page.wait_for_timeout(1400)          # dwell on the closed gate

        page.click('#gate-knob')             # the turn
        page.mouse.move(4, 4)                # park the pointer off-stage
        page.wait_for_timeout(2400)          # swing + threshold + release

        # smooth 8.5s scroll through the descent
        page.evaluate("""new Promise(res => {
          const d = document.getElementById('descent');
          const target = d.offsetTop + d.offsetHeight - window.innerHeight;
          const y0 = window.scrollY;
          const t0 = performance.now();
          const dur = 8500;
          (function step(t) {
            const p = Math.min(1, (t - t0) / dur);
            const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            window.scrollTo({ top: y0 + (target - y0) * e, behavior: 'instant' });
            p < 1 ? requestAnimationFrame(step) : res();
          })(t0);
        })""")
        page.wait_for_timeout(1600)          # rest on the settled grid
        ctx.close()
        browser.close()

    vids = glob.glob(os.path.join(TOOLS, 'video-raw', '*.webm'))
    latest = max(vids, key=os.path.getmtime)
    out = os.path.join(OUT, 'knob-door-journey.mp4')
    os.system(f'ffmpeg -y -i "{latest}" -t 15 -vf "scale=1280:720" '
              f'-c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -movflags +faststart "{out}" 2>/dev/null')
    print('saved', out, os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    main()
