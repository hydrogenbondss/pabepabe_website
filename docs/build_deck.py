#!/usr/bin/env python3
"""Build the PabePabe redesign client deck: docs/PabePabe-Redesign-Deck.pptx (16:9)."""
import os
from PIL import Image
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

ROOT = "/workspace"
OUT = os.path.join(ROOT, "docs", "PabePabe-Redesign-Deck.pptx")

NIGHT = RGBColor(0x0E, 0x1B, 0x3D)   # deep night
NIGHT2 = RGBColor(0x12, 0x24, 0x5A)  # night blue
CREAM = RGBColor(0xF5, 0xEF, 0xDD)   # star cream
INK = RGBColor(0x1A, 0x1A, 0x1A)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
SWEEP = RGBColor(0xF5, 0xF4, 0xF2)

FONT = "Arial"
SLIDE_W, SLIDE_H = 13.333, 7.5
MARGIN = 0.6
CONTENT_W = SLIDE_W - 2 * MARGIN

IMAGES_USED = []

# ---------------------------------------------------------------- helpers

def add_rect(slide, x, y, w, h, fill=None, line=None, line_w=0.75, dash=None):
    shp = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    shp.shadow.inherit = False
    if fill is None:
        shp.fill.background()
    else:
        shp.fill.solid()
        shp.fill.fore_color.rgb = fill
    if line is None:
        shp.line.fill.background()
    else:
        shp.line.color.rgb = line
        shp.line.width = Pt(line_w)
        if dash is not None:
            shp.line.dash_style = dash
    return shp


def hairline(slide, x, y, w, color, weight_pt=1.0):
    return add_rect(slide, x, y, w, weight_pt / 72.0, fill=color)


def _track(run, pts):
    run._r.get_or_add_rPr().set('spc', str(int(pts * 100)))


def add_text(slide, x, y, w, h, paras, anchor=MSO_ANCHOR.TOP, wrap=True):
    """paras: list of dicts with keys:
       text (str) or runs (list of (txt, overrides-dict)),
       size, bold, italic, color, caps, track, align, space_before, space_after, line."""
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = wrap
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    for i, spec in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = spec.get("align", PP_ALIGN.LEFT)
        if spec.get("space_before"):
            p.space_before = Pt(spec["space_before"])
        if spec.get("space_after"):
            p.space_after = Pt(spec["space_after"])
        if spec.get("line"):
            p.line_spacing = spec["line"]
        runs = spec.get("runs")
        if runs is None:
            runs = [(spec.get("text", ""), {})]
        for txt, ov in runs:
            r = p.add_run()
            r.text = txt.upper() if ov.get("caps", spec.get("caps")) else txt
            f = r.font
            f.name = FONT
            f.size = Pt(ov.get("size", spec.get("size", 12)))
            f.bold = ov.get("bold", spec.get("bold", False))
            f.italic = ov.get("italic", spec.get("italic", False))
            f.color.rgb = ov.get("color", spec.get("color", INK))
            tr = ov.get("track", spec.get("track"))
            if tr:
                _track(r, tr)
    return tb


ASSET_DIR = os.path.join(ROOT, "docs", "deck-assets")


def to_png(full):
    """python-pptx can't embed WEBP; convert (cached) into docs/deck-assets/."""
    im = Image.open(full)
    if im.format == "PNG":
        return full
    os.makedirs(ASSET_DIR, exist_ok=True)
    out = os.path.join(ASSET_DIR, os.path.basename(full).rsplit(".", 1)[0] + ".png")
    if not os.path.isfile(out):
        im.save(out)
    return out


def add_image(slide, path, x, y, w, h, border=None, border_w=0.75):
    """Fit image inside box (x,y,w,h in inches), centered. Returns picture."""
    full = os.path.join(ROOT, path)
    assert os.path.isfile(full), f"missing image: {full}"
    full = to_png(full)
    IMAGES_USED.append(full)
    iw, ih = Image.open(full).size
    scale = min(w / iw, h / ih)
    pw, ph = iw * scale, ih * scale
    px, py = x + (w - pw) / 2.0, y + (h - ph) / 2.0
    pic = slide.shapes.add_picture(full, Inches(px), Inches(py), Inches(pw), Inches(ph))
    pic.shadow.inherit = False
    if border is not None:
        pic.line.color.rgb = border
        pic.line.width = Pt(border_w)
    return pic


def notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def bg(slide, color):
    add_rect(slide, 0, 0, SLIDE_W, SLIDE_H, fill=color)


def header(slide, eyebrow, title, dark=False):
    c_main = CREAM if dark else INK
    c_accent = CREAM if dark else NIGHT2
    add_text(slide, MARGIN, 0.46, CONTENT_W, 0.3,
             [dict(text=eyebrow, size=10.5, bold=True, color=c_accent, caps=True, track=1.6)])
    add_text(slide, MARGIN, 0.78, CONTENT_W, 0.62,
             [dict(text=title, size=27, bold=True, color=c_main, caps=True)])
    hairline(slide, MARGIN + 0.02, 1.5, 0.9, c_accent)


def footer(slide, idx, total, dark=False):
    c = CREAM if dark else INK
    add_text(slide, MARGIN, 7.12, 6.0, 0.25,
             [dict(text="PABEPABE — A NEW DIGITAL FLAGSHIP", size=8.5, color=c, track=1.2)])
    add_text(slide, SLIDE_W - MARGIN - 1.5, 7.12, 1.5, 0.25,
             [dict(text=f"{idx:02d} / {total:02d}", size=8.5, color=c, align=PP_ALIGN.RIGHT)])


def bullets(slide, x, y, w, items, size=12.5, color=INK, gap=10, line=1.15):
    paras = []
    for it in items:
        paras.append(dict(runs=[("—  ", dict(bold=True, color=NIGHT2)), (it, dict())],
                          size=size, color=color, space_after=gap, line=line))
    return add_text(slide, x, y, w, 5.0, paras)


def caption(slide, x, y, w, text, color=INK, align=PP_ALIGN.LEFT, size=9.5):
    return add_text(slide, x, y, w, 0.3,
                    [dict(text=text, size=size, color=color, align=align, line=1.1)])


# ---------------------------------------------------------------- deck

prs = Presentation()
prs.slide_width = Inches(SLIDE_W)
prs.slide_height = Inches(SLIDE_H)
blank = prs.slide_layouts[6]
TOTAL = 18


def new_slide(dark=False):
    s = prs.slides.add_slide(blank)
    bg(s, NIGHT if dark else WHITE)
    return s


# ---- 1 · Cover -----------------------------------------------------------
s = new_slide(dark=True)
add_text(s, 0.9, 0.72, 7.0, 0.3,
         [dict(text="CLIENT PRESENTATION · SEPTEMBER 2026", size=11, bold=True, color=CREAM, track=1.8)])
add_text(s, 0.9, 2.28, 6.6, 1.15,
         [dict(text="PABEPABE", size=64, bold=True, color=CREAM)])
add_text(s, 0.9, 3.48, 6.6, 0.55,
         [dict(text="A NEW DIGITAL FLAGSHIP", size=25, bold=True, color=CREAM, track=1.2)])
hairline(s, 0.92, 4.32, 2.2, CREAM)
add_text(s, 0.9, 4.52, 6.1, 0.9,
         [dict(text="The Knob Door — a scroll-scrubbed journey into the new digital flagship.",
               size=13.5, color=CREAM, line=1.25)])
add_text(s, 0.9, 6.28, 6.5, 0.7,
         [dict(text="Prepared by [Freelancer]", size=11.5, color=CREAM, space_after=4),
          dict(text="[email] · [phone] · September 2026", size=11.5, color=CREAM)])
add_image(s, "prototype/preview-shots/v5/01-scene0-door.png", 7.35, 1.9, 5.35, 3.34, border=CREAM, border_w=1.0)
caption(s, 7.35, 5.35, 5.35, "v5 — the door. Scroll to enter.", color=CREAM)
notes(s, "Introduce yourself and set the frame: this is the walkthrough of the new PabePabe flagship — "
         "audit first, then the Knob Door concept, then the finished v5 prototype, then logistics. Keep this "
         "slide up while people settle; the door image does the talking. Mention they will open the live "
         "preview themselves before the end.")

# ---- 2 · What we're doing -------------------------------------------------
s = new_slide()
header(s, "The engagement", "What we're doing")
rows = [
    ("01", "THE AUDIT", "A full, evidence-backed review of the current store — what's dated, what's missing, what's broken. Already done; you have the document."),
    ("02", "THE DESIGN PREVIEW", "A finished art direction plus a clickable prototype of the new site, built with your real products. That is what you're approving today."),
    ("03", "THE ZERO-DOWNTIME SWAP", "The approved design is built as an unpublished Shopify theme on your real store. You preview it privately, then publish in one click — the shop never closes."),
]
y = 1.95
for num, t, d in rows:
    add_text(s, MARGIN, y, 0.9, 0.5, [dict(text=num, size=22, bold=True, color=NIGHT2)])
    add_text(s, MARGIN + 1.0, y + 0.02, 11.1, 0.32, [dict(text=t, size=14, bold=True, color=INK, caps=True, track=0.6)])
    add_text(s, MARGIN + 1.0, y + 0.38, 10.9, 0.6, [dict(text=d, size=12.5, color=INK, line=1.2)])
    y += 1.28
add_rect(s, 0, 6.0, SLIDE_W, 0.95, fill=NIGHT)
add_text(s, 1.0, 6.0, SLIDE_W - 2.0, 0.95,
         [dict(text="A website as considered as the objects it sells.", size=19, bold=True, color=CREAM,
               align=PP_ALIGN.CENTER)], anchor=MSO_ANCHOR.MIDDLE)
footer(s, 2, TOTAL)
notes(s, "Orient the room in thirty seconds. The audit is done and in their hands; today is about approving "
         "the design direction. Land on the third point early — nothing goes live until they say so, and going "
         "live is one click with zero downtime. That sentence defuses most client anxiety before it forms.")

# ---- 3 · The inspiration ---------------------------------------------------
s = new_slide()
header(s, "Where the bar is set", "The inspiration")
blocks = [
    ("JW ANDERSON — THE NORTH STAR",
     "Your chosen reference. Image-led mega menu with product counts, hover packshot-to-model swap, editorial modules — and restraint everywhere else. The stranger the product, the calmer the frame."),
    ("CAMPER LAB — THE SHOP FLOOR",
     "The utilitarian white grid: single-size uppercase type, cut-out product shots, prices always visible. Our collection pages take their discipline from here."),
    ("GENTLE MONSTER — GALLERY FIRST",
     "A chromeless interface over cinematic imagery. The art gets the screen; the shop is one scroll away."),
    ("YOUR ARTISTS — ONE JOB EACH",
     "Dalí floats the products. Chagall paints the sky. Ernst sets the scale. Mucha, Kentridge and Rauschenberg frame, grain and combine. A system with rules, not decoration."),
]
y = 1.85
for t, d in blocks:
    add_text(s, MARGIN, y, 5.9, 0.3, [dict(text=t, size=12.5, bold=True, color=INK, caps=True, track=0.4)])
    add_text(s, MARGIN, y + 0.3, 5.9, 0.85, [dict(text=d, size=11.5, color=INK, line=1.18)])
    y += 1.32
refs = [
    ("audit-screenshots/references/jwa-nav-mega-menu.png", "JWA — the image-led mega menu"),
    ("audit-screenshots/references/jwa-plp-bags.png", "JWA — the product grid"),
    ("audit-screenshots/references/coperni-plp.png", "Coperni — calm white commerce"),
    ("audit-screenshots/references/anya-pdp.png", "Anya Hindmarch — the object as luxury"),
]
gx, gy, cw, ch, gap = 6.95, 1.85, 2.82, 1.76, 0.16
for i, (img, cap) in enumerate(refs):
    x = gx + (i % 2) * (cw + gap)
    yy = gy + (i // 2) * (ch + 0.42 + gap)
    add_image(s, img, x, yy, cw, ch, border=INK, border_w=0.5)
    caption(s, x, yy + ch + 0.05, cw, cap, size=9)
add_text(s, 6.95, 6.35, 5.8, 0.5,
         [dict(text="The pattern to steal: the interface stays quiet so the imagery can be insane.",
               size=11.5, bold=True, color=NIGHT2, line=1.2)])
footer(s, 3, TOTAL)
notes(s, "This is the shared-language slide. JW Anderson is the client's own north star — remind them they "
         "chose it; Camper Lab is the shop floor; Gentle Monster is the proof that an art brand can run a calm "
         "interface. Then land the artists: Dalí, Chagall and Ernst are not decoration, each has one assigned "
         "job in the system. If they remember one line: the stranger the product, the calmer the frame.")

# ---- 4 · What's holding the current site back ------------------------------
s = new_slide()
header(s, "The audit — 1 of 3", "What's holding the current site back")
bullets(s, MARGIN, 1.9, 6.15, [
    "The store runs on Boundless — a free Shopify theme from 2016, lightly renamed. Nearly every limitation traces back to that one choice.",
    "No mega menu, no image-led navigation, no hover image-swap, no editorial layouts. The cart is a full page reload.",
    "The first thing a visitor reads is three operational apologies stacked in the announcement bar.",
    "The strongest brand asset — the bold typographic banners — is buried between product rails, with no story around it.",
    "The result: a $370 sculptural bag reads like a $30 gadget.",
], gap=12)
add_image(s, "audit-screenshots/desktop-home-top.png", 7.05, 1.95, 5.65, 3.53, border=INK, border_w=0.5)
caption(s, 7.05, 5.56, 5.65,
        "Today: the tagline set over busy photography, no call to action — and the apology bar above it.")
footer(s, 4, TOTAL)
notes(s, "Be factual, not cruel — the goal is relief, not blame. The theme is a free 2016 template, so every "
         "limitation has one root cause and one fix. Point at the screenshot: the first thing a visitor reads "
         "today is three apologies, and the best campaign photo on the site has no button on it.")

# ---- 5 · What's missing -----------------------------------------------------
s = new_slide()
header(s, "The audit — 2 of 3", "What's missing")
bullets(s, MARGIN, 1.85, 11.9, [
    "Hover model-swap on product cards — the JW Anderson pattern you chose as the north star. Today, hovering a card changes nothing.",
    "A mega menu organized by series — KNOB, Sound Objects, Rainboot, Socket — instead of one flat \u201cCatalog.\u201d",
    "Filters and sort on the collection page: series, colour, size, price, availability. All 24 products currently sit in one flat list.",
    "Mobile designed for mobile — a sticky header, a legible hero, a menu with imagery. Today it is compressed desktop.",
    "Trust pages — shipping, returns, FAQ — for a store that ships worldwide, they exist nowhere on the site.",
], size=12, gap=9)
add_image(s, "audit-screenshots/mobile-menu-open.png", 1.7, 4.42, 4.55, 2.42, border=INK, border_w=0.5)
caption(s, 1.7, 6.88, 4.55, "The mobile menu: three links, nothing else.", align=PP_ALIGN.CENTER, size=9)
add_image(s, "audit-screenshots/desktop-plp-top.png", 7.1, 4.42, 4.55, 2.42, border=INK, border_w=0.5)
caption(s, 7.1, 6.88, 4.55, "The collection page: no filters, no series, no story.", align=PP_ALIGN.CENTER, size=9)
footer(s, 5, TOTAL)
notes(s, "These are the table stakes the current theme simply does not have. Dwell on the hover swap — it is "
         "the exact JW Anderson pattern the client pointed at, and it drives the photography ask later in the "
         "deck. The mobile menu screenshot usually gets a reaction; let it happen.")

# ---- 6 · What's broken -------------------------------------------------------
s = new_slide()
header(s, "The audit — 3 of 3", "What's broken")
bullets(s, MARGIN, 1.9, 6.15, [
    "A product live at $0 — the SINGLE RAINBOOT, \u201con sale\u201d from $88.48 down to nothing.",
    "Taobao reseller photos on a live product page — 400px images with marketplace filenames, on a brand stocked by Selfridges.",
    "Stale 2021–2023 sale and collection pages still public — plus a typo in a live URL: collection-07-sound-pratice.",
    "Copy errors in the brand's own voice: \u201cinspired by daily life and object\u201d on the About page; a newsletter asking you to \u201cget closely to our Promotions :D\u201d.",
    "The footer still says © 2025.",
], size=12, gap=11)
add_image(s, "audit-screenshots/desktop-pdp-top.png", 7.05, 1.95, 5.65, 3.53, border=INK, border_w=0.5)
caption(s, 7.05, 5.56, 5.65,
        "The product page: five variants, four sold out — one named \u201cBLACK ( PREORDER- not available now)\u201d.")
footer(s, 6, TOTAL)
notes(s, "The tone here is found, not accused — these are normal small-team backlog items, and every one is a "
         "quick admin fix. The $0 rainboot and the Taobao reseller images are the two that matter commercially; "
         "both are in the same-day cleanup list. Mention that the typo'd URL and the newsletter line are already "
         "rewritten in the copy deck.")

# ---- 7 · The concept ---------------------------------------------------------
s = new_slide(dark=True)
header(s, "The concept", "The Knob Door — scroll to enter", dark=True)
add_text(s, MARGIN, 1.55, CONTENT_W, 0.4,
         [dict(text="One continuous, reversible scroll-scrubbed journey. Not a click-modal. Gallery on top, shop underneath.",
               size=13, color=CREAM)])
frames = [
    ("prototype/preview-shots/v5/01-scene0-door.png", 0.6, 3.9,
     "01 — THE DOOR",
     "Rendered door in a night void. A tiny animated knob at the bottom centre says scroll."),
    ("prototype/preview-shots/v5/05-descent-a.png", 4.72, 3.9,
     "02 — THE DESCENT",
     "Door ajar → night-sky fall past real product cutouts. Orbit stars swirl around the objects."),
    ("prototype/preview-shots/v5/09-settled-grid.png", 8.84, 3.9,
     "03 — THE SHOP FLOOR",
     "White grid rises to meet you. Camper Lab discipline: prices visible, series as navigation."),
]
fy, fh = 2.1, 2.44
for img, x, w, t, d in frames:
    add_image(s, img, x, fy, w, fh, border=CREAM, border_w=0.75)
    add_text(s, x, 4.68, w, 0.28, [dict(text=t, size=11.5, bold=True, color=CREAM, caps=True, track=0.6,
                                         align=PP_ALIGN.CENTER)])
    add_text(s, x, 5.0, w, 1.2, [dict(text=d, size=10.5, color=CREAM, align=PP_ALIGN.CENTER, line=1.2)])
footer(s, 7, TOTAL, dark=True)
notes(s, "Slow down — this is the moment the room came for. Walk the visitor's order: the door, the sky, "
         "the shop floor. Emphasize scroll-scrubbed and reversible — scroll up and you travel back through "
         "the same scenes. No modal, no tutorial. Returning visitors and Google arrive with the journey "
         "already skipped.")

# ---- 8 · Journey film (embedded) ---------------------------------------------
s = new_slide(dark=True)
header(s, "The concept — in motion", "The journey, in eighteen seconds", dark=True)
vid_path = os.path.join(ROOT, "prototype/preview-shots/v5/v5-journey.mp4")
poster_path = to_png(os.path.join(ROOT, "prototype/preview-shots/v5/03-door-ajar-transition.png"))
assert os.path.isfile(vid_path), f"missing video: {vid_path}"
vx, vy, vw, vh = 2.0, 1.72, 9.33, 4.2
s.shapes.add_movie(vid_path, Inches(vx), Inches(vy), Inches(vw), Inches(vh),
                   poster_frame_image=poster_path, mime_type="video/mp4")
add_rect(s, vx, vy, vw, vh, fill=None, line=CREAM, line_w=1.0)
add_text(s, 1.55, 6.05, 10.2, 0.7,
         [dict(text="Embedded: prototype/preview-shots/v5/v5-journey.mp4  ·  also docs/v5-journey.mp4",
               size=11.5, bold=True, color=CREAM, align=PP_ALIGN.CENTER, space_after=6),
          dict(text="Live preview: https://raw.githack.com/hydrogenbondss/pabepabe-preview/main/v5/index.html",
               size=12, color=CREAM, align=PP_ALIGN.CENTER)])
footer(s, 8, TOTAL, dark=True)
notes(s, "Play the embedded film. Silent by design — door, ajar, night-sky descent, landing, then the "
         "reversal back up. Hand them the live URL next so they can scroll it themselves. Always skippable; "
         "remembered for returning visitors.")

# ---- 9 · How it will look — v5 journey frames ------------------------------------
s = new_slide()
header(s, "The prototype — v5", "How it will look")
add_text(s, MARGIN, 1.52, CONTENT_W, 0.3,
         [dict(text="Real screens from the finished v5 preview — scroll-scrubbed journey, then Camper Lab commerce.",
               size=12, color=INK)])
frames9 = [
    ("prototype/preview-shots/v5/01-scene0-door.png", "01 — DOOR"),
    ("prototype/preview-shots/v5/03-door-ajar-transition.png", "02 — AJAR"),
    ("prototype/preview-shots/v5/05-descent-a.png", "03 — DESCENT"),
    ("prototype/preview-shots/v5/07-transformation.png", "04 — TRANSFORM"),
    ("prototype/preview-shots/v5/08-landing-seam.png", "05 — LANDING"),
    ("prototype/preview-shots/v5/09-settled-grid.png", "06 — SETTLED GRID"),
]
cw9, ch9, gap9 = 1.95, 1.95 * (900 / 1440.0), 0.18
total9 = 6 * cw9 + 5 * gap9
x9 = (SLIDE_W - total9) / 2.0
y9 = 1.95
for img, cap in frames9:
    add_image(s, img, x9, y9, cw9, ch9, border=INK, border_w=0.5)
    caption(s, x9, y9 + ch9 + 0.06, cw9, cap, align=PP_ALIGN.CENTER, size=9)
    x9 += cw9 + gap9
add_text(s, MARGIN, 3.55, CONTENT_W, 0.28,
         [dict(text="AFTER THE LANDING — CAMPER LAB DISCIPLINE", size=11.5, bold=True, color=NIGHT2, caps=True, track=0.6)])
frames9b = [
    ("prototype/preview-shots/v5/12-orbit-stars-hover.png", "ORBIT STARS ON HOVER"),
    ("prototype/preview-shots/v5/13-quickview.png", "QUICK VIEW"),
    ("prototype/preview-shots/v5/14-cart-after-add.png", "CART DRAWER"),
    ("prototype/preview-shots/v3/compare/04-pdp.png", "PRODUCT PAGE"),
]
cw9b, ch9b, gap9b = 2.85, 2.85 * (900 / 1440.0), 0.28
total9b = 4 * cw9b + 3 * gap9b
x9b = (SLIDE_W - total9b) / 2.0
y9b = 3.95
for img, cap in frames9b:
    add_image(s, img, x9b, y9b, cw9b, ch9b, border=INK, border_w=0.5)
    caption(s, x9b, y9b + ch9b + 0.06, cw9b, cap, align=PP_ALIGN.CENTER, size=9.5)
    x9b += cw9b + gap9b
footer(s, 9, TOTAL)
notes(s, "Walk the six journey frames left to right: door → ajar → descent → transform → landing → grid. "
         "Then the four ecommerce wins underneath — orbit stars, quick view, cart, product page. These are "
         "finished v5 screens, not a moodboard. Invite them to open the live preview and scroll it.")

# ---- 10 · Before → after (audit before · v5 after) --------------------------------
s = new_slide()
header(s, "The prototype — v5", "Against today — before and after")
pairs = [
    ("audit-screenshots/desktop-home-top.png", "prototype/preview-shots/v5/01-scene0-door.png",
     "HOME — THE DOOR"),
    ("audit-screenshots/desktop-plp-top.png", "prototype/preview-shots/v5/09-settled-grid.png",
     "COLLECTION — THE GRID"),
    ("audit-screenshots/desktop-pdp-top.png", "prototype/preview-shots/v3/d-pdp-1.png",
     "PRODUCT — THE PAGE"),
]
ih = 2.18
iw = ih * 1.6
gap2 = 0.42
total2 = 3 * iw + 2 * gap2
x0 = (SLIDE_W - total2) / 2.0
for i, (before, after, cap) in enumerate(pairs):
    x = x0 + i * (iw + gap2)
    add_image(s, before, x, 1.78, iw, ih, border=INK, border_w=0.5)
    caption(s, x, 4.0, iw, "BEFORE — TODAY'S SITE", align=PP_ALIGN.CENTER, size=8.5)
    add_image(s, after, x, 4.32, iw, ih, border=INK, border_w=0.5)
    caption(s, x, 6.54, iw, "AFTER — " + cap, align=PP_ALIGN.CENTER, size=8.5)
footer(s, 10, TOTAL)
notes(s, "Same brand, same products — the top row is the store as it ships today; the bottom row is the "
         "redesign. The home pair is the whole argument: apologies and busy photography above, the Knob Door "
         "below. Let the grid and product-page pairs close the commercial case.")

# ---- 11 · Art Stories --------------------------------------------------------------
s = new_slide()
header(s, "The brand world", "Art Stories — the exhibition archive")
add_text(s, MARGIN, 1.85, 5.55, 1.0,
         [dict(text="The surrealist dimension lives here, at reading pace — so the shop stays fast. Collections are numbered like exhibitions, because that is how the brand thinks of them.",
               size=12.5, color=INK, line=1.25)])
entries = [
    ("01 — LIVING/ROOM", "Collection 10, now showing. Household objects, rehomed as bags."),
    ("02 — SOUND PRACTICE", "Collection 07, shown at Paris Fashion Week. Instruments that do not play, presented as a concert that did."),
    ("03 — THE GALLERY+STORE", "62B Staunton Street, an ongoing programme. The bags live among the art."),
    ("04 — RAFTER", "From the archive. The rainboot origins — one boot, no foot."),
]
y = 3.05
for t, d in entries:
    add_text(s, MARGIN, y, 5.55, 0.28, [dict(text=t, size=11.5, bold=True, color=NIGHT2, caps=True, track=0.4)])
    add_text(s, MARGIN, y + 0.27, 5.55, 0.55, [dict(text=d, size=11, color=INK, line=1.15)])
    y += 0.95
add_image(s, "prototype/preview-shots/v3/d-stories-1.png", 6.55, 1.9, 6.18, 3.86, border=INK, border_w=0.5)
caption(s, 6.55, 5.84, 6.18,
        "Deep-night ground, Mucha hairlines, duotone editorial imagery — entries 01–04 already written.")
footer(s, 11, TOTAL)
notes(s, "Art Stories is where the deep surrealism lives, so the shop can stay fast. The collections are "
         "already numbered like exhibitions — this page simply treats them that way, and entries one through "
         "four are already written. It is also the press and search asset the current site does not have.")

# ---- 12 · Mobile (v5) ----------------------------------------------------------------
s = new_slide()
header(s, "Where most visitors arrive", "Mobile — designed for the phone, not shrunk")
bullets(s, MARGIN, 1.95, 6.6, [
    "The same Knob Door journey on a phone — door, descent, landing — compressed for the thumb.",
    "Navigation docks at the thumb, and the add-to-cart button never scrolls away.",
    "The menu becomes a gallery — imagery and series entry points, not three bare links.",
    "Every motion budget is halved, and everything is tested on a mid-tier Android — not just the latest flagship.",
], size=12.5, gap=13)
ph_h = 4.5
ph_w = ph_h * (780 / 1688.0)
add_image(s, "prototype/preview-shots/v5/16-mobile-scene0.png", 8.0, 1.85, ph_w, ph_h, border=INK, border_w=0.5)
caption(s, 8.0, 6.42, ph_w, "MOBILE — SCENE 0 DOOR", align=PP_ALIGN.CENTER, size=8.5)
add_image(s, "prototype/preview-shots/v5/21-mobile-settled.png", 10.55, 1.85, ph_w, ph_h, border=INK, border_w=0.5)
caption(s, 10.55, 6.42, ph_w, "MOBILE — SETTLED GRID", align=PP_ALIGN.CENTER, size=8.5)
footer(s, 12, TOTAL)
notes(s, "Most of their traffic arrives on phones, so this slide matters more than any desktop screen. Show "
         "the v5 mobile door and the settled grid — same journey, compressed for the thumb. Everything is "
         "tested against a mid-tier Android, not just the latest iPhone.")

# ---- 13 · Live preview + Lighthouse -----------------------------------------------
s = new_slide()
header(s, "Open it yourself", "Live preview · Lighthouse proof")
add_rect(s, MARGIN, 1.85, 7.2, 2.35, fill=NIGHT)
add_text(s, MARGIN + 0.35, 2.05, 6.5, 2.0,
         [dict(text="LIVE PREVIEW — v5", size=12, bold=True, color=CREAM, caps=True, track=1.2, space_after=10),
          dict(text="https://raw.githack.com/hydrogenbondss/pabepabe-preview/main/v5/index.html",
               size=14, bold=True, color=CREAM, space_after=12, line=1.2),
          dict(text="Open this URL in the meeting. Scroll the door → descent → shop. Journey film: docs/v5-journey.mp4 (18s).",
               size=12, color=CREAM, line=1.25)],
         anchor=MSO_ANCHOR.MIDDLE)
add_text(s, MARGIN, 4.5, 7.2, 1.8,
         [dict(text="MOBILE LIGHTHOUSE — EVERY PAGE", size=12, bold=True, color=NIGHT2, caps=True, track=0.8, space_after=10),
          dict(text="Performance 98–100  ·  Accessibility 100  ·  Best Practices 100  ·  SEO 100",
               size=14, bold=True, color=INK, space_after=10),
          dict(text="Measured on the finished v5 preview (mobile emulation). Full reports live in prototype/preview-shots/lighthouse/.",
               size=12, color=INK, line=1.25)])
add_image(s, "prototype/preview-shots/lighthouse/summary.png", 8.15, 1.85, 4.55, 4.85, border=INK, border_w=0.5)
caption(s, 8.15, 6.78, 4.55, "Lighthouse summary — mobile scores across pages", align=PP_ALIGN.CENTER, size=9)
footer(s, 13, TOTAL)
notes(s, "Hand them the URL and stop talking — let them scroll. When they ask about speed or polish, point "
         "at the Lighthouse panel: 98–100 across Performance, Accessibility, Best Practices and SEO on every "
         "page. The summary image is the receipts.")

# ---- 14 · The voice --------------------------------------------------------------------
s = new_slide(dark=True)
header(s, "The voice", "How the new site speaks", dark=True)
lines = [
    "\u201cThe door knob, promoted to closure.\u201d",
    "\u201cA power outlet, rewired as a shoulder bag.\u201d",
    "\u201cYour cart is empty. The objects are patient.\u201d",
    "\u201cMaking strange things since 2018.\u201d",
]
y = 1.95
for ln in lines:
    add_text(s, 1.1, y, 11.13, 0.62, [dict(text=ln, size=26, bold=True, color=CREAM)])
    y += 0.82
hairline(s, 1.12, 5.42, 1.6, CREAM)
add_text(s, 1.1, 5.62, 10.5, 0.9,
         [dict(text="The products are already funny, so the copy stays sober. No exclamation marks, no retail clichés — and every line already written, paste-ready, in the copy deck.",
               size=12.5, color=CREAM, line=1.3)])
footer(s, 14, TOTAL, dark=True)
notes(s, "Read the lines aloud, slowly — they land better spoken. The principle: the products are already "
         "funny, so the copy stays sober; the wit is structural, never hype. Every line on the new site is "
         "already written to this standard, paste-ready in the copy deck.")

# ---- 15 · What changes, summarized -------------------------------------------------------
s = new_slide()
header(s, "The summary", "What changes, summarized")
tbl_rows = [
    ("THEME", "Boundless — a free Shopify theme from 2016",
     "A custom theme built on Dawn, designed around the Knob Door"),
    ("NAVIGATION", "Three links and a flat \u201cCatalog\u201d",
     "An image-led mega menu organized by series"),
    ("IMAGERY", "iPhone uploads mixed with campaign shots",
     "One standard: a clean packshot and an on-body frame for every SKU"),
    ("MOBILE", "Compressed desktop",
     "Designed for the phone — thumb-docked nav, sticky buy button"),
    ("TRUST", "No shipping, returns or FAQ pages anywhere",
     "Written, built and linked from every footer"),
    ("SEO", "Homepage title is just \u201cPabePabe\u201d",
     "Titles, descriptions and alt text across the whole store"),
]
gf = s.shapes.add_table(7, 3, Inches(MARGIN), Inches(1.8), Inches(CONTENT_W), Inches(4.3))
tbl = gf.table
tbl.first_row = False
tbl.horz_banding = False
tbl.columns[0].width = Inches(2.0)
tbl.columns[1].width = Inches(5.0)
tbl.columns[2].width = Inches(5.13)
tbl.rows[0].height = Inches(0.42)
for i in range(1, 7):
    tbl.rows[i].height = Inches(0.62)
hdr = ("", "TODAY", "AFTER THE REDESIGN")
for c in range(3):
    cell = tbl.cell(0, c)
    cell.fill.solid()
    cell.fill.fore_color.rgb = NIGHT
    cell.margin_left = Inches(0.12)
    cell.margin_right = Inches(0.08)
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf = cell.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = hdr[c]
    r.font.name = FONT
    r.font.size = Pt(10.5)
    r.font.bold = True
    r.font.color.rgb = CREAM
    _track(r, 1.0)
for ri, (a, b, c_) in enumerate(tbl_rows, start=1):
    vals = (a, b, c_)
    for ci in range(3):
        cell = tbl.cell(ri, ci)
        cell.fill.solid()
        cell.fill.fore_color.rgb = WHITE if ri % 2 == 1 else SWEEP
        cell.margin_left = Inches(0.12)
        cell.margin_right = Inches(0.08)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf = cell.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.line_spacing = 1.05
        r = p.add_run()
        r.text = vals[ci]
        r.font.name = FONT
        r.font.size = Pt(11 if ci else 10.5)
        r.font.bold = (ci == 0)
        r.font.color.rgb = NIGHT2 if ci == 0 else INK
        if ci == 0:
            _track(r, 0.4)
add_text(s, MARGIN, 6.35, CONTENT_W, 0.55,
         [dict(text="In parallel, the urgent fixes — the $0 product, stale pages, the typo'd URL, SEO basics — start on the live store immediately. They don't wait for the redesign.",
               size=11, bold=True, color=NIGHT2, line=1.2)])
footer(s, 15, TOTAL)
notes(s, "The whole project on one page — use it to recap before the logistics. The left column is what the "
         "audit found; the right column is what ships. If the room is tired, this slide plus the next two are "
         "the ones to keep.")

# ---- 16 · How you get it ------------------------------------------------------------------
s = new_slide()
header(s, "The transfer", "How you get it")
steps = [
    "You approve collaborator access — revocable at any time, no password shared, and no access to orders or customer data.",
    "We build the new design as an unpublished theme on your real store. The live site is never touched.",
    "You preview it privately — real products, real cart, on your phone and your desktop — and we revise until you approve.",
    "You say yes. Publishing is one click: instant, with zero downtime. The domain, the checkout and every order are untouched.",
    "The old theme stays in the library as a one-click rollback. The worst case is a few minutes of the old design.",
]
y = 1.85
for i, st in enumerate(steps, 1):
    add_text(s, MARGIN, y, 0.75, 0.4, [dict(text=f"0{i}", size=16, bold=True, color=NIGHT2)])
    add_text(s, MARGIN + 0.85, y + 0.04, 11.3, 0.6, [dict(text=st, size=12.5, color=INK, line=1.18)])
    y += 0.78
add_rect(s, MARGIN, 5.95, CONTENT_W, 0.85, fill=NIGHT)
add_text(s, MARGIN + 0.35, 5.95, CONTENT_W - 0.7, 0.85,
         [dict(text="A Shopify theme is only the design layer. Publishing swaps the wrapping — the products, cart, checkout, domain and customer accounts are never touched.",
               size=11.5, color=CREAM, line=1.25)], anchor=MSO_ANCHOR.MIDDLE)
footer(s, 16, TOTAL)
notes(s, "The anxiety slide, handled plainly. Access is revocable and never touches orders or customer data; "
         "the build happens on an unpublished theme; they preview on the real store before anything public "
         "changes. Publishing is one click and instant, and the old theme stays as a one-click rollback — the "
         "worst case is a few minutes of the old design.")

# ---- 17 · What we need from you --------------------------------------------------------------
s = new_slide()
header(s, "The asks", "What we need from you")
cols = [
    ("01 — PHOTOGRAPHY", "8 · 13 · 3",
     "8 SKUs are shoot-ready today. 13 need on-body frames. 3 need a full reshoot — including the rainboot with the reseller photos. Two shoot days, phased so the launch never waits on the camera."),
    ("02 — ACCESS", None,
     "Approve the Shopify collaborator request when it lands in your admin. And confirm the operational facts for the policy pages: dispatch window, delivery estimates, returns email."),
    ("03 — APPROVAL", None,
     "Sign off on this direction, the prototype and the copy deck. Everything you have seen today is written and ready to paste into the build."),
]
cw3 = 3.84
for i, (t, big, d) in enumerate(cols):
    x = MARGIN + i * (cw3 + 0.3)
    hairline(s, x, 1.95, 0.7, NIGHT2)
    add_text(s, x, 2.1, cw3, 0.3, [dict(text=t, size=12.5, bold=True, color=INK, caps=True, track=0.6)])
    yy = 2.5
    if big:
        add_text(s, x, yy, cw3, 0.55, [dict(text=big, size=28, bold=True, color=NIGHT2)])
        yy += 0.62
    add_text(s, x, yy, cw3, 2.6, [dict(text=d, size=11.5, color=INK, line=1.25)])
add_text(s, MARGIN, 6.15, CONTENT_W, 0.6,
         [dict(text="The critical path is the camera, not the code — the site launches with the photography that exists today and upgrades as each shoot lands.",
               size=11.5, bold=True, color=NIGHT2, line=1.25)])
footer(s, 17, TOTAL)
notes(s, "Three asks, in order of effort. Photography is the only true critical path: eight SKUs are ready "
         "today, thirteen need on-body frames, three need a reshoot — about two shoot days, phased so launch "
         "never waits on the camera. Then access, then sign-off on the direction, the prototype and the copy.")

# ---- 18 · Close --------------------------------------------------------------------------------
s = new_slide(dark=True)
add_text(s, 1.42, 1.05, 10.5, 0.3,
         [dict(text="PABEPABE — A NEW DIGITAL FLAGSHIP", size=10.5, bold=True, color=CREAM,
               track=1.8, align=PP_ALIGN.CENTER)])
add_text(s, 1.42, 2.0, 10.5, 2.0,
         [dict(text="Scroll into a giant door. Drift down through a night-blue sky where the objects float like Chagall dreamers. Land on a calm white shop floor, where those same objects stand still and sell.",
               size=22, bold=True, color=CREAM, align=PP_ALIGN.CENTER, line=1.35)],
         anchor=MSO_ANCHOR.MIDDLE)
hairline(s, (SLIDE_W - 1.6) / 2.0, 4.35, 1.6, CREAM)
add_text(s, 1.42, 4.6, 10.5, 1.4,
         [dict(text="Open the live preview:", size=12, bold=True, color=CREAM, align=PP_ALIGN.CENTER, space_after=6),
          dict(text="https://raw.githack.com/hydrogenbondss/pabepabe-preview/main/v5/index.html",
               size=13, bold=True, color=CREAM, align=PP_ALIGN.CENTER, space_after=10),
          dict(text="Thank you.  ·  [Freelancer] · [email] · [phone]", size=12, color=CREAM, align=PP_ALIGN.CENTER)])
footer(s, 18, TOTAL, dark=True)
notes(s, "End on the pitch and the live URL, then stop talking. Leave the contact line up and invite "
         "questions. If they approve in the room, the next step is the collaborator request landing in their "
         "Shopify admin.")

# ---------------------------------------------------------------- save
prs.save(OUT)
size_mb = os.path.getsize(OUT) / (1024 * 1024)
print(f"saved {OUT}")
print(f"slides: {len(prs.slides.__iter__.__self__._sldIdLst)}")
print(f"size: {size_mb:.1f} MB")
print(f"images placed: {len(IMAGES_USED)}")
