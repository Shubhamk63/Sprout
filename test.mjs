import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { date } from "./data.js";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
try {
  for (const url of [
    new URL("Sprout.html", import.meta.url).href,
    ...process.argv.slice(2),
  ]) {
    const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    const errors = [];
    p.on("pageerror", (e) => {
      console.error(e.message);
      errors.push(e.message);
    });
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 150));
    });
    if (url.startsWith("file:")) await p.context().setOffline(true);
    p.setDefaultTimeout(20000);
    const click = (a) =>
      p
        .locator('[data-act="' + a + '"]')
        .first()
        .click();
    const fill = (k, t) => p.fill('[name="' + k + '"]', t);
    const submit = () => p.locator("dialog [type=submit]").click();
    if (url.startsWith("file:")) {
      await p.route("**/*", (route) =>
        route.request().isNavigationRequest()
          ? route.fulfill({ path: "Sprout.html" })
          : route.abort(),
      );
      await p.goto("http://localhost/offline");
    } else await p.goto(url);
    await p.waitForSelector(".hero");
    await p.evaluate(() => document.fonts.ready);
    console.log("Loaded", url);
    await p.screenshot({ path: "overview.png", fullPage: true });
    await click("next");
    await click("prev");
    await click("save:0");
    await click("cook:0");
    await click("close");
    await click("go:2");
    await click("tab:Bookmarked");
    assert.equal(await p.locator("main .recipe").count(), 1);
    await click("go:5");
    await click("tab:Dairy");
    assert.equal(await p.locator(".panel").count(), 3);
    await click("go:0");
    await click("alerts");
    await click("close");
    await click("soon");
    await p.fill("#q", "milk");
    await p.click(".row");
    assert.match(await p.innerText("dialog"), /300 ml may remain/);
    await click("close");
    await click("go:3");
    await fill("name", "Fresh milk");
    await fill("qty", "800");
    await p.selectOption("select[name=unit]", "ml");
    assert.match(await p.innerText("#hint"), /Buy 300 ml/);
    await p.click("#shop button");
    await p.click('[data-act^="buy:"]');
    assert.equal(await p.inputValue("#edit [name=qty]"), "300");
    await submit();
    await click("settings");
    await click("switch");
    await click("add");
    await fill("name", "Milk");
    await fill("qty", "400");
    await p.selectOption("[name=unit]", "ml");
    await fill("open", date(-1));
    await fill("after", "2");
    await fill("exp", date(6));
    await fill("rate", "150");
    await submit();
    await p.click(".row");
    assert.match(await p.innerText("dialog"), /250 ml may remain/);
    await p.click('[data-act^="edit:"]');
    await fill("price", "80");
    await submit();
    await p.click(".row");
    await p.click('[data-act^="resolve:"]');
    await fill("qty", "100");
    await submit();
    await p.reload();
    assert.match(await p.innerText(".row"), /300 ml/);
    await p.click(".row");
    await p.click('[data-act^="discard:"]');
    await submit();
    await click("go:4");
    assert.match(await p.innerText("main"), /₹60/);
    console.log("Workflows passed");
    await click("go:0");
    await click("scan");
    const data = await p.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 860;
      c.height = 280;
      const g = c.getContext("2d");
      g.fillStyle = "white";
      g.fillRect(0, 0, 860, 280);
      g.fillStyle = "black";
      g.font = "54px Arial";
      g.fillText("Fresh Milk", 60, 95);
      g.fillText("EXP 25/10/2029", 60, 185);
      return c.toDataURL();
    });
    writeFileSync(
      "sample-label.png",
      Buffer.from(data.split(",")[1], "base64"),
    );
    await p.setInputFiles("#file", {
      name: "label.png",
      mimeType: "image/png",
      buffer: Buffer.from(data.split(",")[1], "base64"),
    });
    await p
      .locator("#reading [data-act=review]")
      .click({ timeout: 80000 })
      .catch(async (e) => {
        console.log(await p.innerText("#reading"));
        throw e;
      });
    assert.equal(await p.inputValue("[name=exp]"), "2029-10-25");
    await submit();
    console.log("OCR passed");
    await click("settings");
    await click("switch");
    for (let width of [360, 390, 768, 1024]) {
      await p.setViewportSize({ width, height: 840 });
      for (let k of [1, 2, 3, 4, 5, 0]) {
        await click("go:" + k);
        await p.waitForTimeout(60);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          width + " page " + k,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log("Responsive checks passed");
    await p.close();
  }
} finally {
  await browser.close();
}
