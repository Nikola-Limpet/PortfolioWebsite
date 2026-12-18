// Page-space waypoints keep the pilot beside the artwork as cards are
// filtered, disclosures open and the single-column layout takes over.
const clamp = (n) => Math.max(0, Math.min(1, n));
const smooth = (n) => n * n * (3 - 2 * n);
const mix = (a, b, t) => a + (b - a) * t;

export function measureJourney(rackX, rackY, rackSize, departure) {
  const w = document.documentElement.clientWidth,
    h = window.innerHeight;
  const narrow = w <= 860;
  const stacked = w <= 1100;
  const maxScroll = document.documentElement.scrollHeight - h;
  const top = window.scrollY;
  const rect = (node) => {
    const el = typeof node === "string" ? document.querySelector(node) : node;
    const r = el.getBoundingClientRect();
    return {
      x: r.left,
      y: r.top + top,
      right: r.right,
      bottom: r.bottom + top,
      width: r.width,
      height: r.height,
    };
  };
  const stops = [];
  const spells = [];
  const add = (y, x, size) => stops.push({ y, x, size });
  const target = (box, x, y, color) =>
    spells.push({
      x: box.x + box.width * x,
      y: box.y + box.height * y,
      color,
    });
  const large = Math.min(212, w * 0.17);
  const small = Math.min(124, w * 0.089);
  const edge = w - Math.min(38, w * 0.078);
  const border = Math.min(76, w * 0.152);
  const mid = w / 2;
  const intro = rect(".work-intro");
  const title = rect(".work-intro h2");
  const book = rect(".sprite-spellbook");
  const copy = rect(".about-body");
  const skills = rect(".constellations");
  const pot = rect(".sprite-cauldron");
  const crystal = rect(".sprite-crystal");
  const form = rect(".contact-form");
  const jobs = rect(".experience-list");
  const lake = rect(".site-footer");
  const cards = Array.from(document.querySelectorAll(".project-entry"), rect);
  add(rackY, rackX, rackSize);
  if (narrow) {
    add(intro.y - 64, w * 0.72, 104);
    add(title.y, edge, border);
    for (const card of cards) {
      const bottom = card.y + (card.width * 9) / 16;
      add(card.y, edge, border);
      add((card.y + bottom) / 2, card.right - 31, Math.min(105, w * 0.24));
      add(bottom, edge, border);
      add(card.bottom - 125, edge, border);
      add(card.bottom - 83, card.right - 58, 92);
      add(card.bottom - 32, edge, border);
    }
  } else {
    // Follow the gap between the two columns, banking toward the
    // illustrations on each row before passing the project details.
    const lane = rect(".work-filters");
    if (lane.x - title.right < 75) add(intro.y - 47, mid, small);
    else
      add(
        intro.y + 24,
        (title.right + lane.x) / 2,
        Math.min(large * 0.77, lane.x - title.right),
      );
    for (let i = 0; i < cards.length; i += 2) {
      const card = cards[i];
      add(card.y, mid, small);
      add(
        card.y + card.width * 0.24,
        mid + (i % 4 ? 1 : -1) * small * 0.19,
        small * 1.14,
      );
      add(card.y + card.width * 0.55, mid, small);
      add(Math.max(card.bottom, cards[i + 1]?.bottom ?? 0), mid, small * 0.88);
    }
  }
  target(cards[0], narrow ? 0.25 : 0.94, 0.035, "gold");

  if (narrow) {
    add(book.y + book.height * 0.48, book.x - 54, Math.min(112, w * 0.25));
    add(copy.y, edge, border);
    add(copy.bottom - 40, edge, border);
    add(skills.y + 10, w * 0.72, 94);
    for (const figure of document.querySelectorAll(".constellation")) {
      const box = rect(figure);
      add(box.y + box.height * 0.47, Math.min(edge, box.right + 25), border);
      add(box.bottom, box.right - 36, 90);
    }
  } else {
    const gap = book.x - copy.right;
    const x = book.x - Math.max(45, gap * 0.48);
    add(copy.y - 90, x - 54, large);
    add(copy.y + 70, x, Math.max(83, Math.min(large, gap)));
    add(copy.bottom - 38, x + 12, Math.max(83, Math.min(large, gap)));
    add(skills.y, mid, large * 0.76);
    const middle = rect(".constellation-systems");
    add(middle.y + 15, middle.x + middle.width * 0.5, small);
    add(middle.y + middle.height * 0.45, middle.x - 18, small * 0.82);
    add(skills.bottom, middle.x - 35, large * 0.79);
  }
  target(book, 0.5, 0.32, "gold");
  target(rect(".constellation-systems"), 0.84, 0.07, "ice");

  const left = stacked
    ? Math.min(w * 0.73, pot.right + 200)
    : jobs.x - large * 0.82;
  add(pot.y - 72, left, stacked ? Math.min(110, w * 0.23) : large * 0.72);
  add(pot.y + pot.height * 0.5, left - 18, Math.min(large * 1.4, w * 0.35));
  if (stacked) {
    add(jobs.y - 20, edge, border);
    add(jobs.bottom, edge, border);
    add(crystal.y - 100, edge, border);
    add(crystal.y + crystal.height * 0.36, w * 0.72, Math.min(174, w * 0.33));
    add(form.y - 6, edge, border);
    add(form.bottom, edge, border);
  } else {
    add(jobs.bottom + 110, left, large * 0.75);
    add(form.y - 126, form.x + 40, large * 0.8);
    add(form.y + 42, form.x - 48, small * 0.83);
    add(crystal.y - 34, form.x - 114, large * 0.82);
    add(crystal.y + crystal.height * 0.42, crystal.right + large * 0.85, large);
    add(form.bottom + 25, form.x - 94, large * 0.75);
  }
  target(pot, 0.48, 0.43, "ice");
  target(crystal, 0.5, 0.31, "violet");
  const finale = lake.y + lake.height * 0.29;
  add(lake.y, w * 0.72, Math.min(170, w * 0.27));
  add(finale, w * 0.64, Math.min(260, w * 0.36));
  target(lake, 0.79, 0.53, "gold");
  stops.sort((a, b) => a.y - b.y);

  return {
    spells,
    maxScroll,
    sample(scroll) {
      // Rise into view from the ridge and settle over the lake at page end.
      const takeoff = smooth(clamp((scroll - departure) / (h * 0.4)));
      const land = smooth(clamp(1 - (maxScroll - scroll) / (h * 0.52)));
      const y = mix(mix(rackY, scroll + h * 0.38, takeoff), finale, land);
      let i = 1;
      while (i < stops.length - 1 && stops[i].y < y) i++;
      const a = stops[i - 1],
        b = stops[i];
      const u = clamp((y - a.y) / Math.max(1, b.y - a.y));
      const t = smooth(u);
      const steer =
        Math.tanh((b.x - a.x) / Math.max(80, b.y - a.y)) *
        Math.sin(Math.PI * u);
      return { x: mix(a.x, b.x, t), y, size: mix(a.size, b.size, t), steer };
    },
  };
}
