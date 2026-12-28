// Dashboard (index.html): thống kê bài theo kỳ, link mở đúng kỳ, làm nổi bật kỳ đang học.
const { test, expect } = require("@playwright/test");
const { url, NOW, freezeClock, blockFirestore } = require("./helpers");

test.beforeEach(async ({ page }) => { await blockFirestore(page); });

test.describe("Dashboard – bài tập theo kỳ học", () => {
  test("hiện 4 kỳ, đếm đủ đề của 3 môn và link mang ?ky=", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("index.html"));
    const cards = page.locator(".ky-card");
    await expect(cards).toHaveCount(4);
    // Mặc định mọi đề thuộc Học kỳ I: Toán 12 + Tiếng Anh 4 + Đọc hiểu 12 = 28
    await expect(cards.first()).toContainText("28 bài");
    const links = await page.locator(".ky-card").first().locator(".ky-links a").evaluateAll(as => as.map(a => a.getAttribute("href")));
    expect(links).toEqual([
      "lam-bai.html?ky=hk1",
      "anh-lam-bai.html?ky=hk1",
      "doc-hieu.html?ky=hk1",
    ]);
  });

  test("làm nổi bật kỳ đang học theo thời gian thực tế", async ({ page }) => {
    const cases = [
      [NOW.hk1, "Học kỳ I"],
      [NOW.gk1, "Giữa kỳ I"],
      [NOW.hk2, "Học kỳ II"],
      [NOW.gk2, "Giữa kỳ II"],
    ];
    for (const [date, label] of cases) {
      await freezeClock(page, date);
      await page.goto(url("index.html"));
      const now = page.locator(".ky-card.now");
      await expect(now).toHaveCount(1);
      await expect(now).toContainText("👉 " + label);
    }
  });

  test("đề gán sang kỳ khác thì dashboard đếm lại đúng", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("index.html"));
    await page.evaluate(() => localStorage.setItem("win-ky-hoc", JSON.stringify({ toan: { 1: "gk1", 2: "gk1", 3: "gk1", 4: "gk1" } })));
    await page.reload();
    await expect(page.locator(".ky-card").first()).toContainText("24 bài");
    await expect(page.locator(".ky-card").nth(1)).toContainText("4 bài");
  });
});
