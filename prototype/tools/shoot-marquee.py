#!/usr/bin/env python3
"""v4 stockist marquee verification.

- Screenshots the marquee on all 4 pages (desktop 1440x900) + homepage mobile (390x844)
- Seamless-loop pixel proof: frame at translateX(0) vs frame at translateX(-50%)
  (the exact 100% keyframe state), compared with PIL ImageChops
- Sanity: mid-loop frame must differ (the marquee really scrolls)
- Hover-pause, reduced-motion, horizontal-overflow and console-error checks
"""
import os
import sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops, ImageStat, ImageDraw, ImageFont

BASE = 'http://localhost:4173'
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'preview-shots', 'v4'))
os.makedirs(OUT, exist_ok=True)

PAGES = ['index.html', 'collection.html', 'product.html', 'art-stories.html']
LABELS = {'index.html': 'INDEX', 'collection.html': 'COLLECTION',
          'product.html': 'PRODUCT', 'art-stories.html': 'ART STORIES'}
GATE_BYPASS = "try { localStorage.setItem('pabe_gate_seen', String(Date.now())); } catch (e) {}"

errors = []
report = []

def track(page, label):
    page.on('console', lambda m: errors.append(f'[{label}] console.{m.type}: {m.text}')
            if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(f'[{label}] pageerror: {e}'))

def prep(page, name):
    page.goto(f'{BASE}/{name}', wait_until='networkidle')
    page.evaluate("() => (document.fonts && document.fonts.ready) ? document.fonts.ready.then(() => true) : true")
    page.wait_for_timeout(350)

def overflow(page):
    return page.evaluate("""() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
        ok: document.documentElement.scrollWidth <= window.innerWidth
    })""")

def font(size):
    for name in ('DejaVuSans-Bold.ttf', 'DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()

def labeled(img, text, width, bar=30):
    w, h = img.size
    nh = round(h * width / w)
    img = img.resize((width, nh), Image.LANCZOS)
    out = Image.new('RGB', (width, nh + bar), '#0E1B3D')
    out.paste(img, (0, bar))
    d = ImageDraw.Draw(out)
    d.text((10, bar // 2 - 7), text, fill='#F5EFDD', font=font(14))
    return out

def rms_of(diff):
    return max(ImageStat.Stat(diff).rms)

def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()

        # ---------------- desktop 1440x900 ----------------
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900},
                                  device_scale_factor=1)
        ctx.add_init_script(GATE_BYPASS)

        crops = {}
        for name in PAGES:
            page = ctx.new_page()
            track(page, name)
            prep(page, name)
            el = page.locator('.stockists')
            el.scroll_into_view_if_needed()
            page.wait_for_timeout(120)
            path = os.path.join(OUT, f'21-marquee-desktop-{name.replace(".html", "")}.png')
            el.screenshot(path=path)
            crops[name] = path
            ov = overflow(page)
            report.append(f'{name}: marquee shot saved; overflow ok={ov["ok"]} (scrollWidth={ov["sw"]}, innerWidth={ov["iw"]})')
            page.close()

        # ---------------- loop proof on the homepage ----------------
        page = ctx.new_page()
        track(page, 'loop-proof')
        prep(page, 'index.html')
        page.locator('.stockists').scroll_into_view_if_needed()

        # hover-pause check (before we take control of the animation)
        page.locator('.stockists').hover()
        page.wait_for_timeout(80)
        ps_hover = page.evaluate("() => getComputedStyle(document.querySelector('.stockists__track')).animationPlayState")
        page.mouse.move(720, 300)
        page.wait_for_timeout(80)
        ps_away = page.evaluate("() => getComputedStyle(document.querySelector('.stockists__track')).animationPlayState")
        report.append(f'hover-pause: on hover={ps_hover}, off hover={ps_away}')

        meta = page.evaluate("""() => {
          const track = document.querySelector('.stockists__track');
          const row = track.querySelector('.stockists__row');
          const anim = track.getAnimations().find(a => a.animationName === 'stockists-scroll');
          return {
            duration: anim ? anim.effect.getTiming().duration : null,
            cssDuration: getComputedStyle(track).animationDuration,
            copyW: row.getBoundingClientRect().width,
            trackW: track.getBoundingClientRect().width,
            rowInlineW: row.style.width,
            rowCount: track.querySelectorAll('.stockists__row').length
          };
        }""")
        dur = meta['duration']
        report.append(f"measured loop: duration={dur}ms (computed {meta['cssDuration']}), "
                      f"copy width={meta['copyW']}px (inline snap {meta['rowInlineW']}), "
                      f"rows={meta['rowCount']}, track width={meta['trackW']}px")

        el = page.locator('.stockists')
        # frame A — t = 0 (0% keyframe, translateX(0))
        page.evaluate("""() => {
          const anim = document.querySelector('.stockists__track').getAnimations()
            .find(a => a.animationName === 'stockists-scroll');
          anim.pause(); anim.currentTime = 0;
        }""")
        page.wait_for_timeout(150)
        fa = os.path.join(OUT, '23a-loop-frame-t0.png')
        el.screenshot(path=fa)

        # quarter-loop sanity frame — must differ from A
        # (dur/2 would be exactly one row period and identical by construction)
        page.evaluate(f"""() => {{
          const anim = document.querySelector('.stockists__track').getAnimations()
            .find(a => a.animationName === 'stockists-scroll');
          anim.currentTime = {dur} / 4;
        }}""")
        page.wait_for_timeout(150)
        fm = os.path.join(OUT, '23b-loop-frame-mid.png')
        el.screenshot(path=fm)

        # frame B — the exact 100% keyframe state: translateX(-50%) == -(track width / 2)
        page.evaluate("""() => {
          const track = document.querySelector('.stockists__track');
          const half = track.offsetWidth / 2;
          const anim = track.getAnimations().find(a => a.animationName === 'stockists-scroll');
          if (anim) anim.cancel();
          track.style.transform = 'translateX(' + (-half) + 'px)';
        }""")
        page.wait_for_timeout(150)
        fb = os.path.join(OUT, '23c-loop-frame-tT.png')
        el.screenshot(path=fb)
        page.close()

        a, b, m = Image.open(fa).convert('RGB'), Image.open(fb).convert('RGB'), Image.open(fm).convert('RGB')
        diff_ab = ImageChops.difference(a, b)
        bbox_ab = diff_ab.getbbox()
        rms_ab = rms_of(diff_ab)
        bbox_am = ImageChops.difference(a, m).getbbox()
        report.append(f'pixel-identity t0 vs tT: bbox={bbox_ab}, max RMS={rms_ab:.4f}')
        report.append(f'sanity t0 vs mid-loop: bbox={bbox_am} (must be non-None — it scrolls)')

        # ---------------- reduced motion ----------------
        ctx_rm = browser.new_context(viewport={'width': 1440, 'height': 900},
                                     device_scale_factor=1, reduced_motion='reduce')
        ctx_rm.add_init_script(GATE_BYPASS)
        page = ctx_rm.new_page()
        track(page, 'reduced-motion')
        prep(page, 'index.html')
        rm = page.evaluate("""() => {
          const track = document.querySelector('.stockists__track');
          const dup = document.querySelector('.stockists__row--dup');
          return {
            animationName: getComputedStyle(track).animationName,
            transform: getComputedStyle(track).transform,
            dupDisplay: getComputedStyle(dup).display
          };
        }""")
        ov = overflow(page)
        report.append(f"reduced-motion: animationName={rm['animationName']}, transform={rm['transform']}, "
                      f"dup display={rm['dupDisplay']}, overflow ok={ov['ok']}")
        page.locator('.stockists').scroll_into_view_if_needed()
        page.wait_for_timeout(120)
        page.locator('.stockists').screenshot(path=os.path.join(OUT, '24-marquee-reduced-motion.png'))
        page.close()
        ctx_rm.close()

        # ---------------- mobile 390x844 homepage ----------------
        ctx_m = browser.new_context(viewport={'width': 390, 'height': 844},
                                    device_scale_factor=2, is_mobile=True)
        ctx_m.add_init_script(GATE_BYPASS)
        page = ctx_m.new_page()
        track(page, 'mobile')
        prep(page, 'index.html')
        page.locator('.stockists').scroll_into_view_if_needed()
        page.wait_for_timeout(120)
        page.locator('.stockists').screenshot(path=os.path.join(OUT, '22-marquee-mobile.png'))
        ov = overflow(page)
        report.append(f'mobile 390x844: marquee shot saved; overflow ok={ov["ok"]} (scrollWidth={ov["sw"]}, innerWidth={ov["iw"]})')
        page.close()
        ctx_m.close()
        ctx.close()
        browser.close()

    # ---------------- composites ----------------
    cells = [labeled(Image.open(crops[p]).convert('RGB'), LABELS[p], 700) for p in PAGES]
    cw, ch = cells[0].size
    grid = Image.new('RGB', (cw * 2 + 12, ch * 2 + 12), '#0E1B3D')
    grid.paste(cells[0], (0, 0)); grid.paste(cells[1], (cw + 12, 0))
    grid.paste(cells[2], (0, ch + 12)); grid.paste(cells[3], (cw + 12, ch + 12))
    grid.save(os.path.join(OUT, '21-marquee-desktop.png'))

    fa_l = labeled(a, 't = 0 — translateX(0)', 700)
    fb_l = labeled(b, 't = T (28s) — translateX(-50%)', 700)
    stats = f'loop duration {dur/1000:.1f}s | copy width {meta["copyW"]:.0f}px | diff bbox {bbox_ab} | max RMS {rms_ab:.4f}'
    proof = Image.new('RGB', (fa_l.size[0] * 2 + 12, fa_l.size[1] + 34), '#0E1B3D')
    proof.paste(fa_l, (0, 0)); proof.paste(fb_l, (fa_l.size[0] + 12, 0))
    d = ImageDraw.Draw(proof)
    d.text((10, fa_l.size[1] + 10), stats, fill='#F5EFDD', font=font(14))
    proof.save(os.path.join(OUT, '23-marquee-loop-proof.png'))

    print('\n'.join(report))
    print('console/page errors:', len(errors))
    for e in errors:
        print('  ', e)

    ok = (not errors and bbox_ab is None and bbox_am is not None
          and ps_hover == 'paused' and ps_away == 'running'
          and rm['animationName'] == 'none' and rm['dupDisplay'] == 'none'
          and all('overflow ok=True' in r for r in report if 'overflow' in r))
    print('VERDICT:', 'PASS' if ok else 'FAIL')
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
