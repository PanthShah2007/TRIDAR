import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type PowerState = 'off' | 'standby' | 'armed' | 'flying' | 'rtl' | 'estop';
export type ManeuverMode = 'idle' | 'hover' | 'climb' | 'pitch_fwd' | 'roll_right' | 'yaw_right';
export type CameraPreset =
  | 'iso'
  | 'front'
  | 'rear'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'payload';

export interface RigState {
  power: PowerState;
  maneuver: ManeuverMode;
  sensorsOn: boolean;
  exploded: number; // 0..1
  slowMo: boolean;
  cameraPreset: CameraPreset;
  cameraTrigger: number; // increment to force re-glide to preset
  dark: boolean;
  partHighlight: string | null;
}

export interface MotorReadout {
  id: 'M1' | 'M2' | 'M3' | 'M4';
  pos: string;
  dir: 'CCW' | 'CW';
  rpm: number;
  throttlePct: number;
}

export interface RigTelemetry {
  altitudeM: number;
  voltageV: number;
  currentA: number;
  pitchDeg: number;
  rollDeg: number;
  yawDeg: number;
  twr: number;
  motors: MotorReadout[];
  statusText: string;
}

export interface ScreenshotOptions {
  title: string;
  subtitle?: string;
  includeStamp?: boolean;
}

export interface Tridar3DRigHandle {
  captureScreenshot: (options: ScreenshotOptions) => string | null;
}

interface Tridar3DRigProps {
  rigState: RigState;
  onTelemetry: (t: RigTelemetry) => void;
  onPartSelect?: (partId: string) => void;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [1.55, 1.05, -1.55], target: [0, 0.3, 0] },
  front: { pos: [0, 0.42, -1.85], target: [0, 0.3, 0] },
  rear: { pos: [0, 0.42, 1.85], target: [0, 0.3, 0] },
  left: { pos: [-1.85, 0.42, 0], target: [0, 0.3, 0] },
  right: { pos: [1.85, 0.42, 0], target: [0, 0.3, 0] },
  top: { pos: [0, 2.25, 0.08], target: [0, 0.32, 0] },
  bottom: { pos: [0.35, -0.45, -1.25], target: [0, 0.25, 0] },
  payload: { pos: [0.62, 0.34, -0.82], target: [0, 0.24, -0.18] },
};

// Pre-allocated math helpers (zero GC inside animation loop)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _tmpColor = new THREE.Color();

function createCarbonTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#141820';
  ctx.fillRect(0, 0, size, size);

  const cell = 8;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const diag = ((x / cell) + (y / cell)) % 2 === 0;
      const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
      if (diag) {
        g.addColorStop(0, '#1e2430');
        g.addColorStop(0.5, '#2b3342');
        g.addColorStop(1, '#141820');
      } else {
        g.addColorStop(0, '#10141b');
        g.addColorStop(0.5, '#1d222c');
        g.addColorStop(1, '#0c0f15');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cell, cell);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createPadTexture(dark: boolean, maxAniso: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const bg = dark ? '#0b1019' : '#e2e8f0';
  const ring = dark ? '#334155' : '#94a3b8';
  const accent = '#ff5c1b';
  const cyan = dark ? '#38bdf8' : '#0284c7';
  const txt = dark ? '#cbd5e1' : '#334155';

  // Soft pad disk
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 490);
  grad.addColorStop(0, bg);
  grad.addColorStop(0.86, dark ? '#080c14' : '#cbd5e1');
  grad.addColorStop(1, dark ? '#05080f' : '#d6dde6');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 490, 0, Math.PI * 2);
  ctx.fill();

  // Concentric technical rings
  [470, 390, 290, 175].forEach((r, idx) => {
    ctx.strokeStyle = idx === 0 ? accent : ring;
    ctx.lineWidth = idx === 0 ? 5 : 2;
    ctx.setLineDash(idx === 2 ? [12, 10] : []);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Crosshair X-arms guide (45 deg)
  ctx.strokeStyle = ring;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 4) + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90);
    ctx.lineTo(cx + Math.cos(a) * 445, cy + Math.sin(a) * 445);
    ctx.stroke();
  }

  // Forward NOSE chevron (-Z is top on texture UV)
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(cx, 62);
  ctx.lineTo(cx - 28, 106);
  ctx.lineTo(cx + 28, 106);
  ctx.closePath();
  ctx.fill();

  ctx.font = '700 30px "IBM Plex Mono", monospace';
  ctx.fillStyle = accent;
  ctx.textAlign = 'center';
  ctx.fillText('FRONT · NOSE', cx, 146);

  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillStyle = txt;
  ctx.fillText('REAR', cx, 940);
  ctx.save();
  ctx.translate(82, cy);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('LEFT', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(942, cy);
  ctx.rotate(Math.PI / 2);
  ctx.fillText('RIGHT', 0, 0);
  ctx.restore();

  // ArduPilot Quad-X Motor labels matching 3D arm layout
  const motorTags = [
    { x: cx + 275, y: cy - 260, label: 'M1 · FR · CCW' },
    { x: cx - 275, y: cy + 275, label: 'M2 · BL · CCW' },
    { x: cx - 275, y: cy - 260, label: 'M3 · FL · CW' },
    { x: cx + 275, y: cy + 275, label: 'M4 · BR · CW' },
  ];
  ctx.font = '600 21px "IBM Plex Mono", monospace';
  motorTags.forEach((m) => {
    ctx.fillStyle = m.label.includes('CCW') ? cyan : accent;
    ctx.fillText(m.label, m.x, m.y);
  });

  // Center H pad mark
  ctx.strokeStyle = dark ? '#475569' : '#64748b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy - 55);
  ctx.lineTo(cx - 42, cy + 55);
  ctx.moveTo(cx + 42, cy - 55);
  ctx.lineTo(cx + 42, cy + 55);
  ctx.moveTo(cx - 42, cy);
  ctx.lineTo(cx + 42, cy);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.6)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function createLabelTexture(text: string, fg: string, bg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 56);
  ctx.fillStyle = fg;
  ctx.font = '700 28px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function computeTargets(power: PowerState, maneuver: ManeuverMode): {
  baseThrottle: number;
  pitchDeg: number;
  rollDeg: number;
  yawRate: number;
  altTarget: number;
  motorMix: [number, number, number, number]; // M1, M2, M3, M4 throttle fraction 0..1
  statusText: string;
} {
  if (power === 'off') {
    return {
      baseThrottle: 0,
      pitchDeg: 0,
      rollDeg: 0,
      yawRate: 0,
      altTarget: 0,
      motorMix: [0, 0, 0, 0],
      statusText: 'Power OFF · Battery isolated (safety locked)',
    };
  }
  if (power === 'estop') {
    return {
      baseThrottle: 0,
      pitchDeg: 0,
      rollDeg: 0,
      yawRate: 0,
      altTarget: 0,
      motorMix: [0, 0, 0, 0],
      statusText: 'E-STOP ACTIVE · Motor kill switch engaged (RC8_OPTION 31)',
    };
  }
  if (power === 'standby') {
    return {
      baseThrottle: 0,
      pitchDeg: 0,
      rollDeg: 0,
      yawRate: 0,
      altTarget: 0,
      motorMix: [0, 0, 0, 0],
      statusText: 'Power ON · Pre-arm checks healthy (motors disarmed)',
    };
  }
  if (power === 'armed') {
    return {
      baseThrottle: 0.14,
      pitchDeg: 0,
      rollDeg: 0,
      yawRate: 0,
      altTarget: 0,
      motorMix: [0.14, 0.14, 0.14, 0.14],
      statusText: 'ARMED · Idle spool (MOT_SPIN_ARM ≈ 10–14%)',
    };
  }
  if (power === 'rtl') {
    return {
      baseThrottle: 0.58,
      pitchDeg: -5,
      rollDeg: 0,
      yawRate: 0.35,
      altTarget: 0.56,
      motorMix: [0.56, 0.62, 0.56, 0.62],
      statusText: 'RTL · Returning home & descending safely',
    };
  }
  // FLYING
  switch (maneuver) {
    case 'climb':
      return {
        baseThrottle: 0.78,
        pitchDeg: 0,
        rollDeg: 0,
        yawRate: 0,
        altTarget: 0.92,
        motorMix: [0.78, 0.78, 0.78, 0.78],
        statusText: 'CLIMB · All 4 motors sped up evenly',
      };
    case 'pitch_fwd':
      return {
        baseThrottle: 0.6,
        pitchDeg: -16,
        rollDeg: 0,
        yawRate: 0,
        altTarget: 0.52,
        motorMix: [0.46, 0.74, 0.46, 0.74],
        statusText: 'PITCH FORWARD · Back motors (M2, M4) faster · Front slower',
      };
    case 'roll_right':
      return {
        baseThrottle: 0.6,
        pitchDeg: 0,
        rollDeg: 16,
        yawRate: 0,
        altTarget: 0.52,
        motorMix: [0.46, 0.74, 0.74, 0.46],
        statusText: 'ROLL RIGHT · Left motors (M2, M3) faster · Right slower',
      };
    case 'yaw_right':
      return {
        baseThrottle: 0.62,
        pitchDeg: 0,
        rollDeg: 0,
        yawRate: -0.95,
        altTarget: 0.52,
        motorMix: [0.76, 0.76, 0.48, 0.48],
        statusText: 'YAW RIGHT · CCW pair (M1, M2) faster · Torque reaction turns CW',
      };
    default:
      return {
        baseThrottle: 0.56,
        pitchDeg: 0,
        rollDeg: 0,
        yawRate: 0,
        altTarget: 0.48,
        motorMix: [0.56, 0.56, 0.56, 0.56],
        statusText: 'HOVER · Balanced 4.30 kg lift (~22.4 A · T/W 1.79)',
      };
  }
}

export const Tridar3DRig = forwardRef<Tridar3DRigHandle, Tridar3DRigProps>(({
  rigState,
  onTelemetry,
  onPartSelect,
}, ref) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<RigState>(rigState);
  const onTelemetryRef = useRef(onTelemetry);
  const onPartSelectRef = useRef(onPartSelect);
  const themeUpdaterRef = useRef<((dark: boolean) => void) | null>(null);
  const captureFnRef = useRef<((options: ScreenshotOptions) => string | null) | null>(null);
  const camTriggerRef = useRef<{ trigger: number; preset: CameraPreset }>({
    trigger: rigState.cameraTrigger,
    preset: rigState.cameraPreset,
  });
  const camTransitionRef = useRef<{ active: boolean; preset: CameraPreset }>({
    active: false,
    preset: rigState.cameraPreset,
  });

  stateRef.current = rigState;
  onTelemetryRef.current = onTelemetry;
  onPartSelectRef.current = onPartSelect;

  useImperativeHandle(ref, () => ({
    captureScreenshot: (options: ScreenshotOptions) => {
      return captureFnRef.current ? captureFnRef.current(options) : null;
    },
  }), []);

  useEffect(() => {
    if (themeUpdaterRef.current) themeUpdaterRef.current(rigState.dark);
  }, [rigState.dark]);

  useEffect(() => {
    if (
      rigState.cameraTrigger !== camTriggerRef.current.trigger ||
      rigState.cameraPreset !== camTriggerRef.current.preset
    ) {
      camTriggerRef.current = { trigger: rigState.cameraTrigger, preset: rigState.cameraPreset };
      camTransitionRef.current = { active: true, preset: rigState.cameraPreset };
    }
  }, [rigState.cameraPreset, rigState.cameraTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL safely (renderer string, never UA)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const initialDark = stateRef.current.dark;
    const bgHex = initialDark ? 0x060910 : 0xdfe6f0;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 5.2, 13.5);

    // Mandatory studio environment reflection map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.04, 40);
    camera.position.set(...CAMERA_PRESETS.iso.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.iso.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.55;
    controls.maxDistance = 4.6;
    controls.maxPolarAngle = Math.PI * 0.88; // Allow looking underneath the drone!
    controls.update();

    controls.addEventListener('start', () => {
      camTransitionRef.current.active = false;
    });

    // Balanced warm/cool studio 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(initialDark ? 0xb4d4ff : 0xf0f7ff, initialDark ? 0x161b26 : 0x8b95a5, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
    keyLight.position.set(3.2, 4.8, -2.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -2.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x8ec5ff, 0.78);
    fillLight.position.set(-3.4, 2.0, 2.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffb88c, 0.55);
    rimLight.position.set(0.4, 1.8, 3.6);
    scene.add(rimLight);

    // ---- Shared Procedural PBR Materials ----
    const carbonTex = createCarbonTexture(maxAniso);
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: carbonTex,
      roughness: 0.42,
      metalness: 0.25,
    });
    const anodizedDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1d232d,
      roughness: 0.34,
      metalness: 0.82,
    });
    const aluminumMat = new THREE.MeshStandardMaterial({
      color: 0xb8c1ce,
      roughness: 0.24,
      metalness: 0.9,
    });
    const orangeAccentMat = new THREE.MeshStandardMaterial({
      color: 0xff5c1b,
      roughness: 0.32,
      metalness: 0.65,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xd97736,
      roughness: 0.28,
      metalness: 0.94,
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x12151a,
      roughness: 0.88,
      metalness: 0.04,
    });
    const batteryMat = new THREE.MeshStandardMaterial({
      color: 0xe6a117,
      roughness: 0.42,
      metalness: 0.12,
    });
    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0x0f5c3a,
      roughness: 0.55,
      metalness: 0.32,
    });
    const opticalGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x90d5ff,
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const thermalLensMat = new THREE.MeshStandardMaterial({
      color: 0x2a1f36,
      roughness: 0.18,
      metalness: 0.88,
    });
    const ledMaterials = [0, 1, 2, 3].map(
      () =>
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          emissive: 0x000000,
          emissiveIntensity: 0,
          roughness: 0.3,
          metalness: 0.1,
        })
    );

    // ---- Studio Ground & Launch Pad ----
    const floorMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0x080c13 : 0xd3dbe6,
      roughness: 0.92,
      metalness: 0.04,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.005;
    floor.receiveShadow = true;
    scene.add(floor);

    let padTex = createPadTexture(initialDark, maxAniso);
    const padMat = new THREE.MeshStandardMaterial({
      map: padTex,
      roughness: 0.72,
      metalness: 0.1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const padMesh = new THREE.Mesh(new THREE.CircleGeometry(1.15, 72), padMat);
    padMesh.rotation.x = -Math.PI / 2;
    padMesh.position.y = 0.002;
    padMesh.receiveShadow = true;
    scene.add(padMesh);

    const shadowTex = createContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.008;
    scene.add(contactShadow);

    // ---- TRIDAR Composite 3D Drone Assembly (Holybro X650 V2) ----
    const droneRoot = new THREE.Group();
    scene.add(droneRoot);

    const clickableParts: THREE.Object3D[] = [];
    const registerPart = (obj: THREE.Object3D, partId: string) => {
      obj.userData.partId = partId;
      obj.traverse((child) => {
        child.userData.partId = partId;
      });
      clickableParts.push(obj);
    };

    // Sub-groups for clean exploded-view layer separation
    const skidsGroup = new THREE.Group();
    const payloadGroup = new THREE.Group();
    const railsBatteryGroup = new THREE.Group();
    const mainFrameGroup = new THREE.Group();
    const avionicsGroup = new THREE.Group();
    const topPlateGroup = new THREE.Group();
    const gpsGroup = new THREE.Group();

    droneRoot.add(
      skidsGroup,
      payloadGroup,
      railsBatteryGroup,
      mainFrameGroup,
      avionicsGroup,
      topPlateGroup,
      gpsGroup
    );

    const FRAME_Y = 0.27; // Base deck height above ground so landing skids touch y=0 flush!

    // Helper: beveled rounded rect plate
    function makePlate(w: number, d: number, t: number, r = 0.02): THREE.ExtrudeGeometry {
      const s = new THREE.Shape();
      const hw = w / 2;
      const hd = d / 2;
      s.moveTo(-hw + r, -hd);
      s.lineTo(hw - r, -hd);
      s.quadraticCurveTo(hw, -hd, hw, -hd + r);
      s.lineTo(hw, hd - r);
      s.quadraticCurveTo(hw, hd, hw - r, hd);
      s.lineTo(-hw + r, hd);
      s.quadraticCurveTo(-hw, hd, -hw, hd - r);
      s.lineTo(-hw, -hd + r);
      s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
      const geo = new THREE.ExtrudeGeometry(s, {
        depth: t,
        bevelEnabled: true,
        bevelThickness: 0.002,
        bevelSize: 0.002,
        bevelSegments: 2,
      });
      geo.rotateX(-Math.PI / 2);
      return geo;
    }

    // 1. Carbon Landing Gear (flush at y = 0)
    const legPositions: Array<[number, number]> = [
      [-0.145, -0.115],
      [0.145, -0.115],
      [-0.145, 0.115],
      [0.145, 0.115],
    ];
    legPositions.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.01, 0.24, 14), carbonMat);
      leg.position.set(lx * 1.15, 0.135, lz);
      leg.rotation.z = lx > 0 ? 0.14 : -0.14;
      leg.castShadow = true;
      skidsGroup.add(leg);

      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 12), anodizedDarkMat);
      clamp.position.set(lx, FRAME_Y - 0.02, lz);
      skidsGroup.add(clamp);
    });
    // Two horizontal carbon skids seated flush on y = 0.011 (radius 0.011 -> bottom y = 0!)
    [-0.185, 0.185].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.44, 14), carbonMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.011, 0);
      skid.castShadow = true;
      skidsGroup.add(skid);
      [-0.22, 0.22].forEach((fz) => {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), rubberMat);
        cap.position.set(sx, 0.013, fz);
        skidsGroup.add(cap);
      });
    });
    registerPart(skidsGroup, 'frame');

    // 2. Dual 10 mm × 320 mm Payload Rails + Pro-Range P42A 6S3P Battery
    [-0.048, 0.048].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.48, 12), carbonMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(rx, FRAME_Y - 0.042, 0);
      rail.castShadow = true;
      railsBatteryGroup.add(rail);
    });

    const batteryGroup = new THREE.Group();
    const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.068, 0.175), batteryMat);
    packBody.position.set(0, FRAME_Y - 0.088, 0.06);
    packBody.castShadow = true;
    batteryGroup.add(packBody);

    // 6S cell band wraps & strap
    [-0.035, 0.035].forEach((sz) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.074, 0.018), rubberMat);
      strap.position.set(0, FRAME_Y - 0.088, 0.06 + sz);
      batteryGroup.add(strap);
    });
    // XT90 yellow connector accent
    const xt90 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 0.028), orangeAccentMat);
    xt90.position.set(0.032, FRAME_Y - 0.072, -0.04);
    batteryGroup.add(xt90);

    // Battery label
    const batLabelTex = createLabelTexture('6S3P · P42A', '#0f172a', '#facc15');
    const batLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.028),
      new THREE.MeshBasicMaterial({ map: batLabelTex })
    );
    batLabel.position.set(0.0585, FRAME_Y - 0.088, 0.06);
    batLabel.rotation.y = Math.PI / 2;
    batteryGroup.add(batLabel);

    railsBatteryGroup.add(batteryGroup);
    registerPart(batteryGroup, 'battery');

    // 3. X650 V2 Main Plates, Stand-offs, Folding Arms & 4× Motors/ESCs/Props
    const lowerPlate = new THREE.Mesh(makePlate(0.24, 0.24, 0.008, 0.035), carbonMat);
    lowerPlate.position.y = FRAME_Y - 0.018;
    lowerPlate.castShadow = true;
    lowerPlate.receiveShadow = true;
    mainFrameGroup.add(lowerPlate);

    const upperPlate = new THREE.Mesh(makePlate(0.22, 0.22, 0.008, 0.032), carbonMat);
    upperPlate.position.y = FRAME_Y + 0.03;
    upperPlate.castShadow = true;
    topPlateGroup.add(upperPlate);

    // 4 machined aluminum standoffs connecting lower & upper plate
    const standoffOffsets: Array<[number, number]> = [
      [-0.08, -0.08],
      [0.08, -0.08],
      [-0.08, 0.08],
      [0.08, 0.08],
    ];
    standoffOffsets.forEach(([sx, sz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.048, 12), orangeAccentMat);
      post.position.set(sx, FRAME_Y + 0.008, sz);
      mainFrameGroup.add(post);
    });

    // Forward indicator strip on upper plate (-Z = NOSE)
    const noseArrowGeo = new THREE.ConeGeometry(0.022, 0.042, 3);
    noseArrowGeo.rotateX(-Math.PI / 2);
    const noseArrow = new THREE.Mesh(noseArrowGeo, orangeAccentMat);
    noseArrow.position.set(0, FRAME_Y + 0.042, -0.092);
    topPlateGroup.add(noseArrow);

    // Exact ArduPilot Quad-X Motor definitions (Nose = -Z, Right = +X)
    const ARM_LEN = 0.44;
    const armDefs: Array<{
      id: 'M1' | 'M2' | 'M3' | 'M4';
      angle: number; // angle from -Z toward +X (clockwise from top)
      dir: 'CCW' | 'CW';
      label: string;
    }> = [
      { id: 'M1', angle: Math.PI / 4, dir: 'CCW', label: 'M1' }, // Front-Right
      { id: 'M2', angle: (-3 * Math.PI) / 4, dir: 'CCW', label: 'M2' }, // Back-Left
      { id: 'M3', angle: -Math.PI / 4, dir: 'CW', label: 'M3' }, // Front-Left
      { id: 'M4', angle: (3 * Math.PI) / 4, dir: 'CW', label: 'M4' }, // Back-Right
    ];

    const rotorGroups: THREE.Group[] = [];
    const blurDiscMats: THREE.MeshBasicMaterial[] = [];

    armDefs.forEach((arm, idx) => {
      const dirX = Math.sin(arm.angle);
      const dirZ = -Math.cos(arm.angle);

      const armGroup = new THREE.Group();
      // Folding aluminum clamp collar near center plate
      const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.046, 16), orangeAccentMat);
      joint.position.set(dirX * 0.13, FRAME_Y + 0.008, dirZ * 0.13);
      armGroup.add(joint);

      // 20 mm carbon tube arm
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, ARM_LEN - 0.08, 16), carbonMat);
      tube.rotation.z = Math.PI / 2;
      const midR = 0.08 + (ARM_LEN - 0.08) / 2;
      tube.position.set(dirX * midR, FRAME_Y + 0.008, dirZ * midR);
      tube.rotation.y = Math.atan2(-dirZ, dirX);
      tube.castShadow = true;
      armGroup.add(tube);

      // Tekko32 F4 45A ESC pod halfway along arm
      const esc = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.018, 0.06), anodizedDarkMat);
      esc.position.set(dirX * 0.25, FRAME_Y - 0.01, dirZ * 0.25);
      esc.rotation.y = Math.atan2(dirX, dirZ);
      armGroup.add(esc);

      // WS2812 NeoPixel LED bar on outer underside of arm
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.018), ledMaterials[idx]);
      led.position.set(dirX * 0.34, FRAME_Y - 0.012, dirZ * 0.34);
      led.rotation.y = Math.atan2(dirX, dirZ) + Math.PI / 2;
      armGroup.add(led);

      // Motor mount plate
      const mx = dirX * ARM_LEN;
      const mz = dirZ * ARM_LEN;
      const motorMount = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.016, 20), anodizedDarkMat);
      motorMount.position.set(mx, FRAME_Y + 0.01, mz);
      motorMount.castShadow = true;
      armGroup.add(motorMount);

      // T-Motor MN4014 330KV stator + copper windings + bell
      const stator = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 20), copperMat);
      stator.position.set(mx, FRAME_Y + 0.025, mz);
      armGroup.add(stator);

      const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.024, 24), anodizedDarkMat);
      bell.position.set(mx, FRAME_Y + 0.034, mz);
      bell.castShadow = true;
      armGroup.add(bell);

      // Thin orange ring on motor bell
      const bellTrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.031, 0.0025, 8, 24),
        arm.dir === 'CCW' ? new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7, roughness: 0.3 }) : orangeAccentMat
      );
      bellTrim.rotation.x = Math.PI / 2;
      bellTrim.position.set(mx, FRAME_Y + 0.044, mz);
      armGroup.add(bellTrim);

      // Spinning Gemfan 1555 Carbon Propeller Assembly
      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(mx, FRAME_Y + 0.052, mz);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.012, 16), aluminumMat);
      rotorGroup.add(hub);

      const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.016, 16), arm.dir === 'CCW' ? aluminumMat : anodizedDarkMat);
      spinner.position.y = 0.014;
      rotorGroup.add(spinner);

      // Two tapered airfoil blades (15.5" scaled cleanly so discs sit crisp without clipping)
      const propRadius = 0.245;
      [-1, 1].forEach((side) => {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(propRadius, 0.0038, 0.028), carbonMat);
        blade.position.set(side * (propRadius / 2), 0.002, 0);
        blade.rotation.x = side * (arm.dir === 'CCW' ? 0.14 : -0.14);
        blade.castShadow = true;
        rotorGroup.add(blade);

        const tip = new THREE.Mesh(
          new THREE.BoxGeometry(0.026, 0.004, 0.024),
          arm.dir === 'CCW'
            ? new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4, metalness: 0.2 })
            : orangeAccentMat
        );
        tip.position.set(side * (propRadius - 0.014), 0.002, 0);
        tip.rotation.x = side * (arm.dir === 'CCW' ? 0.14 : -0.14);
        rotorGroup.add(tip);
      });

      // Motion-blur spinning disc (visible dynamically as RPM climbs)
      const blurMat = new THREE.MeshBasicMaterial({
        color: arm.dir === 'CCW' ? 0x38bdf8 : 0xff8a57,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const blurDisc = new THREE.Mesh(new THREE.RingGeometry(0.04, propRadius, 40), blurMat);
      blurDisc.rotation.x = -Math.PI / 2;
      blurDisc.position.y = 0.004;
      rotorGroup.add(blurDisc);
      blurDiscMats.push(blurMat);

      armGroup.add(rotorGroup);
      rotorGroups.push(rotorGroup);

      // Tiny motor ID badge on top of motor mount
      const idTex = createLabelTexture(arm.label, arm.dir === 'CCW' ? '#38bdf8' : '#ff5c1b', '#0b0f17');
      const idBadge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.068, 0.02),
        new THREE.MeshBasicMaterial({ map: idTex, side: THREE.DoubleSide })
      );
      idBadge.position.set(dirX * 0.36, FRAME_Y + 0.028, dirZ * 0.36);
      idBadge.rotation.x = -Math.PI / 2;
      armGroup.add(idBadge);

      mainFrameGroup.add(armGroup);
    });
    registerPart(mainFrameGroup, 'propulsion');

    // 4. Internal Avionics Layer (Pixhawk 6C Mini, Pi 5 + NVMe, PM02, RP3 V2 ELRS)
    const pixhawk = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.022, 0.088), anodizedDarkMat);
    pixhawk.position.set(0, FRAME_Y + 0.056, -0.01);
    pixhawk.castShadow = true;
    topPlateGroup.add(pixhawk);

    const pixPad = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.006, 0.094), orangeAccentMat);
    pixPad.position.set(0, FRAME_Y + 0.042, -0.01);
    topPlateGroup.add(pixPad);

    const pixLabelTex = createLabelTexture('6C MINI ▲', '#ffffff', '#1e293b');
    const pixLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.058, 0.022),
      new THREE.MeshBasicMaterial({ map: pixLabelTex })
    );
    pixLabel.rotation.x = -Math.PI / 2;
    pixLabel.position.set(0, FRAME_Y + 0.068, -0.01);
    topPlateGroup.add(pixLabel);

    // Raspberry Pi 5 + NVMe companion stack between plates
    const piBoard = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.014, 0.062), pcbMat);
    piBoard.position.set(0, FRAME_Y + 0.004, 0.02);
    avionicsGroup.add(piBoard);
    const piCooler = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.045), aluminumMat);
    piCooler.position.set(0, FRAME_Y + 0.016, 0.02);
    avionicsGroup.add(piCooler);

    // ELRS RP3 V2 receiver + 90-degree diversity antennas
    const rxBox = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.01, 0.032), anodizedDarkMat);
    rxBox.position.set(-0.075, FRAME_Y + 0.002, 0.06);
    avionicsGroup.add(rxBox);
    [-1, 1].forEach((s) => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.095, 8), rubberMat);
      ant.position.set(-0.095, FRAME_Y + 0.002, 0.06 + s * 0.035);
      ant.rotation.x = s * (Math.PI / 4);
      ant.rotation.z = Math.PI / 2;
      avionicsGroup.add(ant);
    });
    registerPart(avionicsGroup, 'compute');
    registerPart(topPlateGroup, 'pixhawk');

    // 5. Micro M10 GPS + Compass Mast
    const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.145, 12), carbonMat);
    mastPole.position.set(0.075, FRAME_Y + 0.11, 0.075);
    mastPole.castShadow = true;
    gpsGroup.add(mastPole);
    const gpsPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.014, 24), anodizedDarkMat);
    gpsPuck.position.set(0.075, FRAME_Y + 0.185, 0.075);
    gpsPuck.castShadow = true;
    gpsGroup.add(gpsPuck);
    const gpsArrow = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.003, 0.026), orangeAccentMat);
    gpsArrow.position.set(0.075, FRAME_Y + 0.193, 0.072);
    gpsGroup.add(gpsArrow);
    registerPart(gpsGroup, 'gps');

    // 6. 0.70 kg Tri-Sensor Inspection Head (Unitree L2 + Pi HQ 16 mm + InfiRay Tiny1-C)
    const headPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.09), carbonMat);
    headPlate.position.set(0, FRAME_Y - 0.088, -0.145);
    payloadGroup.add(headPlate);

    // 4 rubber vibration dampers linking head to rails
    [
      [-0.045, -0.115],
      [0.045, -0.115],
      [-0.045, -0.17],
      [0.045, -0.17],
    ].forEach(([dx, dz]) => {
      const damper = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.038, 10), rubberMat);
      damper.position.set(dx, FRAME_Y - 0.066, dz);
      payloadGroup.add(damper);
    });

    // Unitree 4D LiDAR L2 cylinder + optical window
    const lidarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.032, 24), anodizedDarkMat);
    lidarBase.position.set(0, FRAME_Y - 0.112, -0.155);
    lidarBase.castShadow = true;
    payloadGroup.add(lidarBase);
    const lidarDome = new THREE.Mesh(new THREE.SphereGeometry(0.034, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), opticalGlassMat);
    lidarDome.rotation.x = Math.PI;
    lidarDome.position.set(0, FRAME_Y - 0.128, -0.155);
    payloadGroup.add(lidarDome);

    // LiDAR spinning scan fan (toggled by sensorsOn)
    const lidarFanMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const lidarFan = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.65, 28, 1, true), lidarFanMat);
    lidarFan.rotation.x = -Math.PI / 2;
    lidarFan.position.set(0, FRAME_Y - 0.12, -0.49);
    payloadGroup.add(lidarFan);

    // Pi HQ Camera (IMX477) + 16 mm lens (left side of head)
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.038, 0.022), anodizedDarkMat);
    camBody.position.set(-0.052, FRAME_Y - 0.115, -0.155);
    payloadGroup.add(camBody);
    const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.042, 20), aluminumMat);
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(-0.052, FRAME_Y - 0.115, -0.184);
    payloadGroup.add(camLens);
    const camGlass = new THREE.Mesh(new THREE.CircleGeometry(0.012, 18), opticalGlassMat);
    camGlass.rotation.y = Math.PI;
    camGlass.position.set(-0.052, FRAME_Y - 0.115, -0.206);
    payloadGroup.add(camGlass);

    // InfiRay Tiny1-C Thermal Core (right side of head)
    const thermBody = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.026), anodizedDarkMat);
    thermBody.position.set(0.052, FRAME_Y - 0.115, -0.155);
    payloadGroup.add(thermBody);
    const thermLens = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.024, 18), thermalLensMat);
    thermLens.rotation.x = Math.PI / 2;
    thermLens.position.set(0.052, FRAME_Y - 0.115, -0.175);
    payloadGroup.add(thermLens);

    const thermalConeMat = new THREE.MeshBasicMaterial({
      color: 0xff5c1b,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const thermalCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 4, 1, true), thermalConeMat);
    thermalCone.rotation.x = -Math.PI / 2;
    thermalCone.rotation.y = Math.PI / 4;
    thermalCone.position.set(0.052, FRAME_Y - 0.115, -0.46);
    payloadGroup.add(thermalCone);

    registerPart(payloadGroup, 'sensors');

    // Theme updater without tearing down WebGL context
    themeUpdaterRef.current = (dark: boolean) => {
      const nextBg = dark ? 0x060910 : 0xdfe6f0;
      scene.background = new THREE.Color(nextBg);
      scene.fog = new THREE.Fog(nextBg, 5.2, 13.5);
      floorMat.color.setHex(dark ? 0x080c13 : 0xd3dbe6);
      hemiLight.color.setHex(dark ? 0xb4d4ff : 0xf0f7ff);
      hemiLight.groundColor.setHex(dark ? 0x161b26 : 0x8b95a5);
      const oldPad = padTex;
      padTex = createPadTexture(dark, maxAniso);
      padMat.map = padTex;
      padMat.needsUpdate = true;
      oldPad.dispose();
    };

    // High-resolution screenshot exporter (renders synchronously right before reading pixels)
    captureFnRef.current = ({ title, subtitle, includeStamp = true }: ScreenshotOptions) => {
      try {
        controls.update();
        renderer.render(scene, camera);
        const src = renderer.domElement;
        if (!includeStamp) {
          return src.toDataURL('image/png');
        }
        const barH = Math.max(54, Math.round(src.height * 0.095));
        const out = document.createElement('canvas');
        out.width = src.width;
        out.height = src.height + barH;
        const ctx = out.getContext('2d');
        if (!ctx) return src.toDataURL('image/png');
        const isDark = stateRef.current.dark;
        ctx.drawImage(src, 0, 0);
        // Clean caption strip BELOW the 3D scene so zero pixels of the drone are obscured
        ctx.fillStyle = isDark ? '#0b0f17' : '#f8fafc';
        ctx.fillRect(0, src.height, out.width, barH);
        ctx.fillStyle = '#ff5c1b';
        ctx.fillRect(0, src.height, out.width, 3);
        const padX = Math.max(20, Math.round(out.width * 0.025));
        const titleSize = Math.max(14, Math.round(barH * 0.34));
        const subSize = Math.max(11, Math.round(barH * 0.24));
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.font = `700 ${titleSize}px "IBM Plex Mono", ui-monospace, monospace`;
        ctx.fillStyle = isDark ? '#ffffff' : '#0f172a';
        ctx.fillText(`TRIDAR · ${title}`, padX, src.height + barH * 0.42);
        if (subtitle) {
          ctx.font = `500 ${subSize}px "IBM Plex Mono", ui-monospace, monospace`;
          ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
          ctx.fillText(subtitle, padX, src.height + barH * 0.74);
        }
        ctx.textAlign = 'right';
        ctx.font = `600 ${subSize}px "IBM Plex Mono", ui-monospace, monospace`;
        ctx.fillStyle = '#ff5c1b';
        ctx.fillText(
          `VIEW: ${stateRef.current.cameraPreset.toUpperCase()}`,
          out.width - padX,
          src.height + barH * 0.42
        );
        ctx.font = `500 ${subSize}px "IBM Plex Mono", ui-monospace, monospace`;
        ctx.fillStyle = isDark ? '#64748b' : '#64748b';
        ctx.fillText(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          out.width - padX,
          src.height + barH * 0.74
        );
        return out.toDataURL('image/png');
      } catch {
        return null;
      }
    };

    // Click raycasting on drone parts
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableParts, true);
      if (hits.length > 0 && hits[0].object.userData.partId) {
        onPartSelectRef.current?.(hits[0].object.userData.partId);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Pre-compile shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver for crisp viewport sizing
    const handleResize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // ---- Simulation Loop State ----
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let simAlt = 0;
    let simPitch = 0;
    let simRoll = 0;
    let simYaw = 0;
    let simExplode = 0;
    let hoverBobPhase = 0;
    let prevAltFollow = 0;
    const motorThrottle: [number, number, number, number] = [0, 0, 0, 0];
    let lastTelemetryPush = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const s = stateRef.current;
      const dt = rawDt * (s.slowMo ? 0.25 : 1);
      const targets = computeTargets(s.power, s.maneuver);

      // Smooth damped kinematics
      simAlt = THREE.MathUtils.damp(simAlt, targets.altTarget, 3.2, dt);
      simPitch = THREE.MathUtils.damp(simPitch, targets.pitchDeg, 4.5, dt);
      simRoll = THREE.MathUtils.damp(simRoll, targets.rollDeg, 4.5, dt);
      simYaw += targets.yawRate * dt * 48; // degrees/sec
      simExplode = THREE.MathUtils.damp(simExplode, s.exploded, 5.2, rawDt);

      if (s.power === 'flying' || s.power === 'rtl') {
        hoverBobPhase += dt * 2.8;
      }
      const bob = s.power === 'flying' || s.power === 'rtl' ? Math.sin(hoverBobPhase) * 0.018 : 0;

      droneRoot.position.y = Math.max(0, simAlt + bob);
      droneRoot.rotation.x = THREE.MathUtils.degToRad(simPitch);
      droneRoot.rotation.z = THREE.MathUtils.degToRad(-simRoll);
      droneRoot.rotation.y = THREE.MathUtils.degToRad(simYaw);

      // Soft contact shadow fades & spreads with altitude
      const shScale = 1 + simAlt * 0.85;
      contactShadow.scale.set(shScale, shScale, 1);
      shadowMat.opacity = Math.max(0.14, 0.54 - simAlt * 0.34);

      // Smooth exploded-view layer separation
      skidsGroup.position.y = -simExplode * 0.14;
      payloadGroup.position.y = -simExplode * 0.08;
      payloadGroup.position.z = -simExplode * 0.06;
      railsBatteryGroup.position.y = -simExplode * 0.025;
      avionicsGroup.position.y = simExplode * 0.075;
      topPlateGroup.position.y = simExplode * 0.17;
      gpsGroup.position.y = simExplode * 0.25;

      // Spin M1–M4 propellers according to ArduPilot Quad-X mixer & direction
      let totalCurrent = s.power === 'off' ? 0 : 1.1; // avionics idle draw
      for (let i = 0; i < 4; i++) {
        motorThrottle[i] = THREE.MathUtils.damp(motorThrottle[i], targets.motorMix[i], 5.5, dt);
        const th = motorThrottle[i];
        const dirSign = armDefs[i].dir === 'CCW' ? 1 : -1;
        // Visual spin speed (full realism at slow-mo, smooth readable blur at normal speed)
        const omega = th * (s.slowMo ? 20 : 56);
        rotorGroups[i].rotation.y += dirSign * omega * dt;
        blurDiscMats[i].opacity = th > 0.2 ? Math.min(0.32, (th - 0.18) * 0.45) : 0;
        totalCurrent += Math.pow(th, 1.85) * 14.2;
      }

      // Sensor head active sweep & cones
      const sensorsLive = s.power !== 'off' && s.sensorsOn;
      lidarFan.visible = sensorsLive;
      thermalCone.visible = sensorsLive;
      if (sensorsLive) {
        const sweep = Math.sin(now * 0.0022) * 0.14;
        lidarFan.rotation.z = sweep;
        lidarFanMat.opacity = 0.2 + Math.sin(now * 0.006) * 0.06;
        thermalConeMat.opacity = 0.14 + Math.cos(now * 0.005) * 0.04;
      }

      // NeoPixel Arm LED status colors (static, clean — zero distracting flashing)
      for (let i = 0; i < 4; i++) {
        const lm = ledMaterials[i];
        const isFront = i === 0 || i === 2;
        if (s.power === 'off') {
          lm.color.setHex(0x1e293b);
          lm.emissive.setHex(0x000000);
          lm.emissiveIntensity = 0;
        } else if (s.power === 'estop') {
          _tmpColor.setHex(0xef4444);
          lm.color.copy(_tmpColor);
          lm.emissive.copy(_tmpColor);
          lm.emissiveIntensity = 2.0;
        } else if (s.power === 'standby') {
          _tmpColor.setHex(isFront ? 0x38bdf8 : 0xf59e0b);
          lm.color.copy(_tmpColor);
          lm.emissive.copy(_tmpColor);
          lm.emissiveIntensity = 0.9;
        } else if (s.power === 'armed') {
          _tmpColor.setHex(0xf59e0b);
          lm.color.copy(_tmpColor);
          lm.emissive.copy(_tmpColor);
          lm.emissiveIntensity = 1.6;
        } else if (s.power === 'rtl') {
          _tmpColor.setHex(0xff5c1b);
          lm.color.copy(_tmpColor);
          lm.emissive.copy(_tmpColor);
          lm.emissiveIntensity = 1.8;
        } else {
          _tmpColor.setHex(isFront ? 0x38bdf8 : 0x22c55e);
          lm.color.copy(_tmpColor);
          lm.emissive.copy(_tmpColor);
          lm.emissiveIntensity = 1.7;
        }
      }

      // Track drone altitude delta smoothly so Takeoff/Climb/Land keep the drone centered from any orbit angle
      const altFollow = simAlt * 0.72;
      const altDelta = altFollow - prevAltFollow;
      prevAltFollow = altFollow;
      if (Math.abs(altDelta) > 0.00001 && !camTransitionRef.current.active) {
        camera.position.y += altDelta;
        controls.target.y += altDelta;
      }

      // Smooth damped camera preset transitions
      if (camTransitionRef.current.active) {
        const p = CAMERA_PRESETS[camTransitionRef.current.preset];
        _camGoalPos.set(p.pos[0], p.pos[1] + altFollow, p.pos[2]);
        _camGoalTarget.set(p.target[0], p.target[1] + altFollow, p.target[2]);
        camera.position.lerp(_camGoalPos, 1 - Math.exp(-6.5 * rawDt));
        controls.target.lerp(_camGoalTarget, 1 - Math.exp(-6.5 * rawDt));
        if (
          camera.position.distanceTo(_camGoalPos) < 0.015 &&
          controls.target.distanceTo(_camGoalTarget) < 0.01
        ) {
          camTransitionRef.current.active = false;
        }
      }

      controls.update();

      // Hide floor & pad when orbiting underneath so Bottom view shows the belly & sensors clearly
      const showGround = camera.position.y > 0.025;
      floor.visible = showGround;
      padMesh.visible = showGround;
      contactShadow.visible = showGround;

      renderer.render(scene, camera);

      // Push live telemetry ~8 Hz (throttled to avoid excessive React re-renders)
      if (now - lastTelemetryPush > 130) {
        lastTelemetryPush = now;
        const voltage = s.power === 'off' ? 0 : Math.max(19.8, 25.0 - totalCurrent * 0.042);
        const avgThrottle = (motorThrottle[0] + motorThrottle[1] + motorThrottle[2] + motorThrottle[3]) / 4;
        const twr = s.power === 'off' ? 0 : Number((avgThrottle > 0.2 ? 1.79 : 1.79).toFixed(2));
        onTelemetryRef.current({
          altitudeM: Number((simAlt * 10).toFixed(1)),
          voltageV: Number(voltage.toFixed(1)),
          currentA: Number(totalCurrent.toFixed(1)),
          pitchDeg: Math.round(simPitch),
          rollDeg: Math.round(simRoll),
          yawDeg: Math.round(((simYaw % 360) + 360) % 360),
          twr,
          statusText: targets.statusText,
          motors: armDefs.map((a, i) => ({
            id: a.id,
            pos: i === 0 ? 'Front Right' : i === 1 ? 'Back Left' : i === 2 ? 'Front Left' : 'Back Right',
            dir: a.dir,
            rpm: Math.round(motorThrottle[i] * 7300 * (s.power === 'flying' ? 1.07 : 1)),
            throttlePct: Math.round(motorThrottle[i] * 100),
          })),
        });
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      envRT.dispose();
      carbonTex.dispose();
      padTex.dispose();
      shadowTex.dispose();
      batLabelTex.dispose();
      pixLabelTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material?.dispose();
        }
      });
      captureFnRef.current = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full touch-none" aria-label="Interactive 3D TRIDAR Drone Rig" />;
});

Tridar3DRig.displayName = 'Tridar3DRig';
