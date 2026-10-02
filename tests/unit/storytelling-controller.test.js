import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { initStorytellingScenes } from '../../src/experience/storytelling-controller.js';

const source = readFileSync(path.join(process.cwd(), 'src/experience/storytelling-controller.js'), 'utf8');

if (!globalThis.IntersectionObserver) {
  globalThis.IntersectionObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
}

const motion = (matches = false) => ({
  matches,
  addEventListener() {},
  removeEventListener() {},
});

function mount() {
  document.body.innerHTML = `
    <div data-journey data-beat="door" data-act="door">
      <div data-film hidden></div>
      <div data-story-overlays>
        <p data-story-live></p>
        <div data-story-overlay="hall" hidden aria-hidden="true">
          <h2 class="story-overlay__title">IT KNOWS THE WAY.</h2>
        </div>
        <div data-story-overlay="film" hidden aria-hidden="true">
          <p class="story-overlay__meta">COLLECTION 10</p>
        </div>
      </div>
    </div>
    <section data-story-section="return"></section>
    <section data-story-section="commerce"></section>
  `;
  return {
    root: document.querySelector('[data-journey]'),
    film: document.querySelector('[data-film]'),
    overlayRoot: document.querySelector('[data-story-overlays]'),
  };
}

function showFilm(film, layer) {
  film.hidden = false;
  film.style.visibility = 'visible';
  film.style.display = 'block';
  film.dataset.layer = layer;
}

let api;

afterEach(() => {
  api?.destroy();
  api = undefined;
  document.body.innerHTML = '';
  delete document.documentElement.dataset.storyPhase;
});

function start(progress = 0, matches = false) {
  const dom = mount();
  const journey = { progress };
  api = initStorytellingScenes({
    ...dom,
    journey,
    reducedMotion: motion(matches),
    defaults: { apertureHoldMs: 60_000 },
  });
  return { ...dom, journey };
}

function expectOnly(name) {
  const overlays = [...document.querySelectorAll('[data-story-overlay]')];
  for (const node of overlays) {
    const active = name != null && node.dataset.storyOverlay === name;
    expect(node.hidden, node.dataset.storyOverlay).toBe(!active);
    expect(node.getAttribute('aria-hidden'), node.dataset.storyOverlay).toBe(active ? 'false' : 'true');
    expect(node.dataset.storyVisible, node.dataset.storyOverlay).toBe(active ? 'true' : 'false');
  }
  expect(api.inspect().activeOverlay).toBe(name);
}

describe('storytelling controller', () => {
  it('does not drive the scroll', () => {
    expect(source).not.toMatch(/scrollTo|scrollToProgress|\.jump\(/);
  });

  it('maps the flight beat to the hall line', () => {
    const { root } = start();
    root.dataset.beat = 'flight';
    api.sync();
    expect(api.inspect()).toMatchObject({ phase: 'hall', beat: 'flight', activeOverlay: 'hall' });
    expectOnly('hall');
    expect(document.querySelector('[data-story-live]').textContent).toBe('IT KNOWS THE WAY.');
  });

  it('maps match to no copy', () => {
    const { root } = start();
    root.dataset.beat = 'match';
    api.sync();
    expect(api.inspect()).toMatchObject({ phase: 'match', beat: 'match', activeOverlay: null });
    expectOnly(null);
    expect(document.querySelector('[data-story-live]').textContent).toBe('');
  });

  it('maps the film beat to the collection number only', () => {
    const { root } = start();
    root.dataset.beat = 'film';
    api.sync();
    expect(api.inspect()).toMatchObject({ phase: 'film', beat: 'film', activeOverlay: 'film' });
    expectOnly('film');
    expect(document.querySelector('[data-story-overlay="film"]').textContent).toContain('COLLECTION 10');
    expect(document.querySelector('[data-story-overlay="film"] .story-overlay__title')).toBeNull();
  });

  it('maps commerce to the seam without an overlay', () => {
    const { root } = start(0.5);
    root.dataset.beat = 'commerce';
    api.sync();
    expect(api.inspect()).toMatchObject({ phase: 'return', beat: 'commerce', activeOverlay: null });
    expectOnly(null);
    expect(document.querySelector('[data-story-section="return"]').dataset.storyActive).toBe('true');
  });

  it('maps progress at the end to commerce and hides overlays', () => {
    const { journey, root } = start(1);
    root.dataset.beat = 'flight';
    api.sync();
    expect(journey.progress).toBe(1);
    expect(api.inspect()).toMatchObject({ phase: 'commerce', activeOverlay: null, progress: 1 });
    expectOnly(null);
    expect(document.querySelector('[data-story-section="commerce"]').dataset.storyActive).toBe('true');
  });

  it('hides every overlay on the door and does not announce the entrance', () => {
    start();
    expect(api.inspect()).toMatchObject({ phase: 'entrance', beat: 'door', activeOverlay: null });
    expectOnly(null);
    expect(document.querySelector('[data-story-live]').textContent).toBe('');
  });

  it('keeps the hall line when reduced motion is on', () => {
    const { root } = start(0, true);
    root.dataset.beat = 'flight';
    api.sync();
    const title = document.querySelector('[data-story-overlay="hall"] .story-overlay__title');
    expect(title.textContent).toBe('IT KNOWS THE WAY.');
    expect(title.hidden).toBe(false);
    expectOnly('hall');
  });

  it('does not change journey progress', () => {
    const { journey, root, film } = start(0.42);
    const before = journey.progress;
    root.dataset.beat = 'flight';
    showFilm(film, 'first');
    api.sync();
    api.inspect();
    expect(journey.progress).toBe(before);
    expect(api.inspect().progress).toBe(before);
  });
});
