import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { watchVisibility, type Quality } from '../lib/performance';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface ProjectedBrainNode {
  x: number; // percent 0..100
  y: number; // percent 0..100
  visible: boolean;
}

export interface BrainNodeSpec {
  code: string;
  local: [number, number, number];
}

export const BRAIN_NODE_SPECS: BrainNodeSpec[] = [
  { code: 'MEM-00', local: [0.46, 0.52, 0.86] },   // Frontal lobe (First word online)
  { code: 'REM-01', local: [0.88, -0.04, 0.28] },  // Temporal lobe (Written accounts)
  { code: 'DEC-04', local: [0.02, 0.88, 0.42] },   // Superior prefrontal (Operating equation)
  { code: 'EMO-07', local: [-0.72, 0.14, 0.12] },  // Left amygdala/limbic region (Emotion from photos)
  { code: 'LIK-09', local: [0.58, -0.78, -0.58] }, // Cerebellum right (Likes & dislikes)
  { code: 'CLN-12', local: [0.0, 0.18, -0.08] },   // Deep corpus callosum (Clone profile ready)
];

export interface MindPrintBrain3DProps {
  quality: Quality;
  onReady?:()=>void;
  onUnavailable?:()=>void;
  scrollProgressRef: React.MutableRefObject<number>;
  scanIndexRef: React.MutableRefObject<number>;
  onProject?: (nodes: ProjectedBrainNode[], xray: number) => void;
}

// Deterministic pseudo-random ridge noise for organic cortical gyri & sulci
const corticalNoise = (x: number, y: number, z: number): number => {
  const w1 = Math.sin(x * 3.1 + y * 2.4 + Math.cos(z * 2.9));
  const w2 = Math.cos(y * 3.8 - z * 2.7 + Math.sin(x * 3.3));
  const w3 = Math.sin(z * 4.2 + x * 2.6 + Math.cos(y * 3.5));

  const wx = x + 0.26 * w1;
  const wy = y + 0.24 * w2;
  const wz = z + 0.26 * w3;

  // Ridged gyri: rounded crowns separated by sharp narrow sulci valleys
  const f1 = Math.abs(Math.sin(wx * 5.6 + Math.cos(wy * 4.4) * 1.35 + wz * 2.8));
  const f2 = Math.abs(Math.cos(wy * 6.1 + Math.sin(wz * 5.2) * 1.2 + wx * 3.1));
  const f3 = Math.abs(Math.sin(wz * 7.4 - wx * 4.9 + Math.cos(wy * 4.7) * 1.1));
  const f4 = Math.abs(Math.sin((wx + wy + wz) * 9.5));

  const combined = f1 * 0.42 + f2 * 0.32 + f3 * 0.18 + f4 * 0.08;
  // Slightly flatten crests and sharpen dark grooves
  return Math.pow(combined, 0.72) * 2 - 1;
};

const buildHemisphereGeometry = (side: -1 | 1, low=false): THREE.BufferGeometry => {
  const geo = new THREE.SphereGeometry(1, low?48:96, low?36:72);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Flatten the medial wall facing the longitudinal fissure
    const isMedial = x * side < 0;
    if (isMedial) {
      x *= 0.16;
    } else {
      x *= 0.92;
    }

    // Elongate anterior-posterior (z) and shape height (y)
    z *= 1.36;
    y *= 0.96;

    // Slight frontal elevation and occipital tuck
    if (z > 0) {
      y += z * 0.06;
    } else {
      y -= Math.pow(-z, 1.5) * 0.08;
    }

    // Temporal lobe protrusion outward, lower mid-front
    const tempDist = Math.hypot((y + 0.34) * 1.7, (z - 0.16) * 1.25);
    if (!isMedial && tempDist < 0.92) {
      const t = Math.cos((tempDist / 0.92) * (Math.PI / 2));
      x += side * t * t * 0.24;
      y -= t * 0.12;
    }

    // Slight arch under the posterior base to cradle cerebellum
    if (z < -0.15 && y < -0.15) {
      y += Math.min(0.45, (-z - 0.15) * (-y - 0.15) * 0.65);
    }

    // Sculpt authentic gyri/sulci folding (gentler on medial wall)
    const foldAmp = isMedial ? 0.025 : 0.078;
    const ridge = corticalNoise(x * side, y, z);
    const len = Math.hypot(x, y, z) || 1;
    x += (x / len) * ridge * foldAmp;
    y += (y / len) * ridge * foldAmp;
    z += (z / len) * ridge * foldAmp;

    // Shift laterally to leave clean longitudinal fissure
    x += side * 0.21;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
};

const buildCerebellumGeometry = (side: -1 | 1, low=false): THREE.BufferGeometry => {
  const geo = new THREE.SphereGeometry(0.44, low?26:52, low?18:36);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * 1.1;
    let y = pos.getY(i) * 0.72;
    let z = pos.getZ(i) * 0.85;
    // Characteristic fine horizontal folia ridges
    const folia = Math.sin(y * 36 + Math.sin(x * 8) * 0.6) * 0.018;
    y += folia * 0.4;
    z += folia;
    x += side * 0.24;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
};

const buildBrainstemGeometry = (): THREE.BufferGeometry => {
  const pts = [
    new THREE.Vector2(0.06, -1.65),
    new THREE.Vector2(0.16, -1.55),
    new THREE.Vector2(0.18, -1.2),
    new THREE.Vector2(0.24, -0.9),
    new THREE.Vector2(0.32, -0.66), // pons bulge
    new THREE.Vector2(0.28, -0.45),
    new THREE.Vector2(0.22, -0.25),
    new THREE.Vector2(0.12, -0.1),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.rotateX(0.32);
  geo.translate(0, 0.02, -0.18);
  geo.computeVertexNormals();
  return geo;
};

// Reusable per-frame vectors and projection buffer outside React loop (zero GC)
const _projVec = new THREE.Vector3();
const _projected: ProjectedBrainNode[] = BRAIN_NODE_SPECS.map(() => ({
  x: 50,
  y: 50,
  visible: true,
}));

const easeSmooth = (t: number) => t * t * (3 - 2 * t);

const isSoftwareRenderer = (): boolean => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
};

export const MindPrintBrain3D: React.FC<MindPrintBrain3DProps> = ({
  scrollProgressRef,
  scanIndexRef,
  onProject, quality, onReady, onUnavailable,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const onProjectRef = useRef(onProject);
  const callbacks=useRef({onReady,onUnavailable});callbacks.current={onReady,onUnavailable};
  onProjectRef.current = onProject;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = isSoftwareRenderer();
    if(isSoftwareGl || quality==='lite'){callbacks.current.onUnavailable?.();return;}
    const reduced = quality==='balanced' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({antialias:!reduced,alpha:true,powerPreference:'default',failIfMajorPerformanceCaveat:true});
    } catch {callbacks.current.onUnavailable?.();return;}
    const lost=(e:Event)=>{e.preventDefault();callbacks.current.onUnavailable?.();};
    renderer.domElement.addEventListener('webglcontextlost',lost);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,reduced?1:1.5));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.15, 5.4);

    // Mandatory studio environment map for crisp sculpted specular folds
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Balanced 3-point warm/cool + crimson rim rig
    const hemi = new THREE.HemisphereLight(0xf6efe4, 0x260808, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e6, 2.35);
    key.position.set(4.5, 5.2, 5.5);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x7cc8e0, 0.9);
    fill.position.set(-5.0, 1.5, 2.5);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xe81911, 2.4);
    rim.position.set(-2.5, -2.5, -4.5);
    scene.add(rim);

    // Main composite 3D brain group
    const brainGroup = new THREE.Group();
    scene.add(brainGroup);

    // Solid sculpted metallic obsidian-gunmetal PBR cortex material
    const solidCortexMat = new THREE.MeshPhysicalMaterial({
      color: 0x625f5e,
      roughness: 0.34,
      metalness: 0.58,
      clearcoat: 0.65,
      clearcoatRoughness: 0.24,
      transparent: true,
      opacity: 1,
    });

    const solidCerebellumMat = new THREE.MeshPhysicalMaterial({
      color: 0x4d4948,
      roughness: 0.48,
      metalness: 0.42,
      clearcoat: 0.35,
      transparent: true,
      opacity: 1,
    });

    const solidStemMat = new THREE.MeshStandardMaterial({
      color: 0x3b3736,
      roughness: 0.62,
      metalness: 0.22,
      transparent: true,
      opacity: 1,
    });

    // Holographic volumetric Fresnel X-Ray ShaderMaterial
    const xrayUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uSliceY: { value: 0 },
      uColorEdge: { value: new THREE.Color(0x7ef0ff) },
      uColorCore: { value: new THREE.Color(0x164a5b) },
      uColorScan: { value: new THREE.Color(0xff3a2e) },
    };

    const xrayMat = new THREE.ShaderMaterial({
      uniforms: xrayUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform float uSliceY;
        uniform vec3 uColorEdge;
        uniform vec3 uColorCore;
        uniform vec3 uColorScan;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        void main() {
          float ndv = abs(dot(normalize(vNormal), normalize(vViewDir)));
          float fresnel = pow(1.0 - ndv, 2.1);
          float sliceBand = exp(-pow((vWorldPos.y - uSliceY) * 8.5, 2.0));
          float scanGrid = 0.85 + 0.15 * sin(vWorldPos.y * 54.0);
          vec3 col = mix(uColorCore, uColorEdge, fresnel) * scanGrid;
          col += uColorScan * sliceBand * 1.45;
          float alpha = (0.14 + fresnel * 0.88 + sliceBand * 0.65) * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const leftGeo = buildHemisphereGeometry(-1,reduced);
    const rightGeo = buildHemisphereGeometry(1,reduced);
    const cerLGeo = buildCerebellumGeometry(-1,reduced);
    const cerRGeo = buildCerebellumGeometry(1,reduced);
    const stemGeo = buildBrainstemGeometry();

    // Solid meshes
    const hemiL = new THREE.Mesh(leftGeo, solidCortexMat);
    const hemiR = new THREE.Mesh(rightGeo, solidCortexMat);
    const cerL = new THREE.Mesh(cerLGeo, solidCerebellumMat);
    cerL.position.set(0, -0.78, -0.7);
    const cerR = new THREE.Mesh(cerRGeo, solidCerebellumMat);
    cerR.position.set(0, -0.78, -0.7);
    const stem = new THREE.Mesh(stemGeo, solidStemMat);
    brainGroup.add(hemiL, hemiR, cerL, cerR, stem);

    // X-ray shells layered tightly on top (fade in during scroll phase 3)
    const xHemiL = new THREE.Mesh(leftGeo, xrayMat);
    const xHemiR = new THREE.Mesh(rightGeo, xrayMat);
    const xCerL = new THREE.Mesh(cerLGeo, xrayMat);
    xCerL.position.copy(cerL.position);
    const xCerR = new THREE.Mesh(cerRGeo, xrayMat);
    xCerR.position.copy(cerR.position);
    const xStem = new THREE.Mesh(stemGeo, xrayMat);
    xHemiL.scale.setScalar(1.006);
    xHemiR.scale.setScalar(1.006);
    brainGroup.add(xHemiL, xHemiR, xCerL, xCerR, xStem);

    // Internal Corpus Callosum arch (shines inside X-Ray mode)
    const callosumCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.12, -0.45),
      new THREE.Vector3(-0.18, 0.34, -0.1),
      new THREE.Vector3(0.0, 0.38, 0.25),
      new THREE.Vector3(0.18, 0.34, -0.1),
      new THREE.Vector3(0.34, 0.12, -0.45),
    ]);
    const callosumGeo = new THREE.TubeGeometry(callosumCurve, 32, 0.11, 14, false);
    const callosumMat = new THREE.MeshBasicMaterial({
      color: 0xff3a2e,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const callosumMesh = new THREE.Mesh(callosumGeo, callosumMat);
    brainGroup.add(callosumMesh);

    // Glowing axon pathways linking the 6 real 3D node anchors
    const tractGeos: THREE.BufferGeometry[] = [];
    const tractPairs = [
      [0, 2],
      [2, 3],
      [0, 1],
      [1, 5],
      [3, 5],
      [4, 5],
      [2, 5],
      [1, 4],
    ];
    const tractMat = new THREE.MeshBasicMaterial({
      color: 0x7ef0ff,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    tractPairs.forEach(([aIdx, bIdx]) => {
      const a = new THREE.Vector3(...BRAIN_NODE_SPECS[aIdx].local);
      const b = new THREE.Vector3(...BRAIN_NODE_SPECS[bIdx].local);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.multiplyScalar(0.65);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const tGeo = new THREE.TubeGeometry(curve, 22, 0.014, 8, false);
      tractGeos.push(tGeo);
      brainGroup.add(new THREE.Mesh(tGeo, tractMat));
    });

    // Subtle 3D wireframe latitude/longitude scan cage during X-ray
    const wireCageGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 2));
    const wireCageMat = new THREE.LineBasicMaterial({
      color: 0x7ef0ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wireCage = new THREE.LineSegments(wireCageGeo, wireCageMat);
    wireCage.scale.set(0.82, 0.72, 1.05);
    brainGroup.add(wireCage);

    // 3D Node anchor markers directly mounted on brain coordinates
    const nodeGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const nodeMeshes: THREE.Mesh[] = [];
    const nodeMats: THREE.MeshBasicMaterial[] = [];
    BRAIN_NODE_SPECS.forEach((spec) => {
      const m = new THREE.MeshBasicMaterial({
        color: 0xf6efe4,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(nodeGeo, m);
      mesh.position.set(...spec.local);
      brainGroup.add(mesh);
      nodeMeshes.push(mesh);
      nodeMats.push(m);
    });

    // Resize observer for crisp responsiveness across desktop & mobile
    let mountWidth = mount.clientWidth;
    const resize = () => {
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      mountWidth = w;
      camera.aspect = w / h;
      // Slightly pull camera back on portrait phones so the entire brain fits comfortably
      camera.position.z = w < 640 ? 6.8 : 5.1;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    // Smoothed transform state for silky exponential damping
    let curRotY = Math.PI * 0.42;
    let curRotX = 0.08;
    let curXray = 0;
    let curPosY = 0;

    let visible=false, lastDraw=0, rendered=false;
    const tick = (now:number) => {
      frameId=0;
      if(disposed||!visible)return;
      if(lastDraw && now-lastDraw<(reduced?31:14)){frameId=requestAnimationFrame(tick);return;}
      lastDraw=now;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      const p = scrollProgressRef.current;
      const activeIdx = scanIndexRef.current;

      // Scroll-only choreography (zero mouse control):
      // 0.00-0.34 -> turn from right profile (+0.42*PI) to facing forward (0)
      // 0.34-0.68 -> turn from forward (0) to left profile (-0.48*PI)
      // 0.68-1.00 -> X-ray diagnostic crossfade + slight reveal drift
      const f1 = easeSmooth(Math.max(0, Math.min(1, p / 0.34)));
      const f2 = easeSmooth(Math.max(0, Math.min(1, (p - 0.34) / 0.34)));
      const f3 = easeSmooth(Math.max(0, Math.min(1, (p - 0.64) / 0.28)));

      const floatY = reduced ? 0 : Math.sin(elapsed * 1.1) * 0.05;

      const targetRotY = Math.PI * 0.42 - f1 * Math.PI * 0.42 - f2 * Math.PI * 0.48;
      const targetRotX = 0.08 - f1 * 0.06 + f2 * 0.09;
      const targetXray = f3;

      const dampFactor = reduced ? 1 : 1 - Math.exp(-7.5 * dt);
      curRotY += (targetRotY - curRotY) * dampFactor;
      curRotX += (targetRotX - curRotX) * dampFactor;
      curXray += (targetXray - curXray) * dampFactor;
      curPosY += (floatY - curPosY) * dampFactor;

      brainGroup.rotation.y = curRotY;
      brainGroup.rotation.x = curRotX;
      brainGroup.position.y = curPosY;
      brainGroup.position.x = mountWidth < 640 ? 0 : 0.25;

      // Crossfade solid PBR shell into translucent X-ray holographic shell
      const solidAlpha = Math.max(0.08, 1 - curXray * 0.9);
      solidCortexMat.opacity = solidAlpha;
      solidCerebellumMat.opacity = solidAlpha;
      solidStemMat.opacity = solidAlpha;
      solidCortexMat.depthWrite = curXray < 0.5;
      solidCerebellumMat.depthWrite = curXray < 0.5;
      solidStemMat.depthWrite = curXray < 0.5;

      xrayUniforms.uTime.value = elapsed;
      xrayUniforms.uOpacity.value = curXray;
      xrayUniforms.uSliceY.value = Math.sin(elapsed * 1.4) * 1.15;

      callosumMat.opacity = 0.06 + curXray * 0.85;
      tractMat.opacity = 0.08 + curXray * 0.72;
      wireCageMat.opacity = curXray * 0.16;
      wireCage.rotation.y = elapsed * 0.12;

      // Highlight currently scanned node in 3D space
      nodeMeshes.forEach((mesh, idx) => {
        const isActive = idx === activeIdx;
        const pulse = isActive && !reduced ? 1.55 + Math.sin(elapsed * 6.5) * 0.35 : 0.85;
        mesh.scale.setScalar(pulse);
        nodeMats[idx].color.setHex(
          isActive ? (curXray > 0.45 ? 0x7ef0ff : 0xff3a2e) : 0xf6efe4
        );
        nodeMats[idx].opacity = isActive ? 1 : 0.55 + curXray * 0.35;
      });

      brainGroup.updateMatrixWorld(true);
      try {renderer.render(scene,camera);} catch {callbacks.current.onUnavailable?.();return;}
      if(!rendered){rendered=true;callbacks.current.onReady?.();}

      // Project 3D anchor coordinates to mount percentage for locked SVG pointer lines
      if (onProjectRef.current) {
        for (let i = 0; i < nodeMeshes.length; i++) {
          nodeMeshes[i].getWorldPosition(_projVec);
          _projVec.project(camera);
          const out = _projected[i];
          out.x = (_projVec.x * 0.5 + 0.5) * 100;
          out.y = (-_projVec.y * 0.5 + 0.5) * 100;
          out.visible = _projVec.z >= -1 && _projVec.z <= 1;
        }
        onProjectRef.current(_projected, curXray);
      }

      frameId = requestAnimationFrame(tick);
    };
    const unwatch=watchVisibility(mount,v=>{
      visible=v;cancelAnimationFrame(frameId);frameId=0;
      if(v){lastDraw=0;clock.getDelta();frameId=requestAnimationFrame(tick);}
    });

    return () => {
      disposed = true;
      unwatch();
      renderer.domElement.removeEventListener('webglcontextlost',lost);
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      leftGeo.dispose();
      rightGeo.dispose();
      cerLGeo.dispose();
      cerRGeo.dispose();
      stemGeo.dispose();
      callosumGeo.dispose();
      tractGeos.forEach((g) => g.dispose());
      wireCageGeo.dispose();
      nodeGeo.dispose();
      solidCortexMat.dispose();
      solidCerebellumMat.dispose();
      solidStemMat.dispose();
      xrayMat.dispose();
      callosumMat.dispose();
      tractMat.dispose();
      wireCageMat.dispose();
      nodeMats.forEach((m) => m.dispose());
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [scanIndexRef,scrollProgressRef,quality]);

  return <div ref={mountRef} className="w-full h-full" />;
};
