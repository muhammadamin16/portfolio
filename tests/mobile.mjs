import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 393, height: 668 },
    isMobile: true,
    deviceScaleFactor: 3,
    hasTouch: true,
  });
  const errors = [];
  await page.addInitScript(() => {
    window.forestDraws = 0;
    const gl = WebGL2RenderingContext.prototype;
    const original = gl.drawElementsInstanced;
    gl.drawElementsInstanced = function (...args) {
      if (this.canvas.closest(".winter")) window.forestDraws++;
      return original.apply(this, args);
    };
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  let release;
  const gate = new Promise((done) => (release = done));
  await page.route("http://localhost/**", async (r) => {
    const file = "dist" + new URL(r.request().url()).pathname;
    if (file.endsWith("/spruce.glb")) await gate;
    return r.fulfill({
      path: existsSync(file) && !file.endsWith("/") ? file : "dist/index.html",
    });
  });
  const request = page.waitForRequest("**/spruce.glb");
  await page.goto("http://localhost/", { waitUntil: "domcontentloaded" });
  await request;
  await page.waitForTimeout(900);
  assert(await page.locator("#mountain-load").isVisible());
  assert(await page.locator(".winter").evaluate((e) => e.inert));
  release();
  await page.waitForSelector("#mountain-load", { state: "hidden" });
  assert.equal(await page.getByText("Scroll to Explore").count(), 0);
  let draws;
  assert(
    await page.locator(".winter canvas").evaluate((e) => e.width >= innerWidth),
  );
  for (const [width, height, steps] of [
    [393, 668, [0, 0.28, 0.35, 0.5, 0.7, 0.78, 0.85, 0.91, 0.985, 1]],
    [320, 568, [0.28, 0.8, 1]],
    [844, 390, [0.8, 1]],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(500);
    for (const p of steps) {
      await page.evaluate(
        (p) =>
          scrollTo(
            0,
            Math.ceil(document.querySelector(".expanse").offsetHeight * p),
          ),
        p,
      );
      await page.waitForTimeout(600);
      if (width === 393 && p === 0.85) {
        draws = await page.evaluate(() => window.forestDraws);
        assert(draws > 0);
      }
      if (width === 393 && p === 0.91) {
        const more = await page.evaluate(() => window.forestDraws);
        assert.equal(more, draws, "Zoom should reuse the rendered frame");
        console.log("Extra instanced draws during zoom:", more - draws);
      }
      const info = await page.evaluate(() => {
        const site = document.querySelector(".real-site"),
          rect = site.getBoundingClientRect();
        return [
          rect.width,
          site.inert,
          document.documentElement.scrollWidth,
          innerWidth,
        ];
      });
      console.log(width, p, info);
      assert.equal(info[1], p < 1);
      assert(info[2] <= info[3] + 1);
      if (p > 0.82 && width < height) assert(info[0] > width * 0.94);
      if (process.env.SHOTS)
        await page.screenshot({
          path: process.env.TEMP + "/winter" + width + "-" + p + ".jpg",
          scale: "css",
        });
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
