// Đồng bộ online & tự tải bản mới (trang nhạy cache như Safari):
// - Mở trang mà server có bản mới hơn → trang tự tải lại đúng một lần, không lặp vô hạn.
// - Quay lại trang đang mở → tự ĐỌC dữ liệu mới từ máy khác mà không ghi thừa lên server
//   (textdb.online: đọc không giới hạn, nhưng chỉ 500 lần ghi mỗi ngày mỗi IP).
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { url, ROOT } = require("./helpers");

const pageHtml = file => fs.readFileSync(path.join(ROOT, file), "utf8");

/* Chặn textdb.online: test không được ghi gì lên server thật.
   GET → 404 (trang hiểu là “chưa có dữ liệu”), POST → đếm lại và trả “đã lưu”. */
async function blockCloud(page) {
  const posts = [];
  await page.route("https://textdb.online/**", route => {
    if (route.request().method() === "POST") {
      posts.push(route.request().url());
      return route.fulfill({ json: { status: 1 } });
    }
    return route.fulfill({ status: 404, body: "" });
  });
  return posts;
}

/* Đợi trang đạt đúng mã build (chịu được lúc trang đang reload: ngữ cảnh JS bị huỷ rồi dựng lại). */
async function waitForBuild(page, build, timeout = 10000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    try {
      if (await page.evaluate(b => document.documentElement.getAttribute("data-build") === b, build)) return;
    } catch (e) { /* trang đang tải lại */ }
    await page.waitForTimeout(100);
  }
  throw new Error("Trang không đạt mã build " + build);
}

test.describe("Tự tải bản mới khi web được cập nhật", () => {
  /* Trang được phục vụ qua http://win.test với mã build "AAA"; version.txt báo "BBB".
     Nguồn http là bắt buộc: trên file:// trang chủ động bỏ qua việc kiểm tra bản mới. */
  async function servePage(page, builds, versionBody) {
    let served = 0;
    await page.route("http://win.test/index.html", route => {
      const build = builds[Math.min(served, builds.length - 1)];
      served++;
      route.fulfill({
        body: pageHtml("index.html").replace(/__BUILD__/g, build),
        contentType: "text/html",
      });
    });
    await page.route("**/version.txt*", route =>
      route.fulfill({ status: versionBody === null ? 404 : 200, body: versionBody || "", contentType: "text/plain" }));
    return { served: () => served };
  }

  test("server có bản mới hơn → tự tải lại đúng một lần", async ({ page }) => {
    const posts = await blockCloud(page);
    const pages = await servePage(page, ["AAA", "BBB"], "BBB\n");
    await page.goto("http://win.test/index.html", { waitUntil: "commit" });
    await waitForBuild(page, "BBB");
    await page.waitForTimeout(600);
    expect(pages.served()).toBe(2); // tải lại đúng 1 lần, không lặp
    expect(await page.evaluate(() => sessionStorage.getItem("win-build-da-thay"))).toBe("BBB");
    expect(posts.length).toBe(0);
  });

  test("server chưa có bản mới → giữ nguyên, không tải lại", async ({ page }) => {
    await blockCloud(page);
    const pages = await servePage(page, ["AAA"], "AAA");
    await page.goto("http://win.test/index.html");
    await page.waitForTimeout(600);
    expect(pages.served()).toBe(1);
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-build"))).toBe("AAA");
  });

  test("không đọc được version.txt → giữ nguyên, không tải lại", async ({ page }) => {
    await blockCloud(page);
    const pages = await servePage(page, ["AAA"], null);
    await page.goto("http://win.test/index.html");
    await page.waitForTimeout(600);
    expect(pages.served()).toBe(1);
  });

  test("trang đang mở phát hiện bản mới → hiện nút để tự bấm, không tự reload", async ({ page }) => {
    const posts = await blockCloud(page);
    let version = "AAA", served = 0;
    await page.route("http://win.test/index.html", route => {
      served++;
      route.fulfill({ body: pageHtml("index.html").replace(/__BUILD__/g, "AAA"), contentType: "text/html" });
    });
    await page.route("**/version.txt*", route =>
      route.fulfill({ body: version, contentType: "text/plain" }));

    await page.goto("http://win.test/index.html");
    await page.waitForTimeout(500);
    expect(served).toBe(1);
    expect(await page.locator("#win-banner-capnhat").count()).toBe(0);

    version = "BBB"; // web được cập nhật trong lúc trang đang mở
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(page.locator("#win-banner-capnhat")).toHaveText("🆕 Có bản mới – bấm để tải lại");
    expect(served).toBe(1); // đang làm bài thì không tự reload

    await page.locator("#win-banner-capnhat").click(); // bé tự bấm thì mới tải lại
    await page.waitForTimeout(600);
    expect(served).toBe(2); // tải lại đúng 1 lần rồi dừng, không lặp
    expect(posts.length).toBe(0);
  });
});

test.describe("Quay lại trang → tự đọc dữ liệu mới từ máy khác", () => {
  const entry = (time, title) => ({ app: "toan", testId: "1", time, title, score: 9, max: 10, correct: 9, total: 10 });
  const titles = () =>
    JSON.parse(localStorage.getItem("win-hoc-tap:lich-su") || "[]").map(x => x.title);

  test("tab quay lại visible là tự đọc bản mới, không ghi thừa lên server", async ({ page }) => {
    const posts = [];
    let remote = { "win-hoc-tap:lich-su": [entry("2026-12-24T08:00:00", "Đề 1 – máy khác")] };
    await page.route("https://textdb.online/**", route => {
      if (route.request().method() === "POST") {
        posts.push(route.request().url());
        return route.fulfill({ json: { status: 1 } });
      }
      return route.fulfill({ body: JSON.stringify(remote), contentType: "text/plain" });
    });

    await page.goto(url("index.html"));
    // init() tự đồng bộ sau 700ms: máy này chưa có gì mới → chỉ đọc, không đẩy lên
    await page.waitForFunction(() => window.WinCloud && WinCloud.status().st === "ok");
    await expect.poll(() => page.evaluate(titles)).toContain("Đề 1 – máy khác");
    expect(posts.length).toBe(0);

    // Máy khác nộp thêm bài trong lúc trang đang mở
    remote = {
      "win-hoc-tap:lich-su": [
        entry("2026-12-24T09:00:00", "Đề 2 – máy khác"),
        entry("2026-12-24T08:00:00", "Đề 1 – máy khác"),
      ],
    };
    await page.waitForTimeout(150); // chắc đồng bộ trước đó đã kết thúc hẳn
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect.poll(() => page.evaluate(titles)).toContain("Đề 2 – máy khác");
    expect(posts.length).toBe(0); // chỉ đọc: hạn mức ghi 500 lần/ngày của textdb
  });
});
