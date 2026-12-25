import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Flame, RotateCcw, Sparkles, Utensils, Wind } from 'lucide-react';
import {
  detectSoftwareWebGL,
  scheduleSoftwareFrame,
} from '../lib/webgl';
import { magicAudio } from '../lib/audio';
import { FireworksCanvas } from './FireworksCanvas';

interface BirthdayCake3DProps {
  revealMessage: string;
  labels: {
    blowOut: string;
    relight: string;
    swipeHint: string;
    cutButton: string;
    reset: string;
    candlesLit: string;
    candlesOut: string;
    sliceRevealed: string;
    knifeActive: string;
  };
  onCakeCut?: () => void;
}

const SLICE_HALF_ANGLE = Math.PI / 7; // ~51° generous slice wedge

function buildCutFaceMesh(
  radius: number,
  height: number,
  angle: number,
  isRightSide: boolean,
): THREE.Group {
  const faceGroup = new THREE.Group();
  const layers = [
    { h: 0.28, color: 0xebd3a7 }, // sponge
    { h: 0.08, color: 0xd94b6a }, // strawberry jam
    { h: 0.24, color: 0xf7eee0 }, // cream
    { h: 0.08, color: 0x5c3024 }, // ganache
    { h: 0.26, color: 0xebd3a7 }, // sponge
    { h: 0.06, color: 0xf5dce2 }, // rose icing top
  ];
  const scaleY = height / 1.0;
  let yCursor = -height / 2;

  layers.forEach((layer) => {
    const lh = layer.h * scaleY;
    const geo = new THREE.PlaneGeometry(radius, lh);
    const mat = new THREE.MeshStandardMaterial({
      color: layer.color,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(radius / 2, yCursor + lh / 2, 0);
    faceGroup.add(mesh);
    yCursor += lh;
  });

  // Orient plane from +X axis toward radial angle in CylinderGeometry coordinates
  // CylinderGeometry angle 0 is along +Z (x=sin(a), z=cos(a))
  faceGroup.rotation.y = angle - Math.PI / 2;
  if (isRightSide) {
    faceGroup.position.y += 0.0005;
  }
  return faceGroup;
}

function createCrossSectionTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 64, 10, 128, 64, 128);
    grad.addColorStop(0, '#FFF8EE');
    grad.addColorStop(0.7, '#F7E7DA');
    grad.addColorStop(1, '#EFCFD7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 65; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(217,182,104,0.16)' : 'rgba(217,75,106,0.10)';
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 128, 1.5 + Math.random() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function BirthdayCake3D({
  revealMessage,
  labels,
  onCakeCut,
}: BirthdayCake3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [candlesLit, setCandlesLit] = useState(true);
  const [sliceState, setSliceState] = useState<'whole' | 'cutting' | 'cut'>('whole');
  const [dragProgress, setDragProgress] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [webglError, setWebglError] = useState(false);

  const candlesLitRef = useRef(candlesLit);
  const sliceStateRef = useRef(sliceState);
  const dragProgressRef = useRef(dragProgress);
  const onCakeCutRef = useRef(onCakeCut);
  candlesLitRef.current = candlesLit;
  sliceStateRef.current = sliceState;
  dragProgressRef.current = dragProgress;
  onCakeCutRef.current = onCakeCut;

  const isDraggingRef = useRef(false);
  const dragStartYRef = useRef(0);

  const triggerBlowOut = () => {
    if (!candlesLit) return;
    setCandlesLit(false);
    magicAudio.softWhoosh();
  };

  const triggerCutComplete = () => {
    if (sliceStateRef.current === 'cut') return;
    setCandlesLit(false);
    setDragProgress(1);
    setSliceState('cut');
    setBurstKey((k) => k + 1);
    magicAudio.chimeBurst();
    onCakeCutRef.current?.();
  };

  const handleReset = () => {
    setCandlesLit(true);
    setSliceState('whole');
    setDragProgress(0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (sliceState === 'cut') return;
    if (candlesLit) {
      triggerBlowOut();
      return;
    }
    isDraggingRef.current = true;
    dragStartYRef.current = e.clientY;
    setSliceState('cutting');
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || sliceStateRef.current === 'cut') return;
    const delta = e.clientY - dragStartYRef.current;
    const pct = Math.max(0, Math.min(1, delta / 110));
    setDragProgress(pct);
    if (pct >= 0.85) {
      isDraggingRef.current = false;
      triggerCutComplete();
    }
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (dragProgressRef.current >= 0.45) {
      triggerCutComplete();
    } else {
      setDragProgress(0);
      setSliceState('whole');
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(2.4, 3.35, 6.2);
    camera.lookAt(0, 0.65, 0);

    // Three-point warm gala studio lighting
    const hemi = new THREE.HemisphereLight(0xfce6aa, 0x2b0a14, 1.05);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff0d1, 2.2);
    key.position.set(4, 7, 5);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xf59db4, 1.0);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const candleLight = new THREE.PointLight(0xffbe66, 6.5, 9, 1.8);
    candleLight.position.set(0, 2.35, 0.2);
    scene.add(candleLight);

    const stage = new THREE.Group();
    scene.add(stage);

    // Materials
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9b668,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.6,
    });
    const creamTex = createCrossSectionTexture();
    const frostingMat = new THREE.MeshStandardMaterial({
      color: 0xf7eee3,
      map: creamTex,
      roughness: 0.58,
      metalness: 0.02,
    });
    const blushMat = new THREE.MeshStandardMaterial({
      color: 0xf2b8c8,
      roughness: 0.48,
      metalness: 0.04,
    });
    const roseMat = new THREE.MeshStandardMaterial({
      color: 0xd94b6a,
      roughness: 0.45,
      metalness: 0.05,
    });
    const bladeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f4f6,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.8,
    });

    // 1. Pedestal Stand (composite Lathe/Cylinder assembly)
    const standGroup = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.02, 0.14, 48), goldMat);
    plate.position.y = -0.07;
    plate.receiveShadow = true;
    const plateRim = new THREE.Mesh(new THREE.TorusGeometry(2.11, 0.045, 16, 64), goldMat);
    plateRim.rotation.x = Math.PI / 2;
    plateRim.position.y = -0.01;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 0.72, 32), goldMat);
    stem.position.y = -0.48;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.16, 36), goldMat);
    base.position.y = -0.88;
    standGroup.add(plate, plateRim, stem, base);
    stage.add(standGroup);

    // 2. Contact shadow disk underneath stand
    const shadowGeo = new THREE.CircleGeometry(2.35, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x050204,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const shadowDisk = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisk.rotation.x = -Math.PI / 2;
    shadowDisk.position.y = -0.97;
    stage.add(shadowDisk);

    // 3. Main Cake (with wedge opening)
    const bottomR = 1.56;
    const bottomH = 0.88;
    const topR = 1.06;
    const topH = 0.72;
    const thetaStart = SLICE_HALF_ANGLE;
    const thetaLen = Math.PI * 2 - SLICE_HALF_ANGLE * 2;

    const mainCakeGroup = new THREE.Group();
    const bottomMain = new THREE.Mesh(
      new THREE.CylinderGeometry(bottomR, bottomR, bottomH, 48, 1, false, thetaStart, thetaLen),
      frostingMat,
    );
    bottomMain.position.y = bottomH / 2;
    bottomMain.castShadow = true;
    bottomMain.receiveShadow = true;

    const bottomLeftCut = buildCutFaceMesh(bottomR, bottomH, SLICE_HALF_ANGLE, false);
    bottomLeftCut.position.y = bottomH / 2;
    const bottomRightCut = buildCutFaceMesh(bottomR, bottomH, -SLICE_HALF_ANGLE, true);
    bottomRightCut.position.y = bottomH / 2;

    const topMain = new THREE.Mesh(
      new THREE.CylinderGeometry(topR, topR, topH, 48, 1, false, thetaStart, thetaLen),
      blushMat,
    );
    topMain.position.y = bottomH + topH / 2;
    topMain.castShadow = true;
    topMain.receiveShadow = true;

    const topLeftCut = buildCutFaceMesh(topR, topH, SLICE_HALF_ANGLE, false);
    topLeftCut.position.y = bottomH + topH / 2;
    const topRightCut = buildCutFaceMesh(topR, topH, -SLICE_HALF_ANGLE, true);
    topRightCut.position.y = bottomH + topH / 2;

    mainCakeGroup.add(
      bottomMain,
      bottomLeftCut,
      bottomRightCut,
      topMain,
      topLeftCut,
      topRightCut,
    );

    // Frosted pearl piping on main cake
    const pearlGeo = new THREE.SphereGeometry(0.068, 12, 12);
    const pearlCount = 34;
    for (let i = 0; i < pearlCount; i += 1) {
      const a = thetaStart + (i / (pearlCount - 1)) * thetaLen;
      const p1 = new THREE.Mesh(pearlGeo, frostingMat);
      p1.position.set(Math.sin(a) * (bottomR - 0.02), bottomH, Math.cos(a) * (bottomR - 0.02));
      mainCakeGroup.add(p1);
      if (i % 2 === 0) {
        const p2 = new THREE.Mesh(pearlGeo, goldMat);
        p2.scale.setScalar(0.65);
        p2.position.set(Math.sin(a) * (topR - 0.03), bottomH + topH, Math.cos(a) * (topR - 0.03));
        mainCakeGroup.add(p2);
      }
    }

    // Blush roses around top crown (away from cut wedge)
    const roseGeo = new THREE.DodecahedronGeometry(0.11, 1);
    for (let i = 0; i < 6; i += 1) {
      const a = thetaStart + 0.35 + (i / 5) * (thetaLen - 0.7);
      const rose = new THREE.Mesh(roseGeo, i % 2 === 0 ? roseMat : blushMat);
      rose.scale.set(1.15, 0.78, 1.15);
      rose.position.set(Math.sin(a) * 0.74, bottomH + topH + 0.06, Math.cos(a) * 0.74);
      mainCakeGroup.add(rose);
    }
    stage.add(mainCakeGroup);

    // 4. Removable Interactive Cake Slice Wedge
    const sliceGroup = new THREE.Group();
    const bottomSlice = new THREE.Mesh(
      new THREE.CylinderGeometry(
        bottomR,
        bottomR,
        bottomH,
        24,
        1,
        false,
        -SLICE_HALF_ANGLE,
        SLICE_HALF_ANGLE * 2,
      ),
      frostingMat,
    );
    bottomSlice.position.y = bottomH / 2;
    bottomSlice.castShadow = true;

    const topSlice = new THREE.Mesh(
      new THREE.CylinderGeometry(
        topR,
        topR,
        topH,
        24,
        1,
        false,
        -SLICE_HALF_ANGLE,
        SLICE_HALF_ANGLE * 2,
      ),
      blushMat,
    );
    topSlice.position.y = bottomH + topH / 2;
    topSlice.castShadow = true;

    const sliceBotLeft = buildCutFaceMesh(bottomR, bottomH, SLICE_HALF_ANGLE, false);
    sliceBotLeft.position.y = bottomH / 2;
    const sliceBotRight = buildCutFaceMesh(bottomR, bottomH, -SLICE_HALF_ANGLE, true);
    sliceBotRight.position.y = bottomH / 2;

    const sliceTopLeft = buildCutFaceMesh(topR, topH, SLICE_HALF_ANGLE, false);
    sliceTopLeft.position.y = bottomH + topH / 2;
    const sliceTopRight = buildCutFaceMesh(topR, topH, -SLICE_HALF_ANGLE, true);
    sliceTopRight.position.y = bottomH + topH / 2;

    // Rose topper on slice
    const sliceRose = new THREE.Mesh(roseGeo, roseMat);
    sliceRose.position.set(0, bottomH + topH + 0.07, 0.7);

    sliceGroup.add(
      bottomSlice,
      topSlice,
      sliceBotLeft,
      sliceBotRight,
      sliceTopLeft,
      sliceTopRight,
      sliceRose,
    );
    stage.add(sliceGroup);

    // 5. Candles with brass holders & flickering teardrop flames
    const candleGroup = new THREE.Group();
    const candleGeo = new THREE.CylinderGeometry(0.042, 0.046, 0.56, 16);
    const holderGeo = new THREE.CylinderGeometry(0.068, 0.056, 0.06, 16);
    const flameGeo = new THREE.ConeGeometry(0.055, 0.19, 12);
    const waxColors = [0xfff4de, 0xf2b8c8, 0xffe6a3, 0xf5dce2, 0xfff4de];
    const flames: THREE.Mesh[] = [];
    const smokes: THREE.Mesh[] = [];
    const smokeGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0xe6dfd2,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const candlePositions = [
      [0, 0],
      [-0.48, -0.32],
      [0.48, -0.32],
      [-0.36, -0.62],
      [0.36, -0.62],
    ];
    candlePositions.forEach(([x, z], idx) => {
      const cHolder = new THREE.Mesh(holderGeo, goldMat);
      cHolder.position.set(x, bottomH + topH + 0.03, z);
      const candle = new THREE.Mesh(
        candleGeo,
        new THREE.MeshStandardMaterial({ color: waxColors[idx], roughness: 0.42 }),
      );
      candle.position.set(x, bottomH + topH + 0.31, z);
      const flameMat = new THREE.MeshBasicMaterial({
        color: 0xffd268,
        transparent: true,
        opacity: 0.96,
      });
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(x, bottomH + topH + 0.69, z);
      const smoke = new THREE.Mesh(smokeGeo, smokeMat.clone());
      smoke.position.set(x, bottomH + topH + 0.72, z);

      candleGroup.add(cHolder, candle, flame, smoke);
      flames.push(flame);
      smokes.push(smoke);
    });
    stage.add(candleGroup);

    // 6. Interactive Gold-Handled Cake Knife
    const knifeGroup = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 1.85), bladeMat);
    blade.position.set(0, 0, -0.45);
    const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 16), goldMat);
    bolster.rotation.x = Math.PI / 2;
    bolster.position.set(0, 0.01, 0.52);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.88, 16), goldMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0, 0.01, 1.0);
    knifeGroup.add(blade, bolster, handle);
    knifeGroup.position.set(0, 2.35, 1.35);
    knifeGroup.rotation.x = 0.25;
    knifeGroup.visible = false;
    stage.add(knifeGroup);

    // 7. Soft Floating Gala Balloons behind cake
    const balloonGroup = new THREE.Group();
    const bGeo = new THREE.SphereGeometry(0.42, 24, 24);
    bGeo.scale(0.92, 1.12, 0.92);
    const bSpecs = [
      { x: -2.9, y: 2.3, z: -2.2, color: 0xd9b668 },
      { x: -2.2, y: 2.9, z: -2.8, color: 0x8c1d35 },
      { x: 2.8, y: 2.4, z: -2.3, color: 0xf2b8c8 },
      { x: 2.1, y: 3.1, z: -2.9, color: 0xd9b668 },
    ];
    const balloons: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];
    const stringMat = new THREE.LineBasicMaterial({
      color: 0xc9b38c,
      transparent: true,
      opacity: 0.45,
    });
    bSpecs.forEach((b, idx) => {
      const m = new THREE.Mesh(
        bGeo,
        new THREE.MeshPhysicalMaterial({
          color: b.color,
          metalness: 0.35,
          roughness: 0.22,
          clearcoat: 0.9,
        }),
      );
      m.position.set(b.x, b.y, b.z);
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(b.x, b.y - 0.45, b.z),
        new THREE.Vector3(b.x + 0.08, b.y - 1.9, b.z),
      ]);
      balloonGroup.add(m, new THREE.Line(lineGeo, stringMat));
      balloons.push({ mesh: m, baseY: b.y, phase: idx * 1.4 });
    });
    stage.add(balloonGroup);

    const onResize = () => {
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let smokeTime = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const lit = candlesLitRef.current;
      const state = sliceStateRef.current;
      const prog = dragProgressRef.current;

      // Subtle turntable breathing
      stage.rotation.y = THREE.MathUtils.damp(
        stage.rotation.y,
        state === 'cut' ? 0.35 : Math.sin(elapsed * 0.28) * 0.22,
        2.5,
        dt,
      );

      // Flames & dynamic warm glow
      if (lit) {
        smokeTime = 0;
        candleLight.intensity = 5.8 + Math.sin(elapsed * 14) * 0.7;
        flames.forEach((f, idx) => {
          f.visible = true;
          const flick = 1 + Math.sin(elapsed * 16 + idx * 1.7) * 0.14;
          f.scale.set(0.95 + Math.sin(elapsed * 12 + idx) * 0.08, flick, 0.95);
          f.rotation.z = Math.sin(elapsed * 9 + idx) * 0.12;
        });
        smokes.forEach((s) => {
          (s.material as THREE.MeshBasicMaterial).opacity = 0;
        });
      } else {
        smokeTime += dt;
        candleLight.intensity = THREE.MathUtils.damp(candleLight.intensity, 0.2, 4, dt);
        flames.forEach((f) => {
          f.visible = false;
        });
        smokes.forEach((s, idx) => {
          const mat = s.material as THREE.MeshBasicMaterial;
          if (smokeTime < 2.8) {
            const p = Math.min(1, smokeTime / 2.8);
            s.position.y = bottomH + topH + 0.72 + p * 0.95;
            s.position.x = candlePositions[idx][0] + Math.sin(elapsed * 3 + idx) * 0.08;
            s.scale.setScalar(0.8 + p * 1.6);
            mat.opacity = Math.max(0, (1 - p) * 0.42);
          } else {
            mat.opacity = 0;
          }
        });
      }

      // Interactive Cake Knife movement
      knifeGroup.visible = !lit && state !== 'cut';
      if (knifeGroup.visible) {
        const targetKnifeY = THREE.MathUtils.lerp(2.45, 0.22, prog) + (prog === 0 ? Math.sin(elapsed * 3.2) * 0.08 : 0);
        knifeGroup.position.y = THREE.MathUtils.damp(knifeGroup.position.y, targetKnifeY, 9, dt);
        knifeGroup.position.z = THREE.MathUtils.damp(knifeGroup.position.z, 1.05 - prog * 0.45, 7, dt);
      }

      // Slice separation physics
      const sliceTargetZ = state === 'cut' ? 1.18 : prog > 0.35 ? 0.28 * prog : 0;
      const sliceTargetY = state === 'cut' ? 0.05 : 0;
      sliceGroup.position.z = THREE.MathUtils.damp(sliceGroup.position.z, sliceTargetZ, 4.2, dt);
      sliceGroup.position.y = THREE.MathUtils.damp(sliceGroup.position.y, sliceTargetY, 4.2, dt);

      // Gentle balloon bobbing
      balloons.forEach((b) => {
        b.mesh.position.y = b.baseY + Math.sin(elapsed * 0.95 + b.phase) * 0.16;
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      creamTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative h-[380px] w-full select-none overflow-hidden rounded-2xl border border-[#D9B668]/20 bg-[#120A0D]/75 sm:h-[460px] ${
          !candlesLit && sliceState !== 'cut' ? 'cursor-ns-resize' : 'cursor-pointer'
        }`}
        style={{ touchAction: 'none' }}
        aria-label="Interactive 3D birthday cake"
      >
        {/* Confetti / Golden firework celebration burst */}
        <FireworksCanvas active={false} burstKey={burstKey} />

        {/* Isolated WebGL mount container */}
        {!webglError ? (
          <div ref={mountRef} className="absolute inset-0 h-full w-full" />
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center text-[#C9B38C]">
            Interactive cake preview unavailable on this device — use the controls below to unlock the birthday surprise.
          </div>
        )}

        {/* Quiet status line inside top edge */}
        <div className="pointer-events-none absolute top-4 right-5 left-5 flex items-center justify-between text-xs tracking-[0.14em] text-[#E6CB8E]/90 uppercase">
          <span>
            {sliceState === 'cut'
              ? labels.sliceRevealed
              : sliceState === 'cutting'
                ? labels.knifeActive
                : candlesLit
                  ? labels.candlesLit
                  : labels.candlesOut}
          </span>
          {!candlesLit && sliceState !== 'cut' && (
            <span className="tabular-nums">{Math.round(dragProgress * 100)}%</span>
          )}
        </div>
      </div>

      {/* Controls dock below the viewport (never occludes cake) */}
      <div className="mt-6 flex flex-col items-center gap-4">
        <p className="text-center text-sm text-[#C9B38C]">{labels.swipeHint}</p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {candlesLit ? (
            <button
              type="button"
              onClick={triggerBlowOut}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#D9B668]/70 bg-[#D9B668] px-6 py-2.5 text-sm font-medium text-[#0B090A] transition-colors hover:bg-[#F0D080] whitespace-nowrap shrink-0"
            >
              <Wind className="h-4 w-4" aria-hidden="true" />
              {labels.blowOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCandlesLit(true)}
              disabled={sliceState === 'cut'}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#D9B668]/30 bg-transparent px-5 py-2.5 text-sm text-[#E6CB8E] transition-colors hover:border-[#D9B668]/70 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Flame className="h-4 w-4" aria-hidden="true" />
              {labels.relight}
            </button>
          )}

          {sliceState !== 'cut' && (
            <button
              type="button"
              onClick={triggerCutComplete}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#D9B668]/50 bg-[#2B0A14] px-6 py-2.5 text-sm font-medium text-[#F6F1E7] transition-colors hover:border-[#D9B668] hover:bg-[#3B0D18] whitespace-nowrap shrink-0"
            >
              <Utensils className="h-4 w-4 text-[#D9B668]" aria-hidden="true" />
              {labels.cutButton}
            </button>
          )}

          {sliceState === 'cut' && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#D9B668]/40 bg-transparent px-5 py-2.5 text-sm text-[#E6CB8E] transition-colors hover:border-[#D9B668] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {labels.reset}
            </button>
          )}
        </div>

        {/* Unlocked Birthday Surprise Reveal */}
        {sliceState === 'cut' && (
          <div className="mt-4 w-full max-w-2xl rounded-2xl border border-[#D9B668]/40 bg-[#1B090E]/90 px-7 py-6 text-center transition-all duration-500">
            <div className="mb-2 inline-flex items-center gap-2 text-xs tracking-[0.2em] text-[#F0D080] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.sliceRevealed}
            </div>
            <p className="font-display text-xl leading-relaxed text-[#F6F1E7] sm:text-2xl">
              {revealMessage}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
