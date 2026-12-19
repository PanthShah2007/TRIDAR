import React, { useEffect, useRef } from 'react';

interface AmbientBackgroundProps {
  dark: boolean;
}

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({ dark }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const darkRef = useRef(dark);
  darkRef.current = dark;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    const mouse = { x: -9999, y: -9999 };

    const nodes: NodePt[] = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: (Math.random() - 0.5) * 0.00018,
      r: 1.2 + Math.random() * 1.4,
    }));

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      cv.width = width * dpr;
      cv.height = height * dpr;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const isDark = darkRef.current;

      // Subtle architectural ambient gradients (obsidian + Signal Orange + Ice Cyan)
      const g1 = ctx.createRadialGradient(width * 0.14, height * 0.1, 0, width * 0.14, height * 0.1, width * 0.44);
      g1.addColorStop(0, isDark ? 'rgba(255,92,27,0.09)' : 'rgba(234,88,12,0.05)');
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(width * 0.86, height * 0.82, 0, width * 0.86, height * 0.82, width * 0.46);
      g2.addColorStop(0, isDark ? 'rgba(56,189,248,0.08)' : 'rgba(2,132,199,0.05)');
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Gentle LiDAR constellation mesh
      const dotColor = isDark ? 'rgba(148,163,184,0.3)' : 'rgba(15,23,42,0.14)';
      const lineRGB = isDark ? '56,189,248' : '2,132,199';
      const maxDist = 148;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reduceMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > 1) n.vx *= -1;
          if (n.y < 0 || n.y > 1) n.vy *= -1;
        }
        const px = n.x * width;
        const py = n.y * height;

        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(px, py, n.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const qx = m.x * width;
          const qy = m.y * height;
          const dist = Math.hypot(px - qx, py - qy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isDark ? 0.16 : 0.08);
            ctx.strokeStyle = `rgba(${lineRGB},${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(qx, qy);
            ctx.stroke();
          }
        }

        const mDist = Math.hypot(px - mouse.x, py - mouse.y);
        if (mDist < 170) {
          const alpha = (1 - mDist / 170) * (isDark ? 0.3 : 0.16);
          ctx.strokeStyle = `rgba(${lineRGB},${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      if (!reduceMotion) raf = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
