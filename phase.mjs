import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1024, height: 680 } });
  p.on("pageerror", console.error);
  p.setDefaultTimeout(7000);
  await p.goto(process.argv[2] || "http://localhost:5173");
  const click = (s) => p.click(s);
  const snap = async (name) => {
    await p.waitForTimeout(380);
    await p.screenshot({ path: "/tmp/" + name + ".jpg" });
  };
  await snap("home");
  await click("#style");
  await click('[aria-label="Hood Mint"]');
  await snap("dress");
  await click(".primary");
  await p.reload();
  await click("#style");
  assert.equal(
    await p.getAttribute('[aria-label="Hood Mint"]', "aria-pressed"),
    "true",
  );
  await click("#close");
  await click("#battle");
  await click(".option");
  await snap("combat");
  let dir = 1;
  for (let j = 0; j < 140 && (await p.isVisible("#fight")); j++) {
    if ((await p.textContent("#fire")) === "Dodge!") {
      await p.keyboard.press(dir === 1 ? "ArrowLeft" : "ArrowRight");
      dir *= -1;
      await p.waitForTimeout(170);
    }
    await p.keyboard.press("Space");
    await p.waitForTimeout(120);
  }
  console.log(await p.innerText("article"));
  await click(".primary");
  await click(".primary");
  await p.reload();
  assert.match(await p.innerText("#level"), /20 \/ 100/);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.reload();
  await snap("phone");
  await click("#battle");
  await click(".option");
  await snap("mobilebattle");
  await click("#escape");
  await click("#close");
  console.log("Battle and outfit passed");
} finally {
  await browser.close();
}
