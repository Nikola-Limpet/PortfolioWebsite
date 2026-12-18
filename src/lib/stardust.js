// Both trails live in page space. Under a stationary mouse, a moving page
// pulls the old sparks away from the pointer in the direction of the scroll.
const GOLD = "#f1c687";
const MINT = "#92d9d0";
const TAU = Math.PI * 2;
const colors = { gold: "#f1ba69", ice: "#79d6e4", violet: "#c197ef" };

function star(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x, y, x + radius * 0.74, y);
  ctx.quadraticCurveTo(x, y, x, y + radius);
  ctx.quadraticCurveTo(x, y, x - radius * 0.74, y);
  ctx.quadraticCurveTo(x, y, x, y - radius);
  ctx.fill();
}

function glow(ctx, x, y, radius, alpha) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, "#ffe3a8");
  light.addColorStop(0.21, "#e8ad51a3");
  light.addColorStop(1, "#ec922200");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export const WINDUP_MS = 220;

function drawSpell(ctx, light, time) {
  const { x, y, size, opacity, cast } = light;
  const radius =
    Math.max(4, size * 0.019) * (1 + 0.1 * Math.sin(time / 260) + 1.35 * cast);
  glow(ctx, x, y, radius * 3.6, (0.49 + cast * 0.4) * opacity);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = "#fff4d1";
  star(ctx, x, y, radius);
  for (let i = 0; i < 5; i++) {
    const a = time * 0.0016 + (i * TAU) / 5;
    const orbit = radius * (1.85 + Math.sin(3 * a) * 0.65);
    ctx.globalAlpha = opacity * (0.6 + 0.38 * Math.sin(2 * a));
    star(ctx, x + Math.cos(a) * orbit, y + Math.sin(a) * orbit, radius * 0.26);
  }
}

// Draw in a local frame pointing from the crystal toward the click. The
// trailing strands curl around the same arch and converge at the impact.
export function drawBolt(ctx, bolt, fade) {
  if (bolt.t < WINDUP_MS || fade <= 0) return;
  const t = Math.min(1, (bolt.t - WINDUP_MS) / (bolt.duration - WINDUP_MS));
  const head = 1 - (1 - t) ** 1.45;
  const dx = bolt.endX - bolt.startX,
    dy = bolt.endY - bolt.startY;
  const length = Math.hypot(dx, dy);
  const lift = (dx < 0 ? 1 : -1) * Math.min(132, 40 + length * 0.22);
  const tail = Math.min(head, 0.7, 340 / Math.max(1, length));
  ctx.save();
  ctx.translate(bolt.startX, bolt.startY);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const ribbon = ctx.createLinearGradient(
    (head - tail) * length,
    0,
    head * length,
    0,
  );
  const color = colors[bolt.color] ?? MINT;
  ribbon.addColorStop(0, color + "00");
  ribbon.addColorStop(0.52, color + "b0");
  ribbon.addColorStop(1, "#fff5d9");
  ctx.strokeStyle = ribbon;
  for (let strand = -1; strand <= 1; strand++) {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const p = head - tail * (1 - u);
      const x = length * p;
      const twist = Math.sin(17 * p - 8 * t) * 17 * (1 - u);
      const y = 4 * lift * p * (1 - p) + strand * twist;
      ctx.lineTo(x, y);
      if (strand === 0 && i % 2 === 0) {
        ctx.globalAlpha = fade * u;
        ctx.fillStyle = i % 4 === 0 ? GOLD : MINT;
        ctx.fillRect(x, y + Math.sin(i * 9.1) * (1 - u) * 30, 2, 2);
      }
    }
    if (strand === 0) {
      ctx.globalAlpha = fade * 0.23;
      ctx.lineWidth = 10;
      ctx.stroke();
    }
    ctx.globalAlpha = fade * (strand === 0 ? 1 : 0.68);
    ctx.lineWidth = strand === 0 ? 2.4 : 1.2;
    ctx.stroke();
  }
  const x = length * head,
    y = 4 * lift * head * (1 - head);
  glow(ctx, x, y, 32, fade * 0.86);
  ctx.globalAlpha = fade;
  ctx.fillStyle = "#fff8dd";
  star(ctx, x, y, 11);
  ctx.restore();
}

// A small celestial seal opens at the landmark and dissolves into embers.
export function drawSeal(ctx, bolt, age) {
  const color = colors[bolt.color];
  ctx.save();
  ctx.translate(bolt.endX, bolt.endY);
  const radius = 12 + 52 * (1 - (1 - age) ** 3);
  const bloom = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.5);
  bloom.addColorStop(0, color + "a0");
  bloom.addColorStop(1, color + "00");
  ctx.globalAlpha = 1 - age;
  ctx.fillStyle = bloom;
  ctx.fillRect(-100, -100, 200, 200);
  ctx.rotate(age * 1.1);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = "#fff2cb";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(TAU / 12);
    const r = radius * (1 + age * (0.38 + 0.28 * Math.sin(i * 8)));
    star(ctx, r, 0, (i % 3 ? 3 : 7) * (1 - age));
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.84, 0, 0.36);
    ctx.stroke();
  }
  ctx.restore();
}

function trail() {
  const points = [];
  let lastX, lastY;
  let phase = 0;

  function sample(x, y, time, opacity) {
    if (lastX !== undefined) {
      const dx = x - lastX,
        dy = y - lastY;
      const distance = Math.hypot(dx, dy);
      if (distance < 4) return;
      // Ignore navigation jumps. Limit work even on a fast wheel flick.
      if (distance < 350) {
        const steps = Math.min(16, Math.ceil(distance / 8));
        for (let i = 1; i <= steps; i++) {
          phase += 2.4;
          points.push({
            x: lastX + (dx * i) / steps,
            y: lastY + (dy * i) / steps,
            time,
            opacity,
            phase,
          });
        }
        if (points.length > 70) points.splice(0, points.length - 70);
      }
    }
    lastX = x;
    lastY = y;
  }

  function draw(ctx, time) {
    while (points.length && time - points[0].time > 630) points.shift();
    // A fine thread connects only the newest sparks, then breaks into dust.
    ctx.lineCap = "round";
    ctx.strokeStyle = GOLD;
    let previous;
    for (const p of points) {
      const age = (time - p.time) / 630;
      const x = p.x + Math.cos(p.phase) * age * 36;
      const y = p.y + (Math.sin(p.phase) * 27 - 15) * age;
      const fade = (1 - age) ** 2 * p.opacity;
      if (
        age < 0.42 &&
        previous &&
        Math.hypot(p.x - previous.x, p.y - previous.y) < 24
      ) {
        ctx.lineWidth = 1.4 * (1 - age);
        ctx.globalAlpha = 0.54 * p.opacity * (1 - age / 0.42);
        ctx.beginPath();
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      previous = p;
      const bright = Math.cos(p.phase * 3) > 0.72;
      if (bright) glow(ctx, x, y, 11, fade * 0.48);
      ctx.globalAlpha = fade;
      ctx.fillStyle = Math.sin(p.phase) > 0.46 ? MINT : GOLD;
      if (bright) star(ctx, x, y, 6 * (1 - age));
      else ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  return {
    sample,
    draw,
    get active() {
      return points.length > 0;
    },
    start(x, y) {
      lastX = x;
      lastY = y;
    },
    disconnect() {
      lastX = undefined;
    },
    clear() {
      points.length = 0;
      lastX = undefined;
    },
  };
}

export function createStardust() {
  const hand = trail();
  const broom = trail();
  const cursor = trail();
  return {
    get active() {
      return hand.active || cursor.active || broom.active;
    },
    startCursor: cursor.start,
    endCursor: cursor.disconnect,
    update(time, scroll, light, mouse) {
      if (mouse) cursor.sample(mouse.x, mouse.y + scroll, time, 0.9);

      if (light?.opacity > 0)
        hand.sample(light.x, light.y, time, light.opacity);
      else hand.disconnect();
      if (light?.wake > 0.06)
        broom.sample(light.tailX, light.tailY, time, light.wake);
      else broom.disconnect();
    },
    draw(ctx, time, light) {
      broom.draw(ctx, time);
      hand.draw(ctx, time);
      cursor.draw(ctx, time);
      if (light?.opacity > 0) drawSpell(ctx, light, time);
      ctx.globalAlpha = 1;
    },
    clear() {
      broom.clear();
      hand.clear();
      cursor.clear();
    },
  };
}
