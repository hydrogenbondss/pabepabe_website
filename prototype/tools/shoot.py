#!/usr/bin/env python3
"""v4 screenshot harness — gate, descent, landing, mobile, returning visit."""
import os
import sys
import time
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4173/index.html'
OUT = os.path.join(os.path.dirname(__file__), '..', 'preview-shots', 'v4')
os.makedirs(OUT, exist_ok=True)

errors = []


def track(page, label):
    page.on('console', lambda m: errors.append(f'[{label}] console.{m.type}: {m.text}')
            if m.type in ('error',) else None)
    page.on('pageerror', lambda e: errors.append(f'[{label}] pageerror: {e}'))


def settle(page, ms=1400):
    page.wait_for_timeout(ms)


def descent_metrics(page):
    return page.evaluate("""() => {
      const d = document.getElementById('descent');
      return { top: d.offsetTop, height: d.offsetHeight, vh: window.innerHeight,
               smax: d.offsetHeight - window.innerHeight,
               full: d.classList.contains('is-full') };
    }""")


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()

        # ---------- desktop 1440x900, first visit ----------
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900},
                                  device_scale_factor=1)
        page = ctx.new_page()
        track(page, 'desktop')
        page.goto(BASE, wait_until='networkidle')
        settle(page, 900)

        gate_visible = page.is_visible('#gate')
        print('gate visible on first visit:', gate_visible)
        page.screenshot(path=f'{OUT}/01-gate-closed.png')

        # hover the knob
        page.hover('#gate-knob')
        page.wait_for_timeout(350)
        page.screenshot(path=f'{OUT}/02-gate-knob-hover.png')

        # mid-turn (~200ms into the 400ms rotation)
        page.click('#gate-knob')
        page.wait_for_timeout(200)
        page.screenshot(path=f'{OUT}/03-gate-knob-midturn.png')

        # door opening (mid-swing)
        page.wait_for_timeout(600)
        page.screenshot(path=f'{OUT}/04-gate-door-opening.png')

        # threshold / release
        page.wait_for_timeout(900)
        page.screenshot(path=f'{OUT}/05-gate-threshold.png')
        settle(page, 900)
        print('gate gone after sequence:', not page.is_visible('#gate'))

        m = descent_metrics(page)
        print('descent metrics:', m)

        # descent floors
        stops = [
            ('06-descent-floor-1.png', 0.16),
            ('07-descent-floor-2.png', 0.42),
            ('08-descent-floor-3.png', 0.68),
            ('08b-transformation.png', 0.55),
            ('09-landing-seam.png', 0.88),
            ('10-settled-grid.png', 1.0),
        ]
        for name, frac in stops:
            page.mouse.move(4, 4)
            page.evaluate(f'window.scrollTo(0, {int(m["top"] + m["smax"] * frac)})')
            settle(page, 1600)
            page.screenshot(path=f'{OUT}/{name}')

        # v3 continues below
        page.evaluate(f'window.scrollTo(0, {int(m["top"] + m["smax"] + m["vh"] * 1.2)})')
        settle(page, 900)
        page.screenshot(path=f'{OUT}/11-after-descent-hero.png')

        # quick v3 regression: quick view + cart from the landing grid
        page.evaluate(f'window.scrollTo(0, {int(m["top"] + m["smax"])})')
        settle(page, 1400)
        card = page.locator('#landing-grid .card').first
        card.hover()
        page.wait_for_timeout(350)
        card.locator('[data-quickview]').click()
        page.wait_for_timeout(500)
        page.screenshot(path=f'{OUT}/12-quickview-works.png')
        page.click('[data-qv-add]')
        page.wait_for_timeout(600)
        page.screenshot(path=f'{OUT}/13-cart-after-qv-add.png')
        page.keyboard.press('Escape')
        ctx.close()

        # ---------- desktop returning visit (localStorage set) ----------
        ctx2 = browser.new_context(viewport={'width': 1440, 'height': 900})
        page2 = ctx2.new_page()
        track(page2, 'returning')
        page2.goto(BASE, wait_until='domcontentloaded')
        page2.evaluate("localStorage.setItem('pabe_gate_seen', String(Date.now()))")
        page2.goto(BASE, wait_until='networkidle')
        settle(page2, 800)
        print('gate visible on returning visit:', page2.is_visible('#gate'))
        page2.screenshot(path=f'{OUT}/14-returning-no-gate.png')
        ctx2.close()

        # ---------- desktop deep link with hash ----------
        ctx2b = browser.new_context(viewport={'width': 1440, 'height': 900})
        page2b = ctx2b.new_page()
        track(page2b, 'hash')
        page2b.goto(BASE + '#series', wait_until='networkidle')
        settle(page2b, 700)
        print('gate visible with hash link:', page2b.is_visible('#gate'))
        ctx2b.close()

        # ---------- mobile 390x844 ----------
        ctx3 = browser.new_context(viewport={'width': 390, 'height': 844},
                                   device_scale_factor=2, is_mobile=True,
                                   has_touch=True)
        page3 = ctx3.new_page()
        track(page3, 'mobile')
        page3.goto(BASE, wait_until='networkidle')
        settle(page3, 800)
        print('gate visible on mobile first visit:', page3.is_visible('#gate'))
        page3.screenshot(path=f'{OUT}/15-mobile-gate.png')
        page3.tap('#gate-knob')
        page3.wait_for_timeout(500)
        page3.screenshot(path=f'{OUT}/16-mobile-gate-opening.png')
        settle(page3, 1200)
        mm = descent_metrics(page3)
        print('mobile descent metrics:', mm)
        page3.evaluate(f'window.scrollTo(0, {int(mm["top"] + mm["smax"] * 0.45)})')
        settle(page3, 900)
        page3.screenshot(path=f'{OUT}/17-mobile-descent.png')
        page3.evaluate(f'window.scrollTo(0, {int(mm["top"] + mm["smax"])})')
        settle(page3, 900)
        page3.screenshot(path=f'{OUT}/18-mobile-landing.png')
        ctx3.close()

        # ---------- reduced motion ----------
        ctx4 = browser.new_context(viewport={'width': 1440, 'height': 900},
                                   reduced_motion='reduce')
        page4 = ctx4.new_page()
        track(page4, 'reduced')
        page4.goto(BASE, wait_until='networkidle')
        settle(page4, 700)
        print('gate visible with reduced motion:', page4.is_visible('#gate'))
        page4.screenshot(path=f'{OUT}/19-reduced-motion-top.png')
        ctx4.close()

        browser.close()

    print('\n--- console/page errors ---')
    print('\n'.join(errors) if errors else 'NONE')


if __name__ == '__main__':
    main()
