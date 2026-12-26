import { chromium } from "playwright";
import assert from "node:assert/strict";
import * as T from "three";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1152, height: 720 },
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  await page.goto(process.argv[2] || "http://localhost:5173");
  await page.click("#action");
  await page.click(".primary");
  await page.getByText("Daily reflection").click();
  await page.fill("textarea", "I tried a new game");
  await page.click(".primary");
  await page.reload();
  await page.getByText("1 day streak").waitFor();
  await page.getByText("Enter Moonfall").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "/tmp/night.jpg" });
  const cam = new T.PerspectiveCamera(48, 1.6, 0.1, 180);
  const d = 8.2 / Math.tan((24 * Math.PI) / 180);
  cam.position.set(0, d * 0.92, d * 0.41);
  cam.lookAt(0, 0, 0.7);
  cam.updateMatrixWorld();
  for (let i = 0; i < 7; i++) {
    const a = (i * 2 * Math.PI) / 7;
    const v = new T.Vector3(5 * Math.cos(a), 0, 5 * Math.sin(a)).project(cam);
    await page.mouse.click(576 * (1 + v.x), 360 * (1 - v.y));
    await page.getByText(i + 1 + " / 7").waitFor();
  }
  await page.click(".primary");
  assert.match(await page.innerText("#level"), /70 \/ 100/);
  assert.deepEqual(errors, []);
  console.log("Save, portal, hunt and reward passed");
} finally {
  await browser.close();
}
