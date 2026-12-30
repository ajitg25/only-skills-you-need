'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { HUES } from '@/lib/colors';
import { sigilCells } from './Sigil';

type Node = { name: string; category: string };
type Drawn = { name: string; x: number; y: number; r: number };

// The agent (centre) with every skill in orbit. Skills in `active` are pulled in and wired up.
// Decorative: the same skills are in the list below, so it is hidden from screen readers.
export function Core({ nodes, active }: { nodes: Node[]; active: string[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const redraw = useRef(() => {});
  const router = useRouter();

  useEffect(() => { activeRef.current = active; redraw.current(); }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mono = getComputedStyle(document.documentElement).getPropertyValue('--mono') || 'monospace';
    const balls = nodes.map((node, i) => {
      const y = 1 - (2 * (i + 0.5)) / nodes.length;
      const ring = Math.sqrt(1 - y * y);
      const a = i * 2.399963;
      return { ...node, px: Math.cos(a) * ring, py: y, pz: Math.sin(a) * ring, pull: 0, slot: 0, cells: sigilCells(node.name), hue: HUES[node.category] ?? HUES.Other };
    });
    let w = 0, h = 0, frame = 0, visible = true, spin = 0, tilt = 0.32, velocity = 0, last = 0;
    let drag: { x: number; y: number; moved: number } | null = null;
    let hover = '';
    let drawn: Drawn[] = [];

    function draw(now: number) {
      const dt = Math.min(50, now - last); last = now;
      const t = still.matches ? 0 : now / 1000;
      if (!still.matches && !drag) { spin += dt * 0.00012 + velocity; velocity *= 0.95; }
      const chosen = activeRef.current.slice(0, 5);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.41;
      ctx.clearRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.1);
      glow.addColorStop(0, chosen.length ? 'rgba(255,107,61,.26)' : 'rgba(255,107,61,.13)');
      glow.addColorStop(1, 'rgba(255,107,61,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

      const points = balls.map((b) => {
        const slot = chosen.indexOf(b.name);
        if (slot >= 0) b.slot = slot;
        const goal = slot >= 0 ? 1 : 0;
        b.pull = still.matches ? goal : b.pull + (goal - b.pull) * Math.min(1, dt * 0.007);
        const x1 = b.px * Math.cos(spin) - b.pz * Math.sin(spin);
        const z1 = b.px * Math.sin(spin) + b.pz * Math.cos(spin);
        const y2 = b.py * Math.cos(tilt) - z1 * Math.sin(tilt);
        const z2 = b.py * Math.sin(tilt) + z1 * Math.cos(tilt);
        const depth = 1 / (1.75 - z2 * 0.6);
        const a = -Math.PI / 2 + (b.slot * Math.PI * 2) / Math.max(chosen.length, 3);
        const sx = cx + Math.cos(a) * R * 0.74, sy = cy + Math.sin(a) * R * 0.74;
        const x = cx + x1 * R * depth * 1.45, y = cy + y2 * R * depth * 1.45;
        return { b, z: z2 + b.pull * 3, x: x + (sx - x) * b.pull, y: y + (sy - y) * b.pull, depth };
      });

      ctx.lineWidth = 1;
      for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
        const p = points[i], q = points[j];
        if (p.b.category !== q.b.category || p.b.pull > 0.1 || q.b.pull > 0.1) continue;
        ctx.globalAlpha = (chosen.length ? 0.07 : 0.17) * (0.6 + (p.z + q.z) * 0.25);
        ctx.strokeStyle = p.b.hue; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }

      for (const p of points) {
        if (p.b.pull < 0.02) continue;
        ctx.globalAlpha = p.b.pull; ctx.strokeStyle = p.b.hue; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p.x, p.y); ctx.stroke();
        for (let k = 0; k < 3; k++) {
          const f = 1 - ((t * 0.7 + k / 3) % 1);
          ctx.fillStyle = '#fff'; ctx.fillRect(cx + (p.x - cx) * f - 2, cy + (p.y - cy) * f - 2, 4, 4);
        }
      }

      // Drawn over the orbiting skills but under the wired-up ones, so its label stays readable.
      const drawCore = () => {
        ctx.globalAlpha = 1;
        const beat = 1 + Math.sin(t * 2.4) * 0.03 + (chosen.length ? 0.1 : 0);
        [[0.25, 0.9, 1], [0.2, -1.5, 0.55], [0.3, 0.4, 0.35]].forEach(([size, speed, alpha], i) => {
          ctx.globalAlpha = alpha; ctx.strokeStyle = '#ff6b3d'; ctx.lineWidth = i === 0 ? 3 : 1.5;
          ctx.setLineDash(i === 0 ? [R * 0.22, R * 0.07] : [R * 0.05, R * 0.04]);
          ctx.beginPath(); ctx.arc(cx, cy, R * size * beat, t * speed, t * speed + Math.PI * 2); ctx.stroke();
        });
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.fillStyle = '#ff6b3d'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.145 * beat, 0, 7); ctx.fill();
        ctx.fillStyle = '#0a0d0c'; ctx.font = `700 ${Math.max(11, R * 0.062)}px ${mono}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('agent', cx, cy);
      };

      drawn = [];
      let coreDrawn = false;
      points.sort((p, q) => p.z - q.z).forEach((p) => {
        if (!coreDrawn && p.b.pull > 0.05) { drawCore(); coreDrawn = true; }
        const on = p.b.pull > 0.5, hot = hover === p.b.name;
        const size = R * (0.062 * p.depth * 1.5 + 0.075 * p.b.pull) * (hot ? 1.35 : 1);
        const cell = Math.max(1, Math.round(size / 1.75) / 2);
        const left = Math.round(p.x - cell * 3.5), top = Math.round(p.y - cell * 3.5);
        ctx.globalAlpha = on || hot ? 1 : Math.max(0.16, 0.5 + p.z * 0.42) * (chosen.length ? 0.45 : 1);
        if (p.b.pull > 0.05) { ctx.fillStyle = '#0a0d0c'; ctx.fillRect(p.x - size * 1.35, p.y - size * 1.35, size * 2.7, size * 2.7); ctx.strokeStyle = p.b.hue; ctx.lineWidth = 1.5; ctx.strokeRect(p.x - size * 1.35, p.y - size * 1.35, size * 2.7, size * 2.7); }
        ctx.fillStyle = p.b.hue;
        for (const [x, y] of p.b.cells) ctx.fillRect(left + x * cell, top + y * cell, cell, cell);
        if (on || hot) {
          ctx.font = `600 ${w < 480 ? 11 : 13}px ${mono}`;
          const tw = ctx.measureText(p.b.name).width + 14;
          const lx = Math.max(tw / 2 + 2, Math.min(w - tw / 2 - 2, p.x)), ly = p.y + size * 1.35 + 15;
          ctx.fillStyle = '#0a0d0c'; ctx.fillRect(lx - tw / 2, ly - 10, tw, 20);
          ctx.fillStyle = '#f2f6f1'; ctx.fillText(p.b.name, lx, ly + 1);
        }
        drawn.push({ name: p.b.name, x: p.x, y: p.y, r: Math.max(16, size * 1.4) });
      });
      if (!coreDrawn) drawCore();
      ctx.globalAlpha = 1;
    }

    function loop(now: number) { draw(now); frame = visible && !still.matches ? requestAnimationFrame(loop) : 0; }
    function start() { if (!frame) frame = requestAnimationFrame(loop); }
    redraw.current = start;
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * ratio; canvas.height = h * ratio; ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      start();
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
    seen.observe(canvas);

    const hit = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      return [...drawn].reverse().find((d) => Math.hypot(d.x - x, d.y - y) < d.r)?.name ?? '';
    };
    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; };
    const move = (e: PointerEvent) => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        spin -= dx * 0.006; velocity = -dx * 0.0012; tilt = Math.max(-0.9, Math.min(0.9, tilt + dy * 0.004));
        drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
      }
      hover = e.pointerType === 'mouse' && e.target === canvas ? hit(e) : '';
      canvas.style.cursor = hover ? 'pointer' : drag ? 'grabbing' : 'grab';
      start();
    };
    const up = (e: PointerEvent) => {
      if (drag && drag.moved < 6 && e.type === 'pointerup') { const name = hit(e); if (name) router.push(`/${name}`); }
      drag = null;
    };
    canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); redraw.current = () => {};
      canvas.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [nodes, router]);

  return <canvas ref={canvasRef} className="core" aria-hidden="true" />;
}
