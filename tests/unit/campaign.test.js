import { describe, it, expect } from 'vitest';
import { CAMPAIGN, NOT_CAMPAIGN, PLANNED_FRAMES, ASSET_ROLES } from '../../src/data/campaign.js';
import { FILM } from '../../src/data/film.js';
import { getProduct } from '../../src/lib/catalog.js';

const banned = NOT_CAMPAIGN.flatMap(entry => entry.files);

function sources(value, found = []) {
  if (typeof value === 'string') found.push(value);
  else if (value && typeof value === 'object') for (const v of Object.values(value)) sources(v, found);
  return found;
}

describe('PB14 campaign foundation', () => {
  it('stays pending and points no ready source at a file', () => {
    expect(CAMPAIGN.status).toBe('pending');
    expect(CAMPAIGN.assetsPresent).toBe(false);
    expect(CAMPAIGN.film.source).toBeNull();
    expect(CAMPAIGN.film.poster).toBeNull();
    expect(CAMPAIGN.heroes).toEqual({ desktop: null, mobile: null, poster: null, reducedMotion: null });
    for (const frame of PLANNED_FRAMES) {
      expect(frame.status).toBe('unshot');
      expect(frame.asset.src).toBeNull();
      expect(frame.asset.role).toBe(ASSET_ROLES.realCampaign);
    }
  });

  it('does not label the slate or the v5 walkthrough as campaign', () => {
    for (const entry of NOT_CAMPAIGN) expect(entry.role).toBe(ASSET_ROLES.developmentPlaceholder);
    const used = sources(CAMPAIGN);
    for (const file of banned) expect(used).not.toContain(file);
    expect(FILM.sources.pending.role).toBe(ASSET_ROLES.developmentPlaceholder);
    expect(FILM.sources.ready.present).toBe(false);
    expect(FILM.status).toBe('pending');
  });

  it('links live handles and leaves unlisted cast without a product page', () => {
    const byId = Object.fromEntries(CAMPAIGN.cast.map(c => [c.id, c]));
    expect(getProduct(byId['knob-script-long'].productId).id).toBe('knob-script-bag-long');
    expect(getProduct(byId.knob.productId).id).toBe('knob-bag-large');
    expect(byId['knob-script-long-mini'].productId).toBeNull();
    expect(byId['flute-boston'].productId).toBeNull();
    expect(byId['knob-croc'].productId).toBeNull();
    expect(byId['knob-croc'].exclude).toContain('croc-blue');
    expect(FILM.exit.productId).toBe('knob-bag-large');
    expect(CAMPAIGN.cast.filter(c => c.productId).length).toBeGreaterThan(1);
  });

  it('covers the cast and the 00–24 structure', () => {
    const bands = new Set(PLANNED_FRAMES.map(f => f.band));
    for (const band of ['00–03', '03–07', '07–11', '11–14', '14–18', '18–22', '22–24']) expect(bands.has(band)).toBe(true);
    const products = new Set(PLANNED_FRAMES.map(f => f.product));
    for (const id of ['knob', 'flute-boston', 'knob-script-long', 'knob-script-long-mini', 'knob-croc']) {
      expect(products.has(id)).toBe(true);
    }
    expect(PLANNED_FRAMES.every(f => f.worksAsStill)).toBe(true);
    expect(PLANNED_FRAMES).toHaveLength(12);
  });
});
