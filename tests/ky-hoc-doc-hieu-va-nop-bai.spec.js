// Kỳ học ở trang Đọc hiểu (doc-hieu.html) + nộp bài Toán.
const { test, expect } = require("@playwright/test");
const { url, NOW, freezeClock, blockFirestore } = require("./helpers");

test.beforeEach(async ({ page }) => { await blockFirestore(page); });

test.describe("Trang Đọc hiểu – kỳ học", () => {
  async function open(page, query = "") {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("doc-hieu.html", query));
  }

  test("tự chọn kỳ hiện tại và lọc theo kỳ", async ({ page }) => {
    await open(page);
    await expect(page.locator(".ky-chip.on")).toHaveText(/^Học kỳ I/);
    await page.locator('.ky-chip[data-ky="gk1"]').click();
    await expect(page.locator(".ky-empty")).toBeVisible();
    await page.locator('.ky-chip[data-ky="all"]').click();
    await expect(page.locator("#de-list .card")).toHaveCount(12);
  });

  test("gán đề sang kỳ khác và mở lại đúng kỳ qua ?ky=", async ({ page }) => {
    await open(page);
    await page.locator("#kyManageBtn").click();
    await page.locator('select[data-ky-id="9"]').selectOption("gk1");
    await page.locator("#kyDoneBtn").click();
    await page.goto(url("doc-hieu.html", "?ky=gk1"));
    await expect(page.locator("#de-list .card")).toHaveCount(1);
    await expect(page.locator("#de-list .card h2")).toHaveText("Đề 10 – Vừa");
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("win-ky-hoc")));
    expect(stored.viet["9"]).toBe("gk1");
  });
});

test.describe("Trang Toán – nộp bài", () => {
  test("nộp bài lưu điểm tốt nhất + lịch sử học tập", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("lam-bai.html"));
    await page.locator(".card").first().click();
    await expect(page.locator("#submit")).toBeVisible();
    await page.locator("#submit").click();
    await page.locator("#mYes").click();
    await expect(page.locator(".scorecard")).toBeVisible();
    await expect(page.locator(".scorecard .big")).toHaveText(/^\d+\/\d+$/);
    const best = await page.evaluate(() => JSON.parse(localStorage.getItem("ot1-best") || "{}"));
    expect(Object.keys(best).length).toBe(1);
    const hist = await page.evaluate(() => JSON.parse(localStorage.getItem("win-hoc-tap:lich-su") || "[]"));
    expect(hist.length).toBe(1);
    expect(hist[0].app).toBe("toan");
    await page.locator("#home").click();
    await expect(page.locator(".ky-chip")).toHaveCount(5);
  });
});
