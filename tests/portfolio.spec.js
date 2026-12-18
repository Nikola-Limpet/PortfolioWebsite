import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Never let automated checks deliver a real message.
  await page.route("https://api.emailjs.com/**", (route) =>
    route.fulfill({ status: 200, body: "OK" }),
  );
});

test("portfolio content remains usable with reduced motion", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Selected projects" }),
  ).toBeVisible();
  await expect(page.locator("[data-scene-state='static']")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Reduced motion enabled" }),
  ).toBeDisabled();
  await expect(page.locator(".project-entry")).toHaveCount(4);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  expect(errors).toEqual([]);
});

test("project filters preserve access to descriptions and live sites", async ({
  page,
}) => {
  await page.goto("/#projects");
  await page.getByRole("button", { name: /^Websites/ }).click();
  await expect(page.locator(".project-entry")).toHaveCount(1);
  await expect(page.getByRole("button", { name: /^Websites/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: /^All work/ }).click();
  await expect(page.locator(".project-entry")).toHaveCount(4);
  const entry = page.locator(".project-entry").first();
  await entry.getByText("Behind the project", { exact: true }).click();
  await expect(
    entry.getByText(/An all-in-one property management/),
  ).toBeVisible();
  await expect(
    entry.getByRole("link", { name: "Visit project: JoulHub" }),
  ).toHaveAttribute("href", "https://joulhub.com");
  await entry.getByText("Behind the project", { exact: true }).press("Enter");
  await expect(
    entry.getByText(/An all-in-one property management/),
  ).not.toBeVisible();
});

test("navigation and credentials are keyboard accessible", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  if (isMobile) {
    const toggle = page.getByRole("button", { name: "Open menu" });
    await toggle.click();
    await expect(
      page.getByRole("button", { name: "Close menu" }),
    ).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await toggle.click();
  }
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "About" })
    .click();
  await expect(page).toHaveURL(/#about$/);
  if (isMobile)
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  await page.getByText("Founder", { exact: true }).click();
  await expect(
    page.getByText(/400\+ rooms across 100\+ properties/),
  ).toBeVisible();
  await page.getByText("Certifications", { exact: true }).click();
  await expect(
    page
      .locator("#certifications")
      .getByRole("link", { name: /AWS Solutions Architect/ }),
  ).toBeVisible();
});

test("a failed canvas keeps the still night sky and navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(page.locator("[data-scene-state='static']")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Still background" }),
  ).toBeDisabled();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "still");
  await expect
    .poll(() =>
      page
        .locator(".night-sky-plate")
        .evaluate((img) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);
  await page.getByRole("link", { name: "Explore my work" }).click();
  await expect(page).toHaveURL(/#projects$/);
});

test("night sky animates, pauses, and honors reduced motion", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("[data-scene-state='ready']")).toBeVisible();
  const canvas = page.locator(".night-sky-canvas");
  await expect(canvas).toBeVisible();
  const corgi = page.locator(".critter-corgi");
  await expect
    .poll(() => corgi.evaluate((el) => el.style.transform), { timeout: 3000 })
    .not.toBe("");
  await page.getByRole("button", { name: "Pause animation" }).click();
  await expect(
    page.getByRole("button", { name: "Resume animation" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "still");
  const before = await canvas.screenshot({
    animations: "disabled",
    path: testInfo.outputPath("paused-before.png"),
  });
  await page.waitForTimeout(250);
  const after = await canvas.screenshot({
    animations: "disabled",
    path: testInfo.outputPath("paused-after.png"),
  });
  expect(before.equals(after)).toBeTruthy();
  await page.getByRole("button", { name: "Resume animation" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-scene-state='static']")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Reduced motion enabled" }),
  ).toBeDisabled();
  const still = await corgi.evaluate((el) => el.style.transform);
  await page.waitForTimeout(300);
  expect(await corgi.evaluate((el) => el.style.transform)).toBe(still);
});

test("clicking or tapping the sky casts a spell and lights up the rack", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("[data-scene-state='ready']")).toBeVisible();
  if (isMobile) {
    const area = await page.locator(".orbit-art").boundingBox();
    await page.touchscreen.tap(
      area.x + area.width / 2,
      area.y + area.height / 2,
    );
  } else {
    await page.mouse.click(900, 140);
  }
  await expect(page.locator(".critter-rack")).toHaveClass(/is-deployed/, {
    timeout: 4000,
  });
});

test("resuming from a scrolled pause eases sprite rotation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");

  const pause = page.getByRole("button", { name: "Pause animation" });
  await pause.evaluate((button) => button.click());
  const witch = page.locator(".sprite-witch");
  await witch.evaluate((el) => {
    window.scrollBy({
      top: el.getBoundingClientRect().top - innerHeight * 0.65,
      behavior: "instant",
    });
  });
  await expect(witch).not.toHaveAttribute("style", /rotate/);

  const rotation = () =>
    witch.evaluate((el) =>
      Math.abs(Number(el.style.transform.match(/rotate\(([-.\d]+)deg\)/)?.[1])),
    );
  const resume = page.getByRole("button", { name: "Resume animation" });
  await resume.evaluate((button) => button.click());
  await page.clock.runFor(48);
  const early = await rotation();
  await page.clock.runFor(350);
  const settled = await rotation();
  expect(early).toBeGreaterThan(0);
  expect(early).toBeLessThan(settled / 2);
});

test("contact validates inputs and reports delivery", async ({ page }) => {
  let payload;
  await page.route("https://api.emailjs.com/**", (route) => {
    payload = route.request().postDataJSON();
    return route.fulfill({ status: 200, body: "OK" });
  });
  await page.goto("/#contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await page.getByLabel("Your name").fill("Test visitor");
  await page
    .getByLabel("Email address", { exact: true })
    .fill("visitor@example.com");
  await page
    .getByLabel("Your project")
    .fill("An automated test. Delivery is intercepted.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status")).toContainText("Message sent");
  expect(payload.template_params).toEqual({
    name: "Test visitor",
    email: "visitor@example.com",
    message: "An automated test. Delivery is intercepted.",
  });
  await expect(page.getByLabel("Your name")).toBeEmpty();
});

test("failed contact delivery preserves the message", async ({ page }) => {
  await page.route("https://api.emailjs.com/**", (route) =>
    route.fulfill({ status: 500, body: "Unavailable" }),
  );
  await page.goto("/#contact");
  await page.getByLabel("Your name").fill("Test visitor");
  await page
    .getByLabel("Email address", { exact: true })
    .fill("visitor@example.com");
  await page.getByLabel("Your project").fill("Keep this message.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status")).toContainText("could not be sent");
  await expect(page.getByLabel("Your project")).toHaveValue(
    "Keep this message.",
  );
  await expect(
    page.getByRole("link", { name: "email me directly" }),
  ).toHaveAttribute("href", "mailto:al9725755@gmail.com");
});

test("page and expanded project pass accessibility checks", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator(".project-entry")
    .first()
    .getByText("Behind the project", { exact: true })
    .click();
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("skip link bypasses navigation", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Explore my work" }),
  ).toBeFocused();
});

test("project facts preserve the supplied course and feature counts", async ({
  page,
}) => {
  await page.goto("/#projects");
  await expect(
    page.locator(".project-entry").filter({
      has: page.getByRole("heading", {
        name: "Smart Education",
        exact: true,
      }),
    }),
  ).toContainText("50+");
  await expect(
    page.locator(".project-entry").filter({
      has: page.getByRole("heading", {
        name: "MLC International School",
        exact: true,
      }),
    }),
  ).toContainText("7+");
});

test("night-world plates and real project screenshots load locally", async ({
  page,
}) => {
  await page.goto("/");
  for (const [selector, pseudo, file] of [
    [".landscape", null, "observatory.webp"],
    [".about", "::before", "library.webp"],
  ]) {
    const background = await page
      .locator(selector)
      .evaluate(
        (el, pseudo) => getComputedStyle(el, pseudo).backgroundImage,
        pseudo,
      );
    const path = "/world/" + file;
    expect(background).toContain(path);
    await page.evaluate(async (path) => {
      const image = new Image();
      image.src = path;
      await image.decode();
    }, path);
  }
  const sky = page.locator(".night-sky-plate");
  await expect(sky).toHaveAttribute("src", "/world/sky.webp");
  await expect
    .poll(() => sky.evaluate((img) => img.complete && img.naturalWidth > 0))
    .toBe(true);
  for (const selector of [
    ".pilot-poster",
    ".layer-city img",
    ".ground-ridge",
    ".critter-corgi .frame",
  ]) {
    await expect
      .poll(() =>
        page
          .locator(selector)
          .first()
          .evaluate((img) => img.complete && img.naturalWidth > 0),
      )
      .toBe(true);
  }
  await expect(page.locator(".layer-city img")).toHaveAttribute(
    "src",
    "/world/lake.webp",
  );
  await expect(page.locator(".footer-dawn")).toHaveAttribute(
    "src",
    "/world/lake.webp",
  );
  const artwork = page.locator(".project-art");
  await expect(artwork).toHaveCount(4);
  for (const img of await artwork.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        img.evaluate((node) => node.complete && node.naturalWidth > 0),
      )
      .toBe(true);
    expect(await img.evaluate((node) => node.currentSrc)).toMatch(
      /\/projects\/.*\.webp$/,
    );
  }
});

test("email copying and existing section links remain available", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.__copiedEmail = text;
        },
      },
    });
  });
  await page.goto("/#contact");
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(
    page.getByRole("button", { name: "Email copied" }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.__copiedEmail)).toBe(
    "al9725755@gmail.com",
  );
  for (const id of ["skills", "experience", "certifications"]) {
    await page.goto(`/#${id}`);
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new Error("Denied");
    };
  });
  await page
    .getByRole("button", { name: /Copy email address|Email copied/ })
    .click();
  await expect(page.locator(".copy-feedback")).toContainText(
    "copy it manually",
  );
});

test("the broom rider animates in WebGL and returns to its still pose on pause", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const model = page.locator(".pilot");
  const poster = page.locator(".pilot-poster");
  await expect(model).toHaveAttribute("data-live", "true");
  await expect(poster).toBeHidden();
  const frame = await model.screenshot();
  await page.mouse.move(20, 40);
  await expect
    .poll(async () => frame.equals(await model.screenshot()))
    .toBe(false);
  await page.getByRole("button", { name: "Pause animation" }).click();
  await expect(model).toBeHidden();
  await expect(poster).toBeVisible();
  await page.getByRole("button", { name: "Resume animation" }).click();
  await expect(model).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(poster).toBeVisible();
  await expect(model).not.toHaveAttribute("data-live", "true");
});

test("a missing wizard texture keeps the rendered broom rider poster visible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/world/scholar.webp", (route) => route.abort());
  const failure = page.waitForEvent("requestfailed", (r) =>
    r.url().endsWith("/world/scholar.webp"),
  );
  await page.goto("/");
  await failure;
  await expect(page.locator(".pilot-poster")).toBeVisible();
  await expect(page.locator(".pilot")).toBeHidden();
  await expect(page.locator(".cast-spell")).toBeHidden();
});

test("WebGL failure leaves the broom rider visible and the sky running", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      if (kind === "webgl2") {
        this.dataset.webglUnavailable = "true";
        return null;
      }
      return getContext.call(this, kind, ...args);
    };
  });
  await page.goto("/");
  await expect(page.locator(".cast-spell")).toBeHidden();
  await expect(page.locator(".pilot")).toHaveAttribute(
    "data-webgl-unavailable",
    "true",
  );
  const poster = page.locator(".pilot-poster");
  await expect(poster).toBeVisible();
  await expect
    .poll(() => poster.evaluate((img) => img.complete && img.naturalWidth))
    .toBeGreaterThan(0);
  await expect(
    page.getByRole("button", { name: "Pause animation" }),
  ).toBeEnabled();
});

test("scroll brings the pilot to the rack and reverses back to orbit", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const model = page.locator(".pilot");
  await expect(model).toHaveAttribute("data-live", "true");
  const start = await model.boundingBox();
  const scroll = (ratio) =>
    page.locator(".hero-view").evaluate((view, ratio) => {
      window.scrollTo({ top: view.offsetHeight * ratio, behavior: "instant" });
    }, ratio);
  await scroll(0.46);
  await expect
    .poll(async () => (await model.boundingBox()).width)
    .toBeLessThan(start.width * 0.8);
  await scroll(0.94);
  const rack = await page.locator(".critter-rack").boundingBox();
  await expect
    .poll(async () => {
      const box = await model.boundingBox();
      return Math.abs(box.x + box.width / 2 - rack.x - rack.width / 2);
    })
    .toBeLessThan(2);
  expect((await model.boundingBox()).width).toBeLessThan(start.width * 0.4);
  await scroll(0);
  await expect
    .poll(async () => (await model.boundingBox()).width)
    .toBeCloseTo(start.width, 0);
});

test("project, skill and experience effects follow scroll and respect still mode", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  const place = (item, ratio) =>
    item.evaluate((el, ratio) => {
      window.scrollBy({
        top: el.getBoundingClientRect().top - innerHeight * ratio,
        behavior: "instant",
      });
    }, ratio);
  const arrival = (item) =>
    item.evaluate((el) =>
      Number(getComputedStyle(el).getPropertyValue("--arrival")),
    );
  for (const selector of [
    ".project-entry",
    ".constellation",
    ".experience-item",
  ]) {
    const item = page.locator(selector).first();
    await place(item, 0.93);
    await expect.poll(() => arrival(item)).toBeLessThan(1);
    expect(await arrival(item)).toBeGreaterThan(0);
    await place(item, 0.38);
    await expect.poll(() => arrival(item)).toBe(0);
    await place(item, 0.93);
    await expect.poll(() => arrival(item)).toBeGreaterThan(0);
  }
  await page.getByRole("button", { name: "Pause animation" }).click();
  await expect(page.locator("[data-reveal][style*='--arrival']")).toHaveCount(
    0,
  );
  await expect(page.locator(".candles i").last()).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".cast-spell")).toBeHidden();
  await expect(page.locator(".orbit-art")).not.toHaveAttribute(
    "style",
    /scale/,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await place(page.locator(".project-entry").first(), 0.94);
  await expect(page.locator(".window").first()).toHaveCSS("opacity", "1");
});

test("the mouse steers the wizard in flight without moving the landing point", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const orbit = page.locator(".orbit-art");
  await expect(page.locator(".pilot")).toHaveAttribute("data-live", "true");
  const { width, height } = page.viewportSize();
  await page.evaluate(() =>
    window.scrollTo({
      top: document.querySelector(".hero-view").offsetHeight * 0.47,
      behavior: "instant",
    }),
  );
  await expect
    .poll(() =>
      orbit.evaluate((el) => Number(el.style.getPropertyValue("--descent"))),
    )
    .toBeCloseTo(0.5, 2);
  const start = await orbit.boundingBox();
  await page.mouse.move(width * 0.92, height * 0.65);
  await expect
    .poll(async () => (await orbit.boundingBox()).x)
    .toBeGreaterThan(start.x + start.width * 0.12);
  await page.mouse.move(width * 0.08, height * 0.32);
  await expect
    .poll(async () => (await orbit.boundingBox()).x)
    .toBeLessThan(start.x - start.width * 0.12);
  await page.evaluate(() =>
    window.scrollTo({
      top: document.querySelector(".hero-view").offsetHeight,
      behavior: "instant",
    }),
  );
  const rack = await page.locator(".critter-rack").boundingBox();
  await expect
    .poll(async () => {
      const end = await orbit.boundingBox();
      return Math.abs(end.x + end.width / 2 - rack.x - rack.width / 2);
    })
    .toBeLessThan(2);
});

test("scroll draws a mouse trail and changes the project reflection until paused", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#projects");
  await expect(page.locator('[data-scene-state="ready"]')).toBeVisible();
  const card = page.locator(".window").first();
  await card.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const box = await card.boundingBox();
  const x = Math.round(box.x + box.width * 0.7);
  const y = Math.round(box.y + box.height * 0.3);
  await page.mouse.move(x, y);
  const glint = () =>
    card.evaluate((el) => parseFloat(el.style.getPropertyValue("--glint-y")));
  await expect.poll(glint).toBeCloseTo(0.3, 1);
  const trail = () =>
    page.locator(".hero-fx").evaluate(
      (canvas, { x, y }) => {
        const scale = canvas.width / canvas.clientWidth;
        const { data } = canvas
          .getContext("2d")
          .getImageData(x * scale - 12, (y - 24) * scale, 24, 24 * scale);
        return data.some((value, i) => i % 4 === 3 && value > 0);
      },
      { x, y },
    );
  await page.mouse.wheel(0, Math.round(box.height * 0.3));
  await expect.poll(trail).toBe(true);
  await expect.poll(glint).toBeCloseTo(0.6, 1);
  await page
    .getByRole("button", { name: "Pause animation" })
    .evaluate((el) => el.click());
  await page.mouse.move(x + 40, y);
  await expect(card).not.toHaveAttribute("style", /glint/);
  await expect.poll(trail).toBe(false);
});

test("keyboard casting lights the target and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  const cast = page.getByRole("button", { name: "Cast a spell" });
  await expect(cast).toBeVisible();
  await page.clock.runFor(48);
  const orbit = await page.locator(".orbit-art").boundingBox();
  const targetLit = () =>
    page.locator(".hero-fx").evaluate((canvas, box) => {
      const x =
        ((box.x + box.width * 0.86) * canvas.width) / canvas.clientWidth;
      const y =
        ((box.y + box.height * 0.27) * canvas.height) / canvas.clientHeight;
      const pixels = canvas
        .getContext("2d")
        .getImageData(x - 24, y - 24, 48, 48).data;
      return pixels.some((v, i) => i % 4 === 3 && v > 0);
    }, orbit);
  expect(await targetLit()).toBe(false);
  await cast.focus();
  await page.keyboard.press("Enter");
  await page.clock.fastForward(960);
  expect(await targetLit()).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(cast).toBeHidden();
  expect(await targetLit()).toBe(false);
  await expect(page.locator(".candles span").last()).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("wizard travels through the sections in both directions and scales down the renderer", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const model = page.locator(".pilot");
  await expect(model).toHaveAttribute("data-live", "true");
  const full = await model.evaluate((el) => el.width);
  const { width, height } = page.viewportSize();
  const visit = async (selector) => {
    await page
      .locator(selector)
      .first()
      .evaluate((el) =>
        el.scrollIntoView({ block: "start", behavior: "instant" }),
      );
    await expect
      .poll(async () => {
        const box = await model.boundingBox();
        return (
          box.y >= 0 &&
          box.y + box.height <= height &&
          box.x >= -5 &&
          box.x + box.width <= width + 5 &&
          box.width > 40 &&
          box.width < 310
        );
      })
      .toBe(true);
  };
  await visit("#projects");
  await expect.poll(() => model.evaluate((el) => el.width)).toBeLessThan(full);
  await page.getByRole("button", { name: /^Websites/ }).click();
  await visit("#about");
  await visit("#skills");
  await visit("#experience");
  await page.getByText("Founder", { exact: true }).first().click();
  await visit("#contact");
  await visit(".site-footer");
  await expect
    .poll(async () => (await model.boundingBox()).width)
    .toBeGreaterThan(width < 860 ? 110 : 205);
  await visit("#skills");
  await visit("#projects");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(() => model.evaluate((el) => el.width)).toBe(full);
});

test("scrolling casts spells on the book and the lake", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  await expect(page.locator(".pilot")).toHaveAttribute("data-live", "true");
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(48);
  const book = page.locator(".sprite-spellbook");
  await book.evaluate((el) =>
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.79,
      behavior: "instant",
    }),
  );
  await page.clock.runFor(48);
  await page.clock.fastForward(1600);
  await book.evaluate((el) =>
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.38,
      behavior: "instant",
    }),
  );
  await page.clock.runFor(48);
  await page.clock.fastForward(680);
  const lit = (spot, xRatio, yRatio) =>
    page.locator(".hero-fx").evaluate(
      (el, { spot, xRatio, yRatio }) => {
        const x = ((spot.x + spot.width * xRatio) * el.width) / el.clientWidth;
        const y =
          ((spot.y + spot.height * yRatio) * el.height) / el.clientHeight;
        return el
          .getContext("2d")
          .getImageData(x - 40, y - 40, 80, 80)
          .data.some((v, i) => i % 4 === 3 && v > 10);
      },
      { spot, xRatio, yRatio },
    );
  const spot = await book.boundingBox();
  expect(await lit(spot, 0.5, 0.32)).toBe(true);
  await page.clock.fastForward(1200);
  expect(await lit(spot, 0.5, 0.32)).toBe(false);

  // The final target can sit below the usual trigger band on tall phones.
  await page.evaluate(() =>
    scrollTo({
      top: document.documentElement.scrollHeight - innerHeight - 360,
      behavior: "instant",
    }),
  );
  await page.clock.runFor(48);
  await page.clock.fastForward(1200);
  await page.evaluate(() =>
    scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "instant",
    }),
  );
  await page.clock.runFor(48);
  await page.clock.fastForward(680);
  const lake = await page.locator(".site-footer").boundingBox();
  expect(await lit(lake, 0.79, 0.53)).toBe(true);
});
