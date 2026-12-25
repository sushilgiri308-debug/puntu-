import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/webgl';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swayAmp: number;
  kind: 'rose' | 'cherry' | 'blush' | 'gold';
  opacity: number;
}

const COLORS = {
  rose: 'rgba(217, 75, 106, ',
  cherry: 'rgba(250, 210, 222, ',
  blush: 'rgba(245, 157, 180, ',
  gold: 'rgba(240, 208, 128, ',
};

export function PetalAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const count = isMobile ? 28 : 54;

    const createPetal = (randomY: boolean): Petal => {
      const r = Math.random();
      const kind: Petal['kind'] =
        r < 0.25 ? 'rose' : r < 0.52 ? 'cherry' : r < 0.78 ? 'blush' : 'gold';
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -24 - Math.random() * 60,
        size: kind === 'gold' ? 1.8 + Math.random() * 2.4 : 6 + Math.random() * 9,
        speedY: kind === 'gold' ? 0.35 + Math.random() * 0.55 : 0.48 + Math.random() * 0.78,
        speedX: -0.25 + Math.random() * 0.5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.4 + Math.random() * 0.9,
        kind,
        opacity: kind === 'gold' ? 0.35 + Math.random() * 0.45 : 0.22 + Math.random() * 0.36,
      };
    };

    const petals: Petal[] = Array.from({ length: count }, () => createPetal(true));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    let last = performance.now();
    const render = (now: number) => {
      const dt = Math.min(2, (now - last) / 16.67);
      last = now;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.swayPhase += 0.018 * dt;
        p.y += p.speedY * dt;
        p.x += (p.speedX + Math.sin(p.swayPhase) * p.swayAmp) * dt;
        p.angle += p.spin * dt;

        if (p.y > height + 30 || p.x < -40 || p.x > width + 40) {
          petals[i] = createPetal(false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (p.kind === 'gold') {
          const twinkle = 0.55 + Math.sin(p.swayPhase * 2.4) * 0.45;
          ctx.fillStyle = `${COLORS.gold}${(p.opacity * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `${COLORS[p.kind]}${p.opacity.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.45, p.size * 0.65, p.size * 0.75, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.65, p.size * 0.75, -p.size * 0.85, -p.size * 0.45, 0, -p.size);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
    />
  );
}
