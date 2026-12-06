import React, { useEffect, useRef } from 'react';
import type { CrisisLevel } from '../clinical/types';

interface HarborAtmosphereProps {
  emotionalLoad: number;
  crisisLevel: CrisisLevel;
  theme: 'night' | 'day';
}

interface Firefly {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  hue: 'amber' | 'teal' | 'rose';
}

/**
 * Feather-light 60fps ambient warm harbor fireflies & soft moonlight ripples.
 * Pure decorative layer (pointer-events-none) that subtly mirrors emotional atmosphere.
 */
export const HarborAtmosphere: React.FC<HarborAtmosphereProps> = ({
  emotionalLoad,
  crisisLevel,
  theme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = 26;
    const particles: Firefly[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.4 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(0.12 + Math.random() * 0.24),
      phase: Math.random() * Math.PI * 2,
      speed: 0.012 + Math.random() * 0.018,
      hue: i % 5 === 0 ? 'teal' : i % 7 === 0 ? 'rose' : 'amber',
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx + Math.sin(p.phase) * 0.14;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -20) {
          p.y = h + 20;
          p.x = Math.random() * w;
        }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        const flicker = 0.28 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase));
        const alpha = theme === 'day' ? flicker * 0.28 : flicker * 0.55;

        let rgb = '245, 185, 113';
        if (crisisLevel === 'urgent') {
          rgb = '253, 164, 175';
        } else if (emotionalLoad < 46 && p.hue !== 'amber') {
          rgb = '94, 234, 212';
        } else if (p.hue === 'teal') {
          rgb = '94, 234, 212';
        } else if (p.hue === 'rose') {
          rgb = '253, 164, 175';
        }

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5.2);
        g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5.2, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [emotionalLoad, crisisLevel, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
