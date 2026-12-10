import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STACKED_AMBIGRAM_LOGO } from '../data/catalog';

export interface PedestalBakedSprites {
  saddleUrl: string;
  shaftUrl: string;
  collarUrl: string;
  baseUrl: string;
}

let cachedPromise: Promise<PedestalBakedSprites | null> | null = null;

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createBrushedMetalMap(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#dce3ea';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 1) {
    const wave = Math.sin(y * 0.42) * 14 + Math.cos(y * 0.13) * 8 + ((y * 29) % 19);
    const v = Math.max(156, Math.min(246, Math.round(202 + wave)));
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(0, y, 512, 1);
  }
  for (let i = 0; i < 640; i += 1) {
    const y = (i * 19.7) % 512;
    const x = (i * 83) % 512;
    const w = 60 + ((i * 41) % 210);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(64,76,92,0.14)';
    ctx.fillRect(x, y, w, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export async function createGlassTopTexture(): Promise<THREE.CanvasTexture> {
  const c = document.createElement('canvas');
  c.width = 760;
  c.height = 840;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, c.width, c.height);

  // Crisp honed architectural slate-limestone plinth surface with subtle hairline edge on white
  const bodyGrad = ctx.createLinearGradient(0, 0, c.width * 0.25, c.height);
  bodyGrad.addColorStop(0, 'rgba(228, 232, 238, 0.97)');
  bodyGrad.addColorStop(0.55, 'rgba(216, 222, 230, 0.96)');
  bodyGrad.addColorStop(1, 'rgba(202, 209, 220, 0.98)');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle architectural micro-grain
  let seed = 73913;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) | 0;
    return ((seed >>> 0) % 10000) / 10000;
  };
  for (let i = 0; i < 2400; i += 1) {
    const x = rand() * c.width;
    const y = rand() * c.height;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 255, 255, 0.22)' : 'rgba(17, 17, 17, 0.035)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Crisp subtle top bevel gleam
  const gleam = ctx.createRadialGradient(
    c.width * 0.5,
    c.height * 0.28,
    24,
    c.width * 0.5,
    c.height * 0.34,
    c.width * 0.65
  );
  gleam.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  gleam.addColorStop(0.6, 'rgba(255, 255, 255, 0.1)');
  gleam.addColorStop(1, 'rgba(220, 226, 234, 0)');
  ctx.fillStyle = gleam;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle defined edge hairline around mineral plate
  ctx.strokeStyle = 'rgba(17, 17, 17, 0.14)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, c.width - 4, c.height - 4);

  // Crisp debossed navy PabePabe® mark near front bevel
  await new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const targetW = 200;
      const targetH = Math.round((img.height / Math.max(1, img.width)) * targetW);
      const x = Math.round((c.width - targetW) / 2);
      const y = 560;

      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(img, x, y, targetW, targetH);
      ctx.restore();
      resolve();
    };
    img.onerror = () => resolve();
    img.src = STACKED_AMBIGRAM_LOGO;
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

async function bakeSpritesInternal(): Promise<PedestalBakedSprites | null> {
  if (typeof document === 'undefined') return null;

  const isSoftwareGl = detectSoftwareWebGL();
  let renderer: THREE.WebGLRenderer | null = null;
  let pmrem: THREE.PMREMGenerator | null = null;

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);

    pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const brushedMap = createBrushedMetalMap();
    const glassTopTex = await createGlassTopTexture();

    const makeStudioLights = (scene: THREE.Scene) => {
      scene.environment = envTex;
      const hemi = new THREE.HemisphereLight(0xfafcff, 0x7b899b, 1.05);
      scene.add(hemi);
      const key = new THREE.DirectionalLight(0xfffaf2, 2.05);
      key.position.set(2.4, 4.4, 3.6);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xd9e6f6, 1.35);
      rim.position.set(-3.2, 2.4, -2.5);
      scene.add(rim);
      const topStrip = new THREE.DirectionalLight(0xffffff, 1.45);
      topStrip.position.set(0.1, 5.2, 0.9);
      scene.add(topStrip);
    };

    const brushedSteelMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#cad3dd'),
      metalness: 0.92,
      roughness: 0.22,
      roughnessMap: brushedMap,
      bumpMap: brushedMap,
      bumpScale: 0.008,
      anisotropy: 0.85,
      clearcoat: 0.2,
    });

    // Matte satin bead-blasted aluminum D-cap facing forward inside strap arch
    const dCapFaceMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c2c9d2'),
      metalness: 0.34,
      roughness: 0.58,
    });

    const satinDarkRimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6a7685'),
      metalness: 0.8,
      roughness: 0.34,
    });

    // 1. TIGHT-FRAMED BRUSHED STEEL SEMI-CYLINDER SADDLE (fills ~88% of sprite!)
    const saddleW = 440;
    const saddleH = 260;
    renderer.setSize(saddleW, saddleH, false);
    const saddleScene = new THREE.Scene();
    makeStudioLights(saddleScene);
    const saddleCam = new THREE.PerspectiveCamera(18, saddleW / saddleH, 0.1, 30);
    saddleCam.position.set(0, 0.34, 3.55);
    saddleCam.lookAt(0, 0.26, 0);

    const saddleGroup = new THREE.Group();
    const archGeo = new THREE.CylinderGeometry(0.68, 0.68, 1.56, 64, 1, false, 0, Math.PI);
    archGeo.rotateZ(Math.PI / 2);
    archGeo.rotateY(Math.PI / 2);
    const archMesh = new THREE.Mesh(archGeo, brushedSteelMat);
    archMesh.position.set(0, 0.02, -0.35);
    saddleGroup.add(archMesh);

    const underGeo = new THREE.BoxGeometry(1.36, 0.055, 1.56);
    const underMesh = new THREE.Mesh(underGeo, satinDarkRimMat);
    underMesh.position.set(0, -0.008, -0.35);
    saddleGroup.add(underMesh);

    const dCapGeo = new THREE.CircleGeometry(0.655, 60, 0, Math.PI);
    const dCapMesh = new THREE.Mesh(dCapGeo, dCapFaceMat);
    dCapMesh.position.set(0, 0.02, 0.434);
    saddleGroup.add(dCapMesh);

    const capRimGeo = new THREE.TorusGeometry(0.665, 0.018, 12, 54, Math.PI);
    const capRim = new THREE.Mesh(capRimGeo, brushedSteelMat);
    capRim.position.set(0, 0.02, 0.43);
    saddleGroup.add(capRim);

    const stemNeckGeo = new THREE.BoxGeometry(0.14, 0.24, 0.14);
    const stemNeck = new THREE.Mesh(stemNeckGeo, brushedSteelMat);
    stemNeck.position.set(0, -0.13, 0.04);
    saddleGroup.add(stemNeck);

    saddleScene.add(saddleGroup);
    renderer.render(saddleScene, saddleCam);
    const saddleUrl = renderer.domElement.toDataURL('image/png');

    archGeo.dispose();
    underGeo.dispose();
    dCapGeo.dispose();
    capRimGeo.dispose();
    stemNeckGeo.dispose();

    // 2. FULL-WIDTH BRUSHED STEEL SQUARE POST (fills ~80% of 100px width, zero faint blurry sliver!)
    const shaftW = 100;
    const shaftH = 300;
    renderer.setSize(shaftW, shaftH, false);
    const shaftScene = new THREE.Scene();
    makeStudioLights(shaftScene);
    const shaftCam = new THREE.PerspectiveCamera(20, shaftW / shaftH, 0.1, 20);
    shaftCam.position.set(0.18, 0, 2.05);
    shaftCam.lookAt(0, 0, 0);

    const rodGeo = new THREE.BoxGeometry(0.18, 1.25, 0.18);
    const rodMesh = new THREE.Mesh(rodGeo, brushedSteelMat);
    shaftScene.add(rodMesh);
    renderer.render(shaftScene, shaftCam);
    const shaftUrl = renderer.domElement.toDataURL('image/png');
    rodGeo.dispose();

    // 3. CRISP TELESCOPIC COLLAR + RIGHT THUMBSCREW
    const colW = 180;
    const colH = 180;
    renderer.setSize(colW, colH, false);
    const colScene = new THREE.Scene();
    makeStudioLights(colScene);
    const colCam = new THREE.PerspectiveCamera(20, 1, 0.1, 20);
    colCam.position.set(0.24, 0.14, 1.68);
    colCam.lookAt(0.06, 0, 0);

    const colGroup = new THREE.Group();
    const outerColGeo = new THREE.BoxGeometry(0.19, 0.48, 0.19);
    const outerCol = new THREE.Mesh(outerColGeo, brushedSteelMat);
    colGroup.add(outerCol);

    const collarLipGeo = new THREE.BoxGeometry(0.225, 0.056, 0.225);
    const collarLip = new THREE.Mesh(collarLipGeo, satinDarkRimMat);
    collarLip.position.set(0, 0.22, 0);
    colGroup.add(collarLip);

    const screwStemGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.14, 18);
    screwStemGeo.rotateZ(Math.PI / 2);
    const screwStem = new THREE.Mesh(screwStemGeo, satinDarkRimMat);
    screwStem.position.set(0.15, 0.08, 0);
    colGroup.add(screwStem);

    const knobGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.11, 32);
    knobGeo.rotateZ(Math.PI / 2);
    const knob = new THREE.Mesh(knobGeo, brushedSteelMat);
    knob.position.set(0.24, 0.08, 0);
    colGroup.add(knob);

    colScene.add(colGroup);
    renderer.render(colScene, colCam);
    const collarUrl = renderer.domElement.toDataURL('image/png');

    outerColGeo.dispose();
    collarLipGeo.dispose();
    screwStemGeo.dispose();
    knobGeo.dispose();

    // 4. TIGHT-FRAMED LOW-IRON SEA-GREEN TEMPERED GLASS BASE (~85% fill width)
    const baseW = 640;
    const baseH = 290;
    renderer.setSize(baseW, baseH, false);
    renderer.toneMappingExposure = 1.04;
    const baseScene = new THREE.Scene();
    baseScene.environment = envTex;
    baseScene.add(new THREE.HemisphereLight(0xe4f7f5, 0x0b1629, 0.96));
    const baseKey = new THREE.DirectionalLight(0xf8fffd, 1.45);
    baseKey.position.set(1.8, 3.2, 3.4);
    baseScene.add(baseKey);
    const baseRim = new THREE.DirectionalLight(0xc2eae5, 0.96);
    baseRim.position.set(-2.5, 2.0, -2.0);
    baseScene.add(baseRim);

    const baseCam = new THREE.PerspectiveCamera(20, baseW / baseH, 0.1, 30);
    baseCam.position.set(0, 1.82, 3.25);
    baseCam.lookAt(0, -0.02, 0.05);

    const slabW = 2.12;
    const slabD = 2.04;
    const rad = 0.07;
    const slabShape = new THREE.Shape();
    slabShape.moveTo(-slabW / 2 + rad, -slabD / 2);
    slabShape.lineTo(slabW / 2 - rad, -slabD / 2);
    slabShape.quadraticCurveTo(slabW / 2, -slabD / 2, slabW / 2, -slabD / 2 + rad);
    slabShape.lineTo(slabW / 2, slabD / 2 - rad);
    slabShape.quadraticCurveTo(slabW / 2, slabD / 2, slabW / 2 - rad, slabD / 2);
    slabShape.lineTo(-slabW / 2 + rad, slabD / 2);
    slabShape.quadraticCurveTo(-slabW / 2, slabD / 2, -slabW / 2, slabD / 2 - rad);
    slabShape.lineTo(-slabW / 2, -slabD / 2 + rad);
    slabShape.quadraticCurveTo(-slabW / 2, -slabD / 2, -slabW / 2 + rad, -slabD / 2);

    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.15,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.024,
      bevelSegments: 4,
    });
    slabGeo.rotateX(Math.PI / 2);
    slabGeo.center();

    const glassEdgeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#7ebcb4'),
      roughness: 0.1,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
    });
    const slabMesh = new THREE.Mesh(slabGeo, glassEdgeMat);
    baseScene.add(slabMesh);

    const topPlaneGeo = new THREE.PlaneGeometry(slabW - 0.02, slabD - 0.02);
    topPlaneGeo.rotateX(-Math.PI / 2);
    const topPlaneMat = new THREE.MeshBasicMaterial({
      map: glassTopTex,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
    });
    const topPlane = new THREE.Mesh(topPlaneGeo, topPlaneMat);
    topPlane.position.y = 0.098;
    baseScene.add(topPlane);

    const socketGeo = new THREE.BoxGeometry(0.18, 0.05, 0.18);
    const socketMesh = new THREE.Mesh(socketGeo, brushedSteelMat);
    socketMesh.position.set(0, 0.105, -0.44);
    baseScene.add(socketMesh);

    renderer.render(baseScene, baseCam);
    const baseUrl = renderer.domElement.toDataURL('image/png');

    slabGeo.dispose();
    topPlaneGeo.dispose();
    socketGeo.dispose();
    brushedSteelMat.dispose();
    dCapFaceMat.dispose();
    satinDarkRimMat.dispose();
    glassEdgeMat.dispose();
    topPlaneMat.dispose();
    brushedMap.dispose();
    glassTopTex.dispose();
    envTex.dispose();

    return { saddleUrl, shaftUrl, collarUrl, baseUrl };
  } catch {
    return null;
  } finally {
    pmrem?.dispose();
    renderer?.dispose();
  }
}

export function getBakedPedestalSprites(): Promise<PedestalBakedSprites | null> {
  if (!cachedPromise) {
    cachedPromise = bakeSpritesInternal();
  }
  return cachedPromise;
}
