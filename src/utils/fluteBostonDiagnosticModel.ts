import * as THREE from 'three';

export interface FluteBostonDiagnosticBundle {
  root: THREE.Group;
  bodySizeMeters: { width: number; height: number; depth: number };
  anchors: {
    shoulderApexLocal: THREE.Vector3;
    handGripLocal: THREE.Vector3;
    torsoContactLocal: THREE.Vector3;
  };
  dispose: () => void;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function hash2D(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Generates multi-zone Black Croc embossed leather PBR maps (BaseColor, Normal, Roughness)
 * matching PabePabe Flute Boston's glazed belly tiles (center) transitioning into
 * smaller rounded flank scales (side gussets & corners).
 */
function createBlackCrocPbrTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const size = 512;
  const heightField = new Float32Array(size * size);

  // Build deterministic Voronoi / jittered brick croc heightfield cleanly mapped in UV (belly center u=0.5, flanks outer)
  for (let py = 0; py < size; py += 1) {
    const v = py / size; // 0..1
    for (let px = 0; px < size; px += 1) {
      const u = px / size; // 0..1
      // Center of each panel face (u ~ 0.25..0.75) carries wide horizontal belly plates;
      // outer side gussets (u < 0.22 or u > 0.78) transition smoothly into small rounded flank scales.
      const flankWeight = Math.max(
        1 - smoothstep(0.08, 0.28, u),
        smoothstep(0.72, 0.92, u)
      );

      // Belly grid vs Flank grid
      const bellyScaleX = 8.5;
      const bellyScaleY = 10.5;
      const flankScaleX = 18.0;
      const flankScaleY = 16.0;

      const gx = u * (bellyScaleX * (1 - flankWeight) + flankScaleX * flankWeight);
      const gy = v * (bellyScaleY * (1 - flankWeight) + flankScaleY * flankWeight);

      const cellX = Math.floor(gx);
      const cellY = Math.floor(gy);

      // Nearest + second-nearest distance for recessed scale grouting
      let d1 = 9;
      let d2 = 9;
      let bestSeed = 0;

      for (let oy = -1; oy <= 1; oy += 1) {
        for (let ox = -1; ox <= 1; ox += 1) {
          const cx = cellX + ox;
          const cy = cellY + oy;
          const stagger = (cy & 1) * 0.22;
          const jitterAmt = 0.16 + flankWeight * 0.22;
          const rx = cx + stagger + 0.5 + (hash2D(cx, cy) - 0.5) * jitterAmt;
          const ry = cy + 0.5 + (hash2D(cx + 19, cy + 43) - 0.5) * jitterAmt;
          const dx = (rx - gx) * (1 - flankWeight * 0.25);
          const dy = (ry - gy) * (1.14 - flankWeight * 0.12);
          const pNorm = 2.5 - flankWeight * 0.5;
          const dist = Math.pow(
            Math.pow(Math.abs(dx), pNorm) + Math.pow(Math.abs(dy), pNorm),
            1 / pNorm
          );
          if (dist < d1) {
            d2 = d1;
            d1 = dist;
            bestSeed = hash2D(cx * 3 + 7, cy * 5 + 11);
          } else if (dist < d2) {
            d2 = dist;
          }
        }
      }

      const seamDist = clamp(d2 - d1, 0, 1);
      // Soft pillowed dome per tile so grazing light catches subtle organic sheen without harsh stripes
      const ridge = smoothstep(0.02, 0.18, seamDist);
      const microPore = (hash2D(px * 0.7, py * 0.7) - 0.5) * 0.03;
      const tileTilt = (bestSeed - 0.5) * 0.04;
      heightField[py * size + px] = clamp(ridge * 0.85 + tileTilt + microPore, 0, 1);
    }
  }

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const colorCtx = colorCanvas.getContext('2d')!;
  const colorImg = colorCtx.createImageData(size, size);

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = size;
  normalCanvas.height = size;
  const normalCtx = normalCanvas.getContext('2d')!;
  const normalImg = normalCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(size, size);

  const strength = 1.05;
  const sampleH = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heightField[wy * size + wx];
  };

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const h = sampleH(x, y);
      const idx = (y * size + x) * 4;

      // Deep glazed obsidian leather albedo matching fluet-boston-1.jpg (crowns #15171b, seams #060709)
      const baseVal = Math.round(6 + h * 15);
      colorImg.data[idx] = baseVal;
      colorImg.data[idx + 1] = baseVal + 1;
      colorImg.data[idx + 2] = baseVal + 2;
      colorImg.data[idx + 3] = 255;

      // Glazed scale crowns (~0.28) vs matte stitched seams (~0.72)
      const roughByte = Math.round(clamp(0.72 - h * 0.44, 0.26, 0.76) * 255);
      roughImg.data[idx] = roughByte;
      roughImg.data[idx + 1] = roughByte;
      roughImg.data[idx + 2] = roughByte;
      roughImg.data[idx + 3] = 255;

      // Soft Sobel gradient -> OpenGL Tangent-space Normal
      const tl = sampleH(x - 1, y - 1);
      const l = sampleH(x - 1, y);
      const bl = sampleH(x - 1, y + 1);
      const tr = sampleH(x + 1, y - 1);
      const r = sampleH(x + 1, y);
      const br = sampleH(x + 1, y + 1);
      const t = sampleH(x, y - 1);
      const b = sampleH(x, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      let nx = -dX;
      let ny = -dY;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      normalImg.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normalImg.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normalImg.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normalImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  normalCtx.putImageData(normalImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.generateMipmaps = true;
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.anisotropy = maxAnisotropy;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.generateMipmaps = true;
  roughnessMap.minFilter = THREE.LinearMipmapLinearFilter;
  roughnessMap.magFilter = THREE.LinearFilter;
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function createBrushedChromeRoughnessMap(): THREE.Texture {
  const w = 128;
  const h = 64;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    const streak = Math.sin(y * 1.9) * 0.5 + Math.cos(y * 4.3) * 0.5;
    for (let x = 0; x < w; x += 1) {
      const micro = (hash2D(x * 0.25, y) - 0.5) * 0.08;
      const val = clamp(Math.round((0.24 + streak * 0.04 + micro) * 255), 42, 108);
      const o = (y * w + x) * 4;
      data[o] = val;
      data[o + 1] = val;
      data[o + 2] = val;
      data[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a smooth closed lofted Boston A-line tapered shell with curved upper lip and rounded base.
 * Real meters: base 0.24 m wide x 0.09 m deep; height 0.18 m; upper mouth pinches cleanly closed.
 * U coordinates map front panel (+Z) across u=0.15..0.85 so wide belly croc tiles sit centered on front & back.
 */
function createBostonTaperedShellGeometry(): THREE.BufferGeometry {
  const cols = 36;
  const rows = 16;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rows; r += 1) {
    const t = r / rows; // 0 = base, 1 = closed top lip
    const archCurve = Math.sin(clamp((t - 0.72) / 0.28, 0, 1) * Math.PI * 0.5);
    const halfW = 0.12 * (1 - 0.11 * Math.pow(t, 1.35) - 0.04 * archCurve);
    const bellyBoost = Math.sin(t * Math.PI) * 0.008;
    // Pinches naturally to ~0.048 m total thickness at closed top seam
    const halfD = 0.045 * (1 - 0.50 * Math.pow(t, 1.8)) + bellyBoost * (1 - t * 0.45);
    const y = t * 0.18;

    const rx = halfW * (0.16 + 0.1 * t);
    const rz = halfD * (0.28 + 0.12 * t);

    for (let c = 0; c <= cols; c += 1) {
      // Shift theta by -pi/2 so c=0 starts at right-rear seam & puts front center (+Z) at u=0.5 of front half!
      const frac = c / cols;
      const theta = frac * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const sx = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.42);
      const sz = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.52);

      const sideMask = Math.pow(Math.abs(cosT), 4);
      const upperFoldMask = smoothstep(0.55, 0.95, t);
      const pleatIndent = sideMask * upperFoldMask * 0.011;

      const x = sx * (halfW - pleatIndent) + (cosT > 0 ? -rx * 0.02 : rx * 0.02);
      const z = sz * (halfD - pleatIndent * 0.65) + (sinT > 0 ? -rz * 0.01 : rz * 0.01);
      const lipDome = t > 0.76 ? Math.cos(sx * Math.PI * 0.48) * 0.005 * ((t - 0.76) / 0.24) : 0;

      // Symmetric front/back panel U mapping: 0..1 on front face (+Z) and 0..1 on back face (-Z)
      const panelU = frac <= 0.5 ? frac * 2 : (frac - 0.5) * 2;
      positions.push(x, y + lipDome, z);
      uvs.push(panelU, t);
    }
  }

  const stride = cols + 1;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const a = r * stride + c;
      const b = a + 1;
      const cIdx = (r + 1) * stride + c;
      const d = cIdx + 1;
      // Outward CCW winding so normals face cleanly outward (+Z at front, +X at right, -Z at back, -X at left)
      indices.push(a, cIdx, d, a, d, b);
    }
  }

  // Bottom leather base cap (y = 0, normal pointing downward -Y)
  const baseCenterIdx = positions.length / 3;
  positions.push(0, 0.001, 0);
  uvs.push(0.5, 0.5);
  for (let c = 0; c < cols; c += 1) {
    indices.push(baseCenterIdx, c, c + 1);
  }

  // Top leather closure cap sealing the Boston mouth cleanly (normal pointing upward +Y)
  const topCenterIdx = positions.length / 3;
  const topRingStart = rows * stride;
  positions.push(0, 0.181, 0);
  uvs.push(0.5, 1.0);
  for (let c = 0; c < cols; c += 1) {
    indices.push(topCenterIdx, topRingStart + c + 1, topRingStart + c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an articulated, multi-part 3D diagnostic model of PabePabe Flute Boston — Black Croc
 * calibrated strictly to physical 24 x 18 x 9 cm body + 27 cm strap drop proportions (1 unit = 1 meter).
 *
 * NOTE: Marked `isDiagnosticPlaceholder = true` — built purely as an internal engineering rig
 * matching the exact scene graph contract of the future production GLB asset.
 */
export function buildFluteBostonDiagnosticModel(maxAnisotropy = 4): FluteBostonDiagnosticBundle {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const crocMaps = track(createBlackCrocPbrTextures(maxAnisotropy));
  const chromeRoughnessMap = track(createBrushedChromeRoughnessMap());

  const crocLeatherMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: crocMaps.map,
      normalMap: crocMaps.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: crocMaps.roughnessMap,
      roughness: 0.78,
      metalness: 0.0,
      clearcoat: 0.22,
      clearcoatRoughness: 0.34,
      envMapIntensity: 0.52,
      side: THREE.FrontSide,
    })
  );

  const smoothPipingLeatherMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d0e11,
      roughness: 0.36,
      metalness: 0.0,
      clearcoat: 0.18,
      clearcoatRoughness: 0.36,
      envMapIntensity: 0.55,
    })
  );

  const brushedChromeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xbcc4ce,
      metalness: 0.92,
      roughness: 0.28,
      roughnessMap: chromeRoughnessMap,
      envMapIntensity: 0.98,
    })
  );

  const darkToneHoleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x101215,
      metalness: 0.3,
      roughness: 0.76,
    })
  );

  const root = new THREE.Group();
  root.name = 'FluteBoston_DiagnosticRoot';
  root.userData.isDiagnosticPlaceholder = true;
  root.userData.skuHandle = 'fluet-boston';
  root.userData.variantName = 'Black Croc';

  // 1. Primary sculpted A-line trapezoid shell (24 x 18 x 9 cm)
  const shellGeo = track(createBostonTaperedShellGeometry());
  const shellMesh = new THREE.Mesh(shellGeo, crocLeatherMat);
  shellMesh.name = 'bag_body_outer';
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  root.add(shellMesh);

  // 2. Stitched perimeter base piping frame around bottom edge
  const baseLoopPts = [
    new THREE.Vector3(-0.118, 0.004, 0.042),
    new THREE.Vector3(0.118, 0.004, 0.042),
    new THREE.Vector3(0.121, 0.004, 0.0),
    new THREE.Vector3(0.118, 0.004, -0.042),
    new THREE.Vector3(-0.118, 0.004, -0.042),
    new THREE.Vector3(-0.121, 0.004, 0.0),
  ];
  const basePipeCurve = new THREE.CatmullRomCurve3(baseLoopPts, true, 'catmullrom', 0.25);
  const basePipeGeo = track(new THREE.TubeGeometry(basePipeCurve, 44, 0.0026, 8, true));
  const basePipeMesh = new THREE.Mesh(basePipeGeo, smoothPipingLeatherMat);
  basePipeMesh.name = 'base_piping_trim';
  basePipeMesh.castShadow = true;
  root.add(basePipeMesh);

  // 3. Subtle recessed silver top zip divider seam flush inside closed mouth
  const zipTrackGeo = track(new THREE.BoxGeometry(0.168, 0.0025, 0.0035));
  const zipTrackMesh = new THREE.Mesh(zipTrackGeo, brushedChromeMat);
  zipTrackMesh.name = 'interior_divider_zip';
  zipTrackMesh.position.set(0, 0.1815, 0);
  root.add(zipTrackMesh);

  // 4. Signature Brushed-Chrome Transverse Flute Bar mounted across upper front panel
  const fluteGroup = new THREE.Group();
  fluteGroup.name = 'flute_hardware_bar';
  fluteGroup.position.set(0, 0.132, 0.042);

  const barLength = 0.204; // ~20.4 cm across upper front
  const barRadius = 0.0056;
  const shaftGeo = track(new THREE.CylinderGeometry(barRadius, barRadius, barLength - 0.016, 20));
  shaftGeo.rotateZ(Math.PI * 0.5);
  const shaftMesh = new THREE.Mesh(shaftGeo, brushedChromeMat);
  shaftMesh.castShadow = true;
  fluteGroup.add(shaftMesh);

  // Left flared embouchure mouthpiece bell (viewer's left in fluet-boston-1.jpg)
  const bellPts = [
    new THREE.Vector2(barRadius * 0.85, 0.0),
    new THREE.Vector2(barRadius * 1.0, 0.004),
    new THREE.Vector2(barRadius * 1.12, 0.01),
    new THREE.Vector2(barRadius * 1.52, 0.015),
    new THREE.Vector2(barRadius * 1.0, 0.015),
  ];
  const leftBellGeo = track(new THREE.LatheGeometry(bellPts, 20));
  leftBellGeo.rotateZ(Math.PI * 0.5);
  const leftBellMesh = new THREE.Mesh(leftBellGeo, brushedChromeMat);
  leftBellMesh.position.set(-(barLength * 0.5 - 0.014), 0, 0);
  leftBellMesh.castShadow = true;
  fluteGroup.add(leftBellMesh);

  // Right stepped end-cap / whistle lip (viewer's right in fluet-boston-1.jpg)
  const rightCapGeo = track(new THREE.CylinderGeometry(barRadius * 1.24, barRadius * 1.05, 0.018, 20));
  rightCapGeo.rotateZ(Math.PI * 0.5);
  const rightCapMesh = new THREE.Mesh(rightCapGeo, brushedChromeMat);
  rightCapMesh.position.set(barLength * 0.5 - 0.009, 0, 0);
  rightCapMesh.castShadow = true;
  fluteGroup.add(rightCapMesh);

  // 6 tone holes along the front face of the flute shaft
  const toneHoleXOffsets = [-0.064, -0.044, -0.024, 0.006, 0.026, 0.046];
  const holeGeo = track(new THREE.CylinderGeometry(0.0021, 0.0021, 0.002, 12));
  holeGeo.rotateX(Math.PI * 0.5);
  for (const hx of toneHoleXOffsets) {
    const holeMesh = new THREE.Mesh(holeGeo, darkToneHoleMat);
    holeMesh.position.set(hx, 0, barRadius - 0.0004);
    fluteGroup.add(holeMesh);
  }
  root.add(fluteGroup);

  // 5. Left & right leather keeper loops holding the flute bar against the upper front wall
  const keeperGeo = track(new THREE.TorusGeometry(barRadius * 1.38, 0.0024, 8, 18));
  keeperGeo.rotateY(Math.PI * 0.5);
  for (const sideX of [-0.068, 0.068]) {
    const keeper = new THREE.Mesh(keeperGeo, smoothPipingLeatherMat);
    keeper.name = sideX < 0 ? 'flute_keeper_left' : 'flute_keeper_right';
    keeper.position.set(sideX, 0.133, 0.039);
    keeper.castShadow = true;
    root.add(keeper);
  }

  // 6. Twin tall fixed tubular leather shoulder straps (27 cm clear drop above body lip = y ~ 0.45 m)
  // Front strap anchors at (+Z) front mouth edge; rear strap anchors at (-Z) rear mouth edge
  const buildFixedShoulderStrap = (zBase: number, zApex: number, name: string) => {
    const pts = [
      new THREE.Vector3(-0.064, 0.165, zBase),
      new THREE.Vector3(-0.058, 0.255, zBase * 0.72),
      new THREE.Vector3(-0.042, 0.365, zApex),
      new THREE.Vector3(-0.018, 0.436, zApex),
      new THREE.Vector3(0.0, 0.450, zApex),
      new THREE.Vector3(0.018, 0.436, zApex),
      new THREE.Vector3(0.042, 0.365, zApex),
      new THREE.Vector3(0.058, 0.255, zBase * 0.72),
      new THREE.Vector3(0.064, 0.165, zBase),
    ];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
    const geo = track(new THREE.TubeGeometry(curve, 36, 0.0048, 10, false));
    const mesh = new THREE.Mesh(geo, smoothPipingLeatherMat);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  root.add(buildFixedShoulderStrap(0.024, 0.026, 'strap_front'));
  root.add(buildFixedShoulderStrap(-0.024, -0.026, 'strap_rear'));

  // 7. Standard Named Anchor Sockets (identical contract for production GLB)
  const shoulderApexLocal = new THREE.Vector3(0, 0.444, 0);
  const handGripLocal = new THREE.Vector3(0, 0.440, 0);
  const torsoContactLocal = new THREE.Vector3(0, 0.105, -0.044);

  const anchorShoulderNode = new THREE.Object3D();
  anchorShoulderNode.name = 'anchor_shoulder_apex';
  anchorShoulderNode.position.copy(shoulderApexLocal);
  root.add(anchorShoulderNode);

  const anchorHandNode = new THREE.Object3D();
  anchorHandNode.name = 'anchor_hand_grip';
  anchorHandNode.position.copy(handGripLocal);
  root.add(anchorHandNode);

  const anchorTorsoNode = new THREE.Object3D();
  anchorTorsoNode.name = 'anchor_torso_contact';
  anchorTorsoNode.position.copy(torsoContactLocal);
  root.add(anchorTorsoNode);

  return {
    root,
    bodySizeMeters: { width: 0.24, height: 0.18, depth: 0.09 },
    anchors: {
      shoulderApexLocal,
      handGripLocal,
      torsoContactLocal,
    },
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
