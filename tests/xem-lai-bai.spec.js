// Xem lại bài làm từ "Lịch sử làm bài gần đây" ở trang chủ (index.html):
// các trang làm bài lưu chi tiết từng câu khi Nộp bài, trang chủ vẽ lại kèm chấm.
const { test, expect } = require("@playwright/test");
const { url, NOW, freezeClock } = require("./helpers");

/* Không đẩy dữ liệu test lên textdb.online: chặn fetch tới textdb trong mọi trang. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const orig = window.fetch;
    window.fetch = function (input) {
      const u = String(input && input.url ? input.url : input);
      if (u.indexOf("textdb.online") >= 0) return Promise.reject(new Error("test: no network"));
      return orig.apply(this, arguments);
    };
  });
});

async function history(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("win-hoc-tap:lich-su") || "[]"));
}

function expectDetail(entry, app) {
  expect(entry.app).toBe(app);
  const d = entry.detail;
  expect(Array.isArray(d)).toBeTruthy();
  expect(d.length).toBeGreaterThan(0);
  expect(entry.total).toBeGreaterThanOrEqual(d.length); // số câu ≤ số ô trả lời
  d.forEach(it => {
    expect(typeof it.q).toBe("string");
    expect(it.q.length).toBeGreaterThan(0);
    expect(typeof it.a).toBe("string");
    expect(typeof it.ok).toBe("boolean");
  });
  // câu sai phải có đáp án đúng kèm theo
  expect(d.filter(x => !x.ok).every(x => !!x.d)).toBeTruthy();
}

test.describe("Lưu chi tiết bài làm khi Nộp bài", () => {
  test("Toán: từng câu trả lời + đáp án đúng", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("lam-bai.html"));
    await page.locator(".card").first().click();
    await page.locator("#submit").click();
    await page.locator("#mYes").click();
    await expect(page.locator(".scorecard")).toBeVisible();

    const hist = await history(page);
    expect(hist.length).toBe(1);
    expectDetail(hist[0], "toan");
    expect(hist[0].detail[0].ok).toBe(false);
    expect(hist[0].detail[0].a).toBe("Chưa làm");
  });

  test("Đọc hiểu: câu hỏi + lời giải cho câu sai", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("doc-hieu.html"));
    await page.locator("#de-list .card").first().click();
    await page.locator("#btn-submit").click();
    await page.locator('button:text-is("Nộp bài")').click();
    await expect(page.locator("#screen-result")).toBeVisible();

    const hist = await history(page);
    expect(hist.length).toBe(1);
    expectDetail(hist[0], "viet");
    expect(hist[0].detail[0].q).toMatch(/^Câu 1\./);
  });

  test("Tiếng Anh: từng câu + đáp án đúng", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("anh-lam-bai.html"));
    await page.locator(".exam-card").first().click();
    await page.locator("#btnSubmit").click();
    await page.locator('button:text-is("Submit")').click();
    await expect(page.locator("#view-result")).toBeVisible();

    const hist = await history(page);
    expect(hist.length).toBe(1);
    expectDetail(hist[0], "anh");
    expect(hist[0].detail[0].a).toBe("Chưa làm");
  });

  test("Olympic: đủ 5 câu của bài trong ngày", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("olympic.html"));
    await page.locator("#start").click();
    await page.locator("#submit").click();
    await page.locator("#mYes").click();
    await expect(page.locator(".scorecard")).toBeVisible();

    const hist = await history(page);
    expect(hist.length).toBe(1);
    expectDetail(hist[0], "olympic");
    expect(hist[0].detail.length).toBe(5);
  });

  test("chỉ giữ chi tiết của các lần làm gần đây (không phình dữ liệu)", async ({ page }) => {
    await page.goto(url("index.html"));
    const r = await page.evaluate(() => {
      const arr = [];
      for (let i = 0; i < 40; i++) {
        arr.push({
          app: "toan", testId: "1", time: new Date(Date.now() - i * 60000).toISOString(),
          score: 8, max: 10, correct: 8, total: 10,
          detail: [{ q: "x".repeat(3000), a: "1", ok: true }],
        });
      }
      const out = WinCloud.trimDetail(arr);
      return { total: out.length, withDetail: out.filter(e => e.detail).length, first: !!out[0].detail };
    });
    expect(r.total).toBe(40); // vẫn giữ đủ số lần làm bài
    expect(r.first).toBe(true); // lần mới nhất luôn xem lại được
    expect(r.withDetail).toBeLessThan(40); // lần cũ bị cắt chi tiết
    expect(r.withDetail).toBeGreaterThan(0);
  });
});

test.describe("Trang chủ – xem lại bài làm", () => {
  async function seed(page) {
    await page.goto(url("index.html"));
    await page.evaluate(() => {
      const now = Date.now();
      localStorage.setItem("win-hoc-tap:lich-su", JSON.stringify([
        {
          app: "toan", testId: "1", title: "Toán – Đề 1", score: 5, max: 10, correct: 1, total: 2,
          time: new Date(now).toISOString(),
          detail: [
            { q: "3 + 2 = ?", a: "4", ok: false, d: "5", why: "Cộng 3 lấy 5." },
            { q: "5 − 1 = ?", a: "4", ok: true },
          ],
        },
        {
          app: "viet", testId: "0", title: "Đọc hiểu – Đề 1", score: 8, max: 10, correct: 8, total: 10,
          time: new Date(now - 60000).toISOString(),
        },
      ]));
    });
    await page.reload();
    await expect(page.locator("table.hist tbody tr")).toHaveCount(2);
  }

  test("nút Xem lại mở bài làm kèm chấm, lọc được câu sai", async ({ page }) => {
    await seed(page);
    await page.locator('button.btn-mini[data-rev="0"]').click();
    await expect(page.locator("#revOverlay")).toBeVisible();
    await expect(page.locator("#revTitle")).toContainText("Toán – Đề 1");
    await expect(page.locator("#revList .ri")).toHaveCount(2);
    await expect(page.locator("#revList .ri.ok")).toHaveCount(1);
    await expect(page.locator("#revList .ri.bad")).toHaveCount(1);
    await expect(page.locator("#revList")).toContainText("3 + 2 = ?");
    await expect(page.locator("#revList")).toContainText("Con trả lời:");
    await expect(page.locator("#revList .ri.bad")).toContainText("Đáp án đúng:");
    await expect(page.locator("#revList .ri-why")).toContainText("Cộng 3 lấy 5.");
    await expect(page.locator("#revList .ri.ok")).toContainText("5 − 1 = ?");

    await page.locator("#revOnlyWrong").check();
    await expect(page.locator("#revList .ri.ok")).toBeHidden();
    await expect(page.locator("#revList .ri.bad")).toBeVisible();
    await page.locator("#revOnlyWrong").uncheck();
    await expect(page.locator("#revList .ri.ok")).toBeVisible();

    await page.locator("#revClose").click();
    await expect(page.locator("#revOverlay")).toBeHidden();
  });

  test("bấm nền hoặc phím Esc cũng đóng được", async ({ page }) => {
    await seed(page);
    await page.locator('button.btn-mini[data-rev="0"]').click();
    await page.locator("#revOverlay").click({ position: { x: 8, y: 8 } });
    await expect(page.locator("#revOverlay")).toBeHidden();

    await page.locator('button.btn-mini[data-rev="0"]').click();
    await page.keyboard.press("Escape");
    await expect(page.locator("#revOverlay")).toBeHidden();
  });

  test("lần làm bài cũ chưa có chi tiết: báo rõ, không có nút Xem lại", async ({ page }) => {
    await seed(page);
    const row = page.locator("table.hist tbody tr").nth(1);
    await expect(row).toContainText("chưa lưu chi tiết");
    await expect(row.locator("button.btn-mini")).toHaveCount(0);
  });
});
