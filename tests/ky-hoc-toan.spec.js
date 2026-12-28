// Kỳ học theo thời gian thực tế + lọc/gán kỳ ở trang Toán.
const { test, expect } = require("@playwright/test");
const { url, NOW, freezeClock, blockFirestore } = require("./helpers");

test.beforeEach(async ({ page }) => { await blockFirestore(page); });

async function open(page, date, query = "") {
  await freezeClock(page, date);
  await page.goto(url("lam-bai.html", query));
}

test.describe("Trang Toán – kỳ học", () => {
  test("tự chọn đúng kỳ theo thời gian thực tế", async ({ page }) => {
    const cases = [
      [NOW.hk1, "Học kỳ I"],
      [NOW.gk1, "Giữa kỳ I"],
      [NOW.hk2, "Học kỳ II"],
      [NOW.gk2, "Giữa kỳ II"],
    ];
    for (const [date, label] of cases) {
      await open(page, date);
      await expect(page.locator(".ky-chip.on")).toHaveText(new RegExp("^" + label));
    }
  });

  test("tự chọn kỳ không ghi đè lựa chọn bấm tay", async ({ page }) => {
    await open(page, NOW.hk1);
    await page.locator('.ky-chip[data-ky="hk2"]').click();
    await page.reload();
    await expect(page.locator(".ky-chip.on")).toHaveText(/^Học kỳ II/);
  });

  test("link ?ky= áp một lần, bấm chip khác vẫn đổi được", async ({ page }) => {
    await open(page, NOW.hk1, "?ky=gk1");
    await expect(page.locator(".ky-chip.on")).toHaveText(/^Giữa kỳ I/);
    await page.locator('.ky-chip[data-ky="all"]').click();
    await expect(page.locator(".ky-chip.on")).toHaveText(/^Tất cả/);
  });

  test("gán đề sang kỳ khác: số đếm, nhãn thẻ và bộ lọc đổi ngay", async ({ page }) => {
    await open(page, NOW.hk1);
    const total = await page.locator(".card").count();
    expect(total).toBeGreaterThan(0);
    await expect(page.locator(".ky-chip.on")).toHaveText(new RegExp(`^Học kỳ I \\(${total}\\)`));

    await page.locator("#kyManageBtn").click();
    const firstId = await page.locator("select[data-ky-id]").first().getAttribute("data-ky-id");
    await page.locator(`select[data-ky-id="${firstId}"]`).selectOption("gk1");

    await expect(page.locator(".ky-chip.on")).toHaveText(new RegExp(`^Học kỳ I \\(${total - 1}\\)`));
    await expect(page.locator('.ky-chip[data-ky="gk1"]')).toHaveText(/\(1\)$/);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("win-ky-hoc")));
    expect(stored.toan[firstId]).toBe("gk1");

    // lọc sang Giữa kỳ I chỉ còn đúng đề vừa gán, nhãn thẻ đúng kỳ
    await page.locator('.ky-chip[data-ky="gk1"]').click();
    await expect(page.locator(".card")).toHaveCount(1);
    await expect(page.locator(".card .ky-badge")).toHaveText("Giữa kỳ I");

    // khôi phục
    await page.locator("select[data-ky-id=\"" + firstId + "\"]").selectOption("hk1");
    await page.locator('.ky-chip[data-ky="all"]').click();
    await expect(page.locator(".card")).toHaveCount(total);
  });

  test("kỳ không có đề: báo rõ, không hiện thẻ", async ({ page }) => {
    await open(page, NOW.hk1);
    await page.locator('.ky-chip[data-ky="gk2"]').click();
    const empty = page.locator(".tip", { hasText: "Kỳ này chưa có bài tập" });
    const chips = await page.locator('.ky-chip[data-ky="gk2"]').innerText();
    if (/\(0\)$/.test(chips)) {
      await expect(empty).toBeVisible();
      await expect(page.locator(".card")).toHaveCount(0);
    } else {
      await expect(page.locator(".card")).not.toHaveCount(0);
    }
  });
});
