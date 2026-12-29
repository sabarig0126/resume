
import { useEffect, useRef } from 'react';

interface ParticleBackgroundProps {
  paused?: boolean;
}

interface GlassShard {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  shape: number;
  phase: number;
}

export function ParticleBackground({ paused = false }: ParticleBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const resumeRef = useRef<(() => void) | null>(null);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointerQuery = window.matchMedia('(hover: none) and (pointer: coarse)');
    let prefersReducedMotion = motionQuery.matches;
    let isCoarsePointer = coarsePointerQuery.matches;

    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 4;
    const memory = nav.deviceMemory ?? 4;
    const isLowSpecDevice = cores <= 2 || memory <= 2;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = 1;
    let rafId = 0;
    let resizeRafId = 0;
    let scrollResumeTimer = 0;
    let isTabHidden = document.hidden;
    let isScrollingOnMobile = false;

    const FOV = 520;
    const Z_RANGE = 480;
    const activeBlurSources = new Set<string>();
    let overlayBlurred = false;

    const pointer = {
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
    };

    const isMobileLiteMode = () => isLowSpecDevice || isCoarsePointer || width < 768;

    const getTargetFrameMs = () => (isMobileLiteMode() ? 1000 / 24 : 1000 / 30);

    const getShardCount = () => {
      if (prefersReducedMotion) return width < 640 ? 8 : 15;
      if (isLowSpecDevice) return width < 640 ? 8 : 14;
      if (width < 640) return 10;
      if (width < 1024) return isCoarsePointer ? 14 : 19;
      return 25;
    };

    const shards: GlassShard[] = [];

    const seedShards = () => {
      const targetCount = getShardCount();
      shards.length = 0;
      const spreadX = Math.max(width * 0.65, 360);
      const spreadY = Math.max(height * 0.65, 360);

      for (let i = 0; i < targetCount; i++) {
        shards.push({
          x: (Math.random() - 0.5) * 2 * spreadX,
          y: (Math.random() - 0.5) * 2 * spreadY,
          z: Math.random() * Z_RANGE - Z_RANGE * 0.35,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.18,
          vz: (Math.random() - 0.5) * 0.24,
          size: 12 + Math.random() * 22,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.006,
          shape: Math.floor(Math.random() * 3),
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const updateCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const maxDpr = isMobileLiteMode() ? 1 : 1.5;
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedShards();
    };

    updateCanvasSize();

    const projected: {
      sx: number;
      sy: number;
      scale: number;
      z: number;
      shard: GlassShard;
    }[] = [];

    const SHARD_SHAPES: readonly (readonly [number, number][])[] = [
      [[0, -1], [0.58, -0.48], [0.82, 0.36], [0.12, 0.88], [-0.72, 0.42], [-0.48, -0.42]],
      [[-0.12, -1], [0.72, -0.55], [0.52, 0.18], [0.82, 0.72], [-0.22, 0.88], [-0.7, 0.12]],
      [[-0.62, -0.72], [0.24, -0.92], [0.82, -0.12], [0.42, 0.82], [-0.48, 0.58], [-0.82, -0.08]],
    ];

    // Pre-allocated point buffer avoids per-shard array & object allocations on every frame
    const scratchPoints = Array.from({ length: 6 }, () => ({ x: 0, y: 0 }));

    let lastDrawTime = 0;

    const fillShardPoints = (shard: GlassShard, size: number, rotation: number) => {
      const points = SHARD_SHAPES[shard.shape];
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);

      for (let i = 0; i < points.length; i++) {
        const [px, py] = points[i];
        scratchPoints[i].x = (px * cos - py * sin) * size;
        scratchPoints[i].y = (px * sin + py * cos) * size;
      }
      return scratchPoints;
    };

    const drawFrame = (time: number, dtScale: number) => {
      ctx.clearRect(0, 0, width, height);

      const mobileLite = isMobileLiteMode();
      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const easeFactor = Math.min(0.18, 0.045 * dtScale);

      pointer.x += (pointer.targetX - pointer.x) * easeFactor;
      pointer.y += (pointer.targetY - pointer.y) * easeFactor;

      const spreadX = Math.max(width * 0.65, 360);
      const spreadY = Math.max(height * 0.65, 360);
      const halfZ = Z_RANGE * 0.65;

      projected.length = 0;

      for (const shard of shards) {
        if (!prefersReducedMotion && dtScale > 0) {
          shard.x += shard.vx * dtScale;
          shard.y += (shard.vy + Math.sin(time * 0.0007 + shard.phase) * 0.035) * dtScale;
          shard.z += shard.vz * dtScale;
          shard.rotation += shard.rotationSpeed * dtScale;

          if (shard.x < -spreadX) shard.x = spreadX;
          else if (shard.x > spreadX) shard.x = -spreadX;

          if (shard.y < -spreadY) shard.y = spreadY;
          else if (shard.y > spreadY) shard.y = -spreadY;

          if (shard.z < -Z_RANGE * 0.35) shard.z = halfZ;
          else if (shard.z > halfZ) shard.z = -Z_RANGE * 0.35;
        }

        const depth = FOV + shard.z;
        if (depth <= 40) continue;

        const scale = FOV / depth;
        const sx = centerX + shard.x * scale + pointer.x * (scale * 26);
        const sy = centerY + shard.y * scale + pointer.y * (scale * 20);

        if (sx < -100 || sx > width + 100 || sy < -100 || sy > height + 100) continue;

        projected.push({ sx, sy, scale, z: shard.z, shard });
      }

      // Subtle silver connecting lines (skipped on low-spec & small mobile screens to keep scroll 60fps)
      if (!isLowSpecDevice && !(mobileLite && width < 640)) {
        const maxDist = width < 640 ? 105 : 145;
        const maxDistSq = maxDist * maxDist;
        ctx.lineWidth = 0.7;

        for (let i = 0; i < projected.length; i++) {
          const a = projected[i];

          for (let j = i + 1; j < projected.length; j++) {
            const b = projected[j];
            const dx = a.sx - b.sx;
            const dy = a.sy - b.sy;
            const distSq = dx * dx + dy * dy;

            if (distSq < maxDistSq) {
              const ratio = 1 - Math.sqrt(distSq) / maxDist;
              const depthFade = Math.min(a.scale, b.scale, 1.1);
              const alpha = ratio * depthFade * 0.13;

              if (alpha > 0.012) {
                ctx.strokeStyle = `rgba(225,230,238,${alpha})`;
                ctx.beginPath();
                ctx.moveTo(a.sx, a.sy);
                ctx.lineTo(b.sx, b.sy);
                ctx.stroke();
              }
            }
          }
        }
      }

      // Draw distant shards before nearby shards
      projected.sort((a, b) => a.z - b.z);

      for (const item of projected) {
        const { shard, sx, sy, scale } = item;
        const size = Math.max(5, shard.size * scale);
        const points = fillShardPoints(shard, size, shard.rotation + pointer.x * 0.08);
        const depthAlpha = Math.min(0.72, Math.max(0.22, scale * 0.52));

        ctx.save();
        ctx.translate(sx, sy);

        // Soft silver-white glow (desktop only)
        if (!mobileLite && width >= 640 && scale > 0.78) {
          const glow = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 1.7);
          glow.addColorStop(0, `rgba(235,240,248,${0.075 * depthAlpha})`);
          glow.addColorStop(1, 'rgba(235,240,248,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, size * 1.7, 0, Math.PI * 2);
          ctx.fill();
        }

        // Main glass surface
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);

        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(points[i].x, points[i].y);
        }

        ctx.closePath();

        if (mobileLite) {
          ctx.fillStyle = `rgba(225,232,242,${0.095 * depthAlpha})`;
        } else {
          const glassFill = ctx.createLinearGradient(-size, -size, size, size);
          glassFill.addColorStop(0, `rgba(255,255,255,${0.13 * depthAlpha})`);
          glassFill.addColorStop(0.38, `rgba(205,213,224,${0.055 * depthAlpha})`);
          glassFill.addColorStop(0.72, `rgba(245,247,250,${0.12 * depthAlpha})`);
          glassFill.addColorStop(1, `rgba(150,160,175,${0.045 * depthAlpha})`);
          ctx.fillStyle = glassFill;
        }
        ctx.fill();

        ctx.strokeStyle = `rgba(245,248,252,${0.52 * depthAlpha})`;
        ctx.lineWidth = Math.max(0.65, 1.05 * scale);
        ctx.stroke();

        // Internal reflective glass facet
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        ctx.lineTo(points[2].x, points[2].y);
        ctx.lineTo(points[4].x, points[4].y);
        ctx.closePath();

        ctx.fillStyle = `rgba(220,226,235,${0.075 * depthAlpha})`;
        ctx.fill();

        if (!mobileLite) {
          ctx.strokeStyle = `rgba(255,255,255,${0.2 * depthAlpha})`;
          ctx.lineWidth = 0.65;
          ctx.stroke();
        }

        // Bright chrome edge highlight
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        ctx.lineTo(points[1].x, points[1].y);
        ctx.lineTo(points[2].x, points[2].y);

        ctx.strokeStyle = `rgba(255,255,255,${0.7 * depthAlpha})`;
        ctx.lineWidth = Math.max(0.8, 1.35 * scale);
        ctx.stroke();

        ctx.restore();
      }
    };

    const tick = (time: number) => {
      if (
        isTabHidden ||
        pausedRef.current ||
        overlayBlurred ||
        prefersReducedMotion ||
        isScrollingOnMobile
      ) {
        rafId = 0;
        lastDrawTime = 0;
        return;
      }

      const targetFrameMs = getTargetFrameMs();
      if (lastDrawTime === 0 || time - lastDrawTime >= targetFrameMs) {
        const elapsedMs = lastDrawTime === 0 ? targetFrameMs : Math.min(time - lastDrawTime, 64);
        lastDrawTime = time;
        drawFrame(time, elapsedMs / 16.667);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startOrRenderStatic = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }

      lastDrawTime = 0;

      if (prefersReducedMotion || pausedRef.current) {
        drawFrame(0, 0);
        return;
      }

      if (overlayBlurred || isScrollingOnMobile) return;

      if (!isTabHidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resumeRef.current = startOrRenderStatic;

    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleCallbackId = 0;
    let idleTimerId = 0;

    if (pausedRef.current) {
      startOrRenderStatic();
    } else if (typeof winWithIdle.requestIdleCallback === 'function') {
      idleCallbackId = winWithIdle.requestIdleCallback(
        () => {
          idleCallbackId = 0;
          startOrRenderStatic();
        },
        { timeout: 220 }
      );
    } else {
      idleTimerId = window.setTimeout(() => {
        idleTimerId = 0;
        startOrRenderStatic();
      }, 140);
    }

    const handleOverlayBlur = (e: Event) => {
      const detail = (e as CustomEvent<{ source?: string; active?: boolean }>).detail;
      if (!detail?.source) return;

      if (detail.active) {
        activeBlurSources.add(detail.source);
      } else {
        activeBlurSources.delete(detail.source);
      }

      const nextBlurred = activeBlurSources.size > 0;

      if (nextBlurred !== overlayBlurred) {
        overlayBlurred = nextBlurred;
        startOrRenderStatic();
      }
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.hidden;

      if (isTabHidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        lastDrawTime = 0;
      } else {
        startOrRenderStatic();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      seedShards();
      startOrRenderStatic();
    };

    const handleCoarsePointerChange = (e: MediaQueryListEvent) => {
      isCoarsePointer = e.matches;
      updateCanvasSize();
      startOrRenderStatic();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || overlayBlurred) return;

      pointer.targetX = (e.clientX / Math.max(width, 1) - 0.5) * 2;
      pointer.targetY = (e.clientY / Math.max(height, 1) - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    // Pause particle canvas loop briefly during active mobile/touch scrolling so GPU & main thread dedicate 100% bandwidth to smooth scroll compositing
    const handleScrollPause = () => {
      if (!isMobileLiteMode() && !isCoarsePointer) return;

      if (!isScrollingOnMobile) {
        isScrollingOnMobile = true;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
          lastDrawTime = 0;
        }
      }

      if (scrollResumeTimer) {
        window.clearTimeout(scrollResumeTimer);
      }
      scrollResumeTimer = window.setTimeout(() => {
        scrollResumeTimer = 0;
        isScrollingOnMobile = false;
        startOrRenderStatic();
      }, 150);
    };

    const handleResize = () => {
      if (resizeRafId) {
        window.cancelAnimationFrame(resizeRafId);
      }

      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;

        if (Math.abs(window.innerWidth - width) > 20 || Math.abs(window.innerHeight - height) > 80) {
          updateCanvasSize();

          if (prefersReducedMotion || pausedRef.current || overlayBlurred) {
            drawFrame(0, 0);
          }
        }
      });
    };

    window.addEventListener('portfolio:overlay-blur', handleOverlayBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);
    coarsePointerQuery.addEventListener('change', handleCoarsePointerChange);
    window.addEventListener('scroll', handleScrollPause, { capture: true, passive: true });
    if (!isCoarsePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('pointerleave', handlePointerLeave);
    }
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      resumeRef.current = null;

      if (idleCallbackId) winWithIdle.cancelIdleCallback?.(idleCallbackId);
      if (idleTimerId) window.clearTimeout(idleTimerId);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      if (scrollResumeTimer) window.clearTimeout(scrollResumeTimer);

      window.removeEventListener('portfolio:overlay-blur', handleOverlayBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      coarsePointerQuery.removeEventListener('change', handleCoarsePointerChange);
      window.removeEventListener('scroll', handleScrollPause, { capture: true });
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    resumeRef.current?.();
  }, [paused]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Silver and chrome ambient lighting */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 18%, rgba(225, 230, 238, 0.10), transparent 45%), radial-gradient(circle at 82% 24%, rgba(190, 198, 210, 0.09), transparent 44%), radial-gradient(circle at 52% 82%, rgba(245, 247, 250, 0.08), transparent 50%)',
        }}
      />

      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
