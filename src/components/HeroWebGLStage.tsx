import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { getHeroSpecForProduct } from '../data/catalog';
import { ProductItem } from '../types/store';
import { removeStudioWhiteBackdrop } from '../utils/cutoutFilter';
import {
  createBrushedMetalMap,
  createGlassTopTexture,
  detectSoftwareWebGL,
} from '../utils/pedestalBaker';

export interface HeroPedestalMetrics {
  product: ProductItem;
  bagWidthPx: number;
  bagHeightPx: number;
  standHeightPx: number;
  hangX: number;
  topTrimFrac: number;
  saddleOffsetPx: number;
  heroImageUrl: string;
  variantColorName: string;
  targetVariantId: string | undefined;
  modelImageUrl: string | undefined;
}

export function computeHeroPedestalMetrics(product: ProductItem): HeroPedestalMetrics {
  const curated = getHeroSpecForProduct(product.handle);
  const modelFrame = product.images.find((img) => img.kind === 'model');

  if (curated) {
    const bagHeightPx = Math.round(curated.displayWidthPx * curated.aspect);
    const targetVariant =
      product.variants.find(
        (v) => v.colorName.toLowerCase() === curated.variantColorName.toLowerCase()
      ) ?? product.variants[0];
    return {
      product,
      bagWidthPx: curated.displayWidthPx,
      bagHeightPx,
      standHeightPx: curated.standHeightPx ?? Math.max(475, bagHeightPx + 245),
      hangX: curated.hangX,
      topTrimFrac: curated.topTrimFrac ?? 0,
      saddleOffsetPx: curated.saddleOffsetPx ?? 3,
      heroImageUrl: curated.heroImageUrl,
      variantColorName: targetVariant?.colorName ?? curated.variantColorName,
      targetVariantId: targetVariant?.id,
      modelImageUrl: modelFrame?.url,
    };
  }

  const aspect = product.cutoutAspect ?? 1.18;
  let bagWidthPx = Math.max(148, Math.min(250, 96 + product.widthCm * 3.6));
  let bagHeightPx = Math.round(bagWidthPx * aspect);
  if (bagHeightPx > 310) {
    const ratio = 310 / bagHeightPx;
    bagHeightPx = 310;
    bagWidthPx = Math.round(bagWidthPx * ratio);
  }
  return {
    product,
    bagWidthPx: Math.round(bagWidthPx),
    bagHeightPx,
    standHeightPx: bagHeightPx + 275,
    hangX: product.hangXPercent ?? 50,
    topTrimFrac: 0,
    saddleOffsetPx: 3,
    heroImageUrl: product.cutoutUrl || product.images[0]?.url || '',
    variantColorName: product.variants[0]?.colorName ?? 'Black',
    targetVariantId: product.variants[0]?.id,
    modelImageUrl: modelFrame?.url,
  };
}

const PX_TO_WORLD = 0.0084;
const PEDESTAL_SPACING = 2.18;

// Pre-allocated scratch helpers outside render loops (zero per-frame GC)
const _projTop = new THREE.Vector3();
const _projBot = new THREE.Vector3();
const _projSide = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();

function createFloorShadowDiscTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(96, 96, 8, 96, 96, 94);
  grad.addColorStop(0, 'rgba(17, 17, 17, 0.16)');
  grad.addColorStop(0.48, 'rgba(17, 17, 17, 0.06)');
  grad.addColorStop(1, 'rgba(17, 17, 17, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 192, 192);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface PedestalRig {
  handle: string;
  baseX: number;
  standH: number;
  bagW: number;
  bagH: number;
  hangOffsetX: number;
  hangY: number;
  hasModelSwap: boolean;
  root: THREE.Group;
  bagPivot: THREE.Group;
  bagShadowMesh: THREE.Mesh;
  bagPlaneMat: THREE.MeshBasicMaterial;
  hitMesh: THREE.Mesh;
  liftCurrent: number;
  tiltCurrent: number;
  opacityCurrent: number;
  entryProgress: number;
  textureReady: boolean;
}

interface HeroWebGLStageProps {
  products: ProductItem[];
  scrollSignalRef: React.MutableRefObject<number>;
  stageRevealed?: boolean;
  onTexturesProgress?: (loaded: number, total: number) => void;
  onSlideAvailability?: (canLeft: boolean, canRight: boolean) => void;
  onHoverChange?: (hoveredIdx: number | null) => void;
  onInspectProduct: (product: ProductItem, variantId?: string) => void;
}

export function HeroWebGLStage({
  products,
  scrollSignalRef,
  stageRevealed = true,
  onTexturesProgress,
  onSlideAvailability,
  onHoverChange,
  onInspectProduct,
}: HeroWebGLStageProps) {
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const hitContainerRef = useRef<HTMLDivElement | null>(null);
  const labelContainerRef = useRef<HTMLDivElement | null>(null);
  const hitRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const didDragRef = useRef<boolean>(false);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const hoveredIdxRef = useRef<number | null>(null);
  const pickingUpRef = useRef<string | null>(null);
  const stageRevealedRef = useRef<boolean>(stageRevealed);
  const revealStartMsRef = useRef<number | null>(stageRevealed ? performance.now() : null);
  const onInspectRef = useRef(onInspectProduct);
  const onSlideAvailRef = useRef(onSlideAvailability);
  const onTexturesProgressRef = useRef(onTexturesProgress);
  const onHoverChangeRef = useRef(onHoverChange);

  useEffect(() => {
    onInspectRef.current = onInspectProduct;
  }, [onInspectProduct]);

  useEffect(() => {
    onSlideAvailRef.current = onSlideAvailability;
  }, [onSlideAvailability]);

  useEffect(() => {
    onTexturesProgressRef.current = onTexturesProgress;
  }, [onTexturesProgress]);

  useEffect(() => {
    onHoverChangeRef.current = onHoverChange;
  }, [onHoverChange]);

  useEffect(() => {
    onHoverChangeRef.current?.(hoveredIdx);
  }, [hoveredIdx]);

  const metricsList = useMemo(
    () => products.map((p) => computeHeroPedestalMetrics(p)),
    [products]
  );
  const metricsRef = useRef(metricsList);
  metricsRef.current = metricsList;

  const requestRenderRef = useRef<(() => void) | null>(null);
  const scrollTargetRef = useRef<number>(0);
  const scrollLimitsRef = useRef<{ min: number; max: number }>({ min: 0, max: 0 });
  const pickTimerRef = useRef<number | null>(null);

  const triggerPickUp = (idx: number) => {
    const item = metricsRef.current[idx];
    if (!item) return;
    if (pickTimerRef.current !== null) window.clearTimeout(pickTimerRef.current);
    pickingUpRef.current = item.product.handle;
    requestRenderRef.current?.();
    pickTimerRef.current = window.setTimeout(() => {
      pickingUpRef.current = null;
      onInspectRef.current(item.product, item.targetVariantId);
    }, 200);
  };

  const nudgeScrollRef = useRef<((deltaX: number) => void) | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (scrollSignalRef.current !== 0) {
        const delta = scrollSignalRef.current;
        scrollSignalRef.current = 0;
        nudgeScrollRef.current?.(delta);
      }
    }, 16);
    return () => window.clearInterval(interval);
  }, [scrollSignalRef]);

  useEffect(() => {
    stageRevealedRef.current = stageRevealed;
    if (stageRevealed) {
      if (revealStartMsRef.current === null) {
        revealStartMsRef.current = performance.now();
      }
      requestRenderRef.current?.();
    }
  }, [stageRevealed]);

  useEffect(() => {
    return () => {
      if (pickTimerRef.current !== null) window.clearTimeout(pickTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    const wrapper = stageWrapperRef.current ?? host;
    if (!host || !wrapper) return;

    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;
    const isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(320, host.clientWidth);
    const height = Math.max(340, host.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#FFFFFF');
    scene.fog = new THREE.Fog('#FFFFFF', 16, 28);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Lighting strictly tuned for stainless steel pedestals & tempered glass (bags use true-color unlit photography)
    const hemi = new THREE.HemisphereLight(0xf6f9fc, 0x5c687a, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffdf9, 1.45);
    keyLight.position.set(4.5, 7.6, 5.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4e2f4, 0.95);
    rimLight.position.set(-4.8, 3.8, -4.2);
    scene.add(rimLight);

    // Pure white seamless gallery floor matching #FFFFFF page canvas
    const floorGeo = new THREE.PlaneGeometry(54, 24);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#FFFFFF'),
      toneMapped: false,
      fog: false,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = 0;
    scene.add(floorMesh);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 45);
    const updateCameraBounds = (w: number, h: number, currentMetricsCount: number) => {
      const aspect = w / Math.max(1, h);
      const camZ = aspect < 1.15 ? 9.6 : aspect < 1.75 ? 9.2 : 8.5;
      camera.fov = 35;
      camera.aspect = aspect;
      camera.position.z = camZ;
      camera.updateProjectionMatrix();

      const halfH = camZ * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const halfW = halfH * aspect;
      const totalSpan = Math.max(0, (currentMetricsCount - 1) * PEDESTAL_SPACING);
      const margin =
        aspect < 1.15
          ? 0
          : halfW >= totalSpan * 0.5 + 1.35
            ? totalSpan * 0.5
            : Math.min(totalSpan * 0.5, Math.max(0.45, halfW - 1.35));
      const minX = margin;
      const maxX = Math.max(minX, totalSpan - margin);
      scrollLimitsRef.current = { min: minX, max: maxX };
      scrollTargetRef.current = THREE.MathUtils.clamp(scrollTargetRef.current, minX, maxX);
      return { minX, maxX, camZ };
    };

    const initialBounds = updateCameraBounds(width, height, metricsRef.current.length);
    let camScrollCurrent = initialBounds.minX;
    scrollTargetRef.current = initialBounds.minX;
    camera.position.set(camScrollCurrent, 2.18, initialBounds.camZ);
    camera.lookAt(camScrollCurrent, 2.04, 0);

    // Shared PBR pedestal materials & procedural textures
    const brushedMap = createBrushedMetalMap();
    const shadowDiscTex = createFloorShadowDiscTexture();
    const disposedTextures: THREE.Texture[] = [brushedMap, shadowDiscTex];
    const disposedGeos: THREE.BufferGeometry[] = [floorGeo];
    const disposedMats: THREE.Material[] = [floorMat];

    // Architectural brushed dark-stainless steel & crisp slate mineral plinth
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#566171'),
      metalness: 0.86,
      roughness: 0.34,
      roughnessMap: brushedMap,
      bumpMap: brushedMap,
      bumpScale: 0.006,
      anisotropy: 0.85,
      clearcoat: 0.16,
    });
    const dCapMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#505B6B'),
      metalness: 0.58,
      roughness: 0.42,
    });
    const darkRimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#343E4D'),
      metalness: 0.8,
      roughness: 0.36,
    });
    const glassEdgeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#8C96A5'),
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
      transparent: true,
      opacity: 0.96,
      depthWrite: true,
    });
    const baseShadowMat = new THREE.MeshBasicMaterial({
      map: shadowDiscTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    disposedMats.push(steelMat, dCapMat, darkRimMat, glassEdgeMat, baseShadowMat);

    // Whisper-slim honed architectural stone/glass plinth + slender steel gallery stem
    const slabW = 1.08;
    const slabD = 0.92;
    const slabRad = 0.015;
    const slabShape = new THREE.Shape();
    slabShape.moveTo(-slabW / 2 + slabRad, -slabD / 2);
    slabShape.lineTo(slabW / 2 - slabRad, -slabD / 2);
    slabShape.quadraticCurveTo(slabW / 2, -slabD / 2, slabW / 2, -slabD / 2 + slabRad);
    slabShape.lineTo(slabW / 2, slabD / 2 - slabRad);
    slabShape.quadraticCurveTo(slabW / 2, slabD / 2, slabW / 2 - slabRad, slabD / 2);
    slabShape.lineTo(-slabW / 2 + slabRad, slabD / 2);
    slabShape.quadraticCurveTo(-slabW / 2, slabD / 2, -slabW / 2, slabD / 2 - slabRad);
    slabShape.lineTo(-slabW / 2, -slabD / 2 + slabRad);
    slabShape.quadraticCurveTo(-slabW / 2, -slabD / 2, -slabW / 2 + slabRad, -slabD / 2);

    const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
    slabGeo.rotateX(Math.PI / 2);
    slabGeo.center();

    const slabShadowGeo = new THREE.PlaneGeometry(1.36, 1.02);
    slabShadowGeo.rotateX(-Math.PI / 2);

    const topDecalGeo = new THREE.PlaneGeometry(slabW - 0.014, slabD - 0.014);
    topDecalGeo.rotateX(-Math.PI / 2);

    const socketGeo = new THREE.BoxGeometry(0.092, 0.022, 0.092);
    // Compact machined collar sitting quietly near base socket so nothing floats below small silhouettes
    const collarGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.048, 24);
    const screwStemGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.026, 12);
    screwStemGeo.rotateZ(Math.PI / 2);
    const screwKnobGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.016, 20);
    screwKnobGeo.rotateZ(Math.PI / 2);

    // Compact curved top D-saddle nestled cleanly behind strap apex
    const archGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.11, 40, 1, false, 0, Math.PI);
    archGeo.rotateZ(Math.PI / 2);
    archGeo.rotateY(Math.PI / 2);
    const archUnderGeo = new THREE.BoxGeometry(0.106, 0.008, 0.11);
    const dCapGeo = new THREE.CircleGeometry(0.054, 36, 0, Math.PI);
    const hitGeo = new THREE.BoxGeometry(2.1, 5.8, 0.6);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    disposedGeos.push(
      slabGeo,
      slabShadowGeo,
      topDecalGeo,
      socketGeo,
      collarGeo,
      screwStemGeo,
      screwKnobGeo,
      archGeo,
      archUnderGeo,
      dCapGeo,
      hitGeo
    );
    disposedMats.push(hitMat);

    const topDecalMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      toneMapped: false,
    });
    disposedMats.push(topDecalMat);

    const items = metricsRef.current;
    const totalAssetsToLoad = 1 + items.filter((item) => Boolean(item.heroImageUrl)).length;
    let loadedAssetsCount = 0;
    const bumpAssetLoaded = () => {
      loadedAssetsCount += 1;
      onTexturesProgressRef.current?.(loadedAssetsCount, totalAssetsToLoad);
    };
    onTexturesProgressRef.current?.(0, totalAssetsToLoad);

    createGlassTopTexture()
      .then((tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        topDecalMat.map = tex;
        topDecalMat.needsUpdate = true;
        disposedTextures.push(tex);
        bumpAssetLoaded();
        requestRender();
      })
      .catch(() => {
        if (!disposed) bumpAssetLoaded();
      });

    // Build all 6 showroom pedestals
    const rigs: PedestalRig[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    items.forEach((item, idx) => {
      const baseX = idx * PEDESTAL_SPACING;
      const bagW = item.bagWidthPx * PX_TO_WORLD;
      const bagH = item.bagHeightPx * PX_TO_WORLD;
      const standH = item.standHeightPx * PX_TO_WORLD;
      const hangOffsetX = ((item.hangX - 50) / 100) * bagW;
      const hangY = standH - 0.015;

      const root = new THREE.Group();
      root.position.set(baseX, 0, 0);
      scene.add(root);

      const baseShadow = new THREE.Mesh(slabShadowGeo, baseShadowMat);
      baseShadow.position.set(0, 0.002, 0.14);
      root.add(baseShadow);

      const glassSlab = new THREE.Mesh(slabGeo, glassEdgeMat);
      glassSlab.position.set(0, 0.022, 0.14);
      glassSlab.renderOrder = 2;
      root.add(glassSlab);

      const glassDecal = new THREE.Mesh(topDecalGeo, topDecalMat);
      glassDecal.position.set(0, 0.044, 0.14);
      glassDecal.renderOrder = 3;
      root.add(glassDecal);

      // Slender architectural brushed stainless fixture behind hanging bags
      const socket = new THREE.Mesh(socketGeo, steelMat);
      socket.position.set(0, 0.052, -0.055);
      root.add(socket);

      // Anchor height collar strictly in the lower third so zero dark parts float directly under short bags
      const lowerH = Math.max(0.14, Math.min(0.24, (hangY - bagH) * 0.42));
      const saddleScale = Math.max(0.76, Math.min(1.02, bagW * 0.48));
      // Keep upper steel post ending cleanly below top saddle center so no rod pokes above small handles
      const saddleCenterY = hangY - 0.036;
      const upperH = Math.max(0.35, saddleCenterY - 0.058 - lowerH);

      const lowerGeo = new THREE.BoxGeometry(0.038, lowerH, 0.038);
      const upperGeo = new THREE.BoxGeometry(0.026, upperH, 0.026);
      disposedGeos.push(lowerGeo, upperGeo);

      const lowerPole = new THREE.Mesh(lowerGeo, steelMat);
      lowerPole.position.set(0, 0.058 + lowerH * 0.5, -0.055);
      root.add(lowerPole);

      const collar = new THREE.Mesh(collarGeo, darkRimMat);
      collar.position.set(0, 0.058 + lowerH, -0.055);
      root.add(collar);

      const stem = new THREE.Mesh(screwStemGeo, darkRimMat);
      stem.position.set(0.022, 0.058 + lowerH + 0.006, -0.055);
      root.add(stem);

      const knob = new THREE.Mesh(screwKnobGeo, steelMat);
      knob.position.set(0.036, 0.058 + lowerH + 0.006, -0.055);
      root.add(knob);

      const upperPole = new THREE.Mesh(upperGeo, steelMat);
      upperPole.position.set(0, 0.058 + lowerH + upperH * 0.5, -0.055);
      root.add(upperPole);

      // Compact top saddle cradled cleanly directly under strap arch
      const saddleGroup = new THREE.Group();
      saddleGroup.position.set(0, saddleCenterY, 0.012);
      saddleGroup.scale.set(saddleScale, saddleScale, saddleScale);
      const arch = new THREE.Mesh(archGeo, steelMat);
      saddleGroup.add(arch);
      const archUnder = new THREE.Mesh(archUnderGeo, darkRimMat);
      archUnder.position.set(0, -0.002, 0);
      saddleGroup.add(archUnder);
      const dCap = new THREE.Mesh(dCapGeo, dCapMat);
      dCap.position.set(0, 0, 0.056);
      saddleGroup.add(dCap);
      root.add(saddleGroup);

      // Soft contact shadow directly under hanging bag on floor
      const bagFloorShadowGeo = new THREE.PlaneGeometry(bagW * 0.88, 0.36);
      bagFloorShadowGeo.rotateX(-Math.PI / 2);
      const bagFloorShadowMat = new THREE.MeshBasicMaterial({
        map: shadowDiscTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.36,
      });
      disposedGeos.push(bagFloorShadowGeo);
      disposedMats.push(bagFloorShadowMat);
      const bagShadowMesh = new THREE.Mesh(bagFloorShadowGeo, bagFloorShadowMat);
      bagShadowMesh.position.set(0, 0.004, 0.09);
      root.add(bagShadowMesh);

      // Unlit toneMapped:false texture material keeps exact studio leather hues & aligns visual top apex to hangY
      const bagPivot = new THREE.Group();
      bagPivot.position.set(0, hangY, 0.055);
      root.add(bagPivot);

      const bagPlaneGeo = new THREE.PlaneGeometry(bagW, bagH);
      disposedGeos.push(bagPlaneGeo);

      const bagPlaneMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ffffff'),
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        toneMapped: false,
      });
      disposedMats.push(bagPlaneMat);

      const topTrimWorld = (item.topTrimFrac ?? 0) * bagH;
      const bagMesh = new THREE.Mesh(bagPlaneGeo, bagPlaneMat);
      bagMesh.position.set(-hangOffsetX, -bagH * 0.5 + topTrimWorld, 0);
      bagPivot.add(bagMesh);

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.set(0, standH * 0.5, 0.05);
      hitMesh.userData.pedestalIdx = idx;
      hitMesh.layers.set(1);
      root.add(hitMesh);
      hitMeshes.push(hitMesh);

      const rigEntry: PedestalRig = {
        handle: item.product.handle,
        baseX,
        standH,
        bagW,
        bagH,
        hangOffsetX,
        hangY,
        hasModelSwap: Boolean(item.modelImageUrl),
        root,
        bagPivot,
        bagShadowMesh,
        bagPlaneMat,
        hitMesh,
        liftCurrent: 0,
        tiltCurrent: 0,
        opacityCurrent: 1,
        entryProgress: 0,
        textureReady: !item.heroImageUrl,
      };
      rigs.push(rigEntry);

      if (item.heroImageUrl) {
        removeStudioWhiteBackdrop(item.heroImageUrl)
          .then((cleanDataUrl) => {
            if (disposed) return;
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              if (disposed) return;
              const tex = new THREE.Texture(img);
              tex.colorSpace = THREE.SRGBColorSpace;
              tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
              tex.needsUpdate = true;
              bagPlaneMat.map = tex;
              bagPlaneMat.needsUpdate = true;
              rigEntry.textureReady = true;
              disposedTextures.push(tex);
              bumpAssetLoaded();
              requestRender();
            };
            img.onerror = () => {
              if (!disposed) {
                rigEntry.textureReady = true;
                bumpAssetLoaded();
                requestRender();
              }
            };
            img.src = cleanDataUrl;
          })
          .catch(() => {
            if (!disposed) {
              rigEntry.textureReady = true;
              bumpAssetLoaded();
              requestRender();
            }
          });
      }
    });

    // Interaction state (drag slide + raycast hover, zero sideways camera drift when hovering a bag)
    let mouseNormX = 0;
    let mouseNormY = 0;
    let lastScrollX = camScrollCurrent;
    let prevSlideAvail = { left: false, right: metricsRef.current.length > 1 };
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let lastRaycastMs = 0;

    const syncDomOverlays = (hostW: number, hostH: number) => {
      let maxSlabFrontY = 0;

      rigs.forEach((rig, idx) => {
        _projTop.set(rig.baseX, rig.standH, 0.05).project(camera);
        _projBot.set(rig.baseX, 0, 0.60).project(camera);
        _projSide.set(rig.baseX + rig.bagW * 0.5, rig.standH * 0.5, 0.05).project(camera);

        const screenX = ((_projTop.x + 1) * 0.5) * hostW;
        const topY = ((-_projTop.y + 1) * 0.5) * hostH;
        const botY = ((-_projBot.y + 1) * 0.5) * hostH;
        if (botY > maxSlabFrontY) maxSlabFrontY = botY;

        const sideX = ((_projSide.x + 1) * 0.5) * hostW;
        const boxW = Math.max(132, Math.abs(sideX - screenX) * 2.02);
        const boxH = Math.max(190, botY - topY + 12);

        const hitEl = hitRefs.current[idx];
        const visibleInView = screenX > 16 && screenX < hostW - 16;
        if (hitEl) {
          hitEl.style.width = `${Math.round(boxW)}px`;
          hitEl.style.height = `${Math.round(boxH)}px`;
          hitEl.style.transform = `translate3d(${(screenX - boxW * 0.5).toFixed(1)}px, ${Math.max(
            6,
            topY - 10
          ).toFixed(1)}px, 0)`;
          hitEl.style.pointerEvents = visibleInView ? 'auto' : 'none';
          hitEl.style.opacity = visibleInView ? '1' : '0';
        }

        const labelEl = labelRefs.current[idx];
        if (labelEl) {
          const safeInset = hostW < 520 ? 48 : 66;
          const labelVisible = screenX > safeInset && screenX < hostW - safeInset;
          labelEl.style.transform = `translate3d(${screenX.toFixed(1)}px, 0, 0) translateX(-50%)`;
          labelEl.style.opacity = labelVisible ? '1' : '0';
          labelEl.style.pointerEvents = labelVisible ? 'auto' : 'none';
        }
      });

      const anchoredLabelTop = Math.max(240, Math.round(maxSlabFrontY + 18));
      if (labelContainerRef.current) {
        labelContainerRef.current.style.top = `${anchoredLabelTop}px`;
      }
      if (hitContainerRef.current) {
        hitContainerRef.current.style.height = `${anchoredLabelTop}px`;
      }
    };

    let renderBusy = false;
    let renderDirty = false;
    let lastTs = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min(0.08, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;

        const targetScroll = THREE.MathUtils.clamp(
          scrollTargetRef.current,
          scrollLimitsRef.current.min,
          scrollLimitsRef.current.max
        );
        camScrollCurrent = THREE.MathUtils.damp(camScrollCurrent, targetScroll, 9.5, dt);
        const scrollVel = (camScrollCurrent - lastScrollX) / Math.max(0.001, dt);
        lastScrollX = camScrollCurrent;

        camera.position.x = camScrollCurrent;
        camera.position.y = 2.18;
        camera.lookAt(camScrollCurrent, 2.04, 0);

        const canLeft = camScrollCurrent > scrollLimitsRef.current.min + 0.08;
        const canRight = camScrollCurrent < scrollLimitsRef.current.max - 0.08;
        if (canLeft !== prevSlideAvail.left || canRight !== prevSlideAvail.right) {
          prevSlideAvail = { left: canLeft, right: canRight };
          onSlideAvailRef.current?.(canLeft, canRight);
        }

        let anyMoving = Math.abs(targetScroll - camScrollCurrent) > 0.002;
        const slideSwingTarget = THREE.MathUtils.clamp(-scrollVel * 0.016, -0.085, 0.085);

        const revealElapsedMs =
          stageRevealedRef.current && revealStartMsRef.current !== null
            ? Math.max(0, now - revealStartMsRef.current)
            : 0;

        rigs.forEach((rig, idx) => {
          const isPick = pickingUpRef.current === rig.handle;
          const isHover = hoveredIdxRef.current === idx;

          // Bags stay visible immediately once texture is decoded — never render empty stands!
          const entryReady = stageRevealedRef.current && revealElapsedMs >= idx * 65 && rig.textureReady;
          const entryGoal = entryReady ? 1 : 0;
          rig.entryProgress = THREE.MathUtils.damp(rig.entryProgress, entryGoal, 9.5, dt);
          const entryDropOffset = rig.textureReady ? (1 - rig.entryProgress) * 0.08 : 0;
          const entrySwayOffset = rig.textureReady
            ? (1 - rig.entryProgress) * (idx % 2 === 0 ? 0.016 : -0.016)
            : 0;

          const liftGoal = (isPick ? 0.28 : isHover ? 0.06 : 0) + entryDropOffset;
          const tiltGoal = (isPick ? -0.02 : slideSwingTarget) + entrySwayOffset;
          const opacityGoal = rig.textureReady ? 1 : 0;
          const targetScale = isHover && !isPick ? 1.028 : 1;

          rig.liftCurrent = THREE.MathUtils.damp(rig.liftCurrent, liftGoal, 11, dt);
          rig.tiltCurrent = THREE.MathUtils.damp(rig.tiltCurrent, tiltGoal, 10, dt);
          rig.opacityCurrent = THREE.MathUtils.damp(rig.opacityCurrent, opacityGoal, 15, dt);

          rig.bagPivot.position.y = rig.hangY + rig.liftCurrent;
          rig.bagPivot.rotation.z = rig.tiltCurrent;
          const nextScale = THREE.MathUtils.damp(rig.bagPivot.scale.x, targetScale, 12, dt);
          rig.bagPivot.scale.set(nextScale, nextScale, 1);
          rig.bagPlaneMat.opacity = rig.opacityCurrent;

          const shadowMat = rig.bagShadowMesh.material as THREE.MeshBasicMaterial;
          shadowMat.opacity = THREE.MathUtils.clamp(
            0.34 * rig.opacityCurrent - rig.liftCurrent * 0.65,
            0.06,
            0.36
          );

          if (
            Math.abs(entryGoal - rig.entryProgress) > 0.005 ||
            Math.abs(liftGoal - rig.liftCurrent) > 0.002 ||
            Math.abs(tiltGoal - rig.tiltCurrent) > 0.002 ||
            Math.abs(opacityGoal - rig.opacityCurrent) > 0.01 ||
            Math.abs(targetScale - nextScale) > 0.002
          ) {
            anyMoving = true;
          }
        });

        renderer.render(scene, camera);
        syncDomOverlays(host.clientWidth, host.clientHeight);

        const finish = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || anyMoving)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(finish);
        else finish();
      });
    };

    requestRenderRef.current = requestRender;

    nudgeScrollRef.current = (deltaPx: number) => {
      const worldDelta = deltaPx * 0.0085;
      scrollTargetRef.current = THREE.MathUtils.clamp(
        scrollTargetRef.current + worldDelta,
        scrollLimitsRef.current.min,
        scrollLimitsRef.current.max
      );
      requestRender();
    };

    const drag = { active: false, moved: false, startX: 0, startScroll: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag.active = true;
      drag.moved = false;
      didDragRef.current = false;
      drag.startX = e.clientX;
      drag.startScroll = scrollTargetRef.current;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      mouseNormX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      mouseNormY = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);

      if (drag.active) {
        const dxPx = e.clientX - drag.startX;
        if (Math.abs(dxPx) > 6) {
          drag.moved = true;
          didDragRef.current = true;
        }
        scrollTargetRef.current = THREE.MathUtils.clamp(
          drag.startScroll - dxPx * 0.0105,
          scrollLimitsRef.current.min,
          scrollLimitsRef.current.max
        );
      }

      const now = performance.now();
      if (now - lastRaycastMs > 45 && !drag.active) {
        lastRaycastMs = now;
        _rayMouse.set(mouseNormX, mouseNormY);
        raycaster.setFromCamera(_rayMouse, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        const nextHover = hits.length > 0 ? (hits[0].object.userData.pedestalIdx as number) : null;
        if (nextHover !== hoveredIdxRef.current) {
          hoveredIdxRef.current = nextHover;
          setHoveredIdx(nextHover);
        }
      }

      requestRender();
    };

    const handlePointerUp = () => {
      drag.active = false;
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 40);
    };

    const handlePointerLeave = () => {
      drag.active = false;
      hoveredIdxRef.current = null;
      setHoveredIdx(null);
      requestRender();
    };

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.75) {
        e.preventDefault();
        scrollTargetRef.current = THREE.MathUtils.clamp(
          scrollTargetRef.current + e.deltaX * 0.0085,
          scrollLimitsRef.current.min,
          scrollLimitsRef.current.max
        );
        requestRender();
      }
    };

    wrapper.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    wrapper.addEventListener('pointerleave', handlePointerLeave);
    wrapper.addEventListener('wheel', handleWheel, { passive: false });

    const onResize = () => {
      if (disposed || !host) return;
      const nw = Math.max(320, host.clientWidth);
      const nh = Math.max(340, host.clientHeight);
      const { minX, maxX, camZ } = updateCameraBounds(nw, nh, rigs.length);
      camScrollCurrent = THREE.MathUtils.clamp(camScrollCurrent, minX, maxX);
      scrollTargetRef.current = camScrollCurrent;
      camera.position.set(camScrollCurrent, 2.18, camZ);
      camera.lookAt(camScrollCurrent, 2.04, 0);
      camera.updateMatrixWorld();
      renderer.setSize(nw, nh, false);
      renderer.render(scene, camera);
      syncDomOverlays(nw, nh);
      const canLeft = camScrollCurrent > minX + 0.08;
      const canRight = camScrollCurrent < maxX - 0.08;
      if (canLeft !== prevSlideAvail.left || canRight !== prevSlideAvail.right) {
        prevSlideAvail = { left: canLeft, right: canRight };
        onSlideAvailRef.current?.(canLeft, canRight);
      }
      requestRender();
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(host);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    camera.updateMatrixWorld();
    syncDomOverlays(width, height);
    onSlideAvailRef.current?.(prevSlideAvail.left, prevSlideAvail.right);
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      resizeObs.disconnect();
      wrapper.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      wrapper.removeEventListener('pointerleave', handlePointerLeave);
      wrapper.removeEventListener('wheel', handleWheel);
      disposedGeos.forEach((g) => g.dispose());
      disposedMats.forEach((m) => m.dispose());
      disposedTextures.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
    };
  }, [metricsList]);

  const hoveredItem = hoveredIdx !== null ? metricsList[hoveredIdx] : null;

  return (
    <div ref={stageWrapperRef} className="relative select-none bg-white">
      <div
        ref={canvasHostRef}
        data-testid="hero-webgl-stage"
        className="relative h-[470px] sm:h-[510px] md:h-[550px] w-full overflow-hidden cursor-grab active:cursor-grabbing"
      />

      {/* Synchronized Pedestal Hit Zones */}
      <div
        ref={hitContainerRef}
        className="pointer-events-none absolute top-0 inset-x-0 overflow-hidden z-20"
      >
        {metricsList.map((item, idx) => (
          <button
            key={item.product.id}
            ref={(el) => {
              hitRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => {
              if (didDragRef.current) {
                didDragRef.current = false;
                return;
              }
              triggerPickUp(idx);
            }}
            onMouseEnter={() => {
              hoveredIdxRef.current = idx;
              setHoveredIdx(idx);
              requestRenderRef.current?.();
            }}
            onMouseLeave={() => {
              if (hoveredIdxRef.current === idx) {
                hoveredIdxRef.current = null;
                setHoveredIdx(null);
                requestRenderRef.current?.();
              }
            }}
            onFocus={() => {
              hoveredIdxRef.current = idx;
              setHoveredIdx(idx);
              requestRenderRef.current?.();
            }}
            onBlur={() => {
              if (hoveredIdxRef.current === idx) {
                hoveredIdxRef.current = null;
                setHoveredIdx(null);
                requestRenderRef.current?.();
              }
            }}
            aria-label={`${item.product.name}, click to explore bag`}
            className="pointer-events-auto absolute top-0 left-0 bg-transparent cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--pb-accent)]/40"
            style={{ width: '160px', height: '300px' }}
          />
        ))}
      </div>

      {/* Borderless Two-Tier Label Row Anchored Tightly ~1/2 Gap Below Pedestal Bases */}
      <div
        ref={labelContainerRef}
        className="pointer-events-none absolute inset-x-0 bottom-auto h-[52px] overflow-hidden z-30"
        style={{ top: 'calc(100% - 62px)' }}
      >
        {metricsList.map((item, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <button
              key={`${item.product.id}-label`}
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => triggerPickUp(idx)}
              onMouseEnter={() => {
                hoveredIdxRef.current = idx;
                setHoveredIdx(idx);
                requestRenderRef.current?.();
              }}
              onMouseLeave={() => {
                if (hoveredIdxRef.current === idx) {
                  hoveredIdxRef.current = null;
                  setHoveredIdx(null);
                  requestRenderRef.current?.();
                }
              }}
              className="group/lbl pointer-events-auto absolute top-0 left-0 h-[52px] max-w-[205px] px-2.5 flex flex-col items-center justify-start gap-0.5 cursor-pointer transition-opacity duration-150"
            >
              <span className="text-[length:var(--pb-fs-ui)] text-[var(--pb-text-muted)] whitespace-nowrap">
                {item.variantColorName}
              </span>
              <span
                className={`text-[length:var(--pb-fs-ui)] font-medium tracking-[-0.005em] text-[var(--pb-accent)] truncate max-w-full ${
                  isHovered ? 'underline underline-offset-4' : 'group-hover/lbl:underline underline-offset-4'
                }`}
              >
                {item.product.name}
              </span>
            </button>
          );
        })}
      </div>

      <span className="sr-only" aria-live="polite">
        {hoveredItem ? `Highlighting ${hoveredItem.product.name}` : ''}
      </span>
    </div>
  );
}
