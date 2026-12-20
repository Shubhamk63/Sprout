import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium" });
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });
  p.on("pageerror", (e) => console.log(e.message.slice(0, 180)));
  p.setDefaultTimeout(15000);
  p.on("requestfailed", (r) =>
    console.log(r.url().slice(0, 90).split("?")[0], r.failure()),
  );
  await p.goto("http://127.0.0.1:5198/");
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click();
  async function create() {
    assert.equal(await p.locator("nav").count(), 0);
    await click("cloud");
    await p.fill("[name=email]", Date.now() + "@example.com");
    await p.fill("[name=password]", "Temporary!245");
    await p.click("[value=create]");
    await p.waitForSelector("nav").catch(async (e) => {
      console.log(await p.innerText("body"));
      throw e;
    });
    assert.equal(await p.innerText(".stats button:first-child b"), "0");
  }
  await create();
  await p.waitForTimeout(1500);
  for (const [label, expected] of [
    ["PANEER", "Paneer"],
    ["CURD", "Curd"],
    ["CHEESE", "Cheese"],
    ["BUTTER", "Butter"],
    ["FRESH MILK", "Fresh milk"],
    ["", ""],
  ]) {
    const data = await p.evaluate((label) => {
      const c = document.createElement("canvas");
      c.width = 920;
      c.height = 440;
      const g = c.getContext("2d");
      g.fillStyle = "#fafafa";
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#181818";
      g.font = "bold 60px Arial";
      if (label)
        [
          "DAIRY",
          label,
          "Ingredients: milk",
          "PKD 18 DEC 2026",
          "EXP 25 DEC 2026",
        ].forEach((s, i) => g.fillText(s, 35, 75 + i * 79));
      return c.toDataURL("image/jpeg").split(",")[1];
    }, label);
    await click("scan");
    await p.setInputFiles("#file", {
      name: "test.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from(data, "base64"),
    });
    await p
      .waitForSelector("#reading button", { timeout: 14000 })
      .catch(async (e) => {
        console.log((await p.innerText("body")).slice(-400));
        throw e;
      });
    console.log((await p.innerText("#reading")).slice(0, 200));
    await click("review");
    assert.equal(await p.inputValue("#edit [name=name]"), expected);
    assert.equal(
      await p.inputValue("#edit [name=exp]"),
      label ? "2026-12-25" : "",
    );
    if (label === "PANEER") await p.click("#edit [type=submit]");
    else await click("close");
  }
  await click("settings");
  await click("cloud");
  await p.click("[data-cloud=logout]");
  await p.waitForSelector("main [data-act=cloud]");
  await create();
  await p.waitForTimeout(1500);
  console.log("Second account empty");
} finally {
  await b.close();
}
