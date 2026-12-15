import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 480 } });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(String(e));
    console.log(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
    if (["warning", "error"].includes(m.type()))
      console.log(m.text().slice(0, 650));
  });
  await page.route("http://localhost/**", (r) => {
    const path = "dist" + new URL(r.request().url()).pathname;
    return r.fulfill({
      path: existsSync(path) && !path.endsWith("/") ? path : "dist/index.html",
    });
  });
  await page.goto("http://localhost/");
  await page.waitForSelector("#mountain-load", {
    state: "hidden",
    timeout: 25000,
  });
  page.setDefaultTimeout(15000);
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const go = async (p) => {
    await page.evaluate(
      (p) =>
        window.scrollTo(
          0,
          Math.ceil(document.querySelector(".expanse").offsetHeight * p),
        ),
      p,
    );
    await page.waitForTimeout(650);
  };
  async function snap(p) {
    await go(p);
    const state = await page.locator(".real-site").evaluate((e) => ({
      inert: e.inert,
      scale: new DOMMatrix(getComputedStyle(e).transform).a,
      width: e.getBoundingClientRect().width,
    }));
    assert.equal(state.inert, p < 1);
    if (p > 0.73 && p < 1)
      assert(
        state.scale > 0 &&
          state.scale <= 1 &&
          state.width <= page.viewportSize().width + 1,
      );
    console.log(
      p,
      await page
        .locator(".real-site")
        .evaluate((e) => [scrollY, e.style.transform, e.inert]),
    );
    if (process.env.SHOTS)
      await page.screenshot({
        path:
          process.env.TEMP +
          "/alpine" +
          page.viewportSize().width +
          "-" +
          p +
          ".jpg",
      });
  }
  await page.waitForTimeout(1800);
  for (const p of [0, 0.28, 0.405, 0.51, 0.62, 0.71, 0.8, 0.95, 1])
    await snap(p);
  assert.equal(
    await page.locator(".real-site").evaluate((e) => e.inert),
    false,
  );
  await go(0.35);
  for (const name of ["Sunset", "Night", "Auto", "Day"]) {
    await btn(name).click();
    assert.equal(await btn(name).getAttribute("aria-pressed"), "true");
    if (name === "Night") {
      await page.waitForTimeout(4200);
      await snap(0.34);
    }
  }
  await btn("Weather and graphics").click();
  for (const name of ["Clear", "Heavy", "Light", "High", "Low"]) {
    await btn(name).click();
    if (name === "High") await snap(0.59);
  }
  await btn("Play sound").click();
  await btn("Audio settings").click();
  await btn("Mute").click();
  await btn("Pause sound").click();
  await btn("Skip Intro").click();
  await page.waitForFunction(() => !document.querySelector(".real-site").inert);
  await btn("Return to Mountains").click();
  await page.waitForTimeout(5600);
  console.log(
    "ending",
    await page.evaluate(
      () => scrollY / document.querySelector(".expanse").offsetHeight,
    ),
  );
  await btn("Replay experience").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(4500);
  for (const p of [0, 0.7, 0.91, 1]) await snap(p);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector(".winter", { state: "detached" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : orig.call(this, type, ...args);
    };
  });
  await page.reload();
  await page.waitForSelector("#home");
  await page.waitForSelector(".winter", { state: "detached" });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
