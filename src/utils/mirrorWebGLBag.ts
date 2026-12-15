import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { stagePercentToWorld } from './mirrorStrapMath';
import {
  CarrySide,
  CarryStyle,
  RoomLightResponse,
  ShoulderAnchorState,
} from './mirrorTracking';
import { TryOn3DBagAsset } from './tryOn3DBagLoader';

const CAMERA_FOV_DEG = 44;
const CAMERA_Z = 2.6;

// Reusable scratch math helpers outside the render loop (zero per-frame GC)
const _v3ShoulderA = new THREE.Vector3();
const _v3ShoulderB = new THREE.Vector3();
const _v3TorsoTop = new THREE.Vector3();
const _v3TorsoBot = new THREE.Vector3();
const _v3Elbow = new THREE.Vector3();
const _v3Wrist = new THREE.Vector3();
const _v3Dir = new THREE.Vector3();
const _v3Mid = new THREE.Vector3();
const _v3Up = new THREE.Vector3(0, 1, 0);
const _quatScratch = new THREE.Quaternion();

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createSoftContactShadowTexture(): THREE.CanvasTexture {
  const size = 192;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(96, 96, 10, 96, 96, 92);
  grad.addColorStop(0, 'rgba(10, 10, 12, 0.36)');
  grad.addColorStop(0.5, 'rgba(10, 10, 12, 0.14)');
  grad.addColorStop(1, 'rgba(10, 10, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function orientCapsuleBetween(
  mesh: THREE.Mesh,
  pA: THREE.Vector3,
  pB: THREE.Vector3,
  radius: number
): void {
  _v3Mid.addVectors(pA, pB).multiplyScalar(0.5);
  _v3Dir.subVectors(pB, pA);
  const len = _v3Dir.length();
  if (len < 1e-4) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  mesh.position.copy(_v3Mid);
  _v3Dir.normalize();
  _quatScratch.setFromUnitVectors(_v3Up, _v3Dir);
  mesh.quaternion.copy(_quatScratch);
  // Base CylinderGeometry has height=1, radius=1
  mesh.scale.set(radius, len, radius);
}

export interface Render3DBagFrameInput {
  stageW: number;
  stageH: number;
  carryStyle: CarryStyle;
  carrySide: CarrySide;
  anchor: ShoulderAnchorState;
  lightResponse: RoomLightResponse;
}

export interface Bag3DPassResult {
  canvas: HTMLCanvasElement;
  armOcclusionMaskWorldRect?: {
    elbowX: number;
    elbowY: number;
    wristX: number;
    wristY: number;
  };
}

/**
 * Pure 3D WebGL renderer for Phase 1 V2 Live AR Mirror.
 * Renders a verified GLB or diagnostic 3D bag asset with:
 * - Stable prefiltered RoomEnvironment IBL + 3-point key/hemisphere/rim lighting
 * - 3D Torso, Shoulder-Crest & Forearm/Hand Depth-Buffer Occlusion Proxies
 * - Real-time PCFSoftShadowMap contact shadows onto clothing proxy (or soft contact sprite on Software WebGL)
 */
export class MirrorWebGLBagRenderer {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly isSoftwareGl: boolean;

  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly envRT: THREE.WebGLRenderTarget;

  private readonly keyLight: THREE.DirectionalLight;
  private readonly fillLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;

  // Pivot hierarchy: bagPivot (placed at tracked shoulder/hand anchor) -> assetMount (offset by anchor local)
  private readonly bagPivot: THREE.Group;
  private readonly assetMount: THREE.Group;
  private activeAsset: TryOn3DBagAsset | null = null;

  // 3D Depth-Occlusion Body Proxy (colorWrite=false, depthWrite=true, renderOrder=1)
  private readonly depthMaskMat: THREE.MeshBasicMaterial;
  private readonly torsoDepthMesh: THREE.Mesh;
  private readonly shoulderRidgeDepthMesh: THREE.Mesh;
  private readonly upperArmDepthMesh: THREE.Mesh;
  private readonly forearmDepthMesh: THREE.Mesh;
  private readonly handDepthMesh: THREE.Mesh;

  // 3D Shadow Receiver Proxy onto torso/coat (renderOrder=2)
  private readonly shadowMat: THREE.ShadowMaterial;
  private readonly torsoShadowMesh: THREE.Mesh;
  private readonly softShadowSpriteMat: THREE.MeshBasicMaterial;
  private readonly softShadowPlane: THREE.Mesh;

  private readonly sharedCylGeo: THREE.CylinderGeometry;
  private readonly sharedSphereGeo: THREE.SphereGeometry;
  private readonly softShadowTex: THREE.CanvasTexture;
  private readonly outputCanvas: HTMLCanvasElement;
  private disposed = false;

  public constructor() {
    this.isSoftwareGl = detectSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, 3 / 4, 0.05, 16);
    this.camera.position.set(0, 0, CAMERA_Z);

    // Stable prefiltered RoomEnvironment IBL for realistic brushed-chrome flute & glazed croc highlights
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.78;
    roomEnv.dispose();
    pmrem.dispose();

    // Balanced 3-point warm/cool studio rig calibrated to live scene brightness
    this.hemiLight = new THREE.HemisphereLight(0xf6f8fc, 0x3a3d45, 0.82);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff7ee, 1.55);
    this.keyLight.position.set(-1.6, 2.4, 2.8);
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.camera.near = 0.4;
      this.keyLight.shadow.camera.far = 8;
      const d = 1.1;
      this.keyLight.shadow.camera.left = -d;
      this.keyLight.shadow.camera.right = d;
      this.keyLight.shadow.camera.top = d;
      this.keyLight.shadow.camera.bottom = -d;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.018;
      this.keyLight.shadow.radius = 3.5;
    }
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xdce6f5, 0.55);
    this.fillLight.position.set(2.2, 0.6, 2.0);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xf8fafc, 0.65);
    this.rimLight.position.set(0.2, 2.0, -2.6);
    this.scene.add(this.rimLight);

    // Bag rig
    this.bagPivot = new THREE.Group();
    this.bagPivot.renderOrder = 3;
    this.assetMount = new THREE.Group();
    this.bagPivot.add(this.assetMount);
    this.scene.add(this.bagPivot);

    // Shared proxy geometries
    this.sharedCylGeo = new THREE.CylinderGeometry(1, 1, 1, 18, 1);
    this.sharedSphereGeo = new THREE.SphereGeometry(1, 14, 12);

    this.depthMaskMat = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: true,
      depthTest: true,
    });

    this.torsoDepthMesh = new THREE.Mesh(this.sharedCylGeo, this.depthMaskMat);
    this.torsoDepthMesh.renderOrder = 1;
    this.shoulderRidgeDepthMesh = new THREE.Mesh(this.sharedCylGeo, this.depthMaskMat);
    this.shoulderRidgeDepthMesh.renderOrder = 1;
    this.upperArmDepthMesh = new THREE.Mesh(this.sharedCylGeo, this.depthMaskMat);
    this.upperArmDepthMesh.renderOrder = 1;
    this.forearmDepthMesh = new THREE.Mesh(this.sharedCylGeo, this.depthMaskMat);
    this.forearmDepthMesh.renderOrder = 1;
    this.handDepthMesh = new THREE.Mesh(this.sharedSphereGeo, this.depthMaskMat);
    this.handDepthMesh.renderOrder = 1;

    this.scene.add(
      this.torsoDepthMesh,
      this.shoulderRidgeDepthMesh,
      this.upperArmDepthMesh,
      this.forearmDepthMesh,
      this.handDepthMesh
    );

    // Shadow-receiving torso surface
    this.shadowMat = new THREE.ShadowMaterial({
      opacity: 0.34,
      transparent: true,
      depthWrite: false,
    });
    this.torsoShadowMesh = new THREE.Mesh(this.sharedCylGeo, this.shadowMat);
    this.torsoShadowMesh.receiveShadow = !this.isSoftwareGl;
    this.torsoShadowMesh.renderOrder = 2;
    this.torsoShadowMesh.visible = !this.isSoftwareGl;
    this.scene.add(this.torsoShadowMesh);

    this.softShadowTex = createSoftContactShadowTexture();
    this.softShadowSpriteMat = new THREE.MeshBasicMaterial({
      map: this.softShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    this.softShadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      this.softShadowSpriteMat
    );
    this.softShadowPlane.renderOrder = 2;
    this.softShadowPlane.visible = this.isSoftwareGl;
    this.scene.add(this.softShadowPlane);

    this.outputCanvas = document.createElement('canvas');
  }

  public setAsset(asset: TryOn3DBagAsset | null): void {
    if (this.activeAsset === asset) return;
    if (this.activeAsset) {
      this.assetMount.remove(this.activeAsset.root);
    }
    this.activeAsset = asset;
    if (asset) {
      this.assetMount.add(asset.root);
      asset.root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).renderOrder = 3;
        }
      });
    }
  }

  public getActiveAsset(): TryOn3DBagAsset | null {
    return this.activeAsset;
  }

  /**
   * Software-WebGL fence helper per Three.js skill guidance so headless Chromium
   * never stalls waiting on unpaced CPU draws.
   */
  public afterDraw(cb: () => void): number {
    if (this.disposed) return 0;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      return window.setTimeout(cb, 80);
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!sync) {
      return window.setTimeout(cb, 80);
    }
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        window.setTimeout(poll, 6);
      } else {
        gl.deleteSync(sync);
        window.setTimeout(cb, 75);
      }
    };
    return window.setTimeout(poll, 6);
  }

  public renderFrame(input: Render3DBagFrameInput): Bag3DPassResult | null {
    if (this.disposed || !this.activeAsset || input.stageW <= 0 || input.stageH <= 0) {
      return null;
    }

    const { stageW, stageH, carryStyle, carrySide, anchor, lightResponse } = input;
    const aspect = stageW / Math.max(1, stageH);

    const rw = Math.max(2, Math.round(stageW));
    const rh = Math.max(2, Math.round(stageH));
    if (this.renderer.domElement.width !== rw || this.renderer.domElement.height !== rh) {
      this.renderer.setSize(rw, rh, false);
      this.camera.aspect = aspect;
      this.camera.updateProjectionMatrix();
    }

    // Calibrate scene lighting smoothly to ambient camera luminance/warmth
    this.keyLight.position.set(
      lightResponse.keyPos[0],
      lightResponse.keyPos[1],
      lightResponse.keyPos[2]
    );
    this.keyLight.color.setHex(lightResponse.keyColorHex);
    this.keyLight.intensity = clamp(lightResponse.keyIntensity * 1.12, 0.85, 2.3);
    this.hemiLight.color.setHex(lightResponse.hemiSkyHex);
    this.hemiLight.groundColor.setHex(lightResponse.hemiGroundHex);
    this.hemiLight.intensity = clamp(lightResponse.hemiIntensity * 0.9, 0.55, 1.3);
    this.scene.environmentIntensity = clamp(lightResponse.envIntensity * 1.15, 0.55, 1.05);

    // 1. Compute real metric scale factor from tracked bagWidthPct vs asset width (0.24 m)
    const worldCenterRef = stagePercentToWorld({
      pctX: anchor.anchorXPct,
      pctY: anchor.anchorYPct,
      worldZ: 0,
      cameraZ: CAMERA_Z,
      fovDeg: CAMERA_FOV_DEG,
      aspect,
    });
    const worldBoxEdge = stagePercentToWorld({
      pctX: anchor.anchorXPct + anchor.bagWidthPct,
      pctY: anchor.anchorYPct,
      worldZ: 0,
      cameraZ: CAMERA_Z,
      fovDeg: CAMERA_FOV_DEG,
      aspect,
    });
    const bagWorldWidth = clamp(Math.abs(worldBoxEdge.x - worldCenterRef.x), 0.14, 1.1);
    const uniformMetersToWorld =
      bagWorldWidth / Math.max(0.06, this.activeAsset.bodySizeMeters.width);

    // Shoulder bone world span (~0.38 m anatomical reference)
    const shoulderEdgeA = stagePercentToWorld({
      pctX: anchor.activeShoulderXPct,
      pctY: anchor.activeShoulderYPct,
      worldZ: 0,
      cameraZ: CAMERA_Z,
      fovDeg: CAMERA_FOV_DEG,
      aspect,
    });
    const shoulderEdgeB = stagePercentToWorld({
      pctX: anchor.farShoulderXPct,
      pctY: anchor.farShoulderYPct,
      worldZ: 0,
      cameraZ: CAMERA_Z,
      fovDeg: CAMERA_FOV_DEG,
      aspect,
    });
    _v3ShoulderA.set(shoulderEdgeA.x, shoulderEdgeA.y, 0);
    _v3ShoulderB.set(shoulderEdgeB.x, shoulderEdgeB.y, 0);
    const shoulderWorldSpan = Math.max(0.18, _v3ShoulderA.distanceTo(_v3ShoulderB));

    const sideSign = carrySide === 'right' ? 1 : -1;
    const yawRad = (anchor.yawDeg * Math.PI) / 180;
    const pitchRad = (anchor.pitchDeg * Math.PI) / 180;
    const rollRad = (-anchor.rollDeg * Math.PI) / 180;

    // 2. Mount asset at exact anchor socket (shoulder apex OR hand grip) and pose in 3D
    if (carryStyle === 'hand') {
      this.assetMount.position.copy(this.activeAsset.anchors.handGripLocal).negate();
      this.bagPivot.position.set(worldCenterRef.x, worldCenterRef.y, 0.06);
      // Slight natural 3/4 hand-carry angle so front flute + gusset depth are visible
      this.bagPivot.rotation.set(
        pitchRad + 0.04,
        yawRad + sideSign * -0.18,
        rollRad,
        'XYZ'
      );
    } else {
      // Shoulder carry: twin strap apex sits centered in trapezius shoulder hollow;
      // natural 3/4 outward turn reveals side gusset & flute relief resting cleanly alongside ribcage
      this.assetMount.position.copy(this.activeAsset.anchors.shoulderApexLocal).negate();
      const shoulderCarryZ = 0.035;
      this.bagPivot.position.set(worldCenterRef.x, worldCenterRef.y, shoulderCarryZ);
      this.bagPivot.rotation.set(
        pitchRad + 0.02,
        yawRad + sideSign * -0.22,
        rollRad + sideSign * -0.04,
        'XYZ'
      );
    }
    this.bagPivot.scale.setScalar(uniformMetersToWorld);

    // 3. Fit 3D Body Depth-Occlusion & Shadow-Receiver Proxy behind bag body plane
    const torsoDepthRadiusX = shoulderWorldSpan * 0.39;
    const torsoDepthRadiusZ = shoulderWorldSpan * 0.21;
    // Keep torso surface behind the bag interior contact plane (<= -0.022) so torso never slices through bag face
    const torsoCenterZ = -(torsoDepthRadiusZ + 0.022);
    const torsoTopWorld = stagePercentToWorld({
      pctX: anchor.torsoMidXPct,
      pctY: (anchor.activeShoulderYPct + anchor.farShoulderYPct) * 0.5 + 2.0,
      worldZ: torsoCenterZ,
      cameraZ: CAMERA_Z,
      fovDeg: CAMERA_FOV_DEG,
      aspect,
    });
    const torsoBotWorld = stagePercentToWorld({
      pctX: anchor.hipMidXPct,
      pctY: Math.max(anchor.hipMidYPct, (anchor.activeShoulderYPct + anchor.farShoulderYPct) * 0.5 + 18),
      worldZ: torsoCenterZ,
      cameraZ: CAMERA_Z,
      fovDeg: CAMERA_FOV_DEG,
      aspect,
    });
    _v3TorsoTop.set(torsoTopWorld.x, torsoTopWorld.y, torsoTopWorld.z);
    _v3TorsoBot.set(torsoBotWorld.x, torsoBotWorld.y, torsoBotWorld.z);
    const torsoHeight = Math.max(0.24, _v3TorsoTop.distanceTo(_v3TorsoBot));
    _v3Mid.addVectors(_v3TorsoTop, _v3TorsoBot).multiplyScalar(0.5);

    this.torsoDepthMesh.position.copy(_v3Mid);
    this.torsoDepthMesh.scale.set(torsoDepthRadiusX, torsoHeight, torsoDepthRadiusZ);
    this.torsoDepthMesh.rotation.set(pitchRad * 0.4, yawRad * 0.6, rollRad * 0.25);

    if (!this.isSoftwareGl) {
      this.torsoShadowMesh.visible = true;
      this.torsoShadowMesh.position.set(_v3Mid.x, _v3Mid.y, _v3Mid.z + 0.004);
      this.torsoShadowMesh.scale.copy(this.torsoDepthMesh.scale);
      this.torsoShadowMesh.rotation.copy(this.torsoDepthMesh.rotation);
      this.softShadowPlane.visible = false;
    } else {
      this.torsoShadowMesh.visible = false;
      this.softShadowPlane.visible = true;
      const bodyHeightWorld = this.activeAsset.bodySizeMeters.height * uniformMetersToWorld;
      this.softShadowPlane.position.set(
        worldCenterRef.x - sideSign * bagWorldWidth * 0.14 + lightResponse.shadowOffsetX * 0.003,
        worldCenterRef.y - (carryStyle === 'shoulder' ? bodyHeightWorld * 1.9 : bodyHeightWorld * 1.85),
        -0.02
      );
      this.softShadowPlane.scale.set(bagWorldWidth * 1.05, bodyHeightWorld * 1.05, 1);
    }

    // Shoulder crest depth bar sits cleanly between strap_front (+0.026*scale) and strap_rear (-0.026*scale)
    // so strap_front drapes cleanly over the collarbone while strap_rear tucks behind the shoulder
    const shoulderCrestZ = carryStyle === 'shoulder' ? 0.006 : -0.025;
    _v3ShoulderA.set(shoulderEdgeA.x, shoulderEdgeA.y, shoulderCrestZ);
    _v3ShoulderB.set(shoulderEdgeB.x, shoulderEdgeB.y, shoulderCrestZ);
    const shoulderRadius = clamp(shoulderWorldSpan * 0.062, 0.016, 0.028);
    orientCapsuleBetween(
      this.shoulderRidgeDepthMesh,
      _v3ShoulderA,
      _v3ShoulderB,
      shoulderRadius
    );

    // Active Upper Arm, Forearm & Hand Grip Depth Occluders (engaged strictly when arm comes clearly forward)
    const elbowW = stagePercentToWorld({
      pctX: anchor.elbowXPct,
      pctY: anchor.elbowYPct,
      worldZ: 0,
      cameraZ: CAMERA_Z,
      fovDeg: CAMERA_FOV_DEG,
      aspect,
    });
    const wristW = stagePercentToWorld({
      pctX: anchor.wristXPct,
      pctY: anchor.wristYPct,
      worldZ: 0,
      cameraZ: CAMERA_Z,
      fovDeg: CAMERA_FOV_DEG,
      aspect,
    });

    const armFrontZ = carryStyle === 'hand' ? 0.085 : 0.11;
    _v3ShoulderA.set(shoulderEdgeA.x, shoulderEdgeA.y, 0.015);
    _v3Elbow.set(elbowW.x, elbowW.y, armFrontZ * 0.65);
    _v3Wrist.set(wristW.x, wristW.y, armFrontZ);

    const armRadius = clamp(shoulderWorldSpan * 0.085, 0.02, 0.052);
    if (anchor.armInFrontConfidence > 0.56) {
      orientCapsuleBetween(this.upperArmDepthMesh, _v3ShoulderA, _v3Elbow, armRadius);
      orientCapsuleBetween(this.forearmDepthMesh, _v3Elbow, _v3Wrist, armRadius * 0.85);
    } else {
      this.upperArmDepthMesh.visible = false;
      this.forearmDepthMesh.visible = false;
    }

    if (carryStyle === 'hand' && anchor.wristDetected) {
      this.handDepthMesh.visible = true;
      this.handDepthMesh.position.set(worldCenterRef.x, worldCenterRef.y + 0.01, 0.072);
      this.handDepthMesh.scale.setScalar(clamp(shoulderWorldSpan * 0.082, 0.018, 0.038));
    } else {
      this.handDepthMesh.visible = false;
    }

    // Single combined WebGL render pass with full depth-buffer occlusion & shadows
    this.renderer.render(this.scene, this.camera);

    if (
      this.outputCanvas.width !== this.renderer.domElement.width ||
      this.outputCanvas.height !== this.renderer.domElement.height
    ) {
      this.outputCanvas.width = this.renderer.domElement.width;
      this.outputCanvas.height = this.renderer.domElement.height;
    }
    const oCtx = this.outputCanvas.getContext('2d');
    if (oCtx) {
      oCtx.clearRect(0, 0, this.outputCanvas.width, this.outputCanvas.height);
      oCtx.drawImage(this.renderer.domElement, 0, 0);
    }

    return {
      canvas: this.outputCanvas,
    };
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.activeAsset?.dispose();
    this.activeAsset = null;
    this.sharedCylGeo.dispose();
    this.sharedSphereGeo.dispose();
    this.depthMaskMat.dispose();
    this.shadowMat.dispose();
    this.softShadowTex.dispose();
    this.softShadowSpriteMat.dispose();
    this.softShadowPlane.geometry.dispose();
    this.envRT.dispose();
    this.renderer.dispose();
  }
}
