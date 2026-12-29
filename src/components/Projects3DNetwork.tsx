import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { VERIFIED_PROJECTS } from '../data/projects';
import { triggerCrystalBurst } from '../lib/glassEffects';
import { soundEffects } from '../lib/soundEffects';

export type Project3DNodeId = 'pearl-ai' | 'agampani' | 'tn-crix';

interface Projects3DNetworkProps {
  initialSelectedNode: Project3DNodeId;
  onSelectNodeChange: (nodeId: Project3DNodeId) => void;
  onBackToProjects: () => void;
}

type TechIconKey =
  | 'python'
  | 'flask'
  | 'javascript'
  | 'html'
  | 'css'
  | 'sqlalchemy'
  | 'neon'
  | 'ai-api'
  | 'fastapi'
  | 'postgresql'
  | 'razorpay'
  | 'groq';

interface TechNodeSpec {
  id: string;
  label: string;
  iconKey: TechIconKey;
  colorHex: number;
  colorCss: string;
}

interface NodeDescriptor {
  id: Project3DNodeId;
  label: string;
  subtitle: string;
  accentHex: number;
  accentCss: string;
  deepCss: string;
  secondaryCss: string;
  position: readonly [number, number, number];
  ringTilt: readonly [number, number];
  orbitTilt: readonly [number, number];
  orbitRadius: number;
  orbitSpeed: number;
  orbitDirection: 1 | -1;
  floatPhase: number;
  techNodes: readonly TechNodeSpec[];
}

// Single shared radius guaranteeing Pearl AI, AGAMPANI & TN CRIX have IDENTICAL diameter & geometry
const PROJECT_GLOBE_RADIUS = 1.24;
const HUB_RADIUS = 0.78;
const HUB_POSITION = new THREE.Vector3(0, 1.18, 0);

const PEARL_AI_TECH: readonly TechNodeSpec[] = [
  { id: 'pearl-python', label: 'Python', iconKey: 'python', colorHex: 0x60a5fa, colorCss: '#60A5FA' },
  { id: 'pearl-flask', label: 'Flask', iconKey: 'flask', colorHex: 0xa3e635, colorCss: '#A3E635' },
  { id: 'pearl-js', label: 'JavaScript', iconKey: 'javascript', colorHex: 0xfacc15, colorCss: '#FACC15' },
  { id: 'pearl-html', label: 'HTML', iconKey: 'html', colorHex: 0xfb923c, colorCss: '#FB923C' },
  { id: 'pearl-css', label: 'CSS', iconKey: 'css', colorHex: 0x38bdf8, colorCss: '#38BDF8' },
  { id: 'pearl-sqlalchemy', label: 'SQLAlchemy', iconKey: 'sqlalchemy', colorHex: 0xf472b6, colorCss: '#F472B6' },
  { id: 'pearl-neon', label: 'Neon', iconKey: 'neon', colorHex: 0x34d399, colorCss: '#34D399' },
  { id: 'pearl-ai-api', label: 'AI API Integration', iconKey: 'ai-api', colorHex: 0xc084fc, colorCss: '#C084FC' },
] as const;

const AGAMPANI_TECH: readonly TechNodeSpec[] = [
  { id: 'agampani-python', label: 'Python', iconKey: 'python', colorHex: 0x60a5fa, colorCss: '#60A5FA' },
  { id: 'agampani-fastapi', label: 'FastAPI', iconKey: 'fastapi', colorHex: 0x2dd4bf, colorCss: '#2DD4BF' },
  { id: 'agampani-js', label: 'JavaScript', iconKey: 'javascript', colorHex: 0xfacc15, colorCss: '#FACC15' },
  { id: 'agampani-postgres', label: 'PostgreSQL', iconKey: 'postgresql', colorHex: 0x818cf8, colorCss: '#818CF8' },
  { id: 'agampani-neon', label: 'Neon', iconKey: 'neon', colorHex: 0x34d399, colorCss: '#34D399' },
  { id: 'agampani-razorpay', label: 'Razorpay', iconKey: 'razorpay', colorHex: 0x22d3ee, colorCss: '#22D3EE' },
  { id: 'agampani-groq', label: 'Groq', iconKey: 'groq', colorHex: 0xf97316, colorCss: '#F97316' },
] as const;

// Symmetrical balanced triangular constellation with zero orbit overlap between neighboring globes
const NODE_DESCRIPTORS: readonly NodeDescriptor[] = [
  {
    id: 'pearl-ai',
    label: 'Pearl AI',
    subtitle: 'Personal AI Assistant',
    accentHex: 0xc8ff00,
    accentCss: '#C8FF00',
    deepCss: '#0D2614',
    secondaryCss: '#4AEF7A',
    position: [-4.55, 1.24, 0.08],
    ringTilt: [0.34, 0.16],
    orbitTilt: [0.36, 0.12],
    orbitRadius: 2.26,
    orbitSpeed: 0.24,
    orbitDirection: 1,
    floatPhase: 0,
    techNodes: PEARL_AI_TECH,
  },
  {
    id: 'agampani',
    label: 'AGAMPANI',
    subtitle: 'Home Services Platform',
    accentHex: 0xec4186,
    accentCss: '#EC4186',
    deepCss: '#290E22',
    secondaryCss: '#FF85B8',
    position: [4.55, 1.24, 0.08],
    ringTilt: [-0.34, -0.16],
    orbitTilt: [0.36, -0.12],
    orbitRadius: 2.26,
    orbitSpeed: 0.21,
    orbitDirection: -1,
    floatPhase: 2.1,
    techNodes: AGAMPANI_TECH,
  },
  {
    id: 'tn-crix',
    label: 'TN CRIX',
    subtitle: 'Details Pending',
    accentHex: 0xfef309,
    accentCss: '#FEF309',
    deepCss: '#29220A',
    secondaryCss: '#FFC43D',
    position: [0.0, -1.88, 0.22],
    ringTilt: [0.42, -0.18],
    orbitTilt: [0.38, 0.1],
    orbitRadius: 1.92,
    orbitSpeed: 0.28,
    orbitDirection: 1,
    floatPhase: 4.2,
    techNodes: [],
  },
] as const;

const ORBIT_ICON_SIZE = 0.56;
const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, -0.28, 0.1);

// Calculated outer bounding box covering all 3 equal globes, tilted orbits, badges & floating logos
const NETWORK_HALF_WIDTH = 7.75;
const NETWORK_HALF_HEIGHT = 4.2;
const CAMERA_FOV_DEG = 38;

interface ProjectInfoSummary {
  name: string;
  accentCss: string;
  status: string;
  description: string;
  technologies: string;
}

function getProjectInfoSummary(nodeId: Project3DNodeId): ProjectInfoSummary {
  if (nodeId === 'pearl-ai') {
    const project = VERIFIED_PROJECTS.find((item) => item.id === 'pearl-ai');
    return {
      name: project?.title ?? 'Pearl AI',
      accentCss: '#C8FF00',
      status: project?.status ?? 'BASIC MODEL – Further Development',
      description:
        project?.description ??
        'Personal AI Assistant · Basic Model with AI APIs, auth, chat history, image generation & file uploads.',
      technologies:
        project?.technology ??
        'Python (Flask), JavaScript, HTML/CSS, SQLAlchemy, AI API Integration',
    };
  }
  if (nodeId === 'agampani') {
    const project = VERIFIED_PROJECTS.find((item) => item.id === 'agampani');
    return {
      name: project?.title ?? 'AGAMPANI',
      accentCss: '#EC4186',
      status: project?.status ?? '🚧 Coming Soon',
      description:
        project?.description ??
        'On-demand platform connecting customers with nearby, verified home service professionals.',
      technologies:
        project?.technology ??
        'HTML, CSS, JavaScript, Python, FastAPI, Neon PostgreSQL, Razorpay, Groq',
    };
  }
  return {
    name: 'TN CRIX',
    accentCss: '#FEF309',
    status: 'Details Pending',
    description: 'Project details pending.',
    technologies: 'Not documented yet',
  };
}

function computeFitDistance(aspect: number): number {
  const safeAspect = Math.max(aspect, 0.55);
  const vFovRad = THREE.MathUtils.degToRad(CAMERA_FOV_DEG);
  const tanHalfV = Math.tan(vFovRad / 2);
  const tanHalfH = tanHalfV * safeAspect;
  // Extra breathing room for perspective offset of TN CRIX label (z = +1.67) and wide outward labels
  const distForHeight = (NETWORK_HALF_HEIGHT * 1.1) / tanHalfV;
  const distForWidth = (NETWORK_HALF_WIDTH * 1.08) / tanHalfH;
  return THREE.MathUtils.clamp(Math.max(distForHeight, distForWidth), 11.2, 36);
}

function getFittedCameraPos(distance: number): THREE.Vector3 {
  return new THREE.Vector3(
    DEFAULT_CAMERA_TARGET.x,
    DEFAULT_CAMERA_TARGET.y + distance * 0.11,
    DEFAULT_CAMERA_TARGET.z + distance * 0.994
  );
}

/**
 * Computes exact surface-to-surface pipe placement between two spherical nodes
 * so every pipe starts and ends cleanly on its connected node surfaces.
 */
function alignSurfacePipe(
  mesh: THREE.Mesh,
  centerA: THREE.Vector3,
  radiusA: number,
  centerB: THREE.Vector3,
  radiusB: number,
  thickness: number
): number {
  _dirVec.subVectors(centerB, centerA);
  const centerDist = _dirVec.length();
  if (centerDist <= radiusA + radiusB + 0.02) {
    mesh.visible = false;
    return 0;
  }
  mesh.visible = true;
  _dirVec.divideScalar(centerDist);
  _startVec.copy(centerA).addScaledVector(_dirVec, radiusA);
  _endVec.copy(centerB).addScaledVector(_dirVec, -radiusB);
  const pipeLength = _startVec.distanceTo(_endVec);
  _midVec.addVectors(_startVec, _endVec).multiplyScalar(0.5);
  mesh.position.copy(_midVec);
  _quat.setFromUnitVectors(_upVec, _dirVec);
  mesh.quaternion.copy(_quat);
  mesh.scale.set(thickness, pipeLength, thickness);
  return pipeLength;
}

// Reusable module-scoped math helpers (zero GC inside render loop)
const _pointer = new THREE.Vector2();
const _dirVec = new THREE.Vector3();
const _startVec = new THREE.Vector3();
const _endVec = new THREE.Vector3();
const _midVec = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _vecTmp = new THREE.Vector3();
const _camDirVec = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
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

// Module-scoped procedural 2D canvas caches for instant re-entry
const labelCanvasCache = new Map<string, HTMLCanvasElement>();
const techLabelCanvasCache = new Map<string, { canvas: HTMLCanvasElement; widthPx: number; heightPx: number }>();
const techIconCanvasCache = new Map<string, HTMLCanvasElement>();
const planetSurfaceCache = new Map<string, HTMLCanvasElement>();
const glowSpriteCache = new Map<string, HTMLCanvasElement>();
let floorDeckCanvasCache: HTMLCanvasElement | null = null;
let starPointCanvasCache: HTMLCanvasElement | null = null;

function createSeededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function getOrCreatePlanetSurfaceCanvas(
  key: string,
  deepCss: string,
  accentCss: string,
  secondaryCss: string,
  seed: number
): HTMLCanvasElement {
  const cached = planetSurfaceCache.get(key);
  if (cached) return cached;

  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const rand = createSeededRand(seed);
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0, '#091B1E');
    baseGrad.addColorStop(0.25, deepCss);
    baseGrad.addColorStop(0.52, '#061517');
    baseGrad.addColorStop(0.78, deepCss);
    baseGrad.addColorStop(1, '#08181A');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 14; i++) {
      const y = rand() * h;
      const bandH = 8 + rand() * 22;
      const grad = ctx.createLinearGradient(0, y, 0, y + bandH);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.5, i % 3 === 0 ? accentCss : secondaryCss);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.07 + rand() * 0.1;
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, w, bandH);
    }

    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = accentCss;
    ctx.lineWidth = 1.4;
    for (let lat = 1; lat <= 5; lat++) {
      const y = (h / 6) * lat;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.14;
    ctx.lineWidth = 1.1;
    for (let lon = 0; lon < 12; lon++) {
      const x = (w / 12) * lon;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    for (let i = 0; i < 20; i++) {
      const sx = rand() * w;
      const sy = 28 + rand() * (h - 56);
      const ex = sx + (rand() - 0.5) * 90;
      const ey = sy + (rand() - 0.5) * 32;
      ctx.globalAlpha = 0.3 + rand() * 0.35;
      ctx.strokeStyle = i % 2 === 0 ? accentCss : secondaryCss;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + ex) * 0.5, sy - 10 + rand() * 20, ex, ey);
      ctx.stroke();

      ctx.globalAlpha = 0.85;
      ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : accentCss;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2 + rand() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const eqGrad = ctx.createLinearGradient(0, h * 0.44, 0, h * 0.56);
    eqGrad.addColorStop(0, 'rgba(0,0,0,0)');
    eqGrad.addColorStop(0.5, accentCss);
    eqGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = eqGrad;
    ctx.fillRect(0, h * 0.44, w, h * 0.12);
    ctx.globalAlpha = 1;
  }

  planetSurfaceCache.set(key, canvas);
  return canvas;
}

function getOrCreateGlowCanvas(colorCss: string): HTMLCanvasElement {
  const cached = glowSpriteCache.get(colorCss);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, colorCss);
    grad.addColorStop(0.28, colorCss);
    grad.addColorStop(0.62, 'rgba(6, 22, 23, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 0.58;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 1;
  }

  glowSpriteCache.set(colorCss, canvas);
  return canvas;
}

function getOrCreateStarPointCanvas(): HTMLCanvasElement {
  if (starPointCanvasCache) return starPointCanvasCache;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.82)');
    grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.16)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  starPointCanvasCache = canvas;
  return canvas;
}

function getOrCreateFloorDeckCanvas(): HTMLCanvasElement {
  if (floorDeckCanvasCache) return floorDeckCanvasCache;
  const size = 512;
  const cx = size / 2;
  const cy = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(cx, cy, 16, cx, cy, size * 0.48);
    grad.addColorStop(0, 'rgba(48, 229, 209, 0.15)');
    grad.addColorStop(0.38, 'rgba(236, 65, 134, 0.08)');
    grad.addColorStop(0.7, 'rgba(200, 255, 0, 0.04)');
    grad.addColorStop(1, 'rgba(6, 22, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const ringSpecs = [
      { r: 92, color: 'rgba(48, 229, 209, 0.25)', lw: 1.4 },
      { r: 158, color: 'rgba(236, 65, 134, 0.2)', lw: 1.4 },
      { r: 222, color: 'rgba(200, 255, 0, 0.16)', lw: 1.6 },
    ];
    for (const rs of ringSpecs) {
      ctx.beginPath();
      ctx.arc(cx, cy, rs.r, 0, Math.PI * 2);
      ctx.strokeStyle = rs.color;
      ctx.lineWidth = rs.lw;
      ctx.stroke();
    }
  }
  floorDeckCanvasCache = canvas;
  return canvas;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function getOrCreatePlanetLabelCanvas(
  title: string,
  subtitle: string,
  accentCss: string,
  isHub: boolean
): HTMLCanvasElement {
  const key = `planet-v3|${isHub ? 'h' : 'n'}|${title}|${subtitle}|${accentCss}`;
  const cached = labelCanvasCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = isHub ? 440 : 560;
  canvas.height = isHub ? 116 : 156;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const padX = 20;
    const padY = 16;
    const w = canvas.width - padX * 2;
    const h = canvas.height - padY * 2;

    ctx.save();
    ctx.shadowColor = accentCss;
    ctx.shadowBlur = 16;
    drawRoundedRectPath(ctx, padX, padY, w, h, 26);
    ctx.fillStyle = isHub ? 'rgba(6, 22, 24, 0.94)' : 'rgba(5, 19, 21, 0.95)';
    ctx.fill();
    ctx.restore();

    drawRoundedRectPath(ctx, padX, padY, w, h, 26);
    ctx.lineWidth = isHub ? 3.5 : 4.2;
    ctx.strokeStyle = accentCss;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isHub) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 40px system-ui, -apple-system, sans-serif';
      ctx.fillText(title, canvas.width / 2, canvas.height / 2 + 1);
    } else {
      ctx.fillStyle = accentCss;
      ctx.font = '800 54px system-ui, -apple-system, sans-serif';
      ctx.fillText(title, canvas.width / 2, 60);

      if (subtitle) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.font = '600 26px system-ui, -apple-system, sans-serif';
        ctx.fillText(subtitle, canvas.width / 2, 108);
      }
    }
  }

  labelCanvasCache.set(key, canvas);
  return canvas;
}

function getOrCreateTechLabelCanvas(
  label: string,
  colorCss: string
): { canvas: HTMLCanvasElement; widthPx: number; heightPx: number } {
  const key = `tech-v1|${label}|${colorCss}`;
  const cached = techLabelCanvasCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  const measureCtx = canvas.getContext('2d');
  const font = '700 34px system-ui, -apple-system, sans-serif';
  let textW = label.length * 20;
  if (measureCtx) {
    measureCtx.font = font;
    textW = Math.ceil(measureCtx.measureText(label).width);
  }

  const padH = 38;
  const widthPx = Math.max(150, textW + padH * 2);
  const heightPx = 76;
  canvas.width = widthPx;
  canvas.height = heightPx;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    const mx = 8;
    const my = 8;
    const rw = widthPx - mx * 2;
    const rh = heightPx - my * 2;

    ctx.save();
    ctx.shadowColor = colorCss;
    ctx.shadowBlur = 10;
    drawRoundedRectPath(ctx, mx, my, rw, rh, 18);
    ctx.fillStyle = 'rgba(5, 20, 22, 0.93)';
    ctx.fill();
    ctx.restore();

    drawRoundedRectPath(ctx, mx, my, rw, rh, 18);
    ctx.lineWidth = 3;
    ctx.strokeStyle = colorCss;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, widthPx / 2, heightPx / 2 + 1);
  }

  const entry = { canvas, widthPx, heightPx };
  techLabelCanvasCache.set(key, entry);
  return entry;
}

function createPlanetLabelSprite(
  title: string,
  subtitle: string,
  accentCss: string,
  maxAnisotropy: number,
  isHub = false
): { sprite: THREE.Sprite; texture: THREE.CanvasTexture } {
  const canvas = getOrCreatePlanetLabelCanvas(title, subtitle, accentCss, isHub);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 4);
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(isHub ? 1.82 : 2.38, isHub ? 0.48 : 0.66, 1);
  sprite.renderOrder = 30;
  return { sprite, texture };
}

function drawTechLogoVector(ctx: CanvasRenderingContext2D, iconKey: TechIconKey, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (iconKey) {
    case 'python': {
      // Classic interlocking blue & gold Python dual blocks
      ctx.fillStyle = '#3B82F6';
      drawRoundedRectPath(ctx, -s * 0.42, -s * 0.46, s * 0.6, s * 0.42, s * 0.14);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      drawRoundedRectPath(ctx, -s * 0.18, s * 0.04, s * 0.6, s * 0.42, s * 0.14);
      ctx.fill();
      ctx.fillStyle = '#081C1D';
      ctx.beginPath();
      ctx.arc(-s * 0.22, -s * 0.28, s * 0.065, 0, Math.PI * 2);
      ctx.arc(s * 0.22, s * 0.28, s * 0.065, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'flask': {
      // Minimal glowing laboratory Erlenmeyer flask
      ctx.strokeStyle = '#C8FF00';
      ctx.lineWidth = s * 0.1;
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, -s * 0.42);
      ctx.lineTo(s * 0.18, -s * 0.42);
      ctx.moveTo(-s * 0.12, -s * 0.42);
      ctx.lineTo(-s * 0.12, -s * 0.1);
      ctx.lineTo(-s * 0.42, s * 0.36);
      ctx.lineTo(s * 0.42, s * 0.36);
      ctx.lineTo(s * 0.12, -s * 0.1);
      ctx.lineTo(s * 0.12, -s * 0.42);
      ctx.stroke();
      ctx.fillStyle = 'rgba(200, 255, 0, 0.72)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.28, s * 0.14);
      ctx.lineTo(s * 0.28, s * 0.14);
      ctx.lineTo(s * 0.38, s * 0.32);
      ctx.lineTo(-s * 0.38, s * 0.32);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'javascript': {
      drawRoundedRectPath(ctx, -s * 0.46, -s * 0.46, s * 0.92, s * 0.92, s * 0.18);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
      ctx.fillStyle = '#0B1618';
      ctx.font = `900 ${Math.round(s * 0.56)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('JS', 0, s * 0.06);
      break;
    }
    case 'html': {
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, -s * 0.44);
      ctx.lineTo(s * 0.42, -s * 0.44);
      ctx.lineTo(s * 0.33, s * 0.3);
      ctx.lineTo(0, s * 0.46);
      ctx.lineTo(-s * 0.33, s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(s * 0.52)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('5', 0, 0);
      break;
    }
    case 'css': {
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, -s * 0.44);
      ctx.lineTo(s * 0.42, -s * 0.44);
      ctx.lineTo(s * 0.33, s * 0.3);
      ctx.lineTo(0, s * 0.46);
      ctx.lineTo(-s * 0.33, s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(s * 0.52)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('3', 0, 0);
      break;
    }
    case 'sqlalchemy': {
      // Layered pink/crimson database cylinders + alchemy arc
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = s * 0.095;
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.24, s * 0.34, s * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, -s * 0.24);
      ctx.lineTo(-s * 0.34, s * 0.2);
      ctx.moveTo(s * 0.34, -s * 0.24);
      ctx.lineTo(s * 0.34, s * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, s * 0.2, s * 0.34, s * 0.14, 0, 0, Math.PI);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(s * 0.26)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SQL', 0, s * 0.04);
      break;
    }
    case 'neon': {
      // Neon glowing rounded emerald frame with crisp diagonal inner bolt cut
      drawRoundedRectPath(ctx, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, s * 0.2);
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = s * 0.12;
      ctx.stroke();
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, s * 0.28);
      ctx.lineTo(-s * 0.18, -s * 0.24);
      ctx.lineTo(s * 0.2, s * 0.28);
      ctx.lineTo(s * 0.2, -s * 0.26);
      ctx.strokeStyle = '#6EE7B7';
      ctx.lineWidth = s * 0.11;
      ctx.stroke();
      break;
    }
    case 'ai-api': {
      // AI neural spark / API constellation nodes
      ctx.fillStyle = '#C084FC';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.44);
      ctx.quadraticCurveTo(s * 0.1, -s * 0.1, s * 0.44, 0);
      ctx.quadraticCurveTo(s * 0.1, s * 0.1, 0, s * 0.44);
      ctx.quadraticCurveTo(-s * 0.1, s * 0.1, -s * 0.44, 0);
      ctx.quadraticCurveTo(-s * 0.1, -s * 0.1, 0, -s * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'fastapi': {
      ctx.fillStyle = '#14B8A6';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(s * 0.08, -s * 0.36);
      ctx.lineTo(-s * 0.22, s * 0.05);
      ctx.lineTo(s * 0.02, s * 0.05);
      ctx.lineTo(-s * 0.08, s * 0.36);
      ctx.lineTo(s * 0.22, -s * 0.05);
      ctx.lineTo(-s * 0.02, -s * 0.05);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'postgresql': {
      ctx.fillStyle = '#6366F1';
      ctx.beginPath();
      ctx.arc(0, -s * 0.06, s * 0.4, Math.PI, 0, false);
      ctx.lineTo(s * 0.32, s * 0.38);
      ctx.lineTo(0, s * 0.24);
      ctx.lineTo(-s * 0.32, s * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(s * 0.42)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PG', 0, -s * 0.02);
      break;
    }
    case 'razorpay': {
      ctx.fillStyle = '#22D3EE';
      ctx.beginPath();
      ctx.moveTo(s * 0.04, -s * 0.44);
      ctx.lineTo(s * 0.36, -s * 0.44);
      ctx.lineTo(s * 0.08, s * 0.44);
      ctx.lineTo(-s * 0.14, s * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, -s * 0.06);
      ctx.lineTo(s * 0.04, -s * 0.22);
      ctx.lineTo(-s * 0.16, s * 0.44);
      ctx.lineTo(-s * 0.34, s * 0.44);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'groq': {
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = s * 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `900 ${Math.round(s * 0.42)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('G', 0, s * 0.03);
      break;
    }
  }

  ctx.restore();
}

function getOrCreateTechIconCanvas(iconKey: TechIconKey, colorCss: string): HTMLCanvasElement {
  const key = `icon-v1|${iconKey}|${colorCss}`;
  const cached = techIconCanvasCache.get(key);
  if (cached) return cached;

  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Glowing outer neon medallion aura
    const aura = ctx.createRadialGradient(cx, cy, 24, cx, cy, 78);
    aura.addColorStop(0, colorCss);
    aura.addColorStop(0.58, 'rgba(8, 28, 29, 0.36)');
    aura.addColorStop(1, 'rgba(8, 28, 29, 0)');
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 1;

    // Dark futuristic glass circle body
    ctx.save();
    ctx.shadowColor = colorCss;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(7, 23, 25, 0.94)';
    ctx.fill();
    ctx.restore();

    // Specular rim & gradient border
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = colorCss;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.stroke();

    // Recognizable technology logo vector
    drawTechLogoVector(ctx, iconKey, cx, cy, 62);
  }

  techIconCanvasCache.set(key, canvas);
  return canvas;
}

function createTechOrbitIconSprite(
  iconKey: TechIconKey,
  colorCss: string,
  maxAnisotropy: number
): { sprite: THREE.Sprite; texture: THREE.CanvasTexture } {
  const canvas = getOrCreateTechIconCanvas(iconKey, colorCss);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 4);
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(ORBIT_ICON_SIZE, ORBIT_ICON_SIZE, 1);
  sprite.renderOrder = 21;
  return { sprite, texture };
}

function createTechLabelSprite(
  label: string,
  colorCss: string,
  maxAnisotropy: number
): { sprite: THREE.Sprite; texture: THREE.CanvasTexture; baseW: number; baseH: number } {
  const { canvas, widthPx, heightPx } = getOrCreateTechLabelCanvas(label, colorCss);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 4);
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const worldH = 0.22;
  const worldW = (widthPx / heightPx) * worldH;
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(worldW, worldH, 1);
  sprite.renderOrder = 22;
  return { sprite, texture, baseW: worldW, baseH: worldH };
}

interface SharedNodeResources {
  metalRingMat: THREE.MeshStandardMaterial;
  capMat: THREE.MeshStandardMaterial;
  hitMat: THREE.MeshBasicMaterial;
  nodeOctaGeo: THREE.OctahedronGeometry;
  projectGlobeGeo: THREE.SphereGeometry;
  projectAtmoGeo: THREE.SphereGeometry;
  projectInnerTintGeo: THREE.SphereGeometry;
  projectHitGeo: THREE.SphereGeometry;
  satGeo: THREE.SphereGeometry;
  unitPipeGeo: THREE.CylinderGeometry;
  unitSheathGeo: THREE.CylinderGeometry;
  miniOrbitRingGeo: THREE.TorusGeometry;
}

interface SatelliteOrbitRuntime {
  pivot: THREE.Group;
  speed: number;
  baseAngle: number;
}

interface TechNodeRuntime {
  id: string;
  projectId: Project3DNodeId;
  orbitAngleBase: number;
  floatPhase: number;
  floatSpeed: number;
  spinSpeed: number;
  localPos: THREE.Vector3;
  worldPos: THREE.Vector3;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  iconSprite: THREE.Sprite;
  iconMat: THREE.SpriteMaterial;
  miniRing: THREE.Mesh;
  miniRingMat: THREE.MeshBasicMaterial;
  glowSprite: THREE.Sprite;
  glowMat: THREE.SpriteMaterial;
  labelSprite: THREE.Sprite;
  labelMat: THREE.SpriteMaterial;
  labelBaseW: number;
  labelBaseH: number;
  pipeMesh: THREE.Mesh;
  pipeMat: THREE.MeshStandardMaterial;
  sheathMesh: THREE.Mesh;
  sheathMat: THREE.MeshBasicMaterial;
  pulseSprite: THREE.Sprite;
  pulseSpeed: number;
  pulsePhase: number;
  scaleCurrent: number;
}

function createNetworkPlanetGroup(
  idKey: string,
  accentHex: number,
  accentCss: string,
  deepCss: string,
  secondaryCss: string,
  radius: number,
  ringTilt: readonly [number, number],
  seed: number,
  isHub: boolean,
  shared: SharedNodeResources
): {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  planetMat: THREE.MeshPhysicalMaterial;
  coreMat: THREE.MeshStandardMaterial;
  ringMat: THREE.MeshStandardMaterial;
  outerRingPivot: THREE.Group;
  innerRing: THREE.Mesh;
  planetMesh: THREE.Mesh;
  innerCore: THREE.Mesh;
  glowMat: THREE.SpriteMaterial;
  haloMat: THREE.MeshBasicMaterial;
  satellites: SatelliteOrbitRuntime[];
  textures: THREE.Texture[];
} {
  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];

  const surfaceTex = new THREE.CanvasTexture(
    getOrCreatePlanetSurfaceCanvas(idKey, deepCss, accentCss, secondaryCss, seed)
  );
  surfaceTex.colorSpace = THREE.SRGBColorSpace;
  surfaceTex.wrapS = THREE.RepeatWrapping;
  surfaceTex.needsUpdate = true;
  textures.push(surfaceTex);

  const glowTex = new THREE.CanvasTexture(getOrCreateGlowCanvas(accentCss));
  glowTex.colorSpace = THREE.SRGBColorSpace;
  glowTex.needsUpdate = true;
  textures.push(glowTex);

  const glowMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: isHub ? 0.62 : 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowSprite = new THREE.Sprite(glowMat);
  glowSprite.scale.setScalar(radius * 3.15);
  glowSprite.renderOrder = 1;
  group.add(glowSprite);

  // Luminous glowing crystal core visible right through every transparent glass globe
  const coreMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: isHub ? 1.5 : 1.3,
    roughness: 0.14,
    metalness: 0.18,
  });
  const innerCore = new THREE.Mesh(shared.nodeOctaGeo, coreMat);
  innerCore.scale.setScalar(radius * 0.36);
  innerCore.renderOrder = 4;
  group.add(innerCore);

  // Shared exact geometry for all 3 project globes (Pearl AI, AGAMPANI & TN CRIX identical diameter)
  const globeGeo = isHub ? new THREE.SphereGeometry(radius, 32, 24) : shared.projectGlobeGeo;
  const atmoGeo = isHub ? new THREE.SphereGeometry(radius * 1.07, 26, 20) : shared.projectAtmoGeo;
  const hitGeo = isHub ? new THREE.SphereGeometry(radius * 1.4, 12, 10) : shared.projectHitGeo;

  const planetMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(accentCss).lerp(new THREE.Color('#081C1D'), 0.42),
    map: surfaceTex,
    emissiveMap: surfaceTex,
    emissive: accentHex,
    emissiveIntensity: isHub ? 0.8 : 0.62,
    metalness: 0.32,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: isHub ? 0.88 : 0.62,
    depthWrite: false,
  });
  const planetMesh = new THREE.Mesh(globeGeo, planetMat);
  planetMesh.renderOrder = 6;
  group.add(planetMesh);

  if (!isHub) {
    const innerTintMat = new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const innerTintShell = new THREE.Mesh(shared.projectInnerTintGeo, innerTintMat);
    innerTintShell.renderOrder = 2;
    group.add(innerTintShell);
  }

  const atmoMat = new THREE.MeshPhysicalMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.15,
    roughness: 0.05,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false,
  });
  const atmoShell = new THREE.Mesh(atmoGeo, atmoMat);
  atmoShell.renderOrder = 7;
  group.add(atmoShell);

  const outerRingPivot = new THREE.Group();
  outerRingPivot.rotation.set(ringTilt[0], ringTilt[1], 0);
  group.add(outerRingPivot);

  const ringMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: isHub ? 1.1 : 0.9,
    metalness: 0.78,
    roughness: 0.18,
  });
  const outerRingRadius = radius * 1.24;
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(outerRingRadius, radius * 0.036, 10, 56),
    ringMat
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRingPivot.add(outerRing);

  const haloMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: isHub ? 0.3 : 0.2,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const haloRing = new THREE.Mesh(
    new THREE.RingGeometry(radius * 1.3, radius * 1.44, 52),
    haloMat
  );
  haloRing.rotation.x = Math.PI / 2;
  haloRing.renderOrder = 2;
  outerRingPivot.add(haloRing);

  const satellites: SatelliteOrbitRuntime[] = [];
  const satCount = isHub ? 3 : 2;
  const satMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const satHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < satCount; i++) {
    const satPivot = new THREE.Group();
    const baseAngle = (i / satCount) * Math.PI * 2;
    satPivot.rotation.y = baseAngle;
    const sat = new THREE.Mesh(shared.satGeo, satMat);
    sat.scale.setScalar(isHub ? 0.068 : 0.058);
    sat.position.set(outerRingRadius, 0, 0);
    const satGlow = new THREE.Sprite(satHaloMat);
    satGlow.scale.setScalar(isHub ? 0.32 : 0.28);
    sat.add(satGlow);
    satPivot.add(sat);
    outerRingPivot.add(satPivot);
    satellites.push({
      pivot: satPivot,
      speed: isHub ? 0.72 : 0.62,
      baseAngle,
    });
  }

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.11, radius * 0.02, 8, 48),
    shared.metalRingMat
  );
  innerRing.rotation.set(-ringTilt[0] * 0.85, Math.PI / 3 + ringTilt[1], 0.35);
  group.add(innerRing);

  const capGeo = new THREE.CylinderGeometry(radius * 0.14, radius * 0.24, radius * 0.09, 16);
  const topCap = new THREE.Mesh(capGeo, shared.capMat);
  topCap.position.y = radius * 1.01;
  group.add(topCap);

  const bottomCap = new THREE.Mesh(capGeo, shared.capMat);
  bottomCap.rotation.x = Math.PI;
  bottomCap.position.y = -radius * 1.01;
  group.add(bottomCap);

  const hitMesh = new THREE.Mesh(hitGeo, shared.hitMat);
  hitMesh.layers.set(1);
  group.add(hitMesh);

  return {
    group,
    hitMesh,
    planetMat,
    coreMat,
    ringMat,
    outerRingPivot,
    innerRing,
    planetMesh,
    innerCore,
    glowMat,
    haloMat,
    satellites,
    textures,
  };
}

export function Projects3DNetwork({
  initialSelectedNode,
  onSelectNodeChange,
  onBackToProjects,
}: Projects3DNetworkProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);
  const [selectedNode, setSelectedNode] =
    useState<Project3DNodeId>(initialSelectedNode);

  const selectedIdRef = useRef<Project3DNodeId>(initialSelectedNode);
  const onSelectCallbackRef = useRef(onSelectNodeChange);
  onSelectCallbackRef.current = onSelectNodeChange;
  const resetViewRef = useRef<(() => void) | null>(null);

  // Fit strictly between Header and SiteFooter so document height never grows past 1 viewport
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const el = containerRef.current;
    if (!el) return;

    const headerEl = document.querySelector('header');
    const footerEl = document.querySelector('footer');

    const updateHeight = () => {
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const headerH = headerEl ? headerEl.getBoundingClientRect().height : 84;
      const footerH = footerEl ? footerEl.getBoundingClientRect().height : 70;
      const available = Math.max(Math.floor(vh - headerH - footerH), 360);
      el.style.height = `${available}px`;
    };

    updateHeight();

    const ro = new ResizeObserver(updateHeight);
    if (headerEl) ro.observe(headerEl);
    if (footerEl) ro.observe(footerEl);
    window.addEventListener('resize', updateHeight);
    window.visualViewport?.addEventListener('resize', updateHeight);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateHeight);
      window.visualViewport?.removeEventListener('resize', updateHeight);
      el.style.height = '';
    };
  }, []);

  // Pause background 2D particle canvas while full-viewport 3D WebGL scene is active
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(
      new CustomEvent('portfolio:overlay-blur', {
        detail: { source: 'projects-3d', active: true },
      })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent('portfolio:overlay-blur', {
          detail: { source: 'projects-3d', active: false },
        })
      );
    };
  }, []);

  // Lock page scrolling strictly while 3D Project Network is open; restore on exit
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevHtmlOverscroll = htmlEl.style.overscrollBehavior;
    const prevBodyOverscroll = bodyEl.style.overscrollBehavior;

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';
    htmlEl.style.overscrollBehavior = 'none';
    bodyEl.style.overscrollBehavior = 'none';

    const preventBackgroundScroll = (event: WheelEvent | TouchEvent) => {
      const mountEl = canvasMountRef.current;
      if (mountEl && event.target instanceof Node && mountEl.contains(event.target)) {
        if (event.type === 'wheel') {
          event.preventDefault();
        }
        return;
      }
      event.preventDefault();
    };

    window.addEventListener('wheel', preventBackgroundScroll, { passive: false });
    window.addEventListener('touchmove', preventBackgroundScroll, { passive: false });

    return () => {
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
      htmlEl.style.overscrollBehavior = prevHtmlOverscroll;
      bodyEl.style.overscrollBehavior = prevBodyOverscroll;
      window.removeEventListener('wheel', preventBackgroundScroll);
      window.removeEventListener('touchmove', preventBackgroundScroll);
    };
  }, []);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D project and technology network connecting Pearl AI, AGAMPANI, and TN CRIX'
    );
    mountEl.replaceChildren();
    mountEl.appendChild(renderer.domElement);

    const width = Math.max(mountEl.clientWidth, 320);
    const height = Math.max(mountEl.clientHeight, 260);
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x061617);
    scene.fog = new THREE.FogExp2(0x061617, 0.016);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const initialAspect = width / height;
    let fitDistance = computeFitDistance(initialAspect);

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, initialAspect, 0.1, 120);
    camera.position.copy(getFittedCameraPos(fitDistance));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_CAMERA_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    // Keep hero layout oriented cleanly (gentle sway in loop instead of full flip hiding tech balls)
    controls.autoRotate = false;
    controls.enablePan = false;
    controls.minDistance = Math.max(fitDistance * 0.45, 5.2);
    controls.maxDistance = fitDistance * 1.4;
    controls.minPolarAngle = 0.5;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.rotateSpeed = 0.68;
    controls.zoomSpeed = 0.85;
    controls.update();

    let userHasDragged = false;
    const handleControlsStart = () => {
      userHasDragged = true;
    };
    controls.addEventListener('start', handleControlsStart);

    resetViewRef.current = () => {
      userHasDragged = false;
      const nextAspect = camera.aspect || initialAspect;
      fitDistance = computeFitDistance(nextAspect);
      camera.position.copy(getFittedCameraPos(fitDistance));
      controls.target.copy(DEFAULT_CAMERA_TARGET);
      controls.update();
    };

    // Studio lighting tuned for dark metallic planets + vivid glowing tech nodes
    const hemiLight = new THREE.HemisphereLight(0xa3f3f6, 0x0b2022, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7e6, 2.2);
    keyLight.position.set(6, 9, 10);
    scene.add(keyLight);

    const rimPink = new THREE.DirectionalLight(0xec4186, 1.35);
    rimPink.position.set(-9, -1, -5);
    scene.add(rimPink);

    const rimLime = new THREE.DirectionalLight(0xc8ff00, 1.0);
    rimLime.position.set(8, -2, 5);
    scene.add(rimLime);

    const rimViolet = new THREE.DirectionalLight(0xa855f7, 1.15);
    rimViolet.position.set(0, 6, -8);
    scene.add(rimViolet);

    const centerGlowLight = new THREE.PointLight(0x30e5d1, 2.6, 18, 1.6);
    centerGlowLight.position.set(0, 0.7, 2.2);
    scene.add(centerGlowLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Subtle holographic floor disc sized cleanly inside the canvas footprint
    const deckTex = new THREE.CanvasTexture(getOrCreateFloorDeckCanvas());
    deckTex.colorSpace = THREE.SRGBColorSpace;
    const deckPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(9.0, 9.0),
      new THREE.MeshBasicMaterial({
        map: deckTex,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    deckPlane.rotation.x = -Math.PI / 2;
    deckPlane.position.y = -2.55;
    scene.add(deckPlane);

    // Refined soft radial starfield
    const starPointTex = new THREE.CanvasTexture(getOrCreateStarPointCanvas());
    starPointTex.colorSpace = THREE.SRGBColorSpace;
    const starCount = 170;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [0xc8ff00, 0xec4186, 0xfef309, 0x30e5d1, 0xffffff];
    const tmpColor = new THREE.Color();
    const starRand = createSeededRand(2026);
    for (let i = 0; i < starCount; i++) {
      const theta = starRand() * Math.PI * 2;
      const phi = Math.acos(2 * starRand() - 1);
      const dist = 10.5 + starRand() * 11.0;
      starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * dist;
      starPositions[i * 3 + 1] = Math.cos(phi) * dist * 0.52;
      starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * dist - 2.0;
      tmpColor.setHex(palette[Math.floor(starRand() * palette.length)]);
      starColors[i * 3] = tmpColor.r;
      starColors[i * 3 + 1] = tmpColor.g;
      starColors[i * 3 + 2] = tmpColor.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.24,
      map: starPointTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Shared GPU geometries & materials (disposed once cleanly via Set deduplication)
    const sharedResources: SharedNodeResources = {
      metalRingMat: new THREE.MeshStandardMaterial({
        color: 0xd9ecee,
        metalness: 0.94,
        roughness: 0.14,
      }),
      capMat: new THREE.MeshStandardMaterial({
        color: 0xc2dfe2,
        metalness: 0.92,
        roughness: 0.18,
      }),
      hitMat: new THREE.MeshBasicMaterial({ visible: false }),
      nodeOctaGeo: new THREE.OctahedronGeometry(1, 0),
      projectGlobeGeo: new THREE.SphereGeometry(PROJECT_GLOBE_RADIUS, 40, 30),
      projectAtmoGeo: new THREE.SphereGeometry(PROJECT_GLOBE_RADIUS * 1.055, 32, 24),
      projectInnerTintGeo: new THREE.SphereGeometry(PROJECT_GLOBE_RADIUS * 0.97, 28, 22),
      projectHitGeo: new THREE.SphereGeometry(PROJECT_GLOBE_RADIUS * 1.25, 16, 12),
      satGeo: new THREE.SphereGeometry(1, 10, 8),
      unitPipeGeo: new THREE.CylinderGeometry(1, 1, 1, 10, 1),
      unitSheathGeo: new THREE.CylinderGeometry(1, 1, 1, 10, 1, true),
      miniOrbitRingGeo: new THREE.TorusGeometry(ORBIT_ICON_SIZE * 0.62, 0.015, 8, 28),
    };

    const disposableTextures: THREE.Texture[] = [deckTex, starPointTex];

    // Central PROJECTS Hub Planet
    const hubNode = createNetworkPlanetGroup(
      'hub-projects',
      0x30e5d1,
      '#30E5D1',
      '#092529',
      '#84FFF1',
      HUB_RADIUS,
      [0.34, -0.2],
      101,
      true,
      sharedResources
    );
    hubNode.group.position.copy(HUB_POSITION);
    const hubLabel = createPlanetLabelSprite('PROJECTS', '', '#30E5D1', maxAnisotropy, true);
    hubLabel.sprite.position.set(0, HUB_RADIUS + 0.62, 0.25);
    hubNode.group.add(hubLabel.sprite);
    disposableTextures.push(...hubNode.textures, hubLabel.texture);
    scene.add(hubNode.group);

    const clickableProjectMeshes: THREE.Mesh[] = [];
    const clickableTechMeshes: THREE.Mesh[] = [];

    interface DataPulseRuntime {
      mesh: THREE.Sprite;
      projectId: Project3DNodeId;
      start: THREE.Vector3;
      end: THREE.Vector3;
      startRadius: number;
      endRadius: number;
      speed: number;
      phase: number;
    }
    const dataPulses: DataPulseRuntime[] = [];

    interface OrbitalSparkRuntime {
      mesh: THREE.Mesh;
      glowSprite: THREE.Sprite;
      baseAngle: number;
      speed: number;
      floatPhase: number;
    }

    interface ProjectNodeRuntime {
      descriptor: NodeDescriptor;
      basePos: THREE.Vector3;
      worldPos: THREE.Vector3;
      group: THREE.Group;
      orbitTrackGroup: THREE.Group;
      orbitRingMat: THREE.MeshBasicMaterial;
      secondaryOrbitRingMat: THREE.MeshBasicMaterial;
      planetMat: THREE.MeshPhysicalMaterial;
      coreMat: THREE.MeshStandardMaterial;
      ringMat: THREE.MeshStandardMaterial;
      glowMat: THREE.SpriteMaterial;
      haloMat: THREE.MeshBasicMaterial;
      hubPipe: THREE.Mesh;
      hubPipeMat: THREE.MeshStandardMaterial;
      hubSheath: THREE.Mesh;
      hubSheathMat: THREE.MeshBasicMaterial;
      innerRing: THREE.Mesh;
      planetMesh: THREE.Mesh;
      innerCore: THREE.Mesh;
      satellites: SatelliteOrbitRuntime[];
      techNodes: TechNodeRuntime[];
      orbitalSparks: OrbitalSparkRuntime[];
      scaleCurrent: number;
    }

    const nodeRuntimes = new Map<Project3DNodeId, ProjectNodeRuntime>();
    const techRuntimes = new Map<string, TechNodeRuntime>();
    const seeds: Record<Project3DNodeId, number> = {
      'pearl-ai': 307,
      agampani: 521,
      'tn-crix': 733,
    };

    const orbitOriginLocal = new THREE.Vector3(0, 0, 0);
    const techHitGeo = new THREE.SphereGeometry(ORBIT_ICON_SIZE * 0.72, 10, 8);
    const orbitSparkGeo = new THREE.SphereGeometry(0.085, 12, 10);

    for (const desc of NODE_DESCRIPTORS) {
      const hasTechOrbit = desc.techNodes.length > 0;
      const basePos = new THREE.Vector3(desc.position[0], desc.position[1], desc.position[2]);
      const built = createNetworkPlanetGroup(
        desc.id,
        desc.accentHex,
        desc.accentCss,
        desc.deepCss,
        desc.secondaryCss,
        PROJECT_GLOBE_RADIUS,
        desc.ringTilt,
        seeds[desc.id],
        false,
        sharedResources
      );
      built.group.position.copy(basePos);

      // Position project title badge cleanly above Pearl AI/AGAMPANI and below TN CRIX
      const label = createPlanetLabelSprite(
        desc.label,
        desc.subtitle,
        desc.accentCss,
        maxAnisotropy,
        false
      );
      label.sprite.position.set(
        0,
        hasTechOrbit ? PROJECT_GLOBE_RADIUS + 0.56 : -(PROJECT_GLOBE_RADIUS + 0.56),
        0.25
      );
      built.group.add(label.sprite);
      disposableTextures.push(...built.textures, label.texture);

      built.hitMesh.userData.projectId = desc.id;
      clickableProjectMeshes.push(built.hitMesh);
      scene.add(built.group);

      // Exact surface-to-surface main connecting pipe from Hub → Project Globe
      const hubPipeMat = new THREE.MeshStandardMaterial({
        color: desc.accentHex,
        emissive: desc.accentHex,
        emissiveIntensity: 0.72,
        metalness: 0.45,
        roughness: 0.22,
        transparent: true,
        opacity: 0.9,
      });
      const hubPipe = new THREE.Mesh(sharedResources.unitPipeGeo, hubPipeMat);
      scene.add(hubPipe);

      const hubSheathMat = new THREE.MeshBasicMaterial({
        color: desc.accentHex,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const hubSheath = new THREE.Mesh(sharedResources.unitSheathGeo, hubSheathMat);
      scene.add(hubSheath);

      const worldPos = basePos.clone();
      alignSurfacePipe(hubPipe, HUB_POSITION, HUB_RADIUS, worldPos, PROJECT_GLOBE_RADIUS, 0.048);
      alignSurfacePipe(hubSheath, HUB_POSITION, HUB_RADIUS, worldPos, PROJECT_GLOBE_RADIUS, 0.105);

      // Two glowing animated data-pulse packets streaming strictly surface-to-surface
      const pulseTex = new THREE.CanvasTexture(getOrCreateGlowCanvas(desc.accentCss));
      pulseTex.colorSpace = THREE.SRGBColorSpace;
      disposableTextures.push(pulseTex);
      const pulseMat = new THREE.SpriteMaterial({
        map: pulseTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      for (let p = 0; p < 2; p++) {
        const pulse = new THREE.Sprite(pulseMat);
        pulse.scale.setScalar(0.36);
        scene.add(pulse);
        dataPulses.push({
          mesh: pulse,
          projectId: desc.id,
          start: p === 0 ? HUB_POSITION : worldPos,
          end: p === 0 ? worldPos : HUB_POSITION,
          startRadius: p === 0 ? HUB_RADIUS : PROJECT_GLOBE_RADIUS,
          endRadius: p === 0 ? PROJECT_GLOBE_RADIUS : HUB_RADIUS,
          speed: 0.3 + p * 0.07,
          phase: p * 0.5 + desc.floatPhase * 0.17,
        });
      }

      // Tilted 3D circular orbital system around each equal-sized project globe
      const orbitTrackGroup = new THREE.Group();
      orbitTrackGroup.rotation.set(desc.orbitTilt[0], desc.orbitTilt[1], 0);
      built.group.add(orbitTrackGroup);

      // Primary glowing circular orbital track (laid flat in XZ plane before tilt)
      const orbitRingMat = new THREE.MeshBasicMaterial({
        color: desc.accentHex,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const primaryOrbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(desc.orbitRadius, 0.022, 10, 72),
        orbitRingMat
      );
      primaryOrbitRing.rotation.x = Math.PI / 2;
      primaryOrbitRing.renderOrder = 3;
      orbitTrackGroup.add(primaryOrbitRing);

      // Secondary counter-tilted thin violet accent ring for multi-layer depth
      const secondaryOrbitRingMat = new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const secondaryOrbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(desc.orbitRadius * 1.045, 0.011, 8, 72),
        secondaryOrbitRingMat
      );
      secondaryOrbitRing.rotation.set(Math.PI / 2 + 0.18, 0.14, 0);
      secondaryOrbitRing.renderOrder = 3;
      orbitTrackGroup.add(secondaryOrbitRing);

      // Mount orbiting floating technology logo medallions (or luminous energy sparks for TN CRIX)
      const planetTechNodes: TechNodeRuntime[] = [];
      const orbitalSparks: OrbitalSparkRuntime[] = [];

      if (hasTechOrbit) {
        const iconCount = desc.techNodes.length;
        for (let i = 0; i < iconCount; i++) {
          const spec = desc.techNodes[i];
          const orbitAngleBase = (i / iconCount) * Math.PI * 2;
          const localPos = new THREE.Vector3(
            Math.cos(orbitAngleBase) * desc.orbitRadius,
            0,
            Math.sin(orbitAngleBase) * desc.orbitRadius
          );

          const techGroup = new THREE.Group();
          techGroup.position.copy(localPos);

          // Soft radial aura behind each orbiting logo medallion
          const techGlowTex = new THREE.CanvasTexture(getOrCreateGlowCanvas(spec.colorCss));
          techGlowTex.colorSpace = THREE.SRGBColorSpace;
          disposableTextures.push(techGlowTex);
          const techGlowMat = new THREE.SpriteMaterial({
            map: techGlowTex,
            transparent: true,
            opacity: 0.62,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const techGlowSprite = new THREE.Sprite(techGlowMat);
          techGlowSprite.scale.setScalar(ORBIT_ICON_SIZE * 1.9);
          techGlowSprite.renderOrder = 19;
          techGroup.add(techGlowSprite);

          // Custom recognizable vector logo medallion
          const techIcon = createTechOrbitIconSprite(spec.iconKey, spec.colorCss, maxAnisotropy);
          disposableTextures.push(techIcon.texture);
          const iconMat = techIcon.sprite.material as THREE.SpriteMaterial;
          techGroup.add(techIcon.sprite);

          // Spinning mini 3D orbital halo ring framing each floating technology logo
          const miniRingMat = new THREE.MeshBasicMaterial({
            color: spec.colorHex,
            transparent: true,
            opacity: 0.78,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const miniRing = new THREE.Mesh(sharedResources.miniOrbitRingGeo, miniRingMat);
          miniRing.rotation.set(0.75 + i * 0.3, i * 0.5, 0);
          miniRing.renderOrder = 20;
          techGroup.add(miniRing);

          // Short readable technology label nestled cleanly underneath the logo
          const techLabel = createTechLabelSprite(spec.label, spec.colorCss, maxAnisotropy);
          disposableTextures.push(techLabel.texture);
          techLabel.sprite.position.set(
            0,
            -(ORBIT_ICON_SIZE * 0.5 + techLabel.baseH * 0.5 + 0.06),
            0
          );
          techGroup.add(techLabel.sprite);

          // Generous invisible hit sphere for smooth hover feedback
          const techHit = new THREE.Mesh(techHitGeo, sharedResources.hitMat);
          techHit.layers.set(1);
          techHit.userData.techId = spec.id;
          techHit.userData.projectId = desc.id;
          techGroup.add(techHit);
          clickableTechMeshes.push(techHit);

          orbitTrackGroup.add(techGroup);

          // Dynamic glowing tether connecting globe surface → orbiting technology logo
          const pipeMat = new THREE.MeshStandardMaterial({
            color: spec.colorHex,
            emissive: spec.colorHex,
            emissiveIntensity: 0.85,
            metalness: 0.38,
            roughness: 0.22,
            transparent: true,
            opacity: 0.62,
            depthWrite: false,
          });
          const pipeMesh = new THREE.Mesh(sharedResources.unitPipeGeo, pipeMat);
          pipeMesh.renderOrder = 5;
          orbitTrackGroup.add(pipeMesh);

          const sheathMat = new THREE.MeshBasicMaterial({
            color: spec.colorHex,
            transparent: true,
            opacity: 0.18,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const sheathMesh = new THREE.Mesh(sharedResources.unitSheathGeo, sheathMat);
          sheathMesh.renderOrder = 4;
          orbitTrackGroup.add(sheathMesh);

          // Small glowing particle travelling continuously along each orbiting tether
          const tetherPulseMat = new THREE.SpriteMaterial({
            map: techGlowTex,
            color: 0xffffff,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const pulseSprite = new THREE.Sprite(tetherPulseMat);
          pulseSprite.scale.setScalar(0.18);
          pulseSprite.renderOrder = 15;
          orbitTrackGroup.add(pulseSprite);

          alignSurfacePipe(
            pipeMesh,
            orbitOriginLocal,
            PROJECT_GLOBE_RADIUS,
            localPos,
            ORBIT_ICON_SIZE * 0.42,
            0.011
          );
          alignSurfacePipe(
            sheathMesh,
            orbitOriginLocal,
            PROJECT_GLOBE_RADIUS,
            localPos,
            ORBIT_ICON_SIZE * 0.42,
            0.028
          );

          const rt: TechNodeRuntime = {
            id: spec.id,
            projectId: desc.id,
            orbitAngleBase,
            floatPhase: desc.floatPhase + i * 0.95,
            floatSpeed: 1.15 + (i % 3) * 0.24,
            spinSpeed: 0.85 + (i % 4) * 0.18,
            localPos,
            worldPos: basePos.clone().add(localPos),
            group: techGroup,
            hitMesh: techHit,
            iconSprite: techIcon.sprite,
            iconMat,
            miniRing,
            miniRingMat,
            glowSprite: techGlowSprite,
            glowMat: techGlowMat,
            labelSprite: techLabel.sprite,
            labelMat: techLabel.sprite.material as THREE.SpriteMaterial,
            labelBaseW: techLabel.baseW,
            labelBaseH: techLabel.baseH,
            pipeMesh,
            pipeMat,
            sheathMesh,
            sheathMat,
            pulseSprite,
            pulseSpeed: 0.42 + (i % 3) * 0.1,
            pulsePhase: (i / iconCount) + desc.floatPhase * 0.13,
            scaleCurrent: 1,
          };
          planetTechNodes.push(rt);
          techRuntimes.set(spec.id, rt);
        }
      } else {
        // TN CRIX: zero invented technologies — luminous orbiting energy sparks on equal-sized globe
        const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfff8b0 });
        const sparkGlowMat = new THREE.SpriteMaterial({
          map: pulseTex,
          color: 0xffffff,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        for (let s = 0; s < 3; s++) {
          const baseAngle = (s / 3) * Math.PI * 2;
          const sparkMesh = new THREE.Mesh(orbitSparkGeo, sparkMat);
          const glowSprite = new THREE.Sprite(sparkGlowMat);
          glowSprite.scale.setScalar(0.5);
          sparkMesh.add(glowSprite);
          sparkMesh.position.set(
            Math.cos(baseAngle) * desc.orbitRadius,
            0,
            Math.sin(baseAngle) * desc.orbitRadius
          );
          sparkMesh.renderOrder = 14;
          orbitTrackGroup.add(sparkMesh);
          orbitalSparks.push({
            mesh: sparkMesh,
            glowSprite,
            baseAngle,
            speed: desc.orbitSpeed * 1.15,
            floatPhase: s * 2.1,
          });
        }
      }

      nodeRuntimes.set(desc.id, {
        descriptor: desc,
        basePos,
        worldPos,
        group: built.group,
        orbitTrackGroup,
        orbitRingMat,
        secondaryOrbitRingMat,
        planetMat: built.planetMat,
        coreMat: built.coreMat,
        ringMat: built.ringMat,
        glowMat: built.glowMat,
        haloMat: built.haloMat,
        hubPipe,
        hubPipeMat,
        hubSheath,
        hubSheathMat,
        innerRing: built.innerRing,
        planetMesh: built.planetMesh,
        innerCore: built.innerCore,
        satellites: built.satellites,
        techNodes: planetTechNodes,
        orbitalSparks,
        scaleCurrent: 1,
      });
    }

    // Subtle curved background constellation arc linking Pearl AI ↔ AGAMPANI cleanly BEHIND the hub
    const pearlRt = nodeRuntimes.get('pearl-ai');
    const agampaniRt = nodeRuntimes.get('agampani');
    const tnCrixRt = nodeRuntimes.get('tn-crix');
    const curvedLinkMats: THREE.MeshBasicMaterial[] = [];

    const addCurvedArc = (a: THREE.Vector3, b: THREE.Vector3, control: THREE.Vector3, opacity: number) => {
      const curve = new THREE.QuadraticBezierCurve3(a.clone(), control, b.clone());
      const geo = new THREE.TubeGeometry(curve, 36, 0.015, 6, false);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x8be2e6,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      curvedLinkMats.push(mat);
      scene.add(new THREE.Mesh(geo, mat));
    };

    if (pearlRt && agampaniRt) {
      addCurvedArc(
        pearlRt.basePos,
        agampaniRt.basePos,
        new THREE.Vector3(0, 2.2, -3.2),
        0.24
      );
    }
    if (pearlRt && tnCrixRt) {
      addCurvedArc(
        pearlRt.basePos,
        tnCrixRt.basePos,
        new THREE.Vector3(-2.6, -2.55, -2.1),
        0.2
      );
    }
    if (agampaniRt && tnCrixRt) {
      addCurvedArc(
        agampaniRt.basePos,
        tnCrixRt.basePos,
        new THREE.Vector3(2.6, -2.55, -2.1),
        0.2
      );
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let hoveredProjectId: Project3DNodeId | null = null;
    let hoveredTechId: string | null = null;
    let disposed = false;
    let isTabHidden = document.hidden;
    let rafId = 0;
    let timeoutId = 0;
    const startMs = performance.now();
    let lastTimeMs = startMs;

    const applyVisualStates = (selectedId: Project3DNodeId) => {
      for (const [id, rt] of nodeRuntimes.entries()) {
        const isSelected = id === selectedId;
        const isHovered = id === hoveredProjectId;
        rt.coreMat.emissiveIntensity = isSelected ? 2.1 : isHovered ? 1.65 : 1.25;
        rt.planetMat.emissiveIntensity = isSelected ? 0.88 : isHovered ? 0.72 : 0.52;
        rt.planetMat.opacity = isSelected ? 0.68 : isHovered ? 0.64 : 0.58;
        rt.ringMat.emissiveIntensity = isSelected ? 1.5 : isHovered ? 1.18 : 0.82;
        rt.glowMat.opacity = isSelected ? 0.68 : isHovered ? 0.54 : 0.36;
        rt.haloMat.opacity = isSelected ? 0.42 : isHovered ? 0.28 : 0.16;
        rt.hubPipeMat.emissiveIntensity = isSelected ? 1.35 : isHovered ? 1.0 : 0.55;
        rt.hubPipeMat.opacity = isSelected ? 1.0 : isHovered ? 0.92 : 0.68;
        rt.hubSheathMat.opacity = isSelected ? 0.36 : isHovered ? 0.28 : 0.16;
        rt.orbitRingMat.opacity = isSelected ? 0.78 : isHovered ? 0.64 : 0.44;
        rt.secondaryOrbitRingMat.opacity = isSelected ? 0.52 : isHovered ? 0.42 : 0.28;

        for (const tech of rt.techNodes) {
          const isTechHovered = tech.id === hoveredTechId;
          tech.miniRingMat.opacity = isTechHovered
            ? 1.0
            : isSelected
              ? 0.85
              : 0.56;
          tech.glowMat.opacity = isTechHovered
            ? 0.95
            : isSelected
              ? 0.68
              : 0.42;
          tech.pipeMat.emissiveIntensity = isTechHovered
            ? 1.65
            : isSelected
              ? 1.05
              : 0.55;
          tech.pipeMat.opacity = isTechHovered
            ? 0.98
            : isSelected
              ? 0.78
              : 0.46;
          tech.sheathMat.opacity = isTechHovered
            ? 0.38
            : isSelected
              ? 0.22
              : 0.1;
          tech.labelMat.opacity = isTechHovered ? 1.0 : isSelected ? 0.96 : 0.82;
        }
      }
    };

    const scheduleAfterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(() => {
          timeoutId = 0;
          cb();
        }, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        timeoutId = 0;
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(() => {
            timeoutId = 0;
            cb();
          }, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    };

    applyVisualStates(selectedIdRef.current);

    const updateDynamicElements = (elapsed: number, dt: number) => {
      // Gentle subtle parallax sway before user interacts so tech clusters stay front & readable
      if (!prefersReducedMotion && !isSoftwareGl && !userHasDragged) {
        const swayAngle = Math.sin(elapsed * 0.22) * 0.12;
        const dist = camera.position.distanceTo(controls.target);
        camera.position.x = DEFAULT_CAMERA_TARGET.x + Math.sin(swayAngle) * dist;
        camera.position.z = DEFAULT_CAMERA_TARGET.z + Math.cos(swayAngle) * dist * 0.994;
        camera.position.y = DEFAULT_CAMERA_TARGET.y + dist * 0.11 + Math.sin(elapsed * 0.18) * 0.25;
      }

      if (!prefersReducedMotion) {
        hubNode.planetMesh.rotation.y += dt * 0.22;
        hubNode.innerCore.rotation.y -= dt * 0.7;
        hubNode.innerRing.rotation.x -= dt * 0.42;
        hubNode.innerRing.rotation.z += dt * 0.2;
        hubNode.group.position.y = HUB_POSITION.y + Math.sin(elapsed * 0.95) * 0.06;
        for (const sat of hubNode.satellites) {
          sat.pivot.rotation.y = sat.baseAngle + elapsed * sat.speed;
        }
        starField.rotation.y = elapsed * 0.015;
        deckPlane.rotation.z = elapsed * 0.032;
      }

      const hubWorldPos = hubNode.group.position;

      for (const [id, rt] of nodeRuntimes.entries()) {
        if (!prefersReducedMotion) {
          rt.planetMesh.rotation.y += dt * 0.26;
          rt.innerCore.rotation.y += dt * 0.62;
          rt.innerRing.rotation.x -= dt * 0.34;
          rt.worldPos.set(
            rt.basePos.x,
            rt.basePos.y + Math.sin(elapsed * 1.05 + rt.descriptor.floatPhase) * 0.08,
            rt.basePos.z
          );
          rt.group.position.copy(rt.worldPos);
          for (const sat of rt.satellites) {
            sat.pivot.rotation.y = sat.baseAngle + elapsed * sat.speed;
          }
        }

        const targetScale =
          id === selectedIdRef.current ? 1.07 : id === hoveredProjectId ? 1.04 : 1.0;
        rt.scaleCurrent = THREE.MathUtils.damp(rt.scaleCurrent, targetScale, 8, dt);
        rt.group.scale.setScalar(rt.scaleCurrent);

        const effectivePlanetRadius = PROJECT_GLOBE_RADIUS * rt.scaleCurrent;

        // Recompute Hub → Planet surface-to-surface pipe exactly every frame
        alignSurfacePipe(
          rt.hubPipe,
          hubWorldPos,
          HUB_RADIUS,
          rt.worldPos,
          effectivePlanetRadius,
          id === selectedIdRef.current ? 0.056 : 0.044
        );
        alignSurfacePipe(
          rt.hubSheath,
          hubWorldPos,
          HUB_RADIUS,
          rt.worldPos,
          effectivePlanetRadius,
          id === selectedIdRef.current ? 0.12 : 0.095
        );

        // Animate orbiting sparks on TN CRIX's circular track (zero invented tech)
        for (const spark of rt.orbitalSparks) {
          const angle = prefersReducedMotion
            ? spark.baseAngle
            : spark.baseAngle + elapsed * spark.speed * rt.descriptor.orbitDirection;
          const bobY = prefersReducedMotion
            ? 0
            : Math.sin(elapsed * 1.4 + spark.floatPhase) * 0.09;
          spark.mesh.position.set(
            Math.cos(angle) * rt.descriptor.orbitRadius,
            bobY,
            Math.sin(angle) * rt.descriptor.orbitRadius
          );
        }

        // Update parent & tilted orbit track world matrices for accurate camera-relative depth cues
        rt.group.updateMatrixWorld(true);
        _camDirVec.subVectors(camera.position, rt.worldPos).normalize();

        // Layered 3D circular orbital revolution, float bob, tilt spin & tether pulses
        for (const tech of rt.techNodes) {
          const isTechHovered = tech.id === hoveredTechId;
          const angle = prefersReducedMotion
            ? tech.orbitAngleBase
            : tech.orbitAngleBase +
              elapsed * rt.descriptor.orbitSpeed * rt.descriptor.orbitDirection;
          const floatY = prefersReducedMotion
            ? 0
            : Math.sin(elapsed * tech.floatSpeed + tech.floatPhase) * 0.12;

          tech.localPos.set(
            Math.cos(angle) * rt.descriptor.orbitRadius,
            floatY,
            Math.sin(angle) * rt.descriptor.orbitRadius
          );
          tech.group.position.copy(tech.localPos);

          // World-space position relative to parent globe center for camera depth fading
          tech.worldPos.copy(tech.localPos).applyMatrix4(rt.orbitTrackGroup.matrixWorld);
          const camDepthDot = _vecTmp.subVectors(tech.worldPos, rt.worldPos).dot(_camDirVec);
          const depthRatio = THREE.MathUtils.clamp(
            (camDepthDot / (rt.descriptor.orbitRadius * rt.scaleCurrent) + 1) * 0.5,
            0,
            1
          );
          const isInFront = camDepthDot >= 0;

          // Subtle independent rotation & spinning 3D mini halo ring around each logo
          if (!prefersReducedMotion) {
            tech.iconMat.rotation =
              Math.sin(elapsed * tech.spinSpeed + tech.floatPhase) * 0.13;
            tech.miniRing.rotation.x += dt * (0.95 + (tech.spinSpeed - 0.85) * 0.6);
            tech.miniRing.rotation.y += dt * (1.25 + (tech.floatSpeed - 1.15) * 0.8);
          }

          // Smooth depth-aware scaling + hover pop
          const depthScale = isTechHovered ? 1.0 : 0.9 + depthRatio * 0.16;
          const targetTechScale = (isTechHovered ? 1.24 : 1.0) * depthScale;
          tech.scaleCurrent = THREE.MathUtils.damp(tech.scaleCurrent, targetTechScale, 10, dt);
          tech.group.scale.setScalar(tech.scaleCurrent);

          // Keep labels crisp and well-proportioned across hover & depth scale
          const labelBoost = isTechHovered ? 1.14 : 0.94 + depthRatio * 0.12;
          const inverseScale = labelBoost / tech.scaleCurrent;
          tech.labelSprite.scale.set(
            tech.labelBaseW * inverseScale,
            tech.labelBaseH * inverseScale,
            1
          );

          // Layer front-arc icons over the glass globe and back-arc icons behind the glass
          tech.glowSprite.renderOrder = isInFront ? 20 : 2;
          tech.miniRing.renderOrder = isInFront ? 21 : 3;
          tech.iconSprite.renderOrder = isInFront ? 22 : 3;
          tech.labelSprite.renderOrder = isInFront ? 23 : 4;

          const baseAlpha = isTechHovered
            ? 1.0
            : id === selectedIdRef.current
              ? 0.98
              : 0.86;
          const depthAlpha = isTechHovered ? 1.0 : 0.72 + depthRatio * 0.28;
          tech.iconMat.opacity = isTechHovered ? 1.0 : baseAlpha * depthAlpha;
          tech.labelMat.opacity = isTechHovered ? 1.0 : baseAlpha * depthAlpha;
          tech.miniRingMat.opacity = isTechHovered
            ? 1.0
            : (id === selectedIdRef.current ? 0.82 : 0.56) * depthAlpha;

          // Update dynamic tether pipe connecting globe surface → orbiting icon
          const iconEdgeRadius = ORBIT_ICON_SIZE * 0.42 * tech.scaleCurrent;
          alignSurfacePipe(
            tech.pipeMesh,
            orbitOriginLocal,
            PROJECT_GLOBE_RADIUS,
            tech.localPos,
            iconEdgeRadius,
            isTechHovered ? 0.018 : 0.011
          );
          alignSurfacePipe(
            tech.sheathMesh,
            orbitOriginLocal,
            PROJECT_GLOBE_RADIUS,
            tech.localPos,
            iconEdgeRadius,
            isTechHovered ? 0.044 : 0.026
          );

          // Animate glowing energy particle streaming smoothly along the moving tether
          if (!prefersReducedMotion) {
            const pt = (elapsed * tech.pulseSpeed + tech.pulsePhase) % 1;
            const len = tech.localPos.length();
            if (len > PROJECT_GLOBE_RADIUS + iconEdgeRadius) {
              const sDist = PROJECT_GLOBE_RADIUS;
              const eDist = len - iconEdgeRadius;
              const currDist = THREE.MathUtils.lerp(sDist, eDist, pt);
              tech.pulseSprite.position
                .copy(tech.localPos)
                .multiplyScalar(currDist / len);
              tech.pulseSprite.visible = true;
              const fade = Math.sin(pt * Math.PI);
              tech.pulseSprite.scale.setScalar(0.12 + fade * 0.14);
            } else {
              tech.pulseSprite.visible = false;
            }
          } else {
            tech.pulseSprite.visible = false;
          }
        }
      }

      // Stream glowing data pulses cleanly along surface-to-surface span
      for (const pulse of dataPulses) {
        const t = (elapsed * pulse.speed + pulse.phase) % 1;
        _dirVec.subVectors(pulse.end, pulse.start);
        const len = _dirVec.length();
        if (len > pulse.startRadius + pulse.endRadius) {
          _dirVec.divideScalar(len);
          _startVec.copy(pulse.start).addScaledVector(_dirVec, pulse.startRadius);
          _endVec.copy(pulse.end).addScaledVector(_dirVec, -pulse.endRadius);
          _vecTmp.lerpVectors(_startVec, _endVec, t);
          pulse.mesh.position.copy(_vecTmp);
          const fade = Math.sin(t * Math.PI);
          pulse.mesh.scale.setScalar(0.24 + fade * 0.28);
        }
      }
    };

    const cancelScheduledFrames = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (timeoutId) {
        window.clearTimeout(timeoutId);
        timeoutId = 0;
      }
    };

    const tick = (nowMs: number) => {
      rafId = 0;
      if (disposed || isTabHidden) {
        return;
      }
      const dt = Math.min((nowMs - lastTimeMs) / 1000, 0.05);
      const elapsed = (nowMs - startMs) / 1000;
      lastTimeMs = nowMs;

      updateDynamicElements(elapsed, dt);
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(() => tick(performance.now()));
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || isTabHidden || rafId || timeoutId) return;
      lastTimeMs = performance.now();
      if (isSoftwareGl) {
        tick(lastTimeMs);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        cancelScheduledFrames();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    // Paint initial frame immediately with accurate surface-to-surface pipes
    updateDynamicElements(0, 0);
    renderer.render(scene, camera);
    if (!isTabHidden) {
      startLoop();
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownPos: { x: number; y: number } | null = null;
    let lastHoverCheck = 0;

    const pickTarget = (
      clientX: number,
      clientY: number
    ): { projectId: Project3DNodeId | null; techId: string | null } => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return { projectId: null, techId: null };
      }
      _pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);

      const techHits = raycaster.intersectObjects(clickableTechMeshes, false);
      if (techHits.length > 0) {
        const data = techHits[0].object.userData;
        return {
          projectId: (data.projectId as Project3DNodeId | undefined) ?? null,
          techId: (data.techId as string | undefined) ?? null,
        };
      }

      const projectHits = raycaster.intersectObjects(clickableProjectMeshes, false);
      if (projectHits.length > 0) {
        return {
          projectId: (projectHits[0].object.userData.projectId as Project3DNodeId | undefined) ?? null,
          techId: null,
        };
      }

      return { projectId: null, techId: null };
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      pointerDownPos = null;
      if (Math.hypot(dx, dy) > 8) return;
      const hit = pickTarget(e.clientX, e.clientY);
      if (hit.projectId) {
        soundEffects.playGlassInteract();
        selectedIdRef.current = hit.projectId;
        setSelectedNode(hit.projectId);
        onSelectCallbackRef.current(hit.projectId);
        applyVisualStates(hit.projectId);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;
      const hit = pickTarget(e.clientX, e.clientY);
      if (hit.projectId !== hoveredProjectId || hit.techId !== hoveredTechId) {
        hoveredProjectId = hit.projectId;
        hoveredTechId = hit.techId;
        renderer.domElement.style.cursor =
          hit.techId || hit.projectId ? 'pointer' : 'grab';
        applyVisualStates(selectedIdRef.current);
      }
    };

    const handleWebglContextLost = (event: Event) => {
      event.preventDefault();
      disposed = true;
      cancelScheduledFrames();
      setWebglFallback(true);
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('webglcontextlost', handleWebglContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const nextW = Math.max(entry.contentRect.width, 280);
      const nextH = Math.max(entry.contentRect.height, 200);
      const nextAspect = nextW / nextH;
      const prevFit = fitDistance;
      fitDistance = computeFitDistance(nextAspect);
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      controls.minDistance = Math.max(fitDistance * 0.45, 5.2);
      controls.maxDistance = fitDistance * 1.4;
      if (!userHasDragged) {
        camera.position.copy(getFittedCameraPos(fitDistance));
        controls.target.copy(DEFAULT_CAMERA_TARGET);
      } else {
        const currentDist = camera.position.distanceTo(controls.target);
        const scaleRatio = prevFit > 0 ? fitDistance / prevFit : 1;
        const nextDist = THREE.MathUtils.clamp(
          currentDist * scaleRatio,
          controls.minDistance,
          controls.maxDistance
        );
        _dirVec.subVectors(camera.position, controls.target).normalize();
        camera.position.copy(controls.target).addScaledVector(_dirVec, nextDist);
      }
      controls.update();
      renderer.setSize(nextW, nextH, false);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(mountEl);

    return () => {
      disposed = true;
      resetViewRef.current = null;
      cancelScheduledFrames();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      controls.removeEventListener('start', handleControlsStart);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleWebglContextLost);

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((obj) => {
        if (
          (obj as THREE.Mesh).isMesh ||
          (obj as THREE.Sprite).isSprite ||
          (obj as THREE.Points).isPoints
        ) {
          const renderable = obj as THREE.Mesh;
          if (renderable.geometry) geometries.add(renderable.geometry);
          const mat = renderable.material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => materials.add(m));
          } else if (mat) {
            materials.add(mat);
          }
        }
      });
      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      for (const mat of curvedLinkMats) mat.dispose();
      for (const tex of disposableTextures) tex.dispose();
      envTarget.dispose();
      renderer.dispose();
      mountEl.replaceChildren();
    };
  }, []);

  const activeInfo = getProjectInfoSummary(selectedNode);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="3D Project Network Visualization"
      className="flex h-[calc(100dvh-10rem)] min-h-[360px] w-full flex-col overflow-hidden bg-[#061617] px-3 py-2 sm:px-5 sm:py-2.5 lg:px-6 lg:py-2.5"
    >
      {/* Top Bar (outside container so zero controls overlap any 3D node) */}
      <div className="mx-auto flex w-full max-w-[min(96%,1540px)] shrink-0 flex-wrap items-center justify-between gap-2 pb-2 sm:gap-3 sm:pb-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            data-sfx="custom"
            onClick={(e) => {
              triggerCrystalBurst(e.currentTarget, 'sparkle');
              soundEffects.playGlassInteract();
              onBackToProjects();
            }}
            className="touch-press inline-flex min-h-[36px] items-center justify-center gap-2 rounded-xl border border-[#C8FF00]/75 bg-[#081C1D]/92 px-3.5 py-1.5 font-kalam text-[13.5px] font-bold text-[#C8FF00] shadow-[0_8px_22px_-8px_rgba(200,255,0,0.35)] transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-[#C8FF00] hover:bg-[#C8FF00]/16 sm:min-h-[40px] sm:px-4 sm:text-[14.5px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4186]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back to Projects</span>
          </button>

          <div className="min-w-0">
            <p className="font-caveat text-xl font-normal leading-tight tracking-wide text-[#FEF309] sm:text-[1.45rem]">
              3D Project Network
            </p>
            <p className="font-kalam text-[11.5px] leading-tight text-[#FFFFFF]/75 sm:text-[12.5px]">
              Drag to rotate · Scroll or pinch to zoom · Click a planet for details
            </p>
          </div>
        </div>

        {!webglFallback && (
          <button
            type="button"
            data-sfx="custom"
            onClick={(e) => {
              triggerCrystalBurst(e.currentTarget, 'sparkle');
              soundEffects.playGlassInteract();
              resetViewRef.current?.();
            }}
            className="touch-press inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-white/35 bg-[#081C1D]/92 px-3.5 py-1.5 font-kalam text-[13px] font-semibold text-[#FFFFFF]/90 transition-colors hover:border-[#C8FF00] hover:text-[#C8FF00] sm:min-h-[38px] sm:px-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8FF00]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Reset View</span>
          </button>
        )}
      </div>

      {/* Single Fixed Container: 3D Visualization Canvas + Compact Selected Project Info Strip */}
      <div className="mx-auto flex min-h-0 w-full max-w-[min(96%,1540px)] flex-1 flex-col overflow-hidden rounded-2xl border border-white/30 bg-[#061617] shadow-[0_24px_60px_-18px_rgba(8,28,29,0.9)]">
        {/* Upper 3D Stage (fills remaining height strictly without expanding container) */}
        <div className="relative min-h-0 w-full flex-1 overflow-hidden">
          {webglFallback ? (
            <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
              <svg
                viewBox="0 0 600 320"
                className="h-full max-h-full w-full max-w-2xl"
                role="img"
                aria-label="Project network diagram connecting Pearl AI, AGAMPANI, and TN CRIX"
              >
                <line x1="300" y1="150" x2="120" y2="95" stroke="#C8FF00" strokeWidth="3" strokeOpacity="0.8" />
                <line x1="300" y1="150" x2="480" y2="105" stroke="#EC4186" strokeWidth="3" strokeOpacity="0.8" />
                <line x1="300" y1="150" x2="300" y2="262" stroke="#FEF309" strokeWidth="3" strokeOpacity="0.8" />
                <circle cx="300" cy="150" r="36" fill="#0B2426" stroke="#30E5D1" strokeWidth="3" />
                <text x="300" y="155" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
                  PROJECTS
                </text>
                {([
                  { id: 'pearl-ai' as const, x: 120, y: 95, label: 'Pearl AI', color: '#C8FF00' },
                  { id: 'agampani' as const, x: 480, y: 105, label: 'AGAMPANI', color: '#EC4186' },
                  { id: 'tn-crix' as const, x: 300, y: 262, label: 'TN CRIX', color: '#FEF309' },
                ]).map((n) => (
                  <g
                    key={n.id}
                    className="cursor-pointer"
                    onClick={() => {
                      soundEffects.playGlassInteract();
                      selectedIdRef.current = n.id;
                      setSelectedNode(n.id);
                      onSelectCallbackRef.current(n.id);
                    }}
                  >
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={32}
                      fill="#081C1D"
                      stroke={n.color}
                      strokeWidth={selectedNode === n.id ? 4 : 2.5}
                    />
                    <text
                      x={n.x}
                      y={n.y + 5}
                      textAnchor="middle"
                      fill={n.color}
                      fontSize="13"
                      fontWeight="700"
                    >
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          ) : (
            <div ref={canvasMountRef} className="absolute inset-0 h-full w-full touch-none" />
          )}
        </div>

        {/* Lower Compact Project Information Strip (inside the exact same container) */}
        <div
          aria-live="polite"
          className="shrink-0 border-t border-white/20 bg-[#081C1D]/92 px-3.5 py-2 sm:px-5 sm:py-2.5"
        >
          <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            <div className="min-w-0 lg:max-w-[54%]">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2
                  className={`font-road-rage text-[1.4rem] font-normal leading-none tracking-wide sm:text-[1.55rem] ${
                    selectedNode === 'pearl-ai'
                      ? 'text-[#C8FF00]'
                      : selectedNode === 'agampani'
                        ? 'text-[#EC4186]'
                        : 'text-[#FEF309]'
                  }`}
                >
                  {activeInfo.name}
                </h2>
                <span className="font-kalam text-[12px] font-bold leading-tight text-[#FFFFFF]/88 sm:text-[12.5px]">
                  {activeInfo.status}
                </span>
              </div>
              <p className="mt-0.5 line-clamp-1 font-kalam text-[12.5px] leading-snug text-[#FFFFFF]/82 sm:text-[13px]">
                {activeInfo.description}
              </p>
            </div>

            <div className="min-w-0 border-t border-white/12 pt-1 lg:max-w-[46%] lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
              <p className="font-caveat text-[1rem] font-normal leading-none tracking-wide text-[#FEF309]">
                Technologies
              </p>
              <p className="mt-0.5 line-clamp-2 font-kalam text-[12px] font-semibold leading-snug text-[#FFFFFF]/90 sm:text-[12.5px] lg:line-clamp-1">
                {activeInfo.technologies}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Projects3DNetwork;
