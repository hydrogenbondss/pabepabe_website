#!/usr/bin/env python3
"""Build /tmp/deploy5/ for the v5 deploy:
  code/   — all HTML/CSS/JS (text only). Every binary ref to an OLD asset is
            rewritten to an absolute https://pabepabe-preview.vercel.app/ URL
            using the asset's original .jpg/.png name (the old deployment
            predates the webp pass). Refs to NEW v5 assets stay relative.
  assets/ — only the NEW binaries v5 adds (door + sky artwork)."""
import os
import re
import shutil
import sys

ROOT = os.path.join(os.path.dirname(__file__), '..')
OUT = '/tmp/deploy5'
BASE = 'https://pabepabe-preview.vercel.app/'

NEW_ASSETS = {
    'assets/img/door-closed.webp',
    'assets/img/door-closed-mobile.webp',
    'assets/img/door-ajar.webp',
    'assets/img/door-ajar-mobile.webp',
    'assets/img/sky-backdrop.webp',
    'assets/img/sky-backdrop-alt.webp',
    'assets/img/sky-backdrop-mobile.webp',
}

TEXT_FILES = [
    'index.html', 'collection.html', 'product.html', 'art-stories.html',
    'css/main.css', 'css/main.min.css',
    'js/products.js', 'js/products.min.js',
    'js/main.js', 'js/main.min.js',
    'js/knob-door.js', 'js/knob-door.min.js',
]

REF_RE = re.compile(r'assets/[A-Za-z0-9/_.-]+\.(?:webp|png|jpg)')


def original_name(ref):
    """Map a local asset ref to its original (pre-webp) extension name."""
    if ref.endswith('.webp'):
        stem = ref[:-5]
        for ext in ('.jpg', '.png'):
            if os.path.exists(os.path.join(ROOT, stem + ext)):
                return stem + ext
        return None
    return ref  # already an original-format ref (png/jpg)


def main():
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, 'code', 'css'))
    os.makedirs(os.path.join(OUT, 'code', 'js'))
    os.makedirs(os.path.join(OUT, 'assets', 'img'))

    missing = []
    rewritten = {}

    for rel in TEXT_FILES:
        src = os.path.join(ROOT, rel)
        with open(src, 'r', encoding='utf-8') as f:
            text = f.read()

        def sub(m):
            ref = m.group(0)
            if ref in NEW_ASSETS:
                return ref                      # new binary: stays relative
            orig = original_name(ref)
            if orig is None:
                missing.append(ref)
                return ref
            rewritten[ref] = BASE + orig
            return BASE + orig

        text = REF_RE.sub(sub, text)
        dst = os.path.join(OUT, 'code', rel)
        with open(dst, 'w', encoding='utf-8') as f:
            f.write(text)

    for rel in NEW_ASSETS:
        shutil.copy2(os.path.join(ROOT, rel), os.path.join(OUT, 'assets', 'img', os.path.basename(rel)))

    print('rewritten refs:', len(rewritten))
    if missing:
        print('MISSING ORIGINALS:', sorted(set(missing)))
        sys.exit(1)
    # sanity: no leftover relative old-asset refs in code/
    # (a ref preceded by the absolute base URL is already rewritten)
    leftover = []
    for rel in TEXT_FILES:
        with open(os.path.join(OUT, 'code', rel), encoding='utf-8') as f:
            text = f.read()
            for m in REF_RE.finditer(text):
                if m.group(0) in NEW_ASSETS:
                    continue
                if text[max(0, m.start() - len(BASE)):m.start()] == BASE:
                    continue
                leftover.append((rel, m.group(0)))
    if leftover:
        print('LEFTOVER RELATIVE REFS:', leftover[:10])
        sys.exit(1)
    print('deploy5 build OK')


if __name__ == '__main__':
    main()
