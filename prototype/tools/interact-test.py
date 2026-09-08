#!/usr/bin/env python3
"""Interaction tests: knob drag, ESC skip, skip link, other pages clean."""
import os
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:4173'
errors = []


def track(page, label):
    page.on('console', lambda m: errors.append(f'[{label}] console.{m.type}: {m.text}')
            if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(f'[{label}] pageerror: {e}'))


with sync_playwright() as pw:
    b = pw.chromium.launch()

    # --- drag the knob (should complete past threshold and open) ---
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    p = ctx.new_page()
    track(p, 'drag')
    p.goto(BASE + '/index.html', wait_until='networkidle')
    p.wait_for_timeout(700)
    box = p.locator('#gate-knob').bounding_box()
    cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    p.mouse.move(cx, cy)
    p.mouse.down()
    for i in range(1, 11):
        p.mouse.move(cx + i * 12, cy, steps=2)
        p.wait_for_timeout(16)
    p.mouse.up()
    p.wait_for_timeout(2600)
    print('drag-open: gate gone =', not p.is_visible('#gate'),
          '| localStorage set =', p.evaluate("!!localStorage.getItem('pabe_gate_seen')"))
    ctx.close()

    # --- small drag should spring back, not open ---
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    p = ctx.new_page()
    track(p, 'smalldrag')
    p.goto(BASE + '/index.html', wait_until='networkidle')
    p.wait_for_timeout(700)
    box = p.locator('#gate-knob').bounding_box()
    cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    p.mouse.move(cx, cy)
    p.mouse.down()
    p.mouse.move(cx + 20, cy, steps=4)
    p.mouse.up()
    p.wait_for_timeout(800)
    print('small-drag: gate still there =', p.is_visible('#gate'))
    # ESC skip
    p.keyboard.press('Escape')
    p.wait_for_timeout(700)
    print('esc-skip: gate gone =', not p.is_visible('#gate'))
    ctx.close()

    # --- skip link ---
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    p = ctx.new_page()
    track(p, 'skiplink')
    p.goto(BASE + '/index.html', wait_until='networkidle')
    p.wait_for_timeout(600)
    p.click('#gate-skip')
    p.wait_for_timeout(900)
    print('skip-link: gate gone =', not p.is_visible('#gate'),
          '| scrollY =', p.evaluate('window.scrollY'))
    ctx.close()

    # --- other pages: no gate code, no errors, v3 intact ---
    for path in ['/collection.html', '/product.html', '/art-stories.html']:
        ctx = b.new_context(viewport={'width': 1440, 'height': 900})
        p = ctx.new_page()
        track(p, path)
        p.goto(BASE + path, wait_until='networkidle')
        p.wait_for_timeout(800)
        print(path, 'ok, gate present in DOM =', p.evaluate("!!document.getElementById('gate')"))
        ctx.close()

    # --- collection page filter + product page ATC smoke test ---
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    p = ctx.new_page()
    track(p, 'plp-pdp')
    p.goto(BASE + '/collection.html?series=knob', wait_until='networkidle')
    p.wait_for_timeout(700)
    n = p.evaluate("document.querySelectorAll('.plp-grid .card').length")
    print('plp knob filter cards:', n)
    p.goto(BASE + '/product.html', wait_until='networkidle')
    p.wait_for_timeout(700)
    p.click('.pdp__buy .btn')
    p.wait_for_timeout(600)
    print('pdp add-to-cart: cart open =', p.is_visible('#cart.open'),
          '| count =', p.evaluate("document.querySelector('[data-cart-count]').textContent"))
    ctx.close()

    b.close()

print('\n--- errors ---')
print('\n'.join(errors) if errors else 'NONE')
