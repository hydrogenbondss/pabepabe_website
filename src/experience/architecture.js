/**
 * The dream architecture: one wall with an Art Nouveau edge, whose plaster
 * swells out into a seat for an object to rest in.
 *
 * All geometry is in world space (config.js) and is re-projected by the
 * journey camera every frame, so parallax, occlusion and the widening wall
 * return come from the camera alone. Surfaces are flat value steps between
 * navy and cream, shaded once by a single moon (LIGHT).
 */
const NAVY = [14, 27, 61];
/* the middle of the ramp is stone, not a straight navy/cream mix (which reads lilac) */
const STONE = [124, 125, 121];
const CREAM = [245, 239, 221];
const NS = 'http://www.w3.org/2000/svg';

/* world z units → vh, so light and shadow offsets can mix depth with x/y */
const Z_VH = 1.2;

/* unit vector towards the moon: upper left, a little in front of the wall */
const LIGHT = (() => {
  const v = [-0.72, -0.62, -0.3];
  const n = Math.hypot(...v);
  return v.map(c => c / n);
})();
/* where a ray from the moon travels: right, down, into the wall */
const RAY = LIGHT.map(c => -c);

export function tone(t) {
  const k = Math.min(1, Math.max(0, t));
  const [a, b, u] = k < 0.5 ? [NAVY, STONE, k * 2] : [STONE, CREAM, k * 2 - 1];
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * u)).join(',')})`;
}

/* value of a surface with normal n under the moon */
function shade(n, { ambient = 0.06, gain = 1.05 } = {}) {
  const d = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
  return ambient + gain * d ** 1.3;
}

function catmullRom(pts, steps = 10) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(k => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t
        + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function el(name, attrs = {}, parent) {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  parent?.append(n);
  return n;
}

const path = pts => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

/* how far the ledge's front stands out of the wall along its length (0…1):
   it swells out of the plaster and tapers back into it, off-centre */
function ledgeShape(u, peak, fullness) {
  const w = u ** (Math.log(0.5) / Math.log(peak));
  return Math.sin(Math.PI * w) ** fullness;
}

/* plaster: fine grain plus a slow mottle, drawn once in code and pinned to
   the wall so it travels with the surface, not the screen */
let plasterUrl;
function plaster() {
  if (plasterUrl) return plasterUrl;
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * s, y = rnd() * s, r = 18 + rnd() * 46;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    const light = rnd() > 0.5;
    grad.addColorStop(0, light ? 'rgba(245,239,221,.018)' : 'rgba(4,10,26,.026)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    for (const [ox, oy] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]]) {
      g.save(); g.translate(ox, oy); g.fillStyle = grad; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
    }
  }
  const img = g.getImageData(0, 0, s, s);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = rnd();
    if (n > 0.5) continue;
    const v = rnd() > 0.5 ? 255 : 0;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.max(img.data[i + 3], Math.round(n * 16));
  }
  g.putImageData(img, 0, 0);
  plasterUrl = c.toDataURL('image/png');
  return plasterUrl;
}

/**
 * @param layer  element that holds the world planes
 * @param spec   COMPOSITIONS[layout].architecture
 * @param rest   the object on the ledge: { src, x, halfWidth, height, z }
 */
export function buildArchitecture(layer, spec, rest) {
  const { wall, ledge } = spec;
  const uid = Math.random().toString(36).slice(2, 7);

  /* ---- wall: face, return (its thickness), the shadows that fall on it ---- */
  const wallSvg = el('svg', { class: 'arch arch--wall', 'aria-hidden': 'true' }, layer);
  const defs = el('defs', {}, wallSvg);
  const sil = el('filter', { id: `arch-sil-${uid}`, x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
  el('feFlood', { 'flood-color': tone(0.02) }, sil);
  el('feComposite', { in2: 'SourceAlpha', operator: 'in' }, sil);
  el('feGaussianBlur', { stdDeviation: '2.4' }, sil);
  const faceClip = el('clipPath', { id: `arch-face-${uid}` }, defs);
  const faceClipPath = el('path', {}, faceClip);
  /* the cast fades out as it comes down to the seat, instead of a cut line */
  const fade = el('linearGradient', { id: `arch-fade-${uid}`, gradientUnits: 'userSpaceOnUse', x1: '0', x2: '0' }, defs);
  el('stop', { offset: '0', 'stop-color': '#fff' }, fade);
  el('stop', { offset: '1', 'stop-color': '#000' }, fade);
  const above = el('mask', { id: `arch-above-${uid}`, maskUnits: 'userSpaceOnUse', x: '-20000', y: '-20000', width: '40000', height: '40000' }, defs);
  el('rect', { x: '-20000', y: '-20000', width: '40000', height: '40000', fill: `url(#arch-fade-${uid})` }, above);

  /* the return is split into runs of one flat value step each, so the light
     turning around the arch reads as a few planes, not a gradient */
  const edge = catmullRom(wall.edge, 10);
  const returns = [];
  const retGroup = el('g', {}, wallSvg);
  const STEP = 0.16;
  let run = null;
  for (let i = 0; i < edge.length - 1; i++) {
    const [ax, ay] = edge[i], [bx, by] = edge[i + 1];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    /* the wall lies to the right of travel; its return faces the other way */
    const n = [(by - ay) / len, -(bx - ax) / len, 0];
    const level = Math.round(shade(n, spec.returnTone) / STEP);
    if (!run || run.level !== level) {
      const fill = tone(level * STEP);
      run = { level, pts: [edge[i]], normals: [], node: el('path', { fill, stroke: fill, 'stroke-width': '1', 'stroke-linejoin': 'round' }, retGroup) };
      returns.push(run);
    }
    run.pts.push(edge[i + 1]);
    run.normals.push(n);
  }
  const grain = el('pattern', { id: `arch-grain-${uid}`, patternUnits: 'userSpaceOnUse', width: '256', height: '256' }, defs);
  el('image', { href: plaster(), width: '256', height: '256' }, grain);
  const faceTone = shade([0, 0, -1], spec.faceTone);
  const face = el('path', { fill: tone(faceTone) }, wallSvg);
  const onFace = el('g', { 'clip-path': `url(#arch-face-${uid})` }, wallSvg);
  el('rect', { x: '-20000', y: '-20000', width: '40000', height: '40000', fill: `url(#arch-grain-${uid})` }, onFace);
  const castGroup = el('g', { mask: `url(#arch-above-${uid})` }, onFace);
  const cast = el('image', { href: rest.src, preserveAspectRatio: 'none', filter: `url(#arch-sil-${uid})`, opacity: '.58' }, castGroup);

  /* ---- the swelling: the wall's own plaster bulging out into a seat.
     No front edge: its top rolls over a shoulder and curves back down into
     the face, tapering to nothing at both ends. ---- */
  const ledgeSvg = el('svg', { class: 'arch arch--ledge', 'aria-hidden': 'true' }, layer);
  const ldefs = el('defs', {}, ledgeSvg);
  const contactSoft = el('filter', { id: `arch-contact-${uid}`, x: '-30%', y: '-60%', width: '160%', height: '220%' }, ldefs);
  el('feGaussianBlur', { stdDeviation: '3.2' }, contactSoft);
  const contactTight = el('filter', { id: `arch-tight-${uid}`, x: '-30%', y: '-60%', width: '160%', height: '220%' }, ldefs);
  el('feGaussianBlur', { stdDeviation: '1.2' }, contactTight);
  const topClip = el('clipPath', { id: `arch-top-${uid}` }, ldefs);
  const topClipPath = el('path', {}, topClip);

  const N = 36;
  const front = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = ledge.from + (ledge.to - ledge.from) * u;
    const s = ledgeShape(u, ledge.peak, ledge.fullness);
    front.push([x, wall.z - ledge.depth * s, s]);
  }
  /* value steps just either side of the face, so it reads as the same plaster */
  const corbel = el('path', { fill: tone(faceTone - 0.025) }, ledgeSvg);
  const shoulder = el('path', { fill: tone(faceTone + 0.02) }, ledgeSvg);
  const top = el('path', { fill: tone(faceTone) }, ledgeSvg);
  const onTop = el('g', { 'clip-path': `url(#arch-top-${uid})` }, ledgeSvg);
  const band = el('path', { fill: tone(0.02), opacity: '.5', filter: `url(#arch-contact-${uid})` }, onTop);
  const contact = el('path', { fill: tone(0.04), opacity: '.5', filter: `url(#arch-contact-${uid})` }, onTop);
  const occlusion = el('path', { fill: tone(0.04), opacity: '.78', filter: `url(#arch-tight-${uid})` }, onTop);

  /* shadow geometry, fixed by the light: how far a point travels to reach the wall */
  const gap = (wall.z - rest.z) * Z_VH;
  const reach = gap / RAY[2];
  const castOff = [RAY[0] * reach, RAY[1] * reach];
  const foot = rest.halfWidth * 0.9;

  return {
    wall, ledge, rest, edge, returns, face, faceClipPath, fade, cast, castOff, foot, grain,
    front, corbel, shoulder, top, topClipPath, band, contact, occlusion,
    svgs: [wallSvg, ledgeSvg], wallSvg, ledgeSvg,
  };
}

/**
 * @param a      from buildArchitecture
 * @param P      (x, y, z) world → [sx, sy] screen, clamped in front of the camera
 * @param cam    { x, y, z } camera in world units (x/y in vh)
 * @param alpha  fog × world fade
 * @param zIndex dz → stacking order shared with the other world planes
 */
export function renderArchitecture(a, P, cam, alpha, zIndex) {
  const { wall, ledge, rest } = a;
  const dzBack = wall.z + wall.depth - cam.z;
  if (dzBack < 0.03 || alpha < 0.005) {
    a.wallSvg.style.visibility = a.ledgeSvg.style.visibility = 'hidden';
    return;
  }
  const dzWall = wall.z - cam.z;
  a.wallSvg.style.visibility = 'visible';
  a.wallSvg.style.opacity = alpha.toFixed(3);
  a.wallSvg.style.zIndex = zIndex(Math.max(dzWall, 0.001) + 0.002);

  /* return: a band between the edge on the face and the same edge further in */
  for (const r of a.returns) {
    /* a run is drawn if any of its segments faces the camera; the face covers the rest */
    const facing = r.normals.some((n, i) => n[0] * (cam.x - r.pts[i][0]) + n[1] * (cam.y - r.pts[i][1]) > 0);
    if (!facing) { r.node.style.display = 'none'; continue; }
    r.node.style.display = '';
    r.node.setAttribute('d', path([
      ...r.pts.map(([x, y]) => P(x, y, wall.z)),
      ...r.pts.slice().reverse().map(([x, y]) => P(x, y, wall.z + wall.depth)),
    ]));
  }
  const facePath = path([...a.edge, ...wall.close].map(([x, y]) => P(x, y, wall.z)));
  a.face.setAttribute('d', facePath);
  a.faceClipPath.setAttribute('d', facePath);
  const [ox, oy] = P(0, 0, wall.z);
  const g = 0.7 / Math.max(dzWall, 0.012);
  a.grain.setAttribute('patternTransform', `translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${g.toFixed(4)})`);

  /* the object's silhouette, cast onto the wall above the ledge */
  a.fade.setAttribute('y1', P(rest.x, ledge.y - 0.08, wall.z)[1].toFixed(1));
  a.fade.setAttribute('y2', P(rest.x, ledge.y, wall.z)[1].toFixed(1));
  const [cx0, cy0] = P(rest.x - rest.halfWidth + a.castOff[0], ledge.y - rest.height + a.castOff[1], wall.z);
  const [cx1, cy1] = P(rest.x + rest.halfWidth + a.castOff[0], ledge.y + a.castOff[1], wall.z);
  a.cast.setAttribute('x', cx0.toFixed(1));
  a.cast.setAttribute('y', cy0.toFixed(1));
  a.cast.setAttribute('width', Math.max(0, cx1 - cx0).toFixed(1));
  a.cast.setAttribute('height', Math.max(0, cy1 - cy0).toFixed(1));

  /* ---- ledge ---- */
  a.ledgeSvg.style.visibility = 'visible';
  a.ledgeSvg.style.opacity = alpha.toFixed(3);
  a.ledgeSvg.style.zIndex = zIndex(Math.max(dzWall - ledge.depth * 0.25, 0.001) + 0.001);
  const topPts = [...a.front.map(([x, z]) => P(x, ledge.y, z)), P(ledge.to, ledge.y, wall.z), P(ledge.from, ledge.y, wall.z)];
  const topPath = path(topPts);
  a.top.setAttribute('d', topPath);
  a.topClipPath.setAttribute('d', topPath);
  /* shoulder rolls over; the corbel curves back into the face below */
  const inset = (z, k) => z + (wall.z - z) * k;
  a.shoulder.setAttribute('d', path([
    ...a.front.map(([x, z]) => P(x, ledge.y, z)),
    ...a.front.slice().reverse().map(([x, z, s]) => P(x, ledge.y + ledge.shoulder * s, inset(z, 0.2))),
  ]));
  a.corbel.setAttribute('d', path([
    ...a.front.map(([x, z, s]) => P(x, ledge.y + ledge.shoulder * s, inset(z, 0.2))),
    ...a.front.slice().reverse().map(([x, , s]) => P(x, ledge.y + ledge.drop * s, wall.z)),
  ]));

  /* contact: occlusion where the base meets the ledge, soft ellipse, cast band */
  const zc = rest.z + rest.depth / 2;
  const ellipse = (rx, rz, dx = 0, dz = 0) => {
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const t = (i / 28) * Math.PI * 2;
      pts.push(P(rest.x + dx + Math.cos(t) * rx, ledge.y, zc + dz + Math.sin(t) * rz));
    }
    return path(pts);
  };
  /* centred on the front of the base, so half of each shows in front of it */
  a.contact.setAttribute('d', ellipse(a.foot * 1.06, rest.depth * 0.9, a.castOff[0] * 0.08, -rest.depth * 0.3));
  a.occlusion.setAttribute('d', ellipse(a.foot * 0.99, rest.depth * 0.34, 0, -rest.depth * 0.5));
  const bx = RAY[0] * ((wall.z - rest.z) * Z_VH) / RAY[2];
  a.band.setAttribute('d', path([
    P(rest.x - a.foot, ledge.y, rest.z), P(rest.x + a.foot, ledge.y, rest.z),
    P(rest.x + a.foot + bx, ledge.y, wall.z), P(rest.x - a.foot + bx, ledge.y, wall.z),
  ]));
}
