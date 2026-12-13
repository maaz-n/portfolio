"use client";

/**
 * Hand-written canvas shader (no library helps here: it is pixel math).
 * Ordered Bayer 8x8 dithering: each cell lights only when its wave-field
 * value beats its Bayer threshold, giving the halftone texture. The field
 * slides sideways, fades toward the bottom, and reacts to the cursor with
 * a radial lift, an expanding ripple and a slight swell. Pauses off-screen
 * or when the tab is hidden; reduced motion gets one static frame that
 * only repaints on pointer move. The cursor itself never changes shape.
 */
import { useEffect, useRef } from "react";

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55,
  23, 61, 29, 53, 21,
];
const CELL = 4;
const RADIUS = 118;

export default function Shader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, cols = 0, rows = 0;
    let rafId: number | null = null;
    let visible = true, last = 0;
    let tX = 0, tY = 0, cX = 0, cY = 0, hasPointer = false;
    let influence = 0, influenceTarget = 0;

    function resize() {
      const r = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / CELL);
      rows = Math.ceil(H / CELL);
      if (reduce) draw(1200);
    }

    function draw(now: number) {
      const t = now * 0.001;
      const slide = t * 9;
      if (hasPointer) {
        cX += (tX - cX) * 0.16;
        cY += (tY - cY) * 0.16;
      }
      influence += (influenceTarget - influence) * 0.07;
      if (influence < 0.003 && influenceTarget === 0) influence = 0;
      if (influence > 0.001) {
        wrap!.style.setProperty("--gx", (W ? (cX / W) * 100 : 50).toFixed(2) + "%");
        wrap!.style.setProperty("--gy", (H ? (cY / H) * 100 : 42).toFixed(2) + "%");
        wrap!.style.setProperty("--hover-o", Math.min(1, influence * 1.15).toFixed(3));
      } else {
        wrap!.style.setProperty("--hover-o", "0");
      }
      const leanX = influence * (cX / Math.max(1, W) - 0.5) * 2;
      const leanY = influence * (cY / Math.max(1, H) - 0.5) * 2;
      const rSq = RADIUS * RADIUS;
      ctx!.clearRect(0, 0, W, H);
      for (let y = 0; y < rows; y++) {
        const ny = rows > 1 ? y / (rows - 1) : 0;
        const fadeY = 1 - ny * ny * 0.88 - ny * 0.08;
        if (fadeY <= 0.02) continue;
        const cellY = y * CELL + CELL * 0.5;
        for (let x = 0; x < cols; x++) {
          const nx = cols > 1 ? x / (cols - 1) : 0;
          const u = (x - slide + leanX * 2.2) * 0.075;
          const v = (y + slide * 0.32 + leanY * 1.1) * 0.13;
          let val =
            0.54 +
            0.27 * Math.sin(u * 2.15 + Math.sin(v * 1.65) * 1.35) +
            0.19 * Math.sin((u + v) * 3.1 + t * 0.55) +
            0.1 * Math.sin(u * 5.2 - v * 2.4 - t * 0.3);
          val += 0.16 * Math.sin(nx * Math.PI) * (1 - ny);
          val *= 0.35 + 0.65 * fadeY + 0.25;
          let fall = 0;
          if (influence > 0.001) {
            const cellX = x * CELL + CELL * 0.5;
            const dx = cellX - cX, dy = cellY - cY;
            const dSq = dx * dx + dy * dy;
            if (dSq < rSq * 2.6) {
              const dist = Math.sqrt(dSq);
              fall = Math.exp(-dSq / rSq) * influence;
              val += fall * 0.62;
              if (!reduce) val += fall * 0.16 * Math.sin(dist * 0.075 - t * 6.5);
            }
          }
          const thr = (BAYER[(y & 7) * 8 + (x & 7)] + 0.5) / 64;
          if (val <= thr) continue;
          const strength = Math.min(1, (val - thr) * 2.6 + 0.25);
          let alpha = (0.22 + 0.78 * strength) * fadeY;
          if (fall > 0) alpha = Math.min(1, alpha + fall * 0.35 * fadeY);
          if (alpha <= 0.03) continue;
          ctx!.globalAlpha = alpha;
          ctx!.fillStyle =
            val > 1.02 ? "#b7e389" : val > 0.84 ? "#7cbc54" : val > 0.66 ? "#527f36" : "#2c4d1d";
          const s = CELL - 1.1 + fall * 1.5;
          const off = (CELL - s) * 0.5;
          ctx!.fillRect(x * CELL + off, y * CELL + off, s, s);
        }
      }
      ctx!.globalAlpha = 1;
    }

    function loop(now: number) {
      rafId = null;
      if (!visible || document.hidden) return;
      if (now - last >= 33) { last = now; draw(now); }
      rafId = requestAnimationFrame(loop);
    }
    function kick() {
      if (reduce || rafId !== null) return;
      rafId = requestAnimationFrame(loop);
    }
    function onPointerMove(e: PointerEvent) {
      if (!W || !H) return;
      const r = canvas!.getBoundingClientRect();
      if (r.bottom < -80 || r.top > window.innerHeight + 80) return;
      const lx = e.clientX - r.left, ly = e.clientY - r.top;
      const margin = 26;
      const inside =
        lx >= -margin && lx <= r.width + margin && ly >= -margin && ly <= r.height + margin;
      if (inside) {
        tX = Math.max(0, Math.min(r.width, lx));
        tY = Math.max(0, Math.min(r.height, ly));
        if (!hasPointer) { cX = tX; cY = tY; hasPointer = true; }
        influenceTarget = 1;
        if (reduce) draw(1200); else kick();
      } else if (influenceTarget !== 0) {
        influenceTarget = 0;
        if (reduce) draw(1200);
      }
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    const onLeave = () => { influenceTarget = 0; };
    document.addEventListener("pointerleave", onLeave);
    resize();
    draw(1200);
    window.addEventListener("resize", resize);
    let io: IntersectionObserver | null = null;
    if (!reduce && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => entries.forEach((e) => { visible = e.isIntersecting; if (visible) kick(); }),
        { threshold: 0.02 }
      );
      io.observe(canvas);
    }
    const onVis = () => { if (!document.hidden) kick(); };
    document.addEventListener("visibilitychange", onVis);
    kick();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  return (
    <div className="bio-shader" aria-hidden="true" ref={wrapRef}>
      <canvas ref={canvasRef} />
      <div className="bio-shader-blur" />
      <div className="bio-shader-fade" />
    </div>
  );
}
