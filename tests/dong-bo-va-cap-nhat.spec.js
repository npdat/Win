// Đồng bộ online & tự tải bản mới (trang nhạy cache như Safari):
// - Mở trang mà server có bản mới hơn → trang tự tải lại đúng một lần, không lặp vô hạn.
// - Quay lại trang đang mở → tự ĐỌC dữ liệu mới từ máy khác mà không ghi thừa lên server.
// - Ghi lên Firestore có kèm điều kiện updateTime: máy khác vừa ghi → trang GỘP lại rồi ghi tiếp.
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { url, ROOT } = require("./helpers");

const pageHtml = file => fs.readFileSync(path.join(ROOT, file), "utf8");

/* Giả lập Firebase Firestore ngay trong trang – test không được đụng server thật:
   - đặt config Firebase (win-config.js giữ nguyên config test đã đặt);
   - GET → trả window.__firestoreDoc (null = mã chưa có dữ liệu → 404);
   - PATCH → ghi vào danh sách (localStorage, giữ được sau khi trang tự tải lại),
     có thể "fail" 1 lần để giả lập việc máy khác vừa ghi (precondition conflict). */
async function mockFirestore(page, doc) {
  await page.addInitScript(initial => {
    window.WIN_FIREBASE = { projectId: "test-proj", apiKey: "test-key" };
    window.__firestoreDoc = initial.doc;
    window.__firestoreFailNext = false;
    window.__firestoreConflictDoc = null;
    try { window.__firestorePatches = JSON.parse(localStorage.getItem("__test_firestore_patches") || "[]"); }
    catch (e) { window.__firestorePatches = []; }
    const savePatches = () => { try { localStorage.setItem("__test_firestore_patches", JSON.stringify(window.__firestorePatches)); } catch (e) {} };
    const orig = window.fetch;
    window.fetch = function (input, init) {
      const u = String(input && input.url ? input.url : input);
      if (u.indexOf("firestore.googleapis.com") < 0) return orig.apply(this, arguments);
      const method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
      const json = (obj, status) => new Response(JSON.stringify(obj),
        { status: status || 200, headers: { "Content-Type": "application/json" } });
      if (method === "PATCH") {
        window.__firestorePatches.push(JSON.parse(init.body));
        savePatches();
        if (window.__firestoreFailNext) {
          window.__firestoreFailNext = false;
          // Máy khác vừa ghi trong lúc mình đọc → Firestore từ chối và document đã đổi bản
          if (window.__firestoreConflictDoc) window.__firestoreDoc = window.__firestoreConflictDoc;
          return Promise.resolve(json({ error: { code: 9, status: "ABORTED", message: "ABORTED: the document was updated by another operation" } }, 409));
        }
        window.__firestoreDoc = {
          name: "mock", updateTime: "2026-12-24T10:00:00Z",
          fields: JSON.parse(init.body).fields
        };
        return Promise.resolve(json({ name: "mock", updateTime: "2026-12-24T10:00:00Z" }));
      }
      return Promise.resolve(window.__firestoreDoc
        ? json(window.__firestoreDoc)
        : json({ error: { code: 404, status: "NOT_FOUND", message: "NOT_FOUND: No document to update" } }, 404));
    };
  }, { doc: doc || null });
}

/* Document Firestore (GET) tương ứng một object dữ liệu {key: value}. */
const firestoreDoc = obj => obj ? {
  name: "mock", updateTime: "2026-12-24T10:00:00Z",
  fields: { data: { stringValue: JSON.stringify(obj) } }
} : null;

/* Danh sách mọi lần trang đã ghi (PATCH) – đọc từ localStorage để giữ sau khi reload. */
const patches = page => page.evaluate(() =>
  JSON.parse(localStorage.getItem("__test_firestore_patches") || "[]"));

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
    // Trang được serve qua http://win.test nên2 script dùng chung cũng phải trả từ đó
    for (const f of ["win-config.js", "win-cloud.js"]) {
      await page.route("http://win.test/" + f, route =>
        route.fulfill({ body: pageHtml(f), contentType: "text/javascript" }));
    }
    return { served: () => served };
  }

  test("server có bản mới hơn → tự tải lại đúng một lần", async ({ page }) => {
    await mockFirestore(page);
    const pages = await servePage(page, ["AAA", "BBB"], "BBB\n");
    await page.goto("http://win.test/index.html", { waitUntil: "commit" });
    await waitForBuild(page, "BBB");
    await page.waitForTimeout(600);
    expect(pages.served()).toBe(2); // tải lại đúng 1 lần, không lặp
    expect(await page.evaluate(() => sessionStorage.getItem("win-build-da-thay"))).toBe("BBB");
    expect((await patches(page)).length).toBe(0); // không ghi gì lên Firestore
  });

  test("server chưa có bản mới → giữ nguyên, không tải lại", async ({ page }) => {
    await mockFirestore(page);
    const pages = await servePage(page, ["AAA"], "AAA");
    await page.goto("http://win.test/index.html");
    await page.waitForTimeout(600);
    expect(pages.served()).toBe(1);
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-build"))).toBe("AAA");
  });

  test("không đọc được version.txt → giữ nguyên, không tải lại", async ({ page }) => {
    await mockFirestore(page);
    const pages = await servePage(page, ["AAA"], null);
    await page.goto("http://win.test/index.html");
    await page.waitForTimeout(600);
    expect(pages.served()).toBe(1);
  });

  test("trang đang mở phát hiện bản mới → hiện nút để tự bấm, không tự reload", async ({ page }) => {
    await mockFirestore(page);
    let version = "AAA", served = 0;
    await page.route("http://win.test/index.html", route => {
      served++;
      route.fulfill({ body: pageHtml("index.html").replace(/__BUILD__/g, "AAA"), contentType: "text/html" });
    });
    await page.route("**/version.txt*", route =>
      route.fulfill({ body: version, contentType: "text/plain" }));
    for (const f of ["win-config.js", "win-cloud.js"]) {
      await page.route("http://win.test/" + f, route =>
        route.fulfill({ body: pageHtml(f), contentType: "text/javascript" }));
    }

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
    expect((await patches(page)).length).toBe(0); // không ghi gì lên Firestore
  });
});

test.describe("Quay lại trang → tự đọc dữ liệu mới từ máy khác", () => {
  const entry = (time, title) => ({ app: "toan", testId: "1", time, title, score: 9, max: 10, correct: 9, total: 10 });
  const titles = () =>
    JSON.parse(localStorage.getItem("win-hoc-tap:lich-su") || "[]").map(x => x.title);

  test("tab quay lại visible là tự đọc bản mới, không ghi thừa lên Firestore", async ({ page }) => {
    await mockFirestore(page, firestoreDoc({
      "win-hoc-tap:lich-su": [entry("2026-12-24T08:00:00", "Đề 1 – máy khác")]
    }));

    await page.goto(url("index.html"));
    // init() tự đồng bộ sau 700ms: máy này chưa có gì mới → chỉ đọc, không đẩy lên
    await page.waitForFunction(() => window.WinCloud && WinCloud.status().st === "ok");
    await expect.poll(() => page.evaluate(titles)).toContain("Đề 1 – máy khác");
    expect((await patches(page)).length).toBe(0);

    // Máy khác nộp thêm bài trong lúc trang đang mở
    await page.evaluate(d => { window.__firestoreDoc = d; }, firestoreDoc({
      "win-hoc-tap:lich-su": [
        entry("2026-12-24T09:00:00", "Đề 2 – máy khác"),
        entry("2026-12-24T08:00:00", "Đề 1 – máy khác"),
      ]
    }));
    await page.waitForTimeout(150); // chắc đồng bộ trước đó đã kết thúc hẳn
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect.poll(() => page.evaluate(titles)).toContain("Đề 2 – máy khác");
    expect((await patches(page)).length).toBe(0); // server đã có đủ dữ liệu này → không ghi lại
  });

  test("bài mới được ghi lên Firestore; máy khác vừa ghi → GỘP lại rồi ghi tiếp", async ({ page }) => {
    const A = entry("2026-12-24T08:00:00", "Đề 1 – máy khác");
    const B = entry("2026-12-24T09:00:00", "Đề 2 – máy này");
    const C = entry("2026-12-24T07:00:00", "Đề 0 – máy khác vừa ghi");
    await mockFirestore(page, firestoreDoc({ "win-hoc-tap:lich-su": [A] }));
    await page.goto(url("index.html"));
    await page.waitForFunction(() => window.WinCloud && WinCloud.status().st === "ok");

    // Máy này làm thêm 1 bài (lưu local như bình thường – điều kiện để có gì mà đẩy lên)
    await page.evaluate(b => {
      const h = JSON.parse(localStorage.getItem("win-hoc-tap:lich-su") || "[]");
      h.unshift(b);
      localStorage.setItem("win-hoc-tap:lich-su", JSON.stringify(h));
    }, B);

    // Lần ghi đầu sẽ bị Firestore từ chối: trong lúc mình đọc, máy khác đã ghi thêm C
    await page.evaluate(arg => {
      window.__firestoreFailNext = true;
      window.__firestoreConflictDoc = arg.doc;
    }, { doc: firestoreDoc({ "win-hoc-tap:lich-su": [C] }) });

    let st;
    await expect.poll(async () => {
      st = await page.evaluate(() => WinCloud.sync());
      return st.st;
    }).toBe("ok");

    const ps = await patches(page);
    expect(ps.length).toBe(2); // 1 lần bị từ chối + 1 lần ghi lại sau khi GỘP
    const last = JSON.parse(ps[ps.length - 1].fields.data.stringValue);
    const got = (last["win-hoc-tap:lich-su"] || []).map(x => x.title);
    // Không mất bài của máy nào: cả3 bản ghi cùng có mặt
    expect(got).toEqual(expect.arrayContaining(["Đề 1 – máy khác", "Đề 2 – máy này", "Đề 0 – máy khác vừa ghi"]));
  });
});

test.describe("Xoá lịch sử làm bài (trang chủ)", () => {
  /* Trồng dữ liệu như thể bé đã làm bài: 2 đề Toán + Tiếng Anh/Đọc hiểu/Olympic, kèm lịch sử. */
  async function seed(page) {
    await page.addInitScript(() => {
      localStorage.setItem("win-hoc-tap:lich-su", JSON.stringify([
        { app: "toan", testId: "1", time: "2026-12-24T08:00:00", title: "Đề 1", score: 9, max: 10, correct: 9, total: 10 }
      ]));
      localStorage.setItem("ot1-best", JSON.stringify({ "1": 9, "2": 10 }));
      localStorage.setItem("khaiAnh.anh.best", JSON.stringify({ "1": { pct: 100, correct: 4, total: 4 } }));
      localStorage.setItem("khai-anh-doc-hieu-diem", JSON.stringify({ "0": 8 }));
      localStorage.setItem("win-olympic:best", JSON.stringify({ "1": { pct: 80, text: "4/5", score: 4 } }));
    });
  }
  const bestCount = (page, k) => page.evaluate(key => {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v ? Object.keys(v).length : 0;
  }, k);
  const toanCard = page => page.locator(".subj").filter({ hasText: "📘 Toán" });

  test("xoá sạch lịch sử lẫn điểm tốt nhất – bảng tổng hợp về 0", async ({ page }) => {
    await mockFirestore(page);
    await seed(page);
    page.on("dialog", d => d.accept());
    await page.goto(url("index.html"));
    await page.waitForFunction(() => window.WinCloud && WinCloud.status().st === "ok");

    // trước khi xoá: bảng còn điểm cũ của các đề
    await expect(toanCard(page).locator(".kpis b").first()).toHaveText("2/12 đề");
    await expect(toanCard(page).locator(".pills")).toContainText("Đề 1 · 9.0/10");

    await page.locator("#btnClear").click();
    await page.waitForFunction(() => window.WinCloud && WinCloud.status().st === "ok"); // đồng bộ replace xong

    // điểm tốt nhất của cả 4 mục biến mất, lịch sử cũng mất
    for (const k of ["ot1-best", "khaiAnh.anh.best", "khai-anh-doc-hieu-diem", "win-olympic:best"]) {
      expect(await bestCount(page, k)).toBe(0);
    }
    expect(await page.evaluate(() =>
      JSON.parse(localStorage.getItem("win-hoc-tap:lich-su") || "[]").length)).toBe(0);

    // bảng tổng hợp: 0/12, không còn pill điểm cũ
    await expect(toanCard(page).locator(".kpis b").first()).toHaveText("0/12 đề");
    await expect(toanCard(page).locator(".kpis")).toContainText("0 lượt");
    await expect(toanCard(page).locator(".pills")).toContainText("Chưa làm đề nào");

    // bản ghi lên server sau khi xoá: mọi khoá đều rỗng
    const ps = await patches(page);
    const last = JSON.parse(ps[ps.length - 1].fields.data.stringValue);
    expect(last["ot1-best"]).toEqual({});
    expect(last["win-hoc-tap:lich-su"]).toEqual([]);
  });

  test("máy khác đẩy dữ liệu cũ sau khi xoá → điểm không sống lại", async ({ page }) => {
    await mockFirestore(page);
    await seed(page);
    page.on("dialog", d => d.accept());
    await page.goto(url("index.html"));
    await page.waitForFunction(() => window.WinCloud && WinCloud.status().st === "ok");
    await page.locator("#btnClear").click();
    await page.waitForFunction(() => window.WinCloud && WinCloud.status().st === "ok");
    expect(await bestCount(page, "ot1-best")).toBe(0);

    // "Máy khác" chưa thấy bản xoá này: đẩy điểm + bài làm cũ kèm dấu vết xoá CŨ hơn.
    // Kèm một bài làm MỚI (sau mốc xoá) làm mốc để chắc chắn trang đã đọc bản này về.
    const probe = { app: "toan", testId: "9", time: new Date(Date.now() + 60000).toISOString(),
      title: "bản mới từ máy khác", score: 10, max: 10, correct: 10, total: 10 };
    await page.evaluate(p => {
      window.__firestoreDoc = {
        name: "mock", updateTime: "2026-12-24T11:00:00Z",
        fields: { data: { stringValue: JSON.stringify({
          "win-hoc-tap:lich-su": [p],
          "ot1-best": { "1": 9, "2": 10 },
          "win-hoc-tap:xoa-lich-su": { "ot1-best": Date.now() - 86400000 }
        }) } }
      };
    }, probe);

    // Quay lại trang → tự đọc bản mới từ máy khác
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
      document.dispatchEvent(new Event("visibilitychange"));
    });

    // bản mới ĐÃ được đọc về (bài làm mới lọt qua mốc xoá)…
    await expect.poll(() => page.evaluate(() =>
      JSON.parse(localStorage.getItem("win-hoc-tap:lich-su") || "[]")
        .some(x => x.title === "bản mới từ máy khác"))).toBe(true);
    // …nhưng điểm tốt nhất cũ thì không quay lại
    expect(await bestCount(page, "ot1-best")).toBe(0);
  });
});
