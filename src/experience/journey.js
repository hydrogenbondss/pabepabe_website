/**
 * The homepage journey: DOOR → PLACE → DISCOVERY → WORLD BENDS → CAMPAIGN → SHOP.
 *
 * One scroll progress (damped, so the camera has weight) drives one
 * perspective camera. Everything on stage is a plane at a depth z; the door
 * is the plane z = 1. Screen position = centre + (world − camera) / distance.
 * No section fades: the viewer travels.
 */
import { DOOR, COMPOSITIONS, OBJECTS, FOG, ARCH_FOG, DAMPING, JOURNEY_SEEN_KEY } from './config.js';
import { FilmSlot } from './film-slot.js';
import { buildArchitecture, renderArchitecture } from './architecture.js';
import { orbitMarkup, stepOrbit } from '../components/star.js';
import { setHeaderOver } from '../app/header.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const range = (t, a, b) => clamp((t - a) / (b - a));
const bell = (v, a, b, c, d) => smooth(range(v, a, b)) * (1 - smooth(range(v, c, d)));

const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#pabe-star"/></svg>';

/* Door camera. td 0→1 maps onto depth, ending just past the door plane (z = 1).
   Immediate slope (first scroll moves), a hesitation, then a rush through. */
function doorDepth(td) {
  if (td < 0.16) {
    const u = td / 0.16;
    return 0.14 * (0.78 * u + 0.22 * u * u);
  }
  if (td < 0.34) {
    const u = (td - 0.16) / 0.18;
    return 0.14 + 0.08 * smooth(u);
  }
  const u = (td - 0.34) / 0.66;
  return 0.22 + 0.86 * (u ** 1.55);
}

/* World camera from its keys (config PATH_*): { x, y } in vh, z absolute. */
const EASE = {
  linear: u => u,
  out: u => 1 - (1 - u) ** 2,
  in: u => u * u,
  inOut: u => smooth(u),
};
function worldCamera(tw, keys) {
  let i = 1;
  while (i < keys.length - 1 && tw > keys[i].at) i++;
  const a = keys[i - 1], b = keys[i];
  const u = EASE[b.ease || 'linear'](range(tw, a.at, b.at));
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) };
}

/* Rotation of the page plane about an in-plane line through q along u. */
function hinge(q, u, deg) {
  return new DOMMatrix().translate(q.x, q.y).rotateAxisAngle(u.x, u.y, 0, deg).translate(-q.x, -q.y);
}
/* +1 or −1: the sign that sends `probe` away from the viewer. */
function awayFrom(q, u, probe) {
  return hinge(q, u, 10).transformPoint(new DOMPoint(probe.x, probe.y, 0)).z < 0 ? 1 : -1;
}

/* One illustrated star: a slow wobble, then a pause, then it continues. */
function starWobble(t, z) {
  const period = 9.2;
  const local = ((t * 0.85 + z) % period + period) % period;
  const moving = local < 6.1 ? local : local < 7.7 ? 6.1 : local - 1.6;
  return Math.sin(moving * 0.42) * 8.5 + Math.sin(moving * 0.16 + z) * 3.2;
}

/* Every world plane stacks by camera distance, architecture included. */
const depthIndex = dz => String(Math.max(1, Math.round(20000 - dz * 1000)));

export function initJourney({ root, film: filmConfig, product, onShop }) {
  const html = document.documentElement;
  const stage = root.querySelector('[data-stage]');
  const $ = s => root.querySelector(s);
  const el = {
    scene: $('[data-scene]'),
    sky: $('[data-sky]'),
    skyDeep: $('[data-sky-deep]'),
    world: $('[data-world]'),
    stars: $('[data-stars]'),
    objects: $('[data-objects]'),
    door: $('[data-door]'),
    closed: $('[data-door-closed]'),
    ajar: $('[data-door-ajar]'),
    light: $('[data-door-light]'),
    knob: $('[data-knob]'),
    knobHit: $('[data-enter]'),
    hint: $('[data-hint]'),
    hintTurn: $('[data-hint-turn]'),
    skip: $('[data-skip]'),
    film: $('[data-film]'),
    filmFrame: $('[data-film-frame]'),
  };
  el.shade = document.createElement('div');
  el.shade.className = 'scene__shade';
  el.shade.dataset.shade = '';
  el.scene.append(el.shade);
  const shopOpen = document.querySelector('[data-shop-open]');
  const dock = document.querySelector('[data-film-dock]');
  const dockImg = document.querySelector('[data-dock-img]');

  const query = new URLSearchParams(location.search);
  const entryMechanism = ['push', 'object'].includes(query.get('entry')) ? query.get('entry') : filmConfig.entry.mechanism;

  let mobile, phone, layout, comp, film, seg, vw, vh, cover, gapOff, knob, objects, stars, titles, entryObject, arch, plate, surface;
  let target = 0;
  let current = 0;
  let raf = 0;
  let last = 0;
  let running = false;
  let knobHover = 0;
  let seen = false;

  /* ---------- build ---------- */

  function plateCoords(fx, fy) {
    if (!mobile) return [fx, fy];
    return [(fx - DOOR.mobileCrop.x) / DOOR.mobileCrop.w, fy];
  }

  function buildMask() {
    const pts = DOOR.gap.map(([x, y]) => plateCoords(x, y));
    const d = `M0 0H1V1H0Z M${pts.map(p => p.map(n => n.toFixed(4)).join(' ')).join(' L')}Z`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1' preserveAspectRatio='none'><path fill-rule='evenodd' d='${d}'/></svg>`;
    const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    el.ajar.style.maskImage = url;
    el.ajar.style.webkitMaskImage = url;
  }

  function buildWorld() {
    el.objects.replaceChildren();
    el.stars.replaceChildren();
    objects = comp.objects.map((o, i) => {
      const def = OBJECTS[o.key];
      const fig = document.createElement('figure');
      fig.className = 'obj';
      const h = o.size * vh;
      const w = (h * def.w) / def.h;
      fig.style.width = `${w}px`;
      fig.style.height = `${h}px`;
      if (o.rest) fig.classList.add('obj--rest');
      fig.innerHTML = `<img src="${def.src}" alt="" width="${def.w}" height="${def.h}" decoding="async" loading="${o.rest ? 'eager' : 'lazy'}">`
        + (o.orbit ? orbitMarkup(`world-${o.key}`, { variant: 'world' }) : '')
        + (o.ring ? '<span class="obj__ring"></span>' : '')
        + (o.rest ? '' : `<figcaption class="obj__label mono">No. ${String(i + 1).padStart(2, '0')} — ${def.label}</figcaption>`);
      el.objects.append(fig);
      return { ...o, def, node: fig, orbit: fig.querySelector('[data-orbit]'), label: fig.querySelector('.obj__label'), ring: fig.querySelector('.obj__ring'), w, h, fog: o.reveal || (o.rest ? ARCH_FOG : FOG) };
    });
    const rest = objects.find(o => o.rest);
    arch = comp.architecture && rest
      ? buildArchitecture(el.objects, comp.architecture, {
        src: rest.def.src, x: rest.x, z: rest.z, height: rest.size,
        halfWidth: (rest.size * rest.def.w) / rest.def.h / 2, depth: 0.06,
      })
      : null;
    stars = comp.stars.map(([x, y, z, size]) => {
      const node = document.createElement('span');
      node.className = 'wstar';
      node.innerHTML = STAR_SVG;
      el.stars.append(node);
      return { x, y, z, size, node };
    });
    titles = comp.titles.map(t => {
      const node = document.createElement('div');
      node.className = `wtitle wtitle--${t.kind}`;
      node.innerHTML = '<span class="serif wtitle__editorial">Household objects,<br>rehomed as bags.</span>';
      el.stars.append(node);
      return { ...t, node };
    });

    /* the film's first frame, behind the world surface (push entry) */
    plate?.node.remove();
    plate?.behind.remove();
    plate = null;
    if (entryMechanism === 'push' && film.enabled && arch) {
      const node = document.createElement('figure');
      node.className = 'wplate';
      node.innerHTML = `<img src="${film.sources.firstFrame}" alt="" decoding="async">`;
      const behind = document.createElement('div');
      behind.className = 'surface-behind';
      el.scene.before(behind, node);
      plate = { node, behind };
    }

    /* object-fill entry uses its own, larger copy of the object */
    entryObject = null;
    if (entryMechanism === 'object' && film.enabled) {
      const def = OBJECTS[filmConfig.entry.object];
      const node = document.createElement('figure');
      node.className = 'obj obj--entry';
      const h = vh * 0.5;
      node.style.width = `${(h * def.w) / def.h}px`;
      node.style.height = `${h}px`;
      node.innerHTML = `<img src="${def.src}" alt="" width="${def.w}" height="${def.h}" decoding="async" loading="lazy">`;
      el.objects.append(node);
      entryObject = { node, h, w: (h * def.w) / def.h };
    }
  }

  function measure() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    /* Phones use the cropped door plate. Portrait tablets share the phone
       world (fewer, larger objects) but keep the wide door plate. */
    const nextPhone = vw <= 760;
    const nextLayout = (nextPhone || (vw < 1100 && vh > vw)) ? 'mobile' : 'desktop';
    const rebuild = nextLayout !== layout || !comp;
    const doorModeChanged = nextPhone !== phone;
    phone = nextPhone;
    layout = nextLayout;
    mobile = phone;
    comp = COMPOSITIONS[layout];
    if (!film) film = new FilmSlot(el.film, filmConfig, { mobile });

    const s = { ...comp.segments };
    if (!film.enabled) { s.entry = 0; s.film = 0; }
    const total = s.door + s.world + s.entry + s.film + s.exit;
    let acc = 0;
    seg = {};
    for (const k of ['door', 'world', 'entry', 'film', 'exit']) {
      seg[k] = [acc / total, (acc + s[k]) / total];
      acc += s[k];
    }
    root.style.height = `${(total / 100) * vh + vh}px`;
    shopOpen.style.marginTop = `${-vh}px`;

    const aspect = mobile ? (DOOR.aspect * DOOR.mobileCrop.w) : DOOR.aspect;
    const cw = Math.max(vw, vh * aspect);
    cover = { w: cw, h: cw / aspect };
    el.door.style.width = `${cover.w}px`;
    el.door.style.height = `${cover.h}px`;
    const [gx, gy] = plateCoords(...DOOR.gapCentre);
    gapOff = { x: (gx - 0.5) * cover.w, y: (gy - 0.5) * cover.h };
    const [kx, ky] = plateCoords(DOOR.knob.x, DOOR.knob.y);
    const kr = (DOOR.knob.r / (mobile ? DOOR.mobileCrop.w : 1)) * cover.w;
    knob = { x: kx * cover.w, y: ky * cover.h, r: kr };
    Object.assign(el.knob.style, {
      width: `${kr * 2}px`, height: `${kr * 2}px`,
      left: `${knob.x - kr}px`, top: `${knob.y - kr}px`,
      backgroundSize: `${cover.w}px ${cover.h}px`,
      backgroundPosition: `${-(knob.x - kr)}px ${-(knob.y - kr)}px`,
    });

    if (rebuild) {
      buildMask();
      buildWorld();
    } else if (doorModeChanged) buildMask();
    if (surface) dropSurface();
    if (plate) Object.assign(plate.node.style, { width: `${vw}px`, height: `${vh}px` });
    readScroll();
  }

  function setKnobImage() {
    const img = el.closed.querySelector('img');
    const apply = () => { el.knob.style.backgroundImage = `url("${img.currentSrc || img.src}")`; };
    if (img.complete) apply();
    else img.addEventListener('load', apply, { once: true });
  }

  /* ---------- scroll ---------- */

  /* entry scroll length relative to the world's, so velocity carries across */
  function entryRatio() {
    return (seg.entry[1] - seg.entry[0]) / (seg.world[1] - seg.world[0]);
  }

  function journeyTop() {
    return root.getBoundingClientRect().top + window.scrollY;
  }

  function readScroll() {
    const span = root.offsetHeight - vh;
    target = clamp((window.scrollY - journeyTop()) / span);
  }

  function scrollToProgress(p, behavior = 'smooth') {
    window.scrollTo({ top: journeyTop() + p * (root.offsetHeight - vh), behavior });
  }

  /* ---------- render ---------- */

  function project(wx, wy, camX, camY, dz) {
    return [vw / 2 + (wx - camX) / dz, vh / 2 + (wy - camY) / dz];
  }

  function render(p, t, dt) {
    const td = range(p, ...seg.door);
    const tw = range(p, ...seg.world);
    const te = film.enabled ? range(p, ...seg.entry) : 0;
    const tf = film.enabled ? range(p, ...seg.film) : 0;
    const tx = range(p, ...seg.exit);
    root.dataset.act = tx > 0 ? 'exit' : tf > 0 ? 'film' : te > 0 ? 'entry' : tw > 0 ? 'world' : 'door';

    /* camera — weight, hesitation, rush through the plane, then into the world.
       In the entry the world holds where the camera left it; the camera's
       travel from there on is carried by the surface (renderSurface). */
    const aim = smooth(range(td, 0.08, 0.7));
    const folding = plate && te > 0;
    const wc = folding ? worldCamera(1, comp.path.keys)
      : tw > 0 ? worldCamera(tw, comp.path.keys) : null;
    const doorZ = doorDepth(td);
    const camZ = wc ? wc.z : doorZ;
    const camX = gapOff.x * aim + (wc ? wc.x * vh : 0);
    const camY = gapOff.y * aim + (wc ? wc.y * vh : 0);

    /* ACT I — door */
    const dzDoor = 1 - doorZ;
    const doorVisible = dzDoor > 0.035 && tw < 0.01;
    el.door.style.visibility = doorVisible ? 'visible' : 'hidden';
    if (doorVisible) {
      const s = 1 / dzDoor;
      const [sx, sy] = project(0, 0, camX, camY, dzDoor);
      el.door.style.transform = `translate3d(${(sx - cover.w / 2).toFixed(2)}px, ${(sy - cover.h / 2).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
      /* swing as the rush starts, so the world is seen through the gap */
      el.closed.style.opacity = (1 - smooth(range(td, 0.36, 0.42))).toFixed(3);
      el.light.style.opacity = (1 - smooth(range(td, 0.34, 0.42))).toFixed(3);
      el.knob.style.opacity = el.closed.style.opacity;
      const turn = -16 * smooth(range(td, 0, 0.12)) + knobHover;
      el.knob.style.transform = `rotate(${turn.toFixed(2)}deg)`;
    }

    /* knob as the entry control, only while the door is shut */
    const knobActive = td < 0.04 && !html.classList.contains('journey-static');
    el.knobHit.hidden = !knobActive;
    if (knobActive) {
      const s = 1 / dzDoor;
      const [kx, ky] = project(knob.x - cover.w / 2, knob.y - cover.h / 2, camX, camY, dzDoor);
      const r = Math.max(22, knob.r * s * 1.6);
      Object.assign(el.knobHit.style, { left: `${kx - r}px`, top: `${ky - r}px`, width: `${r * 2}px`, height: `${r * 2}px` });
    }
    el.hint.style.opacity = (1 - smooth(range(td, 0.01, 0.07))).toFixed(3);
    el.hintTurn.style.transform = `rotate(${(-50 * smooth(range(td, 0, 0.06))).toFixed(1)}deg)`;
    el.hintTurn.style.transformOrigin = '14px 14px';

    /* ACT II — world */
    if (folding && !surface) {
      renderSky(camX, camY, camZ, 1, 1);
      renderWorld(camX, camY, camZ, 1, t, 0);
      buildSurface(camX, camY, camZ);
    } else if (!folding) {
      if (surface) dropSurface();
      const worldFade = plate ? 1 : 1 - smooth(range(te, 0.55, 1));
      renderSky(camX, camY, camZ, tw, (tf > 0 || tx > 0) ? 0 : 1);
      renderWorld(camX, camY, camZ, worldFade, t, dt);
    }
    renderSurface(te, tf, tx);

    /* ACT III — film. Load ahead, from any direction (reloads, fast flicks, scrolling back up). */
    if (film.enabled && (tw > 0.4 || te > 0 || tf > 0 || tx > 0)) film.preload();
    renderFilm(te, tf, tx, t);

    /* stage → shop: the navy ground ends where the shop floor has risen to */
    const shopTop = tx > 0 ? shopOpen.getBoundingClientRect().top : vh;
    stage.style.setProperty('--ground-edge', `${clamp(shopTop, 0, vh).toFixed(1)}px`);
    const done = p >= 0.999;
    stage.style.visibility = done ? 'hidden' : 'visible';
    setHeaderOver(!done && shopTop > 60);
    if (!seen && (tw > 0.15 || done)) markSeen();
    if (done) onShop?.();
  }

  function renderSky(camX, camY, camZ, tw, alpha) {
    const skyScale = 1.06 + camZ * 0.012;
    el.sky.style.transform = `translate3d(${(-camX * 0.02).toFixed(1)}px, ${(-camY * 0.02 - camZ * 4).toFixed(1)}px, 0) scale(${skyScale.toFixed(4)})`;
    el.skyDeep.style.opacity = smooth(range(tw, 0.04, 0.32)).toFixed(3);
    el.sky.style.opacity = String(alpha);
  }

  const clipPath = pts => `path("M${pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z")`;

  /* ---------- entry: the world becomes the surface that opens ----------
     The world as last rendered is one painted surface. It leans as that one
     sheet, then parts on the arch — wall and return one piece, sky and star
     the other — about the arch's chord. Not a centre split. The navy slate
     waits behind. */
  function buildSurface(camX, camY, camZ) {
    const w = comp.architecture.wall;
    const projectAt = z => ([x, y]) => {
      const [sx, sy] = project(gapOff.x + x * vh, gapOff.y + y * vh, camX, camY, Math.max(z - camZ, 0.012));
      return { x: sx, y: sy };
    };
    const front = arch.edge.map(projectAt(w.z));
    const back = arch.edge.map(projectAt(w.z + w.depth));
    const seen = front.filter(q => q.x >= -80 && q.x <= vw + 80 && q.y >= -80 && q.y <= vh + 80);
    const span = seen.length >= 2 ? seen : front;
    const A = span[0], B = span[span.length - 1];
    const len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    const u = { x: (B.x - A.x) / len, y: (B.y - A.y) / len };
    const H = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
    let n = { x: -u.y, y: u.x };
    /* a point on the plaster, so the place opens along the arch even though
       the bag stands in the opening, not on the wall */
    const [ax, ay] = comp.architecture.anchor;
    const [rx, ry] = project(gapOff.x + ax * vh, gapOff.y + ay * vh, camX, camY, w.z - camZ);
    if ((rx - H.x) * n.x + (ry - H.y) * n.y < 0) n = { x: -n.x, y: -n.y };
    const sideOf = p => (p.x - H.x) * n.x + (p.y - H.y) * n.y;
    /* the whole plaster: face, the return that shows as the cream edge, and
       the swell. The seam sits on the outer edge, against the sky. */
    const outer = front.map((f, i) => (sideOf(back[i]) < sideOf(f) ? back[i] : f));
    const wallPts = [...outer, ...w.close.map(projectAt(w.z))];
    const frame = [{ x: 0, y: 0 }, { x: vw, y: 0 }, { x: vw, y: vh }, { x: 0, y: vh }];
    const onSide = sign => frame.filter(p => sign * sideOf(p) >= -4);

    const leaf = el.scene.cloneNode(true);
    leaf.removeAttribute('data-scene');
    el.scene.before(leaf);
    for (const node of [leaf, el.scene]) node.classList.add('scene--leaf');

    const e = 1e-4;
    const m0 = ((worldCamera(1, comp.path.keys).z - worldCamera(1 - e, comp.path.keys).z) / e) * entryRatio();
    const at = k => ({ x: H.x + n.x * k, y: H.y + n.y * k });
    surface = {
      leaf, shadeSky: leaf.querySelector('[data-shade]'), shadeWall: el.shade,
      d0: w.z - camZ, m0, H, u, n,
      wallClip: clipPath(wallPts),
      skyClip: `path(evenodd, "M0 0H${vw}V${vh}H0Z${wallPts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('')}Z")`,
      wallPts: [...outer, ...onSide(1)],
      skyPts: [...outer, ...onSide(-1)],
      frame,
      openSky: awayFrom(H, u, at(-100)),
      openWall: awayFrom(H, u, at(100)),
    };
  }

  function dropSurface() {
    surface.leaf.remove();
    el.scene.classList.remove('scene--leaf', 'scene--off');
    Object.assign(el.scene.style, { transform: '', clipPath: '', visibility: '' });
    el.shade.style.opacity = '0';
    surface = null;
  }

  /* camera travel through the entry: leaves the world at its own speed,
     comes to rest one unit in front of the first frame */
  function entryTravel(te) {
    const S = comp.surface;
    return S.travel * ((surface.m0 / S.travel) * te * (1 - te) ** 2 + inOut(range(te, S.lead, 1)));
  }

  function renderSurface(te, tf, tx) {
    if (!plate) return;
    const inEntry = surface && tf <= 0 && tx <= 0;
    if (!inEntry) {
      plate.node.style.visibility = plate.behind.style.visibility = 'hidden';
      if (surface) {
        el.scene.classList.add('scene--off');
        surface.leaf.classList.add('scene--off');
      }
      return;
    }
    el.scene.classList.remove('scene--off');
    surface.leaf.classList.remove('scene--off');
    const S = comp.surface;
    const c = entryTravel(te);
    plate.node.style.visibility = plate.behind.style.visibility = 'visible';
    plate.node.style.transform = `scale(${(1 / (1 + S.travel - c)).toFixed(5)})`;

    /* approach, but stop short of the wall — it leaves by folding, not by
       passing through the lens */
    const near = Math.min(c, surface.d0 * 0.42);
    const s = surface.d0 / Math.max(surface.d0 - near, 1e-3);
    const pitch = S.pitch.deg * smooth(range(te, ...S.pitch.range)) * surface.openWall;
    const openOf = part => part.deg * inOut(range(te, ...part.range));
    const skyOpen = openOf(S.sky);
    const wallOpen = openOf(S.wall);
    const split = Math.max(skyOpen, wallOpen) > 0.8;
    /* once the fold is obvious, each piece follows through off the frame */
    const depart = (sign, part) => {
      const k = Math.max(0, inOut(range(te, ...part.range)) - 0.42) / 0.58;
      const d = k * k * 1.05 * Math.max(vw, vh);
      return new DOMMatrix().translate(surface.n.x * sign * d, surface.n.y * sign * d);
    };
    const lens = new DOMMatrix().translate(vw / 2, vh / 2).scale(s)
      .multiply(new DOMMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -1 / S.perspective, 0, 0, 0, 1]))
      .translate(-vw / 2, -vh / 2);
    const fold = deg => hinge(surface.H, surface.u, deg);
    const sides = [
      [surface.leaf, surface.shadeSky, surface.skyPts, depart(-1, S.sky).multiply(fold(pitch + skyOpen * surface.openSky)), skyOpen],
      [el.scene, surface.shadeWall, surface.wallPts, depart(1, S.wall).multiply(fold(pitch + wallOpen * surface.openWall)), wallOpen],
    ];
    for (const [node, shade, pts, R, open] of sides) {
      const M = lens.multiply(R);
      const bounds = split ? pts : surface.frame;
      const q = bounds.map(p => M.transformPoint(new DOMPoint(p.x, p.y, 0))).map(p => [p.x / p.w, p.y / p.w]);
      const inFrame = Math.max(...q.map(p => p[0])) > 0 && Math.min(...q.map(p => p[0])) < vw
        && Math.max(...q.map(p => p[1])) > 0 && Math.min(...q.map(p => p[1])) < vh;
      node.classList.toggle('scene--off', !inFrame);
      node.style.clipPath = split ? (node === el.scene ? surface.wallClip : surface.skyClip) : '';
      if (!inFrame) continue;
      node.style.transform = M.toString();
      /* a heavy surface turning away from the moon loses its light */
      shade.style.opacity = clamp(Math.sin(Math.min(open, 70) * Math.PI / 180) * 0.34, 0, 0.3).toFixed(3);
    }
  }

  function renderWorld(camX, camY, camZ, worldFade, t, dt) {
    if (arch) {
      const P = (x, y, z) => project(gapOff.x + x * vh, gapOff.y + y * vh, camX, camY, Math.max(z - camZ, 0.012));
      const cam = { x: (camX - gapOff.x) / vh, y: (camY - gapOff.y) / vh, z: camZ };
      const dz = arch.wall.z - camZ;
      const placed = objects.find(o => o.rest);
      let restAlpha = 0;
      if (placed) {
        const rdz = placed.z - camZ;
        const { far, farFull, near, nearGone } = placed.fog;
        restAlpha = worldFade * smooth(range(rdz, far, farFull)) * (1 - smooth(range(rdz, near, nearGone)));
      }
      renderArchitecture(arch, P, cam, worldFade * smooth(range(dz, ARCH_FOG.far, ARCH_FOG.farFull)), depthIndex, restAlpha);
    }

    for (const o of objects) {
      const dz = o.z - camZ;
      const { far, farFull, near, nearGone } = o.fog;
      const alpha = worldFade * smooth(range(dz, far, farFull)) * (1 - smooth(range(dz, near, nearGone)));
      if (dz <= nearGone || alpha < 0.005) {
        o.node.style.visibility = 'hidden';
        continue;
      }
      o.node.style.visibility = 'visible';
      const [sx, sy] = project(gapOff.x + o.x * vh, gapOff.y + o.y * vh, camX, camY, dz);
      o.node.style.transform = `translate3d(${(sx - o.w / 2).toFixed(1)}px, ${(sy - o.h / 2).toFixed(1)}px, 0) scale(${(1 / dz).toFixed(4)})`;
      o.node.style.zIndex = depthIndex(dz);
      o.node.style.opacity = alpha.toFixed(3);
      if (o.label) o.label.style.opacity = bell(dz, 1.5, 1.1, 0.75, 0.5).toFixed(3);
      if (o.orbit) stepOrbit(o.orbit, t, dt);
    }

    for (const s of stars) {
      const dz = s.z - camZ;
      if (dz <= 0.3 || dz > 7) { s.node.style.visibility = 'hidden'; continue; }
      s.node.style.visibility = 'visible';
      const [sx, sy] = project(gapOff.x + s.x * vw, gapOff.y + s.y * vh, camX, camY, dz);
      const size = clamp(s.size / dz, 36, 200);
      s.node.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${starWobble(t, s.z).toFixed(2)}deg)`;
      s.node.style.width = s.node.style.height = `${size.toFixed(1)}px`;
      s.node.style.zIndex = depthIndex(dz);
      s.node.style.opacity = (worldFade * smooth(range(dz, 7, 5)) * (1 - smooth(range(dz, 0.7, 0.3)))).toFixed(3);
    }

    for (const ti of titles) {
      const dz = ti.z - camZ;
      const a = worldFade * bell(dz, 1.5, 1.12, 0.78, 0.48);
      if (a < 0.005) { ti.node.style.visibility = 'hidden'; continue; }
      ti.node.style.visibility = 'visible';
      const [sx, sy] = project(gapOff.x + ti.x * vh, gapOff.y + ti.y * vh, camX, camY, dz);
      const anchor = ti.anchor === 'left' ? 'translate(0, -50%)' : 'translate(-50%, -50%)';
      const scale = clamp(1 / dz, 0.7, 1.35);
      ti.node.style.transformOrigin = ti.anchor === 'left' ? '0 50%' : '50% 50%';
      ti.node.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) ${anchor} scale(${scale.toFixed(4)})`;
      ti.node.style.zIndex = depthIndex(dz);
      ti.node.style.opacity = a.toFixed(3);
    }
  }

  function renderFilm(te, tf, tx, t) {
    const frame = el.filmFrame;
    if (!film.enabled) {
      el.film.style.visibility = 'hidden';
      return;
    }
    /* push: during the entry the first frame is the plane in the world */
    if (te <= 0 || (plate && tf <= 0 && tx <= 0)) {
      el.film.style.visibility = 'hidden';
      if (entryObject) entryObject.node.style.visibility = 'hidden';
      film.setActive(false);
      return;
    }
    el.film.style.visibility = 'visible';

    if (tx > 0) {
      /* EXIT — final frame pulls back and docks into the first shop frame */
      film.show('last');
      film.setActive(false);
      const k = inOut(range(tx, 0, 0.85));
      const r = dock.getBoundingClientRect();
      Object.assign(frame.style, {
        left: `${lerp(0, r.left, k)}px`, top: `${lerp(0, r.top, k)}px`,
        width: `${lerp(vw, r.width, k)}px`, height: `${lerp(vh, r.height, k)}px`,
        transform: 'none', opacity: '1',
      });
      frame.style.setProperty('--feather', '100%');
      return;
    }

    Object.assign(frame.style, { left: '0px', top: '0px', width: `${vw}px`, height: `${vh}px` });

    if (tf > 0) {
      /* FILM — full frame; scrub or play */
      frame.style.transform = 'none';
      frame.style.opacity = '1';
      frame.style.setProperty('--feather', '100%');
      if (entryObject) entryObject.node.style.visibility = 'hidden';
      film.show(film.video.readyState >= 2 ? 'video' : 'first');
      if (film.mode === 'scrub') film.scrub(tf);
      else film.setActive(true);
      return;
    }

    /* ENTRY — the world becomes the film */
    film.show('first');
    film.setActive(false);
    if (entryObject) {
      const dz = lerp(3.4, 0.07, inOut(te) ** 1.2);
      const o = entryObject;
      o.node.style.visibility = 'visible';
      /* aim at the leather body (≈65% down the cutout) so leather fills the frame */
      const oy = (0.15 * o.h) / dz;
      o.node.style.transform = `translate3d(${(vw / 2 - o.w / 2).toFixed(1)}px, ${(vh / 2 - o.h / 2 - oy).toFixed(1)}px, 0) scale(${(1 / dz).toFixed(4)})`;
      o.node.style.opacity = smooth(range(te, 0, 0.25)).toFixed(3);
      frame.style.transform = 'none';
      frame.style.setProperty('--feather', '100%');
      frame.style.opacity = smooth(range(te, 0.8, 1)).toFixed(3);
    }
  }

  /* ---------- loop ---------- */

  function frame(now) {
    const t = now / 1000;
    const dt = last ? Math.min(0.1, t - last) : 0;
    last = t;
    const k = 1 - (1 - DAMPING) ** (dt * 60 || 1);
    current += (target - current) * k;
    if (Math.abs(target - current) < 0.00005) current = target;
    render(current, t, dt);
    raf = running ? requestAnimationFrame(frame) : 0;
  }

  function start() {
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function markSeen() {
    seen = true;
    try { localStorage.setItem(JOURNEY_SEEN_KEY, String(Date.now())); } catch { /* private mode */ }
  }

  /* ---------- static (reduced motion) ---------- */

  /* the settled first world frame, as one composed still under the door */
  function renderStill() {
    const still = document.createElement('div');
    still.className = 'journey__still';
    still.setAttribute('aria-hidden', 'true');
    still.append(el.sky.cloneNode(true), el.world);
    el.scene.after(still);
    const k = comp.path.keys[comp.path.still];
    renderWorld(gapOff.x + k.x * vh, gapOff.y + k.y * vh, k.z, 1, 0, 0);
  }

  function renderStaticJourney() {
    html.classList.add('journey-static');
    root.style.height = '';
    shopOpen.style.marginTop = '';
    setHeaderOver(false);
    renderStill();
    if (film.enabled) film.renderStatic();
    else el.film.hidden = true;
  }

  /* ---------- init ---------- */

  measure();
  setKnobImage();
  dockImg.src = film.lastFrameSrc;
  if (product) document.querySelector('[data-dock-product]').innerHTML = product;

  if (html.classList.contains('reduce-motion')) {
    renderStaticJourney();
    return { film };
  }

  if (html.classList.contains('journey-skip')) {
    current = target = 1;
    scrollToProgress(1, 'instant');
    if (location.hash && location.hash !== '#shop') document.querySelector(location.hash)?.scrollIntoView();
  }

  window.addEventListener('scroll', readScroll, { passive: true });
  let lastWidth = vw;
  window.addEventListener('resize', () => {
    /* phones resize height when the URL bar moves; only rebuild on width */
    if (window.innerWidth === lastWidth && Math.abs(window.innerHeight - vh) < 140) return;
    lastWidth = window.innerWidth;
    measure();
  });

  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: '0px' }).observe(stage.parentElement);

  el.knobHit.addEventListener('pointerenter', () => { knobHover = -10; });
  el.knobHit.addEventListener('pointerleave', () => { knobHover = 0; });
  el.knobHit.addEventListener('click', () => scrollToProgress(seg.world[0] + (seg.world[1] - seg.world[0]) * 0.05));
  el.skip.addEventListener('click', e => {
    e.preventDefault();
    markSeen();
    current = target = 1;
    scrollToProgress(1, 'instant');
    document.getElementById('shop-open-title')?.focus?.({ preventScroll: true });
  });

  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
    if (e.matches) { stop(); renderStaticJourney(); }
  });

  readScroll();
  current = target;
  render(current, performance.now() / 1000, 0);
  start();

  /* QA: land exactly on p without waiting for the camera to glide there. */
  function jump(p) {
    scrollToProgress(p, 'instant');
    readScroll();
    current = target;
    render(current, performance.now() / 1000, 0);
  }

  return { film, scrollToProgress, jump, get progress() { return current; }, get segments() { return seg; } };
}
