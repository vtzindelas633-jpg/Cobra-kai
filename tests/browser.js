import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: [
    "--no-sandbox",
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
  ],
});
try {
  const page = await browser.newPage({
    hasTouch: false,
    viewport: { width: 1366, height: 768 },
  });
  let errors = [];
  page.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url());
  });
  page.on("pageerror", (e) => {
    errors.push(e);
    console.error(e);
  });
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  page.setDefaultTimeout(15000);
  await page.goto(process.env.URL || "http://127.0.0.1:5173");
  fs.mkdirSync("evidence", { recursive: true });
  const shot = async (title) => {
    await page.waitForTimeout(900);
    await page.screenshot({ path: "evidence/" + title + ".jpg", quality: 90 });
  };
  const click = (a) => page.locator('[data-do="' + a + '"]').click();
  await shot("menu");
  await click("play5");
  await shot("select");
  await click("choose");
  await click("start");
  await shot("fight");
  const width = (i) =>
    page.locator("#hp" + i).evaluate((el) => parseFloat(el.style.width));
  await page.keyboard.down("d");
  await page.waitForTimeout(850);
  await page.keyboard.up("d");
  for (let i = 0; i < 6 && (await width(1)) === 100; i++) {
    await page.keyboard.press("k");
    await page.waitForTimeout(400);
  }
  await page.waitForFunction(
    () => parseFloat(document.querySelector("#hp1").style.width) < 100,
  );
  console.log("Treino", await width(1));
  await page.keyboard.press("Escape");
  await click("resume");
  await click("pause");
  await click("start");
  assert.equal(await width(1), 100);
  await click("pause");
  await click("main");
  await click("settings");
  await page.selectOption("[data-key=quality]", "0");
  await click("key3");
  await page.keyboard.press("f");
  await click("back");
  await click("help");
  assert.ok(
    (await page.locator(".box .line").nth(3).locator("kbd").first().innerText())
      .toUpperCase()
      .includes("F"),
  );
  await click("back");
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 5,
  });
  await page.setViewportSize({ width: 844, height: 390 });
  await shot("mobile");
  await click("modes");
  await shot("modes");
  await click("play7");
  await click("pick6");
  await click("choose");
  await click("pick4");
  await click("choose");
  await click("stage6");
  await shot("arenas");
  await click("start");
  await shot("versus");
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(1200);
  await page.keyboard.up("ArrowLeft");
  for (let i = 0; i < 7 && (await width(0)) === 100; i++) {
    await page.keyboard.press("2");
    await page.waitForTimeout(400);
  }
  assert.ok((await width(0)) < 100);
  await click("pause");
  await click("main");
  await click("play0");
  await click("choose");
  await click("choose");
  await click("start");
  await page.waitForFunction(
    () => parseFloat(document.querySelector("#hp0").style.width) < 100,
    undefined,
    { timeout: 30000 },
  );
  await page.keyboard.press("Escape");
  await click("main");
  await click("modes");
  await click("play2");
  await click("choose");
  await page.selectOption("[data-key=points]", "1");
  await click("start");
  await page.locator(".modal").waitFor({ timeout: 30000 });
  await shot("result");
  await click("replay");
  await click("skip");
  await click("again");
  await click("start");
  await click("pause");
  await click("main");
  await click("play5");
  await click("choose");
  await click("start");
  const stick = await page.locator("#stick").boundingBox();
  const kick = await page.locator('[data-touch="4"]').boundingBox();
  const point = (r, id, scale) => ({
    x: r.x + r.width * scale,
    y: r.y + r.height * 0.5,
    id,
  });
  const move = point(stick, 1, 0.84);
  const send = (type, touchPoints) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints });
  await send("touchStart", [move]);
  await page.waitForTimeout(1200);
  await send("touchStart", [move, point(kick, 2, 0.5)]);
  await page.waitForFunction(
    () => parseFloat(document.querySelector("#hp1").style.width) < 100,
  );
  await send("touchEnd", []);
  await click("pause");
  await click("main");
  for (const i of [1, 3, 4, 6]) {
    await click("modes");
    await click("play" + i);
    if (i !== 1) await click("choose");
    await click("start");
    await click("pause");
    await click("main");
  }
  await click("settings");
  await page.selectOption("[data-key=quality]", "3");
  await click("back");
  await click("play5");
  await click("choose");
  await click("stage1");
  await click("start");
  await shot("ultra");
  await click("pause");
  await click("main");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("portrait");
  assert.deepEqual(errors, []);
  console.log("Fluxos concluídos");
} finally {
  await browser.close();
}
