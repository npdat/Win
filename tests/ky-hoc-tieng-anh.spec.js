// Kỳ học ở trang Tiếng Anh (anh-lam-bai.html).
const { test, expect } = require("@playwright/test");
const { url, NOW, freezeClock, blockFirestore } = require("./helpers");

test.beforeEach(async ({ page }) => { await blockFirestore(page); });

async function open(page, date, query = "") {
  await freezeClock(page, date);
  await page.goto(url("anh-lam-bai.html", query));
}

test.describe("Trang Tiếng Anh – kỳ học", () => {
  test("tự chọn đúng kỳ theo thời gian thực tế", async ({ page }) => {
    const cases = [
      [NOW.hk1, "Semester I"],
      [NOW.gk1, "Midterm I"],
      [NOW.hk2, "Semester II"],
      [NOW.gk2, "Midterm II"],
    ];
    for (const [date, label] of cases) {
      await open(page, date);
      await expect(page.locator(".ky-chip.on")).toHaveText(new RegExp("^" + label));
    }
  });

  test("link ?ky= áp một lần, bấm chip khác vẫn đổi được", async ({ page }) => {
    await open(page, NOW.hk1, "?ky=hk2");
    await expect(page.locator(".ky-chip.on")).toHaveText(/^Semester II/);
    await page.locator('.ky-chip[data-ky="all"]').click();
    await expect(page.locator(".ky-chip.on")).toHaveText(/^All/);
    await expect(page.locator(".exam-card")).toHaveCount(4);
  });

  test("gán đề sang kỳ khác: số đếm, nhãn và lưu localStorage", async ({ page }) => {
    await open(page, NOW.hk1);
    await page.locator("#kyManageBtn").click();
    await page.locator('select[data-ky-id="3"]').selectOption("hk2");
    await expect(page.locator('.ky-chip[data-ky="hk2"]')).toHaveText(/\(1\)$/);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("win-ky-hoc")));
    expect(stored.anh["3"]).toBe("hk2");
    await page.locator('.ky-chip[data-ky="hk2"]').click();
    await expect(page.locator(".exam-card")).toHaveCount(1);
    await expect(page.locator(".ky-badge")).toHaveText("🗓️ Semester II");
  });

  test("kỳ không có đề hiện thông báo rỗng", async ({ page }) => {
    await open(page, NOW.hk1);
    await page.locator('.ky-chip[data-ky="gk1"]').click();
    await expect(page.locator(".ky-empty")).toBeVisible();
    await expect(page.locator(".exam-card")).toHaveCount(0);
  });
});
