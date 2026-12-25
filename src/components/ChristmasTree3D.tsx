import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL, scheduleSoftwareFrame } from '../lib/webgl';

interface ChristmasTree3DProps {
  sparkleKey: number;
}

export function ChristmasTree3D({ sparkleKey }: ChristmasTree3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sparkleBoostRef = useRef(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (sparkleKey > 0) {
      sparkleBoostRef.current = 1.0;
    }
  }, [sparkleKey]);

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
      setFailed(true);
      return;
    }

    const width = Math.max(280, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 2.55, 7.6);
    camera.lookAt(0, 1.9, 0);

    scene.add(new THREE.HemisphereLight(0xf6e3a6, 0x061d15, 0.95));
    const key = new THREE.DirectionalLight(0xffe6a3, 1.85);
    key.position.set(4, 7, 5);
    scene.add(key);

    const treeLight = new THREE.PointLight(0xffd268, 8.5, 14, 1.7);
    treeLight.position.set(0, 2.4, 2.2);
    scene.add(treeLight);

    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    // 1. Evergreen trunk & snow ground skirt
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 0.9, 14),
      new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.92 }),
    );
    trunk.position.y = 0.45;
    treeGroup.add(trunk);

    const snowBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.65, 2.85, 0.16, 40),
      new THREE.MeshStandardMaterial({ color: 0xe6ecea, roughness: 0.85, metalness: 0.02 }),
    );
    snowBase.position.y = 0.04;
    treeGroup.add(snowBase);

    // 2. Five sculpted evergreen tiers
    const pineMatDark = new THREE.MeshStandardMaterial({ color: 0x0d3626, roughness: 0.82 });
    const pineMatMid = new THREE.MeshStandardMaterial({ color: 0x134a36, roughness: 0.78 });
    const tiers = [
      { r: 1.92, h: 1.38, y: 1.35 },
      { r: 1.56, h: 1.25, y: 2.15 },
      { r: 1.22, h: 1.12, y: 2.88 },
      { r: 0.88, h: 0.98, y: 3.55 },
      { r: 0.56, h: 0.84, y: 4.12 },
    ];
    tiers.forEach((t, idx) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(t.r, t.h, 22),
        idx % 2 === 0 ? pineMatDark : pineMatMid,
      );
      cone.position.y = t.y;
      treeGroup.add(cone);
    });

    // 3. Beveled ExtrudeGeometry Star Topper
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? 0.36 : 0.15;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    starGeo.center();
    const starMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6e3a6,
      emissive: 0xd9b668,
      emissiveIntensity: 0.85,
      metalness: 0.9,
      roughness: 0.18,
    });
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.y = 4.65;
    treeGroup.add(star);

    // 4. Spiral Fairy Lights Garland
    const fairyPts: THREE.Vector3[] = [];
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe9ae });
    const bulbGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const bulbs: { mesh: THREE.Mesh; phase: number }[] = [];
    for (let i = 0; i <= 54; i += 1) {
      const u = i / 54;
      const angle = u * Math.PI * 10;
      const r = (1 - u * 0.86) * 1.92;
      const y = 0.82 + u * 3.55;
      const pt = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
      fairyPts.push(pt);
      if (i % 2 === 0) {
        const bulb = new THREE.Mesh(bulbGeo, bulbMat.clone());
        bulb.position.copy(pt);
        treeGroup.add(bulb);
        bulbs.push({ mesh: bulb, phase: i * 0.6 });
      }
    }
    const garlandGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fairyPts), 80, 0.015, 6, false);
    const garlandMat = new THREE.MeshBasicMaterial({
      color: 0xd9b668,
      transparent: true,
      opacity: 0.48,
    });
    treeGroup.add(new THREE.Mesh(garlandGeo, garlandMat));

    // 5. Metallic Ornaments (InstancedMesh)
    const ornGeo = new THREE.SphereGeometry(0.105, 14, 14);
    const ornMat = new THREE.MeshPhysicalMaterial({
      metalness: 0.82,
      roughness: 0.2,
      clearcoat: 0.8,
    });
    const ornCount = 34;
    const ornaments = new THREE.InstancedMesh(ornGeo, ornMat, ornCount);
    const dummy = new THREE.Object3D();
    const palette = [
      new THREE.Color(0x9e1e36),
      new THREE.Color(0xd9b668),
      new THREE.Color(0xf2b8c8),
      new THREE.Color(0xf6e3a6),
    ];
    for (let i = 0; i < ornCount; i += 1) {
      const u = 0.08 + (i / ornCount) * 0.8;
      const a = i * 2.39996;
      const r = (1 - u * 0.84) * 1.85;
      dummy.position.set(Math.cos(a) * r, 0.85 + u * 3.45, Math.sin(a) * r);
      dummy.scale.setScalar(0.85 + (i % 3) * 0.16);
      dummy.updateMatrix();
      ornaments.setMatrixAt(i, dummy.matrix);
      ornaments.setColorAt(i, palette[i % palette.length]);
    }
    ornaments.instanceMatrix.needsUpdate = true;
    if (ornaments.instanceColor) ornaments.instanceColor.needsUpdate = true;
    ornaments.computeBoundingSphere();
    treeGroup.add(ornaments);

    // 6. Wrapped Gift Boxes beneath the tree
    const giftSpecs = [
      { x: -1.1, z: 0.85, s: [0.58, 0.44, 0.58], color: 0x8c1d35, rot: 0.25 },
      { x: 1.05, z: 0.72, s: [0.52, 0.52, 0.52], color: 0x997121, rot: -0.35 },
      { x: 0.15, z: 1.25, s: [0.66, 0.36, 0.48], color: 0x6b1224, rot: 0.12 },
    ];
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xf0d080, metalness: 0.7, roughness: 0.28 });
    giftSpecs.forEach((g) => {
      const grp = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(g.s[0], g.s[1], g.s[2]),
        new THREE.MeshStandardMaterial({ color: g.color, roughness: 0.55 }),
      );
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(g.s[0] + 0.02, g.s[1] + 0.02, 0.06), ribbonMat);
      const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, g.s[1] + 0.02, g.s[2] + 0.02), ribbonMat);
      grp.add(box, r1, r2);
      grp.position.set(g.x, g.s[1] / 2 + 0.12, g.z);
      grp.rotation.y = g.rot;
      treeGroup.add(grp);
    });

    // 7. Gentle 3D falling snow particles
    const snowCount = 260;
    const snowGeo = new THREE.BufferGeometry();
    const snowArr = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i += 1) {
      snowArr[i * 3] = (Math.random() - 0.5) * 9;
      snowArr[i * 3 + 1] = Math.random() * 6.5;
      snowArr[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowArr, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.075,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    const onResize = () => {
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      sparkleBoostRef.current = THREE.MathUtils.damp(sparkleBoostRef.current, 0, 1.8, dt);
      const boost = sparkleBoostRef.current;

      treeGroup.rotation.y = elapsed * (0.2 + boost * 0.65);
      star.rotation.y = elapsed * 0.6;
      starMat.emissiveIntensity = 0.85 + Math.sin(elapsed * 3.4) * 0.25 + boost * 1.4;
      treeLight.intensity = 8.5 + boost * 10;

      for (let i = 0; i < bulbs.length; i += 1) {
        const b = bulbs[i];
        const s = 0.82 + Math.sin(elapsed * 3.2 + b.phase) * 0.28 + boost * 0.45;
        b.mesh.scale.setScalar(s);
      }

      const posAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i += 1) {
        let y = posAttr.getY(i) - dt * (0.55 + boost * 0.45);
        if (y < 0) y = 6.4;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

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
      starGeo.dispose();
      garlandGeo.dispose();
      snowGeo.dispose();
      ornGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (failed) {
    return (
      <div className="flex h-[360px] w-full items-center justify-center rounded-2xl border border-[#D9B668]/20 bg-[#0A2218]/60 p-8 text-center text-[#C9B38C]">
        Enchanted evergreen tree preview unavailable on this device.
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-[360px] w-full overflow-hidden rounded-2xl border border-[#D9B668]/20 bg-[#061D15]/45 sm:h-[420px]"
      aria-label="Interactive 3D Christmas tree with glowing lights and snow"
    />
  );
}
