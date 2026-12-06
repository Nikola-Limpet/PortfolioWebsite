// Critter behaviours for the night-sky engine. Each factory takes the DOM
// node(s) it animates and returns { update(now, scrollY, velocity), reset() }.
// Positions come from CSS (the spec boxes); behaviours only write transforms,
// so the layout never reflows while the loop runs. `now` is the engine's
// running clock (it stops while paused), not wall time.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const STRIDE_PX = 16;

/** Corgi courier: walks between resting spots on the ridge, nudged along by
 * the scroll. Its stride is driven by distance covered, so the paws never
 * slide, and it holds a standing frame while it rests. */
export function corgi(el, { frames = [], range = 140, spots } = {}) {
  const stops = spots ?? [
    0,
    range * 0.55,
    range * 0.2,
    range,
    range * 0.4,
    -range * 0.25,
  ];
  // Start heading for the second spot so the corgi is walking on arrival.
  let stop = 1;
  let x = 0;
  let facing = 1;
  let stride = 0;
  let frame = 0;
  let restUntil = 0;
  let lastNow = 0;
  const show = (i) =>
    frames.forEach((f, n) => f.classList.toggle("is-on", n === i));
  return {
    update(now, scrollY) {
      const dt = clamp(now - lastNow || 16, 0, 64);
      lastNow = now;
      const nudge = clamp(scrollY * 0.12, 0, range * 0.35);
      const want = clamp(stops[stop] + nudge, -range * 0.3, range);
      const dx = want - x;
      if (Math.abs(dx) < 0.6) {
        // Arrived: rest 2–4 s, then head for the next spot.
        if (!restUntil) restUntil = now + 2000 + ((stop * 977) % 2000);
        else if (now >= restUntil) {
          restUntil = 0;
          stop = (stop + 1) % stops.length;
        }
      }
      // Frame-rate independent ease with a walking-speed cap (~70 px/s).
      const maxStep = (dt / 1000) * 70;
      const step = clamp(
        dx * (1 - Math.pow(0.92, dt / 16.7)),
        -maxStep,
        maxStep,
      );
      x += step;
      // Hysteresis: only turn around for a real change of direction.
      if (dx > 4) facing = 1;
      else if (dx < -4) facing = -1;
      const moving = Math.abs(step) > 0.04;
      if (moving) {
        stride += Math.abs(step);
        if (stride >= STRIDE_PX) {
          stride -= STRIDE_PX;
          frame = 1 - frame;
          show(frame);
        }
      } else if (frame !== 0) {
        frame = 0;
        stride = 0;
        show(0);
      }
      const bob = moving
        ? -Math.abs(Math.sin((stride / STRIDE_PX) * Math.PI)) * 3
        : Math.sin(now / 900) * 0.6;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${bob.toFixed(1)}px, 0) scaleX(${facing})`;
    },
    reset() {
      x = 0;
      stop = 1;
      stride = 0;
      frame = 0;
      restUntil = 0;
      el.style.transform = "";
      show(0);
    },
  };
}

/** Firefly bug: drifts on a lissajous path and pulses its glow (an opacity
 * on a sibling halo, cheap to composite). Exposes its offset for the cat. */
export function firefly(el) {
  const state = { x: 0, y: 0 };
  return {
    state,
    update(now) {
      state.x = Math.sin(now / 1700) * 46 + Math.sin(now / 610) * 10;
      state.y = Math.cos(now / 1300) * 22 + Math.sin(now / 470) * 6;
      const glow = 0.7 + 0.3 * Math.sin(now / 180);
      el.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`;
      el.style.setProperty("--glow", glow.toFixed(2));
    },
    reset() {
      state.x = 0;
      state.y = 0;
      el.style.transform = "";
      el.style.removeProperty("--glow");
    },
  };
}

/** Debugging cat: crouches, leaps forward at the firefly, lands with a squash,
 * then pads back to its spot. */
export function cat(el, { prey } = {}) {
  const cycle = 5200;
  const reach = 38;
  return {
    update(now) {
      const t = (now % cycle) / cycle;
      let x = 0;
      let y = 0;
      let tilt = 0;
      let squash = 1;
      let facing = 1;
      if (t > 0.5 && t <= 0.62) {
        // Crouch and wiggle before the jump.
        const c = (t - 0.5) / 0.12;
        squash = 1 - Math.sin(c * Math.PI * 0.5) * 0.08;
      } else if (t > 0.62 && t <= 0.71) {
        // The leap: forward only, arc height reaching toward the firefly.
        const p = (t - 0.62) / 0.09;
        const peak = 30 + clamp(-(prey?.state.y ?? 0), 0, 16);
        x = reach * (1 - (1 - p) ** 2);
        y = -Math.sin(p * Math.PI) * peak;
        tilt = (p - 0.5) * 14;
      } else if (t > 0.71 && t <= 0.76) {
        const l = (t - 0.71) / 0.05;
        x = reach;
        squash = 1 - Math.sin(l * Math.PI) * 0.1;
      } else if (t > 0.76) {
        // Turn around and walk back with a small step bob, then face the
        // firefly again for the next pounce.
        const q = (t - 0.76) / 0.24;
        const eased = q * q * (3 - 2 * q);
        x = reach * (1 - eased);
        y = -Math.abs(Math.sin(q * Math.PI * 5)) * 1.5;
        facing = q < 0.94 ? -1 : 1;
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) scale(${facing}, ${squash.toFixed(3)})`;
    },
    reset() {
      el.style.transform = "";
    },
  };
}

/** Repair robot: rocks gently and taps its wrench. */
export function robot(el) {
  return {
    update(now) {
      const rock = Math.sin(now / 520) * 2.2;
      const hop = Math.max(0, Math.sin(now / 260)) * -1.6;
      el.style.transform = `translate3d(0, ${hop.toFixed(1)}px, 0) rotate(${rock.toFixed(2)}deg)`;
    },
    reset() {
      el.style.transform = "";
    },
  };
}
