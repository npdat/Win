// Olympic không lặp lại: câu bé đã trả lời SAI quay lại các ngày sau tới khi làm đúng,
// câu đã làm đúng được nghỉ, và một ngày + một mức luôn chốt đúng một bộ 5 câu.
const { test, expect } = require("@playwright/test");
const { url, NOW, freezeClock, blockFirestore } = require("./helpers");

const DAY1 = "2026-12-15"; // 15/12/2026 = NOW.hk1
const DAY2 = new Date(2026, 11, 16); // 16/12/2026 – hôm sau

test.beforeEach(async ({ page }) => { await blockFirestore(page); });

/* Các index câu (trong BANK) mà trang đang chốt cho (ngày, mức) – gọi đúng hàm trang dùng. */
function paper(page, level, key) {
  return page.evaluate(([lv, k]) => dailyItems(lv, k).map(x => BANK[lv].indexOf(x)), [level, key]);
}
function status(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("win-olympic:cau") || "{}"));
}

/* Trả lời ĐÚNG hết các câu đang làm trên màn hình (dựa vào registry của trang). */
async function answerCorrectly(page) {
  const n = await page.locator("#body .item").count();
  for (let i = 0; i < n; i++) {
    const it = await page.evaluate(q => {
      const item = registry[q].item;
      return { t: item.t, a: item.a, parts: (item.parts || []).map(p => p[1]) };
    }, i);
    const box = page.locator("#body .item").nth(i);
    if (it.t === "mc") {
      await box.locator(".opts .opt").nth(Number(it.a)).click();
    } else if (it.t === "sign" || it.t === "tf") {
      const choices = it.t === "sign" ? [">", "<", "="] : ["Đ", "S"];
      await box.locator(".pick").nth(choices.indexOf(String(it.a))).click();
    } else { // fill / count: điền đáp án vào từng ô
      const inputs = box.locator("input.num");
      const answers = it.t === "count" ? it.parts : it.a;
      for (let j = 0; j < answers.length; j++) await inputs.nth(j).fill(String(answers[j]));
    }
  }
}

test.describe("Olympic – không lặp lại, câu sai quay tới khi đúng", () => {
  test("trả lời sai: 5 câu đó quay lại vào ngày hôm sau", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("olympic.html"));
    const lv = await page.evaluate(() => defaultLevel());
    await page.locator("#start").click();
    const day1 = await paper(page, lv, DAY1);

    await page.locator("#submit").click(); // để trống → cả 5 câu sai
    await page.locator("#mYes").click();
    await expect(page.locator(".scorecard")).toBeVisible();

    const st = await status(page);
    expect(Object.keys(st).length).toBe(5);
    Object.values(st).forEach(v => expect(v).toBe(0));

    await freezeClock(page, DAY2);
    await page.goto(url("olympic.html"));
    const day2 = await paper(page, lv, "2026-12-16");
    expect([...day2].sort()).toEqual([...day1].sort()); // đúng bộ câu sai hôm trước
  });

  test("trả lời đúng: câu được nghỉ, hôm sau ra câu mới; làm lại trong ngày vẫn y bài", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("olympic.html"));
    const lv = await page.evaluate(() => defaultLevel());
    await page.locator("#start").click();
    const day1 = await paper(page, lv, DAY1);

    await answerCorrectly(page);
    await page.locator("#submit").click();
    await page.locator("#mYes").click();
    await expect(page.locator(".scorecard")).toBeVisible();

    const st = await status(page);
    expect(Object.keys(st).length).toBe(5);
    Object.values(st).forEach(v => expect(v).toBe(1));

    // Làm lại bài hôm nay → vẫn đúng bộ 5 câu đã chốt
    await page.locator("#again").click();
    expect(await paper(page, lv, DAY1)).toEqual(day1);

    // Hôm sau: câu đã làm đúng không quay lại
    await freezeClock(page, DAY2);
    await page.goto(url("olympic.html"));
    const day2 = await paper(page, lv, "2026-12-16");
    expect(day2.some(x => day1.includes(x))).toBe(false);
  });

  test("làm đúng hết cả bank của một mức → tự bắt đầu vòng mới", async ({ page }) => {
    await freezeClock(page, NOW.hk1);
    await page.goto(url("olympic.html"));
    const lv = await page.evaluate(() => defaultLevel());
    await page.evaluate(level => {
      const st = {};
      BANK[level].forEach((_, i) => { st[level + ":" + i] = 1; }); // đã làm đúng mọi câu
      localStorage.setItem("win-olympic:cau", JSON.stringify(st));
    }, lv);
    await page.reload();

    expect((await paper(page, lv, DAY1)).length).toBe(5);
    const st = await status(page);
    expect(Object.keys(st).some(k => k.indexOf(lv + ":") === 0)).toBe(false); // vòng cũ đã xong, bắt đầu vòng mới
  });
});
