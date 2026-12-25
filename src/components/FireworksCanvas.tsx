import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/webgl';

interface FireworksCanvasProps {
  active: boolean;
  burstKey: number;
  className?: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const PALETTE = ['#F6E3A6', '#D9B668', '#FFF4D6', '#F59DB4', '#E86D8E', '#FCE6AA'];

export function FireworksCanvas({
  active,
  burstKey,
  className = '',
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;

    const launchBurst = (cx: number, cy: number, amount = 54) => {
      const baseColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      for (let i = 0; i < amount; i += 1) {
        const angle = (Math.PI * 2 * i) / amount + (Math.random() - 0.5) * 0.25;
        const speed = 1.6 + Math.random() * 4.4;
        sparksRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          life: 0,
          maxLife: 48 + Math.random() * 42,
          color: Math.random() > 0.35 ? baseColor : '#FFFDF7',
          size: 1.5 + Math.random() * 2.2,
        });
      }
    };

    const rect = canvas.getBoundingClientRect();
    if (burstKey > 0 && rect.width > 0 && rect.height > 0) {
      launchBurst(rect.width * (0.25 + Math.random() * 0.5), rect.height * (0.22 + Math.random() * 0.34), 66);
      window.setTimeout(() => {
        launchBurst(rect.width * (0.2 + Math.random() * 0.6), rect.height * (0.18 + Math.random() * 0.38), 58);
      }, 240);
      window.setTimeout(() => {
        launchBurst(rect.width * (0.3 + Math.random() * 0.4), rect.height * (0.25 + Math.random() * 0.3), 50);
      }, 520);
    }
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let ambientTimer = 0;

    if (active) {
      const launchAmbient = () => {
        const w = canvas.width;
        const h = canvas.height;
        const cx = w * (0.18 + Math.random() * 0.64);
        const cy = h * (0.18 + Math.random() * 0.36);
        const baseColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
        const count = 42;
        for (let i = 0; i < count; i += 1) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
          const speed = 1.2 + Math.random() * 3.2;
          sparksRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.3,
            life: 0,
            maxLife: 46 + Math.random() * 38,
            color: Math.random() > 0.3 ? baseColor : '#FFFDF7',
            size: 1.4 + Math.random() * 2,
          });
        }
        ambientTimer = window.setTimeout(launchAmbient, 2200 + Math.random() * 1400);
      };
      ambientTimer = window.setTimeout(launchAmbient, 600);
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = sparksRef.current;

      for (let i = list.length - 1; i >= 0; i -= 1) {
        const s = list[i];
        s.life += 1;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.985;
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        if (alpha <= 0.01) {
          list.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(ambientTimer);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
