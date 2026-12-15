import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  sanitizeEmailInput,
  sanitizeSearchInput,
  isValidEmail,
  createIdempotencyKey,
} from './sanitize';
import { buildShopifyCartPermalink } from '../services/shopifyAdapter';
import {
  buildHouseSilhouetteShelf,
  clampMannequinBagPosition,
  cmToInchesLabel,
  computeBagVolumetricCapacity,
  computeCarrySchematicPose,
  computeContainedImageBox,
  computeEssentialPlatePct,
  computeProportionScaleMetrics,
  easeOutCubic,
  formatCubicBezierPath,
  getAllowedCarryModes,
  getBagStrapDropSpecs,
  getMannequinCarryPresetPosition,
  getPlainSizeCategory,
  interpolateCarrySchematic,
  parseDepthCm,
} from './proportionGuide';
import { getInteractiveObjectFeature } from './objectAudio';
import { resolveStoreRoute } from './routing';
import { computePreloaderPercent, shouldSkipPreloader } from './loaderLogic';
import {
  dedupeGalleryFrames,
  getDefaultVariant,
  hasAnyInStockVariant,
  segmentArchiveProducts,
  sortCatalogProducts,
} from './catalogHelpers';
import {
  isVariantSaved,
  pruneSavedItems,
  toggleSavedItemInList,
} from './wishlistHelpers';
import { ACCEPTED_PAYMENT_METHODS } from '../components/PaymentMethodsBar';
import {
  ART_STORIES,
  CAMPAIGN_MEDIA,
  CURRENCY_OPTIONS,
  formatCurrencyPrice,
  getProductSpecs,
  HERO_CURATED_SHOWROOM,
  HERO_RAIL_HANDLES,
  PRODUCT_CATALOG,
  RECENTLY_ADDED_HANDLES,
  STOCKIST_DIRECTORY,
  STOCKIST_NAMES,
} from '../data/catalog';

test('hero pedestal lineup matches exact showroom order, looping video URLs, and 5.4 px/cm leather scale', () => {
  assert.ok(CAMPAIGN_MEDIA.heroCampaignVideoUrl.endsWith('.mp4'));
  assert.ok(CAMPAIGN_MEDIA.heroCampaignMobileUrl.toLowerCase().endsWith('.mp4'));
  assert.ok(CAMPAIGN_MEDIA.heroCampaignTwoVideoUrl.endsWith('.mp4'));
  assert.ok(CAMPAIGN_MEDIA.heroCampaignTwoMobileUrl.endsWith('.mp4'));
  assert.deepEqual(HERO_RAIL_HANDLES, [
    'knob-bag-large',
    'knob-bag-small',
    'knob-mini',
    'knob-script-bag-mini',
    'knob-script-bag-long',
    'fluet-boston',
  ]);
  assert.equal(HERO_CURATED_SHOWROOM[0].variantColorName, 'Dark chocolate');
  assert.equal(HERO_CURATED_SHOWROOM[1].variantColorName, 'Gray');
  assert.equal(HERO_CURATED_SHOWROOM[2].variantColorName, 'Smog Blue');
  assert.equal(HERO_CURATED_SHOWROOM[3].variantColorName, 'Black + Canvas');
  assert.equal(HERO_CURATED_SHOWROOM[4].variantColorName, 'Black');
  assert.equal(HERO_CURATED_SHOWROOM[5].handle, 'fluet-boston');
  assert.equal(HERO_CURATED_SHOWROOM[5].variantColorName, 'Black Croc');
  assert.equal(HERO_RAIL_HANDLES.includes('lyre-bag'), false);

  const pouchPxByHandle = new Map(
    HERO_CURATED_SHOWROOM.map((s) => [s.handle, Math.round(s.displayWidthPx * s.bodyWidthFrac)])
  );
  assert.ok(pouchPxByHandle.get('knob-bag-large')! > pouchPxByHandle.get('knob-bag-small')!);
  assert.ok(pouchPxByHandle.get('knob-bag-small')! > pouchPxByHandle.get('knob-mini')! * 1.4);
  assert.ok(pouchPxByHandle.get('knob-script-bag-long')! > pouchPxByHandle.get('knob-script-bag-mini')!);
});

test('catalog classification aligns with Sound Objects, KNOB, Objects, Limited Edition, and Recently Added counts', () => {
  assert.equal(PRODUCT_CATALOG.length, 28);
  assert.equal(RECENTLY_ADDED_HANDLES.length, 6);
  const counts = { knob: 0, sound: 0, object: 0, limited: 0 };
  for (const product of PRODUCT_CATALOG) {
    counts[product.series]++;
    const specs = getProductSpecs(product, product.variants[0]);
    assert.ok(specs.material.length > 8, `${product.handle} missing material`);
    assert.ok(specs.hardware.length > 8, `${product.handle} missing hardware`);
    assert.ok(product.fitsInside && product.fitsInside.length > 10, `${product.handle} missing calibrated fitsInside`);
    assert.equal(
      product.description.toLowerCase().includes('flagship'),
      false,
      `${product.handle} should not include flagship wording`
    );
    if (product.series === 'limited') {
      assert.equal(product.seriesLabel, 'Limited Edition');
    }
  }
  assert.deepEqual(counts, {
    knob: 8,
    sound: 9,
    object: 9,
    limited: 2,
  });
});

test('all multi-colorway products use accurate smog blue and two-tone swatches with studio images ordered before details', () => {
  const knobMini = PRODUCT_CATALOG.find((p) => p.handle === 'knob-mini')!;
  const smogBlue = knobMini.variants.find((v) => v.colorName === 'Smog Blue')!;
  assert.equal(smogBlue.hex, '#B9CAD5');

  const scriptMini = PRODUCT_CATALOG.find((p) => p.handle === 'knob-script-bag-mini')!;
  const blackCanvas = scriptMini.variants.find((v) => v.colorName === 'Black + Canvas')!;
  assert.equal(blackCanvas.hex, '#151820');
  assert.equal(blackCanvas.hexSecondary, '#E7DFCE');

  for (const product of PRODUCT_CATALOG) {
    let seenDetailOrModel = false;
    for (const frame of product.images) {
      if (frame.kind === 'detail' || frame.kind === 'model') {
        seenDetailOrModel = true;
      } else if (frame.kind === 'studio') {
        assert.equal(
          seenDetailOrModel,
          false,
          `${product.handle} has studio colorway frame after detail/model shot`
        );
      }
    }
  }
});

test('8-currency formatter supports HKD, USD, EUR, GBP, CAD, JPY, RMB, and SGD', () => {
  assert.equal(CURRENCY_OPTIONS.length, 8);
  assert.equal(formatCurrencyPrice(2340, 'HKD'), 'HK$2,340');
  assert.equal(formatCurrencyPrice(2340, 'USD'), 'US$300');
  assert.ok(formatCurrencyPrice(2340, 'EUR').startsWith('€'));
  assert.ok(formatCurrencyPrice(2340, 'GBP').startsWith('£'));
  assert.ok(formatCurrencyPrice(2340, 'CAD').startsWith('CA$'));
  assert.ok(formatCurrencyPrice(2340, 'JPY').startsWith('¥'));
  assert.ok(formatCurrencyPrice(2340, 'RMB').startsWith('RMB ¥'));
  assert.ok(formatCurrencyPrice(2340, 'SGD').startsWith('S$'));
});

test('resolveStoreRoute routes valid paths, /stories, /bags/:handle PDPs, and falls back to custom 404 on unknown URLs', () => {
  const handles = new Set(PRODUCT_CATALOG.map((p) => p.handle));
  assert.deepEqual(resolveStoreRoute('/', '', handles), { page: 'shop' });
  assert.deepEqual(resolveStoreRoute('/stories', '', handles), { page: 'stories' });
  assert.deepEqual(resolveStoreRoute('/art-stories', '', handles), { page: 'stories' });
  assert.deepEqual(resolveStoreRoute('/about', '', handles), { page: 'about' });
  assert.deepEqual(resolveStoreRoute('/bags', '', handles), { page: 'shop', sectionHash: '#collections' });
  assert.deepEqual(resolveStoreRoute('/bags/knob-bag-small', '', handles), {
    page: 'shop',
    productHandle: 'knob-bag-small',
  });
  assert.deepEqual(resolveStoreRoute('/bags/nonexistent-bag', '', handles), { page: '404' });
  assert.deepEqual(resolveStoreRoute('/404', '', handles), { page: '404' });
  assert.deepEqual(resolveStoreRoute('/nonexistent-bag-route', '', handles), { page: '404' });
  assert.deepEqual(resolveStoreRoute('/', '?notfound=1', handles), { page: '404' });
});

test('getDefaultVariant picks first in-stock colorway and sortCatalogProducts handles featured and recent', () => {
  const socketLarge = PRODUCT_CATALOG.find((p) => p.handle === 'socket-boston-large')!;
  const def = getDefaultVariant(socketLarge);
  assert.equal(def.inStock, true);

  const sorted = sortCatalogProducts(PRODUCT_CATALOG, 'featured', RECENTLY_ADDED_HANDLES);
  const firstOutOfStockIdx = sorted.findIndex((p) => !hasAnyInStockVariant(p));
  assert.ok(firstOutOfStockIdx > 0);
  const afterOutOfStock = sorted.slice(firstOutOfStockIdx).some((p) => hasAnyInStockVariant(p));
  assert.equal(afterOutOfStock, false);

  const recentSorted = sortCatalogProducts(PRODUCT_CATALOG, 'recent', RECENTLY_ADDED_HANDLES);
  assert.deepEqual(
    recentSorted.slice(0, RECENTLY_ADDED_HANDLES.length).map((p) => p.handle),
    RECENTLY_ADDED_HANDLES
  );
});

test('sanitizes search and email inputs and validates email strictly', () => {
  assert.equal(sanitizeEmailInput('  <script>a@b.com"  '), 'scripta@b.com');
  assert.equal(sanitizeSearchInput('KNOB\x00<img src=x>'), 'KNOBimg src=x');
  assert.equal(isValidEmail('collector@pabepabeofficial.com'), true);
  assert.equal(isValidEmail('invalid-email@'), false);
  assert.ok(createIdempotencyKey('bag').startsWith('bag-'));
});

test('builds valid Shopify cart permalink with sanitized numeric variant IDs', () => {
  const knob = PRODUCT_CATALOG.find((p) => p.handle === 'knob-bag-small')!;
  const variant = knob.variants[0];
  const permalink = buildShopifyCartPermalink('https://pabepabeofficial.com/', [
    { productId: knob.id, variantId: variant.id, quantity: 2 },
  ]);
  assert.ok(permalink);
  assert.ok(permalink.startsWith('https://pabepabeofficial.com/cart/'));
  assert.ok(permalink.endsWith(':2'));
});

test('all variants map preferredFrameIndex to studio shots and detail closeups stay inside PDP only', () => {
  const detailOnlyFilenames = [
    'knob-script-bag-long-model.jpg',
    'knob-script-bag-small-model.jpg',
    'knob-script-large-model.jpg',
    'knob-tote-model.jpg',
    'flute-soft-bag-model.jpg',
    'on-off-model.jpg',
    'socket-bag-model.jpg',
    'single-rainboot-model.jpg',
  ];
  for (const product of PRODUCT_CATALOG) {
    assert.ok(product.images.length > 0, `${product.handle} should have images`);
    for (const variant of product.variants) {
      assert.ok(
        variant.preferredFrameIndex >= 0 && variant.preferredFrameIndex < product.images.length,
        `${product.handle} variant ${variant.colorName} preferredFrameIndex out of bounds`
      );
      assert.equal(
        product.images[variant.preferredFrameIndex].kind,
        'studio',
        `${product.handle} variant ${variant.colorName} must map to a studio frame`
      );
    }
    for (const img of product.images) {
      if (detailOnlyFilenames.some((name) => img.url.endsWith(name))) {
        assert.equal(img.kind, 'detail', `${img.url} must be classified as detail, never model`);
      }
    }
  }
});

test('shopper Art Stories showcase exhibitions and collaborations with zero Central Showroom / Flagship copy', () => {
  for (const story of ART_STORIES) {
    const combined = `${story.title} ${story.lead} ${story.body} ${story.fullArticle.join(' ')} ${story.actionLabel}`.toLowerCase();
    assert.equal(combined.includes('parked'), false);
    assert.equal(combined.includes('flagship'), false);
    assert.equal(combined.includes('central showroom'), false);
    assert.equal(combined.includes('62b staunton'), false);
    assert.equal('chapter' in (story as unknown as Record<string, unknown>), false);
    assert.equal(/^(0?[1-9]|chapter)\b/i.test(story.title), false);
    assert.ok(story.imageSrc.startsWith('/stories/'), `${story.id} should use real showcase photo in /stories/`);
    assert.notEqual(story.actionType, 'gates-modal');
    assert.ok(['Exhibitions', 'Runway', 'Installations'].includes(story.category));
    assert.ok(story.fullArticle.length >= 3, `${story.id} missing fullArticle paragraphs`);
    assert.ok(story.featuredHandles.length > 0, `${story.id} missing featuredHandles`);
    assert.ok(story.galleryImages && story.galleryImages.length > 0, `${story.id} missing galleryImages`);
    for (const plate of story.galleryImages!) {
      assert.ok(plate.src.startsWith('/stories/'), `${story.id} gallery plate must live under /stories/`);
    }
  }
  assert.equal(ART_STORIES[0].actionType, 'object-focus');
  assert.equal(ART_STORIES[1].actionType, 'about-page');

  assert.equal(STOCKIST_NAMES.includes('Central Showroom'), false);
  assert.equal(STOCKIST_NAMES.includes('Novelty Lane'), false);
  assert.equal(STOCKIST_DIRECTORY.some((d) => d.name.includes('Novelty Lane')), false);
  const club21 = STOCKIST_DIRECTORY.find((d) => d.name.includes('CLUB21'))!;
  assert.ok(club21.district.includes('30 Bideford Road'));
});

test('computeProportionScaleMetrics enforces strict 1:1 mannequin-to-bag cm scaling on a 200 cm plate', () => {
  assert.equal(parseDepthCm('15 × 20 × 7 cm', 20), 7);
  assert.equal(parseDepthCm('23.3 × 29 × 11 cm', 29), 11);

  const mini = computeProportionScaleMetrics({
    widthCm: 16,
    heightCm: 18,
    dimensions: '18 × 16 × 5 cm',
    statureCm: 170,
  });
  assert.equal(mini.silhouetteLabel, 'Mini / Wearable Object');
  assert.equal(mini.figureHeightPctOfPlate, 85);
  assert.equal(mini.bagWidthPctOfPlate, 8);
  assert.equal(mini.bagHeightPctOfPlate, 9);
  assert.equal(mini.essentialsFit.phone, true);
  assert.equal(mini.essentialsFit.tablet11, false);
  assert.equal(mini.essentialsFit.laptop14, false);

  const microCharm = computeProportionScaleMetrics({
    widthCm: 9,
    heightCm: 10,
    dimensions: '8.5 × 7.5 × 4.5 cm',
    statureCm: 170,
  });
  // Strictly 1:1 proportion without artificial floor clamping
  assert.equal(microCharm.bagWidthPctOfPlate, 4.5);
  assert.equal(microCharm.bagHeightPctOfPlate, 5);

  const largeShort = computeProportionScaleMetrics({
    widthCm: 41,
    heightCm: 31,
    dimensions: '41 × 15 × 31 cm',
    statureCm: 160,
  });
  const largeTall = computeProportionScaleMetrics({
    widthCm: 41,
    heightCm: 31,
    dimensions: '41 × 15 × 31 cm',
    statureCm: 182,
  });
  const knobSmallCalibrated = computeProportionScaleMetrics({
    handle: 'knob-bag-small',
    widthCm: 30,
    heightCm: 22,
    dimensions: '30 × 12 × 22 cm',
    statureCm: 182,
  });
  assert.equal(knobSmallCalibrated.bodySpanFrac, 0.56);
  assert.equal(knobSmallCalibrated.bagWidthPctOfPlate, 15);
  assert.ok(knobSmallCalibrated.calibratedImageWidthPctOfPlate > 26);

  assert.equal(largeShort.silhouetteLabel, 'Sculptural Carryall');
  assert.equal(largeShort.bagWidthPctOfPlate, 20.5);
  assert.equal(largeShort.essentialsFit.laptop14, true);
  assert.ok(largeShort.widthVsTorsoRatio > largeTall.widthVsTorsoRatio);
  assert.ok(largeTall.figureHeightPctOfPlate > largeShort.figureHeightPctOfPlate);

  const clamped = clampMannequinBagPosition({ xPct: 4, bottomCm: 190 });
  assert.deepEqual(clamped, { xPct: 12, bottomCm: 138 });

  const shoulderPos = getMannequinCarryPresetPosition('shoulder', 170, 22, 24);
  const handPos = getMannequinCarryPresetPosition('hand', 170, 22, 24);
  const crossbodyPos = getMannequinCarryPresetPosition('crossbody', 170, 22, 24);
  assert.ok(shoulderPos.bottomCm > handPos.bottomCm);
  assert.ok((shoulderPos.xOffsetCqh ?? 0) < -10);
  assert.ok((handPos.xOffsetCqh ?? 0) <= (shoulderPos.xOffsetCqh ?? 0));
  assert.ok((crossbodyPos.xOffsetCqh ?? 0) < 0 && (crossbodyPos.xOffsetCqh ?? 0) > (shoulderPos.xOffsetCqh ?? 0));

  const contained = computeContainedImageBox({
    containerWidth: 600,
    containerHeight: 450,
    naturalWidth: 1000,
    naturalHeight: 1000,
    clientOffsetX: 300,
    clientOffsetY: 225,
  });
  assert.equal(contained.widthPx, 450);
  assert.equal(contained.heightPx, 450);
  assert.equal(contained.relXFrac, 0.5);
  assert.equal(contained.relYFrac, 0.5);
});

test('segmentArchiveProducts splits full 28-piece archive cleanly with a single Art Stories break', () => {
  const curatedNine = PRODUCT_CATALOG.slice(0, 9);
  const segmentedCurated = segmentArchiveProducts(curatedNine, true, false);
  assert.equal(segmentedCurated.length, 1);
  assert.equal(segmentedCurated[0].items.length, 9);
  assert.equal(segmentedCurated[0].breakAfter, null);

  const segmentedFull = segmentArchiveProducts(PRODUCT_CATALOG, true, true);
  assert.equal(segmentedFull.length, 2);
  assert.equal(segmentedFull[0].breakAfter, 'stories');
  assert.equal(segmentedFull[1].breakAfter, null);
  assert.equal(
    segmentedFull.reduce((sum, seg) => sum + seg.items.length, 0),
    PRODUCT_CATALOG.length
  );
});

test('all 6 hero pedestals and 9 default curated cards carry full-bleed model lookbooks & payment marks', () => {
  for (const spec of HERO_CURATED_SHOWROOM) {
    const product = PRODUCT_CATALOG.find((p) => p.handle === spec.handle);
    assert.ok(product, `Hero bag ${spec.handle} missing from catalog`);
    assert.equal(
      product.images.some((img) => img.kind === 'model'),
      true,
      `${spec.handle} should include lookbook model hover frame`
    );
  }

  const defaultCuratedGridHandles = [
    'knob-bag-small',
    'fluet-boston',
    'socket-boston-large',
    'knob-script-bag-small',
    'shaker-bag',
    'lyre-bag',
    'knob-mini-fall26-winter-limited-edition',
    'on-off',
    'rainboot-earpod-mini-bag-exclusive-pink',
  ];
  for (const handle of defaultCuratedGridHandles) {
    const product = PRODUCT_CATALOG.find((p) => p.handle === handle);
    assert.ok(product, `Curated grid handle ${handle} missing`);
    assert.equal(
      product.images.some((img) => img.kind === 'model'),
      true,
      `Default grid card ${handle} missing aligned 1:1 model lookbook image`
    );
  }

  const ids = ACCEPTED_PAYMENT_METHODS.map((m) => m.id);
  for (const required of ['visa', 'mastercard', 'amex', 'apple-pay', 'google-pay', 'shop-pay', 'unionpay', 'alipay', 'wechat-pay']) {
    assert.ok(ids.includes(required), `Missing payment method mark: ${required}`);
  }
});

test('preloader skips under reduced motion or autostart=1 and clamps asset percentages cleanly', () => {
  assert.equal(shouldSkipPreloader('', false), false);
  assert.equal(shouldSkipPreloader('?autostart=1', false), true);
  assert.equal(shouldSkipPreloader('?notfound=1', false), true);
  assert.equal(shouldSkipPreloader('', true), true);

  assert.equal(computePreloaderPercent(0, 7), 0);
  assert.equal(computePreloaderPercent(3, 7), 43);
  assert.equal(computePreloaderPercent(9, 7), 100);
  assert.equal(computePreloaderPercent(0, 0), 100);
});

test('Flute Boston hero pedestal is scaled prominently and all 18 restored angle/interior shots appear after studio frames', () => {
  const fluteHero = HERO_CURATED_SHOWROOM.find((s) => s.handle === 'fluet-boston')!;
  assert.ok(fluteHero.displayWidthPx >= 150, `Expected fluet-boston displayWidthPx >= 150, got ${fluteHero.displayWidthPx}`);
  assert.ok((fluteHero.standHeightPx ?? 0) >= 410, `Expected fluet-boston standHeightPx >= 410, got ${fluteHero.standHeightPx}`);

  const expectedRestoredByHandle: Record<string, string[]> = {
    'knob-script-bag-long': ['knob-script-bag-long-2.jpg'],
    'knob-script-bag-small': ['knob-script-bag-small-2.jpg'],
    'knob-script-large': ['knob-script-large-2.jpg'],
    'knob-tote': ['knob-tote-2.jpg'],
    'knob-bag-small': ['knob-bag-small-2.jpg', 'knob-bag-small-4.jpg'],
    'knob-bag-large': ['knob-bag-large-2.jpg'],
    'socket-boston-large': ['socket-boston-large-2.jpg', 'socket-boston-large-4.jpg'],
    'socket-boston-small': ['socket-boston-small-2.jpg', 'socket-boston-small-4.jpg'],
    'shaker-bag': ['shaker-bag-2.jpg'],
    'lyre-bag': ['lyre-bag-2.jpg'],
    'ocarina-bag': ['ocarina-bag-2.jpg'],
    'horn-bag': ['horn-bag-2.jpg'],
    'rainboot-earpod-mini-bag-exclusive-pink': ['rainboot-earpod-mini-bag-exclusive-pink-2.jpg'],
    'on-off': ['on-off-2.jpg'],
    'socket-bag': ['socket-bag-2.jpg'],
  };

  for (const [handle, filenames] of Object.entries(expectedRestoredByHandle)) {
    const product = PRODUCT_CATALOG.find((p) => p.handle === handle)!;
    assert.ok(product, `Missing catalog product ${handle}`);
    for (const filename of filenames) {
      const frame = product.images.find((img) => img.url.endsWith(filename));
      assert.ok(frame, `Missing restored angle/interior image ${filename} on ${handle}`);
      assert.equal(frame.kind, 'detail', `${filename} on ${handle} must be marked as detail`);
    }
  }
});

test('getInteractiveObjectFeature maps Sound Objects and On-Off switch while removing pointless latches on leather totes', () => {
  const kalimba = getInteractiveObjectFeature({ handle: 'mini-kalimba', series: 'sound' });
  assert.ok(kalimba && kalimba.kind === 'notes' && kalimba.notes.length === 5);

  const lyre = getInteractiveObjectFeature({ handle: 'lyre-bag', series: 'sound' });
  assert.ok(lyre && lyre.kind === 'notes' && lyre.timbre === 'plucked');
  assert.equal(lyre.notes[0].label, 'C4');

  const flute = getInteractiveObjectFeature({ handle: 'fluet-boston', series: 'sound' });
  assert.ok(flute && flute.kind === 'wind' && flute.timbre === 'flute');

  const rocker = getInteractiveObjectFeature({ handle: 'on-off', series: 'object' });
  assert.ok(rocker && rocker.kind === 'switch');

  const knobSmall = getInteractiveObjectFeature({ handle: 'knob-bag-small', series: 'knob' });
  assert.equal(knobSmall, null);

  const scenario = getInteractiveObjectFeature({ handle: 'scenario-tote', series: 'object' });
  assert.equal(scenario, null);
});

test('computeEssentialPlatePct computes strict 1:1 daily essential percentages against 200 cm reference plate', () => {
  const phone = computeEssentialPlatePct('phone', 200);
  assert.equal(phone.widthPctOfPlate, 3.8);
  assert.equal(phone.heightPctOfPlate, 7.55);

  const tablet = computeEssentialPlatePct('tablet11', 200);
  assert.equal(tablet.widthPctOfPlate, 8.9);
  assert.equal(tablet.heightPctOfPlate, 12.4);

  const laptop = computeEssentialPlatePct('laptop14', 200);
  assert.equal(laptop.widthPctOfPlate, 15.65);
  assert.equal(laptop.heightPctOfPlate, 11.05);
});

test('All 28 catalog items map every colorway variant cleanly to an existing distinct studio photo asset', () => {
  const flute = PRODUCT_CATALOG.find((p) => p.handle === 'fluet-boston')!;
  const blackCroc = flute.variants.find((v) => v.colorName === 'Black Croc')!;
  const classicBlack = flute.variants.find((v) => v.colorName === 'Classic Black')!;
  const white = flute.variants.find((v) => v.colorName === 'White')!;
  const nubuck = flute.variants.find((v) => v.colorName === 'Nubuck Brown')!;

  assert.equal(getProductSpecs(flute, blackCroc).material, 'Crocodile-embossed first-layer ox leather');
  assert.equal(
    getProductSpecs(flute, classicBlack).material,
    'First-layer full-grain ox leather with tonal bonded interior'
  );
  assert.equal(
    getProductSpecs(flute, white).material,
    'First-layer full-grain ox leather with tonal bonded interior'
  );
  assert.equal(
    getProductSpecs(flute, nubuck).material,
    'Velvet-brushed nubuck ox leather with structured backing'
  );

  // Classic Black vs Black Croc vs White vs Nubuck Brown all reference distinct dedicated photos
  const fluteFrameUrls = new Set([
    flute.images[blackCroc.preferredFrameIndex]?.url,
    flute.images[classicBlack.preferredFrameIndex]?.url,
    flute.images[white.preferredFrameIndex]?.url,
    flute.images[nubuck.preferredFrameIndex]?.url,
  ]);
  assert.equal(fluteFrameUrls.size, 4);
  assert.equal(flute.images[blackCroc.preferredFrameIndex]?.label, 'Black Croc');
  assert.equal(flute.images[classicBlack.preferredFrameIndex]?.label, 'Classic Black');
  assert.equal(flute.images[white.preferredFrameIndex]?.label, 'White');
  assert.equal(flute.images[nubuck.preferredFrameIndex]?.label, 'Nubuck Brown');

  for (const product of PRODUCT_CATALOG) {
    const seenUrls = new Map<string, string[]>();
    for (const variant of product.variants) {
      assert.equal(
        Boolean(variant.noArchivePhoto),
        false,
        `${product.handle} ${variant.colorName} should have a dedicated photo asset`
      );
      const frame = product.images[variant.preferredFrameIndex];
      assert.ok(frame, `${product.handle} ${variant.colorName} missing frame`);
      assert.equal(frame.kind, 'studio');
      const existing = seenUrls.get(frame.url) ?? [];
      existing.push(variant.colorName);
      seenUrls.set(frame.url, existing);
    }
    for (const [url, colors] of seenUrls.entries()) {
      if (colors.length > 1) {
        assert.equal(
          product.handle,
          'knob-bag-small',
          `Unexpected shared photo ${url} across variants (${colors.join(', ')}) on ${product.handle}`
        );
      }
    }
  }

  const socketBag = PRODUCT_CATALOG.find((p) => p.handle === 'socket-bag')!;
  assert.ok(socketBag.images.some((img) => img.url.endsWith('/socket-bag-4.jpg')));

  const knobSmall = PRODUCT_CATALOG.find((p) => p.handle === 'knob-bag-small')!;
  const canvasFrame = knobSmall.images.find((img) =>
    img.url.endsWith('knob-bag-small-color-black-canvas-9400.jpg')
  )!;
  const dupAngle = knobSmall.images.find((img) =>
    img.url.endsWith('knob-bag-small-2.jpg')
  )!;
  const deduped = dedupeGalleryFrames([canvasFrame, dupAngle]);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].url, canvasFrame.url);
});

test('getBagStrapDropSpecs, getAllowedCarryModes, and computeBagVolumetricCapacity enforce physical carry limits and house shelf cuts', () => {
  for (const item of PRODUCT_CATALOG) {
    const allowed = getAllowedCarryModes(item.handle);
    assert.ok(allowed.length >= 1 && allowed.length <= 3, `${item.handle} carry list invalid`);
  }

  // Flute Boston: Shoulder & Hand only (no crossbody)
  const fluteDrops = getBagStrapDropSpecs({
    handle: 'fluet-boston',
    widthCm: 24,
    heightCm: 18,
    dimensions: '18 × 24 × 9 cm',
  });
  assert.deepEqual(fluteDrops.allowedCarries, ['shoulder', 'hand']);
  assert.equal(fluteDrops.handleDropCm, 27);
  assert.equal(fluteDrops.shoulderDropCm, 27);
  assert.equal(fluteDrops.crossbodyDropMinCm, null);
  assert.equal(fluteDrops.crossbodyDropMaxCm, null);
  assert.equal(cmToInchesLabel(25.4), '10.0"');

  // Knob Bag Small: Crossbody + Shoulder + Hand
  const knobSmallDrops = getBagStrapDropSpecs({
    handle: 'knob-bag-small',
    widthCm: 30,
    heightCm: 22,
    dimensions: '22 × 30 × 12 cm',
  });
  assert.deepEqual(knobSmallDrops.allowedCarries, ['crossbody', 'shoulder', 'hand']);
  assert.ok(
    knobSmallDrops.crossbodyDropMaxCm !== null &&
      knobSmallDrops.crossbodyDropMinCm !== null &&
      knobSmallDrops.crossbodyDropMaxCm > knobSmallDrops.crossbodyDropMinCm
  );

  // Shaker Bag: Sculpted handle carry only
  const shakerDrops = getBagStrapDropSpecs({
    handle: 'shaker-bag',
    widthCm: 23,
    heightCm: 14,
    dimensions: '14 × 23 × 8 cm',
  });
  assert.deepEqual(shakerDrops.allowedCarries, ['hand']);
  assert.equal(shakerDrops.shoulderDropCm, null);
  assert.equal(shakerDrops.crossbodyDropMinCm, null);

  const rainbootDrops = getBagStrapDropSpecs({
    handle: 'rainboot-earpod-mini-bag-exclusive-pink',
    widthCm: 10,
    heightCm: 11,
    dimensions: '11 × 10 × 5 cm',
  });
  assert.equal(rainbootDrops.handleDropCm, null);
  assert.equal(rainbootDrops.strapWidthCm, 0.6);

  const knobLargeVol = computeBagVolumetricCapacity({
    handle: 'knob-bag-large',
    name: 'KNOB bag LARGE',
    widthCm: 38,
    heightCm: 27,
    dimensions: '27 × 38 × 10 cm',
  });
  assert.ok(knobLargeVol.usableLiters >= 7.0);
  const laptopItem = knobLargeVol.packableItems.find((i) => i.id === 'laptop14')!;
  assert.equal(laptopItem.fits, true);
  assert.ok(laptopItem.pctOfBag > 0 && laptopItem.pctOfBag <= 50);

  const miniVol = computeBagVolumetricCapacity({
    handle: 'knob-mini',
    name: 'KNOB mini',
    widthCm: 17,
    heightCm: 14,
    dimensions: '14 × 17 × 8 cm',
  });
  assert.ok(miniVol.usableLiters >= 1.2 && miniVol.usableLiters <= 2.0);
  assert.equal(miniVol.packableItems.find((i) => i.id === 'laptop14')!.fits, false);
  assert.equal(miniVol.packableItems.find((i) => i.id === 'phone')!.fits, true);
  assert.ok(miniVol.archiveBenchmarks.some((b) => b.isCurrent));

  assert.equal(getPlainSizeCategory(24, 18), 'Compact Daily');
  assert.equal(getPlainSizeCategory(38, 27), 'Carryall Size');
  const shelf = buildHouseSilhouetteShelf({
    handle: 'fluet-boston',
    name: 'Flute Boston',
    widthCm: 24,
    heightCm: 18,
  });
  assert.equal(shelf.length, 5);
  assert.equal(shelf.filter((s) => s.isCurrent)[0]?.handle, 'fluet-boston');
  assert.ok(shelf.every((s) => s.imageUrl.endsWith('-cutout.png')));
});

test('wishlistHelpers toggle, dedupe, and prune saved product-colorway pairs cleanly', () => {
  const flute = PRODUCT_CATALOG.find((p) => p.handle === 'fluet-boston')!;
  const fluteVariant = flute.variants[0];
  const knob = PRODUCT_CATALOG.find((p) => p.handle === 'knob-bag-small')!;
  const knobVariant = knob.variants[0];

  const addedFirst = toggleSavedItemInList([], flute.id, fluteVariant.id, '2026-12-11T00:00:00Z');
  assert.equal(addedFirst.saved, true);
  assert.equal(isVariantSaved(addedFirst.nextItems, flute.id, fluteVariant.id), true);

  const addedSecond = toggleSavedItemInList(
    addedFirst.nextItems,
    knob.id,
    knobVariant.id,
    '2026-12-11T00:01:00Z'
  );
  assert.equal(addedSecond.saved, true);
  assert.equal(addedSecond.nextItems.length, 2);
  assert.equal(addedSecond.nextItems[0].productId, knob.id);

  // Removing an existing saved item leaves the rest intact
  const removedFirst = toggleSavedItemInList(addedSecond.nextItems, flute.id, fluteVariant.id);
  assert.equal(removedFirst.saved, false);
  assert.equal(removedFirst.nextItems.length, 1);
  assert.equal(isVariantSaved(removedFirst.nextItems, flute.id, fluteVariant.id), false);

  // Deduplication and unknown-ID pruning
  const pruned = pruneSavedItems(
    [
      ...addedSecond.nextItems,
      { productId: knob.id, variantId: knobVariant.id, savedAt: '2026-12-11T00:02:00Z' },
      { productId: 'missing-product', variantId: 'missing-variant', savedAt: '2026-12-11T00:03:00Z' },
    ],
    PRODUCT_CATALOG
  );
  assert.equal(pruned.length, 2);
});

test('computeCarrySchematicPose and interpolateCarrySchematic morph seamlessly between crossbody, shoulder, and hand', () => {
  const strapDrops = getBagStrapDropSpecs({
    handle: 'knob-mini',
    widthCm: 20,
    heightCm: 15,
    dimensions: '15 × 20 × 7 cm',
  });

  const crossPose = computeCarrySchematicPose({
    carry: 'crossbody',
    statureCm: 170,
    widthCm: 20,
    heightCm: 15,
    strapDrops,
  });
  const shoulderPose = computeCarrySchematicPose({
    carry: 'shoulder',
    statureCm: 170,
    widthCm: 20,
    heightCm: 15,
    strapDrops,
  });
  const handPose = computeCarrySchematicPose({
    carry: 'hand',
    statureCm: 170,
    widthCm: 20,
    heightCm: 15,
    strapDrops,
  });

  assert.equal(crossPose.carry, 'crossbody');
  assert.equal(shoulderPose.carry, 'shoulder');
  assert.equal(handPose.carry, 'hand');

  // Distinct anatomical origins and bag coordinates calibrated to sculptural mannequin
  assert.ok(crossPose.originX > shoulderPose.originX);
  assert.ok(shoulderPose.originX > handPose.originX);
  assert.ok(shoulderPose.originY < handPose.originY);
  assert.ok(crossPose.bagRotateDeg > handPose.bagRotateDeg);

  // Stature changes dynamically scale figure height and anatomical hip datum
  const petitePose = computeCarrySchematicPose({
    carry: 'crossbody',
    statureCm: 160,
    widthCm: 20,
    heightCm: 15,
    strapDrops,
  });
  const tallPose = computeCarrySchematicPose({
    carry: 'crossbody',
    statureCm: 182,
    widthCm: 20,
    heightCm: 15,
    strapDrops,
  });
  assert.ok(tallPose.mannequinHeightPx > petitePose.mannequinHeightPx);
  assert.ok(tallPose.hipDatumY > petitePose.hipDatumY);

  // Interpolation endpoints and mid-motion smoothness
  assert.deepEqual(interpolateCarrySchematic(crossPose, handPose, 0), crossPose);
  assert.deepEqual(interpolateCarrySchematic(crossPose, handPose, 1), handPose);
  const mid = interpolateCarrySchematic(crossPose, handPose, 0.5);
  assert.ok(mid.originX < crossPose.originX && mid.originX > handPose.originX);
  assert.ok(mid.originY > crossPose.originY && mid.originY < handPose.originY);
  assert.ok(easeOutCubic(0.5) > 0.5 && easeOutCubic(0.5) < 1);
  assert.ok(formatCubicBezierPath(mid.strandA).startsWith('M '));
  assert.ok(formatCubicBezierPath(mid.strandB).includes(' C '));
});

test('all catalog PNGs stay within WebGL/Safari 4096px texture ceiling and cutout PNGs preserve true RGBA alpha', () => {
  const catalogDir = path.resolve(process.cwd(), 'public/catalog');
  const pngFiles = fs.readdirSync(catalogDir).filter((name) => name.endsWith('.png'));
  assert.ok(pngFiles.length > 0);

  for (const file of pngFiles) {
    const buf = fs.readFileSync(path.join(catalogDir, file));
    assert.equal(buf.toString('hex', 0, 8), '89504e470d0a1a0a', `${file} invalid PNG header`);
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    const colorType = buf.readUInt8(25);
    assert.ok(
      width <= 4096 && height <= 4096,
      `${file} (${width}x${height}) exceeds 4096px GPU/browser texture ceiling`
    );
    if (file.endsWith('-cutout.png')) {
      assert.equal(
        colorType,
        6,
        `${file} must use RGBA (colorType=6) so backgrounds are transparent rather than solid black`
      );
    }
  }
});

test('all 28 products report physical bag body dimensions without strap lengths or raw pre-order strings, and knob-tote fits a 14" laptop', () => {
  for (const product of PRODUCT_CATALOG) {
    const nums =
      product.dimensions
        .replace(/×/g, 'x')
        .match(/\d+(?:\.\d+)?/g)
        ?.map(Number) ?? [];
    assert.ok(nums.length >= 2, `${product.handle} should report at least 2 dimension numbers`);
    assert.equal(
      nums.some((n) => n > 80),
      false,
      `${product.handle} dimensions "${product.dimensions}" appear to include strap length > 80 cm`
    );

    const depth = parseDepthCm(product.dimensions, product.widthCm);
    assert.ok(depth > 0 && depth < Math.max(product.widthCm, product.heightCm), `${product.handle} invalid depth ${depth}`);

    for (const variant of product.variants) {
      assert.equal(
        /\bdelivery\b/i.test(variant.colorName),
        false,
        `${product.handle} variant "${variant.colorName}" leaks delivery/pre-order copy`
      );
    }

    if (product.cutoutUrl) {
      assert.equal(
        fs.existsSync(path.join(process.cwd(), 'public', product.cutoutUrl)),
        true,
        `Missing cutout asset ${product.cutoutUrl}`
      );
    }
    for (const frame of product.images) {
      assert.equal(
        fs.existsSync(path.join(process.cwd(), 'public', frame.url)),
        true,
        `Missing image asset ${frame.url}`
      );
    }
  }

  const knobTote = PRODUCT_CATALOG.find((p) => p.handle === 'knob-tote')!;
  const toteCap = computeBagVolumetricCapacity({
    handle: knobTote.handle,
    name: knobTote.name,
    widthCm: knobTote.widthCm,
    heightCm: knobTote.heightCm,
    dimensions: knobTote.dimensions,
  });
  assert.equal(toteCap.depthCm, 13);
  assert.equal(toteCap.packableItems.find((i) => i.id === 'laptop14')?.fits, true);
});
