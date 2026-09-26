/**
 * The dream architecture: one Art Nouveau arch that is a fragment of a larger
 * passage — a lit pier, a floor under it, and a darker plane of the same
 * building set back through the opening. The night stays beyond that.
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

/* x of a polyline where it crosses a horizontal, or the nearest sample */
function xAtY(pts, y) {
  let best = pts[0][0], bestD = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const y0 = pts[i][1], y1 = pts[i + 1][1];
    const d = Math.abs(y0 - y);
    if (d < bestD) { bestD = d; best = pts[i][0]; }
    if ((y - y0) * (y - y1) <= 0 && y0 !== y1) {
      const t = (y - y0) / (y1 - y0);
      return pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t;
    }
  }
  return best;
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
 * @param rest   the object standing on the floor: { x, halfWidth, height, z }
 */
export function buildArchitecture(layer, spec, rest) {
  const { wall, floor, recess } = spec;
  const uid = Math.random().toString(36).slice(2, 7);

  /* ---- wall: face and the return (its thickness) ---- */
  const wallSvg = el('svg', { class: 'arch arch--wall', 'aria-hidden': 'true' }, layer);
  const defs = el('defs', {}, wallSvg);
  const faceClip = el('clipPath', { id: `arch-face-${uid}` }, defs);
  const faceClipPath = el('path', {}, faceClip);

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

  /* where the pier meets the ground: the opening is everything to the left */
  const joinX = xAtY(edge, floor.y);

  /* ---- recess: the far side of the passage, set back and kept in shadow.
     No curve of its own. Its return is the only bright edge, so it reads as
     depth beside the pier rather than a second wall across the view. ---- */
  const recessSvg = el('svg', { class: 'arch arch--recess', 'aria-hidden': 'true' }, layer);
  const rdefs = el('defs', {}, recessSvg);
  const recessClip = el('clipPath', { id: `arch-recess-${uid}` }, rdefs);
  const recessClipPath = el('path', {}, recessClip);
  const recessGrain = el('pattern', { id: `arch-rgrain-${uid}`, patternUnits: 'userSpaceOnUse', width: '256', height: '256' }, rdefs);
  el('image', { href: plaster(), width: '256', height: '256' }, recessGrain);
  const recessEdge = catmullRom(recess.edge, 8);
  const recessFaceTone = shade([0, 0, -1], { ambient: 0.045, gain: 0.2 });
  /* one return, one value — a stepped run reads as a broken edge */
  const recessReturn = el('path', { fill: tone(recessFaceTone + 0.14) }, recessSvg);
  const recessFace = el('path', { fill: tone(recessFaceTone) }, recessSvg);
  const onRecess = el('g', { 'clip-path': `url(#arch-recess-${uid})` }, recessSvg);
  el('rect', { x: '-20000', y: '-20000', width: '40000', height: '40000', fill: `url(#arch-rgrain-${uid})`, opacity: '0.7' }, onRecess);

  /* ---- floor: the threshold plane the camera stands on. It runs from just
     in front of the lens to the pier, and continues through the opening to
     the recess. Not a shelf. ---- */
  const floorSvg = el('svg', { class: 'arch arch--floor', 'aria-hidden': 'true' }, layer);
  const fdefs = el('defs', {}, floorSvg);
  const floorSoft = el('filter', { id: `arch-floor-${uid}`, x: '-40%', y: '-80%', width: '180%', height: '260%' }, fdefs);
  el('feGaussianBlur', { stdDeviation: '2.6' }, floorSoft);
  const floorTight = el('filter', { id: `arch-foot-${uid}`, x: '-40%', y: '-80%', width: '180%', height: '260%' }, fdefs);
  el('feGaussianBlur', { stdDeviation: '1.1' }, floorTight);
  const floorClip = el('clipPath', { id: `arch-floorclip-${uid}` }, fdefs);
  const floorClipPath = el('path', {}, floorClip);
  const floorGrain = el('pattern', { id: `arch-fgrain-${uid}`, patternUnits: 'userSpaceOnUse', width: '256', height: '256' }, fdefs);
  el('image', { href: plaster(), width: '256', height: '256' }, floorGrain);
  /* a little darker than the lit pier, so the ground recedes */
  const floorFill = tone(Math.max(0.16, faceTone - 0.1));
  const ground = el('path', { fill: floorFill }, floorSvg);
  const deep = el('path', { fill: floorFill }, floorSvg);
  const onFloor = el('g', { 'clip-path': `url(#arch-floorclip-${uid})` }, floorSvg);
  el('rect', { x: '-20000', y: '-20000', width: '40000', height: '40000', fill: `url(#arch-fgrain-${uid})` }, onFloor);
  const join = el('path', { fill: tone(0.05), opacity: '0.55' }, floorSvg);
  const foot = rest.halfWidth * 0.92;
  const contact = el('path', { fill: tone(0.04), opacity: '0.55', filter: `url(#arch-floor-${uid})` }, floorSvg);
  const occlusion = el('path', { fill: tone(0.03), opacity: '0.8', filter: `url(#arch-foot-${uid})` }, floorSvg);

  return {
    wall, floor, recess, rest, edge, returns, face, faceClipPath, grain, joinX,
    recessSvg, recessFace, recessReturn, recessClipPath, recessGrain, recessEdge,
    floorSvg, ground, deep, floorClipPath, floorGrain, join, contact, occlusion, foot,
    svgs: [recessSvg, wallSvg, floorSvg], wallSvg,
  };
}

/**
 * @param a      from buildArchitecture
 * @param P      (x, y, z) world → [sx, sy] screen, clamped in front of the camera
 * @param cam    { x, y, z } camera in world units (x/y in vh)
 * @param alpha  fog × world fade
 * @param zIndex dz → stacking order shared with the other world planes
 */
export function renderArchitecture(a, P, cam, alpha, zIndex, restAlpha = 0) {
  const { wall, floor, recess, rest } = a;
  const dzBack = wall.z + wall.depth - cam.z;
  const hide = () => { for (const svg of a.svgs) svg.style.visibility = 'hidden'; };
  if (dzBack < 0.03 || alpha < 0.005) { hide(); return; }
  const dzWall = wall.z - cam.z;
  const show = (svg, dz, bias = 0) => {
    svg.style.visibility = 'visible';
    svg.style.opacity = alpha.toFixed(3);
    svg.style.zIndex = zIndex(Math.max(dz, 0.001) + bias);
  };

  /* the far side of the passage, behind the night opening */
  const dzRecess = recess.z - cam.z;
  show(a.recessSvg, dzRecess, 0.004);
  a.recessReturn.setAttribute('d', path([
    ...a.recessEdge.map(([x, y]) => P(x, y, recess.z)),
    ...a.recessEdge.slice().reverse().map(([x, y]) => P(x, y, recess.z + recess.depth)),
  ]));
  const recessPath = path([...a.recessEdge, ...recess.close].map(([x, y]) => P(x, y, recess.z)));
  a.recessFace.setAttribute('d', recessPath);
  a.recessClipPath.setAttribute('d', recessPath);
  const [rx, ry] = P(0, 0, recess.z);
  const rg = 0.5 / Math.max(dzRecess, 0.012);
  a.recessGrain.setAttribute('patternTransform', `translate(${rx.toFixed(1)} ${ry.toFixed(1)}) scale(${rg.toFixed(4)})`);

  /* pier */
  show(a.wallSvg, dzWall, 0.002);
  for (const r of a.returns) {
    const facing = r.normals.some((n, i) => n[0] * (cam.x - r.pts[i][0]) + n[1] * (cam.y - r.pts[i][1]) > 0);
    if (!facing) { r.node.style.display = 'none'; continue; }
    r.node.style.display = '';
    r.node.setAttribute('d', path([
      ...r.pts.map(([x, y]) => P(x, y, wall.z)),
      ...r.pts.slice().reverse().map(([x, y]) => P(x, y, wall.z + wall.depth)),
    ]));
  }
  const wallPath = path([...a.edge, ...wall.close].map(([x, y]) => P(x, y, wall.z)));
  a.face.setAttribute('d', wallPath);
  a.faceClipPath.setAttribute('d', wallPath);
  const [ox, oy] = P(0, 0, wall.z);
  const g = 0.7 / Math.max(dzWall, 0.012);
  a.grain.setAttribute('patternTransform', `translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${g.toFixed(4)})`);

  /* ground: near edge stays just in front of the camera so the plane reads
     underfoot; the far edge is the pier. The deep half continues through the
     opening only, so it never paints over the pier. */
  const nearZ = Math.min(wall.z - 0.04, cam.z + 0.18);
  const quad = (x0, x1, z0, z1) => path([
    P(x0, floor.y, z0), P(x1, floor.y, z0), P(x1, floor.y, z1), P(x0, floor.y, z1),
  ]);
  const groundPath = quad(floor.x0, floor.x1, nearZ, wall.z);
  const deepPath = quad(floor.x0, a.joinX, wall.z, recess.z);
  a.ground.setAttribute('d', groundPath);
  a.deep.setAttribute('d', deepPath);
  a.floorClipPath.setAttribute('d', `${groundPath} ${deepPath}`);
  a.join.setAttribute('d', '');
  const [fx, fy] = P(0, floor.y, wall.z);
  const fg = 0.62 / Math.max(dzWall, 0.012);
  a.floorGrain.setAttribute('patternTransform', `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) scale(${fg.toFixed(4)})`);
  /* just in front of the pier, behind whatever stands on it */
  show(a.floorSvg, dzWall - 0.02, 0.001);

  const ellipse = (rx, rz, dx, dz) => {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * Math.PI * 2;
      pts.push(P(rest.x + dx + Math.cos(t) * rx, floor.y, rest.z + dz + Math.sin(t) * rz));
    }
    return path(pts);
  };
  /* moon is upper left: the contact stretches away from it, along the floor */
  const castX = RAY[0] * a.foot * 0.45;
  const castZ = Math.abs(RAY[2]) * 0.03;
  const shown = restAlpha > 0.03;
  a.contact.setAttribute('d', shown ? ellipse(a.foot * 1.25, 0.05, castX, castZ) : '');
  a.occlusion.setAttribute('d', shown ? ellipse(a.foot * 0.95, 0.022, 0, -0.01) : '');
  a.contact.setAttribute('opacity', (0.5 * restAlpha).toFixed(3));
  a.occlusion.setAttribute('opacity', (0.78 * restAlpha).toFixed(3));
}
