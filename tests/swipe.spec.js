const { test, expect } = require("./support/fixtures");
// real touches through the browser, so native scrolling and the panel's swipe-to-close both take part
async function drag(app, x, y, dx, dy){
  const cdp = await app.page.context().newCDPSession(app.page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= 15; i++){ await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + dx*i/15, y: y + dy*i/15 }] }); await app.page.waitForTimeout(16); }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await app.page.waitForTimeout(400);
}
test.beforeEach(async ({ app, browserName }) => {
  test.skip(browserName !== "chromium", "touch events through CDP");
  await app.open();
  await app.page.locator("#menuBtn").click(); await app.page.locator("#mBody").getByRole("button", { name: /^Rules/ }).click();
  await app.page.waitForTimeout(400);
});
test("a sideways swipe on the rules' section tabs scrolls them, even when the thumb drifts down", async ({ app }) => {
  const b = await app.page.locator(".toc .chip").nth(1).boundingBox();
  await drag(app, b.x + b.width/2, b.y + b.height/2, -200, 12);
  expect(await app.page.evaluate(() => document.querySelector(".toc").scrollLeft)).toBeGreaterThan(100);
  await expect(app.page.locator("#modal")).toBeVisible();
});
test("swiping the panel down still closes it", async ({ app }) => {
  const b = await app.page.locator("#mTitle").boundingBox();
  await drag(app, b.x + 20, b.y + 10, 0, 250);
  await expect(app.page.locator("#modal")).toBeHidden();
});
