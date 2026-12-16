"use client";

import { useEffect, useRef } from "react";

function createFlake() {
  return {
    x: Math.random(),
    y: Math.random(),
    depth: Math.random(),
    phase: Math.random() * Math.PI * 2,
  };
}

export default function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const flakes: ReturnType<typeof createFlake>[] = [];
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    let nextGust = 5 + Math.random() * 5;
    let direction = Math.random() < 0.5 ? -1 : 1;

    // A cool edge keeps the snow visible against the white catalog background.
    const snow = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    snow.addColorStop(0, "#fff");
    snow.addColorStop(0.48, "#f5fbff");
    snow.addColorStop(0.65, "rgba(144, 174, 209, 0.58)");
    snow.addColorStop(1, "rgba(144, 174, 209, 0)");

    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      const count = Math.min(120, Math.ceil(canvas.width * canvas.height / 12500));
      while (flakes.length < count) flakes.push(createFlake());
      flakes.length = count;
      context.fillStyle = snow;
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - previous < 1000 / 30 - 1) return;
      const dt = Math.min((now - previous) / 1000, 0.1);
      previous = now;
      elapsed += dt;

      // Ease into and out of each three-second gust, with quiet spells between.
      const progress = Math.max(0, (elapsed - nextGust) / 3);
      const wind = direction * 48 * Math.sin(Math.PI * Math.min(progress, 1)) ** 2;
      if (progress >= 1) {
        nextGust = elapsed + 9 + Math.random() * 12;
        direction = Math.random() < 0.5 ? -1 : 1;
      }

      const { width, height } = canvas;
      context.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        const { depth, phase } = flake;
        const sway = Math.sin(elapsed * (0.6 + depth) + phase) * 9;
        flake.x = (flake.x + (sway + wind * (0.6 + depth)) * dt / (width + 12) + 1) % 1;
        flake.y = (flake.y + (24 + depth * 42) * dt / (height + 12)) % 1;
        const radius = 1.7 + depth * 3.5;
        context.globalAlpha = 0.45 + depth * 0.45;
        context.setTransform(radius, 0, 0, radius, flake.x * (width + 12) - 6, flake.y * (height + 12) - 6);
        context.fillRect(-1, -1, 2, 2);
      }
      context.resetTransform();
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      if (document.hidden || reducedMotion.matches) return;
      resize();
      window.addEventListener("resize", resize);
      previous = performance.now();
      frame = requestAnimationFrame(draw);
    };

    sync();
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={ref} className="storefront-snow" aria-hidden="true" />;
}
