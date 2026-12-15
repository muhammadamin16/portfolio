import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage();
  if (process.env.TEST_DIST) {
    const { existsSync } = await import("node:fs");
    await page.route("http://localhost:4173/**", (route) => {
      const path = "dist" + new URL(route.request().url()).pathname;
      if (path.startsWith("dist/api/"))
        return route.fulfill({ status: 503, json: {} });
      return route.fulfill({
        path:
          existsSync(path) && !path.endsWith("/") ? path : "dist/index.html",
      });
    });
  }
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const base = "http://localhost:4173";
  await page.goto(base);
  await page.waitForSelector("#mountain-load", {
    state: "hidden",
    timeout: 25000,
  });
  await page.waitForSelector("h1");
  await page.waitForTimeout(900);
  const skip = page.getByRole("button", { name: "Skip Intro" });
  if (await skip.isVisible()) await skip.click();
  console.log(
    "Paint (ms)",
    await page.evaluate(() =>
      performance.getEntriesByType("paint").map((p) => [p.name, p.startTime]),
    ),
  );
  const first = await page.locator(".role").innerText();
  await page.waitForFunction(
    (first) => document.querySelector(".role").innerText !== first,
    first,
  );
  await page.locator(".copy .primary").click();
  await page.waitForTimeout(1800);
  console.log(
    "Projects y",
    await page
      .locator("#projects")
      .evaluate((e) => e.getBoundingClientRect().top),
  );
  assert.ok(
    Math.abs(
      await page
        .locator("#projects")
        .evaluate((e) => e.getBoundingClientRect().top),
    ) < 150,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1024, 1080, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    for (const lang of ["uz", "ru", "en"]) {
      await page.selectOption("select", lang);
      await page.waitForFunction(
        (lang) => document.documentElement.lang === lang,
        lang,
      );
      const overflow = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "header,.copy,h1,h2,.badge,form,.feature,.facts div,.editor,body",
          ),
        ]
          .filter((el) => el.scrollWidth > el.clientWidth + 2)
          .map((el) => [
            el.className || el.tagName,
            el.scrollWidth - el.clientWidth,
          ]),
      );
      assert.deepEqual(
        overflow,
        [],
        width + " " + lang + JSON.stringify(overflow),
      );
    }
  }
  await page.reload();
  await page.waitForSelector("h1");
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  await page.click(".theme");
  assert(await page.locator(".light").count());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click(".hamb");
  await page.click('nav a[href="/#skills"]');
  await page.locator(".tabs button").nth(2).click();
  assert.match(await page.locator("#skills .tags").innerText(), /Railway/);
  await page.locator(".info a").first().click();
  await page.waitForSelector(".gallery");
  for (let i = 0; i < 5; i++) {
    console.log(await page.locator("h1").innerText());
    await page.click(".case .row a");
  }
  await page.click("header .small");
  await page.waitForSelector("form");
  assert.equal(
    await page.locator("form").evaluate((e) => e.checkValidity()),
    false,
  );
  for (const [key, value] of Object.entries({
    name: "Demo",
    email: "test@example.com",
    subject: "Hello",
    message: "Test",
  }))
    await page.fill('[name="' + key + '"]', value);
  await page.click("form button");
  await page.waitForSelector("form [role=status]:not(:empty)");
  assert(
    !/delivered/.test(await page.locator("form [role=status]").innerText()),
  );
  await page.goto(base + "/missing");
  await page.waitForSelector(".case h1");
  assert.equal(await page.locator("h1").innerText(), "404");
  assert.deepEqual(errors, []);
  console.log("Passed");
} finally {
  await browser.close();
}
