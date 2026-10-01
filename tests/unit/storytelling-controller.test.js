import { afterEach, describe, expect, it } from 'vitest';
import { initStorytellingScenes } from '../../src/experience/storytelling-controller.js';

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
        <div data-story-overlay="object" hidden aria-hidden="true">
          <h2 class="story-overlay__title">THE OBJECT HAS LEFT THE FLOOR.</h2>
        </div>
        <div data-story-overlay="lift" hidden aria-hidden="true">
          <h2 class="story-overlay__title">IT KNOWS THE WAY OUT.</h2>
        </div>
        <div data-story-overlay="hall" hidden aria-hidden="true">
          <h2 class="story-overlay__title">FOLLOW THE STRANGE THING.</h2>
        </div>
        <div data-story-overlay="aperture" hidden aria-hidden="true">
          <h2 class="story-overlay__title">THE ROOM BECOMES A FILM.</h2>
        </div>
        <div data-story-overlay="film" hidden aria-hidden="true">
          <p class="story-overlay__meta">CAMPAIGN 01 / IN MOTION</p>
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
    const active = node.dataset.storyOverlay === name;
    expect(node.hidden, node.dataset.storyOverlay).toBe(!active);
    expect(node.getAttribute('aria-hidden'), node.dataset.storyOverlay).toBe(active ? 'false' : 'true');
    expect(node.dataset.storyVisible, node.dataset.storyOverlay).toBe(active ? 'true' : 'false');
  }
  expect(api.inspect().activeOverlay).toBe(name);
}

describe('storytelling controller', () => {
  it('maps the object beat to the object overlay', () => {
    const { root } = start();
    root.dataset.beat = 'object';
    api.sync();
    expect(api.inspect()).toMatchObject({ phase: 'object', beat: 'object', activeOverlay: 'object' });
    expectOnly('object');
    expect(document.querySelector('[data-story-live]').textContent).toBe('THE OBJECT HAS LEFT THE FLOOR.');
  });

  it('maps the line beat to lift', () => {
    const { root } = start();
    root.dataset.beat = 'line';
    api.sync();
    expect(api.inspect()).toMatchObject({ phase: 'lift', beat: 'line', activeOverlay: 'lift' });
    expectOnly('lift');
  });

  it('maps scale, rupture, and coexist to hall', () => {
    const { root } = start();
    for (const beat of ['scale', 'rupture', 'coexist']) {
      root.dataset.beat = beat;
      api.sync();
      expect(api.inspect()).toMatchObject({ phase: 'hall', beat, activeOverlay: 'hall' });
      expectOnly('hall');
    }
  });

  it('maps a visible first film layer to aperture without announcing it', () => {
    const { film, overlayRoot } = start(0.4);
    const marker = overlayRoot.querySelector('[data-story-overlay="aperture"]');
    showFilm(film, 'first');
    api.sync();
    expect(api.inspect()).toMatchObject({ phase: 'aperture', activeOverlay: 'aperture', filmLayer: 'first' });
    expectOnly('aperture');
    expect(document.querySelector('[data-story-live]').textContent).toBe('');
    expect(overlayRoot.querySelector('[data-story-overlay="aperture"]')).toBe(marker);
    expect(overlayRoot.querySelector('[data-story-live]')).toBeTruthy();
  });

  it('maps a visible video layer to the film overlay', () => {
    const { film } = start(0.4);
    showFilm(film, 'video');
    api.sync();
    expect(api.inspect()).toMatchObject({ phase: 'film', activeOverlay: 'film', filmLayer: 'video' });
    expectOnly('film');
    expect(document.querySelector('[data-story-overlay="film"]').textContent).toContain('CAMPAIGN 01 / IN MOTION');
  });

  it('maps a visible last layer to return and hides the five overlays', () => {
    const { film } = start(0.4);
    showFilm(film, 'last');
    api.sync();
    expect(api.inspect()).toMatchObject({ phase: 'return', activeOverlay: null, filmLayer: 'last' });
    expectOnly(null);
    expect(document.querySelector('[data-story-section="return"]').dataset.storyActive).toBe('true');
  });

  it('maps progress at the end to commerce and hides overlays', () => {
    const { journey, root } = start(1);
    root.dataset.beat = 'object';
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

  it('keeps the copy when reduced motion is on', () => {
    const { root } = start(0, true);
    root.dataset.beat = 'object';
    api.sync();
    const title = document.querySelector('[data-story-overlay="object"] .story-overlay__title');
    expect(title.textContent).toBe('THE OBJECT HAS LEFT THE FLOOR.');
    expect(title.hidden).toBe(false);
    expectOnly('object');
  });

  it('does not change journey progress', () => {
    const { journey, root, film } = start(0.42);
    const before = journey.progress;
    root.dataset.beat = 'line';
    showFilm(film, 'first');
    api.sync();
    api.inspect();
    expect(journey.progress).toBe(before);
    expect(api.inspect().progress).toBe(before);
  });
});
