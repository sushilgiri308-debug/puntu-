import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  detectSoftwareWebGL,
  prefersReducedMotion,
  scheduleSoftwareFrame,
} from '../lib/webgl';
import { ASSETS } from '../data/defaults';

interface CinematicIntroSceneProps {
  title: string;
  subtitle: string;
  enterLabel: string;
  skipLabel: string;
  onEnter: () => void;
}

const _pointer = { x: 0, y: 0 };

export function CinematicIntroScene({
  title,
  subtitle,
  enterLabel,
  skipLabel,
  onEnter,
}: CinematicIntroSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [exiting, setExiting] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const handleFinish = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onEnter, 680);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container || prefersReducedMotion()) {
      setWebglFailed(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b090a, 0.032);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      120,
    );
    camera.position.set(0, 1.2, 16);

    const ambient = new THREE.HemisphereLight(0xf6e3a6, 0x2b0a14, 1.1);
    scene.add(ambient);

    const warmKey = new THREE.PointLight(0xf0d080, 18, 45, 1.6);
    warmKey.position.set(3, 4, 8);
    scene.add(warmKey);

    // 1. Magical golden stardust cloud
    const starCount = window.innerWidth < 768 ? 550 : 1200;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const gold = new THREE.Color(0xf0d080);
    const ivory = new THREE.Color(0xfff4d6);
    const rose = new THREE.Color(0xf59db4);

    for (let i = 0; i < starCount; i += 1) {
      const i3 = i * 3;
      const radius = 5 + Math.random() * 26;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      starPos[i3] = Math.cos(theta) * Math.cos(phi) * radius;
      starPos[i3 + 1] = Math.sin(phi) * radius * 0.72;
      starPos[i3 + 2] = Math.sin(theta) * Math.cos(phi) * radius - 4;

      const mix = Math.random();
      const c = mix < 0.55 ? gold : mix < 0.82 ? ivory : rose;
      starColors[i3] = c.r;
      starColors[i3 + 1] = c.g;
      starColors[i3 + 2] = c.b;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 2. Sculpted golden light trail ribbons
    const trailGroup = new THREE.Group();
    const trailMat = new THREE.MeshBasicMaterial({
      color: 0xd9b668,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const trailGeos: THREE.BufferGeometry[] = [];
    for (let t = 0; t < 4; t += 1) {
      const pts: THREE.Vector3[] = [];
      const phase = (t / 4) * Math.PI * 2;
      for (let s = 0; s <= 36; s += 1) {
        const u = s / 36;
        const a = u * Math.PI * 2.4 + phase;
        const r = 4.2 + Math.sin(u * Math.PI) * 3.8 + t * 0.9;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * r,
            (u - 0.5) * 6.5 + Math.sin(a * 2) * 0.9,
            Math.sin(a) * r - 3.5,
          ),
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 72, 0.022, 6, false);
      trailGeos.push(geo);
      trailGroup.add(new THREE.Mesh(geo, trailMat));
    }
    scene.add(trailGroup);

    // 3. Rising warm sky lanterns (composite groups)
    const lanternGroup = new THREE.Group();
    const lanternShellGeo = new THREE.CylinderGeometry(0.18, 0.13, 0.32, 12);
    const lanternCapGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.03, 12);
    const lanternMat = new THREE.MeshBasicMaterial({
      color: 0xfce6aa,
      transparent: true,
      opacity: 0.82,
    });
    const capMat = new THREE.MeshBasicMaterial({ color: 0x8c6418 });

    const lanterns: { group: THREE.Group; speed: number; drift: number; phase: number }[] = [];
    for (let i = 0; i < 18; i += 1) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(lanternShellGeo, lanternMat);
      const top = new THREE.Mesh(lanternCapGeo, capMat);
      top.position.y = 0.16;
      const bottom = new THREE.Mesh(lanternCapGeo, capMat);
      bottom.position.y = -0.16;
      g.add(body, top, bottom);
      const scale = 0.65 + Math.random() * 0.9;
      g.scale.setScalar(scale);
      g.position.set(
        (Math.random() - 0.5) * 26,
        (Math.random() - 0.5) * 14,
        -2 - Math.random() * 16,
      );
      lanternGroup.add(g);
      lanterns.push({
        group: g,
        speed: 0.25 + Math.random() * 0.35,
        drift: 0.3 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
    scene.add(lanternGroup);

    // 4. Subtle centerpiece glowing rings
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd9b668,
      transparent: true,
      opacity: 0.2,
    });
    const ring1Geo = new THREE.TorusGeometry(4.4, 0.015, 12, 96);
    const ring2Geo = new THREE.TorusGeometry(5.6, 0.01, 12, 96);
    const ring1 = new THREE.Mesh(ring1Geo, ringMat);
    const ring2 = new THREE.Mesh(ring2Geo, ringMat);
    ring1.rotation.x = Math.PI * 0.36;
    ring2.rotation.x = Math.PI * 0.42;
    ring2.rotation.y = Math.PI * 0.22;
    scene.add(ring1, ring2);

    const onPointerMove = (e: PointerEvent) => {
      _pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      _pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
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

      stars.rotation.y = elapsed * 0.028;
      stars.rotation.x = Math.sin(elapsed * 0.14) * 0.04;
      trailGroup.rotation.y = -elapsed * 0.06;
      trailGroup.rotation.z = Math.sin(elapsed * 0.2) * 0.08;
      ring1.rotation.z = elapsed * 0.08;
      ring2.rotation.z = -elapsed * 0.055;

      for (let i = 0; i < lanterns.length; i += 1) {
        const l = lanterns[i];
        l.group.position.y += l.speed * dt;
        l.group.position.x += Math.sin(elapsed * l.drift + l.phase) * dt * 0.22;
        if (l.group.position.y > 9) {
          l.group.position.y = -8;
          l.group.position.x = (Math.random() - 0.5) * 26;
        }
      }

      const targetX = _pointer.x * 1.45 + Math.sin(elapsed * 0.24) * 0.7;
      const targetY = -_pointer.y * 0.75 + 1.0 + Math.cos(elapsed * 0.18) * 0.35;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 2.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 2.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 12.2 + Math.sin(elapsed * 0.22) * 1.1, 1.4, dt);
      camera.lookAt(0, 0.1, -1.5);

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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      starGeo.dispose();
      starMat.dispose();
      trailGeos.forEach((g) => g.dispose());
      trailMat.dispose();
      lanternShellGeo.dispose();
      lanternCapGeo.dispose();
      lanternMat.dispose();
      capMat.dispose();
      ring1Geo.dispose();
      ring2Geo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0B090A] transition-opacity duration-700 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      role="dialog"
      aria-label={title}
    >
      {/* Rich atmospheric photo base underneath WebGL particles */}
      <img
        src={ASSETS.heroSky}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="ken-burns-subtle absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0B090A]/80 via-[#0B090A]/35 to-[#0B090A]/90"
      />

      {/* Interactive WebGL stardust, trails, and sky lanterns */}
      {!webglFailed && (
        <div ref={mountRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      )}

      {/* Semantic Foreground Composition */}
      <div className="relative z-10 flex max-w-3xl flex-col items-center px-6 text-center">
        <p className="mb-5 text-xs tracking-[0.28em] text-[#E6CB8E] uppercase">
          Sanju &amp; Aleesha · 2026 — 2027
        </p>

        <h1 className="font-display text-champagne-shimmer text-[clamp(2.5rem,6vw,4.9rem)] leading-[1.05] font-medium tracking-[0.02em]">
          {title}
        </h1>

        <p className="mt-5 font-script text-[clamp(1.6rem,3.4vw,2.5rem)] text-[#F6F1E7]/95">
          {subtitle}
        </p>

        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={handleFinish}
            className="min-h-[46px] cursor-pointer rounded-full border border-[#D9B668]/70 bg-[#D9B668] px-8 py-3 text-sm font-medium tracking-[0.08em] text-[#0B090A] transition-colors duration-200 hover:bg-[#F0D080] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F0D080] whitespace-nowrap shrink-0"
          >
            {enterLabel}
          </button>

          <button
            type="button"
            onClick={handleFinish}
            className="min-h-[44px] cursor-pointer px-5 py-2 text-xs tracking-[0.16em] text-[#C9B38C] underline-offset-4 uppercase transition-colors hover:text-[#F6F1E7] hover:underline focus-visible:outline-2 focus-visible:outline-[#D9B668] whitespace-nowrap shrink-0"
          >
            {skipLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
