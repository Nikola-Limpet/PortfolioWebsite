// Night-sky engine: twinkling star field, meteors ("deploys"), scroll parallax
// and walking critters, all driven by one requestAnimationFrame loop that lives
// outside React. `createNightSky` returns a controller with pause/resume,
// launch and destroy so the React shell only toggles state and cleans up.
//
// The fixed canvas draws stars and ambient meteors. The hero effects
// canvas draws stardust and launched meteors above the world. The pilot
// renders into its own WebGL canvas through the flight controller.

import { createStardust, drawBolt, drawSeal, WINDUP_MS } from "./stardust";

const TAU = Math.PI * 2;
const ALPHA_BUCKETS = 6;
const TINTS = ["219,232,233", "234,201,147"];
const BURST_MS = 420;
const FADE_OUT_MS = 160;
const CANVAS_PIXEL_BUDGET = 1_100_000;

function sizeCanvas(context, width, height) {
  // The full-screen canvases can otherwise quadruple their fill cost on HiDPI.
  const scale = Math.min(
    window.devicePixelRatio || 1,
    1.75,
    Math.sqrt(CANVAS_PIXEL_BUDGET / (width * height)),
  );
  const pixelWidth = Math.max(1, Math.round(width * scale));
  const pixelHeight = Math.max(1, Math.round(height * scale));
  const canvas = context.canvas;
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * How long to wait before the next ambient meteor, in milliseconds.
 * Called after every ambient meteor and once at start. `elapsed` is the time
 * the sky has been running; `random` returns 0..1.
 */
export function nextMeteorDelay(elapsed, random) {
  // A quick first meteor so the sky proves it is alive, then a calm cadence
  // with natural jitter so it never feels like a metronome.
  if (elapsed < 2500) return 1400 + random() * 600;
  return 5200 + random() * 6800;
}

// A painted streak: wide soft bloom under a thin bright core, then a head.
function streak(ctx, m, x, y, tx, ty, alpha, core, head) {
  const color = m.teal ? "134,201,197" : "220,182,117";
  const grad = ctx.createLinearGradient(tx, ty, x, y);
  grad.addColorStop(0, `rgba(${color},0)`);
  grad.addColorStop(0.7, `rgba(${color},${0.35 * alpha})`);
  grad.addColorStop(1, `rgba(${color},${0.95 * alpha})`);
  ctx.lineCap = "round";
  ctx.strokeStyle = grad;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = core * 3.4;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = core;
  ctx.stroke();
  ctx.globalAlpha = alpha * 0.16;
  ctx.fillStyle = `rgb(${color})`;
  ctx.beginPath();
  ctx.arc(x, y, head * 2.8, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgb(255,252,240)";
  ctx.beginPath();
  ctx.arc(x, y, head, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function createNightSky({
  canvas,
  fxCanvas,
  root,
  layers = [],
  critters = [],
  depthSelector = "[data-depth]",
  onLand,
  flight,
  seed = 2026,
}) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  const fx = fxCanvas?.getContext("2d", { alpha: true }) ?? null;
  const random = mulberry32(seed);
  let width = 0;
  let height = 0;
  const dust = createStardust();
  let light = null;
  let mouse = null;
  let pointerDirty = false;
  let fxDirty = false;
  let rootHeight = root.offsetHeight;
  let stars = [];
  let meteors = [];
  let launched = [];
  let raf = 0;
  let running = false;
  let paused = false;
  let visible = document.visibilityState === "visible";
  let inView = true;
  let heroInView = true;
  let lastFrame = performance.now();
  let elapsed = 0;
  let waveStart = 0;
  let lastSky = -Infinity;
  let nextAmbient = nextMeteorDelay(0, random);
  let scrollY = window.scrollY;
  let lastScrollY = scrollY;
  let scrollVelocity = 0;
  let viewportHeight = window.innerHeight;
  let viewportWidth = window.innerWidth;
  // Pointer depth: layers lean away from a mouse cursor by their `sway`, so
  // the world reads as layered before the visitor ever scrolls.
  let aimX = 0;
  let aimY = 0;
  let pointerX = 0;
  let pointerY = 0;
  // Page-wide depth items: decor elements outside the hero that drift at
  // their own rate as they cross the viewport (data-depth, data-drift,
  // data-tilt; depth and drift are fractions of the viewport).
  let depthItems = [];
  let previews = [];
  let reveals = [];
  let depthDirty = true;
  let lastDepthScroll = -1;
  let lastDepthSettle = -1;
  // Settle: after resume, scroll-derived offsets ease in over ~350 ms instead
  // of jumping to wherever the page was scrolled while paused.
  let settle = 1;
  let settleFrom = 0;

  function makeStars() {
    const count = Math.round(Math.min(420, (width * height) / 3600));
    stars = Array.from({ length: count }, () => ({
      x: random() * width,
      // Denser near the top, thinning toward the skyline.
      y: Math.pow(random(), 1.35) * height * 0.82,
      r: random() < 0.94 ? 0.35 + random() * 0.85 : 1.2 + random() * 0.9,
      base: 0.35 + random() * 0.55,
      speed: 0.4 + random() * 1.6,
      phase: random() * TAU,
      depth: 0.15 + random() * 0.5,
      tint: random() < 0.12 ? 1 : 0,
    }));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const nextWidth = Math.max(1, rect.width);
    const nextHeight = Math.max(1, rect.height);
    sizeCanvas(ctx, nextWidth, nextHeight);
    // A mobile toolbar only changes the height: stretch the existing field
    // instead of reshuffling every star mid-scroll.
    if (!stars.length || nextWidth !== width) {
      width = nextWidth;
      height = nextHeight;
      makeStars();
    } else if (nextHeight !== height) {
      const k = nextHeight / height;
      for (const s of stars) s.y *= k;
      height = nextHeight;
    }
    rootHeight = root.offsetHeight;
    viewportHeight = window.innerHeight;
    viewportWidth = window.innerWidth;
    remeasure();
    if (fx) {
      sizeCanvas(fx, width, height);
      dust.clear();
      light = null;
    }
    draw(elapsed);
  }

  function spawnAmbient() {
    // Ambient meteors cross the right half of the upper sky, away from the
    // headline, drifting down and to the left. On narrow screens the copy
    // fills the top, so they use the open band between copy and ridge.
    const narrow = width < 720;
    const startX = width * (0.62 + random() * 0.45);
    const startY = narrow
      ? height * (0.4 + random() * 0.04)
      : -30 + random() * height * 0.06;
    const endX = Math.max(
      width * 0.44,
      startX - width * (0.22 + random() * 0.2),
    );
    const endY =
      height * (narrow ? 0.5 + random() * 0.06 : 0.16 + random() * 0.14);
    meteors.push({
      startX,
      startY,
      endX,
      endY,
      t: 0,
      duration: 1100 + random() * 700,
      teal: random() < 0.6,
    });
  }

  // Launched meteors live in hero coordinates so they stay attached to the
  // pilot or rack if the page scrolls mid-flight.
  function spawnLaunched(targetX, targetY) {
    // Always enter from the upper right so the streak never crosses the
    // headline, which sits on the left of the hero.
    const top = Math.max(0, -root.getBoundingClientRect().top);
    const startX = Math.max(
      targetX + width * 0.18,
      width * (0.82 + random() * 0.22),
    );
    launched.push({
      startX,
      startY: top - 40 + random() * 30,
      endX: targetX,
      endY: targetY,
      t: 0,
      duration: 1250,
      teal: random() < 0.5,
      landed: false,
    });
  }

  function launchSpell(x, y, color) {
    launched.push({
      startX: light.x,
      startY: light.y,
      endX: x,
      endY: y,
      t: 0,
      duration: WINDUP_MS + (color ? 430 : 690),
      color,
      spell: true,
      teal: true,
      landed: false,
    });
  }

  function measureDepth() {
    const els = Array.from(document.querySelectorAll(depthSelector));
    // Clear every transform first, then read every rect: one style recalc.
    for (const el of els) el.style.transform = "";
    const top = window.scrollY;
    flight?.measure();
    // Only descendants move. The measured anchor stays in document flow.
    reveals = Array.from(document.querySelectorAll("[data-reveal]"), (el) => ({
      el,
      top: el.getBoundingClientRect().top + top,
      range: Number(el.dataset.reveal) || 0.32,
      offset: viewportWidth > 860 ? Number(el.dataset.delay) || 0 : 0,
    }));
    previews = Array.from(
      document.querySelectorAll(".project-entry"),
      (entry) => {
        const image = entry.querySelector(".window");
        const box = entry.getBoundingClientRect();
        return {
          image,
          left: box.left,
          top: box.top + top,
          width: box.width,
          height: image.offsetHeight,
        };
      },
    );
    depthItems = [];
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (!r.height) continue;
      const { depth, drift, tilt, max, maxNarrow } = el.dataset;
      depthItems.push({
        el,
        top: r.top + top,
        height: r.height,
        depth: Number(depth) || 0,
        drift: Number(drift) || 0,
        tilt: Number(tilt) || 0,
        // Optional travel limits (px) for sprites that sit in flow near copy.
        max: max ? Number(max) : Infinity,
        maxNarrow: maxNarrow ? Number(maxNarrow) : null,
        transform: "",
      });
    }
    depthDirty = true;
  }

  // Re-measure and re-apply in the same task, so a lazy image or an opened
  // <details> never paints a frame with the sprites snapped to rest.
  function remeasure() {
    measureDepth();
    if (!paused) {
      scrollY = window.scrollY;
      updateDepth();
    }
  }

  // Use the stationary article bounds. Measuring a tilted link itself would
  // move the reference point as it rotates beneath the mouse.
  function tiltPreviews() {
    for (const card of previews) {
      const x = mouse && (mouse.x - card.left) / card.width;
      const y = mouse && (mouse.y + scrollY - card.top) / card.height;
      if (mouse && x >= 0 && x <= 1 && y >= 0 && y <= 1) {
        card.image.style.setProperty("--glint-x", x.toFixed(3));
        card.image.style.setProperty("--glint-y", y.toFixed(3));
      } else if (card.image.style.getPropertyValue("--glint-x")) {
        card.image.style.removeProperty("--glint-x");
        card.image.style.removeProperty("--glint-y");
      }
    }
  }

  // Each depth item travels from p=0 (entering at the bottom) to p=1 (leaving
  // at the top); positive depth rises faster than the page (nearer), negative
  // lags behind it (farther). Hold the outer poses so artwork extending past
  // its box (such as a lantern chain) enters without a jump.
  function updateDepth() {
    const scrolled =
      depthDirty || scrollY !== lastDepthScroll || settle !== lastDepthSettle;
    if (!scrolled && !pointerDirty) return;
    tiltPreviews();
    depthDirty = false;
    pointerDirty = false;
    lastDepthScroll = scrollY;
    lastDepthSettle = settle;
    if (scrolled) {
      // Scrub each entrance in both directions. A value of zero is fully
      // settled, including the default when motion is paused or unavailable.
      for (const item of reveals) {
        const entered = 1 + (scrollY - item.top) / viewportHeight - item.offset;
        const p = Math.max(0, Math.min(1, entered / item.range));
        const remaining = ((1 - p) ** 2 * settle).toFixed(4);
        if (remaining === item.remaining) continue;
        item.remaining = remaining;
        item.el.style.setProperty("--arrival", remaining);
      }
    }
    // Single-column layouts stack sprites next to copy: travel less there.
    const narrow = viewportWidth <= 860;
    const scale = narrow ? 0.4 : 1;
    for (const it of depthItems) {
      const p =
        (scrollY + viewportHeight - it.top) / (viewportHeight + it.height);
      const c = Math.max(-0.15, Math.min(1.15, p)) - 0.5;
      const limit = narrow && it.maxNarrow != null ? it.maxNarrow : it.max;
      const sway = it.depth * 44 * scale;
      const x = c * it.drift * scale * viewportWidth * settle + pointerX * sway;
      const travel =
        -c * it.depth * scale * viewportHeight + pointerY * sway * 0.7;
      const y = Math.max(-limit, Math.min(limit, travel)) * settle;
      const angle = c * it.tilt * settle - pointerX * sway * 0.25;
      const transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${angle.toFixed(2)}deg)`;
      if (transform === it.transform) continue;
      it.transform = transform;
      it.el.style.transform = transform;
    }
  }

  // Hero layers lag behind the scroll by `depth` (0 = moves with the page,
  // 1 = pinned to the viewport; negative = foreground, faster than the page)
  // and lean away from the pointer by `sway` px.
  function updateLayers(now) {
    light = null;
    if (heroInView) {
      const y = Math.min(scrollY, rootHeight * 1.1);
      for (const layer of layers) {
        const sway = layer.sway ?? 0;
        const tx = -pointerX * sway;
        const ty = y * layer.depth * settle - pointerY * sway * 0.35;
        layer.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      }
      for (const critter of critters) critter.update(now, y, scrollVelocity);
    }
    if (flight) {
      const waveTime = (now - waveStart) % 9400;
      const wave = waveTime < 2200 ? Math.sin((waveTime / 2200) * Math.PI) : 0;
      let cast = 0;
      for (const m of launched) {
        if (!m.spell) continue;
        // Lift, release and recoil. Follow the crystal until release.
        const phase = m.t / WINDUP_MS;
        if (phase < 2)
          cast = Math.max(cast, Math.sin((phase * Math.PI) / 2) ** 2);
      }
      light = flight.update(
        now,
        scrollY,
        pointerX,
        pointerY,
        wave,
        settle,
        cast,
        Math.tanh(scrollVelocity / 24),
      );
      // Spell cooldown follows the frame timestamp, just like the bolts.
      // Ambient time is capped to prevent jumps after slow frames.
      const target = flight.crossing(scrollY, lastFrame);
      if (target && light && settle === 1 && !launched.length) {
        launchSpell(target.x, target.y, target.color);
      }
      if (light) {
        for (const m of launched) {
          if (m.spell && m.t < WINDUP_MS) {
            m.startX = light.x;
            m.startY = light.y;
          }
        }
      }
    }
    updateDepth();
  }

  function resetLayers() {
    flight?.reset();
    mouse = light = null;
    dust.clear();
    tiltPreviews();
    for (const item of reveals) {
      item.remaining = null;
      item.el.style.removeProperty("--arrival");
    }
    for (const layer of layers) {
      layer.el.style.transform = "";
    }
    for (const it of depthItems) {
      it.transform = "";
      it.el.style.transform = "";
    }
    for (const critter of critters) critter.reset?.();
  }

  // Reuse star batches rather than allocating arrays on every frame.
  const buckets = TINTS.map(() =>
    Array.from({ length: ALPHA_BUCKETS }, () => []),
  );
  const halos = [];
  function drawStars(now, shift) {
    for (const group of buckets) for (const batch of group) batch.length = 0;
    halos.length = 0;
    for (const s of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(now * 0.001 * s.speed + s.phase);
      // Stars drift upward with the scroll and wrap, so the night never runs out.
      const y = (((s.y - shift * s.depth) % height) + height) % height;
      const alpha = s.base * twinkle;
      const b = Math.min(ALPHA_BUCKETS - 1, Math.floor(alpha * ALPHA_BUCKETS));
      buckets[s.tint][b].push(s.x, y, s.r);
      if (s.r > 1.25) halos.push(s.x, y, s.r, alpha, s.tint);
    }
    buckets.forEach((tint, ti) => {
      ctx.fillStyle = `rgb(${TINTS[ti]})`;
      tint.forEach((list, b) => {
        if (!list.length) return;
        ctx.globalAlpha = (b + 0.5) / ALPHA_BUCKETS;
        ctx.beginPath();
        for (let i = 0; i < list.length; i += 3) {
          ctx.moveTo(list[i] + list[i + 2], list[i + 1]);
          ctx.arc(list[i], list[i + 1], list[i + 2], 0, TAU);
        }
        ctx.fill();
      });
    });
    for (let i = 0; i < halos.length; i += 5) {
      ctx.globalAlpha = halos[i + 3] * 0.13;
      ctx.fillStyle = `rgb(${TINTS[halos[i + 4]]})`;
      ctx.beginPath();
      ctx.arc(halos[i], halos[i + 1], halos[i + 2] * 2.45, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFlight(target, m, p, alpha, core, head, yOffset = 0) {
    const ease = 1 - Math.pow(1 - p, 2.2);
    const x = m.startX + (m.endX - m.startX) * ease;
    const y = m.startY + (m.endY - m.startY) * ease + yOffset;
    const dx = m.endX - m.startX;
    const dy = m.endY - m.startY;
    const len = Math.hypot(dx, dy) || 1;
    const tail = Math.min(280, len * 0.5) * Math.min(1, p * 3);
    streak(
      target,
      m,
      x,
      y,
      x - (dx / len) * tail,
      y - (dy / len) * tail,
      alpha,
      core,
      head,
    );
  }

  // The resting sky (paused or reduced motion) still shows one meteor, so the
  // concept reads in a single still frame.
  const stillMeteor = { teal: true };
  function drawStillMeteor() {
    const narrow = width < 720;
    stillMeteor.startX = width * (narrow ? 0.44 : 0.65);
    stillMeteor.startY = height * 0.02;
    stillMeteor.endX = width * (narrow ? 0.23 : 0.46);
    stillMeteor.endY = height * (narrow ? 0.1 : 0.17);
    drawFlight(ctx, stillMeteor, 0.62, 0.8, 1.5, 1.9);
  }

  function draw(now, force = true) {
    // The distant sky can twinkle at 30 Hz while flight tracks each frame.
    if (force || now - lastSky >= 32 || meteors.length) {
      lastSky = now;
      ctx.clearRect(0, 0, width, height);
      const shift = scrollY * 0.12;
      drawStars(now, shift);
      if (paused) drawStillMeteor();
      for (const m of meteors) {
        const p = Math.min(1, m.t / m.duration);
        drawFlight(ctx, m, p, Math.sin(p * Math.PI), 2.2, 2.4, -shift * 0.3);
      }
    }
    drawFx();
  }

  function drawFx() {
    if (!fx) return;
    if (!launched.length && !light && !dust.active) {
      if (fxDirty) fx.clearRect(0, 0, width, height);
      fxDirty = false;
      return;
    }
    fxDirty = true;
    fx.clearRect(0, 0, width, height);
    fx.save();
    fx.translate(0, -scrollY);
    dust.draw(fx, elapsed, light);
    for (const m of launched) {
      const p = Math.min(1, m.t / m.duration);
      const after = m.t - m.duration;
      const fade =
        after <= 0 ? Math.min(1, p * 4) : Math.max(0, 1 - after / FADE_OUT_MS);
      if (m.spell) drawBolt(fx, m, fade);
      else if (fade > 0) drawFlight(fx, m, p, fade, 3, 3.5);
      if (after > 0 && after < BURST_MS) {
        if (m.color) {
          drawSeal(fx, m, after / BURST_MS);
          continue;
        }
        // Expand a ring of sparks around the point of impact.
        const q = after / BURST_MS;
        const color = m.teal ? "134,201,197" : "224,190,134";
        fx.globalAlpha = 1 - q;
        fx.strokeStyle = `rgb(${color})`;
        fx.lineWidth = 2.5 * (1 - q) + 0.5;
        fx.beginPath();
        fx.ellipse(m.endX, m.endY, 8 + q * 46, 4 + q * 18, 0, 0, TAU);
        fx.stroke();
        fx.fillStyle = "rgb(255,248,225)";
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI * (0.1 + (i / 5) * 0.8);
          const d = 6 + q * 34;
          fx.beginPath();
          fx.arc(
            m.endX + Math.cos(a) * d,
            m.endY + Math.sin(a) * d * 0.8,
            1.8 * (1 - q),
            0,
            TAU,
          );
          fx.fill();
        }
        fx.globalAlpha = 1;
      }
    }
    fx.restore();
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    // Below the hero, slow the idle sky. Scroll and resume use the full rate.
    const nextScroll = window.scrollY;
    if (
      !heroInView &&
      nextScroll === scrollY &&
      settle === 1 &&
      !launched.length &&
      !pointerDirty &&
      !dust.active &&
      now - lastFrame < 38
    ) {
      schedule();
      return;
    }
    // Keep the ambient animation smooth after a slow frame, but let a
    // user-launched meteor land on time even when rendering falls behind.
    // sync() resets lastFrame on visibility changes, excluding time offscreen.
    const frameTime = Math.max(0, now - lastFrame);
    const dt = Math.min(64, frameTime);
    lastFrame = now;
    elapsed += dt;
    scrollY = nextScroll;
    if (settle < 1) {
      const t = Math.min(1, (now - settleFrom) / 350);
      settle = 1 - Math.pow(1 - t, 3);
    }
    const k = 1 - Math.pow(0.9, dt / 16.7);
    if (pointerX !== aimX || pointerY !== aimY) {
      pointerDirty = true;
      pointerX += (aimX - pointerX) * k;
      pointerY += (aimY - pointerY) * k;
      if (Math.abs(aimX - pointerX) < 0.001) pointerX = aimX;
      if (Math.abs(aimY - pointerY) < 0.001) pointerY = aimY;
    }
    // Keep the cape and banking consistent across display refresh rates.
    const velocity = ((scrollY - lastScrollY) * 16.7) / Math.max(dt, 1);
    scrollVelocity += (velocity - scrollVelocity) * (1 - Math.exp(-dt / 103));
    lastScrollY = scrollY;
    if (elapsed >= nextAmbient) {
      spawnAmbient();
      nextAmbient = elapsed + nextMeteorDelay(elapsed, random);
    }
    for (const m of meteors) m.t += dt;
    for (const m of launched) {
      m.t += frameTime;
      if (!m.landed && m.t >= m.duration) {
        m.landed = true;
        if (!m.color) onLand?.({ x: m.endX, y: m.endY });
      }
    }
    meteors = meteors.filter((m) => m.t < m.duration);
    launched = launched.filter((m) => m.t < m.duration + BURST_MS);
    updateLayers(elapsed);
    if (fx) dust.update(elapsed, scrollY, light, mouse);
    draw(elapsed, false);
    schedule();
  }

  function schedule() {
    if (!raf && running) raf = requestAnimationFrame(frame);
  }

  function sync() {
    const shouldRun = !paused && visible && inView;
    if (shouldRun === running) return;
    running = shouldRun;
    if (running) {
      lastFrame = performance.now();
      schedule();
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  // Parallax and critters still follow scroll while the loop is stopped
  // offscreen; this cheap handler keeps lower layers positioned correctly.
  function onScroll() {
    if (running || paused) return;
    scrollY = window.scrollY;
    updateLayers(elapsed);
  }

  function onPointer(event) {
    if (paused || !visible) return;
    if (event.type === "pointermove" && event.pointerType !== "mouse") {
      onPointerLeave();
      return;
    }
    if (!mouse) dust.startCursor(event.clientX, event.clientY + scrollY);
    mouse = { x: event.clientX, y: event.clientY };
    pointerDirty = true;
    aimX = (event.clientX / viewportWidth) * 2 - 1;
    aimY = (event.clientY / viewportHeight) * 2 - 1;
  }
  function onPointerLeave() {
    mouse = null;
    dust.endCursor();
    pointerDirty = true;
    aimX = 0;
    aimY = 0;
  }

  const onVisibility = () => {
    visible = document.visibilityState === "visible";
    if (!visible) {
      onPointerLeave();
      dust.clear();
    }
    sync();
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === canvas) inView = entry.isIntersecting;
        if (entry.target === root) heroInView = entry.isIntersecting;
      }
      sync();
    },
    { rootMargin: "120px" },
  );
  const resizeObserver = new ResizeObserver(resize);
  // Page height changes (lazy images, filters, open details) only move the
  // depth items; they must not reallocate the canvases.
  const pageObserver = new ResizeObserver(remeasure);
  // Filters can replace cards without changing the page height.
  const projects = document.querySelector(".project-list");
  const projectObserver = new MutationObserver(remeasure);

  resize();
  observer.observe(canvas);
  observer.observe(root);
  resizeObserver.observe(canvas);
  resizeObserver.observe(root);
  pageObserver.observe(document.body);
  if (projects) projectObserver.observe(projects, { childList: true });
  document.addEventListener("visibilitychange", onVisibility);
  document.documentElement.addEventListener("pointerleave", onPointerLeave);
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("wheel", onPointer, { passive: true });
  window.addEventListener("blur", onPointerLeave);
  window.addEventListener("scroll", onScroll, { passive: true });
  updateLayers(0);
  sync();

  return {
    cast(x, y) {
      // Retain the meteor when the pilot is offscreen or WebGL is unavailable.
      if (
        paused ||
        !light ||
        light.y < scrollY ||
        light.y > scrollY + height ||
        light.opacity < 0.2
      )
        return false;
      if (launched.filter((m) => !m.landed).length >= 3) return false;
      launchSpell(x, y);
      return true;
    },
    /** Launch a meteor at a point in hero coordinates. */
    launch(targetX, targetY) {
      // At most three deploys in flight: rapid clicks cannot stack streaks.
      if (paused || launched.filter((m) => !m.landed).length >= 3) return false;
      waveStart = elapsed;
      spawnLaunched(targetX, targetY);
      schedule();
      return true;
    },
    pause() {
      paused = true;
      sync();
      aimX = aimY = pointerX = pointerY = 0;
      // A still sky is a composed frame, not a frozen mid-scroll offset.
      meteors = [];
      launched = [];
      resetLayers();
      draw(elapsed);
    },
    resume() {
      paused = false;
      scrollY = lastScrollY = window.scrollY;
      scrollVelocity = 0;
      settle = 0;
      settleFrom = performance.now();
      depthDirty = true;
      draw(elapsed);
      sync();
    },
    get paused() {
      return paused;
    },
    destroy() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      resizeObserver.disconnect();
      pageObserver.disconnect();
      projectObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave,
      );
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("wheel", onPointer);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      resetLayers();
      // React reuses this canvas when the system motion preference changes.
      fx?.clearRect(0, 0, width, height);
      meteors = [];
      launched = [];
      stars = [];
    },
  };
}
