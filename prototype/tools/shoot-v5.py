#!/usr/bin/env python3
"""v5 screenshot harness — door, ajar, descent, transformation, landing,
reversal, orbit stars, mobile, returning-visitor skip. Port 4197."""
import os
import sys
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4197/index.html'
OUT = os.path.join(os.path.dirname(__file__), '..', 'preview-shots', 'v5')
os.makedirs(OUT, exist_ok=True)

errors = []


def track(page, label):
    page.on('console', lambda m: errors.append(f'[{label}] console.{m.type}: {m.text}')
            if m.type in ('error',) else None)
    page.on('pageerror', lambda e: errors.append(f'[{label}] pageerror: {e}'))


def journey(page):
    return page.evaluate("""() => {
      const j = document.getElementById('journey');
      const top = j.offsetTop;
      const smax = j.offsetHeight - window.innerHeight;
      const y = window.scrollY;
      return { top, smax, y, p: Math.max(0, Math.min(1, (y - top) / smax)) };
    }""")


def scroll_to_p(page, p, settle_ms=1700):
    """Jump to journey progress p, then let the lerp scrub settle."""
    page.evaluate("""(p) => {
      const j = document.getElementById('journey');
      const smax = j.offsetHeight - window.innerHeight;
      window.scrollTo({ top: j.offsetTop + smax * p, behavior: 'instant' });
    }""", p)
    page.wait_for_timeout(settle_ms)


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()

        # ---------- desktop 1440x900, first visit ----------
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900},
                                  device_scale_factor=1)
        page = ctx.new_page()
        track(page, 'desktop')
        page.goto(BASE, wait_until='networkidle')
        page.wait_for_timeout(1000)

        m = journey(page)
        print('journey metrics:', m)
        page.screenshot(path=f'{OUT}/01-scene0-door.png')

        # knob hover (glow/tilt)
        knob = page.locator('#j-knob')
        knob.hover()
        page.wait_for_timeout(450)
        page.screenshot(path=f'{OUT}/02-scene0-knob-hover.png')
        page.mouse.move(20, 20)

        # S0->S1 mid-approach / ajar crossfade
        scroll_to_p(page, 0.15)
        page.screenshot(path=f'{OUT}/03-door-ajar-transition.png')

        # S1 sky opens
        scroll_to_p(page, 0.24)
        page.screenshot(path=f'{OUT}/04-sky-opens.png')

        # S2 descent A
        scroll_to_p(page, 0.45)
        page.screenshot(path=f'{OUT}/05-descent-a.png')

        # S3 descent B (after sky crossfade)
        scroll_to_p(page, 0.66)
        page.screenshot(path=f'{OUT}/06-descent-b-transformation.png')

        # transformation close-up moment
        scroll_to_p(page, 0.68)
        page.screenshot(path=f'{OUT}/07-transformation.png')

        # landing seam
        scroll_to_p(page, 0.88)
        page.screenshot(path=f'{OUT}/08-landing-seam.png')

        # settled grid
        scroll_to_p(page, 1.0, 2200)
        page.screenshot(path=f'{OUT}/09-settled-grid.png')

        # grid card frames uniform check
        frames = page.evaluate("""() => Array.from(document.querySelectorAll('#landing-grid .card')).map(c => {
          const m = c.querySelector('.card__media').getBoundingClientRect();
          return [c.getAttribute('data-id'), Math.round(m.width), Math.round(m.height),
                  +(m.width / m.height).toFixed(3)];
        })""")
        print('landing card frames (expect 4/5=0.8):', frames)

        # scroll-REVERSAL: back to mid-journey, then all the way to scene 0
        scroll_to_p(page, 0.45)
        page.screenshot(path=f'{OUT}/10-reversal-mid.png')
        scroll_to_p(page, 0.0, 2000)
        m2 = journey(page)
        door_op = page.evaluate("getComputedStyle(document.getElementById('j-door')).opacity")
        hint_gone = page.evaluate("document.getElementById('j-hint').classList.contains('is-gone')")
        print('reversal: p=', round(m2['p'], 3), 'door opacity=', door_op, 'hint gone=', hint_gone)
        page.screenshot(path=f'{OUT}/11-reversal-scene0.png')

        # orbit stars mid-hover (landing grid night card)
        scroll_to_p(page, 1.0, 2000)
        card = page.locator('#landing-grid .card--night')
        card.hover()
        page.wait_for_timeout(900)
        page.screenshot(path=f'{OUT}/12-orbit-stars-hover.png')

        # quick view + cart still work from the settled grid
        page.locator('#landing-grid [data-quickview="ocarina-bag"]').click(force=True)
        page.wait_for_timeout(600)
        page.screenshot(path=f'{OUT}/13-quickview.png')
        qv_frame = page.evaluate("""() => {
          const r = document.querySelector('.qv__media img').getBoundingClientRect();
          return [Math.round(r.width), Math.round(r.height), +(r.width/r.height).toFixed(3)];
        }""")
        print('quickview media frame (expect 0.8):', qv_frame)
        page.locator('[data-qv-add]').click()
        page.wait_for_timeout(700)
        page.screenshot(path=f'{OUT}/14-cart-after-add.png')
        page.keyboard.press('Escape')
        ctx.close()

        # ---------- returning visitor: journey skipped ----------
        ctx2 = browser.new_context(viewport={'width': 1440, 'height': 900})
        page2 = ctx2.new_page()
        track(page2, 'returning')
        page2.add_init_script("try{localStorage.setItem('pabe_gate_seen', String(Date.now()))}catch(e){}")
        page2.goto(BASE, wait_until='networkidle')
        page2.wait_for_timeout(800)
        skipped = page2.evaluate("""() => ({
          skip: document.documentElement.classList.contains('journey-skip'),
          journeyVisible: getComputedStyle(document.getElementById('journey')).display !== 'none',
          headerSolid: document.getElementById('site-header').classList.contains('is-solid')
        })""")
        print('returning visitor:', skipped)
        page2.screenshot(path=f'{OUT}/15-returning-skip.png')
        ctx2.close()

        # ---------- mobile 390x844 ----------
        ctxm = browser.new_context(viewport={'width': 390, 'height': 844},
                                   device_scale_factor=2, is_mobile=True, has_touch=True)
        pm = ctxm.new_page()
        track(pm, 'mobile')
        pm.goto(BASE, wait_until='networkidle')
        pm.wait_for_timeout(1000)
        pm.screenshot(path=f'{OUT}/16-mobile-scene0.png')
        scroll_to_p(pm, 0.15)
        pm.screenshot(path=f'{OUT}/17-mobile-ajar.png')
        scroll_to_p(pm, 0.45)
        pm.screenshot(path=f'{OUT}/18-mobile-descent.png')
        scroll_to_p(pm, 0.68)
        pm.screenshot(path=f'{OUT}/19-mobile-transformation.png')
        scroll_to_p(pm, 0.9)
        pm.screenshot(path=f'{OUT}/20-mobile-landing.png')
        scroll_to_p(pm, 1.0, 2200)
        pm.screenshot(path=f'{OUT}/21-mobile-settled.png')
        # reversal on mobile
        scroll_to_p(pm, 0.0, 2000)
        pm.screenshot(path=f'{OUT}/22-mobile-reversal-scene0.png')
        ctxm.close()

        browser.close()

    print('\n'.join(errors) if errors else 'ZERO console errors')


if __name__ == '__main__':
    main()
