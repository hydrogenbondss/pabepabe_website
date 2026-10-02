/**
 * The homepage journey: DOOR → PLACE → WORLD BENDS → CAMPAIGN → SHOP.
 *
 * One scroll progress (damped, so the camera has weight) drives one
 * perspective camera. Everything on stage is a plane at a depth z; the door
 * is the plane z = 1. Screen position = centre + (world − camera) / distance.
 * No section fades: the viewer travels. The dream world is empty architecture;
 * the one wrongness is the fold onto the campaign scaffold.
 */
import { DOOR, COMPOSITIONS, DAMPING, JOURNEY_SEEN_KEY, BEAT_ORDER } from './config.js';
import { FilmSlot } from './film-slot.js';
import { doorStateAt, hardwareOpacity, leafTurnDegrees } from './unified-door.js';
import { setHeaderOver } from '../app/header.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const range = (t, a, b) => clamp((t - a) / (b - a));
const bell = (v, a, b, c, d) => smooth(range(v, a, b)) * (1 - smooth(range(v, c, d)));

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

/* Plate anchors match scripts/build-room-plate.py. Scale origin is a point on that plate. */
const PLATE = { w: 2400, h: 1350 };
const CAM = {
  door: { s: 1.02, ox: 42, oy: 58 },
  object: { s: 1.16, ox: 32, oy: 62 },
  line: { s: 1.1, ox: 58, oy: 44 },
  scale: { s: 1.32, ox: 74, oy: 56 },
  rupture: { s: 1, ox: 50, oy: 50 },
  coexist: { s: 1, ox: 48, oy: 58 },
  hold: { s: 1.16, ox: 32, oy: 62 },
  exit: { s: 1.16, ox: 32, oy: 62 },
};

function coverBox(w, h) {
  const aspect = PLATE.w / PLATE.h;
  const fw = Math.max(w, 1);
  const fh = Math.max(h, 1);
  let pw, ph;
  if (fw / fh > aspect) { pw = fw; ph = fw / aspect; }
  else { ph = fh; pw = fh * aspect; }
  return { width: pw, height: ph, left: (fw - pw) / 2, top: (fh - ph) / 2 };
}

function placeFit(fit, w, h, cam) {
  if (!fit || w < 2 || h < 2 || !cam) return;
  const box = coverBox(w, h);
  fit.style.width = `${box.width.toFixed(1)}px`;
  fit.style.height = `${box.height.toFixed(1)}px`;
  fit.style.left = `${box.left.toFixed(1)}px`;
  fit.style.top = `${box.top.toFixed(1)}px`;
  fit.style.transformOrigin = `${cam.ox} ${cam.oy}`;
  fit.style.transform = `scale(${cam.s.toFixed(4)})`;
}

export function initJourney({ root, film: filmConfig, product, onShop }) {
  if (import.meta.env.DEV && DOOR.hardwareProvisional) {
    console.info('Hardware remains the provisional 98px source crop.');
  }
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
    master: $('[data-door-master]'),
    leaf: $('[data-door-leaf]'),
    hardware: $('[data-door-hardware]'),
    paintedLock: $('[data-door-painted-lock]'),
    paintedLatch: $('[data-door-painted-latch]'),
    knobHit: $('[data-enter]'),
    hint: $('[data-hint]'),
    hintTurn: $('[data-hint-turn]'),
    skip: $('[data-skip]'),
    hall: $('[data-hall]'),
    hallPier: $('[data-hall-pier]'),
    flightObject: $('[data-flight-object]'),
    knobMini: $('[data-flight-cutout]'),
    film: $('[data-film]'),
    filmFrame: $('[data-film-frame]'),
    seq: $('[data-sequence]'),
    seqFit: $('[data-seq-fit]'),
    hold: $('[data-hold-frame]'),
    holdFit: $('[data-hold-fit]'),
  };
  el.shade = document.createElement('div');
  el.shade.className = 'scene__shade';
  el.shade.dataset.shade = '';
  el.scene.append(el.shade);
  const shopOpen = document.querySelector('[data-shop-open]');
  const dock = document.querySelector('[data-film-dock]');
  const dockFit = document.querySelector('[data-dock-fit]');

  const query = new URLSearchParams(location.search);
  const entryMechanism = ['push', 'object'].includes(query.get('entry')) ? query.get('entry') : filmConfig.entry.mechanism;

  let mobile, phone, layout, comp, film, seg, vw, vh, cover, gapOff, doorGeom, objects, titles, entryObject, arch, plate, surface;
  let target = 0;
  let current = 0;
  let raf = 0;
  let last = 0;
  let running = false;
  let seen = false;
  let wing = 0;
  let turnOverride = null;
  let entering = false;
  let entryToken = 0;

  /* ---------- build ---------- */

  function viewOf(isPhone) {
    return isPhone ? DOOR.mobileView : { x: 0, w: 1 };
  }

  function viewX(nx, view) {
    return (nx - view.x) / view.w;
  }

  function buildWorld() {
    el.objects.replaceChildren();
    el.stars.replaceChildren();
    objects = [];
    titles = [];
    arch = null;
    plate?.node.remove();
    plate?.behind.remove();
    plate = null;
    entryObject = null;
  }

  function measure() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    /* Phones frame the same master. Portrait tablets share the phone
       world, and the same door assets. */
    const nextPhone = vw <= 760;
    const nextLayout = (nextPhone || (vw < 1100 && vh > vw)) ? 'mobile' : 'desktop';
    const rebuild = nextLayout !== layout || !comp;
    phone = nextPhone;
    layout = nextLayout;
    mobile = phone;
    comp = COMPOSITIONS[layout];
    if (!film) film = new FilmSlot(el.film, filmConfig, { mobile });

    const s = { ...comp.segments };
    const total = BEAT_ORDER.reduce((n, k) => n + Math.max(0, s[k] || 0), 0);
    let acc = 0;
    seg = {};
    for (const k of BEAT_ORDER) {
      const len = s[k] || 0;
      seg[k] = [acc / total, (acc + len) / total];
      acc += len;
    }
    root.style.height = `${(total / 100) * vh + vh}px`;
    shopOpen.style.marginTop = `${-vh}px`;

    const view = viewOf(phone);
    const aspect = DOOR.aspect * view.w;
    const cw = Math.max(vw, vh * aspect);
    cover = { w: cw, h: cw / aspect };
    el.door.style.width = `${cover.w}px`;
    el.door.style.height = `${cover.h}px`;
    const plateW = cover.w / view.w;
    const plateLeft = -view.x * plateW;
    for (const img of [el.master, el.leaf]) {
      img.style.width = `${plateW}px`;
      img.style.height = `${cover.h}px`;
      img.style.left = `${plateLeft}px`;
    }
    const hingeX = DOOR.hinge.x * plateW;
    el.leaf.style.transformOrigin = `${hingeX}px ${cover.h / 2}px`;
    const ax = viewX(DOOR.aim.x, view);
    gapOff = { x: (ax - 0.5) * cover.w, y: (DOOR.aim.y - 0.5) * cover.h };
    const hwX = viewX(DOOR.hardwareAnchor.x, view) * cover.w;
    const hwY = DOOR.hardwareAnchor.y * cover.h;
    const hwS = (DOOR.hardwareAnchor.size / view.w) * cover.w;
    doorGeom = { hingeX, hwX, hwY, hwS, hingeDoorX: viewX(DOOR.hinge.x, view) * cover.w };
    Object.assign(el.hardware.style, {
      width: `${hwS}px`,
      height: `${hwS}px`,
      left: `${hwX - hwS / 2}px`,
      top: `${hwY - hwS / 2}px`,
    });
    const lockD = (DOOR.paintedLock.r * 2 / view.w) * cover.w;
    const lockX = viewX(DOOR.paintedLock.x, view) * cover.w;
    const lockY = DOOR.paintedLock.y * cover.h;
    Object.assign(el.paintedLock.style, {
      width: `${lockD}px`,
      height: `${lockD}px`,
      left: `${lockX - lockD / 2}px`,
      top: `${lockY - lockD / 2}px`,
    });
    const latchW = (DOOR.paintedLatch.w / view.w) * cover.w;
    const latchH = DOOR.paintedLatch.h * cover.h;
    const latchX = viewX(DOOR.paintedLatch.x, view) * cover.w;
    const latchY = DOOR.paintedLatch.y * cover.h;
    Object.assign(el.paintedLatch.style, {
      width: `${latchW}px`,
      height: `${latchH}px`,
      left: `${latchX - latchW / 2}px`,
      top: `${latchY - latchH / 2}px`,
    });

    if (rebuild) buildWorld();
    if (surface) dropSurface();
    if (plate) Object.assign(plate.node.style, { width: `${vw}px`, height: `${vh}px` });
    readScroll();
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

  function beatOf(p) {
    let id = BEAT_ORDER[0];
    for (const k of BEAT_ORDER) if (p + 1e-8 >= seg[k][0]) id = k;
    return p >= 0.999 ? BEAT_ORDER[BEAT_ORDER.length - 1] : id;
  }

  /* Door rushes forward into the room. Later beats hold. The hold settles, then stays. */
  function sequenceCamera(p, beat) {
    const leg = {
      door: ['door', 'object', 0.28, 1],
      object: ['object', 'object', 0, 1],
      line: ['line', 'line', 0, 1],
      scale: ['scale', 'scale', 0, 1],
      rupture: ['rupture', 'rupture', 0, 1],
      coexist: ['coexist', 'coexist', 0, 1],
      hold: ['coexist', 'hold', 0, 0.28],
      exit: ['hold', 'hold', 0, 1],
    }[beat];
    const [from, to, a, b] = leg;
    const u = smooth(range(range(p, ...seg[beat]), a, b));
    const A = CAM[from], B = CAM[to];
    return {
      s: lerp(A.s, B.s, u),
      ox: `${lerp(A.ox, B.ox, u).toFixed(2)}%`,
      oy: `${lerp(A.oy, B.oy, u).toFixed(2)}%`,
    };
  }

  function flightPose(u) {
    const lift = smooth(range(u, 0, 0.38));
    const lead = smooth(range(u, 0.38, 0.79));
    const fill = smooth(range(u, 0.79, 1));
    const z = lerp(lerp(lerp(2.4, 1.45, lift), 0.92, lead), 0.5, fill);
    const x = lerp(lerp(phone ? 0.08 : 0.18, 0.02, lead), 0, fill);
    const y = lerp(0.28, 0, lift) + (-0.02 * z * fill);
    return { x, y, z, lead, fill };
  }

  function hideFlight() {
    if (!el.hall) return;
    el.hall.style.visibility = 'hidden';
    el.flightObject.style.visibility = 'hidden';
  }

  function renderFlight(u, dt, fade) {
    if (!el.hall) return;
    const pose = flightPose(u);
    const reach = phone ? 0.62 : 0.72;
    const baseW = reach * vw * 0.5;
    const baseH = baseW * (459 / 444);
    const [sx, sy] = project(pose.x * vh, pose.y * vh, 0, 0, pose.z);
    el.hall.style.visibility = 'visible';
    if (el.hallPier) {
      el.hallPier.style.transform = `translate3d(${(-pose.x * vh * 0.35).toFixed(1)}px, ${(pose.y * -18).toFixed(1)}px, 0)`;
    }
    const node = el.flightObject;
    node.style.visibility = 'visible';
    node.style.width = `${baseW.toFixed(1)}px`;
    node.style.height = `${baseH.toFixed(1)}px`;
    node.style.transform = `translate3d(${(sx - baseW / 2).toFixed(2)}px, ${(sy - baseH / 2).toFixed(2)}px, 0) scale(${(1 / pose.z).toFixed(4)})`;
    const appear = u >= 0.999 ? 1 : smooth(range(u, 0.02, 0.16));
    node.style.opacity = (appear * fade).toFixed(3);
    const wingTarget = Math.sin(pose.lead * Math.PI) * 2.2 * (1 - pose.fill * 0.85);
    if (!dt) wing = wingTarget;
    else wing += (wingTarget - wing) * Math.min(1, dt * 1.4);
    wing = clamp(wing, -3, 3);
    el.knobMini.style.transform = `rotate(${wing.toFixed(2)}deg)`;
  }

  function hideFilm() {
    el.film.hidden = true;
    el.film.style.visibility = 'hidden';
    film.setActive(false);
  }

  function showFilmBox(opacity, transform) {
    el.film.hidden = false;
    el.film.style.visibility = 'visible';
    el.filmFrame.style.opacity = opacity;
    el.filmFrame.style.transform = transform;
  }

  function parkFilmFrame() {
    const frame = el.filmFrame;
    if (!frame) return;
    delete frame.dataset.dockState;
    frame.style.left = '0px';
    frame.style.top = '0px';
    frame.style.width = `${vw}px`;
    frame.style.height = `${vh}px`;
    frame.style.visibility = 'visible';
    frame.style.pointerEvents = 'none';
  }

  function render(p, t, dt) {
    const beat = beatOf(p);
    const td = range(p, ...seg.door);
    const tx = seg.commerce ? range(p, ...seg.commerce) : 0;
    root.dataset.act = beat;
    root.dataset.beat = beat;
    if (beat === 'door') delete root.dataset.transitionState;
    else root.dataset.transitionState = beat;

    /* Door camera only. The room behind it is the plate, not the sky. */
    const aim = smooth(range(td, 0.08, 0.7));
    const doorZ = doorDepth(td);
    const camZ = doorZ;
    const camX = gapOff.x * aim;
    const camY = gapOff.y * aim;
    if (el.sky) el.sky.style.visibility = 'hidden';

    /* ACT I — door */
    const dzDoor = 1 - doorZ;
    const doorVisible = beat === 'door' && dzDoor > 0.035;
    el.door.style.visibility = doorVisible ? 'visible' : 'hidden';
    const reduced = html.classList.contains('reduce-motion') || html.classList.contains('journey-static');
    const turn = leafTurnDegrees(td, reduced);
    const state = beat === 'door' ? doorStateAt(td) : 'hidden';
    el.door.dataset.doorState = state;
    if (doorGeom) {
      el.leaf.style.transform = `rotateY(${turn.toFixed(2)}deg)`;
      const { hwX, hwY, hwS, hingeDoorX } = doorGeom;
      const originX = hingeDoorX - (hwX - hwS / 2);
      const originY = cover.h / 2 - (hwY - hwS / 2);
      el.hardware.style.transformOrigin = `${originX.toFixed(1)}px ${originY.toFixed(1)}px`;
      const scrollTwist = 75 * smooth(range(td, 0.02, 0.15));
      const twist = turnOverride == null ? scrollTwist : turnOverride;
      el.hardware.style.transform = `rotateY(${turn.toFixed(2)}deg) rotate(${twist.toFixed(2)}deg)`;
      el.hardware.style.opacity = (beat === 'door' ? hardwareOpacity(td) : 0).toFixed(3);
      if (el.paintedLock) {
        const lockLeft = parseFloat(el.paintedLock.style.left) || 0;
        const lockTop = parseFloat(el.paintedLock.style.top) || 0;
        el.paintedLock.style.transformOrigin = `${(hingeDoorX - lockLeft).toFixed(1)}px ${(cover.h / 2 - lockTop).toFixed(1)}px`;
        el.paintedLock.style.transform = `rotateY(${turn.toFixed(2)}deg)`;
      }
    }
    if (doorVisible) {
      const s = 1 / dzDoor;
      const [sx, sy] = project(0, 0, camX, camY, dzDoor);
      el.door.style.transform = `translate3d(${(sx - cover.w / 2).toFixed(2)}px, ${(sy - cover.h / 2).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    }

    /* Hardware is the entry control only while the door is shut.
       It lives inside the door, so the camera scale carries it. */
    const knobActive = state === 'closed' && td < 0.08 && !html.classList.contains('journey-static');
    el.knobHit.hidden = !knobActive;
    if (knobActive && doorGeom) {
      const r = Math.max(22, doorGeom.hwS * 0.72);
      Object.assign(el.knobHit.style, {
        left: `${doorGeom.hwX - r}px`,
        top: `${doorGeom.hwY - r}px`,
        width: `${r * 2}px`,
        height: `${r * 2}px`,
      });
    }
    el.hint.style.opacity = (1 - smooth(range(td, 0.01, 0.07))).toFixed(3);
    el.hintTurn.style.transform = `rotate(${(-50 * smooth(range(td, 0, 0.06))).toFixed(1)}deg)`;
    el.hintTurn.style.transformOrigin = '14px 14px';

    /* Flight, match, film, commerce. The old proxy room stays out of the camera. */
    const reach = phone ? 0.62 : 0.72;
    if (el.filmFrame) el.filmFrame.style.setProperty('--match-w', `${(reach * 100).toFixed(2)}%`);
    if (beat === 'flight') {
      hideFilm();
      renderFlight(range(p, ...seg.flight), dt, 1);
    } else if (beat === 'match') {
      const tm = range(p, ...seg.match);
      const frameOpacity = smooth(range(tm, 0.08, 0.78));
      renderFlight(1, dt, 1 - smooth(range(tm, 0.45, 0.92)));
      parkFilmFrame();
      film.show('first');
      film.setActive(false);
      showFilmBox(frameOpacity.toFixed(3), `scale(${lerp(1.04, 1, smooth(tm)).toFixed(4)})`);
    } else if (beat === 'film') {
      hideFlight();
      const tf = range(p, ...seg.film);
      parkFilmFrame();
      if (film.config.status === 'ready') {
        film.show(film.video.readyState >= 2 ? 'video' : 'first');
        if (film.mode === 'scrub') film.scrub(tf);
        else film.setActive(true);
      } else {
        film.show(tf < 0.62 ? 'first' : 'last');
        film.setActive(false);
      }
      showFilmBox('1', 'none');
    } else if (beat === 'commerce') {
      hideFlight();
      film.show('last');
      film.setActive(false);
      showFilmBox(String(filmConfig.exit?.opacity ?? 1), 'none');
      renderExitDock(tx);
    } else {
      hideFlight();
      hideFilm();
      parkFilmFrame();
    }

    /* stage → shop: the navy ground ends where the shop floor has risen to.
       The stage stays up until the journey is finished; the dock hands off earlier. */
    const shopTop = tx > 0 ? shopOpen.getBoundingClientRect().top : vh;
    stage.style.setProperty('--ground-edge', `${clamp(shopTop, 0, vh).toFixed(1)}px`);
    stage.dataset.exitState = tx <= 0 ? 'film' : tx < 0.14 ? 'hold' : tx < 0.82 ? 'docking' : tx < 0.96 ? 'aligned' : 'handoff';
    shopOpen.dataset.dockReady = tx >= 0.96 ? 'true' : 'false';
    const done = p >= 0.999;
    stage.style.visibility = done ? 'hidden' : 'visible';
    /* A visible film punches through a hidden stage. Hide the slot itself. */
    if (done) {
      el.film.hidden = true;
      el.film.style.visibility = 'hidden';
      if (el.filmFrame) el.filmFrame.style.visibility = 'hidden';
    }
    setHeaderOver(!done && shopTop > 60);
    if (!seen && (beat !== 'door' || done)) markSeen();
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
     sheet, then parts on the arch — wall and return one piece, sky the
     other — about the arch's chord. Not a centre split. The navy slate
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
    /* a point on the plaster, so the place opens along the arch */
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
      renderArchitecture(arch, P, cam, worldFade * smooth(range(dz, ARCH_FOG.far, ARCH_FOG.farFull)), depthIndex);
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

  /* Stage-local rectangles. The frame is positioned inside the sticky stage,
     so the dock has to be measured from that same origin. */
  function rectInStage(node, origin) {
    if (!node || !origin) return null;
    const o = origin.getBoundingClientRect();
    const r = node.getBoundingClientRect();
    const nums = [o.left, o.top, o.width, o.height, r.left, r.top, r.width, r.height];
    if (!nums.every(Number.isFinite) || r.width < 1 || r.height < 1) return null;
    return { left: r.left - o.left, top: r.top - o.top, width: r.width, height: r.height };
  }

  function viewportRect() {
    const s = stage.getBoundingClientRect();
    if (!Number.isFinite(s.width) || !Number.isFinite(s.height) || s.width < 1 || s.height < 1) return null;
    return { left: 0, top: 0, width: s.width, height: s.height };
  }

  function lerpRect(a, b, t) {
    return {
      left: lerp(a.left, b.left, t),
      top: lerp(a.top, b.top, t),
      width: lerp(a.width, b.width, t),
      height: lerp(a.height, b.height, t),
    };
  }

  function applyRect(node, rect) {
    if (!rect || ![rect.left, rect.top, rect.width, rect.height].every(Number.isFinite)) return false;
    node.style.left = `${rect.left.toFixed(2)}px`;
    node.style.top = `${rect.top.toFixed(2)}px`;
    node.style.width = `${Math.max(0, rect.width).toFixed(2)}px`;
    node.style.height = `${Math.max(0, rect.height).toFixed(2)}px`;
    node.style.transform = 'none';
    return true;
  }

  function releaseExitFrame() {
    parkFilmFrame();
  }

  function prepareFilmExit() {
    film.show('last');
    film.setActive(false);
    if (film.mode === 'scrub') film.scrub(1);
  }

  /* The hold shrinks onto the shop dock. Scroll back runs the same curve. */
  function renderExitDock(tx, cam) {
    const frame = el.filmFrame;
    const exit = filmConfig.exit || {};
    const prepareAt = exit.prepareAt ?? 0.08;
    const pullbackStart = exit.pullbackStart ?? 0.14;
    const alignAt = exit.alignAt ?? 0.82;
    const handoffAt = exit.handoffAt ?? 0.96;
    const minW = exit.minimumFrame?.width ?? 24;
    const minH = exit.minimumFrame?.height ?? 24;

    frame.dataset.dockState = tx < prepareAt ? 'holding' : tx < handoffAt ? 'docking' : 'handoff';
    frame.style.pointerEvents = 'none';
    frame.style.opacity = String(exit.opacity ?? 1);
    frame.style.setProperty('--feather', '100%');

    const view = viewportRect();
    const dockR = rectInStage(dock, stage);
    const fitHold = (rect) => { if (rect && el.holdFit && cam) placeFit(el.holdFit, rect.width, rect.height, cam); };
    const holdFull = () => { if (view) { applyRect(frame, view); fitHold(view); } };

    if (frame.dataset.dockState === 'handoff') {
      frame.style.visibility = 'hidden';
      if (dockR) applyRect(frame, dockR);
      else holdFull();
      return;
    }

    frame.style.visibility = 'visible';
    if (!view) return;
    if (!dockR || tx < pullbackStart) {
      holdFull();
      return;
    }

    const k = inOut(smooth(range(tx, pullbackStart, alignAt)));
    const rect = lerpRect(view, dockR, k);
    rect.width = Math.max(minW, rect.width);
    rect.height = Math.max(minH, rect.height);
    if (!applyRect(frame, rect)) holdFull();
    else fitHold(rect);
  }

  function inspectExitDock() {
    const tx = seg?.commerce ? range(current, ...seg.commerce) : 0;
    const frameR = rectInStage(el.filmFrame, stage);
    const dockR = rectInStage(dock, stage);
    const delta = frameR && dockR ? {
      left: frameR.left - dockR.left,
      top: frameR.top - dockR.top,
      width: frameR.width - dockR.width,
      height: frameR.height - dockR.height,
    } : null;
    return {
      exitProgress: Number.isFinite(tx) ? tx : 0,
      stageState: stage.dataset.exitState || 'film',
      dockReady: shopOpen?.dataset.dockReady === 'true',
      filmLayer: tx > 0 ? (film?.layer || 'last') : (film?.layer || null),
      frame: frameR,
      dock: dockR,
      delta,
    };
  }

  function renderFilm(te, tf, tx, t) {
    const frame = el.filmFrame;
    if (!film.enabled) {
      el.film.style.visibility = 'hidden';
      releaseExitFrame();
      return;
    }
    /* push: during the entry the first frame is the plane in the world */
    if (te <= 0 || (plate && tf <= 0 && tx <= 0)) {
      el.film.style.visibility = 'hidden';
      releaseExitFrame();
      if (entryObject) entryObject.node.style.visibility = 'hidden';
      film.setActive(false);
      return;
    }
    el.film.style.visibility = 'visible';

    if (tx > 0) {
      renderExitDock(tx);
      return;
    }

    releaseExitFrame();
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

  /* the settled empty place, as one composed still under the door */
  function renderStill() {
    const still = document.createElement('div');
    still.className = 'journey__still';
    still.setAttribute('aria-hidden', 'true');
    if (el.seq) still.append(el.seq);
    el.scene.after(still);
    root.dataset.beat = 'hold';
    root.dataset.act = 'hold';
    placeFit(el.seqFit, vw, vh, { s: CAM.hold.s, ox: `${CAM.hold.ox}%`, oy: `${CAM.hold.oy}%` });
  }

  /* Closed door, same master. The leaf does not swing. */
  function placeStaticDoor() {
    el.door.dataset.doorState = 'closed';
    const anchorX = `${(DOOR.hardwareAnchor.x * 100).toFixed(2)}%`;
    const anchorY = `${(DOOR.hardwareAnchor.y * 100).toFixed(2)}%`;
    for (const img of [el.master, el.leaf]) {
      Object.assign(img.style, {
        left: '0px', top: '0px', width: '100%', height: '100%',
        objectFit: 'cover', objectPosition: `${anchorX} ${anchorY}`, transform: 'none',
      });
    }
    const sw = el.scene.clientWidth || vw;
    const sh = el.scene.clientHeight || vh;
    const imgW = el.master.naturalWidth || 2752;
    const imgH = el.master.naturalHeight || 1536;
    const scale = Math.max(sw / imgW, sh / imgH);
    const hw = imgW * DOOR.hardwareAnchor.size * scale;
    Object.assign(el.hardware.style, {
      left: anchorX, top: anchorY, width: `${hw}px`, height: `${hw}px`,
      transform: 'translate(-50%, -50%)', opacity: '1',
    });
    const lock = imgW * DOOR.paintedLock.r * 2 * scale;
    Object.assign(el.paintedLock.style, {
      left: `${(DOOR.paintedLock.x * 100).toFixed(2)}%`,
      top: `${(DOOR.paintedLock.y * 100).toFixed(2)}%`,
      width: `${lock}px`,
      height: `${lock}px`,
      transform: 'translate(-50%, -50%)',
    });
    const latchW = imgW * DOOR.paintedLatch.w * scale;
    const latchH = imgH * DOOR.paintedLatch.h * scale;
    const ox = (DOOR.hardwareAnchor.x) * sw;
    const oy = (DOOR.hardwareAnchor.y) * sh;
    Object.assign(el.paintedLatch.style, {
      left: `${ox + (DOOR.paintedLatch.x - DOOR.hardwareAnchor.x) * imgW * scale - latchW / 2}px`,
      top: `${oy + (DOOR.paintedLatch.y - DOOR.hardwareAnchor.y) * imgH * scale - latchH / 2}px`,
      width: `${latchW}px`,
      height: `${latchH}px`,
      transform: 'none',
    });
    el.leaf.style.transform = 'none';
  }

  function renderStaticJourney() {
    html.classList.add('journey-static');
    root.style.height = '';
    shopOpen.style.marginTop = '';
    setHeaderOver(false);
    placeStaticDoor();
    renderStill();
    el.film.hidden = false;
    el.film.style.visibility = 'visible';
    root.dataset.act = 'film';
    root.dataset.beat = 'film';
    film.show('first');
    film.setActive(false);
    stage.dataset.exitState = 'film';
    shopOpen.dataset.dockReady = 'false';
  }

  /* ---------- init ---------- */

  measure();
  if (product) document.querySelector('[data-dock-product]').innerHTML = product;

  if (html.classList.contains('reduce-motion')) {
    renderStaticJourney();
    const enterText = root.querySelector('[data-enter-text]');
    el.knobHit.addEventListener('click', playEntry);
    enterText?.addEventListener('click', playEntry);
    return {
      film,
      scrollToProgress,
      jump(p) {
        if (p >= 0.96) document.getElementById('shop')?.scrollIntoView({ behavior: 'auto', block: 'start' });
      },
      get progress() { return 0; },
      get segments() { return seg; },
      inspectExitDock,
      inspectDoor,
    };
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

  function land(p) {
    scrollToProgress(p, 'instant');
    readScroll();
    current = target;
    render(current, performance.now() / 1000, 0);
  }

  function playEntry() {
    if (entering) return;
    if (html.classList.contains('reduce-motion') || html.classList.contains('journey-static')) {
      markSeen();
      document.getElementById('shop')?.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    entering = true;
    const token = ++entryToken;
    const t0 = performance.now();
    const turnMs = 400;
    const openMs = 800;
    const dest = seg.door[0] + (seg.door[1] - seg.door[0]) * 0.5;
    function step(now) {
      if (token !== entryToken) return;
      const elapsed = now - t0;
      if (elapsed <= turnMs) {
        const u = elapsed / turnMs;
        turnOverride = 75 * (1 - (1 - u) ** 3);
        render(current, now / 1000, 0);
        requestAnimationFrame(step);
        return;
      }
      turnOverride = 75;
      const u = Math.min(1, (elapsed - turnMs) / openMs);
      land(dest * inOut(u));
      if (u < 1) requestAnimationFrame(step);
      else {
        turnOverride = null;
        entering = false;
      }
    }
    requestAnimationFrame(step);
  }
  el.knobHit.addEventListener('click', playEntry);
  const enterText = root.querySelector('[data-enter-text]');
  enterText?.addEventListener('click', playEntry);
  window.addEventListener('keydown', (e) => {
    const hit = document.activeElement === el.knobHit || document.activeElement === enterText;
    if (!hit) return;
    if (e.key !== ' ' && e.key !== 'Spacebar' && e.code !== 'Space' && e.key !== 'Enter') return;
    if (document.activeElement === enterText && (e.key === 'Enter' || e.key === ' ')) return;
    e.preventDefault();
    playEntry();
  }, true);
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
    entryToken += 1;
    entering = false;
    turnOverride = null;
    land(p);
  }

  function jumpToBeat(id) {
    const span = seg[id];
    if (!span) return;
    jump((span[0] + span[1]) / 2);
  }

  function inspectDoor() {
    const hw = getComputedStyle(el.hardware);
    return {
      state: el.door.dataset.doorState || null,
      master: el.master.getAttribute('src'),
      leaf: el.leaf.getAttribute('src'),
      hardware: el.hardware.getAttribute('src'),
      leafTransform: el.leaf.style.transform,
      hardwareTransform: el.hardware.style.transform,
      hardwareOpacity: el.hardware.style.opacity === '' ? hw.opacity : el.hardware.style.opacity,
      hardwareBackground: hw.backgroundImage,
    };
  }

  return {
    film,
    scrollToProgress,
    jump,
    jumpToBeat,
    get progress() { return current; },
    get segments() { return seg; },
    get beats() { return seg; },
    inspectExitDock,
    inspectDoor,
  };
}
