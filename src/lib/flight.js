import { measureJourney } from "./journey";

// Measure the route only at layout changes so scrolling uses cached coordinates.
const smooth = (p) => p * p * (3 - 2 * p);

export function createFlight(root, rack, pilot) {
  const view = root.querySelector(".hero-view");
  const origin = root.querySelector(".orbit-origin");
  const orbit = root.querySelector(".orbit-art");
  const chart = orbit.querySelector(".orbit-lines");
  const cue = root.querySelector(".scroll-link");
  let distance, dx, dy, scale, arc, lastProgress;
  let centerX, centerY, width, journey, departure;
  let previousScroll,
    lastSpell = -Infinity;
  let heading = 0,
    lastTime = 0;
  const light = { x: 0, y: 0, size: 0, opacity: 0 };

  function reset() {
    orbit.classList.remove("travelling");
    orbit.style.transform = "";
    previousScroll = undefined;
    heading = lastTime = 0;
    chart.style.transform = "";
    orbit.style.removeProperty("--descent");
    view.classList.remove("in-flight");
    cue.style.removeProperty("--departure");
    cue.style.pointerEvents = "";
    lastProgress = undefined;
  }

  function measure() {
    const start = origin.getBoundingClientRect();
    const end = rack.getBoundingClientRect();
    width = start.width;
    centerX = start.x + width / 2;
    centerY = start.y + window.scrollY + width / 2;
    const size = Math.min(end.width * 1.15, start.width * 0.35);
    departure = view.offsetHeight;
    distance = departure * 0.94;
    dx = end.x + end.width / 2 - (start.x + start.width / 2);
    dy = end.y - size * 0.43 - (start.y + start.height / 2);
    scale = size / start.width;
    // With the rack on the right (phones), keep the arc inside the left
    // half of the sky so the wand cannot leave the viewport.
    arc =
      dx > 0
        ? -start.width * 0.085
        : Math.min(start.width * 0.16, distance * 0.1);
    journey = measureJourney(centerX + dx, centerY + dy, size, departure);
    previousScroll = window.scrollY;
  }

  // Fire only when a landmark crosses the viewing band. Use separate
  // thresholds in each direction so small reversals don't repeat a spell.
  function crossing(scroll, time) {
    const prev = previousScroll;
    previousScroll = scroll;
    if (prev == null || prev === scroll || time - lastSpell < 900) return;
    const delta = scroll - prev;
    const h = window.innerHeight;
    const threshold = h * (delta > 0 ? 0.67 : 0.24);
    for (const target of journey.spells) {
      // The lake can sit below the normal trigger on tall phone screens.
      const at = Math.min(target.y - threshold, journey.maxScroll - 24);
      if (
        (prev - at) * delta < 0 &&
        (scroll - at) * delta >= 0 &&
        target.y > scroll + 30 &&
        target.y < scroll + h - 20
      ) {
        lastSpell = time;
        return target;
      }
    }
  }

  function update(time, scroll, pointerX, pointerY, wave, settle, cast, speed) {
    const p =
      scroll > departure
        ? 1
        : Math.max(0, Math.min(1, scroll / distance)) * settle;
    const descent = smooth(p);
    // Bank away from the introduction before crossing toward the rack.
    // Give the mouse the most authority in open sky, then converge on
    // the same landing point regardless of pointer position.
    const bank = Math.sin(p * Math.PI);
    const reach = width * (0.032 * (1 - p) + 0.18 * bank * bank);
    let x = centerX + dx * descent + bank * arc + pointerX * reach;
    let y = centerY + dy * descent + pointerY * reach * 0.57;
    let zoom = 1 - (1 - scale) * descent;
    let steer = 0;
    if (scroll > departure) {
      const point = journey.sample(scroll);
      const sway =
        Math.max(0, point.size - 100) *
        0.1 *
        Math.min(1, (scroll - departure) / 180);
      x = point.x + pointerX * sway;
      y = point.y + pointerY * sway;
      zoom = point.size / width;
      steer = point.steer;
    }
    // Keep the top of the hat in frame as the page overtakes the ridge.
    if (p > 0.78) y = Math.max(y, scroll + width * zoom * 0.49 + 4);
    heading +=
      (steer * Math.tanh(speed * 3) - heading) *
      (1 - Math.exp(-(time - lastTime) / 115));
    lastTime = time;
    if (lastProgress === undefined) orbit.classList.add("travelling");
    if (p < 1)
      chart.style.transform = `perspective(850px) rotateX(${(-pointerY * 13).toFixed(2)}deg) rotateY(${(pointerX * 17).toFixed(2)}deg)`;
    orbit.style.transform = `translate3d(${x.toFixed(1)}px,${(y - scroll).toFixed(1)}px,0) scale(${zoom.toFixed(4)})`;
    if (lastProgress !== p) {
      orbit.style.setProperty("--descent", descent.toFixed(4));
      cue.style.setProperty("--departure", Math.min(1, p * 4).toFixed(3));
      view.classList.toggle("in-flight", p >= 0.25);
      cue.style.pointerEvents = p >= 0.25 ? "none" : "";
      lastProgress = p;
    }
    light.size = width * zoom;
    pilot.current?.draw(
      time,
      pointerX,
      pointerY,
      wave,
      descent,
      cast,
      light.size,
      heading,
      speed,
    );
    const spark = pilot.current?.spark;
    if (!spark) return null;
    light.x = x + (spark.x - 0.5) * light.size;
    light.y = y + (spark.y - 0.5) * light.size;
    // Only occlude the light when the tip crosses behind the silhouette.
    const edge = Math.hypot(spark.x - 0.5, spark.y - 0.5);
    light.opacity = smooth(
      Math.max(
        0,
        Math.min(1, Math.max((spark.z + 0.6) / 0.8, (edge - 0.16) / 0.1)),
      ),
    );
    // Wake trails from the switches, independent of where the wand points.
    const tail = pilot.current.bristles;
    light.tailX = x + (tail.x - 0.5) * light.size;
    light.tailY = y + (tail.y - 0.5) * light.size;
    light.wake = Math.abs(speed) * 0.65;
    light.cast = cast;
    return light;
  }

  return { measure, update, reset, crossing };
}
