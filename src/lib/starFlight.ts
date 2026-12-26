/**
 * 60fps 3D perspective star-flight canvas inspired by AwAUI's sky flight layer.
 * - Continuously flies multi-depth 3D stars toward the camera
 * - Accelerates smoothly with scroll progress & velocity, creating subtle warp trails
 * - Adapts star palette automatically between light morning sky and dark deep space
 * - Respects prefers-reduced-motion and pauses when tab is hidden
 */

interface Star {
  x: number;
  y: number;
  z: number;
  pz: number;
  size: number;
  tone: number; // 0 = white/ice, 1 = cobalt/cyan, 2 = warm amber accent
  twinkle: number;
  speed: number;
}

const STAR_COUNT = 380;
const DEPTH = 1100;

export function startStarFlight(
  canvas: HTMLCanvasElement,
  getScrollProgress: () => number,
): () => void {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) return () => {};

  let width = 0;
  let height = 0;
  let dpr = 1;
  let raf = 0;
  let running = true;
  let hidden = document.hidden;
  let lastTime = performance.now();
  let lastProgress = getScrollProgress();
  let velocityBoost = 0;

  const stars: Star[] = [];

  function spawnStar(initial = false): Star {
    const spread = 1.35;
    const z = initial ? Math.random() * DEPTH + 10 : DEPTH * (0.75 + Math.random() * 0.25);
    const r = Math.random();
    return {
      x: (Math.random() * 2 - 1) * spread,
      y: (Math.random() * 2 - 1) * spread,
      z,
      pz: z,
      size: 0.65 + Math.random() * 1.45,
      tone: r < 0.62 ? 0 : r < 0.9 ? 1 : 2,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.72 + Math.random() * 0.6,
    };
  }

  for (let i = 0; i < STAR_COUNT; i += 1) {
    stars.push(spawnStar(true));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  function getPalette(isDark: boolean): [string, string, string] {
    if (isDark) {
      return ["242, 248, 255", "130, 206, 255", "255, 186, 102"];
    }
    return ["255, 255, 255", "56, 114, 218", "235, 142, 34"];
  }

  function tick(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(tick);
    if (hidden) {
      lastTime = now;
      return;
    }

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const progress = getScrollProgress();
    const delta = Math.abs(progress - lastProgress);
    lastProgress = progress;

    // Smooth scroll impulse -> warp speed boost
    velocityBoost = Math.min(4.8, velocityBoost * Math.pow(0.06, dt) + delta * 34);
    const baseSpeed = 42 + progress * 24 + velocityBoost * 240;

    const isDark = document.documentElement.dataset.theme === "dark";
    const palette = getPalette(isDark);
    const cx = width * 0.56;
    const cy = height * 0.48;
    const focal = Math.min(width, height) * 0.85;

    ctx!.clearRect(0, 0, width, height);

    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i]!;
      s.pz = s.z;
      s.z -= baseSpeed * s.speed * dt;
      s.twinkle += dt * 1.9;

      if (s.z <= 8) {
        stars[i] = spawnStar(false);
        continue;
      }

      const sx = cx + (s.x * focal * 0.8) / (s.z / 260);
      const sy = cy + (s.y * focal * 0.8) / (s.z / 260);
      if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) {
        stars[i] = spawnStar(false);
        continue;
      }

      const depthFactor = 1 - s.z / DEPTH;
      const radius = Math.max(0.45, s.size * (0.35 + depthFactor * 1.35));
      const twinkleAlpha = 0.72 + 0.28 * Math.sin(s.twinkle);
      const maxAlpha = isDark ? 0.92 : s.tone === 0 ? 0.95 : 0.62;
      const alpha = Math.min(1, depthFactor * 1.25) * twinkleAlpha * maxAlpha;
      const rgb = palette[s.tone]!;

      // Draw warp streak when moving fast or near camera
      const px = cx + (s.x * focal * 0.8) / (s.pz / 260);
      const py = cy + (s.y * focal * 0.8) / (s.pz / 260);
      const streakLen = Math.hypot(sx - px, sy - py);

      if (streakLen > 1.2) {
        const stretch = 1 + velocityBoost * 0.85;
        const tx = sx - (sx - px) * stretch * 2.2;
        const ty = sy - (sy - py) * stretch * 2.2;
        const grad = ctx!.createLinearGradient(tx, ty, sx, sy);
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(1, `rgba(${rgb}, ${alpha * 0.85})`);
        ctx!.strokeStyle = grad;
        ctx!.lineWidth = Math.max(0.7, radius * 0.95);
        ctx!.lineCap = "round";
        ctx!.beginPath();
        ctx!.moveTo(tx, ty);
        ctx!.lineTo(sx, sy);
        ctx!.stroke();
      }

      ctx!.fillStyle = `rgba(${rgb}, ${alpha})`;
      ctx!.beginPath();
      ctx!.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx!.fill();

      // Subtle glow halo for bright near stars
      if (depthFactor > 0.62 && radius > 1.35) {
        ctx!.fillStyle = `rgba(${rgb}, ${alpha * 0.22})`;
        ctx!.beginPath();
        ctx!.arc(sx, sy, radius * 2.8, 0, Math.PI * 2);
        ctx!.fill();
      }
    }
  }

  function onVisibility() {
    hidden = document.hidden;
    if (!hidden) lastTime = performance.now();
  }

  document.addEventListener("visibilitychange", onVisibility);
  canvas.dataset.live = "true";
  raf = requestAnimationFrame(tick);

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    delete canvas.dataset.live;
  };
}
