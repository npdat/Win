const path = require("path");
const { pathToFileURL } = require("url");

const ROOT = path.resolve(__dirname, "..");
const url = (file, query = "") => pathToFileURL(path.join(ROOT, file)).href + query;

/* Mốc thời gian cố định để test không phụ thuộc ngày chạy thật:
   kyCurrentId(): HK1 từ 1/8, tháng 11–1 → Học kỳ I; tháng 8–10 → Giữa kỳ I;
   HK2 từ 1/2, tháng 5–7 → Học kỳ II; tháng 2–4 → Giữa kỳ II. */
const NOW = {
  hk1: new Date(2026, 11, 15), // 15/12/2026 → Học kỳ I
  gk1: new Date(2026, 8, 15),  // 15/9/2026  → Giữa kỳ I
  hk2: new Date(2027, 5, 15),  // 15/6/2027  → Học kỳ II
  gk2: new Date(2027, 2, 15),  // 15/3/2027  → Giữa kỳ II
};

/* Chặn "đồng hồ" của trang ở một mốc cố định (gọi trước khi trang nạp). */
async function freezeClock(page, date) {
  await page.clock.setFixedTime(date);
}

/* Không cho test gọi Firestore thật: chặn fetch tới firestore.googleapis.com
   (trang vẫn chạy bình thường với dữ liệu local – giống cách chặn textdb trước đây). */
async function blockFirestore(page) {
  await page.addInitScript(() => {
    const orig = window.fetch;
    window.fetch = function (input) {
      const u = String(input && input.url ? input.url : input);
      if (u.indexOf("firestore.googleapis.com") >= 0) return Promise.reject(new Error("test: no network"));
      return orig.apply(this, arguments);
    };
  });
}

module.exports = { ROOT, url, NOW, freezeClock, blockFirestore };
