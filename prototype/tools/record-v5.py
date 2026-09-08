#!/usr/bin/env python3
"""Record the v5 journey: door → approach → ajar → sky descent → landing,
then back up (reversibility proof). 1280x720 → preview-shots/v5/v5-journey.mp4"""
import os
import glob
import subprocess
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4197/index.html'
TOOLS = os.path.dirname(__file__)
OUT = os.path.join(TOOLS, '..', 'preview-shots', 'v5')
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
        page.wait_for_timeout(1100)          # dwell on the door (hint turns)

        # hover the knob briefly, then scroll in
        page.mouse.move(640, 430)
        page.wait_for_timeout(400)
        page.mouse.move(20, 20)

        def scrub_to(p, dur):
            page.evaluate("""([p, dur]) => new Promise(res => {
              const j = document.getElementById('journey');
              const smax = j.offsetHeight - window.innerHeight;
              const target = j.offsetTop + smax * p;
              const y0 = window.scrollY;
              const t0 = performance.now();
              (function step(t) {
                const q = Math.min(1, (t - t0) / dur);
                const e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
                window.scrollTo({ top: y0 + (target - y0) * e, behavior: 'instant' });
                q < 1 ? requestAnimationFrame(step) : res();
              })(t0);
            })""", [p, dur])

        scrub_to(1.0, 10000)                 # the full descent, ~10s
        page.wait_for_timeout(1100)          # rest on the settled grid
        scrub_to(0.0, 3800)                  # back up — scenes reverse exactly
        page.wait_for_timeout(600)           # and we're at the door again
        ctx.close()
        browser.close()

    vids = glob.glob(os.path.join(TOOLS, 'video-raw', '*.webm'))
    latest = max(vids, key=os.path.getmtime)
    out = os.path.join(OUT, 'v5-journey.mp4')
    subprocess.run(['ffmpeg', '-y', '-i', latest, '-c:v', 'libx264',
                    '-pix_fmt', 'yuv420p', '-crf', '23', '-movflags', '+faststart',
                    out], check=True, capture_output=True)
    print('saved', out, os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    main()
